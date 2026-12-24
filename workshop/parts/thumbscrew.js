// The knobs that the screws of other parts carry (hardware of kind `kcap`):
// knob_m<screw>_<diameter>. Not in the gallery.
part('knobs', {
  hidden: 1,
  cat: each(
    [
      ['m3_10', { screw: 'M3', screw_l: 20, d: 10, h: 7, knurl_pitch: 1.3, knurl_depth: 0.5 }],
      ['m3_12', { screw: 'M3', screw_l: 12, d: 12, h: 7 }],
      ['m4_14', { screw: 'M4', screw_l: 16, d: 14, h: 9 }],
      ['m4_16', { screw: 'M4', screw_l: 16, d: 16, h: 9 }],
    ],
    ([k, defs]) => [
      'knob_' + k,
      {
        scad: 'parts/thumbscrews/thumbscrew.scad',
        defs,
        asm: false,
        code: 'color("Orange") translate([0, 0, -(h - hk)]) knob();',
        mat: { '*': 'second' },
        hw: () => null, // its nut comes with each screw
      },
    ],
  ),
});
