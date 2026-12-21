// =====================================================================
//  OptSys - cage bridge (any two cage standards)
//
//  Joins two cages side by side with parallel axes, their plates
//  plate_gap (1 mm) apart: a rigid bar that snaps onto two rods of cage A
//  on one side and two rods of cage B on the other, along the rods between
//  the plates, as the owner's EPI separator (EPI2_Corrected_separador).
//  Each rod snaps into an open round seat (Ø rod + seat_clearance, 0: a
//  rigid fit) whose mouth is on the face, lip_h from the rod center (given for
//  Ø6 rods, scaled with the rod), so the mouth is narrower than the rod. No screws, no
//  flexures: the bar holds by the snap. The long faces are concave between
//  the seats, out of each cage's optical path.
//  Design note: docs/design/cage_bridge.md.
//
//  Printed lying on its front face in a single material (PETG): z = 0 on
//  the bed.
//
//  Coordinates: cage A as the cage plates (axis = Z through the origin, its
//  held rods at (+-s_a/2, -s_a/2)); cage B below it, axis at
//  y = -axis_dist, its upper rods held by the bar.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "bridge"; // [bridge:Bridge, assembly:Assembly (view\, with ghost rods and plates of both cages)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage A (upper side): standard (lib/standards.scad)
standard_a = "30mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]
// Cage B (lower side): standard
standard_b = "30mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]
// Gap between the plates of the two cages (OptSys plate widths): sets the axis distance
plate_gap = 1; // [0:0.5:30]

/* [Seats] */
// Diametral clearance of the seats (0: a rigid fit, printed and working)
seat_clearance = 0; // [-0.2:0.05:0.5]
// Rod center to the face where the mouth opens, for Ø6 rods, scaled with the rod (Ø4: x 4/6, Ø8: x 8/6):
// sets the snap (mouth = 2 * sqrt(r^2 - lip^2)); 1.5 printed and working: snap 0.80 on Ø6
lip_h = 1.5; // [0.3:0.1:2.5]
// Radius of the rounded lips (0: square lips, printed and working; EPI separator: 0.3); it widens the mouth
lip_round = 0; // [0:0.05:1]
// Wall around the seats at the ends of the bar
end_wall = 1.5; // [1:0.1:4]

