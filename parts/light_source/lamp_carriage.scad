// =====================================================================
//  OptSys - lamp carriage (50 mm cage)
//
//  Holds the socket of a 6 V microscope halogen lamp upright under the
//  optical axis. It grips the two lower rods like the cage post mount
//  (round split seats, one M4 pull screw each into a captive nut). The
//  cup is shorter along the axis than the socket is wide, so it stays open
//  at the front and back and leaves room for the mirror.
//  Design note: docs/design/lamp_carriage.md.
//
//  Printed lying on its front face, ASA or ABS.
//  Coordinates: optical axis +Z through the origin, +Y up.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the body is placed in its print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body]

/* [Lamp socket] */
// Outer diameter of the socket body, measured
socket_d = 29.1; // [20:0.05:34]
// Socket base to filament, measured: the filament lands on the axis
filament_h = 31.93; // [28:0.01:34]
// Diametral clearance of the cup around the socket
socket_fit = 0.6; // [0:0.05:1.5]
// How far each of the four ribs presses into the socket
rib_grip = 0.15; // [0:0.05:0.5]

/* [Carriage] */
// Length along the optical axis: less than the socket diameter
length = 26; // [16:0.5:28]
// Floor under the socket
floor_t = 2.4; // [1.6:0.2:5]
// Top of the cup walls, below the axis
cup_top = 22; // [20:0.5:26]

/* [Quality] */
$fn = 96;
chamfer_steps = 5;

/* [Hidden] */
standard = "50mm";
eps = 0.01;
screw = "M4";
s = cage_rod_spacing(standard);
rod_d = cage_rod_d(standard);
n_af = nut_af(screw); n_t = nut_t(screw);
head = [7, 4];               // M4 cap screw head
// the cage post mount's clamp with the owner's "OptSys 50" preset: lip_h 2 (wraps more of
// the rod, so the screw grips it well), hinge 2.3
clamp = split_clamp(s, rod_d, 0.1, 2, 0.4, 1, 1, 2.3, 3, 2,
                    clearance_d(screw), head[0], head[1], n_af, n_t, nut_fit(), 1.2);
function cl(key) = split_clamp_get(clamp, key);
base_y = floor(min(cl("base_need"), -filament_h - floor_t) * 2) / 2;
cup_d = socket_d + socket_fit;
wall_x = cup_d / 2 + 2.4;    // half width of the cup block
rib_r = 1;
zc = length / 2;             // clamp screws and socket axis
nut_x0 = cl("nut_x0");
slot_d = cl("slot_d");
clamp_end = nut_x0 - 2;
clamp_min = cl("x_head") - cl("nut_x1") + 0.8 * n_t;
clamp_len = screw_len_fit(clamp_min, cl("x_head") - clamp_end);

assert(length < cup_d, "length closes the circle: keep it below the socket diameter");
assert(wall_x <= nut_x0 - 0.5, "The socket is too wide: the cup reaches the clamp nuts");
assert(clamp_len != undef, "No stock clamp screw fits");

module body() {
    difference() {
        union() {
            render(convexity = 4) chamfered_extrude(length, 0.2, chamfer_steps, eps)
                split_clamp_profile2d(clamp, base_y, 1, 0.5);
            translate([-wall_x, base_y + 1, 0]) cube([2 * wall_x, -cup_top - base_y - 1, length]);
        }
        // socket cup with four ribs
        translate([0, 0, zc]) difference() {
            translate([0, -filament_h, 0]) rotate([-90, 0, 0]) cylinder(d = cup_d, h = filament_h);
            for (a = [50, 130, 230, 310]) rotate([0, a, 0])
                translate([0, -filament_h - eps, socket_d / 2 - rib_grip + rib_r]) rotate([-90, 0, 0])
                    cylinder(r = rib_r, h = filament_h + 2, $fn = 24);
        }
        // push-out hole
        translate([0, base_y - 1, zc]) rotate([-90, 0, 0]) cylinder(d = 10, h = -filament_h - base_y + 2);
        // clamp screws from the outer faces, nuts in from the front face
        for (m = [0, 1]) mirror([m, 0, 0]) {
            translate([clamp_end, cl("clamp_y"), zc]) rotate([0, 90, 0])
                cylinder(d = clearance_d(screw), h = cl("x_out") - clamp_end + 1, $fn = 48);
            translate([cl("x_head"), cl("clamp_y"), zc]) rotate([0, 90, 0]) cylinder(r = cl("ccb_r"), h = head[1] + 1);
            captive_nut_slot_v([nut_x0 + slot_d / 2, cl("clamp_y"), zc], "x", n_af, n_t, length, nut_fit());
        }
    }
}

echo(str("Lamp carriage ", 2 * cl("x_out"), " wide, ", length, " long, bottom ", -base_y,
         " under the axis; 2x M4 x ", clamp_len, " cap screw and 2x M4 nut"));

if (part == "body") body();
else {
    translate([0, 0, -zc]) body();
    %for (x = [-s / 2, s / 2]) translate([x, -s / 2, -50]) cylinder(d = rod_d, h = 100);
    %translate([0, -filament_h, 0]) rotate([-90, 0, 0]) cylinder(d = socket_d, h = 20);
    %sphere(d = 3);
    viewer_hardware([for (m = [-1, 1]) ["cap", 4, clamp_len, [m * cl("x_head"), cl("clamp_y"), 0], [-m, 0, 0]]]);
}
