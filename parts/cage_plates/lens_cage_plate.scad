// =====================================================================
//  OptSys - lens cage plate
//
//  Parametric cage plate - lens mount with a thread for a retaining
//  ring (or a QM / BQ bayonet quick-mount receptor for lens adapters), recess for a
//  magnetic bellows (both faces) and V seats for 4 steel rods: compliant
//  clamps, closed seats with set screws, or two of each (rod_mount).
//
//  Works in OpenSCAD 2021.01+, but use a recent development snapshot
//  with the Manifold backend: rendering is MUCH faster.
//
//  Printed in a single material (PLA / PETG).
//
//  Coordinates: plate from z=0 to z=plate_t. The z=plate_t face is the
//  "front" (thread side, nut slots open on this face).
//
//  Shared code (threads, chamfers, standards, ...) lives in ../../lib.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "plate"; // [assembly:Assembly (view), plate:Plate, ring:Retaining ring]
// Show ghost rods (and the QM / BQ adapter) in the assembly
show_rods = true;
// Assembly cut in half through the optical axis (plane x = 0): shows the lens on its seat, the retaining ring thread fit, the post and QM nuts
section = false;
// Show dimensions and key data (bore / thread, clearances, sizes) in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// System size. Every parameter marked "0 = from standard" takes the preset value; any number you enter overrides it.
standard = "100mm"; // [100mm:100 mm - Ø8 rods at 85 mm (original), 70mm:70 mm - Ø6 rods at 70 mm (OptSys\, room for the BQ42 bayonet), 60mm:60 mm - Ø6 rods at 60 mm (Thorlabs 60 mm compatible), 50mm:50 mm - Ø6 rods at 50 mm (OptSys\, QM42 quick mount)]
// How the plate holds the rods, always in V seats. compliant: snaps onto the four rods from outside, an M3 screw closes each clamp. through: the rods slide through closed seats, an M3 set screw on each (as lens_cage_plate_small). mixed: closed seats for the two upper rods, compliant clamps open at the bottom for the two lower ones: with the upper rods out, the plate goes on and off a cage from above
rod_mount = "compliant"; // [compliant:Compliant - four clamps, through:Through - four closed seats with set screws, mixed:Mixed - upper rods through\, lower rods compliant]

/* [Lens mount] */
// thread: lens + retaining ring (section below). qm: quick-mount receptor with lock screw; bayonet: push-and-turn receptor (BQ42, experimental) for lens adapters (parts/quick_mount), on both faces when the plate has no recesses
lens_mount = "thread"; // [thread:Lens + retaining ring thread, qm:QM quick-mount receptor (lock screw), bayonet:BQ bayonet receptor (push and turn)]
// Depth of the detent pocket at the end of the turn (bayonet): the click. 0.5 = tested with parts/test_coupons/bayonet_test
bq_detent = 0.5; // [0:0.05:0.8]
// Quick-mount interface (lib/standards.scad), with lens_mount = qm
qm = "QM42"; // [QM42:QM42 - Ø42 x 7 spigot, Ø46 flange (OptSys 10 mm plates with 1.5 mm recesses), QM42L:QM42L - Ø42 x 10 spigot, Ø50 flange (long spigot, plates without recess)]
// Side of the QM lock screw (must differ from the post mount side)
qm_screw_side = "top"; // [top:+Y side (top), bottom:-Y side (bottom), left:-X side (left), right:+X side (right)]
// Diameter of the lock screw hole (M4: 4.5 = clearance; smaller for a snugger screw, ~3.3 to thread the screw straight into the plastic)
qm_screw_hole_d = 4.5; // [2.5:0.05:6]

/* [Lens and thread] */
// Lens diameter, measured: aperture, centering bore, thread and retaining ring are derived from it (0 = from standard)
lens_d_set = 0; // [0:0.05:200]
// Lens edge thickness, measured at the rim: the centering bore ends 0.5 mm below the lens face and the ring thread starts there
lens_edge_t = 3; // [1:0.05:20]
// Lens shape: sets where the ring rests (on the curved face of a convex lens, inside the rim) and the lens drawn in the assembly / section. Bi- lenses: equal radii on both faces. Meniscus: use disk
lens_shape = "disk"; // [disk:Disk (edge thickness only), biconvex:Biconvex, planoconvex:Plano-convex, biconcave:Biconcave, planoconcave:Plano-concave]
// Lens center thickness, measured on the axis (curved shapes)
lens_center_t = 5; // [0.3:0.05:30]
// Plano lenses: flat face down on the seat (otherwise the flat face is up, under the ring)
lens_flat_down = true;
// Diametral clearance of the centering bore around the lens rim: this alone centers the lens (the ring thread only pushes along Z). Glass does not give: calibrate it to your printer
lens_fit = 0.2; // [0:0.05:1]
// Radial width of the flat ledge the lens rests on (aperture = lens_d - 2x)
lens_ledge = 1.5; // [0.2:0.1:10]
// Thickness of the floor under the ledge, from the back face or back recess floor
seat_floor = 2; // [0.8:0.1:8]
// Minimum radial margin between lens and nominal thread diameter (thread is rounded up to the next whole mm)
thread_margin = 2; // [0.5:0.1:10]
// Diametral thread clearance (radial play, split between plate and ring)
thread_clearance = 0.2; // [0:0.05:1]
// Axial thread clearance: extra play along Z between plate and ring flanks (split between both), without loosening the radial engagement. Printed flat, the flanks are 30 deg from the bed: layer steps and sag land there. Max = pitch / 2
thread_z_clearance = 0.25; // [0:0.05:2]

/* [Retaining ring] */
// Ring height (cannot exceed the thread length)
ring_h = 3; // [0.5:0.1:20]
// Radial overlap of the ring on the lens edge (inner diameter = lens_d - 2x)
ring_overlap = 2; // [0:0.1:10]

/* [Post mount] */
// Captive M4 nut in the middle of one side, to attach the plate to a post with an M4 setscrew stud. Removes the recess notch on that side
post_mount = "bottom"; // [none:No mount, bottom:-Y side (bottom), top:+Y side (top), left:-X side (left), right:+X side (right)]
// Clearance hole for the stud
post_hole_d = 4.5; // [2:0.05:8]

