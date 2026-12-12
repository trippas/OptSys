// =====================================================================
//  OptSys - small lens cage plate (16 / 30 mm)
//
//  Lens plate for the small cage standards: 30 mm (Ø6 rods at 30) and
//  16 mm (Ø4 rods at 16), rod spacing and rods Thorlabs compatible, plate
//  sizes OptSys (44 / 28: a captive M3 nut does not fit in a Thorlabs-size
//  plate). Design note: docs/design/lens_cage_plate_small.md.
//
//  Lens: centered in a close bore on a flat ledge and held by a printed
//  retaining ring; the ring thread is derived from the lens
//  (lib/lens_seat.scad). No SM thread, no bellows recess, magnets, quick
//  mounts or compliant clamps (those live in lens_cage_plate).
//  optic = cylinder (30 mm only): in place of the lens, a through bore for
//  a round bar (Ø25 LED heatsink) with three flexure pads that hold it by
//  friction. Design note: docs/design/lens_cage_plate_cylinder.md.
//
//  Rods: each rod sits in a closed V seat and an M3 set screw (grub)
//  through a captive nut pushes it into the V, entering from the side
//  face, flush. Straight (0 deg) or diagonal (45 deg, 30 mm only). All
//  four rods locked, or two diagonal ones (the other two only guide).
//  lower_rods = snap (30 mm only): the lower seats open at the bottom, a V
//  roof above the rod and lips below it, so the plate snaps down onto a
//  cage that has only its two lower rods; a slot leaves each seat between
//  the lip and the V and runs up beside it, so the outer jaw hangs from
//  well above the rod and flexes (as on Thorlabs CP45); the jaw's seat is
//  snap_grip smaller than the rod, so it stays bent and squeezes the rod
//  against the inner side. The upper rods go in later and both get set
//  screws. Design note: docs/design/lens_cage_plate_snap.md.
//
//  Post: captive M4 nut at the bottom, 3.5 mm (16 mm: 3.0) from the base face, for an
//  M4 stud. post_h below half the plate cuts the base flat.
//
//  Printed flat in a single material (PLA / PETG), z = 0 face on the bed.
//
//  Coordinates: optical axis = Z through the origin, plate from z = 0
//  (back: lens seat) to z = T (front: ring thread; the nut slots open on
//  it). Rods at (+-s/2, +-s/2), base face at y = -post_h.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "plate"; // [plate:Plate, ring:Retaining ring, assembly:Assembly (view)]
// Show the ghost rods and set screws in the assembly
show_rods = true;
// Assembly cut in half through the optical axis (plane x = 0): shows the lens on its seat, the retaining ring thread fit and the post nut
section = false;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad): rods and rod spacing Thorlabs compatible, OptSys plate size
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30, 44 x 44 plate (46 at 45 deg), 1 in lens, 16mm:16 mm - Ø4 rods at 16, 28 x 28 plate, 1/2 in lens]

/* [Optic] */
// lens: lens seat and retaining ring. cylinder (30 mm only): through bore with three flexure pads for a round bar, e.g. a Ø25 LED heatsink; it slides in by hand and is held by friction (docs/design/lens_cage_plate_cylinder.md)
optic = "lens"; // [lens:Lens and retaining ring, cylinder:Cylinder (LED heatsink bar; 30 mm only)]

/* [Lens and retaining ring] */
// Lens diameter, measured: aperture, centering bore, ring thread and ring are derived from it (0 = from standard: 25.4 / 12.7)
lens_d_set = 0; // [0:0.05:40]
// Lens edge thickness, measured at the rim (sets the thread length; the plate grows past its thickness if needed)
lens_edge_t = 3; // [0.5:0.05:20]
// Lens shape: sets where the ring rests (on the curved face of a convex lens, inside the rim) and the lens drawn in the assembly / section. Bi- lenses: equal radii on both faces. Meniscus: use disk
lens_shape = "disk"; // [disk:Disk (edge thickness only), biconvex:Biconvex, planoconvex:Plano-convex, biconcave:Biconcave, planoconcave:Plano-concave]
// Lens center thickness, measured on the axis (curved shapes)
lens_center_t = 5; // [0.3:0.05:30]
// Plano lenses: flat face down on the seat (otherwise the flat face is up, under the ring)
lens_flat_down = true;
// Diametral clearance of the centering bore around the lens rim: this alone centers the lens (the ring thread only pushes along Z). Glass does not give: calibrate it to your printer
lens_fit = 0.2; // [0:0.05:1]
// Radial width of the flat ledge the lens rests on (aperture = lens_d - 2x)
lens_ledge = 1.5; // [0.2:0.1:5]
// Thickness of the floor under the ledge (back face to ledge)
seat_floor = 2; // [0.8:0.1:6]
// Axial room left between the lens and the ring before tightening
lens_play = 0.5; // [0:0.1:3]
// Minimum radial margin between lens and nominal ring thread diameter, rounded up to the next whole mm (0 = from standard: 2 -> M30 on 30 mm, 1.5 -> M16 on 16 mm)
thread_margin_set = 0; // [0:0.1:5]
// Manual nominal ring thread diameter (0 = automatic)
ring_thread_d_set = 0; // [0:0.5:40]
// Ring thread pitch (0 = from standard: 1.5 on 30 mm, 1 on 16 mm)
ring_thread_pitch_set = 0; // [0:0.05:3]
// Diametral thread clearance (radial play, split between plate and ring)
ring_thread_clearance = 0.2; // [0:0.05:1]
// Axial thread clearance (split between plate and ring). Max = pitch / 2
ring_thread_z_clearance = 0.25; // [0:0.05:1.5]
// Ring height
ring_h = 3; // [1:0.1:10]
// Radial overlap of the ring on the lens edge (inner diameter = lens_d - 2x)
ring_overlap = 2; // [0.5:0.1:10]
// Spanner slots on the ring
ring_slot_w = 3; // [0:0.1:10]
ring_slot_d = 1.5; // [0:0.1:5]
// 45 deg chamfer on both ends of the ring thread
ring_chamfer = 0.5; // [0:0.1:1.5]

