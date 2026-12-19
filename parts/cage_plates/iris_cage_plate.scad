// =====================================================================
//  OptSys - iris diaphragm cage plate (30 mm)
//
//  Adjustable iris in a 30 mm cage plate (Thorlabs CP20S style): clear
//  aperture Ø18 fully open, d_min at the closing stop, 10 printed leaves
//  set by a lever on the top edge. Design note: docs/design/iris_cage_plate.md.
//  The leaf geometry is checked by tools/iris_check.py (same defaults).
//
//  Stack, back to front: plate floor, rotor (lever arm through a notch in
//  the top wall, one blind slot per leaf), stator (a fixed ring on a
//  shoulder, keyed by a tab in the lever notch: one pivot hole and one
//  window per leaf), the leaves, a threaded retaining ring that bottoms on
//  the stator rim (never on the leaves or the rotor). Each leaf has two
//  pins on its back face: the pivot pin in its stator hole, the drive pin
//  through its stator window into its rotor slot. Closing turns the rotor
//  counterclockwise seen from the front: the lever moves to the left. The
//  two side faces of the notch are the stops (open and d_min).
//
//  Rods: closed V seats, M3 set screws through captive nuts from the side
//  faces (as lens_cage_plate_small). Post: captive M4 nut at the bottom.
//
//  Printed in a single material (PETG-CF or black PETG). Plate and rotor
//  back face on the bed; stator flat; ring front face on the bed; leaves
//  front face on the bed, pins up (part = leaves: all of them).
//
//  Coordinates: optical axis = Z through the origin, back face at z = 0,
//  front face at z = plate_t. Rods at (+-15, +-15), top face at y = 22,
//  base face at y = -post_h.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), plate:Plate, rotor:Rotor (with the lever), stator:Stator, leaf:One leaf, leaves:All leaves (print layout), ring:Retaining ring]
// Assembly: 0 = fully open, 1 = at the closing stop (d_min)
aperture = 0; // [0:0.05:1]
// Assembly cut in half through the optical axis (plane x = 0)
section = false;
// Show the ghost rods and set screws in the assembly
show_rods = true;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30, 44 mm plate, Ø18 iris]

/* [Iris] */
// Aperture at the closing stop (the lever's second stop)
d_min = 1.5; // [0.5:0.1:6]
// Leaf thickness (0.48 = 3 layers at 0.16). The gap for the leaves is leaf_stack x leaf_t + 0.3
leaf_t = 0.48; // [0.32:0.16:0.96]

/* [Pins and fits] */
// Pivot and drive pin diameter (printed on the leaf)
pin_d = 2.0; // [1.5:0.1:3]
// Radial clearance of the pins in the stator holes and windows and in the rotor slots (the coupon iris_test chooses it)
pin_clearance = 0.15; // [0.05:0.05:0.4]
// Radial clearance of the rotor in its pocket
rotor_clearance = 0.1; // [0.05:0.05:0.5]
// Radial clearance of the stator in its pocket
stator_clearance = 0.1; // [0.05:0.05:0.5]
// Clearance of the stator tab in the lever notch (each side)
key_clearance = 0.15; // [0.05:0.05:0.5]

/* [Lever] */
// Knob diameter (a cylinder along Z above the top face)
knob_d = 6; // [4:0.5:10]
// Knob centre: distance from the optical axis
knob_r = 26; // [24:0.5:32]
// Width of the lever arm (it runs in the notch; its sides hit the stops)
arm_w = 3; // [2:0.1:5]

