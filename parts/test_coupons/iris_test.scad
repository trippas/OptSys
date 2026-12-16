// =====================================================================
//  OptSys - iris leaf and pin test coupon
//
//  For the 30 mm iris cage plate (docs/design/iris_cage_plate.md), before
//  printing it: a block and four complete leaves, two of each leaf_t. Each
//  column of the block has its own pin_clearance (engraved below it):
//    - a pivot hole with the stator window beside it (both through, as in
//      the stator), so a leaf sits flat and turns through its whole travel
//      on its two pins;
//    - below, a rotor slot (the real shape, blind) with a shallow pocket
//      beside it for the pivot pin, so the leaf moves along the slot as in
//      the iris (the pocket takes the top of the slot wall on one side:
//      the lower 1.3 of the slot keeps both walls).
//  Test:
//    1. the Ø2 pins print straight and survive taking the leaves off the
//       bed and some bending;
//    2. a leaf in each hole + window: keep the clearance that turns freely
//       without visible play;
//    3. a leaf in each slot: keep the clearance that slides without play;
//    4. stack the four leaves and press the tips: they flex and spring back
//       flat; hold a leaf against a light: opaque.
//  The chosen pin_clearance and leaf_t become the iris defaults.
//
//  Printed as exported: block and leaves flat, leaves front face on the
//  bed with the pins up, in the iris material and at 0.16 layers.
//  Coordinates: block on the bed (z = 0), columns along X.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "all"; // [all:Block and leaves, block:Block, leaves:Leaves]

/* [Tests] */
// pin_clearance of each column (radial), engraved below it
clearances = [0.10, 0.15, 0.20, 0.25];
// Thickness of each test leaf
leaf_ts = [0.48, 0.48, 0.64, 0.64];

/* [Pins] */
// Pin diameter (as iris_cage_plate)
pin_d = 2.0; // [1.5:0.1:3]

/* [Leaf geometry (as iris_cage_plate)] */
// Angular length of a leaf, from its pivot
leaf_span = 88; // [60:1:120]
// Pivot circle radius
pivot_r = 12.4; // [10:0.05:14]
// Leaf material around the pivot (radius)
pivot_boss = 2.1; // [1.5:0.05:3]
// Leaf outer edge radius
leaf_outer_r = 14.58; // [12:0.01:15]
// Drive pin radius on the leaf (fully open)
drive_r = 13.0; // [10:0.05:14]
// Drive pin angle from the pivot (deg)
drive_angle = 14.5; // [5:0.5:30]
// Rotor (lever) rotation from fully open to the d_min stop (deg)
lever_travel = 22; // [10:0.5:40]
// Leaf inner edge outside the aperture, fully open
edge_margin = 0.3; // [0.1:0.05:1]
// Aperture at the closing stop
d_min = 1.5; // [0.5:0.1:6]
// Layer height (as iris_cage_plate: the pin lengths follow its stack)
layer_h = 0.16; // [0.08:0.04:0.32]

/* [Block] */
// Width of one column
cell_w = 9; // [7:0.5:14]
// Strip below the columns for the engraved labels
label_h = 5; // [3:0.5:8]
// Maximum text height
text_size = 3; // [2:0.1:5]
// Engraving depth
engrave = 0.4; // [0.2:0.1:1]
// Edge chamfer
chamfer = 0.4; // [0:0.1:1]

/* [Quality] */
$fn = 64; // [24:4:128]

