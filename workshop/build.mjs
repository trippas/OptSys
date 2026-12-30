// Builds the workshop into ../viewer/_site/workshop/: the page, and every part of
// parts/ exported from its .scad with the engine of the viewer.
//   node build.mjs            everything
//   node build.mjs iris       only the exports whose id contains "iris"
//   node build.mjs --page     only the page
// An export is skipped when neither its .scad files nor its declaration changed.
// Run it after the viewer's build (npm run build in viewer/ does both).
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import { Worker, isMainThread, parentPort } from 'worker_threads';

const here = path.dirname(fileURLToPath(import.meta.url)),
  root = path.dirname(here),
  viewer = path.join(root, 'viewer'),
  site = path.join(viewer, '_site/workshop'),
  need = createRequire(path.join(viewer, 'package.json')); // the dependencies are the viewer's
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const load = (f, name) => new Function(`${read(viewer, 'src', f)}\nreturn ${name}`)();
const Core = load('core.js', 'Core'),
  Params = load('params.js', 'Params');
const partFiles = fs.readdirSync(path.join(here, 'parts')).filter(f => f.endsWith('.js'));
const partText = partFiles.map(f => `// ---- parts/${f}\n(() => {\n${read(here, 'parts', f)}\n})();`).join('\n');

// ---- the exports each part declares in `cat` ---------------------------
const lenses = read(root, 'diagram/src/lenses.js'), // the real lenses, shared with the diagram
  leds = read(root, 'diagram/src/leds.js'); // and the LEDs
const TYPES = new Function('LANG', `${leds}\n${read(here, 'src/common.js')}\n${lenses}\n${partText}\nreturn TYPES`)('en');
const CATALOG = {};
for (const y of Object.values(TYPES)) for (const [id, c] of Object.entries(y.cat || {})) CATALOG[id] = { ...c, stud: !!y.post };

// ---- sources ------------------------------------------------------------
const files = {};
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.scad')) files[p] = read(root, p).replace(/\r\n/g, '\n');
  }
  if (dir === 'lib') walk('parts');
})('lib');
const plain = o => JSON.stringify(o, (k, v) => (typeof v === 'function' || v instanceof RegExp ? String(v) : v));
const engineText = read(here, 'build.mjs') + read(viewer, 'src/core.js') + read(viewer, 'src/engine.js') + read(viewer, 'src/params.js');
const hashOf = c =>
  Core.hash(
    [...Params.deps(files, c.scad)]
      .sort()
      .map(k => k + files[k])
      .join('\n') +
      plain(c) +
      engineText,
  );

// ---- one export ------------------------------------------------------------
// frame: which way the part of the .scad goes into the page (optical axis Z, Y up)
const FRAME = {
  z: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], // as it is: optics along Z
  c: [1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1], // stands on z = 0: Z goes up
  r: [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1], // rail along X
};
const point = (m, p) => [0, 1, 2].map(i => m[i * 4] * p[0] + m[i * 4 + 1] * p[1] + m[i * 4 + 2] * p[2] + m[i * 4 + 3]),
  turn = (m, u) => [0, 1, 2].map(i => m[i * 4] * u[0] + m[i * 4 + 1] * u[1] + m[i * 4 + 2] * u[2]),
  round = (v, n) => (Array.isArray(v) ? v.map(x => round(x, n)) : +v.toFixed(n) + 0);
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');

