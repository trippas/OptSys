// Optics, sources and screens. None is printed: generic pieces drawn here.
part('lens', {
  n: L('Lens', 'Lente'),
  fam: 'optics',
  ord: 1,
  P: [
    {
      k: 'shape',
      n: L('Shape', 'Forma'),
      o: [
        ['pc', L('Plano-convex', 'Plano-convexa')],
        ['bc', L('Biconvex', 'Biconvexa')],
        ['pv', L('Plano-concave', 'Plano-cóncava')],
        ['bv', L('Biconcave', 'Bicóncava')],
      ],
    },
    PF.f,
    {
      k: 'model',
      n: L('Tracing', 'Trazado'),
      o: [
        ['real', 'Real (BK7)'],
        ['ideal', 'Ideal'],
      ],
    },
  ],
  d: { shape: 'pc', f: 100, model: 'real' },
  at: () => ['lens'],
  swap: 1,
  flip: 1,
  extra: it => {
    const D = lensD(it),
      kind = TYPES.lens.P[0].o.find(o => o[0] === it.p.shape)[1].toLowerCase();
    return [
      {
        geo: lensGeo(lensSpec(it.p, D)),
        mat: 'glass',
        name: L(`${kind[0].toUpperCase() + kind.slice(1)} lens`, `Lente ${kind}`) + ` Ø${fmt(D)}, f ${LENSF(it.p) < 0 ? '−' : ''}${it.p.f}`,
      },
    ];
  },
  opt: it => lensOpt(it, lensD(it)),
});

const OBJ = {
  4: { f: 31, na: 0.1, c: '#c43a2d' },
  10: { f: 16, na: 0.25, c: '#e2b93a' },
  20: { f: 8.5, na: 0.4, c: '#4d9a4a' },
  40: { f: 4.4, na: 0.65, c: '#3f7fc4' },
};
part('obj', {
  n: L('RMS objective', 'Objetivo RMS'),
  fam: 'optics',
  ord: 2,
  kw: 'microscopio microscope objective',
  v: { mag: Object.keys(OBJ).map(m => [m, m + 'x']) },
  P: [],
  d: { mag: '10' },
  at: () => ['rms'],
  len: 38,
  extra: it => {
    const e = it.p.mag === '40' ? 42 : 38;
    return [
      {
        geo: latheZ('obj' + it.p.mag, [
          [7, -4.5],
          [10, -4.5],
          [10, 0],
          [12, 0],
          [12, 14],
          [11.2, 15],
          [11.2, 17],
          [12, 18],
          [12, 26],
          [10, 31],
          [9, 31],
          [5.5, e],
          [3.4, e],
          [5, 20],
          [7, 10],
          [7, -4.5],
        ]),
        mat: 'brass',
        name: L(`${it.p.mag}x objective, RMS thread`, `Objetivo ${it.p.mag}x, rosca RMS`),
      },
      {
        geo: latheZ('objb' + it.p.mag, [
          [12.05, 19.5],
          [12.1, 19.6],
          [12.1, 22],
          [12.05, 22.1],
        ]),
        mat: OBJ[it.p.mag].c,
      },
    ];
  },
  opt: it => {
    const { f, na } = OBJ[it.p.mag];
    return [{ kind: 'thin', z: 45 - f, r: Math.min(6.5, f * na * 1.02), f, R: 11 }];
  },
});

part('enl', {
  n: L('Enlarger lens', 'Lente de ampliadora'),
  fam: 'optics',
  ord: 3,
  kw: 'nikkor ampliadora enlarger',
  v: {
    th: [
      ['l39', 'L39'],
      ['m39', 'M39×1'],
    ],
  },
  P: [
    { k: 'f', n: 'Focal', o: [50, 75, 80, 105].map(f => [f, f + ' mm']), num: 1 },
    {
      k: 'N',
      n: L('Aperture', 'Diafragma'),
      o: [2.8, 4, 5.6, 8, 11].map(n => [n, 'f/' + L(String(n), String(n).replace('.', ','))]),
      num: 1,
    },
  ],
  d: { th: 'l39', f: 50, N: 4 },
  at: it => [it.p.th],
  len: 29,
  extra: it => [
    {
      geo: latheZ('enl', [
        [17, -4],
        [19.3, -4],
        [19.3, 0],
        [22, 0],
        [22, 7],
        [21, 8],
        [21, 18],
        [23, 19],
        [23, 26],
        [20, 29],
        [14, 29],
        [13, 24],
        [17, -4],
      ]),
      mat: 'blackox',
      name: L(`${it.p.f} mm enlarger lens, `, `Lente de ampliadora ${it.p.f} mm, `) + (it.p.th === 'l39' ? 'L39' : 'M39×1'),
    },
    { geo: geo('enlg', () => discZ('enlg0', 26, 1.5, 22)), mat: 'glass' },
  ],
  opt: it => [{ kind: 'thin', z: 12, r: Math.min(13, it.p.f / it.p.N / 2), f: it.p.f, R: 21 }],
});

