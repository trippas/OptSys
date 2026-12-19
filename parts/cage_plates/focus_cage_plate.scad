// =====================================================================
//  OptSys - focus cage plate (30 mm): RMS objective moving along the axis
//
//  A carrier with an RMS thread slides +-travel along the optical axis in
//  a 30 mm cage plate, to focus a microscope objective (e.g. the objective
//  of a spatial filter, the pinhole on an XY plate further along the rods).
//  Guide: two Ø4 PTFE tubes parallel to the axis, each pinched between a
//  90 deg V in the carrier and a V in the plate (crossed-roller style); the
//  right plate V is a block on two flexure blades, pushed against its tube
//  by an M3 set screw (adjustable preload). Drive: a differential screw, an
//  M6 x 1 screw in a captive nut in the plate whose front end is turned down
//  and threaded M4 x 0.7 into a floating captive nut in a tongue of the
//  carrier: 0.3 mm per turn. A compression spring around the screw, between
//  the plate and the tongue, takes up the backlash of both threads.
//  Design note: docs/design/focus_cage_plate.md.
//
//  Printed: plate back face down, carrier front face down (PETG or PLA).
//  The M6 and M4 nut slot roofs (the faces the nuts bear on) are flat
//  bridges on a layer, with the two bridging layers of the screw hole.
//  Coordinates: optical axis +Z through the origin, plate back face at
//  z = 0, front face at z = plate_t; the screw at the top (+Y), post at
//  the bottom.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), plate:Plate, carrier:Carrier]
// Assembly: carrier position along the axis (clamped to the travel)
show_z = 0; // [-2:0.1:2]
// Assembly: section view
section = "none"; // [none:No section, screw:Through the screw and the axis (x = 0), tubes:Through the tubes and the preload screw (y = 0)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30, 44 mm plate]

/* [Travel] */
// Carrier travel each way along the axis (+-)
travel = 1; // [0.5:0.1:2]

/* [Objective thread] */
// RMS thread: diametral clearance (radial play). 0.15 as the OPM32 RMS preset; test it with thread_ring_test first
thread_clearance = 0.15; // [0:0.01:1]
// RMS thread: axial play (FDM threads need it)
thread_z_clearance = 0.2; // [0:0.01:0.5]
// Entry chamfer of the thread at both faces
thread_chamfer = 0.5; // [0:0.1:1.5]

/* [Guide] */
// Outer diameter of the PTFE tubes (Bowden tube Ø4 x 2)
tube_d = 4; // [3:0.05:6]
// Tube axes: distance from the optical axis (on the X axis)
tube_x = 15; // [13:0.1:17]
// The flexure V is drawn this far clear of its tube; the preload screw closes it
flexure_gap = 0.15; // [0:0.05:0.5]
// Thickness of the two flexure blades
flex_t = 0.8; // [0.8:0.05:1.6]

/* [Drive screw and spring] */
// Play of the floating M4 nut in the carrier, sideways (X) each way and upward (Y); it still sits on its slot floor, which keeps it from turning
nut_float = 0.4; // [0:0.05:1]
// Length of a knob in front of the screw head underside (0 = bare head; thumbscrew in hex head mode on M6: about 6.4). Set it BEFORE turning the screw: it sets the M6 length
knob_front = 0; // [0:0.1:15]
// Compression spring around the screw: outer diameter (its inner diameter must clear the M6 thread)
spring_od = 8; // [6.5:0.1:12]
// Spring wire diameter
spring_wire = 0.8; // [0.3:0.05:1.5]
// Spring free length
spring_free_l = 10; // [4:0.5:30]
// Spring compression with the carrier centered (must exceed the travel)
spring_preload = 3; // [0.5:0.1:10]

