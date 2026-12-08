// =====================================================================
//  OptSys - XY centering cage plate (30 mm)
//
//  A 30 mm cage plate whose center moves +-travel (1 mm) in X and Y, to
//  center an LED or another optic on the axis. Design note:
//  docs/design/xy_cage_plate.md (read "Found while implementing").
//
//  Mechanism (microscope condenser, Standa centering mount): a round
//  carrier in a round pocket, pushed by one spring plunger (top, 90 deg)
//  against two M4 adjusters (90 +- adjuster_angle: 200 and 340 deg). Each
//  push goes through a printed pusher with a steel ball pressed into its
//  tip; the balls press a cone on the carrier rim (half V, radius getting
//  smaller toward the front), which pushes the carrier back onto a flat lip
//  at the back of the pocket. The lip sets Z and tilt and closes the back;
//  a skirt on the carrier covers the gap at the front.
//
//  The adjusters and the plunger sit in bosses on the plate edge: the
//  pusher stroke, its guidance and the captive nut do not fit in the 7 mm
//  between the pocket and the edge. The lower rods are locked from the
//  base face (vertical set screws), so the side faces stay free for the
//  adjuster nuts.
//
//  Center of the carrier: a plain bore; an internal thread for an optic
//  (RMS: microscope objectives, or a custom diameter x pitch) through the
//  whole carrier, the shoulder of the optic on the skirt face; or a lens on
//  a ledge at the front, held by a retaining ring screwed in from the back
//  face (lib/lens_seat.scad).
//
//  Printing, single material (black): plate back face down, carrier skirt
//  down (the cone overhangs at cone_angle from vertical), pushers on their
//  back face.
//
//  Coordinates: optical axis = Z through the origin, plate from z = 0
//  (back: lip) to z = T (front: skirt side, nut slots open on it). Rods at
//  (+-s/2, +-s/2), base face at y = -post_h.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts in their print orientation)
part = "assembly"; // [assembly:Assembly (view), plate:Plate, carrier:Carrier, pusher:Pusher (print 3), ring:Retaining ring (from Lens and retaining ring)]
// Assembly: carrier offset (x, y) from the center, to see the travel (clamped to travel)
show_offset = [0, 0]; // [-3:0.1:3]
// Assembly cut through the axis of the plunger or of the right adjuster (340 deg): pusher, ball, cone, lip, spring, nuts
section = "none"; // [none:No section, plunger:Through the plunger axis (x = 0), adjuster:Through the right adjuster axis]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad). 16 mm and 60 / 70 mm later
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30, 44 mm plate]

/* [Travel] */
// Travel of the carrier center in every direction: pocket, carrier, skirt and lip follow from it
travel = 1; // [0.5:0.1:2]
// Radial clearance between the carrier and the pocket wall at full travel
carrier_clear = 0.2; // [0.1:0.05:1]

/* [Carrier] */
// Center of the carrier: plain bore (center_d), an internal thread for an optic (its shoulder on the skirt face; threads that fit the carrier neck with 1.2 mm of wall), or a lens held by a retaining ring (Lens and retaining ring)
center = "bore"; // [bore:Plain bore (center_d), RMS:RMS thread - 0.8 in x 36 TPI (microscope objectives), custom:Custom thread (custom_thread_d x custom_thread_pitch), lens:Lens + retaining ring]
// Plain bore through the carrier (center = bore; 0 = none)
center_d = 18; // [0:0.1:24]
// Custom thread: nominal (major) diameter of the internal thread (center = custom; max about 21.5 with travel 1)
custom_thread_d = 20; // [5:0.05:22]
// Custom thread: pitch (center = custom). 60 deg profile
custom_thread_pitch = 0.75; // [0.3:0.01:2]
// Center thread: diametral clearance (radial play). 0.15 as the OPM32 RMS preset; test it with thread_ring_test first
thread_clearance = 0.15; // [0:0.01:1]
// Center thread: axial clearance between the flanks. Raise this one, not thread_clearance, if the optic is hard to screw in. Max = pitch / 2
thread_z_clearance = 0.2; // [0:0.01:0.5]
// Center thread: 45 deg entry chamfer at both ends (the front end prints on the bed)
thread_chamfer = 0.5; // [0:0.1:1.5]
// Cone on the carrier rim: angle of the ball contact normal from the plate plane. Lower = less lip friction (the spring must drag the carrier back), less axial hold. First thing to test: 15 to 30
cone_angle = 22; // [10:1:45]
// Back lip of the pocket: the carrier slides on it (sets Z and tilt; closes the back)
lip_t = 1.5; // [1:0.1:3]
// Front skirt of the carrier, covering the gap to the pocket
skirt_t = 1.5; // [0.8:0.1:3]
// Gap between the skirt and the plate front face (the lip sets Z: the skirt never touches)
skirt_gap = 0.25; // [0.1:0.05:1]

