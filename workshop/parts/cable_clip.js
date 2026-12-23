part('clip', {
  n: L('Cable clip', 'Clip de cable'),
  fam: 'mounts',
  ord: 10,
  cat: each([4, 6], d => [
    'clip_' + d,
    { scad: 'parts/accessories/cable_clip.scad', defs: { rod_d: d, cables: 2 }, zc: 'clip_w/2', mat: { '*': 'second' } },
  ]),
  P: [
    {
      k: 'q',
      n: L('Rod', 'Varilla'),
      o: [
        [0, L('Top right', 'Arriba, derecha')],
        [1, L('Top left', 'Arriba, izquierda')],
        [2, L('Bottom left', 'Abajo, izquierda')],
        [3, L('Bottom right', 'Abajo, derecha')],
      ],
      num: 1,
    },
  ],
  d: { q: 0 },
  at: () => ALL_CAGES.filter(c => c !== 'cage:100mm'), // Ø4 and Ø6 rods
  thin: 1,
  parts: it => [HOST(it)?.p.std === '16mm' ? 'clip_4' : 'clip_6'],
  pose: it => {
    const s = HOST(it)?.p.std;
    if (!s) return [new M4()];
    const [x, y] = quad(s)[it.p.q];
    return [mul(T(x, y, 0), RZ(x > 0 ? -Math.PI / 2 : Math.PI / 2))];
  },
});
