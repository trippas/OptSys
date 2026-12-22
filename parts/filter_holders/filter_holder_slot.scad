// =====================================================================
//  OptSys - slot filter holder
//
//  Holds a dichroic filter by its lower edge between the two lower rods of
//  a cage, square to the axis. Design note: docs/design/filter_holder_slot.md.
//
//  The filter is pressed into a slot: two crush ribs on one wall push it
//  against the other wall, flat, the reference. One thickness per print
//  (filter_t). It goes down between the rods, so it must be narrower than
//  the gap between them, and the holder stays as low as its clamp.
//
//  Rods: the clamp of the cage post mount (split_clamp, lib/rod_seats.scad)
//  with M3 screws, so it fits in 10 mm: round split seats that snap on,
//  closed by a pull screw each into a captive nut.
//
//  Post: captive M4 nut in the base and an M4 set screw as the stud
//  (lib/post_mount.scad), as on the plates.
//
//  Printed lying on its reference side (z = 0 on the bed), nut slots open on
//  the top face, with support in the filter slot only. Single material.
//
//  Coordinates: as the cage plates. Optical axis = Z through the origin,
//  lower rods at (+-s/2, -s/2), base face at y = base_y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "assembly"; // [assembly:Assembly (view\, with ghost filter\, rods and post), holder:Holder]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad). The clamp nuts and the post nut do not fit side by side on 16 mm
standard = "30mm"; // [30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]

/* [Filter] */
// Filter width, across the rods: it goes down between them (at most 23 on 30 mm)
filter_w = 23; // [8:0.5:80]
// Filter height, from its lower edge
filter_h = 23; // [8:0.5:100]
// Filter thickness: measure it, the squeeze depends on it
filter_t = 1.8; // [0.3:0.05:4]
// Raises the filter and the top of the holder above the lowest position (0 = lowest holder)
raise = 0; // [0:0.5:50]

/* [Fit] */
// How much the ribs squeeze the filter. The tips land on a layer: the console gives the real value
rib_interference = 0.2; // [0:0.02:0.6]
// Ribs at x = +- this
rib_x = 7; // [3:0.5:35]
// Smallest slot width: room for a support that comes out. Thinner filters get taller ribs
slot_min = 2; // [0.8:0.1:4]
// Clearance between the filter and the slot, without the ribs
slot_clearance = 0.3; // [0.1:0.05:1]

/* [Clamp] */
// Diametral clearance of the round seat around the rod
seat_clearance = 0.1; // [0:0.05:0.5]
// Height of the lip tops above the rod center: sets the snap
lip_h = 1.0; // [0:0.1:2.5]
// Width of the vertical split through the rod center
split_w = 1.0; // [0.5:0.1:2]
// Hinge: material left between the bottom of the split and the base face
hinge_t = 2; // [1:0.1:5]
// Jaw: wall outside the seat
jaw_w = 3; // [2:0.1:8]

/* [Shape] */
// Length along the rods
length = 10; // [10:0.5:30]
// Grip: least depth of the slot (it reaches the top of the holder)
grip = 3.6; // [2:0.1:10]
// Post screw hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// Lead-in chamfer of the slot
slot_chamfer = 0.5; // [0:0.1:1.5]
// Chamfer of the top outer corner of the jaws
jaw_chamfer = 1; // [0:0.1:3]
// Edge chamfer of the front and back faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:1]

/* [Quality] */
// Layer height: the slot and the rib tips land on whole layers
layer_h = 0.16; // [0.08:0.02:0.32]
$fn = 96;
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
wall = 1.2;            // minimum wall between cuts
screw = "M3";          // clamp screws: an M4 head leaves only 1.0 beside it in 10 mm
nut_fit = nut_fit();
lip_chamfer = 0.4;     // lead-in of the seats, as on the cage post mount
lip_land = 1;
arc_drop = 2;          // concave top of the shared profile (filled here)
seat_fillet = 0.5;
rod_gap = 0.5;         // filter edge to rod, at least
filter_side = 0.3;     // filter edge to a closed slot end
rib_land = 0.8;        // width of the rib tips
rib_base = 2.4;        // width of the ribs at the wall
rib_lead = 1.5;        // the ribs fade out over this length at the top

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s     = cage_rod_spacing(standard);
rod_d = cage_rod_d(standard);
L     = length;
n_af  = nut_af(screw); n_t = nut_t(screw);
hole_d = clearance_d(screw);
head_d = cap_head_d(screw); head_k = cap_head_k(screw);
clamp = split_clamp(s, rod_d, seat_clearance, lip_h, lip_chamfer, lip_land, split_w, hinge_t, jaw_w,
                    arc_drop, hole_d, head_d, head_k, n_af, n_t, nut_fit, wall);