/* [Magnetic bellows recess] */
// Bellows recess on the front face (thread side). auto = from standard: only the 100 mm plate has it
recess_front = "auto"; // [auto:From standard - 100 mm yes - 70 / 60 / 50 mm no, true:Yes, false:No]
// Bellows recess on the back face. auto = from standard: only the 100 mm plate has it
recess_back = "auto"; // [auto:From standard - 100 mm yes - 70 / 60 / 50 mm no, true:Yes, false:No]

/* [Magnets] */
// Magnet diameter (0 = from standard)
magnet_d_set = 0; // [0:0.1:30]
magnet_depth = 3; // [0.5:0.1:10]

/* [Plate] */
plate_t = 10; // [2:0.5:40]
// Outline edge chamfer (0 = none)
edge_chamfer = 0.2; // [0:0.1:3]

/* [Rods] */
// Rod seat: the arm pushes the rod into a V on the body side, so it touches two lines along the whole thickness, without play (the plate cannot tilt on the rod).
// Included angle of the V seat (smaller = stiffer centering, but the arm must open more to snap the rod in)
rod_v_angle = 100; // [60:1:150]

/* [Compliant clamp] */
// Hinge height |y| (0 = from standard)
hinge_y_set = 0; // [0:0.1:100]
// Hinge neck thickness
hinge_w = 2; // [0.5:0.1:8]
// Width of the relief notch cut from the outer edge
notch_w = 2; // [0.5:0.1:6]
// Arm tip angle from horizontal (smaller = wraps more around the rod -> snap fit)
tip_ang = 15; // [-60:1:90]

/* [Quality] */
$fn = 96;
// Thread segments per turn
thread_fn = 180;

/* [Hidden] */
rod_play = rod_play(); // tested play of a rod in a closed V seat (lib/rod_seats.scad)
qm_bore_clearance = qm_bore_clearance(); // tested QM receptor bore (lib/quickmount.scad)
eps = 0.01;
// Settled values: tested or derived from the hardware, not in the Customizer
bq = "BQ42";
qm_pocket_clearance = 0.6;  // flange pocket, diametral
thread_pitch = 1.5;
ring_slot_w = 3;            // spanner slots
ring_slot_d = 1.5;
ring_chamfer = 0.5;         // both ends of the ring thread: elephant foot, thin thread start
clamp_screw = "M3";
nut_depth = post_nut_depth();            // side face to the center of the post nut and of the QM lock screw nut
recess_chamfer = 5;         // bellows recess: 45 deg chamfer of the square corners
recess_corner_r = 1;
recess_depth = 1.5;
recess_draft = 1.5;         // wall growth from floor to surface (= depth -> 45 deg)
lobe_fillet = 2;            // pry notches
lobe_extra_depth = 1;       // below the recess floor
arm_wall = 3.375;           // clamp arm around the rod (sets the plate size)
rod_clearance = 0.25;       // arm side of the compliant seat, diametral
rod_v_margin = 0.3;         // body face past the upper V contact
slot_w = 2;                 // slot between arm and body
notch_entry_r = 1;
seat_fillet = 0.94;         // between slot and rod seat
body_corner_r = 2;          // body corner next to a compliant clamp
corner_r = 4;               // plate corner around a closed seat
screw_hole = 3.5;           // clamp screw, round
screw_end = 7.5;            // its hole goes this far inward from the rod axis
head_d = 6;                 // clamp screw head counterbore
head_depth = 3;
thread_zres = 16;           // thread samples per pitch along Z
chamfer_steps = 5;          // outline chamfer
rod_screw = "M3";   // set screws of the closed rod seats
nut_wall  = 1.2;    // set screw nut to the side face: the wall that carries its load
rod_gap   = 0.2;    // set screw nut slot to the rod surface
sliver    = 0.6;    // thinner material between that slot and the rod hole is cut away

// ---------------------------------------------------------------------
// Presets per standard: std(value_100, value_60, value_50)
// ---------------------------------------------------------------------
// str() because the Customizer may pass the value as a number or as text
is60 = str(standard) == "60mm";
is50 = str(standard) == "50mm";
is70 = str(standard) == "70mm";
function std(v100, v60, v50, v70) = is60 ? v60 : is50 ? v50 : is70 ? v70 : v100;
function pick(set, v100, v60, v50, v70) = set > 0 ? set : std(v100, v60, v50, v70);

//                                      100   60    50    70
rod_d         = cage_rod_d(standard);
rod_c         = cage_rod_spacing(standard) / 2;
lens_d        = pick(lens_d_set,        60,   38.1, 25.4, 48);   // 60 mm: Ø1.5", 50 mm: Ø1"
hinge_y       = pick(hinge_y_set,       17.5, 14.5, 10.6, 19.5);
nut_x_off     = std(4.5,  3.5,  3.5,  3.5);
recess_sq     = std(70,   47,   37,   57);
lobe_w        = std(14,   10,   6,    10);
lobe_reach    = std(45,   31.5, 26,   36.5);
lobe_r        = std(3,    2.5,  2,    2.5);
magnet_d      = pick(magnet_d_set,      6,    5,    4,    5);
magnet_offset = std(26.5, 18.3, 14,   23.3);
// bellows recesses: "auto" = only on the 100 mm plate (also accepts true / false from older presets or -D)
function recess_on(v) = str(v) == "auto" ? std(true, false, false, false) : v == true || str(v) == "true";
rec_front     = recess_on(recess_front);
rec_back      = recess_on(recess_back);

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
// Lens -> aperture, thread and ring
aperture_d = lens_d - 2 * lens_ledge;
thread_d   = lens_thread_d(lens_d, thread_margin);
thread_D1  = thread_minor_d(thread_d, thread_pitch);   // minor diameter (crests of the internal thread)
pilot_d    = lens_d + lens_fit;                        // centering bore
ring_id    = lens_d - 2 * ring_overlap;

