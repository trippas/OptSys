// Gallery scene: two lids of black card, the top one lifted off, on a 30 mm
// cage between two plates 60 apart. Uses the part's modules directly, with its
// defaults (30mm, gap 60).
use <../../parts/cage_covers/cage_cover.scad>
$fn = 96;

module plate() linear_extrude(10) difference() {
    offset(3) square(38, center = true);
    circle(d = 26);
}

rotate([90, 0, 0]) {
    color("Silver") for (x = [-15, 15], y = [-15, 15]) translate([x, y, -22]) cylinder(d = 6, h = 104);
    color("Gainsboro") for (z = [-10.25, 59.75]) translate([0, 0, z]) plate();
    translate([0, 34, 0]) lid(true);
    rotate(180) lid();
}