async function exportPart(engine, id, c) {
  const zc = c.zc || '0',
    want = Object.entries({ zc, ...c.info }).map(([k, v]) => `["${k}", ${v}]`);
  const used = Object.fromEntries([...Params.deps(files, c.scad)].map(k => [k, files[k]]));
  used[c.scad] += `\n${c.code || ''}\necho(WS = [${want.join(', ')}]);\n`;
  const defs = Params.view(Params.read(files[c.scad]), { ...c.defs, ...(c.asm === false ? { part: c.part || 'none' } : {}) });
  const r = await engine.assembly({ files: used, path: c.scad, defs });
  if (r.error) throw Error(r.error);
  const info = Object.fromEntries(JSON.parse(/ECHO: WS = (\[.*\])\s*$/m.exec(r.log)[1].replace(/undef/g, 'null')));
  for (const [k, v] of Object.entries(info)) if (v === null) throw Error(`${k} is undef in ${c.scad}`);

  // the printed bodies: no ghosts, no glass, no neighbours
  const kept = [];
  r.bodies.forEach((b, i) => {
    if ((b.ctx && c.asm !== false) || b.ghost || b.glass || (b.name && c.drop?.test(b.name))) return;
    if (c.asm === false && !b.color) return; // the output of `part`, not of `code`
    if (b.name === 'tube' && r.hw.some(h => h.k === 'torus')) return; // PTFE ring: it comes as hardware
    kept.push({ ...b, idx: i, grp: c.grp?.[b.name] || null });
  });
  if (!kept.length) throw Error('nothing to show');
  const toPage = Core.mm(FRAME[c.frame || 'z'], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -info.zc, 0, 0, 0, 1]);
  // a group the page turns by itself goes back to angle 0
  const sp = c.spin && kept.find(b => b.grp === c.spin),
    a = sp ? -Math.atan2(sp.m[4], sp.m[0]) : 0,
    back = Core.mm(toPage, [Math.cos(a), -Math.sin(a), 0, 0, Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const M = g => (g && g === c.spin ? back : toPage);

  const mesh = [],
    at = new Map(),
    bodies = [],
    box = [
      [1e9, 1e9, 1e9],
      [-1e9, -1e9, -1e9],
    ],
    seen = [];
  for (const b of kept) {
    if (!at.has(b.key)) {
      const m = await engine.body(b.text);
      if (!m.p) throw Error(`${b.name || 'a body'}: ${m.error || 'empty'}`);
      at.set(b.key, mesh.length);
      mesh.push(m);
    }
    const i = at.get(b.key),
      m = mesh[i],
      W = Core.mm(M(b.grp), b.m);
    if (b.grp !== 'leaf')
      for (let k = 0; k < m.p.length; k += 3) {
        const q = point(
          W,
          [0, 1, 2].map(j => m.lo[j] + m.p[k + j] * m.sc[j]),
        );
        for (let j = 0; j < 3; j++) {
          if (q[j] < box[0][j]) box[0][j] = q[j];
          if (q[j] > box[1][j]) box[1][j] = q[j];
        }
      }
    if (!b.grp && !seen.includes(b.name)) seen.push(b.name);
    const mat =
      c.mat?.[b.name] ||
      c.mat?.['*'] ||
      (b.grp === 'ring' ? 'third' : b.grp ? 'second' : ['body', 'second', 'third'][Math.min(2, seen.indexOf(b.name))]);
    bodies.push({ i, m: round(W, 5), mat, grp: b.grp });
  }

  const mid = [0, 1, 2].map(j => (box[0][j] + box[1][j]) / 2),
    hw = [];
  for (const h0 of r.hw) {
    if (h0.ctx || (h0.stud && !c.stud)) continue; // rods and posts are parts of their own
    if (c.asm === false && h0.src !== 'hw') continue;
    let h = { k: h0.k, d: h0.d, l: h0.l || 0, p: h0.p, u: h0.u };
    for (const k of ['ref', 'd2', 'l2', 'hh', 'hd']) if (h0[k]) h[k] = h0[k];
    if (h0.e ?? h0.knob) h.e = h0.e ?? h0.knob;
    if (h0.stud) h.stud = 1; // the page shows it only with a post
    h.l = +h.l.toFixed(3);
    const own = kept.find(b => b.idx === h0.body)?.grp;
    const place = g => ({ ...h, p: point(M(g), h0.p), u: turn(M(g), h0.u), ...(h0.ref ? { ref: turn(M(g), h0.ref) } : {}) });
    const g = c.hwGrp?.(place(null), info) ?? own ?? null;
    h = place(g);
    if (h.k === 'grub' && [0, 1, 2].reduce((s, j) => s + (h.p[j] + (h.u[j] * h.l) / 2 - mid[j]) * h.u[j], 0) < 0) {
      // the hexagon of a set screw looks outward
      h.p = h.p.map((x, j) => x + h.u[j] * h.l);
      h.u = h.u.map(x => -x);
    }
    if (g) h.grp = g;
    h = c.hw ? c.hw(h, info) : h;
    if (!h) continue;
    for (const k of ['p', 'd', 'l', 'd2', 'l2', 'hh', 'hd']) if (h[k] !== undefined) h[k] = round(h[k], 3);
    for (const k of ['u', 'ref']) if (h[k]) h[k] = round(h[k], 4);
    hw.push(h);
  }
  return {
    file: {
      h: hashOf(c),
      m: mesh.map(m => ({ lo: m.lo, sc: m.sc, p: b64(m.p), n: b64(m.n), i: b64(m.i), w: m.i.BYTES_PER_ELEMENT })),
      b: bodies,
      row: { info, zc: info.zc, box: round(box, 2), hw },
    },
    warn: r.warn,
  };
}

if (!isMainThread) {
  const { createOpenSCAD } = await import(pathToFileURL(need.resolve('openscad-wasm')));
  const engine = load('engine.js', 'Engine')(createOpenSCAD, Core);
  parentPort.on('message', async id => {
    const start = Date.now();
    try {
      const r = await exportPart(engine, id, CATALOG[id]);
      fs.writeFileSync(path.join(site, 'parts', `${id}.json`), JSON.stringify(r.file));
      parentPort.postMessage({ id, ms: Date.now() - start, warn: r.warn });
    } catch (e) {
      parentPort.postMessage({ id, error: String(e?.message || e) });
    }
  });
  parentPort.postMessage({ ready: 1 });
} else {
  const arg = process.argv[2];
  fs.mkdirSync(path.join(site, 'parts'), { recursive: true });

  // ---- page: everything inline, so it also works where separate scripts are blocked
  const { build } = await import(pathToFileURL(need.resolve('esbuild')));
  const lib = await build({
    entryPoints: [path.join(here, 'src/lib.js')],
    bundle: true,
    minify: true,
    format: 'iife',
    write: false,
    nodePaths: [path.join(viewer, 'node_modules')],
  });
  const app = [
    read(viewer, 'src/i18n.js'),
    read(viewer, 'src/geo.js'),
    leds,
    read(here, 'src/common.js'),
    lenses,
    read(root, 'diagram/src/optics.js'), // the 2D optics of the diagrams
    read(here, 'src/shapes.js'),
    partText,
    'sortParts();',
    ...['scene', 'rays', 'checks', 'fit', 'group', 'drag', 'diagram', 'ui', 'examples', 'boot'].map(f => read(here, `src/${f}.js`)),
  ].join('\n');
  let html = read(here, 'src/page.html');
  for (const [k, v] of Object.entries({ LIB: lib.outputFiles[0].text, APP: app }))
    html = html.replace(`/*${k}*/`, () => v.replaceAll('</script', '<\\/script'));
  fs.writeFileSync(path.join(site, 'index.html'), html);

  // ---- exports, several at a time
  let failed = 0;
  if (arg !== '--page') {
    const file = id => path.join(site, 'parts', `${id}.json`),
      same = id => fs.existsSync(file(id)) && JSON.parse(fs.readFileSync(file(id))).h === hashOf(CATALOG[id]);
    const todo = Object.keys(CATALOG).filter(id => (!arg || id.includes(arg)) && !same(id));
    const n = Math.min(todo.length, os.availableParallelism(), 6);
    await Promise.all(
      Array.from(
        { length: n },
        () =>
          new Promise((done, fail) => {
            const w = new Worker(fileURLToPath(import.meta.url));
            w.on('error', fail);
            w.on('message', m => {
              if (m.error) {
                console.log(`FAIL  ${m.id}\n${m.error}`);
                failed++;
              } else if (m.id) {
                for (const t of m.warn) console.log(`warn  ${m.id}: ${t}`);
                console.log(`ok    ${m.id}, ${m.ms} ms`);
              }
              const id = todo.shift();
              if (id) w.postMessage(id);
              else w.terminate().then(done);
            });
          }),
      ),
    );
    const cat = {};
    for (const id of Object.keys(CATALOG)) if (fs.existsSync(file(id))) cat[id] = JSON.parse(fs.readFileSync(file(id))).row;
    fs.writeFileSync(path.join(site, 'parts/catalog.json'), JSON.stringify(cat));
    for (const f of fs.readdirSync(path.join(site, 'parts'))) {
      const id = f.replace('.json', '');
      if (id !== 'catalog' && !CATALOG[id]) fs.rmSync(path.join(site, 'parts', f)); // left over from an older declaration
    }
    // parts of the repository that are not in the workshop: on purpose, or forgotten?
    const used = new Set(Object.values(CATALOG).map(c => c.scad)),
      out = Object.keys(files).filter(p => p.startsWith('parts/') && !p.includes('test_coupons') && !used.has(p));
    if (!arg && out.length) console.log(`note  not in the workshop: ${out.map(p => path.basename(p, '.scad')).join(', ')}`);
  }
  process.exitCode = failed ? 1 : 0;
}
