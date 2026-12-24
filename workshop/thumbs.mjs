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
  // the nut of each printed knob, in its pocket? (if not, the knob is out of place on its screw)
  window.knobsOff = it => {
    const o = APP.pieces(it).o,
      bad = [];
    o.forEach((k, i) => {
      if (!k.knob) return;
      const nut = o[i - 1],
        P = nut.geo.attributes.position,
        inv = k.m.clone().invert().multiply(nut.m);
      nut.geo.computeBoundingBox();
      const c = nut.geo.boundingBox.getCenter(new THREE.Vector3());
      let n = 0;
      for (let j = 0; j < P.count; j++) {
        ray.origin.fromBufferAttribute(P, j).sub(c).multiplyScalar(0.97).add(c).applyMatrix4(inv);
        if (
          DIRS.filter(d => {
            ray.direction.copy(d);
            return APP.bvh(k.geo).raycast(ray, THREE.DoubleSide).length % 2;
          }).length > 1
        )
          n++;
      }
      const box = b => new THREE.Box3().setFromBufferAttribute(b.geo.attributes.position).applyMatrix4(b.m);
      if (!box(k).expandByScalar(0.3).containsBox(box(nut))) bad.push(`${k.name}: its nut is outside`);
      if (n > P.count * 0.05) bad.push(`${k.name}: ${n} of ${P.count} points of its nut are in the plastic`);
    });
    return bad;
  };
  // collars the page puts on the posts: upright, and around the post
  window.collarsOff = () => {
    const S = APP.solids(),
      box = s => new THREE.Box3().setFromBufferAttribute(s.geo.attributes.position).applyMatrix4(s.m),
      size = new THREE.Vector3();
    const list = S.filter(s => s.geo === APP.PARTS.collar[0].geo);
    const bad = list.filter(s => {
      const b = box(s);
      return (
        Math.abs(b.getSize(size).y - 10) > 0.1 ||
        !S.some(q => q.post && q !== s && q.geo !== s.geo && Math.abs(box(q).max.y - b.min.y) < 0.1)
      );
    });
    return { n: list.length, bad: bad.length };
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
      const off = knobsOff(it);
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
      return { off, said, same, img: k.toDataURL('image/webp', 0.86), ids: APP.TYPES[t].parts?.(it) || [] };
    },
    [t, p],
  );
  if (r.err) {
    fail(key, r.err);
    continue;
  }
  thumbs[key] = r.img;
  for (const b of r.off) fail(key, b);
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

