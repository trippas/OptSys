// =====================================================================
//  OptSys - cross clamp (two rods or posts at 90 deg), in two halves
//
//  Holds two rods or posts crossed at right angles. Each half is a split
//  clamp for one of them: a closed 100 deg V seat (lib/rod_seats.scad)
//  toward the center, a slit out to the end face, and an M3 cap screw with
//  a captive nut beyond the bore that closes the jaws and pushes the rod
//  into the V. The halves meet in a half lap held by two M3 cap screws:
//  the flat lap faces, pressed together, set the 90 deg. In half B the lap
//  lies behind both jaws and stiffens them: a relief slit cuts into it.
//  Both halves share one square section, sized by the larger bore, so the
//  assembled block has no steps.
//  Design note: docs/design/cross_clamp.md.
//
//  Printed with each bore vertical (the jaws bend within the layers), no
//  supports. PETG-CF.
//  Coordinates of the assembly: bore A along Z through the origin, bore B
//  along X at y = D, both halves centered on z = 0, the lap face on x = 0.
//  Each half is modelled in its print frame: bore along Z at the origin,
//  slit toward -Y, lap toward +Y, standing on z = -side / 2.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the halves are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view\, with ghost rods), exploded:Exploded (view), plate:Both halves on the plate, half_a:Half A, half_b:Half B]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Bores] */
// Bore of half A (the thinner rod goes here if it is Ø4, or Ø6 with a Ø12.7 post: the jaws of half B are too stiff for it)
bore_a = "post10"; // [rod4:Ø4 rod (16 mm cage), rod6:Ø6 rod (30 to 70 mm cages), rod8:Ø8 rod (100 mm cage), post10:Ø10 post, post12_7:Ø12.7 post (metric)]
// Bore of half B
bore_b = "rod6"; // [rod4:Ø4 rod (16 mm cage), rod6:Ø6 rod (30 to 70 mm cages), rod8:Ø8 rod (100 mm cage), post10:Ø10 post, post12_7:Ø12.7 post (metric)]

/* [Clamp] */
// Included angle of the V seats
rod_v_angle = 100; // [60:1:150]
// Width of the slit that closes
slit_w = 1.5; // [0.8:0.1:3]
// Wall beside the bore: thinner closes more easily, thicker stands more screw force
jaw_t = 4.4; // [3:0.1:7]
// Wall behind the bore: the hinge of the jaws
web = 2; // [1.5:0.1:6]

/* [Block] */
// 45 deg chamfer of the block edges (0 = none)
edge_chamfer = 0.2; // [0:0.1:1]
// 45 deg chamfer on both ends of each bore
bore_chamfer = 0.5; // [0:0.1:1.5]

/* [Quality] */
// Layer height: the head pockets of half B, on the bed, end on a layer
layer_h = 0.16; // [0.08:0.01:0.32]
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
rod_play = rod_play();  // tested play of a rod in a closed V seat (lib/rod_seats.scad)
nut_fit = nut_fit();    // OptSys fit of the captive nuts (lib/hardware.scad)
eps = 0.01;
screw = "M3";           // all four screws
// half lap between the halves
side_min = 17;          // smallest side of the section: two lap screw heads side by side
lap_l = 8;              // length of the lap along Y
lap_gap = 0.2;          // at both ends of the lap, so only the lap faces touch
lap_dz = 8.5;           // spacing of the two lap screws
lap_floor = 4.3;        // half A: lap face to its nuts
// jaw stiffness (docs/design/cross_clamp.md)
relief_w = 1;           // relief slit behind bore B, only at the height of the lap
relief_b = 4;           // its depth: past the web, into the lap between the two screws
nut_x_min = 3;          // clamp nut from the slit plane
nut_bore_wall = 0.7;    // clamp nut slot to the bore
bore_gap = 1;           // clamp screw hole to the bore
end_wall = 1.2;         // head pocket to the end face
explode = 14;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
function bore_d(k) =
    str(k) == "rod4" ? cage_rod_d("16mm") :
    str(k) == "rod6" ? cage_rod_d("30mm") :
    str(k) == "rod8" ? cage_rod_d("100mm") : post_d(k);
dA = let(d = bore_d(bore_a)) assert(d != undef, str("bore_a: unknown key ", bore_a)) d;
dB = let(d = bore_d(bore_b)) assert(d != undef, str("bore_b: unknown key ", bore_b)) d;

head_r = cap_head_d(screw) / 2 + 0.25;
head_h = ceil((cap_head_k(screw) + 0.1) / layer_h - 1e-6) * layer_h;   // pocket, on a layer
slot_af = nut_af(screw) + nut_fit;
slot_t = nut_t(screw) + nut_fit;