/* [Lens and retaining ring] */
// (center = lens) The lens sits on a ledge at the front of the carrier (the floor prints on the bed) and the ring screws in from the back face
// Lens diameter, measured: aperture, centering bore, ring thread and ring are derived from it
lens_d = 12.7; // [3:0.05:19]
// Lens edge thickness, measured at the rim
lens_edge_t = 3; // [0.5:0.05:8]
// Lens shape: sets where the ring rests (on the curved face of a convex lens, inside the rim) and the lens drawn in the assembly. Bi- lenses: equal radii on both faces. Meniscus: use disk
lens_shape = "disk"; // [disk:Disk (edge thickness only), biconvex:Biconvex, planoconvex:Plano-convex, biconcave:Biconcave, planoconcave:Plano-concave]
// Lens center thickness, measured on the axis (curved shapes)
lens_center_t = 5; // [0.3:0.05:10]
// Plano lenses: flat face on the seat (front); otherwise the flat face is toward the back, under the ring
lens_flat_down = true;
// Diametral clearance of the centering bore around the lens rim: this alone centers the lens (the ring thread only pushes along Z). Glass does not give: calibrate it to your printer
lens_fit = 0.2; // [0:0.05:1]
// Radial width of the flat ledge the lens rests on (aperture = lens_d - 2x)
lens_ledge = 1.5; // [0.2:0.1:5]
// Thickness of the floor under the ledge (front face of the carrier to the ledge)
seat_floor = 2; // [0.8:0.1:6]
// Axial room left between the lens and the ring before tightening
lens_play = 0.5; // [0:0.1:3]
// Minimum radial margin between lens and nominal ring thread diameter, rounded up to the next whole mm
thread_margin = 1.5; // [0.5:0.1:5]
// Manual nominal ring thread diameter (0 = automatic)
ring_thread_d_set = 0; // [0:0.5:22]
// Ring thread pitch
ring_thread_pitch = 1; // [0.5:0.05:2]
// Diametral thread clearance (radial play, split between carrier and ring)
ring_thread_clearance = 0.2; // [0:0.05:1]
// Axial thread clearance (split between carrier and ring). Max = pitch / 2
ring_thread_z_clearance = 0.25; // [0:0.05:1]
// Ring height
ring_h = 3; // [1:0.1:8]
// Radial overlap of the ring on the lens edge (inner diameter = lens_d - 2x)
ring_overlap = 1.5; // [0.5:0.1:5]
// With center = custom the ring is made for the custom thread (custom_thread_d x custom_thread_pitch, e.g. two rings holding a pinhole disc): its inner diameter (0 = thread minor diameter - 3)
custom_ring_id = 0; // [0:0.1:21]
// Spanner slots on the ring
ring_slot_w = 3; // [0:0.1:10]
ring_slot_d = 1.5; // [0:0.1:5]
// 45 deg chamfer on both ends of the ring thread
ring_chamfer = 0.5; // [0:0.1:1.5]

/* [Adjusters] */
// Adjuster screws, through captive nuts in the side bosses
adjuster = "M4"; // [M4:M4 x 0.7, M4x0.5:M4 x 0.5 (fine), M3:M3 x 0.5]
// Angle of each adjuster from the plunger (110: 200 and 340 deg; at 120 the nuts run into the rods)
adjuster_angle = 110; // [100:1:125]
// Steel ball pressed into each pusher tip
ball = "5/32in"; // [5/32in:5/32 in (Ø3.97\, from a 608 bearing), 3/16in:3/16 in (Ø4.76)]
// Pusher diameter (the same pusher at the plunger and both adjusters)
pusher_d = 6; // [4:0.1:10]
// Pusher length: it must stay guided >= 3.5 mm in its bore over the whole stroke
pusher_l = 5; // [3:0.1:12]
// Diametral clearance of the pusher in its bore
pusher_fit = 0.2; // [0:0.05:0.6]
// Ball socket in the pusher tip: diameter = ball + this (0: printed holes come out small, so the ball presses in; or glue it)
ball_fit = 0; // [-0.3:0.05:0.3]
// Fit of the M4 / adjuster nuts in their slots (added to across-flats, across-corners and thickness)
adj_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Plunger] */
// Compression spring outer diameter (it sits in a hole in the back of the pusher)
spring_d = 4; // [2:0.1:6]
// Spring free length: measure yours. The plunger boss is sized from it
spring_free_l = 8; // [3:0.5:30]
// Spring compression with the carrier centered and the cap screw seated (it varies +-travel)
spring_preload = 2; // [0.5:0.1:10]

/* [Post mount] */
// Distance from the optical axis to the base face. Min 21.8 (lower rod set screw nuts 1 from the base; post nut 1.2 from the pocket): the Thorlabs 20.32 does not fit
post_h = 23.5; // [15:0.01:40]
// Distance from the base face to the post nut center
post_nut_depth = 3.5; // [2:0.1:10]
// Stud hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// How far the stud hole continues past the nut (shortened to keep 0.8 mm from the pocket)
post_hole_extra = 1.5; // [0:0.1:5]
// Fit of the M4 post nut in its slot
post_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Rods] */
// Diametral play of the rod in its seat: how far the set screw travels before it locks
rod_play = 0.2; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it)
rod_v_angle = 100; // [60:1:150]
// Fit of the M3 set screw nuts in their slots
rod_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Plate] */
// Corner radius of the outline
corner_r = 2; // [0:0.1:6]
// Outline edge chamfer
edge_chamfer = 0.5; // [0:0.1:2]

/* [Quality] */
$fn = 96;
// Steps of the outline chamfer (5 -> 0.1 mm)
chamfer_steps = 5;
// Center thread segments per turn
thread_fn = 180;
// Center thread samples per pitch along Z
thread_zres = 16;

/* [Hidden] */
eps = 0.01;
T = 10;                     // plate thickness
min_wall = 1.2;             // between cuts, around the nuts
wall = 0.8;                 // stud hole to the pocket, slot floors
nut_end_wall = 1.5;         // boss end wall in front of the adjuster / plunger nuts (carries the screw)
pocket_r_max = 15;          // walls to the rod bores (diagonal) and the post nut
skirt_clear = 0.3;          // skirt to the rods at full travel
skirt_overlap_min = 0.5;    // skirt over the plate face, worst case
ball_clear = 0.3;           // carrier shoulder above the balls to the balls
lip_overlap = 0.5;          // carrier on the lip, worst case
guide_min = 3.5;            // pusher length kept in its bore
stroke_margin = 0.3;        // pusher bore past the pusher at full stroke
ball_inset = 0.4;           // ball center inside the pusher tip face
pusher_floor = 0.8;         // between the ball socket and the spring hole
pusher_chamfer = 0.3;
spring_fit = 0.4;           // spring hole / bore over the spring diameter
backout_min = 1;            // the plunger screw can back out this much with the nut fully engaged
head_gap = 1;               // adjuster screw head to the boss at the innermost position
carrier_chamfer = 0.4;
carrier_back_chamfer = 0.2; // outer edge of the back face (it seats on the lip: lip_r leaves room for it)
boss_round = 1;
rod_screw = "M3";
plunger_screw = "M4";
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
rod_r  = sx * sqrt(2);                            // axis to rod axis (diagonal)
rod_surf = rod_r - rod_d / 2;                     // axis to the rod surface on the diagonal

