// =====================================================================
//  OptSys - cage adapter plate (any two cage standards)
//
//  Joins two cages of different standards on one optical axis (Thorlabs
//  LCP33 / SP05 style): one printed X-shaped plate carries both rod
//  patterns, so the two cages are coaxial by construction. All eight rods
//  lie on the diagonals: a hub ring around a clear bore and four tapered
//  arms, each arm carrying one rod of each cage, joined by large fillets.
//  Design note: docs/design/cage_adapter_plate.md.
//
//  Rods: closed V seats (rod_v_angle) with an M3 set screw through a
//  captive nut (lib/rod_seats.scad, rod_grub_seat_cut), the screw across
//  the arm in the plate plane. The inner rods' screws enter from the side
//  (+-X) and the outer rods' from the top / bottom, so their nuts sit on
//  opposite flanks of the arm and never meet. Both rod sets go through the
//  plate when their holes keep min_wall; otherwise (50 / 60, 60 / 70) each
//  set enters blind from its own face and stops at the middle.
//
//  Post mount: none by default; post_mount = bottom adds a rounded tab
//  under the hub with a captive M4 nut (the stud hole stops at the nut).
//
//  Printed flat, back face (standard_a) on the bed, no supports. PETG-CF.
//  Coordinates: optical axis +Z through the origin, back face (standard_a)
//  at z = 0, front face (standard_b) at z = T.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the plate is placed in its print orientation)
part = "assembly"; // [assembly:Assembly (view), plate:Plate]
// Show the ghost rods, set screws and a ghost plate of each cage in the assembly
show_rods = true;
// Assembly cut in half through a diagonal (the plane of two arms): shows the rod seats, the set screws and their nuts
section = false;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standards] */
// Cage on the back face (z = 0, on the bed). lib/standards.scad
standard_a = "30mm"; // [16mm:16 mm - Ø4 rods at 16, 30mm:30 mm - Ø6 rods at 30, 50mm:OptSys 50 - Ø6 rods at 50, 60mm:60 mm - Ø6 rods at 60, 70mm:OptSys 70 - Ø6 rods at 70, 100mm:OptSys 100 - Ø8 rods at 85]
// Cage on the front face (z = T)
standard_b = "60mm"; // [16mm:16 mm - Ø4 rods at 16, 30mm:30 mm - Ø6 rods at 30, 50mm:OptSys 50 - Ø6 rods at 50, 60mm:60 mm - Ø6 rods at 60, 70mm:OptSys 70 - Ø6 rods at 70, 100mm:OptSys 100 - Ø8 rods at 85]

/* [Bore] */
// Clear bore through the centre (0 = the smaller optic of the two standards: Ø13.6 on 16 mm, Ø26.3 on 30 mm, Ø46 on 70 mm, ...)
bore_d = 0; // [0:0.1:80]
// 45 deg chamfer on both ends of the bore
bore_chamfer = 0.5; // [0:0.1:2]

/* [Rod clamp] */
// Diametral play of the rod in its seat (0.15: 0.1 jammed in printed parts, owner 2026-12-18)
rod_play = 0.15; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it)
rod_v_angle = 100; // [60:1:150]
// Fit of the M3 set screw nuts in their slots: clearance added to across-flats, across-corners and thickness. Lower it if the nuts are loose (0.1, 0.05), raise it if they don't go in
rod_nut_clearance = 0.2; // [0:0.05:0.5]
// Wall between a nut and the arm's flank: the wall that carries the screw load (the nut slot is open toward the rod). Not below 1
nut_wall = 1.2; // [1:0.1:3]

