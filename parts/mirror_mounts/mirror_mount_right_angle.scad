// =====================================================================
//  OptSys - right-angle kinematic mirror mount (30, 50 and 60 mm cages)
//
//  A 90 deg fold mirror for the cage: a triangular prism with two cage
//  faces at right angles, the mirror on a plate outside the hypotenuse,
//  tilted by two screws against a fixed pivot (as Newport OC1-MM). Design
//  note: docs/design/mirror_mount_right_angle.md.
//
//  Kinematics: three steel balls glued into 90 deg cones in the body. P is
//  the pivot (the plate rides on it with a second cone); the flat tips of
//  the A and B adjuster screws, threaded through captive nuts in the plate,
//  push on the other two. A tilts the mirror about Y (in the plane of
//  incidence), B about X. Two extension springs pull the plate onto the
//  balls; a pin through the last coil holds each end.
//
//  Optic: a cut first-surface mirror, referenced on its reflecting face by
//  three printed pads, pushed by a felt pad and a loose backing block
//  held by two screws with large washers.
//
//  Ports: a quick-mount receptor on each cage face (lib/quickmount.scad),
//  locked by a set screw from the +Y end face: QM30 on the 30 mm cage,
//  the receptor of the plates of the larger standards (QM42-EPI on 50,
//  QM42 on 60; lib/standards.scad cage_port_qm()). Printed adapters (tube
//  thread, tube sleeve, lens, ...) from parts/quick_mount/qm_adapter.scad.
//
//  Standard: the sizes that follow it (body length, beam, mirror, balls,
//  springs, post) are parameters ending in _set: 0 takes the value of the
//  standard (MM_STD below), any number overrides it.
//
//  Rods: blind bores in V seats, each locked by an M3 set screw through a
//  captive nut, from the triangular end faces. Post: captive M4 nut in the
//  -Y end face (beam horizontal with the post vertical).
//
//  Printed in a single material (PETG preferred: constant spring load).
//  Body on its bottom (hypotenuse) face, plate on its front face.
//
//  Coordinates: mirror reflecting surface = plane z = 0; the two optical
//  axes in the XZ plane at +-45 deg through the origin; cage face 1 at +X,
//  face 2 at -X, both d from the origin; body at z >= z_b, plate below it.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body, plate:Mirror plate, block:Mirror backing block, knob:Knob]
// Assembly cut by a plane y = const (keeps the +Y side; look from -Y): checks the walls between the rod screws, the balls and the springs
section = "none"; // [none:No section, rods:Through the -Y rods (y = -s/2), kinematics:Through ball B (y = -kin_y), springs:Through a spring (y = -spring_y), center:Through the optical plane (y = 0)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad); it also sets the ports (QM30 on 30, QM42-EPI on 50, QM42 on 60) and every parameter marked "0 = from standard". 16 mm later
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30 (QM30 ports), 50mm:50 mm - Ø6 rods at 50 (QM42-EPI ports), 60mm:60 mm - Ø6 rods at 60 (QM42 ports)]

/* [Ports] */
// Diametral clearance of the receptor bores on both cage faces (0.4 fitted the owner's QM42 adapters). Adapters: parts/quick_mount/qm_adapter.scad with the qm of the standard
qm_bore_clearance = 0.4; // [0:0.05:1]

/* [Optic] */
// Mirror outline. rect: long side along X, where the 45 deg footprint of the beam is sqrt(2) longer
optic_shape = "rect"; // [rect:Rectangle (full beam), square:Square, round:Round]
// Side along Y of a rect or square mirror (0 = from standard: 30 on 30, 45 on 50 / 60)
optic_w_set = 0; // [0:0.1:80]
// Side along X of a rect mirror (0 = from standard: 42 on 30, 63 on 50 / 60)
optic_l_set = 0; // [0:0.1:110]
// Diameter of a round mirror (0 = from standard: 25.4 on 30, 50.8 on 50 / 60)
optic_d_set = 0; // [0:0.1:80]
// Mirror thickness (the reflecting face stays on the pads whatever the thickness)
optic_t = 1; // [0.3:0.05:6]
// Clearance of the mirror in its pocket (added to each side length / the diameter)
optic_fit = 0.4; // [0:0.05:1.5]
// Foam or felt pad behind the mirror, uncompressed thickness
pad_t = 1; // [0:0.1:5]
// How much the backing block compresses the pad
pad_compression = 0.3; // [0:0.05:2]
// Height of the three front pads that touch the reflecting face at its corners
front_pad_h = 0.3; // [0.1:0.05:1]

/* [Adjusters] */
// Adjuster screws A and B (hex head, ISO 4017). M4x0.5 uses the M4 nut. M6x0.25: fine-adjust kit with a brass bushing pressed into the plate
adjuster = "M4"; // [M4:M4 x 0.7, M4x0.5:M4 x 0.5 (fine), M3:M3 x 0.5, M6x0.25:M6 x 0.25 (fine-adjust kit\, bushing)]
// Steel balls (bicycle shop)
ball = "3/16in"; // [3/16in:3/16 in (Ø4.76), 5/32in:5/32 in (Ø3.97)]
// Balls P (-x, +y), A (+x, +y) and B (-x, -y): x. Levers: A 2x, B 2y (0 = from standard)
kin_x_set = 0; // [0:0.5:60]
// Balls P, A, B: y (0 = from standard)
kin_y_set = 0; // [0:0.5:50]
// Tilt range each way (sets the screw length and the knob gap)
tilt_range = 4; // [1:0.5:8]
// Fit of the adjuster nuts in their pockets (added to across-flats, across-corners and thickness)
adj_nut_clearance = 0.2; // [0:0.05:0.5]
// M6x0.25 kit only: bore for the brass bushing (not measured yet: measure it)
bushing_d = 8; // [3:0.05:16]
// M6x0.25 kit only: bushing length
bushing_l = 6; // [2:0.5:15]
// Knob diameter (grows to fit the screw head)
knob_d = 14; // [8:0.5:30]
// Knob height
knob_h = 8; // [4:0.5:20]
// Knurl grooves on the knob rim
knob_ridges = 18; // [6:1:40]

