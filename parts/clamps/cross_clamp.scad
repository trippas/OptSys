// =====================================================================
//  OptSys - cross clamp (two rods or posts at 90 deg)
//
//  Holds two rods or posts crossed at right angles, like Newport M-MCA-1,
//  with the OptSys rod grip instead of split bores: each bore is a closed
//  100 deg V seat (lib/rod_seats.scad) and an M4 screw through a fully
//  enclosed captive nut pushes the rod into it. Both screws lie along the
//  common perpendicular of the two bores and push toward the web between
//  them, so both V seats are cut in the same wall (it sets the 90 deg) and
//  both knobs stand clear of both rods. Each bore takes a rod (Ø4, Ø6, Ø8)
//  or a post (Ø10, Ø12.7), chosen from a dropdown. M4 thumbscrews
//  (parts/thumbscrews) or flush M4 set screws in the same holes.
//  Design note: docs/design/cross_clamp.md.
//
//  Printed as placed, bore A vertical (its V lies in the print plane), no
//  supports. PETG-CF.
//  Coordinates: bore A along Z through the origin, bore B along X at
//  y = axis offset, z = H / 2; the block stands on z = 0. Screw A comes
//  from the -Y face, screw B from the +Y face, both at z = H / 2.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the block is placed in its print orientation)
part = "assembly"; // [assembly:Assembly (view\, with ghost rods and knobs), body:Body]
// Assembly cut in half through both screws (the plane x = 0): shows the V seats, the web and the nuts
section = false;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Bores] */
// Bore A, vertical as printed (put the larger or the more critical one here)
bore_a = "post10"; // [rod4:Ø4 rod (16 mm cage), rod6:Ø6 rod (30 to 70 mm cages), rod8:Ø8 rod (100 mm cage), post10:Ø10 post, post12_7:Ø12.7 post (metric)]
// Bore B, horizontal as printed (its V apex sideways)
bore_b = "rod6"; // [rod4:Ø4 rod (16 mm cage), rod6:Ø6 rod (30 to 70 mm cages), rod8:Ø8 rod (100 mm cage), post10:Ø10 post, post12_7:Ø12.7 post (metric)]

/* [Grip] */
// Diametral play of the rod or post in its seat: how far the screw travels before it locks. 0.15 (owner, 2026-12-18: 0.1 jams)
rod_play = 0.15; // [0.05:0.05:1]
// Included angle of the V seats (the screws push the rods into them)
rod_v_angle = 100; // [60:1:150]
// Wall between the two bores (the V apexes of both seats face it)
web = 2; // [1.2:0.1:6]
// Fit of the M4 nuts in their slots (open on the top face): clearance added to across-flats, across-corners and thickness
rod_nut_clearance = 0.2; // [0:0.05:0.5]
// Wall between each nut and the outer face it is pulled against: it carries the thumbscrew load (the OPM32 M4 knob nut has 3.5). Not below 1
nut_wall = 2; // [1:0.1:4]

/* [Block] */
// Grip length of both bores: the block height (bore A) and length (bore B). 0 = automatic: 16, or more for the larger bore
clamp_len = 0; // [0:0.5:60]
// 45 deg chamfer of the block edges (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]
// 45 deg chamfer on both ends of each bore
bore_chamfer = 0.5; // [0:0.1:1.5]

/* [Quality] */
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
screw = "M4";           // owner's preferred thumbscrew size
min_wall = 2;           // around the bores (top / bottom, sides)
sliver = 0.6;           // wall between a nut slot and its bore (rod_grub_slot)
b_z_play = 0.4;         // bore B: extra diametral clearance above and below the rod (it is horizontal as printed: the stepped layers and the bridged arc close a round hole; the V flanks and the screw locate the rod, so this moves nothing)
knob_d = 16;            // ghost knob: the M4 thumbscrew preset (Ø16 x 9)
knob_h = 9;
knob_gap = 1;           // ghost knob: its shank face off the block face

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
// diameter of a bore key: rods from the cage standards, posts from OPTSYS_POSTS
function bore_d(k) =
    str(k) == "rod4" ? cage_rod_d("16mm") :
    str(k) == "rod6" ? cage_rod_d("30mm") :
    str(k) == "rod8" ? cage_rod_d("100mm") : post_d(k);

dA = let(d = bore_d(bore_a)) assert(d != undef, str("bore_a: unknown key ", bore_a)) d;
dB = let(d = bore_d(bore_b)) assert(d != undef, str("bore_b: unknown key ", bore_b)) d;
hrA = dA / 2 + rod_play / 2;    // hole radius (the closed V seat's circle)
hrB = dB / 2 + rod_play / 2;
// the closed V seat is the V inside the hole circle: toward the apex it
// reaches hole_r, so the web lies between the two circles
D = hrA + web + hrB;            // axis offset along Y

