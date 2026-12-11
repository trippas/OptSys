// Gallery scene helper: one component of the compact kinematic mount in
// assembly coordinates (optical axis +Z, plate front face at z = 0, +Y up),
// exported to STL by docs/scenes/render.sh and placed by the scenes.
// Run with -D part="none" (no output from the part itself) and -D comp=...

include <../../parts/mirror_mounts/mirror_mount_kinematic.scad>

comp = "body"; // body, plate, metal, glass, knobs, post, holder, kelvin
knob_stl = "";  // thumbscrew knob in print orientation (outer face on z = 0)

post_l = 40;    // Ø12.7 post, M4 on top
holder_h = 30;  // post holder below it

z_head = z_ball - tip_h - l_adj;   // cap screw head underside

module balls() for (p = [A, B, P]) translate([p[0], p[1], z_ball]) sphere(d = bd, $fn = 32);
module rods(out = 0) if (kelvin) for (s = [-1, 1])
    translate([rod_end - pin_l - out, B[1] + s * g_half, z_rod]) rotate([0, 90, 0]) cylinder(d = pin_d, h = pin_l, $fn = 24);
module flat_glass() if (kelvin) translate([Af[0] - flat_w / 2, Af[1] - flat_w / 2, z_flat]) cube([flat_w, flat_w, flat_t]);
module screws() for (p = [A, B]) translate([p[0], p[1], z_head]) {
    cylinder(d = 3, h = l_adj, $fn = 24);
    translate([0, 0, -cap_head_k(adj)]) cylinder(d = cap_head_d(adj), h = cap_head_k(adj), $fn = 32);
}

if (comp == "body") body();
else if (comp == "plate") plate();
else if (comp == "metal") { balls(); rods(); screws(); }
else if (comp == "glass") {
    flat_glass();
    if (round_optic) translate([0, 0, -lip_t - optic_t]) cylinder(d = optic_d, h = optic_t, $fn = 96);
    else if (open_plate) translate([L, Bt, 0]) cube([S, S, 1]);           // beamsplitter on the front face
    else translate([L + 1, Bt + 1, 0]) cube([S - 2, S - 2, 1]);            // cut mirror on tape
}
else if (comp == "knobs") for (p = [A, B])
    translate([p[0], p[1], z_head - cap_head_k(adj)]) import(knob_stl);
else if (comp == "post") translate([post_x, Bt, post_z]) rotate([90, 0, 0]) {
    cylinder(d = 12.7, h = post_l, $fn = 64);
    translate([0, 0, -2]) cylinder(d = 3.8, h = 2.2, $fn = 16);         // M4 stud
}
else if (comp == "holder") translate([post_x, Bt - post_l + holder_h - 12, post_z]) rotate([90, 0, 0]) {
    difference() {
        union() {
            cylinder(d = 19, h = holder_h, $fn = 64);
            translate([0, 0, holder_h - 3]) cylinder(d = 32, h = 3, $fn = 64);   // base
        }
        translate([0, 0, -1]) cylinder(d = 13, h = holder_h - 3, $fn = 64);
    }
    translate([0, 0, 6]) rotate([0, 90, 0]) {                                 // lock knob
        cylinder(d = 4, h = 15, $fn = 16);
        translate([0, 0, 13]) cylinder(d = 11, h = 6, $fn = 32);
    }
}
else if (comp == "kelvin") {     // the plate's back face with its seats
    color("Gainsboro") render() plate();
    color("Silver") { balls(); rods(out = 0.6 * pin_l); }   // rods half slid in from the left edge
    color("LightCyan", 0.7) flat_glass();
}