/* [Post mount] */
// none: the adapter hangs on the rods of both cages. bottom: a rounded tab under the hub with a captive M4 nut, for an M4 stud into a post
post_mount = "none"; // [none:None, bottom:Tab at the bottom (M4 nut)]
// Distance from the optical axis to the base face of the tab (0 = the smallest that keeps the nut clear of the bore and the rod cuts)
post_h = 0; // [0:0.5:80]
// Stud hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// Fit of the M4 post nut in its slot: clearance added to across-flats, across-corners and thickness
post_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Outline] */
// Plate thickness (0 = 10 when the rods go through, 16 when they are blind: 8 mm of seat for each cage)
plate_t_set = 0; // [0:0.5:30]
// Wall of the hub ring around the bore
hub_wall = 6; // [1.5:0.1:12]
// Taper of the arms: how much wider each side of an arm is at the centre than around the outer rod
arm_taper = 3; // [0:0.1:6]
// Radius of the fillets between the arms and the hub
fillet_r = 10; // [0:0.5:20]
// Outline edge chamfer (0 = none)
edge_chamfer = 0.2; // [0:0.1:2]

/* [Quality] */
$fn = 96; // [24:4:192]
// Steps of the outline chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
wall = 0.8;                 // minimum wall between cuts
min_wall = 2;               // rod holes closer than this: blind rods
post_wall = 1;              // post nut and stud hole to the rod cuts
post_bore_wall = 1.5;       // post nut to the bore: the wall the stud locks against
rod_gap = 0.2;              // nut slot face outside the rod surface
sliver = 0.6;               // thinner material between nut slot and rod hole is cut away
rod_screw = "M3";           // set screws on every standard
post_nut = "M4";
post_nut_depth = 3.5;       // base face to the post nut centre
post_tab_r = 2;             // corner radius of the post tab
post_dia = 12.7;            // metric post (OPTSYS_POST_D, lib/standards.scad)
ghost_gap = 25;             // assembly: ghost plates this far from the faces

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
STDS  = [standard_a, standard_b];
S     = [for (n = STDS) cage_rod_spacing(n)];
RD    = [for (n = STDS) cage_rod_d(n)];
R     = [for (s = S) s / sqrt(2)];                    // optical axis to rod axis
HOLE  = [for (d = RD) d / 2 + rod_play / 2];          // rod hole radius (screw side)
i_in  = R[0] <= R[1] ? 0 : 1;                        // inner set (0 = a, 1 = b)
i_out = 1 - i_in;
optic_d = min(cage_optic_d(standard_a), cage_optic_d(standard_b));
bore    = bore_d > 0 ? bore_d : optic_d;
hub_r   = bore / 2 + hub_wall;

n_af = nut_af(rod_screw);
// nut slot along the screw, from the rod centre: [rod side, face side, width
// across the screw (across corners), height (across flats), half slit]
G     = [for (d = RD) rod_grub_slot(d, rod_play, rod_screw, rod_nut_clearance, rod_gap, sliver)];
slot_w = G[0][2];

// Arms: hull of a circle of radius R1 on the axis and R2 around the outer
// rod. R2 keeps nut_wall around the corners of every nut slot.
R2 = max([for (g = G) norm([g[1], g[2] / 2])]) + nut_wall;
R1 = R2 + arm_taper;
r_tip = R[i_out];
// half width of an arm (axis to flank) at a distance u from the axis
function arm_hw(u) = R1 + (R2 - R1) * min(1, max(0, u / r_tip));