/* [Cylinder (optic = cylinder)] */
// Bar diameter, measured
cyl_d = 25; // [10:0.05:30]
// Diametral clearance of the bore away from the pads' contact lands
cyl_clearance = 0.4; // [0:0.05:1.5]
// Grip: how far each pad's contact land stands inside the bar's surface (radial). More = tighter (about 25 N/mm per pad with the defaults)
cyl_grip = 0.5; // [0.05:0.05:1]
// Thickness of the flexure pads (bore to relief slot). Thinner = softer (stiffness goes with the cube)
pad_t = 2.0; // [1:0.1:3]
// Angular length of each pad, root to free tip. Longer = softer
pad_arc = 60; // [35:5:90]

/* [Rod clamp] */
// all: an M3 set screw on each rod (stiff). diagonal: screws on two opposite rods; the other two sit in their V with rod_play and only guide, so the plate never binds on rods that are not quite parallel
rod_lock = "all"; // [all:All four rods, diagonal:Two diagonal rods]
// screw: the lower rods as the upper ones. snap (30 mm only): the lower seats open at the bottom and snap down onto the rods from above, without screws, so the plate drops onto a cage that has only its two lower rods; both upper rods get set screws (rod_lock does not apply)
lower_rods = "screw"; // [screw:Set screws (as the upper rods), snap:Snap in from above (30 mm only)]
// 0: screw horizontal at the rod height, from the side face. 45: screw enters the side face away from the corner and pushes the rod diagonally toward the top / bottom face (30 mm only)
rod_screw_angle = 0; // [0:0 deg - horizontal, 45:45 deg - diagonal (30 mm only)]
// Diametral play of the rod in its seat: how far the screw travels before it locks, and how loosely an unlocked rod guides
rod_play = 0.1; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it)
rod_v_angle = 100; // [60:1:150]
// Wall between the nut and the side face: the only wall that carries the screw load (the nut slot is open toward the rod). Not below 1
nut_wall = 1.2; // [1:0.1:3]
// Fit of the M3 set screw nuts in their slots: clearance added to across-flats, across-corners and thickness. Lower it if the nuts are loose (0.1, 0.05), raise it if they don't go in
rod_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Snap seats (lower_rods = snap)] */
// Diametral clearance of the round seat under the rod (the V roof above has none: the plate's weight seats the rod in it)
seat_clearance = 0.1; // [0.05:0.05:0.5]
// Grip: how far the outer jaw's half of the seat stands inside the rod's surface (radial). The jaw stays bent by this much and squeezes the rod against the inner side. 0 = no grip, the plate only rests on the rods (about 50 N/mm of jaw with the defaults)
snap_grip = 0.15; // [0:0.05:0.5]
// Depth of the lip tips below the rod center: sets the snap (mouth = 2 * sqrt(r^2 - lip_h^2))
lip_h = 1.0; // [0.1:0.1:2.5]
// 45 deg lead-in chamfer under the mouth: the channel below is this much wider than the mouth on each side
lip_chamfer = 0.4; // [0:0.05:1.5]
// Width of the flexing jaw: from the relief slot to the side face. Thinner = softer snap
jaw_w = 2.2; // [1:0.1:4]
// Top of the relief slot above the rod center: higher = longer, softer jaw
flex_h = 9; // [3:0.5:14]

/* [Post mount] */
// Captive M4 nut at the bottom, for an M4 stud into a post
post_mount = true;
// Distance from the optical axis to the base face (0 = half the standard plate: 22 / 14; the 46 mm plate at 45 deg is cut flat to 22). Smaller cuts the bottom of the plate flat (min. ~21.3 on 30 mm)
post_h = 0; // [0:0.01:30]
// Distance from the base face to the nut center (0 = from standard: 3.5 on 30 mm, 3.0 on 16 mm)
post_nut_depth_set = 0; // [0:0.1:10]
// Stud hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// Fit of the M4 post nut in its slot: clearance added to across-flats, across-corners and thickness. Lower it if the nut is loose (0.1, 0.05), raise it if it doesn't go in
post_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Plate] */
// Plate width (0 = from standard: 44 / 28; grows to fit the nuts, 46 at 45 deg)
plate_w_set = 0; // [0:0.5:80]
// Plate thickness (0 = 10; the plate grows for a thick lens)
plate_t_set = 0; // [0:0.5:30]
// Corner radius of the outline
corner_r = 2; // [0:0.1:6]
// Outline edge chamfer (0 = none)
edge_chamfer = 0.5; // [0:0.1:2]

