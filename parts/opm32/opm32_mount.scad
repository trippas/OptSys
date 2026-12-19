// =====================================================================
//  OptSys - OPM32 single-rod optic mount
//
//  Optic mount on one Ø6 rod, in the spirit of Newport A-Line: a 10 mm
//  "drop" (ring around the optic, sides tangent to it down to a flat
//  base). The mount is threaded onto the rod from its end; an M4 knob
//  screw (captive nut) pushes the rod into a closed V seat, and a post
//  can be fixed to the base with an M4 stud (captive nut).
//
//  Optic: a lens / objective thread (L39, M39x1, RMS, M42x1), a plain
//  bore (eyepieces, LEDs, ...), a bare lens held by a printed retaining
//  ring (thread sized from the lens), a QM42 quick-mount receptor or a
//  BQ42 bayonet receptor for the adapters in parts/quick_mount.
//
//  Printed flat in a single material (PLA / PETG), z = 0 face on the bed.
//
//  Coordinates: optical axis = Z through the origin, mount from z = 0 to
//  z = T (front face; the nut slots open on it; T = thickness, grown
//  for a thick lens). Rod axis at
//  (0, -32) for OPM32, V apex toward -X, knob on the +X side, base face
//  at y = -44.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "mount"; // [mount:Mount, ring:Retaining ring (mount = lens), assembly:Assembly (view)]
// Show the ghost rod (and the QM / BQ adapter) in the assembly
show_rod = true;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;
// Assembly cut in half through the optical axis and the rod (plane x = 0): shows the retaining ring thread fit, the lens seat, the V and the nuts
section = false;

/* [Standard] */
// Rod mount standard (lib/standards.scad)
standard = "OPM32"; // [OPM32:OPM32 - Ø6 rod 32 mm below the optical axis, base at 44 mm]

/* [Optic] */
// thread: the lens / objective screws in. lens: bare lens on a seat, held by a printed retaining ring. bore: plain bore. qm: QM42 receptor with lock screw; bayonet: BQ42 push-and-turn receptor (adapters in parts/quick_mount)
mount = "thread"; // [thread:Thread (lens / objective screws in), lens:Lens + retaining ring, bore:Plain bore, qm:QM42 quick-mount receptor (lock screw), bayonet:BQ42 bayonet receptor (push and turn)]
// Thread (lib/standards.scad). Enlarger lenses are L39; M39x1 with 0.7 clearance is the user's tested qm_adapter preset
thread = "L39"; // [L39:L39 - 39 mm x 26 TPI (enlarger lenses), M39x1:M39 x 1, RMS:RMS - 0.8 in x 36 TPI (objectives), M42x1:M42 x 1 (Pentax screw mount)]
// Diametral thread clearance (calibrate with parts/test_coupons/thread_ring_test). Keep it small: too much lets the lens start a turn early and seat tilted
thread_clearance = 0.15; // [0:0.01:1]
// Axial thread clearance: play along Z between the flanks, without loosening the radial engagement. Raise this one, not thread_clearance, if the lens is hard to screw in. Max = pitch / 2
thread_z_clearance = 0.2; // [0:0.01:0.5]
// Plain bore diameter (mount = bore): the part's diameter plus its clearance
bore_d = 23.3; // [3:0.05:60]
// 45 deg chamfer where the thread / bore meets both faces
entry_chamfer = 0.6; // [0:0.1:2]
// Diametral clearance of the Ø42 bore for the QM42 spigot (0.4 = tested fit with the M39 adapter)
qm_bore_clearance = 0.4; // [0:0.01:1]
// Diameter of the QM lock screw hole (M4: 4.5 = clearance)
qm_screw_hole_d = 4.5; // [2.5:0.05:6]
// QM lock screw ear (+Y): distance from the optical axis to its top face
qm_ear_r = 28; // [24:0.5:40]
// QM lock screw ear width
qm_ear_w = 12; // [9:0.5:20]
// Captive M4 nut of the QM lock screw: distance from the ear face to the nut center
qm_nut_depth = 3.5; // [3:0.1:10]
// Depth of the detent pocket at the end of the bayonet turn: the click (0.5 = tested)
bq_detent = 0.5; // [0:0.05:0.8]