/* [Springs] */
// Spring axes at (spring_x, +-spring_y): their resultant must stay inside the P-A-B triangle (0 = from standard)
spring_x_set = 0; // [-40:0.5:10]
// (0 = from standard)
spring_y_set = 0; // [0:0.5:50]
// Spring channel (Ø4 outside springs)
spring_channel_d = 5; // [3:0.1:8]
// Pin through the last coil (steel wire, nail or paper clip)
spring_pin_d = 1.5; // [1:0.05:3]
// Height of the body pin (the channel goes 2 mm higher, for the last coil) (0 = from standard)
spring_pin_z_set = 0; // [0:0.5:60]
// Spring preload: cut the spring to the pin-to-pin distance minus this
spring_preload = 8; // [0:0.5:20]

/* [Rods] */
// Rod bore depth
rod_depth = 8; // [4:0.5:15]
// Diametral play of the rod in its seat: how far the set screw travels before it locks
rod_play = 0.2; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it)
rod_v_angle = 100; // [60:1:150]
// Wall between the rod bores of the two faces (apex) and from the bores to the bottom face: sets d
rod_wall = 1.5; // [1:0.1:4]
// Fit of the M3 set screw nuts in their slots
rod_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Post mount] */
// Captive M4 nut in the -Y end face, for an M4 stud into a post
post_mount = true;
// Height of the post axis above the mirror plane (0 = from standard)
post_z_set = 0; // [0:0.5:60]
// Distance from the end face to the nut center
post_nut_depth = 3.5; // [2:0.1:10]
// Stud hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// How far the stud hole continues past the nut
post_hole_extra = 1.5; // [0:0.1:5]
// Fit of the M4 post nut in its slot
post_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Body / Plate] */
// Body length along Y (the plate is as wide). 0 = from standard: 52 on 30, 72 on 50, 80 on 60 (the port lock set screws are flush, as on the cage cube)
body_w_set = 0; // [0:0.5:120]
// Gap between the plate front and the body bottom (it limits the tilt toward the body)
gap = 1.5; // [0.5:0.1:5]
// Front lip of the plate, over the pads
lip_t = 1; // [0.6:0.1:3]
// Beam bores from each cage face to the mirror (0 = from standard: 24 on 30, 36 on 50 / 60)
beam_d_set = 0; // [0:0.5:45]
// Plate under the adjuster and cover nuts
adj_floor = 2; // [1:0.1:5]
// Side walls of the plate around its pockets
plate_wall = 1.2; // [1:0.1:4]
// Corner radius of the body's long edges (apex and bottom corners) and of the plate outline
corner_r = 3; // [0:0.5:8]
// Clearance of the backing block in the mirror pocket
block_fit = 0.2; // [0:0.05:1]
// Washers under the two block screws: they reach over the ends of the block (12 = DIN 9021 M4 / fender washer)
washer_d = 12; // [8:0.5:20]
// Washer thickness
washer_t = 1; // [0.5:0.1:3]

/* [Quality] */
$fn = 64;
// Steps of the edge chamfers (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
r2 = sqrt(2);
rod_screw = "M3";
cover_screw = "M3";
post_nut = "M4";
lip_rim = 1;            // lip kept around the window, inside the optic
pad_d = 2;              // front pads
pad_inset = 1.5;        // front pad centers from the optic edges
min_wall = 1.2;
edge_chamfer = 0.5;
post_d = 12.7;          // metric post (OPTSYS_POST_D, lib/standards.scad)

// Values of the "0 = from standard" parameters:
// [name, body_w, beam_d, optic w, optic l, optic d, kin_x, kin_y, spring_x, spring_y, spring_pin_z, post_z]
MM_STD = [
    ["30mm", 52, 24, 30, 42, 25.4, 24, 21, -10, 22, 22, 16],
    ["50mm", 72, 36, 45, 63, 50.8, 34, 30, -14, 31, 30, 22],
    ["60mm", 80, 36, 45, 63, 50.8, 34, 34, -14, 35, 30, 22],
];

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
ms    = MM_STD[search([str(standard)], MM_STD)[0]];
function from_std(v, i) = v != 0 ? v : ms[i];
body_w       = from_std(body_w_set, 1);
beam_d       = from_std(beam_d_set, 2);
kin_x        = from_std(kin_x_set, 6);
kin_y        = from_std(kin_y_set, 7);
spring_x     = from_std(spring_x_set, 8);
spring_y     = from_std(spring_y_set, 9);
spring_pin_z = from_std(spring_pin_z_set, 10);
post_z       = from_std(post_z_set, 11);
s     = cage_rod_spacing(standard);
sx    = s / 2;
rod_d = cage_rod_d(standard);
hole_r = rod_d / 2 + rod_play / 2;
W     = body_w;
bd    = ball_d(ball);
br    = bd / 2;

// plate front, body bottom and ball centers (z)
z_pf = front_pad_h + lip_t;
z_b  = z_pf + gap;
z_c  = (z_pf + z_b) / 2;
cone_apex = ball_cone_apex(bd);
cone_r    = z_c + cone_apex - z_b;                 // body cone radius at the bottom face

// rod cuts in a face (local: x toward the hypotenuse, y = Y, z outward)
// Set screw nuts centered between the rod hole and the end face: the rod
// hole stays closed, and the outer wall (it carries the screw load: the
// screw pushes the nut outward) is as thick as the inner one.
rod_nut_wall = ((W / 2 - sx) - hole_r - (nut_t(rod_screw) + rod_nut_clearance)) / 2;
g        = rod_grub_slot(rod_d, rod_play, rod_screw, rod_nut_clearance, hole_r + rod_nut_wall - rod_d / 2);
dep_slot = rod_depth / 2 + g[3] / 2;
rod_reach = max(rod_depth + hole_r, dep_slot + g[2] / 2);   // depth + in-plane extent, worst cut