// Rods of one arm, in the arm frame (u along the arm, v across it): the
// inner rod's screw on +v, the outer rod's on -v (canonical frame; the
// arms are mirrored so the inner screws enter from the sides).
SIG = [for (i = [0:1]) i == i_in ? 1 : -1];
function rect(c, a, b) = [c + a + b, c - a + b, c - a - b, c + a - b];
function circ(c, r, n = 24) = [for (k = [0:n - 1]) c + r * [cos(360 * k / n), sin(360 * k / n)]];
// nut slot and rod hole of set i in the arm frame
function slot_poly(i) = rect([R[i], SIG[i] * (G[i][0] + G[i][1]) / 2], [slot_w / 2, 0], [0, (G[i][1] - G[i][0]) / 2]);
function hole_poly(i) = circ([R[i], 0], HOLE[i]);
// set screw hole of set i: from the rod centre across the arm, through the
// flank and on through a fillet (see seat_cut)
function screw_reach(i) = arm_hw(R[i]) + 2 + fillet_r;
function screw_poly(i) = rect([R[i], SIG[i] * screw_reach(i) / 2], [clearance_d(rod_screw) / 2, 0], [0, screw_reach(i) / 2]);
// rod holes: wall between them (along the arm)
wall_holes = abs(R[1] - R[0]) - HOLE[0] - HOLE[1];
// nut slot of one set to the rod hole of the other (same z when through)
wall_slot_hole = min(convex_dist(slot_poly(0), hole_poly(1)), convex_dist(slot_poly(1), hole_poly(0)));
through = wall_holes >= min_wall && wall_slot_hole >= wall;

T0 = through ? 10 : 16;
T  = plate_t_set > 0 ? plate_t_set : T0;
// per set: seat from z0 to z1, screw (and nut centre) at zs
Z0 = through ? [-1, -1] : [0, T / 2];
Z1 = through ? [T, T] : [T / 2, T];
ZS = through ? [T / 2, T / 2] : [T / 4, 3 * T / 4];

// set screws: flush with the flank (measured at the screw axis), at least through the nut
GRUB_MAX = [for (i = [0:1]) arm_hw(R[i]) - RD[i] / 2];
GRUB_MIN = [for (i = [0:1]) G[i][1] - rod_nut_clearance / 2 - RD[i] / 2];
GRUB     = [for (i = [0:1]) screw_len_fit(GRUB_MIN[i], GRUB_MAX[i], set_screw_lengths())];
// walls: nut to the flank (at the slot's outer corner, where the arm is narrowest), to the bore
WALL_FLANK = [for (i = [0:1]) arm_hw(R[i] + slot_w / 2) - G[i][1]];
wall_tip   = R2 - norm([G[i_out][1], slot_w / 2]);
wall_bore  = min(convex_dist(slot_poly(i_in), circ([0, 0], bore / 2 + bore_chamfer, 96)),
                 R[i_in] - HOLE[i_in] - bore / 2 - bore_chamfer);
W = S[i_out] + 2 * R2;                                // across the arm ends (x or y)

// Arms at 45 + 90 k deg; the arm frame is mirrored (v -> -v) where needed
// so the inner rod's screw points toward the side face (+-X).
ARM_A = [45, 135, 225, 315];
function arm_flip(a) = sin(2 * a) > 0 ? -1 : 1;       // 45 / 225: -1
// world position of an arm-frame point
function arm_pt(a, p) = let(f = arm_flip(a), q = [p[0], f * p[1]]) [q[0] * cos(a) - q[1] * sin(a), q[0] * sin(a) + q[1] * cos(a)];
function world_poly(a, P) = [for (p = P) arm_pt(a, p)];

// post mount: tab under the hub, M4 nut 3.5 from the base face
post = post_mount == "bottom";
p_af = nut_af(post_nut); p_t = nut_t(post_nut);
post_w = nut_ac(p_af) + post_nut_clearance;
post_d = p_t + post_nut_clearance;
// the tab carries the whole post face
tab_hw = max(post_w / 2 + 2.5, post_dia / 2 + 0.5);
// post nut slot and stud hole (2D, for the wall checks), base face at y = -h
function post_polys(h) = let(ny = -h + post_nut_depth)
    [rect([0, ny], [post_w / 2, 0], [0, post_d / 2]), rect([0, (ny - h) / 2], [post_hole_d / 2, 0], [0, (ny + h) / 2])];