/* [Retaining ring] */
// Ring thread: nominal diameter (its minor diameter must pass the stator)
ring_thread_d = 34; // [30:0.5:36]
// Ring thread pitch
ring_thread_pitch = 1.5; // [1:0.25:2]
// Diametral thread clearance (split between plate and ring)
ring_thread_clearance = 0.2; // [0:0.05:1]
// Axial thread clearance (split between plate and ring). Max = pitch / 2
ring_thread_z_clearance = 0.25; // [0:0.05:1]
// Spanner slots on the ring's front face: width
ring_slot_w = 3; // [0:0.1:6]
// Spanner slots: depth (the ring's front wall is ring_wall thick)
ring_slot_d = 0.8; // [0:0.1:1.2]
// 45 deg chamfer on both ends of the ring thread
ring_chamfer = 0.5; // [0:0.1:1]

/* [Rod clamp] */
// Diametral play of the rod in its seat
rod_play = 0.15; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it)
rod_v_angle = 100; // [60:1:150]
// Fit of the M3 set screw nuts in their slots (added to across-flats, across-corners and thickness)
rod_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Post mount] */
// Captive M4 nut at the bottom, for an M4 stud into a post
post_mount = true;
// Distance from the optical axis to the base face (the post nut keeps 1.2 mm to the ring thread)
post_h = 24; // [22:0.5:30]
// Distance from the base face to the nut centre
post_nut_depth = 3.5; // [2:0.1:6]
// Stud hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// Fit of the M4 post nut in its slot
post_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Leaf geometry (check changes with tools/iris_check.py)] */
// Number of leaves
leaves = 10; // [6:1:14]
// Angular length of a leaf, from its pivot
leaf_span = 88; // [60:1:120]
// Pivot circle radius
pivot_r = 12.4; // [10:0.05:14]
// Leaf material around the pivot (radius)
pivot_boss = 2.1; // [1.5:0.05:3]
// Leaf outer edge radius
leaf_outer_r = 14.58; // [12:0.01:15]
// Drive pin radius on the leaf (fully open)
drive_r = 13.0; // [10:0.05:14]
// Drive pin angle from the pivot (deg)
drive_angle = 14.5; // [5:0.5:30]
// Rotor (lever) rotation from fully open to the d_min stop (deg)
lever_travel = 22; // [10:0.5:40]
// Leaf inner edge outside the aperture, fully open
edge_margin = 0.3; // [0.1:0.05:1]
// Most leaves stacked over one point (tools/iris_check.py: 5 with the defaults)
leaf_stack = 5; // [2:1:8]

/* [Plate] */
// Plate thickness (the stack below must fit)
plate_t = 10; // [8:0.5:16]
// Layer height: the rotor, stator, leaf gap and ring wall land on it
layer_h = 0.16; // [0.08:0.04:0.32]
// Corner radius of the outline
corner_r = 2; // [0:0.1:6]
// Outline edge chamfer
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96; // [24:4:192]
// Thread segments per turn
thread_fn = 180; // [36:12:360]
// Thread samples per pitch along Z
thread_zres = 16; // [4:1:32]
// Samples along each pin path (slots, windows)
path_steps = 40; // [10:1:120]
// Steps of the outline chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
wall = 0.8;                 // minimum wall between cuts
aperture_d = 18;            // clear aperture, fully open (30 mm)
function snap(x) = ceil(x / layer_h - 1e-6) * layer_h;   // up to whole layers
floor_t = snap(1.6);        // back face to the rotor
rotor_t = snap(2.4);
slot_depth = snap(1.6);     // blind rotor slots, from its front face
rotor_gap = layer_h;        // rotor to stator (the rotor turns free)
stator_t = snap(1.2);
ring_wall = snap(1.4);      // ring front wall, in front of the leaves
gap_clearance = 0.3;        // added to the leaf stack
stator_proud = layer_h;     // the stator stands this much above the plate ledge: the ring presses only on it
rotor_rim = 0.6;            // rotor wall inside and outside the slots
slot_wall = 0.8;            // rotor wall between neighbour slots
shoulder = 1.0;             // stator rim on the plate, outside the rotor pocket
ring_bore_gap = 0.2;        // ring bore outside the leaves
pin_root_max = 0.3;         // cone at the root of each pin, kept inside the pin clearance
pin_tip = 0.2;              // chamfer at the tip of each pin
slot_margin = 1;            // slots and windows run this many leaf degrees past both stops

