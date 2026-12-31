// =====================================================================
//  OptSys - cage joiner (16 to 100 mm)
//
//  Joins two cages of the same standard end to end, on one axis. It takes
//  the two lower rods of each cage, a short length of them sticking out of
//  its last plate. One body, two clamps: the seats are those of the cage
//  post mount (round split seats, M4 / M3 pull screw into a captive nut),
//  and a cross cut through the jaws separates them, so each cage is
//  tightened or released on its own. The inner side of the seats is one
//  solid piece for both, which keeps the two cages in line.
//  Design note: docs/design/cage_joiner.md.
//
//  Printed lying on an end face in a single material, no supports: two thin
//  ties hold each upper jaw over the cut while printing; cut them afterwards.
//  Coordinates: optical axis = Z through the origin, lower rods at
//  (+-s/2, -s/2), the two ends at z = 0 and z = L.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "joiner"; // [joiner:Joiner, assembly:Assembly (view\, with ghost rods and plates)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard of both cages (lib/standards.scad). M3 clamp screws on 16 mm, M4 on the others
standard = "50mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]

/* [Joint] */
// Length of rod each clamp takes
grip = 10.5; // [10.5:0.5:30]
// Cut between the two clamps
gap = 1; // [0.5:0.1:3]
// Side of the two print ties that cross the cut on each jaw (0 = none, then slice with supports)
tie = 0.6; // [0:0.05:1.2]

/* [Clamp] */
// Diametral clearance of the round seat around the rod
seat_clearance = 0.1; // [0:0.05:0.5]
// Height of the lip tops above the rod center on a Ø6 rod: scales with the rod
lip_h = 2; // [0:0.1:2.5]
// 45 deg lead-in chamfer above the mouth
lip_chamfer = 0.4; // [0:0.05:1.5]
// Flat land on top of the inner lip before the concave top starts
lip_land = 1; // [0:0.1:3]
// Width of the split through the rod center (round end at the hinge)
split_w = 1.0; // [0.5:0.1:2]
// Hinge: material left between the bottom of the split and the base face
hinge_t = 2.3; // [1:0.1:5]
// Jaw: wall outside the seat
jaw_w = 3; // [2:0.1:8]

/* [Shape] */
// Lowest point of the concave top, below the rods
arc_drop = 2; // [0:0.5:10]
// Chamfer of the top outer corner of the jaws
jaw_chamfer = 1; // [0:0.1:3]
// Edge chamfer of the two end faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
screw = standard == "16mm" ? "M3" : "M4";
head = screw == "M3" ? [5.5, 3] : [7, 4];   // cap screw head (ISO 4762): diameter, height
wall = 1.2;          // minimum wall between cuts
seat_fillet = 0.5;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s     = cage_rod_spacing(standard);
rod_d = cage_rod_d(standard);
n_af = nut_af(screw); n_t = nut_t(screw);
clamp = split_clamp(s, rod_d, seat_clearance, lip_h * rod_d / 6, lip_chamfer, lip_land, split_w, hinge_t, jaw_w,
                    arc_drop, clearance_d(screw), head[0], head[1], n_af, n_t, nut_fit(), wall);
function cl(key) = split_clamp_get(clamp, key);
sx      = cl("sx");
sy      = cl("sy");
x_out   = cl("x_out");
top_y   = cl("top_y");
x_head  = cl("x_head");
clamp_y = cl("clamp_y");
ccb_r   = cl("ccb_r");
slot_d  = cl("slot_d");
nut_x0  = cl("nut_x0");
nut_x1  = cl("nut_x1");
base_y  = floor(cl("base_need") * 2) / 2;
split_bot = base_y + hinge_t;
L       = 2 * grip + gap;
clamp_z = grip / 2;                  // from its own end face
clamp_hole_end = nut_x0 - 2;
clamp_min = x_head - nut_x1 + 0.8 * n_t;
clamp_max = x_head - clamp_hole_end;
clamp_len = screw_len_fit(clamp_min, clamp_max);
optic_r = cage_optic_d(standard) / 2;
// print ties: on the outer face of each jaw, one near its top and one half way down
tie_y = [top_y - jaw_chamfer - 1.5, (top_y + split_bot) / 2];

// ---------------------------------------------------------------------
// Checks and summary
// ---------------------------------------------------------------------
assert(cl("arc_y0") < top_y - 0.5, "arc_drop is too small for the concave top");
assert(cl("lip_x") > 1, "lip_land is too wide: the inner lips meet. Reduce lip_land");
assert(-cl("arc_y0") > optic_r + 1, "The concave top reaches into the optic: increase arc_drop");
assert(clamp_z - ccb_r >= 1, "grip is too short for the screw head: increase it");
assert(clamp_z >= nut_slot_drop(n_af, nut_fit()) + 0.8, "grip is too short for the captive nut: increase it");
assert(x_head - (sx + split_w / 2) >= wall, "The screw head comes too close to the split: increase jaw_w");
assert(clamp_hole_end > 0, "The two clamp screws meet in the middle");
assert(clamp_len != undef, str("No stock ", screw, " length between ", fmt1(clamp_min), " and ", fmt1(clamp_max), " mm"));

