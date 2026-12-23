// On the two lower rods of a cage, or straight on a post. On each cage, a filter
// that reaches past the axis.
const FILTERS = { '30mm': [23, 29], '50mm': [40, 45], '60mm': [50, 55], '70mm': [60, 65], '100mm': [70, 80] };
part('filter', {
  n: L('Slot filter holder', 'Porta-filtro de ranura'),
  fam: 'plates',
  ord: 7,
  kw: 'filtro dicroico dichroic filter',
  v: { std: Object.entries(FILTERS).map(([s, [w, h]]) => [s, `${STD[s].n}, ${w} × ${h}`]) },
  cat: each(Object.entries(FILTERS), ([s, [filter_w, filter_h]]) => [
    'filter_' + s,
    {
      scad: 'parts/filter_holders/filter_holder_slot.scad',
      defs: { standard: s, filter_w, filter_h },
      zc: 'L/2',
      info: { base_y: 'base_y', y: 'floor_y', z: 'z_ref - L/2', w: 'filter_w', h: 'filter_h', t: 'filter_t' },
    },
  ]),
  P: [
    {
      k: 'c',
      n: L('Filter', 'Filtro'),
      o: [
        ['#7fd0ff', L('Blue dichroic', 'Dicroico celeste')],
        ['#ffd84d', L('Yellow', 'Amarillo')],
        ['#ff6a4d', L('Red', 'Rojo')],
        ['#7ee08a', L('Green', 'Verde')],
      ],
    },
    { k: 'ang', n: L('Transmission', 'Transmisión'), u: '%', r: [0, 100, 1] },
  ],
  d: { std: '30mm', c: '#7fd0ff', ang: 90 },
  at: it => ['cage:' + it.p.std, 'ptop'],
  parts: it => ['filter_' + it.p.std],
  post: it => (HOST(it)?.t === 'cage' ? null : [0, info('filter_' + it.p.std).base_y, 0]),
  extra: it => {
    const I = info('filter_' + it.p.std);
    return [
      {
        geo: boxG('filt' + it.p.std, I.w, I.h, I.t, [0, I.y + I.h / 2, I.z + I.t / 2]),
        mat: 'glass',
        tint: it.p.c,
        name: L('Filter', 'Filtro') + ` ${I.w} × ${I.h} × ${fmt(I.t)}`,
      },
    ];
  },
  opt: it => {
    const I = info('filter_' + it.p.std);
    return [{ kind: 'filter', z: I.z, hw: I.w / 2, hh: I.h / 2, cy: I.y + I.h / 2, t: it.p.ang / 100 }];
  },
});