/* [Lens and retaining ring] */
// Lens diameter, measured (mount = lens): aperture, thread and ring are derived from it
lens_d = 25.4; // [3:0.05:50]
// Lens edge thickness, measured at the rim (sets the thread length; the mount grows past `thickness` if needed)
lens_edge_t = 3; // [0.5:0.05:20]
// Lens shape: sets where the ring rests (on the curved face of a convex lens, inside the rim), so the thread length, and the lens drawn in the assembly / section. Bi- lenses: equal radii on both faces. Meniscus: use disk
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
// Minimum radial margin between lens and nominal thread diameter (the thread is rounded up to the next whole mm)
thread_margin = 2; // [0.5:0.1:10]
// Manual nominal ring thread diameter (0 = automatic: lens_d 25.4 -> M30)
ring_thread_d_set = 0; // [0:0.5:60]
// Ring thread pitch (1.5 = OptSys standard; 1 for small lenses or to fit more turns)
ring_thread_pitch = 1.5; // [0.5:0.05:3]
// Diametral thread clearance (radial play, split between mount and ring)
ring_thread_clearance = 0.2; // [0:0.05:1]
// Axial thread clearance (split between mount and ring). Max = pitch / 2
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

/* [Rod and knob] */
// Included angle of the V seat (the knob pushes the rod into it)
rod_v_angle = 100; // [60:1:150]
// Radial play on the knob side of the rod hole (the rod slides in from the rod end). 0.05 = rod_play 0.1 of the other parts (rod hole test coupon)
rod_clearance = 0.05; // [0.05:0.05:1.5]
// Knob ear: x of its face (+X side)
knob_ear_x = 11.8; // [8:0.1:25]
// Knob ear height (along Y, centered on the rod)
knob_ear_h = 11.4; // [9:0.1:25]
// Captive M4 knob nut: distance from the ear face to the nut center (5.15 = slot from x 5.0 to 8.3, 3.5 of wall to the face)
knob_nut_depth = 5.15; // [3:0.05:15]
// Knob screw hole (M4: 4.5 = clearance)
knob_hole_d = 4.5; // [3:0.05:6]

/* [Post mount] */
// Captive M4 nut in the base, for an M4 stud into a post
post_mount = true;
// Distance from the base face to the nut center
post_nut_depth = 3.5; // [3:0.1:10]
// Stud hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]

/* [Body] */
thickness = 10; // [8:0.5:20]
// Radial wall around the thread / bore / receptor
ring_wall = 2; // [1.2:0.05:6]
// Width of the flat base
base_w = 14; // [8:0.5:40]
// Distance from the optical axis to the base face (0 = from standard: 44 for OPM32)
base_y_set = 0; // [0:0.5:100]
// Outline edge chamfer (0 = none)
edge_chamfer = 0.2; // [0:0.1:2]
// Corner radius of the knob ear
ear_corner_r = 1; // [0:0.1:3]

/* [Nut slots] */
// Captive M4 nuts (knob and post) lie with their flats toward +-Z. Clearance added to across-flats, across-corners and thickness of the knob / post nut slots
nut_clearance = 0.1; // [0:0.05:0.5]

/* [Quality] */
$fn = 96;
// Thread segments per turn
thread_fn = 180;
// Thread samples per pitch along Z
thread_zres = 16;
// Steps of the outline chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
qm = "QM42";
bq = "BQ42";
BQ = bayonet_named(bq);
nut_size = "M4";

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
rod_d  = opm_rod_d(standard);
rod_y  = -opm_rod_y(standard);                                    // rod axis
base_y = -(base_y_set > 0 ? base_y_set : opm_base_y(standard));   // base face
hole_r = rod_d / 2 + rod_clearance;                               // rod hole, knob side