// enclosed nuts: rod_gap >= sliver + rod_play / 2 keeps a solid wall
// between each nut slot and its bore (no slit)
rod_gap = sliver + rod_play / 2;
gA = rod_grub_slot(dA, rod_play, screw, rod_nut_clearance, rod_gap, sliver);
gB = rod_grub_slot(dB, rod_play, screw, rod_nut_clearance, rod_gap, sliver);
fA = gA[1] + nut_wall;          // bore A axis to the -Y face
fB = gB[1] + nut_wall;          // bore B axis to the +Y face
y0 = -fA;
y1 = D + fB;
W  = y1 - y0;                   // block across (Y)
slot_w = gA[2];                 // both slots: M4 across corners + clearance (along X)

S_auto = max(16, max(dA, dB) + 2 * min_wall, slot_w + 2 * min_wall);
S  = clamp_len > 0 ? clamp_len : ceil(S_auto * 2 - 1e-6) / 2;
L  = S;                         // block length (X): bore B grip
H  = S;                         // block height (Z): bore A grip
zs = H / 2;                     // both screws, bore B axis

// walls
wall_web      = D - hrA - hrB;
wall_a_side   = L / 2 - hrA;
wall_b_topbot = H / 2 - hrB - b_z_play / 2;
wall_slot_side = L / 2 - slot_w / 2;
wall_slot_bot = zs - gA[3] / 2;
wall_nut_a    = gA[0] - hrA;    // nut slot to its bore
wall_nut_b    = gB[0] - hrB;