function hole_r(d) = d / 2 + rod_play / 2;            // the closed V seat's circle
function side_for(d) = max(side_min, ceil(2 * (hole_r(d) + jaw_t) * 2 - 1e-6) / 2);
side = max(side_for(dA), side_for(dB));               // square section of both halves
function clamp_y(d) = hole_r(d) + bore_gap + clearance_d(screw) / 2;            // bore axis to the clamp screw
function end_y(d) = clamp_y(d) + head_r + end_wall;                             // bore axis to the end face
// inner face of the clamp nut slot: its corner nearest the bore keeps nut_bore_wall
function nut_x(d) = let(y = clamp_y(d) - slot_af / 2, R = hole_r(d) + nut_bore_wall)
    max(nut_x_min, y >= R ? 0 : sqrt(R * R - y * y));
seat_x = side / 2 - head_h;                           // every head seat, from the slit plane or the lap face
function clamp_len_min(d) = seat_x + nut_x(d) + slot_t;         // through the whole nut
function clamp_len_max(d) = seat_x + side / 2;                 // not out of the face
function clamp_screw(d) = screw_len_fit(clamp_len_min(d), clamp_len_max(d),
                                        [for (l = cap_screw_lengths()) if (l == screw_len(clamp_len_min(d))) l]);
backA = hole_r(dA) + web;      // bore A axis to its shoulder
backB = hole_r(dB) + web;             // bore B axis to its shoulder
D = backA + lap_l + backB;            // axis offset
total = end_y(dA) + D + end_y(dB);
lap_grip = seat_x + lap_floor + nut_t(screw);
lap_screw = screw_len(lap_grip - 0.05);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
for (d = [dA, dB]) {
    assert(clamp_screw(d) != undef, str("No stock M3 screw fits the clamp of the Ø", d, " bore: change jaw_t"));
    assert(side / 2 - nut_x(d) - slot_t >= 1.2, str("The clamp nut of the Ø", d, " bore is too close to the face: increase jaw_t"));
    assert(nut_x(d) - slit_w / 2 >= 1.5, "Too little wall between the clamp nut and the slit: reduce slit_w");
    assert(seat_x - slit_w / 2 >= 2, "Too little wall under the clamp screw head: reduce slit_w");
}
assert(lap_screw - lap_floor - seat_x <= side / 2 - lap_floor, "Internal: the lap screws stand out of half A");
assert(relief_b - web <= lap_l / 2 + 1, "Internal: relief slit B too deep");

if (dB < 6 || side / 2 - hole_r(dB) > 7)
    echo(str("Note: the jaws of half B are very stiff for a Ø", dB, " rod in this block: put the thinner rod in half A (bore_a)"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("Cross clamp: A Ø", dA, " (", bore_a, ") x B Ø", dB, " (", bore_b, "), axes ", fmt2(D), " apart, ", fmt1(total),
         " long, section ", fmt1(side), " x ", fmt1(side), ", V ", rod_v_angle, " deg, rod_play ", rod_play));
echo(str("Screws: 4x M3 cap + 4x M3 nut. Clamp A M3 x ", clamp_screw(dA), " (", fmt1(clamp_len_min(dA)), " to ", fmt1(clamp_len_max(dA)),
         " fits), clamp B M3 x ", clamp_screw(dB), " (", fmt1(clamp_len_min(dB)), " to ", fmt1(clamp_len_max(dB)),
         " fits), lap 2x M3 x ", lap_screw));

// ---------------------------------------------------------------------
// Halves, in their print frame
// ---------------------------------------------------------------------
module outline() offset(delta = edge_chamfer, chamfer = true) offset(delta = -edge_chamfer) children();
module slab(z0, z1) translate([0, 0, z0]) render(convexity = 4)
    chamfered_extrude(z1 - z0, edge_chamfer, chamfer_steps, eps) outline() children();
module rect(x0, x1, y0, y1) translate([x0, y0]) square([x1 - x0, y1 - y0]);

module bore_end(hr, c) if (c > 0) translate([0, 0, -eps]) cylinder(r1 = hr + c + eps, r2 = hr, h = c + eps);

// everything cut around the bore: V seat, slit, clamp screw and nut
module clamp_cuts(d) {
    hr = hole_r(d);
    h = side / 2;
    cy = -clamp_y(d);
    translate([0, 0, -h - 1]) linear_extrude(side + 2) {
        rotate(180) rod_seat_v_closed2d(d, rod_v_angle, rod_play / 2);
        rect(-slit_w / 2, slit_w / 2, -end_y(d) - 1, 0);
    }
    translate([0, 0, -h]) bore_end(hr, bore_chamfer);
    // the top chamfer leaves 0.4 of the wall to the nut slot
    translate([0, 0, h]) mirror([0, 0, 1]) bore_end(hr, min(bore_chamfer, nut_bore_wall - 0.4));
    translate([0, cy, 0]) rotate([0, 90, 0]) {
        cylinder(d = clearance_d(screw), h = side + 2, center = true, $fn = 48);
        translate([0, 0, -side / 2 - 1]) cylinder(r = head_r, h = head_h + 1, $fn = 48);
    }
    captive_nut_slot_v([nut_x(d) + slot_t / 2, cy, 0], "x", nut_af(screw), nut_t(screw), h, nut_fit);
}

// Half A: the lap is the -X side, its face on x = 0; its nuts go in from -X
module half_a() {
    w = side / 2;
    h = side / 2;
    difference() {
        slab(-h, h) {
            rect(-w, w, -end_y(dA), backA);
            rect(-w, 0, 0, backA + lap_l - lap_gap);
        }
        clamp_cuts(dA);
        for (s = [-1, 1]) translate([0, backA + lap_l / 2, s * lap_dz / 2]) rotate([0, -90, 0]) {
            translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = w + 2, $fn = 48);
            // a corner up: no flat ceiling
            translate([0, 0, lap_floor]) cylinder(d = nut_ac(slot_af), h = w, $fn = 6);
        }
    }
}

