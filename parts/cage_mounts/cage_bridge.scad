// =====================================================================
//  OptSys - cage bridge (any two cage standards)
//
//  Joins two cages side by side with parallel axes: the cage post mount's
//  clamp twice, base to base, without the post screw. Two rods of cage A
//  snap into the round split seats on one side, two rods of cage B into
//  those on the other; an M4 pull screw per rod (M3 on 16 mm) enters from
//  the outer face, its head flush in a counterbore, passes free through the
//  jaw and threads into a captive nut inside the split, closing the seat.
//  Round seats, not V seats: the bridge only holds the cages, their plates
//  align them. A relief slot between the two halves, from the outer faces
//  to under the seats, gives each jaw its own hinge: without it the two
//  jaws of a side would be one piece, and closing one seat would open the
//  other. Upright it stacks cage A over cage B; turned 90 deg it joins
//  them side by side. Design note: docs/design/cage_bridge.md.
//
//  Printed lying on its front face in a single material (PLA / PETG):
//  z = 0 on the bed, the four nut slots open on the top face (z = length),
//  the nuts dropped in corner first.
//
//  Coordinates: cage A as the cage plates (axis = Z through the origin, its
//  rods at (+-s_a/2, -s_a/2)); the relief slot below them from y = base_a
//  down; cage B mirrored below it, axis at y = -axis_distance.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "bridge"; // [bridge:Bridge, assembly:Assembly (view\, with ghost rods and plates of both cages)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage A (upper side): standard (lib/standards.scad). 16 mm uses M3 clamp screws
standard_a = "30mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]
// Cage B (lower side): standard
standard_b = "30mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]

/* [Clamp] */
// Diametral clearance of the round seat around the rod
seat_clearance = 0.1; // [0:0.05:0.5]
// Height of the lip tops above the rod center: sets the snap (mouth = 2 * sqrt(r^2 - lip_h^2))
lip_h = 1.0; // [0:0.1:2.5]
// 45 deg lead-in chamfer above the mouth: the lips grow by this much, the mouth (snap) stays the same
lip_chamfer = 0.4; // [0:0.05:1.5]
// Flat land on top of the inner lip before the concave top starts, so the lip has no knife edge
lip_land = 1; // [0:0.1:3]
// Width of the vertical split through the rod center (round end at the hinge), and of the relief slot between the two halves
split_w = 1.0; // [0.5:0.1:2]
// Hinge: material left between the bottom of the split and the relief slot
hinge_t = 2; // [1:0.1:5]
// Jaw: wall outside the seat (outer face at s/2 + d/2 + jaw_w)
jaw_w = 3; // [2:0.1:8]
// Clamp screw hole (0 = clearance of the clamp screw: M4 4.5, M3 3.4 on 16 mm)
clamp_hole_d = 0; // [0:0.05:6]
// Depth of the counterbore for the clamp screw head in the outer faces (0 = head height, head flush: M4 4, M3 3)
clamp_cb_depth = 0; // [0:0.1:6]
// Fit of the clamp nuts in their corner-first slots: clearance added to across-flats and thickness
nut_clearance = 0.2; // [0:0.05:0.5]

/* [Shape] */
// Length along the rods
length = 12; // [8:0.5:30]
// Lowest point of each concave top, below its rods' tops: y = -(s/2 + arc_drop) from its axis
arc_drop = 2; // [0:0.5:10]
// Chamfer of the top outer corner of the jaws
jaw_chamfer = 1; // [0:0.1:3]
// Edge chamfer of the front and back faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
wall = 1.2;        // minimum wall between cuts
seat_fillet = 0.5; // rounds the corners where the split meets the seat
L = length;
clamp_z = L / 2;   // clamp screws, centered in the length

// ---------------------------------------------------------------------
// Derived values, per side: the clamp of lib/rod_seats.scad (in the
// frame of its cage: axis at the origin, rods at (+-s/2, -s/2)) and the
// bridge's own values, as [key, value] pairs
// ---------------------------------------------------------------------
function side(std) =
    let(screw = std == "16mm" ? "M3" : "M4",
        s = cage_rod_spacing(std), rod_d = cage_rod_d(std),
        n_af = nut_af(screw), n_t = nut_t(screw),
        hole_d = clamp_hole_d > 0 ? clamp_hole_d : clearance_d(screw),
        cb_depth = clamp_cb_depth > 0 ? clamp_cb_depth : cap_head_k(screw),
        g = split_clamp(s, rod_d, seat_clearance, lip_h, lip_chamfer, lip_land, split_w, hinge_t, jaw_w,
                        arc_drop, hole_d, cap_head_d(screw), cb_depth, n_af, n_t, nut_clearance, wall),
        get = function(k) split_clamp_get(g, k),
        base_y = floor(get("base_need") * 2) / 2,             // its face of the relief slot, 0.5 mm steps
        // the hole continues 2 mm past the nut
        hole_end = max(get("nut_x0") - 2, wall / 2),
        // from the head seat, 80 % of the nut engaged, to the end of the hole
        len_min = get("x_head") - get("nut_x1") + 0.8 * n_t,
        len_max = get("x_head") - hole_end,
        slot_ac = nut_ac(n_af + nut_clearance))                // corner-first slot, corner to corner
    concat(g, [["std", std], ["s", s], ["rod_d", rod_d], ["screw", screw], ["hole_d", hole_d],
               ["cb_depth", cb_depth], ["base_y", base_y], ["h", -base_y], ["hole_end", hole_end],
               ["len_min", len_min], ["len_max", len_max], ["len", screw_len_fit(len_min, len_max)],
               ["slot_ac", slot_ac], ["optic_r", cage_optic_d(std) / 2]]);

