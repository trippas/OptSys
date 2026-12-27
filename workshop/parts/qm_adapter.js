const QA = 'parts/quick_mount/qm_adapter.scad';
const QMA = {
  qma_l39: { thread: 'L39' },
  qma_m39x1: { thread: 'M39x1', thread_clearance: 0.7, thread_l: 4, hub_wall: 1 },
  qma_rms: { thread: 'RMS', thread_l: 4 },
  qma_m25: { thread: 'M25x0.75', thread_l: 4 },
  qma_m42: { mode: 'male', thread: 'M42x1', thread_clearance: 0.2 },
  qma_t2: { mode: 'male', thread: 'T2', thread_clearance: 0.2 },
  qml_l39: { thread: 'L39', qm: 'QM42L' },
  qml_rms: { thread: 'RMS', thread_l: 4, qm: 'QM42L' },
  bqa_l39: { thread: 'L39', qm: 'BQ42' },
  bqa_cmount: { thread: 'C-mount', qm: 'BQ42', mode: 'male', thread_l: 4, hub_h: 10 },
};
const QM3 = {
  qm3_tube: { qm: 'QM30', thread: 'M30x1.5', thread_clearance: 0.2, thread_l: 6 },
  qm3_sleeve: { qm: 'QM30', mode: 'sleeve', tube_d: 25 },
};
const qaCat = list =>
  each(Object.entries(list), ([id, defs]) => [
    id,
    {
      scad: QA,
      defs: { thread_n: 72, thread_zres: 6, orientation: 'spigot_down', ...defs },
      zc: 'l - seat_off',
      info: { z_top: 'z_top + l' }, // z_top is from the flange; the part is drawn standing on its spigot, `l` long
      mat: { '*': 'third' },
    },
  ]);
const TO = L(' to ', ' a '),
  MALE = L(' male', ' macho');

part('qma', {
  n: L('QM42 / BQ42 adapter', 'Adaptador QM42 / BQ42'),
  fam: 'adapters',
  ord: 1,
  kw: 'quick mount bayoneta bayonet',
  v: {
    v: [
      ['qma_l39', `QM42${TO}L39`],
      ['qma_m39x1', `QM42${TO}M39×1`],
      ['qma_rms', `QM42${TO}RMS`],
      ['qma_m25', `QM42${TO}M25`],
      ['qma_m42', `QM42${TO}M42${MALE}`],
      ['qma_t2', `QM42${TO}T2${MALE}`],
      ['qml_l39', `QM42L${TO}L39`],
      ['qml_rms', `QM42L${TO}RMS`],
      ['bqa_l39', `BQ42${TO}L39`],
      ['bqa_cmount', `BQ42${TO}C-mount`],
    ],
  },
  cat: qaCat(QMA),
  P: [],
  d: { v: 'qma_l39' },
  at: it => [{ qma: 'qm42', qml: 'qm42l', bqa: 'bq42' }[it.p.v.slice(0, 3)]],
  parts: it => [it.p.v],
  sk: it => {
    const k = { l39: 'l39', m39x1: 'm39', rms: 'rms', m25: 'm25', t2: 't2', cmount: 'cmount' }[it.p.v.slice(4)],
      male = { cmount: 4, t2: 5 }[k] || 0; // length of a male thread: what screws on it rests on its shoulder
    return k ? [seat(info(it.p.v).z_top - CAT[it.p.v].zc - male, k, L('Thread', 'Rosca'))] : [];
  },
});

part('qm3', {
  n: L('QM30 tube adapter', 'Adaptador QM30 de tubo'),
  fam: 'adapters',
  ord: 2,
  std: '30mm',
  v: {
    v: [
      ['qm3_tube', L('M30×1.5 tube', 'Tubo M30×1,5')],
      ['qm3_sleeve', L('Ø25 sleeve', 'Manga Ø25')],
    ],
  },
  cat: qaCat(QM3),
  P: [],
  d: { v: 'qm3_tube' },
  at: () => ['port:30mm'],
  parts: it => [it.p.v],
});