seat_r   = (rod_d + rod_clearance) / 2;
nut_fit  = nut_fit();                      // OptSys fit of the captive nuts (lib/hardware.scad)
// rods: the lower ones (y < 0) are compliant in "mixed"
has_closed    = rod_mount != "compliant";
has_compliant = rod_mount != "through";
function closed_q(q) = rod_mount == "through" || rod_mount == "mixed" && q[1] > 0;
QUADS    = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
closed_quads    = [for (q = QUADS) if (closed_q(q)) q];
compliant_quads = [for (q = QUADS) if (!closed_q(q)) q];
// closed seats (lib/rod_seats.scad): there is no room for a wall between the
// nut and the rod hole, so the slot opens into the hole through a slit
grub     = rod_grub_slot(rod_d, rod_play, rod_screw, nut_fit, rod_gap, sliver);
rod_hole_r = rod_d / 2 + rod_play / 2;
// plate_w along X, plate_h along Y. The set screw nuts need a little more
// width; the height (axis to base face) is the same with every rod_mount
plate_h  = 2 * (rod_c + seat_r + arm_wall);
plate_w  = !has_closed ? plate_h : max(plate_h, ceil(2 * (rod_c + grub[1] + nut_wall) - 1e-6));
function edge_dist(a) = (a % 180 == 0 ? plate_w : plate_h) / 2;   // axis to the side face at angle a
arm_r    = plate_w / 2 - rod_c;            // outer radius of the arm around the rod
screw_offset = arm_r;                      // clamp screw below the rod axis
big      = 3 * plate_w;
tip_r    = (arm_r - seat_r) / 2;
notch_cx = rod_c + slot_w / 2 + hinge_w + notch_w / 2;
screw_y  = rod_c - screw_offset;
screw_z  = plate_t / 2;
chan_x0  = rod_c - screw_end;
nut_x    = rod_c - nut_x_off;
grub_max = plate_w / 2 - rod_c - rod_d / 2;                 // set screw flush with the side face
grub_min = grub[1] - nut_fit / 2 - rod_d / 2;         // through the nut
grub_len = screw_len_fit(grub_min, grub_max, set_screw_lengths());
wall_grub = plate_w / 2 - rod_c - grub[1];
// set screw nut corner to the rounded plate corner
wall_grub_corner = corner_r - norm([max(0, rod_c + grub[1] - (plate_w / 2 - corner_r)),
                                    max(0, rod_c + (nut_af(rod_screw) + nut_fit) / 2 - (plate_h / 2 - corner_r))]);
any_recess = rec_front || rec_back;
magnets_on = any_recess;
z_fb     = rec_back  ? recess_depth : 0;                  // back recess floor (or back face)
z_ft     = rec_front ? plate_t - recess_depth : plate_t;  // front recess floor (or front face)
z_ledge  = z_fb + seat_floor;                          // flat ledge the lens rests on
lens_sg  = lens_sags(lens_shape, lens_edge_t, lens_center_t, lens_flat_down);   // [top, bottom] face sags
z_rim    = z_ledge + lens_rim_lift(lens_d, aperture_d, lens_sg[1]);   // a convex back face lifts the rim off the ledge
z_thread = z_rim + lens_edge_t - 0.5;                  // centering bore top = ring thread start (0.5 below the lens face)
ring_z   = z_rim + lens_ring_rest(lens_d, lens_edge_t, ring_id, lens_sg[0]);   // ring bottom, on the lens
thread_len = z_ft - z_thread;
// quick-mount receptor (QM: lock screw; BQ: bayonet)
thread_on = lens_mount == "thread";
bq_on    = lens_mount == "bayonet";
BQ       = bayonet_named(bq);
bq_seat_z = z_ft;                                      // seat face: front recess floor or front face
bq_spring_od = bayonet_spring_od(BQ, 0.6, 0.7);        // tested spring ring (0.6 preload, 0.7 base)
bq_both  = bq_on && !any_recess && plate_t >= bayonet_double_min(BQ, bq_detent);   // receptor on both faces (no recesses)
qm_on    = lens_mount == "qm";
qm_bc    = qm_bore_clearance;
qm_angle = qm_screw_side == "right" ? 0 : qm_screw_side == "top" ? 90 : qm_screw_side == "left" ? 180 : 270;
qm_seat_z = min(z_ft, plate_t / 2 + qm_screw_depth(qm));   // lock screw centered in the thickness when possible
qm_zs    = qm_seat_z - qm_screw_depth(qm);
qm_pocket = qm_on && qm_seat_z < z_ft - 1e-6;   // the flange sits in its own round pocket
qm_pocket_r = (qm_flange_d(qm) + qm_pocket_clearance) / 2;
// radius of the central feature (thread or QM bore), for the interference checks
center_r = qm_on ? qm_d(qm) / 2 + qm_bc / 2 : bq_on ? bay_groove_r(BQ) : (thread_d + thread_clearance) / 2;
// rod seat (V)
open_x0  = rod_c - rod_d / 2 * sin(rod_v_angle / 2) + rod_v_margin;   // left edge of the rod opening

head_x    = plate_h / 2 - head_depth;   // clamp screw head seat: the extra width of "mixed" only deepens the counterbore, same screw
screw_len = head_x - (nut_x - nut_t(clamp_screw) / 2) + 1.5;
if (has_compliant) echo(str("Recommended clamp screw: ", len(compliant_quads), "x M3 x ", ceil(screw_len / 2) * 2, " (minimum length ", screw_len, " mm)"));
if (thread_on) echo(str("Lens Ø", lens_d, " x ", lens_edge_t, " (edge) -> centering bore Ø", pilot_d, " on a flat ledge at z = ", z_ledge, ", aperture Ø", aperture_d,
                     ", thread M", thread_d, "x", thread_pitch, " (z ", fmt2(z_thread), " to ", z_ft, "), ring ID Ø", ring_id,
                     ". Ring play: radial ", thread_clearance, " mm, axial ", round(100 * (thread_z_clearance + 2 * thread_clearance * tan(30))) / 100, " mm"));
if (qm_on) echo(str("QM receptor ", qm, ": bore Ø", 2 * center_r, " (clearance ", qm_bc, "), seat face at z = ", qm_seat_z,
                    ", lock screw ", qm_screw(qm), " x ", ceil(qm_screw_len(qm, edge_dist(qm_angle)) / 2) * 2, " setscrew on the ", qm_screw_side, " side (",
                    qm_screw(qm), " nut ", nut_depth, " mm from the edge, slot open on the front face)",
                    qm_pocket ? str(", flange pocket Ø", 2 * qm_pocket_r, " x ", plate_t - qm_seat_z, " mm") : "",
                    ", spigot ", qm_seat_z - qm_l(qm) >= z_fb - 1e-6 ? str("ends ", qm_seat_z - qm_l(qm) - z_fb, " mm above the back floor") : str("sticks out ", z_fb - (qm_seat_z - qm_l(qm)), " mm past the back floor")));
