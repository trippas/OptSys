// Opens the built workshop in Chrome, tries every part and draws the gallery images
// (thumbs.json). Fails if a part does not load, does not find its place, has a nut
// inside plastic, or if an example shows a problem.
//   CHROME=/path/to/chrome node thumbs.mjs [text in the id]   (default: the installed Chrome)
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { start } from '../viewer/serve.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)),
  viewer = path.join(here, '../viewer'),
  out = path.join(viewer, '_site/workshop/thumbs.json');
const { chromium } = createRequire(path.join(viewer, 'package.json'))('playwright-core');
const only = process.argv[2] || '';
const server = await start(8125),
  browser = await chromium.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
  });
let failed = 0;
const fail = (...a) => {
  console.log('FAIL ', ...a);
  failed++;
};
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
page.on('pageerror', e => fail(e.message));
await page.goto('http://localhost:8125/workshop/');
await page.waitForFunction('window.READY || window.FAIL', null, { timeout: 90000 });
if (await page.evaluate('window.FAIL')) fail(await page.evaluate('window.FAIL'));

// ---- helpers inside the page
await page.evaluate(() => {
  APP.opts.rays = false; // only the examples need them
  window.settle = async () => {
    for (let i = 0; i < 6; i++) {
      await Promise.allSettled(Object.values(APP.wait));
      await new Promise(r => setTimeout(r, 8));
    }
  };
  // points on the surface of each nut, inside a printed body?
  const ray = new THREE.Ray(),
    AF = { 3: 5.5, 4: 7, 6: 10 },
    TH = { 3: 2.3, 4: 3.15, 6: 5.2 },
    DIRS = [
      [0.31, 0.77, 0.55],
      [-0.62, 0.21, 0.75],
      [0.48, -0.66, 0.57],
    ].map(d => new THREE.Vector3(...d).normalize());
  window.nutsInPlastic = id => {
    const bodies = APP.PARTS[id].filter(b => b.grp !== 'leaf' && b.mat !== 'aluminium').map(b => ({ ...b, inv: b.m.clone().invert() })),
      inside = (b, p) =>
        DIRS.filter(d => {
          ray.origin.copy(p).applyMatrix4(b.inv);
          ray.direction.copy(d);
          return APP.bvh(b.geo).raycast(ray, THREE.DoubleSide).length % 2;
        }).length > 1;
    const bad = [];
    for (const h of APP.CAT()[id].hw.filter(h => h.k === 'nut')) {
      const y = new THREE.Vector3(...h.u),
        x = h.ref ? new THREE.Vector3(...h.ref) : Math.abs(y.z) < 0.7 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
      x.addScaledVector(y, -x.dot(y)).normalize();
      const z = new THREE.Vector3().crossVectors(x, y);
      let n = 0;
      for (const k of [-0.48, 0, 0.48])
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12,
            r = ((AF[h.d] / 2) * 0.985) / Math.cos((a % (Math.PI / 3)) - Math.PI / 6);
          const p = new THREE.Vector3(...h.p)
            .addScaledVector(y, k * TH[h.d])
            .addScaledVector(x, r * Math.cos(a))
            .addScaledVector(z, r * Math.sin(a));
          if (bodies.some(b => inside(b, p))) n++;
        }
      if (n > 1) bad.push(`M${h.d} nut at ${h.p.map(v => v.toFixed(1))}: ${n} of 72 points`);
    }
    return bad;
  };
});

// ---- every variant: it finds its place in the first example, and gets its image
const thumbs = only && fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {};
const checked = new Set();
let nuts = 0;
const list = (await page.evaluate('APP.variants()')).filter(v => v[2].includes(only));
for (const [t, p, key] of list) {
  const r = await page.evaluate(
    async ([t, p]) => {
      APP.EX[0][1]();
      APP.sel(null);
      const it = APP.autoAdd(t, p);
      await settle();
      if (!it) return { err: 'no place for it' };
      const said = APP.check().map(q => q.t),
        s = APP.snap();
      APP.restore(s);
      const same = APP.snap() === s;
      APP.inspect(APP.mk(t, p));
      await settle();
      const g = APP.renderer,
        c = APP.cam;
      g.setPixelRatio(1);
      g.setSize(640, 480, false);
      c.clearViewOffset();
      c.aspect = 4 / 3;
      c.updateProjectionMatrix();
      APP.insp().fit = true;
      APP.inspBuild(true);
      g.render(APP.scene2, c);
      const k = document.createElement('canvas');
      k.width = 280;
      k.height = 210;
      const x = k.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(g.domElement, 0, 0, 280, 210);
      APP.inspEnd();
      return { said, same, img: k.toDataURL('image/webp', 0.86), ids: APP.TYPES[t].parts?.(it) || [] };
    },
    [t, p],
  );
  if (r.err) {
    fail(key, r.err);
    continue;
  }
  thumbs[key] = r.img;
  if (!r.same) fail(key, 'is not saved and loaded the same');
  for (const id of r.ids)
    if (!checked.has(id)) {
      checked.add(id);
      for (const b of await page.evaluate(id => nutsInPlastic(id), id)) fail(id, b);
      nuts += await page.evaluate(id => APP.CAT()[id].hw.filter(h => h.k === 'nut').length, id);
    }
  console.log('ok   ', key, r.said.join('; '));
}
console.log(`${checked.size} exports, ${nuts} nuts`);

// ---- the examples have no problems and light reaches a screen
if (!only)
  for (let i = 0; i < 3; i++) {
    const r = await page.evaluate(async i => {
      APP.opts.rays = true;
      APP.sel(null);
      APP.EX[i][1]();
      await settle();
      APP.update();
      return {
        n: APP.EX[i][0],
        said: APP.check().map(q => q.t),
        lit: APP.S().items.filter(q => APP.TYPES[q.t].screen && APP.spot(q)).length,
      };
    }, i);
    if (r.said.length || !r.lit) fail(`example "${r.n}"`, r.said.join('; ') || 'no light on its screens');
    else console.log('ok   ', `example "${r.n}"`);
  }
fs.writeFileSync(out, JSON.stringify(thumbs));
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