// pocket, carrier, skirt, lip (note: "What the travel costs")
skirt_r  = floor((rod_surf - travel - skirt_clear) * 10) / 10;
pocket_r = min(pocket_r_max, floor((skirt_r - travel - skirt_overlap_min) * 10) / 10);
carrier_r = pocket_r - travel - carrier_clear;
lip_r    = carrier_r - carrier_back_chamfer - travel - lip_overlap;
overlap_c = skirt_r - pocket_r;                   // skirt over the face, centered
overlap_w = skirt_r - travel - pocket_r;          // worst case

// carrier profile (z: back face on the lip at lip_t)
z_b      = T / 2;                                 // pusher axes
bd       = ball_d(ball);
br       = bd / 2;
tc       = tan(cone_angle);
z_contact = z_b - br * sin(cone_angle);           // ball on the cone: fixed height, whatever the offset
z_sk     = T + skirt_gap;                         // skirt back face
z_ft     = z_sk + skirt_t;                        // carrier front
function cone_r(z) = carrier_r - (max(lip_t, z) - lip_t) * tc;   // below the cone top
r_ct     = cone_r(z_contact);
lens_mode = center == "lens";
threaded = center == "RMS" || center == "custom";
thr_d    = center == "custom" ? custom_thread_d : threaded ? thread_spec_d(center) : 0;
thr_P    = center == "custom" ? custom_thread_pitch : threaded ? thread_spec_pitch(center) : 0;
thr_name = center == "custom" ? str("M", thr_d, " x ", thr_P) : center;

// lens + retaining ring (lib/lens_seat.scad), in seat coordinates: u = 0 at
// the carrier front face, increasing toward the back face (u = Lc)
Lc         = z_ft - lip_t;                        // carrier length
aperture_d = lens_d - 2 * lens_ledge;
ring_d     = ring_thread_d_set > 0 ? ring_thread_d_set : lens_thread_d(lens_d, thread_margin);
ring_P     = ring_thread_pitch;
ring_id    = lens_d - 2 * ring_overlap;
// the printed ring: for the lens seat, or for the custom thread
rr_custom  = center == "custom";
rr_d       = rr_custom ? custom_thread_d : ring_d;
rr_P       = rr_custom ? custom_thread_pitch : ring_P;
rr_id      = !rr_custom ? ring_id : custom_ring_id > 0 ? custom_ring_id : floor((thread_minor_d(rr_d, rr_P) - 3) * 10) / 10;
lens_sg    = lens_sags(lens_shape, lens_edge_t, lens_center_t, lens_flat_down);
u_ledge    = seat_floor;
u_rim      = u_ledge + lens_rim_lift(lens_d, aperture_d, lens_sg[1]);
pilot_gap  = 0.5;                                 // lens face past the bore end
u_thread   = u_rim + lens_edge_t - pilot_gap;
ring_u     = u_rim + lens_ring_rest(lens_d, lens_edge_t, ring_id, lens_sg[0]);
u_needed   = ring_u + lens_play + ring_h;         // ring back face, untightened
ring_entry_chamfer = 0.5;

center_r = threaded ? (thr_d + thread_clearance) / 2 : lens_mode ? (ring_d + ring_thread_clearance) / 2 : center_d / 2;   // the cut, at its largest

// pushers, radial positions along their own axis (carrier coordinates:
// add the carrier offset projected on the axis)
Rb       = r_ct + br * cos(cone_angle);           // ball center
Rf       = Rb + ball_inset;                       // pusher tip face
bore_d   = pusher_d + pusher_fit;
socket_d = bd + ball_fit;
socket_h = br + ball_inset;
spring_hole_d = spring_d + spring_fit;
spring_hole_h = pusher_l - socket_h - pusher_floor;
face_min = Rf - travel;                           // plate coordinates, carrier toward the pusher
back_min = face_min + pusher_l;
back_max = back_min + 2 * travel;
back_c   = Rf + pusher_l;
guide    = back_min - pocket_r;                   // shortest length in the bore
r_be     = back_max + stroke_margin;              // pusher bore end
face_cone_clear = Rf - cone_r(z_b - pusher_d / 2);
// above the balls the carrier widens back to carrier_r along a 45 deg
// shoulder (r = z + k) that keeps ball_clear from the ball (whose center
// sits at Rb, z_b in carrier coordinates whatever the offset): the cone
// ends where it meets the shoulder, the narrowest point of the carrier
k_sh     = Rb - z_b - (br + ball_clear) * sqrt(2);
z_ct     = (carrier_r + lip_t * tc - k_sh) / (1 + tc);   // cone top
r_neck   = z_ct + k_sh;
z_sh     = min(carrier_r - k_sh, z_sk);                  // shoulder top
r_sh     = z_sh + k_sh;

// adjusters: nut right behind the pusher bore, boss end wall in front of it
ap      = adjuster_size(adjuster);
pitch   = adjuster_pitch(adjuster);
A_ANG   = [90 + adjuster_angle, 90 - adjuster_angle + 360];   // 200, 340
a_w     = nut_ac(nut_af(ap)) + adj_nut_clearance;
a_t     = nut_t(ap) + adj_nut_clearance;
a_in    = r_be;
a_out   = a_in + a_t;
a_end   = a_out + nut_end_wall;
// the screw tip pushes the floor of the spring hole if it fits in it, else the back face
a_tip_in = screw_d(ap) < spring_hole_d ? spring_hole_h : 0;
a_len   = screw_len(a_end - (back_min - a_tip_in) + head_gap);
a_gap0  = a_len - (a_end - (back_min - a_tip_in));          // head to boss, innermost
// each adjuster moves the carrier perpendicular to the other one's axis
axes_angle = 360 - 2 * adjuster_angle;            // between the two adjuster axes (140)
per_turn = pitch / sin(axes_angle);
force_adj = 1 / (2 * cos(180 - adjuster_angle));  // adjuster force / spring force

