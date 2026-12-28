// =====================================================================
//  OptSys - grating mount for the spectrometer case
//
//  Holds the owner's reflection grating, glued on a metal L with a round
//  stem under its foot, on the grating seat of the case
//  (parts/spectrometer/spectrometer_case.scad). A disc drops in the seat,
//  held by two M4 screws from under the base in captive nuts. The stem goes
//  down a split column until the foot rests on its top face: that sets the
//  height of the grating. Turn the grating by hand, then lock it.
//  Clamp: the jaw clamp of the cross clamp (lib/rod_seats.scad), a closed
//  100 deg V seat, an M3 cap screw and a captive nut. One jaw is one body
//  with the disc; a gap separates the other from it, and a relief slit
//  leaves a thin web between the two, so it closes over its whole height.
//  Design note: docs/design/grating_mount.md.
//
//  Printed as it stands, disc on the bed, without supports.
//  Coordinates: stem axis (the pivot of the case) on Z through the origin,
//  underside of the disc at z = 0, the arms of the case toward -Y, the
//  camera arm at +X.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the mount prints as it stands)
part = "assembly"; // [assembly:Assembly (view\, with the grating and its seat), mount:Mount]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Grating] */
// Stem diameter, at its thickest: it has to go in
stem_d = 4.2; // [3:0.05:8]
// Stem length, from the underside of the foot
stem_l = 23.5; // [10:0.1:40]
// Underside of the foot to the middle of the grating: sets the height of the column
grating_h = 13.5; // [8:0.1:25]

/* [Clamp] */
// Included angle of the V seat
rod_v_angle = 100; // [60:1:150]
// Width of the slit that closes
slit_w = 1.5; // [0.8:0.1:3]
// Wall beside the stem
jaw_t = 5; // [3:0.1:8]
// Web that joins the two jaws: thinner closes more easily
web_t = 2.4; // [1.6:0.1:5]

/* [Disc] */
// Disc height
disc_h = 8; // [8:0.16:8.48]
// Disc diameter, in the Ø40.4 seat of the case
disc_d = 40; // [39:0.1:40.2]

/* [Edges] */
// 45 deg chamfer of the edges (0 = none)
edge_chamfer = 0.2; // [0:0.1:1]
// 45 deg chamfer on both ends of the bore
bore_chamfer = 0.5; // [0:0.1:1.5]

/* [View] */
// Turn of the grating toward the camera arm (10.5: 550 nm at the middle of the sensor)
grating_turn = 10.5; // [-45:0.5:45]

/* [Quality] */
// Layer height: the column and the nut slots land on it
layer_h = 0.16; // [0.08:0.01:0.32]
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
// spectrometer_case.scad, with its defaults (base_t 6.4): change them with it
case_axis = 44.4;         // optical axis over the table
case_seat = 7.84;         // floor of the seat over the table
case_floor = 3.52;        // seat floor to the seats of the screw heads
case_screw_r = 14;        // arc slots, 10 deg to each side
case_seat_d = 40.4;
case_seat_t = 1.6;
screw = "M4";
screw_l = 10;
tip_room = 0.3;           // over the tips of the screws
gap = 1;                  // around the free jaw, through the disc
relief_w = 1.5;           // relief slit in front of the stem
relief_l = 8;             // its length from the bore
gap_x = 3;                // the gap goes this far past the web, so the disc does not hold it
wall = 1.2;
// grating and its L, from the owner's photos (view only)
foot = [17.6, 19.6, 7.7, 2.65];     // width, in front of the stem, behind it, thickness
back = [4.1, 27.4];                 // upright: thickness, height from the underside of the foot
blank = [18.5, 3.3, 18.6];          // grating blank
face_y = 0.7;                       // its face, behind the stem axis
ruled = 17;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
hole_r = jaw_hole_r(stem_d);
col_w = jaw_width(stem_d, jaw_t);
col_back = jaw_end_y(stem_d);                          // stem axis to the end face of the jaws
col_front = hole_r + relief_l + web_t;                 // and to the front of the web
col_h = floor((case_axis - case_seat - grating_h) / layer_h + 1e-6) * layer_h;
clamp_l = jaw_screw_l(stem_d, col_w, layer_h);
stem_out = stem_l - col_h;                             // stem past the underside, in the pivot hole of the base

nut_ac_ = nut_ac(nut_af(screw) + nut_fit());
tip_z = screw_l - case_floor;                          // tips of the M4 screws
nut_z1 = kin_layers(tip_z + tip_room, layer_h);        // roof of the nut slots
nut_z0 = floor((tip_z - nut_t(screw) - 0.2) / layer_h + 1e-6) * layer_h;   // the nuts rest here, full of thread

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
jaw_clamp_check(stem_d, col_w, slit_w, layer_h);
assert(col_h >= disc_h + jaw_head_r() * 2 + 1, "grating_h is too large: no room for the clamp screw between the disc and the foot");
assert(col_h / 2 - jaw_head_r() >= disc_h, "disc_h is too large: it covers the head of the clamp screw");
assert(stem_out <= case_seat - 0.5, str("stem_l: the stem reaches the table, ", fmt1(case_seat - 0.5 + col_h), " at most"));
assert(stem_out <= 0 || stem_d <= clearance_d(screw) - 0.2, "stem_d: the stem is longer than the column and does not go in the pivot hole of the base");
assert(disc_h - nut_z1 >= 1, "disc_h is too small: too little roof over the nuts");
assert(case_screw_r - nut_ac_ / 2 - col_w / 2 - gap >= wall, "jaw_t is too large: the gap comes too close to the nuts");
assert(norm([col_w / 2 + gap, col_front + gap]) <= disc_d / 2 - 2, "web_t is too large: the gap comes too close to the edge of the disc");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("Grating mount: stem Ø", stem_d, ", V ", rod_v_angle, " deg, rod_play ", rod_play(), "; column ", fmt2(col_h), " high, grating ",
         fmt2(case_seat + col_h + grating_h), " over the table (axis ", case_axis, "), disc Ø", disc_d, " x ", disc_h));