rod_gap = 0.2;              // nut slot face outside the rod surface
sliver = 0.6;
rod_screw = "M3";
post_nut = "M4";
QUADS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s     = cage_rod_spacing(standard);
sx    = s / 2;
rod_d = cage_rod_d(standard);
W     = cage_plate_w(standard);
T     = plate_t;
hole_c = rod_play / 2;
rod_hr = rod_d / 2 + hole_c;
rod_r  = sx * sqrt(2);

ap_r     = aperture_d / 2;
edge_r   = ap_r + edge_margin;
beta_stop = iris_beta(d_min, edge_r, pivot_r);       // leaf rotation at the d_min stop
k        = lever_travel / beta_stop;                  // rotor degrees per leaf degree
pin_r    = pin_d / 2;
pin_hr   = pin_r + pin_clearance;                     // holes, windows, slots (radius)
drive0   = drive_r * [cos(drive_angle), sin(drive_angle)];
slot_pts = iris_slot_path(-slot_margin, beta_stop + slot_margin, k, pivot_r, drive_r, drive_angle, path_steps);
win_pts  = iris_window_path(-slot_margin, beta_stop + slot_margin, pivot_r, drive_r, drive_angle, path_steps);
pivots   = [for (i = [0:leaves - 1]) iris_rot2([pivot_r, 0], 360 * i / leaves)];

// Z stack
leaf_gap  = snap(leaf_stack * leaf_t + gap_clearance);
z_rotor   = floor_t;
z_stator  = z_rotor + rotor_t + rotor_gap;
z_leaves  = z_stator + stator_t;
z_ring    = z_leaves + leaf_gap + ring_wall;           // ring front face
ring_h    = z_ring - z_leaves;
pivot_pin_l = stator_t - 0.2;                          // short of the rotor
drive_pin_l = stator_t + rotor_gap + slot_depth - 0.4; // 0.4 clear of the slot floor

// radii
rotor_in   = ap_r;
z_ledge    = z_leaves - stator_proud;               // plate ledge around the stator; the ring thread starts there
pin_root   = min(pin_root_max, pin_clearance - 0.05);   // root cone stays inside the hole clearance
tab_r      = W / 2 - 0.3;                           // stator tab: fills the lever notch up to the top face
rotor_out  = iris_path_rmax(slot_pts) + pin_hr + rotor_rim;
rotor_pkt  = rotor_out + rotor_clearance;
stator_out = rotor_pkt + shoulder;
stator_pkt = stator_out + stator_clearance;
ring_bore  = leaf_outer_r + ring_bore_gap;
thread_minor_r = (thread_minor_d(ring_thread_d, ring_thread_pitch) + ring_thread_clearance) / 2;
thread_r   = (ring_thread_d + ring_thread_clearance) / 2;
wall_thread_rod = rod_r - rod_hr - thread_r;
thread_chamfer  = max(0, min(0.6, floor((wall_thread_rod - wall) * 10) / 10));

// lever: arm angle in the rotor frame (fully open); the lever is centred on
// the top at half travel
arm0 = 90 - lever_travel / 2;
arm_r0 = rotor_out - 1;
module arm2d(a, r1 = knob_r) rotate(a) translate([arm_r0, -arm_w / 2]) square([r1 - arm_r0, arm_w]);
// notch: the arm swept from open to the stop, out past the plate
module notch2d() hull() { arm2d(arm0, knob_r + 6); arm2d(arm0 + lever_travel, knob_r + 6); }
function arm_poly(a) = [for (c = [[arm_r0, -arm_w / 2], [knob_r + 6, -arm_w / 2], [knob_r + 6, arm_w / 2], [arm_r0, arm_w / 2]]) iris_rot2(c, a)];

