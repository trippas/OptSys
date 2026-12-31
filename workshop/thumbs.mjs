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
const PORT = +process.env.PORT || 8125; // another one, to run two at the same time
const server = await start(PORT),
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
await page.goto(`http://localhost:${PORT}/workshop/`);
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
      ['50mm', ['seat', 'back']],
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
        // the flange: what is wider than the spigot (Ø42), outside the seat face; its underside is a 45 deg cone from it
        let gap = 1e9;
        for (const b of A.PARTS.bqa_l39) {
          const P = b.geo.attributes.position,
            m = M.clone().multiply(b.m);
          for (let j = 0; j < P.count; j++) {
            p.fromBufferAttribute(P, j).applyMatrix4(m);
            const d = p.z * side - face,
              r = Math.hypot(p.x, p.y);
            if (d > 0.1 && r > 21.2) gap = Math.min(gap, d - (r - 21));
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

// ---- threaded adapters: the flange of the lens rests on their top face (a camera or a T2 ring, on the shoulder under its thread)
if (list.some(v => v[0] === 'qma')) {
  const bad = await page.evaluate(() =>
    APP.variants()
      .filter(v => v[0] === 'qma')
      .flatMap(([, p]) => {
        const s = APP.TYPES.qma.sk({ t: 'qma', p })[0],
          z = s?.m.elements[14],
          top = APP.CAT()[p.v].box[1][2] - ({ cmount: 4, t2: 5 }[s?.kind] || 0);
        return s && Math.abs(z - top) > 0.02 ? [`${p.v}: its thread is at ${z}, not ${top}`] : [];
      }),
  );
  for (const b of bad) fail('adapter,', b);
  if (!bad.length) console.log('ok    adapters');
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
        // 80 mm lens at f/8, twice its focal length to each side of its principal points
        const d = put(
            { pat, n },
            ['src', { mode: 'pt', aim: true, pts: '3v', oh: 10 }, { z: -150 }],
            ['nikold', { m: '80', N80: 8 }],
            ['det', { w: 60 }, { z: 171.3 }],
          ),
          s = A.spot(d);
        if (!s) out.push(`${pat} ${n}: no light`);
        else {
          near(`${pat} ${n}, image`, A.imaging(d, s).size, 10, 0.03); // the lens has its aberrations
          near(`${pat} ${n}, spot`, s.rms, 0, 0.02);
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
    near('focal length', A.imaging(d, s).f, 52.1, 0.3); // its distortion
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
    // filters let their colours through, and a dichroic one turned 45 degrees sends the rest aside, if it is followed
    for (const [p, r, want] of [
      [{}, 0, '450,550,650 '],
      [{ kind: 'lp', cut: 500 }, 0, '550,650 '],
      [{ kind: 'sp', cut: 500 }, 0, '450 '],
      [{ kind: 'bp' }, 0, '550 '],
      [{ kind: 'bp' }, 45, '550 '],
      [{ kind: 'bp', mirrors: true }, 45, '550 450,650'],
      [{ kind: 'lp', cut: 500, mirrors: true }, 45, '550,650 450'],
    ]) {
      put({}, ['src', { mode: 'col', bd: 4, wl: 0 }, { z: -100 }], ['filter', { std: '30mm', ...p }, { r }], ['det', { w: 60 }, { z: 100 }], ['det', { w: 60 }, { x: -100, r: 90 }]);
      const got = S.items.slice(2).map(d => [...new Set((A.spot(d)?.h || []).map(q => q[8]))].sort().join()).join(' ');
      if (got !== want) out.push(`filter ${JSON.stringify(p)} at ${r}: ${got}, not ${want}`);
    }
    // an LED: one beam of light, that a filter cuts exactly, in the source and in its mount
    for (const led of [
      ['src', { mode: 'col', bd: 4, led: 'blue' }, { z: -100 }],
      ['src', { mode: 'col', bd: 4, led: 'own', pk: 470, fw: 40 }, { z: -100 }],
      ['opm', { v: 'led', ang: 1, led: 'blue', pts: '3h' }, { z: -100 }],
    ]) {
      const s = A.spot(put({}, led, ['filter', { std: '50mm', kind: 'lp', cut: 470 }, {}], ['det', { w: 60 }, { z: 100 }]));
      near(`${led[0]} ${led[1].led}, cut in half`, A.light().in / A.light().total, 0.45, 1e-6);
      if (!s || s.h.some(q => q[8] < 470)) out.push(`${led[0]} ${led[1].led}: light that does not go through`);
    }
    // a spherical mirror: an object at its centre has its image there, upside down and of the same size; its back stops the light
    {
      const R = 50,
        z = -(A.CAT().lampmir.info.rim + R - Math.sqrt(R * R - 17.975 ** 2)), // its middle at 0
        m = ['lampmir', { R }, { z }],
        d = put({}, ['src', { mode: 'pt', ang: 15, wl: 550, pts: '3v', oh: 2 }, { z: -R }], m, ['det', { w: 30 }, { z: -R }]),
        s = A.spot(d);
      near('spherical mirror, image', s && A.imaging(d, s).size, 2, 0.01);
      near('spherical mirror, upside down', +!!A.imaging(d, s)?.inv, 1, 0);
      near('spherical mirror, spot', s?.rms, 0, 0.01);
      near('spherical mirror, light', A.light().in / A.light().total, 0.96, 1e-6);
      if (A.spot(put({}, ['src', { mode: 'col', bd: 4 }, { z: 60, r: 180 }], m, ['det', { w: 60 }, { z: -60 }]))) out.push('light through the back of a spherical mirror');
      // the lamp fills it: all the light that goes back comes to the mirror and returns to the filament
      const f = A.spot(put({}, ['lamp', { wl: 550, aim: true }, { z: -R }], m, ['det', { w: 60 }, { z: -R }]));
      near('lamp and mirror, spot', f?.rms, 0, 0.01);
    }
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
  for (let i = 0; i < (await page.evaluate('APP.EX.length')) - 1; i++) {
    // the last one is the empty bench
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
        posts: APP.S().items.some(q => APP.sockets(q).some(s => s.k === 'post')),
        lit: APP.S().items.filter(q => APP.TYPES[q.t].screen && APP.spot(q)).length,
      };
    }, i);
    if (r.collars.bad || (r.posts && !r.collars.n)) fail(`example "${r.n}"`, `${r.collars.bad} of ${r.collars.n} post collars out of place`);
    if (r.said.length || !r.lit) fail(`example "${r.n}"`, r.said.join('; ') || 'no light on its screens');
    else console.log('ok   ', `example "${r.n}"`);
  }
// ---- the spectrometer: where each colour lands, how wide the slit is there, and no light but through the slit
if (!only) {
  const bad = await page.evaluate(async () => {
    const A = APP,
      out = [],
      near = (n, x, y, e) => Math.abs(x - y) <= e || out.push(`${n}: ${x}, not ${y}`),
      of = t => A.S().items.find(i => i.t === t),
      rays = A.S().rays;
    A.EX.find(e => e[0] === 'Spectrometer')[1]();
    await settle();
    const src = of('src'),
      slit = of('slit'),
      det = of('det'),
      at = (wl, p) => {
        Object.assign(src.p, { wl, aim: false }, p);
        A.update();
        return A.spot(det);
      };
    A.S().rays = { ...rays, n: 91, pat: 'fanh' };
    const [b, g, r] = [400, 550, 700].map(wl => at(wl)?.x);
    near('550 nm', g, 0, 0.01);
    near('400 to 700 nm', Math.abs(r - b), 14.7, 0.05);
    const x = at(550).h.map(q => q[0]);
    near('image of the slit', Math.max(...x) - Math.min(...x), 0.053, 0.004); // 0.033 without the aberrations of the lenses
    slit.p.w = 0;
    for (const aim of [false, true]) if (at(550, { aim })) out.push(`light through a closed slit, ${aim ? '' : 'not '}filling the lens`);
    // gratings and screens saved before they had a size and a format
    const s = JSON.parse(A.snap());
    for (const i of s.items) {
      delete i.p.a;
      delete i.p.fmt;
    }
    A.restore(JSON.stringify(s));
    near('older grating', of('grating').p.a, 25, 0);
    if (of('det').p.fmt !== 'sq') out.push('an older screen is not square');
    A.S().rays = rays;
    return out;
  });
  for (const b of bad) fail('spectrometer,', b);
  if (!bad.length) console.log('ok    spectrometer');
}
// ---- a cage on feet, with its upper rods shorter, and the lamp source
if (!only || list.some(v => v[0] === 'foot')) {
  const bad = await page.evaluate(async () => {
    const A = APP,
      out = [],
      must = (n, ok, said = '') => ok || out.push(`${n} ${said}`),
      rods = c => A.pieces(c).o.filter(p => p.rod).length;
    A.restore(JSON.stringify({ v: 1, items: [] }));
    A.sel(null);
    const c = A.autoAdd('cage', { std: '50mm', L: 200 }),
      pm = A.S().items.filter(i => i.t === 'pm');
    for (const m of pm) {
      A.sel(m);
      const f = A.autoAdd('foot', {});
      must('the foot goes under a post mount', f?.par === m.id);
    }
    await settle();
    must('no posts left', !A.S().items.some(i => A.sockets(i).some(s => s.k === 'post')));
    must('the axis at the height of the spectrometer', Math.abs(c.y - 44.4) < 1e-6, c.y);
    must('no problems on the table', !A.check().length, A.check().map(p => p.t).join('; '));
    c.y += 5;
    A.update();
    must('feet off the table are seen', A.check().filter(p => p.down).length === pm.length);
    document.querySelector('[data-dn]').click();
    must('and put back', Math.abs(c.y - 44.4) < 1e-6 && !A.check().length, c.y);
    must('four rods', rods(c) === 4);
    Object.assign(c.p, { up: 'part', u0: 20, u1: 90 });
    must('four rods, two shorter', rods(c) === 4 && A.TYPES.cage.bom(c).map(q => q[1]).join() === '2,2' && /× 70$/.test(A.TYPES.cage.bom(c)[1][0]), JSON.stringify(A.TYPES.cage.bom(c)));
    c.p.up = 'no';
    must('two rods', rods(c) === 2 && A.TYPES.cage.bom(c).length === 1);
    // the lamp source: the collector sends parallel light, the lens makes the image of the filament on the slit, and the mirror adds light
    A.opts.rays = true;
    A.EX.find(e => /with its lamp source/.test(e[0]))[1]();
    await settle();
    const of = t => A.S().items.find(i => i.t === t),
      kidsOf = id => A.S().items.filter(i => i.par === id),
      lamp = of('lamp'),
      det = of('a6600'),
      slit = of('slit'),
      box = of('speccase');
    // the whole spectrometer closes, and its spectrum is the one of the design note
    box.p.lid = true;
    A.update();
    await settle();
    A.update();
    must('the lid goes on without touching anything', !A.check().length, A.check().map(p => p.t).join('; '));
    const at = w => {
      const h = A.spot(det).h.filter(q => q[8] === w);
      return h.reduce((s, q) => s + q[0], 0) / h.length;
    };
    must('0.065 mm/nm on the sensor', Math.abs(Math.abs(at(500) - at(700)) / 200 - 0.065) < 0.002, `${at(500)} ${at(700)}`);
    must('550 nm in the middle of the sensor', Math.abs(at(540) + at(560)) / 2 < 0.2, `${at(540)} ${at(560)}`);
    const pmIn = kidsOf(slit.par).find(i => i.t === 'pm');
    must('a mount in the case has no post and no place for a foot', !A.sockets(pmIn).length, A.sockets(pmIn).map(s => s.k).join());
    Object.assign(lamp.p, { wl: 550 });
    Object.assign(of('fcradle').p, { at: '' });
    const lit = back => {
      lamp.p.back = back;
      A.update();
      return A.light().on.get(det.id) || 0;
    };
    const one = lit(false),
      two = lit(true);
    must('the mirror adds light', one > 0 && two > 1.5 * one, `${one} ${two}`);
    // a screen in place of the slit
    const s = A.world(slit).elements,
      z = A.CAT().slit_50mm.info.z;
    lamp.p.back = false;
    const o = JSON.parse(A.snap());
    o.items = o.items.filter(i => i.id !== slit.id);
    o.items.push({ id: 'i900', t: 'det', p: { w: 10 }, s: 0, x: s[12] + z * s[8], y: s[13], z: s[14] + z * s[10], r: 90 });
    A.restore(JSON.stringify(o));
    A.update();
    const d = of('det'),
      im = A.imaging(d, A.spot(d));
    must('image of the filament, 80 / 36', im && Math.abs(im.size - 2 * 2.22) < 0.15, im?.size);
    A.opts.rays = false;
    return out;
  });
  for (const b of bad) fail('feet and lamp source,', b);
  if (!bad.length) console.log('ok    feet and lamp source');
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
    for (const t of ['det', 'screenh', 'cam', 'a6600']) {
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
// ---- the Sony a6600: its sensor in place on a T2 ring, light only through the mount, and the rods stop before it
if (list.some(v => v[0] === 'a6600')) {
  const bad = await page.evaluate(async () => {
    const A = APP,
      out = [],
      set = l => {
        A.S().items = l;
        A.restore(A.snap());
        A.sel(null);
      };
    A.opts.rays = true;
    set([]);
    const c = A.autoAdd('cage', { std: '60mm', L: 100 });
    A.sel(c);
    const p = A.autoAdd('plateq', { std: '60mm' });
    A.sel(p);
    const q = A.autoAdd('qma', { v: 'qma_t2' });
    A.sel(q);
    const it = A.autoAdd('a6600', {});
    await settle();
    if (it?.par !== q.id) out.push('it does not go on the T2 adapter');
    else {
      const d = A.world(q).clone().invert().multiply(A.world(it)).elements[14] - (A.CAT().qma_t2.box[1][2] - 5);
      if (Math.abs(d - 55) > 0.02) out.push(`its sensor is ${d} from the shoulder, not 55`);
      const hit = s => {
        p.s = s;
        A.update();
        return A.check().some(k => k.ids.includes(it.id) && k.ids.includes(c.id));
      };
      if (!hit(20)) out.push('rods that go into it are not seen');
      if (hit(92)) out.push('it collides with rods that end before it');
    }
    for (const [n, z, r, lit] of [
      ['front', -200, 0, true],
      ['back', 200, 180, false],
    ]) {
      set([A.mk('src', { mode: 'col', bd: 6 }, { x: 0, y: 120, z, r, _had: 1 }), A.mk('a6600', {}, { x: 0, y: 120, z: 0, _had: 1 })]);
      await settle();
      A.update();
      if (!!A.spot(A.S().items[1]) !== lit) out.push(`light from the ${n}: ${lit ? 'none' : 'some'} on the sensor`);
    }
    A.opts.rays = false;
    return out;
  });
  for (const b of bad) fail('a6600,', b);
  if (!bad.length) console.log('ok    a6600');
}
// ---- several parts chosen or grouped move and turn as one
if (!only) {
  await page.evaluate(() => {
    const A = APP;
    window.B = {
      out: [],
      must: (n, ok, said = '') => ok || B.out.push(`${n} ${said}`),
      of: (t, n = 0) => A.S().items.filter(i => i.t === t)[n],
      // where the parts are seen from the first of them: the same after moving them together
      seen: l => {
        const o = A.world(l[0]).clone().invert();
        return l.flatMap(i => o.clone().multiply(A.world(i)).elements);
      },
      same: (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-3),
      offHole: () => A.check().filter(p => p.fix).length,
      groups: () => A.S().items.map(i => i.g || '-').join(''),
      key: (key, o) => document.querySelector('#cv').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...o })),
      set: (id, v) => {
        const e = document.querySelector('#' + id);
        e.value = v;
        for (const n of ['input', 'change']) e.dispatchEvent(new Event(n, { bubbles: true }));
      },
      // a point of the page over a part, where nothing hides it
      at: it => {
        const r = document.querySelector('#cv').getBoundingClientRect(),
          ray = new THREE.Raycaster(),
          all = A.solids().map(s => {
            const m = new THREE.Mesh(s.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
            m.matrixAutoUpdate = false;
            m.matrixWorld.copy(s.m);
            m.userData.it = s.it;
            return m;
          });
        for (let y = -0.8; y < 0.9; y += 0.01)
          for (let x = -0.95; x < 0.4; x += 0.01) {
            ray.setFromCamera(new THREE.Vector2(x, y), A.cam);
            ray.firstHitOnly = true;
            if (ray.intersectObjects(all, false)[0]?.object.userData.it === it)
              return [r.left + ((x + 1) / 2) * r.width, r.top + ((1 - y) / 2) * r.height];
          }
      },
    };
    A.EX[0][1]();
    A.opts.rays = false;
    A.update();
  });
  await page.evaluate('settle()');
  // on the bench, with the keys and the panel
  await page.evaluate(() => {
    const A = APP,
      all = A.S().items.filter(i => !i.par);
    B.must('example, roots', all.length > 2, all.length);
    A.choose(all);
    A.act('group');
    B.must('grouped', all.every(i => i.g && i.g === all[0].g));
    const was = B.seen(all),
      x = all[0].x;
    B.key('ArrowRight');
    B.must('arrow', B.same(was, B.seen(all)) && Math.abs(all[0].x - x - 25) < 1e-6, all[0].x - x);
    B.must('arrow, holes', !B.offHole());
    B.key('ArrowLeft');
    const p0 = all.map(i => [i.x, i.z, i.r]);
    for (let i = 1; i < 5; i++) {
      B.key('r');
      B.must(`turned ${i * 90}`, B.same(was, B.seen(all)));
    }
    B.must('four turns end where they began', all.every((i, k) => Math.hypot(i.x - p0[k][0], i.z - p0[k][1]) < 1e-3 && (i.r - p0[k][2]) % 360 === 0));
    const r = all[0].r;
    for (const a of [r + 37, r + 90, r]) {
      B.set('gr', a);
      B.must(`angle ${a}`, B.same(was, B.seen(all)) && Math.abs(all[0].r - a) % 360 < 1e-6, all[0].r);
    }
    B.must('angle, holes', !B.offHole());
    B.set('gx', 10);
    B.must('X', B.same(was, B.seen(all)) && Math.abs(+document.querySelector('#gx').value - 10) < 0.01);
    // saved, copied, undone, taken apart
    const s = A.snap(),
      n = A.S().items.length;
    A.restore(s);
    B.must('saved and loaded', A.snap() === s && A.picked().length === all.length);
    A.act('dup');
    const now = A.picked();
    B.must('copy', now.length === all.length && now[0].g && now[0].g !== B.of('cage').g && A.S().items.length === 2 * n && B.same(was, B.seen(now)));
    A.act('del');
    B.must('copy removed', A.S().items.length === n && !A.picked().length);
    A.choose(A.S().items.filter(i => i.g));
    A.act('group');
    B.must('ungrouped', !A.S().items.some(i => i.g));
    // on the rods: together, without going through what is between
    A.EX[0][1]();
    A.update();
    const c = A.mk('cage', { std: '30mm', L: 200 }, { x: 0, y: 110, z: 100, r: 90, _had: 1 }),
      on = [20, 50, 120].map(s => A.mk('plate', { std: '30mm' }, { par: c.id, sk: 'eje', s }));
    A.S().items = [c, ...on];
    A.restore(A.snap());
    const [, p, q, wall] = A.S().items;
    A.choose([p, q]);
    A.act('group');
    B.set('gs', 45);
    B.must('on the rods', q.s - p.s === 30 && p.s === 45, `${p.s} ${q.s}`);
    B.set('gs', 88);
    B.must('on the rods, stopped by a plate', q.s - p.s === 30 && q.s !== wall.s && Math.abs(wall.s - q.s) > 5 && Math.abs(wall.s - p.s) > 5, `${p.s} ${q.s}`);
    A.act('rot');
    B.must('turned on the rods', p.a === 90 && q.a === 90);
    // taken off the rods, one leaves the group, and the other is no group
    A.sel(p);
    A.act('del');
    B.must('one left is no group', !A.S().items.some(i => i.g));
  });
  // with the mouse
  await page.evaluate(() => {
    APP.EX[0][1]();
    APP.sel(null);
    APP.update();
    APP.fitView(new THREE.Vector3(-0.2, 1, 0.6).normalize());
    APP.cam.updateMatrixWorld();
  });
  await page.evaluate('settle()');
  const roots = await page.evaluate(() => APP.S().items.filter(i => !i.par).slice(0, 2).map(i => i.id)),
    at = await page.evaluate(ids => ids.map(id => B.at(APP.S().map.get(id))), roots);
  if (at.some(p => !p)) fail('groups,', 'a part is not in view');
  else {
    const say = f => page.evaluate(f, roots);
    await page.mouse.click(...at[0]);
    await page.keyboard.down('Control');
    await page.mouse.click(...at[1]);
    await page.keyboard.up('Control');
    await say(ids => {
      B.must('Ctrl + click', APP.picked().map(i => i.id).sort().join() === [...ids].sort().join(), APP.picked().length);
      B.key('g');
      APP.choose([]);
    });
    await page.mouse.click(...at[0]);
    await say(() => {
      B.must('a click takes the group', APP.picked().length === 2);
      B.was = APP.picked().map(i => [i.x, i.z]);
      B.rel = B.seen(APP.picked());
    });
    const drag = async () => {
      await page.mouse.move(...at[0]);
      await page.mouse.down();
      await page.mouse.move(at[0][0] + 30, at[0][1] + 20, { steps: 3 });
      await page.mouse.move(at[0][0] + 60, at[0][1] + 40, { steps: 3 });
    };
    await drag();
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await say(() => B.must('Escape leaves it where it was', APP.picked().every((i, k) => i.x === B.was[k][0] && i.z === B.was[k][1])));
    await drag();
    await page.mouse.up();
    await say(() => {
      const now = APP.picked();
      B.must('dragged', now.length === 2 && now[0].x !== B.was[0][0] && B.same(B.rel, B.seen(now)));
      B.must('dragged, holes', !B.offHole());
      document.querySelector('#undo').click();
      B.must('one undo', APP.picked().every((i, k) => i.x === B.was[k][0] && i.z === B.was[k][1]));
    });
    await page.mouse.click(...at[0]);
    await say(ids => B.must('a second click takes the part', APP.sel()?.id === ids[0]));
  }
  const bad = await page.evaluate('B.out');
  for (const b of bad) fail('groups,', b);
  if (!bad.length) console.log('ok    groups');
}
// ---- without perspective: a distance looks the same anywhere, and the mouse moves things by what it shows
if (!only) {
  const bad = await page.evaluate(async () => {
    const A = APP,
      out = [],
      must = (n, ok, said = '') => ok || out.push(`${n} ${said}`),
      el = q => document.querySelector(q),
      seen = (...p) => {
        const r = el('#cv').getBoundingClientRect(),
          q = new THREE.Vector3(...p).project(A.cam);
        return [((q.x + 1) / 2) * r.width, ((1 - q.y) / 2) * r.height];
      },
      far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
      off = () => far(seen(-100, 0, 0), seen(100, 0, 0)) - far(seen(-100, 150, 0), seen(100, 150, 0));
    A.EX[0][1]();
    A.sel(null);
    A.update();
    await settle();
    el('[data-v=top]').click();
    must('with perspective, what is high looks larger', off() < -5, off());
    const was = far(seen(-100, 0, 0), seen(100, 0, 0));
    el('#persp').click();
    must('without it, it does not', Math.abs(off()) < 1e-3, off());
    must('the button shows it', el('#persp').getAttribute('aria-pressed') === 'false');
    const now = far(seen(-100, 0, 0), seen(100, 0, 0));
    must('the view keeps its size', Math.abs(now / was - 1) < 0.25, now / was);
    for (const v of ['top', 'front', 'iso']) {
      el(`[data-v=${v}]`).click();
      const out = A.solids().filter(s => {
        const c = new THREE.Box3().setFromBufferAttribute(s.geo.attributes.position).applyMatrix4(s.m).getCenter(new THREE.Vector3()).project(A.cam);
        return Math.max(Math.abs(c.x), Math.abs(c.y)) > 1;
      });
      must(`${v}, all in view`, !out.length, out.length);
    }
    el('[data-v=front]').click();
    must('the front is exact', Math.abs(seen(0, 0, -100)[1] - seen(0, 0, 100)[1]) < 1e-3);
    // a part seen on its own, and back
    const eye = A.cam;
    A.inspect(A.S().items[0]);
    must('one part, with perspective', A.cam.isPerspectiveCamera);
    A.inspEnd();
    must('back without it', A.cam === eye);
    // a part alone on the bench, to drag it
    A.S().items = [A.mk('src', {}, { x: 12.5, y: 110, z: 12.5, _had: 1 })];
    A.restore(A.snap());
    A.sel(null);
    return out;
  });
  for (const v of ['top', 'front']) {
    // 100 mm on the page are 100 mm on the bench, for a part that is 110 mm above it
    const m = await page.evaluate(v => {
      const it = APP.S().items[0],
        r = document.querySelector('#cv').getBoundingClientRect(),
        at = dx => {
          const q = new THREE.Vector3(it.x + dx, it.y, it.z).project(APP.cam);
          return [r.left + ((q.x + 1) / 2) * r.width, r.top + ((1 - q.y) / 2) * r.height];
        };
      it.x = 12.5;
      APP.update();
      document.querySelector(`[data-v=${v}]`).click();
      APP.cam.zoom /= 6; // room to move it
      APP.cam.updateProjectionMatrix();
      return [at(0), at(100), it.z];
    }, v);
    await page.mouse.move(...m[0]);
    await page.mouse.down();
    await page.mouse.move((m[0][0] + m[1][0]) / 2, m[1][1], { steps: 3 });
    await page.mouse.move(...m[1], { steps: 3 });
    await page.mouse.up();
    const p = await page.evaluate(() => [APP.S().items[0].x, APP.S().items[0].z]);
    if (Math.abs(p[0] - 112.5) > 1e-6 || Math.abs(p[1] - m[2]) > 1e-6) bad.push(`${v}, dragged 100 mm: it is at ${p}`);
  }
  await page.evaluate(() => document.querySelector('#persp').click());
  if (!(await page.evaluate('APP.cam.isPerspectiveCamera'))) bad.push('it does not come back');
  for (const b of bad) fail('perspective,', b);
  if (!bad.length) console.log('ok    perspective');
}
fs.writeFileSync(out, JSON.stringify(thumbs));
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