// screws: flush set screw (through the nut, not standing out of the face)
// and knob shank past the face (to the rod surface + 0.5 to push)
function set_len(g, f, d) = screw_len_fit(g[1] - rod_nut_clearance / 2 - d / 2, f - d / 2, set_screw_lengths());
setA = set_len(gA, fA, dA);
setB = set_len(gB, fB, dB);
reachA = ceil((fA - dA / 2 + 0.5) * 10 - 1e-6) / 10;
reachB = ceil((fB - dB / 2 + 0.5) * 10 - 1e-6) / 10;
// bore A top chamfer: kept clear of nut slot A (0.4 of the wall left)
chamA_top = max(0, min(bore_chamfer, wall_nut_a - 0.4));

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(wall_web >= 1.2, str("The web between the bores is ", fmt2(wall_web), ": increase web"));
assert(clamp_len == 0 || clamp_len >= S_auto - 1e-6, str("clamp_len ", clamp_len, " is too short for these bores and nuts: at least ", fmt1(S_auto), " (or 0 = automatic)"));
assert(wall_nut_a >= sliver - 1e-6 && wall_nut_b >= sliver - 1e-6, "Internal: a nut slot opens into its bore (rod_gap)");
if (setA == undef || setB == undef)
    echo(str("Note: no stock M4 set screw fits flush through the nut (A ", setA, ", B ", setB, "): use the thumbscrews, or change nut_wall"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("Cross clamp: A Ø", dA, " (", bore_a, ", vertical) x B Ø", dB, " (", bore_b, ", along X), axes ", fmt2(D), " apart (web ", fmt2(wall_web),
         "); block ", fmt1(L), " x ", fmt2(W), " x ", fmt1(H), " (X x Y x Z), V ", rod_v_angle, " deg, rod_play ", rod_play, " (bore B: + ", b_z_play / 2, " more above and below the rod)"));
echo(str("Screws: 2x M4 + 2x M4 nut. Thumbscrew shank past the face: A >= ", fmt1(reachA), ", B >= ", fmt1(reachB),
         "; or flush set screws M4 x ", setA, " (A) and M4 x ", setB, " (B). Walls: web ", fmt2(wall_web), ", nut to bore ", fmt2(min(wall_nut_a, wall_nut_b)),
         ", nut to face ", nut_wall, ", nut slot to the sides ", fmt2(wall_slot_side), ", bore A to the sides ", fmt2(wall_a_side), ", bore B to top / bottom ", fmt2(wall_b_topbot)));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module footprint2d() {
    c = edge_chamfer;
    translate([-L / 2, y0]) offset(delta = c, chamfer = true) translate([c, c]) square([L - 2 * c, W - 2 * c]);
}

// bore end chamfer: cone of hole radius + c down to the hole radius, at the
// end face (local Z = 0 outward toward -Z)
module bore_end(hr, c = bore_chamfer) {
    if (c > 0) translate([0, 0, -eps]) cylinder(r1 = hr + c + eps, r2 = hr, h = c + eps);
}

// bore B profile: the closed V seat, its circle stretched by b_z_play
// across the V bisector (world Z), still clipped by the V and its walls
module bore_b2d() {
    intersection() {
        hull() for (s = [-1, 1]) translate([s * b_z_play / 2, 0]) circle(hrB);
        rod_seat_v2d(dB, rod_v_angle, hrB + 1);
    }
}

module cross_clamp() {
    difference() {
        render(convexity = 4) chamfered_extrude(H, edge_chamfer, chamfer_steps, eps) footprint2d();

        // bore A: along Z, V apex toward +Y (the web), screw from -Y
        translate([0, 0, -1]) linear_extrude(H + 2) rotate(180) rod_seat_v_closed2d(dA, rod_v_angle, rod_play / 2);
        if (bore_chamfer > 0) {
            bore_end(hrA);
            translate([0, 0, H]) mirror([0, 0, 1]) bore_end(hrA, chamA_top);
        }
        translate([0, 0, zs]) rotate([90, 0, 0]) cylinder(d = clearance_d(screw), h = fA + 1, $fn = 48);
        captive_nut_slot_flat([0, -(gA[0] + gA[1]) / 2, zs], "y", nut_af(screw), nut_t(screw), H, rod_nut_clearance);

        // bore B: along X at y = D, V apex toward -Y (the web), screw from +Y
        translate([-L / 2 - 1, D, zs]) rotate([0, 90, 0]) linear_extrude(L + 2) bore_b2d();
        if (bore_chamfer > 0) translate([0, D, zs]) {
            translate([-L / 2, 0, 0]) rotate([0, 90, 0]) bore_end(hrB);
            translate([L / 2, 0, 0]) rotate([0, -90, 0]) bore_end(hrB);
        }
        translate([0, D, zs]) rotate([-90, 0, 0]) cylinder(d = clearance_d(screw), h = fB + 1, $fn = 48);
        captive_nut_slot_flat([0, D + (gB[0] + gB[1]) / 2, zs], "y", nut_af(screw), nut_t(screw), H, rod_nut_clearance);
    }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only), top view
// ---------------------------------------------------------------------
dim_size = 2.5;
module dims() {
    z = H + 1;
    xl = -L / 2 - 3;
    dim_linear([xl, 0], [xl, D], fmt2(D), dim_size, z);
    dim_linear([xl - 8, y0], [xl - 8, y1], fmt2(W), dim_size, z);
    dim_linear([-L / 2, y0 - 3], [L / 2, y0 - 3], fmt1(L), dim_size, z);
    note_block([str("Cross clamp A Ø", dA, " x B Ø", dB),
                str("Axes ", fmt2(D), " apart, web ", fmt2(wall_web)),
                str("Block ", fmt1(L), " x ", fmt2(W), " x ", fmt1(H)),
                str("Knob shank >= ", fmt1(reachA), " (A), ", fmt1(reachB), " (B)"),
                str("Or set screws M4 x ", setA, " / M4 x ", setB)],
               [L / 2 + 30, y1], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
module ghost_knob(dir) {
    // dir = -1: screw A (-Y face), +1: screw B (+Y face)
    f = dir < 0 ? y0 : y1;
    translate([0, f + dir * knob_gap, zs]) rotate([dir < 0 ? 90 : -90, 0, 0]) cylinder(d = knob_d, h = knob_h);
}

if (part == "assembly") {
    if (show_dims && !section) %dims();
    color("SteelBlue") if (section) intersection() {
        cross_clamp();
        translate([0, y0 - 1, -1]) cube([L, W + 2, H + 2]);
    } else cross_clamp();
    // ghost rods, seated in their V (the axes stay on the seat axes; the play is on the screw side)
    %translate([0, 0, -20]) cylinder(d = dA, h = H + 40);
    %translate([-L / 2 - 25, D, zs]) rotate([0, 90, 0]) cylinder(d = dB, h = L + 50);
    // ghost screws and knobs
    %translate([0, -dA / 2, zs]) rotate([90, 0, 0]) cylinder(d = screw_d(screw), h = fA - dA / 2 + knob_gap + knob_h - 1);
    %translate([0, D + dB / 2, zs]) rotate([-90, 0, 0]) cylinder(d = screw_d(screw), h = fB - dB / 2 + knob_gap + knob_h - 1);
    %ghost_knob(-1);
    %ghost_knob(1);
} else {
    if (show_dims) %dims();
    cross_clamp();
}
