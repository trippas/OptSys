part('pm', {
  n: L('Cage post mount', 'Montaje de cage a post'),
  fam: 'mounts',
  ord: 1,
  kw: 'soporte post cage mount',
  v: { std: stdOpts(SK) },
  cat: each(SK, s => [
    'pm_' + s,
    { scad: 'parts/cage_mounts/cage_post_mount.scad', defs: { standard: s }, zc: 'L/2', info: { base_y: 'base_y' } },
  ]),
  P: [],
  d: { std: '30mm' },
  at: it => ['cage:' + it.p.std],
  parts: it => ['pm_' + it.p.std],
  post: it => [0, info('pm_' + it.p.std).base_y, 0],
});