function cl(key) = split_clamp_get(clamp, key);
sx      = cl("sx");
r_s     = cl("r_s");
x_out   = cl("x_out");
top_y   = cl("top_y");                 // lip tops
lip_x   = cl("lip_x");                 // inner end of the lips' flat land
ccb_r   = cl("ccb_r");
x_head  = cl("x_head");
clamp_y = cl("clamp_y");
nut_x0  = cl("nut_x0");
nut_x1  = cl("nut_x1");
slot_d  = cl("slot_d");

base_y  = floor(cl("base_need") * 2) / 2;
axis_h  = -base_y;

// clamp screws: the hole goes on 2 past the nut
hole_end  = nut_x0 - 2;
clamp_min = x_head - nut_x1 + 0.8 * n_t;             // 80 % of the nut engaged
clamp_max = x_head - hole_end;
clamp_len = screw_len_fit(clamp_min, clamp_max);

// filter slot, lowest above the clamp nuts and the post nut
floor_min = ceil((max(cl("slot_top"), base_y + post_stop()) + wall) * 10) / 10;
floor_y = floor_min + raise;
y_top   = max(top_y, floor_y + grip);
depth   = y_top - floor_y;
// across the thickness: whole layers from the bed
slot_w  = ceil(max(slot_min, filter_t + slot_clearance) / layer_h - eps) * layer_h;
z_ref   = round((L - slot_w) / 2 / layer_h) * layer_h;   // reference face
z_roof  = z_ref + slot_w;                                // wall with the ribs (supported in print)
z_rib   = round((z_ref + filter_t - rib_interference) / layer_h) * layer_h;   // rib tips
squeeze = z_ref + filter_t - z_rib;
rib_t   = z_roof - z_rib;

// ends of the slot: closed beside a narrow filter, open into the rod seats
// beside a wide one (the rods are then the side stops)
filter_max = s - rod_d - 2 * rod_gap;
upper_hx = min(lip_x, filter_w / 2 + filter_side + 2);   // half width of the block above the lips
slot_x  = filter_w / 2 + filter_side;
slot_open = min(sx - r_s, raise > 0 ? upper_hx : 1e9) - slot_x < wall;
slot_hx = slot_open ? sx - rod_d / 2 + rod_gap : slot_x;

// clear circle centered on the axis
clear_r = min(filter_w / 2, floor_y + filter_h, -y_top);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
wall_ccb   = L / 2 - ccb_r;
wall_nut   = L / 2 - nut_slot_drop(n_af);
wall_post  = L / 2 - nut_slot_drop(nut_af(post_nut()));
wall_nuts  = nut_x0 - post_slot_w() / 2;
wall_floor = floor_y - cl("slot_top");

