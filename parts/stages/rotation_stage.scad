// =====================================================================
//  OptSys - rotation stage (breadboard M6, post / post holder on top)
//
//  A table turning about a vertical axis on an AXK2542 needle thrust
//  bearing between two AS2542 washers (height and tilt), centred by a
//  608ZZ inside the thrust bearing's bore (outer ring in the base, inner
//  ring on a printed hub under the table), preloaded by a spring on a
//  screw from below. A split collar with a tangent arm is the clutch,
//  the lock and the +-5 deg fine drive.
//  Design note: docs/design/rotation_stage.md.
//
//  So far only the test coupon (part = coupon): the 608 seat of the
//  base and the hub of the table, a few clearances of each, to choose
//  bore_play and hub_play before printing the stage.
//
//  Printed in PETG. Coupon: as exported (the base and the table are
//  printed with their top faces on the bed: the 608 shoulder and the hub
//  root are on the bed side, as here).
//  Coordinates: rotation axis +Z.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "coupon"; // [coupon:Coupon - 608 seat and hub clearances]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Radial bearing] */
// Centring bearing (in the base; the table's hub in its inner ring)
bearing = "608ZZ"; // [608ZZ:608ZZ - 8 x 22 x 7]
// Diametral clearance of the base bore on the bearing's outer ring (choose it with the coupon)
bore_play = 0.05; // [-0.2:0.01:0.5]
// Diametral clearance of the hub in the bearing's inner ring (choose it with the coupon)
hub_play = 0.1; // [-0.2:0.01:0.5]

/* [Coupon] */
// bore_play of each ring of the coupon
coupon_bore_plays = [0, 0.05, 0.1, 0.15];
// hub_play of each hub of the coupon
coupon_hub_plays = [0, 0.05, 0.1, 0.15];

/* [Fine geometry] */
// Shoulder over the outer ring: hole diameter (clears the inner ring and its shields)
shoulder_d = 15; // [12:0.5:20]
// Shoulder thickness (the preload pushes the outer ring against it)
shoulder_t = 1.6; // [1:0.1:4]
// Wall around the bearing bore in the coupon rings
coupon_wall = 3; // [1.5:0.1:6]
// Hole through the hub for the preload screw (M3 clearance)
hub_hole_d = 3.4; // [0:0.1:5]
// Hub length beyond the bearing (lead-in)
hub_extra = 1; // [0:0.5:5]
// Lead-in chamfer of the bore and the hub
lead_c = 0.5; // [0:0.1:1.5]
// Plate under the coupon (thickness)
coupon_plate_t = 1.6; // [0.8:0.16:4]
// Engraving depth of the coupon labels
engrave = 0.6; // [0.2:0.1:1.2]

/* [Quality] */
$fn = 144;
// Steps of the edge chamfer (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;

b_od = bearing_od(bearing);
b_id = bearing_id(bearing);
b_w  = bearing_w(bearing);

// ---------- checks ----------
assert(shoulder_d < b_od - 2, "shoulder_d: the shoulder must cover the outer ring (make it smaller)");
assert(shoulder_d > b_id + 4, "shoulder_d: the shoulder must clear the inner ring (make it larger)");
assert(hub_hole_d < b_id - hub_play - 2.4, "hub_hole_d: the hub wall around the preload screw is under 1.2");
assert(coupon_plate_t >= shoulder_t, "coupon_plate_t: the plate must be at least the shoulder thickness");

// ---------- shared geometry (the base and the table use the same cuts) ----------
// Bore for the bearing's outer ring, from z = 0 (shoulder face) up, open on top.
module bearing_bore_cut(play, h) {
    d = b_od + play;
    cylinder(d = d, h = h + eps);
    if (lead_c > 0) translate([0, 0, h - lead_c]) cylinder(d1 = d, d2 = d + 2 * lead_c + 2 * eps, h = lead_c + 2 * eps);
}

// Hub for the bearing's inner ring, from z = 0 up, with the preload screw hole.
module hub(play, h) {
    d = b_id - play;
    difference() {
        union() {
            cylinder(d = d, h = h - lead_c);
            translate([0, 0, h - lead_c - eps]) cylinder(d1 = d, d2 = d - 2 * lead_c, h = lead_c + eps);
        }
        if (hub_hole_d > 0) translate([0, 0, -1]) cylinder(d = hub_hole_d, h = h + 2);
    }
}