if (bq_on) echo(str("BQ receptor ", bq, ": bore Ø", 2 * bay_rb(BQ), ", groove Ø", 2 * center_r, ", detent ", bq_detent, ", seat face at z = ", bq_seat_z,
                    bq_both ? " and 0 (both faces, same adapters)" : str(" (front face only), groove floor at z = ", bq_seat_z - bay_floor_depth(BQ, bq_detent)),
                    "; adapter flange ", bay_gap(BQ), " mm above the seat on a TPU spring ring (Ø", bq_spring_od, ")"));
if (bq_both) echo(str("Two adapters at once, one per face: ", plate_t - 2 * (bay_spigot_l(BQ) - bay_gap(BQ)), " mm between the spigots when locked"));
if (bq_on && !bq_both) echo(str("Note: bayonet on the front face only (both faces need no recesses and plate_t >= ", bayonet_double_min(BQ, bq_detent), ")"));
if (qm_on && abs(qm_zs - plate_t / 2) > 0.01)
    echo(str("Note: the ", qm, " lock screw is ", plate_t / 2 - qm_zs, " mm off the plate center (seat face on the front recess floor at z = ", z_ft,
             "). Centered with ", qm == "QM42L" ? "plate_t = 10 and no front recess" : str("plate_t = ", 2 * (qm_screw_depth(qm) + recess_depth), " (1.5 mm recesses)")));
if (has_closed) echo(str("Closed V rod seats (", rod_mount == "mixed" ? "upper rods" : "four rods", "): play ", rod_play, ", ", len(closed_quads), "x ", rod_screw, " x ", grub_len,
                         " set screw + nut from the side faces, flush; nut ", fmt2(wall_grub), " mm from the face"));
if (plate_w > plate_h) echo(str("Note: the plate is ", plate_w, " wide x ", plate_h, " high: the set screw nuts need the extra width"));
if (has_compliant) echo(str("V rod seats ", rod_v_angle, " deg: the rod snaps past the arm tip with ~", rod_d - (rod_c + seat_r * cos(tip_ang) - open_x0), " mm interference (loosen the clamp screw to fit it)"));
magnet_clear = magnet_offset * sqrt(2) - magnet_d / 2 - center_r;
assert(aperture_d < lens_d, "The aperture must be smaller than the lens");
assert(!thread_on || thread_D1 > pilot_d + 1, str("The lens does not fit through the thread: the minor diameter (", thread_D1, ") must exceed lens_d + lens_fit + 1. Increase thread_margin"));
assert(!magnets_on || bq_on || magnet_clear >= 1, str("Thread M", thread_d, " cuts into the magnet holes (wall ", magnet_clear, " mm). Max lens with these magnets ~", floor(2 * (magnet_offset * sqrt(2) - magnet_d / 2 - 1) - thread_clearance) - 2 * thread_margin, " mm: use a smaller lens or magnet_d_set"));
assert(!thread_on || z_ft - ring_z >= thread_pitch, str("The lens is too thick for this plate: the ring engages ", z_ft - ring_z, " mm of thread (less than one turn). Increase plate_t, reduce seat_floor or set recess_front = false"));
if (thread_on && ring_z + ring_h > z_ft + 1e-6)
    echo(str("Note: the retaining ring sticks out ", fmt2(ring_z + ring_h - z_ft), " mm above the ", rec_front ? "front recess floor" : "front face", " (lens edge ", lens_edge_t, " mm). Use a lower ring_h or a thinner seat_floor if that is in the way"));
assert(!thread_on || ring_id < lens_d - 0.5, "The ring does not overlap the lens: increase ring_overlap");
assert(!thread_on || thread_z_clearance <= thread_pitch / 2 + 1e-9, str("thread_z_clearance is larger than half the pitch (", thread_pitch / 2, ")"));
assert(!thread_on || 2 * ring_chamfer < ring_h, "ring_chamfer is too large for ring_h");
echo(str("Rod spacing: ", 2 * rod_c, " mm"));
assert(!thread_on || z_rim + lens_edge_t <= z_ft, "The lens does not fit in the plate thickness: check plate_t / seat_floor / lens_edge_t");
if (thread_on) lens_shape_check(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg);
if (thread_on && lens_shape != "disk") echo(lens_shape_txt(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg, ring_z - z_rim));
// --- post mount ---
post_on    = post_mount != "none";
post_angle = post_mount == "right" ? 0 : post_mount == "top" ? 90 : post_mount == "left" ? 180 : 270;
lobe_angles = [for (a = [0, 90, 180, 270]) if ((!post_on || a != post_angle) && (!qm_on || a != qm_angle)) a];
post_nut_ac   = nut_ac(post_slot_w());   // across corners of the slot
post_edge     = edge_dist(post_angle);
post_slot_in  = post_edge - post_stop(nut_depth);   // inner face of the slot (from the center)
if (post_on) echo(str("Post mount (side ", post_mount, "): ", post_txt(nut_depth, "edge")));

// --- interference checks between features (for when presets are changed) ---
hinge_reach = notch_w / 2;
recess_top_half = recess_sq / 2 + recess_draft;
nut_in_x = nut_x - (nut_t(clamp_screw) + nut_fit) / 2;
nut_in_y = screw_y - (nut_af(clamp_screw) + nut_fit) / 2;
echo(str("Standard ", standard, ": plate ", plate_w, " x ", plate_h, " mm, rods ", rod_mount, ", Ø", rod_d, " rods at ", 2 * rod_c, " mm, ", magnets_on ? str("Ø", magnet_d, " magnets at ±", magnet_offset) : "no magnets", ", recess ", rec_front && rec_back ? "on both faces" : rec_front ? "front only" : rec_back ? "back only" : "none"));
assert(!has_compliant || !any_recess || nut_in_x - recess_top_half >= 0.2, str("The nut slot touches the recess: reduce recess_sq or nut_x_off (margin ", nut_in_x - recess_top_half, ")"));
assert(!has_compliant || !any_recess || (nut_in_x + nut_in_y - (recess_sq - recess_chamfer + recess_draft * sqrt(2))) / sqrt(2) >= 0.5, "The recess corner touches the nut slot: increase recess_chamfer or reduce recess_sq");
assert(!has_compliant || nut_x + nut_t(clamp_screw) / 2 + 0.8 <= rod_c - slot_w / 2, "The nut is too close to the clamp slot: increase nut_x_off");
// free distance between the thread and the nearest clamp feature (nut, screw, slot, hinge notch)
clamp_clear = min(norm([nut_in_x, nut_in_y]), norm([chan_x0, screw_y - screw_hole / 2]),
                  norm([rod_c - slot_w / 2, hinge_y - slot_w / 2]), norm([rod_c, hinge_y - hinge_reach]))
              - center_r;