// [post nut to the bore, post nut and stud hole to the rod cuts of the lower
//  arms: nut slots, rod holes and set screw holes]
function post_walls(h) = let(ny = -h + post_nut_depth)
    [-(ny + post_d / 2) - bore / 2 - bore_chamfer,
     min([for (P = post_polys(h), a = [225, 315], i = [0:1], X = [slot_poly(i), hole_poly(i), screw_poly(i)]) convex_dist(P, world_poly(a, X))])];
// the base face stays 0.5 below the inner flanks of the lower arms at the
// tab's sides (flank taken at its widest, R1), so the post meets only the
// tab, and below the fillets between the arms
post_h_min = max(bore / 2 + bore_chamfer + post_bore_wall + post_d / 2 + post_nut_depth, R1 * sqrt(2) + tab_hw + 0.5);
post_h_auto = [for (h = [ceil(post_h_min * 2) / 2 : 0.5 : post_h_min + 60]) let(w = post_walls(h)) if (w[0] >= post_bore_wall && w[1] >= post_wall) h][0];
ph = post_h > 0 ? post_h : post_h_auto;
base_y = -ph;
post_ny = base_y + post_nut_depth;
post_stop = post_ny + post_d / 2 - base_y;            // base face to the wall behind the nut
post_screw = floor((post_stop + 6) / 2) * 2;          // M4 set screw: to that wall + ~6 into the post
POST_W = post ? post_walls(ph) : [1e9, 1e9];

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(standard_a != standard_b, "standard_a and standard_b are the same standard: pick two different ones");
// nut slot floor: 0.6 under the nut (through: nut at T / 2; blind: at T / 4 from each face)
t_min_nut = (through ? 1 : 2) * (n_af + rod_nut_clearance + 1.2);
assert(T >= t_min_nut, str("plate_t_set is too thin for the rod screw nuts: use at least ", ceil(t_min_nut * 2) / 2));
assert(through || T / 2 >= 6, "plate_t_set is too thin for blind rods: each cage needs 6 mm of seat (plate_t_set >= 12)");
assert(wall_bore >= wall, str("The bore comes too close to the inner rods (wall ", fmt2(wall_bore), " mm, needs ", wall, "): reduce bore_d"));
assert(min(WALL_FLANK) >= 1 && wall_tip >= 1, str("The arms are too narrow for the rod screw nuts (wall ", fmt2(min(min(WALL_FLANK), wall_tip)), "): increase nut_wall or arm_taper"));
assert(2 * G[0][4] < n_af - 1 && 2 * G[1][4] < n_af - 1, "The opening between a nut slot and its rod hole would let the nut fall into the hole: reduce rod_play");
assert(GRUB[0] != undef && GRUB[1] != undef, str("No stock ", rod_screw, " set screw fits flush in the arms (", fmt1(GRUB_MIN[0]), " ... ", fmt1(GRUB_MAX[0]), " / ",
                                                   fmt1(GRUB_MIN[1]), " ... ", fmt1(GRUB_MAX[1]), " mm): increase nut_wall or arm_taper"));
assert(!post || post_h_auto != undef || post_h > 0, "No post_h keeps the post nut clear of the rod cuts: use post_mount = none");
assert(!post || ph >= post_h_min - eps, str("post_h is too small: the base face must stay below the bore, the post nut and the lower arms. Use post_h >= ", post_h_auto, " (or 0)"));
assert(!post || POST_W[0] >= post_bore_wall, str("post_h is too small: the post nut comes ", fmt2(POST_W[0]), " mm from the bore (needs ", post_bore_wall, "). Use post_h >= ", post_h_auto));
assert(!post || POST_W[1] >= post_wall, str("The post nut or stud hole comes ", fmt2(POST_W[1]), " mm from the rod seats or set screw holes of the lower arms (needs ", post_wall, "): use post_h = 0 (", post_h_auto, ")"));
assert(!post || T / 2 - (p_af + post_nut_clearance) / 2 >= 0.6, "The plate is too thin for the post nut: increase plate_t_set");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
function std_txt(i) = str(STDS[i], " (Ø", RD[i], " rods at ", S[i], ")");
echo(str("Cage adapter plate ", std_txt(0), " back face <-> ", std_txt(1), " front face: X ", fmt1(W), " x ", fmt1(W), " x ", T,
         ", bore Ø", fmt2(bore), ". Rods ", through ? "through" : "blind, each set from its face to the middle", " (wall between the holes ", fmt2(wall_holes), ")"));
