// Four cage rods. Everything on a cage slides along its `cage:<standard>` socket.
part('cage', {
  n: L('Cage rods', 'Varillas de cage'),
  fam: 'structure',
  ord: 1,
  kw: 'varillas rods barras bars',
  v: { std: stdOpts(SK) },
  P: [{ k: 'L', n: L('Length', 'Largo'), u: 'mm', r: [40, 600, 5] }],
  d: { std: '30mm', L: 150 },
  at: it => ['port:' + it.p.std, 'pair:' + it.p.std],
  root: 'beam',
  off: (it, sk) => (sk.kind.startsWith('pair') ? T(0, 0, -it.p.L / 2) : T(0, 0, 0)),
  sk: it => [
    { k: 'eje', kind: 'cage:' + it.p.std, m: T(0, 0, 0), lin: [0, it.p.L], n: L('On the rods', 'Sobre las varillas') },
    ...cageEnds(it).slice(0, it.par && !it.sk.startsWith('par') ? 1 : 2),
  ],
  rods: it => quad(it.p.std).map(([x, y]) => ({ d: STD[it.p.std].rod, x, y, z0: -(it._dep || 0), z1: it.p.L })),
  bom: it => [[L('Ground rod', 'Varilla rectificada') + ` Ø${STD[it.p.std].rod} × ${it.p.L + (it._dep || 0)}`, 4]],
});
