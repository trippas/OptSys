const IRIS_N = 10; // leaves
const leverAngle = d => (2 * Math.asin(Math.max(0, Math.min(1, (18.6 - d) / 49.6)))) / 1.83337; // rad
part('iris', {
  n: 'Iris',
  fam: 'plates',
  ord: 5,
  kw: 'diafragma diaphragm',
  std: '30mm',
  cat: {
    iris_30mm: {
      scad: 'parts/cage_plates/iris_cage_plate.scad',
      zc: 'T/2',
      info: { base_y: 'base_y' },
      drop: /leaf_at/, // one leaf, placed by `pose` for each aperture
      code: 'color("Black") translate([-pivot_r, 0, 0]) leaf();',
      grp: { rotor: 'rotor', leaf: 'leaf' },
      spin: 'rotor',
      mat: { rotor: 'second', stator: 'third', leaf: 'dark', ring: 'body' },
    },
  },
  P: [{ k: 'd', n: L('Aperture', 'Abertura'), u: 'mm', r: [1.5, 18, 0.1] }, PF.post],
  d: { d: 10, post: false },
  at: () => ['cage:30mm', 'ptop'],
  parts: () => ['iris_30mm'],
  post: it => plateBase(it, 'iris_30mm'),
  pose: (it, g) => {
    const a = leverAngle(it.p.d);
    if (g === 'rotor') return [RZ(a)];
    if (g === 'leaf')
      return Array.from({ length: IRIS_N }, (_, i) => mul(RZ((i * 2 * Math.PI) / IRIS_N), T(12.4, 0, 0.44 + 5), RZ(a / 0.545445)));
    return [new M4()];
  },
  opt: it => [{ kind: 'stop', z: 1.4, r: it.p.d / 2, R: 16 }],
});
