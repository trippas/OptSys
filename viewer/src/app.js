const $ = s => document.querySelector(s),
  esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const jget = async u => {
  const r = await fetch(u);
  if (!r.ok) throw Error(u + ': ' + r.status);
  return r.json();
};
let FILES = {},
  REPO = {},
  THUMBS = {},
  LIVE = new Set(); // LIVE: files that come from the user's computer
const load = (t, bad) => {
  const l = $('#load');
  l.hidden = !t;
  l.classList.toggle('sm', !!cur?.d);
  $('#loadT').textContent = t || '';
};

// ---- OpenSCAD in a worker ------------------------------------
let wk = null,
  wkSrc = null,
  seq = 0;
const pend = new Map();
async function engineSrc() {
  if (wkSrc) return wkSrc;
  const j = await jget('engine.json'),
    b = Uint8Array.from(atob(j.gz), c => c.charCodeAt(0));
  const js = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return (wkSrc = URL.createObjectURL(
    new Blob([js, '\n', $('#sCore').textContent, '\n', $('#sEngine').textContent, '\n', $('#sWorker').textContent], {
      type: 'text/javascript',
    }),
  ));
}
function killWorker() {
  if (wk) {
    wk.terminate();
    wk = null;
  }
  for (const p of pend.values()) p.no(Object.assign(Error('cancelled'), { cancel: true }));
  pend.clear();
}
async function ask(m) {
  const src = await engineSrc();
  if (!wk) {
    wk = new Worker(src);
    wk.onmessage = e => {
      const p = pend.get(e.data.n);
      if (p) {
        pend.delete(e.data.n);
        p.ok(e.data.r);
      }
    };
    wk.onerror = e => {
      const x = Error(e.message || tr('noEngine'));
      for (const p of pend.values()) p.no(x);
      pend.clear();
      wk = null;
    };
  }
  return new Promise((ok, no) => {
    const n = ++seq;
    pend.set(n, { ok, no });
    wk.postMessage({ ...m, n });
  });
}

// ---- a part: open, compute, show --------------------------------
let cur = null,
  job = 0;