echo(str("Screws: clamp M3 x ", clamp_l, " cap + nut; 2x M4 x ", screw_l, " cap from under the base + nuts"));
echo(stem_out > 0 ? str("Stem: ", fmt1(stem_out), " into the pivot hole of the base (no screw there)")
                  : str("Stem: ends ", fmt1(-stem_out), " over the underside"));

// ---------------------------------------------------------------------
// Mount
// ---------------------------------------------------------------------
module column2d() translate([-col_w / 2, -col_front]) square([col_w, col_front + col_back]);

// around the free jaw (-X) and the web
module gap2d() translate([-col_w / 2 - gap, -col_front - gap]) square([col_w / 2 + gap + gap_x, col_front + col_back + 2 * gap]);

module mount() difference() {
    union() {
        difference() {
            render(convexity = 4) chamfered_extrude(disc_h, edge_chamfer, chamfer_steps, eps) circle(d = disc_d);
            translate([0, 0, -1]) linear_extrude(disc_h + 2) gap2d();
        }
        render(convexity = 4) chamfered_extrude(col_h, edge_chamfer, chamfer_steps, eps) column2d();
    }
    // the jaw clamp has its end face toward -Y: turned toward +Y, its head in the fixed jaw
    translate([0, 0, col_h / 2]) rotate(180)
        jaw_clamp_cut(stem_d, col_w, col_h, rod_v_angle, slit_w, bore_chamfer, layer_h);
    // relief slit
    translate([0, 0, -1]) linear_extrude(col_h + 2) hull() {
        circle(d = relief_w, $fn = 32);
        translate([0, -hole_r - relief_l + relief_w / 2]) circle(d = relief_w, $fn = 32);
    }
    // screws from the base, their nuts from the edge of the disc, a corner first. The roof is blind
    for (a = [0, 180]) rotate(a) translate([case_screw_r, 0, 0]) {
        translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = nut_z0 + 1 + eps, $fn = 48);
        translate([0, 0, nut_z0]) linear_extrude(nut_z1 - nut_z0) kin_nut_slot2d(nut_ac_, 0, disc_d / 2);
    }
}

// ---------------------------------------------------------------------
// View
// ---------------------------------------------------------------------
// head seat at the origin, shank toward -Z
module cap_screw(s, l) {
    difference() {
        cylinder(d = cap_head_d(s), h = cap_head_k(s), $fn = 48);
        translate([0, 0, cap_head_k(s) - cap_head_t(s)]) cylinder(d = nut_ac(cap_head_key(s)), h = 5, $fn = 6);
    }
    translate([0, 0, -l]) cylinder(d = screw_d(s), h = l + eps, $fn = 32);
}

// underside of the foot at z = 0, the foot toward -Y
module grating() {
    translate([0, 0, -stem_l]) cylinder(d = stem_d, h = stem_l + eps, $fn = 48);
    translate([-foot[0] / 2, -foot[1], 0]) cube([foot[0], foot[1] + foot[2], foot[3]]);
    translate([-foot[0] / 2, foot[2] - back[0], 0]) cube([foot[0], back[0], back[1]]);
    translate([-blank[0] / 2, face_y, grating_h - blank[2] / 2]) cube(blank);
}
module ruled_face() translate([-ruled / 2, face_y - 0.1, grating_h - ruled / 2]) cube([ruled, 0.1, ruled]);

module seat_ghost() difference() {
    translate([0, 0, -case_floor]) cylinder(d = 50, h = case_floor + case_seat_t);
    cylinder(d = case_seat_d, h = 10);
    for (x = [-1, 0, 1]) translate([x * case_screw_r, 0, -10]) cylinder(d = clearance_d(screw), h = 20, $fn = 48);
}

dim_size = 2.5;
module dims() {
    dim_vertical([-disc_d / 2 - 4, 0], col_h, fmt2(col_h), dim_size);
    translate([0, 0, col_h]) dim_vertical([-disc_d / 2 - 4, 0], grating_h, fmt1(grating_h), dim_size);
    note_block([str("Grating mount, stem Ø", stem_d),
                str("Clamp M3 x ", clamp_l, ", 2x M4 x ", screw_l, " from below"),
                str("Grating ", fmt2(case_seat + col_h + grating_h), " over the table")],
               [disc_d / 2 + 6, disc_d / 2], dim_size, 0);
}

module assembly() {
    color("SteelBlue") render(convexity = 6) mount();
    color("Silver") {
        translate([jaw_seat_x(col_w, layer_h), jaw_screw_y(stem_d), col_h / 2]) rotate([0, 90, 0]) cap_screw(jaw_screw(), clamp_l);
        for (x = [-1, 1]) translate([x * case_screw_r, 0, -case_floor]) rotate([180, 0, 0]) cap_screw(screw, screw_l);
    }
    translate([0, 0, col_h + 0.02]) rotate(grating_turn) {
        color("DimGray") render(convexity = 4) grating();
        color("Plum") ruled_face();
    }
    %seat_ghost();
}

if (part == "mount") mount();
else {
    if (show_dims) %dims();
    assembly();
}

// Hardware for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    for (x = [-1, 1]) ["cap", screw_d(screw), screw_l, [x * case_screw_r, 0, -case_floor], [0, 0, 1]],
    for (x = [-1, 1]) ["nut", screw_d(screw), 0, [x * case_screw_r, 0, nut_z0 + nut_t(screw) / 2], [0, 0, 1]]
]);