/* [Post mount] */
// Distance from the optical axis to the base face (22 = square plate)
post_h = 22; // [18:0.01:30]
// Center of the captive M4 nut from the base face
post_nut_depth = 3.5; // [2:0.1:10]
// Stud hole diameter
post_hole_d = 4.5; // [3:0.05:6]
// Post nut slot clearance (across flats and thickness)
post_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Rods] */
// Diametral play of the rods in their seats
rod_play = 0.15; // [0.05:0.05:1]
// V seat angle
rod_v_angle = 100; // [60:1:150]
// Rod and preload nut slot clearance
rod_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Plate] */
// Plate thickness along the axis (the carrier length comes from the drive: the plate must stay behind the carrier front face)
plate_t = 20; // [14:0.5:20]
// Corner radius of the plate outline
corner_r = 2; // [0:0.1:6]
// Edge chamfer of the plate and carrier
edge_chamfer = 0.2; // [0:0.1:2]

/* [Quality] */
// Printed layer height: the M6 and M4 nut slot roofs land on a layer, with two bridging layers over the screw hole
layer_h = 0.16; // [0.08:0.04:0.32]
$fn = 96; // [24:8:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]
// Thread segments per turn
thread_fn = 180; // [36:12:360]
// Thread samples per pitch along the axis
thread_zres = 16; // [4:1:32]

/* [Hidden] */
eps = 0.01;
T = plate_t;
min_wall = 1.2;             // between cuts, around the nuts
clear = 1;                  // carrier to the plate pocket and tongue slot (XY)
gc = clear / 2;             // carrier / plate edges either side of the tube axis
carrier_wall = 1.5;         // around the RMS thread
lobe_h = 4.5;               // half height of the carrier lobes that carry the tube V's
end_wall = 1;               // carrier ends of the tube grooves
block_back = 1.5;           // flexure block behind its V apex
slot_w = 0.8;               // slot behind the flexure block (wider than elephant foot can close)
v_angle = 90;               // tube V grooves
coarse = "M6"; coarse_P = 1.0;
fine = "M4";   fine_P = 0.7;
m6_back_wall = 1.5;         // behind the M6 nut
m6_front_wall = 2;          // in front of the M6 nut (carries the spring and drive load)
tongue_wall = 1.2;          // tongue walls around the spring counterbore and the nut
tongue_front = 1.5;         // in front of the M4 nut
spring_cb_depth = 4;        // spring counterbore in the tongue
spring_fit = 0.5;           // counterbore over the spring OD
step_margin = 0.5;          // M6 / M4 step to the M6 nut and to the counterbore floor
head_gap = 0.5;             // screw head to the back face at the front end of the travel
tip_engage = 1;             // M4 tip past the M4 nut at least
boss_wall = 2;
rod_screw = "M3";
flex_screw = "M3";
post_nut = "M4";
QUADS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s      = cage_rod_spacing(standard);
sx     = s / 2;
rod_d  = cage_rod_d(standard);
W      = cage_plate_w(standard);                  // 44
hole_r = rod_d / 2 + rod_play / 2;

// carrier: RMS thread, round body, two lobes with the tube V's
thr_d  = thread_spec_d("RMS");
thr_P  = thread_spec_pitch("RMS");
thr_r  = (thr_d + thread_clearance) / 2;          // the thread cut at its largest
rc     = thr_r + carrier_wall;                    // carrier body radius
tr     = tube_d / 2;
vd     = tr / sin(v_angle / 2);                   // tube axis to a V apex
vh     = tr / cos(v_angle / 2);                   // half height of the V rhombus
x_lobe = tube_x - gc;                             // carrier lobe edge
dv     = vd - gc;                                 // V depth in the carrier