// ports: a QM receptor on each cage face; its lock set screw comes from
// the +Y end face, through a captive nut centered between the bore and the
// end face (slot open on the cage face)
qm      = cage_port_qm(standard);
port_R  = qm_d(qm) / 2;
port_rb = port_R + qm_bore_clearance / 2;
port_depth = qm_l(qm) + 0.5;
port_zs = -qm_screw_depth(qm);
lock_screw = qm_screw(qm);
port_nut_depth = (W / 2 - port_rb) / 2;           // nut center from the end face
lock_min = W / 2 - (port_R - qm_groove_depth(qm) / 2);   // reaches into the groove
lock_max = W / 2 - (port_R - qm_groove_depth(qm));       // flush when it bottoms
lock_len = screw_len_fit(lock_min, lock_max, set_screw_lengths());
// d: the rod cuts of the two faces must not meet near the apex (note's
// formula) nor reach the body bottom near the hypotenuse
d_apex = rod_reach + sx + rod_wall;
d_hyp  = rod_reach + sx + r2 * (z_b + rod_wall);
d_port = port_depth + port_rb + r2 * (z_b + rod_wall);     // the port bores near the bottom face
d      = ceil(max(d_apex, d_hyp, d_port) * 10) / 10;
apex_z = d * r2;
hyp_x  = d * r2 - z_b;                             // half length of the bottom face

// face 1 local (x, z) -> world (x, z)
function f1(lx, lz) = [(d + lx + lz) / r2, (d - lx + lz) / r2];
module face(sd) { mirror([sd < 0 ? 1 : 0, 0, 0]) translate(d * [1, 0, 1] / r2) rotate([0, 45, 0]) children(); }

// kinematics
P = [-kin_x, kin_y]; A = [kin_x, kin_y]; B = [-kin_x, -kin_y];
KIN = [P, A, B];
lever_A = 2 * kin_x;
lever_B = 2 * kin_y;
ap     = adjuster_size(adjuster);
pitch  = adjuster_pitch(adjuster);
bushed = adjuster_held(adjuster) == "bushing";
res_A  = adjuster_mrad(pitch, lever_A);
res_B  = adjuster_mrad(pitch, lever_B);
a_af = nut_af(ap) + adj_nut_clearance;
a_ac = nut_ac(nut_af(ap)) + adj_nut_clearance;
a_t  = nut_t(ap) + adj_nut_clearance;
z_tip = z_c - br;                                  // adjuster tip on its ball
z_nt  = z_tip - gap - 0.5;                         // nut (bushing) top: the ball never reaches it
z_nb  = z_nt - a_t;
z_back = bushed ? z_nt - bushing_l : z_nb - adj_floor;
T_p   = z_pf - z_back;                             // plate thickness
z_felt = -(optic_t + pad_t - pad_compression);     // back of the pad = front of the backing block

// optic
// optic size, useful beam, window and front pads (lib/optic_holder.scad):
// two pads at the corners of the -Y long side, one in the middle of the +Y
// side, outside the window; the mirror center, where the backing block
// pushes, is well inside their triangle
osz = optic_size(optic_shape, from_std(optic_w_set, 3), from_std(optic_l_set, 4), from_std(optic_d_set, 5));
o_l = osz[0]; o_w = osz[1];
ox = o_l / 2; oy = o_w / 2;
Du  = optic_aperture(optic_shape, osz, beam_d, lip_rim, z_pf);
win = optic_window(Du);
PADS = optic_pads(optic_shape, osz, pad_inset);
function in_window(p, grow) = optic_in_window(p, win, z_pf, grow);

// block screws (M3 into captive nuts open toward the front, flats toward X):
// their washers reach over the ends of the backing block
c_af = nut_af(cover_screw) + adj_nut_clearance;
c_ac = nut_ac(nut_af(cover_screw)) + adj_nut_clearance;
c_t  = nut_t(cover_screw) + adj_nut_clearance;
cover_x = ox + optic_fit / 2 + plate_wall + c_af / 2;
z_cnb = z_back + adj_floor;                        // block screw nut bottom
cover_len = screw_len(washer_t + adj_floor + c_t + 0.5);
cover_tip = z_back - washer_t + cover_len;
block_x = ox + optic_fit / 2 - block_fit / 2;      // end of the block along X
block_c = min(edge_chamfer, (z_felt - z_back) / 4);   // its edge chamfer
washer_over = block_x - block_c - (cover_x - washer_d / 2);  // flat bearing of each washer on the block

// springs
pin_hole = spring_pin_d + 0.2;
sc_top   = spring_pin_z + 2;
groove_l = spring_channel_d + 6;
z_pin_p  = z_back + pin_hole / 2;                  // plate pin, in its back groove
pin_to_pin = spring_pin_z - z_pin_p;
spring_cut = pin_to_pin - spring_preload;
stretch  = max(abs(spring_x + kin_x), kin_y + spring_y) * tan(tilt_range);

// plate outline
Xp = ceil(2 * (max(kin_x + (bushed ? bushing_d / 2 : a_ac / 2), cover_x + c_af / 2, abs(spring_x) + spring_channel_d / 2) + plate_wall)) / 2;

// adjuster screw: head in the knob, tip on the ball; the knob keeps 1 mm
// from the plate at the end of the travel
travel  = max(lever_A, lever_B) * tan(tilt_range);
k_head  = hex_head_k(ap);
kd      = max(knob_d, nut_ac(nut_af(ap)) + 4);
adj_len_min = (knob_h - k_head) + travel + 1 + (z_tip - z_back);
adj_len = screw_len(adj_len_min);
k_gap   = adj_len - (knob_h - k_head) - (z_tip - z_back);   // knob front to plate back
z_kb    = z_back - k_gap - knob_h;                          // knob bottom
// tilt toward the body before the plate touches it
tilt_in_A = atan(gap / (Xp + kin_x));
tilt_in_B = atan(gap / (W / 2 + kin_y));

