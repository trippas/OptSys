// Real enlarger lenses with metal barrels: the EL-Nikkor before the N series, and
// Rodenstock and Schneider lenses. Bought, not printed. Sources: workshop/README.md.
//
// z = 0 is the flange, +Z the front.
//   H, H1: front and rear principal points; E, E1: entrance and exit pupils, [z, Ø wide open]
//   front, rear: [z of the vertex, radius, sagitta] of the glass
//   rim: [z, radius] of the front edge, fi: inner radius at it; thr: length of the L39 thread
//   tail: [radius, z] of the rear end; waist: [radius, z] where the body is narrower behind z
//   rings: black and chrome rings of the barrel (rings() in src/shapes.js)
//   scale: [z0, z1, r] of the aperture numbers, dot: [z, r] of their index

const BLACK = '#232427',
  CHROME = '#c9ccd0',
  stopOf = it => it.p['N' + it.p.m],
  dec = n => L(String(n), String(n).replace('.', ','));

// From Nikon's leaflet 8230-01 (EL-Nikkor Lenses): every optical number is dimensioned
// there; heights and diameters of the rings without a dimension are measured on it.
// In the leaflet's 50 mm f/2.8 the front focus and the length of the glass are swapped:
// 31.2 is the front focus (52.1 - 20.9) and 33.9 the length.
const NIKKOR = {
  50: {
    t: '50 mm f/2.8',
    f: 52.1,
    stops: [2.8, 4, 5.6, 8, 11, 16],
    H: 2.4,
    H1: 7.3,
    E: [2, 18.5],
    E1: [9.2, 19.2],
    iris: 6.5,
    front: [23.3, 13.5, 3],
    rear: [-10.6, 10, 3.1],
    rim: [27.7, 21],
    fi: 20,
    thr: 4.8,
    tail: [17, -11.8],
    black: [
      [22.2, 26.6, 23.25, 23.25, 'grip'],
      [15.5, 22.1, 22, 22],
      [12.1, 15.5, 23.3, 22.4],
      [6.5, 11.4, 23.75, 23.75, 'knurl'],
      [5.4, 6.5, 22.6, 22.6],
      [0, 5.4, 22.8, 23.1],
    ],
    scale: [16.4, 21.2, 22],
    dot: [13.8, 22.8],
  },
  50.4: {
    t: '50 mm f/4',
    f: 51.6,
    stops: [4, 5.6, 8, 11, 16],
    H: 9.1,
    H1: 7.6,
    E: [4.6, 12.9],
    E1: [13.7, 12],
    iris: 5.3,
    front: [14.6, 7, 1.2],
    rear: [-1.7, 6.2, 0.6],
    rim: [23.5, 18],
    fi: 17,
    thr: 3.6,
    tail: [18.8, -4.5],
    black: [
      [20, 21.4, 21.3, 18.6],
      [14.6, 19.9, 22.25, 22.25, 'grip'],
      [7.6, 14.4, 21, 21],
      [5, 7.5, 21, 21],
      [1.2, 4.6, 21.5, 21.5, 'knurl'],
      [0, 1.2, 20.7, 20.9],
    ],
    scale: [8.6, 13.4, 21],
    dot: [6.2, 21],
  },
  63: {
    t: '63 mm f/3.5',
    f: 63,
    stops: [3.5, 4, 5.6, 8, 11, 16],
    H: 2.5,
    H1: 8,
    E: [-0.1, 18.1],
    E1: [8.2, 18.2],
    iris: 5.4,
    front: [25.7, 15.6, 3.7],
    rear: [-14.2, 12.6, 4.7],
    rim: [28.6, 21],
    fi: 20,
    thr: 5.7,
    tail: [17, -14.9],
    black: [
      [22, 26.6, 23.25, 23.25, 'grip'],
      [15.6, 21.8, 22.2, 22.2],
      [12.2, 15.6, 23.4, 22.6],
      [6.1, 11.5, 23.75, 23.75, 'knurl'],
      [5, 6.1, 22.7, 22.7],
      [0, 5, 22.9, 23.2],
    ],
    scale: [16.4, 21, 22.2],
    dot: [13.9, 22.9],
  },
  75: {
    t: '75 mm f/4',
    f: 75,
    stops: [4, 5.6, 8, 11, 16, 22, 32, 45],
    H: 14.7,
    H1: 12,
    E: [9.9, 18.8],
    E1: [8.1, 17.9],
    iris: 9.6,
    front: [21.8, 9.75, 2.3],
    rear: [-1.1, 8.75, 1.4],
    rim: [28, 18],
    fi: 17,
    thr: 3.2,
    tail: [18.8, -4],
    black: [
      [24.5, 25.9, 21.3, 18.5],
      [19.3, 24.4, 22.25, 22.25, 'grip'],
      [11.8, 19, 21.1, 21.1],
      [9.2, 11.8, 21.1, 21.1],
      [2.2, 8.5, 21.5, 21.5, 'knurl'],
      [0, 2.2, 21, 21.2],
    ],
    scale: [13, 17.8, 21.1],
    dot: [10.5, 21.1],
  },
  80: {
    t: '80 mm f/5.6',
    f: 80,
    stops: [5.6, 8, 11, 16, 22, 32, 45],
    H: 11.3,
    H1: 10,
    E: [10.7, 14.3],
    E1: [9.9, 14.3],
    iris: 9.7,
    front: [22.7, 9.5, 2.7],
    rear: [-3.3, 9.9, 1.9],
    rim: [29, 18],
    fi: 17,
    thr: 3.9,
    tail: [15.7, -5.5],
    black: [
      [25.3, 26.5, 21.5, 19],
      [22.7, 25.3, 22.25, 22.25, 'grip'],
      [20.2, 22.6, 21.2, 21.2],
      [13, 20.1, 21.3, 21.3],
    ],
    chrome: [
      [10.1, 13, 21.3, 21.3],
      [6.7, 9.5, 21.8, 21.8, 'knurl'],
      [4, 6.5, 22, 21.7],
      [0.8, 3.6, 22, 22],
      [0, 0.8, 21.4, 22],
    ],
    scale: [14, 18.8, 21.3],
    dot: [11.5, 21.3],
  },
  105: {
    t: '105 mm f/5.6',
    f: 105,
    stops: [5.6, 8, 11, 16, 22, 32, 45],
    H: 16.7,
    H1: 15,
    E: [15.8, 18.8],
    E1: [14.7, 18.8],
    iris: 15.8,
    front: [31.6, 12.5, 3.9],
    rear: [-2.5, 13, 3],
    rim: [35.5, 18],
    fi: 17,
    thr: 3.9,
    tail: [15.7, -3.2],
    black: [
      [30.6, 33, 22.4, 19.5],
      [27, 30.6, 22.4, 22.4],
      [25, 26.5, 24, 22.4],
      [19, 24.8, 24, 24, 'grip'],
      [13.9, 18.4, 22.6, 22.6],
    ],
    chrome: [
      [11.6, 13.9, 22.6, 22.6],
      [8, 11.3, 23, 23, 'knurl'],
      [4.6, 7.5, 23.1, 22.8],
      [0.8, 4.2, 23.1, 23.1],
      [0, 0.8, 22.4, 23.1],
    ],
    scale: [14.2, 18.2, 22.6],
    dot: [12.7, 22.6],
  },
  135: {
    t: '135 mm f/5.6',
    f: 135,
    stops: [5.6, 8, 11, 16, 22, 32, 45],
    H: 14.2,
    H1: 12,
    E: [13.5, 24.1],
    E1: [12, 24.1],
    iris: 13.7,
    front: [33.4, 16.5, 4.7],
    rear: [-10, 17, 4.9],
    rim: [36.9, 22.5],
    fi: 21.3,
    thr: 6.6,
    tail: [18.8, -10.3],
    black: [
      [32, 34.3, 26.7, 23.6],
      [28.4, 32, 26.7, 26.7],
      [26.4, 28, 28.3, 27],
      [19.5, 26.1, 28.5, 28.5, 'grip'],
      [13.5, 18.6, 27.2, 27.2],
    ],
    chrome: [
      [10.5, 13.5, 27.4, 27.4],
      [7.8, 10.2, 27.7, 27.7, 'knurl'],
      [1.8, 6.8, 27.7, 27.5],
      [1, 1.8, 27, 27.7],
      [0, 1, 23, 23],
    ],
    scale: [13.8, 18.2, 27.2],
    dot: [12, 27.4],
  },
};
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
// Rodagon 135 mm f/5.6. Rodenstock's table: flange focal distance 128, length 45.5, Ø50,
//   14.5 behind the flange. HH' = -2.45 from a list of scan lenses. Pupils taken at the
//   principal points (symmetrical lens). Rings and glass measured on photos.
// Comparon 150 mm f/5.6. Schneider's leaflet of 1983: f 150.1, HH' 0.9, back focus 131.3,
//   flange focal distance 143.1, length 35.5 (12.7 behind the flange), Ø52, thread
//   M32.5x0.5: here with a ring to L39, its flange 3 mm in front (generic).
//   Pupils estimated from the place of the iris in the section of the leaflet.
// Ysaron 210 mm f/4.5. Only length 77 and Ø79 (measured by a shop); rings measured on its
//   photos. Principal points and pupils estimated by scaling other 4-element lenses.
const RODAGON = {
  f: 135,
  stops: [5.6, 8, 11, 16, 22, 32],
  H: 4.55,
  H1: 7,
  E: [4.55, 24.1],
  E1: [7, 24.1],
  iris: 5.8,
  front: [21, 13.5, 3.5],
  rear: [-13, 13.5, 3],
  rim: [31, 22],
  fi: 20.2,
  thr: 5,
  tail: [18.2, -14.5],
  coat: '#6b4226',
};
const LENSES = {
  rodagon: {
    ...RODAGON,
    t: 'Rodagon 135 mm f/5.6',
    brand: 'Rodenstock',
    nb: 5,
    black: [
      [0, 1, 23.4, 24],
      [1, 14, 24, 24.3],
      [14.3, 22.6, 25, 25, 'ribs'],
      [22.6, 23.4, 24.6, 23.6],
    ],
    scale: [7.4, 11.4, 24.25],
  },
  zebra: {
    ...RODAGON,
    t: 'Rodagon 135 mm f/5.6',
    v: L('zebra', 'rayada'),
    white: 1,
    brand: 'Rodenstock',
    nb: 16,
    black: [
      [0, 1, 23.4, 24.2],
      [1, 9.4, 24.2, 24.2],
      [9.8, 15.8, 25, 25, 'zebra'],
      [15.8, 17.6, 24, 22.6],
    ],
    chrome: [[10.1, 15.5, 25, 25, 'zebra2']],
    scale: [3.2, 7.2, 24.2],
  },
  comparon: {
    t: 'Comparon 150 mm f/5.6',
    brand: 'Schneider',
    f: 150.1,
    stops: [5.6, 8, 11, 16, 22, 32, 45],
    H: 10.9,
    H1: 10,
    E: [6.3, 26.8],
    E1: [5.5, 26],
    iris: 6,
    front: [15.5, 14.2, 1.8],
    rear: [-8.8, 13.2, 1.8],
    rim: [25.8, 24.8],
    fi: 24,
    waist: [19, 8],
    cone: [
      [18, 19.5],
      [18, 14.4],
    ],
    thr: 4,
    tail: [15.5, -9.7],
    coat: '#5a3d20',
    black: [
      [3.2, 5.2, 21, 25.6],
      [5.2, 14.2, 26, 26],
      [14.4, 19, 25.8, 25.8],
      [19, 25.2, 25.9, 25.9, 'ribs'],
    ],
    chrome: [[0, 3, 21.5, 21.5]],
    scale: [14.8, 18.6, 25.8],
    dot: [13, 26],
  },
  ysaron: {
    t: 'Ysaron 210 mm f/4.5',
    white: 1,
    brand: 'Rodenstock',
    f: 210,
    stops: [4.5, 5.6, 8, 11, 16, 22, 32],
    H: 52,
    H1: 48.5,
    E: [42.1, 46.7],
    E1: [39, 44.6],
    iris: 40,
    nb: 16,
    front: [62, 23.6, 3.4],
    rear: [21, 22, 2],
    rim: [73, 28.4],
    fi: 27.3,
    tail: [31, -4],
    coat: '#4b3b78',
    black: [
      [-4, 0, 39.5, 39.5],
      [0, 25, 31, 31],
      [25, 26, 35.4, 36],
      [26, 28.8, 36, 36],
      [28.8, 42.6, 35, 35],
      [43, 50, 35.4, 35.4, 'zebra'],
      [50, 52, 32, 29.4],
      [52, 58, 29.2, 29.2],
    ],
    chrome: [[43.4, 49.6, 35.4, 35.4, 'zebra2']],
    scale: [30.5, 37, 35],
  },
};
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
