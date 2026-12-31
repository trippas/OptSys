// Under a 50 mm post mount, in place of its post: the cage stands on the table, at the height of the spectrometer.
part('foot', {
  n: L('Cage foot', 'Pie de cage'),
  fam: 'mounts',
  ord: 1.5,
  std: '50mm',
  kw: 'foot riser base height spectrometer realce altura espectrometro',
  cat: { foot: { scad: 'parts/cage_mounts/cage_foot.scad', frame: 'c', info: { h: 'foot_t' }, hw: h => (h.k === 'cap' ? null : h) } }, // the screw comes with the post mount
  P: [],
  d: {},
  at: () => ['foot'],
  root: 'table',
  floor: 1,
  parts: () => ['foot'],
});