echo(str(standard, " cage joiner: ", 2 * x_out, " wide, ", L, " long (", grip, " of rod in each clamp, ", gap, " cut), rod axes ", -base_y - s / 2, " above the base face. The rods of one cage stick out ", grip + gap / 2, " to meet in the cut, plus whatever stands between its last plate and the joiner"));
echo(str("Clamp: 4x ", screw, " x ", clamp_len, " cap screw from the outer faces and 4x ", screw, " nut, two dropped in from each end face. Concave top ", -cl("arc_y0"), " mm from the axis (optic r ", optic_r, ")"));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module profile2d() split_clamp_profile2d(clamp, base_y, jaw_chamfer, seat_fillet);

// screws and nuts of the clamp at the z = 0 end (nut slots open on that face)
module clamp_cuts(fit) {
    for (m = [0, 1]) mirror([m, 0, 0]) {
        translate([clamp_hole_end, clamp_y, clamp_z]) rotate([0, 90, 0]) cylinder(d = clearance_d(screw), h = x_out - clamp_hole_end + 1, $fn = 48);
        translate([x_head, clamp_y, clamp_z]) rotate([0, 90, 0]) cylinder(r = ccb_r, h = head[1] + 1);
        translate([0, 0, 2 * clamp_z]) mirror([0, 0, 1])
            captive_nut_slot_v([nut_x0 + slot_d / 2, clamp_y, clamp_z], "x", n_af, n_t, 2 * clamp_z, fit);
    }
}

module cage_joiner() {
    difference() {
        render(convexity = 4) chamfered_extrude(L, edge_chamfer, chamfer_steps, eps) profile2d();
        clamp_cuts(nut_fit_bed());                              // on the bed
        translate([0, 0, L]) mirror([0, 0, 1]) clamp_cuts(nut_fit());
        // the cut between the jaws, from the split outward and down to the hinge
        for (m = [0, 1]) mirror([m, 0, 0])
            translate([sx, split_bot, grip]) cube([x_out - sx + 1, top_y - split_bot + 1, gap]);
    }
    if (tie > 0) for (m = [0, 1], y = tie_y) mirror([m, 0, 0])
        translate([x_out - tie, y, grip - 0.02]) cube([tie, tie, gap + 0.04]);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = s >= 60 ? 3 : 2;
module dims() {
    z = L + 0.5;
    xr = x_out + 3;
    dim_linear([xr, sy], [xr, base_y], fmt1(sy - base_y), dim_size, z);
    dim_linear([-x_out, base_y - 2 * dim_size], [x_out, base_y - 2 * dim_size], fmt1(2 * x_out), dim_size, z);
    dim_linear([-sx, sy - 0.5], [sx, sy - 0.5], fmt1(s), dim_size, z);
    note_block([str(standard, " cage joiner"), str("Grip ", grip, " + ", grip, ", cut ", gap),
                str("Clamp 4x ", screw, " x ", clamp_len)], [xr + 4 * dim_size, 0], dim_size, z);
    dim_vertical([-x_out - 2, base_y - 1], L, fmt1(L), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

if (part == "assembly") {
    color("SteelBlue") cage_joiner();
    pw = cage_plate_w(standard);
    mid = L / 2;
    // the two cages: rods meeting in the cut, and a plate of each
    for (x = [-sx, sx], y = [-s / 2, s / 2]) {
        %translate([x, y, -30]) cylinder(d = rod_d, h = 30 + mid - 0.05);
        %translate([x, y, mid + 0.05]) cylinder(d = rod_d, h = 30 + mid - 0.05);
    }
    for (z = [-20, L + 10]) %translate([-pw / 2, -pw / 2, z]) difference() {
        cube([pw, pw, 10]);
        translate([pw / 2, pw / 2, -1]) cylinder(d = 2 * optic_r, h = 12);
    }
} else cage_joiner();

// Hardware the assembly does not draw, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    for (z = [clamp_z, L - clamp_z], m = [-1, 1]) ["cap", screw == "M3" ? 3 : 4, clamp_len, [m * x_head, clamp_y, z], [-m, 0, 0]],
    for (z = [clamp_z, L - clamp_z], m = [-1, 1]) ["nut", screw == "M3" ? 3 : 4, 0, [m * (nut_x0 + slot_d / 2), clamp_y, z], [m, 0, 0]]
]);
