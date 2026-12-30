// The optics of a diagram, in the plane: elements, rays and distances along the beam.
// Plain functions with no page: the diagram, the workshop and the tests in Node share them.
//
// Units: mm. x to the right, y down: the X and Z of the bench of the workshop, seen from above.
// Angles in degrees, counterclockwise from +x. The angle of an element is its axis: where a
// source shines, where a mirror, a reflection grating or a screen looks.
const Diagram = (() => {
  const RAD = Math.PI / 180,
    dir = a => [Math.cos(a * RAD), -Math.sin(a * RAD)],
    angOf = d => Math.atan2(-d[1], d[0]) / RAD,
    norm180 = a => ((((a + 180) % 360) + 360) % 360) - 180,
    add = (p, d, k = 1) => [p[0] + d[0] * k, p[1] + d[1] * k],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1],
    tidy = x => +x.toFixed(9) + 0;

  // ---- elements --------------------------------------------------------------
  // [default, min, max] for numbers, [default, [values]] for choices, booleans as they are
  const N = (d, a, b) => ({ d, a, b }),
    OF = (d, o) => ({ d, o });
  const TYPES = {
    src: { code: 'S', p: { mode: OF('col', ['col', 'pt']), wl: N(633, 0, 2000), bd: N(12, 0.01, 500), ang: N(8, 0.01, 80), pts: OF(1, [1, 3]), oh: N(10, 0.01, 500), fa: N(5, 0.01, 60), fw: N(0, 0, 200) } }, // fw: width of its spectrum, an LED with its peak at wl; 0, a single wavelength
    lens: { code: 'L', p: { m: OF('', ['', ...REAL_IDS]), N: N(0, 0, 1000), k: OF('', ['', ...Object.keys(SIMPLE)]), f: N(100, -1e5, 1e5), d: N(25, 0.5, 1000), hh: N(0, -500, 500) } }, // m: a real one, at f/N; k: the shape of a simple one
    mirror: { code: 'M', p: { d: N(28, 0.5, 1000) } },
    split: { code: 'BS', p: { d: N(25, 0.5, 1000), cube: { d: true }, kind: OF('part', ['part', 'lo', 'hi']), R: N(50, 0, 100), cut: N(550, 200, 2000) } },
    grating: { code: 'G', p: { d: N(25, 0.5, 1000), G: N(600, 1, 10000), M: OF(1, [1, 2, 3]), refl: { d: false } } },
    stop: { code: 'A', p: { w: N(5, 0, 1000), d: N(30, 0.5, 1200) } },
    // nd: the same for every colour. lp, sp, bp: dichroic, longpass, shortpass and bandpass, with T where it lets light through
    filter: { code: 'F', p: { d: N(25, 0.5, 1000), T: N(90, 0, 100), kind: OF('nd', ['nd', 'lp', 'sp', 'bp']), cut: N(550, 200, 2000), lo: N(500, 200, 2000), hi: N(570, 200, 2000), mirrors: { d: false } } },
    screen: { code: 'D', p: { d: N(25, 0.5, 2000), thru: { d: false } } },
    text: { code: '', p: { s: { d: '', s: 200 } } },
  };
  const value = (q, v) => {
    if (q.o) return q.o.find(o => String(o) === String(v)) ?? q.d;
    if (typeof q.d === 'boolean') return typeof v === 'boolean' ? v : q.d;
    if (typeof q.d === 'string') return typeof v === 'string' ? v.slice(0, q.s) : q.d;
    return typeof v !== 'boolean' && v !== null && v !== '' && isFinite(+v) ? Math.min(q.b, Math.max(q.a, +v)) : q.d;
  };
  const make = (t, o = {}) => {
    const it = { id: String(o.id || ''), t, x: 0, y: 0, a: 0 };
    for (const k of ['x', 'y', 'a']) if (isFinite(+o[k])) it[k] = +o[k];
    it.a = norm180(it.a);
    for (const [k, q] of Object.entries(TYPES[t].p)) it[k] = value(q, o[k]);
    if (t === 'src' && it.fw) it.wl > 1 ? (it.wl = Math.max(300, it.wl)) : (it.fw = 0); // white is not an LED
    if (t === 'lens') {
      const R = realLens(it.m);
      if (R) {
        // it looks with its front where its angle says; its place is between its principal points
        if (!R.stops.includes(it.N)) it.N = R.stops[0];
        Object.assign(it, { f: R.f, d: tidy((R.E[1] * R.stops[0]) / it.N), hh: tidy(R.H - R.H1) });
        delete it.k;
      } else {
        delete it.m;
        delete it.N;
        it.f ||= 100;
        if (it.k) {
          const S = simple(it);
          it.hh = S ? tidy(S.H - S.H1) : 0;
        } else delete it.k;
      }
    }
    if (typeof o.n === 'string' && o.n.trim()) it.n = o.n.trim().slice(0, 80);
    if (Array.isArray(o.l) && o.l.length === 2 && o.l.every(v => isFinite(+v))) it.l = o.l.map(Number); // where its label was moved
    return it;
  };
  // whatever comes from a file, a text or another page, made valid
  function clean(o) {
    if (typeof o === 'string') o = JSON.parse(o);
    if (!o || !Array.isArray(o.items) || o.items.length > 500 || !o.items.every(i => i && Object.hasOwn(TYPES, i.t))) throw Error('format');
    const doc = {
        v: 1,
        name: typeof o.name === 'string' ? o.name.slice(0, 120) : '',
        bench: { w: value(N(600, 100, 5000), o.bench?.w), d: value(N(450, 100, 5000), o.bench?.d) },
        h: value(N(110, 40, 400), o.h), // height of the beam over the bench, for the workshop
        items: [],
      },
      used = new Set();
    for (const i of o.items) {
      const it = make(i.t, i);
      if (!/^\w{1,12}$/.test(it.id) || used.has(it.id)) it.id = '';
      used.add(it.id);
      doc.items.push(it);
    }
    for (const it of doc.items) it.id ||= freshId(doc);
    return doc;
  }
  const freshId = doc => {
    let n = 1;
    while (doc.items.some(i => i.id === 'e' + n)) n++;
    return 'e' + n;
  };
  const copy = doc => JSON.parse(JSON.stringify(doc));
  // L1, L2, M1...: by its place in the list, unless it has a name of its own
  const codeOf = (doc, it) => TYPES[it.t].code + (doc.items.filter(i => i.t === it.t).findIndex(i => i.id === it.id) + 1),
    nameOf = (doc, it) => it.n || codeOf(doc, it);

  // ---- one ray and one element -------------------------------------------------
  // half of the element across its axis; `rim` more of a lens is its mount, that stops light
  const RIM = 4,
    real = it => (it.t === 'lens' && realLens(it.m)) || null,
    simple = it => (it.t === 'lens' && it.k && simpleLens(it.k, it.f, it.d)) || null, // with a shape, if its curves exist
    glassOf = it => real(it) || simple(it),
    mid = R => (R.H + R.H1) / 2, // from the flange (in a simple one, the front vertex) to the place of the lens
    // [z, radius] of the outside of a barrel, from the rear end to the front edge
    barrel = R => [
      [R.tail[1], R.tail[0]],
      ...(R.thr ? [[-R.thr, R.tail[0]], [-R.thr, 19.5], [0, 19.5]] : []),
      ...[...R.black, ...(R.chrome || [])]
        .filter(b => b[4] !== 'zebra2') // under the other
        .sort((a, b) => a[0] - b[0])
        .flatMap(([a, b, r, q]) => [[a, r], [b, q]]),
      [R.rim[0], R.rim[1]],
    ],
    rim = it => (it.t === 'lens' && !it.m ? RIM : 0),
    half = it => {
      const R = real(it);
      return R ? Math.max(...barrel(R).map(p => p[1])) : it.t === 'split' && it.cube ? it.d * Math.SQRT1_2 : (it.d || 0) / 2;
    },
    ORDER = [1, 0.8, 0.3, 0.15]; // light of each order of a grating, as in the workshop
  // distance t to its plane and place s across it. open: as if it had no end
  function hit(it, o, d, open) {
    const n = dir(it.a),
      z = dot(d, n);
    if (Math.abs(z) < 1e-9) return null;
    const t = -((o[0] - it.x) * n[0] + (o[1] - it.y) * n[1]) / z;
    if (!open && !(t > 1e-6)) return null;
    const p = add(o, d, t),
      u = dir(it.a + 90),
      s = (p[0] - it.x) * u[0] + (p[1] - it.y) * u[1];
    if (!open && Math.abs(s) > half(it) + rim(it)) return null;
    return { t, s, p };
  }
  // What an element does to a ray: { p: where it comes in, s: how far from the centre,
  // out: [{ k, p, d, I }] } with k the branch: '' goes on, 'r' reflected, 't' through, or an order.
  // axis: only the direction counts, not the size of the openings.
  // In a real lens, also v: the points by which the ray is drawn inside it, up to where it leaves or ends.
  function meet(it, o, d, wl, axis) {
    const h = hit(it, o, d, axis);
    if (!h) return null;
    const n = dir(it.a),
      u = dir(it.a + 90),
      z = dot(d, n),
      x = dot(d, u),
      f = Math.sign(z),
      back = () => add(d, n, -2 * z),
      r = { p: h.p, s: h.s, t: h.t, cos: Math.abs(z), out: [] },
      go = (k, d, I, p = h.p) => r.out.push({ k, p, d, I });
    if (it.t === 'lens') {
      // from one principal plane to the other: hh is the distance between them
      const m = x / Math.abs(z), // slope along the way of the light
        y = h.s - (m * it.hh) / 2,
        q = m - y / it.f,
        c = 1 / Math.hypot(1, q),
        at = (y, k) => add(add([it.x, it.y], u, y), n, (f * k * it.hh) / 2);
      r.p = at(y, -1);
      r.t = h.t - it.hh / 2 / Math.abs(z);
      r.s = y;
      const R = glassOf(it),
        pass = () => go('', add([n[0] * f * c, n[1] * f * c], u, q * c), 1, at(y, 1));
      if (!R || axis) {
        if (axis || Math.abs(y) <= it.d / 2) pass();
        return r;
      }
      const spot = (z, s) => add(add([it.x, it.y], n, z - mid(R)), u, s);
      if (R.glass) {
        // surface by surface; its principal planes are only for the distances
        const g = lensRay(R, it.N, [h.s, 0, mid(R)], [x, 0, z], wl),
          e = f < 0 ? R.rim[0] : R.tail[1]; // what misses the glass ends at the barrel
        r.v = g.pts.length ? g.pts.map(([s, , z]) => spot(z, s)) : [spot(e, h.s + m * (e - mid(R)) * f)];
        if (g.ok) go('', add([n[0] * g.d[2], n[1] * g.d[2]], u, g.d[0]), 1, r.v.at(-1));
        return r;
      }
      // its pupil says what goes through, as in the workshop
      const [E, a, b] = f < 0 ? [R.E, R.front, R.rear] : [R.E1, R.rear, R.front],
        z0 = mid(R),
        rE = (E[1] / 2) * (R.stops[0] / it.N),
        e = h.s + m * (E[0] - z0) * f,
        ok = Math.abs(e) <= rE + 1e-6;
      if (ok) pass();
      // the glass bulges to the side of its vertex: g is one of its ends, k the slope of the ray there
      const glass = (g, side, s0, zp, k) => {
          const s = z => s0 + k * (z - zp) * f,
            z = g[0] - side * g[2] * Math.min(1, (s(g[0]) / g[1]) ** 2);
          return [z, s(z)];
        },
        [zi, si] = glass(a, -f, h.s, z0, m),
        way = [spot(zi, si)],
        inside = Math.abs(si) <= a[1];
      if (ok || inside) way.push(spot(R.iris, (e / rE) * irisOf(R, it.N)));
      else way[0] = spot(f < 0 ? R.rim[0] : R.tail[1], h.s + m * ((f < 0 ? R.rim[0] : R.tail[1]) - z0) * f); // the barrel stops it
      if (ok) way.push(spot(...glass(b, f, y, f < 0 ? R.H1 : R.H, q)));
      r.v = way;
    } else if (it.t === 'mirror') {
      if (z < 0) go('r', back(), 0.96);
    } else if (it.t === 'split') {
      const R = it.kind === 'part' ? it.R / 100 : +(it.kind === 'lo' ? wl < it.cut : wl >= it.cut);
      if (R < 1 || axis) go('t', d, 1 - R);
      if (R > 0 || axis) go('r', back(), R);
    } else if (it.t === 'grating') {
      if (it.refl && z > 0) return r; // its back
      const l = [];
      for (let m = -it.M; m <= it.M; m++) {
        const y = x + m * wl * 1e-6 * it.G;
        if (Math.abs(y) < 1) l.push([m, y, ORDER[Math.abs(m)]]);
      }
      const W = l.reduce((a, q) => a + q[2], 0);
      for (const [m, y, w] of l) go(String(m), add([u[0] * y, u[1] * y], n, Math.sqrt(1 - y * y) * f * (it.refl ? -1 : 1)), w / W);
    } else if (it.t === 'stop') {
      if (axis || Math.abs(h.s) <= it.w / 2) go('', d, 1);
    } else if (it.t === 'filter') {
      // a dichroic one reflects what it does not let through; it is followed only if asked
      const ok = passes(it, wl),
        m = it.mirrors && it.kind !== 'nd';
      if (ok || axis) go(m ? 't' : '', d, ok ? it.T / 100 : 0);
      if (m && (!ok || axis)) go('r', back(), ok ? 0 : 1);
    } else if (it.t === 'screen' && it.thru) go('', d, 0.999);
    return r;
  }
  const solid = doc => doc.items.filter(i => i.t !== 'src' && i.t !== 'text');
  // the first element a ray meets. It cannot be the one it comes from: they are all flat
  function next(list, o, d, from) {
    let b = null,
      el = null;
    for (const it of list) {
      if (it.id === from) continue;
      const h = hit(it, o, d);
      if (h && (!b || h.t < b.t)) {
        b = h;
        el = it;
      }
    }
    return el;
  }

  // ---- the light ----------------------------------------------------------------
  const WHITE = [450, 550, 650],
    SPECTRUM = [...Array(15)].map((_, i) => 420 + 20 * i),
    // the waves of a source: [{ wl, w: its part of the light }], see ledBands. In a white one each weighs 1. 0: three colours, 1: all
    wavesOf = (s, cuts) => (s.wl > 1 && s.fw ? ledBands(s.wl, s.fw, cuts) : (s.wl > 1 ? [s.wl] : s.wl ? SPECTRUM : WHITE).map(wl => ({ wl, w: 1 }))),
    // where filters and dichroic splitters cut the spectrum
    cutsOf = l => l.flatMap(q => ({ lp: [q.cut], sp: [q.cut], lo: [q.cut], hi: [q.cut], bp: [q.lo, q.hi] })[q.kind] || []),
    NEAR = (l, a, b) => far(l.a, a) < 0.15 && far(l.b, b) < 0.15 + far(a, b) / 400, // mm
    far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    TAIL = 250; // what is drawn of a ray that leaves
  const rgb = w => {
    let r = 0,
      g = 0,
      b = 0;
    if (w < 440) [r, b] = [(440 - w) / 60, 1];
    else if (w < 490) [g, b] = [(w - 440) / 50, 1];
    else if (w < 510) [g, b] = [1, (510 - w) / 20];
    else if (w < 580) [r, g] = [(w - 510) / 70, 1];
    else if (w < 645) [r, g] = [1, (645 - w) / 65];
    else r = 1;
    return [Math.min(1, r), g, b];
  };
  // ---- filters: { kind, cut, lo, hi }, the same in the workshop
  const passes = (q, wl) => ({ lp: wl >= q.cut, sp: wl < q.cut, bp: wl >= Math.min(q.lo, q.hi) && wl <= Math.max(q.lo, q.hi) })[q.kind] ?? true,
    bandOf = (q, f = String) => (q.kind === 'bp' ? `BP ${f(Math.min(q.lo, q.hi))}–${f(Math.max(q.lo, q.hi))} nm` : q.kind === 'nd' ? '' : `${q.kind.toUpperCase()} ${f(q.cut)} nm`),
    // the colour white light has after it, the strongest of its three at 1; black if nothing of what is seen goes through
    tintOf = q => {
      const c = [0, 1, 2].map(k => SPECTRUM.reduce((a, w) => a + rgb(w)[k] * passes(q, w), 0) / SPECTRUM.reduce((a, w) => a + rgb(w)[k], 0)),
        top = Math.max(...c);
      return top ? c.map(x => x / top) : c;
    };
  // n rays from each point of each source: { segs: [{ a, b, c, I, ok: it goes to a screen }], hits: Map id -> [{ s, m, I, wl, key,
  // src: its id, i: which of its waves }], from: [{ src, waves, all: light of each wave, as I counts it }] }.
  // Where the colours of a white source go together (within NEAR) there is one line, with the sum of them.
  function trace(doc, n = 9) {
    const list = solid(doc),
      segs = [],
      hits = new Map(),
      from = [],
      cuts = cutsOf(list);
    doc.items
      .filter(i => i.t === 'src')
      .forEach(src => {
        const W = wavesOf(src, cuts),
          led = !!src.fw,
          base = [src.x, src.y],
          D = dir(src.a),
          U = dir(src.a + 90),
          sum = [0, 1, 2].map(k => W.reduce((a, q) => a + rgb(q.wl)[k], 0) || 1);
        from.push({ src, waves: W, all: Math.max(1, n - 1) * src.pts });
        for (const e of src.pts === 3 ? [0, 1, -1] : [0])
          for (let i = 0; i < n; i++) {
            const v = n > 1 ? (2 * i) / (n - 1) - 1 : 0,
              col = src.mode === 'col',
              m = Math.tan((col ? e * src.fa : v * src.ang) * RAD),
              c = 1 / Math.hypot(1, m),
              o = add(base, U, col ? (v * src.bd) / 2 : (e * src.oh) / 2),
              d = [(D[0] + U[0] * m) * c, (D[1] + U[1] * m) * c],
              wt = n > 1 && (i === 0 || i === n - 1) ? 0.5 : 1,
              mine = []; // of this ray
            for (const [wi, { wl, w }] of W.entries()) {
              // the colours of a white source add up to white; those of an LED, to its own
              const C = led ? rgb(wl).map(x => x * w) : W.length > 1 ? rgb(wl).map((x, k) => x / sum[k]) : rgb(wl),
                draw = (a, b, I, up) => {
                  let g = mine.find(g => NEAR(g, a, b) && !g.w.has(wl));
                  if (!g) {
                    g = { a, b, c: [0, 0, 0], I: 0, e, w: new Set() };
                    mine.push(g);
                    segs.push(g);
                  }
                  g.w.add(wl);
                  g.c = g.c.map((x, j) => x + C[j]);
                  g.I = led ? g.I + I * w : Math.max(g.I, I);
                  return { g, up };
                },
                st = [{ o, d, I: 1, from: null, k: 0, up: null }];
              for (let guard = 0; st.length && guard < 300; guard++) {
                const r = st.pop(),
                  el = next(list, r.o, r.d, r.from);
                if (!el) {
                  draw(r.v || r.o, add(r.o, r.d, TAIL), r.I, r.up);
                  continue;
                }
                const q = meet(el, r.o, r.d, wl),
                  way = [r.v || r.o, ...(q.v || [q.p])].reduce((up, p, i, l) => (i ? draw(l[i - 1], p, r.I, up) : up), r.up);
                if (el.t === 'screen') for (let w = way; w; w = w.up) w.g.ok = 1;
                if (!hits.has(el.id)) hits.set(el.id, []);
                hits.get(el.id).push({ s: q.s, m: dot(r.d, dir(el.a + 90)) / dot(r.d, dir(el.a)), I: r.I * wt * w, wl, key: src.id + e, src: src.id, i: wi });
                for (const b of q.out) {
                  const up = el.t === 'lens' && el.hh && !q.v ? draw(q.p, b.p, r.I, way) : way;
                  if (r.k < 24 && r.I * b.I > 0.02) st.push({ o: b.p, v: q.v?.at(-1), d: b.d, I: r.I * b.I, from: el.id, k: r.k + 1, up });
                }
              }
            }
          }
      });
    return { segs, hits, from };
  }
  // What gets to an element from each source: [{ src, part: of all its light, waves: its waves, with t the part of each }]
  function arrives({ hits, from }, id) {
    return from.map(({ src, waves, all }) => {
      const t = waves.map(() => 0);
      for (const h of hits.get(id) || []) if (h.src === src.id) t[h.i] += h.I / (all * waves[h.i].w);
      return { src, part: waves.reduce((a, q, i) => a + q.w * t[i], 0) / waves.reduce((a, q) => a + q.w, 0), waves: waves.map((q, i) => ({ ...q, t: t[i] })) };
    });
  }

  // ---- the axis: the central ray of each source, and what it meets ----------------
  // A tree of nodes { id, k: the branch it comes by, o, d: the ray that comes, p: where it comes in,
  // L: distance from the last element, out, kids, up, abcd } and the ends that meet nothing.
  // Distances go from the principal plane where the light leaves a lens to the one where it comes in.
  function axis(doc, src) {
    const list = solid(doc),
      wl = src.wl > 1 ? src.wl : 550,
      root = { id: src.id, src, up: null, kids: [], tails: [], wl, p: [src.x, src.y], out: [{ k: '', p: [src.x, src.y], d: dir(src.a) }], after: [1, 0, 0, 1], total: 0 },
      all = [root];
    const st = [root];
    while (st.length && all.length < 80) {
      const n = st.shift();
      let depth = 0;
      for (let q = n; q; q = q.up) depth++;
      for (const b of n.out) {
        const el = depth < 16 && next(list, b.p, b.d, n.src ? null : n.id);
        if (!el) {
          n.tails.push({ k: b.k, o: b.p, d: b.d });
          continue;
        }
        const q = meet(el, b.p, b.d, wl, 1),
          [A, B, C, D] = n.after,
          L = q.t,
          at = [A + L * C, B + L * D, C, D], // the ray here, from its height and slope at the source
          kid = { id: el.id, k: b.k, up: n, o: b.p, d: b.d, wl, p: q.p, s: q.s, cos: q.cos, L, total: n.total + L, out: q.out, kids: [], tails: [], at, after: at };
        if (el.t === 'lens') kid.after = [at[0], at[1], at[2] - at[0] / el.f, at[3] - at[1] / el.f];
        n.kids.push(kid);
        all.push(kid);
        st.push(kid);
      }
      // each order of a grating widens or narrows the beam in its own way
      if (!n.src) {
        const g = doc.items.find(i => i.id === n.id);
        if (g.t === 'grating')
          for (const c of n.kids) {
            const w = Math.abs(dot(c.d, dir(g.a))) / n.cos,
              [a, b, e, f] = n.at,
              k = [a * w, b * w, e / w, f / w];
            c.at = [k[0] + c.L * k[2], k[1] + c.L * k[3], k[2], k[3]];
            const el = doc.items.find(i => i.id === c.id);
            c.after = el.t === 'lens' ? [c.at[0], c.at[1], c.at[2] - c.at[0] / el.f, c.at[3] - c.at[1] / el.f] : c.at;
          }
      }
    }
    return all;
  }
  const trees = doc => doc.items.filter(i => i.t === 'src').map(s => axis(doc, s));
  // the same diagram with its elements in the order the light meets them: so are their numbers
  function inOrder(doc) {
    const ids = [...new Set(trees(doc).flatMap(all => all.map(n => n.id)))],
      at = i => (ids.includes(i.id) ? ids.indexOf(i.id) : 1e6);
    return { ...doc, items: [...doc.items].sort((a, b) => at(a) - at(b)) };
  }
  // the first time the light gets to an element
  const nodeOf = (T, id) => {
    for (const all of T) {
      const n = all.find(q => q.id === id);
      if (n) return n;
    }
    return null;
  };
  // Where the image is, ahead of a point of the beam: { z, m: magnification } for a point source,
  // { z, f: focal length up to there } for a parallel one. null: the light goes parallel.
  function image(src, [A, B, C, D]) {
    const [p, q] = src.mode === 'pt' ? [B, D] : [A, C];
    if (Math.abs(q) < 1e-9 * Math.max(1, Math.abs(p))) return null;
    const z = -p / q;
    if (Math.abs(z) > 1e5) return null;
    return src.mode === 'pt' ? { z, m: A + z * C } : { z, f: Math.abs(B + z * D) };
  }

  // ---- changes -------------------------------------------------------------------
  // Changes an element with fn and, with `carry`, moves what the light meets after it so that the rest
  // of the setup keeps its distances and angles: each branch goes with the ray that leaves for it.
  function change(doc, id, fn, carry) {
    const to = copy(doc),
      it = to.items.find(i => i.id === id),
      n = carry && nodeOf(trees(doc), id);
    fn(it);
    const made = make(it.t, it);
    for (const k in it) delete it[k]; // what it no longer has, like the model of a lens
    Object.assign(it, made);
    if (!n) return to;
    const now = n.src ? [{ k: '', p: [it.x, it.y], d: dir(it.a) }] : meet(it, n.o, n.d, n.wl, 1)?.out || [],
      above = new Set(),
      done = new Set([id]);
    for (let q = n.up; q; q = q.up) above.add(q.id);
    for (const was of n.out) {
      const is = now.find(q => q.k === was.k);
      if (!is) continue;
      const da = norm180(angOf(is.d) - angOf(was.d)),
        c = Math.cos(da * RAD),
        s = Math.sin(da * RAD),
        st = n.kids.filter(k => k.k === was.k);
      while (st.length) {
        const q = st.pop();
        if (above.has(q.id)) continue; // the light goes back to what does not move
        st.push(...q.kids);
        if (done.has(q.id)) continue;
        done.add(q.id);
        const e = to.items.find(i => i.id === q.id),
          x = e.x - was.p[0],
          y = e.y - was.p[1];
        e.x = tidy(is.p[0] + x * c + y * s);
        e.y = tidy(is.p[1] - x * s + y * c);
        e.a = tidy(norm180(e.a + da));
      }
    }
    return to;
  }
  // puts an element at a distance from the one before it, along the beam
  function setDistance(doc, id, L, carry) {
    const n = nodeOf(trees(doc), id);
    if (!n || n.src) return doc;
    return change(
      doc,
      id,
      it => {
        it.x = tidy(it.x + n.d[0] * (L - n.L));
        it.y = tidy(it.y + n.d[1] * (L - n.L));
      },
      carry,
    );
  }
  // how much a mirror turns the beam, and the angle it needs to turn it so much
  const turnOf = n => {
    const r = n?.out.find(q => q.k === 'r');
    return r ? norm180(angOf(r.d) - angOf(n.d)) : null;
  };
  const angleFor = (n, turn) => tidy(norm180(angOf(n.d) + turn / 2 + (turn < 0 ? -90 : 90)));

  return { TYPES, rim, real, simple, glassOf, mid, barrel, RAD, dir, angOf, norm180, tidy, make, clean, copy, freshId, codeOf, nameOf, inOrder, half, hit, meet, trace, axis, trees, nodeOf, image, change, setDistance, turnOf, angleFor, wavesOf, cutsOf, arrives, rgb, passes, bandOf, tintOf };
})();