// ---------- coupon ----------
nb = len(coupon_bore_plays);
nh = len(coupon_hub_plays);
ring_od = b_od + max(coupon_bore_plays) + 2 * coupon_wall;
pitch   = ring_od + 3;
ring_h  = shoulder_t + b_w;                   // shoulder + bearing width
hub_h   = b_w + hub_extra;
y_hub   = ring_od / 2 + b_od / 2 + 2;         // hub row: a bearing on a hub clears the rings
y_lab_b = -ring_od / 2 - 4;                   // ring labels, in front
y_lab_h = y_hub + b_od / 2 + 3;               // hub labels, behind (clear of a bearing on the hub)
plate_x = [-pitch / 2, (max(nb, nh) - 0.5) * pitch];
plate_y = [y_lab_b - 4, y_lab_h + 4];

function lbl(p) = str(round(p * 100) / 100);

module coupon() {
    difference() {
        union() {
            chamfered_extrude(coupon_plate_t, 0.4, chamfer_steps, eps)
                translate([plate_x[0], plate_y[0]]) square([plate_x[1] - plate_x[0], plate_y[1] - plate_y[0]]);
            for (i = [0:nb - 1]) translate([i * pitch, 0, 0])
                chamfered_extrude(ring_h, 0.4, chamfer_steps, eps) circle(d = ring_od);
            for (i = [0:nh - 1]) translate([i * pitch, y_hub, coupon_plate_t - eps]) hub(coupon_hub_plays[i], hub_h + eps);
        }
        for (i = [0:nb - 1]) translate([i * pitch, 0, 0]) {
            translate([0, 0, shoulder_t]) bearing_bore_cut(coupon_bore_plays[i], b_w);
            translate([0, 0, -1]) cylinder(d = shoulder_d, h = ring_h + 2);
        }
        // hub screw holes go through the plate
        for (i = [0:nh - 1]) if (hub_hole_d > 0) translate([i * pitch, y_hub, -1]) cylinder(d = hub_hole_d, h = 5);
        for (i = [0:nb - 1]) translate([i * pitch, y_lab_b, coupon_plate_t - engrave]) label(lbl(coupon_bore_plays[i]));
        for (i = [0:nh - 1]) translate([i * pitch, y_lab_h, coupon_plate_t - engrave]) label(lbl(coupon_hub_plays[i]));
    }
}
module label(s) linear_extrude(engrave + 1) text(s, size = 3.5, halign = "center", valign = "center");

module coupon_dims() {
    note_block([str(bearing, ": bore Ø", b_od, " + bore_play (front row), hub Ø", b_id, " - hub_play (back row)"),
                str("Rings: shoulder ", shoulder_t, " + bearing ", b_w, "; hubs ", hub_h, " tall")],
               [plate_x[0], plate_y[0] - 4], 3, 0);
    for (i = [0:nh - 1]) translate([i * pitch, y_hub, coupon_plate_t + hub_h + 1])
        linear_extrude(0.2) text(str("Ø", fmt2(b_id - coupon_hub_plays[i])), size = 2.5, halign = "center");
    for (i = [0:nb - 1]) translate([i * pitch, 0, ring_h + 1])
        linear_extrude(0.2) text(str("Ø", fmt2(b_od + coupon_bore_plays[i])), size = 2.5, halign = "center");
}

echo(str("Rotation stage coupon: ", bearing, " seats, bore Ø", b_od, " + ", [for (p = coupon_bore_plays) lbl(p)],
         " (front row), hubs Ø", b_id, " - ", [for (p = coupon_hub_plays) lbl(p)], " (back row), plate ",
         plate_x[1] - plate_x[0], " x ", plate_y[1] - plate_y[0], ". Keep the bore_play that holds the outer ring without play",
         " (pressed in by hand) and the hub_play that slides into the inner ring by hand without play"));

if (part == "coupon") {
    color("SteelBlue") render(convexity = 8) coupon();
    if (show_dims) %coupon_dims();
}
