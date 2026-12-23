// Durst Latico condensers: the drawers of the Laborator 138, 138 S and G 139. Bought, not
// printed. One plano-convex glass per drawer; they work in pairs, curves facing each other.
//
// D: the number of the drawer is the nominal diameter of the glass; the 200 and the 240 are
//   cut to fit. hw, hh: half sides of the opening, measured on a photo with that scale.
// f: ESTIMATED, no source gives it. It is what makes each pair of Durst's table form the
//   image of the lamp at the lens at its largest magnification (Laborator 138 S
//   instructions, vertical projection), with the pair 50 mm over the negative and the lamp
//   800 mm away. With 400 to 1000 mm the results are 344-464, 239-291, 170-200 and
//   154-175; under 280 the glass of the 200 would not fit in its drawer. The owner can
//   measure the real ones and set them in the panel.
const LATICO = {
  85: { f: 170, r: 42 },
  130: { f: 195, r: 64 },
  200: { f: 280, r: 99, hw: 90, hh: 85 },
  240: { f: 440, r: 119, hw: 107, hh: 89 },
};
const W = 222, // drawer, measured on the same photo; thickness on the manual
  H = 196,
  TH = 46,
  EDGE = 3, // edge thickness of the glass
  X = 125; // posts, on the holes of the bench
const glassOf = it => lensSpec({ shape: 'pc', f: it.p['f' + it.p.m], ed: EDGE }, +it.p.m);

// glass cut by the opening: a square grid clipped to the circle and to the cuts
const cutLens = (S, hw, hh) =>
  geo(`latg${S.D},${S.R2.toFixed(1)}`, () => {
    const R = S.D / 2,
      n = 96,
      pos = [],
      idx = [],
      z = r => EDGE + S.s2 - S.sg(S.R2, Math.min(r, R)),
      rim = i => {
        const a = (i * 2 * Math.PI) / n,
          c = Math.cos(a),
          s = Math.sin(a);
        return [c, s, Math.min(R, (hw || R) / Math.max(1e-6, Math.abs(c)), (hh || R) / Math.max(1e-6, Math.abs(s)))];
      };
    const m = 14;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const [c, s, e] = rim(i),
          r = (e * j) / m;
        pos.push(r * c, r * s, z(r));
      }
    const row = n + 1;
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const q = j * row + i;
        idx.push(q, q + row, q + row + 1, q, q + row + 1, q + 1);
      }
    // side and flat face
    const b = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const [c, s, e] = rim(i);
      pos.push(e * c, e * s, z(e), e * c, e * s, 0);
    }
    for (let i = 0; i < n; i++) idx.push(b + i * 2, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 3, b + i * 2 + 2);
    const f = pos.length / 3;
    pos.push(0, 0, 0);
    for (let i = 0; i <= n; i++) {
      const [c, s, e] = rim(i);
      pos.push(e * c, e * s, 0);
    }
    for (let i = 0; i < n; i++) idx.push(f, f + i + 2, f + i + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
const drawer = m =>
  geo('latbox' + m, () => {
    const { r, hw, hh } = LATICO[m],
      wall = 3,
      face = z => {
        const s = new THREE.Shape(),
          h = new THREE.Path();
        s.moveTo(-W / 2, -H / 2);
        s.lineTo(W / 2, -H / 2);
        s.lineTo(W / 2, H / 2);
        s.lineTo(-W / 2, H / 2);
        if (hw) {
          const c = 22; // cut corners
          [
            [-hw + c, -hh],
            [-hw, -hh + c],
            [-hw, hh - c],
            [-hw + c, hh],
            [hw - c, hh],
            [hw, hh - c],
            [hw, -hh + c],
            [hw - c, -hh],
          ].forEach((p, i) => h[i ? 'lineTo' : 'moveTo'](...p));
          h.closePath();
        } else h.absarc(0, 0, r, 0, 2 * Math.PI, true);
        s.holes.push(h);
        const g = new THREE.ExtrudeGeometry(s, { depth: wall, bevelEnabled: false, curveSegments: 64 });
        g.translate(0, 0, z);
        return g;
      },
      box = (x, y, z, c) => {
        const g = new THREE.BoxGeometry(x, y, z);
        g.translate(...c);
        return g;
      },
      d = TH - 2 * wall;
    return merge([
      face(-TH / 2),
      face(TH / 2 - wall),
      box(W, wall, d, [0, (H - wall) / 2, 0]),
      box(W, wall, d, [0, (wall - H) / 2, 0]),
      box(wall, H - 2 * wall, d, [(W - wall) / 2, 0, 0]),
      box(wall, H - 2 * wall, d, [(wall - W) / 2, 0, 0]),
    ]);
  });
// the handle on the front of the drawer, up here
const handle = () =>
  geo('lathandle', () => {
    const s = new THREE.Shape();
    [
      [-62, 0],
      [-44, 34],
      [44, 34],
      [62, 0],
      [46, 0],
      [34, 22],
      [-34, 22],
      [-46, 0],
    ].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 20, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 2 });
    g.translate(0, H / 2, -10);
    return g;
  });
