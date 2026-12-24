part('kplat', {
  n: L('Kinematic platform', 'Plataforma cinemática'),
  fam: 'mounts',
  ord: 7,
  kw: 'prisma platform prism',
  cat: {
    kplat: {
      scad: 'parts/stages/kinematic_platform.scad',
      frame: 'c',
      zc: 'zbb',
      info: { top: '-zbb', z_split: 'z_ball - zbb', edge: 'ge' },
      code: 'echo(HW = [["slide", flat_w, flat_t, [Af[0], Af[1], z_flat], [0, 0, 1]]]);', // glass under one of the balls
      grp: { plate: 'tilt' },
      hwGrp: (h, I) => (!['ball', 'spring'].includes(h.k) && h.p[1] > I.z_split ? 'tilt' : null),
      hw: h => (h.k === 'cap' ? { ...h, k: 'kcap', e: 16 } : h), // its adjusters are thumbscrews
    },
  },
  P: [],
  d: {},
  at: () => ['ptop'],
  root: 'plat',
  parts: () => ['kplat'],
  post: () => [0, 0, 0],
  sk: () => [
    { k: 'tapa', kind: 'plat', m: T(0, info('kplat').top, 0), n: L('Top face', 'Apoyo de arriba') },
    { k: 'm6', kind: 'm6', m: T(0, info('kplat').top, 0), n: L('Central M6 thread', 'Rosca M6 del centro') },
    // M4 nut of the free corner: a post of its own for the BS clamp, turned to the centre. `s` is
    // the height of the arm over the platform; the middle suits a 25 mm cube
    {
      k: 'esq',
      kind: 'pcor',
      m: mul(T(-info('kplat').edge, info('kplat').top, -info('kplat').edge), RY(-Math.PI / 4)),
      ax: 'y',
      lin: [13, 63],
      n: L('Corner M4 thread', 'Rosca M4 de la esquina'),
    },
  ],
  ex: 'tapa,m6', // one of the two at a time
});
