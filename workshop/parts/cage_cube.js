part('cube', {
  n: L('Cage cube', 'Cubo de cage'),
  fam: 'mounts',
  ord: 5,
  std: '30mm',
  cat: { cube_30mm: { scad: 'parts/cage_cubes/cage_cube.scad', frame: 'c' } },
  apart: 22, // how far its bodies move when exploded
  P: [],
  d: {},
  at: () => ['end:30mm'],
  root: 'beam',
  off: () => T(0, 0, 20),
  parts: () => ['cube_30mm'],
  sk: it => [
    ...[
      ['z+', 0, L('Front output', 'Salida de frente')],
      ['x+', 90, L('+X output', 'Salida +X')],
      ['x-', -90, L('−X output', 'Salida −X')],
      ['z-', 180, L('Input', 'Entrada')],
    ]
      .filter(q => !(it.par && q[0] === 'z-'))
      .map(([k, a, n]) => port(k, '30mm', mul(RY(a * D2R), T(0, 0, 28)), 8, n)),
    { k: 'tapa', kind: 'qm39', m: T(0, 0, 0), n: L('Top cover (QM39)', 'Tapa de arriba (QM39)') },
  ],
});
