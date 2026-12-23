const RAIL = 'parts/rails/rail_carriage.scad',
  RACK = 110.58; // length of one rack piece
const racks = it => Math.max(1, Math.floor(it.p.L / RACK));

part('rail', {
  n: L('2020 rail with rack', 'Riel 2020 con cremallera'),
  fam: 'structure',
  ord: 3,
  std: '2020',
  cat: {
    rail: {
      scad: RAIL,
      frame: 'r',
      defs: { setscrews: 'tap' },
      part: 'pinion',
      asm: false, // only the bodies of `code`: 1 mm of profile, stretched to the length, and one rack
      code: `color("Silver") yz_extrude(0, 1) vslot_profile2d(profile);
        color("Orange") translate([0, 0, h - rk_zb]) rack();
        echo(HW = [for (x = rk_screws) ["grub", 3, 5, [x, 0, h - rk_zb], [0, 0, 1]]]);`,
      mat: { vslot_profile2d: 'aluminium' },
      grp: { rack: 'rack' },
      hwGrp: () => 'rack',
    },
  },
  P: [{ k: 'L', n: L('Length', 'Largo'), u: 'mm', r: [100, 800, 10] }],
  d: { L: 250 },
  at: () => ['cartop'],
  root: 'rail',
  off: it => mul(RY(Math.PI / 2), T(0, 10, -it.p.L / 2)),
  parts: () => ['rail'],
  pose: (it, g) =>
    g === 'rack'
      ? Array.from({ length: racks(it) }, (_, i) => T(0, 0, i * RACK + (it.p.L - racks(it) * RACK) / 2))
      : [new M4().makeScale(1, 1, it.p.L)],
  sk: it => [{ k: 'eje', kind: 'rail', m: T(0, 0, 0), lin: [0, it.p.L], n: L('On the rail', 'Sobre el riel') }],
  bom: it => [[L('2020 V-slot profile', 'Perfil 2020 V-slot') + ` × ${it.p.L}`, 1]],
});

part('carriage', {
  n: L('Rail carriage', 'Carro de riel'),
  fam: 'mounts',
  ord: 9,
  std: '2020',
  v: {
    v: [
      ['xy', 'XY'],
      ['z', L('Z (tower)', 'Z (torre)')],
    ],
  },
  cat: each(
    [
      ['xy', 'top'],
      ['z', 'side'],
    ],
    ([v, mount]) => ['carriage_' + v, { scad: RAIL, frame: 'r', defs: { mount }, zc: 'pz', drop: /rack/ }],
  ),
  P: [],
  d: { v: 'xy' },
  at: () => ['rail'],
  parts: it => ['carriage_' + it.p.v],
  sk: it => (it.p.v === 'xy' ? [{ k: 'tapa', kind: 'cartop', m: T(0, 28.35, 0), n: L('Crossed rail', 'Riel cruzado') }] : []),
});
