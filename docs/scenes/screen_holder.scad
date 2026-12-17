// Gallery scene: the screen holder with a 75 x 75 x 3 card on a post,
// turned so the optical frame's +Y (up) is the viewer's +Z. Uses the part's
// modules directly, with its defaults (card 75 x 75 x 3, screen centre 46
// above the post top, post axis 1.65 behind the screen face).
use <../../parts/screens/screen_holder.scad>

rotate([90, 0, 0]) {
    color("SteelBlue") to_optical() screen_holder();
    color([0.95, 0.95, 0.92]) translate([-37.5, -37.5, -3]) cube([75, 75, 3]);
    color("Silver") translate([0, -46, -1.65]) rotate([90, 0, 0]) cylinder(d = 12.7, h = 45, $fn = 64);
}