// plunger (90 deg): spring from the pusher hole floor to the cap screw tip
p_w      = nut_ac(nut_af(plunger_screw)) + adj_nut_clearance;
p_t      = nut_t(plunger_screw) + adj_nut_clearance;
seat_c   = back_c - spring_hole_h;                // spring seat, carrier centered
tip_c    = seat_c + spring_free_l - spring_preload;
pl_len   = screw_len(backout_min + p_t + nut_end_wall);
pl_end   = tip_c + pl_len;                        // boss top (screw head seated)
pl_out   = pl_end - nut_end_wall;
pl_in    = pl_out - p_t;
backout  = pl_in - tip_c;
spring_l = [spring_free_l - spring_preload - travel, spring_free_l - spring_preload + travel];

// bosses: nut + min_wall each side
boss_w = ceil((max(a_w, p_w) + 2 * min_wall) * 2) / 2;

W_boss = 2 * max(W / 2, a_end * cos(A_ANG[1]) - boss_w / 2 * sin(A_ANG[1]));   // width over the adjuster bosses

// rods: set screws through captive nuts (lib rod_grub_seat_cut), upper
// rods from the side faces, lower rods from the base face
function rod_u(q) = q[1] > 0 ? [q[0], 0] : [0, -1];
function rod_a(q) = atan2(rod_u(q)[1], rod_u(q)[0]);
function rod_face(q) = q[1] > 0 ? W / 2 - sx : post_h - sx;   // rod axis to the face it enters
g = rod_grub_slot(rod_d, rod_play, rod_screw, rod_nut_clearance);
grub_min = g[1] - rod_nut_clearance / 2 - rod_d / 2;
grub_side = screw_len_fit(grub_min, rod_face([1, 1]) - rod_d / 2, set_screw_lengths());
grub_base = screw_len_fit(grub_min, rod_face([1, -1]) - rod_d / 2, set_screw_lengths());

// post mount
pp_w     = nut_ac(nut_af(post_nut)) + post_nut_clearance;
pp_d     = nut_t(post_nut) + post_nut_clearance;
post_ny  = -post_h + post_nut_depth;
post_top = post_ny + pp_d / 2;                    // slot face toward the axis
post_hole_end = max(post_top, min(post_top + post_hole_extra, -(pocket_r + wall)));
post_in_plate = post_hole_end + post_h;
// smallest post_h: post nut min_wall from the pocket, lower rod nuts and holes 1 from the base
post_h_min = max(pocket_r + min_wall + post_nut_depth + pp_d / 2, sx + g[1] + 1, sx + hole_r + 1);

