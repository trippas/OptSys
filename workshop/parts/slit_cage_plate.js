// The exported plate is closed: only its steel blades move, by `pose`. The wedge and the
// jaws are behind the cover.
part('slit', {
  n: L('Adjustable slit', 'Rendija ajustable'),
  fam: 'plates',
  ord: 5.5,
  kw: 'slit rendija flexure flexura',
  std: '30mm',
  cat: {
    slit_30mm: {
      scad: 'parts/cage_plates/slit_cage_plate.scad',
      zc: 'T/2',
      info: { z: 'z_steel - T/2', h: 'slit_h', base_y: '-post_h' },
      grp: { steel_left: 'left', steel_right: 'right' },
      mat: { plate: 'body', wedge: 'second', cover: 'third', steel_left: 'steel', steel_right: 'steel' },
    },
  },
  P: [{ k: 'w', n: L('Opening', 'Apertura'), u: 'mm', r: [0, 1, 0.01] }, PF.post],
  d: { w: 0.5, post: false },
  at: () => ['cage:30mm', 'ptop'],
  parts: () => ['slit_30mm'],
  post: it => plateBase(it, 'slit_30mm'),
  pose: (it, g) => [g === 'left' ? T(-it.p.w / 2, 0, 0) : g === 'right' ? T(it.p.w / 2, 0, 0) : new M4()],
  opt: it => {
    const I = info('slit_30mm');
    // hw 0 would mean a round stop, without a slit
    return [{ kind: 'stop', z: I.z, r: 16, hw: Math.max(it.p.w / 2, 1e-6), hh: I.h / 2, R: 16 }];
  },
});
