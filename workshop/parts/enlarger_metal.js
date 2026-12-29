// Real enlarger lenses with metal barrels: the EL-Nikkor before the N series, and
// Rodenstock and Schneider lenses. Bought, not printed. Sources: workshop/README.md.
// Their numbers are in diagram/src/lenses.js, shared with the diagram.

const BLACK = '#232427',
  CHROME = '#c9ccd0',
  stopOf = it => it.p['N' + it.p.m],
  dec = n => L(String(n), String(n).replace('.', ','));

const NIKKOR = REAL.nikold;
const engraved = (m, k) => {
  const [a, b] = k.t.split(' mm f/'),
    r0 = k.front[1] + 0.35,
    zf = k.front[0] - k.front[2],
    w = k.fi - 1.6 - r0,
    h = Math.min(2, w * 0.36);
  return nameCone('nk' + m, r0, zf + 0.6, k.fi - 1.7, k.rim[0] - 2.1, [
    ['EL-NIKKOR', -62, h],
    ['1:' + b, 8, h],
    [`f=${a}mm`, 62, h],
    ['LENS MADE IN JAPAN', 180, h * 0.75],
  ]);
};

// ---- shared drawing ------------------------------------------------------------
// thread, rear tube, bore, front edge and front cone
const core = (key, k) => {
  const { front, rear, tail, rim, fi, thr } = k,
    zf = front[0] - front[2],
    zr = rear[0] + rear[2],
    p = [
      [rear[1], zr],
      [Math.max(rear[1] + 0.3, tail[0] - 1), tail[1]],
      [tail[0], tail[1]],
      [tail[0], -(thr || 0)],
    ];
  if (thr) {
    p.push([18.9, -thr]);
    for (let z = -thr + 0.2; z < -0.5; z += 0.977) p.push([19.5, z], [18.9, z + 0.49]); // 26 TPI
    p.push([18.9, 0]);
  }
  if (k.waist) p.push([k.waist[0], 0.01], k.waist, [rim[1], k.waist[1]]);
  else p.push([rim[1], 0.01]);
  p.push([rim[1], rim[0] - 0.3], [rim[1] - 0.3, rim[0]], [fi, rim[0]], [fi, rim[0] - 2.4], [fi - 1.6, rim[0] - 2.4]);
  p.push(...(k.cone || []), [front[1] + 0.3, zf + 0.2], [front[1], zf + 0.2], [front[1], zf - 2], [rear[1], zr + 1], [rear[1], zr]);
  return latheZ('mcore' + key, p, 96);
};
const lensParts = (key, k, N, name) => [
  { geo: rings(key + 'b', k.black, k.rim[1] - 1), mat: k.mat || BLACK, name },
  ...(k.chrome ? [{ geo: rings(key + 'c', k.chrome, k.rim[1] - 1), mat: k.white ? '#e9e9e6' : 'aluminium' }] : []),
  { geo: core(key, k), mat: '#1b1c1e' },
  {
    geo: irisBlades(
      `mir${key},${N}`,
      k.iris,
      Math.min(k.front[1], k.rear[1]) + 0.1,
      ((Math.min(k.E[1], k.E1[1]) / 2) * 0.8 * k.stops[0]) / N,
      k.nb || 8,
    ),
    mat: '#3a3b3e',
  },
  { geo: glassCap('mgf' + key, k.front, 1), mat: 'glass', tint: k.coat || '#4a3568' },
  { geo: glassCap('mgr' + key, k.rear, -1), mat: 'glass', tint: k.coat || '#4a3568' },
];
// numbers of the aperture ring, turned so the chosen one is at the index
const scaleOf = (key, k, N, o = {}) => {
  const i = k.stops.indexOf(N),
    step = o.step || 15,
    [z0, z1, r] = k.scale;
  return wrapText(
    `${key},${N}`,
    r,
    z0,
    z1,
    (o.two ? [0, 180] : [0]).flatMap(a => k.stops.map((n, j) => [o.dec ? dec(n) : String(n), a + (j - i) * step, o.h || 2.5])),
    { down: 1, ...o },
  );
};
const dot = (key, [z, r]) => ({
  geo: geo('mdot' + key, () => {
    const g = new THREE.CylinderGeometry(0.75, 0.75, 0.4, 20);
    g.translate(0, r - 0.05, z);
    return g;
  }),
  mat: 'white',
});
const lensOf = (k, N, R = 25) => {
  const q = k.stops[0] / N,
    z = k.iris,
    pupil = ([p, d]) => [p - z, (d / 2) * q];
  return {
    kind: 'thin',
    z,
    R,
    f: k.f,
    // light coming in through the front, and through the thread
    pp: { front: [k.H - z, k.H1 - z, ...pupil(k.E)], back: [k.H1 - z, k.H - z, ...pupil(k.E1)] },
  };
};
const apertures = K =>
  Object.entries(K).map(([m, k]) => ({
    k: 'N' + m,
    n: L('Aperture', 'Diafragma'),
    o: k.stops.map(n => [n, 'f/' + dec(n)]),
    num: 1,
    if: p => p.m === m,
  }));