echo(str("Rod seats: V ", rod_v_angle, " deg, play ", rod_play, ". Set screws: 4x ", rod_screw, " x ", GRUB[0], " (", STDS[0], ") + 4x ", rod_screw, " x ", GRUB[1], " (", STDS[1],
         "), flat or cup point, flush with the arm flank (recessed where a fillet covers it), each with an ", rod_screw, " nut (8 nuts)",
         post ? str(". Post: M4 nut ", post_nut_depth, " from the base (", fmt1(ph), " below the axis), M4 x ", post_screw, " set screw as the stud: it bottoms on the wall behind the nut, ",
                    fmt1(post_stop), " from the base face, and leaves ", fmt1(post_screw - post_stop), " for the post") : ". No post mount"));
echo(str("Walls: nut to flank ", fmt2(min(WALL_FLANK)), " (tip ", fmt2(wall_tip), "), bore to inner rod cuts ", fmt2(wall_bore),
         through ? str(", nut slot to the other rod hole ", fmt2(wall_slot_hole)) : "", post ? str(", post nut to bore ", fmt2(POST_W[0]), ", post nut and stud hole to the rod seats and screw holes ", fmt2(POST_W[1])) : ""));
if (!through) echo(str("Note: the rod holes of ", STDS[0], " and ", STDS[1], " are ", fmt2(wall_holes), " mm apart: the rods are blind, ", fmt1(T / 2), " mm of seat for each cage; the ", STDS[0], " nuts go in from the back face (bed side)"));

// ---------------------------------------------------------------------
// Plate
// ---------------------------------------------------------------------
module arm2d() hull() { circle(R1); translate([r_tip, 0]) circle(R2); }

module outline2d() {
    closing2d(fillet_r) union() {
        circle(hub_r);
        for (a = ARM_A) rotate(a) arm2d();
        if (post) hull() {
            translate([-tab_hw, 0]) square([2 * tab_hw, eps]);
            for (x = [-1, 1]) translate([x * (tab_hw - post_tab_r), base_y + post_tab_r]) circle(post_tab_r);
        }
    }
}

// in the arm frame of arm a: mirror v where the arm is flipped
module arm_frame(a) rotate(a) mirror([0, arm_flip(a) < 0 ? 1 : 0, 0]) children();

// one rod seat (set i) in the arm frame at the origin of the arm
// A screw may leave the arm into a fillet (between two arms, or beside the
// post tab): its hole goes on through the fillet, so the hex key reaches
// the screw. The screw lines run parallel to the next arm, clear of it.
module seat_cut(i) {
    reach = screw_reach(i);
    translate([R[i], 0]) rotate(SIG[i] > 0 ? 0 : 180)
        if (through || i == 1)
            rod_grub_seat_cut(RD[i], rod_v_angle, rod_play, rod_screw, rod_nut_clearance, Z0[i], Z1[i], ZS[i], T, reach, rod_gap, sliver, eps);
        else // blind, back set: the slots open on the back face (z = 0)
            mirror([0, 0, 1]) rod_grub_seat_cut(RD[i], rod_v_angle, rod_play, rod_screw, rod_nut_clearance, -Z1[i], 0, -ZS[i], 0, reach, rod_gap, sliver, eps);
}

module bore_cut() {
    translate([0, 0, -1]) cylinder(d = bore, h = T + 2);
    translate([0, 0, -eps]) cylinder(h = bore_chamfer + eps, r1 = bore / 2 + bore_chamfer + eps, r2 = bore / 2 - eps);
    translate([0, 0, T - bore_chamfer]) cylinder(h = bore_chamfer + eps, r1 = bore / 2 - eps, r2 = bore / 2 + bore_chamfer + eps);
}