// rods (as lens_cage_plate_small, 0 deg, all four)
n_af = nut_af(rod_screw); n_t = nut_t(rod_screw);
screw_hole_d = clearance_d(rod_screw);
slot_w = nut_ac(n_af) + rod_nut_clearance;
slot_d = n_t + rod_nut_clearance;
s_in   = rod_d / 2 + rod_gap;
s_out  = s_in + slot_d;
slit_hw = sqrt(max(0, rod_hr * rod_hr - (s_in - sliver) * (s_in - sliver)));
s_face = W / 2 - sx;
grub_max = s_face - rod_d / 2;
grub_min = s_out - rod_nut_clearance / 2 - rod_d / 2;
grub_len = screw_len_fit(grub_min, grub_max, set_screw_lengths());
nut_z  = T / 2;

// post
base_y = -post_h;
p_af = nut_af(post_nut); p_t = nut_t(post_nut);
post_w = nut_ac(p_af) + post_nut_clearance;
post_d = p_t + post_nut_clearance;
post_ny  = base_y + post_nut_depth;
post_top = post_ny + post_d / 2;
post_stop = post_top - base_y;                     // base face to the wall behind the nut

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
slot_gap   = iris_path_dist(slot_pts, [for (p = slot_pts) iris_rot2(p, 360 / leaves)]) - 2 * pin_hr;
rotor_wall_in = iris_path_rmin(slot_pts) - pin_hr - rotor_in;
win_wall   = iris_path_dist(win_pts, pivots) - 2 * pin_hr;
win_wall_bore = iris_path_rmin(win_pts) - pin_hr - rotor_in;
pin_edge_out = leaf_outer_r - drive_r - pin_r;
pin_edge_in  = drive_r - pin_r - edge_r;
leaf_rmax  = max(leaf_outer_r, pivot_r + pivot_boss);
wall_nut_side  = s_face - s_out;
wall_post_thread = -post_top - (thread_r + thread_chamfer);
wall_post_base = post_nut_depth - post_d / 2;
knob_clear = knob_r * sin(arm0) - knob_d / 2 - W / 2;
// notch to the upper rod holes (the closer extreme of the arm, then mirrored)
function poly_point_dist(P, q) = min([for (i = [0:len(P) - 1]) seg_point_dist(q, P[i], P[(i + 1) % len(P)])]);
// the V seat reaches rod_seat_v_depth from the rod axis (toward the axis of the plate): conservative
wall_notch_rod = min(poly_point_dist(arm_poly(arm0), [sx, sx]), poly_point_dist(arm_poly(arm0 + lever_travel), [-sx, sx])) - rod_seat_v_depth(rod_d, rod_v_angle);
wall_nut_floor = nut_z - (n_af + rod_nut_clearance) / 2;