// differential screw
k6 = coarse_P / (coarse_P - fine_P);              // screw travel / carrier travel (in the plate)
k4 = fine_P / (coarse_P - fine_P);                // screw travel / carrier travel (in the carrier)
per_turn = coarse_P - fine_P;
t6  = nut_t(coarse) + post_nut_clearance;         // nut slots, along Z
t4  = nut_t(fine) + post_nut_clearance;
af6 = nut_af(coarse) + post_nut_clearance;
af4 = nut_af(fine) + post_nut_clearance;
ac6 = nut_ac(nut_af(coarse)) + post_nut_clearance;
ac4 = nut_ac(nut_af(fine)) + post_nut_clearance;
guide6_d = screw_d(coarse) + 0.2;                 // M6 guide holes in the plate walls
// rotation stop: real nut corners (ISO 4032 e min ~ 0.96 x the sharp hexagon) below the slot floor
m4_bite = 0.96 * nut_ac(nut_af(fine)) / 2 - af4 / 2;
// nut slot roofs on a layer (print Z): the plate prints from z = 0 up, the
// carrier from z_cf down; the back wall and the tongue front grow to it
function to_layers(x) = ceil(x / layer_h - 1e-6) * layer_h;
z_n6  = to_layers(m6_back_wall + t6) - t6;        // M6 nut slot back face (its front face, the roof, on a layer)
z_w   = z_n6 + t6 + m6_front_wall;                // front face of the M6 wall: spring seat
spring_id = spring_od - 2 * spring_wire;
ls    = spring_free_l - spring_preload;           // spring length, carrier centered
cb_d  = spring_od + spring_fit;
z_tb  = z_w + ls - spring_cb_depth;               // tongue back face, carrier centered
z_n4  = z_tb + spring_cb_depth + tongue_wall;     // M4 nut slot back face (the nut bears on it)
z_cf  = z_n4 + to_layers(t4 + tongue_front);      // carrier front face (the M4 slot back face, its roof in print, on a layer)
d4h   = clearance_d(fine) + 2 * nut_float;        // M4 screw hole in the carrier
z_cb  = travel;                                   // carrier back face (flush with the plate at -travel)
Lc    = z_cf - z_cb;
// screw step (M6 -> M4) position s0 with the carrier centered: in the middle
// of what keeps the M6 part out of the counterbore floor and fully in its nut
s_lo  = z_n6 + t6 + step_margin + k6 * travel;
s_hi  = z_tb + spring_cb_depth - step_margin - k4 * travel;
s0    = (s_lo + s_hi) / 2;
r0    = s0 - z_tb;                                // step relative to the tongue back face
L6    = ceil((s0 + k6 * travel + head_gap + knob_front) * 2) / 2;                              // M6 thread, head to step
L4    = ceil((spring_cb_depth + tongue_wall + t4 + tip_engage - (r0 - k4 * travel)) * 2) / 2;   // M4 part
screw_l = screw_len(L6 + L4);
tip_out = r0 + k4 * travel + L4 - (z_cf - z_tb);  // tip past the carrier front at the front end
head_back = [s0 - k6 * travel - L6, s0 + k6 * travel - L6];   // head underside, z
turns = 2 * travel / per_turn;

// screw axis and tongue
m6_floor = af6 / 2;                               // nut flats toward +-Y, slot open to +Y
screw_y = ceil((rc + clear + min_wall + m6_floor) * 2) / 2;
tongue_w = ceil(max(cb_d, ac4 + 2 * nut_float) + 2 * tongue_wall);
tongue_top = screw_y + cb_d / 2 + tongue_wall;
boss_hw = ceil(max(tongue_w / 2 + clear, ac6 / 2) + boss_wall);
boss_top = tongue_top + clear + boss_wall;

// tube grooves in the carrier: straight from z_g0 to z_g1, a 45 deg roof
// behind z_g0 (the top when printed front face down)
z_g1  = z_cf - end_wall;
z_g0  = z_cb + end_wall + dv;
tube_l = floor((z_g1 - z_g0 - 0.3) * 2) / 2;

// flexure on the right: V block on two blades, slot behind, M3 set screw
g = rod_grub_slot(rod_d, rod_play, rod_screw, rod_nut_clearance);
rod_reach = max(hole_r, g[2] / 2);                // rod cuts toward the X axis
Lb    = floor((sx - rod_reach - min_wall) * 2) / 2;  // blades end (|y|)
yb    = vh + 0.5;                                 // block half height
x_in  = tube_x + gc;                              // pocket edge at the tubes
xb    = tube_x + flexure_gap + vd + block_back;   // block back face
blade_l = Lb - yb;
t3    = nut_t(flex_screw) + rod_nut_clearance;
ac3   = nut_ac(nut_af(flex_screw)) + rod_nut_clearance;
x_n3  = xb + slot_w;                              // M3 nut slot, open into the slot behind the block
x_r   = x_n3 + t3 + 1.5;                          // right face of the bulge
bulge_hw = ceil((ac3 / 2 + min_wall) * 2) / 2;
flex_len = screw_len_fit(x_n3 + t3 - xb + 0.5, x_r - xb, set_screw_lengths());
strain = 3 * flex_t * (flexure_gap + 0.1) / (blade_l * blade_l);   // fixed-guided blade, screw pushed 0.1 past contact