assert(!post_on || post_slot_in - center_r >= 1.5, str("The post nut is too close to the thread / QM bore: use a smaller lens (wall ", post_slot_in - center_r, " mm)"));
assert(!post_on || !rec_front || post_slot_in - recess_top_half >= 0.5, "The post nut slot touches the front recess");
assert(!post_on || plate_t / 2 - post_nut_ac / 2 >= 0.6, "The plate is too thin for the post nut");
assert(!has_compliant || clamp_clear >= 1.5, str(qm_on ? str("The ", qm, " bore") : bq_on ? str("The ", bq, " groove") : str("Thread M", thread_d), " is too close to the clamp (wall ", clamp_clear, " mm): use a smaller lens"));
assert(!thread_on || !rec_front || thread_d / 2 + thread_clearance / 2 + 1 <= recess_sq / 2, str("The M", thread_d, " ring does not fit through the recess floor (", recess_sq, "): use a smaller lens or set recess_front = false"));
assert(!magnets_on || magnet_offset + magnet_d / 2 + 0.5 <= recess_sq / 2 && (recess_sq - recess_chamfer - 2 * magnet_offset) / sqrt(2) >= magnet_d / 2 + 0.5, "The magnets fall outside the recess floor: reduce magnet_d_set");
assert(!has_compliant || !any_recess || hinge_y - hinge_reach - 1 >= lobe_w / 2 + recess_draft, "The side recess notches touch the hinge: increase hinge_y_set");
assert(!has_compliant || hinge_y + hinge_reach + 1 <= screw_y - screw_hole / 2, "The hinge is too close to the screw: reduce hinge_y_set");
assert(!any_recess || lobe_reach + recess_draft + 1.5 <= plate_h / 2, "The notches come too close to the edge: reduce lobe_reach");
assert(!has_compliant || notch_cx + notch_w / 2 < plate_w / 2, "The hinge does not fit: reduce hinge_w");
// V rod seat
assert(!has_compliant || rod_d / 2 * sin(rod_v_angle / 2) >= slot_w / 2 + seat_fillet + 0.2, str("The lower V contact falls on the clamp slot: use a larger rod_v_angle (min ~", ceil(2 * asin(min(1, (slot_w / 2 + seat_fillet + 0.2) / (rod_d / 2)))), " deg)"));
// clamp and set screw nuts, corner down
assert(screw_z - nut_ac(nut_af(clamp_screw) + nut_fit) / 2 >= 0.6, "The plate is too thin for the M3 nuts: increase plate_t");
// closed rod seats
rod_center_wall = rod_c * sqrt(2) - rod_hole_r - max(center_r, qm_pocket ? qm_pocket_r : 0);
assert(!has_closed || wall_grub >= 1, str("The set screw nuts come too close to the side faces (wall ", fmt2(wall_grub), " mm, needs 1): reduce rod_play"));
assert(!has_closed || grub_len != undef, str("No stock ", rod_screw, " set screw between ", fmt1(grub_min), " (through the nut) and ", fmt1(grub_max), " mm (flush with the face)"));
assert(!has_closed || 2 * grub[4] < nut_af(rod_screw) - 1, "The opening between the nut slot and the rod hole would let the nut fall into the hole: reduce rod_play");
assert(!has_closed || rod_center_wall >= 1.5, str("The central bore is too close to the rod holes (wall ", fmt2(rod_center_wall), " mm): use a smaller lens"));
assert(!has_closed || !any_recess || (2 * rod_c - (recess_sq - recess_chamfer + recess_draft * sqrt(2))) / sqrt(2) - rod_hole_r >= 0.8, "The recess corner touches the rod holes: increase recess_chamfer or reduce recess_sq");
assert(!has_compliant || head_x - ceil(screw_len / 2) * 2 >= chan_x0 - eps, "The recommended clamp screw bottoms in its hole before the head seats: increase screw_end");
assert(!has_closed || !any_recess || rod_c - rod_hole_r - (lobe_w / 2 + recess_draft) >= 0.8, "The recess notches come too close to the rod holes: reduce lobe_w");
assert(!has_closed || wall_grub_corner >= 1, "The set screw nuts come too close to the rounded corners of the plate: reduce corner_r");
// quick-mount receptor
assert(thread_on || part != "ring", "There is no retaining ring in QM / bayonet mode: the lens goes in an adapter (parts/quick_mount)");
// bayonet receptor
assert(!bq_on || !magnets_on || magnet_offset * sqrt(2) - magnet_d / 2 - center_r >= 0.6,
       str("The bayonet groove (Ø", 2 * center_r, ") comes too close to the magnets (wall ", magnet_offset * sqrt(2) - magnet_d / 2 - center_r,
           " mm): on the 60 mm plate leave the recesses off (auto) or use magnet_d_set = 4, or use the 70 mm standard"));
assert(!bq_on || !rec_front || bq_spring_od / 2 + 0.3 <= recess_sq / 2,
       str("The bayonet spring ring (Ø", bq_spring_od, ") does not fit on the front recess floor (", recess_sq, "): use the 70 mm standard or set recess_front = false"));
assert(!bq_on || bq_seat_z - bay_floor_depth(BQ, bq_detent) >= z_fb + 0.8,
       "The bayonet groove is too deep for this plate: increase plate_t or set recess_back = false");
