const stageTop = it => mul(T(0, info('rstage').top, 0), RY(it.p.ang * D2R));
part('rstage', {
  n: L('Rotation stage', 'Platina giratoria'),
  fam: 'mounts',
  ord: 8,
  kw: 'rotacion platina rotation stage',
  cat: {
    rstage: {
      scad: 'parts/stages/rotation_stage.scad',
      frame: 'c',
      info: { top: 'z_top' },
      grp: { table_body: 'table', table_scale: 'table' },
      mat: { table_body: 'dark', table_scale: 'white', base_index: 'white', collar: 'third' },
    },
  },
  P: [{ k: 'ang', n: L('Angle', 'Ángulo'), u: '°', r: [-180, 180, 1] }],
  d: { ang: 0 },
  root: 'table',
  parts: () => ['rstage'],
  pose: (it, g) => [g === 'table' ? RY(it.p.ang * D2R) : new M4()],
  sk: it => [
    { k: 'tapa', kind: 'plat', m: stageTop(it), n: L('Table', 'Plato') },
    { k: 'm6', kind: 'm6', m: stageTop(it), n: L('M6 thread of the table', 'Rosca M6 del plato') },
  ],
  ex: 'tapa,m6',
});
