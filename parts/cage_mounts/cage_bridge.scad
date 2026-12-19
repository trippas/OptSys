// =====================================================================
//  OptSys - cage bridge (any two cage standards)
//
//  Joins two cages side by side with parallel axes, their plates
//  plate_gap (1 mm) apart. Two rods of cage A snap into the seats on one
//  side, two rods of cage B into those on the other; the bridge sits along
//  the rods between the plates. Design note: docs/design/cage_bridge.md.
//
//  Each seat is a V (rod_v_angle 100) open toward its cage, tilted
//  v_tilt toward the bridge's middle. A snap jaw on the outer side hangs
//  from a tower beside the rod (as the snap seats of the small lens plate:
//  a strip that flexes, a lip above the rod center, snap_grip of preload):
//  the rod snaps in from its cage and the lip pushes it into the V. An M3
//  set screw, flush, through a captive nut in the tower's outer wall
//  pushes the jaw onto the rod and locks it; backed off half a turn, the
//  bridge pulls off by hand.
//
//  Printed lying on its front face in a single material (PETG): z = 0 on
//  the bed, the four nut slots open on the top face (z = length), the nuts
//  dropped in corner first.
//
//  Coordinates: cage A as the cage plates (axis = Z through the origin, its
//  rods at (+-s_a/2, -s_a/2)); cage B below it, axis at y = -axis_dist,
//  its upper rods held by the bridge.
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
// V seat angle (OptSys: 100)
rod_v_angle = 100; // [60:1:150]
// V seat play (diametral): the round part of the seat around the V
rod_play = 0.15; // [0.05:0.05:1]
// Tilt of the V toward the bridge's middle, so the lip and the set screw push the rod into it
v_tilt = 30; // [0:1:45]
// Diametral clearance of the inner half of the seat above the rod center
seat_clearance = 0.1; // [0:0.05:0.5]
// Height of the lips above the rod center: sets the snap
lip_h = 1.0; // [0.3:0.1:2]
// 45 deg lead-in chamfer above the mouth
lip_chamfer = 0.4; // [0:0.05:1]
// Flat land on top of the inner lip before the concave top starts
lip_land = 1; // [0:0.1:3]

/* [Snap jaw] */
// Preload of the jaw (radial): its half of the seat is this much smaller than the rod
snap_grip = 0.15; // [0:0.05:0.4]
// Thickness of the flexing strip
jaw_w = 2.2; // [1:0.1:4]
// Free length of the strip, from the lip up to its root in the tower
flex_h = 8.4; // [4:0.2:16]
// Width of the slots that free the jaw (under the lip and outside the strip)
slot_w = 0.8; // [0.5:0.1:1.5]
// Wall from the rod to the strip's inner face (the rod passes beside it)
strip_gap = 0.4; // [0.2:0.05:1]

/* [Lock screws] */
// Fit of the M3 nuts in their corner-first slots: clearance added to across-flats and thickness
nut_clearance = 0.2; // [0:0.05:0.5]
// Height of the set screw axis above the rod center (the strip's lower end)
screw_y = 1.5; // [0:0.1:4]

/* [Shape] */
// Length along the rods
length = 12; // [8:0.5:30]
// Lowest point of each concave top, below its rods' tops: y = -(s/2 + arc_drop) from its axis
arc_drop = 2; // [0:0.5:10]
// Chamfer of the top outer corner of the towers
tower_chamfer = 1; // [0:0.1:3]
// Edge chamfer of the front and back faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
wall = 1.2;          // minimum wall between cuts
screw = "M3";        // lock set screws
nut_wall_in = 1.2;   // nut slot to the gap outside the strip
nut_wall_out = 1.5;  // nut slot to the outer face (the screw enters there)
root_t = 2;          // tower above the root of the strip
L = length;
clamp_z = L / 2;

