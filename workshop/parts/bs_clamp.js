// On the platform it brings its own post, in the M4 nut of the corner; the arm points to the centre.
const ownPost = it => sockOf(it)?.kind === 'pcor',
  ownPostL = it => PL.find(l => l >= it.s + info('bsclamp').h);

part('bsclamp', {
  n: 'BS clamp',
  fam: 'mounts',
  ord: 7.5,
  kw: 'mordaza sujetador cubo divisor beamsplitter cube prisma prism',
  cat: {
    bsclamp: {
      scad: 'parts/clamps/bs_clamp.scad',
      frame: 'c',
      info: { h: 'arm_h', arm: 'arm_l', felt: 'z_cube', felt_t: 'felt_t', pad: 'pad_d' },
      mat: { pad: 'second', knob: 'second' },
    },
  },
  P: [],
  d: {},
  at: () => ['pcor', 'pst'],
  parts: () => ['bsclamp'],
  yaw: 1,
  extra: it => {
    const I = info('bsclamp'),
      felt = { geo: HWG.rod(I.pad, I.felt_t)[0][0], mat: 'third', m: T(I.arm, I.felt, 0) };
    return ownPost(it) ? [felt, { geo: HWG.rod(10, ownPostL(it))[0][0], mat: 'steel', m: T(0, -it.s, 0) }] : [felt];
  },
  bom: it => (ownPost(it) ? [[`Post Ø10 × ${ownPostL(it)}`, 1], [hwName({ k: 'grub', d: 4, l: 12 }), 1]] : []),
});