// rods: set screws through captive nuts from the side faces
function rod_a(q) = q[0] > 0 ? 0 : 180;
rod_face = W / 2 - sx;
grub_min = g[1] - rod_nut_clearance / 2 - rod_d / 2;
grub_len = screw_len_fit(grub_min, rod_face - rod_d / 2, set_screw_lengths());

// post mount
pp_w     = nut_ac(nut_af(post_nut)) + post_nut_clearance;
pp_d     = nut_t(post_nut) + post_nut_clearance;
post_ny  = -post_h + post_nut_depth;
post_top = post_ny + pp_d / 2;
post_stop = post_top + post_h;                    // base face to the wall behind the nut
post_h_min = max(rc + clear + min_wall + post_nut_depth + pp_d / 2, sx + rod_reach + 1);

// walls
wall_v_thread = tube_x - vd - thr_r;
wall_m6_pocket = screw_y - m6_floor - (rc + clear);
wall_blade_rod = sx - rod_reach - Lb;
wall_slot_face = W / 2 - (xb + slot_w);
wall_post_pocket = -post_top - (rc + clear);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(str(standard) == "30mm", "Only the 30mm standard for now");
assert(wall_v_thread >= min_wall, str("The carrier V's come ", fmt2(wall_v_thread), " mm from the RMS thread (needs ", min_wall, "): increase tube_x"));
assert(x_r <= W / 2 + 4, str("The preload screw bulge sticks out ", fmt1(x_r - W / 2), " mm from the side: reduce tube_x"));
assert(wall_slot_face >= min_wall, str("The flexure slot comes ", fmt2(wall_slot_face), " mm from the side face (needs ", min_wall, "): reduce tube_x"));
assert(blade_l >= 4, str("The flexure blades are only ", fmt1(blade_l), " mm long: reduce tube_d"));
assert(flex_len != undef, str("No stock ", flex_screw, " set screw fits the preload screw hole (", fmt1(x_n3 + t3 - xb + 0.5), " to ", fmt1(x_r - xb), " mm)"));
assert(spring_id >= screw_d(coarse) + 0.2, str("The spring inner diameter (", fmt1(spring_id), ") must clear the ", coarse, " thread (at least ", screw_d(coarse) + 0.2, "): use a larger spring_od or a thinner wire"));
assert(spring_preload > travel, str("spring_preload must exceed travel (", travel, "): the spring must push the carrier at both ends of the travel"));
assert(ls - spring_cb_depth >= travel + 0.5, str("The spring is too short: the carrier tongue would reach the M6 wall. spring_free_l - spring_preload must be at least ", fmt1(spring_cb_depth + travel + 0.5)));
assert(spring_preload + travel <= 0.4 * spring_free_l + eps, str("The spring is compressed ", fmt1(100 * (spring_preload + travel) / spring_free_l), " % at the back end of the travel (a stock spring takes about 40 %): reduce spring_preload or use a longer spring"));
assert(s_hi >= s_lo, str("The screw step cannot stay between the M6 nut and the spring counterbore over the travel (", fmt2(s_hi - s_lo), " mm short): use a longer spring (spring_free_l)"));
assert(z_g1 - z_g0 >= 8, "The tube grooves are too short: use a longer spring");
assert(z_cf - travel >= T + 0.5, str("The carrier front face goes ", fmt2(T + 0.5 - (z_cf - travel)), " mm too deep into the plate at the back end of the travel (the objective shoulder must stay outside): reduce plate_t or use a longer spring"));
assert(m6_front_wall >= 2 * layer_h + 0.5 && tongue_wall >= 2 * layer_h + 0.5, "The walls over the nut slots are too thin for the two bridging layers: reduce layer_h");
assert(m4_bite >= 0.25, str("The M4 nut slot floor stops its corners only ", fmt2(m4_bite), " mm (needs 0.25): reduce post_nut_clearance"));
assert(wall_m6_pocket >= min_wall - eps, "The M6 nut comes too close to the carrier pocket");
assert(wall_blade_rod >= min_wall - eps, "The flexure blades come too close to the rod seats");
assert(post_h >= post_h_min - eps, str("post_h ", post_h, " is too small: the post nut comes ", fmt2(wall_post_pocket), " mm from the carrier pocket (needs ", min_wall, "). Smallest post_h ", fmt2(post_h_min)));
assert(post_nut_depth - pp_d / 2 >= 0.8, "The post nut is too close to the base face: increase post_nut_depth");
assert(grub_len != undef, str("No stock ", rod_screw, " set screw fits the rods (", fmt1(grub_min), " to ", fmt1(rod_face - rod_d / 2), " mm)"));
assert(thread_z_clearance <= thr_P / 2 + 1e-9, str("thread_z_clearance is larger than half the pitch (", fmt2(thr_P / 2), ")"));
assert(screw_l != undef, "No stock M6 screw is long enough");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
zc = max(-travel, min(travel, show_z));
if (part == "assembly" && abs(show_z) > travel + eps) echo(str("Note: show_z is clamped to the travel (", travel, " mm)"));
if (strain > 0.015) echo(str("Note: the flexure blades bend to ", fmt2(100 * strain), " % strain at ", fmt2(flexure_gap + 0.1), " mm: print the plate in PETG, or reduce flex_t or flexure_gap"));
echo(str(standard, " focus plate ", W, " x ", fmt1(post_h + boss_top), " x ", T, " (", fmt1(W / 2 + x_r), " over the preload screw), travel +-", travel, ", ", fmt2(per_turn), " mm per turn (",
         fmt2(1000 * per_turn / 360), " um per degree, ", fmt1(turns), " turns end to end); carrier Ø", fmt1(2 * rc), " x ", fmt2(Lc), " with an RMS thread (clearance ", thread_clearance, " + ",
         thread_z_clearance, " axial; the objective shoulder on the carrier front face, ", fmt2(z_cf - T), " mm in front of the plate)"));
