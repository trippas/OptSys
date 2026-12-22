// Builds the viewer into _site/: the page, the OpenSCAD engine, the sources of
// every part and each assembly already computed with its default values.
//   node build.mjs            everything
//   node build.mjs clamp      only the parts whose path contains "clamp"
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { build } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const site = path.join(here, '_site');
const only = process.argv[2];
const read = f => fs.readFileSync(path.join(here, 'src', f), 'utf8');
const load = (f, name) => new Function(`${read(f)}\nreturn ${name}`)();
const git = f => execSync(`git -C "${root}" log -1 --format=${f}`).toString().trim();
fs.mkdirSync(path.join(site, 'cache'), { recursive: true });

// ---- page: everything inline, so it also works where separate scripts are blocked
const lib = await build({ entryPoints: [path.join(here, 'src/lib.js')], bundle: true, minify: true, format: 'iife', write: false });
const parts = {
  LIB: lib.outputFiles[0].text,
  CORE: read('core.js'),
  ENGINE: read('engine.js'),
  WORKER: read('worker.js'),
  PARAMS: read('params.js'),
  APP: ['i18n.js', 'geo.js', 'app.js', 'branches.js', 'ui.js'].map(read).join('\n'),
};
let html = read('page.html');
for (const [k, v] of Object.entries(parts)) html = html.replace(`/*${k}*/`, () => v.replaceAll('</script', '<\\/script'));
fs.writeFileSync(path.join(site, 'index.html'), html);
fs.writeFileSync(path.join(site, '.nojekyll'), '');

// ---- engine: openscad-wasm as a plain script, compiled once per worker
const wasmJs = path.join(here, 'node_modules/openscad-wasm/openscad.js');
let js = fs.readFileSync(wasmJs, 'utf8');
const once = 'const wasmBinary = await wasm();';
if (!js.includes(once)) throw Error('openscad-wasm changed: review this patch');
js = js.replace(once, 'const wasmBinary = await (globalThis.__wasm ??= wasm());');
js = js.replace('export { createOpenSCAD };', '').replace('import.meta.url', 'self.location.href');
const version = JSON.parse(fs.readFileSync(path.join(path.dirname(wasmJs), 'package.json'))).version;
const engine = { note: `openscad-wasm ${version} (npm), GPL-2, gzip in base64`, gz: zlib.gzipSync(js, { level: 9 }).toString('base64') };
fs.writeFileSync(path.join(site, 'engine.json'), JSON.stringify(engine));

// ---- sources
const files = {};
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(p);
    else if (/\.(scad|json)$/.test(e.name)) files[p] = fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
  }
  if (dir === 'lib') walk('parts');
})('lib');

// ---- assemblies
const Core = load('core.js', 'Core');
const Params = load('params.js', 'Params');
const { createOpenSCAD } = await import(wasmJs);
const engineOf = load('engine.js', 'Engine')(createOpenSCAD, Core);
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const repoFile = path.join(site, 'repo.json');
let cache = {};
if (only && fs.existsSync(repoFile)) cache = JSON.parse(fs.readFileSync(repoFile)).find(r => r.cache)?.cache || {};
let failed = 0;
for (const p of Object.keys(files).filter(p => /^parts\/.*\.scad$/.test(p) && (!only || p.includes(only)))) {
  const start = Date.now();
  const id = path.basename(p, '.scad');
  const used = [...Params.deps(files, p)].sort();
  const src = Object.fromEntries(used.map(k => [k, files[k]]));
  const r = await engineOf.assembly({ files: src, path: p, defs: Params.view(Params.read(files[p]), {}) });
  if (r.error) {
    console.log(`FAIL  ${p}\n${r.error}`);
    failed++;
    continue;
  }
  const mesh = {};
  for (const b of r.bodies) {
    if (mesh[b.key]) continue;
    const m = await engineOf.body(b.text);
    if (m.p) mesh[b.key] = { lo: m.lo, sc: m.sc, p: b64(m.p), n: b64(m.n), i: b64(m.i), w: m.i.BYTES_PER_ELEMENT, nt: m.nt };
    else if (m.error) {
      console.log(`FAIL  ${p}, ${b.name || 'a body'}\n${m.error}`);
      failed++;
    }
  }
  cache[id] = Core.hash(used.map(k => k + files[k]).join('\n'));
  const bodies = r.bodies.map(({ text, ...b }) => b);
  fs.writeFileSync(
    path.join(site, 'cache', `${id}.json`),
    JSON.stringify({ bodies, hw: r.hw, other: r.other, log: r.log, warn: r.warn, mesh }),
  );
  for (const w of r.warn) console.log(`warn  ${id}: ${w}`);
  console.log(`ok    ${id}, ${Date.now() - start} ms`);
}

const repo = { repo: process.env.GITHUB_REPOSITORY || 'trippas/OptSys', commit: git('%h'), date: git('%cs') };
// what the branch menu needs: the commits already in main and the git id of every file
const sh = c => execSync(`git -C "${root}" ${c}`, { maxBuffer: 1e8 }).toString().trim().split('\n');
const commits = sh('rev-list HEAD').map(c => c.slice(0, 10));
const blobs = Object.fromEntries(
  sh('ls-tree -r HEAD lib parts')
    .map(l => /^\S+ blob (\S+)\t(.*)$/.exec(l))
    .filter(m => m && files[m[2]] !== undefined)
    .map(m => [m[2], m[1]]),
);
const rows = [repo, { cache }, { commits, blobs }, ...Object.entries(files).map(([path, text]) => ({ path, text }))];
fs.writeFileSync(repoFile, `[\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n]\n`);
process.exitCode = failed ? 1 : 0;
