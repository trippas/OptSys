// Filter cradle: rests on the two lower rods of an OptSys 50 cage without upper rods.
part('fcradle', {
  n: L('Filter cradle', 'Atril de filtros'),
  fam: 'plates',
  ord: 8,
  std: '50mm',
  kw: 'filter dichroic cradle easel 45 spectrometer filtro dicroico atril',
  cat: { fcradle_50mm: { scad: 'parts/spectrometer/filter_cradle.scad', zc: 'len/2' } },
  P: [],
  d: {},
  at: () => ['cage:50mm'],
  parts: () => ['fcradle_50mm'],
});
