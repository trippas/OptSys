const MIRROR_SHAPES = ['rect', 'square', 'round'];
const mirrorTurn = it => (it.p.lado === 'd' ? 135 : 225) * D2R;
part('mirror', {
  n: L('90° kinematic mirror', 'Espejo 90° cinemático'),
  fam: 'mirrors',
  ord: 1,
  kw: 'espejo right angle mirror',
  std: '30mm',
  v: {
    v: [
      ['rect', '30 × 42'],
      ['square', '30 × 30'],
      ['round', 'Ø25,4'],
    ],
  },
  cat: each(MIRROR_SHAPES, v => [
    'mirror_30mm_' + v,
    {
      scad: 'parts/mirror_mounts/mirror_mount_right_angle.scad',
      defs: { optic_shape: v },
      info: { l: 'o_l', w: 'o_w', t: 'optic_t' },
      mat: { plate: 'second', block: 'third', knob: 'dark' },
    },
  ]),
  P: [
    {
      k: 'lado',
      n: L('Output', 'Salida'),
      o: [
        ['i', L('Left', 'Izquierda')],
        ['d', L('Right', 'Derecha')],
      ],
    },
    { k: 'tx', n: L('Pan', 'Giro'), u: '°', r: [-2, 2, 0.05] },
    { k: 'ty', n: L('Tilt', 'Cabeceo'), u: '°', r: [-2, 2, 0.05] },
    PF.post,
  ],
  d: { v: 'rect', lado: 'd', tx: 0, ty: 0, post: true },
  at: () => ['end:30mm', 'ptop'],
  root: 'beam',
  off: () => T(0, 0, 24.2),
  parts: it => ['mirror_30mm_' + it.p.v],
  pose: it => [RY(mirrorTurn(it))],
  extra: it => {
    const I = info('mirror_30mm_' + it.p.v),
      round = it.p.v === 'round';
    return [
      {
        geo: round ? discZ('mr1', 25.4, 1, -1) : boxG('mr' + it.p.v, I.l, I.w, I.t, [0, 0, -0.5]),
        mat: 'mirror',
        m: RY(mirrorTurn(it)),
        name: L('First surface mirror', 'Espejo de primera superficie') + (round ? ' Ø25,4' : ` ${I.l} × ${I.w}`),
      },
    ];
  },
  post: it => (it.p.post || onTop(it) ? [16 * Math.sin(mirrorTurn(it)), -26, 16 * Math.cos(mirrorTurn(it))] : null),
  opt: it => {
    const I = info('mirror_30mm_' + it.p.v);
    return [
      {
        kind: 'mirror',
        m: mul(RY(mirrorTurn(it)), RY(it.p.tx * D2R), RX(it.p.ty * D2R)),
        hw: I.l / 2,
        hh: I.w / 2,
        round: it.p.v === 'round',
      },
    ];
  },
  sk: it => [
    port('sal', '30mm', mul(RY((it.p.lado === 'd' ? 90 : -90) * D2R), T(0, 0, 32.2)), 8, L('Output', 'Salida')),
    ...(it.par && !onTop(it) ? [] : [port('ent', '30mm', mul(RY(Math.PI), T(0, 0, 32.2)), 8, L('Input', 'Entrada'))]),
  ],
});
