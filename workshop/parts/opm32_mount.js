const OPM = {
  lens: { mount: 'lens' },
  l39: { thread: 'L39' },
  m39: { thread: 'M39x1', thread_clearance: 0.7 },
  rms: { thread: 'RMS' },
  qm: { mount: 'qm' },
  bq: { mount: 'bayonet' },
  eyepiece: { mount: 'bore', bore_d: 23.3 },
  led: { mount: 'bore', bore_d: 25.2 },
};
part('opm', {
  n: L('OPM32 mount', 'Montura OPM32'),
  fam: 'opm32',
  ord: 1,
  kw: 'ocular eyepiece led lente lens',
  std: 'OPM32',
  v: {
    v: [
      ['lens', L('Ø25.4 lens', 'Lente Ø25,4')],
      ['l39', 'L39'],
      ['m39', 'M39×1'],
      ['rms', 'RMS'],
      ['qm', 'QM42'],
      ['bq', 'BQ42'],
      ['eyepiece', L('Ø23.2 eyepiece', 'Ocular Ø23,2')],
      ['led', 'LED Ø25'],
    ],
  },
  cat: each(Object.entries(OPM), ([v, defs]) => [
    'opm_' + v,
    {
      scad: 'parts/opm32/opm32_mount.scad',
      defs,
      zc: 'T/2',
      info: { z_rim: 'z_rim', ring_z: 'ring_z', base_y: 'base_y' },
      grp: { opm_ring: 'ring' },
    },
  ]),
  P: [
    PF.post,
    { ...PF.f, if: p => p.v === 'eyepiece', n: L('Eyepiece focal', 'Focal del ocular') },
    { ...PF.led, if: p => p.v === 'led' },
    ...[PF.wlw, PF.pk, PF.fw].map(q => ({ ...q, if: p => p.v === 'led' && q.if(p) })),
    { k: 'ang', n: L('LED half angle', 'Semiángulo del LED'), u: '°', r: [1, 40, 1], if: p => p.v === 'led' },
    { ...PF.pts, if: p => p.v === 'led' },
    { ...PF.oh, n: L('Side of its chip', 'Lado de su chip'), if: p => p.v === 'led' && p.pts !== '1' },
  ],
  d: { v: 'lens', post: true, f: 25, ...LEDWAVE, wl: 532, ang: 12, pts: '1', oh: 1 },
  at: () => ['opm', 'ptop'],
  root: 'head',
  parts: it => ['opm_' + it.p.v],
  post: it => (it.p.post || !it.par || onTop(it) ? [0, info('opm_' + it.p.v).base_y, 0] : null),
  lensD: () => 25.4,
  ring: () => 'opm_lens',
  sk: it =>
    ({
      lens: [seat(-3, 'lens', SEAT.lens)],
      l39: [seat(5, 'l39', SEAT.l39)],
      m39: [seat(5, 'm39', SEAT.m39)],
      rms: [seat(5, 'rms', SEAT.rms)],
      qm: [seat(5, 'qm42', SEAT.qm)],
      bq: [seat(5, 'bq42', SEAT.bq)],
    })[it.p.v] || [],
  extra: it =>
    it.p.v === 'eyepiece'
      ? [
          {
            geo: latheZ('ocu', [
              [9, -18],
              [11.6, -18],
              [11.6, 5],
              [14.5, 5],
              [14.5, 20],
              [12, 24],
              [7, 24],
              [7, 20],
              [9, -18],
            ]),
            mat: 'blackox',
            name: L('Ø23.2 eyepiece', 'Ocular Ø23,2'),
          },
          { geo: geo('ocg', () => discZ('ocg0', 18, 2, 18)), mat: 'glass' },
        ]
      : it.p.v === 'led'
        ? [
            {
              geo: latheZ('led', [
                [0, 2],
                [9, 2],
                [9, 5],
                [14, 5],
                [14, -3],
                [12.5, -3],
                [12.5, -22],
                [0, -22],
              ]),
              mat: 'aluminium',
              name: 'LED Ø25' + (it.p.led ? `, ${fmt(lightOf(it.p).wl)} nm` : ''),
            },
            {
              geo: geo('ledg', () => {
                const g = new THREE.SphereGeometry(2.4, 18, 12);
                g.translate(0, 0, 2.6);
                return g;
              }),
              mat: it.p.led ? '#' + waveColor(lightOf(it.p).wl).getHexString() : '#ffe28a',
              glow: 1,
            },
          ]
        : [],
  opt: it =>
    it.p.v === 'eyepiece'
      ? [{ kind: 'thin', z: 6, r: 8.5, f: it.p.f, R: 11 }]
      : it.p.v === 'led'
        ? [RAYSRC(it.p, { z: 5.3, mode: 'pt', ang: it.p.ang, pts: it.p.pts, size: it.p.oh / 2 })]
        : [],
});