part('objm', {
  n: L('M25 objective', 'Objetivo M25'),
  fam: 'optics',
  ord: 4,
  kw: 'microscopio microscope',
  P: [{ k: 'f', n: 'Focal', u: 'mm', r: [4, 60, 1] }],
  d: { f: 20 },
  at: () => ['m25'],
  len: 40,
  extra: () => [
    {
      geo: latheZ('objm', [
        [8, -4],
        [12.3, -4],
        [12.3, 0],
        [15, 0],
        [15, 22],
        [13, 30],
        [6, 40],
        [4, 40],
        [8, 20],
        [8, -4],
      ]),
      mat: 'blackox',
      name: L('M25×0.75 objective', 'Objetivo M25×0,75'),
    },
  ],
  opt: it => [{ kind: 'thin', z: Math.min(38, Math.max(2, 45 - it.p.f)), r: 5, f: it.p.f, R: 14 }],
});

part('laser', {
  n: L('Ø15 laser module', 'Módulo láser Ø15'),
  fam: 'optics',
  ord: 5,
  kw: 'diodo diode laser',
  P: [PF.wl, { k: 'bd', n: L('Beam', 'Haz'), u: 'mm', r: [0.5, 10, 0.5] }],
  d: { wl: 650, bd: 2 },
  at: () => ['cyl15'],
  flip: 1,
  off: () => T(0, 0, 20),
  extra: () => [
    {
      geo: latheZ('laser', [
        [2.5, -4],
        [2.5, 0],
        [6.5, 0],
        [7.5, -1],
        [7.5, -58],
        [3, -58],
        [2.5, -64],
        [0, -64],
      ]),
      mat: 'brass',
      name: L('Ø15 laser module, class 2', 'Módulo láser Ø15, clase 2'),
    },
  ],
  opt: it => [RAYSRC(it.p, { z: 0.2, mode: 'col', d: it.p.bd })],
});

part('cam', {
  n: L('C-mount camera', 'Cámara C-mount'),
  fam: 'optics',
  ord: 6,
  P: [],
  d: {},
  at: () => ['cmount'],
  len: 36.5,
  extra: () => [
    {
      geo: geo('cam', () => merge([boxG('camb', 29, 29, 30, [0, 0, 21.5]).clone(), discZ('camr', 28, 6.5, 0).clone()])),
      mat: '#b8332e',
      name: L('C-mount camera', 'Cámara C-mount'),
    },
  ],
  opt: () => [{ kind: 'screen', z: 17.526, hw: 3.2, hh: 2.4 }],
  screen: 1,
});

part('src', {
  n: L('Virtual light source', 'Fuente de luz virtual'),
  fam: 'optics',
  ord: 7,
  kw: 'laser luz light fuente rayos rays',
  P: [
    {
      k: 'mode',
      n: L('Beam', 'Haz'),
      o: [
        ['col', L('Collimated', 'Colimado')],
        ['pt', L('Point', 'Puntual')],
      ],
    },
    PF.wlw,
    { k: 'aim', n: L('Fill the first lens', 'Llenar la primera lente'), b: 1 },
    { k: 'bd', n: L('Diameter', 'Diámetro'), u: 'mm', r: [0.5, 60, 0.5], if: p => p.mode === 'col' && !p.aim },
    { k: 'ang', n: L('Half angle', 'Semiángulo'), u: '°', r: [0.5, 40, 0.5], if: p => p.mode === 'pt' && !p.aim },
    // points of an object, or directions of a far one
    {
      k: 'pts',
      n: L('Object', 'Objeto'),
      o: [
        ['1', L('On the axis', 'En el eje')],
        ['3v', L('3 points, vertical', '3 puntos, vertical')],
        ['3h', L('3 points, horizontal', '3 puntos, horizontal')],
        ['5', L('5 points, cross', '5 puntos, en cruz')],
      ],
    },
    { k: 'oh', n: L('Size of the object', 'Tamaño del objeto'), u: 'mm', r: [0.1, 200, 0.1], if: p => p.mode === 'pt' && p.pts !== '1' },
    { k: 'fa', n: L('Field, to each side', 'Campo, a cada lado'), u: '°', r: [0.1, 40, 0.1], if: p => p.mode === 'col' && p.pts !== '1' },
  ],
  d: { mode: 'col', wl: 633, bd: 12, ang: 8, aim: false, pts: '1', oh: 10, fa: 5 },
  at: () => [...ALL_CAGES, 'opm'],
  root: 'beam',
  thin: 1,
  virt: 1,
  extra: () => [
    { geo: geo('src', () => new THREE.TorusGeometry(7, 0.7, 10, 40)), mat: '#ffb000', glow: 1 },
    {
      geo: geo('srca', () => {
        const g = new THREE.ConeGeometry(2.4, 6, 20);
        g.rotateX(Math.PI / 2);
        g.translate(0, 0, 5);
        return g;
      }),
      mat: '#ffb000',
      glow: 1,
    },
  ],
  opt: it => {
    const { mode, bd, ang, aim, pts, oh, fa } = it.p;
    return [RAYSRC(it.p, { z: 0, mode, d: bd, ang, aim, pts, size: mode === 'pt' ? oh / 2 : fa })];
  },
});

