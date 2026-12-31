// Lamp source of the spectrometer, on an OptSys 50 cage: the halogen lamp, its concave mirror, the collector
// lens and the iris, all of the owner's (docs/design/lamp_carriage.md). The plates are presets of
// lens_cage_plate. Not measured, and only assumed here: the radius of the mirror (it can be set), the length
// of the filament (too) and the thickness, pin and largest aperture of the iris.
const LAMP_PLATE = { standard: '50mm', rod_mount: 'through', lens_mount: 'thread', hinge_y_set: 10.6, thread_z_clearance: 0.25, ring_overlap: 1 },
  lampPlate = (id, defs) => ({
    [id]: {
      scad: 'parts/cage_plates/lens_cage_plate.scad',
      defs: { ...LAMP_PLATE, ...defs },
      zc: 'plate_t/2',
      info: { rim: 'z_rim - plate_t/2', free: 'aperture_d/2', base_y: '-post_edge' },
      grp: { plate_ring: 'ring' },
    },
  }),
  onPlate = id => ({
    fam: 'plates',
    std: '50mm',
    at: () => ['cage:50mm', 'ptop'],
    parts: () => [id],
    post: it => plateBase(it, id),
  });

const SOCKET = { d: 29.1, h: 31.93, top: 11.93 }; // from the filament down to its base, and to its top (not measured)
part('lamp', {
  n: L('Lamp carriage', 'Portalámpara'),
  fam: 'mounts',
  ord: 6,
  std: '50mm',
  kw: 'lamp halogen source light filament lampara halogena fuente luz filamento carriage clamp',
  cat: { lamp: { scad: 'parts/light_source/lamp_carriage.scad', zc: '0', hw: h => (h.k === 'ball' ? null : h) } }, // the ball is its ghost of the filament
  P: [
    { ...PF.wlw, if: null },
    { k: 'back', n: L('Light to the back too, for the mirror', 'Luz también hacia atrás, para el espejo'), b: 1 },
    { k: 'aim', n: L('Only what the collector and the mirror take', 'Solo la que toman el colector y el espejo'), b: 1 },
    { k: 'ang', n: L('Half angle', 'Semiángulo'), u: '°', r: [0.5, 60, 0.5], if: p => !p.aim },
    {
      k: 'pts',
      n: L('Filament', 'Filamento'),
      o: [
        ['1', L('A point', 'Un punto')],
        ['3h', L('Its middle and its two ends', 'Su centro y sus dos puntas')],
      ],
    },
    { k: 'oh', n: L('Length of the filament', 'Largo del filamento'), u: 'mm', r: [0.5, 8, 0.1] },
  ],
  d: { wl: 1, back: true, aim: true, ang: 30, pts: '1', oh: 2 },
  at: () => ['cage:50mm'],
  parts: () => ['lamp'],
  extra: it => [
    {
      geo: geo('lampsock', () => cyl(SOCKET.d / 2, SOCKET.h - SOCKET.top, -SOCKET.h, 48)),
      mat: 'white',
      solid: 1,
      name: L('Microscope lamp socket Ø29.1', 'Portalámpara de microscopio Ø29,1'),
    },
    {
      geo: geo('lampbulb', () => latheY([[0, -SOCKET.top], [5.5, -SOCKET.top], [5.5, 5], [4, 8], [1.5, 9.5], [0, 9.8]], 32)),
      mat: 'glass',
      name: L('Halogen lamp 6 V', 'Lámpara halógena 6 V'),
    },
    { geo: geo('lampfil' + it.p.oh, () => new THREE.CylinderGeometry(0.4, 0.4, it.p.oh, 12)), m: RZ(Math.PI / 2), mat: '#ffb000', glow: 1 },
  ],
  opt: it => {
    const { ang, aim, pts, oh, back } = it.p,
      e = RAYSRC({ wl: it.p.wl }, { z: 0, mode: 'pt', ang, aim, pts, size: oh / 2 });
    return [e, ...(back ? [{ ...e, m: RY(Math.PI) }] : [])];
  },
});