const byFocal = K => Object.entries(K).sort(([a], [b]) => a - b); // the keys 50 and 50.4 are 50 mm f/2.8 and f/4
const wideOpen = K => Object.fromEntries(Object.entries(K).map(([m, k]) => ['N' + m, k.stops[0]]));

part('nikold', {
  n: L('EL-Nikkor lens, metal barrel', 'Lente EL-Nikkor, barril de metal'),
  fam: 'optics',
  ord: 3.1,
  kw: 'nikon ampliadora enlarger objetivo l39 m39 antiguo vintage old',
  v: { m: byFocal(NIKKOR).map(([m, k]) => [m, k.t.replace(/f\/(.*)/, (_, n) => 'f/' + dec(n))]) },
  P: apertures(NIKKOR),
  d: { m: '50', ...wideOpen(NIKKOR) },
  at: () => ['l39', 'm39'],
  extra: it => {
    const m = it.p.m,
      k = NIKKOR[m],
      N = stopOf(it);
    return [
      ...lensParts('nk' + m, k, N, `EL-Nikkor ${k.t.replace(/f\/(.*)/, (_, n) => 'f/' + dec(n))}, L39`),
      engraved(m, k),
      scaleOf('nk' + m, k, N, { two: 1, h: k.scale[1] - k.scale[0] < 4.5 ? 2.3 : 2.6 }),
      dot('nk' + m, k.dot),
    ];
  },
  opt: it => [lensOf(NIKKOR[it.p.m], stopOf(it))],
});