// ---------------------------------------------------------------------
// Derived values, per side, in the frame of that cage (axis at the
// origin, the held rods at (+-sx, sy), the bridge below them); local x, y
// are from the right rod's center, outward and toward the cage
// ---------------------------------------------------------------------
function side(std) =
    let(s = cage_rod_spacing(std), rod_d = cage_rod_d(std), r = rod_d / 2,
        sx = s / 2, sy = -s / 2,
        r_s = (rod_d + seat_clearance) / 2,          // inner half above the center
        r_j = r - snap_grip,                         // jaw half above the center
        m_i = sqrt(r_s * r_s - lip_h * lip_h),       // half mouth, inner side
        m_o = sqrt(r_j * r_j - lip_h * lip_h),       // half mouth, jaw side
        lip_top = lip_h + lip_chamfer,
        snap = rod_d - m_i - m_o,                    // interference when snapping in
        v_a = rod_seat_v_depth(rod_d, rod_v_angle),  // rod center to the V apex
        apex = [-v_a * sin(v_tilt), -v_a * cos(v_tilt)],
        x_s0 = r + strip_gap,                        // strip, inner face
        x_s1 = x_s0 + jaw_w,                         // strip, outer face
        x_g1 = x_s1 + slot_w,                        // gap outside the strip, outer face
        n_t = nut_t(screw) + nut_clearance,
        n_w = nut_af(screw) + nut_clearance,         // corner-first slot: as wide as the flats
        x_n0 = x_g1 + nut_wall_in, x_n1 = x_n0 + n_t,
        x_out = x_n1 + nut_wall_out,                 // outer face of the tower
        y_root = flex_h,                             // the strip's root (from its lower end, y = 0)
        y_top = y_root + slot_w / 2 + root_t,        // top of the tower
        lip_x = -(m_i + lip_chamfer + lip_land),     // inner lip: end of its flat land
        arc_y0 = -(s / 2 + arc_drop),
        // concave top through both inner lip tips (frame of the cage)
        lx = sx + lip_x, ty = sy + lip_top,
        arc_R = (lx * lx + (ty - arc_y0) * (ty - arc_y0)) / (2 * (ty - arc_y0)),
        set_min = x_n1 - x_s1 + 0.8,                 // from the strip through the nut
        set_max = x_out - x_s1)                      // flush with the outer face
    [["std", std], ["s", s], ["rod_d", rod_d], ["r", r], ["sx", sx], ["sy", sy], ["r_s", r_s], ["r_j", r_j],
     ["m_i", m_i], ["m_o", m_o], ["lip_top", lip_top], ["snap", snap], ["apex", apex], ["x_s0", x_s0],
     ["x_s1", x_s1], ["x_g1", x_g1], ["x_n0", x_n0], ["x_n1", x_n1], ["n_t", n_t], ["n_w", n_w],
     ["x_out", x_out], ["y_root", y_root], ["y_top", y_top], ["lip_x", lip_x], ["arc_y0", arc_y0],
     ["arc_R", arc_R], ["arc_c", arc_y0 + arc_R], ["set_min", set_min], ["set_max", set_max],
     ["set_len", [for (v = set_screw_lengths()) if (v >= set_min && v <= set_max + 0.01) v][0]],
     ["plate_w", cage_plate_w(std)], ["optic_r", cage_optic_d(std) / 2]];

function get(S, k) = let(i = search([k], S)[0]) assert(i != [], str("unknown key ", k)) S[i][1];

A = side(standard_a);
B = side(standard_b);
function a(k) = get(A, k);
function b(k) = get(B, k);

axis_dist = (a("plate_w") + b("plate_w")) / 2 + plate_gap;
row_a  = a("sy");                         // cage A's held rods (global y)
row_b  = -axis_dist + b("s") / 2;         // cage B's held rods
mid_y  = (row_a + row_b) / 2;             // middle of the web between the rows
axis_b_y = -axis_dist;
w_out  = max(a("sx") + a("x_out"), b("sx") + b("x_out"));   // half width
y_hi   = row_a + a("y_top");              // top of A's towers
y_lo   = row_b - b("y_top");              // bottom of B's towers

