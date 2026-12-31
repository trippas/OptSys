// Tests of the diagram: its optics in Node, and the page in Chrome with the workshop, both ways.
//   CHROME=/path/to/chrome node test.mjs            everything (needs both pages built)
//   node test.mjs --optics                          only the optics, no browser
//   node test.mjs drawing | from | to                one part of the page: itself, from the workshop, to it
//   PORT=8140 ...                                   if another program has 8126, or to run the parts at the same time
//   ANGLE=gl ...                                    the workshop drawn by the graphics card, much faster than by software
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { start } from '../viewer/serve.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
let failed = 0;
const report = (name, bad) => {
  for (const b of bad) console.log(`FAIL  ${name}: ${b}`);
  if (!bad.length) console.log(`ok    ${name}`);
  failed += bad.length;
};

// ---- the optics against numbers known beforehand
{
  const src = f => fs.readFileSync(path.join(here, `src/${f}.js`), 'utf8'),
    [D, REAL_IDS, realLens, simpleLens, nGlass] = new Function('L', `${src('leds')}\n${src('lenses')}\n${src('optics')}\nreturn [Diagram, REAL_IDS, realLens, simpleLens, nGlass]`)(en => en),
    bad = [],
    near = (n, x, y, e = 1e-6) => (x !== undefined && x !== null && Math.abs(x - y) <= e) || bad.push(`${n}: ${x}, not ${y}`),
    make = (...items) => D.clean({ items: items.map(([t, x, y, a, p], i) => ({ t, x, y, a, ...p, id: 'e' + (i + 1) })) }),
    node = (d, id) => D.nodeOf(D.trees(d), id),
    im = (d, id) => D.image(d.items[0], node(d, id).after),
    dist = d => D.trees(d)[0].slice(1).map(n => +n.L.toFixed(6)).join();
  // 1/150 + 1/300 = 1/100
  let d = make(['src', 0, 0, 0, { mode: 'pt', ang: 3, pts: 3, oh: 4 }], ['lens', 150, 0, 0, { f: 100, d: 40 }], ['screen', 450, 0, 180, { d: 40 }]);
  near('image', im(d, 'e2').z, 300);
  near('magnification', im(d, 'e2').m, -2);
  const s = D.trace(d, 11).hits.get('e3');
  for (const [k, y] of [['e10', 0], ['e11', -4], ['e1-1', 4]]) for (const h of s.filter(h => h.key === k)) near(`rays of ${k}`, Math.abs(h.s), Math.abs(y));
  // with principal planes 20 apart, distances go to and from them
  d = make(['src', 0, 0, 0, { mode: 'pt', ang: 3 }], ['lens', 160, 0, 0, { f: 100, hh: 20, d: 40 }], ['screen', 470, 0, 180, { d: 40 }]);
  near('principal planes', dist(d) === '150,300' ? 1 : 0, 1);
  for (const h of D.trace(d, 9).hits.get('e3')) near('principal planes, focus', h.s, 0);
  d = make(['src', 0, 0, 180, { mode: 'pt', ang: 3 }], ['lens', -160, 0, 0, { f: 100, hh: 20, d: 40 }], ['screen', -470, 0, 0, { d: 40 }]);
  for (const h of D.trace(d, 9).hits.get('e3')) near('principal planes, the other way', h.s, 0);
  // real lenses. The numbers that come out of their formulas against Nikon's: focal length, front and back focus
  // from the end glasses, places of the pupils from them and Ø of the exit pupil. Three places are wrong in the leaflet
  for (const [m, q] of Object.entries({
    'nikkor-50': [52, 23.1, 31.3, 25.5, 24.3, 20.2],
    'nikkor-75': [74.9, 69.2, 61.1, 12.7, 7.3, 17.4],
    'nikkor-105': [105.5, 89.4, 88.2, 15.9, 17.5, 18.8],
    'nikold-50': [52.1, 31.2, 34.2, , 19.8, 19.2],
    'nikold-50.4': [51.6, 46.1, 42.3, 10, , 12],
    'nikold-63': [63, 39.8, 40.8, , 22.4, 18.2],
    'nikold-75': [75, 67.9, 61.9, 11.9, 9.2, 17.9],
    'nikold-80': [80, 68.6, 66.7, 12, 13.2, 14.3],
    'nikold-105': [105, 90.1, 87.5, 15.8, 17.2, 18.8],
    'nikold-135': [135, 115.8, 113, 19.9, 22, 24.1],
  })) {
    const R = realLens(m),
      rear = R.zs.at(-1),
      got = [R.efl, R.efl + R.H - R.z, R.efl - R.H1 + rear, R.z - R.E[0], R.E1[0] - rear, R.E1[1]];
    q.forEach((x, i) => near(`${m}, number ${i} of Nikon`, got[i], x, i < 3 ? 0.2 : 0.7));
  }
  // flange focal distance. 64.9, 128 and 143.1 are their makers' (the Comparon has a ring of 3 mm
  // behind its flange); in the others, f less the place of the rear principal point
  for (const [m, F] of Object.entries({ 'nikkor-50': 42.9, 'nikkor-75': 64.9, 'nikkor-105': 100.5, 'nikold-50': 44.8, 'nikold-80': 70, 'nikold-105': 90, 'nikold-135': 123, 'german-rodagon': 128, 'german-comparon': 143.1 - 3 }))
    for (const N of [realLens(m).stops[0], 11]) {
      // from far, by its front: the flange at x = 0 and the screen at its distance
      const R = realLens(m);
      near(`${m}, flange focal distance`, R.f - R.H1, F, 0.25);
      d = make(['src', -200, 0, 0, { bd: 60, wl: 588 }], ['lens', -(R.H + R.H1) / 2, 0, 180, { m, N }], ['screen', R.f - R.H1, 0, 180, { d: 40 }]);
      const h = D.trace(d, 601).hits.get('e3');
      // with its glass it has the aberrations of a lens; closed, hardly any
      for (const q of h) near(`${m} at f/${N}, focus`, q.s, 0, R.glass ? (N === 11 ? 0.02 : 0.15) : 1e-6);
      near(`${m}, light at f/${N}`, (h.length * 60) / 600, (R.E[1] * R.stops[0]) / N, 0.3);
    }
  for (const m of REAL_IDS.filter(m => !realLens(m).micro))
    for (const a of [0, 180]) {
      // twice its focal length to each side of its principal planes, both ways
      const R = realLens(m);
      d = make(['src', 0, 0, 0, { mode: 'pt', ang: 1, pts: 3, oh: 4, wl: 588 }], ['lens', 2 * R.f + (R.H - R.H1) / 2, 0, a, { m }], ['screen', 4 * R.f + R.H - R.H1, 0, 180, { d: 40 }]);
      const h = D.trace(d, 9).hits.get('e3') || [];
      near(`${m} at ${a}, rays`, h.length, 27);
      for (const q of h) near(`${m} at ${a}, image`, Math.abs(q.s), q.key === 'e10' ? 0 : 2, R.glass ? 0.04 : 1e-6);
      // white light: the colours part inside the glass, and come together again
      d.items[0].wl = 0;
      const w = D.trace(d, 9);
      if (R.glass) for (const q of w.hits.get('e3')) near(`${m} at ${a}, colours`, Math.abs(q.s), q.key === 'e10' ? 0 : 2, 0.13);
      for (const g of w.segs) if (![...g.a, ...g.b].every(isFinite)) bad.push(`${m}: a ray without a place`);
    }
  // microscope: a point on the specimen, and beside it, goes to the image of its magnification, or leaves parallel
  for (const m of REAL_IDS.filter(m => realLens(m).micro === 'obj')) {
    const R = realLens(m),
      x = R.a + (R.H - R.H1) / 2,
      ang = (0.99 * Math.asin(Math.min(0.999, R.na / R.n)) * 180) / Math.PI,
      to = R.inf ? 300 : R.f * (1 + R.M);
    d = make(['src', 0, 0, 0, { mode: 'pt', ang, pts: 3, oh: 0.2, wl: 588 }], ['lens', x, 0, 180, { m }], ['screen', R.a + R.H - R.H1 + to, 0, 180, { d: 200 }]);
    const h = D.trace(d, 11).hits.get('e3') || [];
    near(`${m}, rays`, h.length, 33);
    for (const q of h) near(`${m}, image`, R.inf ? 0 : Math.abs(q.s), R.inf || q.key === 'e10' ? 0 : 0.1 * R.M);
    if (R.inf) near(`${m}, beam`, Math.max(...h.filter(q => q.key === 'e10').map(q => Math.abs(q.s))), R.f * R.n * Math.sin((ang * Math.PI) / 180), 1e-6);
  }
  // a condenser takes parallel light to its specimen; one of phase contrast, only that of its annulus
  for (const m of REAL_IDS.filter(m => realLens(m).micro === 'cond')) {
    const R = realLens(m);
    d = make(['src', 0, 0, 0, { wl: 588, bd: 1.96 * R.f * R.na }], ['lens', 50, 0, 0, { m }], ['screen', 50 + R.a, 0, 180, { d: 100 }]);
    const h = D.trace(d, 101).hits.get('e3') || [];
    if (R.ring ? !(h.length > 0 && h.length < 30) : h.length !== 101) bad.push(`${m}: ${h.length} rays`);
    for (const q of h) near(`${m}, focus`, q.s, 0);
  }
  // eyepieces: their focal length, and the field focus 10 mm in front of the shoulder
  for (const m of REAL_IDS.filter(m => realLens(m).micro === 'eye')) {
    const R = realLens(m);
    near(`${m}, focal length`, R.efl, 250 / R.M, 1e-6);
    near(`${m}, field focus`, R.H + R.f, 10, 1e-6);
  }
  // simple lenses with a shape. A parallel ray near the axis crosses it at the focal length from the rear
  // principal plane, whatever side it comes in by
  for (const k of ['pc', 'bc', 'me', 'as', 'ac'])
    for (const f of [50, 100, 1000, -60])
      for (const a of [0, 180]) {
        d = make(['src', -50, 0, 0, { bd: 0.02, wl: 587.6 }], ['lens', 0, 0, a, { k, f, d: 25 }], ['screen', 60, 0, 180, { d: 60 }]);
        const l = d.items[1];
        if (!D.simple(l)) bad.push(`${k} ${f}: it has no curves`);
        near(`${k} ${f} at ${a}, image`, im(d, 'e2').z, f, 1e-6);
        const h = D.trace(d, 2).hits.get('e3') || [];
        near(`${k} ${f} at ${a}, rays`, h.length, 2);
        for (const q of h) near(`${k} ${f} at ${a}, focal length`, Math.abs(q.s), 0.01 * Math.abs(1 - (60 - Math.abs(l.hh / 2) * Math.sign(l.hh)) / f), 2e-7);
      }
  {
    const lens = (k, a, o = {}) => {
        const { wl = 587.6, f = 100, bd = 20 } = o,
          d = make(['src', -50, 0, 0, { bd, wl }], ['lens', 0, 0, a, { k, f, d: 25 }], ['screen', 0, 0, 180, { d: 40 }]);
        d.items[2].x = d.items[1].hh / 2 + f;
        return Math.max(...D.trace(d, 21).hits.get('e3').map(q => Math.abs(q.s)));
      },
      R = (k, f, i = 0) => simpleLens(k, f, 25).glass[i][0];
    near('plano-convex, radius', R('pc', 100), 51.68, 0.01);
    near('plano-concave, radius', R('pc', -100), -51.68, 0.01);
    near('biconvex, the same curves', R('bc', 100), -R('bc', 100, 1), 1e-9);
    // third order, thin lens of index 1.517: the edge of the beam lands at 1.10 h³/f² from the focus with the
    // curved side first, and at 4.31 h³/f² with the flat one. The rest is thickness and higher orders
    near('plano-convex, curved side first', lens('pc', 180), (1.1 * 10 ** 3) / 100 ** 2, 0.02);
    near('plano-convex, flat side first', lens('pc', 0), (4.31 * 10 ** 3) / 100 ** 2, 0.05);
    near('aspheric', lens('as', 180), 0, 0.001);
    near('aspheric, conic constant', simpleLens('as', 100, 25).K, -0.583, 0.005);
    near('aspheric at f/1.2', lens('as', 180, { f: 30, bd: 24 }), 0, 0.03);
    near('achromat', lens('ac', 180), 0, 0.01);
    for (const wl of [486.1, 656.3]) {
      near(`achromat at ${wl}`, lens('ac', 180, { wl }), 0, 0.012);
      if (!(lens('as', 180, { wl }) > 0.04)) bad.push(`the aspheric has no colour at ${wl}`);
    }
    // curves that do not exist: it goes on as an ideal one
    d = make(['src', -50, 0, 0, { bd: 20 }], ['lens', 0, 0, 0, { k: 'pc', f: 20, d: 25, hh: 9 }], ['screen', 20, 0, 180, {}]);
    near('impossible curves', D.simple(d.items[1]) === null && d.items[1].hh === 0 ? 1 : 0, 1);
    for (const q of D.trace(d, 9).hits.get('e3')) near('impossible curves, focus', q.s, 0);
    near('ideal, as before', JSON.stringify(D.make('lens', { id: 'e1', f: 50 })) === '{"id":"e1","t":"lens","x":0,"y":0,"a":0,"f":50,"d":25,"hh":0}' ? 1 : 0, 1);
  }
  // prisms. The glasses that only they use, against Schott: index at 587.6 nm and Abbe number
  for (const [g, nd, V] of [['BK7', 1.5168, 64.17], ['F2', 1.62004, 36.37], ['SF5', 1.6727, 32.21], ['SF10', 1.72825, 28.41]]) {
    near(`${g}, index`, nGlass(g, 587.56), nd, 2e-5);
    near(`${g}, Abbe number`, (nGlass(g, 587.56) - 1) / (nGlass(g, 486.13) - nGlass(g, 656.27)), V, 0.02);
  }
  {
    const n = nGlass('BK7', 587.6),
      sin = a => Math.sin(a * D.RAD),
      asin = x => Math.asin(x) / D.RAD,
      // yellow light along x, `y` over the axis and `a` degrees up, on a prism at x = 100 turned `turn`
      way = (p, { y = 0, a = 0, turn = 0, wl = 587.6 } = {}) => {
        const it = D.make('prism', { id: 'e2', x: 100, a: turn, ...p }),
          o = [100 - 50 * Math.cos(a * D.RAD), -y + 50 * sin(a)],
          q = D.meet(it, o, D.dir(a), wl),
          e = q?.out[0];
        if (!e) return { q };
        const d = D.dir(a);
        return { q, e, turns: D.norm180(D.angOf(e.d) - a), aside: -((e.p[1] - o[1]) * d[0] - (e.p[0] - o[0]) * d[1]) };
      },
      is = (name, w, turns, aside, mm, eps = 1e-6) => {
        near(`${name}, turns the beam`, Math.abs(D.norm180(w.turns - turns)), 0, eps);
        if (aside !== null) near(`${name}, moves it aside`, w.aside, aside, eps);
        if (mm !== null) near(`${name}, mm of glass`, w.e.g, mm, eps);
      };
    // dispersive: sin((A + turn) / 2) = n sin(A / 2), by the middle of its faces, and more if it is turned to either side
    for (const [g, apex] of [['BK7', 60], ['SF10', 60], ['F2', 45], ['BK7', 80]]) {
      const p = { g, apex, d: 30 },
        least = 2 * asin(nGlass(g, 587.6) * sin(apex / 2)) - apex;
      is(`${g} of ${apex}`, way(p), least, null, 30 * sin(apex / 2));
      near(`${g} of ${apex}, as wide after it`, way(p).e.M[0], 1);
      for (const turn of [-1, 1]) if (!(way(p, { turn }).turns > least + 1e-3)) bad.push(`${g} of ${apex}: it is not the least deviation`);
    }
    if (!(way({ g: 'SF10' }, { wl: 450 }).turns > way({ g: 'SF10' }, { wl: 650 }).turns + 3)) bad.push('the prism does not open the colours');
    is('90° prism', way({ kind: 'right', d: 20 }), 90, null, 20);
    is('90° prism, by its long face', way({ kind: 'right', d: 20, use: 'hyp' }), 180, 20 * Math.SQRT1_2, 20 * Math.SQRT2);
    is('pentaprism', way({ kind: 'penta', d: 20 }), 90, null, 20 * (2 + Math.SQRT2));
    near('pentaprism, its two mirrors', way({ kind: 'penta' }).e.I, 0.96 ** 2);
    is('Dove prism', way({ kind: 'dove', d: 20 }), 0, 0, null);
    near('Dove prism, 4.2 times as long as it is high', Math.max(...D.prism(D.make('prism', { kind: 'dove', d: 20 })).v.map(p => p[0])), 42.27, 0.02);
    is('rhomboid', way({ kind: 'rhomb', d: 20, off: 50 }), 0, 50, 70);
    is('wedge', way({ kind: 'wedge', ang: 5, th: 3 }), asin(n * sin(5)) - 5, null, 3 + 12.5 * Math.tan(5 * D.RAD));
    is('block', way({ kind: 'block', th: 30 }), 0, 0, 30);
    is('block at 45°', way({ kind: 'block', th: 10, d: 60 }, { turn: 45 }), 0, (10 * sin(45 - asin(sin(45) / n))) / Math.cos(Math.asin(sin(45) / n)), 10 / Math.cos(Math.asin(sin(45) / n)));
    // turned, the pentaprism and the long face of the 90° one do not change where the light goes; Dove's mirrors it
    for (const turn of [-3, 2]) {
      is(`pentaprism turned ${turn}`, way({ kind: 'penta' }, { turn }), 90, null, null);
      is(`90° prism by its long face, turned ${turn}`, way({ kind: 'right', use: 'hyp' }, { turn }), 180, null, null);
      is(`Dove prism turned ${turn}`, way({ kind: 'dove' }, { turn }), 2 * turn, null, null);
    }
    is('Dove prism, over the axis', way({ kind: 'dove' }, { y: 3 }), 0, -6, null);
    // total reflection: in BK7 from 41.2°, so the 90° prism loses the light that comes 5.7° to one side
    near('it loses light from', asin(n * sin(45 - asin(1 / n))), 5.7, 0.05);
    for (const [a, leak] of [[5.6, false], [5.8, true], [-20, false]]) near(`90° prism, light at ${a}°`, [a, -a].some(a => way({ kind: 'right' }, { a }).q.glass.leak) === leak || a < 0 ? 1 : 0, 1);
    near('with SF10 it does not', [8, -8].some(a => way({ kind: 'right', g: 'SF10' }, { a }).q.glass.leak) ? 1 : 0, 0);
    // for every shape, both ways round: the ray beside goes where M says, and the other side is the mirror image
    const shapes = [{}, { apex: 40, g: 'SF10' }, { kind: 'right' }, { kind: 'right', use: 'hyp' }, { kind: 'penta' }, { kind: 'dove', d: 15 }, { kind: 'rhomb' }, { kind: 'wedge', ang: 20 }, { kind: 'block', th: 40 }];
    for (const p of shapes)
      for (const inv of [false, true]) {
        const s = inv ? -1 : 1,
          c = way({ ...p, inv }, { turn: 2 * s, y: 0.7 * s }),
          m = way({ ...p, inv: !inv }, { turn: -2 * s, y: -0.7 * s }),
          say = `${JSON.stringify(p)}${inv ? ', other side' : ''}`,
          sign = c.q.glass.seen.length % 2 ? -1 : 1, // each reflection turns it over
          e = 1e-5,
          k = e / D.RAD;
        near(`${say}, mirrored`, Math.abs(D.norm180(c.turns + m.turns)) + Math.abs(c.e.g - m.e.g) + Math.abs(c.aside + m.aside), 0, 1e-9);
        const beside = r => [-((r.e.p[1] - c.e.p[1]) * c.e.d[0] - (r.e.p[0] - c.e.p[0]) * c.e.d[1]) * sign, D.norm180(D.angOf(r.e.d) - D.angOf(c.e.d)) * D.RAD * sign],
          far = c.q.t;
        // one e higher, and one from the same point of the face, e radians up
        const h = beside(way({ ...p, inv }, { turn: 2 * s, y: 0.7 * s + e })).map(x => x / e),
          [x, y] = c.q.p,
          it = D.make('prism', { x: 100, a: 2 * s, ...p, inv }),
          dk = D.dir(k),
          r = D.meet(it, [x - dk[0] * far, y - dk[1] * far], dk, 587.6),
          a = beside({ e: r.out[0] }).map(x => x / e),
          M = c.e.M;
        // the exit is seen across the beam: what it is ahead does not count for parallel rays
        near(`${say}, height by height`, h[0], M[0], 1e-3);
        near(`${say}, slope by height`, h[1], M[2], 1e-3);
        near(`${say}, height by slope`, a[0], M[1], 1e-3 * (1 + Math.abs(M[1])));
        near(`${say}, slope by slope`, a[1], M[3], 1e-3);
      }
    // glass before the focus takes it t (1 - 1/n) farther, and the total counts all of it
    d = make(['src', 0, 0, 0, { bd: 1, wl: 587.6 }], ['lens', 50, 0, 0, { f: 100 }], ['prism', 80, 0, 0, { kind: 'block', th: 30, d: 40 }], ['screen', 150, 0, 180, {}]);
    near('block, the image', im(d, 'e3').z, 100 - 15 - 30 / n);
    near('distances to its faces', dist(d) === '50,15,55' ? 1 : 0, 1);
    near('total, with its glass', node(d, 'e4').total, 150);
    d = D.setDistance(d, 'e4', im(d, 'e3').z, true);
    for (const h of D.trace(d, 5).hits.get('e4')) near('block, in focus', h.s, 0, 1e-4);
    // what follows goes along when it turns, and when its shape changes
    d = make(['src', 0, 0, 0, { wl: 587.6 }], ['prism', 100, 0, 0, { kind: 'right' }], ['lens', 100, -60, 90, {}], ['screen', 100, -120, -90, {}]);
    near('90° prism, distances', dist(d) === '87.5,47.5,60' ? 1 : 0, 1);
    for (const fn of [i => (i.a = 4), i => (i.kind = 'penta'), i => (i.inv = true), i => (i.kind = 'tri'), i => (i.d = 40)]) {
      const q = D.setDistance(D.change(d, 'e2', fn, true), 'e2', 87.5, true);
      near(`${fn}, distances`, dist(q) === '87.5,47.5,60' ? 1 : 0, 1);
    }
    // what comes from outside
    const c = D.make('prism', { kind: 'zz', g: 'constructor', d: -3, apex: 500, inv: 'x' });
    near('a prism made valid', c.kind === 'tri' && c.g === 'BK7' && c.d === 1 && c.apex === 80 && c.inv === false ? 1 : 0, 1);
    near('rhomboid, at least its side', D.make('prism', { kind: 'rhomb', d: 25, off: 5 }).off, 25);
  }
  // curved mirrors
  {
    const sin = a => Math.sin(a * D.RAD),
      cos = a => Math.cos(a * D.RAD),
      // light along x, `y` over the axis and `up` degrees, on a mirror at x = 100 that looks back, turned `turn`
      way = (p, { y = 0, up = 0, turn = 0 } = {}) => {
        const it = D.make('mirror', { id: 'e2', x: 100, a: 180 + turn, d: 120, ...p }),
          q = D.meet(it, [100 - 50 * cos(up), -y + 50 * sin(up)], D.dir(up), 550);
        return { q, e: q?.out[0], it };
      },
      // how far from a point a ray passes
      off = (e, [x, y]) => (x - e.p[0]) * e.d[1] - (y - e.p[1]) * e.d[0];
    for (const y of [-20, 1, 12, 29]) {
      // a sphere: parallel light at a height y crosses the axis at R / (2 cos a) from its centre, with sin a = y / R
      near(`sphere, light at ${y}`, off(way({ k: 'sph' }, { y }).e, [100 - 200 + 100 / Math.cos(Math.asin(y / 200)), 0]), 0, 1e-9);
      near(`convex sphere, light at ${y}`, off(way({ k: 'sph', f: -100 }, { y }).e, [100 + 200 - 100 / Math.cos(Math.asin(y / 200)), 0]), 0, 1e-9);
      // a parabola: all of it by the focus, also off its axis, and turned what it should
      for (const f of [100, -100])
        for (const [o, inv] of [[0, false], [30, false], [90, false], [90, true]]) {
          const s = inv ? -1 : 1,
            r = way({ k: 'par', f, off: o, inv }, { y, turn: (s * o) / 2 });
          near(`parabola of ${f}, ${o}° off${inv ? ', other side' : ''}, light at ${y}`, off(r.e, [100 - f * cos(o), f * s * sin(o)]), 0, 1e-9);
        }
    }
    for (const o of [15, 90]) near(`${o}° off axis, turns the beam`, Math.abs(D.norm180(D.angOf(way({ k: 'par', off: o }, { turn: o / 2 }).e.d))), 180 - o, 1e-9);
    // its focal lengths, in the plane and across it: f cos i and f / cos i in a sphere, both f in a parabola at its angle
    for (const f of [100, -80]) {
      let r = way({ k: 'sph', f }, { turn: 15 });
      near('sphere turned 15°, in the plane', r.q.foc[0], f * cos(15));
      near('sphere turned 15°, across it', r.q.foc[1], f / cos(15));
      r = way({ k: 'par', f, off: 50 }, { turn: 25 });
      near('parabola at its angle, in the plane', r.q.foc[0], f);
      near('parabola at its angle, across it', r.q.foc[1], f);
    }
    // the ray beside goes where M says, also out of its middle
    for (const p of [{ k: 'sph' }, { k: 'sph', f: -70 }, { k: 'par' }, { k: 'par', f: 60, off: 90 }, { k: 'par', f: -90, off: 40, inv: true }]) {
      const at = { y: 6, turn: 12 },
        e = 1e-6,
        c = way(p, at),
        h = way(p, { ...at, y: 6 + e }),
        turned = D.norm180(D.angOf(h.e.d) - D.angOf(c.e.d)) * D.RAD;
      near(`${JSON.stringify(p)}, slope by height`, -turned / e, c.e.M[2], 1e-5);
    }
    near('its back stops the light', way({ k: 'sph' }, { turn: 180 }).q.out.length, 0);
    // 1/300 + 1/150 = 1/100
    d = make(['src', 0, 0, 0, { mode: 'pt', ang: 2 }], ['mirror', 300, 0, 180, { k: 'sph', d: 40 }]);
    near('mirror, the image', im(d, 'e2').z, 150);
    near('mirror, magnification', im(d, 'e2').m, -0.5);
    // off its axis, light from the focus leaves parallel, and parallel light goes to it: each at its angle
    for (const inv of [false, true]) {
      d = make(['src', 0, 0, 20, { mode: 'pt', ang: 5 }], ['mirror', 100 * cos(20), -100 * sin(20), 180, { k: 'par', off: 60, inv }], ['mirror', 0, 0, 0, { k: 'par', f: 50, off: 90, inv }]);
      const put = (id, was, L) => {
        const n = node(d, was),
          it = d.items.find(i => i.id === id);
        if (L) [it.x, it.y] = [n.p[0] + n.out[0].d[0] * L, n.p[1] + n.out[0].d[1] * L];
        it.a = D.angOf(L ? n.out[0].d : n.d) + 180;
        it.a = D.ownAngle(it, node(d, id));
      };
      put('e2', 'e2');
      if (im(d, 'e2')) bad.push('light from the focus does not leave parallel');
      put('e3', 'e2', 70);
      near('two parabolas, the image', im(d, 'e3').z, 50);
      near('two parabolas, its size', Math.abs(im(d, 'e3').m), 0.5);
      const n = node(d, 'e3');
      d.items.push(D.make('screen', { id: 'e4', x: n.p[0] + n.out[0].d[0] * 50, y: n.p[1] + n.out[0].d[1] * 50, a: D.angOf(n.out[0].d) + 180 }));
      const h = D.trace(d, 9).hits.get('e4') || [];
      near('two parabolas, rays', h.length, 9);
      for (const q of h) near('two parabolas, in focus', q.s, 0, 1e-9);
    }
    // what follows goes with it, also if the light does not get to its middle
    d = make(['src', 0, 0, 0, {}], ['mirror', 100, 4, 165, { k: 'sph', d: 40 }], ['screen', 0, -57, 0, { d: 80 }]);
    for (const turn of [150, -140]) {
      const n = node(d, 'e2'),
        q = D.change(d, 'e2', i => D.turnTo(i, n, turn), true);
      near(`curved mirror, turned ${turn}`, D.turnOf(node(q, 'e2')), turn);
      near('curved mirror, the distance after it', node(q, 'e3').L, node(d, 'e3').L);
    }
    // one that is wider than its sphere is only as wide as it can be, and what comes from outside is made valid
    near('too wide', D.half(D.make('mirror', { k: 'sph', f: 10, d: 100 })), 19);
    near('its edges', Math.hypot(D.section(D.make('mirror', { k: 'sph', f: 10, d: 100 }))[0][0] - 20, D.section(D.make('mirror', { k: 'sph', f: 10, d: 100 }))[0][1]), 20);
    near('a flat one, as before', JSON.stringify(D.make('mirror', { id: 'e1' })) === '{"id":"e1","t":"mirror","x":0,"y":0,"a":0,"d":28}' ? 1 : 0, 1);
    near('a mirror made valid', JSON.stringify(D.make('mirror', { id: 'e1', k: 'sph', f: 0, off: 4 })) === '{"id":"e1","t":"mirror","x":0,"y":0,"a":0,"d":28,"k":"sph","f":100}' ? 1 : 0, 1);
  }
  // a diffuser: all its light in its cone, the same to both sides
  {
    const on = (list, n = 9, o = {}) => {
      d = make(['src', 0, 0, 0, { bd: 4, ...o }], ...list, ['screen', 200, 0, 180, { d: 2000 }]);
      const t = D.trace(d, n);
      return { h: t.hits.get('e' + (list.length + 2)), part: D.arrives(t, 'e' + (list.length + 2))[0].part, segs: t.segs };
    };
    let r = on([['diff', 100, 0, 0, { ang: 10, T: 80 }]]);
    near('diffuser, its light', r.part, 0.8, 1e-9);
    near('diffuser, five for each ray', r.h.length, 45);
    const m = r.h.map(q => Math.atan(q.m) / D.RAD);
    if (!(Math.max(...m) <= 10 + 1e-9 && Math.max(...m) > 9)) bad.push(`diffuser: it opens ${Math.max(...m)}°, not 10`);
    near('diffuser, the same to both sides', m.reduce((a, q) => a + q, 0), 0, 1e-9);
    if (new Set(m.map(q => q.toFixed(6))).size < 40) bad.push('diffuser: its rays are parallel');
    r = on([['diff', 100, 0, 0, {}]], 5, { wl: 0 });
    near('diffuser, white light in one line', r.segs.length, 5 + 25);
    r = on([1, 2, 3, 4].map(i => ['diff', 100 + 5 * i, 0, 0, { ang: 5, T: 90, d: 200 }]));
    near('four in a row, their light', r.part, 0.9 ** 4, 1e-9);
    near('four in a row, rays', r.h.length, 9 * 30);
    // the light starts again there: a lens after it makes the image of the diffuser, not of the source
    d = make(['src', 0, 0, 0, {}], ['lens', 50, 0, 0, { f: 80 }], ['diff', 100, 0, 0, {}], ['lens', 250, 0, 0, { f: 100, d: 80 }], ['screen', 550, 0, 180, { d: 40 }]);
    const n = node(d, 'e4');
    near('image of the diffuser', D.image(n.to, n.after).z, 300);
    near('its size', D.image(n.to, n.after).m, -2);
    near('whose image it is', n.to.id === 'e3' && node(d, 'e2').to.id === 'e1' && node(d, 'e3').from.id === 'e1' ? 1 : 0, 1);
    for (const h of D.trace(d, 9).hits.get('e5')) if (Math.abs(h.s) > 4.5 + 1e-6) bad.push(`the 4.5 mm of light on the diffuser land at ${h.s}, not in 9`);
  }
  // two lenses: 1/f = 1/100 + 1/50 - 50/5000
  d = make(['src', 0, 0, 0, {}], ['lens', 100, 0, 0, { f: 100 }], ['lens', 150, 0, 0, { f: 50 }]);
  near('focal length of two', im(d, 'e3').f, 50);
  near('back focus', im(d, 'e3').z, 25);
  // a folded path keeps its distances when something before changes
  d = make(['src', 0, 0, 0, {}], ['lens', 100, 0, 0, {}], ['mirror', 150, 0, 135, {}], ['lens', 150, -80, 90, {}], ['mirror', 150, -120, -45, {}], ['screen', 260, -120, 180, {}]);
  near('folded', dist(d) === '100,50,80,40,110' ? 1 : 0, 1);
  near('turns left', D.turnOf(node(d, 'e3')), 90);
  near('turns right', D.turnOf(node(d, 'e5')), -90);
  let q = D.setDistance(d, 'e2', 130, true);
  near('carried', dist(q) === '130,50,80,40,110' ? 1 : 0, 1);
  q = D.setDistance(d, 'e2', 130, false);
  near('alone', dist(q) === '130,20,80,40,110' ? 1 : 0, 1);
  for (const turn of [60, 120, -90, 150]) {
    q = D.change(d, 'e3', i => (i.a = D.angleFor(node(d, 'e3'), turn)), true);
    near(`turned ${turn}`, D.turnOf(node(q, 'e3')), turn);
    near(`turned ${turn}, distances`, dist(q) === '100,50,80,40,110' ? 1 : 0, 1);
    near(`turned ${turn}, the next one`, D.turnOf(node(q, 'e5')), -90);
  }
  q = D.change(d, 'e1', i => ((i.x += 30), (i.a = 25)), true);
  near('the source takes all', dist(q) === dist(d) ? 1 : 0, 1);
  // interferometer: moving an arm leaves the splitter and the screen; moving the splitter takes all
  d = make(['src', -150, 0, 0, {}], ['split', 0, 0, 135, {}], ['mirror', 0, -100, -90, {}], ['mirror', 100, 0, 180, {}], ['screen', 0, 100, 90, {}]);
  q = D.setDistance(d, 'e4', 120, true);
  near('an arm alone', q.items.map(i => i.x + ',' + i.y).join(' ') === '-150,0 0,0 0,-100 120,0 0,100' ? 1 : 0, 1);
  q = D.setDistance(d, 'e2', 170, true);
  near('the splitter', q.items.map(i => i.x + ',' + i.y).join(' ') === '-150,0 20,0 20,-100 120,0 20,100' ? 1 : 0, 1);
  near('light of both arms', D.trace(d, 1).hits.get('e5').reduce((a, h) => a + h.I, 0), 0.48, 1e-9);
  // grating: sin d = sin i + m λ G, and it widens the beam by cos d / cos i
  for (const refl of [false, true]) {
    d = make(['src', 0, 0, 0, { wl: 532, bd: 4 }], ['grating', 100, 0, (refl ? 180 : 0) + 20, { G: 600, refl }]);
    const n = node(d, 'e2'),
      a = n.out.map(o => D.norm180(D.angOf(o.d) - (20 + (refl ? 180 : 0)))),
      i = Math.sin(20 * D.RAD);
    near('orders', n.out.length, 3);
    for (const [k, m] of [[0, -1], [1, 0], [2, 1]]) near(`grating ${refl ? 'r' : 't'}, order ${m}`, Math.abs(Math.sin(a[k] * D.RAD)), Math.abs(m * 532e-6 * 600 + (refl ? i : -i)), 1e-9);
  }
  // colours: white light is one line until a grating opens it
  d = make(['src', 0, 0, 0, { wl: 0, bd: 4 }], ['grating', 100, 0, 0, {}]);
  near('white light', D.trace(d, 1).segs.length, 1 + 1 + 2 * 3);
  near('white', Math.min(...D.trace(d, 1).segs[0].c), 1, 1e-9);
  // filters: what goes through, and what a dichroic one at 45 degrees sends aside if it is followed
  const colours = (p, a = 0) => {
    d = make(['src', 0, 0, 0, { wl: 0, bd: 4 }], ['filter', 100, 0, a, { d: 40, T: 80, ...p }], ['screen', 200, 0, 180, {}], ['screen', 100, -100, -90, {}]);
    const h = D.trace(d, 1).hits;
    return ['e3', 'e4'].map(k => (h.get(k) || []).map(q => `${q.wl}:${+q.I.toFixed(3)}`).join()).join(' ');
  };
  const all = '450:0.8,550:0.8,650:0.8';
  for (const [n, got, want] of [
    ['neutral', colours({}), all + ' '],
    ['neutral, with nothing to follow', colours({ mirrors: true }, 135), all + ' '],
    ['LP', colours({ kind: 'lp', cut: 500 }), '550:0.8,650:0.8 '],
    ['SP', colours({ kind: 'sp', cut: 500 }), '450:0.8 '],
    ['BP', colours({ kind: 'bp', lo: 500, hi: 600 }), '550:0.8 '],
    ['BP, its ends the other way round', colours({ kind: 'bp', lo: 600, hi: 500 }), '550:0.8 '],
    ['LP at 45', colours({ kind: 'lp', cut: 500 }, 135), '550:0.8,650:0.8 '],
    ['LP at 45, followed', colours({ kind: 'lp', cut: 500, mirrors: true }, 135), '550:0.8,650:0.8 450:1'],
    ['BP at 45, followed', colours({ kind: 'bp', lo: 500, hi: 600, mirrors: true }, 135), '550:0.8 450:1,650:1'],
  ])
    if (got !== want) bad.push(`filter ${n}: ${got}, not ${want}`);
  // an LED: a bell with its peak and its width at half maximum. A filter that cuts it divides its light exactly
  for (const cuts of [[], [470, 482.5, 300]]) {
    const W = D.wavesOf({ wl: 470, fw: 25 }, cuts);
    near('LED, all its light', W.reduce((a, q) => a + q.w, 0), 1, 1e-9);
    near('LED, its peak', W.reduce((a, q) => a + q.w * q.wl, 0), 470, 0.2);
    near('LED, its bands in order', W.every((q, i) => q.a < q.wl && q.wl < q.b && (!i || q.a === W[i - 1].b)) ? 1 : 0, 1);
  }
  const led = (p, a = 0, o = {}) => {
    const d = make(['src', 0, 0, 0, { wl: 470, fw: 25, bd: 4, ...o }], ['filter', 100, 0, a, { d: 40, T: 80, ...p }], ['screen', 200, 0, 180, {}], ['screen', 100, -100, -90, {}]);
    return ['e3', 'e4'].map(id => D.arrives(D.trace(d, 9), id)[0].part);
  };
  near('LED, cut in half', led({ kind: 'lp', cut: 470 })[0], 0.4, 1e-6);
  near('LED, inside its half maximum', led({ kind: 'bp', lo: 457.5, hi: 482.5 })[0], 0.8 * 0.76096, 1e-5);
  near('LED, longer than its half maximum', led({ kind: 'sp', cut: 482.5 })[0], 0.8 * 0.88048, 1e-5);
  near('LED, what a dichroic turns aside', led({ kind: 'sp', cut: 482.5, mirrors: true }, 135)[1], 1 - 0.88048, 1e-5);
  near('LED, a point with its edges', led({ kind: 'lp', cut: 470 }, 0, { mode: 'pt', ang: 1, pts: 3, oh: 1 })[0], 0.4, 1e-6);
  near('LED, one line', D.trace(make(['src', 0, 0, 0, { wl: 470, fw: 25 }]), 1).segs.length, 1);
  near('white is not an LED', D.make('src', { wl: 0, fw: 20 }).fw, 0);
  // both ways are in the distances, and turning it takes along what is on each
  near('filter, its two ways', node(d, 'e2').kids.map(k => k.k + k.id).join() === 'te3,re4' ? 1 : 0, 1);
  near('filter, turns the beam', D.turnOf(node(d, 'e2')), 90);
  q = D.change(d, 'e2', i => (i.a = D.angleFor(node(d, 'e2'), 60)), true);
  near('filter turned, distances', dist(q) === '100,100,100' ? 1 : 0, 1);
  near('colour of a filter', D.tintOf({ kind: 'lp', cut: 600 }).join() === '1,' + D.tintOf({ kind: 'lp', cut: 600 })[1] + ',0' ? 1 : 0, 1);
  near('colour of one for infrared', Math.max(...D.tintOf({ kind: 'lp', cut: 800 })), 0);
  // what comes from outside is made valid, or refused
  // Fresnel lens: parallel light by its grooves goes to one point, at its focal length; the other way round, or in another colour, not so well
  {
    const wide = (a, wl, f = 100, L = f) => {
        d = make(['src', -200, 0, 0, { bd: 80, wl }], ['lens', 0, 0, a, { f, d: 100, k: 'fr' }], ['screen', 300, 0, 180, { d: 200 }]);
        d = D.setDistance(d, 'e3', L, false);
        const s = D.trace(d, 41).hits.get('e3').map(h => h.s);
        return [s.length, Math.max(...s) - Math.min(...s)];
      };
    near('Fresnel, all its light', wide(180, 587.6)[0], 41);
    near('Fresnel, in a point', wide(180, 587.6)[1], 0, 1e-6);
    near('Fresnel, turned around', wide(0, 587.6)[1] > 1 ? 1 : 0, 1);
    near('Fresnel, blue', wide(180, 450)[1] > 0.5 ? 1 : 0, 1);
    // a negative one opens it as if it came from its focus: at 100 behind, twice as wide
    near('negative Fresnel', wide(180, 587.6, -100, 100)[1], 160, 0.2);
    // near its axis it is as its principal planes say, by both sides
    for (const a of [0, 180]) {
      d = make(['src', 0, 0, 0, { mode: 'pt', ang: 0.05, wl: 587.6 }], ['lens', 150, 0, a, { f: 100, d: 40, k: 'fr' }], ['screen', 500, 0, 180, { d: 40 }]);
      d = D.setDistance(D.setDistance(d, 'e2', 150, false), 'e3', 300, false);
      for (const h of D.trace(d, 5).hits.get('e3')) near(`Fresnel, 150 and 300, ${a}`, h.s, 0, 2e-3);
    }
  }
  // condenser: two plano-convex lenses, with the focal length it says and symmetrical
  {
    const S = simpleLens('co', 120, 100);
    near('condenser, symmetrical', S.H + S.H1, S.zs[0] + S.zs[3], 1e-9);
    near('condenser, its curves', S.glass[1][0], -S.glass[2][0], 1e-9);
    near('condenser, air between', S.glass[1][1], 4);
    d = make(['src', -200, 0, 0, { bd: 1, wl: 587.6 }], ['lens', 0, 0, 0, { f: 120, d: 100, k: 'co' }], ['screen', 300, 0, 180]);
    d = D.setDistance(d, 'e3', 120, false);
    for (const h of D.trace(d, 5).hits.get('e3')) near('condenser, focal length', h.s, 0, 1e-3);
  }
  // cylindrical: as any other in the plane where it has its power, and as a window across it
  for (const k of ['', 'pc', 'ac', 'fr']) {
    const at = cyl => {
      d = make(['src', -200, 0, 0, { bd: 10, wl: 587.6 }], ['lens', 0, 0, 180, { f: 80, k, cyl }], ['screen', 200, 0, 180]);
      return [D.trace(d, 5).hits.get('e3').map(h => +h.s.toFixed(9)).join(), im(d, 'e2')];
    };
    near(`cylindrical ${k}, with its power`, at('on')[0] === at('')[0] ? 1 : 0, 1);
    at('off')[0].split(',').forEach((s, i) => near(`cylindrical ${k}, across it`, Math.abs(s), Math.abs(5 - 2.5 * i)));
    near(`cylindrical ${k}, no image`, at('off')[1] === null ? 1 : 0, 1);
  }
  // tilted light through it moves aside as in a plate as thick as its middle, and its principal planes say it near the axis
  d = make(['src', 0, 0, 0, { mode: 'pt', ang: 0.1, wl: 587.6 }], ['lens', 100, 0, 180, { f: 80, k: 'bc', cyl: 'off' }], ['screen', 200, 0, 180]);
  {
    const n = node(d, 'e3'),
      h = D.trace(d, 3).hits.get('e3').map(h => Math.abs(h.s));
    near('cylindrical, its glass', Math.max(...h), Math.tan((0.1 * Math.PI) / 180) * (node(d, 'e2').L + n.L), 1e-6);
  }
  // microlenses: the small lenses of the first array make the light of each one cover the same place, p F / f wide
  d = make(['src', -100, 0, 0, { bd: 15 }], ['mla', 0, 0, 0, { d: 25, p: 3, f: 30 }], ['mla', 30, 0, 0, { d: 25, p: 3, f: 30 }], ['lens', 60, 0, 0, { f: 100, d: 40 }], ['screen', 160, 0, 180, { d: 40 }]);
  {
    const s = D.trace(d, 1501).hits.get('e5').map(h => h.s);
    near('microlenses, all the light', s.length, 1501);
    near('microlenses, how wide', Math.max(...s) - Math.min(...s), 10, 0.05);
    // even: each fifth of it has a fifth of the light
    for (let i = 0; i < 5; i++) near(`microlenses, part ${i}`, s.filter(x => x >= -5 + 2 * i && x < -3 + 2 * i).length / 1501, 0.2, 0.01);
  }
  // mixing rods: distances to their ends, reflections, and no light lost by the sides of a bar
  d = make(['src', 0, 0, 0, { mode: 'pt', ang: 40, wl: 587.6 }], ['rod', 27, 0, 0, { d: 6, len: 50 }], ['screen', 60, 0, 180, { d: 60 }]);
  near('bar, distances', dist(d) === '2,8' ? 1 : 0, 1, 0);
  near('bar, its glass', node(d, 'e2').out[0].g, 50);
  near('bar, all the light', D.arrives(D.trace(d, 31), 'e3')[0].part, 1, 1e-9);
  near('bar, reflections', Math.max(...D.trace(d, 31).hits.get('e2').map(h => h.n)), Math.floor((2 * Math.tan((40 * Math.PI) / 180) + 50 * Math.tan(Math.asin(Math.sin((40 * Math.PI) / 180) / nGlass('BK7', 587.6))) + 3) / 6));
  near('bar, the light starts again', node(d, 'e3').from.id === 'e2' && D.image(node(d, 'e3').from, node(d, 'e3').at).z === -8 ? 1 : 0, 1);
  d = make(['src', 0, 0, 0, { mode: 'pt', ang: 30 }], ['rod', 26, 0, 0, { kind: 'tube', d: 4, len: 50 }], ['screen', 60, 0, 180, { d: 60 }]);
  for (const h of D.trace(d, 9).hits.get('e3').filter(h => Math.abs(Math.abs(h.m) - Math.tan(Math.PI / 6)) < 1e-6)) near('tube, 96 % each time', h.I / 0.5, 0.96 ** Math.floor((51 * Math.tan(Math.PI / 6) + 2) / 4), 1e-9);
  d = make(['src', 0, 0, -90, {}], ['rod', 0, 50, 0, { kind: 'tube', d: 4, len: 50 }], ['screen', 0, 100, 90, { d: 60 }]);
  near('tube, its walls stop the light', D.trace(d, 9).hits.has('e3') ? 1 : 0, 0);
  // fibre: what comes in by its core and inside its cone, and all its cone at the other end
  const fib = (ang, d1 = 1) => make(['src', 0, 0, 0, { mode: 'pt', ang }], ['fiber', 0.5, 0, 180, { d: d1, na: 0.22, x2: 100, y2: 50, a2: 90 }], ['screen', 100, 0, -90, { d: 100 }]);
  near('fibre, all of it', D.arrives(D.trace(fib(12), 201), 'e3')[0].part, 1, 1e-9);
  near('fibre, outside its cone', D.arrives(D.trace(fib(25.4), 2001), 'e3')[0].part, (Math.asin(0.22) * 180) / Math.PI / 25.4, 0.001);
  near('fibre, outside its core', D.arrives(D.trace(fib(12, 0.1), 2001), 'e3')[0].part, (Math.atan(0.1) * 180) / Math.PI / 12, 0.001);
  near('fibre, its cone', Math.max(...D.trace(fib(12), 201).hits.get('e3').map(h => Math.abs(h.m))), Math.tan(Math.asin(0.22)), 0.002);
  // its ends are apart: what comes before moves the first, and what goes after follows the second
  d = make(['src', -100, 0, 0, {}], ['mirror', 0, 0, 135, {}], ['fiber', 0, -100, -90, { x2: 200, y2: 50, a2: 0 }], ['lens', 250, 50, 0, {}]);
  near('fibre, distances', dist(d) === '100,100,50' ? 1 : 0, 1, 0);
  {
    const a = D.change(d, 'e2', i => (i.a = 225), true).items,
      b = D.change(d, 'e3', i => Object.assign(i, { x2: 210, a2: -90 }), true).items;
    near('fibre, its entrance goes with the mirror', a[2].y === 100 && a[2].x2 === 200 && a[2].y2 === 50 && a[3].x === 250 && a[3].y === 50 ? 1 : 0, 1);
    near('fibre, its exit takes the lens', b[2].y === -100 && b[3].x === 210 && b[3].y === 100 && b[3].a === -90 ? 1 : 0, 1);
  }
  // X prism: along its axis, blue goes to the right and red to the left, whole beams, and the other way round
  for (const [a, k] of [[0, 1], [180, 1], [90, -1], [-90, -1]]) {
    d = make(['src', -100, 0, 0, { wl: 0, bd: 24 }], ['xcube', 0, 0, a, { d: 25 }], ['screen', 100, 0, 180, { n: 't' }], ['screen', 0, 100, 90, {}], ['screen', 0, -100, -90, {}]);
    const h = D.trace(d, 9).hits,
      at = id => [...new Set((h.get(id) || []).map(q => q.wl))].join() + ` ${(h.get(id) || []).length}`;
    near(`X prism at ${a}`, `${at('e3')}; ${at('e4')}; ${at('e5')}` === `550 9; ${k > 0 ? '450 9; 650 9' : '650 9; 450 9'}` ? 1 : 0, 1);
    near(`X prism at ${a}, distances`, dist(d) === '100,100,100,100' ? 1 : 0, 1);
    for (const [id, wl] of [['e4', k > 0 ? 450 : 650], ['e5', k > 0 ? 650 : 450]]) near(`X prism, width at ${wl}`, Math.max(...h.get(id).map(q => q.s)) - Math.min(...h.get(id).map(q => q.s)), 24);
  }
  d = make(['src', 0, -100, -90, { wl: 633 }], ['xcube', 0, 0, 0, {}], ['screen', 100, 0, 180, {}], ['screen', -100, 0, 0, {}]);
  near('X prism, one colour has one way', dist(d) === '100,100' ? 1 : 0, 1);
  // polarization. Two polarizers: Malus
  const lit = (...items) => {
      d = make(['src', -100, 0, 0, items[0]], ...items.slice(1).map(([t, p, a = 0], i) => [t, 10 * i, 0, a, p]), ['screen', 200, 0, 180, {}]);
      return D.arrives(D.trace(d, 5), d.items.at(-1).id)[0].part;
    },
    is = () => D.polSays(D.trace(d, 5).hits.get(d.items.at(-1).id)[0].S),
    P = (ax, a) => ['pol', { ax, T: 100 }, a],
    W = (kind, ax, a, more) => ['wave', { kind, ax, ...more }, a];
  near('polarizer', lit({}, P(20)), 0.5);
  near('Malus', lit({}, P(20), P(80)), 0.125, 1e-9);
  near('crossed', lit({}, P(20), P(110)), 0, 1e-9);
  near('from its other side', lit({}, P(20), P(-20, 180)), 0.5, 1e-9);
  near('polarized source', lit({ pol: 'lin', pa: 30 }, P(0)), 0.75, 1e-9);
  lit({ pol: 'lin', pa: 10 }, W('half', 40));
  near('half-wave', is().a, 70, 1e-6);
  near('half-wave, linear', is().e, 0, 1e-6);
  lit({ pol: 'lin', pa: 10 }, W('quarter', 55));
  near('quarter-wave', is().e, 1, 1e-6);
  near('half-wave, at half its wavelength', lit({ pol: 'lin', pa: 0, wl: 400 }, W('half', 45, 0, { all: false, wl: 800 }), P(0)), 1, 1e-9);
  // a quarter-wave plate and a mirror turn it 90: a polarizing cube sends back to the side all that went through
  d = make(['src', -100, 0, 0, { pol: 'lin', pa: 0 }], ['split', 0, 0, 135, { kind: 'pol' }], ['wave', 30, 0, 0, { kind: 'quarter', ax: 45 }], ['mirror', 60, 0, 180, {}], ['screen', 0, 100, 90, {}], ['screen', 0, -100, -90, {}]);
  {
    const r = D.trace(d, 5);
    near('isolator', D.arrives(r, 'e5')[0].part + D.arrives(r, 'e6')[0].part, 0.96, 1e-9);
    d.items[2].kind = 'half';
    near('with a half-wave plate it goes back', D.arrives(D.trace(d, 5), 'e5')[0].part + D.arrives(D.trace(d, 5), 'e6')[0].part, 0, 1e-9);
  }
  d = make(['src', -100, 0, 0, {}], ['split', 0, 0, 135, { kind: 'pol' }], ['screen', 100, 0, 180, {}], ['screen', 0, -100, -90, {}]);
  for (const [id, a] of [['e3', 0], ['e4', 90]]) {
    near('polarizing cube, halves', D.arrives(D.trace(d, 5), id)[0].part || D.arrives(D.trace(d, 5), id)[0].part, 0.5, 1e-9);
    near('polarizing cube, each one its own', D.polSays(D.trace(d, 5).hits.get(id)[0].S).a, a, 1e-6);
  }
  // a total reflection takes the vertical part behind the other: tan(d / 2) = cos i sqrt(sin2 i - 1 / n2) / sin2 i
  {
    const n = nGlass('BK7', 587.6);
    d = make(['src', -100, 0, 0, { pol: 'lin', pa: 45, wl: 587.6 }], ['prism', 0, 0, 0, { kind: 'right' }], ['screen', 0, -100, -90, {}]);
    const q = D.polSays(D.trace(d, 1).hits.get('e3')[0].S);
    near('total reflection', q.e, 2 * Math.SQRT1_2 * Math.sqrt(0.5 - 1 / n ** 2), 1e-6);
  }
  const c = D.clean({ items: [{ t: 'lens', x: 'a', f: 0, d: -4, n: 'x'.repeat(200), id: '"><b>' }, { t: 'src', wl: 1e9, mode: 'zz' }] });
  near('made valid', c.items[0].x === 0 && c.items[0].f === 100 && c.items[0].d === 0.5 && c.items[0].n.length === 80 && /^\w+$/.test(c.items[0].id) && c.items[1].wl === 2000 && c.items[1].mode === 'col' ? 1 : 0, 1);
  for (const o of ['null', '[]', '{"items":[{"t":"constructor"}]}', '{"items":[null]}'])
    try {
      D.clean(o);
      bad.push(`accepts ${o}`);
    } catch {}
  report('optics', bad);
}
if (process.argv[2] === '--optics') process.exit(failed ? 1 : 0);

