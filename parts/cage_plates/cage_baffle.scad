// =====================================================================
//  OptSys - drop-in cage baffle (cages with Ø6 rods: 30, 50, 60, 70 mm)
//
//  A light baffle that goes into an assembled cage and comes out again
//  without taking it apart: a T-shaped plate that snaps down onto two
//  adjacent rods from outside, anywhere along them, its thin panel hanging
//  between the rods with an opening on the cage axis.
//  The snap seats are those of alignment_target (lib/rod_seats.scad): a V
//  roof over each rod, lips under it, and an outer jaw freed by a relief
//  slot that squeezes the rod. No hardware.
//  The opening has a sharp edge on the front face; behind it a 45 deg bevel
//  opens it, so its wall does not send light along the axis.
//  Design note: docs/design/cage_baffle.md.
//
//  Printed flat, front face on the bed, no supports (black PETG / PETG-CF).
//  Coordinates: optical axis +Z through the origin, the two rods it hangs
//  from at (+-s/2, +s/2), front face (toward the light) at z = 0.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "assembly"; // [assembly:Assembly (view\, with ghost rods), baffle:Baffle]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "50mm"; // [30mm:30 mm - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm - Ø6 rods, 70mm:OptSys 70 - Ø6 rods]

/* [Opening] */
// Width of the opening
open_w = 9; // [1:0.5:60]
// Height of the opening; the ends are round (same as the width = round hole)
open_h = 15.5; // [1:0.5:70]

/* [Shape] */
// Thickness of the bar with the snap seats: the snap force goes with it
bar_t = 6; // [4:0.5:10]
// Thickness of the panel (rounded to whole layers)
panel_t = 2.4; // [1.2:0.1:6]
// Bottom of the panel below the axis (0 = level with the cage plates)
panel_h = 0; // [0:0.5:60]
// Edge chamfer (0 = none)
edge_chamfer = 0.2; // [0:0.1:0.5]

/* [Snap seats] */
// How far the outer jaw stands inside the rod: it squeezes the rod
snap_grip = 0.15; // [0:0.05:0.5]
// Width of the flexing jaw. Thinner = softer snap
jaw_w = 2.2; // [1:0.1:4]
// Top of the relief slot above the rod center. Higher = softer snap
flex_h = 9; // [3:0.5:14]

/* [Quality] */
layer_h = 0.16; // [0.08:0.04:0.32]
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
rod_v_angle = 100;
// seat of alignment_target, printed and working
seat_clearance = 0.1;
lip_h       = 1;
lip_chamfer = 0.4;
flex_slot_w = 0.8;
flex_leg_y  = 0.6;
flare       = 0.5;
top_wall    = 3;            // over the relief slot: more than jaw_w, so the jaw bends at its own root
jaw_below   = 3;            // jaw bottom below the rod center
panel_gap   = 0.5;          // panel to the surface of the rods
side        = 7;            // rod axis to the side faces, as the plates with closed rod seats
base_wall   = 6.5;          // rod axis to the bottom of those plates
corner_r    = 2;
edge_layers = 4;            // height of the sharp edge of the opening, in layers
rim         = 2;            // panel around the bevel, at least

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
sx     = cage_rod_spacing(standard) / 2;
rod_d  = cage_rod_d(standard);
W      = 2 * (sx + side);
hole_c = rod_play() / 2;
sn     = rod_seat_snap(rod_d, seat_clearance, snap_grip, lip_h, lip_chamfer);
snap_d = rod_d - sn[0] - sn[1];                  // the jaw opens by this much to let the rod in
flex_x0 = side - jaw_w - flex_slot_w;            // relief slot, inner face (from the rod center)
wall_seat = flex_x0 - rod_d / 2 - hole_c;        // rigid strip that carries the outer V flank
y_top  = sx + flex_h + top_wall;
y_bar  = sx + sn[4] + 0.02;                      // bottom of the bar between the rods: end of the lead-in
y_jaw  = sx - jaw_below;
y_bot  = -(panel_h > 0 ? panel_h : sx + base_wall);
panel_hw = sx - rod_d / 2 - panel_gap;
pt     = round(panel_t / layer_h) * layer_h;
edge_h = edge_layers * layer_h;
bevel  = pt - edge_h;                            // the opening grows by this much on each side at the back
open_r = min(open_w, open_h) / 2;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(rod_d == 6, "standard: the snap seats are only made for Ø6 rods");
assert(snap_d > 0 && snap_d <= 0.6, str("The jaw opens ", fmt2(snap_d), " to let the rod in (0 to 0.6): change snap_grip"));
assert(wall_seat >= 0.8, "The relief slots come too close to the seats: reduce jaw_w");
assert(pt <= bar_t, "panel_t is thicker than the bar: reduce panel_t");
assert(bevel >= 0, str("panel_t: at least ", edge_h));
assert(open_w / 2 + bevel + rim <= panel_hw, str("open_w is too wide for the panel: ", fmt1(2 * (panel_hw - bevel - rim)), " at most"));
assert(open_h / 2 + bevel + rim <= min(y_bar, -y_bot), str("open_h is too high for the panel: ", fmt1(2 * (min(y_bar, -y_bot) - bevel - rim)), " at most"));

