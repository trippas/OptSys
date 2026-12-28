part('baffle', {
  n: L('Cage baffle', 'Baffle de cage'),
  fam: 'plates',
  ord: 7,
  kw: 'baffle stray light drop-in luz parásita pantalla negra',
  v: { std: stdOpts(['30mm', '50mm', '60mm', '70mm']) },
  cat: each(['30mm', '50mm', '60mm', '70mm'], s => [
    'baffle_' + s,
    { scad: 'parts/cage_plates/cage_baffle.scad', defs: { standard: s }, zc: 'bar_t/2' },
  ]),
  P: [],
  d: { std: '50mm' },
  at: it => ['cage:' + it.p.std],
  parts: it => ['baffle_' + it.p.std],
  over: 1, // hangs on the upper rods: it may share its place with a mount on the lower ones
});