// ---- the page
const { chromium } = createRequire(path.join(here, '../viewer/package.json'))('playwright-core');
const PORT = +process.env.PORT || 8126,
  server = await start(PORT),
  URL = `http://localhost:${PORT}/`,
  browser = await chromium.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
    args: [`--use-angle=${process.env.ANGLE || 'swiftshader'}`, '--enable-unsafe-swiftshader', '--no-sandbox'],
  });
const open = async () => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' }),
    p = await c.newPage();
  p.on('pageerror', e => report('page', [e.message]));
  p.go = async where => {
    await p.goto(URL + where);
    await p.ready();
  };
  // the pages draw in the next frame, which a slow computer delays: wait for it before
  // looking at the drawing or using the mouse on it
  p.drawn = () => p.evaluate(() => new Promise(done => requestAnimationFrame(() => done())));
  p.ready = async () => {
    await p.waitForFunction('window.READY || window.FAIL', null, { timeout: 60000 });
    if (await p.evaluate('window.FAIL')) throw Error(await p.evaluate('window.FAIL'));
    await p.drawn();
  };
  return p;
};
const same = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

async function drawing() {
  const p = await open(),
    bad = [],
    must = (n, ok, said = '') => ok || bad.push(`${n} ${said}`),
    items = () => p.evaluate(() => DIA.doc.items),
    // a point of the diagram, on the page
    at = (x, y) =>
      p.evaluate(
        ([x, y]) => {
          const r = document.querySelector('#sv').getBoundingClientRect(),
            v = DIA.view();
          return [r.left + r.width / 2 + (x - v.x) * v.k, r.top + r.height / 2 + (y - v.y) * v.k];
        },
        [x, y],
      ),
    drag = async (a, b, keys = []) => {
      await p.drawn();
      for (const k of keys) await p.keyboard.down(k);
      await p.mouse.move(...a);
      await p.mouse.down();
      await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 3 });
      await p.mouse.move(...b, { steps: 3 });
      await p.mouse.up();
      for (const k of keys) await p.keyboard.up(k);
      await p.drawn();
    },
    icon = async t => {
      const l = p.locator(`#pal [data-t=${t}]`);
      await l.scrollIntoViewIfNeeded(); // the palette is longer than the page
      const b = await l.boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    },
    type = async (id, v) => {
      await p.fill('#' + id, v);
      await p.press('#' + id, 'Enter');
      await p.drawn();
    };
  await p.go('diagram/');
  must('empty at first', !(await items()).length && (await p.isVisible('#none')));
  // from the palette: each one lands centred on the beam, and turned to it
  await drag(await icon('src'), await at(-150, 0));
  await drag(await icon('lens'), await at(-52, 5));
  await drag(await icon('mirror'), await at(48, -4));
  let i = await items();
  must('source', i[0].t === 'src' && same((i[0].x - 12.5) % 1, 0), JSON.stringify(i[0]));
  must('lens on the beam', same(i[1].y, i[0].y) && same(i[1].a, 0) && same((i[1].x - i[0].x) % 1, 0), JSON.stringify(i[1]));
  must('mirror on the beam', same(i[2].y, i[0].y) && same(i[2].a, 135), JSON.stringify(i[2]));
  await drag(await icon('screen'), await at(i[2].x + 4, i[2].y - 60));
  i = await items();
  must('screen after the mirror', same(i[3].x, i[2].x) && same(i[3].a, -90), JSON.stringify(i[3]));
  // typed distances, with a comma too
  await type('t-e2', '100');
  await type('t-e3', '62,5');
  await type('t-e4', '80');
  i = await items();
  must('typed distances', same(i[1].x - i[0].x, 100) && same(i[2].x - i[1].x, 62.5) && same(i[2].y - i[3].y, 80), JSON.stringify(i.map(q => [q.x, q.y])));
  // a click on a distance of the drawing takes to its field
  const dim = await p.locator('#sv [data-dim=e3] text').boundingBox();
  await p.mouse.click(dim.x + dim.width / 2, dim.y + dim.height / 2);
  must('click on a distance', (await p.evaluate('document.activeElement.id')) === 'g-L');
  // dragging the lens takes the rest; with Shift it goes alone. The mouse grabs its upper edge.
  const edge = async q => at(q.x, q.y - 9);
  await p.keyboard.press('Escape');
  await p.evaluate(() => DIA.pick(null));
  let [a, b] = [await edge(i[1]), await at(i[1].x + 30, i[1].y - 9)];
  await drag(a, b);
  let j = await items();
  must('drag, with the rest', same(j[1].x - i[1].x, 30) && same(j[2].x - i[2].x, 30) && same(j[3].x - i[3].x, 30) && same(j[1].y, i[1].y), JSON.stringify(j.map(q => [q.x, q.y])));
  [a, b] = [await edge(j[1]), await at(j[1].x - 20, j[1].y - 9)];
  await drag(a, b, ['Shift']);
  let k = await items();
  must('drag, alone', same(k[1].x - j[1].x, -20) && same(k[2].x, j[2].x), JSON.stringify(k.map(q => [q.x, q.y])));
  // the mirror turned with the number: what follows turns with the beam
  await p.evaluate(() => DIA.pick('e3'));
  await type('g-turn', '-60');
  k = await items();
  must('turned', same(Math.hypot(k[3].x - k[2].x, k[3].y - k[2].y), 80) && k[3].y > k[2].y, JSON.stringify(k[3]));
  // focus: the lens gets parallel light, so the screen goes to its focal length
  await p.evaluate(() => DIA.pick('e4'));
  await p.click('[data-a=focus]');
  const total = await p.evaluate(() => DIA.Diagram.trees(DIA.doc)[0].slice(2).reduce((s, n) => s + n.L, 0));
  must('move to focus', same(total, 100), total);
  // a real lens in the place of the thin one: the distances stay, its front looks at the light
  const L2 = () => p.evaluate(() => DIA.Diagram.trees(DIA.doc)[0].slice(1).map(n => +n.L.toFixed(6)).join()),
    was = await L2();
  await p.evaluate(() => DIA.pick('e2'));
  await p.selectOption('#p-m', 'nikold-105');
  await p.selectOption('#p-N', '11');
  await p.drawn();
  k = await items();
  must('real lens', k[1].m === 'nikold-105' && k[1].N === 11 && k[1].f === 105 && same(Math.abs(k[1].a), 180) && (await L2()) === was, JSON.stringify([k[1], was, await L2()]));
  // H is in front of the flange: it is that much farther from the source
  const H = await p.evaluate(() => DIA.Diagram.real(DIA.doc.items[1]).H);
  must('its flange', (await p.innerText('#side')).includes(`Flange: at ${+(k[1].x - k[0].x - k[1].hh / 2 + H).toFixed(2)} mm from S1`), await p.innerText('#side'));
  await p.selectOption('#p-m', '');
  k = await items();
  must('thin again, with its numbers', !k[1].m && !k[1].N && k[1].f === 105 && (await L2()) === was, JSON.stringify(k[1]));
  // a type for it: the distances stay, its front looks at the parallel light, and concave is a negative focal length
  await p.selectOption('#p-k', 'pc');
  await p.drawn();
  k = await items();
  must('plano-convex', k[1].k === 'pc' && k[1].f === 105 && k[1].hh > 0 && same(Math.abs(k[1].a), 180) && (await L2()) === was, JSON.stringify([k[1], was, await L2()]));
  must('its glass', /BK7/.test(await p.innerText('#side')) && /Glass: at [\d.]+ mm from S1/.test(await p.innerText('#side')), await p.innerText('#side'));
  await type('p-f', '60');
  must('another focal length, distances', (await items())[1].f === 60 && (await L2()) === was, await L2());
  await p.selectOption('#p-k', 'bc-');
  k = await items();
  must('biconcave', k[1].k === 'bc' && k[1].f === -60 && (await p.inputValue('#p-k')) === 'bc-', JSON.stringify(k[1]));
  await type('p-f', '20');
  must('it says that it cannot be', /do not exist/.test(await p.innerText('#side')) === !(await p.evaluate(() => DIA.Diagram.simple(DIA.doc.items[1]))), await p.innerText('#side'));
  await type('p-f', '3');
  must('impossible, and says it', /do not exist/.test(await p.innerText('#side')), await p.innerText('#side'));
  await p.selectOption('#p-k', '');
  await type('p-f', '105');
  k = await items();
  must('ideal again', !('k' in k[1]) && (await L2()) === was, JSON.stringify([k[1], await L2()]));
  // an LED: its colour from the list, its own numbers, and its spectrum on the screen
  await p.evaluate(() => DIA.pick('e1'));
  await p.selectOption('#w', 'led');
  await p.selectOption('#led', 'red');
  k = await items();
  must('LED', k[0].wl === 630 && k[0].fw === 18 && (await L2()) === was, JSON.stringify(k[0]));
  await type('p-fw', '30');
  must('LED of its own', (await items())[0].fw === 30 && (await p.inputValue('#led')) === '' && (await p.inputValue('#w')) === 'led', JSON.stringify((await items())[0]));
  await p.evaluate(() => DIA.pick('e4'));
  await p.drawn();
  // the lens still has the 9.5 mm it had at f/11, for a beam of 12, and the mirror reflects 96 %
  must('its spectrum', (await p.locator('#side svg path').count()) > 2 && /LED 630 nm\s+75.4 %/.test(await p.innerText('#side')), await p.innerText('#side'));
  await p.evaluate(() => DIA.pick('e1'));
  await p.selectOption('#w', 'one');
  must('one wavelength again', (await items())[0].wl === 630 && !(await items())[0].fw, JSON.stringify((await items())[0]));
  // undo to the start and back
  const end = JSON.stringify(await items());
  for (let n = 0; n < 40 && (await p.isEnabled('#undo')); n++) await p.click('#undo');
  must('undo all', !(await items()).length);
  for (let n = 0; n < 40 && (await p.isEnabled('#redo')); n++) await p.click('#redo');
  must('redo all', JSON.stringify(await items()) === end);
  // it is still there after closing the page
  await p.reload();
  await p.ready();
  must('kept', JSON.stringify(await items()) === end);
  // text with symbols of HTML is only text
  await p.evaluate(() => {
    const d = structuredClone(DIA.doc);
    d.name = '<img src=x onerror=alert(1)>';
    d.items[1].n = '"><script>bad()</script>';
    DIA.open(d);
    DIA.pick('e2');
  });
  await p.drawn();
  must('names are text', !(await p.locator('#sv script, #sv img, #side script, #side img').count()));
  // the file: valid SVG, in mm
  for (const e of await p.evaluate(() =>
    DIA.EX.slice(1).flatMap(([n, f]) => {
      DIA.open(f());
      const q = DIA.file(),
        x = new DOMParser().parseFromString(q.svg, 'image/svg+xml'),
        r = x.documentElement,
        v = r.getAttribute('viewBox').split(' ').map(Number),
        out = [];
      if (x.querySelector('parsererror')) out.push(`${n}: the SVG is not valid`);
      if (Math.abs(parseFloat(r.getAttribute('width')) - v[2]) > 1e-3 || !r.getAttribute('width').endsWith('mm')) out.push(`${n}: it is not at its size`);
      if (/NaN|undefined|Infinity/.test(q.svg)) out.push(`${n}: a number is missing`);
      const h = DIA.Diagram.trace(DIA.doc, 9).hits;
      if (!DIA.doc.items.some(i => i.t === 'screen' && h.has(i.id))) out.push(`${n}: no light on its screen`);
      return out;
    }),
  ))
    bad.push(e);
  // the LED light source: each LED against its spectrum, its filters and a transmission of 95 % in each
  const [got, d] = await p.evaluate(() => {
      DIA.open(DIA.EX.find(e => /LED/.test(e[0]))[1]());
      DIA.pick(null);
      const doc = DIA.doc,
        D = DIA.Diagram;
      return [Object.fromEntries(D.arrives(D.trace(doc, 9), doc.items.find(i => i.t === 'screen').id).map(q => [q.src.n, q.part])), doc];
    }),
    want = { Red: 0.95 ** 3, Green: 0.2657 * 0.95 ** 3, Blue: 0.95, UV: 1 };
  for (const n in want) must(`light source, ${n}`, same(got[n], want[n], 0.015), JSON.stringify(got));
  must('light source, on the holes', d.items.every(i => [i.x, i.y].every(v => same(Math.abs(v - 12.5) % 25, 0))), JSON.stringify(d.items.map(i => [i.x, i.y])));
  // the Colibri: all go by the same tube, so against the UV each one loses only what its filters take
  const [zeiss, tube] = await p.evaluate(() => {
      DIA.open(DIA.EX.find(e => /Colibri/.test(e[0]))[1]());
      const doc = DIA.doc,
        D = DIA.Diagram;
      return [Object.fromEntries(D.arrives(D.trace(doc, 9), doc.items.find(i => i.t === 'screen').id).map(q => [q.src.n, q.part])), D.trees(doc).filter(all => all.some(n => doc.items.find(i => i.id === n.id).kind === 'tube')).length];
    }),
    loses = { Red: 0.95 ** 2, 'Neutral white': 0.3578 * 0.95 ** 2, Blue: 0.95 };
  must('Colibri, UV', zeiss.UV > 0.85, JSON.stringify(zeiss));
  for (const n in loses) must(`Colibri, ${n}`, same(zeiss[n] / zeiss.UV, loses[n], 0.015), JSON.stringify(zeiss));
  must('Colibri, the four go by the tube', tube === 4, tube);
  // typed key by key: what is not valid yet (the 6 of 600), or ends in a comma, stays in the field
  const keys = async (id, v) => {
    await p.click('#' + id, { clickCount: 3 });
    await p.keyboard.type(v);
    const s = await p.inputValue('#' + id);
    await p.keyboard.press('Enter');
    await p.drawn();
    return s;
  };
  await p.evaluate(() => DIA.pick(DIA.doc.items.find(i => i.cut === 535).id));
  const cutOf = () => p.evaluate(() => DIA.doc.items.filter(i => i.kind === 'lp').map(i => i.cut).join());
  let typed = await keys('p-cut', '512,5');
  must('a cut, key by key', typed === '512,5' && (await cutOf()) === '600,512.5,425', `${typed} ${await cutOf()}`);
  typed = await keys('p-cut', '6');
  must('a cut that cannot be', typed === '6' && (await cutOf()) === '600,512.5,425' && (await p.inputValue('#p-cut')) === '512.5', `${typed} ${await cutOf()} ${await p.inputValue('#p-cut')}`);
  // a prism: from the palette, on the beam, and what follows goes with it
  await p.evaluate(() => {
    DIA.open({ items: [{ t: 'src', x: -100, y: 0, wl: 587.6, bd: 10 }] });
    Object.assign(DIA.view(), { x: 0, y: 0, k: 2 }); // a source alone fills the view
    DIA.pick(null);
  });
  await drag(await icon('prism'), await at(0, 3));
  k = await items();
  const L1 = async () => (await L2()).split(',').map(Number);
  must('prism on the beam', k[1].t === 'prism' && same(k[1].y, 0) && same(k[1].a, 0) && same((await L1())[0] % 1, 0), JSON.stringify([k[1], await L1()]));
  await type('t-e2', '80');
  await p.selectOption('#p-kind', 'right');
  await p.evaluate(() => {
    const d = structuredClone(DIA.doc);
    d.items.push({ t: 'screen', id: 'e3', x: d.items[1].x, y: -72.5, a: -90 });
    DIA.open(d);
    DIA.pick('e2');
  });
  await p.drawn();
  must('90° prism, distances', (await L2()) === '80,60', await L2());
  must('90° prism, what it says', /Turns the beam 90°.*25 mm of glass, that for the image count as 16.48 of air.*reflects inside at 45°: all the light, from 41.2°/.test((await p.innerText('#side')).replaceAll('\n', ' ')), await p.innerText('#side'));
  await p.selectOption('#p-kind', 'penta');
  must('pentaprism in its place', (await L2()) === '80,60', await L2());
  await p.check('#p-inv');
  k = await items();
  must('to the other side, with what follows', (await L2()) === '80,60' && k[2].y > 0, JSON.stringify([k[2], await L2()]));
  await p.selectOption('#p-kind', 'right');
  await type('g-a', '10');
  must('light that it loses', /% of its light goes out by a face/.test(await p.innerText('#side')) !== /% of its light goes out by a face/.test((await type('g-a', '-10'), await p.innerText('#side'))), await p.innerText('#side'));
  await type('t-e2', '80');
  await p.selectOption('#p-kind', 'tri');
  await p.click('[data-a=least]');
  await p.drawn();
  const [turn, least] = await p.evaluate(() => {
    const D = DIA.Diagram,
      n = D.nodeOf(D.trees(DIA.doc), 'e2');
    return [Math.abs(D.norm180(D.angOf(n.out[0].d) - D.angOf(n.d))), D.leastTurn(DIA.doc.items[1], n.wl)];
  });
  must('least deviation', same(turn, least, 1e-6) && (await L2()) === '80,60', `${turn}, not ${least}; ${await L2()}`);
  // a curved mirror: from the palette, on the beam. Its shape and focal length change in its place
  await p.evaluate(() => {
    DIA.open({ items: [{ t: 'src', x: -100, y: 0, wl: 550, bd: 10 }] });
    Object.assign(DIA.view(), { x: 0, y: 0, k: 2 });
    DIA.pick(null);
  });
  await drag(await icon('cmirror'), await at(0, 3));
  k = await items();
  must('curved mirror on the beam', k[1].t === 'mirror' && k[1].k === 'sph' && same(k[1].y, 0) && same(k[1].a, 165), JSON.stringify(k[1]));
  await type('t-e2', '80');
  await type('g-turn', '140');
  await p.evaluate(() => {
    const d = structuredClone(DIA.doc),
      b = DIA.Diagram.nodeOf(DIA.Diagram.trees(d), 'e2').tails[0];
    d.items.push({ t: 'screen', id: 'e3', x: b.o[0] + b.d[0] * 60, y: b.o[1] + b.d[1] * 60, a: 140 + 180 });
    DIA.open(d);
    DIA.pick('e2');
  });
  await p.drawn();
  const says = async () => (await p.innerText('#side')).replaceAll('\n', ' ');
  must('curved mirror, distances', (await L2()) === '80,60', await L2());
  must('curved mirror, what it says', /Radius 200 mm.*Incidence 20°.*93.97 mm in the plane of the diagram and 106.42 mm across it/.test(await says()), await says());
  await p.evaluate(() => DIA.pick('e3'));
  await p.click('[data-a=focus]');
  must('curved mirror, its focus', (await L2()).startsWith('80,93.9692'), await L2());
  await p.click('#t-e3', { clickCount: 3 });
  await p.keyboard.type('60'); // out of focus the button comes back, and the field is still the same
  must('typed in the table, out of focus', (await p.inputValue('#t-e3')) === '60' && (await p.evaluate('document.activeElement.id')) === 't-e3', await p.inputValue('#t-e3'));
  await p.keyboard.press('Enter');
  await p.evaluate(() => DIA.pick('e2'));
  await p.selectOption('#p-k', 'sph-');
  k = await items();
  must('convex', k[1].f === -100 && (await p.inputValue('#p-k')) === 'sph-' && /virtual image/.test(await says()) && (await L2()) === '80,60', JSON.stringify([k[1], await L2()]));
  await p.selectOption('#p-k', 'par');
  await type('p-off', '90');
  k = await items();
  must('off axis, at its angle', k[1].f === 100 && same(Math.abs(k[1].a), 135) && /It is at its angle/.test(await says()) && !/astigmatism/.test(await says()) && (await L2()) === '80,60', JSON.stringify([k[1], await L2(), await says()]));
  await p.check('#p-inv');
  must('off axis, to the other side', same(Math.abs((await items())[1].a), 135) && !same((await items())[1].a, k[1].a) && (await L2()) === '80,60', JSON.stringify((await items())[1]));
  await type('g-turn', '80');
  must('off axis, out of its angle', /It is 5° from its angle/.test(await says()), await says());
  await p.click('[data-a=own]');
  must('off axis, back at its angle', /It is at its angle/.test(await says()) && (await L2()) === '80,60', `${await L2()} ${await says()}`);
  await type('p-f', '8');
  must('too wide for its curve', /cannot be wider than/.test(await says()), await says());
  await p.selectOption('#p-k', '');
  k = await items();
  must('flat again', !['k', 'f', 'off', 'inv'].some(q => q in k[1]) && (await L2()) === '80,60', JSON.stringify([k[1], await L2()]));
  // a diffuser: what follows makes the image of the light on it
  await p.evaluate(() => {
    DIA.open({ items: [{ t: 'src', x: -100, y: 0, bd: 10 }, { t: 'lens', x: 100, y: 0, f: 50, d: 60 }, { t: 'screen', x: 250, y: 0, a: 180, d: 60 }] });
    Object.assign(DIA.view(), { x: 0, y: 0, k: 2 });
    DIA.pick(null);
  });
  await drag(await icon('diff'), await at(0, 3));
  k = await items();
  must('diffuser on the beam', k[3].t === 'diff' && same(k[3].y, 0) && /no image of S1/.test(await says()), JSON.stringify(k[3]));
  await type('t-e4', '100');
  must('image of the diffuser', /image of DF1 100 mm ahead, ×1/.test(await says()), await says());
  // the rest of the palette, each one on the beam and with what its panel says
  const alone = async (t, src = {}) => {
    await p.evaluate(src => {
      DIA.open({ items: [{ t: 'src', x: -100, y: 0, bd: 10, wl: 550, ...src }, { t: 'screen', x: 250, y: 0, a: 180, d: 60 }] });
      Object.assign(DIA.view(), { x: 0, y: 0, k: 2 });
      DIA.pick(null);
    }, src);
    await drag(await icon(t), await at(0, 3));
    return (await items())[2];
  };
  for (const [t, is, text] of [
    ['cond', { t: 'lens', k: 'co', f: 60 }, /^Condenser.*Two plano-convex lenses of BK7/],
    ['fresnel', { t: 'lens', k: 'fr' }, /^Fresnel lens.*sheet of acrylic \(PMMA\) of 2 mm.*comes in by its front/],
    ['cyl', { t: 'lens', cyl: 'on' }, /^Cylindrical lens.*focuses only in this plane/],
    ['mla', { t: 'mla' }, /^Microlens array.*Each small lens makes its own image/],
    ['pbs', { t: 'split', kind: 'pol' }, /^Polarizing cube.*Polarization: not polarized/],
    ['xcube', { t: 'xcube', lo: 505, hi: 595 }, /^X prism/],
    ['rod', { t: 'rod', kind: 'rod' }, /^Mixing.*Reflections in its sides: from 0 to 0.*It hardly mixes/],
    ['pol', { t: 'pol' }, /^Polarizer.*Polarization: not polarized/],
    ['wave', { t: 'wave' }, /^Waveplate/],
    ['fiber', { t: 'fiber', y2: 60, a2: 0 }, /^Optical fibre.*It takes light up to 12.71°.*Goes in: 10 % of the light of S1.*The rest does not get to its core/],
  ]) {
    const it = await alone(t);
    must(`${t} on the beam`, same(it.y, 0) && Object.entries(is).every(([k, v]) => it[k] === v), JSON.stringify(it));
    must(`${t}, what it says`, text.test(await says()), await says());
  }
  // cylindrical, seen along its axis: no power, in its place
  await alone('cyl');
  const cylAt = await L2();
  await p.selectOption('#p-cyl', 'off');
  must('cylindrical, across', (await items())[2].cyl === 'off' && /at 100 mm/.test(await says()) && !/image/.test(await says()), await says());
  await p.selectOption('#p-cyl', '');
  must('spherical again', !('cyl' in (await items())[2]) && (await L2()) === cylAt, `${await L2()}, not ${cylAt}`);
  // a tube has no glass, and the light of a screen says how much is left
  await alone('rod', { mode: 'pt', ang: 10 });
  await p.selectOption('#p-kind', 'tube');
  must('tube', !('g' in (await items())[2]) && !(await p.locator('#p-g').count()), JSON.stringify((await items())[2]));
  // a fibre: its other end is dragged and turned apart, with what follows
  await p.evaluate(() => {
    DIA.open({ items: [{ t: 'src', x: -150, y: 0, bd: 1 }, { t: 'fiber', x: -100, y: 0, a: 180, d: 2, x2: 0, y2: 50, a2: 0 }, { t: 'lens', x: 50, y: 50, f: 50 }] });
    Object.assign(DIA.view(), { x: 0, y: 0, k: 2 });
    DIA.pick(null);
  });
  await p.drawn();
  await drag(await at(-3, 50), await at(17, -30));
  k = await items();
  must('the other end of a fibre', k[1].x === -100 && k[1].y === 0 && Math.abs(k[1].x2 - 20) < 1.1 && Math.abs(k[1].y2 + 30) < 1.1 && same(k[2].x - k[1].x2, 50) && same(k[2].y, k[1].y2), JSON.stringify(k));
  await type('p-a2', '90');
  k = await items();
  must('turned, with what follows', same(k[2].x, k[1].x2) && same(k[2].y, k[1].y2 - 50) && (await L2()) === '50,50', JSON.stringify([k, await L2()]));
  await p.click('[data-a=dup]');
  k = await items();
  must('another fibre, with its two ends', k[3].t === 'fiber' && same(k[3].x - k[1].x, k[3].x2 - k[1].x2) && k[3].x !== k[1].x, JSON.stringify(k));
  // polarization: marks on the beam only if it matters, and in words
  await alone('pol');
  await type('p-ax', '30');
  must('marks of polarization', (await p.locator('#sv g.pl').count()) === 2 && (await p.locator('#sv text.pl').innerHTML()) === '30°', await p.locator('#sv .pl').count());
  await p.evaluate(() => DIA.pick('e2'));
  await p.drawn();
  must('polarization in words', /Polarization: linear at 30°/.test(await says()) && /550 nm\s+42.5 %/.test(await says()), await says());
  await alone('mirror');
  must('no marks without it', !(await p.locator('#sv .pl').count()));
  // and an LED from the palette
  await p.evaluate(() => DIA.open({ items: [] }));
  await drag(await icon('led'), await at(0, 0));
  k = await items();
  must('LED from the palette', k.length === 1 && k[0].t === 'src' && k[0].fw === 25 && k[0].mode === 'pt', JSON.stringify(k));
  // the Czerny-Turner: each colour in its place of the sensor, in a point
  const ct = await p.evaluate(() => {
    const d = DIA.EX.find(e => /Czerny/.test(e[0]))[1](),
      o = {};
    for (const h of DIA.Diagram.trace(d, 9).hits.get(d.items.at(-1).id)) (o[h.wl] ??= []).push(h.s);
    return Object.values(o).map(s => [s.length, Math.min(...s), Math.max(...s)]);
  });
  must('Czerny-Turner, all its light', ct.length === 15 && ct.every(q => q[0] === 9), JSON.stringify(ct));
  must('Czerny-Turner, in focus', ct.every(q => q[2] - q[1] < 0.03), JSON.stringify(ct));
  must('Czerny-Turner, from 420 to 700 nm', same(Math.abs(ct.at(-1)[1] - ct[0][1]), 18.2, 0.2), JSON.stringify(ct));
  // the lamp source: 550 nm in the middle of the sensor, nothing under the cut of its filter, and light from both sides of the lamp
  const ls = await p.evaluate(() => {
    const d = DIA.EX.find(e => /lamp source/.test(e[0]))[1](),
      of = d => DIA.Diagram.trace(d, 31).hits.get(d.items.find(i => i.t === 'screen').id) || [],
      h = of(d),
      at = wl => h.filter(q => q.wl === wl).map(q => q.s);
    return { min: Math.min(...h.map(q => q.wl)), mid: [...at(540), ...at(560)], n: h.length, front: of({ ...d, items: d.items.filter(i => i.t !== 'mirror') }).length };
  });
  must('lamp source, 550 nm in the middle', ls.mid.length > 4 && same(ls.mid.reduce((a, b) => a + b, 0) / ls.mid.length, 0, 0.15), JSON.stringify(ls));
  must('lamp source, its filter', ls.min === 500, ls.min);
  must('lamp source, the mirror adds light', ls.front > 0 && ls.n > 1.4 * ls.front, JSON.stringify(ls));
  report('drawing', bad);
  await p.context().close();
}