// ---- posts: each part with a post nut, on the top of a post and with a post of its own
const onPosts = list.filter(v => v[0] !== 'poste');
{
  const bad = await page.evaluate(async list => {
    const A = APP,
      out = [],
      v = (x, y, z) => new THREE.Vector3(x, y, z),
      ray = new THREE.Ray();
    let n = 0;
    // the post reaches the base of the part, and the screw of the part goes into it
    const stands = (no, it, x, y, z) => {
      const W = A.world(it),
        P = A.pieces(it).o,
        on = P.filter(p => {
          if (!p.hw) return false;
          p.geo.computeBoundingBox();
          const b = p.geo.boundingBox.clone().applyMatrix4(W.clone().multiply(p.m)),
            c = b.getCenter(v());
          return Math.hypot(c.x - x, c.z - z) < 0.05 && b.min.y < y - 3 && b.max.y > y + 1;
        });
      if (on.length !== 1) no(`${on.length} screws into the post`);
      const near = Math.min(
        ...P.filter(p => p.solid && !p.rod).flatMap(p =>
          [0, 1, 2, 3].map(k => {
            const a = (k * Math.PI) / 2 + 0.3,
              m = W.clone().multiply(p.m).invert(),
              far = 20;
            ray.origin.set(x + 3.6 * Math.cos(a), y - far, z + 3.6 * Math.sin(a)).applyMatrix4(m);
            ray.direction.set(0, 1, 0).transformDirection(m);
            return (A.bvh(p.geo).raycastFirst(ray, THREE.DoubleSide)?.distance ?? 1e9) - far;
          }),
        ),
      );
      if (Math.abs(near) > 0.06) no(`its base is ${near.toFixed(2)} from the post`);
    };
    for (const [t, p, key] of list) {
      const has = A.TYPES[t],
        at = typeof has.at === 'function' ? has.at(A.mk(t, p)) : [];
      if (at.includes('ptop')) {
        const no = q => out.push(`${key} on a post: ${q}`);
        n++;
        A.restore(JSON.stringify({ v: 1, items: [] }));
        A.sel(null);
        const post = A.autoAdd('poste', {});
        A.sel(post);
        const it = A.autoAdd(t, { ...p, ...('post' in has.d ? { post: false } : {}) });
        await settle();
        if (it?.par !== post.id) no('it does not go there');
        else {
          const e = A.world(post).elements;
          stands(no, it, e[12], e[13], e[14]);
          for (const q of A.check()) no(q.t);
        }
      }
      if (at[0]?.startsWith('cage:') && 'post' in has.d) {
        const no = q => out.push(`${key} with its post, on a cage: ${q}`),
          std = at[0].split(':')[1];
        n++;
        A.restore(JSON.stringify({ v: 1, items: [] }));
        const c = A.mk('cage', { std, L: 150 }, { x: -62.5, y: 120, z: 12.5, r: 90, _had: 1 }),
          it = A.mk(t, { ...p, post: true }, { par: c.id, sk: 'eje', s: 75, a: 90 });
        A.S().items = [c, it];
        A.restore(A.snap());
        await settle();
        A.update();
        const now = A.S().items[1],
          e = A.sockets(now).find(s => s.k === 'post');
        if (!e) no('no post');
        else {
          const y = Math.max(...A.solids().filter(s => s.post && s.it === now).map(s => new THREE.Box3().setFromBufferAttribute(s.geo.attributes.position).applyMatrix4(s.m).max.y)),
            x = A.world(now).elements;
          stands(no, now, x[12], y, x[14]);
          for (const q of A.check()) no(q.t);
          now.p.post = false;
          A.update();
          if (A.sockets(now).some(s => s.k === 'post') || A.pieces(now).o.length >= A.pieces({ ...now, p: { ...now.p, post: true } }).o.length)
            no('the post or its stud stays without it');
        }
      }
      // a cage lies on its mount, and the next part leaves room for it
      if (t === 'pm') {
        const pm = A.S().items.find(i => i.t === 'pm');
        A.sel(pm);
        const c = A.autoAdd('cage', { std: p.std });
        A.sel(c);
        A.autoAdd('plate', { std: p.std });
        await settle();
        if (c?.par !== pm.id) out.push(`${key}: no cage on it`);
        for (const q of A.check()) out.push(`${key} with a cage on it: ${q.t}`);
      }
    }
    return { n, out };
  }, onPosts);
  for (const b of bad.out) fail(b);
  if (!bad.out.length) console.log(`ok    ${bad.n} parts on posts`);
}

// ---- bayonet plates: an adapter on each face that has a receptor, locked, 1.8 from its seat
if (list.some(v => v[0] === 'plateb')) {
  const bad = await page.evaluate(async () => {
    const A = APP,
      out = [],
      p = new THREE.Vector3(),
      ray = new THREE.Ray();
    for (const [std, faces] of [
      ['60mm', ['seat', 'back']],
      ['70mm', ['seat', 'back']],
      ['100mm', ['seat']],
    ]) {
      const no = t => out.push(`${std}: ${t}`);
      A.EX[0][1]();
      A.sel(null);
      const plate = A.autoAdd('plateb', { std }),
        on = [];
      for (const _ of faces) {
        A.sel(plate);
        on.push(A.autoAdd('qma', { v: 'bqa_l39' }));
      }
      await settle();
      const there = A.sockets(plate).filter(s => s.kind === 'bq42').map(s => s.k);
      if (there.join() !== faces.join()) no(`receptors ${there}, not ${faces}`);
      const I = A.CAT()[`plate_${std}_bq`],
        home = A.world(plate).clone().invert();
      on.forEach((it, i) => {
        if (it?.par !== plate.id || it.sk !== faces[i]) return no(`no adapter on ${faces[i]}`);
        const M = home.clone().multiply(A.world(it)),
          side = i ? -1 : 1,
          face = i ? I.zc : I.info.seat - I.zc; // from the middle of the plate
        // the flange: what is wider than the spigot, outside the seat face
        let gap = 1e9;
        for (const b of A.PARTS.bqa_l39) {
          const P = b.geo.attributes.position,
            m = M.clone().multiply(b.m);
          for (let j = 0; j < P.count; j++) {
            p.fromBufferAttribute(P, j).applyMatrix4(m);
            const d = p.z * side - face;
            if (d > 0.1 && Math.hypot(p.x, p.y) > 21.2) gap = Math.min(gap, d);
          }
        }
        if (Math.abs(gap - 1.8) > 0.02) no(`flange on ${faces[i]} at ${gap}, not 1.8`);
        // locked: the plate has its ledge between each lug and the seat face
        for (let k = 0; k < 3; k++) {
          const a = (k * 2 * Math.PI) / 3,
            held = A.PARTS[`plate_${std}_bq`].some(b => {
              const m = b.m.clone().invert().multiply(M);
              ray.origin.set(22 * Math.cos(a), 22 * Math.sin(a), -3).applyMatrix4(m);
              ray.direction.set(0, 0, 1).transformDirection(m);
              return A.bvh(b.geo).raycastFirst(ray, THREE.DoubleSide)?.distance < 3.01;
            });
          if (!held) no(`lug ${k} on ${faces[i]} is not under the ledge`);
        }
      });
      const ids = on.map(q => q?.id);
      if (A.check().some(q => q.ids.length > 1 && q.ids.every(k => ids.includes(k)))) no('the two adapters collide');
      // a setup of when this plate was a variant of `plateq`, with its adapter on the front
      if (std === '70mm') {
        const s = JSON.parse(A.snap());
        s.items = s.items.filter(q => q.id !== ids[1]);
        const now = JSON.stringify(s);
        Object.assign(
          s.items.find(q => q.id === plate.id),
          { t: 'plateq', p: { std: '70bq' } },
        );
        A.restore(JSON.stringify(s));
        if (A.snap() !== now) no('an older setup does not load the same');
      }
    }
    return out;
  });
  for (const b of bad) fail('bayonet plate,', b);
  if (!bad.length) console.log('ok    bayonet plates');
}