A = side(standard_a);
B = side(standard_b);
function a(k) = split_clamp_get(A, k);
function b(k) = split_clamp_get(B, k);

gap       = split_w;                        // relief slot between the halves
axis_dist = a("h") + gap + b("h");          // axis to axis
mid_y     = a("base_y") - gap / 2;          // middle of the relief slot
axis_b_y  = -axis_dist;                     // cage B axis
w_out     = max(a("x_out"), b("x_out"));    // half width
// the relief slot runs in from the outer faces to under the inner edge of the
// narrower side's seats, so each hinge has a free face under it, as the cage
// post mount's base
x_relief  = min(a("sx") - a("r_s"), b("sx") - b("r_s"));

// cage B's frame into the bridge: mirrored about its own base, which lands on the lower face of the relief slot
module to_b() translate([0, a("base_y") - gap + b("base_y"), 0]) mirror([0, 1, 0]) children();

// ---------------------------------------------------------------------
// Checks (per side)
// ---------------------------------------------------------------------
module check_side(S, name) {
    function g(k) = split_clamp_get(S, k);
    wall_nut_arc   = split_clamp_arc_y(S, min(g("nut_x0"), g("lip_x"))) - g("slot_top");
    wall_head_split = g("x_head") - (g("sx") + split_w / 2);
    nut_floor      = clamp_z - g("slot_ac") / 2;
    wall_ccb_faces = clamp_z - g("ccb_r");
    assert(lip_h < g("r_s") - 0.5, str(name, ": lip_h is too high, the mouth closes. Reduce lip_h"));
    assert(g("arc_y0") < g("top_y") - 0.5, str(name, ": arc_drop is too small for the concave top"));
    assert(g("lip_x") > 1, str(name, ": lip_land is too wide, the inner lips meet. Reduce lip_land"));
    assert(-g("arc_y0") > g("optic_r") + 1, str(name, ": the concave top (", -g("arc_y0"), " mm from the axis) reaches into the ",
                                                cage_thread(g("std")), " optic (r ", g("optic_r"), "): increase arc_drop"));
    assert(wall_nut_arc >= wall, str(name, ": the clamp nut slot comes too close to the concave top (wall ", fmt2(wall_nut_arc), " mm): increase arc_drop"));
    assert(wall_head_split >= wall, str(name, ": the clamp head counterbore comes too close to the split (wall ", fmt2(wall_head_split), " mm): reduce clamp_cb_depth or increase jaw_w"));
    assert(nut_floor >= 1, str(name, ": the bridge is too short for the clamp nuts (", fmt2(nut_floor), " under their corner): increase length"));
    assert(wall_ccb_faces >= wall, str(name, ": the bridge is too short for the clamp head counterbores: increase length"));
    assert(g("len") != undef, str(name, ": no stock ", g("screw"), " length between ", fmt1(g("len_min")), " (through the nut) and ",
                                  fmt1(g("len_max")), " mm (end of the hole): change clamp_cb_depth"));
    echo(str("Cage ", name, " (", g("std"), "): rods Ø", g("rod_d"), " at ", g("s"), ", ", fmt1(g("h") - g("s") / 2), " from the relief slot; seats Ø", fmt2(2 * g("r_s")),
             ", mouth ", fmt2(2 * g("mouth_h")), " (snap ", fmt2(g("snap")), "); 2x ", g("screw"), " x ", g("len"), " cap screw (", fmt1(g("len_min")), " to ", fmt1(g("len_max")),
             " mm), head in a Ø", 2 * g("ccb_r"), " x ", g("cb_depth"), " counterbore; walls: head to split ", fmt2(wall_head_split), ", nut to top ", fmt2(wall_nut_arc),
             ", under the nut corner ", fmt2(nut_floor), "; concave top ", -g("arc_y0"), " from the axis (optic r ", fmt2(g("optic_r")), ")"));
}