// rod set screws: flush with the end face, at least through the nut
grub_max = W / 2 - sx - rod_d / 2;
grub_min = g[1] - rod_nut_clearance / 2 - rod_d / 2;
grub_len = screw_len_fit(grub_min, grub_max, set_screw_lengths());

// post
p_w  = nut_ac(nut_af(post_nut)) + post_nut_clearance;
p_af = nut_af(post_nut) + post_nut_clearance;
p_t  = nut_t(post_nut) + post_nut_clearance;
post_ny  = -W / 2 + post_nut_depth;
post_end = post_ny + p_t / 2 + post_hole_extra;

// ---------------------------------------------------------------------
// Wall checks: every cut as a prism [polygon in XZ, [y0, y1]]
// ---------------------------------------------------------------------
function yr(a, b) = [min(a, b), max(a, b)];
function box_xz(x0, x1, z0, z1) = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function rect_xz(sd, l0, l1, z0, z1) = [for (p = [[l0, z0], [l1, z0], [l1, z1], [l0, z1]]) let(w = f1(p[0], p[1])) [sd * w[0], w[1]]];
v_depth = rod_seat_v_depth(rod_d, rod_v_angle);
cl3 = clearance_d(rod_screw);
cl_lock = clearance_d(lock_screw);
ROD_CUTS = [for (sd = [1, -1], qx = [-1, 1], qy = [-1, 1]) let(cx = qx * sx) each [
    [rect_xz(sd, cx - hole_r, cx + hole_r, -rod_depth, 0), yr(qy * (sx - v_depth), qy * (sx + hole_r))],
    [rect_xz(sd, cx - g[2] / 2, cx + g[2] / 2, -dep_slot, 0), yr(qy * (sx + g[0]), qy * (sx + g[1]))],
    [rect_xz(sd, cx - cl3 / 2, cx + cl3 / 2, -rod_depth / 2 - cl3 / 2, -rod_depth / 2 + cl3 / 2), yr(qy * sx, qy * W / 2)]]];
sy0 = spring_y - spring_channel_d / 2 - 1.5;       // body pin hole end
// [name, prism]
BASE_FEATURES = concat(
    [for (i = [0:2]) let(k = KIN[i]) [["ball P", "ball A", "ball B"][i], [box_xz(k[0] - cone_r, k[0] + cone_r, z_b, z_c + cone_apex), [k[1] - cone_r, k[1] + cone_r]]]],
    [for (sy = [1, -1]) each [
        [str("spring ", sy > 0 ? "+Y" : "-Y"), [box_xz(spring_x - spring_channel_d / 2, spring_x + spring_channel_d / 2, z_b, sc_top), yr(sy * (spring_y - spring_channel_d / 2), sy * (spring_y + spring_channel_d / 2))]],
        [str("spring ", sy > 0 ? "+Y" : "-Y"), [box_xz(spring_x - pin_hole / 2, spring_x + pin_hole / 2, spring_pin_z - pin_hole / 2, spring_pin_z + pin_hole / 2), yr(sy * sy0, sy * W / 2)]]]],
    post_mount ? [["post", [box_xz(-p_w / 2, p_w / 2, z_b, post_z + p_af / 2), [post_ny - p_t / 2, post_ny + p_t / 2]]],
                  ["post", [box_xz(-post_hole_d / 2, post_hole_d / 2, post_z - post_hole_d / 2, post_z + post_hole_d / 2), [-W / 2, post_end]]]] : []);
// port lock screws: channel and nut slot (as cut by qm_receptor_cut; the slot opens on the cage face)
PORT_FEATURES =
    [for (sd = [1, -1]) let(n = str("port ", sd > 0 ? "+X" : "-X"), ny = W / 2 - port_nut_depth,
                             naf = nut_af(lock_screw) + rod_nut_clearance, nt = nut_t(lock_screw) + rod_nut_clearance) each [
        [n, [rect_xz(sd, -cl_lock / 2, cl_lock / 2, port_zs - cl_lock / 2, port_zs + cl_lock / 2), [port_R - 1, W / 2]]],
        [n, [rect_xz(sd, -naf / 2, naf / 2, port_zs - nut_ac(nut_af(lock_screw)) / 2 - 0.1, 0), [ny - nt / 2, ny + nt / 2]]]]];
FEATURES = concat(BASE_FEATURES, PORT_FEATURES);
// port bore to the rod holes and to the rod set screw nut slots; adapter flange to the rods
wall_port_rod  = sx * r2 - hole_r - port_rb;
wall_port_grub = norm([sx - g[2] / 2, sx + g[0]]) - port_rb;
gap_flange_rod = sx * r2 - rod_d / 2 - qm_flange_d(qm) / 2;
WALLS_ROD = [for (f = FEATURES) [min([for (c = ROD_CUTS) prism_dist(c, f[1])]), f[0]]];
WALLS_FEAT = [for (i = [0:len(FEATURES) - 1], j = [0:len(FEATURES) - 1]) if (i < j && FEATURES[i][0] != FEATURES[j][0])
    [prism_dist(FEATURES[i][1], FEATURES[j][1]), str(FEATURES[i][0], " - ", FEATURES[j][0])]];
function worst(L) = [for (w = L) if (w[0] == min([for (v = L) v[0]])) w][0];
w_rod  = worst(WALLS_ROD);
w_feat = worst(WALLS_FEAT);
// to the cage faces (all features) and to the end faces (balls, springs)
wall_face = min([for (f = BASE_FEATURES) d - max([for (p = f[1][0]) (abs(p[0]) + p[1]) / r2])]);
wall_end  = W / 2 - max(kin_y + cone_r, spring_y + spring_channel_d / 2);
// rounded long edges of the body: arcs [center, start angle, end angle] in
// the XZ profile (right half; the cuts are mirrored onto it with abs(x)).
// Wall = distance from every cut outline (sampled) to the arcs.
ARCS = [[[hyp_x - corner_r / tan(22.5), z_b + corner_r], -90, 45],
        [[0, apex_z - corner_r * r2], 45, 90]];