// Plano-convex, flat side to the lamp (-Z): Ø34, 3.08 at the edge and 14.2 in the middle
const COLLECTOR = () => lensSpec({ shape: 'pc', f: 36, ed: 3.08 }, 34);
part('lampcol', {
  n: L('Collector plate, Ø34 lens', 'Placa del colector, lente Ø34'),
  ord: 9,
  kw: 'lamp collector condenser lampara colectora condensadora lente',
  cat: lampPlate('lampcol', { lens_d_set: 34, lens_shape: 'planoconvex', lens_edge_t: 3.08, lens_center_t: 14.2 }),
  P: [PF.post],
  d: { post: false },
  ...onPlate('lampcol'),
  extra: () => [{ geo: lensGeo(COLLECTOR()), m: T(0, 0, info('lampcol').rim), mat: 'glass', name: L('Collector lens Ø34, f 36', 'Lente colectora Ø34, f 36') }],
  opt: () => [{ kind: 'thick', L: COLLECTOR(), r: info('lampcol').free, d: 34, k: 'pc', m: T(0, 0, info('lampcol').rim) }],
});

// Its rim lies flat on the ledge of the plate, so it looks to -Z, and its dome comes out through the ring
const BOWL = { r: 35.95 / 2, rim: 3.76, t: 14 },
  bowlSag = (R, r) => R - Math.sqrt(R * R - r * r);
part('lampmir', {
  n: L('Concave mirror plate, Ø36', 'Placa del espejo cóncavo, Ø36'),
  ord: 9.1,
  kw: 'lamp mirror concave spherical reflector lampara espejo concavo esferico',
  look: [-0.5, 0.35, -1],
  cat: lampPlate('lampmir', { lens_d_set: 35.95, lens_shape: 'planoconvex', lens_edge_t: BOWL.rim, lens_center_t: BOWL.t }),
  P: [{ k: 'R', n: L('Radius of curvature (not measured)', 'Radio de curvatura (sin medir)'), u: 'mm', r: [21, 200, 0.1] }, PF.post],
  d: { R: 25, post: false },
  ...onPlate('lampmir'),
  extra: it => [
    {
      geo: latheZ('bowl' + it.p.R, bowl(it.p.R), 64),
      m: T(0, 0, info('lampmir').rim),
      mat: 'mirror',
      name: L('Concave mirror Ø36', 'Espejo cóncavo Ø36'),
    },
  ],
  opt: it => {
    const { rim, free } = info('lampmir'),
      R = it.p.R;
    return [{ kind: 'mirror', sph: R, r: free, sag: bowlSag(R, free), m: mul(T(0, 0, rim + bowlSag(R, BOWL.r)), RY(Math.PI)) }];
  },
});
// its section, from the rim at z = 0: the mirror inside, the glass outside
function bowl(R) {
  const p = [],
    n = 14,
    s = bowlSag(R, BOWL.r),
    h = BOWL.t - BOWL.rim, // the dome
    Q = (BOWL.r ** 2 + h * h) / (2 * h);
  for (let i = 0; i <= n; i++) {
    const r = (BOWL.r * i) / n;
    p.push([r, s - bowlSag(R, r)]);
  }
  for (let i = n; i >= 0; i--) {
    const r = (BOWL.r * i) / n;
    p.push([r, BOWL.t - bowlSag(Q, r)]);
  }
  return p;
}

const DIAPH = { d: 42.04, t: 5, max: 30, pin: 18 };
part('lampiris', {
  n: L('Iris plate, Ø42 iris', 'Placa del diafragma, iris Ø42'),
  ord: 9.2,
  kw: 'lamp iris diaphragm aperture lampara diafragma',
  cat: lampPlate('lampiris', { lens_d_set: DIAPH.d, lens_shape: 'disk', lens_edge_t: DIAPH.t }),
  P: [{ k: 'd', n: L('Aperture', 'Abertura'), u: 'mm', r: [1, DIAPH.max, 0.1] }, PF.post],
  d: { d: 10, post: false },
  ...onPlate('lampiris'),
  extra: it => {
    const { d, t, max, pin } = DIAPH,
      m = T(0, 0, info('lampiris').rim),
      a = ((it.p.d / max) * 60 + 60) * D2R; // its pin goes with the aperture: drawn, its travel is not measured
    return [
      {
        geo: latheZ('diaph', [[max / 2, 0], [d / 2, 0], [d / 2, t], [max / 2, t], [max / 2, 0]], 64),
        m,
        mat: 'blackox',
        name: L('Iris Ø42 with an axial pin', 'Diafragma iris Ø42 con perno axial'),
      },
      { geo: irisBlades('diaphb' + it.p.d, t / 2, max / 2 + 0.5, it.p.d / 2, 12), m, mat: 'dark' },
      { geo: discZ('diaphpin', 2, 10, t), m: mul(m, T(pin * Math.cos(a), pin * Math.sin(a), 0)), mat: 'steel' },
    ];
  },
  opt: it => [{ kind: 'stop', z: info('lampiris').rim + DIAPH.t / 2, r: it.p.d / 2, R: info('lampiris').free }],
});