echo(str("Drive: ", coarse, " x ", screw_l, " screw (hex or cap head, fully threaded): keep ", fmt1(L6), " mm of ", coarse, " x ", coarse_P, " under the head, turn the next ", fmt1(L4),
         " mm down to Ø4 and thread it ", fine, " x ", fine_P, " (cut the rest). ", coarse, " nut in the plate, ", fine, " nut in the carrier (floats ", nut_float,
         " sideways). The head moves from ", fmt1(-head_back[0]), " to ", fmt1(-head_back[1]), " mm behind the plate", knob_front > 0 ? str(" (the knob front from ", fmt1(-head_back[0] - knob_front), " to ", fmt1(-head_back[1] - knob_front), ")") : " (no knob in front of the head: set knob_front before turning the screw if you add one)", "; the tip ends ", fmt1(tip_out), " mm in front of the carrier"));
echo(str("Spring around the screw: Ø", spring_od, " x ", spring_free_l, " (ID ", fmt1(spring_id), "), ", fmt1(ls - travel), " to ", fmt1(ls + travel), " long over the travel (compression ",
         fmt1(spring_preload - travel), " to ", fmt1(spring_preload + travel), "), in a Ø", fmt1(cb_d), " x ", spring_cb_depth, " counterbore in the carrier tongue"));
echo(str("Guide: 2x Ø", tube_d, " PTFE tube, cut ", fmt1(tube_l), " mm, at x = +-", tube_x, " in ", v_angle, " deg V's; preload: ", flex_screw, " x ", flex_len, " set screw + nut behind the flexure block (drawn ",
         flexure_gap, " clear; blades ", flex_t, " x ", fmt1(blade_l), ", ", fmt2(100 * strain), " % strain at ", fmt2(flexure_gap + 0.1), " mm)"));
echo(str("Rods Ø", rod_d, " at ", s, " in ", rod_v_angle, " deg V seats: 4x ", rod_screw, " x ", grub_len, " set screw + nut from the side faces. Post: M4 nut ", post_nut_depth, " from the base (",
         post_h, " below the axis), M4 x ", floor((post_stop + 6) / 2) * 2, " set screw as the stud (it bottoms ", fmt1(post_stop), " mm from the base face)"));