function arc_dist(p, a) = let(v = p - a[0], ang = atan2(v[1], v[0]))
    ang >= a[1] && ang <= a[2] ? abs(norm(v) - corner_r)
    : min(norm(p - (a[0] + corner_r * [cos(a[1]), sin(a[1])])), norm(p - (a[0] + corner_r * [cos(a[2]), sin(a[2])])));
function outline_pts(P) = [for (i = [0:len(P) - 1], t = [0:0.1:0.95]) P[i] + t * (P[(i + 1) % len(P)] - P[i])];
function round_wall(P) = min([for (p = outline_pts(P), a = ARCS) arc_dist([abs(p[0]), p[1]], a)]);
WALLS_ROUND = concat([[min([for (c = ROD_CUTS) round_wall(c[0])]), "the rod bores and set screws"]],
                     [for (f = FEATURES) [round_wall(f[1][0]), f[0]]]);
w_round = corner_r > 0 ? worst(WALLS_ROUND) : [1e9, ""];

// plate (XY): adjuster nuts (flats toward +-Y), cover nuts (flats toward +-X), springs, mirror pocket
function hex_xy(c, ac, rot) = [for (i = [0:5]) c + ac / 2 * [cos(60 * i + rot), sin(60 * i + rot)]];
function circle_xy(c, dd) = [for (i = [0:23]) c + dd / 2 * [cos(15 * i), sin(15 * i)]];
POCKET_XY = optic_shape == "round" ? circle_xy([0, 0], o_w + optic_fit)
          : [[-ox, -oy], [ox, -oy], [ox, oy], [-ox, oy]] + [for (i = [0:3]) optic_fit / 2 * [i == 0 || i == 3 ? -1 : 1, i < 2 ? -1 : 1]];
ADJ_XY = [for (k = [A, B]) bushed ? circle_xy(k, bushing_d) : hex_xy(k, a_ac, 0)];
COV_XY = [for (sxx = [-1, 1]) hex_xy([sxx * cover_x, 0], c_ac, 30)];
SPR_XY = [for (sy = [1, -1]) circle_xy([spring_x, sy * spring_y], spring_channel_d)];
wall_plate_in = min([for (q = concat(ADJ_XY, COV_XY, SPR_XY)) convex_dist(q, POCKET_XY)]);
wall_plate_mix = min(concat([for (a = ADJ_XY, c = concat(COV_XY, SPR_XY)) convex_dist(a, c)], [for (c = COV_XY, sp = SPR_XY) convex_dist(c, sp)]));
wall_plate_out = min([for (q = concat(ADJ_XY, COV_XY, SPR_XY), p = q) min(Xp - abs(p[0]), W / 2 - abs(p[1]))]);
// spring resultant inside the P-A-B triangle (distance to the A-B side)
res_AB = let(a = A, b = B, n = [b[1] - a[1], a[0] - b[0]] / norm(b - a)) ([spring_x, 0] - a) * n;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(ms != undef && qm != undef, "Only the 30mm, 50mm and 60mm standards for now");
assert(w_rod[0] >= min_wall, str("The rod bores / set screws come ", fmt2(w_rod[0]), " mm from ", w_rod[1], " (needs ", min_wall, "): move it (kin_x_set, kin_y_set, spring_x_set, spring_y_set, spring_pin_z_set, post_z_set)"));
assert(w_feat[0] >= min_wall, str("Wall ", w_feat[1], " is ", fmt2(w_feat[0]), " mm (needs ", min_wall, "): move one of them"));
assert(wall_face >= min_wall, str("A ball cone, spring channel or the post nut comes ", fmt2(wall_face), " mm from a cage face: lower spring_pin_z_set or post_z_set"));
assert(w_round[0] >= min_wall, str("corner_r is too large: the rounded body edges come ", fmt2(w_round[0]), " mm from ", w_round[1], " (needs ", min_wall, ")"));
assert(wall_end >= min_wall,str("A ball cone or spring channel comes ", fmt2(wall_end), " mm from an end face: increase body_w_set or reduce kin_y_set / spring_y_set"));
assert(gap / 2 < br / r2 - 0.3, "gap is too large for the balls: the pivot ball would not touch both cones");
assert(Du >= 5, str("The optic is too small for a useful beam (", fmt1(Du), " mm)"));
assert(min([for (p = PADS) in_window(p, pad_d / 2)]) >= 1, "The front pads fall inside the beam window: use a larger optic");
assert(z_back <= z_felt - 1, str("The plate is too thin for the mirror and its pad (backing block ", fmt2(z_felt - z_back), " mm): reduce optic_t or pad_t"));
assert(washer_over >= 1, str("The block screw washers reach only ", fmt2(washer_over), " mm over the backing block (needs 1): use larger washers (washer_d ", fmt1(2 * (cover_x - block_x + block_c + 1)), ")"));
assert(wall_plate_in >= min_wall, str("A plate nut or spring channel comes ", fmt2(wall_plate_in), " mm from the mirror pocket: move kin_x_set / kin_y_set / spring_y_set"));
assert(wall_plate_mix >= min_wall, str("Two plate pockets are ", fmt2(wall_plate_mix), " mm apart: move kin_x_set / kin_y_set / spring_x_set"));
assert(wall_plate_out >= plate_wall - eps, str("A plate pocket comes ", fmt2(wall_plate_out), " mm from the plate edge: increase body_w_set or reduce kin_y_set / spring_y_set"));
assert(cover_tip <= z_b - 0.5, "The block screws would reach the body: reduce adj_floor");
assert(res_AB > 2, "The spring resultant is outside the P-A-B triangle: move spring_x_set / spring_y_set");
assert(spring_cut > 2, str("The pins are only ", fmt1(pin_to_pin), " mm apart: raise spring_pin_z_set or reduce spring_preload"));
assert(min(wall_port_rod, wall_port_grub) >= min_wall, str("The ", qm, " port bore comes ", fmt2(min(wall_port_rod, wall_port_grub)), " mm from the rod holes / set screw nuts: reduce qm_bore_clearance"));
assert(gap_flange_rod >= 0.5, str("The ", qm, " adapter flange comes ", fmt2(gap_flange_rod), " mm from the rods"));
assert(lock_len != undef, str("No stock ", lock_screw, " set screw between ", fmt1(lock_min), " and ", fmt1(lock_max), " mm for the port lock: change body_w_set"));
assert(rod_nut_wall >= min_wall,str("The rod set screw nuts leave ", fmt2(rod_nut_wall), " mm to the rod hole and to the end face (needs ", min_wall, "): increase body_w_set"));
assert(g[4] == 0, "The rod set screw nut slots open into the rod holes: increase body_w_set");
assert(grub_len != undef,str("No stock ", rod_screw, " set screw between ", fmt1(grub_min), " and ", fmt1(grub_max), " mm: increase body_w_set"));
assert(adj_len != undef, str("No stock ", ap, " screw of ", fmt1(adj_len_min), " mm: reduce knob_h or tilt_range"));
assert(post_nut_depth - p_t / 2 >= 1, "The post nut is too close to the end face: increase post_nut_depth");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
if (d_hyp > d_apex) echo(str("Note: d = ", d, " is set by the rod bores near the hypotenuse (", rod_wall, " mm to the bottom face); the apex alone needs ", fmt2(d_apex)));
if (bushed) echo(str("Note: the M6x0.25 bushing is not measured yet: check bushing_d (", bushing_d, ") and bushing_l (", bushing_l, ") against the kit"));
echo(str("Note: the plate touches the body after ", fmt1(tilt_in_A), " deg (A) / ", fmt1(tilt_in_B), " deg (B) toward it (gap ", gap, "); away from it the range is ", tilt_range, " deg"));
echo(str(standard, " right-angle mirror mount: d = ", d, " (faces ", fmt1(2 * d), " along the slope), body ", fmt1(2 * hyp_x), " x ", W, " x ", fmt1(apex_z - z_b), ", plate ", 2 * Xp, " x ", W, " x ", fmt1(T_p), ". Mirror ",
         optic_shape == "round" ? str("Ø", o_w) : str(o_l, " (X) x ", o_w, " (Y)"), " x ", optic_t, ", clear aperture Ø", fmt1(Du), " (footprint ", fmt1(Du), " x ", fmt1(Du * r2), " on the mirror)"));
