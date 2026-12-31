// it stands without a post: on a foot, or inside the spectrometer case
const footed = it => kids(it.id).some(k => k.t === 'foot'),
  cased = it => {
    const c = HOST(it);
    return !!c?.par && HOST(c).t === 'speccase';
  };
part('pm', {
  n: L('Cage post mount', 'Montaje de cage a post'),
  fam: 'mounts',
  ord: 1,
  kw: 'soporte post cage mount',
  v: { std: stdOpts(SK) },
  cat: each(SK, s => [
    'pm_' + s,
    { scad: 'parts/cage_mounts/cage_post_mount.scad', defs: { standard: s, ...(s === '50mm' ? { hinge_t: 2.3, lip_h: 2 } : {}) }, zc: 'L/2', info: { base_y: 'base_y', z: 'post_z - L/2' } },
  ]),
  P: [],
  d: { std: '30mm' },
  at: it => ['cage:' + it.p.std, 'ptop'],
  parts: it => ['pm_' + it.p.std],
  stays: it => footed(it) || cased(it),
  post: it => (footed(it) || cased(it) ? null : [0, info('pm_' + it.p.std).base_y, info('pm_' + it.p.std).z]),
  // alone on a post, a cage lies on it
  sk: it =>
    onTop(it)
      ? [{ k: 'par', kind: 'pair:' + it.p.std, m: T(0, 0, 0), n: 'Cage' }]
      : it.p.std === '50mm' && !cased(it)
        ? [{ k: 'pie', kind: 'foot', m: T(0, info('pm_50mm').base_y - info('foot').h, 0), n: L('Foot, instead of a post', 'Pie, en lugar de un post') }]
        : [],
});