assert(!qm_on || !rec_front || qm_flange_d(qm) <= recess_sq - 1, str("The ", qm, " flange (Ø", qm_flange_d(qm), ") does not fit on the front recess floor (", recess_sq, "): set recess_front = false"));
assert(!qm_on || !post_on || post_angle != qm_angle, "The QM lock screw and the post mount are on the same side: change qm_screw_side or post_mount");
assert(!qm_on || qm_zs - nut_ac(nut_af(qm_screw(qm)) + 0.2) / 2 >= 0.6, "The plate is too thin below the lock screw for the QM nut: increase plate_t");
qm_nut_in = edge_dist(qm_angle) - nut_depth - (nut_t(qm_screw(qm)) + 0.2) / 2;   // inner face of the QM nut slot (from the center)
assert(!qm_on || nut_depth - (nut_t(qm_screw(qm)) + 0.2) / 2 >= 1.2, "The QM nut is too close to the edge: increase nut_depth");
assert(!qm_on || qm_nut_in - center_r >= 1.5, str("The QM nut is too close to the bore: reduce nut_depth (wall ", qm_nut_in - center_r, " mm)"));
assert(!qm_on || !rec_front || qm_nut_in - recess_top_half >= 0.5, "The QM nut slot touches the front recess");
assert(!qm_on || !qm_pocket || qm_nut_in - qm_pocket_r >= 1, "The QM nut slot touches the flange pocket: reduce nut_depth");
assert(!qm_on || qm_zs + qm_screw_hole_d / 2 <= z_ft - 0.6 && qm_zs - qm_screw_hole_d / 2 >= z_fb + 0.6 - 1e-6,
       "The QM lock screw hole breaks into a bellows recess: use plate_t = 10 with 1.5 mm recesses (QM42) or no recesses and plate_t = 10 (QM42L)");
// flange pocket (front face without recess): walls to the clamp features that reach the front face
qm_pocket_clear = min(has_compliant ? min(norm([nut_in_x, nut_in_y]), norm([rod_c - slot_w / 2, hinge_y - slot_w / 2]), norm([rod_c, hinge_y - hinge_reach])) : 1e9,
                      post_on ? post_slot_in : 1e9) - qm_pocket_r;
assert(!qm_pocket || qm_pocket_clear >= 1, str("The ", qm, " flange pocket (Ø", 2 * qm_pocket_r, ") is too close to the clamp nuts / slots (wall ", qm_pocket_clear,
       " mm): this plate is too small for a recessed flange, use qm = QM42L with plate_t = 10 and no front recess"));
assert(!qm_on || !magnets_on || !rec_front || magnet_offset * sqrt(2) - magnet_d / 2 >= qm_flange_d(qm) / 2 + 0.3, "The magnets fall under the QM flange: reduce magnet_d_set");

// ---------------------------------------------------------------------
// 2D plate outline (+x,+y quadrant; mirrored to all 4)
// ---------------------------------------------------------------------
module arm_top2d() {
    translate([rod_c, rod_c]) {
        annular_sector2d(seat_r, arm_r, -1, tip_ang);
        rotate(tip_ang) translate([seat_r + tip_r, 0]) circle(tip_r);
    }
}

module corner_void2d() {
    difference() {
        union() {
            // rod seat + slot, filleted where they meet
            closing2d(seat_fillet) union() {
                translate([rod_c, rod_c]) {
                    // body side: V with its bisector along -X (the arm pushes the rod
                    // toward the body), limited to 1 mm around the rod
                    intersection() { rotate(-90) rod_seat_v2d(rod_d, rod_v_angle, 0.01); circle(rod_d / 2 + 1); }
                    // arm side: round seat
                    intersection() { circle(seat_r); translate([0, -seat_r - 1]) square(2 * seat_r + 2); }
                }
                translate([rod_c - slot_w / 2, hinge_y]) square([slot_w, rod_c - hinge_y]);
                translate([rod_c, hinge_y]) circle(slot_w / 2);
            }
            // opening above the rod axis
            translate([open_x0, rod_c]) square([big, big]);
            // body corner rounding
            translate([open_x0 - body_corner_r, plate_h / 2 - body_corner_r])
                difference() { square([body_corner_r + eps, body_corner_r + 1]); circle(body_corner_r); }
        }
        arm_top2d();
    }
    // hinge relief notch, with rounded entry
    intersection() {
        closing2d(notch_entry_r) union() {
            translate([notch_cx, hinge_y - notch_w / 2]) square([big, notch_w]);
            translate([notch_cx, hinge_y]) circle(notch_w / 2);
            translate([plate_w / 2, hinge_y - 4 * notch_w]) square([big, 8 * notch_w]);
        }
        translate([0, hinge_y - 3 * notch_w]) square([big, 6 * notch_w]);
    }
}

module outline2d() {
    difference() {
        square([plate_w, plate_h], center = true);
        // rounded corner around each closed seat
        for (q = closed_quads) scale(q) translate([plate_w / 2 - corner_r, plate_h / 2 - corner_r])
            difference() { square(corner_r + 1); circle(corner_r); }
        for (q = compliant_quads) scale(q) corner_void2d();
        // closed V seats, the screw side facing the side face
        for (q = closed_quads) translate(rod_c * q) rotate(-90 * q[0]) rod_seat_v_closed2d(rod_d, rod_v_angle, rod_play / 2);
    }
}

// ---------------------------------------------------------------------
// Bellows recess
// ---------------------------------------------------------------------
module lobe2d() {
    hull() {
        for (s = [-1, 1]) translate([lobe_reach - lobe_r, s * (lobe_w / 2 - lobe_r)]) circle(lobe_r);
        translate([recess_sq / 2 - 5, -lobe_w / 2]) square([1, lobe_w]);
    }
}

module recess_floor2d() {
    closing2d(lobe_fillet) union() {
        offset(r = recess_corner_r) offset(delta = -recess_corner_r) chamfered_square2d(recess_sq, recess_chamfer);
        for (a = lobe_angles) rotate(a) lobe2d();
    }
}