echo(str("Adjusters ", adjuster, " (pitch ", pitch, "): A ", fmt1(res_A), " mrad per turn (lever ", lever_A, "), B ", fmt1(res_B), " mrad per turn (lever ", lever_B, "); the beam turns twice as much. Screws: 2x ", ap,
         " x ", adj_len, " hex head (ISO 4017) in the knobs, ", bushed ? "bushings" : str(ap, " nuts"), ", travel +-", fmt1(travel), ". Balls: 3x ", ball, " (Ø", fmt2(bd), "), glued into the body"));
echo(str("Springs: Ø4 extension, pin to pin ", fmt1(pin_to_pin), " mm: cut them to ", fmt1(spring_cut), " (preload ", spring_preload, "); the stretch changes up to +-", fmt1(stretch), " over +-", tilt_range,
         " deg. Pins Ø", spring_pin_d, ": body ", fmt1(W / 2 - sy0), " long from the end faces, plate ", groove_l, " in the back grooves"));
echo(str("Rods Ø", rod_d, " at ", s, ", ", rod_depth, " deep in ", rod_v_angle, " deg V seats: 8x ", rod_screw, " x ", grub_len, " set screw + nut from the end faces (nut ", fmt2(rod_nut_wall), " from the rod hole and from the end face). Ports: ", qm, " receptors (bore Ø", fmt2(2 * port_rb), "), ", lock_screw, " x ", lock_len, " set screw + nut from the +Y end face. Backing block: 2x ", cover_screw, " x ", cover_len, " + nut + Ø", washer_d, " washer (", fmt1(washer_over), " mm over the block)",
         post_mount ? str(". Post: M4 nut ", post_nut_depth, " mm from the -Y end face, stud ", fmt1(post_end + W / 2), " mm into the body") : ""));
echo(str("Walls: rods to ", w_rod[1], " ", fmt2(w_rod[0]), ", ", w_feat[1], " ", fmt2(w_feat[0]), ", to the cage faces ", fmt2(wall_face), ", to the end faces ", fmt2(wall_end),
         corner_r > 0 ? str(", rounded edges to ", w_round[1], " ", fmt2(w_round[0])) : "",
         ", port bore to the rods ", fmt2(min(wall_port_rod, wall_port_grub)), ", adapter flange to the rods ", fmt2(gap_flange_rod),
         "; plate: pockets to the mirror ", fmt2(wall_plate_in), ", between pockets ", fmt2(wall_plate_mix), ", to the edges ", fmt2(wall_plate_out)));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
// XZ profile: the triangle with its three long edges rounded
module body2d() {
    offset(r = corner_r) offset(delta = -corner_r) polygon([[-hyp_x, z_b], [hyp_x, z_b], [0, apex_z]]);
}

