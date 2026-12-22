// Opens every part of _site/ in Chrome, prints what the viewer's checks find
// and writes the gallery images (_site/thumbs.json). Fails if a part does not open.
//   CHROME=/path/to/chrome node thumbs.mjs   (default: the installed Chrome)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';
import { start } from './serve.mjs';

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '_site');
const server = await start(8124);
const browser = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1008, height: 520 }, locale: 'en-US' });
let failed = 0;
page.on('pageerror', e => {
  console.log('FAIL ', e.message);
  failed++;
});
await page.goto('http://localhost:8124/');
await page.waitForFunction('window.VIEWER?.cur?.d', null, { timeout: 60000 });
const thumbs = {};
for (const p of await page.evaluate(() => Object.keys(VIEWER.FILES()).filter(p => /^parts\/.*\.scad$/.test(p)))) {
  const id = path.basename(p, '.scad');
  const r = await page.evaluate(async p => {
    const V = VIEWER;
    V.view.ctx = false;
    await V.open(p);
    if (V.cur.err) return { err: V.cur.err };
    V.renderer.setPixelRatio(1);
    V.renderer.setSize(480, 360, false);
    V.cam.aspect = 4 / 3;
    V.scene3();
    V.fit(V.VW.iso);
    V.cam.near = 1;
    V.cam.far = 4000;
    V.cam.updateProjectionMatrix();
    V.render();
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 144;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(V.renderer.domElement, 0, 0, 192, 144);
    const line = q => `${q.its.length}x ${q.t}`;
    return { img: c.toDataURL('image/webp', 0.82), bad: V.probs.map(line), note: V.notes.map(line) };
  }, p);
  if (r.err) failed++;
  else thumbs[id] = r.img;
  console.log(
    `${r.err ? 'FAIL ' : 'ok   '} ${id}`,
    [r.err, ...(r.bad || []).map(b => 'CHECK ' + b), ...(r.note || [])].filter(Boolean).join('; '),
  );
}
fs.writeFileSync(path.join(site, 'thumbs.json'), JSON.stringify(thumbs));
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