// cage B's frame into the bridge: its axis at y = -axis_dist, mirrored so its held rods face cage A
module to_b() translate([0, axis_b_y, 0]) mirror([0, 1, 0]) children();

// ---------------------------------------------------------------------
// Checks (per side; y_mid: the middle of the web in that cage's frame)
// ---------------------------------------------------------------------
module check_side(S, name, y_mid) {
    function g(k) = get(S, k);
    web = g("sy") + g("apex")[1] - y_mid;             // V apex to the middle of the web
    assert(g("snap") > 0.1, str(name, ": the mouth is not narrower than the rod: increase lip_h or snap_grip"));
    assert(lip_h < g("r_j") - 0.5, str(name, ": lip_h is too high, the mouth closes. Reduce lip_h"));
    assert(web >= wall, str(name, ": the V seats of the two cages come ", fmt2(2 * web), " mm apart: increase plate_gap or reduce v_tilt"));
    assert(-g("arc_y0") > g("optic_r") + 1, str(name, ": the concave top (", -g("arc_y0"), " mm from the axis) reaches into the ",
                                                cage_thread(g("std")), " optic (r ", fmt2(g("optic_r")), "): increase arc_drop"));
    assert(g("arc_y0") - y_mid >= wall, str(name, ": the concave top cuts through the web: reduce arc_drop or increase plate_gap"));
    assert(g("lip_x") + g("sx") > 1, str(name, ": lip_land is too wide, the inner lips meet. Reduce lip_land"));
    assert(clamp_z - nut_ac(g("n_w")) / 2 >= 1, str(name, ": the bridge is too short for the nuts: increase length"));
    assert(g("set_len") != undef, str(name, ": no stock M3 set screw between ", fmt1(g("set_min")), " and ", fmt1(g("set_max")), " mm"));
    echo(str("Cage ", name, " (", g("std"), "): rods Ø", g("rod_d"), " at ", g("s"), " in ", rod_v_angle, " deg V seats tilted ", v_tilt,
             " deg, mouth ", fmt2(g("m_i") + g("m_o")), " (snap ", fmt2(g("snap")), ", ", snap_grip, " of preload); jaw ", jaw_w, " x ", flex_h,
             "; 2x M3 x ", g("set_len"), " set screw (", fmt1(g("set_min")), " to ", fmt1(g("set_max")), " mm, flush) + M3 nut; web between the V apexes ",
             fmt2(2 * web), "; towers ", fmt1(g("y_top")), " beyond the rod centers, ", fmt1(g("sx") + g("x_out")), " from the axis"));
}

check_side(A, "A", mid_y);
check_side(B, "B", -axis_dist - mid_y);
echo(str(standard_a, " + ", standard_b, " cage bridge: plates ", plate_gap, " mm apart, axes ", fmt2(axis_dist), " mm apart; ",
         fmt1(2 * w_out), " wide, ", fmt1(y_hi - y_lo), " high, ", L, " long. Hardware: 4x M3 x ", a("set_len"), b("set_len") == a("set_len") ? "" : str(" / ", b("set_len")),
         " set screw + 4x M3 nut (corner first, from the top face)"));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
// one seat, right rod, local frame (rod center at the origin, mouth +Y, jaw +X)
module seat_cut2d(S) {
    function g(k) = get(S, k);
    r = g("r");
    // V below the center, tilted toward the inner side
    intersection() {
        rotate(-v_tilt) rod_seat_v_closed2d(g("rod_d"), rod_v_angle, rod_play / 2);
        translate([-2 * r, -3 * r]) square([4 * r, 3 * r]);
    }
    // above the center: inner half round, jaw half smaller by the preload
    intersection() { circle(g("r_s")); translate([-2 * r, -eps]) square([2 * r, 2 * r]); }
    intersection() { circle(g("r_j")); translate([0, -eps]) square([2 * r, 2 * r]); }
    // mouth with its lead-in
    polygon([[-g("m_i"), lip_h], [g("m_o"), lip_h], [g("m_o") + lip_chamfer, g("lip_top")], [g("m_o") + lip_chamfer, g("lip_top") + 1],
             [-g("m_i") - lip_chamfer, g("lip_top") + 1], [-g("m_i") - lip_chamfer, g("lip_top")]]);
    // slot under the lip, from the seat out to the gap, and the gap outside the strip up to its root
    translate([0, -slot_w]) square([g("x_g1"), slot_w]);
    translate([g("x_s1"), -slot_w]) square([slot_w, g("y_root") + slot_w]);
    translate([g("x_s1") + slot_w / 2, g("y_root")]) circle(d = slot_w, $fn = 32);
}