thread_on = mount == "thread";
lens_on   = mount == "lens";
bore_on   = mount == "bore";
qm_on     = mount == "qm";
bq_on     = mount == "bayonet";
thr_d = thread_spec_d(thread);
thr_P = thread_spec_pitch(thread);
// lens + retaining ring: aperture, seat, thread, ring; the mount grows if the lens and ring need it
aperture_d = lens_d - 2 * lens_ledge;
ring_d     = ring_thread_d_set > 0 ? ring_thread_d_set : lens_thread_d(lens_d, thread_margin);
ring_id    = lens_d - 2 * ring_overlap;
z_ledge    = seat_floor;                                                // flat ledge (axial reference)
// lens faces ([top, bottom] sag at the center, lib/lens_seat.scad)
lens_sg    = lens_sags(lens_shape, lens_edge_t, lens_center_t, lens_flat_down);
// rim bottom: on the ledge, or lifted by a convex back face resting on the ledge's inner edge
z_rim      = z_ledge + lens_rim_lift(lens_d, aperture_d, lens_sg[1]);
// centering bore up to just below the lens front face, then the ring thread
pilot_gap  = 0.5;                                                       // lens face above the bore top
z_thread   = z_rim + lens_edge_t - pilot_gap;
// the ring rests on the highest point of the lens under it (r from ring_id / 2 to the rim)
ring_z     = z_rim + lens_ring_rest(lens_d, lens_edge_t, ring_id, lens_sg[0]);
t_needed   = ring_z + lens_play + ring_h;
T          = lens_on ? max(thickness, ceil(t_needed * 2) / 2) : thickness;   // mount thickness (0.5 steps)
// largest radius of the central cut
cut_r = thread_on ? (thr_d + thread_clearance) / 2
      : lens_on   ? (ring_d + ring_thread_clearance) / 2
      : bore_on   ? bore_d / 2
      : qm_on     ? (qm_d(qm) + qm_bore_clearance) / 2
      :             bay_groove_r(BQ);
ring_r = cut_r + ring_wall;

// nut slots (knob: axis X, post: axis Y; flats toward +-Z, open on the front face)
n_af = nut_af(nut_size); n_t = nut_t(nut_size);
slot_w = nut_ac(n_af) + nut_clearance;    // across corners: width in XY
slot_d = n_t + nut_clearance;             // thickness
nut_z  = T / 2;
knob_nut_x = knob_ear_x - knob_nut_depth;
knob_slot  = [[knob_nut_x - slot_d / 2, knob_nut_x + slot_d / 2], [rod_y - slot_w / 2, rod_y + slot_w / 2]];
post_nut_y = base_y + post_nut_depth;
post_slot  = [[-slot_w / 2, slot_w / 2], [post_nut_y - slot_d / 2, post_nut_y + slot_d / 2]];
post_hole_end = post_nut_y;                      // the hole stops at the nut: a set screw bottoms on the wall behind it
post_stop  = post_slot[1][1] - base_y;           // base face to the wall behind the nut

// QM lock screw (+Y): screw 3.5 below the seat face (front face)
qm_seat_z = T;
qm_zs     = qm_seat_z - qm_screw_depth(qm);
qm_nut_in = qm_ear_r - qm_nut_depth - (nut_t(qm_screw(qm)) + 0.2) / 2;   // inner face of its slot (lib clearance 0.2)

// side of the drop: line from the base corner tangent to the ring
function side_tangent() = let(p = [base_w / 2, base_y], d = norm(p), th = atan2(p[1], p[0]) + acos(ring_r / d)) ring_r * [cos(th), sin(th)];
function side_x(y) = let(T = side_tangent()) base_w / 2 + (T[0] - base_w / 2) * (y - base_y) / (T[1] - base_y);
// distance between two axis-aligned boxes [[x0, x1], [y0, y1]]
function box_gap(a, b) = norm([max(0, b[0][0] - a[0][1], a[0][0] - b[0][1]), max(0, b[1][0] - a[1][1], a[1][0] - b[1][1])]);

// hardware
knob_reach   = knob_ear_x - rod_d / 2 + 0.5;            // ear face to the seated rod, + 0.5 to push
qm_lock_len  = qm_screw_len(qm, qm_ear_r);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
wall_nuts      = box_gap(post_slot, knob_slot);
wall_post_rod  = rod_y - hole_r - post_slot[1][1];
wall_post_base = post_slot[1][0] - base_y;
wall_post_side = side_x(post_slot[1][0]) - slot_w / 2;
wall_knob_ear  = knob_ear_h / 2 - slot_w / 2;
wall_knob_face = knob_ear_x - knob_slot[0][1];
wall_knob_rod  = knob_slot[0][0] - hole_r;
wall_ring_rod  = -rod_y - hole_r - cut_r;
wall_ring_knob = norm([knob_slot[0][0], knob_slot[1][1]]) - cut_r;
wall_nut_floor = nut_z - (n_af + nut_clearance) / 2;