// Half B: the lap is the lower half (on the bed), its face on z = 0; the
// screw heads go in from the bed face
module half_b() {
    w = side / 2;
    h = side / 2;
    difference() {
        union() {
            slab(-h, h) rect(-w, w, -end_y(dB), backB);
            slab(-h, 0) {
                rect(-w, w, -end_y(dB), backB);
                rect(-w, w, 0, backB + lap_l - lap_gap);
            }
        }
        clamp_cuts(dB);
        // relief slit, up to the lap face: above it the web stays whole, or
        // the slit would cut the jaws apart there
        translate([0, 0, -h - 1]) linear_extrude(h + 1) hull() {
            circle(d = relief_w, $fn = 32);
            translate([0, hole_r(dB) + relief_b - relief_w / 2]) circle(d = relief_w, $fn = 32);
        }
        for (s = [-1, 1]) translate([s * lap_dz / 2, backB + lap_l / 2, -h]) {
            translate([0, 0, -1]) cylinder(r = head_r, h = head_h + 1, $fn = 48);
            translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = h + 2, $fn = 48);
            translate([0, 0, head_h - eps]) bridge_layers(clearance_d(screw), layer_h) circle(head_r, $fn = 48);
        }
    }
}

// print frame of half B to its place in the assembly: bore along X, slit
// toward +Y, the lap on the +X side
module place_b() translate([0, D, 0]) rotate(180) rotate([0, 90, 0]) children();

// ---------------------------------------------------------------------
// Ghost screws (view only): head seat at the origin, shank toward -Z
// ---------------------------------------------------------------------
module cap_screw(l) color("Silver") {
    difference() {
        cylinder(d = cap_head_d(screw), h = cap_head_k(screw), $fn = 48);
        translate([0, 0, cap_head_k(screw) - cap_head_t(screw)]) cylinder(d = nut_ac(cap_head_key(screw)), h = 5, $fn = 6);
    }
    translate([0, 0, -l]) cylinder(d = screw_d(screw), h = l + eps, $fn = 32);
}
module clamp_screw_ghost(d) translate([-seat_x, -clamp_y(d), 0]) rotate([0, -90, 0]) cap_screw(clamp_screw(d));
module lap_screws(out = 0) for (s = [-1, 1])
    translate([seat_x + out, backA + lap_l / 2, s * lap_dz / 2]) rotate([0, 90, 0]) cap_screw(lap_screw);

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only), top view
// ---------------------------------------------------------------------
dim_size = 2.5;
module dims() {
    z = side / 2 + 4;
    w = side / 2;
    dim_linear([-w - 4, 0], [-w - 4, D], fmt2(D), dim_size, z);
    dim_linear([-w - 12, -end_y(dA)], [-w - 12, D + end_y(dB)], fmt1(total), dim_size, z);
    dim_linear([-side / 2, -end_y(dA) - 4], [side / 2, -end_y(dA) - 4], fmt1(side), dim_size, z);
    note_block([str("Cross clamp A Ø", dA, " x B Ø", dB),
                str("Axes ", fmt2(D), " apart, ", fmt1(total), " long, section ", fmt1(side), " x ", fmt1(side)),
                str("Clamp screws M3 x ", clamp_screw(dA), " (A), M3 x ", clamp_screw(dB), " (B)"),
                str("Lap screws 2x M3 x ", lap_screw)],
               [w + 30, D + end_y(dB)], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
module print_a() translate([0, 0, side / 2]) half_a();
module print_b() translate([0, 0, side / 2]) half_b();

if (part == "half_a") print_a();
else if (part == "half_b") print_b();
else if (part == "plate") {
    print_a();
    translate([side + 5, 0, 0]) print_b();
} else {
    x = part == "exploded" ? explode : 0;
    if (show_dims && x == 0) %dims();
    color("SteelBlue") render(convexity = 6) half_a();
    clamp_screw_ghost(dA);
    translate([x, x, 0]) {
        color("DarkOrange") render(convexity = 6) place_b() half_b();
        place_b() clamp_screw_ghost(dB);
        lap_screws(x);
    }
    if (x == 0) {
        %cylinder(d = dA, h = side + 45, center = true);
        %translate([0, D, 0]) rotate([0, 90, 0]) cylinder(d = dB, h = side + 50, center = true);
    }
}