echo(str("Walls: carrier V to the thread ", fmt2(wall_v_thread), ", M6 nut to the pocket ", fmt2(wall_m6_pocket), ", flexure blades to the rod seats ", fmt2(wall_blade_rod),
         ", flexure slot to the side face ", fmt2(wall_slot_face), ", M4 nut corners below the slot floor ", fmt2(m4_bite), ", post nut to the pocket ", fmt2(wall_post_pocket), "; screw step margins ", fmt2((s_hi - s_lo) / 2), " each way"));
echo(str("Nut slot roofs (print, ", layer_h, " layers): M6 in the plate ", fmt2(z_n6 + t6), " above the bed (back wall ", fmt2(z_n6), "), a ", fmt1(ac6),
         " bridge; M4 in the carrier ", fmt2(z_cf - z_n4), " above the bed (front wall ", fmt2(z_cf - z_n4 - t4), "), a ", fmt1(ac4 + 2 * nut_float),
         " bridge; each with two bridging layers of the screw hole (Ø", fmt1(guide6_d), " / Ø", fmt1(d4h), ")"));

// ---------------------------------------------------------------------
// 2D outlines
// ---------------------------------------------------------------------
module body2d() {
    circle(r = rc, $fn = 120);
    translate([-x_lobe, -lobe_h]) square([2 * x_lobe, 2 * lobe_h]);
}
module tongue2d() {
    offset(r = 1) offset(delta = -1) translate([-tongue_w / 2, 0]) square([tongue_w, tongue_top]);
}
// V rhombus around a tube at (x, 0): flanks tangent to the tube
module v2d(x) { polygon([[x - vd, 0], [x, vh], [x + vd, 0], [x, -vh]]); }

module plate2d() {
    offset(r = 1) offset(delta = -1) union() {
        offset(r = corner_r) offset(delta = -corner_r) translate([-W / 2, -post_h]) square([W, W / 2 + post_h]);
        translate([-boss_hw, 0]) square([2 * boss_hw, boss_top]);
        translate([0, -bulge_hw]) square([x_r, 2 * bulge_hw]);
    }
}

// ---------------------------------------------------------------------
// Plate
// ---------------------------------------------------------------------
module plate() {
    render(convexity = 6) difference() {
        chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) plate2d();
        // carrier pocket (through) and tongue slot (open to the front)
        translate([0, 0, -1]) linear_extrude(T + 2) offset(delta = clear) body2d();
        translate([0, 0, z_w]) linear_extrude(T) offset(delta = clear) tongue2d();
        // tube V's: fixed on the left, on the flexure block on the right
        translate([0, 0, -1]) linear_extrude(T + 2) { v2d(-tube_x); v2d(tube_x + flexure_gap); }
        // flexure: reliefs inside the blades, slot behind the block
        for (sy = [-1, 1]) translate([x_in - eps, sy > 0 ? yb : -Lb, -1]) cube([xb - flex_t - x_in + eps, Lb - yb, T + 2]);
        translate([xb, -Lb, -1]) cube([slot_w, 2 * Lb, T + 2]);
        // preload set screw and its captive nut (open on the front face)
        translate([xb - eps, 0, T / 2]) rotate([0, 90, 0]) cylinder(d = clearance_d(flex_screw), h = x_r - xb + 1, $fn = 32);
        captive_nut_slot_flat([x_n3 + t3 / 2 - eps, 0, T / 2], "x", nut_af(flex_screw), nut_t(flex_screw), T, rod_nut_clearance);
        // M6 nut: flats toward +-Y, slot open to the top of the boss; screw hole
        translate([-ac6 / 2, screw_y - m6_floor, z_n6]) cube([ac6, boss_top, t6]);
        // its roof (the face the nut bears on) bridges across X: two bridging layers of the guide hole
        translate([0, screw_y, z_n6 + t6 - eps]) bridge_layers(guide6_d, layer_h) translate([-ac6 / 2, -m6_floor]) square([ac6, boss_top]);
        // the walls either side of the nut guide the M6 thread (keeps the screw axis, so the slot floors stop both nuts turning)
        translate([0, screw_y, -1]) cylinder(d = guide6_d, h = z_w + 2, $fn = 48);
        // rods: V seat, set screw from the side face, captive nut open on the front face
        for (q = QUADS) translate(sx * q) rotate(rod_a(q) - 90)
            rod_grub_seat_cut(rod_d, rod_v_angle, rod_play, rod_screw, rod_nut_clearance, -1, T, T / 2, T, rod_face + 1);
        // post: stud hole (stops at the nut) and captive nut
        translate([0, -post_h - 1, T / 2]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_ny + post_h + 1, $fn = 48);
        captive_nut_slot_flat([0, post_ny, T / 2], "y", nut_af(post_nut), nut_t(post_nut), T, post_nut_clearance);
    }
}