module body() {
    render(convexity = 6) difference() {
        // along Y, with the outline edges of both end faces chamfered
        rotate([90, 0, 0]) translate([0, 0, -W / 2]) chamfered_extrude(W, edge_chamfer, chamfer_steps, eps) body2d();
        for (sd = [1, -1]) face(sd) {
            translate([0, 0, -d - 2]) cylinder(d = beam_d, h = d + 3, $fn = 96);
            // QM receptor: bore with its entry chamfer, lock set screw from the +Y end face, captive nut
            qm_receptor_cut(qm, 0, W / 2, 90, qm_bore_clearance, port_nut_depth, undef, rod_nut_clearance,
                            z_bottom = -port_depth, $fn = 96);
            for (qx = [-1, 1], qy = [-1, 1]) translate([qx * sx, qy * sx, 0]) mirror([0, qy < 0 ? 1 : 0, 0]) {
                rod_grub_seat_cut(rod_d, rod_v_angle, rod_play, rod_screw, rod_nut_clearance,
                                  -rod_depth, 0, -rod_depth / 2, 0, W / 2 - sx + 1, g[0] - rod_d / 2);
                // entry chamfer of the rod seat (guides the rod in)
                translate([0, 0, -edge_chamfer]) drafted_convex(edge_chamfer, edge_chamfer, eps) rod_seat_v_closed2d(rod_d, rod_v_angle, rod_play / 2);
            }
        }
        for (k = KIN) translate([k[0], k[1], z_c]) ball_cone_cut(bd, z_c - z_b + 1);
        for (sy = [1, -1]) {
            translate([spring_x, sy * spring_y, z_b - 1]) cylinder(d = spring_channel_d, h = sc_top - z_b + 1, $fn = 32);
            translate([spring_x, sy * sy0, spring_pin_z]) rotate([sy > 0 ? -90 : 90, 0, 0]) cylinder(d = pin_hole, h = W / 2 - sy0 + 1, $fn = 16);
        }
        if (post_mount) {
            translate([0, -W / 2 - 1, post_z]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_end + W / 2 + 1, $fn = 48);
            // nut slot open toward the bottom face (drop the nut in before fitting the plate)
            translate([0, post_ny, post_z]) mirror([0, 0, 1])
                captive_nut_slot_flat([0, 0, 0], "y", nut_af(post_nut), nut_t(post_nut), post_z - z_b, post_nut_clearance);
        }
    }
}

// ---------------------------------------------------------------------
// Plate, backing block, knob
// ---------------------------------------------------------------------
module optic2d(off = 0) { optic_outline2d(optic_shape, osz, off); }
module plate2d() { offset(r = corner_r) offset(delta = -corner_r) square([2 * Xp, W], center = true); }

module plate() {
    render(convexity = 6) difference() {
        union() {
            difference() {
                translate([0, 0, z_back]) chamfered_extrude(T_p, edge_chamfer, chamfer_steps, eps) plate2d();
                optic_seat_cut(optic_shape, osz, optic_fit, z_back, front_pad_h, z_pf, win);
            }
            // three pads on the reflecting face, under the lip
            optic_front_pads(PADS, pad_d, front_pad_h);
        }
        // pivot cone (the ball is glued in the body)
        translate([P[0], P[1], z_c]) mirror([0, 0, 1]) ball_cone_cut(bd, z_pf - z_c + 1);
        // adjusters: screw hole, nut pocket open toward the front (the screw pushes the nut back)
        for (k = [A, B]) translate([k[0], k[1], 0]) {
            translate([0, 0, z_back - 1]) cylinder(d = clearance_d(ap), h = T_p + 2, $fn = 32);
            if (bushed) {
                translate([0, 0, z_back - 1]) cylinder(d = bushing_d, h = z_nt - z_back + 1, $fn = 48);
                translate([0, 0, z_nt - eps]) cylinder(d = max(clearance_d(ap), bd + 1), h = z_pf - z_nt + 1, $fn = 32);
            } else translate([0, 0, z_nb]) cylinder(d = a_ac, h = z_pf - z_nb + 1, $fn = 6);
        }
        // block screws and their nuts, open toward the front
        for (sxx = [-1, 1]) translate([sxx * cover_x, 0, 0]) {
            translate([0, 0, z_back - 1]) cylinder(d = clearance_d(cover_screw), h = T_p + 2, $fn = 24);
            translate([0, 0, z_cnb]) rotate(30) cylinder(d = c_ac, h = z_pf - z_cnb + 1, $fn = 6);
        }
        // spring channels and the pin grooves across the back
        for (sy = [1, -1]) {
            translate([spring_x, sy * spring_y, z_back - 1]) cylinder(d = spring_channel_d, h = T_p + 2, $fn = 32);
            translate([spring_x - groove_l / 2, sy * spring_y - pin_hole / 2, z_back - 1]) cube([groove_l, pin_hole, pin_hole + 1]);
        }
    }
}

// Loose block between the pad and the washers of the two screws: a flat
// slab, printed on either face. Flush with the plate back when the
// washers are tight, so the pad is compressed by pad_compression.
module block() {
    translate([0, 0, z_back]) chamfered_extrude(z_felt - z_back, block_c, chamfer_steps, eps) optic2d(optic_fit / 2 - block_fit / 2);
}

module knob() { knurled_knob(kd, knob_h, knob_ridges, ap); }

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
y_cut = section == "rods" ? -sx : section == "kinematics" ? -kin_y : section == "springs" ? -spring_y : 0;
module cut() {
    if (section == "none") children();
    else intersection() { children(); translate([-500, y_cut, -500]) cube(1000); }
}