assert(-base_y > ring_r + 2, str("The base (y ", base_y, ") is inside the ring (Ø", 2 * ring_r, "): use a smaller optic or a larger base_y_set"));
assert(rod_y - hole_r - base_y >= 4, "The rod hole is too close to the base: increase base_y_set");
assert(wall_ring_rod >= 1.5, str("The optic cut (Ø", 2 * cut_r, ") comes too close to the rod hole (wall ", wall_ring_rod, " mm): use a smaller optic"));
assert(wall_ring_knob >= 1.5, str("The optic cut comes too close to the knob nut (wall ", wall_ring_knob, " mm): use a smaller optic, or a larger knob_ear_x"));
assert(wall_nut_floor >= 0.6, str("The mount is too thin for the M4 nuts (floor ", wall_nut_floor, " mm): increase thickness"));
assert(wall_nuts >= 1.2, str("The post and knob nut slots are too close (wall ", wall_nuts, " mm): reduce post_nut_depth or increase knob_nut_depth"));
assert(!post_mount || wall_post_rod >= 1.2, str("The post nut comes too close to the rod hole (wall ", wall_post_rod, " mm): reduce post_nut_depth"));
assert(!post_mount || wall_post_base >= 1.2, str("The post nut is too close to the base face (wall ", wall_post_base, " mm): increase post_nut_depth"));
assert(!post_mount || wall_post_side >= 1.2, str("The base is too narrow for the post nut (side wall ", wall_post_side, " mm): increase base_w"));
assert(wall_knob_ear >= 1.2, str("The knob ear is too low for its nut (wall ", wall_knob_ear, " mm): increase knob_ear_h"));
assert(wall_knob_face >= 1.2, str("The knob nut is too close to the ear face (wall ", wall_knob_face, " mm): increase knob_nut_depth"));
assert(wall_knob_rod >= 1, str("The knob nut is too close to the rod hole (wall ", wall_knob_rod, " mm): reduce knob_nut_depth or increase knob_ear_x"));
assert(knob_ear_h / 2 >= knob_hole_d / 2 + 1.2, "The knob ear is too low for the screw hole: increase knob_ear_h");
assert(!thread_on || thread_z_clearance <= thr_P / 2 + 1e-9, str("thread_z_clearance is larger than half the pitch (", thr_P / 2, ")"));
assert(!bore_on || 2 * entry_chamfer < T, "entry_chamfer is too large");
assert(!lens_on || aperture_d > 1, "lens_ledge is too wide for this lens");
assert(!lens_on || thread_minor_d(ring_d, ring_thread_pitch) > lens_d + lens_fit + 1, str("The lens does not fit through the ring thread: the minor diameter (", thread_minor_d(ring_d, ring_thread_pitch), ") must exceed lens_d + lens_fit + 1. Increase thread_margin or ring_thread_d_set"));
assert(!lens_on || lens_edge_t - pilot_gap >= 0.5, "The lens edge is too thin for the centering bore (needs lens_edge_t >= 1)");
assert(!lens_on || ring_id < lens_d - 0.5, "The ring does not overlap the lens: increase ring_overlap");
assert(!lens_on || ring_thread_z_clearance <= ring_thread_pitch / 2 + 1e-9, str("ring_thread_z_clearance is larger than half the pitch (", ring_thread_pitch / 2, ")"));
assert(!lens_on || 2 * ring_chamfer < ring_h, "ring_chamfer is too large for ring_h");
if (lens_on) lens_shape_check(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg);
assert(lens_on || part != "ring", "There is no retaining ring for this optic: set mount = lens");
assert(!qm_on || qm_l(qm) <= T, str("The ", qm, " spigot (", qm_l(qm), " mm) is longer than the mount: increase thickness"));
assert(!qm_on || qm_ear_r - ring_r >= 2, "The QM lock screw ear does not stick out of the ring: increase qm_ear_r");
assert(!qm_on || qm_nut_in - cut_r >= 1.5, str("The QM nut is too close to the bore (wall ", qm_nut_in - cut_r, " mm): increase qm_ear_r or reduce qm_nut_depth"));
assert(!qm_on || qm_nut_depth - (nut_t(qm_screw(qm)) + 0.2) / 2 >= 1.2, "The QM nut is too close to the ear face: increase qm_nut_depth");
assert(!qm_on || qm_ear_w / 2 - (nut_af(qm_screw(qm)) + 0.2) / 2 >= 1.2, "The QM ear is too narrow for its nut: increase qm_ear_w");
assert(!qm_on || qm_zs - nut_ac(nut_af(qm_screw(qm))) / 2 - 0.1 >= 0.6, "The mount is too thin below the QM lock screw nut: increase thickness");
assert(!bq_on || qm_seat_z - bay_floor_depth(BQ, bq_detent) >= 0.8, "The bayonet groove is too deep for this mount: increase thickness");
assert(!bq_on || bayonet_spring_od(BQ, 0.6, 0.7) / 2 + 0.3 <= ring_r, "The bayonet spring ring does not fit on the front face: increase ring_wall");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
optic_txt = lens_on ? str("lens Ø", lens_d, " + retaining ring M", ring_d, " x ", ring_thread_pitch)
          : thread_on ? str("thread ", thread, " (Ø", thr_d, " x ", round(thr_P * 1000) / 1000, ", clearance ", thread_clearance, " radial + ", thread_z_clearance, " axial)")
          : bore_on   ? str("plain bore Ø", bore_d)
          : qm_on     ? str(qm, " receptor (bore Ø", 2 * cut_r, ", lock screw ", qm_screw(qm), " x ", ceil(qm_lock_len / 2) * 2, " setscrew on +Y, nut ", qm_nut_depth, " mm from the ear face)")
          :             str(bq, " bayonet receptor (groove Ø", 2 * cut_r, ", detent ", bq_detent, ", TPU spring ring from parts/quick_mount)");