check_side(A, "A");
check_side(B, "B");
echo(str(standard_a, " + ", standard_b, " cage bridge: axes ", fmt1(axis_dist), " mm apart (", fmt1(a("h")), " + ", gap, " relief slot + ", fmt1(b("h")),
         "), the halves joined across ", fmt1(2 * x_relief - gap), ", ", fmt1(2 * w_out), " wide, ", L, " long. Hardware: 2x ", a("screw"), " x ", a("len"), " + 2x ", b("screw"), " x ", b("len"),
         " cap screws, 2x ", a("screw"), " + 2x ", b("screw"), " nuts (corner first, from the top face)"));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module profile2d() {
    w_in = min(a("x_out"), b("x_out"));
    difference() {
        union() {
            split_clamp_profile2d(A, a("base_y"), jaw_chamfer, seat_fillet);
            to_b() split_clamp_profile2d(B, b("base_y"), jaw_chamfer, seat_fillet);
            // across the relief slot (overlapping both halves)
            translate([-w_in, a("base_y") - gap - eps]) square([2 * w_in, gap + 2 * eps]);
        }
        // relief slot, round end under the seats
        for (m = [0, 1]) mirror([m, 0]) {
            translate([x_relief, a("base_y") - gap]) square([w_out + 1 - x_relief, gap]);
            translate([x_relief, mid_y]) circle(d = gap, $fn = 32);
        }
    }
}

// clamp screw holes, head counterbores and nut slots of one side, in its frame
module side_cuts(S) {
    function g(k) = split_clamp_get(S, k);
    for (m = [0, 1]) mirror([m, 0, 0]) {
        // clamp screw: round hole along X, from the outer face through the nut
        translate([g("hole_end"), g("clamp_y"), clamp_z]) rotate([0, 90, 0])
            cylinder(d = g("hole_d"), h = g("x_out") - g("hole_end") + 1, $fn = 48);
        // head counterbore
        translate([g("x_head"), g("clamp_y"), clamp_z]) rotate([0, 90, 0]) cylinder(r = g("ccb_r"), h = g("cb_depth") + 1);
        // captive nut, dropped in from the top face corner first: it wedges in the V
        // at the bottom of the slot, which is as wide as its flats
        translate([g("nut_x0"), g("clamp_y"), clamp_z]) rotate([0, 90, 0])
            linear_extrude(g("slot_d")) kin_nut_slot2d(g("slot_ac"), 180, L);
    }
}

module cage_bridge() {
    difference() {
        render(convexity = 4) chamfered_extrude(L, edge_chamfer, chamfer_steps, eps) profile2d();
        side_cuts(A);
        to_b() side_cuts(B);
    }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = max(a("s"), b("s")) >= 60 ? 3 : 2;
dim_z    = L + 0.5;
module dims() {
    xr = w_out + 3;
    dim_linear([xr, 0], [xr, axis_b_y], fmt1(axis_dist), dim_size, dim_z);
    dim_linear([-w_out, a("top_y") + 2 * dim_size], [w_out, a("top_y") + 2 * dim_size], fmt1(2 * w_out), dim_size, dim_z);
    dim_linear([-a("sx"), a("sy") + 0.5], [a("sx"), a("sy") + 0.5], fmt1(a("s")), dim_size, dim_z);
    dim_linear([-b("sx"), axis_b_y - b("sy") - 0.5], [b("sx"), axis_b_y - b("sy") - 0.5], fmt1(b("s")), dim_size, dim_z);
    note_block([str(standard_a, " + ", standard_b, " cage bridge, ", L, " long"),
                str("Axes ", fmt1(axis_dist), " apart"),
                str("A: snap ", fmt2(a("snap")), ", 2x ", a("screw"), " x ", a("len")),
                str("B: snap ", fmt2(b("snap")), ", 2x ", b("screw"), " x ", b("len"))],
               [xr + 4 * dim_size, 0], dim_size, dim_z);
    dim_vertical([-w_out - 2, mid_y], L, fmt1(L), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

module ghost_cage(S, y0) {
    function g(k) = split_clamp_get(S, k);
    for (x = [-1, 1], y = [-1, 1]) %translate([x * g("sx"), y0 + y * g("s") / 2, -40]) cylinder(d = g("rod_d"), h = L + 80);
    pw = cage_plate_w(g("std"));
    %translate([-pw / 2, y0 - pw / 2, L + 25]) cube([pw, pw, 10]);
}

if (part == "assembly") {
    color("SteelBlue") cage_bridge();
    ghost_cage(A, 0);
    ghost_cage(B, axis_b_y);
} else cage_bridge();