// ---- Rodenstock and Schneider -----------------------------------------------------
const LENSES = REAL.german;
const BOARD = { w: 110, t: 5, x: 75, r: 31.2 }; // generic lens board of the Ysaron, on two posts
part('german', {
  n: L('Rodenstock or Schneider lens', 'Lente Rodenstock o Schneider'),
  fam: 'optics',
  ord: 3.2,
  kw: 'rodagon comparon ysaron ampliadora enlarger objetivo l39 m39 zebra rayada',
  v: { m: Object.entries(LENSES).map(([m, k]) => [m, k.t.replace(/f\/(.*)/, (_, n) => 'f/' + dec(n)) + (k.v ? `, ${k.v}` : '')]) },
  P: apertures(LENSES),
  d: { m: 'rodagon', ...wideOpen(LENSES) },
  at: it => (it.p.m === 'ysaron' ? [] : ['l39', 'm39']),
  root: it => (it.p.m === 'ysaron' ? 'beam' : undefined),
  extra: it => {
    const m = it.p.m,
      k = LENSES[m],
      N = stopOf(it),
      ys = m === 'ysaron',
      o = lensParts('ge' + m, k, N, `${k.brand} ${k.t.replace(/f\/(.*)/, (_, n) => 'f/' + dec(n))}${ys ? '' : ', L39'}`),
      zf = k.front[0] - k.front[2];
    if (m === 'rodagon' || m === 'zebra') {
      const z = m === 'zebra' ? 19 : 24.2;
      o.push(
        wrapText(
          'ge' + m + 'n',
          22,
          z,
          z + 5,
          [
            ['Rodenstock', -64, 2.4],
            ['Rodagon', -14, 2.4],
            ['1:5,6', 22, 2.4],
            ['f=135mm', 56, 2.4],
          ],
          { down: 1 },
        ),
        scaleOf('ge' + m, k, N, { dec: 1, h: 2.4 }),
        { geo: boxG('gidx' + m, 0.6, 0.3, 2, [0, k.scale[2] + 0.02, k.scale[0] - 1.2]), mat: 'white' },
      );
      // the owner's modern one has a red ring
      if (m === 'rodagon') o.push({ geo: rings('gered', [[23.4, 24, 22.5, 22.5]], 21), mat: '#b3261e' });
    } else if (m === 'comparon')
      o.push(
        nameCone(m, k.front[1] + 0.3, zf + 0.75, 17.9, zf + 0.75, [
          ['Comparon 1:5,6/150', 0, 1.7],
          ['Schneider-Kreuznach', 180, 1.7],
        ]),
        scaleOf('ge' + m, k, N, { h: 2.1, step: 13 }),
        dot('ge' + m, k.dot),
        { ...o.splice(1, 1)[0], name: L('Ring M32.5×0.5 to L39', 'Anillo M32,5×0,5 a L39') },
      );
    else {
      const { w, t, x, r } = BOARD,
        H = it.y || 110;
      o.push(
        nameCone(m, k.front[1] + 0.2, zf + 0.5, k.fi - 0.1, zf + 0.5, [
          ['Rodenstock - Ysaron', 0, 2],
          ['1:4,5   f=210mm', 180, 2],
        ]),
        scaleOf('ge' + m, k, N, { dec: 1, h: 3, step: 12, ink: '#d9c48f' }),
        {
          geo: geo('gtri', () => {
            const g = new THREE.CylinderGeometry(1.3, 1.3, 0.3, 3);
            g.rotateY(Math.PI);
            g.translate(0, 36, 27.2);
            return g;
          }),
          mat: '#d9c48f',
        },
        {
          geo: geo('gboard', () => {
            const s = new THREE.Shape(),
              h = new THREE.Path(),
              a = w / 2;
            s.moveTo(-a, -a);
            s.lineTo(a, -a);
            s.lineTo(a, a);
            s.lineTo(-a, a);
            h.absarc(0, 0, r, 0, 2 * Math.PI, true);
            s.holes.push(h);
            return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 64 });
          }),
          mat: 'dark',
          name: L('Lens board (generic)', 'Portalente (genérico)'),
        },
      );
      for (const s of [-1, 1])
        o.push(
          { geo: boxG(`gside${s}`, x + 9 - w / 2, 18, 14, [(s * (w / 2 + x + 9)) / 2, 0, 2.5]), mat: 'dark' },
          { geo: geo('condpost', () => cyl(5, 1, 0, 32)), mat: 'steel', m: mul(T(s * x, -H, 2.5), new M4().makeScale(1, H + 14, 1)) },
        );
    }
    return o;
  },
  bom: it => (it.p.m === 'ysaron' ? [[`Post Ø10 × ${fmt((it.y || 110) + 14)}`, 2]] : []),
  opt: it => {
    const k = LENSES[it.p.m],
      ys = it.p.m === 'ysaron';
    return [lensOf(k, stopOf(it), ys ? 36 : 26), ...(ys ? [{ kind: 'stop', z: 2.5, r: 30, R: 55 }] : [])];
  },
});