/* [Quality] */
$fn = 96;
// Thread segments per turn
thread_fn = 180;
// Thread samples per pitch along Z
thread_zres = 16;
// Steps of the outline chamfer (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
wall = 0.8;                 // minimum wall between cuts and to the faces
post_thread_wall = 1;       // post nut to the ring thread
rod_gap = 0.2;              // nut slot face outside the rod surface
sliver = 0.6;               // thinner material between nut slot and rod hole is cut away
rod_screw = "M3";           // set screws on both standards
post_nut = "M4";
is16 = str(standard) == "16mm";
ang  = str(rod_screw_angle) == "45" ? 45 : 0;
snap = lower_rods == "snap";
flex_slot_w = 0.8;          // relief slot beside a snap seat
flex_leg_y  = 0.6;          // where it leaves the seat: above the lip, below the outer V flank
base_flare  = 0.5;          // 45 deg flare of a snap channel at the base face
cyl = optic == "cylinder";
pad_slot_w  = 1.0;          // relief slot behind a cylinder pad
pad_tip_gap = 0.5;          // pad's free tip to its contact land
pad_land    = 3;            // length of a pad's contact land (along the bore)
PAD_ANGLES  = [90, 210, 330];   // pads; the bottom (post nut) stays solid

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s     = cage_rod_spacing(standard);
sx    = s / 2;                                    // rod axis x and y
rod_d = cage_rod_d(standard);
T0    = plate_t_set > 0 ? plate_t_set : 10;
hole_c = rod_play / 2;                            // radial play on the screw side
hole_r = rod_d / 2 + hole_c;
rod_r  = sx * sqrt(2);                            // optical axis to rod axis

// lens + retaining ring (as OPM32, lib/lens_seat.scad)
lens_d     = lens_d_set > 0 ? lens_d_set : is16 ? 12.7 : 25.4;
margin     = thread_margin_set > 0 ? thread_margin_set : is16 ? 1.5 : 2;
ring_P     = ring_thread_pitch_set > 0 ? ring_thread_pitch_set : is16 ? 1 : 1.5;
aperture_d = lens_d - 2 * lens_ledge;
ring_d     = ring_thread_d_set > 0 ? ring_thread_d_set : lens_thread_d(lens_d, margin);
ring_id    = lens_d - 2 * ring_overlap;
z_ledge    = seat_floor;
lens_sg    = lens_sags(lens_shape, lens_edge_t, lens_center_t, lens_flat_down);
z_rim      = z_ledge + lens_rim_lift(lens_d, aperture_d, lens_sg[1]);
pilot_gap  = 0.5;                                 // lens face above the bore top
z_thread   = z_rim + lens_edge_t - pilot_gap;
ring_z     = z_rim + lens_ring_rest(lens_d, lens_edge_t, ring_id, lens_sg[0]);
t_needed   = ring_z + lens_play + ring_h;
// cylinder (optic = cylinder): bore, three flexure pads between the bore
// and arc relief slots, a contact land in the middle of each pad
cyl_r      = (cyl_d + cyl_clearance) / 2;          // bore
land_r     = cyl_d / 2 - cyl_grip;                 // contact lands
pad_r0     = cyl_r + pad_t;                        // relief slots, inner
pad_r1     = pad_r0 + pad_slot_w;                  // relief slots, outer
land_ang   = pad_land / (cyl_d / 2) * 180 / PI;    // angular width of a land
lead_in    = 0.5;                                  // bore entry chamfer at both faces

T          = cyl ? T0 : max(T0, ceil(t_needed * 2) / 2);   // plate thickness (0.5 steps)
// largest radius of the optic cut: the ring thread, or the relief slots of the cylinder pads
cut_r      = cyl ? pad_r1 : (ring_d + ring_thread_clearance) / 2;
// entry chamfer of the ring thread at the front face: 0.6, smaller where
// the wall to the rod holes is thin (0.3 on 16 mm), so it keeps `wall`
wall_thread_rod = rod_r - (rod_d / 2 + rod_play / 2) - cut_r;
thread_chamfer  = max(0, min(0.6, floor((wall_thread_rod - wall) * 10) / 10));
cut_r_face = cyl ? cut_r : cut_r + thread_chamfer;

