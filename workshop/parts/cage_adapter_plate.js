const ADAPTERS = SK.flatMap((a, i) => SK.slice(i + 1).map(b => [a, b]));
part('adapter', {
  n: L('Adapter plate between cages', 'Placa adaptadora entre cages'),
  fam: 'mounts',
  ord: 4,
  kw: 'adaptadora adapter',
  v: { ab: ADAPTERS.map(([a, b]) => [a + '_' + b, L(`${parseInt(a)} to ${parseInt(b)} mm`, `${parseInt(a)} a ${parseInt(b)} mm`)]) },
  // without its post tab, and with it
  cat: each(
    ADAPTERS.flatMap(ab => [
      [ab, ''],
      [ab, '_post'],
    ]),
    ([[a, b], tab]) => [
      `adapter_${a}_${b}${tab}`,
      {
        scad: 'parts/cage_plates/cage_adapter_plate.scad',
        defs: { standard_a: a, standard_b: b, ...(tab ? { post_mount: 'bottom' } : {}) },
        zc: 'T/2',
        info: { T: 'T', blind: 'through ? 0 : 1', base_y: 'base_y' },
      },
    ],
  ),
  P: [PF.post],
  d: { ab: '30mm_60mm', post: false },
  at: it => [...it.p.ab.split('_').map(s => 'cage:' + s), 'ptop'],
  parts: it => ['adapter_' + it.p.ab + (it.p.post || onTop(it) ? '_post' : '')],
  post: it => plateBase(it, `adapter_${it.p.ab}_post`),
  // on a cage of the larger standard it goes the other way round
  rev: it => {
    const h = HOST(it);
    return h && h.t === 'cage' && h.p.std === it.p.ab.split('_')[1];
  },
  pose: it => [TYPES.adapter.rev(it) ? RY(Math.PI) : new M4()],
  sk: it => {
    const [a, b] = it.p.ab.split('_'),
      I = info('adapter_' + it.p.ab);
    return [port('sal', TYPES.adapter.rev(it) ? a : b, T(0, 0, I.T / 2), I.blind ? I.T / 2 : I.T, L('Output', 'Salida'))];
  },
});