echo(str("Cage baffle (", standard, "): ", W, " wide, ", fmt1(y_top - y_bot), " high (", fmt1(y_top), " above the axis, ", fmt1(-y_bot), " below), bar ", bar_t,
         ", panel ", fmt1(2 * panel_hw), " x ", fmt2(pt), ". Opening ", open_w, " x ", open_h, ", sharp edge ", fmt2(edge_h), " and 45 deg bevel. Snaps on two adjacent rods, the jaws open ", fmt2(snap_d), ". No hardware"));

// ---------------------------------------------------------------------
// Baffle
// ---------------------------------------------------------------------
module rounded2d() offset(r = corner_r) offset(delta = -corner_r) children();

// bar over the rods, with a jaw outside each one
module bar2d() difference() {
    rounded2d() {
        translate([-W / 2, y_bar]) square([W, y_top - y_bar]);
        for (m = [0, 1]) mirror([m, 0]) translate([sx, y_jaw]) square([side, y_top - y_jaw]);
    }
    for (m = [0, 1]) mirror([m, 0]) translate([sx, sx])
        rod_seat_snap2d(rod_d, rod_v_angle, hole_c, seat_clearance, snap_grip, lip_h, lip_chamfer,
                        flex_x0, flex_slot_w, flex_leg_y, flex_h, -jaw_below, flare, eps);
}
// hangs between the rods, clear of the seats; its top is inside the bar
module panel2d() rounded2d() translate([-panel_hw, y_bot]) square([2 * panel_hw, y_top - 1 - y_bot]);

module opening2d(d = 0) hull() for (m = [-1, 1])
    translate([m * (open_w / 2 - open_r), m * (open_h / 2 - open_r)]) circle(open_r + d);

module baffle() render(convexity = 6) difference() {
    union() {
        chamfered_extrude(bar_t, edge_chamfer, chamfer_steps, eps) bar2d();
        chamfered_extrude(pt, edge_chamfer, chamfer_steps, eps) panel2d();
    }
    translate([0, 0, -1]) linear_extrude(pt + 2) opening2d();
    // convex outline: the hull is the exact bevel
    hull() {
        translate([0, 0, edge_h]) linear_extrude(eps) opening2d();
        translate([0, 0, pt + 1]) linear_extrude(eps) opening2d(bevel + 1);
    }
}

// ---------------------------------------------------------------------
// Dimensions (preview only)
// ---------------------------------------------------------------------
dim_size = 2.5;
dim_z    = bar_t + 0.5;
module dims() {
    dim_linear([-W / 2, y_top + 2 * dim_size], [W / 2, y_top + 2 * dim_size], fmt1(W), dim_size, dim_z);
    dim_linear([-W / 2 - 3, y_top], [-W / 2 - 3, y_bot], fmt1(y_top - y_bot), dim_size, dim_z);
    dim_linear([-panel_hw, y_bot - 2 * dim_size], [panel_hw, y_bot - 2 * dim_size], fmt1(2 * panel_hw), dim_size, dim_z);
    note_block([str(standard, " cage baffle"), str("Opening ", open_w, " x ", open_h), str("Bar ", bar_t, ", panel ", fmt2(pt)), "No hardware"],
               [W / 2 + 5, y_top], dim_size, dim_z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "assembly") {
    color("DimGray") baffle();
    for (x = [-1, 1], y = [-1, 1]) %translate([x * sx, y * sx, -30]) cylinder(d = rod_d, h = bar_t + 60);
    if (show_dims) %dims();
} else baffle();
