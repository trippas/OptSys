part('collar', {
  n: L('Post collar', 'Collar de post'),
  fam: 'structure',
  ord: 5,
  cat: {
    collar: {
      scad: 'parts/accessories/post_collar.scad',
      frame: 'c',
      defs: { post_d: 10, clamp_screw: 'M3', collar_h: 10 },
      mat: { '*': 'third' },
    },
  },
  P: [],
  d: {},
  at: () => ['pst'],
  parts: () => ['collar'],
  yaw: 1,
});