// rod screws: one per rod. u = screw axis from the rod center out to the
// side face; the V apex points the other way (-u).
function rod_u(q) = ang == 0 ? [q[0], 0] : [q[0], -q[1]] / sqrt(2);
function rod_perp(q) = let(u = rod_u(q)) [-u[1], u[0]];
function locked(q) = snap ? q[1] > 0 : rod_lock == "all" || q[0] == q[1];
function snapped(q) = snap && q[1] < 0;
QUADS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
n_af = nut_af(rod_screw); n_t = nut_t(rod_screw);
screw_hole_d = clearance_d(rod_screw);
slot_w = nut_ac(n_af) + rod_nut_clearance;            // across corners: width across the screw axis
slot_d = n_t + rod_nut_clearance;                     // thickness along the screw axis
// Along the screw axis, from the rod center. The nut slot is open toward
// the rod: its face sits rod_gap outside the rod surface (the screw pushes
// the rod in and the nut out, so only the outer wall carries load).
s_in   = rod_d / 2 + rod_gap;                     // nut slot, rod side
s_out  = s_in + slot_d;                           // nut slot, face side
// material thinner than `sliver` between the slot and the rod hole is cut
// away: the slot opens into the hole through a slit this wide (the nut,
// M3: 5.4 across flats, cannot pass it)
slit_hw = sqrt(max(0, hole_r * hole_r - (s_in - sliver) * (s_in - sliver)));
// corners of a rod's nut slot (world XY)
function slot_corners(q) = let(p = sx * q, u = rod_u(q), v = rod_perp(q))
    [for (a = [s_in, s_out], b = [-slot_w / 2, slot_w / 2]) p + a * u + b * v];
// plate: the standard width, grown (whole mm) so every nut keeps nut_wall to the side faces
W_std  = cage_plate_w(standard);
W_need = ceil(2 * (max([for (q = QUADS) each [for (c = slot_corners(q)) max(abs(c[0]), abs(c[1]))]]) + nut_wall) - 1e-6);
W      = plate_w_set > 0 ? plate_w_set : max(W_std, W_need);
s_face = (W / 2 - sx) / (ang == 0 ? 1 : cos(45)); // to the side face
// distance from the optical axis to a rod's nut slot (box in the screw frame)
function slot_axis_dist(q) = let(p = sx * q, u = rod_u(q), v = rod_perp(q),
    o = [-(p * u), -(p * v)], c = [max(s_in, min(s_out, o[0])), max(-slot_w / 2, min(slot_w / 2, o[1]))]) norm(o - c);

// set screw (grub): flush with the side face when the rod is seated; at
// least through the nut
grub_max = s_face - rod_d / 2;
grub_min = s_out - rod_nut_clearance / 2 - rod_d / 2;
grub_len = screw_len_fit(grub_min, grub_max, set_screw_lengths());

// post mount
ph       = post_h > 0 ? post_h : min(W, W_std) / 2;
post_nut_depth = post_nut_depth_set > 0 ? post_nut_depth_set : is16 ? 3 : 3.5;
base_y   = -ph;
p_af = nut_af(post_nut); p_t = nut_t(post_nut);
post_w   = nut_ac(p_af) + post_nut_clearance;
post_d   = p_t + post_nut_clearance;
post_ny  = base_y + post_nut_depth;
post_top = post_ny + post_d / 2;                  // slot face toward the axis
post_hole_end = post_ny;                          // the hole stops at the nut: a set screw bottoms on the wall behind it
post_stop     = post_top - base_y;                // base face to the wall behind the nut
nut_z    = T / 2;

// snap seats (lower rods, lower_rods = snap), from the rod center: V roof
// above, round seat below, the mouth lip_h under the center, a channel
// down to the base face. The outer half of the round seat (the jaw's) is
// snap_grip inside the rod's surface: the jaw stays bent and squeezes the
// rod against the inner side. The relief slot leaves the seat on the outer
// side (+x for the +X rod) at flex_leg_y and runs up to flex_h: the jaw
// outside it is a strip jaw_w wide hanging from the slot top, the V stays
// in the rigid plate
r_s     = (rod_d + seat_clearance) / 2;
mouth_y = -lip_h;
r_o     = rod_d / 2 - snap_grip;                    // outer (jaw) half of the round seat
mouth_h = sqrt(max(0, r_s * r_s - lip_h * lip_h));  // half mouth, inner side
mouth_o = sqrt(max(0, r_o * r_o - lip_h * lip_h));  // half mouth, outer side (jaw)
chan_h  = mouth_h + lip_chamfer;                    // half channel, inner side
chan_o  = mouth_o + lip_chamfer;                    // half channel, outer side
lead_y  = mouth_y - lip_chamfer;                    // lead-in ends, channel starts
base_l  = base_y + sx;                              // base face, from the rod center
flex_x1 = W / 2 - sx - jaw_w;                       // relief slot, outer face
flex_x0 = flex_x1 - flex_slot_w;                    // relief slot, inner face
snap_d  = rod_d - mouth_h - mouth_o;                // snap: rod wider than the mouth (the jaw opens by this much)

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
locked_q  = [for (q = QUADS) if (locked(q)) q];
all_corners = [for (q = locked_q) each slot_corners(q)];
wall_nut_side    = min([for (c = all_corners) W / 2 - max(abs(c[0]), abs(c[1]))]);
wall_nut_thread  = min([for (q = locked_q) slot_axis_dist(q)]) - cut_r;
wall_base_rod    = snap ? 1e9 : -sx - hole_r - base_y;
// snap seats: relief slot to the seat (the rigid strip that carries the outer V flank) and to the ring thread
wall_flex_seat   = flex_x0 - hole_r;
wall_flex_thread = norm([sx + flex_x0, max(0, sx - flex_h)]) - cut_r_face;
wall_chan_post   = sx - chan_h - post_w / 2;
lower_corners    = [for (q = locked_q) if (q[1] < 0) each slot_corners(q)];
wall_base_nut    = lower_corners == [] ? 1e9 : min([for (c = lower_corners) c[1]]) - base_y;
wall_post_thread = -post_top - cut_r;
wall_post_base   = post_nut_depth - post_d / 2;
wall_nut_floor   = nut_z - (n_af + rod_nut_clearance) / 2;
wall_post_floor  = nut_z - (p_af + post_nut_clearance) / 2;
// largest lens that keeps the ring thread `wall` from the rod holes
max_ring_d = floor(2 * (rod_r - hole_r - wall) - ring_thread_clearance);
max_lens_d = max_ring_d - 2 * margin;