/* [Shape] */
// Length along the rods
length = 10; // [5:0.5:30]
// Flat face beside each seat before the concave face starts
land = 1.5; // [0:0.1:5]
// Lowest point of each concave face, below its rods' tops: y = -(s/2 + arc_drop) from its axis
arc_drop = 4; // [0:0.5:10]
// Edge chamfer of the front and back faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
L = length;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s_a = cage_rod_spacing(standard_a); d_a = cage_rod_d(standard_a);
s_b = cage_rod_spacing(standard_b); d_b = cage_rod_d(standard_b);
axis_dist = (cage_plate_w(standard_a) + cage_plate_w(standard_b)) / 2 + plate_gap;
axis_b_y  = -axis_dist;
row_a = -s_a / 2;                     // cage A's held rods
row_b = axis_b_y + s_b / 2;           // cage B's held rods
face_a = row_a + lip(d_a);               // face toward cage A (the mouths of its seats)
face_b = row_b - lip(d_b);               // face toward cage B
function seat_r(d) = (d + seat_clearance) / 2;
function lip(d) = lip_h * d / 6;      // lip_h is given for Ø6 rods
function mouth(d) = 2 * sqrt(seat_r(d) * seat_r(d) - lip(d) * lip(d));
// the real mouth: the narrowest gap between the rounded lips, at the height of their centers
function mouth_r(d) = let(r = seat_r(d), f = lip_round) 2 * (sqrt((r + f) * (r + f) - (lip(d) - f) * (lip(d) - f)) - f);
snap_a = d_a - mouth_r(d_a);
snap_b = d_b - mouth_r(d_b);
// concave faces: lowest at -(s/2 + arc_drop) from each axis, through the end of the land beside each seat
dip_a = -(s_a / 2 + arc_drop);
dip_b = axis_b_y + s_b / 2 + arc_drop;
x_land_a = s_a / 2 - mouth(d_a) / 2 - land;
x_land_b = s_b / 2 - mouth(d_b) / 2 - land;
function arc_R(x, depth) = (x * x + depth * depth) / (2 * depth);
R_a = arc_R(x_land_a, face_a - dip_a);
R_b = arc_R(x_land_b, dip_b - face_b);
web   = dip_a - dip_b;                                 // bar at its middle
web_s = (row_a - seat_r(d_a)) - (row_b + seat_r(d_b)); // between facing seats
half_w = max(s_a / 2 + seat_r(d_a), s_b / 2 + seat_r(d_b)) + end_wall;
optic_a = cage_optic_d(standard_a) / 2;
optic_b = cage_optic_d(standard_b) / 2;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(lip(d_a) < seat_r(d_a) - 0.5 && lip(d_b) < seat_r(d_b) - 0.5, "lip_h is too high: the mouth closes. Reduce lip_h");
assert(lip_round < lip(min(d_a, d_b)), "lip_round must be smaller than lip_h: reduce lip_round");
assert(snap_a > 0.05 && snap_b > 0.05, "The mouths are not narrower than the rods: the bar does not snap. Increase lip_h or reduce seat_clearance or lip_round");
assert(x_land_a > 1 && x_land_b > 1, "land is too wide: the concave face has no room. Reduce land");
assert(-dip_a > optic_a + 1, str("The face toward cage A (", -dip_a, " from its axis) reaches into its optic (r ", fmt2(optic_a), "): increase arc_drop"));
assert(dip_b - axis_b_y > optic_b + 1, str("The face toward cage B reaches into its optic (r ", fmt2(optic_b), "): increase arc_drop"));
assert(web_s >= 2, str("The seats of the two cages come ", fmt2(web_s), " mm apart: increase plate_gap"));
assert(web >= 3, str("The bar is only ", fmt2(web), " thick at its middle: reduce arc_drop or increase plate_gap"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str(standard_a, " + ", standard_b, " cage bridge: plates ", plate_gap, " mm apart, axes ", fmt2(axis_dist), " mm apart; bar ",
         fmt1(2 * half_w), " x ", fmt1(face_a - face_b), " x ", L, ", ", fmt2(web), " thick at the middle, ", fmt2(web_s), " between facing seats. No hardware"));
echo(str("Seats: Ø", fmt2(2 * seat_r(d_a)), " (A, Ø", d_a, " rods at ", s_a, "), Ø", fmt2(2 * seat_r(d_b)), " (B, Ø", d_b, " at ", s_b,
         "); mouths ", fmt2(lip(d_a)), " / ", fmt2(lip(d_b)), " from the rod centers, lips rounded r ", lip_round, ": ", fmt2(mouth_r(d_a)), " / ", fmt2(mouth_r(d_b)), " wide, snap ", fmt2(snap_a), " / ", fmt2(snap_b),
         "; concave faces ", fmt2(-dip_a), " / ", fmt2(dip_b - axis_b_y), " from the axes (optics r ", fmt2(optic_a), " / ", fmt2(optic_b), ")"));

// ---------------------------------------------------------------------
// Bar
// ---------------------------------------------------------------------
// rounding of the two lips of a seat (rod center at the origin, face at y = lip(d)): the corner
// between the face and the seat circle, outside a circle of radius lip_round tangent to both
module lip_round_cut2d(d) {
    r = seat_r(d); f = lip_round; h = lip(d);
    xc = sqrt((r + f) * (r + f) - (h - f) * (h - f));    // fillet center at (xc, h - f)
    tc = [xc, h - f] * r / (r + f);                      // tangent point on the seat
    xk = sqrt(r * r - h * h);                            // sharp corner on the face
    if (f > 0) for (m = [0, 1]) mirror([m, 0]) difference() {
        // reaching a little into the seat and past the face: no coincident edges, no slivers
        polygon([[xc, h - f], tc * 0.98, [xk, h] * 0.98, [xk * 0.98, h + 0.5], [xc, h + 0.5]]);
        translate([xc, h - f]) circle(f, $fn = 48);
    }
}

module profile2d() {
    difference() {
        intersection() {
            hull() for (x = [-1, 1]) {
                translate([x * s_a / 2, row_a]) circle(seat_r(d_a) + end_wall);
                translate([x * s_b / 2, row_b]) circle(seat_r(d_b) + end_wall);
            }
            translate([-half_w - 1, face_b]) square([2 * half_w + 2, face_a - face_b]);
        }
        for (x = [-1, 1]) {
            translate([x * s_a / 2, row_a]) { circle(seat_r(d_a)); lip_round_cut2d(d_a); }
            translate([x * s_b / 2, row_b]) mirror([0, 1]) { circle(seat_r(d_b)); lip_round_cut2d(d_b); }
        }
        translate([0, dip_a + R_a]) circle(R_a, $fn = 360);
        translate([0, dip_b - R_b]) circle(R_b, $fn = 360);
    }
}

module cage_bridge() render(convexity = 4) chamfered_extrude(L, edge_chamfer, chamfer_steps, eps) profile2d();

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = max(s_a, s_b) >= 60 ? 3 : 2;
dim_z    = L + 0.5;
module dims() {
    xr = half_w + 3;
    dim_linear([xr, 0], [xr, axis_b_y], fmt2(axis_dist), dim_size, dim_z);
    dim_linear([-half_w, face_a + 2 * dim_size], [half_w, face_a + 2 * dim_size], fmt1(2 * half_w), dim_size, dim_z);
    note_block([str(standard_a, " + ", standard_b, " cage bridge, ", L, " long"),
                str("Plates ", plate_gap, " apart, axes ", fmt2(axis_dist)),
                str("Snap ", fmt2(snap_a), " / ", fmt2(snap_b), ", no hardware")],
               [xr + 4 * dim_size, 0], dim_size, dim_z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

module ghost_cage(std, y0) {
    s = cage_rod_spacing(std); pw = cage_plate_w(std);
    for (x = [-1, 1], y = [-1, 1]) %translate([x * s / 2, y0 + y * s / 2, -40]) cylinder(d = cage_rod_d(std), h = L + 80);
    %translate([-pw / 2, y0 - pw / 2, L + 25]) cube([pw, pw, 10]);
}

if (part == "assembly") {
    color("SteelBlue") cage_bridge();
    ghost_cage(standard_a, 0);
    ghost_cage(standard_b, axis_b_y);
} else cage_bridge();
