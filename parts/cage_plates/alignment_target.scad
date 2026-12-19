// =====================================================================
//  OptSys - drop-in alignment target (30 mm cage)
//
//  A beam target that goes into an assembled 30 mm cage and comes out
//  again without taking it apart (as Thorlabs VRC3CPT / CPA1): a T-shaped
//  plate that snaps down onto two adjacent rods from outside, its panel
//  hanging between them, with a small hole and a crosshair on the cage
//  axis. Any pair of adjacent rods will do (the cage on its side).
//  Each rod sits under a V roof (apex up: the target's weight seats the
//  rods in the V and centres it) with lips below it; a relief slot frees
//  the outer jaw, which stays bent by snap_grip and squeezes the rod (the
//  snap seat of lens_cage_plate_small, lower_rods = snap: lib/rod_seats).
//  No hardware.
//  Marks (crosshair and rings) inlaid flush in the target face in a second
//  colour (white lines on a black body), one extrusion line wide; marks
//  off: one colour, only the hole.
//  Design note: docs/design/alignment_target.md.
//
//  Printed flat, target face on the bed, no supports (PETG / PETG-CF body,
//  white PETG marks).
//  Coordinates: optical axis +Z through the origin, the two rods it hangs
//  from at (+-15, +15), target face at the highest Z.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation: target face on the bed; body and marks share the origin, load them as one object with two parts)
part = "assembly"; // [assembly:Assembly (view), body:Body, marks:Marks inlay (2nd colour)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30]

/* [Target] */
// Centre hole (Thorlabs CPA1: 1, CPA2: 5). 0 = no hole. A printed Ø1 comes out rough: ream it with a 1 mm drill
hole_d = 1.0; // [0:0.1:5]
// Thickness of the target. Thinner = softer snap (the jaw force goes with it), but it rocks more on the rods along the axis
target_t = 6; // [4:0.5:10]
// Crosshair and rings inlaid in the target face in a second colour. Off: plain face, one colour, only the hole
marks = true;
// Ring diameters
rings = [5, 10, 20]; // [1:0.5:22]
// Width of the lines: one extrusion line (0.45 for a 0.4 nozzle) prints as a single line, not a closed loop
mark_w = 0.45; // [0.3:0.05:1.2]
// Inlay depth, in layers
mark_layers = 3; // [2:1:6]
// Bottom of the panel below the axis
panel_h = 14; // [11.5:0.5:22]

/* [Snap seats] */
// Diametral play of the rod in the V roof (as the closed V seats of the plates)
rod_play = 0.15; // [0.05:0.05:1]
// Included angle of the V roof
rod_v_angle = 100; // [60:1:150]
// Diametral clearance of the round seat under the rod
seat_clearance = 0.1; // [0.05:0.05:0.5]
// Grip: how far the outer jaw's half of the seat stands inside the rod's surface (radial). The jaw stays bent by this much and squeezes the rod against the inner side. 0 = no grip, the target only rests on the rods
snap_grip = 0.15; // [0:0.05:0.5]
// Depth of the lip tips below the rod center: sets the snap (mouth = 2 * sqrt(r^2 - lip_h^2))
lip_h = 1.0; // [0.1:0.1:2.5]
// 45 deg lead-in chamfer under the mouth
lip_chamfer = 0.4; // [0:0.05:1.5]
// Width of the flexing jaw: from the relief slot to the side face. Thinner = softer snap
jaw_w = 2.2; // [1:0.1:4]
// Top of the relief slot above the rod center: higher = longer, softer jaw (the top bar grows with it)
flex_h = 9; // [3:0.5:14]

/* [Outline] */
// Corner radius of the outline
corner_r = 2; // [0:0.1:6]
// Outline edge chamfer (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]
// Printed layer height (the inlay depth snaps to it)
layer_h = 0.16; // [0.08:0.04:0.32]

