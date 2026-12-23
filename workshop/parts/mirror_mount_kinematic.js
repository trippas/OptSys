// The plate turns about the pivot ball P.
const kmTilt = it => {
  const I = info('kmirror_' + it.p.v),
    p = [I.P[0], I.P[1], I.z_ball];
  return mul(T(...p), RY(it.p.tx * D2R), RX(it.p.ty * D2R), T(-p[0], -p[1], -p[2]));
};
part('kmirror', {
  n: L('Kinematic mount', 'Montura cinemática'),
  fam: 'mirrors',
  ord: 2,
  kw: 'espejo kinematic mirror',
  v: {
    v: [
      ['flat', L('28 × 28 mirror', 'Espejo 28 × 28')],
      ['round', L('Ø12.7 mirror', 'Espejo Ø12,7')],
    ],
  },
  cat: each(
    [
      ['flat', { size_min: 40 }],
      ['round', {}],
    ],
    ([optic, more]) => [
      'kmirror_' + optic,
      {
        scad: 'parts/mirror_mounts/mirror_mount_kinematic.scad',
        defs: { optic, ...more },
        info: { P: 'P', z_ball: 'z_ball', Bt: 'Bt', post_x: 'post_x', post_z: 'post_z' },
        code: 'echo(HW = [["slide", flat_w, flat_t, [Af[0], Af[1], z_flat], [0, 0, 1]]]);', // glass under one of the balls
        grp: { plate: 'tilt' },
        hwGrp: (h, I) => (!['ball', 'cap', 'spring'].includes(h.k) && h.p[2] > I.z_ball ? 'tilt' : null),
        hw: h => (h.k === 'cap' ? { ...h, k: 'kcap', e: 10 } : h), // its adjusters are thumbscrews
      },
    ],
  ),
  P: [
    { k: 'tx', n: L('Pan', 'Giro'), u: '°', r: [-2.5, 2.5, 0.05] },
    { k: 'ty', n: L('Tilt', 'Cabeceo'), u: '°', r: [-2.5, 2.5, 0.05] },
  ],
  d: { v: 'flat', tx: 0, ty: 0 },
  at: () => ['ptop'],
  root: 'head',
  parts: it => ['kmirror_' + it.p.v],
  pose: (it, g) => [g === 'tilt' ? kmTilt(it) : new M4()],
  post: it => {
    const I = info('kmirror_' + it.p.v);
    return [I.post_x, I.Bt, I.post_z];
  },
  extra: it => [
    {
      geo: it.p.v === 'flat' ? boxG('kmf', 28, 28, 1, [0, 0, 0.5]) : discZ('kmr', 12.7, 3, -0.8),
      mat: 'mirror',
      m: kmTilt(it),
      name:
        it.p.v === 'flat' ? L('First surface mirror 28 × 28', 'Espejo de primera superficie 28 × 28') : L('Ø12.7 mirror', 'Espejo Ø12,7'),
    },
  ],
  opt: it => {
    const r = it.p.v === 'flat' ? 14 : 6.35;
    return [{ kind: 'mirror', m: mul(kmTilt(it), T(0, 0, it.p.v === 'flat' ? 1 : 2.2)), hw: r, hh: r, round: it.p.v === 'round' }];
  },
});
