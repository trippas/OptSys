// =====================================================================
//  OptSys - lamp carriage (50 mm cage)
//
//  Holds the socket of a 6 V microscope halogen lamp upright under the
//  optical axis. It rides on the two lower rods (closed V seats, one M3
//  set screw each in a captive nut): slide it to move the filament along
//  the axis, turn the socket in its cup to center the filament.
//  Design note: docs/design/lamp_carriage.md.
//
//  Printed standing on its bottom (cup open upward), ASA or ABS; no supports.
//  Coordinates: optical axis +Z through the origin, +Y up.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the body is placed in its print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body]
// Show key data in the preview (F5) only
show_dims = true;

/* [Lamp socket] */
// Outer diameter of the socket body, measured
socket_d = 29.1; // [15:0.05:34]
// Socket base to filament, measured: the filament lands on the axis
filament_h = 31.93; // [27:0.01:34]
// Diametral clearance of the cup around the socket
socket_fit = 0.6; // [0:0.05:1.5]
// How far each of the four ribs presses into the socket
rib_grip = 0.15; // [0:0.05:0.5]
// Width of the wire slot, at the front and at the back
wire_w = 9; // [4:0.5:14]

/* [Carriage] */
// Length along the optical axis
depth = 33; // [31:0.5:45]
// Floor under the socket
floor_t = 2.4; // [1.6:0.2:5]

/* [Quality] */
$fn = 96;

/* [Hidden] */
standard = "50mm";
eps = 0.01;
rod_d = cage_rod_d(standard);
rod_c = cage_rod_spacing(standard) / 2;
screw = "M3";
nut_wall = 1.2;          // set screw nut to the top face
width = 63;              // as the 50 mm plates
zs = depth / 2 - 7;      // set screws near the front face: the nuts go in from there
corner_r = 3;
g = rod_grub_slot(rod_d, rod_play(), screw, nut_fit(), 0.2);
y_top = -rod_c + g[1] + nut_wall;
y_bot = -filament_h - floor_t;
cup_d = socket_d + socket_fit;
rib_r = 1;

assert(y_top <= -18, "The top of the carriage reaches the beam");
assert(depth / 2 - cup_d / 2 >= 1.6, "Increase depth: the cup wall is too thin");
assert(rod_c - (nut_af(screw) + nut_fit()) / 2 - cup_d / 2 >= 1.5, "The socket is too wide: the cup reaches the set screw nuts");
assert(-filament_h - floor_t <= -rod_c - rod_d / 2 - 2, "filament_h is too small: the floor cuts into the rod seats");

module body() {
    difference() {
        // block, rounded corners seen from the front
        translate([0, 0, -depth / 2]) linear_extrude(depth)
            translate([0, (y_top + y_bot) / 2]) offset(r = corner_r)
                square([width - 2 * corner_r, y_top - y_bot - 2 * corner_r], center = true);
        // socket cup with four ribs
        difference() {
            translate([0, -filament_h, 0]) rotate([-90, 0, 0]) cylinder(d = cup_d, h = y_top + filament_h + 1);
            for (a = [45 : 90 : 315]) rotate([0, a, 0])
                translate([0, -filament_h - eps, socket_d / 2 - rib_grip + rib_r]) rotate([-90, 0, 0])
                    cylinder(r = rib_r, h = y_top + filament_h + 2, $fn = 24);
        }
        // wire slot, open upward at both ends of the carriage
        translate([-wire_w / 2, -filament_h, -depth]) cube([wire_w, y_top + filament_h + 1, 2 * depth]);
        // push-out hole
        translate([0, y_bot - 1, 0]) rotate([-90, 0, 0]) cylinder(d = 10, h = floor_t + 2);
        // rod seats and set screw nuts (slots open on the front face)
        for (s = [-1, 1]) translate([s * rod_c, -rod_c, 0])
            rod_grub_seat_cut(rod_d, 100, rod_play(), screw, nut_fit(), -depth / 2 - 1, depth / 2,
                              zs, depth / 2, g[1] + nut_wall + 1, c_end = 0.2,
                              ends = [[-depth / 2, -1], [depth / 2, 1]]);
    }
}

echo(str("Lamp carriage ", width, " x ", y_top - y_bot, " x ", depth, "; bottom ", -y_bot,
         " under the axis; 2x M3 nut and 2x M3 x 4 set screw"));

if (part == "body") translate([0, 0, -y_bot]) rotate([90, 0, 0]) body();
else {
    body();
    %for (s = [-1, 1]) translate([s * rod_c, -rod_c, -60]) cylinder(d = rod_d, h = 120);
    %translate([0, -filament_h, 0]) rotate([-90, 0, 0]) cylinder(d = socket_d, h = 20);
    %sphere(d = 3);
}