assert(!(is16 && ang == 45), "rod_screw_angle = 45 does not fit on the 16 mm plate (its nut would break the side face): use 0");
assert(cyl || wall_thread_rod >= wall, str("The lens is too large for the ", standard, " plate: its ring thread M", ring_d, " leaves ", fmt2(wall_thread_rod), " mm to the rod holes (needs ", wall,
                                    "). Largest lens about Ø", max_lens_d, " (thread M", max_ring_d, "), or a smaller thread_margin_set"));
assert(cyl || wall_nut_thread >= wall, str("The rod screw nuts come too close to the ring thread (wall ", fmt2(wall_nut_thread), " mm): use a smaller lens"));
assert(wall_nut_side >= 1, str("The rod screw nuts come too close to the side faces (outer wall ", fmt2(wall_nut_side), " mm, needs 1): increase plate_w_set (", W_need, " gives nut_wall)"));
assert(2 * slit_hw < n_af - 1, str("The opening between the nut slot and the rod hole (", fmt2(2 * slit_hw), " mm) would let the nut fall into the hole: reduce rod_play"));
assert(grub_len != undef, str("No stock ", rod_screw, " set screw between ", fmt1(grub_min), " (through the nut) and ", fmt1(grub_max), " mm (flush with the face): increase plate_w_set"));
assert(wall_nut_floor >= 0.6, "The plate is too thin for the rod screw nuts: increase plate_t_set");
assert(-base_y <= W / 2 + eps, "post_h is larger than half the plate");
assert(wall_base_rod >= 1, str("post_h is too small: the base cut leaves ", fmt2(wall_base_rod), " mm under the lower rod holes (needs 1). Increase post_h"));
assert(!(snap && is16), "lower_rods = snap is for the 30 mm plate only: use screw on 16 mm");
assert(!snap || lip_h < r_o - 0.5, "lip_h is too large: the mouth of the snap seats closes. Reduce lip_h");
assert(!snap || base_l <= lead_y - 0.5, str("post_h is too small for the snap seats: the base face must stay 0.5 below their lead-in (post_h >= ", fmt2(sx - lead_y + 0.5), ")"));
assert(!snap || wall_flex_seat >= wall, str("The relief slots come too close to the seats (wall ", fmt2(wall_flex_seat), " mm, needs ", wall, "): reduce jaw_w"));
assert(!snap || wall_flex_thread >= wall, str("The relief slots come too close to the ring thread (wall ", fmt2(wall_flex_thread), " mm): reduce flex_h"));
assert(!snap || snap_d > 0, str("lip_h is too small: the mouth of the snap seats (", fmt2(2 * mouth_h), ") is not narrower than the rod, nothing snaps. Increase lip_h"));
assert(!snap || snap_d <= 0.6, str("The jaw opens ", fmt2(snap_d), " mm to let the rod in (more than 0.6): reduce snap_grip or lip_h"));
assert(wall_base_nut >= 1, str("post_h is too small: the base cut leaves ", fmt2(wall_base_nut), " mm under the lower rod screw nuts (needs 1). Increase post_h"));
assert(cyl || !post_mount || wall_post_thread >= post_thread_wall, str("The post nut comes too close to the ring thread (wall ", fmt2(wall_post_thread), " mm, needs ", post_thread_wall, "): increase post_h or reduce post_nut_depth_set"));
assert(!post_mount || wall_post_base >= wall, "The post nut is too close to the base face: increase post_nut_depth_set");
assert(!post_mount || wall_post_floor >= 0.6, "The plate is too thin for the post nut: increase plate_t_set");
assert(cyl || aperture_d > 1, "lens_ledge is too wide for this lens");
assert(cyl || thread_minor_d(ring_d, ring_P) > lens_d + lens_fit + 1, str("The lens does not fit through the ring thread: the minor diameter (", thread_minor_d(ring_d, ring_P), ") must exceed lens_d + lens_fit + 1. Increase thread_margin_set or ring_thread_d_set"));
assert(cyl || lens_edge_t - pilot_gap >= 0.5, "The lens edge is too thin for the centering bore (needs lens_edge_t >= 1)");
assert(cyl || ring_id < lens_d - 0.5, "The ring does not overlap the lens: increase ring_overlap");
assert(cyl || ring_thread_z_clearance <= ring_P / 2 + 1e-9, str("ring_thread_z_clearance is larger than half the pitch (", ring_P / 2, ")"));
assert(cyl || 2 * ring_chamfer < ring_h, "ring_chamfer is too large for ring_h");
if (!cyl) lens_shape_check(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg);
// cylinder: the pads' relief slots take the place of the ring thread in the wall checks
wall_cyl = min(wall_thread_rod, wall_nut_thread, post_mount ? wall_post_thread : 1e9);
assert(!(cyl && is16), "optic = cylinder is for the 30 mm plate only: use lens on 16 mm");
assert(!(cyl && part == "ring"), "optic = cylinder has no retaining ring: use part = plate or assembly");
assert(!cyl || wall_cyl >= wall, str("The cylinder bore and its pads come too close to the rod holes, the rod screw nuts or the post nut (wall ", fmt2(wall_cyl), " mm, needs ", wall, "): reduce cyl_d or pad_t"));
assert(!cyl || land_ang + (pad_tip_gap + pad_slot_w) / (cyl_d / 2) * 180 / PI < pad_arc - 10, "pad_arc is too short for the contact land: increase pad_arc");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
if (W > W_std && plate_w_set == 0) echo(str("Note: the plate grows from ", W_std, " to ", W, " mm so the rod screw nuts keep ", nut_wall, " mm to the side faces", ang == 45 ? " (45 deg screws)" : "",
                                         post_h == 0 ? str("; its base is cut flat at ", W_std / 2, " mm below the axis, as the ", W_std, " mm plate") : ""));