async function fromWorkshop() {
  // the examples of the workshop: the same central ray and the same light as in 3D
  const p = await open(),
    bad = [];
  await p.go('workshop/');
  for (const n of [0, 1, 2, 3, 4]) {
    const r = await p.evaluate(n => {
      APP.EX[n][1]();
      APP.S().rays = { ...APP.S().rays, n: 5, pat: 'fanh' };
      APP.update();
      const S = APP.S(),
        screens = S.items.filter(i => APP.TYPES[i.t].screen && APP.spot(i)).map(i => {
          const w = APP.world(i).elements,
            h = APP.spot(i).h,
            wl = [...new Set(h.map(q => q[8]))].sort((a, b) => Math.abs(a - 550) - Math.abs(b - 550))[0],
            c = h.find(q => q[6] && q[8] === wl) || h[0];
          return { x: w[12], z: w[14], s: c[0], wl: c[8] };
        });
      return { d: APP.toDiagram(), screens, name: APP.EX[n][0] };
    }, n);
    await p.click('#diaB');
    await p.waitForURL('**/diagram/');
    await p.ready();
    const got = await p.evaluate(() => {
      const { hits } = DIA.Diagram.trace(DIA.doc, 5);
      return { doc: DIA.doc, hits: [...hits].map(([id, h]) => [id, h]), only: DIA.doc.items.filter(i => i.t === 'screen') };
    });
    if (JSON.stringify(got.doc.items) !== JSON.stringify(r.d.items)) bad.push(`${r.name}: it does not arrive as it left`);
    if (!r.screens.length) bad.push(`${r.name}: no light in 3D`);
    for (const s of r.screens) {
      const it = got.only.sort((a, b) => Math.hypot(a.x - s.x, a.y - s.z) - Math.hypot(b.x - s.x, b.y - s.z))[0],
        h = (got.hits.find(q => q[0] === it.id)?.[1] || []).filter(q => q.wl === s.wl).map(q => q.s).sort((a, b) => Math.abs(a - s.s) - Math.abs(b - s.s));
      if (!h.length || Math.abs(h[0] - s.s) > 0.02) bad.push(`${r.name}: at ${s.wl} nm the central ray lands at ${h[0]}, not ${s.s}`);
    }
    await p.click('#bar a[href="../workshop/"]');
    await p.waitForURL('**/workshop/');
    await p.ready();
    if ((await p.evaluate(() => APP.S().items.length)) < 5) bad.push(`${r.name}: the setup is lost on the way back`);
  }
  // the X prism is one element, with its colours to the same sides, and a condenser its plano-convex lenses
  const x = await p.evaluate(() => {
    const A = APP;
    A.restore(JSON.stringify({ v: 1, items: [] }));
    const ends = [[0, -60, 0], [60, 0, 90], [0, 60, 180], [-60, 0, 270]]; // screens around it
    A.S().items = [
      A.mk('src', { mode: 'col', bd: 8, wl: 0 }, { x: 0, y: 110, z: -100, _had: 1 }),
      A.mk('xcube', { lo: 500, hi: 600 }, { x: 0, y: 97.5, z: 0, _had: 1 }),
      ...ends.slice(1).map(([x, z, r]) => A.mk('det', { w: 24 }, { x, y: 110, z, r: r + 90, _had: 1 })),
      A.mk('cond', { m: '114', set: '2' }, { x: 0, y: 110, z: 200, _had: 1 }),
    ];
    A.restore(A.snap());
    return { d: A.toDiagram(), items: A.S().items.map(i => [i.t, i.x, i.y, i.z, i.r]) };
  });
  // the lamp source: its lamp is two sources, one to each side, and its mirror a sphere with the centre on them
  const lamp = await p.evaluate(() => {
    APP.EX.find(e => /its lamp source/.test(e[0]))[1]();
    return APP.toDiagram().items;
  });
  {
    const s = lamp.filter(i => i.t === 'src'),
      m = lamp.find(i => i.t === 'mirror');
    if (s.length !== 2 || !same(s[0].x, s[1].x) || !same(Math.abs(s[0].a - s[1].a), 180)) bad.push(`lamp: ${JSON.stringify(s)}`);
    if (m?.k !== 'sph' || !same(m.f, 12.5) || !same(s[0].x - m.x, 25, 1e-3)) bad.push(`its mirror: ${JSON.stringify(m)}`);
  }
  const cube = x.d.items.filter(i => i.t === 'xcube'),
    pair = x.d.items.filter(i => i.t === 'lens');
  if (cube.length !== 1 || cube[0].lo !== 500 || cube[0].hi !== 600 || cube[0].d !== 25 || !same(cube[0].a, -90)) bad.push(`X prism: ${JSON.stringify(cube)}`);
  if (pair.length !== 2 || !pair.every(i => i.k === 'pc' && same(i.f, 165.1, 0.5)) || !same(Math.abs(pair[0].a - pair[1].a), 180)) bad.push(`condenser: ${JSON.stringify(pair)}`);
  report('from the workshop', bad);
  await p.context().close();
}