// ---------------------------------------------------------------------
// Wall checks: every cut as a convex polygon in XY (they all run through
// most of the thickness)
// ---------------------------------------------------------------------
function rot2(p, a) = [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
function rect_at(c, a, u0, u1, hw) = [for (p = [[u0, -hw], [u1, -hw], [u1, hw], [u0, hw]]) c + rot2(p, a)];
function circle_at(c, r) = [for (i = [0:23]) c + r * [cos(15 * i), sin(15 * i)]];
function origin_dist(P) = min([for (i = [0:len(P) - 1]) seg_point_dist([0, 0], P[i], P[(i + 1) % len(P)])]);
// [group, polygon]
ROD_CUTS = [for (q = QUADS) let(c = sx * q, a = rod_a(q), n = str("rod ", q[0] > 0 ? "+X" : "-X", q[1] > 0 ? "+Y" : "-Y")) each [
    [n, circle_at(c, hole_r)],
    [n, rect_at(c, a, g[0], g[1], g[2] / 2)],
    [n, rect_at(c, a, 0, rod_face(q), clearance_d(rod_screw) / 2)]]];
function channel_cuts(n, a, n_in, n_t, n_w, end, cl) = [
    [n, rect_at([0, 0], a, pocket_r, r_be, bore_d / 2)],
    [n, rect_at([0, 0], a, n_in, n_in + n_t, n_w / 2)],
    [n, rect_at([0, 0], a, n_in, end, cl / 2)]];
CHANNEL_CUTS = concat(
    channel_cuts("plunger", 90, pl_in, p_t, p_w, pl_end, clearance_d(plunger_screw)),
    channel_cuts("adjuster 200", A_ANG[0], a_in, a_t, a_w, a_end, clearance_d(ap)),
    channel_cuts("adjuster 340", A_ANG[1], a_in, a_t, a_w, a_end, clearance_d(ap)));
POST_NUT = ["post", rect_at([0, post_ny], 90, -pp_d / 2, pp_d / 2, pp_w / 2)];
POST_CUTS = [POST_NUT, ["post", rect_at([0, 0], -90, -post_hole_end, post_h, post_hole_d / 2)]];
CUTS = concat(ROD_CUTS, CHANNEL_CUTS, POST_CUTS);
WALLS = [for (i = [0:len(CUTS) - 1], j = [0:len(CUTS) - 1]) if (i < j && CUTS[i][0] != CUTS[j][0])
    [convex_dist(CUTS[i][1], CUTS[j][1]), str(CUTS[i][0], " - ", CUTS[j][0])]];
function worst(L) = [for (w = L) if (w[0] == min([for (v = L) v[0]])) w][0];
w_cut = worst(WALLS);
// rods and post nut to the pocket (the channels open into it; the stud hole stops `wall` short of it)
w_pocket = worst([for (c = concat(ROD_CUTS, [POST_NUT])) [origin_dist(c[1]) - pocket_r, c[0]]]);
wall_post_pocket = -post_top - pocket_r;
wall_rod_nut_side = W / 2 - (sx + g[1]);
wall_rod_nut_base = post_h - (sx + g[1]);
wall_rod_base     = post_h - sx - hole_r;
wall_nut_floor = min(z_b - (nut_af(ap) + adj_nut_clearance) / 2, z_b - (nut_af(plunger_screw) + adj_nut_clearance) / 2);
wall_center   = r_neck - center_r;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(str(standard) == "30mm", "Only the 30mm standard for now");
assert(overlap_w >= skirt_overlap_min - eps, str("The skirt overlaps the plate face only ", fmt2(overlap_w), " mm with the carrier at full travel toward a diagonal (needs ", skirt_overlap_min, "): reduce travel"));
assert(lip_r > 0 && carrier_r - carrier_back_chamfer - travel - lip_r >= lip_overlap - eps, "The carrier does not stay on the lip: reduce travel");
assert(post_h >= post_h_min - eps, str("post_h ", post_h, " is too small: the post nut comes ", fmt2(wall_post_pocket), " mm from the pocket (needs ", min_wall, "), the lower rod nuts ",
                                       fmt2(wall_rod_nut_base), " from the base (needs 1). Smallest post_h ", fmt2(post_h_min), " (the Thorlabs 20.32 does not fit this plate)"));
assert(w_pocket[0] >= min_wall, str("The pocket comes ", fmt2(w_pocket[0]), " mm from ", w_pocket[1], " (needs ", min_wall, "): reduce travel or increase post_h"));
assert(post_hole_end >= post_top, "The post stud hole does not go through the nut: increase post_h");
assert(post_nut_depth - pp_d / 2 >= wall, "The post nut is too close to the base face: increase post_nut_depth");
assert(w_cut[0] >= min_wall, str("Wall ", w_cut[1], " is ", fmt2(w_cut[0]), " mm (needs ", min_wall, "): change adjuster_angle or pusher_l"));
assert(wall_rod_nut_side >= 1, "The rod set screw nuts come too close to the side faces");
assert(grub_side != undef && grub_base != undef, str("No stock ", rod_screw, " set screw fits the rods (", fmt1(grub_min), " to ", fmt1(rod_face([1, 1]) - rod_d / 2), " / ", fmt1(rod_face([1, -1]) - rod_d / 2), " mm): change post_h"));
assert(guide >= guide_min - eps, str("The pushers stay only ", fmt2(guide), " mm in their bores at the innermost position (needs ", guide_min, "): increase pusher_l to ", fmt1(pusher_l + guide_min - guide)));
assert(z_ct < z_sk && r_neck < r_sh + eps, "The carrier shoulder over the balls does not fit: reduce cone_angle or lip_t");
assert(z_contact >= lip_t + 0.5 && z_ct - z_contact >= 0.5, str("The balls touch the cone too close to its end (contact at z ", fmt2(z_contact), ", cone ", fmt2(lip_t), " to ", fmt2(z_ct), "): reduce lip_t or cone_angle"));
assert(face_cone_clear >= 0.3, str("The pusher tip comes ", fmt2(face_cone_clear), " mm from the cone: reduce cone_angle or use a larger ball"));
assert(z_b - bore_d / 2 >= lip_t && T - (z_b + bore_d / 2) >= 1, "The pusher bores do not fit between the lip and the front face: reduce pusher_d or lip_t");
assert(spring_hole_h >= 1, str("The pusher is too short for the ball socket and the spring hole (", fmt2(spring_hole_h), " mm deep): increase pusher_l"));
assert(threaded || lens_mode || wall_center >= min_wall, str("The center bore leaves ", fmt2(wall_center), " mm of carrier wall at the front (needs ", min_wall, "): reduce center_d (max ", fmt1(2 * (r_neck - min_wall)), ")"));
assert(!threaded || wall_center >= min_wall, str("The ", thr_name, " thread leaves ", fmt2(wall_center), " mm of carrier wall at the neck (needs ", min_wall, "): reduce travel, the thread diameter or thread_clearance"));
assert(!threaded || thread_z_clearance <= thr_P / 2 + 1e-9, str("thread_z_clearance is larger than half the pitch (", fmt2(thr_P / 2), ")"));
assert(!lens_mode || wall_center >= min_wall, str("The ring thread M", ring_d, " leaves ", fmt2(wall_center), " mm of carrier wall at the neck (needs ", min_wall, "): use a smaller lens, thread_margin or ring_thread_d_set (largest thread about M",
                                                  floor(2 * (r_neck - min_wall) - ring_thread_clearance), ")"));
assert(!lens_mode || thread_minor_d(ring_d, ring_P) > lens_d + lens_fit + 1, str("The lens does not fit through the ring thread: the minor diameter (", fmt2(thread_minor_d(ring_d, ring_P)), ") must exceed lens_d + lens_fit + 1. Increase thread_margin or ring_thread_d_set"));
assert(!lens_mode || u_needed <= Lc + eps, str("The lens and the ring do not fit in the carrier (", fmt2(u_needed), " mm needed, ", fmt2(Lc), " long): the ring would stick out of the back face onto the lip. Reduce seat_floor, ring_h or lens_play"));
assert(!lens_mode || lens_edge_t - pilot_gap >= 0.5, "The lens edge is too thin for the centering bore (needs lens_edge_t >= 1)");
assert(!lens_mode || ring_id < lens_d - 0.5, "The ring does not overlap the lens: increase ring_overlap");
assert(!lens_mode || aperture_d > 0, "The ledge closes the aperture: reduce lens_ledge");
assert(!lens_mode || ring_thread_z_clearance <= ring_P / 2 + 1e-9, str("ring_thread_z_clearance is larger than half the pitch (", ring_P / 2, ")"));
assert(!lens_mode || 2 * ring_chamfer < ring_h, "ring_chamfer is too large for ring_h");
if (lens_mode) lens_shape_check(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg);
assert(!(rr_custom && part == "ring") || thread_minor_d(rr_d, rr_P) - ring_thread_clearance - rr_id >= 2, str("The custom ring is too thin under its thread: custom_ring_id at most ",
                                                                         fmt1(thread_minor_d(rr_d, rr_P) - ring_thread_clearance - 2)));
assert(!(rr_custom && part == "ring") || ring_thread_z_clearance <= rr_P + 1e-9, str("ring_thread_z_clearance is larger than the custom pitch (", rr_P, ")"));
assert(tip_c >= r_be, str("The plunger spring is too short: the cap screw would reach the pusher. spring_free_l - spring_preload must be at least ", fmt1(r_be - seat_c)));
assert(spring_preload > travel, str("spring_preload must exceed travel (", travel, "): the spring must push the carrier at both ends of the travel"));
assert(pl_end >= W / 2 + 1, str("The plunger spring is too short for the plate: use a longer spring (spring_free_l - spring_preload at least ", fmt1(W / 2 + 1 - pl_len - seat_c), ")"));
assert(wall_nut_floor >= 0.6, "The plate is too thin for the adjuster nuts");
assert(a_len != undef && pl_len != undef, "No stock screw for the adjusters or the plunger");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
offset_in = norm(show_offset) > travel ? show_offset * travel / norm(show_offset) : show_offset;
if (part == "assembly" && norm(show_offset) > travel + eps) echo(str("Note: show_offset is clamped to the travel (", travel, " mm)"));
if (center == "bore" && 2 * lip_r < center_d) echo(str("Note: the lip (Ø", fmt1(2 * lip_r), ") is smaller than the center bore: it reduces the aperture at the back"));
echo(str(standard, " XY plate ", W, " x ", fmt1(post_h + pl_end), " x ", T, " (", fmt1(W_boss), " over the adjuster bosses), travel +-", travel, ": pocket Ø", fmt1(2 * pocket_r),
         ", carrier Ø", fmt1(2 * carrier_r), ", skirt Ø", fmt1(2 * skirt_r), " (overlap ", fmt2(overlap_c), " centered, ", fmt2(overlap_w), " worst), lip Ø", fmt1(2 * lip_r), " x ", lip_t,
         ", cone ", cone_angle, " deg (neck Ø", fmt1(2 * r_neck), "), center ",
         threaded ? str(thr_name, " thread (Ø", fmt2(thr_d), " x ", fmt2(thr_P), ", clearance ", thread_clearance, " radial + ", thread_z_clearance, " axial, ", fmt2(Lc), " long; the shoulder of the optic on the skirt face)")
         : lens_mode ? str("lens Ø", lens_d, " x ", lens_edge_t, " (edge) in a centering bore Ø", fmt2(lens_d + lens_fit), " on a ledge ", seat_floor, " from the front face, aperture Ø", fmt2(aperture_d),
                           "; ring thread M", ring_d, " x ", ring_P, " from the back face (", fmt2(Lc - u_thread), " long), ring ", ring_h, " high, ID Ø", fmt2(ring_id), ", its back face ", fmt2(Lc - u_needed), " inside the carrier before tightening")
         : str("Ø", center_d)));
if (lens_mode && lens_shape != "disk") echo(lens_shape_txt(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg, ring_u - u_rim));
echo(str("Wall around the center at the neck (Ø", fmt1(2 * r_neck), "): ", fmt2(wall_center), lens_mode ? str("; largest ring thread about M", floor(2 * (r_neck - min_wall) - ring_thread_clearance)) : ""));
if (rr_custom) echo(str("Ring for the custom thread (part = ring): M", rr_d, " x ", rr_P, ", ", ring_h, " high, ID Ø", fmt1(rr_id), "; the thread is ", fmt2(Lc), " long (e.g. two rings and a disc up to ", fmt2(Lc - 2 * ring_h), " thick between them)"));
echo(str("Adjusters ", adjuster, " at ", A_ANG[0], " / ", A_ANG[1], " deg: ", fmt2(per_turn), " mm per turn (each moves the carrier across the other's axis), each carries ", fmt2(force_adj),
         " x the spring force. Screws: 2x ", ap, " x ", a_len, " (thumbscrew or cap screw; head ", fmt1(a_gap0), " to ", fmt1(a_gap0 + 2 * travel), " mm off the boss) + ", ap, " nut"));
echo(str("Pushers: 3x Ø", pusher_d, " x ", pusher_l, " in Ø", fmt2(bore_d), " bores, guided ", fmt2(guide), " to ", pusher_l, " mm; ball ", ball, " (Ø", fmt2(bd), ") pressed in the tip; spring hole Ø", fmt1(spring_hole_d), " x ", fmt2(spring_hole_h),
         a_tip_in > 0 ? " (the adjuster screw tips push its floor)" : ""));
echo(str("Plunger: spring Ø", spring_d, " x ", spring_free_l, " free, ", fmt1(spring_l[0]), " to ", fmt1(spring_l[1]), " long over the travel (compression ", fmt1(spring_preload - travel), " to ", fmt1(spring_preload + travel),
         ") with the ", plunger_screw, " x ", pl_len, " cap screw seated; back it out up to ", fmt1(backout), " for less preload. Boss ", fmt1(pl_end - W / 2), " above the plate"));
echo(str("Rods Ø", rod_d, " at ", s, " in ", rod_v_angle, " deg V seats: 2x ", rod_screw, " x ", grub_side, " set screw from the side faces (upper rods), 2x ", rod_screw, " x ", grub_base,
         " from the base face (lower rods), + 4 nuts. Post: M4 nut ", post_nut_depth, " from the base (", post_h, " below the axis), M4 stud up to ", fmt1(post_in_plate), " mm into the plate (stops ",
         fmt2(-post_hole_end - pocket_r), " short of the pocket)"));
echo(str("Walls: ", w_cut[1], " ", fmt2(w_cut[0]), ", pocket to ", w_pocket[1], " ", fmt2(w_pocket[0]), ", post nut to the pocket ", fmt2(wall_post_pocket), ", lower rod nuts to the base ", fmt2(wall_rod_nut_base),
         "; skirt to the rods at full travel ", fmt2(rod_surf - skirt_r - travel), ", carrier front wall ", fmt2(wall_center), ", pusher tip to the cone ", fmt2(face_cone_clear), ", ball contact z ", fmt2(z_contact), " (cone ", fmt2(lip_t), " to ", fmt2(z_ct), ")"));

// ---------------------------------------------------------------------
// Plate
// ---------------------------------------------------------------------
// boss along the direction a, from the pocket to r_end
module boss2d(a, r_end) {
    rotate(a) offset(r = boss_round) offset(delta = -boss_round) translate([pocket_r, -boss_w / 2]) square([r_end - pocket_r, boss_w]);
}

module plate2d() {
    closing2d(boss_round) union() {
        offset(r = corner_r) offset(delta = -corner_r) translate([-W / 2, -post_h]) square([W, W / 2 + post_h]);
        boss2d(90, pl_end);
        for (a = A_ANG) boss2d(a, a_end);
    }
}

// pusher channel along +X (rotated into place): pusher bore, spring bore
// (plunger), captive nut open on the front face, screw hole to the boss end
module channel(n_in, size, end, spring) {
    translate([pocket_r - 1, 0, z_b]) rotate([0, 90, 0]) cylinder(d = bore_d, h = r_be - pocket_r + 1, $fn = 48);
    if (spring) translate([r_be - eps, 0, z_b]) rotate([0, 90, 0]) cylinder(d = spring_hole_d, h = n_in - r_be + 2 * eps, $fn = 32);
    nc = n_in + (nut_t(size) + adj_nut_clearance) / 2;
    translate([nc, 0, z_b]) rotate([0, 90, 0]) cylinder(d = clearance_d(size), h = end - nc + 1, $fn = 32);
    captive_nut_slot_flat([nc, 0, z_b], "x", nut_af(size), nut_t(size), T, adj_nut_clearance);
}

module plate() {
    render(convexity = 6) difference() {
        chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) plate2d();
        // pocket, open to the front, on the back lip
        translate([0, 0, lip_t]) cylinder(r = pocket_r, h = T, $fn = 180);
        translate([0, 0, -1]) cylinder(r = lip_r, h = T + 2, $fn = 180);
        // rods: V seat, set screw, captive nut open on the front face
        for (q = QUADS) translate(sx * q) rotate(rod_a(q) - 90)
            rod_grub_seat_cut(rod_d, rod_v_angle, rod_play, rod_screw, rod_nut_clearance, -1, T, T / 2, T, rod_face(q) + 1);
        // plunger and adjusters
        rotate(90) channel(pl_in, plunger_screw, pl_end, true);
        for (a = A_ANG) rotate(a) channel(a_in, ap, a_end, false);
        // post: stud hole and captive nut
        translate([0, -post_h - 1, T / 2]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_in_plate + 1, $fn = 48);
        captive_nut_slot_flat([0, post_ny, T / 2], "y", nut_af(post_nut), nut_t(post_nut), T, post_nut_clearance);
    }
}