assert(str(standard) == "30mm", "Only the 30 mm standard so far: set standard = 30mm");
assert(d_min > 0 && d_min < aperture_d - 2, str("d_min must be between 0 and ", aperture_d - 2));
assert(z_ring <= T + eps, str("The stack (floor, rotor, stator, ", leaf_stack, " leaves of ", leaf_t, ", ring) needs ", fmt2(z_ring), " mm: increase plate_t"));
assert(slot_gap >= slot_wall - 0.01, str("The rotor slots come ", fmt2(slot_gap), " mm apart (needs ", slot_wall, "): reduce lever_travel or check the leaf geometry with tools/iris_check.py"));
assert(win_wall_bore >= 0.5, str("A stator window comes ", fmt2(win_wall_bore), " mm from the stator bore (needs 0.5): increase drive_r or reduce drive_angle"));
assert(rotor_wall_in >= rotor_rim - 0.06, str("The rotor slots come ", fmt2(rotor_wall_in), " mm from the aperture (needs ", rotor_rim, "): increase drive_r or reduce drive_angle"));
assert(win_wall >= wall, str("A stator window comes ", fmt2(win_wall), " mm from a pivot hole (needs ", wall, "): increase drive_angle"));
assert(pin_edge_out >= 0.5, str("The drive pin is ", fmt2(pin_edge_out), " mm from the leaf's outer edge (needs 0.5): reduce drive_r"));
assert(pin_edge_in >= 0.5, str("The drive pin is ", fmt2(pin_edge_in), " mm from the leaf's inner edge (needs 0.5): increase drive_r"));
assert(leaf_rmax <= ring_bore - ring_bore_gap + eps, "The pivot boss reaches past the leaf outer edge: reduce pivot_boss");
assert(stator_pkt < thread_minor_r - 0.05, str("The stator (Ø", fmt2(2 * stator_out), ") does not pass the ring thread (minor Ø", fmt2(2 * thread_minor_r), "): increase ring_thread_d"));
assert(ring_bore < stator_out - 0.8, "The ring bottoms on less than 0.8 mm of stator rim: check leaf_outer_r");
assert(wall_thread_rod >= wall, str("The ring thread M", ring_thread_d, " leaves ", fmt2(wall_thread_rod), " mm to the rod holes (needs ", wall, "): reduce ring_thread_d"));
assert(wall_nut_side >= 1, str("The rod screw nuts leave ", fmt2(wall_nut_side), " mm to the side faces (needs 1): reduce rod_nut_clearance"));
assert(grub_len != undef, str("No stock M3 set screw between ", fmt1(grub_min), " and ", fmt1(grub_max), " mm: reduce rod_nut_clearance"));
assert(2 * slit_hw < n_af - 1, str("The opening between the nut slot and the rod hole (", fmt2(2 * slit_hw), " mm) would let the nut fall into the hole: reduce rod_play"));
assert(wall_nut_floor >= 0.6, "The plate is too thin for the rod screw nuts: increase plate_t");
assert(!post_mount || wall_post_thread >= 1.2, str("The post nut comes ", fmt2(wall_post_thread), " mm from the ring thread (needs 1.2): increase post_h"));
assert(!post_mount || wall_post_base >= wall, "The post nut is too close to the base face: increase post_nut_depth");
assert(knob_clear >= 0.3, str("The knob clears the top face by ", fmt2(knob_clear), " mm at the open stop (needs 0.3): increase knob_r"));
assert(wall_notch_rod >= 1, str("The lever notch comes ", fmt2(wall_notch_rod), " mm from an upper rod hole (needs 1): reduce lever_travel or arm_w"));
assert(ring_thread_z_clearance <= ring_thread_pitch / 2 + 1e-9, "ring_thread_z_clearance is larger than half the pitch");
assert(ring_slot_d < ring_wall - 0.4, "ring_slot_d leaves less than 0.4 of the ring front wall");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("Iris cage plate ", standard, ": ", W, " x ", W / 2 + post_h, " x ", T, ", Ø", aperture_d, " -> Ø", d_min, " (leaves turn ", fmt1(beta_stop), " deg, lever ", lever_travel,
         " deg), ", leaves, " leaves of ", leaf_span, " deg x ", leaf_t, " (stack of ", leaf_stack, ": gap ", fmt2(leaf_gap), "), pins Ø", pin_d, " (pivot ", fmt1(pivot_pin_l), ", drive ", fmt1(drive_pin_l),
         " long), clearance ", pin_clearance, ". Ring M", ring_thread_d, " x ", ring_thread_pitch, ", ", fmt1(ring_h), " high, bottoms on the stator"));
echo(str("Z (layer ", layer_h, "): floor 0-", fmt2(floor_t), ", rotor ", fmt2(z_rotor), "-", fmt2(z_rotor + rotor_t), ", stator ", fmt2(z_stator), "-", fmt2(z_leaves), " (", fmt2(stator_proud), " above the plate ledge), leaves ", fmt2(z_leaves), "-", fmt2(z_leaves + leaf_gap), ", ring to ", fmt2(z_ring),
         ". Radii: rotor ", fmt2(rotor_in), "-", fmt2(rotor_out), " (pocket ", fmt2(rotor_pkt), "), stator to ", fmt2(stator_out), ", ring bore ", fmt2(ring_bore), ", thread minor ", fmt2(thread_minor_r)));
