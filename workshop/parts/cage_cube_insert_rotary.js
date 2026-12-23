// Coverslip beamsplitter that turns in the top cover of the cage cube.
const insertRy = it => RY((225 + it.p.lado + it.p.fino) * D2R);
part('insert', {
  n: L('Rotary splitter for the cube', 'Divisor rotativo para el cubo'),
  fam: 'mirrors',
  ord: 3,
  kw: 'divisor beamsplitter cubreobjetos coverslip',
  cat: {
    insert_rot: {
      scad: 'parts/cage_cubes/cage_cube_insert_rotary.scad',
      frame: 'c',
      grp: { rotor: 'rotor', carrier: 'rotor' },
      spin: 'rotor',
      hwGrp: h => (h.k === 'cap' ? 'rotor' : null),
      hw: h => (h.k === 'grub' && h.l === 12 ? null : h), // the lock screw of the port is in the cube
    },
  },
  P: [
    {
      k: 'lado',
      n: L('Reflects to', 'Refleja hacia'),
      o: [
        [0, '+X'],
        [90, '−X'],
      ],
      num: 1,
    },
    { k: 'fino', n: L('Fine angle', 'Ajuste'), u: '°', r: [-15, 15, 0.1] },
    { k: 'R', n: L('Reflection', 'Reflexión'), u: '%', r: [0, 100, 1] },
  ],
  d: { lado: 0, fino: 0, R: 30 },
  at: () => ['qm39'],
  parts: () => ['insert_rot'],
  pose: (it, g) => [g === 'rotor' ? insertRy(it) : new M4()],
  extra: it => [
    {
      geo: geo('cover', () => {
        const g = discZ('cov0', 25, 0.17, -0.17).clone();
        g.rotateY(Math.PI / 2);
        return g;
      }),
      mat: 'glass',
      m: insertRy(it),
      name: L('Coverslip Ø25 × 0.17', 'Cubreobjetos Ø25 × 0,17'),
    },
  ],
  opt: it => [{ kind: 'split', m: mul(insertRy(it), RY(Math.PI / 2)), hw: 12.5, hh: 12.5, round: 1, R: it.p.R / 100 }],
});
