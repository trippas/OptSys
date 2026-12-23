part('screenh', {
  n: L('Screen holder', 'Porta-pantalla'),
  fam: 'mounts',
  ord: 6,
  kw: 'pantalla screen tarjeta card',
  cat: {
    screen_holder: {
      scad: 'parts/screens/screen_holder.scad',
      defs: { card_w: 75, card_h: 75 },
      info: { base_y: 'y_base', pc: 'pc' },
    },
  },
  P: [{ k: 'w', n: L('Card', 'Tarjeta'), o: [50, 75, 100].map(w => [w, `${w} × ${w}`]), num: 1 }],
  d: { w: 75 },
  at: () => ['ptop'],
  root: 'head',
  parts: () => ['screen_holder'],
  post: () => [0, info('screen_holder').base_y, -info('screen_holder').pc],
  extra: it => [
    {
      geo: boxG('card' + it.p.w, it.p.w, it.p.w, 3, [0, it.p.w / 2 - 37.5, -1.5]),
      mat: 'card',
      name: L('Card', 'Tarjeta') + ` ${it.p.w} × ${it.p.w} × 3`,
    },
  ],
  opt: it => [{ kind: 'screen', z: 0.02, hw: it.p.w / 2, hh: it.p.w / 2, cy: it.p.w / 2 - 37.5 }],
  screen: 1,
});
