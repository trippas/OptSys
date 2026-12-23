const BRIDGES = [
  ['30mm', '30mm'],
  ['60mm', '60mm'],
  ['30mm', '60mm'],
];
part('bridge', {
  n: L('Bridge between cages', 'Puente entre cages'),
  fam: 'mounts',
  ord: 3,
  kw: 'bridge puente',
  v: { ab: BRIDGES.map(([a, b]) => [a + '_' + b, `${parseInt(a)} + ${parseInt(b)}`]) },
  cat: each(BRIDGES, ([a, b]) => [
    `bridge_${a}_${b}`,
    { scad: 'parts/cage_mounts/cage_bridge.scad', defs: { standard_a: a, standard_b: b }, zc: 'L/2', info: { dist: 'axis_dist' } },
  ]),
  P: [],
  d: { ab: '30mm_30mm' },
  at: it => ['cage:' + it.p.ab.split('_')[0]],
  parts: it => ['bridge_' + it.p.ab],
  sk: it => [
    {
      k: 'par',
      kind: 'pair:' + it.p.ab.split('_')[1],
      m: T(0, -info('bridge_' + it.p.ab).dist, 0),
      n: L('Parallel cage', 'Cage paralela'),
    },
  ],
});