if (lens_on) echo(str("Lens Ø", lens_d, " x ", lens_edge_t, " (edge) -> centering bore Ø", lens_d + lens_fit, " x ", fmt2(z_thread - z_ledge), " on a flat ledge at z = ", z_ledge,
                      ", aperture Ø", aperture_d, ", ring thread M", ring_d, " x ", ring_thread_pitch, " (z ", fmt2(z_thread), " to ", T, "), ring ", ring_h, " high, ID Ø", ring_id, ". Ring play: radial ", ring_thread_clearance, " mm, axial ",
                      round(100 * (ring_thread_z_clearance + 2 * ring_thread_clearance * tan(30))) / 100, " mm"));
if (lens_on && lens_shape != "disk") echo(lens_shape_txt(lens_d, lens_shape, lens_edge_t, lens_center_t, lens_sg, ring_z - z_rim));
if (lens_on && T > thickness) echo(str("Note: the mount grows from ", thickness, " to ", T, " mm so the lens (", lens_edge_t, " mm edge) and the ring fit"));
echo(str(standard, " mount: ", optic_txt, "; ring Ø", 2 * ring_r, ", thickness ", T, ", base ", base_w, " wide at y = ", base_y));
echo(str("Rod Ø", rod_d, " at y = ", rod_y, " in a ", rod_v_angle, " deg V (apex -X), ", rod_clearance, " mm play on the knob side. Knob: M4 screw with at least ",
         knob_reach, " mm past the ear face (x = ", knob_ear_x, "), M4 nut from x = ", knob_slot[0][0], " to ", knob_slot[0][1],
         post_mount ? str(". Post: M4 nut ", post_nut_depth, " mm from the base, M4 x ", floor((post_stop + 6) / 2) * 2, " set screw as the stud: it bottoms on the wall behind the nut, ", fmt1(post_stop), " mm from the base face, and leaves ", fmt1(floor((post_stop + 6) / 2) * 2 - post_stop), " for the post") : ""));