/* [Quality] */
$fn = 96; // [24:4:192]
// Steps of the outline chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
wall = 0.8;                 // minimum wall between cuts and to the faces
flex_slot_w = 0.8;          // relief slot beside a snap seat
flex_leg_y  = 0.6;          // where it leaves the seat: above the lip, below the outer V flank
flare       = 0.5;          // 45 deg flare of the channel at the jaw's bottom
top_wall    = 3;            // top bar above the relief slot top: more than jaw_w, so the jaw bends at its own root, as on the snap plate
jaw_below   = 3;            // jaw bottom below the rod center
panel_gap   = 0.5;          // panel edge to the rods' surface
hole_l      = 1.5;          // straight part of the hole at the target face; a 45 deg cone opens it to the back
mark_margin = 0.3;          // marks stop this far inside the edge chamfer

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s     = cage_rod_spacing(standard);
sx    = s / 2;                                    // rod axis x and y
rod_d = cage_rod_d(standard);
W     = cage_plate_w(standard);                   // 44, as the plates
T     = target_t;
hole_c = rod_play / 2;
hole_r = rod_d / 2 + hole_c;
sn      = rod_seat_snap(rod_d, seat_clearance, snap_grip, lip_h, lip_chamfer);
mouth_w = sn[0] + sn[1];
snap_d  = rod_d - mouth_w;                        // the jaw opens by this much to let the rod in
lead_y  = sn[4];                                  // end of the lead-in, from the rod center
flex_x0 = W / 2 - sx - jaw_w - flex_slot_w;       // relief slot, inner face (from the rod center)
y_top   = sx + flex_h + top_wall;
y_jaw   = sx - jaw_below;                         // jaw bottom
panel_hw = sx - rod_d / 2 - panel_gap;            // panel half width
mark_t  = mark_layers * layer_h;
mark_in = edge_chamfer + mark_margin;             // marks stop this far from the outline
arm_x   = panel_hw - mark_in;                     // crosshair arms
// rings the hole would cut are left out
rings_on = [for (d = rings) if (d - mark_w > hole_d + 0.6) d];
ring_max = max(rings);
function ring_list(v) = v == [] ? "none" : str("Ø", v[0], len(v) > 1 ? str(" / ", ring_list([for (i = [1:len(v) - 1]) v[i]])) : "");
// the cone toward the back face, capped 1.5 inside the panel's chamfered edge (a straight bore from there to the back)
hole_back_d = min(hole_d + 2 * (T - hole_l), 2 * (panel_hw - edge_chamfer - 1.5));
cone_h      = (hole_back_d - hole_d) / 2;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
wall_flex_seat = flex_x0 - hole_r;               // rigid strip that carries the outer V flank
wall_top       = y_top - sx - hole_r;            // over the seat (the closed V is clipped by its circle)
wall_jaw_chan  = W / 2 - sx - sn[3];             // jaw block beside the channel

assert(str(standard) == "30mm", "alignment_target is for the 30 mm cage only");
assert(lip_h < rod_d / 2 - snap_grip - 0.5, "lip_h is too large: the mouth of the snap seats closes. Reduce lip_h");
assert(snap_d > 0, str("lip_h is too small: the mouth (", fmt2(mouth_w), ") is not narrower than the rod, nothing snaps. Increase lip_h"));
assert(snap_d <= 0.6, str("The jaw opens ", fmt2(snap_d), " mm to let the rod in (more than 0.6): reduce snap_grip or lip_h"));
assert(wall_flex_seat >= wall, str("The relief slots come too close to the seats (wall ", fmt2(wall_flex_seat), " mm, needs ", wall, "): reduce jaw_w or rod_play"));
assert(wall_jaw_chan >= jaw_w, str("The jaw block beside the channel is too thin (", fmt2(wall_jaw_chan), " mm): reduce lip_chamfer"));
assert(-jaw_below <= lead_y - 0.5, "The jaw ends above the lead-in: reduce lip_h or lip_chamfer");
assert(!marks || panel_h >= ring_max / 2 + mark_in + 0.5, str("panel_h is too small for the Ø", ring_max, " ring: at least ", fmt2(ring_max / 2 + mark_in + 0.5)));
assert(!marks || ring_max / 2 + mark_w / 2 <= arm_x, str("The Ø", ring_max, " ring does not fit the panel (", fmt2(2 * panel_hw), " wide): largest ring Ø", fmt2(2 * arm_x - mark_w)));
assert(panel_hw < sx - sn[2] - 0.1, "The panel reaches the seat channels: increase lip_h, or reduce lip_chamfer or seat_clearance");
assert(T >= hole_l + 1, "target_t is too small for the hole and its cone");

echo(str("Alignment target (", standard, "): ", W, " wide, ", fmt2(y_top + panel_h), " high (", fmt2(y_top), " above the axis to ", fmt2(panel_h),
         " below), ", T, " thick; panel ", fmt2(2 * panel_hw), " wide. Hangs on two adjacent rods (Ø", rod_d, " at ", s, "): V roof ", rod_v_angle,
         " deg (play ", fmt2(rod_play), "), seat Ø", fmt2(rod_d + seat_clearance), " inner / Ø", fmt2(rod_d - 2 * snap_grip), " jaw = grip ", fmt2(snap_grip),
         ", mouth ", fmt2(mouth_w), ": the jaw opens ", fmt2(snap_d), ", outer jaw ", jaw_w, " wide hanging from a relief slot ", flex_h,
         " above the rod center. No hardware"));
echo(str(hole_d > 0 ? str("Hole Ø", hole_d, " over ", hole_l, " at the target face, 45 deg cone to Ø", fmt2(hole_back_d), cone_h < T - hole_l - 0.01 ? str(", straight to the back face") : " at the back face") : "No hole",
         marks ? str("; marks: crosshair (arms ", fmt2(arm_x), ") and rings ", ring_list(rings_on), ", lines ", mark_w, " wide, inlaid ", mark_layers, " layers (", fmt2(mark_t), ") in the target face")
               : "; no marks (one colour)",
         ". Walls: relief slot to seat ", fmt2(wall_flex_seat), ", top bar over the seats ", fmt2(wall_top)));