// ---------------------------------------------------------------------
// Carrier (assembly coordinates, centered)
// ---------------------------------------------------------------------
module carrier() {
    render(convexity = 6) difference() {
        translate([0, 0, z_cb]) chamfered_extrude(Lc, edge_chamfer, chamfer_steps, eps) union() { body2d(); tongue2d(); }
        // the tongue only in front of z_tb
        translate([0, 0, z_cb - 1]) linear_extrude(z_tb - z_cb + 1) difference() { offset(delta = 1) tongue2d(); body2d(); }
        // RMS thread through, entry chamfers at both faces
        translate([0, 0, z_cb - 0.5]) internal_thread_cutter(thr_d, thr_P, Lc + 1, thread_clearance, thread_fn, thread_zres, thread_z_clearance);
        if (thread_chamfer > 0) for (z = [z_cb, z_cf]) translate([0, 0, z]) mirror([0, 0, z > z_cb ? 1 : 0])
            translate([0, 0, -eps]) cylinder(r1 = thr_r + thread_chamfer + eps, r2 = thr_r - eps, h = thread_chamfer + eps, $fn = 96);
        // tube grooves: straight, closed at the front, 45 deg roof at the back
        for (sx_ = [-1, 1]) {
            translate([0, 0, z_g0]) linear_extrude(z_g1 - z_g0) v2d(sx_ * tube_x);
            hull() {
                translate([0, 0, z_g0]) linear_extrude(eps) v2d(sx_ * tube_x);
                translate([sx_ * dv, 0, z_g0 - dv]) linear_extrude(eps) v2d(sx_ * tube_x);
            }
        }
        // spring counterbore, screw hole, floating M4 nut (open to the top of the tongue)
        translate([0, screw_y, z_tb - 1]) cylinder(d = cb_d, h = spring_cb_depth + 1, $fn = 48);
        translate([0, screw_y, z_tb]) cylinder(d = d4h, h = z_cf - z_tb + 1, $fn = 32);
        // floor right under the nut (no float downward: the floor keeps it from turning), float sideways
        translate([-ac4 / 2 - nut_float, screw_y - af4 / 2, z_n4]) cube([ac4 + 2 * nut_float, tongue_top, t4]);
        // its back face (the roof in print, the nut bears on it) bridges across X: two bridging layers of the screw hole, toward -Z
        translate([0, screw_y, z_n4 + eps]) mirror([0, 0, 1]) bridge_layers(d4h, layer_h)
            translate([-ac4 / 2 - nut_float, -af4 / 2]) square([ac4 + 2 * nut_float, tongue_top]);
    }
}

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
module cut() {
    if (section == "screw") half_section(true) children();
    else if (section == "tubes") intersection() { children(); translate([-500, 0, -500]) cube(1000); }
    else children();
}

module hexagon(af, h) { cylinder(d = nut_ac(af), h = h, $fn = 6); }

