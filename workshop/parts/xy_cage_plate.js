const XY = 'parts/cage_plates/xy_cage_plate.scad',
  XY_INFO = { base_y: '-post_h' },
  XY_HW = h => (h.k === 'grub' && h.d === 4 ? { ...h, stud: 1 } : h), // declared by the .scad: only with a post
  XY_GRP = { carrier: 'mov', xy_ring: 'mov' },
  XY_MAT = { pusher: 'third', carrier: 'second', xy_ring: 'third' };
part('xy', {
  n: L('XY plate', 'Placa XY'),
  fam: 'plates',
  ord: 3,
  kw: 'pinhole centrado centering',
  std: '30mm',
  v: {
    v: [
      ['pin', 'Pinhole'],
      ['lens', L('Ø12.7 lens', 'Lente Ø12,7')],
      ['rms', L('RMS objective', 'Objetivo RMS')],
    ],
  },
  cat: {
    xy_30mm_lens: { scad: XY, defs: { center: 'lens' }, zc: 'T/2', info: XY_INFO, hw: XY_HW, grp: XY_GRP, mat: XY_MAT },
    xy_30mm_rms: { scad: XY, defs: { center: 'RMS' }, zc: 'T/2', info: XY_INFO, hw: XY_HW, grp: XY_GRP, mat: XY_MAT },
    xy_30mm_pin: {
      scad: XY,
      defs: { center: 'custom', custom_thread_d: 20, custom_thread_pitch: 0.75, custom_ring_id: 10 },
      zc: 'T/2',
      info: XY_INFO,
      hw: XY_HW,
      grp: XY_GRP,
      mat: XY_MAT,
      // the pinhole goes between two rings; the assembly does not draw them
      code: `color("Gold") translate([0, 0, z_ft]) rotate([180, 0, 0]) ring_screwed(Lc / 2 + 0.15, 0, rr_P) xy_ring();
        color("Gold") translate([0, 0, z_ft]) rotate([180, 0, 0]) translate([0, 0, Lc / 2 - 0.15]) rotate([180, 0, 0]) xy_ring();`,
    },
  },
  P: [
    { k: 'dx', n: L('X adjustment', 'Ajuste X'), u: 'mm', r: [-1, 1, 0.02] },
    { k: 'dy', n: L('Y adjustment', 'Ajuste Y'), u: 'mm', r: [-1, 1, 0.02] },
    { k: 'pd', n: 'Pinhole', u: 'µm', r: [5, 2000, 5], if: p => p.v === 'pin' },
    PF.post,
  ],
  d: { v: 'pin', dx: 0, dy: 0, pd: 50, post: false },
  at: () => ['cage:30mm', 'ptop'],
  parts: it => ['xy_30mm_' + it.p.v],
  post: it => plateBase(it, 'xy_30mm_' + it.p.v),
  pose: (it, g) => [g === 'mov' ? T(it.p.dx, it.p.dy, 0) : new M4()],
  lensD: () => 12.7,
  extra: it =>
    it.p.v === 'pin'
      ? [
          {
            geo: geo('pinhole', () => {
              const g = ringY(18.8, 0.4, 0.3);
              g.rotateX(Math.PI / 2);
              return g;
            }),
            mat: 'steel',
            m: T(it.p.dx, it.p.dy, 1.5),
            name: L(`${it.p.pd} µm pinhole`, `Pinhole de ${it.p.pd} µm`),
          },
        ]
      : [],
  opt: it => (it.p.v === 'pin' ? [{ kind: 'stop', z: 1.65, x: it.p.dx, y: it.p.dy, r: it.p.pd / 2000, R: 9.5 }] : []),
  sk: it =>
    it.p.v === 'rms'
      ? [{ k: 'seat', kind: 'rms', m: T(it.p.dx, it.p.dy, 6.75), n: SEAT.rms }]
      : it.p.v === 'lens'
        ? [{ k: 'seat', kind: 'lens', m: mul(T(it.p.dx, it.p.dy, 4.75), RY(Math.PI)), n: SEAT.lens }]
        : [],
});
