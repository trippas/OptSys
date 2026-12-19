// =====================================================================
//  OptSys - cable clip for cage rods and posts (Ø4, Ø6, any Ø)
//
//  Snaps onto a rod (or a post) from the side and holds one or more
//  cables in open seats that they are pushed into, so the wires of LEDs
//  and detectors run along the cage instead of hanging off it. No
//  hardware: two C-shaped snaps joined by a neck. The rod snap grips a
//  little (rod_grip), so the clip stays where it is put and can still be
//  slid along the rod.
//  Design note: docs/design/cable_clip.md.
//
//  Printed flat (the profile on the bed), single material.
//  Coordinates: rod axis +Z through the origin, rod mouth toward -Y,
//  cable seats toward +Y with their mouths toward +Y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the clip is in its print orientation in both)
part = "assembly"; // [assembly:Assembly (view\, with ghost rod and cables), clip:Clip]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Rod] */
// Rod or post diameter (cage rods Ø6 and Ø4, posts Ø10 or Ø12.7)
rod_d = 6; // [2:0.1:30]
// Diametral interference on the rod, so the clip does not slide by itself (0 = free)
rod_grip = 0.1; // [0:0.05:0.5]
// Snap: how much narrower than the rod the mouth is, per side
rod_snap = 0.6; // [0.2:0.05:2]

/* [Cables] */
// Cable diameter (round cable; for a flat twin lead use its smaller side)
cable_d = 4; // [1:0.1:15]
// Number of cable seats, side by side
cables = 1; // [1:1:6]
// Diametral clearance of the cable seats (0 = snug)
cable_clearance = 0.2; // [0:0.05:1]
// Snap: how much narrower than the cable the mouth is, per side
cable_snap = 0.4; // [0:0.05:2]

/* [Shape] */
// Clip width along the rod (print height)
clip_w = 6; // [3:0.5:20]
// Wall of the C snaps
snap_wall = 1.6; // [1:0.1:4]
// Gap between the rod snap and the cable seats
neck = 1; // [0:0.5:10]
// Lead-in chamfer at the mouths
mouth_chamfer = 0.6; // [0:0.1:1.5]
// Edge chamfer of the top and bottom faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:1]

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
r_rod    = (rod_d - rod_grip) / 2;                  // rod seat radius
R_rod    = r_rod + snap_wall;
rod_mw   = rod_d - 2 * rod_snap;                    // rod mouth width
r_cab    = (cable_d + cable_clearance) / 2;         // cable seat radius
R_cab    = r_cab + snap_wall;
cab_mw   = cable_d - 2 * cable_snap;                // cable mouth width
cab_y    = R_rod + neck + R_cab;                    // cable seat centres (y)
cab_p    = 2 * r_cab + snap_wall;                   // seat pitch along X
cab_x    = [for (i = [0:cables - 1]) (i - (cables - 1) / 2) * cab_p];
row_hw   = (cables - 1) * cab_p / 2 + R_cab;        // half width of the row of seats
total_y  = cab_y + R_cab + R_rod;                   // overall length (y)

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(rod_mw > 0.5, "The rod mouth is closed: reduce rod_snap");
assert(rod_mw < 2 * r_rod, "The rod mouth is as wide as the rod: increase rod_snap");
assert(cab_mw > 0.3, "The cable mouth is closed: reduce cable_snap");
assert(edge_chamfer < clip_w / 3, "edge_chamfer is too large for clip_w");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("Cable clip: rod Ø", rod_d, " (seat Ø", fmt2(2 * r_rod), ", mouth ", fmt2(rod_mw), "), ", cables, " cable seat", cables > 1 ? "s" : "",
         " Ø", fmt2(2 * r_cab), " for Ø", cable_d, " cable (mouth ", fmt2(cab_mw), "), pitch ", fmt2(cab_p),
         "; clip ", fmt1(2 * max(R_rod, row_hw)), " x ", fmt1(total_y), " x ", clip_w));

// ---------------------------------------------------------------------
// Clip (print frame = use frame)
// ---------------------------------------------------------------------
// opening of a C snap: mouth of width mw on the circle r, toward +Y
// (dir = 1) or -Y (dir = -1), with a lead-in chamfer
module mouth2d(r, R, mw, dir) {
    y0 = sqrt(max(0, r * r - mw * mw / 4)) - 0.5;
    c  = mouth_chamfer;
    scale([1, dir]) polygon([[-mw / 2, y0], [mw / 2, y0], [mw / 2, R - c], [mw / 2 + c + 0.5, R + 0.5],
                             [-mw / 2 - c - 0.5, R + 0.5], [-mw / 2, R - c]]);
}

module clip2d() {
    difference() {
        union() {
            circle(r = R_rod);
            // neck: a web as wide as the rod snap, up to the row of seats
            translate([-min(R_rod, row_hw), 0]) square([2 * min(R_rod, row_hw), cab_y]);
            hull() for (x = cab_x) translate([x, cab_y]) circle(r = R_cab);
        }
        circle(r = r_rod);
        mouth2d(r_rod, R_rod, rod_mw, -1);
        for (x = cab_x) translate([x, cab_y]) {
            circle(r = r_cab);
            mouth2d(r_cab, R_cab, cab_mw, 1);
        }
    }
}

module cable_clip() {
    render(convexity = 4) chamfered_extrude(clip_w, edge_chamfer, chamfer_steps, eps) clip2d();
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only), top view
// ---------------------------------------------------------------------
dim_size = 2;
module dims() {
    z = clip_w + 1;
    xr = max(R_rod, row_hw) + 3;
    dim_linear([xr, -R_rod], [xr, cab_y + R_cab], fmt1(total_y), dim_size, z);
    note_block([str("Cable clip, rod Ø", rod_d),
                str(cables, " x cable Ø", cable_d),
                str("Width ", clip_w)],
               [xr + 4 * dim_size, cab_y], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();
color("SteelBlue") cable_clip();
if (part == "assembly") {
    %translate([0, 0, -15]) cylinder(d = rod_d, h = clip_w + 30);
    for (x = cab_x) %translate([x, cab_y, -15]) cylinder(d = cable_d, h = clip_w + 30);
}