echo(str("Walls: knob nut to post nut ", fmt2(wall_nuts), ", knob nut to rod hole ", fmt2(wall_knob_rod), post_mount ? str(", post nut to rod hole ", fmt2(wall_post_rod)) : "", ", optic to rod hole ", fmt2(wall_ring_rod), " mm"));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module ear2d(p0, p1) {
    r = min(ear_corner_r, (p1[0] - p0[0]) / 2 - eps, (p1[1] - p0[1]) / 2 - eps);
    translate(p0) offset(r = r) offset(delta = -r) square(p1 - p0);
}

module outline2d() {
    difference() {
        union() {
            hull() {
                circle(ring_r);
                translate([-base_w / 2, base_y]) square([base_w, 0.1]);
            }
            // knob ear (+X), from inside the body
            ear2d([0, rod_y - knob_ear_h / 2], [knob_ear_x, rod_y + knob_ear_h / 2]);
            // QM lock screw ear (+Y)
            if (qm_on) ear2d([-qm_ear_w / 2, 0], [qm_ear_w / 2, qm_ear_r]);
        }
        // closed V rod seat: apex toward -X, knob side +X
        translate([0, rod_y]) rotate(-90) rod_seat_v_closed2d(rod_d, rod_v_angle, rod_clearance);
    }
}

module hardware_cuts() {
    // knob: round M4 hole along +X at mid thickness, through the captive nut
    translate([0, rod_y, nut_z]) rotate([0, 90, 0]) cylinder(d = knob_hole_d, h = knob_ear_x + 1, $fn = 48);
    captive_nut_slot_flat([knob_nut_x, rod_y, nut_z], "x", n_af, n_t, T, nut_clearance);
    // post: M4 stud hole from the base, stopping at the captive nut
    if (post_mount) {
        translate([0, base_y - 1, nut_z]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_hole_end - base_y + 1, $fn = 48);
        captive_nut_slot_flat([0, post_nut_y, nut_z], "y", n_af, n_t, T, nut_clearance);
    }
}

module body() {
    difference() {
        chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) outline2d();
        hardware_cuts();
    }
}

// thread / bore / receptor
module optic_cut() {
    if (thread_on) {
        translate([0, 0, -0.5]) internal_thread_cutter(thr_d, thr_P, T + 1, thread_clearance, thread_fn, thread_zres, thread_z_clearance);
        entry_chamfers(cut_r);
    } else if (lens_on) {
        lens_pilot_cut(lens_d, aperture_d, z_ledge, z_thread, T, lens_fit, ring_d, ring_thread_pitch, ring_thread_clearance, ring_thread_z_clearance / 2, fn = thread_fn, zres = thread_zres);
    } else if (bore_on) {
        translate([0, 0, -1]) cylinder(r = cut_r, h = T + 2);
        entry_chamfers(cut_r);
    } else if (qm_on) {
        qm_receptor_cut(qm, qm_seat_z, qm_ear_r, 90, bore_clearance = qm_bore_clearance, nut_depth = qm_nut_depth, nut_top = T, screw_hole_d = qm_screw_hole_d);
    } else {
        bayonet_receptor_cut(BQ, qm_seat_z, bq_detent, -1);
    }
}

module entry_chamfers(r) {
    if (entry_chamfer > 0) for (top = [0, 1]) translate([0, 0, top * T]) mirror([0, 0, top])
        translate([0, 0, -eps]) cylinder(r1 = r + entry_chamfer + eps, r2 = r - eps, h = entry_chamfer + eps);
}

module opm_ring() {
    retaining_ring(ring_d, ring_thread_pitch, ring_h, ring_id, ring_thread_clearance, ring_thread_z_clearance / 2, ring_chamfer, ring_slot_w, ring_slot_d, thread_fn, thread_zres);
}