// one cage's half of the profile, in that cage's frame, from y_bot (the middle of the web) up
module half2d(S, y_bot) {
    function g(k) = get(S, k);
    sx = g("sx"); sy = g("sy");
    xo = sx + g("x_out"); xi = sx + g("x_s0");
    yt = sy + g("y_top"); yl = sy + g("lip_top"); c = tower_chamfer;
    difference() {
        polygon([[-xo, y_bot], [xo, y_bot], [xo, yt - c], [xo - c, yt], [xi, yt], [xi, yl],
                 [-xi, yl], [-xi, yt], [-xo + c, yt], [-xo, yt - c]]);
        for (m = [0, 1]) mirror([m, 0]) translate([sx, sy]) seat_cut2d(S);
        translate([0, g("arc_c")]) circle(g("arc_R"), $fn = 360);
    }
}

module profile2d() {
    half2d(A, mid_y - eps);
    to_b() half2d(B, -axis_dist - mid_y - eps);
}

// lock set screw holes and nut slots of one side, in its frame
module side_cuts(S) {
    function g(k) = get(S, k);
    for (m = [0, 1]) mirror([m, 0, 0]) translate([g("sx"), g("sy") + screw_y, clamp_z]) {
        // set screw: round hole along X from the gap to the outer face
        translate([g("x_s1") + slot_w / 2, 0, 0]) rotate([0, 90, 0]) cylinder(d = clearance_d(screw), h = g("x_out") - g("x_s1"), $fn = 48);
        // captive nut, dropped in from the top face corner first
        translate([g("x_n0"), 0, 0]) rotate([0, 90, 0]) linear_extrude(g("n_t")) kin_nut_slot2d(nut_ac(g("n_w")), 180, L);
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
    dim_linear([xr, 0], [xr, axis_b_y], fmt2(axis_dist), dim_size, dim_z);
    dim_linear([-w_out, y_hi + 2 * dim_size], [w_out, y_hi + 2 * dim_size], fmt1(2 * w_out), dim_size, dim_z);
    dim_linear([-w_out - 2 * dim_size, y_hi], [-w_out - 2 * dim_size, y_lo], fmt1(y_hi - y_lo), dim_size, dim_z);
    note_block([str(standard_a, " + ", standard_b, " cage bridge, ", L, " long"),
                str("Plates ", plate_gap, " apart, axes ", fmt2(axis_dist)),
                str("A: snap ", fmt2(a("snap")), ", 2x M3 x ", a("set_len"), " set screw"),
                str("B: snap ", fmt2(b("snap")), ", 2x M3 x ", b("set_len"), " set screw")],
               [xr + 4 * dim_size, 0], dim_size, dim_z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

module ghost_cage(S, y0) {
    function g(k) = get(S, k);
    for (x = [-1, 1], y = [-1, 1]) %translate([x * g("sx"), y0 + y * g("s") / 2, -40]) cylinder(d = g("rod_d"), h = L + 80);
    pw = g("plate_w");
    %translate([-pw / 2, y0 - pw / 2, L + 25]) cube([pw, pw, 10]);
}

if (part == "assembly") {
    color("SteelBlue") cage_bridge();
    ghost_cage(A, 0);
    ghost_cage(B, axis_b_y);
} else cage_bridge();
