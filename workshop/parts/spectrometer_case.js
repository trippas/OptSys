// Light-tight case of the spectrometer: base and lid are exported apart, because the lid can come off.
// The pivot of the grating is at x = z = 0 and both arms go toward +Z. Each arm takes a 50 mm cage, along the
// light: the slit arm from outside to the grating, the camera arm from the grating out.
const CASE = 'parts/spectrometer/spectrometer_case.scad',
  ARM = { ha: 'ha', axis: 'axis_z', slit: 'slit_out', slit_s: 'slit_s', cam: 'cam_out', sensor: 'sensor_s', m0: 'slit_mounts[0]', m1: 'slit_mounts[1]', c0: 'cam_mounts[0]', c1: 'cam_mounts[1]', b0: 'baffle_s[0]', b1: 'baffle_s[1]' },
  OUT = 15, // the lower rods of the slit arm past its plate, for the cage joiner
  IN = 53; // the rods of the camera arm start here, from the grating
part('speccase', {
  n: L('Spectrometer case', 'Gabinete del espectrómetro'),
  fam: 'mounts',
  ord: 9,
  std: '50mm',
  kw: 'spectrometer case enclosure lid base espectrometro gabinete caja tapa',
  look: [-0.3, 0.75, 1],
  cat: {
    case_base: {
      scad: CASE,
      frame: 'c',
      defs: { show_lid: false },
      info: ARM,
      // the screws of the mounts come with them, the ones of the lid with the lid, and the rods are the cage
      // the nuts have a corner along their arm
      hw: h => (h.k === 'nut' ? { ...h, ref: [h.p[0], 0, h.p[2]].map(x => x / Math.hypot(h.p[0], h.p[2])) } : null),
    },
    case_lid: {
      scad: CASE,
      frame: 'c',
      asm: false,
      part: 'lid_in_place',
      code: `color("SteelBlue") lid();
viewer_hardware([
    for (q = LID_SCREWS) ["cap", 4, lid_screw_l, W3(q, head_k), [0, 0, 1]],
    for (q = LID_SCREWS) ["nut", 4, 0, W3(q, lid_nut_z + nut_t(screw) / 2), [0, 0, 1]]
]);`,
      mat: { '*': 'body' },
    },
  },
  P: [{ k: 'lid', n: L('Lid', 'Tapa'), b: 1 }],
  d: { lid: true },
  root: 'table',
  parts: it => ['case_base', ...(it.p.lid ? ['case_lid'] : [])],
  sk: () => {
    const { ha, axis, slit } = info('case_base'),
      h = ha * D2R,
      at = (side, s) => T(side * s * Math.sin(h), axis, s * Math.cos(h));
    return [
      { k: 'slit', kind: 'arm:50mm', m: mul(at(-1, slit + OUT), RY(Math.PI - h)), n: L('Slit arm', 'Brazo de la rendija') },
      { k: 'cam', kind: 'arm:50mm', m: mul(at(1, IN), RY(h)), n: L('Camera arm', 'Brazo de la cámara') },
      { k: 'red', kind: 'gseat', m: T(0, 0, 0), n: L('Seat of the grating', 'Asiento de la red') },
    ];
  },
});

// The owner's grating on its mount. At 0 it looks between the two arms, and it turns by hand.
part('gmount', {
  n: L('Grating mount', 'Montaje de la red'),
  fam: 'mirrors',
  ord: 6.5,
  kw: 'grating mount spectrometer red de difraccion montaje espectrometro',
  cat: {
    gmount: {
      scad: 'parts/spectrometer/grating_mount.scad',
      frame: 'c',
      defs: { grating_turn: 0 },
      info: { seat: 'case_seat', h: 'col_h + grating_h', face: 'face_y', side: 'ruled' },
      grp: { grating: 'turn', ruled_face: 'turn' },
      drop: /ruled_face/,
      mat: { mount: 'body', grating: 'steel' },
    },
  },
  P: [
    { k: 'ang', n: L('Turn, toward the camera arm', 'Giro, hacia el brazo de la cámara'), u: '°', r: [-45, 45, 0.1] },
    { k: 'G', n: L('Lines', 'Líneas'), u: '/mm', r: [50, 2400, 10] },
    {
      k: 'M',
      n: L('Orders', 'Órdenes'),
      o: [
        [1, '0, ±1'],
        [2, L('up to ±2', 'hasta ±2')],
        [3, L('up to ±3', 'hasta ±3')],
      ],
      num: 1,
    },
  ],
  d: { ang: 10.5, G: 600, M: 1 },
  at: () => ['gseat'],
  off: () => T(0, info('gmount').seat, 0),
  parts: () => ['gmount'],
  pose: (it, g) => [g === 'turn' ? RY(it.p.ang * D2R) : new M4()],
  extra: it => [{ geo: geo('gmface', () => new THREE.PlaneGeometry(info('gmount').side, info('gmount').side)), m: mul(ruled(it), T(0, 0, 0.12)), mat: 'mirror', name: L('Reflection grating', 'Red de reflexión') + ` ${it.p.G}/mm, 17 × 17` }],
  opt: it => {
    const r = info('gmount').side / 2;
    return [{ kind: 'grating', z: 0.12, G: it.p.G, M: it.p.M, refl: true, hw: r, hh: r, m: ruled(it) }];
  },
});
const ruled = it => mul(RY(it.p.ang * D2R), T(0, info('gmount').h, -info('gmount').face));
