part('focus', {
  n: L('RMS focus plate', 'Placa de foco RMS'),
  fam: 'plates',
  ord: 4,
  kw: 'objetivo objective enfoque',
  std: '30mm',
  cat: {
    focus_30mm: {
      scad: 'parts/cage_plates/focus_cage_plate.scad',
      zc: 'T/2',
      info: { base_y: '-post_h' },
      grp: { carrier: 'mov' },
      // the nuts of the differential screw are drawn turned: their pockets have a corner toward +X
      hw: h => (h.k === 'nut' && h.p[1] > 0 && Math.abs(h.u[2]) > 0.9 ? { ...h, ref: [1, 0, 0] } : h),
      hwGrp: h => (h.k === 'tube' || (h.k === 'nut' && h.d === 4 && h.p[1] > 0) ? 'mov' : null),
    },
  },
  P: [{ k: 'z', n: L('Focus', 'Foco'), u: 'mm', r: [-1, 1, 0.01] }, PF.post],
  d: { z: 0, post: false },
  at: () => ['cage:30mm', 'ptop'],
  parts: () => ['focus_30mm'],
  post: it => plateBase(it, 'focus_30mm'),
  pose: (it, g) => [g === 'mov' ? T(0, 0, it.p.z) : new M4()],
  sk: it => [{ k: 'seat', kind: 'rms', m: T(0, 0, 12.2 + it.p.z), n: SEAT.rms }],
});
