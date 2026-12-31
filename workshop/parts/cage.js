// Four cage rods. Everything on a cage slides along its `cage:<standard>` socket.
// The two upper ones can be shorter, or missing: a stretch open from above.
const upper = it => (it.p.up === 'no' ? null : it.p.up === 'part' ? [Math.min(it.p.u0, it.p.u1), Math.min(it.p.L, Math.max(it.p.u0, it.p.u1))] : [0, it.p.L]);
part('cage', {
  n: L('Cage rods', 'Varillas de cage'),
  fam: 'structure',
  ord: 1,
  kw: 'varillas rods barras bars',
  v: { std: stdOpts(SK) },
  P: [
    { k: 'L', n: L('Length', 'Largo'), u: 'mm', r: [40, 600, 5] },
    {
      k: 'up',
      n: L('Upper rods', 'Varillas de arriba'),
      o: [
        ['all', L('As long as the lower ones', 'Como las de abajo')],
        ['part', L('Shorter', 'Más cortas')],
        ['no', L('None', 'Sin varillas')],
      ],
    },
    { k: 'u0', n: L('From', 'Desde'), u: 'mm', r: [0, 600, 1], if: p => p.up === 'part' },
    { k: 'u1', n: L('To', 'Hasta'), u: 'mm', r: [0, 600, 1], if: p => p.up === 'part' },
  ],
  d: { std: '30mm', L: 150, up: 'all', u0: 0, u1: 100 },
  at: it => ['port:' + it.p.std, 'pair:' + it.p.std, 'arm:' + it.p.std],
  root: 'beam',
  off: (it, sk) => (sk.kind.startsWith('pair') ? T(0, 0, -it.p.L / 2) : T(0, 0, 0)),
  sk: it => [
    { k: 'eje', kind: 'cage:' + it.p.std, m: T(0, 0, 0), lin: [0, it.p.L], n: L('On the rods', 'Sobre las varillas') },
    ...cageEnds(it).slice(0, it.par && !it.sk.startsWith('par') ? 1 : 2),
  ],
  rods: it =>
    quad(it.p.std).flatMap(([x, y]) => {
      const u = y > 0 ? upper(it) : [0, it.p.L];
      return u && u[1] > u[0] ? [{ d: STD[it.p.std].rod, x, y, z0: u[0] || -(it._dep || 0), z1: u[1] }] : [];
    }),
  bom: it => {
    const n = l => L('Ground rod', 'Varilla rectificada') + ` Ø${STD[it.p.std].rod} × ${fmt(l)}`,
      all = it.p.L + (it._dep || 0),
      u = upper(it),
      up = u ? u[1] - u[0] + (u[0] ? 0 : it._dep || 0) : 0;
    return up === all ? [[n(all), 4]] : [[n(all), 2], ...(up > 0 ? [[n(up), 2]] : [])];
  },
});