const MESH = new Map();
const U8 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
const unpack = m => ({
  lo: m.lo,
  sc: m.sc,
  p: new Uint16Array(U8(m.p).buffer),
  n: new Int8Array(U8(m.n).buffer),
  i: m.w === 2 ? new Uint16Array(U8(m.i).buffer) : new Uint32Array(U8(m.i).buffer),
  nt: m.nt,
});
function toGeo(m) {
  const g = new THREE.BufferGeometry(),
    N = m.p.length,
    P = new Float32Array(N);
  for (let i = 0; i < N; i++) P[i] = m.lo[i % 3] + m.p[i] * m.sc[i % 3];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(m.n, 3, true));
  g.setIndex(new THREE.BufferAttribute(m.i, 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}
const base = p =>
  p
    .split('/')
    .pop()
    .replace(/\.scad$/, '');
const srcHash = (path, dp) =>
  Core.hash(
    [...dp]
      .sort()
      .map(k => k + FILES[k])
      .join('\n'),
  );
function open(path, keep) {
  const ps = Params.read(FILES[path]);
  const same = cur && cur.path === path;
  cur = {
    path,
    ps,
    ch: same && keep ? cur.ch : {},
    fine: same && keep ? cur.fine : false,
    preset: same && keep ? cur.preset : '',
    up: same ? cur.up : null,
    d: same ? cur.d : null,
    hist: same ? cur.hist : {},
  };
  for (const k of Object.keys(cur.ch)) if (!ps.some(p => p.k === k)) delete cur.ch[k];
  try {
    localStorage.setItem('optsys-viewer-last', path);
    if (location.hash !== '#' + base(path)) location.hash = base(path);
  } catch {}
  cards();
  if (!same) {
    sel = null;
    $('#ex').value = 0;
    view.e = 0;
    clearScene();
  }
  panel();
  return build(!same);
}
async function build(first) {
  const me = ++job,
    c = cur;
  if (pend.size) killWorker();
  c.err = null;
  const dp = Params.deps(FILES, c.path);
  if (dp.miss?.length) {
    c.err = tr('missing', [...new Set(dp.miss)].join(', '));
    load('');
    panel();
    return;
  }
  const plain = !Object.keys(c.ch).length && !c.fine,
    h = srcHash(c.path, dp);
  let d = null;
  const t0 = performance.now();
  try {
    if (plain && REPO.cache?.[base(c.path)] === h) {
      load(tr('opening'));
      const j = await jget('cache/' + base(c.path) + '.json');
      if (me !== job) return;
      for (const [k, m] of Object.entries(j.mesh)) if (!MESH.has(k)) MESH.set(k, toGeo(unpack(m)));
      d = j;
    } else {
      load(tr(wkSrc ? 'computing' : 'starting'));
      const files = {};
      for (const k of dp) files[k] = FILES[k];
      const r = await ask({ t: 'asm', files, path: c.path, defs: Params.view(c.ps, c.ch, c.fine) });
      if (me !== job) return;
      if (r.error && c.only && c.only !== 'assembly' && !c.ch.part && c.ps.some(p => p.k === 'part')) {
        c.ch.part = c.only; // a preset made for one printed part, not for the assembly
        return build(first);
      }
      if (r.error) {
        c.err = r.error;
        load('');
        panel();
        return;
      }
      const todo = [...new Map(r.bodies.filter(b => !MESH.has(b.key)).map(b => [b.key, b])).values()];
      let i = 0,
        bad = [];
      for (const b of todo) {
        load(tr('mesh', ++i, todo.length));
        const m = await ask({ t: 'body', text: b.text });
        if (me !== job) return;
        if (m.p) MESH.set(b.key, toGeo(m));
        else if (m.error) bad.push((b.name || tr('piece')) + ': ' + m.error);
      }
      for (const b of r.bodies) delete b.text;
      d = r;
      if (bad.length) c.err = bad.join('\n');
    }
    d.ms = performance.now() - t0;
    c.d = d;
    if (MESH.size > 160) {
      const use = new Set(d.bodies.map(b => b.key));
      for (const [k, g] of MESH)
        if (!use.has(k)) {
          g.dispose();
          MESH.delete(k);
        }
    }
    load('');
    place();
    scene3();
    panel();
    if (first) fit(VW.iso);
  } catch (x) {
    if (x.cancel || me !== job) return;
    load('');
    c.err = String(x.message || x);
    panel();
  }
}

// ---- place everything: bodies, hardware, and the way each item comes out ----------
let items = [],
  probs = [],
  notes = [];
const mats = m => new M4().set(...m),
  vv = a => v3(a[0], a[1], a[2]);
function place() {
  const d = cur.d;
  items = [];
  probs = [];
  notes = [];
  const bodies = [];
  const tint = new Map();
  d.bodies.forEach((b, i) => {
    const g = MESH.get(b.key);
    if (!g || (b.name === 'tube' && d.hw.some(h => h.k === 'torus'))) return;
    const M = mats(b.m),
      bx = g.boundingBox.clone().applyMatrix4(M),
      it = { b, i, geo: g, m: M, box: bx, off: v3(0, 0, 0), name: null };
    if (b.glass) {
      it.kind = /red/.test(b.name || '') || (b.color[0] > 0.9 && b.color[1] < 0.2) ? 'beam' : 'glass';
      it.mat = 'glass';
      it.name = b.name ? bodyName(b) : tr('glass');
    } else if (b.ctx) {
      it.kind = 'ctx';
      it.mat = 'ctx';
      it.name = b.name ? tr('otherPart', bodyName(b)) : tr('ref');
    } else if (/^(hardware|screws?|nuts?)$/.test(b.name || '')) {
      it.kind = 'hw';
      it.mat = 'steel';
      it.name = tr('drawnHw');
    } else {
      it.kind = 'body';
      const w = b.color && Math.min(...b.color.slice(0, 3)) > 0.93,
        k = (b.color || []).join();
      if (b.name === 'tube') it.mat = 'ptfe';
      else if (w) it.mat = 'white';
      else {
        if (!tint.has(k)) tint.set(k, ['body', 'second', 'third', 'dark', 'brass'][Math.min(tint.size, 4)]);
        it.mat = tint.get(k);
      }
      it.name = bodyName(b);
      bodies.push(it);
    }
    items.push(it);
  });
  if (bodies.length === 1 && !bodies[0].b.name) bodies[0].name = tr('Piece');
  const main = bodies.slice().sort((a, b) => vol(b.box) - vol(a.box))[0];
  // printed bodies move apart in the direction they are already offset
  const ctr = it => it.box.getCenter(v3()),
    sib = main ? bodies.filter(i => i.b.key === main.b.key) : [],
    lanes = new Map(),
    hw0 = items.filter(i => i.kind === 'hw');
  if (sib.length > 1) {
    const c = sib.reduce((b, i) => b.union(i.box), new THREE.Box3()).getCenter(v3());
    for (const it of sib) {
      const q = ctr(it).sub(c);
      if (q.length() > 0.5) it.off.copy(q.normalize().multiplyScalar(Math.max(...it.box.getSize(v3()).toArray()) * 0.7));
    }
  }
  const c0 = main ? ctr(main) : v3(),
    S0 = main ? main.box.getSize(v3()).toArray() : [1, 1, 1],
    thin = S0.indexOf(Math.min(...S0)),
    flat = S0[thin] < 0.75 * Math.max(...S0) ? thin : 2,
    GR = new Map();
  for (const it of [...bodies, ...hw0, ...items.filter(i => i.kind === 'glass')]) {
    if (sib.includes(it)) continue;
    const k = it.b.key;
    const same = [...GR.values()].find(
      g =>
        g[0].b.key === k &&
        (() => {
          const u = g.reduce((b, i) => b.union(i.box), new THREE.Box3()).union(it.box),
            c = u.getCenter(v3()).sub(c0);
          return (
            ['x', 'y', 'z'].every((a, j) => Math.abs(c[a]) / (S0[j] / 2) < 0.55) &&
            Math.abs(ctr(it).sub(c0).getComponent(flat) - ctr(g[0]).sub(c0).getComponent(flat)) < 4
          );
        })(),
    );
    if (same) same.push(it);
    else GR.set(it, [it]);
  }
  for (const g of GR.values()) {
    const bx = g.reduce((b, i) => b.union(i.box), new THREE.Box3()),
      q = bx.getCenter(v3()).sub(c0).toArray(),
      r = q.map((x, i) => x / (S0[i] / 2)),
      a = r.map(Math.abs),
      mx = Math.max(...a),
      k = mx > 0.55 ? a.indexOf(mx) : flat,
      s = q[k] < -0.001 ? -1 : 1,
      key = k + ',' + s;
    (lanes.get(key) || lanes.set(key, []).get(key)).push({ g, bx, k, s, at: Math.abs(q[k]) });
  }
  for (const L of lanes.values()) {
    L.sort((a, b) => a.at - b.at);
    let run = -1e9;
    for (const o of L) {
      const mn = b => (o.s > 0 ? b.min.getComponent(o.k) : -b.max.getComponent(o.k)),
        MX = b => (o.s > 0 ? b.max.getComponent(o.k) : -b.min.getComponent(o.k)),
        want = Math.max(Math.max(MX(main.box) + 8, run + 6) - mn(o.bx), 0);
      for (const it of o.g) it.off.setComponent(o.k, o.s * want);
      run = MX(o.bx) + want;
    }
  }
  const B = bodies.map(it => ({ it, inv: it.m.clone().invert(), bvh: it.geo.bvh || (it.geo.bvh = new LIB.MeshBVH(it.geo)) }));
  const ray = new THREE.Ray(),
    cast = (b, p, u) => {
      ray.origin.copy(p).applyMatrix4(b.inv);
      ray.direction.copy(u).transformDirection(b.inv);
      const h = b.bvh
        .raycast(ray, THREE.DoubleSide)
        .map(x => x.distance)
        .sort((a, c) => a - c);
      return h.filter((x, i) => !i || x - h[i - 1] > 1e-4);
    };
  const DIR = v3(0.5341, 0.2673, 0.8018).normalize(),
    DIR2 = v3(-0.3317, 0.7411, -0.5837).normalize(),
    inB = (b, p) => b.it.box.containsPoint(p) && cast(b, p, DIR).length % 2 === 1 && cast(b, p, DIR2).length % 2 === 1,
    inside = p => B.find(b => inB(b, p));
  const free = (b, pts, u) => pts.every(p => !cast(b, p, u).length);
  const hw = d.hw.map(h => ({ ...h })),
    owner = h => {
      const n = h.k === 'nut' ? h : hw.find(o => o.k === 'nut' && coax(h, o));
      if (n && n.body !== undefined) return B.find(b => b.it.i === n.body);
      let best = null,
        bd = 1e9;
      for (const b of B) {
        const x = b.it.box.distanceToPoint(vv(h.p));
        const k = x + (b.it === main ? 0 : 0.01);
        if (k < bd) {
          bd = k;
          best = b;
        }
      }
      return best;
    };
  for (const h of hw) {
    const p = vv(h.p),
      u = vv(h.u).normalize(),
      o = owner(h),
      off = v3();
    let m,
      parts = [],
      out = v3();
    const L = h.l || 0;
    const add = (k, a, b, e, M) => {
        for (const [g, mt, dy] of HWG[k](a, b, e)) parts.push({ geo: g, mat: mt, m: dy ? mul(M, T(0, dy, 0)) : M });
      },
      U = u.toArray(),
      nU = u.clone().negate().toArray();
    if (h.knob === undefined && h.k === 'kcap') {
      h.knob = h.e || 16;
      h.kh = h.knob >= 16 ? 9 : 7;
      h.kb = 4;
    }
    if (['cap', 'csk', 'hexh', 'kcap'].includes(h.k)) {
      add(h.k === 'kcap' ? 'cap' : h.k, h.d, L, h.e, along(h.p, nU));
      if (h.k === 'kcap') parts.push({ geo: knobGeo(h.knob, h.kh), mat: 'knob', m: mul(along(h.p, nU), T(0, -h.kb, 0)) });
      out.copy(u).multiplyScalar(-(L + 10));
    } else if (h.k === 'step') {
      const M = along(h.p, nU);
      if (h.hh)
        parts.push({
          geo: h.hex
            ? geo('sh' + h.hd + h.hh, () => hexPrism(h.hd, h.hh, 0))
            : geo('sc' + h.hd + h.hh, () => socketHead(h.hd, h.hh, h.d * 0.8)),
          mat: 'steel',
          m: M,
        });
      parts.push(
        { geo: geo('st' + h.d + ',' + L, () => shaft(h.d, L, -L)), mat: 'steel_r', m: M },
        { geo: geo('st' + h.d2 + ',' + h.l2, () => shaft(h.d2, h.l2, -h.l2)), mat: 'steel_r', m: mul(M, T(0, -L, 0)) },
      );
      out.copy(u).multiplyScalar(-(L + h.l2 + 10));
    } else if (h.k === 'nut') {
      add('nut', h.d, 0, h.e, along(h.p, U, h.ref));
      const af = NUTAF[h.d],
        t = NUTT[h.d],
        x = h.ref ? vv(h.ref) : perp(u),
        y = v3().crossVectors(u, x),
        cand = [];
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        cand.push(x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)));
      }
      cand.sort((a, b) => Math.abs(b.y) - Math.abs(a.y) + (Math.abs(b.z) - Math.abs(a.z)));
      const pts = w => {
          const s = v3().crossVectors(u, w).normalize();
          return [
            p,
            p.clone().addScaledVector(s, af / 2 - 0.35),
            p.clone().addScaledVector(s, -af / 2 + 0.35),
            p.clone().addScaledVector(u, t / 2 - 0.12),
            p.clone().addScaledVector(u, -t / 2 + 0.12),
          ];
        },
        ring = [
          p,
          ...[0, 1, 2, 3, 4, 5].map(i => {
            const a = (i * Math.PI) / 3;
            return p
              .clone()
              .addScaledVector(x, Math.cos(a) * (af / 2 - 0.2))
              .addScaledVector(y, Math.sin(a) * (af / 2 - 0.2));
          }),
        ];
      let w = null;
      if (o) {
        w =
          cand.find(c => free(o, pts(c), c)) ||
          (free(o, ring, u) ? u.clone() : free(o, ring, u.clone().negate()) ? u.clone().negate() : null);
      }
      h.exit = !!w || !o;
      out.copy(w || u).multiplyScalar(14 + af);
    } else if (h.k === 'grub') {
      add('grub', h.d, L, h.e, along(h.p, U));
      const mid = p.clone().addScaledVector(u, L / 2),
        f = B.length ? B.reduce((n, b) => n + cast(b, mid, u).length, 0) : 0,
        g = B.length ? B.reduce((n, b) => n + cast(b, mid, u.clone().negate()).length, 0) : 0;
      h.exit = !f || !g;
      out.copy(u).multiplyScalar(((f && !g) || f > g ? -1 : 1) * (L + 10));
    } else if (HWG[h.k]) {
      const e = h.k === 'ring' ? (Array.isArray(h.e) ? h.e : [h.d * 0.5, 'st']) : h.e;
      add(h.k, h.d, L, e, along(h.p, U, h.ref));
      out.copy(h.k === 'ball' ? v3(0, 0, 1) : u).multiplyScalar(h.k === 'ball' ? 12 : L + 10);
      if (
        h.k !== 'ball' &&
        o &&
        p
          .clone()
          .addScaledVector(u, L / 2)
          .sub(o.it.box.getCenter(v3()))
          .dot(u) < 0
      )
        out.negate();
    } else continue;
    if (o) off.copy(o.it.off);
    const it = { kind: h.ctx ? 'ctx' : 'hw', h, parts, off: off.add(h.ctx ? v3() : out), name: hwName(h), p, u, o };
    if (h.ctx) {
      it.off.set(0, 0, 0);
      for (const q of parts) q.mat = 'rod';
    }
    items.push(it);
  }
  for (const o of d.other) {
    if (o.color && o.color[3] < 1) {
      if (o.t === 'cyl')
        items.push({
          kind: 'beam',
          geo: geo(`bm${o.r1},${o.h}`, () => cyl(o.r1, o.h, 0, 40)),
          mat: 'beam',
          m: along(o.p, o.u),
          off: v3(),
          name: tr('beam'),
        });
      else if (o.t === 'box')
        items.push({
          kind: 'glass',
          geo: geo('ub', () => new THREE.BoxGeometry(1, 1, 1)),
          mat: 'glass',
          m: mats(o.m),
          off: v3(0, 0, 18),
          name: `${tr('glass')} ${o.s.map(x => fmt(x)).join(' × ')}`,
          list: true,
        });
      continue;
    }
    const g =
      o.t === 'cyl'
        ? o.fn === 6
          ? geo(`hx${o.r1},${o.h}`, () => cyl(o.r1, o.h, 0, 6))
          : geo(`cc${o.r1},${o.r2},${o.h}`, () => cyl(o.r1, o.h, 0, 48, o.r2))
        : geo('ub', () => new THREE.BoxGeometry(1, 1, 1));
    items.push({ kind: 'ctx', geo: g, mat: 'ctx', m: o.t === 'cyl' ? along(o.p, o.u) : mats(o.m), off: v3(), name: tr('ref') });
  }
  check(B, inB, hw);
  up(hw);
}
const vol = b => {
    const s = b.getSize(v3());
    return s.x * s.y * s.z;
  },
  perp = u => {
    const x = Math.abs(u.z) < 0.7 ? v3(0, 0, 1) : v3(1, 0, 0);
    return x.addScaledVector(u, -x.dot(u)).normalize();
  };
