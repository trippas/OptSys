// Two designs: small (16 and 30 mm) and large (50 to 100 mm).
const small = s => ['16mm', '30mm'].includes(s),
  plateScad = s => `parts/cage_plates/lens_cage_plate${small(s) ? '_small' : ''}.scad`;
const LENS_INFO = { z_rim: 'z_rim', lens_d: 'lens_d', ring_z: 'ring_z' },
  LARGE_BASE = '-post_edge';

part('plate', {
  n: L('Lens plate', 'Placa de lente'),
  fam: 'plates',
  ord: 1,
  kw: 'lente placa portalente cage plate lens',
  v: { std: stdOpts(SK) },
  cat: each(SK, s => [
    `plate_${s}_thread`,
    {
      scad: plateScad(s),
      defs: {
        standard: s,
        lens_mount: 'thread',
        ...(s === '30mm' ? { lens_shape: 'planoconvex', lens_center_t: 5, lens_edge_t: 3 } : {}),
      },
      zc: small(s) ? 'T/2' : 'plate_t/2',
      info: { ...LENS_INFO, base_y: small(s) ? 'base_y' : LARGE_BASE },
      grp: { small_ring: 'ring', plate_ring: 'ring' },
    },
  ]),
  P: [PF.post],
  d: { std: '30mm', post: false },
  at: it => ['cage:' + it.p.std, 'ptop'],
  parts: it => [`plate_${it.p.std}_thread`],
  post: it => plateBase(it, `plate_${it.p.std}_thread`),
  lensD: it => info(`plate_${it.p.std}_thread`).lens_d,
  ring: it => `plate_${it.p.std}_thread`,
  sk: it => [seat(info(`plate_${it.p.std}_thread`).z_rim - 5, 'lens', SEAT.lens)],
  kid: 'lens', // comes with a lens
});

part('plateq', {
  n: L('Plate with receptor', 'Placa con receptor'),
  fam: 'plates',
  ord: 2,
  kw: 'quick mount',
  v: {
    std: [
      ['50mm', '50 mm, QM42L'],
      ['60mm', '60 mm, QM42'],
      ['70mm', '70 mm, QM42'],
      ['100mm', '100 mm, QM42'],
    ],
  },
  cat: each(['50mm', '60mm', '70mm', '100mm'], s => [
    `plate_${s}_qm`,
    {
      scad: plateScad(s),
      defs: { standard: s, lens_mount: 'qm', ...(s === '50mm' ? { qm: 'QM42L' } : {}) },
      zc: 'plate_t/2',
      info: { seat: 'qm_seat_z', base_y: LARGE_BASE },
    },
  ]),
  P: [PF.post],
  d: { std: '60mm', post: false },
  at: it => ['cage:' + it.p.std, 'ptop'],
  parts: it => [`plate_${it.p.std}_qm`],
  post: it => plateBase(it, `plate_${it.p.std}_qm`),
  sk: it => [seat(info(`plate_${it.p.std}_qm`).seat - 5, it.p.std === '50mm' ? 'qm42l' : 'qm42', SEAT.qm)],
});

// In the 50 mm plate the groove of the bayonet fits only with closed rod seats. Without recesses the
// receptor is on both faces (`bq_both`): on the back the adapter is turned over, and
// its lugs lock `turn` degrees away from those of the front.
const BQ_STD = ['50mm', '60mm', '70mm', '100mm'];
part('plateb', {
  n: L('Plate with BQ42 bayonet', 'Placa con bayoneta BQ42'),
  fam: 'plates',
  ord: 2,
  kw: 'quick mount bayoneta bayonet receptor',
  v: { std: stdOpts(BQ_STD) },
  cat: each(BQ_STD, s => [
    `plate_${s}_bq`,
    {
      scad: plateScad(s),
      defs: { standard: s, lens_mount: 'bayonet', ...(s === '50mm' ? { rod_mount: 'through' } : {}) },
      zc: 'plate_t/2',
      info: { seat: 'bq_seat_z', both: 'bq_both', turn: 'bay_turn(BQ)', base_y: LARGE_BASE },
    },
  ]),
  P: [PF.post],
  d: { std: '70mm', post: false },
  at: it => ['cage:' + it.p.std, 'ptop'],
  parts: it => [`plate_${it.p.std}_bq`],
  post: it => plateBase(it, `plate_${it.p.std}_bq`),
  sk: it => {
    const I = info(`plate_${it.p.std}_bq`);
    if (!I.both) return [seat(I.seat - 5, 'bq42', SEAT.bq)];
    return [
      seat(I.seat - 5, 'bq42', L('BQ42 bayonet, front', 'Bayoneta BQ42, adelante')),
      {
        k: 'back',
        kind: 'bq42',
        m: mul(T(0, 0, -5), RX(Math.PI), RZ(-I.turn * D2R)),
        n: L('BQ42 bayonet, back', 'Bayoneta BQ42, atrás'),
      },
    ];
  },
});
