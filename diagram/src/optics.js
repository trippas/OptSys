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
    src: { code: 'S', p: { mode: OF('col', ['col', 'pt']), wl: N(633, 0, 2000), bd: N(12, 0.01, 500), ang: N(8, 0.01, 80), pts: OF(1, [1, 3]), oh: N(10, 0.01, 500), fa: N(5, 0.01, 60), fw: N(0, 0, 200), pol: OF('', ['', 'lin']), pa: N(0, -180, 180) } }, // fw: width of its spectrum, an LED with its peak at wl; 0, a single wavelength. pa: angle of its polarization
    lens: { code: 'L', p: { m: OF('', ['', ...REAL_IDS]), N: N(0, 0, 1000), k: OF('', ['', ...Object.keys(SIMPLE)]), f: N(100, -1e5, 1e5), d: N(25, 0.5, 1000), hh: N(0, -500, 500), cyl: OF('', ['', 'on', 'off']) } }, // m: a real one, at f/N; k: the shape of a simple one; cyl: cylindrical, with its power in the plane of the diagram or across it
    // small lenses side by side, p from one to the next, each of focal length f. One is always in the middle
    mla: { code: 'MA', p: { d: N(25, 0.5, 1000), p: N(3, 0.01, 200), f: N(30, -1e5, 1e5) } },
    // k: curved, a sphere or a parabola, concave or convex by the sign of f; off: from the parallel beam of a parabola to the one that
    // goes to its focus, and inv: to the other side
    mirror: { code: 'M', p: { d: N(28, 0.5, 1000), k: OF('', ['', 'sph', 'par']), f: N(100, -1e5, 1e5), off: N(0, 0, 120), inv: { d: false } } },
    // ang: it opens each ray that much to each side
    diff: { code: 'DF', p: { d: N(25, 0.5, 1000), ang: N(10, 0.1, 80), T: N(90, 0, 100) } },
    split: { code: 'BS', p: { d: N(25, 0.5, 1000), cube: { d: true }, kind: OF('part', ['part', 'lo', 'hi', 'pol']), R: N(50, 0, 100), cut: N(550, 200, 2000) } }, // pol: it reflects the vertical polarization
    // the X prism of 3LCD projectors, two crossed dichroic coatings: one reflects up to lo and the other from hi, each to one side
    xcube: { code: 'X', p: { d: N(25, 0.5, 500), lo: N(505, 200, 2000), hi: N(595, 200, 2000) } },
    // d: its faces; apex: of the dispersive one; ang, th: of the wedge, and how thick the block or the thin edge is; off: what the
    // rhomboid moves the beam; use: by which face the light comes into the 90° one; inv: it sends the light to the other side
    prism: { code: 'P', p: { kind: OF('tri', ['tri', 'right', 'penta', 'dove', 'rhomb', 'wedge', 'block']), d: N(25, 1, 500), apex: N(60, 10, 80), ang: N(3, 0.1, 30), th: N(6, 0.2, 500), off: N(40, 1, 1000), use: OF('leg', ['leg', 'hyp']), g: OF('BK7', ['BK7', 'F2', 'SF5', 'SF10']), inv: { d: false } } },
    // mixes the light with reflections in its sides: a bar of glass, or a tube of mirrors
    rod: { code: 'H', p: { kind: OF('rod', ['rod', 'tube']), d: N(6, 0.1, 500), len: N(50, 0.5, 2000), g: OF('BK7', ['BK7', 'F2', 'SF5', 'SF10']) } },
    // its place is that of its entrance, that looks at the light; it shines from x2, y2 to a2. d: its core
    fiber: { code: 'FO', p: { d: N(1, 0.001, 50), na: N(0.22, 0.01, 0.95), x2: N(100, -1e5, 1e5), y2: N(60, -1e5, 1e5), a2: N(0, -1e6, 1e6) } },
    grating: { code: 'G', p: { d: N(25, 0.5, 1000), G: N(600, 1, 10000), M: OF(1, [1, 2, 3]), refl: { d: false } } },
    stop: { code: 'A', p: { w: N(5, 0, 1000), d: N(30, 0.5, 1200) } },
    // nd: the same for every colour. lp, sp, bp: dichroic, longpass, shortpass and bandpass, with T where it lets light through
    filter: { code: 'F', p: { d: N(25, 0.5, 1000), T: N(90, 0, 100), kind: OF('nd', ['nd', 'lp', 'sp', 'bp']), cut: N(550, 200, 2000), lo: N(500, 200, 2000), hi: N(570, 200, 2000), mirrors: { d: false } } },
    // ax: its axis, from the plane of the diagram to the vertical. all: the plate is the same for every colour, or made for wl
    pol: { code: 'PL', p: { d: N(25, 0.5, 1000), ax: N(0, -180, 180), T: N(85, 0, 100) } },
    wave: { code: 'W', p: { d: N(25, 0.5, 1000), kind: OF('half', ['half', 'quarter']), ax: N(45, -180, 180), all: { d: true }, wl: N(550, 200, 2000) } },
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
    if (t === 'src' && !it.pol) for (const k of ['pol', 'pa']) delete it[k];
    if (t === 'fiber') it.a2 = norm180(it.a2);
    if (t === 'rod' && it.kind === 'tube') delete it.g;
    if (t === 'mla') it.f ||= 30;
    if (t === 'lens') {
      const R = realLens(it.m);
      if (R) {
        // it looks with its front where its angle says; its place is between its principal points
        if (!R.stops.includes(it.N)) it.N = R.stops[0];
        const d = R.na ? 2 * R.f * it.N : R.micro ? 2 * R.clear[0] : (R.E[1] * R.stops[0]) / it.N; // of its pupil
        Object.assign(it, { f: R.f, d: tidy(d), hh: tidy(R.H - R.H1) });
        delete it.k;
        delete it.cyl;
      } else {
        delete it.m;
        delete it.N;
        it.f ||= 100;
        if (it.k === 'co') it.f = Math.abs(it.f);
        if (!it.cyl) delete it.cyl;
        if (it.k) {
          const S = simple(it);
          it.hh = S ? tidy(S.H - S.H1) : 0;
        } else delete it.k;
      }
    }
    if (t === 'mirror') {
      it.f ||= 100;
      for (const k of { '': ['k', 'f', 'off', 'inv'], sph: ['off', 'inv'], par: [] }[it.k]) delete it[k];
    }
    if (t === 'prism' && it.kind === 'rhomb') it.off = Math.max(it.off, it.d); // with less, its two mirrors would overlap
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

  // ---- prisms ------------------------------------------------------------------
  const D_LINE = 587.6,
    // the least a dispersive prism turns the light
    leastTurn = (it, wl = D_LINE) => (2 * Math.asin(Math.min(0.985, nGlass(it.g, wl) * Math.sin((it.apex / 2) * RAD)))) / RAD - it.apex,
    // Corners counterclockwise, [along the axis, across it], placed so that yellow light that comes along the axis
    // goes as that prism is meant for: by the middle of its faces, and in the dispersive one with the least
    // deviation. The axis passes by the middle of the prism, or by where the beam would fold.
    // r: the sides that reflect, by their first corner; coat: with a mirror, as they get the light too straight
    PRISM = {
      tri: it => {
        const t = (leastTurn(it) / 2) * RAD,
          w = it.d * Math.sin((it.apex / 2) * RAD),
          h = it.d * Math.cos((it.apex / 2) * RAD),
          y0 = h / 2 - (w / 2) * Math.tan(t);
        return { v: [[0, 0], [w, h], [-w, h]].map(([x, y]) => [x * Math.cos(t) - (y - y0) * Math.sin(t), x * Math.sin(t) + (y - y0) * Math.cos(t)]), r: [] };
      },
      right: ({ d, use }) => {
        const h = d / 2,
          q = (d * Math.SQRT2) / 4;
        return use === 'hyp' ? { v: [[0, -q], [2 * q, q], [0, 3 * q]], r: [0, 1] } : { v: [[-h, -h], [h, h], [-h, h]], r: [0] };
      },
      penta: ({ d }) => {
        const h = d / 2,
          k = h + d * (Math.SQRT2 - 1);
        return { v: [[-h, -h], [h, -k], [k, -h], [h, h], [-h, h]], r: [0, 2], coat: 1 };
      },
      // as long as it needs for a beam as high as it is
      dove: ({ d, g }) => {
        const h = d / 2,
          l = h + h / Math.tan(Math.PI / 4 - Math.asin(Math.SQRT1_2 / nGlass(g, D_LINE)));
        return { v: [[-l, -h], [l, -h], [l - d, h], [d - l, h]], r: [0] };
      },
      rhomb: ({ d, off }) => ({ v: [[-d / 2, -d / 2], [d / 2, d / 2], [d / 2, off + d / 2], [-d / 2, off - d / 2]], r: [0, 2] }),
      wedge: ({ d, ang, th }) => {
        const w = d * Math.tan(ang * RAD),
          x = -(th + w / 2) / 2;
        return { v: [[x, -d / 2], [x + th, -d / 2], [x + th + w, d / 2], [x, d / 2]], r: [] };
      },
      block: ({ d, th }) => ({ v: [[-th / 2, -d / 2], [th / 2, -d / 2], [th / 2, d / 2], [-th / 2, d / 2]], r: [] }),
      rod: ({ d, len }) => ({ ...PRISM.block({ d, th: len }), r: [0, 2] }),
      tube: ({ d, len }) => ({ ...PRISM.block({ d, th: len }), r: [0, 2], coat: 1, open: 1 }), // open: with walls, not a body
    },
    prisms = new Map();
  // { v, r, coat, open, n: outward normal of each side, x: where the axis comes in }, null if it is not a prism or a mixing rod
  function prism(it) {
    if (it.t !== 'prism' && it.t !== 'rod') return null;
    const key = [it.kind, it.d, it.apex, it.ang, it.th, it.len, it.off, it.use, it.g, it.inv].join();
    if (!prisms.has(key)) {
      if (prisms.size > 500) prisms.clear();
      let { v, r, coat, open } = PRISM[it.kind](it);
      const m = v.length;
      if (it.inv) [v, r] = [v.map(([x, y]) => [x, -y]).reverse(), r.map(i => (2 * m - 2 - i) % m)];
      const n = v.map(([x, y], i) => {
          const [X, Y] = v[(i + 1) % m],
            l = Math.hypot(X - x, Y - y);
          return [(Y - y) / l, (x - X) / l];
        }),
        P = { v, r, coat, open, n };
      P.x = enter(P, [-1e4, 0], [1, 0])?.p[0] ?? 0;
      prisms.set(key, P);
    }
    return prisms.get(key);
  }
  // where a ray from outside comes in, in the axes of the prism: { t, p, i: the side }
  function enter(P, o, d) {
    for (const [i, n] of P.n.entries()) {
      const z = dot(d, n);
      if (z > -1e-9) continue;
      const a = P.v[i],
        t = dot([a[0] - o[0], a[1] - o[1]], n) / z,
        p = add(o, d, t),
        b = P.v[(i + 1) % P.v.length],
        s = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
      if (t > 1e-6 && s >= 0 && s <= 1) return { t, p, i };
    }
    return null;
  }
  // The way inside from there, in the same axes. { pts, len: mm of glass, seen: the angle of each reflection, crit: from
  // which one all the light is reflected, leak: it left by a side that should reflect }, and if it leaves: d, I and
  // M: what it does to the height and the slope of a ray beside it, for the images. ph: what its reflections do to the polarization, as `phase`
  function inside(P, { p, i }, d, n) {
    const o = { pts: [p], len: 0, seen: [], crit: Math.asin(1 / n) / RAD, leak: false, I: 1, ph: 0 };
    if (P.open && P.r.includes(i)) return o; // the outside of its walls
    let ci = -dot(d, P.n[i]),
      ct = Math.sqrt(1 - (1 - ci * ci) / (n * n)),
      M = [ct / ci, 0, 0, ci / (n * ct)];
    d = add([d[0] / n, d[1] / n], P.n[i], ci / n - ct);
    for (let k = 0; k < 500; k++) {
      let t = Infinity,
        j = -1;
      for (const [q, m] of P.n.entries()) {
        const z = dot(d, m);
        if (q === i || z < 1e-9) continue;
        const l = dot([P.v[q][0] - p[0], P.v[q][1] - p[1]], m) / z;
        if (l < t) [t, j] = [l, q];
      }
      if (j < 0) return o;
      t = Math.max(0, t);
      p = add(p, d, t);
      i = j;
      o.pts.push(p);
      o.len += t;
      M = [M[0] + t * M[2], M[1] + t * M[3], M[2], M[3]];
      ci = dot(d, P.n[i]);
      const q = 1 - n * n * (1 - ci * ci), // under 0, none of it can leave
        coat = P.coat && P.r.includes(i);
      if (coat || q <= 0) {
        o.seen.push(Math.acos(Math.min(1, ci)) / RAD);
        if (coat) {
          o.I *= 0.96; // as a mirror
          o.ph += Math.PI;
        } else o.ph += 2 * Math.atan2(ci * Math.sqrt(Math.max(0, -q)) / n, 1 - ci * ci); // Fresnel, total reflection
        d = add(d, P.n[i], -2 * ci);
        continue;
      }
      ct = Math.sqrt(q);
      o.leak = P.r.includes(i);
      o.d = add([d[0] * n, d[1] * n], P.n[i], ct - n * ci);
      o.M = [(M[0] * ct) / ci, (M[1] * ct) / ci, (M[2] * n * ci) / ct, (M[3] * n * ci) / ct];
      return o;
    }
    return o;
  }
  // from the axes of an element to the diagram
  const outOf = (it, [x, y]) => add(add([it.x, it.y], dir(it.a), x), dir(it.a + 90), y),
    // the corners of what has a body, in its axes: null for the rest
    outline = it => prism(it)?.v || (it.t === 'xcube' ? PRISM.block({ d: it.d, th: it.d }).v : null),
    corners = it => outline(it)?.map(p => outOf(it, p)),
    // the same element in another place, with both ends of a fibre
    shift = (it, dx, dy) => ({ ...it, x: it.x + dx, y: it.y + dy, ...(it.t === 'fiber' ? { x2: it.x2 + dx, y2: it.y2 + dy } : {}) });

  // ---- polarization ----------------------------------------------------------------
  // Each ray carries [q, u, v]: its Stokes parameters over its light, of length 1 if it is all polarized and 0 if not at all.
  // Angles go from the plane of the diagram (0, q = 1) to the vertical (90, q = -1), as seen facing the light: from the
  // left of the ray, in the plane, up. That left changes side when the light goes back, and so does the axis of a plate
  const phase = ([q, u, v], a) => [q, u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)], // the vertical part a behind the other; pi in a mirror
    turned = ([q, u, v], a) => {
      const c = Math.cos(2 * a * RAD),
        s = Math.sin(2 * a * RAD);
      return [q * c + u * s, u * c - q * s, v];
    },
    linear = a => [Math.cos(2 * a * RAD), Math.sin(2 * a * RAD), 0],
    // a plate with its fast axis at a
    retard = (S, a, by) => turned(phase(turned(S, a), by), -a),
    polOf = src => (src.pol ? linear(src.pa) : [0, 0, 0]),
    // { p: part of it that is polarized, a: its angle, e: from 0, linear, to 1, circular }
    polSays = ([q, u, v]) => {
      const p = Math.hypot(q, u, v),
        a = (Math.atan2(u, q) / RAD) / 2;
      return { p, a: a < -89.99 ? a + 180 : a, e: p ? Math.tan(Math.asin(Math.min(1, Math.abs(v) / p)) / 2) : 0 };
    },
    // if the polarization matters in a diagram
    polar = doc => doc.items.some(i => i.pol || i.t === 'pol' || i.t === 'wave' || (i.t === 'split' && i.kind === 'pol'));

  // ---- curved mirrors ------------------------------------------------------------
  // In the axes of the mirror, that touch it at its middle. A sphere of radius 2 f is x² + y² = 4 f x. A parabola of which the
  // middle of the mirror is `off` away from its axis is (x sin h + y cos h)² = 4 f cos h x, with h half of that angle: the parallel
  // light comes by -h, and goes to the focus by +h, at f. So f is the reflected focal length, and that of the whole parabola f cos² h.
  // null if it is flat
  function curve(it) {
    if (it.t !== 'mirror' || !it.k) return null;
    const h = it.k === 'par' ? ((it.inv ? -1 : 1) * it.off * RAD) / 2 : 0,
      c = Math.cos(h),
      s = Math.sin(h),
      { f } = it,
      ball = it.k === 'sph',
      B = [s, c], // across the parallel light
      Q = ball ? (p, q) => dot(p, q) : (p, q) => dot(p, B) * dot(q, B),
      // its slope at a point, half of it, and from it where it looks: to the front
      grad = p => (ball ? [p[0] - 2 * f, p[1]] : [B[0] * dot(p, B) - 2 * f * c, B[1] * dot(p, B)]),
      look = p => {
        const g = grad(p),
          l = -Math.hypot(...g) * Math.sign(f);
        return [g[0] / l, g[1] / l];
      };
    return {
      // how far to each side of its middle it can go, before it turns its back
      most: ball ? 2 * Math.abs(f) : s ? Math.abs(f / s) : Infinity,
      vertex: f * c * c, // focal length of the whole parabola
      look,
      // the distances at which a ray crosses it, first to last
      cross(o, d) {
        const a = Q(d, d),
          b = Q(o, d) - 2 * f * c * d[0],
          e = Q(o, o) - 4 * f * c * o[0],
          D = b * b - a * e;
        if (D < 0) return [];
        const q = -(b + (b < 0 ? -1 : 1) * Math.sqrt(D));
        return [e / q, q / a].filter(t => isFinite(t) && look(add(o, d, t))[0] > 1e-9).sort((x, y) => x - y);
      },
      // what it curves at a point, in the plane and across it: positive, to the front
      bends(p) {
        const g = grad(p),
          l = Math.hypot(...g);
        if (ball) return [1 / (2 * f), 1 / (2 * f)];
        return [((B[0] * g[1] - B[1] * g[0]) ** 2 / l ** 3) * Math.sign(f), dot(look(p), [c, -s]) / (2 * f * c * c)];
      },
    };
  }
  // its section, in the diagram: [[x, y]], from one edge to the other
  const section = (it, n = 16) => {
    const C = curve(it);
    return C && [...Array(2 * n + 1)].map((_, i) => (half(it) * (i - n)) / n).map(y => outOf(it, [C.cross([0, y], [1, 0]).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 0, y]));
  };
  // The angle at which an off-axis parabola works as it is meant to, for the light of a node: with parallel light it goes to the
  // focus, and light that comes from near its focus leaves parallel
  function ownAngle(it, n) {
    const h = ((it.inv ? -1 : 1) * it.off) / 2,
      im = image(n.from, n.at),
      near = im && Math.abs(im.z) < 3 * Math.abs(it.f);
    return tidy(norm180(angOf(n.d) + 180 + (near ? -h : h)));
  }

  // ---- one ray and one element -------------------------------------------------
  // half of the element across its axis; `rim` more of a lens is its mount, that stops light
  const RIM = 4,
    real = it => (it.t === 'lens' && realLens(it.m)) || null,
    simple = it => (it.t === 'lens' && it.k && simpleLens(it.k, it.f, it.d, it.cyl === 'off')) || null, // with a shape, if its curves exist
    focal = it => (it.cyl === 'off' ? Infinity : it.f), // in the plane of the diagram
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
      if (it.t === 'mirror' && it.k) return Math.min(it.d / 2, 0.95 * curve(it).most);
      if (prism(it)) return Math.max(...prism(it).v.map(p => Math.abs(p[1])));
      if (it.t === 'fiber') return Math.max(1.6, it.d / 2 + 1); // its ferrule
      return R ? Math.max(...barrel(R).map(p => p[1])) : it.t === 'split' && it.cube ? it.d * Math.SQRT1_2 : (it.d || 0) / 2;
    },
    ORDER = [1, 0.8, 0.3, 0.15]; // light of each order of a grating, as in the workshop
  // distance t to its plane and place s across it. open: as if it had no end
  function hit(it, o, d, open) {
    const n = dir(it.a),
      z = dot(d, n);
    if (prism(it)) {
      // not where it crosses a plane, but the side by which it comes in
      const u = dir(it.a + 90),
        c = [o[0] - it.x, o[1] - it.y],
        l = [z, dot(d, u)],
        e = enter(prism(it), [dot(c, n), dot(c, u)], l);
      return e && { t: e.t, s: e.p[1], p: add(o, d, e.t), e, l };
    }
    if (it.t === 'xcube') {
      // it is met at the point nearest to its middle, if the light goes through it
      const u = dir(it.a + 90),
        c = [o[0] - it.x, o[1] - it.y],
        O = [dot(c, n), dot(c, u)],
        l = [z, dot(d, u)],
        t = -dot(O, l),
        at = add(O, l, t),
        h = it.d / 2;
      if (!open && !(t > 1e-6 && Math.abs(O[0] * l[1] - O[1] * l[0]) < h * (Math.abs(l[0]) + Math.abs(l[1])))) return null;
      return { t, s: O[0] * l[1] - O[1] * l[0], p: add(o, d, t), at, l };
    }
    const C = curve(it);
    if (C) {
      const u = dir(it.a + 90),
        c = [o[0] - it.x, o[1] - it.y],
        O = [dot(c, n), dot(c, u)],
        l = [z, dot(d, u)],
        all = C.cross(O, l).map(t => ({ t, s: O[1] + t * l[1], p: add(o, d, t), at: add(O, l, t), l, C }));
      return all.find(q => q.t > 1e-6 && Math.abs(q.s) <= half(it)) || (open && all.sort((a, b) => Math.abs(a.s) - Math.abs(b.s))[0]) || null;
    }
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
  // axis: only the direction counts, not the size of the openings. It may be the waves of the source, for what shares them out: a branch needs a tenth of its light.
  // S is the polarization, here and in each branch.
  // In a real lens, also v: the points by which the ray is drawn inside it, up to where it leaves or ends.
  // In a prism too, with `glass`: what `inside` says; its branch has g, the mm of glass, and M.
  // In a curved mirror the branch has M, and foc its focal lengths for that ray, in the plane and across it.
  // What a diffuser lets through has `open`: how much it opens, to each side.
  function meet(it, o, d, wl, axis, S = [0, 0, 0]) {
    const r = bend(it, o, d, wl, axis, S);
    for (const b of r?.out || []) b.S ||= b.ph ? phase(S, b.ph) : S;
    return r;
  }
  // An objective or a condenser of microscope: ideal and aplanatic. The specimen side is its front. s: n sin of the
  // angle there; g: height in the back focal plane over f, that is s when it is corrected to infinity; xo: where the
  // ray crosses the plane of the specimen. There a ray bends on a sphere centred on the specimen, not on a plane
  function aplanatic(R, it, h, x, z, axis, r) {
    const n = dir(it.a),
      u = dir(it.a + 90),
      f = Math.sign(z),
      at = (y, along) => add(add([it.x, it.y], u, y), n, along),
      front = it.hh / 2,
      sphere = (xo, s) => at(xo - R.f * (1 + R.w) * s, front + R.a * (1 - Math.sqrt(1 - (s / R.n) ** 2))),
      // It is drawn bending in its end glasses, on the same lines: the principal planes may be out of them
      tip = front + R.a - R.wd,
      rear = R.rear[0] - mid(R),
      // what goes through: its aperture, and the rings of phase contrast
      light = (s, g) => (Math.abs(s) > it.N + 1e-9 || (R.ring && !within(R.ring, g)) ? 0 : R.ph && within(R.ph, g) ? R.ph[2] : 1),
      within = ([a, b], g) => Math.abs(g) >= a && Math.abs(g) <= b;
    r.t = h.t - it.hh / 2 / Math.abs(z);
    if (f < 0) {
      // from the specimen
      const m = x / Math.abs(z),
        y = h.s - (m * it.hh) / 2,
        s = R.n * x,
        xo = y - R.a * m,
        g = s / Math.sqrt(1 - (s * R.w) ** 2),
        out = xo + R.f * (1 + R.w) * g,
        q = -xo / R.f - R.w * g,
        c = 1 / Math.hypot(1, q),
        I = axis ? 1 : light(s, g),
        way = Math.abs(s / R.n) < 1 ? [sphere(xo, s)] : [at(y, front)];
      r.p = at(y, front);
      r.s = y;
      r.v = [at(xo + R.wd * m, tip)];
      if (I && Math.abs(s / R.n) < 1 && Math.abs(out) <= R.rim[1] + R.f) {
        const exit = at(out + q * (-front - rear), rear);
        r.v.push(exit);
        r.out.push({ k: '', p: at(out, -front), d: add([-n[0] * c, -n[1] * c], u, q * c), I, M: [1, 0, -1 / R.f, R.n] });
      }
    } else {
      // from behind, towards the specimen
      const m = x / z,
        y = h.s + (m * it.hh) / 2,
        g = m - y / R.f,
        s = g / Math.sqrt(1 + (g * R.w) ** 2),
        xo = R.f * (m + R.w * g),
        I = axis ? 1 : light(s, g),
        sin = s / R.n;
      r.p = at(y, -front);
      r.s = y;
      r.v = [at(y + m * (rear + front), rear)];
      if (I && Math.abs(sin) < 0.999) {
        const cos = Math.sqrt(1 - sin * sin);
        r.v.push(at(xo - (R.wd * sin) / cos, tip));
        r.out.push({ k: '', p: sphere(xo, s), d: add([n[0] * cos, n[1] * cos], u, sin), I, M: [1, 0, -1 / (R.n * R.f), 1 / R.n] });
      }
    }
  }
  function bend(it, o, d, wl, axis, S) {
    const h = hit(it, o, d, axis);
    if (!h) return null;
    const n = dir(it.a),
      u = dir(it.a + 90),
      z = dot(d, n),
      x = dot(d, u),
      f = Math.sign(z),
      back = () => add(d, n, -2 * z),
      r = { p: h.p, s: h.s, t: h.t, cos: Math.abs(z), out: [] },
      go = (k, d, I, p = h.p) => r.out.push({ k, p, d, I, ph: k === 'r' ? Math.PI : 0 });
    if (it.t === 'lens' && real(it)?.na) {
      aplanatic(real(it), it, h, x, z, axis, r);
    } else if (it.t === 'lens') {
      // from one principal plane to the other: hh is the distance between them
      const m = x / Math.abs(z), // slope along the way of the light
        y = h.s - (m * it.hh) / 2,
        q = m - y / focal(it),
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
    } else if (prism(it)) {
      const P = prism(it),
        q = inside(P, h.e, h.l, nGlass(it.g || '', wl));
      r.v = q.pts.map(p => outOf(it, p));
      r.cos = Math.abs(dot(h.l, P.n[h.e.i]));
      r.glass = q;
      if (q.d) r.out.push({ k: '', p: r.v.at(-1), d: add([n[0] * q.d[0], n[1] * q.d[0]], u, q.d[1]), I: q.I, ph: q.ph, g: q.len, M: q.M });
    } else if (h.C) {
      const N = h.C.look(h.at),
        ci = -dot(h.l, N),
        [k, across] = h.C.bends(h.at),
        e = add(h.l, N, 2 * ci);
      r.cos = Math.abs(ci);
      if (ci <= 0) return r; // its back
      r.foc = [ci / (2 * k), 1 / (2 * ci * across)];
      r.out.push({ k: 'r', p: h.p, d: add([n[0] * e[0], n[1] * e[0]], u, e[1]), I: 0.96, ph: Math.PI, M: [1, 0, -1 / r.foc[0], 1] });
    } else if (it.t === 'diff') {
      r.out.push({ k: '', p: h.p, d, I: it.T / 100, open: it.ang });
    } else if (it.t === 'mla') {
      // each ray, by the small lens it falls on
      const m = x / Math.abs(z),
        q = m - (h.s - it.p * Math.round(h.s / it.p)) / it.f,
        c = 1 / Math.hypot(1, q);
      r.out.push({ k: '', p: h.p, d: add([n[0] * f * c, n[1] * f * c], u, q * c), I: 1, M: [1, 0, -1 / it.f, 1] });
    } else if (it.t === 'fiber') {
      // In: what falls on its core, inside its cone. Out: all its cone, from all its core, without polarization
      if (z < 0 && (axis || (Math.abs(h.s) <= it.d / 2 && Math.abs(x) <= it.na))) r.out.push({ k: '', p: [it.x2, it.y2], d: dir(it.a2), I: 1, open: Math.asin(it.na) / RAD, core: it.d, S: [0, 0, 0] });
    } else if (it.t === 'pol') {
      const a = f * it.ax,
        [c, s] = linear(a);
      r.out.push({ k: '', p: h.p, d, I: ((it.T / 100) * (1 + S[0] * c + S[1] * s)) / 2, S: [c, s, 0] });
    } else if (it.t === 'wave') {
      r.out.push({ k: '', p: h.p, d, I: 1, S: retard(S, f * it.ax, ((it.kind === 'half' ? 1 : 0.5) * Math.PI * (it.all ? 1 : it.wl / wl))) });
    } else if (it.t === 'xcube') {
      // where it crosses its coating, that is a diagonal: the one that sends the light along its axis to the right, up to lo,
      // and the other from hi. By a corner it may miss it
      const [a, b] = h.at,
        [i, j] = h.l,
        via = (k, s) => {
          const t = axis ? 0 : -(a + s * b) / (i + s * j),
            [X, Y] = [a + t * i, b + t * j];
          if (Math.abs(i + s * j) < 1e-9 || Math.abs(X) > it.d / 2) return go('t', d, 1);
          const p = add(h.p, d, t);
          if (!axis) r.p = p;
          r.out.push({ k, p, d: add([-n[0] * s * j, -n[1] * s * j], u, -s * i), I: 1, ph: Math.PI });
        },
        of = w => (w < it.lo ? 'lo' : w >= it.hi ? 'hi' : 't');
      const light = k => axis.reduce((a, q) => a + q.w * (of(q.wl) === k), 0) / axis.reduce((a, q) => a + q.w, 0);
      for (const k of axis ? ['t', 'lo', 'hi'].filter(k => !Array.isArray(axis) || light(k) > 0.1) : [of(wl)]) k === 't' ? go('t', d, 1) : via(k, k === 'lo' ? 1 : -1);
    } else if (it.t === 'mirror') {
      if (z < 0) go('r', back(), 0.96);
    } else if (it.t === 'split' && it.kind === 'pol') {
      const R = (1 - S[0]) / 2;
      if (R < 1 || axis) r.out.push({ k: 't', p: h.p, d, I: 1 - R, S: [1, 0, 0] });
      if (R > 0 || axis) r.out.push({ k: 'r', p: h.p, d: back(), I: R, S: [-1, 0, 0] });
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
      if (it.refl) for (const b of r.out) b.ph = Math.PI;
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
  // the focus in front of a lens of microscope: the specimen of an objective or a condenser, the field of an eyepiece
  const focusOf = it => {
    const R = real(it);
    return R?.micro ? add([it.x, it.y], dir(it.a), it.hh / 2 + (R.a || R.f)) : null;
  };
  const solid = doc => doc.items.filter(i => i.t !== 'src' && i.t !== 'text');
  // the first element a ray meets. It cannot be the one it comes from: a curved mirror is not deep enough to be met twice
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
    cutsOf = l => l.flatMap(q => (q.t === 'xcube' ? [q.lo, q.hi] : { lp: [q.cut], sp: [q.cut], lo: [q.cut], hi: [q.cut], bp: [q.lo, q.hi] }[q.kind]) || []),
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
  // The rays in which a diffuser opens one: [{ d, h }]. m of them, at the same step in its cone. h, from 0 to 1, moves them in it, so that
  // those of a beam are not all parallel; what is at one side of the axis is the mirror image of the other
  const FAN = [5, 3, 2],
    fan = (d, ang, m, h) =>
      [...Array(m)].map((_, j) => {
        const a = (2 * ((j + h) / m) - 1) * ang * RAD,
          g = h + (j - (m - 1) / 2) * 0.618;
        return { d: add([d[0] * Math.cos(a), d[1] * Math.cos(a)], [d[1], -d[0]], Math.sin(a)), h: g - Math.floor(g) };
      });
  // n rays from each point of each source: { segs: [{ a, b, c, I, ok: it goes to a screen }], hits: Map id -> [{ s, m, I, wl, key,
  // src: its id, i: which of its waves,
  // S: its polarization, in: it goes on, n: how many times it is reflected inside,
  // leak: it leaves a prism by a side that should reflect }], from: [{ src, waves, all: light of each wave, as I counts it }] }.
  // Where the colours of a white source go together (within NEAR) there is one line, with the sum of them.
  function trace(doc, n = 9) {
    const list = solid(doc),
      segs = [],
      hits = new Map(),
      from = [],
      cuts = cutsOf(list),
      most = list.some(i => i.t === 'diff' || i.t === 'fiber') ? 6000 : 300;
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
                s = 0.5 + (i - (n - 1) / 2) * 0.618,
                // F: the part of its light it is, after the diffusers; m: how many it went through
                st = [{ o, d, I: 1, from: null, k: 0, up: null, F: 1, m: 0, h: s - Math.floor(s), S: polOf(src) }];
              for (let guard = 0; st.length && guard < most; guard++) {
                const r = st.pop(),
                  el = next(list, r.o, r.d, r.from);
                if (!el) {
                  draw(r.v || r.o, add(r.o, r.d, TAIL), r.I, r.up);
                  continue;
                }
                const q = meet(el, r.o, r.d, wl, 0, r.S),
                  way = [r.v || r.o, ...(q.v || [q.p])].reduce((up, p, i, l) => (i ? draw(l[i - 1], p, r.I, up) : up), r.up);
                if (el.t === 'screen') for (let w = way; w; w = w.up) w.g.ok = 1;
                if (!hits.has(el.id)) hits.set(el.id, []);
                hits.get(el.id).push({ s: q.s, m: dot(r.d, dir(el.a + 90)) / dot(r.d, dir(el.a)), I: r.I * wt * w, wl, key: src.id + e, src: src.id, i: wi, S: r.S, in: !!q.out.length, n: q.glass?.seen.length, leak: !!q.glass?.leak });
                for (const b of q.out) {
                  const up = el.t === 'lens' && el.hh && !q.v ? draw(q.p, b.p, r.I, way) : way;
                  if (r.k >= 24 || (r.I * b.I) / r.F <= 0.02) continue;
                  const to = { o: b.p, v: q.v?.at(-1), d: b.d, I: r.I * b.I, from: el.id, k: r.k + 1, up, F: r.F, m: r.m, h: r.h, S: b.S };
                  if (!b.open) st.push(to);
                  else {
                    // those of a fibre leave from any place of its core
                    const m = FAN[r.m] || 1,
                      N = b.core ? b.d : dir(el.a),
                      U = [b.d[1], -b.d[0]];
                    for (const w of fan(b.d, b.open, m, r.h)) if (dot(w.d, N) * dot(b.d, N) > 0) st.push({ ...to, ...w, o: b.core ? add(b.p, U, (((w.h * 5.236) % 1) - 0.5) * b.core) : b.p, I: to.I / m, F: r.F / m, m: r.m + 1 });
                  }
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
  // L: distance from the last element, out, kids, up, abcd } and the ends that meet nothing. In a prism, v and glass: its way inside.
  // total: from the source, with the glass of the prisms and without the fibres. from: whose image the light that comes makes, its
  // source or the last diffuser, mixing rod or fibre, and to: that of the light that leaves. S, I: its polarization and its light
  // Distances go from the principal plane where the light leaves a lens to the one where it comes in.
  const anew = el => ['diff', 'rod', 'fiber'].includes(el.t); // the light starts again there
  const bent = (el, { at: [a, b, c, d], out }) => {
    if (anew(el)) return [1, 0, 0, 1];
    const [A, B, C, D] = out[0]?.M || (el.t === 'lens' ? [1, 0, -1 / focal(el), 1] : [1, 0, 0, 1]);
    return [A * a + B * c, A * b + B * d, C * a + D * c, C * b + D * d];
  };
  function axis(doc, src) {
    const list = solid(doc),
      wl = src.wl > 1 ? src.wl : 550,
      waves = wavesOf(src, cutsOf(list)),
      root = { id: src.id, src, up: null, kids: [], tails: [], wl, waves, S: polOf(src), I: 1, p: [src.x, src.y], out: [{ k: '', p: [src.x, src.y], d: dir(src.a), I: 1, S: polOf(src) }], after: [1, 0, 0, 1], total: 0, from: src, to: src },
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
        const q = meet(el, b.p, b.d, wl, waves, b.S),
          [A, B, C, D] = n.after,
          L = q.t,
          at = [A + L * C, B + L * D, C, D], // the ray here, from its height and slope at the source
          kid = { id: el.id, k: b.k, up: n, o: b.p, d: b.d, wl, waves, S: b.S, I: n.I * b.I, p: q.p, s: q.s, cos: q.cos, L, total: n.total + (b.g || 0) + L, v: q.glass && q.v, glass: q.glass, foc: q.foc, out: q.out, kids: [], tails: [], at, after: at, from: n.to, to: anew(el) ? { ...el, mode: 'pt' } : n.to };
        kid.after = bent(el, kid);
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
            c.after = bent(el, c);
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
    const now = n.src ? [{ k: '', p: [it.x, it.y], d: dir(it.a) }] : meet(it, n.o, n.d, n.wl, n.waves)?.out || [],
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
        const e = to.items.find(i => i.id === q.id);
        if (e.t !== 'fiber') st.push(...q.kids); // it bends: its other end stays
        if (done.has(q.id)) continue;
        done.add(q.id);
        const x = e.x - was.p[0],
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
  // turns a mirror, in its place, until it deviates the beam that. A curved one that the axis does not cross by its middle needs some steps
  function turnTo(it, n, turn) {
    it.a = angleFor(n, turn);
    for (let i = 0; it.k && i < 20; i++) {
      const r = meet(it, n.o, n.d, n.wl, 1)?.out[0],
        e = r ? norm180(turn - norm180(angOf(r.d) - angOf(n.d))) : 0;
      if (Math.abs(e) < 1e-9) break;
      it.a = tidy(norm180(it.a + e / 2));
    }
  }
  const angleFor = (n, turn) => tidy(norm180(angOf(n.d) + turn / 2 + (turn < 0 ? -90 : 90)));

  return { TYPES, focusOf, prism, outline, corners, shift, focal, anew, polar, polSays, curve, section, ownAngle, turnTo, leastTurn, rim, real, simple, glassOf, mid, barrel, RAD, dir, angOf, norm180, tidy, make, clean, copy, freshId, codeOf, nameOf, inOrder, half, hit, meet, trace, axis, trees, nodeOf, image, change, setDistance, turnOf, angleFor, wavesOf, cutsOf, arrives, rgb, passes, bandOf, tintOf };
})();