const detSize = p => (p.fmt === 'apsc' ? [23.5, 15.6] : [p.w, p.w]);
part('det', {
  n: L('Virtual screen', 'Pantalla virtual'),
  fam: 'optics',
  ord: 8,
  kw: 'pantalla screen detector',
  P: [
    {
      k: 'fmt',
      n: L('Format', 'Formato'),
      o: [
        ['sq', L('Square', 'Cuadrada')],
        ['apsc', L('APS-C sensor, 23.5 × 15.6', 'Sensor APS-C, 23,5 × 15,6')],
      ],
    },
    { k: 'w', n: L('Side', 'Lado'), u: 'mm', r: [5, 120, 1], if: p => p.fmt === 'sq' },
  ],
  d: { fmt: 'sq', w: 24 },
  at: () => [...ALL_CAGES, 'opm'],
  root: 'beam',
  thin: 1,
  virt: 1,
  extra: it => {
    const [w, h] = detSize(it.p);
    return [{ geo: boxG(`det${w},${h}`, w, h, 0.4, [0, 0, 0]), mat: 'glass', tint: '#ffffff' }];
  },
  opt: it => {
    const [w, h] = detSize(it.p);
    return [{ kind: 'screen', z: 0, hw: w / 2, hh: h / 2, two: 1 }];
  },
  screen: 1,
});

part('bscube', {
  n: L('Beamsplitter cube', 'Cubo divisor'),
  fam: 'mirrors',
  ord: 4,
  kw: 'prisma prism beamsplitter divisor',
  P: [
    { k: 'a', n: L('Side', 'Lado'), u: 'mm', r: [10, 50, 1] },
    { k: 'R', n: L('Reflection', 'Reflexión'), u: '%', r: [0, 100, 1] },
    {
      k: 'ang',
      n: 'Diagonal',
      o: [
        [45, '45°'],
        [135, '135°'],
      ],
      num: 1,
    },
  ],
  d: { a: 25, R: 50, ang: 45 },
  at: () => ['plat'],
  off: it => T(0, it.p.a / 2, 0),
  yaw: 1,
  extra: it => [
    {
      geo: boxG('bs' + it.p.a, it.p.a, it.p.a, it.p.a, [0, 0, 0]),
      mat: 'glass',
      name: L(`${it.p.a} mm beamsplitter cube`, `Cubo divisor de ${it.p.a} mm`),
    },
    {
      geo: geo('bsd' + it.p.a, () => new THREE.PlaneGeometry(it.p.a * Math.SQRT2, it.p.a)),
      mat: 'glass',
      m: RY(it.p.ang * D2R),
      tint: '#ffb27a',
    },
  ],
  opt: it => [{ kind: 'split', m: RY(it.p.ang * D2R), hw: it.p.a * 0.7, hh: it.p.a / 2, R: it.p.R / 100 }],
});