echo(str("Walls: rotor slots ", fmt2(slot_gap), " apart, ", fmt2(rotor_wall_in), " from the bore; stator window to pivot hole ", fmt2(win_wall), ", to the bore ", fmt2(win_wall_bore), "; drive pin to leaf edge ", fmt2(pin_edge_out),
         "; ring thread to rod holes ", fmt2(wall_thread_rod), "; notch to rod holes ", fmt2(wall_notch_rod), post_mount ? str("; post nut to ring thread ", fmt2(wall_post_thread)) : "",
         "; knob above the top face ", fmt2(knob_clear)));
echo(str("Hardware: 4x M3 x ", grub_len, " set screw (flat or cup point) + M3 nut for the rods", post_mount ? str("; post: M4 nut ", post_nut_depth, " mm from the base, M4 x ", floor((post_stop + 6) / 2) * 2,
         " set screw as the stud (bottoms on the wall behind the nut, ", fmt1(post_stop), " mm from the base face)") : ""));

// For scenes that `use` this file: [z_rotor, z_stator, z_leaves, beta_stop, rotor degrees per leaf degree]
function iris_stack() = [z_rotor, z_stator, z_leaves, beta_stop, k];

// ---------------------------------------------------------------------
// Plate
// ---------------------------------------------------------------------
module outline2d() {
    difference() {
        offset(r = corner_r) offset(delta = -corner_r) translate([-W / 2, base_y]) square([W, W / 2 - base_y]);
        for (q = QUADS) translate(sx * q) rotate(q[0] > 0 ? -90 : 90) rod_seat_v_closed2d(rod_d, rod_v_angle, hole_c);
    }
}

module hardware_cuts() {
    for (q = QUADS) translate(sx * q) rotate(q[0] > 0 ? 0 : 180) {
        // round set screw hole from the rod to the side face (the hex key reaches the screw)
        translate([0, 0, nut_z]) rotate([0, 90, 0]) cylinder(d = screw_hole_d, h = s_face + 2, $fn = 48);
        // captive nut, flats toward the faces, open on the front face
        captive_nut_slot_flat([(s_in + s_out) / 2, 0, nut_z], "x", n_af, n_t, T, rod_nut_clearance);
        if (slit_hw > 0) translate([0, -slit_hw, nut_z - (n_af + rod_nut_clearance) / 2]) cube([s_in + eps, 2 * slit_hw, T]);
    }
    if (post_mount) {
        translate([0, base_y - 1, nut_z]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_ny - base_y + 1, $fn = 48);
        captive_nut_slot_flat([0, post_ny, nut_z], "y", p_af, p_t, T, post_nut_clearance);
    }
}

module iris_pockets() {
    // aperture through the floor, 45 deg back chamfer
    translate([0, 0, -1]) cylinder(r = ap_r, h = floor_t + 2);
    translate([0, 0, -eps]) cylinder(r1 = ap_r + 0.6 + eps, r2 = ap_r, h = 0.6 + eps);
    // rotor pocket, stator pocket (the shoulder between them carries the stator)
    translate([0, 0, z_rotor]) cylinder(r = rotor_pkt, h = z_stator - z_rotor + eps);
    translate([0, 0, z_stator]) cylinder(r = stator_pkt, h = z_ledge - z_stator + eps);
    // lever notch, open to the front face
    translate([0, 0, z_rotor]) linear_extrude(T) notch2d();
}

module ring_thread_cut() {
    translate([0, 0, z_ledge - eps]) internal_thread_cutter(ring_thread_d, ring_thread_pitch, T - z_ledge + 0.5, ring_thread_clearance, thread_fn, thread_zres, ring_thread_z_clearance / 2);
    if (thread_chamfer > 0) translate([0, 0, T - thread_chamfer]) cylinder(r1 = thread_r, r2 = thread_r + thread_chamfer + eps, h = thread_chamfer + eps);
}