if (T > T0) echo(str("Note: the plate grows from ", T0, " to ", T, " mm so the lens (", lens_edge_t, " mm edge) and the ring fit"));
if (cyl) echo(str(standard, " small plate ", W, " x ", W, " x ", T, " for a Ø", cyl_d, " cylinder: through bore Ø", 2 * cyl_r, " with ", lead_in, " mm lead-ins, ", len(PAD_ANGLES), " flexure pads ", pad_t, " thick x ", pad_arc,
                  " deg (relief slots r ", fmt2(pad_r0), " to ", fmt2(pad_r1), "), contact lands at Ø", fmt2(2 * land_r), " (", cyl_grip, " radial grip each). Print in PETG: the heatsink gets warm"));
else echo(str(standard, " small lens plate ", W, " x ", W, " x ", T, ": lens Ø", lens_d, " x ", lens_edge_t, " (edge) in a centering bore Ø", lens_d + lens_fit, " on a flat ledge, aperture Ø", aperture_d,
         ", ring thread M", ring_d, " x ", ring_P, " (z ", fmt2(z_thread), " to ", T, "), ring ", ring_h, " high, ID Ø", ring_id));
if (!cyl && lens_shape != "disk") echo(lens_shape_txt(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg, ring_z - z_rim));
echo(str("Rods Ø", rod_d, " at ", s, " in ", rod_v_angle, " deg V seats, play ", rod_play, ". Rod screws: ", len(locked_q), "x ", rod_screw, " x ", grub_len, " set screw (grub, flat or cup point; ",
         fmt1(grub_min), " to ", fmt1(grub_max), " mm fits, flush with the face) + ", rod_screw, " nut, ", ang, " deg, ",
         snap ? str("the two upper rods; the lower rods snap in from above, no screws (V roof, seat Ø", 2 * r_s, " inner / Ø", fmt2(2 * r_o), " jaw = grip ", snap_grip, ", mouth ", fmt2(mouth_h + mouth_o), ": the jaw opens ", fmt2(snap_d),
                    ", outer jaw ", jaw_w, " wide hanging from a relief slot ", flex_h, " above the rod center)")
              : rod_lock == "all" ? "all four rods" : "two diagonal rods (+X+Y and -X-Y)",
         post_mount ? str(". Post: M4 nut ", post_nut_depth, " mm from the base (", ph, " mm below the axis), M4 x ", floor((post_stop + 6) / 2) * 2, " set screw as the stud: it bottoms on the wall behind the nut, ", fmt1(post_stop), " mm from the base face, and leaves ", fmt1(floor((post_stop + 6) / 2) * 2 - post_stop), " for the post") : ""));
if (cyl) echo(str("Walls (radial, from the relief slot radius at any angle): to rod holes ", fmt2(wall_thread_rod), ", to rod nuts ", fmt2(wall_nut_thread), post_mount ? str(", to post nut ", fmt2(wall_post_thread)) : "",
                  "; rod nuts to side faces ", fmt2(wall_nut_side), snap ? str(", snap relief slot to seat ", fmt2(wall_flex_seat)) : ""));
else echo(str("Walls: ring thread to rod holes ", fmt2(wall_thread_rod), " (", fmt2(rod_r - hole_r - cut_r_face), " at the ", thread_chamfer, " mm thread entry chamfer), rod nuts to thread ", fmt2(wall_nut_thread),
         ", rod nuts to side faces ", fmt2(wall_nut_side), ", slot to rod hole slit ", fmt2(2 * slit_hw), post_mount ? str(", post nut to thread ", fmt2(wall_post_thread)) : "",
         snap ? str(", relief slot to seat ", fmt2(wall_flex_seat), " and to thread ", fmt2(wall_flex_thread)) : "", "; largest lens about Ø", max_lens_d));
if (snap && rod_lock != "all") echo("Note: rod_lock does not apply with lower_rods = snap: both upper rods get set screws");