// The prism of 3LCD projectors: four prisms glued with two crossed dichroic coatings. It joins
// red, green and blue in one beam or, the other way round, splits white light. No refraction at
// its faces, as in the cube above.
part('xcube', {
  n: L('X prism (3LCD)', 'Prisma en X (3LCD)'),
  fam: 'mirrors',
  ord: 5,
  kw: 'x-cube dichroic dicroico combiner projector proyector cubo cube prism rgb',
  P: [
    { k: 'a', n: L('Side', 'Lado'), u: 'mm', r: [10, 60, 1] },
    { k: 'h', n: L('Height', 'Altura'), u: 'mm', r: [10, 60, 1] },
  ],
  d: { a: 25, h: 25 },
  at: () => ['plat'],
  off: it => T(0, it.p.h / 2, 0),
  yaw: 1,
  extra: it => {
    const { a, h } = it.p,
      coat = geo(`xcd${a},${h}`, () => new THREE.PlaneGeometry(a * Math.SQRT2, h));
    return [
      { geo: boxG(`xc${a},${h}`, a, h, a, [0, 0, 0]), mat: 'glass', name: L(`X prism ${a} × ${a} × ${h}`, `Prisma en X ${a} × ${a} × ${h}`) },
      { geo: coat, mat: 'glass', m: RY(45 * D2R), tint: '#5a86ff' },
      { geo: coat, mat: 'glass', m: RY(135 * D2R), tint: '#ff6a4d' },
    ];
  },
  // light along +Z: blue goes to -X, red to +X, green goes on. One coating is 0.01 aside: a ray
  // through the crossing line would meet both at once and miss the second.
  opt: it => {
    const s = { kind: 'split', hw: it.p.a * 0.7, hh: it.p.h / 2 };
    return [
      { ...s, m: RY(45 * D2R), band: [0, 505] },
      { ...s, m: mul(T(0, 0, 0.01), RY(135 * D2R)), band: [595, 1e4] },
    ];
  },
});

// Lines vertical, so the colours open to the sides. Transmission: also in place of a lens.
const inSeat = it => sockOf(it)?.kind === 'lens',
  RAINBOW = {
    k: 'rainbow',
    w: 256,
    h: 32,
    draw: g => {
      const c = g.createLinearGradient(0, 0, 256, 0);
      for (let i = 0; i <= 12; i++) c.addColorStop(i / 12, `hsl(${280 - 50 * i} 75% 72%)`);
      g.fillStyle = c;
      g.fillRect(0, 0, 256, 32);
    },
  };
part('grating', {
  n: L('Diffraction grating', 'Red de difracción'),
  fam: 'mirrors',
  ord: 6,
  kw: 'grating spectrum espectro rejilla espectrometro spectrometer',
  v: {
    v: [
      ['t', L('Transmission', 'Transmisión')],
      ['r', L('Reflection', 'Reflexión')],
    ],
  },
  P: [
    { k: 'G', n: L('Lines', 'Líneas'), u: '/mm', r: [50, 2400, 10] },
    { k: 'a', n: L('Side', 'Lado'), u: 'mm', r: [5, 50, 0.5], if: (p, it) => !inSeat(it) }, // in a lens seat it is as large as the lens
    {
      k: 'M',
      n: L('Orders', 'Órdenes'),
      o: [
        [1, '0, ±1'],
        [2, L('up to ±2', 'hasta ±2')],
        [3, L('up to ±3', 'hasta ±3')],
      ],
      num: 1,
    },
  ],
  d: { v: 't', G: 600, a: 25, M: 1 },
  at: it => (it.p.v === 't' ? ['plat', 'lens'] : ['plat']),
  swap: 1,
  // on a platform it turns about its lines
  off: (it, sk) => (sk.kind === 'plat' ? T(0, it.p.a / 2, it.p.v === 't' ? -1.5 : 0) : T(0, 0, 0)),
  yaw: 1,
  extra: it => {
    const D = inSeat(it) ? lensD(it) : 0,
      a = it.p.a,
      t = it.p.v === 't',
      name =
        L(t ? 'Transmission grating' : 'Reflection grating', t ? 'Red de transmisión' : 'Red de reflexión') +
        ` ${it.p.G}/mm, ${D ? 'Ø' + fmt(D) : `${fmt(a)} × ${fmt(a)}`}`;
    return [
      { geo: D ? discZ('grd' + D, D, 3) : t ? boxG('grt' + a, a, a, 3, [0, 0, 1.5]) : boxG('grr' + a, a, a, 6, [0, 0, -3.02]), mat: 'glass', name },
      {
        geo: geo(D ? 'grfd' + D : 'grf' + a, () => (D ? new THREE.CircleGeometry(D / 2, 48) : new THREE.PlaneGeometry(a, a))),
        mat: t ? 'glass' : 'mirror',
        m: T(0, 0, t ? 1.5 : 0),
        tex: { ...RAINBOW, k: 'rainbow' + it.p.v },
      },
    ];
  },
  opt: it => {
    const r = (inSeat(it) ? lensD(it) : it.p.a) / 2,
      t = it.p.v === 't';
    return [{ kind: 'grating', z: t ? 1.5 : 0, G: it.p.G, M: it.p.M, refl: !t, hw: r, hh: r, round: inSeat(it) }];
  },
});