// ---- the tracing gives known results, with every pattern of rays
if (!only) {
  const bad = await page.evaluate(() => {
    const A = APP,
      S = A.S(),
      old = S.rays,
      out = [],
      near = (n, x, y, e) => Math.abs(x - y) > e && out.push(`${n}: ${x}, not ${y}`),
      put = (rays, ...l) => {
        S.items = l.map(([t, p, x]) => A.mk(t, p, { s: 0, _had: 1, x: 0, y: 120, z: 0, r: 0, ...x }));
        S.rays = { ...old, ...rays };
        A.update();
        return S.items[l.length - 1];
      };
    A.opts.rays = true;
    for (const pat of ['rings', 'disc', 'grid', 'fanv', 'fanh', 'cross', 'edge'])
      for (const n of [3, 19, 500]) {
        // 80 mm lens, twice its focal length to each side of its principal points
        const d = put(
            { pat, n },
            ['src', { mode: 'pt', aim: true, pts: '3v', oh: 10 }, { z: -150 }],
            ['nikold', { m: '80' }],
            ['det', { w: 60 }, { z: 171.3 }],
          ),
          s = A.spot(d);
        if (!s) out.push(`${pat} ${n}: no light`);
        else {
          near(`${pat} ${n}, image`, A.imaging(d, s).size, 10, 1e-6);
          near(`${pat} ${n}, spot`, s.rms, 0, 1e-6);
          near(`${pat} ${n}, light`, A.light().in / A.light().total, 1, 1e-9);
        }
      }
    // focal length from a field of 10 degrees, and the Airy disc at f/2.8
    const d = put(
        { n: 91 },
        ['src', { mode: 'col', wl: 532, aim: true, pts: '5', fa: 10 }, { z: 120, r: 180 }],
        ['nikold', { m: '50' }],
        ['det', { w: 60 }, { z: -44.8 }],
      ),
      s = A.spot(d);
    near('focal length', A.imaging(d, s).f, 52.1, 1e-6);
    near('Airy disc', A.airy(s) * 1000, 0.61 * 0.532 * 2 * 2.8, 0.06);
    // blue focuses nearer than red, by the dispersion of BK7
    const [b, r] = [450, 650].map(
      wl =>
        300 +
        A.bestFocus(
          put({}, ['src', { mode: 'col', bd: 1, wl }, { z: -100 }], ['latico', { m: '85', f85: 200 }, {}], ['det', { w: 60 }, { z: 300 }]),
        ),
    );
    if (!(b < r)) out.push(`colours: blue at ${b}, red at ${r}`);
    // white light adds up to white, and what a dichroic coating takes away leaves its colour
    const mix = h => A.mixCol(h.map(q => [q[5], q[4]])).toArray();
    for (const wl of [0, 1]) {
      const h = A.spot(put({}, ['src', { mode: 'col', bd: 4, wl }, { z: -100 }], ['det', { w: 60 }, { z: 100 }])).h;
      near(`white ${wl}`, Math.min(...mix(h)), 1, 1e-6);
    }
    // the X prism sends each colour to its side, and joins three sources in one white beam
    const side = [
        [0, 60, 0],
        [60, 0, 90],
        [-60, 0, -90],
      ],
      two = f => side.map(([x, z, r], i) => f(x, z, r, i));
    put({}, ['src', { mode: 'col', bd: 8, wl: 0 }, { z: -100 }], ['xcube', {}], ...two((x, z, r) => ['det', { w: 24 }, { x, z, r }]));
    const waves = S.items.slice(2).map(d => [...new Set((A.spot(d)?.h || []).map(q => q[8]))].join());
    if (waves.join(' ') !== '550 650 450') out.push(`X prism: ${waves.join(' ')}, not 550 650 450`);
    near('X prism, light', A.light().in / A.light().total, 1, 1e-9);
    const joined = A.spot(
      put({}, ['xcube', {}], ...two((x, z, r, i) => ['src', { mode: 'col', bd: 8, wl: [532, 633, 450][i] }, { x, z, r: r + 180 }]), [
        'det',
        { w: 24 },
        { z: -60 },
      ]),
    );
    near('X prism, joined', joined?.h.length, 3 * A.light().n, 0);
    // a grating: sin a = m λ G, forward or back
    for (const v of ['t', 'r'])
      for (const r of [0, 20]) {
        const h = A.spot(
            put(
              { n: 3 },
              ['src', { mode: 'col', bd: 0.5, wl: 532 }, { z: -100 }],
              ['grating', { v, G: 600 }, { z: v === 't' ? -1.5 : 0, r: v === 't' ? 0 : 180 }],
              ['det', { w: 120 }, { x: 0, z: v === 't' ? 100 : -50, r }],
            ),
          ).h.filter(q => q[6]),
          a = h.map(q => (Math.atan(q[2]) * 180) / Math.PI + r).sort((a, b) => a - b),
          a1 = (Math.asin(532e-6 * 600) * 180) / Math.PI;
        // the light on its way to a reflection grating goes through the screen too
        for (const x of [-a1, 0, a1])
          if (!a.some(q => Math.abs(q - x) < 1e-6)) out.push(`grating ${v}, turned ${r}: ${a.map(q => q.toFixed(3))}, not ${x.toFixed(3)}`);
      }
    S.rays = old;
    A.opts.rays = false;
    return out;
  });
  for (const b of bad) fail('tracing,', b);
  if (!bad.length) console.log('ok    tracing');
}

