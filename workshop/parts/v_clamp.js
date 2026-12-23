part('vclamp', {
  n: 'V clamp',
  fam: 'mounts',
  ord: 2,
  kw: 'laser cilindro cylinder',
  cat: {
    vclamp: {
      scad: 'parts/accessories/v_clamp.scad',
      defs: { cyl_d: 15 },
      zc: 'block_l/2',
      info: { base_y: 'y_bot' },
      mat: { bar_piece: 'second' },
    },
  },
  P: [],
  d: {},
  at: () => ['ptop'],
  root: 'head',
  parts: () => ['vclamp'],
  post: () => [0, info('vclamp').base_y, 0],
  sk: () => [{ k: 'laser', kind: 'cyl15', m: T(0, 0, 0), n: L('Ø15 cylinder', 'Cilindro Ø15') }],
});
