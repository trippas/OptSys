// One or two lids of black card between two plates. The frames come from the
// .scad; the card is 1 mm of its outline, stretched to the length of the lid.
part('cover', {
  n: L('Cage cover (card)', 'Cubierta de cage (cartulina)'),
  fam: 'mounts',
  ord: 4,
  kw: 'cover lid black card light tapa cubierta cartulina negra luz',
  v: { std: stdOpts(SK) },
  cat: each(SK, s => [
    'cover_' + s,
    {
      scad: 'parts/cage_covers/cage_cover.scad',
      defs: { standard: s },
      asm: false, // only the bodies of `code`; Orange because bodies are named by their colour, and the .scad uses SteelBlue
      code: `module frame_back() half_frame();
        module frame_front() rotate([0, 180, 0]) half_frame();
        module card_mm() linear_extrude(1) u2d(xc - card_t / 2, xc + card_t / 2, y_end);
        color("Orange") frame_back();
        color("Orange") frame_front();
        color("DimGray") card_mm();`,
      grp: { frame_back: 'back', frame_front: 'front', card_mm: 'card' },
      mat: { frame_back: 'body', frame_front: 'body', card_mm: '#1b1c1e' },
      info: { fl: 'fl' },
    },
  ]),
  P: [
    { k: 'L', n: L('Length', 'Largo'), u: 'mm', r: [15, 300, 0.5] },
    {
      k: 'lid',
      n: L('Lids', 'Tapas'),
      o: [
        ['top', L('Top', 'Arriba')],
        ['bot', L('Bottom', 'Abajo')],
        ['both', L('Both', 'Las dos')],
      ],
    },
  ],
  d: { std: '30mm', L: 40, lid: 'top' },
  at: it => ['cage:' + it.p.std],
  over: 1, // around what is between the plates; a real collision is still reported
  parts: it => ['cover_' + it.p.std],
  pose: (it, g) => {
    const { L: len, lid } = it.p,
      { fl } = info('cover_' + it.p.std);
    const m =
      g === 'back' ? T(0, 0, -len / 2) : g === 'front' ? T(0, 0, len / 2) : mul(T(0, 0, fl - len / 2), new M4().makeScale(1, 1, len - 2 * fl));
    return [...(lid === 'bot' ? [] : [m]), ...(lid === 'top' ? [] : [mul(RZ(Math.PI), m)])];
  },
});