module recess_top_cut() {
    translate([0, 0, plate_t - recess_depth])
        union() {
            drafted_convex(recess_depth, recess_draft)
                offset(r = recess_corner_r) offset(delta = -recess_corner_r) chamfered_square2d(recess_sq, recess_chamfer);
            for (a = lobe_angles) rotate(a) {
                drafted_convex(recess_depth, recess_draft) lobe2d();
                if (lobe_fillet > 0) for (s = [0, 1]) mirror([0, s, 0]) {
                    P = [recess_sq / 2, lobe_w / 2];
                    c = P + [lobe_fillet, lobe_fillet];
                    n = max(4, ceil($fn / 4));
                    for (j = [0:n - 1]) let(a0 = 180 + 90 * j / n, a1 = 180 + 90 * (j + 1) / n)
                        drafted_convex(recess_depth, recess_draft)
                            polygon([P, c + lobe_fillet * [cos(a0), sin(a0)], c + lobe_fillet * [cos(a1), sin(a1)]]);
                }
            }
        }
    // notches: vertical walls. Shrunk 0.02 mm and raised 0.2 mm into the recess
    // so they share no exact edges with the sloped wall (avoids mesh slivers)
    translate([0, 0, plate_t - recess_depth - lobe_extra_depth])
        linear_extrude(lobe_extra_depth + 0.2)
            offset(delta = -0.02) difference() { recess_floor2d(); square(recess_sq, center = true); }
}

// ---------------------------------------------------------------------
// Plate
// ---------------------------------------------------------------------
// M4 nut (corner down) + hole for the post stud. Built on the -Y side and rotated to the chosen side.
module post_features() {
    if (post_on) rotate(post_angle - 270) translate([0, -post_edge, plate_t / 2]) post_mount_cut(post_hole_d, plate_t / 2, nut_depth);
}

// Compliant clamps: M3 screw across each arm, nut in the body (corner down, open on the front face)
module clamp_screw_features() {
    for (q = compliant_quads) scale([q[0], q[1], 1]) {
        // screw clearance hole (round along its whole length)
        translate([chan_x0, screw_y, screw_z]) rotate([0, 90, 0]) cylinder(d = screw_hole, h = plate_w / 2 - chan_x0 + 1, $fn = 48);
        // head counterbore
        translate([head_x, screw_y, screw_z]) rotate([0, 90, 0]) cylinder(d = head_d, h = plate_w / 2 - head_x + 1);
        captive_nut_slot_v([nut_x, screw_y, screw_z], "x", nut_af(clamp_screw), nut_t(clamp_screw), plate_t, nut_fit);
    }
}

// Closed seats: M3 set screw at the rod height from the side face, its nut
// (corner down, open on the front face) beside the rod
module set_screw_features() {
    for (q = closed_quads) translate([rod_c * q[0], rod_c * q[1], screw_z]) scale([q[0], 1, 1]) {
        rotate([0, 90, 0]) cylinder(d = clearance_d(rod_screw), h = plate_w / 2 - rod_c + 1, $fn = 48);
        captive_nut_slot_v([(grub[0] + grub[1]) / 2, 0, 0], "x", nut_af(rod_screw), nut_t(rod_screw), plate_t - screw_z, nut_fit);
        // slit into the rod hole: the slot's own profile, narrower than the nut
        rotate(-90) rod_grub_slit(grub[0], grub[4], nut_af(rod_screw), plate_t - screw_z, nut_fit, eps);
    }
}

// Outer body: outline + chamfers + screws (no central features)
module outline_body() {
    difference() {
        chamfered_extrude(plate_t, edge_chamfer, chamfer_steps, eps) outline2d();
        clamp_screw_features();
        set_screw_features();
        post_features();
    }
}

module central_cuts() {
    // recess(es)
    // render(): the recess is hundreds of hull()s; without it the F5 preview gives up
    if (rec_front) render(convexity = 4) recess_top_cut();
    if (rec_back) translate([0, 0, plate_t / 2]) mirror([0, 0, 1]) translate([0, 0, -plate_t / 2]) render(convexity = 4) recess_top_cut();
    if (qm_on)
    {
        qm_receptor_cut(qm, qm_seat_z, edge_dist(qm_angle), qm_angle, bore_clearance = qm_bc, nut_depth = nut_depth, nut_top = plate_t, screw_hole_d = qm_screw_hole_d);
        // round pocket for the flange, so the seat face (and the screw) can sit below a face without recess
        if (qm_pocket) {
            translate([0, 0, qm_seat_z]) cylinder(r = qm_pocket_r, h = plate_t - qm_seat_z + 1);
            translate([0, 0, plate_t - 0.4]) cylinder(r1 = qm_pocket_r, r2 = qm_pocket_r + 0.4 + 2 * eps, h = 0.4 + eps);
        }
    }
    else if (bq_both) bayonet_receptor_cut_double(BQ, 0, plate_t, bq_detent);
    else if (bq_on) bayonet_receptor_cut(BQ, bq_seat_z, bq_detent, -1);
    else lens_cuts();

    // magnets
    if (magnets_on) for (sx = [-1, 1], sy = [-1, 1]) translate([sx * magnet_offset, sy * magnet_offset, 0]) {
        if (rec_front) translate([0, 0, z_ft - magnet_depth]) cylinder(d = magnet_d, h = magnet_depth + eps);
        if (rec_back) translate([0, 0, z_fb - eps]) cylinder(d = magnet_d, h = magnet_depth + eps);
    }
}

// aperture + flat ledge + centering bore + ring thread (lens_mount = "thread"), lib/lens_seat.scad
module lens_cuts() {
    lens_pilot_cut(lens_d, aperture_d, z_ledge, z_thread, z_ft, lens_fit, thread_d, thread_pitch, thread_clearance, thread_z_clearance / 2,
                   fn = thread_fn, zres = thread_zres, z_floor = z_fb);
}

module plate() { difference() { render(convexity = 4) outline_body(); central_cuts(); } }

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = max(2, plate_w / 25);
dim_z    = (part == "ring" ? ring_h : plate_t) + 0.5;
plate_notes = [str("Plate ", fmt1(plate_w), " x ", fmt1(plate_h), " x ", fmt1(plate_t), " mm, rods Ø", rod_d, " at ", fmt1(2 * rod_c), " mm"),
               str("Rods: ", rod_mount == "mixed" ? "upper through, lower compliant" : rod_mount, has_closed ? str(", ", len(closed_quads), "x ", rod_screw, " x ", grub_len, " set screw") : ""),
               str("Recess ", rec_front && rec_back ? "both faces" : rec_front ? "front" : rec_back ? "back" : "none",
                   post_on ? str(", post mount ", post_mount) : "")];
