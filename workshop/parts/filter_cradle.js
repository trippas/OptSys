// Filter cradle: rests on the two lower rods of an OptSys 50 cage without upper rods. The filter leans on
// one of its two stations: its lower edge in the corner, 45 degrees or lean0 back from the vertical.
const leans = it => {
  const I = info('fcradle_50mm'),
    a = it.p.at === '45' ? 45 : I.lean0,
    [y, z] = it.p.at === '45' ? [I.y45, I.z45] : [I.y0, I.z0],
    up = -y / Math.cos(a * D2R); // from the corner to the axis, along the glass
  return { m: mul(T(0, 0, z - y * Math.tan(a * D2R) - I.len / 2), RX(a * D2R)), cy: it.p.h / 2 - up };
};
part('fcradle', {
  n: L('Filter cradle', 'Atril de filtros'),
  fam: 'plates',
  ord: 8,
  std: '50mm',
  kw: 'filter dichroic cradle easel 45 spectrometer filtro dicroico atril lp sp bp longpass shortpass bandpass',
  cat: {
    fcradle_50mm: {
      scad: 'parts/spectrometer/filter_cradle.scad',
      zc: 'len/2',
      info: { len: 'len', y0: 'y0', z0: 'z0', lean0: 'lean0', y45: 'y45', z45: 'z45' },
    },
  },
  P: [
    {
      k: 'at',
      n: L('Station', 'Posición'),
      o: [
        ['45', L('45 degrees', '45 grados')],
        ['0', L('"0 degrees" (5)', '«0 grados» (5)')],
        ['', L('No filter, the reference', 'Sin filtro, la referencia')],
      ],
    },
    { k: 'w', n: L('Width', 'Ancho'), u: 'mm', r: [20, 100, 1], if: p => p.at },
    { k: 'h', n: L('Height', 'Alto'), u: 'mm', r: [20, 100, 1], if: p => p.at },
    ...PF.filter.map(f => ({ ...f, if: p => p.at && (!f.if || f.if(p)) })),
  ],
  d: { at: '45', w: 50, h: 50, kind: 'nd', cut: 550, lo: 500, hi: 570, ang: 90, mirrors: false },
  at: () => ['cage:50mm'],
  parts: () => ['fcradle_50mm'],
  extra: it => {
    if (!it.p.at) return [];
    const { w, h } = it.p,
      { m, cy } = leans(it),
      band = Diagram.bandOf(it.p),
      t = 1.5;
    return [
      {
        geo: boxG(`fcr${w},${h},${cy.toFixed(2)}`, w, h, t, [0, cy, -t / 2 - 0.03]),
        m,
        mat: 'glass',
        tint: band ? `rgb(${Diagram.tintOf(it.p).map(x => Math.round(50 + 205 * x))})` : '#c9d2d6',
        name: L('Filter', 'Filtro') + (band && ' ' + band) + `, ${w} × ${h}`,
      },
    ];
  },
  opt: it => {
    if (!it.p.at) return [];
    const { m, cy } = leans(it);
    return [{ kind: 'filter', m, hw: it.p.w / 2, hh: it.p.h / 2, cy, t: it.p.ang / 100, q: it.p }];
  },
});
