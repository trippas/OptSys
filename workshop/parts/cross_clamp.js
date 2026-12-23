// One bore on a Ø10 post, the other holds a rod across it. The posts of the page are
// Ø10, so what changes is the bore of the rod.
const BORES = { 4: 'rod4', 6: 'rod6', 8: 'rod8', 10: 'post10', 12.7: 'post12_7' };
const DIAS = ['4', '6', '8', '10', '12.7'],
  diaOpts = DIAS.map(d => [d, 'Ø' + (LANG === 'es' ? d.replace('.', ',') : d)]);
const hrod = d => (d === '6' ? 'hrod' : 'hrod' + d); // the OPM32 rod goes in `hrod`
// a Ø4 rod goes in half A (the jaws of half B are too stiff for it), so the post goes in B
const turned = d => d === '4';
const crossD = it => info('cross_' + it.p.d).D;
// bore B on the post, and bore A where bore B usually is
const crossOff = it => (turned(it.p.d) ? mul(RY(Math.PI), RZ(Math.PI / 2), T(0, 0, crossD(it))) : T(0, 0, 0));

part('cross', {
  n: 'Cross clamp',
  fam: 'structure',
  ord: 6,
  kw: 'mordaza cruzada nuez',
  v: { d: diaOpts.map(([d, t]) => [d, L('Rod ', 'Barra ') + t]) },
  cat: each(DIAS, d => [
    'cross_' + d,
    {
      scad: 'parts/clamps/cross_clamp.scad',
      frame: 'c',
      defs: turned(d) ? { bore_a: BORES[d], bore_b: 'post10' } : { bore_a: 'post10', bore_b: BORES[d] },
      info: { D: 'D' },
    },
  ]),
  apart: 16, // how far its bodies move when exploded
  P: [],
  d: { d: '6' },
  at: () => ['pst'],
  parts: it => ['cross_' + it.p.d],
  yaw: 1,
  off: crossOff,
  sk: it => [
    {
      k: 'barra',
      kind: hrod(it.p.d),
      m: mul(crossOff(it).invert(), T(0, 0, -crossD(it)), RY(Math.PI / 2)),
      n: L('Bore for the rod', 'Agujero de la barra'),
    },
  ],
});

// A plain rod or post for the other bore of the clamp
part('bar', {
  n: L('Plain rod', 'Barra lisa'),
  fam: 'structure',
  ord: 7,
  kw: 'varilla post rod bar',
  v: { d: diaOpts },
  P: [{ k: 'L', n: L('Length', 'Largo'), u: 'mm', r: [40, 600, 5] }],
  d: { d: '6', L: 150 },
  at: it => [hrod(it.p.d)],
  off: it => T(0, 0, -it.p.L / 2),
  rods: it => [{ d: +it.p.d, x: 0, y: 0, z0: 0, z1: it.p.L }],
  bom: it => [[L('Ground rod', 'Varilla rectificada') + ` Ø${it.p.d} × ${it.p.L}`, 1]],
});
