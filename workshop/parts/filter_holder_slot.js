// On the two lower rods of a cage, or straight on a post. On each cage, a filter
// that reaches past the axis.
const FILTERS = { '30mm': [23, 29], '50mm': [40, 45], '60mm': [50, 55], '70mm': [60, 65], '100mm': [70, 80] };
part('filter', {
  n: L('Slot filter holder', 'Porta-filtro de ranura'),
  fam: 'plates',
  ord: 7,
  kw: 'filtro dicroico dichroic filter lp sp bp longpass shortpass bandpass pasa banda altos bajos',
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
      k: 'kind',
      n: L('Filter', 'Filtro'),
      o: [
        ['nd', L('Neutral', 'Neutro')],
        ['lp', L('LP, longpass', 'LP, pasa largas')],
        ['sp', L('SP, shortpass', 'SP, pasa cortas')],
        ['bp', L('BP, bandpass', 'BP, pasa banda')],
      ],
    },
    { k: 'cut', n: L('Cut', 'Corte'), u: 'nm', r: [350, 1100, 1], if: p => p.kind === 'lp' || p.kind === 'sp' },
    { k: 'lo', n: L('From', 'Desde'), u: 'nm', r: [350, 1100, 1], if: p => p.kind === 'bp' },
    { k: 'hi', n: L('To', 'Hasta'), u: 'nm', r: [350, 1100, 1], if: p => p.kind === 'bp' },
    { k: 'ang', n: L('Transmission', 'Transmisión'), u: '%', r: [0, 100, 1] },
    { k: 'mirrors', n: L('Follow the light it reflects', 'Seguir la luz que refleja'), b: 1, if: p => p.kind !== 'nd' },
  ],
  d: { std: '30mm', kind: 'nd', cut: 550, lo: 500, hi: 570, ang: 90, mirrors: false },
  at: it => ['cage:' + it.p.std, 'ptop'],
  parts: it => ['filter_' + it.p.std],
  post: it => (HOST(it)?.t === 'cage' ? null : [0, info('filter_' + it.p.std).base_y, 0]),
  extra: it => {
    const I = info('filter_' + it.p.std),
      band = Diagram.bandOf(it.p);
    return [
      {
        geo: boxG('filt' + it.p.std, I.w, I.h, I.t, [0, I.y + I.h / 2, I.z + I.t / 2]),
        mat: 'glass',
        // the colour it lets through, a little pale
        tint: band ? `rgb(${Diagram.tintOf(it.p).map(x => Math.round(50 + 205 * x))})` : '#c9d2d6',
        name: L('Filter', 'Filtro') + (band && ' ' + band) + `, ${I.w} × ${I.h} × ${fmt(I.t)}`,
      },
    ];
  },
  opt: it => {
    const I = info('filter_' + it.p.std);
    return [{ kind: 'filter', z: I.z, hw: I.w / 2, hh: I.h / 2, cy: I.y + I.h / 2, t: it.p.ang / 100, q: it.p }];
  },
});