module post_cut() {
    translate([0, base_y - 1, T / 2]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_ny - base_y + 1, $fn = 48);
    captive_nut_slot_flat([0, post_ny, T / 2], "y", p_af, p_t, T, post_nut_clearance);
}

module adapter_plate() {
    render(convexity = 6) difference() {
        chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) outline2d();
        bore_cut();
        for (a = ARM_A, i = [0:1]) arm_frame(a) seat_cut(i);
        if (post) post_cut();
    }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = W < 60 ? 2 : 3;
dim_z = T + 0.5;
module dims() {
    h = W / 2;
    sa = S[i_in] / 2; sb = S[i_out] / 2;
    dim_linear([-h, h + 2 * dim_size], [h, h + 2 * dim_size], fmt1(W), dim_size, dim_z);
    dim_linear([-sb, sb + 0.5], [sb, sb + 0.5], fmt1(2 * sb), dim_size, dim_z);
    dim_linear([-sa, sa + 0.5], [sa, sa + 0.5], fmt1(2 * sa), dim_size, dim_z);
    dim_linear([-bore / 2, 0], [bore / 2, 0], str("Ø", fmt1(bore)), dim_size, dim_z);
    if (post) dim_linear([-h - 3, 0], [-h - 3, base_y], fmt1(ph), dim_size, dim_z);
    note_block([str(std_txt(0), " back <-> ", std_txt(1), " front"),
                str("X ", fmt1(W), " x ", fmt1(W), " x ", T, ", bore Ø", fmt1(bore)),
                str("Rods ", through ? "through" : "blind", ", V ", rod_v_angle, " deg, play ", fmt2(rod_play)),
                str("8x ", rod_screw, " set screw + nut: x ", GRUB[0], " / x ", GRUB[1]),
                post ? str("Post M4 nut, axis ", fmt1(ph), " above the base") : "No post mount"],
               [h + 5, h], dim_size, dim_z);
    dim_vertical([h + 2, -h], T, fmt1(T), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
// section: keep one side of the plane of the 45 / 225 deg arms
module diag_section() rotate(-45) half_section(section) rotate(45) children();

module ghost_plate(i, z) {
    w = cage_plate_w(STDS[i]);
    translate([0, 0, z]) difference() {
        translate([-w / 2, -w / 2, 0]) cube([w, w, 10]);
        translate([0, 0, -1]) cylinder(d = cage_optic_d(STDS[i]), h = 12);
        for (x = [-1, 1], y = [-1, 1]) translate([x * S[i] / 2, y * S[i] / 2, -1]) cylinder(d = RD[i], h = 12, $fn = 24);
    }
}

if (show_dims) %dims();

if (part == "plate") adapter_plate();
else {
    diag_section() color("SteelBlue") adapter_plate();
    if (show_rods) {
        // set a from behind, set b in front; through rods cross the whole plate
        for (i = [0:1], x = [-1, 1], y = [-1, 1]) %diag_section()
            translate([x * S[i] / 2, y * S[i] / 2, i == 0 ? -ghost_gap - 15 : (through ? 0 : T / 2)])
                cylinder(d = RD[i], h = ghost_gap + 15 + (through ? T : T / 2), $fn = 32);
        // set screws, seated on the rods
        for (a = ARM_A, i = [0:1]) %diag_section() arm_frame(a) translate([R[i], SIG[i] * RD[i] / 2, ZS[i]])
            rotate([SIG[i] > 0 ? -90 : 90, 0, 0]) cylinder(d = 3, h = GRUB[i], $fn = 24);
        %diag_section() ghost_plate(0, -ghost_gap - 10);
        %diag_section() ghost_plate(1, T + ghost_gap);
    }
}