const label = m => ({
  geo: geo('latlabel', () => {
    const g = new THREE.PlaneGeometry(56, 16);
    g.rotateX(-Math.PI / 2);
    g.translate(0, H / 2 + 35.6, 0);
    return g;
  }),
  mat: '#17181a',
  tex: {
    k: 'lat' + m,
    w: 700,
    h: 200,
    draw: g => {
      g.fillStyle = '#17181a';
      g.fillRect(0, 0, 700, 200);
      g.fillStyle = '#f2f2ee';
      g.textBaseline = 'middle';
      g.font = `bold 92px ${ENGRAVE}`;
      g.fillText('Latico ' + m, 40, 104);
      g.font = `30px ${ENGRAVE}`;
      g.fillText('LABORATOR 138', 40, 34);
      g.fillText('DURST', 40, 172);
    },
  },
});

part('latico', {
  n: L('Durst Latico condenser', 'Condensador Durst Latico'),
  fam: 'optics',
  ord: 4.1,
  kw: 'condensadora condenser laborator 138 ampliadora enlarger',
  v: { m: Object.keys(LATICO).map(m => [m, 'Latico ' + m]) },
  // one focal per drawer: each has its own estimate
  P: Object.keys(LATICO).map(m => ({
    k: 'f' + m,
    n: L('Focal (estimated: measure it)', 'Focal (estimada: medila)'),
    u: 'mm',
    r: [Math.ceil(m * 1.01), 800, 1],
    if: p => p.m === m,
  })),
  d: { m: '240', ...Object.fromEntries(Object.entries(LATICO).map(([m, k]) => ['f' + m, k.f])) },
  at: () => [],
  root: 'beam',
  spec: glassOf,
  extra: it => {
    const m = it.p.m,
      k = LATICO[m],
      Y = it.y || 110,
      o = [
        { geo: drawer(m), mat: '#26272a', name: `Durst Latico ${m}` },
        { geo: handle(), mat: '#26272a' },
        label(m),
        { geo: cutLens(glassOf(it), k.hw && k.hw + 0.8, k.hh && k.hh + 0.8), mat: 'glass', m: T(0, 0, 3.2 - TH / 2) },
      ];
    for (const s of [-1, 1])
      o.push(
        { geo: boxG(`latside${s}`, X + 9 - W / 2, 18, 20, [(s * (W / 2 + X + 9)) / 2, 0, 0]), mat: 'dark' },
        { geo: geo('condpost', () => cyl(5, 1, 0, 32)), mat: 'steel', m: mul(T(s * X, -Y, 0), new M4().makeScale(1, Y + 14, 1)) },
      );
    return o;
  },
  bom: it => [[`Post Ø10 × ${fmt((it.y || 110) + 14)}`, 2]],
  opt: it => {
    const k = LATICO[it.p.m],
      side = z => ({ kind: 'stop', z, r: k.r, hw: k.hw, hh: k.hh, R: Math.hypot(W, H) / 2 });
    return [{ kind: 'thick', L: glassOf(it), r: +it.p.m / 2 - 0.5, m: T(0, 0, 3.2 - TH / 2) }, side(-TH / 2), side(TH / 2)];
  },
});