async function toWorkshop() {
  const p = await open(),
    bad = [],
    must = (n, ok, said = '') => ok || bad.push(`${n} ${said}`),
    // every kind of element, on folded beams, off the holes on purpose
    items = [
      { id: 'e1', t: 'src', x: -230.3, y: 33.1, a: 7, bd: 8 },
      ...[
        ['filter', 60, { kind: 'lp', cut: 510, T: 95 }, 0],
        ['lens', 60, { f: 80, d: 40, k: 'as' }, 0],
        ['stop', 60, { w: 0.5 }, 0],
        ['lens', 80, { f: -120, k: 'pc' }, 0],
        ['mirror', 90, {}, 100],
        ['stop', 60, { w: 9 }, 0],
        ['lens', 70, { m: 'german-rodagon', N: 8 }, 0],
        ['grating', 70, { G: 300, d: 20 }, 0],
      ],
    ];
  await p.go('diagram/');
  const d = await p.evaluate(items => {
    const D = DIA.Diagram;
    let d = D.clean({ items: [items[0]] });
    const put = (t, L, o, turn, k) => {
      const n = D.trees(d)[0].at(-1),
        b = n.tails.find(q => q.k === (k ?? n.tails[0].k)),
        it = D.make(t, { ...o, id: D.freshId(d), x: b.o[0] + b.d[0] * L, y: b.o[1] + b.d[1] * L, a: D.angOf(b.d) });
      if (turn) it.a = D.angleFor(b, turn);
      d.items.push(it);
    };
    for (const [t, L, o, turn] of items.slice(1)) put(t, L, o, turn);
    put('split', 90, { R: 40 }, 90, '0');
    put('screen', 90, { d: 75 }, 0, 'r');
    d.items.at(-1).a += 180;
    DIA.open(d);
    return DIA.doc;
  }, items);
  const send = async how => {
    await p.click('#to3d');
    await p.click(`[data-go=${how}]`);
    await p.waitForURL('**/workshop/');
    await p.ready();
  };
  await send('parts');
  const r = await p.evaluate(() => ({ d: APP.toDiagram(), g: APP.S().guide, said: APP.check().filter(q => /hole|post with|support/.test(q.t)).map(q => q.t), open: document.querySelector('#dlg').open, text: document.querySelector('#dB').innerText }));
  must('it says what is different', r.open && /Ø/.test(r.text) && /ideal lens instead of the real one \(aspheric\)/.test(r.text), r.text);
  for (const g of r.g.items) {
    const e = r.d.items.find(i => i.t === g.t && Math.hypot(i.x - g.x, i.y - g.y) < 1e-3);
    must(`${g.t} in its place`, e, JSON.stringify([g, r.d.items.filter(i => i.t === g.t)]));
    if (e && g.t === 'filter') must('the filter as it is', ['kind', 'cut', 'lo', 'hi', 'T', 'mirrors'].every(k => e[k] === g[k]), JSON.stringify([g, e]));
    if (e && g.m) must(`${g.m} as it is`, e.m === g.m && e.N === g.N && same(Math.cos(((e.a - g.a) * Math.PI) / 180), 1), JSON.stringify([g, e]));
    if (e && g.k === 'pc') must('plano-concave, with its curve', e.k === 'pc' && same(e.f, g.f, 0.02) && same(Math.cos(((e.a - g.a) * Math.PI) / 180), 1), JSON.stringify([g, e]));
    if (e) must(`${g.t} turned to the beam`, Math.abs(((((e.a - g.a) % 180) + 270) % 180) - 90) < 1e-3, `${e.a}, not ${g.a}`);
  }
  must('all of them', r.d.items.length === d.items.length, `${r.d.items.length} of ${d.items.length}`);
  for (const t of r.said) bad.push(t);
  must('the light gets to the screen', await p.evaluate(() => (APP.opts.rays || APP.act, APP.update(), APP.S().items.some(i => i.t === 'screenh' && APP.spot(i)))));
  // the old setup is one “undo” away
  await p.evaluate(() => document.querySelector('#dlg').close());
  await p.click('#undo');
  must('undo brings the old setup', await p.evaluate(() => !APP.S().guide && APP.S().items.some(i => i.t === 'vclamp')));

  // the LED light source: each LED in its mount, as large and as wide as it was, and the dichroics in theirs
  await p.go('diagram/');
  await p.evaluate(() => DIA.open(DIA.EX.find(e => /LED/.test(e[0]))[1]()));
  await send('parts');
  const c = await p.evaluate(() => ({
    d: APP.toDiagram().items,
    g: APP.S().guide.items,
    leds: APP.S().items.filter(i => i.t === 'opm' && i.p.v === 'led').length,
    // its posts are too near: the example is for cages. The rest has room
    hits: APP.check().map(q => q.t).filter(t => /Collision/.test(t) && !/Post with holder.*Post with holder/.test(t)),
    waves: [...new Set(APP.spot(APP.S().items.find(i => i.t === 'det')).h.map(q => q[7][0]))].length,
  }));
  must('four LEDs in their mounts', c.leds === 4, c.leds);
  must('the light of the four on the screen', c.waves === 4, c.waves);
  must('LED light source, collisions', !c.hits.length, c.hits.join('; '));
  for (const g of c.g.filter(i => i.t === 'src' || (i.t === 'filter' && i.mirrors))) {
    const e = c.d.find(i => i.t === g.t && Math.hypot(i.x - g.x, i.y - g.y) < 1e-3);
    must(`${g.n || g.cut} as it is`, e && (g.t === 'src' ? ['mode', 'wl', 'fw', 'ang', 'pts', 'oh'] : ['kind', 'cut', 'd', 'mirrors']).every(k => e[k] === g[k]), JSON.stringify([g, e]));
  }

  await p.evaluate(() => document.querySelector('#dlg').close());
  await p.click('#undo');

  // a prism has no part: it stays in the guide, and it is said
  await p.go('diagram/');
  await p.evaluate(() => DIA.open(DIA.EX.find(e => /Prism/.test(e[0]))[1]()));
  await send('parts');
  const z = await p.evaluate(() => ({ text: document.querySelector('#dB').innerText, t: APP.toDiagram().items.map(i => i.t).sort().join(), g: APP.S().guide.items.map(i => i.t).sort().join() }));
  must('a prism stays in the guide', /P1: a prism has no part here/.test(z.text) && z.t === 'lens,lens,screen,src' && z.g === 'lens,lens,prism,screen,src', JSON.stringify(z));
  await p.evaluate(() => document.querySelector('#dlg').close());
  await p.click('#undo');

  // neither has a curved mirror, nor a diffuser. The flat one goes in its mount
  await p.go('diagram/');
  await p.evaluate(() => DIA.open({ items: [{ t: 'src', x: -200, y: 12.5 }, { t: 'diff', x: -100, y: 12.5 }, { t: 'mirror', x: 0, y: 12.5, a: 135 }, { t: 'mirror', k: 'par', off: 90, x: 0, y: -100, a: -45 }] }));
  await send('parts');
  const y = await p.evaluate(() => ({ text: document.querySelector('#dB').innerText, t: APP.toDiagram().items.map(i => i.t).sort().join(), g: APP.S().guide.items.map(i => i.t).sort().join() }));
  must('curved mirrors and diffusers stay in the guide', /DF1: a diffuser has no part here/.test(y.text) && /M2: a curved mirror has no part here/.test(y.text) && !/M1:/.test(y.text) && y.t === 'mirror,src' && y.g === 'diff,mirror,mirror,src', JSON.stringify(y));
  await p.evaluate(() => document.querySelector('#dlg').close());
  await p.click('#undo');

  // the X prism has its part and the condenser its frame; a polarizing cube is a 50:50 one. The rest stays, said one by one
  await p.go('diagram/');
  await p.evaluate(() =>
    DIA.open({
      items: [
        { t: 'src', x: -250, y: 12.5, pol: 'lin' },
        { t: 'lens', k: 'co', f: 60, d: 80, x: -150, y: 12.5 },
        { t: 'xcube', x: 0, y: 12.5, a: 30, d: 30, lo: 500, hi: 600 },
        { t: 'split', kind: 'pol', x: 100, y: 12.5, a: 135 },
        ...['mla', 'rod', 'pol', 'wave'].map((t, i) => ({ t, x: 125 + 20 * i, y: 12.5 })),
        { t: 'lens', cyl: 'on', x: 210, y: 12.5 },
        { t: 'fiber', x: 230, y: 12.5, a: 180, x2: 230, y2: 112.5 },
      ],
    }),
  );
  await send('parts');
  const q = await p.evaluate(() => ({ text: document.querySelector('#dB').innerText, d: APP.toDiagram().items, g: APP.S().guide.items }));
  must('its place in the guide', q.g.length === 10 && same(q.g[9].y2 - q.g[9].y, 100), JSON.stringify(q.g));
  must('X prism as it is', q.d.filter(i => i.t === 'xcube').length === 1 && ['x', 'y', 'a', 'd', 'lo', 'hi'].every(k => same(q.d.find(i => i.t === 'xcube')[k], q.g[2][k], 1e-3)), JSON.stringify([q.d, q.g[2]]));
  const two = q.d.filter(i => i.t === 'lens');
  must('condenser in its frame', two.length === 2 && same((two[0].x + two[1].x) / 2, q.g[1].x, 1e-3), JSON.stringify([two, q.g[1]]));
  must('polarizing cube', q.d.some(i => i.t === 'split' && i.R === 50) && /BS1: a 50:50 cube/.test(q.text), q.text);
  for (const t of ['MA1: a microlens array', 'H1: a mixing rod', 'PL1: a polarizer', 'W1: a waveplate', 'L2: a cylindrical lens', 'FO1: an optical fibre']) must(t, q.text.includes(t + ' has no part here'), q.text);
  await p.evaluate(() => document.querySelector('#dlg').close());
  await p.click('#undo');

  // as a guide: the setup stays, and a part goes to its mark, loose or on rods
  await p.go('diagram/');
  await p.evaluate(() => DIA.open({ h: 120, items: [{ t: 'src', x: -200, y: 12.5 }, { t: 'lens', x: -60.4, y: 12.5, f: 80 }, { t: 'mirror', x: 33.3, y: 12.5, a: 130 }] }));
  await send('guide');
  must('the setup stays', await p.evaluate(() => APP.S().items.some(i => i.t === 'vclamp') && APP.S().guide.items.length === 3));
  const g = await p.evaluate(() => {
    const A = APP,
      out = [],
      guide = A.S().guide,
      of = t => A.toDiagram().items.find(i => i.t === t),
      off = (t, k) => Math.hypot(of(t).x - guide.items[k].x, of(t).y - guide.items[k].y);
    A.restore(JSON.stringify({ v: 1, items: [], guide }));
    const m = A.autoAdd('kmirror', { v: 'flat' });
    A.sel(m);
    A.act('guide');
    if (off('mirror', 2) > 1e-3 || Math.abs(of('mirror').a - 130) > 1e-3 || Math.abs(A.toDiagram().h - 120) > 1e-3) out.push(`the mirror: ${JSON.stringify(of('mirror'))}`);
    // a cage along the beam: its plate slides until the lens is there
    A.restore(JSON.stringify({ v: 1, items: [], guide }));
    A.S().items = [A.mk('cage', { std: '30mm', L: 150 }, { x: -150, y: 120, z: 12.5, r: 90, _had: 1 })];
    A.restore(A.snap());
    A.sel(A.S().items[0]);
    const plate = A.autoAdd('plate', { std: '30mm' });
    A.sel(plate);
    const was = off('lens', 1);
    A.act('guide');
    if (!(was > 0.1) || off('lens', 1) > 0.002) out.push(`the lens on rods: at ${off('lens', 1)}, it was at ${was}`);
    if (!/On L1/.test(document.querySelector('#prop').innerText)) out.push('the panel does not say it');
    const s = A.snap();
    A.restore(s);
    if (A.snap() !== s) out.push('the guide is not saved');
    return out;
  });
  bad.push(...g);
  report('to the workshop', bad);
  await p.context().close();
}
const parts = { drawing, from: fromWorkshop, to: toWorkshop },
  one = parts[process.argv[2]],
  run = await Promise.allSettled((one ? [one] : Object.values(parts)).map(f => f()));
for (const r of run) if (r.status === 'rejected') report('stopped', [String(r.reason?.stack || r.reason)]);
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