module opm_mount() { difference() { render(convexity = 4) body(); optic_cut(); } }

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
dim_z    = (part == "ring" ? ring_h : T) + 0.5;
module dims() {
    if (part == "ring") {
        dim_linear([-(ring_d - ring_thread_clearance) / 2, 0], [(ring_d - ring_thread_clearance) / 2, 0], str("M", ring_d, "x", ring_thread_pitch), dim_size, dim_z);
        note_block([str("Ring M", ring_d, "x", ring_thread_pitch, ", height ", ring_h, ", ID Ø", fmt1(ring_id)),
                    str("Clearance ", fmt2(ring_thread_clearance), " radial + ", fmt2(ring_thread_z_clearance), " axial")],
                   [ring_d / 2 + 5, ring_d / 2], dim_size, dim_z);
        // ring height, standing beside the ring (left: the label falls outward)
        dim_vertical([-ring_d / 2 - 2, 0], ring_h, fmt1(ring_h), dim_size);
    } else mount_dims();
}
module mount_dims() {
    xl = -max(ring_r, base_w / 2) - 4;
    dim_linear([xl, 0], [xl, rod_y], fmt1(-rod_y), dim_size, dim_z);
    dim_linear([xl - 3 * dim_size, 0], [xl - 3 * dim_size, base_y], fmt1(-base_y), dim_size, dim_z);
    dim_linear([-base_w / 2, base_y - 2 * dim_size], [base_w / 2, base_y - 2 * dim_size], fmt1(base_w), dim_size, dim_z);
    dim_linear([-cut_r, 0], [cut_r, 0], thread_on ? thread : lens_on ? str("M", ring_d, "x", ring_thread_pitch) : str("Ø", fmt2(2 * cut_r)), dim_size, dim_z);
    dim_linear([0, base_y - 5 * dim_size], [knob_ear_x, base_y - 5 * dim_size], fmt1(knob_ear_x), dim_size, dim_z);
    note_block([str(standard, ": ", lens_on ? str("lens Ø", lens_d, " x ", lens_edge_t, lens_shape != "disk" ? str(" (", lens_shape, ", center ", lens_center_t, ")") : "", ", ring M", ring_d, "x", ring_thread_pitch) : thread_on ? str(thread, " thread, clearance ", fmt2(thread_clearance), " + ", fmt2(thread_z_clearance), " axial")
                                  : bore_on ? str("bore Ø", fmt2(bore_d)) : qm_on ? str(qm, " receptor, bore Ø", fmt2(2 * cut_r)) : str(bq, " receptor, detent ", fmt2(bq_detent))),
                str("Ring Ø", fmt1(2 * ring_r), ", thickness ", fmt1(T)),
                str("Rod Ø", rod_d, ", V ", rod_v_angle, " deg, play ", fmt2(rod_clearance)),
                str("Knob M4 >= ", fmt1(knob_reach), " past the ear"),
                post_mount ? str("Post M4 x ", floor((post_stop + 6) / 2) * 2, " set screw") : "No post mount",
                qm_on ? str("Lock screw ", qm_screw(qm), " x ", ceil(qm_lock_len / 2) * 2, " (+Y)") : ""],
               [max(ring_r, knob_ear_x) + 5, ring_r], dim_size, dim_z);
    // mount thickness, standing beside the right end of the base
    dim_vertical([max(ring_r, knob_ear_x) + 2, base_y - 1], T, fmt1(T), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

// Assembly: section = true keeps the x >= 0 half (lib/geometry.scad); the
// ring sits on the lens, turned to match the thread (lib/lens_seat.scad).
if (part == "ring") opm_ring();
else if (part != "assembly") opm_mount();
else {
    half_section(section) color("SteelBlue") opm_mount();
    if (lens_on) {
        half_section(section) color("Orange") ring_screwed(ring_z, z_thread, ring_thread_pitch) opm_ring();
        half_section(section) color("PaleTurquoise", 0.8) translate([0, 0, z_rim]) lens_solid(lens_d, lens_edge_t, lens_sg);
    }
    if (show_rod) {
        %half_section(section) translate([0, rod_y, -30]) cylinder(d = rod_d, h = T + 60);
        if (qm_on) %half_section(section) translate([0, 0, qm_seat_z]) qm_spigot_flange(qm);
        if (bq_on) %half_section(section) translate([0, 0, qm_seat_z + bay_gap(BQ)]) {
            translate([0, 0, -bay_spigot_l(BQ)]) cylinder(r = bay_R(BQ), h = bay_spigot_l(BQ));
            cylinder(d = bq_flange_d(bq), h = bq_flange_t(bq));
            bayonet_lugs(BQ);
        }
    }
}
