// Bore A on a post, bore B holds a Ø6 rod across it.
part('cross', {
  n: 'Cross clamp',
  fam: 'structure',
  ord: 6,
  kw: 'mordaza cruzada nuez',
  cat: {
    cross_clamp: {
      scad: 'parts/clamps/cross_clamp.scad',
      frame: 'c',
      defs: { bore_a: 'post10', bore_b: 'rod6' },
      info: { D: 'D' },
    },
  },
  apart: 16, // how far its bodies move when exploded
  P: [],
  d: {},
  at: () => ['pst'],
  parts: () => ['cross_clamp'],
  yaw: 1,
  sk: () => [
    { k: 'barra', kind: 'hrod', m: mul(T(0, 0, -info('cross_clamp').D), RY(Math.PI / 2)), n: L('Bore for the rod', 'Agujero de la barra') },
  ],
});