assert(filter_w <= filter_max, str("The filter goes down between the rods of the ", standard, " cage: filter_w at most ", filter_max));
assert(wall_ccb >= wall, "The holder is too short for the clamp screw heads: increase length");
assert(wall_post >= 0.8, "The holder is too short for the post nut: increase length");
assert(wall_nuts >= wall, "The clamp nuts reach the post nut on this standard");
assert(rib_x + rib_base / 2 <= filter_w / 2 - 0.5, "The ribs reach the edges of the filter: reduce rib_x");
assert(squeeze < filter_t, "rib_interference is larger than the filter: reduce it");
assert(depth > rib_lead + 1, "The slot is too shallow for the ribs: increase grip");
assert(clamp_len != undef, str("No stock ", screw, " length between ", fmt1(clamp_min), " and ", fmt1(clamp_max), " mm: change jaw_w"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str(standard, " slot filter holder: ", 2 * x_out, " wide, ", fmt1(y_top - base_y), " high, ", L, " long; optical axis ", axis_h, " mm above the base"));
echo(str("Filter ", filter_w, " x ", filter_h, " x ", filter_t, ": lower edge ", fmt1(-floor_y), " below the axis, upper edge at y = ", fmt1(floor_y + filter_h),
         "; grip ", fmt1(depth), "; clear circle on the axis ", clear_r > 0 ? str("Ø", fmt1(2 * clear_r)) : "none: raise the filter or use a higher one"));
if (clear_r < filter_w / 2) echo(str("Note: a filter ", fmt1(filter_w / 2 - floor_y), " high clears its whole width, Ø", fmt1(2 * min(filter_w / 2, -y_top))));
echo(str("Slot ", fmt2(slot_w), " wide, reference face ", fmt2(z_ref), " from the bed side; ribs ", fmt2(rib_t), " high, squeeze ", fmt2(squeeze),
         " (asked ", fmt2(rib_interference), ", rounded to layers of ", layer_h, ")"));
echo(str("Clamp: 2x ", screw, " x ", clamp_len, " cap screw from the outer faces and 2x ", screw, " nut. Post: ", post_txt()));
echo(str("Walls: beside the clamp heads ", fmt2(wall_ccb), ", under the clamp nuts ", fmt2(wall_nut), ", under the post nut ", fmt2(wall_post),
         ", clamp nut to filter slot ", fmt2(wall_floor), ", clamp nut to post nut ", fmt2(wall_nuts)));

// ---------------------------------------------------------------------
// Holder
// ---------------------------------------------------------------------
module profile2d() {
    split_clamp_profile2d(clamp, base_y, jaw_chamfer, seat_fillet);
    // flat top between the lips
    translate([-lip_x - eps, base_y + eps]) square([2 * (lip_x + eps), top_y - base_y - eps]);
    if (y_top > top_y) translate([-upper_hx, base_y + 1]) square([2 * upper_hx, y_top - base_y - 1]);
}

module hardware_cuts() {
    for (m = [0, 1]) mirror([m, 0, 0]) {
        // clamp screw, head counterbore, captive nut (corner down, open on the top face)
        translate([hole_end, clamp_y, L / 2]) rotate([0, 90, 0]) cylinder(d = hole_d, h = x_out - hole_end + 1, $fn = 48);
        translate([x_head, clamp_y, L / 2]) rotate([0, 90, 0]) cylinder(r = ccb_r, h = head_k + 1);
        captive_nut_slot_v([nut_x0 + slot_d / 2, clamp_y, L / 2], "x", n_af, n_t, L, nut_fit);
    }
    translate([0, base_y, L / 2]) post_mount_cut(post_hole_d, L / 2);
}

module slot_cut() {
    c = slot_chamfer;
    translate([-slot_hx, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * slot_hx)
        polygon([[floor_y, z_ref], [y_top - c, z_ref], [y_top, z_ref - c], [y_top + 1, z_ref - c],
                 [y_top + 1, z_roof + c], [y_top, z_roof + c], [y_top - c, z_roof], [floor_y, z_roof]]);
}

// a rib: hangs from the roof of the slot, wider at the roof; fades at the top
module rib() {
    module slice(y, z, w) translate([-w / 2, y, z]) cube([w, eps, z_roof + 0.3 - z]);
    hull() for (y = [floor_y - 0.3, y_top - rib_lead]) {
        slice(y, z_rib, rib_land);
        slice(y, z_roof, rib_base);
        slice(y_top - slot_chamfer - eps, z_roof, rib_base);
    }
}

module holder() {
    difference() {
        render(convexity = 4) chamfered_extrude(L, edge_chamfer, chamfer_steps, eps) profile2d();
        hardware_cuts();
        slot_cut();
    }
    for (x = [-1, 1]) translate([x * rib_x, 0, 0]) rib();
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = s >= 60 ? 3 : 2;
dim_z    = L + 0.5;
module dims() {
    xr = x_out + 3;
    dim_linear([xr, 0], [xr, base_y], fmt1(axis_h), dim_size, dim_z);
    dim_linear([-x_out, base_y - 2 * dim_size], [x_out, base_y - 2 * dim_size], fmt1(2 * x_out), dim_size, dim_z);
    note_block([str(standard, " slot filter holder, ", L, " long"),
                str("Axis ", fmt1(axis_h), " above the base"),
                str("Filter ", filter_w, " x ", filter_h, " x ", filter_t),
                str("Clear Ø", fmt1(2 * max(0, clear_r)), ", grip ", fmt1(depth)),
                str("Squeeze ", fmt2(squeeze)),
                str("Clamp 2x ", screw, " x ", clamp_len),
                str("Post M4 x ", post_screw_len())],
               [xr + 4 * dim_size, 0], dim_size, dim_z);
    dim_vertical([-x_out - 2, base_y - 1], L, fmt1(L), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

if (part == "assembly") {
    color("SteelBlue") holder();
    %translate([-filter_w / 2, floor_y, z_ref]) cube([filter_w, filter_h, filter_t]);
    for (x = [-sx, sx], y = [-s / 2, s / 2]) %translate([x, y, -30]) cylinder(d = rod_d, h = L + 60);
    %translate([0, base_y, L / 2]) rotate([90, 0, 0]) cylinder(d = 10, h = 40);
} else if (part == "holder") holder();

// Hardware the assembly does not draw in full, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    for (m = [-1, 1]) ["cap", screw_d(screw), clamp_len, [m * x_head, clamp_y, L / 2], [-m, 0, 0]]
]);