// ---------------------------------------------------------------------
// Carrier and pusher
// ---------------------------------------------------------------------
// (r, z) profile: back face on the lip, cone, 45 deg shoulder over the balls, skirt, center bore;
// or solid, and the center thread cut through it with its entry chamfers
module carrier() {
    c = carrier_chamfer;
    ci = !threaded && center_d > 0 ? center_r : 0;
    cc = ci > 0 ? c : 0;
    module body() {
        rotate_extrude($fn = 180) polygon([
            [ci + cc, lip_t], [carrier_r - carrier_back_chamfer, lip_t], [cone_r(lip_t + carrier_back_chamfer), lip_t + carrier_back_chamfer], [r_neck, z_ct], each (z_sh < z_sk - eps ? [[r_sh, z_sh], [r_sh, z_sk]] : [[r_sh, z_sk]]), [skirt_r, z_sk],
            [skirt_r, z_ft - c], [skirt_r - c, z_ft], [ci + cc, z_ft], [ci, z_ft - cc], [ci, lip_t + cc]]);
    }
    if (!threaded && !lens_mode) render(convexity = 4) body();
    else render(convexity = 6) difference() {
        body();
        if (threaded) {
            translate([0, 0, lip_t - 0.5]) internal_thread_cutter(thr_d, thr_P, Lc + 1, thread_clearance, thread_fn, thread_zres, thread_z_clearance);
            if (thread_chamfer > 0) for (z = [lip_t, z_ft]) translate([0, 0, z]) mirror([0, 0, z > lip_t ? 1 : 0])
                translate([0, 0, -eps]) cylinder(r1 = center_r + thread_chamfer + eps, r2 = center_r - eps, h = thread_chamfer + eps, $fn = 96);
        } else seat_frame() lens_seat_cut();
    }
}

