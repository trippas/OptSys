// Runs OpenSCAD (WebAssembly) and returns meshes ready to draw. Used inside the
// page's worker and in Node to build cache/.
const Engine = (createOpenSCAD, Core) => {
  const fresh = async log => {
    const o = await createOpenSCAD({ print: s => log.push(s), printErr: s => log.push(s) });
    return o.getInstance();
  };
  const mkdirs = (FS, p) => {
    let a = '';
    for (const s of p.split('/').slice(1, -1)) {
      a += '/' + s;
      try {
        FS.mkdir(a);
      } catch {}
    }
  };
  const lit = v => (typeof v === 'string' ? JSON.stringify(v) : JSON.stringify(v));
  const clean = log => log.filter(s => !/localization|^Fontconfig|DEPRECATED: Imported file/.test(s)).join('\n');
  // an assembly: .scad -> CSG tree -> bodies + hardware
  async function assembly({ files, path, defs }) {
    const log = [],
      i = await fresh(log),
      FS = i.FS;
    for (const [p, t] of Object.entries(files)) {
      mkdirs(FS, '/w/' + p);
      FS.writeFile('/w/' + p, t);
    }
    let rc;
    try {
      rc = i.callMain([
        '/w/' + path,
        '--backend=manifold',
        '-o',
        '/o.csg',
        '-D',
        '$viewer=true',
        ...defs.flatMap(([k, v]) => ['-D', k + '=' + lit(v)]),
      ]);
    } catch (e) {
      rc = String(e?.message || e);
    }
    let csg = '';
    try {
      csg = FS.readFile('/o.csg', { encoding: 'utf8' });
    } catch {}
    const text = clean(log);
    const lines = text.split('\n'),
      pretty = l => l.replace(/in file (?:\.\.\/)*\/?w?\/?(?:parts\/|lib\/)?[^,]*?([\w-]+\.scad)/, 'in $1');
    if (rc !== 0 || !csg || lines.some(l => /^ERROR/.test(l)))
      return {
        error:
          lines
            .filter(l => /^(ERROR|WARNING|TRACE|Can)/.test(l))
            .slice(0, 12)
            .map(pretty)
            .join('\n') ||
          text ||
          String(rc),
      };
    return {
      ...Core.analyse(csg, text, files[path]),
      log: text,
      warn: [...new Set(lines.filter(l => /^WARNING/.test(l)).map(l => pretty(l).replace(/^WARNING: /, '')))].slice(0, 20),
    };
  }
  async function body(text) {
    const log = [],
      i = await fresh(log);
    i.FS.writeFile('/b.scad', text);
    let rc;
    try {
      rc = i.callMain(['/b.scad', '--backend=manifold', '--export-format=binstl', '-o', '/o.stl']);
    } catch (e) {
      rc = String(e?.message || e);
    }
    let b;
    try {
      b = i.FS.readFile('/o.stl');
    } catch {}
    if (!b) return /empty|not a 3D/i.test(log.join()) ? { empty: true } : { error: clean(log) || String(rc) };
    return weld(b);
  }
  // binary STL -> indexed mesh, edges sharper than 32 degrees kept hard
  function weld(b) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength),
      nt = dv.getUint32(80, true),
      P = new Float32Array(nt * 9),
      lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    for (let t = 0, o = 96; t < nt; t++, o += 50)
      for (let k = 0; k < 9; k++) {
        const v = dv.getFloat32(o + k * 4, true);
        P[t * 9 + k] = v;
        const a = k % 3;
        if (v < lo[a]) lo[a] = v;
        if (v > hi[a]) hi[a] = v;
      }
    if (!nt) return { empty: true };
    const sc = [0, 1, 2].map(a => Math.max(hi[a] - lo[a], 1e-6) / 65535),
      N = nt * 3,
      Q = new Uint16Array(N * 3);
    for (let i = 0; i < N * 3; i++) Q[i] = Math.round((P[i] - lo[i % 3]) / sc[i % 3]);
    let H = 1;
    while (H < N * 2) H <<= 1;
    const tab = new Int32Array(H).fill(-1),
      vid = new Int32Array(N),
      rep = [];
    let nv = 0;
    for (let i = 0; i < N; i++) {
      const x = Q[i * 3],
        y = Q[i * 3 + 1],
        z = Q[i * 3 + 2];
      let h = ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & (H - 1);
      for (;;) {
        const r = tab[h];
        if (r < 0) {
          tab[h] = nv;
          rep.push(i);
          vid[i] = nv++;
          break;
        }
        const j = rep[r] * 3;
        if (Q[j] === x && Q[j + 1] === y && Q[j + 2] === z) {
          vid[i] = r;
          break;
        }
        h = (h + 1) & (H - 1);
      }
    }
    const fn = new Float32Array(N);
    for (let t = 0; t < nt; t++) {
      const o = t * 9,
        ax = P[o + 3] - P[o],
        ay = P[o + 4] - P[o + 1],
        az = P[o + 5] - P[o + 2],
        bx = P[o + 6] - P[o],
        by = P[o + 7] - P[o + 1],
        bz = P[o + 8] - P[o + 2];
      fn[t * 3] = ay * bz - az * by;
      fn[t * 3 + 1] = az * bx - ax * bz;
      fn[t * 3 + 2] = ax * by - ay * bx;
    }
    const ct = new Int32Array(nv + 1);
    for (let i = 0; i < N; i++) ct[vid[i] + 1]++;
    for (let i = 0; i < nv; i++) ct[i + 1] += ct[i];
    const at = ct.slice(),
      adj = new Int32Array(N);
    for (let i = 0; i < N; i++) adj[at[vid[i]]++] = (i / 3) | 0;
    const C = Math.cos((32 * Math.PI) / 180),
      idx = new Uint32Array(N),
      op = [],
      on = [],
      own = new Map(),
      L = new Float32Array(nt);
    for (let t = 0; t < nt; t++) L[t] = Math.hypot(fn[t * 3], fn[t * 3 + 1], fn[t * 3 + 2]);
    let n = 0,
      m = 0;
    for (let t = 0; t < nt; t++) {
      const a = vid[t * 3],
        b2 = vid[t * 3 + 1],
        c = vid[t * 3 + 2];
      if (a === b2 || b2 === c || a === c || !L[t]) continue;
      for (let k = 0; k < 3; k++) {
        const i = t * 3 + k,
          v = vid[i];
        let x = 0,
          y = 0,
          z = 0;
        for (let q = ct[v]; q < ct[v + 1]; q++) {
          const f = adj[q];
          if (!L[f]) continue;
          if ((fn[f * 3] * fn[t * 3] + fn[f * 3 + 1] * fn[t * 3 + 1] + fn[f * 3 + 2] * fn[t * 3 + 2]) / (L[f] * L[t]) >= C) {
            x += fn[f * 3];
            y += fn[f * 3 + 1];
            z += fn[f * 3 + 2];
          }
        }
        const l = Math.hypot(x, y, z) || 1,
          nx = Math.round((x / l) * 127),
          ny = Math.round((y / l) * 127),
          nz = Math.round((z / l) * 127),
          key = v * 16777216 + (nx + 128) * 65536 + (ny + 128) * 256 + nz + 128;
        let r = own.get(key);
        if (r === undefined) {
          r = n++;
          own.set(key, r);
          const j = rep[v] * 3;
          op.push(Q[j], Q[j + 1], Q[j + 2]);
          on.push(nx, ny, nz);
        }
        idx[m++] = r;
      }
    }
    return {
      lo,
      sc,
      p: new Uint16Array(op),
      n: new Int8Array(on),
      i: n < 65536 ? new Uint16Array(idx.subarray(0, m)) : idx.slice(0, m),
      nt: m / 3,
    };
  }
  return { assembly, body };
};