// ---------------------------------------------------------------------
// Plate
// ---------------------------------------------------------------------
module outline2d() {
    difference() {
        intersection() {
            offset(r = corner_r) offset(delta = -corner_r) square(W, center = true);
            translate([-W, base_y]) square([2 * W, 2 * W]);
        }
        // closed V rod seats (lib: apex on -Y, screw side +Y), turned so the screw side faces +u
        for (q = QUADS) if (!snapped(q)) translate(sx * q) rotate(atan2(rod_u(q)[1], rod_u(q)[0]) - 90)
            rod_seat_v_closed2d(rod_d, rod_v_angle, hole_c);
        for (q = QUADS) if (snapped(q)) translate(sx * q) scale([q[0], 1]) snap_seat2d();
    }
}

// Snap seat around a lower rod at the origin, outer side +x: above the rod
// center the closed V seat of the other rods turned over (apex up: the
// plate's weight seats the rod in the V), below it the round seat
// (seat_clearance) closing to the mouth, the lead-in and the channel to
// the base face, and the relief slot that frees the outer jaw: it leaves
// the seat between the lip and the outer V flank and runs up beside it.
module snap_seat2d() {
    intersection() {
        rotate(180) rod_seat_v_closed2d(rod_d, rod_v_angle, hole_c);
        translate([-rod_d, -eps]) square(2 * rod_d);
    }
    intersection() {
        circle(r_s);
        translate([-rod_d, -2 * rod_d]) square([rod_d, 2 * rod_d]);
    }
    intersection() {
        circle(r_o);
        translate([-eps, -2 * rod_d]) square([rod_d, 2 * rod_d]);
    }
    polygon([[-mouth_h, mouth_y + eps], [mouth_o, mouth_y + eps], [chan_o, lead_y], [chan_o, base_l + base_flare],
             [chan_o + base_flare + 1, base_l - 1], [-chan_h - base_flare - 1, base_l - 1], [-chan_h, base_l + base_flare], [-chan_h, lead_y]]);
    translate([0, flex_leg_y - flex_slot_w / 2]) square([flex_x1, flex_slot_w]);
    translate([flex_x0, flex_leg_y - flex_slot_w / 2]) square([flex_slot_w, flex_h - flex_leg_y]);
    translate([flex_x0 + flex_slot_w / 2, flex_h - flex_slot_w / 2]) circle(d = flex_slot_w, $fn = 32);
}

module hardware_cuts() {
    for (q = locked_q) translate(sx * q) rotate(atan2(rod_u(q)[1], rod_u(q)[0])) {
        // round set screw hole along the screw axis, from the rod to the side face (the hex key reaches the screw)
        translate([0, 0, nut_z]) rotate([0, 90, 0]) cylinder(d = screw_hole_d, h = s_face + 2, $fn = 48);
        // captive nut, flats toward the faces, open on the front face
        captive_nut_slot_flat([(s_in + s_out) / 2, 0, nut_z], "x", n_af, n_t, T, rod_nut_clearance);
        // open toward the rod hole: cut away the thin material between them
        if (slit_hw > 0) translate([0, -slit_hw, nut_z - (n_af + rod_nut_clearance) / 2]) cube([s_in + eps, 2 * slit_hw, T]);
    }
    if (post_mount) {
        translate([0, base_y - 1, nut_z]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_hole_end - base_y + 1, $fn = 48);
        captive_nut_slot_flat([0, post_ny, nut_z], "y", p_af, p_t, T, post_nut_clearance);
    }
}

module lens_cut() {
    lens_pilot_cut(lens_d, aperture_d, z_ledge, z_thread, T, lens_fit, ring_d, ring_P, ring_thread_clearance, ring_thread_z_clearance / 2, fn = thread_fn, zres = thread_zres, entry_chamfer = thread_chamfer);
}

// annular sector, angles in degrees
module arc_band2d(r0, r1, a0, a1) {
    n = max(4, ceil((a1 - a0) / 2));
    polygon(concat([for (i = [0:n]) r1 * [cos(a0 + i * (a1 - a0) / n), sin(a0 + i * (a1 - a0) / n)]],
                   [for (i = [n:-1:0]) r0 * [cos(a0 + i * (a1 - a0) / n), sin(a0 + i * (a1 - a0) / n)]]));
}

// Cylinder bore (optic = cylinder): the bore minus the pads' contact lands,
// and behind each pad an arc relief slot, round at the pad's root and open
// into the bore at its free tip, so the pad is a curved cantilever that the
// bar pushes outward at its land, near the tip. (A pad fixed at both ends
// is an arch: it has to stretch to open, and is several times stiffer.)
function pad_tip(a) = a + pad_arc / 2;
function land_mid(a) = pad_tip(a) - (pad_slot_w / 2 + pad_tip_gap + pad_land / 2) / (cyl_d / 2) * 180 / PI;
module cylinder_bore2d() {
    difference() {
        circle(cyl_r);
        for (a = PAD_ANGLES) arc_band2d(land_r, cyl_r + eps, land_mid(a) - land_ang / 2, land_mid(a) + land_ang / 2);
    }
    for (a = PAD_ANGLES) {
        arc_band2d(pad_r0, pad_r1, a - pad_arc / 2, pad_tip(a));
        rotate(a - pad_arc / 2) translate([(pad_r0 + pad_r1) / 2, 0]) circle(d = pad_slot_w, $fn = 24);
        // the slot opens into the bore at the free tip
        rotate(pad_tip(a)) translate([cyl_r - 1, -pad_slot_w / 2]) square([pad_r1 - cyl_r + 1, pad_slot_w]);
    }
}

