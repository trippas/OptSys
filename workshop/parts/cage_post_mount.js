part('pm', {
  n: L('Cage post mount', 'Montaje de cage a post'),
  fam: 'mounts',
  ord: 1,
  kw: 'soporte post cage mount',
  v: { std: stdOpts(SK) },
  cat: each(SK, s => [
    'pm_' + s,
    { scad: 'parts/cage_mounts/cage_post_mount.scad', defs: { standard: s }, zc: 'L/2', info: { base_y: 'base_y', z: 'post_z - L/2' } },
  ]),
  P: [],
  d: { std: '30mm' },
  at: it => ['cage:' + it.p.std, 'ptop'],
  parts: it => ['pm_' + it.p.std],
  post: it => [0, info('pm_' + it.p.std).base_y, info('pm_' + it.p.std).z],
  // alone on a post, a cage lies on it
  sk: it => (onTop(it) ? [{ k: 'par', kind: 'pair:' + it.p.std, m: T(0, 0, 0), n: 'Cage' }] : []),
});