module assembly() {
    color("SteelBlue") cut() plate();
    color("Goldenrod") cut() translate([0, 0, zc]) carrier();
    // tubes ride in the carrier grooves
    color("WhiteSmoke") cut() for (x = [-tube_x, tube_x]) translate([x, 0, z_g0 + 0.15 + zc]) cylinder(d = tube_d, h = tube_l, $fn = 32);
    // differential screw: step at s, M6 part and head behind, M4 part in front
    st = s0 + k6 * zc;
    color("DimGray") cut() translate([0, screw_y, 0]) {
        translate([0, 0, st - L6]) cylinder(d = screw_d(coarse), h = L6, $fn = 24);
        translate([0, 0, st - eps]) cylinder(d = screw_d(fine), h = L4, $fn = 24);
        translate([0, 0, st - L6 - hex_head_k(coarse)]) rotate(30) hexagon(nut_af(coarse), hex_head_k(coarse));
    }
    color("Silver") cut() translate([0, screw_y, 0]) {
        translate([0, 0, z_n6 + 0.1]) rotate(30) hexagon(nut_af(coarse), nut_t(coarse));
        translate([0, 0, z_n4 + zc]) rotate(30) hexagon(nut_af(fine), nut_t(fine));
    }
    // spring (ghost)
    %cut() translate([0, screw_y, z_w]) difference() {
        cylinder(d = spring_od, h = ls + zc, $fn = 32);
        translate([0, 0, -1]) cylinder(d = spring_id, h = ls + zc + 2, $fn = 32);
    }
    // ghost rods, set screws and objective
    for (q = QUADS) %cut() translate(concat(sx * q, -20)) cylinder(d = rod_d, h = T + 40, $fn = 32);
    for (q = QUADS) %cut() translate(sx * q) rotate(rod_a(q)) translate([rod_d / 2, 0, T / 2]) rotate([0, 90, 0]) cylinder(d = 3, h = grub_len, $fn = 16);
    %cut() translate([xb - 0.2, 0, T / 2]) rotate([0, 90, 0]) cylinder(d = 3, h = flex_len, $fn = 16);
    %cut() translate([0, 0, z_cf + zc]) { cylinder(d = 24, h = 4); translate([0, 0, 4]) cylinder(d1 = 20, d2 = 8, h = 12); translate([0, 0, z_cb - z_cf - 0.01]) cylinder(d = thr_d, h = z_cf - z_cb); }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
module plate_dims(z) {
    xl = -W / 2 - 4;
    dim_linear([-W / 2, -post_h - 4], [W / 2, -post_h - 4], fmt1(W), dim_size, z);
    dim_linear([xl, 0], [xl, -post_h], fmt2(post_h), dim_size, z);
    dim_linear([xl, 0], [xl, boss_top], fmt1(boss_top), dim_size, z);
    dim_linear([-tube_x, -8], [tube_x, -8], str("tubes ", fmt1(2 * tube_x)), dim_size, z);
    note_block([str(standard, " focus plate, travel ±", travel),
                str(coarse, "/", fine, " differential: ", fmt2(per_turn), " mm/turn"),
                str("Screw ", coarse, " x ", screw_l, ": ", fmt1(L6), " ", coarse, " + ", fmt1(L4), " ", fine),
                str("Spring Ø", spring_od, " x ", spring_free_l, ": ", fmt1(ls - travel), "-", fmt1(ls + travel), " long"),
                str("PTFE Ø", tube_d, " x ", fmt1(tube_l), " (2x), preload ", flex_screw, " x ", flex_len),
                str("Carrier Ø", fmt1(2 * rc), ", RMS thread"),
                str("Post M4 nut, axis ", fmt2(post_h), " above the base")],
               [x_r + 4, boss_top], dim_size, z);
    dim_vertical([W / 2 + 2, -post_h - 1], T, fmt1(T), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "plate") {
    plate();
    if (show_dims) %plate_dims(T + 0.5);
} else if (part == "carrier") {
    // front face down, flipped with a rotation (a mirror would turn the thread left-handed)
    translate([0, 0, z_cf]) rotate([180, 0, 0]) carrier();
    if (show_dims) %note_block([str("Carrier Ø", fmt1(2 * rc), " x ", fmt2(Lc), ", RMS thread"), "Front face down: no supports (M4 nut slot roof bridged)",
                                str(fine, " nut in the tongue slot, spring in the counterbore")], [tube_x + 4, rc], dim_size, Lc + 0.5);
} else {
    assembly();
    if (show_dims && section == "none") %plate_dims(max(T, z_cf + travel) + 0.5);
}
