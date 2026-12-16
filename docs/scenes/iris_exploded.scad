// Gallery scene: the 30 mm iris cage plate exploded along the optical axis
// (docs/iris_cage_plate_exploded.png): plate, rotor with the lever, stator,
// the ten leaves half closed, retaining ring. Rendered by docs/scenes/render.sh.
use <../../parts/cage_plates/iris_cage_plate.scad>

gap = 14;                 // between the exploded parts
t = 0.5;                  // leaves half way to the stop
st = iris_stack();       // [z_rotor, z_stator, z_leaves, beta_stop, k] of the part's defaults
b = t * st[3];

color("SteelBlue") iris_plate();
color("SlateGray") translate([0, 0, st[0] + gap]) rotate(st[4] * b) rotor();
color("Goldenrod") translate([0, 0, st[1] + 2 * gap]) stator();
for (i = [0:9]) color([0.18, 0.18, 0.2]) translate([0, 0, st[2] + 3 * gap]) leaf_at(i, b);
color("Orange") translate([0, 0, st[2] + 4 * gap]) ring();