qm_notes    = [str(qm, " receptor: bore Ø", fmt2(2 * center_r), " (clearance ", fmt2(qm_bc), ")"),
               str("Lock screw ", qm_screw(qm), " x ", ceil(qm_screw_len(qm, edge_dist(qm_angle)) / 2) * 2, " (", qm_screw_side, "), hole Ø", fmt2(qm_screw_hole_d)),
               str("Nut ", fmt1(nut_depth), " mm from the edge, seat at z ", fmt1(qm_seat_z))];
bq_notes    = [str(bq, " bayonet receptor: bore Ø", fmt2(2 * bay_rb(BQ)), ", groove Ø", fmt1(2 * center_r)),
               str("Detent ", fmt2(bq_detent), ", seat at z ", fmt1(bq_seat_z), bq_both ? " and 0 (both faces)" : "", ", turn ", bay_turn(BQ), " deg clockwise"),
               str("Spring ring Ø", fmt1(bq_spring_od), ", flange ", fmt1(bay_gap(BQ)), " above the seat")];
thread_notes = [str("Thread M", thread_d, "x", thread_pitch, ", length ", fmt1(thread_len), " mm"),
                str("Clearance ", fmt2(thread_clearance), " radial + ", fmt2(thread_z_clearance), " axial"),
                str("Lens Ø", lens_d, " x ", lens_edge_t, ", bore Ø", fmt2(pilot_d), ", aperture Ø", fmt1(aperture_d)),
                str("Ring: height ", ring_h, ", ID Ø", fmt1(ring_id))];

module dims() {
    if (part == "ring") {
        dim_linear([-(thread_d - thread_clearance) / 2, 0], [(thread_d - thread_clearance) / 2, 0], str("M", thread_d, "x", thread_pitch), dim_size, dim_z);
        note_block([str("Ring M", thread_d, "x", thread_pitch, ", height ", ring_h, ", ID Ø", fmt1(ring_id)),
                    str("Clearance ", fmt2(thread_clearance), " radial + ", fmt2(thread_z_clearance), " axial")],
                   [thread_d / 2 + 5, thread_d / 2], dim_size, dim_z);
        // ring height, standing beside the ring (left: the label falls outward)
        dim_vertical([-thread_d / 2 - 2, 0], ring_h, fmt1(ring_h), dim_size);
    } else {
        dim_linear([-center_r, 0], [center_r, 0], qm_on || bq_on ? str("Ø", fmt2(2 * center_r)) : str("M", thread_d, "x", thread_pitch), dim_size, dim_z);
        dim_linear([-plate_w / 2, -plate_h / 2 - 2 * dim_size], [plate_w / 2, -plate_h / 2 - 2 * dim_size], fmt1(plate_w), dim_size, dim_z);
        note_block(concat(qm_on ? qm_notes : bq_on ? bq_notes : thread_notes, plate_notes), [plate_w / 2 + 5, plate_h / 2], dim_size, dim_z);
        // plate thickness, standing beside the right end of the bottom edge
        dim_vertical([plate_w / 2 + 2, -plate_h / 2 - 1], plate_t, fmt1(plate_t), dim_size);
    }
}

// ---------------------------------------------------------------------
// Retaining ring (external thread)
// ---------------------------------------------------------------------
module plate_ring() {
    retaining_ring(thread_d, thread_pitch, ring_h, ring_id, thread_clearance, thread_z_clearance / 2, ring_chamfer, ring_slot_w, ring_slot_d, thread_fn, thread_zres);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

if (part == "ring") plate_ring();
else if (part != "assembly") plate();   // "plate" (also "single" / "rigid" from older presets)
else {
    // section = true keeps the x >= 0 half; the ring sits on the lens, turned to match the thread
    half_section(section) color("SteelBlue") plate();
    if (thread_on) {
        half_section(section) color("Orange") ring_screwed(ring_z, z_thread, thread_pitch) plate_ring();
        half_section(section) color("PaleTurquoise", 0.8) translate([0, 0, z_rim]) lens_solid(lens_d, lens_edge_t, lens_sg);
    }
    if (show_rods) for (sx = [-1, 1], sy = [-1, 1]) %half_section(section) translate([sx * rod_c, sy * rod_c, -20]) cylinder(d = rod_d, h = plate_t + 40);
    // set screws of the closed seats, seated on the rods
    if (show_rods) for (q = closed_quads) %half_section(section) translate([rod_c * q[0], rod_c * q[1], screw_z]) rotate([0, 90 * q[0], 0])
        translate([0, 0, rod_d / 2]) cylinder(d = screw_d(rod_screw), h = grub_len, $fn = 24);
    if (show_rods && qm_on) %half_section(section) translate([0, 0, qm_seat_z]) qm_spigot_flange(qm);
    if (show_rods && bq_on) %half_section(section) bq_ghost();
    if (show_rods && bq_both) %half_section(section) translate([0, 0, plate_t]) rotate([180, 0, 0]) rotate(-bay_turn(BQ)) bq_ghost();
}

// BQ adapter outline, locked on the front seat
module bq_ghost() translate([0, 0, bq_seat_z + bay_gap(BQ)]) {
    translate([0, 0, -bay_spigot_l(BQ)]) cylinder(r = bay_R(BQ), h = bay_spigot_l(BQ));
    cylinder(d = bq_flange_d(bq), h = bq_flange_t(bq));
    bayonet_lugs(BQ);
}

// Hardware the assembly does not draw in full, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    for (q = compliant_quads) ["cap", 3, screw_len(screw_len), [q[0] * head_x, q[1] * screw_y, screw_z], [-q[0], 0, 0]],
    if (magnets_on) for (x = [-1, 1], y = [-1, 1]) each [["mag", magnet_d, magnet_depth, [x * magnet_offset, y * magnet_offset, z_ft - magnet_depth], [0, 0, 1]], ["mag", magnet_d, magnet_depth, [x * magnet_offset, y * magnet_offset, z_fb], [0, 0, 1]]],
    if (qm_on) ["grub", 4, ceil(qm_screw_len(qm, edge_dist(qm_angle)) / 2) * 2, [0, qm_d(qm) / 2 - qm_groove_depth(qm) + 0.6, qm_zs], [0, 1, 0]]
]);