if (marks && len(rings_on) < len(rings)) echo(str("Note: the Ø", hole_d, " hole covers the smaller rings: only ", ring_list(rings_on), " are drawn"));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
// The top bar (full width, its lower edge on the inner side 0.02 above the
// end of the lead-in) and the jaws below it outside the rods, rounded; the seats are
// cut from it. The panel between the rods is added after the cut: it
// stays clear of the seats and their channels (panel_gap), so their
// flare does not notch it.
module rounded2d() offset(r = corner_r) offset(delta = -corner_r) children();

module outline2d() {
    difference() {
        rounded2d() union() {
            translate([-W / 2, sx + lead_y + 0.02]) square([W, y_top - sx - lead_y - 0.02]);
            for (m = [-1, 1]) scale([m, 1]) translate([sx, y_jaw]) square([W / 2 - sx, y_top - y_jaw]);
        }
        for (m = [-1, 1]) translate([m * sx, sx]) scale([m, 1])
            rod_seat_snap2d(rod_d, rod_v_angle, hole_c, seat_clearance, snap_grip, lip_h, lip_chamfer,
                            flex_x0, flex_slot_w, flex_leg_y, flex_h, -jaw_below, flare, eps);
    }
    rounded2d() translate([-panel_hw, -panel_h]) square([2 * panel_hw, panel_h + y_top]);
}

// Crosshair and rings, each line mark_w wide; the hole cuts them
module marks2d() {
    difference() {
        union() {
            translate([-arm_x, -mark_w / 2]) square([2 * arm_x, mark_w]);
            translate([-mark_w / 2, -panel_h + mark_in]) square([mark_w, y_top + panel_h - 2 * mark_in]);
            for (d = rings_on) difference() { circle(d = d + mark_w); circle(d = d - mark_w); }
        }
        if (hole_d > 0) circle(d = hole_d);
    }
}

module hole_cut() {
    if (hole_d > 0) {
        translate([0, 0, T - hole_l - eps]) cylinder(d = hole_d, h = hole_l + 1, $fn = 48);
        translate([0, 0, T - hole_l - cone_h]) cylinder(d1 = hole_back_d, d2 = hole_d, h = cone_h + eps, $fn = 96);
        translate([0, 0, -1]) cylinder(d = hole_back_d, h = T - hole_l - cone_h + 1 + eps, $fn = 96);
    }
}

module body() {
    difference() {
        chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) outline2d();
        hole_cut();
        if (marks) translate([0, 0, T - mark_t]) linear_extrude(mark_t + 1) marks2d();
    }
}

module marks_inlay() translate([0, 0, T - mark_t]) linear_extrude(mark_t) marks2d();

// target face on the bed
module print_orient() translate([0, 0, T]) rotate([180, 0, 0]) children();

// ---------------------------------------------------------------------
// Dimensions (preview only)
// ---------------------------------------------------------------------
dim_size = 2.5;
dim_z    = T + 0.5;
module dims() {
    dim_linear([-W / 2, y_top + 2 * dim_size], [W / 2, y_top + 2 * dim_size], fmt1(W), dim_size, dim_z);
    dim_linear([-sx, -sx - rod_d / 2 - 3 * dim_size], [sx, -sx - rod_d / 2 - 3 * dim_size], fmt1(s), dim_size, dim_z);
    dim_linear([-panel_hw, -panel_h - 2 * dim_size], [panel_hw, -panel_h - 2 * dim_size], fmt2(2 * panel_hw), dim_size, dim_z);
    dim_linear([-W / 2 - 3, y_top], [-W / 2 - 3, -panel_h], fmt2(y_top + panel_h), dim_size, dim_z);
    note_block([str(standard, " alignment target ", W, " x ", fmt2(y_top + panel_h), " x ", T),
                hole_d > 0 ? str("Hole Ø", hole_d, " (cone Ø", fmt2(hole_back_d), " at the back)") : "No hole",
                marks ? str("Marks: crosshair + rings ", ring_list(rings_on), ", ", mark_w, " wide, ", mark_layers, " layers") : "No marks (one colour)",
                str("Snap on 2 rods: grip ", fmt2(snap_grip), ", mouth ", fmt2(mouth_w), " (", fmt2(snap_d), ")")],
               [W / 2 + 5, y_top], dim_size, dim_z);
    dim_vertical([W / 2 + 2, y_jaw - 1], T, fmt1(T), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "assembly") {
    color("DimGray") render(convexity = 6) body();
    if (marks) color("White") marks_inlay();
    for (q = [[-1, -1], [1, -1], [-1, 1], [1, 1]]) %translate([q[0] * sx, q[1] * sx, -30]) cylinder(d = rod_d, h = T + 60);
    if (show_dims) %dims();
} else if (part == "body") print_orient() render(convexity = 6) body();
else if (part == "marks") {
    if (marks) print_orient() marks_inlay();
    else echo("Note: marks is off: the target face is plain, there are no marks to print");
}