/* [Hidden] */
eps = 0.01;
aperture_d = 18;
function snap(x) = ceil(x / layer_h - 1e-6) * layer_h;
// the iris stack (iris_cage_plate): stator, rotor gap, slot depth
stator_t = snap(1.2);
rotor_gap = layer_h;
slot_depth_iris = snap(1.6);
pivot_l = stator_t - 0.2;                               // pin lengths as the iris
drive_l = stator_t + rotor_gap + slot_depth_iris - 0.4;
pin_root = max(0, min(0.3, min(clearances) - 0.05));    // root cone inside the smallest clearance, as the iris
block_t = snap(drive_l + 0.8);
slot_depth = drive_l + 0.2;                             // the drive pin clears the slot floor by 0.2
pocket_d = snap(pivot_l + 0.2);                         // pocket for the pivot pin beside each slot
margin = 3;
edge_r = aperture_d / 2 + edge_margin;
beta_stop = iris_beta(d_min, edge_r, pivot_r);
k = lever_travel / beta_stop;
slot_pts = iris_slot_path(-1, beta_stop + 1, k, pivot_r, drive_r, drive_angle, 40);
// the pivot pin in the rotor frame (an arc about the axis)
piv_pts = [for (i = [0:40]) let(b = -1 + (beta_stop + 2) * i / 40) iris_rot2([pivot_r, 0], -k * b)];
// the drive pin about its pivot (the stator window), from the pivot hole
win_pts = [for (p = iris_window_path(-1, beta_stop + 1, pivot_r, drive_r, drive_angle, 40)) p - [pivot_r, 0]];
slot_c = (slot_pts[0] + slot_pts[len(slot_pts) - 1]) / 2;
rmax = pin_d / 2 + max(clearances);
pocket_r = rmax + 0.3;
low_pts = concat([for (p = slot_pts) p - slot_c], [for (p = piv_pts) p - slot_c]);
n = len(clearances);
block_l = n * cell_w + 2 * margin;
y_slot_top = max([for (p = low_pts) p[1]]) + pocket_r;
y_slot_bot = min([for (p = low_pts) p[1]]) - pocket_r;
y_holes = y_slot_top + 1.2 + rmax;                       // pivot hole row
y_top = y_holes + max([for (p = win_pts) p[1]]) + rmax + margin;
y_bot = y_slot_bot - 1 - label_h;
drive0 = drive_r * [cos(drive_angle), sin(drive_angle)];

function cx(i) = margin + (i + 0.5) * cell_w;
function label(c) = str(round(c * 100) / 100);

assert(max([for (p = low_pts) abs(p[0])]) * 2 + 2 * pocket_r < cell_w - 0.8, "The slots and pockets do not fit their columns: increase cell_w");
assert(max([for (p = concat(win_pts, [[0, 0]])) abs(p[0])]) * 2 + 2 * rmax < cell_w - 0.8, "The holes and windows do not fit their columns: increase cell_w");
echo(str("Iris test: ", n, " pivot holes with their stator windows and ", n, " rotor slots (", fmt2(slot_depth), " deep, pivot pocket ", fmt2(pocket_d), ") for Ø", pin_d, " pins, pin_clearance ", [for (c = clearances) label(c)], "; ",
         len(leaf_ts), " leaves ", leaf_ts, " thick (pins ", fmt2(pivot_l), " and ", fmt2(drive_l), " long). Block ", block_l, " x ", fmt1(y_top - y_bot), " x ", fmt2(block_t)));

module block() {
    difference() {
        chamfered_extrude(block_t, chamfer, 4, eps) translate([0, y_bot]) square([block_l, y_top - y_bot]);
        for (i = [0:n - 1]) {
            r = pin_d / 2 + clearances[i];
            // pivot hole and stator window, through, no lead-in (as the stator)
            translate([cx(i), y_holes, -1]) linear_extrude(block_t + 2) {
                circle(r, $fn = 32);
                iris_path2d(win_pts, r, $fn = 32);
            }
            // rotor slot, the real shape, blind from the top; pocket for the pivot pin beside it
            translate([cx(i), 0, block_t - slot_depth]) linear_extrude(slot_depth + 1)
                translate(-slot_c) iris_path2d(slot_pts, r, $fn = 32);
            translate([cx(i), 0, block_t - pocket_d]) linear_extrude(pocket_d + 1)
                translate(-slot_c) iris_path2d(piv_pts, pocket_r, $fn = 32);
            // label
            s = label(clearances[i]);
            translate([cx(i), y_bot + label_h / 2, block_t - engrave]) linear_extrude(engrave + 1)
                text(s, size = min(text_size, 0.85 * cell_w / (0.72 * len(s))), halign = "center", valign = "center");
        }
    }
}

// a leaf as printed: front face on the bed, pins up, centred on its middle
leaf_c = (edge_r + leaf_outer_r) / 2 * [cos(leaf_span / 2), -sin(leaf_span / 2)];
module leaf_print(t) translate([0, 0, t]) rotate([180, 0, 0])
    iris_leaf(edge_r, leaf_outer_r, leaf_span, pivot_r, pivot_boss, drive0, t, pin_d, pivot_l, drive_l, pin_root);
module leaves() {
    pitch = 2 * leaf_outer_r * sin(min(90, leaf_span) / 2) + 3;
    for (i = [0:len(leaf_ts) - 1]) translate([i * pitch, 0]) translate(-leaf_c) leaf_print(leaf_ts[i]);
}

if (part != "leaves") color("SteelBlue") render(convexity = 6) block();
if (part != "block") color("DimGray") translate(part == "all" ? [margin + 7, y_bot - 12] : [0, 0]) leaves();