// ---- the examples have no problems and light reaches a screen
if (!only)
  for (let i = 0; i < 3; i++) {
    const r = await page.evaluate(async i => {
      APP.opts.rays = true;
      APP.sel(null);
      APP.EX[i][1]();
      APP.S().collar = true; // off by default
      APP.update();
      await settle();
      APP.update();
      return {
        n: APP.EX[i][0],
        said: APP.check().map(q => q.t),
        collars: collarsOff(),
        lit: APP.S().items.filter(q => APP.TYPES[q.t].screen && APP.spot(q)).length,
      };
    }, i);
    if (r.collars.bad || !r.collars.n) fail(`example "${r.n}"`, `${r.collars.bad} of ${r.collars.n} post collars out of place`);
    if (r.said.length || !r.lit) fail(`example "${r.n}"`, r.said.join('; ') || 'no light on its screens');
    else console.log('ok   ', `example "${r.n}"`);
  }
// ---- a screen left in view follows what is done to other parts
if (!only) {
  const bad = await page.evaluate(() => {
    const A = APP,
      out = [],
      el = q => document.querySelector(q),
      said = () => (el('#pin').hidden ? 'closed' : el('#pinT').textContent),
      must = (n, ok) => ok || out.push(`${n}: ${said()}`);
    A.opts.rays = true;
    for (const t of ['det', 'screenh', 'cam']) {
      A.S().items = [
        A.mk('src', { mode: 'pt', aim: true }, { x: 0, y: 120, z: -150, _had: 1 }),
        A.mk('nikold', { m: '80' }, { x: 0, y: 120, z: 0, _had: 1 }),
        A.mk(t, {}, { x: 0, y: 120, z: t === 'cam' ? 150 : 171.3, _had: 1 }),
      ];
      A.restore(A.snap()); // puts the new parts in the index
      const [, lens, scr] = A.S().items;
      A.sel(scr);
      el('#pinB').click();
      must(`${t}, opened`, said().startsWith('RMS'));
      const was = said();
      A.sel(lens);
      must(`${t}, with another part selected`, said() === was);
      el('#z').value = 4;
      el('#z').dispatchEvent(new Event('input', { bubbles: true }));
      must(`${t}, after moving the lens`, said().startsWith('RMS') && said() !== was);
      A.sel(null);
      must(`${t}, with nothing selected`, said().startsWith('RMS'));
      el('#pinX').click();
      must(`${t}, closed`, said() === 'closed');
    }
    A.opts.rays = false;
    return out;
  });
  for (const b of bad) fail('screen in view,', b);
  if (!bad.length) console.log('ok    screen in view');
}
fs.writeFileSync(out, JSON.stringify(thumbs));
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
