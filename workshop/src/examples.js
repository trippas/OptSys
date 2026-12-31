// ---- examples ------------------------------------------------------------------
function sceneOf(f, b) {
  S.board = b || { w: 600, d: 450 };
  S.collar = false;
  S.guide = null;
  S.items = [];
  sel = null;
  many = [];
  seq = 1;
  reindex();
  const add = (t, p, h, sk, s, o = {}) => {
    const it = mk(t, p, { s: s || 0, _had: 1, ...o });
    if (h) {
      it.par = h.id;
      it.sk = sk;
    }
    S.items.push(it);
    reindex();
    return it;
  };
  f(add);
  reindex();
  board();
  lastProb = [];
  guideDraw();
  update();
}
const EX = [
  [
    L('Spatial filter and splitter', 'Filtro espacial y divisor'),
    () =>
      sceneOf(add => {
        const y = 110,
          z = -37.5;
        const lc = add('vclamp', {}, null, null, 0, { x: -237.5, y, z, r: 90 });
        add('laser', { bd: 2, wl: 633 }, lc, 'laser');
        const c = add('cage', { std: '30mm', L: 230 }, null, null, 0, { x: -202.5, y, z, r: 90 });
        const fo = add('focus', {}, c, 'eje', 12);
        add('obj', { mag: '10' }, fo, 'seat');
        add('pm', { std: '30mm' }, c, 'eje', 40);
        add('xy', { v: 'pin', pd: 100 }, c, 'eje', 67.55);
        const p1 = add('plate', { std: '30mm' }, c, 'eje', 148.9);
        add('lens', { shape: 'pc', f: 80 }, p1, 'seat');
        add('iris', { d: 12 }, c, 'eje', 170);
        add('pm', { std: '30mm' }, c, 'eje', 190);
        const cu = add('cube', {}, c, 'fin');
        add('insert', { lado: 90, R: 30 }, cu, 'tapa');
        const c2 = add('cage', { std: '30mm', L: 110 }, cu, 'z+');
        add('pm', { std: '30mm' }, c2, 'eje', 12);
        const p2 = add('plate', { std: '30mm' }, c2, 'eje', 76);
        add('lens', { shape: 'pc', f: 80 }, p2, 'seat', 0, { f: true });
        add('screenh', { w: 75 }, null, null, 0, { x: 235.85, y, z, r: -90 });
        add('kmirror', { v: 'flat' }, null, null, 0, { x: 49.026, y, z: 50.974, r: 135 });
        add('screenh', { w: 75 }, null, null, 0, { x: 185.85, y, z: 37.5, r: -90 });
      }),
  ],
  [
    L('OPM32 rod: LED and enlarger lens', 'Barra OPM32: LED y ampliadora'),
    () =>
      sceneOf(add => {
        const b = add('opmbar', { L: 230 }, null, null, 0, { x: -187.5, y: 110, z: 12.5, r: 90 });
        add('opm', { v: 'led', ang: 14, led: 'green' }, b, 'eje', 25);
        const l = add('opm', { v: 'lens' }, b, 'eje', 75);
        add('lens', { shape: 'pc', f: 50 }, l, 'seat');
        const e = add('opm', { v: 'l39' }, b, 'eje', 175);
        add('enl', { f: 80, N: 4 }, e, 'seat');
        add('screenh', { w: 100 }, null, null, 0, { x: 85.85, y: 110, z: 12.5, r: -90 });
      }),
  ],
  [
    L('30 to 60 cage with an enlarger lens', 'Cage 30 a 60 con objetivo de ampliadora'),
    () =>
      sceneOf(add => {
        const c = add('cage', { std: '30mm', L: 130 }, null, null, 0, { x: -225, y: 120, z: 12.5, r: 90 });
        add('src', { mode: 'pt', ang: 9, wl: 589 }, c, 'eje', 12);
        add('pm', { std: '30mm' }, c, 'eje', 37.5);
        const p = add('plate', { std: '30mm' }, c, 'eje', 72);
        add('lens', { shape: 'pc', f: 60 }, p, 'seat');
        const a = add('adapter', { ab: '30mm_60mm' }, c, 'eje', 125);
        const d = add('cage', { std: '60mm', L: 230 }, a, 'sal');
        const q = add('plateq', { std: '60mm' }, d, 'eje', 60);
        const m = add('qma', { v: 'qma_l39' }, q, 'seat');
        add('enl', { f: 80, N: 2.8 }, m, 'seat');
        add('pm', { std: '60mm' }, d, 'eje', 157.5);
        add('det', { w: 30 }, d, 'eje', 160);
      }),
  ],
  // White light -> slit -> 105 mm lens -> reflection grating -> 80 mm lens -> APS-C sensor.
  // From the grating, one arm goes along (5, 2) of the holes and the other along (3, -1): each
  // has two posts on holes, and they are 40.24° apart.
  [
    L('Spectrometer', 'Espectrómetro'),
    () =>
      sceneOf(add => {
        const X = 112.5,
          Z = 12.5,
          G = 600,
          side = 17, // of the grating
          h = 50, // from the rotation stage to the platform
          y = info('rstage').top + h + info('kplat').top + side / 2,
          arm = (i, j) => {
            const d = Math.hypot(i, j);
            // hole: from the grating to the first post; the second is as far again
            return { hole: 25 * d, r: Math.atan2(i, j) / D2R, at: q => ({ x: X - (i / d) * q, y, z: Z - (j / d) * q }) };
          },
          A = arm(5, 2),
          B = arm(3, -1),
          // 550 nm leaves along the second arm: sin i + sin d = λ G, with i - d the angle between the arms
          V = B.r - A.r,
          i = Math.asin((550e-6 * G) / 2 / Math.cos((V / 2) * D2R)) / D2R + V / 2,
          // place of a lens along a cage: its flange
          on = (c, l) => world(c).clone().invert().multiply(world(l)).elements[14];
        // collimator, its thread toward the slit
        const c = add('cage', { std: '30mm', L: 100 }, null, null, 0, { ...A.at(280), r: A.r });
        add('pm', { std: '30mm' }, c, 'eje', 280 - 2 * A.hole);
        const a = add('adapter', { ab: '30mm_60mm' }, c, 'eje', 95),
          c2 = add('cage', { std: '60mm', L: 50 }, a, 'sal'),
          p = add('plateq', { std: '60mm', post: true }, c2, 'eje', 180 - A.hole),
          l = add('nikold', { m: '105', N105: 8 }, add('qma', { v: 'qma_l39' }, p, 'seat'), 'seat'),
          slit = on(c, l) - 90; // flange focal distance of the 105 mm
        add('slit', { w: 0.05 }, c, 'eje', slit - info('slit_30mm').z);
        // a lamp focused on the slit: 0.4 behind it, its cone covers the 0.05 of the slit and the lens at f/8
        add('src', { mode: 'pt', wl: 1, ang: 3.5 }, c, 'eje', slit - 0.4);
        // grating, on the axis of the stage; the clamp holds it from above
        const st = add('rstage', {}, null, null, 0, { x: X, y: 0, z: Z }),
          k = add('kplat', {}, add('poste', {}, st, 'm6', 0, { y: h }), 'punta', 0, { r: A.r + 180 + i - 45 });
        add('grating', { v: 'r', G, a: side, M: 2 }, k, 'tapa', 0, { r: 45 });
        add('bsclamp', {}, k, 'esq', side - info('bsclamp').felt);
        // camera lens, its thread toward the sensor
        const e = add('cage', { std: '60mm', L: 95 }, null, null, 0, { ...B.at(170), r: B.r });
        add('pm', { std: '60mm' }, e, 'eje', 170 - 2 * B.hole);
        const q = add('plateq', { std: '60mm', post: true }, e, 'eje', 170 - B.hole),
          l2 = add('nikold', { m: '80', N80: 5.6 }, add('qma', { v: 'qma_l39' }, q, 'seat'), 'seat');
        add('det', { fmt: 'apsc' }, e, 'eje', on(e, l2) - 70); // 80 - 10: its focus for a far object
      }),
  ],
  // The whole spectrometer: its case with the two arms, and the lamp source joined to the slit, on feet. The rods of the
  // lamp source go from the joiner to the lamp, against the light: `on(q)` turns that into places from its far end.
  [
    L('Spectrometer with its lamp source', 'Espectrómetro con su fuente de luz'),
    () =>
      sceneOf(add => {
        const G = info('case_base'),
          k = add('speccase', { lid: false }, null, null, 0, { x: 235, y: 0, z: -70, r: G.ha - 90 }), // the slit arm along the table
          along = (c, l) => world(c).clone().invert().multiply(world(l)).elements[14],
          lens = (p, k, m) => add('nikold', { m, ['N' + m]: 5.6 }, add('qma', { v: 'bqa_l39' }, p, k), 'seat');
        add('gmount', {}, k, 'red');

        // slit arm: s from the end of its lower rods, 15 past the plate of the slit
        const top = 15,
          c = add('cage', { std: '50mm', L: 121, up: 'part', u0: top, u1: 121 }, k, 'slit'),
          at = q => G.slit + top - q; // from the grating
        add('slit', { std: '50mm', w: 0.1 }, c, 'eje', at(G.slit_s) - info('slit_50mm').z);
        for (const q of [G.m1, G.m0]) add('pm', { std: '50mm' }, c, 'eje', at(q));
        for (const q of [G.b1, G.b0]) add('baffle', { std: '50mm' }, c, 'eje', at(q));
        const p = add('plateb', { std: '50mm' }, c, 'eje', 100),
          l = lens(p, 'seat', '105');
        p.s += at(G.slit_s) + 89.82 - along(c, l); // its flange focal distance

        // camera arm: s from 53 to the outer face of the plate of the camera
        const e = add('cage', { std: '50mm', L: G.cam - 53 }, k, 'cam');
        for (const q of [G.c0, G.c1]) add('pm', { std: '50mm' }, e, 'eje', q - 53);
        lens(add('plateb', { std: '50mm' }, e, 'eje', 87.8 - 53), 'back', '105');
        add('a6600', {}, add('plateb', { std: '50mm' }, e, 'eje', G.cam - 5 - 53), 'seat');

        // lamp source: four rods up to the iris, then only the lower ones
        const R = 25,
          lamp = 25.5, // the filament
          col = lamp + 26.7 - info('lampcol').rim, // the front focus of the collector is 26.7 before its flat side
          iris = col + 24,
          focus = col + 137, // plate of the lens that focuses; the slit is at its focus
          end = focus + 37.8 - info('joiner_50mm').L / 2, // where the joiner starts: the rods go on to its middle
          mir = lamp - R + (R - Math.sqrt(R * R - 17.975 ** 2)) + info('lampmir').rim, // its centre on the filament
          j = add('joiner', { std: '50mm' }, c, 'eje', 0, { f: true }),
          d = add('cage', { std: '50mm', L: end, up: 'part', u0: end - iris - 5, u1: end }, j, 'sal'),
          on = (t, p, q, o = {}) => add(t, p, d, 'eje', end - q, { f: true, ...o }),
          stand = q => add('foot', {}, on('pm', { std: '50mm' }, q), 'pie');
        on('lampmir', { R }, mir, { f: false });
        on('lamp', { pts: '3h' }, lamp, { a: 90 }); // on the two rods of one side: the filament is upright, as the slit
        on('lampcol', {}, col);
        stand(col + 12);
        on('lampiris', { d: 10 }, iris);
        on('fcradle', { at: '45', kind: 'lp', cut: 500, mirrors: true }, iris + 38);
        stand(iris + 78);
        const f = on('plateb', { std: '50mm' }, focus),
          m = lens(f, 'back', '80'),
          slit = world(S.items.find(i => i.t === 'slit')).clone().multiply(T(0, 0, info('slit_50mm').z)).elements,
          w = world(m).elements;
        j.s += Math.hypot(w[12] - slit[12], w[14] - slit[14]) - 70.13; // its flange focal distance
      }, { w: 700, d: 400 }),
  ],
  [L('Empty bench', 'Mesa vacía'), () => sceneOf(() => {})],
];