// Seat coordinates (u from the front face toward the back) to carrier
// coordinates: a rotation, not mirror(), which would turn the ring thread
// left-handed
module seat_frame() { translate([0, 0, z_ft]) rotate([180, 0, 0]) children(); }

// lens seat at the front (its floor prints on the bed, the ledge faces up),
// ring thread from the ledge to the back face
module lens_seat_cut() {
    lens_pilot_cut(lens_d, aperture_d, u_ledge, u_thread, Lc, lens_fit, ring_d, ring_P, ring_thread_clearance, ring_thread_z_clearance / 2,
                   fn = thread_fn, zres = thread_zres, entry_chamfer = ring_entry_chamfer);
}

// the ring for the lens seat, or with center = custom for the custom thread
// (its clearances add to the carrier's thread_clearance / thread_z_clearance)
module xy_ring() {
    retaining_ring(rr_d, rr_P, ring_h, rr_id, ring_thread_clearance, ring_thread_z_clearance / 2, ring_chamfer, ring_slot_w, ring_slot_d, thread_fn, thread_zres);
}

// along +Z: back face (spring hole) at z = 0, tip (ball socket) at z = pusher_l
module pusher() {
    c = pusher_chamfer;
    render(convexity = 4) difference() {
        hull() {
            cylinder(d = pusher_d - 2 * c, h = pusher_l, $fn = 48);
            translate([0, 0, c]) cylinder(d = pusher_d, h = pusher_l - 2 * c, $fn = 48);
        }
        translate([0, 0, pusher_l - socket_h]) cylinder(d = socket_d, h = socket_h + 1, $fn = 32);
        translate([0, 0, -1]) cylinder(d = spring_hole_d, h = spring_hole_h + 1, $fn = 32);
    }
}

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
// ball center along the axis at angle a, carrier at offset o
function ball_pos(a, o) = let(d = [cos(a), sin(a)], e = [-sin(a), cos(a)]) o * d + sqrt(Rb * Rb - pow(o * e, 2));

module cut() {
    if (section == "plunger") half_section(true) children();
    else if (section == "adjuster") intersection() { children(); rotate(A_ANG[1]) translate([-500, 0, -500]) cube(1000); }
    else children();
}