module iris_plate() {
    difference() {
        render(convexity = 6) difference() {
            chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) outline2d();
            hardware_cuts();
            iris_pockets();
        }
        ring_thread_cut();
    }
}

// ---------------------------------------------------------------------
// Rotor (z = 0 at its back face), lever arm at arm0
// ---------------------------------------------------------------------
module rotor() {
    kh = T - z_rotor;                                   // knob: from the rotor's back face to the plate's front face
    kc = knob_r * [cos(arm0), sin(arm0)];
    difference() {
        union() {
            chamfered_extrude(rotor_t, 0.3, 3, eps) union() { circle(rotor_out); arm2d(arm0, knob_r); }
            translate(kc) chamfered_extrude(kh, 0.5, chamfer_steps, eps) circle(d = knob_d);
        }
        translate([0, 0, -1]) cylinder(r = rotor_in, h = rotor_t + 2);   // bore, no chamfer (thin rim at the slot ends)
        // blind slots, open toward the front
        translate([0, 0, rotor_t - slot_depth]) linear_extrude(slot_depth + 1)
            for (i = [0:leaves - 1]) rotate(360 * i / leaves) iris_path2d(slot_pts, pin_hr, $fn = 32);
    }
}

// ---------------------------------------------------------------------
// Stator (z = 0 at its back face): pivot holes, drive pin windows, tab
// ---------------------------------------------------------------------
module stator2d() {
    difference() {
        union() {
            circle(stator_out);
            // tab in the lever notch, above the arm
            intersection() {
                offset(delta = -key_clearance) notch2d();
                difference() { circle(tab_r); circle(stator_out - 1); }
            }
        }
        circle(rotor_in);
        for (i = [0:leaves - 1]) rotate(360 * i / leaves) {
            translate([pivot_r, 0]) circle(pin_hr, $fn = 32);
            iris_path2d(win_pts, pin_hr, $fn = 32);
        }
    }
}
module stator() linear_extrude(stator_t) stator2d();   // no chamfers: the holes, windows and bore keep their walls

// ---------------------------------------------------------------------
// Leaf (leaf 0 fully open): z = 0 at its back face, pins toward -Z
// ---------------------------------------------------------------------
module leaf() iris_leaf(edge_r, leaf_outer_r, leaf_span, pivot_r, pivot_boss, drive0, leaf_t, pin_d, pivot_pin_l, drive_pin_l, pin_root, pin_tip, eps);
// leaf i turned by beta about its pivot
module leaf_at(i, beta) rotate(360 * i / leaves) translate([pivot_r, 0]) rotate(beta) translate([-pivot_r, 0]) leaf();
// print orientation: front face on the bed, pins up
module leaf_print() translate([0, 0, leaf_t]) rotate([180, 0, 0]) leaf();
leaf_c = (edge_r + leaf_outer_r) / 2 * [cos(leaf_span / 2), -sin(leaf_span / 2)];   // its middle, as printed
module leaves_print() {
    pitch = 2 * leaf_outer_r * sin(min(90, leaf_span) / 2) + 4;
    cols = ceil(leaves / 2);
    for (i = [0:leaves - 1]) translate([(i % cols) * pitch, -floor(i / cols) * pitch]) translate(-leaf_c) leaf_print();
}

