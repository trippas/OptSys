// ---- examples ------------------------------------------------------------------
function sceneOf(f, b) {
  S.board = b || { w: 600, d: 450 };
  S.collar = false;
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
        add('opm', { v: 'led', ang: 14, wl: 532 }, b, 'eje', 25);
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
  [L('Empty bench', 'Mesa vacía'), () => sceneOf(() => {})],
];