const coax = (a, b) => {
  const u = vv(b.u),
    d = vv(a.p).sub(vv(b.p));
  return Math.abs(vv(a.u).dot(u)) > 0.99 && d.addScaledVector(u, -d.dot(u)).length() < 0.8 && vv(a.p).distanceTo(vv(b.p)) < (a.l || 0) + 12;
};
const knobGeo = (D, h) =>
  geo(`knob${D},${h}`, () => {
    const s = new THREE.Shape(),
      n = Math.round(D * 1.9),
      N = n * 6;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * 2 * Math.PI,
        r = D / 2 - 0.3 + 0.3 * Math.cos(a * n);
      s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a));
    }
    const g = new THREE.ExtrudeGeometry(s, {
      depth: h - 1,
      bevelEnabled: true,
      bevelSize: 0.5,
      bevelThickness: 0.5,
      bevelOffset: -0.5,
      bevelSegments: 1,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0.5, 0);
    return g;
  });

// ---- checks: does it fit, does it touch plastic? ------------------------------------
function check(B, inB, hw) {
  const seen = new Map(),
    say = (t, it) => {
      const k = seen.get(t);
      if (k) {
        k.its.push(it);
      } else {
        const o = { t, its: [it] };
        seen.set(t, o);
        probs.push(o);
      }
    };
  for (const it of items) {
    const h = it.h;
    if (!h) continue;
    const { p, u } = it,
      x = h.ref ? vv(h.ref) : perp(u),
      y = v3().crossVectors(u, x),
      at = (r, a, k) =>
        p
          .clone()
          .addScaledVector(x, r * Math.cos(a))
          .addScaledVector(y, r * Math.sin(a))
          .addScaledVector(u, k);
    if (h.k === 'nut') {
      const af = NUTAF[h.d] - (h.d === 3 ? 0.1 : h.d === 4 ? 0.1 : 0),
        t = NUTT[h.d],
        bad = g => {
          let n = 0;
          for (const z of [-t / 2 + 0.15, 0, t / 2 - 0.15])
            for (let i = 0; i < 12; i++) {
              const r = (i % 2 ? af / 2 : af / 2 / Math.cos(Math.PI / 6)) - 0.2;
              if (B.some(b => inB(b, at(r, (i * Math.PI) / 6 + g, z)))) n++;
            }
          return n;
        };
      let n = bad(0);
      if (n > 2 && h.src === 'drawn' && bad(Math.PI / 6) <= 2) {
        n = 0;
        const q = new M4().makeRotationY(Math.PI / 6);
        for (const z of it.parts) z.m = mul(z.m, q);
      }
      if (n > 2) say(tr('noRoom', it.name), it);
      if (!h.exit) notes.push({ t: tr('noWay', it.name), its: [it] });
      if (h.alone) notes.push({ t: tr('noScrew', it.name), its: [it] });
    } else if (['cap', 'csk', 'hexh', 'kcap', 'grub'].includes(h.k) || h.k === 'rod') {
      if (h.k === 'rod' && h.ctx && h.d >= 10) continue;
      const L = h.l,
        n = Math.max(6, Math.round(L / 1)),
        r = h.d / 2 - 0.12;
      let c = 0;
      for (let i = 0; i < n; i++) {
        const z = ((i + 0.5) * L) / n;
        let k = 0;
        for (let j = 0; j < 8; j++) if (B.some(b => inB(b, at(r, (j * Math.PI) / 4 + 0.2, z)))) k++;
        if (k > (h.k === 'rod' && !h.ctx ? 4 : 1)) c++;
      }
      const l = (c * L) / n;
      h.touch = l;
      if (l > 1.2) say(tr('touches', it.name, fmt(l)), it);
    }
  }
  // does the screw engage the whole nut?
  for (const it of items) {
    const h = it.h;
    if (!h || h.k !== 'nut' || h.alone) continue;
    const nt = NUTT[h.d];
    let best = -1,
      nm = '';
    for (const s of hw) {
      if (
        !['cap', 'csk', 'hexh', 'kcap', 'grub', 'step', 'rod'].includes(s.k) ||
        s.ctx ||
        !coax(h, s) ||
        (s.k !== 'step' && s.k !== 'rod' && s.d !== h.d)
      )
        continue;
      const k = it.p.clone().sub(vv(s.p)).dot(vv(s.u)),
        L = s.l + (s.l2 || 0),
        ov = Math.min(k + nt / 2, L) - Math.max(k - nt / 2, 0);
      if (ov > best) {
        best = ov;
        nm = hwName(s);
      }
    }
    if (nm && best < nt * 0.7) say(tr('engages', nm, fmt(Math.max(best, 0)), fmt(nt), h.d), it);
  }
  const j = new Map();
  for (const n of notes) {
    const k = j.get(n.t);
    if (k) k.its.push(...n.its);
    else j.set(n.t, n);
  }
  notes = [...j.values()];
}
// up = away from the post; with no post, cage rods lie down; otherwise the file's Z axis
function up(hw) {
  if (cur.up) return;
  const snap = v => {
    const a = v.toArray().map(Math.abs),
      k = a.indexOf(Math.max(...a)),
      o = v3();
    o.setComponent(k, Math.sign(v.getComponent(k)));
    return o;
  };
  const main = items.find(i => i.kind === 'body'),
    c = main ? main.box.getCenter(v3()) : v3(),
    post = hw.find(h => h.k === 'rod' && h.ctx && h.d >= 12),
    st = hw.find(h => h.stud || (h.k === 'grub' && h.d === 4 && h.l === 10 && h.src === 'hw')),
    rods = hw.filter(h => h.k === 'rod' && h.ctx && h.d <= 8);
  if (post) {
    const m = vv(post.p).addScaledVector(vv(post.u), post.l / 2);
    const k = vv(post.u);
    cur.up = snap(k.multiplyScalar(c.clone().sub(m).dot(k) > 0 ? 1 : -1));
  } else if (st) cur.up = snap(vv(st.u).negate());
  else if (rods.length >= 4 && rods.every(r => Math.abs(r.u[2]) > 0.9)) cur.up = v3(0, 1, 0);
  else cur.up = v3(0, 0, 1);
}