// ---------------------------------------------------------------------
// Retaining ring (z = 0 at its back face, on the stator rim)
// ---------------------------------------------------------------------
module ring() {
    difference() {
        external_thread(ring_thread_d, ring_thread_pitch, ring_h, ring_thread_clearance, thread_fn, thread_zres, ring_thread_z_clearance / 2);
        translate([0, 0, -1]) cylinder(r = ap_r, h = ring_h + 2);
        translate([0, 0, -1]) cylinder(r = ring_bore, h = leaf_gap + 1);
        if (ring_chamfer > 0) for (top = [0, 1]) translate([0, 0, top * ring_h]) mirror([0, 0, top]) {
            ro = (ring_thread_d - ring_thread_clearance) / 2;
            difference() {
                translate([0, 0, -1]) cylinder(r = ro + 1, h = ring_chamfer + 1);
                translate([0, 0, -eps]) cylinder(r1 = ro - ring_chamfer, r2 = ro + eps, h = ring_chamfer + 2 * eps);
            }
        }
        // spanner slots across the front face, through the thread
        if (ring_slot_w > 0 && ring_slot_d > 0) for (a = [0, 180]) rotate(a)
            translate([ap_r - 1, -ring_slot_w / 2, ring_h - ring_slot_d]) cube([ring_thread_d / 2 - ap_r + 2, ring_slot_w, ring_slot_d + 1]);
    }
}
module ring_print() translate([0, 0, ring_h]) rotate([180, 0, 0]) ring();

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
module dims() {
    if (part == "assembly" || part == "plate") {
        dz = T + 0.5;
        dim_linear([-W / 2, W / 2 + 2 * dim_size + 6], [W / 2, W / 2 + 2 * dim_size + 6], fmt1(W), dim_size, dz);
        dim_linear([-W / 2 - 3, 0], [-W / 2 - 3, base_y], fmt2(post_h), dim_size, dz);
        dim_linear([-ap_r, 0], [ap_r, 0], str("Ø", aperture_d), dim_size, dz);
        note_block([str("Iris ", standard, ": Ø", aperture_d, " -> Ø", d_min, ", ", leaves, " leaves x ", leaf_t),
                    str("Lever ", lever_travel, " deg (leaves ", fmt1(beta_stop), " deg), closes to the left"),
                    str("Pins Ø", pin_d, ", clearance ", pin_clearance),
                    str("Ring M", ring_thread_d, "x", ring_thread_pitch, ", ", fmt1(ring_h), " high"),
                    str("4x M3 x ", grub_len, " set screw + nut"),
                    post_mount ? str("Post M4 nut, axis ", fmt2(post_h), " above the base") : "No post mount"],
                   [W / 2 + 5, W / 2], dim_size, dz);
        dim_vertical([W / 2 + 2, base_y - 1], T, fmt1(T), dim_size);
    }
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
beta  = aperture * beta_stop;
alpha = k * beta;
if (show_dims) %dims();

if (part == "plate") iris_plate();
else if (part == "rotor") rotor();
else if (part == "stator") stator();
else if (part == "leaf") leaf_print();
else if (part == "leaves") leaves_print();
else if (part == "ring") ring_print();
else {
    echo(str("Assembly at ", aperture, ": leaves ", fmt1(beta), " deg, rotor ", fmt1(alpha), " deg, aperture Ø", fmt2(min(aperture_d, iris_aperture(beta, edge_r, pivot_r)))));
    half_section(section) color("SteelBlue") iris_plate();
    half_section(section) color("SlateGray") translate([0, 0, z_rotor]) rotate(alpha) rotor();
    half_section(section) color("Goldenrod") translate([0, 0, z_stator]) stator();
    for (i = [0:leaves - 1]) half_section(section) color([0.18, 0.18, 0.2]) translate([0, 0, z_leaves]) leaf_at(i, beta);
    half_section(section) color("Orange") ring_screwed(z_leaves, z_ledge, ring_thread_pitch) ring();
    if (show_rods) {
        for (q = QUADS) %half_section(section) translate(concat(sx * q, -30)) cylinder(d = rod_d, h = T + 60);
        for (q = QUADS) %half_section(section) translate(sx * q) rotate(q[0] > 0 ? 0 : 180)
            translate([rod_d / 2, 0, nut_z]) rotate([0, 90, 0]) cylinder(d = 3, h = grub_len, $fn = 24);
    }
}
