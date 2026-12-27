// Gallery scene: the 50 mm slit cage plate fully open, its cover beside it
// (docs/slit_cage_plate_large_exploded.png): plate with the bent flexures,
// wedge and knob, steel blades over their magnets, cover. Rendered by
// docs/scenes/render.sh.
use <../../lib/optsys.scad>
use <../../parts/cage_plates/slit_cage_plate_large.scad>

$fn = 96;
d = 0.5;                  // opening of each jaw
st = slit_stack();        // of the part's defaults

color("SteelBlue") plate(d);
color("Goldenrod") translate([0, st[1], st[0]]) wedge();
color("Silver") translate([d, 0, 0]) steel_right();
color("Silver") translate([-d, 0, 0]) steel_left();
color("DimGray") translate([0, st[2][0], st[2][1]]) rotate([-90, 0, 0]) cylinder(d = 3, h = st[2][2], $fn = 24);
color("DimGray") translate([0, st[3][0], st[2][1]]) rotate([-90, 0, 0]) knurled_body(st[3][1], st[3][2], "straight", 1.6, 0.8, c = 0.6);
color("DarkOrange") translate([34 + st[5], 0, 0]) cover();
color("Gainsboro") for (m = [-1, 1]) translate([m * (st[4][0] + d), st[4][1], st[4][2]]) cylinder(d = st[4][3], h = st[4][4]);
