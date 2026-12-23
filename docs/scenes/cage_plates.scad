// Gallery scenes of the lens cage plate (parts/cage_plates). Parts exported
// by docs/scenes/render.sh into dir.
//   standards  the four standards on their rods, the bellows recess only on
//              the 100 mm plate (its default)
//   mounts     70 mm plates, exploded: lens + retaining ring, QM42 receptor
//              with an L39 adapter, BQ42 bayonet with its spring ring
//   rods       60 mm plates with rod_mount = compliant, through and mixed
//   both       60 mm bayonet plate cut in half, an L39 adapter on each face

use <../../lib/optsys.scad>

scene = "standards"; // [standards, mounts, rods, both]
dir = ".";

module part(name) import(str(dir, "/", name, ".stl"));
module rods(standard, z0 = -6, h = 34) {
    c = cage_rod_spacing(standard) / 2;
    color("Silver") for (x = [-c, c], y = [-c, c]) translate([x, y, z0]) cylinder(d = cage_rod_d(standard) - 0.02, h = h, $fn = 48);
}
module label(txt, y) color("DimGray") translate([0, y, 0]) linear_extrude(1) text(txt, size = 8, halign = "center", valign = "top", font = "Liberation Sans:style=Bold");

// scene "both": bayonet adapters locked on the two faces of a plate, cut in half
s = bayonet_named("BQ42");
t = 10;     // plate_t
// the cut plane (y = 0) crosses a lug of each adapter: front right, back left
module half() difference() { children(); translate([-60, -120, -40]) cube([120, 120, 100]); }
module back() translate([0, 0, t]) rotate([180, 0, 0]) rotate(-bay_turn(s)) children();   // as in bayonet_receptor_cut_double
module adapter() translate([0, 0, t + bay_gap(s) - bay_spigot_l(s)]) part("qm_3");
module spring() translate([0, 0, t]) bayonet_spring(s, 0.9, 0, 0.7);                      // squeezed to the locked gap

if (scene == "standards")
    for (s = [["50mm", 0, "50 mm"], ["60mm", 88, "60 mm"], ["70mm", 186, "70 mm"], ["100mm", 298, "100 mm"]]) translate([s[1], 0, 0]) {
        color("SteelBlue") part(str("cp_", s[0]));
        rods(s[0]);
        label(s[2], -cage_plate_w(s[0]) / 2 - 12);
    }
else if (scene == "mounts") {
    p = 112;
    color("SteelBlue") part("cp_70mm");
    color("PaleTurquoise") translate([0, 0, 24]) cylinder(d = 48, h = 3, $fn = 128);
    color("Orange") translate([0, 0, 40]) part("cp_ring");
    label("Lens + retaining ring", -56);
    translate([p, 0, 0]) {
        color("SteelBlue") part("cp_qm");
        color("Orange") translate([0, 0, 34]) part("qm_0");
        label("QM42 quick mount", -56);
    }
    translate([2 * p, 0, 0]) {
        color("SteelBlue") part("cp_bq");
        color("DimGray") translate([0, 0, 22]) part("cp_spring");
        color("Orange") translate([0, 0, 40]) part("qm_3");
        label("BQ42 bayonet", -56);
    }
}
else if (scene == "both") {
    color("SteelBlue") half() part("cp_bq60");
    color("Orange") half() adapter();
    color("Goldenrod") half() back() adapter();
    color("DimGray") half() { spring(); back() spring(); }
}
else for (m = [["compliant", 0], ["through", 1], ["mixed", 2]]) translate([m[1] * 98, 0, 0]) {
    color("SteelBlue") part(str("cp_", m[0]));
    rods("60mm");
    label(m[0], -50);
}