module cylinder_cut() {
    translate([0, 0, -1]) linear_extrude(T + 2) cylinder_bore2d();
    // 45 deg lead-ins on both faces, down past the contact lands
    ld = cyl_r + lead_in - land_r;
    translate([0, 0, -eps]) cylinder(h = ld + eps, r1 = cyl_r + lead_in + eps, r2 = land_r - eps);
    translate([0, 0, T - ld]) cylinder(h = ld + eps, r1 = land_r - eps, r2 = cyl_r + lead_in + eps);
}

module small_plate() {
    difference() {
        render(convexity = 4) difference() {
            chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) outline2d();
            hardware_cuts();
        }
        if (cyl) cylinder_cut();
        else lens_cut();
    }
}

module small_ring() {
    retaining_ring(ring_d, ring_P, ring_h, ring_id, ring_thread_clearance, ring_thread_z_clearance / 2, ring_chamfer, ring_slot_w, ring_slot_d, thread_fn, thread_zres);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = is16 ? 1.5 : 2.5;
dim_z    = (part == "ring" ? ring_h : T) + 0.5;
module dims() {
    if (part == "ring") {
        dim_linear([-(ring_d - ring_thread_clearance) / 2, 0], [(ring_d - ring_thread_clearance) / 2, 0], str("M", ring_d, "x", ring_P), dim_size, dim_z);
        note_block([str("Ring M", ring_d, "x", ring_P, ", height ", ring_h, ", ID Ø", fmt1(ring_id)),
                    str("Clearance ", fmt2(ring_thread_clearance), " radial + ", fmt2(ring_thread_z_clearance), " axial")],
                   [ring_d / 2 + 5, ring_d / 2], dim_size, dim_z);
        // ring height, standing beside the ring (left: the label falls outward)
        dim_vertical([-ring_d / 2 - 2, 0], ring_h, fmt1(ring_h), dim_size);
    } else {
        xl = -W / 2 - 3;
        dim_linear([-W / 2, W / 2 + 2 * dim_size], [W / 2, W / 2 + 2 * dim_size], fmt1(W), dim_size, dim_z);
        dim_linear([-sx, sx + 0.5], [sx, sx + 0.5], fmt1(s), dim_size, dim_z);
        dim_linear([xl, 0], [xl, base_y], fmt2(ph), dim_size, dim_z);
        if (cyl) dim_linear([-cyl_r, 0], [cyl_r, 0], str("Ø", fmt2(2 * cyl_r)), dim_size, dim_z);
        else dim_linear([-cut_r, 0], [cut_r, 0], str("M", ring_d, "x", ring_P), dim_size, dim_z);
        note_block([str(standard, " plate ", W, " x ", W, " x ", T),
                    cyl ? str("Cylinder Ø", cyl_d, ": ", len(PAD_ANGLES), " pads, grip ", fmt2(cyl_grip), " (lands Ø", fmt2(2 * land_r), ")")
                        : str("Lens Ø", lens_d, " x ", lens_edge_t, lens_shape != "disk" ? str(" (", lens_shape, ")") : "", ", ring M", ring_d, "x", ring_P),
                    str("Rods Ø", rod_d, ", V ", rod_v_angle, " deg, play ", fmt2(rod_play)),
                    str(len(locked_q), "x ", rod_screw, " x ", grub_len, " set screw + nut, ", ang, " deg"),
                    if (snap) str("Lower rods: snap, grip ", fmt2(snap_grip), ", mouth ", fmt2(mouth_h + mouth_o), " (", fmt2(snap_d), ")"),
                    post_mount ? str("Post M4 nut, axis ", fmt2(ph), " above the base") : "No post mount"],
                   [W / 2 + 5, W / 2], dim_size, dim_z);
        // thickness, standing beside the right end of the base face
        dim_vertical([W / 2 + 2, base_y - 1], T, fmt1(T), dim_size);
    }
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

if (part == "ring") small_ring();
else if (part != "assembly") small_plate();
else {
    half_section(section) color("SteelBlue") small_plate();
    if (cyl) %half_section(section) translate([0, 0, -20]) cylinder(d = cyl_d, h = T + 40);   // the bar
    else {
        half_section(section) color("Orange") ring_screwed(ring_z, z_thread, ring_P) small_ring();
        half_section(section) color("PaleTurquoise", 0.8) translate([0, 0, z_rim]) lens_solid(lens_d, lens_edge_t, lens_sg);
    }
    if (show_rods) {
        for (q = QUADS) %half_section(section) translate(concat(sx * q, -30)) cylinder(d = rod_d, h = T + 60);
        // set screws, seated on the rods
        for (q = locked_q) %half_section(section) translate(sx * q) rotate(atan2(rod_u(q)[1], rod_u(q)[0]))
            translate([rod_d / 2, 0, nut_z]) rotate([0, 90, 0]) cylinder(d = 3, h = grub_len, $fn = 24);
    }
}
