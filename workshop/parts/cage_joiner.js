// Joins a second cage end to end, on the same axis: it takes the two lower rods of each.
part('joiner', {
  n: L('Cage joiner', 'Unión de cages'),
  fam: 'mounts',
  ord: 5,
  kw: 'union unión joiner acople coupler',
  v: { std: stdOpts(SK) },
  cat: each(SK, s => [
    'joiner_' + s,
    { scad: 'parts/cage_mounts/cage_joiner.scad', defs: { standard: s }, zc: 'L/2', info: { L: 'L' } },
  ]),
  P: [],
  d: { std: '50mm' },
  at: it => ['cage:' + it.p.std],
  parts: it => ['joiner_' + it.p.std],
  sk: it => {
    const len = info('joiner_' + it.p.std).L;
    return [port('sal', it.p.std, T(0, 0, len / 2), len / 2, L('Second cage', 'Segunda cage'))];
  },
});