// the section of cut(), for children drawn in the frame of a channel at angle a
module cut_local(a) { rotate(-a) cut() rotate(a) children(); }

// pusher, ball and screw of one channel, along +X
module channel_parts(a, len, tip_in, spring) {
    rb = ball_pos(a, offset_in);
    face = rb + ball_inset;
    tip = face + pusher_l - spring_hole_h;        // spring hole floor
    color("Orange") cut_local(a) translate([face + pusher_l, 0, z_b]) rotate([0, -90, 0]) pusher();
    color("Silver") cut_local(a) translate([rb, 0, z_b]) sphere(d = bd, $fn = 32);
    // screw from its tip outward, and its head
    t0 = spring ? tip_c : face + pusher_l - tip_in;
    color("DimGray") cut_local(a) translate([t0, 0, z_b]) rotate([0, 90, 0]) {
        cylinder(d = screw_d(spring ? plunger_screw : ap), h = len, $fn = 24);
        translate([0, 0, len]) cylinder(d = spring ? 7 : 9, h = spring ? 4 : 3, $fn = spring ? 32 : 6);
    }
    if (spring) %cut_local(a) translate([tip, 0, z_b]) rotate([0, 90, 0]) difference() {
        cylinder(d = spring_d, h = tip_c - tip, $fn = 24);
        translate([0, 0, -1]) cylinder(d = spring_d - 1, h = tip_c - tip + 2, $fn = 24);
    }
}

module assembly() {
    color("SteelBlue") cut() plate();
    color("Goldenrod") cut() translate(offset_in) carrier();
    if (lens_mode) {
        color("DarkOrange") cut() translate(offset_in) seat_frame() ring_screwed(ring_u, u_thread, ring_P) xy_ring();
        color("PaleTurquoise", 0.8) cut() translate(offset_in) seat_frame() translate([0, 0, u_rim]) lens_solid(lens_d, lens_edge_t, lens_sg);
    }
    rotate(90) channel_parts(90, pl_len, 0, true);
    for (a = A_ANG) rotate(a) channel_parts(a, a_len, a_tip_in, false);
    // ghost rods and set screws
    for (q = QUADS) %cut() translate(concat(sx * q, -20)) cylinder(d = rod_d, h = T + 40, $fn = 32);
    for (q = QUADS) %cut() translate(sx * q) rotate(rod_a(q)) translate([rod_d / 2, 0, T / 2]) rotate([0, 90, 0])
        cylinder(d = 3, h = q[1] > 0 ? grub_side : grub_base, $fn = 16);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
module plate_dims(z) {
    xl = -W / 2 - 4;
    dim_linear([-W / 2, -post_h - 4], [W / 2, -post_h - 4], fmt1(W), dim_size, z);
    dim_linear([xl, 0], [xl, -post_h], fmt2(post_h), dim_size, z);
    dim_linear([xl, 0], [xl, pl_end], fmt1(pl_end), dim_size, z);
    dim_linear([-pocket_r, 0], [pocket_r, 0], str("Ø", fmt1(2 * pocket_r)), dim_size, z);
    note_block([str(standard, " XY plate, travel ±", travel),
                str("Pocket Ø", fmt1(2 * pocket_r), ", lip Ø", fmt1(2 * lip_r), " x ", lip_t),
                str("Carrier Ø", fmt1(2 * carrier_r), ", skirt Ø", fmt1(2 * skirt_r)),
                str("Skirt overlap ", fmt2(overlap_c), " / ", fmt2(overlap_w), " worst"),
                str(adjuster, ": ", fmt2(per_turn), " mm/turn, 2x ", ap, " x ", a_len),
                str("Spring Ø", spring_d, " x ", spring_free_l, ": ", fmt1(spring_l[0]), "-", fmt1(spring_l[1]), " long"),
                str("Post M4 nut, axis ", fmt2(post_h), " above the base")],
               [a_end + 4, pl_end], dim_size, z);
    dim_vertical([W / 2 + 2, -post_h - 1], T, fmt1(T), dim_size);
}
module carrier_dims(z) {
    dim_linear([-carrier_r, 0], [carrier_r, 0], str("Ø", fmt1(2 * carrier_r)), dim_size, z);
    dim_linear([-skirt_r, -skirt_r - 3], [skirt_r, -skirt_r - 3], str("skirt Ø", fmt1(2 * skirt_r)), dim_size, z);
    note_block([str("Carrier Ø", fmt1(2 * carrier_r), ", cone ", cone_angle, " deg, center ",
                    threaded ? str(thr_name, " thread") : lens_mode ? str("lens Ø", lens_d, ", ring M", ring_d, "x", ring_P) : str("Ø", center_d)),
                "Skirt down on the bed: no supports", "Back face on top: ironing"],
               [skirt_r + 4, skirt_r], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "plate") {
    plate();
    if (show_dims) %plate_dims(T + 0.5);
} else if (part == "carrier") {
    // flipped with a rotation, not mirror(): a mirror turns the right-hand thread into a left-hand one
    translate([0, 0, z_ft]) rotate([180, 0, 0]) carrier();
    if (show_dims) %carrier_dims(z_ft - lip_t + 0.5);
} else if (part == "pusher") {
    pusher();
    if (show_dims) %note_block([str("Pusher Ø", pusher_d, " x ", pusher_l, ": print 3, back face down"), str("Press a Ø", fmt2(bd), " ball into the tip")], [pusher_d, pusher_d], dim_size / 2, pusher_l + 0.5);
} else if (part == "ring") {
    xy_ring();
    if (show_dims) %note_block([str("Ring M", rr_d, "x", rr_P, ", height ", ring_h, ", ID Ø", fmt1(rr_id), center == "custom" ? " (custom thread)" : ""),
                               str("Clearance ", fmt2(ring_thread_clearance), " radial + ", fmt2(ring_thread_z_clearance), " axial"), "Slots up; it goes in from the back face"],
                              [ring_d / 2 + 4, ring_d / 2], dim_size / 2, ring_h + 0.5);
} else {
    assembly();
    if (show_dims && section == "none") %plate_dims(z_ft + 0.5);
}