module ghosts() {
    // rods and set screws
    for (sd = [1, -1]) face(sd) for (qx = [-1, 1], qy = [-1, 1]) translate([qx * sx, qy * sx, 0]) {
        translate([0, 0, -rod_depth]) cylinder(d = rod_d, h = rod_depth + 50, $fn = 24);
        mirror([0, qy < 0 ? 1 : 0, 0]) translate([0, rod_d / 2, -rod_depth / 2]) rotate([-90, 0, 0]) cylinder(d = 3, h = grub_len, $fn = 16);
    }
    // mirror, balls, adjuster screws, springs and pins, block screws and washers
    translate([0, 0, -optic_t]) linear_extrude(optic_t) optic2d();
    for (k = KIN) translate([k[0], k[1], z_c]) sphere(d = bd, $fn = 24);
    for (k = [A, B]) translate([k[0], k[1], z_kb]) {
        cylinder(d = nut_ac(nut_af(ap)), h = k_head, $fn = 6);
        cylinder(d = clearance_d(ap) - 0.5, h = adj_len + k_head, $fn = 16);
    }
    for (sy = [1, -1]) {
        translate([spring_x, sy * spring_y, z_pin_p]) cylinder(d = 4, h = pin_to_pin, $fn = 16);
        translate([spring_x - groove_l / 2, sy * spring_y, z_pin_p]) rotate([0, 90, 0]) cylinder(d = spring_pin_d, h = groove_l, $fn = 12);
        translate([spring_x, sy * sy0, spring_pin_z]) rotate([sy > 0 ? -90 : 90, 0, 0]) cylinder(d = spring_pin_d, h = W / 2 - sy0, $fn = 12);
    }
    for (sxx = [-1, 1]) translate([sxx * cover_x, 0, z_back - washer_t]) {
        cylinder(d = washer_d, h = washer_t, $fn = 32);
        translate([0, 0, -3]) cylinder(d = 5.5, h = 3, $fn = 16);
        cylinder(d = 3, h = cover_len, $fn = 12);
    }
    if (post_mount) translate([0, -W / 2, post_z]) rotate([90, 0, 0]) cylinder(d = post_d, h = 30);
    // QM adapters in the ports and their lock set screws
    for (sd = [1, -1]) face(sd) {
        difference() { qm_spigot_flange(qm); translate([0, 0, -10]) cylinder(d = qm_max_bore(qm), h = 20); }
        translate([0, W / 2 - lock_len, port_zs]) rotate([-90, 0, 0]) cylinder(d = screw_d(lock_screw), h = lock_len, $fn = 16);
    }
}

module beam() {
    for (sd = [1, -1]) face(sd) translate([0, 0, -d]) cylinder(d = Du, h = d + 30, $fn = 48);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
module xz_dims(y) { translate([0, y, 0]) rotate([90, 0, 0]) children(); }
module body_dims(y) {
    xz_dims(y) {
        zl = (part == "assembly" ? z_back : z_b) - 4;
        dim_linear([-hyp_x, zl], [hyp_x, zl], fmt1(2 * hyp_x), dim_size);
        dim_linear([0, 0], [d / r2, d / r2], str("d ", fmt1(d)), dim_size);
        dim_linear([hyp_x + 4, 0], [hyp_x + 4, apex_z], fmt1(apex_z), dim_size);
        dim_linear([-kin_x, zl - 6], [kin_x, zl - 6], str("A lever ", lever_A), dim_size);
        note_block([str(standard, " right-angle mirror mount, d = ", d),
                    str("Mirror plane z = 0, body from z ", fmt2(z_b), ", gap ", gap),
                    str(adjuster, ": A ", fmt1(res_A), ", B ", fmt1(res_B), " mrad/turn"),
                    str("Clear aperture Ø", fmt1(Du)),
                    str("Springs: pins ", fmt1(pin_to_pin), " apart, cut ", fmt1(spring_cut)),
                    str("Walls: rods-", w_rod[1], " ", fmt2(w_rod[0]), ", ", w_feat[1], " ", fmt2(w_feat[0]))],
                   [hyp_x + 10, apex_z], dim_size);
    }
}
module plate_dims() {
    zt = T_p + 0.5;
    dim_linear([-Xp, W / 2 + 3], [Xp, W / 2 + 3], fmt1(2 * Xp), dim_size, zt);
    dim_linear([-kin_x, kin_y], [kin_x, kin_y], str("P-A ", lever_A), dim_size, zt);
    dim_linear([-kin_x - 6, -kin_y], [-kin_x - 6, kin_y], str("B ", lever_B), dim_size, zt);
    note_block([str("Plate ", 2 * Xp, " x ", W, " x ", fmt1(T_p), ", front down"),
                str("Mirror ", optic_shape == "round" ? str("Ø", o_w) : str(o_l, " x ", o_w), " x ", optic_t, ", aperture Ø", fmt1(Du)),
                str(adjuster, " nuts from the front; 2x ", cover_screw, " block screw nuts")],
               [Xp + 5, W / 2], dim_size, zt);
    dim_vertical([Xp + 2, -W / 2 - 1], T_p, fmt1(T_p), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "body") {
    translate([0, 0, -z_b]) {
        body();
        if (show_dims) %body_dims(-W / 2 - 3);
    }
} else if (part == "plate") {
    mirror([0, 0, 1]) translate([0, 0, -z_pf]) plate();
    if (show_dims) %plate_dims();
} else if (part == "block") {
    translate([0, 0, -z_back]) block();
    if (show_dims) %note_block([str("Backing block ", fmt2(z_felt - z_back), " thick, held by 2x ", cover_screw, " x ", cover_len, " + Ø", washer_d, " washers")], [block_x + 6, oy], dim_size, z_felt - z_back + 0.5);
} else if (part == "knob") {
    knob();
    if (show_dims) %note_block([str("Knob Ø", kd, " x ", knob_h, " for an ", ap, " x ", adj_len, " hex head screw"), "Head pocket on the bed face: press and glue the head"], [kd / 2 + 4, kd / 2], dim_size, knob_h + 0.5);
} else if (part == "assembly") {
    cut() color("SteelBlue") body();
    cut() color("Goldenrod") plate();
    cut() color("Orange") block();
    cut() color("DimGray") for (k = [A, B]) translate([k[0], k[1], z_kb]) knob();
    %cut() ghosts();
    cut() color("Red", 0.3) beam();
    if (show_dims) %body_dims(section == "none" ? -W / 2 - 3 : y_cut - 0.5);
}
