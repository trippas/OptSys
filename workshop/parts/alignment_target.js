part('target', {
  n: L('Alignment target', 'Blanco de alineación'),
  fam: 'plates',
  ord: 6,
  std: '30mm',
  cat: { target_30mm: { scad: 'parts/cage_plates/alignment_target.scad', zc: 'T/2', mat: { marks_inlay: 'white' } } },
  P: [],
  d: {},
  at: () => ['cage:30mm'],
  parts: () => ['target_30mm'],
  over: 1, // hangs on the upper rods: it may share its place with a plate
  opt: () => [{ kind: 'screen', z: 3.02, hw: 11.3, hh: 20, cy: 6.5, hole: 0.5 }],
  screen: 1,
});
