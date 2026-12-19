// =====================================================================
//  OptSys - cage cube (30 mm cage)
//
//  A six-face cube for the cage (in the spirit of Newport OC1-CM): four
//  cage faces around a vertical axis and a QM39 receptor (Ø39.2 bore)
//  through the top and the bottom face, where inserts drop in and lock
//  (cage_cube_insert_rotary.scad). Design notes: docs/design/cage_cube.md,
//  docs/design/cage_cube_rotary_insert.md.
//
//  Each cage face takes four Ø6 rods in blind V seats, locked by M3 set
//  screws in captive nuts (upper rods from the top face, lower rods from
//  the bottom face), and a QM30 receptor bored through into the cavity,
//  locked by an M3 set screw from the top face (adapters:
//  parts/quick_mount/qm_adapter.scad with qm = QM30). The QM39 locks are
//  horizontal M3 set screws at 17.3 deg from the +X face normal, the only
//  free path between that face's port lock nut and its upper (lower) rod
//  set screw nut; captive nuts on edge, slots open on the top (bottom) face.
//
//  Printed as four identical pieces: the body cut along its diagonals and
//  the butt faces below, each piece with its cage face on the bed, so the
//  ports, the rod bores and their V seats come out vertical and round.
//  At each vertical
//  edge one piece takes the outer corner of the next (pinwheel, like a box)
//  and the two meet on a butt face parallel to the owner's cage face; the
//  diagonal part of the joint keeps a small gap. Two countersunk M3 screws
//  at z = +-corner_screw_z cross the butt face at 90 deg into captive nuts
//  of the next piece (slots open on its cage face), so they only press it;
//  a printed cone at z = 0 on the butt face, in a socket of the next piece,
//  sets the height and the position along the face. No glue. The QM39
//  lock nut slots, whose roofs would be overhangs on the bed, get a 45 deg ramp, a flat bridge and the
//  two bridging layers of the screw hole. Optional assembly jig (part =
//  jig: a plug in the QM39 bore and a square fence) to hold the bore round
//  while tightening.
//  Design note: docs/design/cage_cube_split.md ("Butt joints"). Single material.
//
//  Coordinates: cube center at the origin; the beams lie in the XY plane
//  (an exception to the "optical axis = +Z" convention, as on the mirror
//  mount); Z vertical, the bore axis; top face at +Z.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (pieces in their print orientation: cage face on the bed). Print the piece 4 times
part = "assembly"; // [assembly:Assembly (view), piece:Piece (print 4), coupon:Coupon - corner band of a piece (print 1: two blocks that fit each other), jig:Assembly jig]
// Assembly cut by a plane: checks the walls between the rods, their set screws, the port locks and the corner screws
section = "none"; // [none:No section, ports:Through the +-X ports (y = 0), rods:Through the +-X face rods (y = s/2), lock:Through the QM39 lock screws (17.3 deg), joint:Through the joints (z = 0\, the cones), screws:Through the upper corner screws]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad). 16 mm and 60 mm later
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30]

/* [Ports (QM30) and inserts (QM39)] */
// Diametral clearance of the QM receptor bores: Ø30 QM30 on the four cage faces, Ø38.8 QM39 on the top and bottom (0.4 fitted the owner's QM42 adapters). Adapters: parts/quick_mount/qm_adapter.scad with qm = QM30
qm_bore_clearance = 0.4; // [0:0.05:1]

/* [Rods] */
// Rod bore depth
rod_depth = 8; // [4:0.5:15]
// Diametral play of the rod in its seat: how far the set screw travels before it locks. 0.1 (the plates' value) was tight in the printed cube (2026-12-16)
rod_play = 0.15; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it, toward z = 0)
rod_v_angle = 100; // [60:1:150]
// Wall from the rod bores to the bore, and between the rod bores of two faces near each vertical edge (the diagonal part of the joint, with its gap, splits it in half): sets the width L. 1.85: L 56, min_wall on each side of the joint gap
rod_wall = 1.85; // [1:0.05:4]
// Fit of every M3 nut in its slot (rods, port locks, QM39 locks, corner screws). 0.2 was a little loose in the printed cube (2026-12-16)
rod_nut_clearance = 0.1; // [0:0.05:0.5]

/* [Body] */
// Height between the top and bottom faces. 52: the port lock set screws (M3 x 12) are flush, as on the mirror mount
body_h = 52; // [44:0.5:70]
// 45 deg chamfer of the four vertical edges (a round would start as an overhang on the bed)
corner_chamfer = 0.5; // [0:0.1:2]

/* [Joining] */
// Butt face between two pieces: distance from the axis, parallel to the cage face of the piece that owns the corner (the corner screws cross it at 90 deg)
joint_x = 19.5; // [19:0.05:22]
// Gap on the diagonal part of the joint (total), so that only the butt face bears
joint_gap = 0.2; // [0:0.05:0.5]
// Corner screws (countersunk M3, horizontal, at the beam height): distance from the center line of the face they enter
corner_screw_y = 23.05; // [20:0.05:25]
// Height of the two corner screws of each edge above and below the beam plane (z = 0, where the cone is): their nuts sit between the next face's port bore and its upper / lower rod
corner_screw_z = 7.4; // [5:0.1:9]
// Play of the centering cone in its socket, normal to the 45 deg flanks
cone_clearance = 0.1; // [0:0.05:0.4]

/* [Quality] */
// Printed layer height: the QM39 lock nut slot roofs are flat bridges on a layer, with two bridging layers over the screw hole
layer_h = 0.16; // [0.08:0.04:0.32]
$fn = 64;
// Steps of the edge chamfers (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
r2 = sqrt(2);
rod_screw = "M3";
min_wall = 1.2;
edge_chamfer = 0.2;
entry_chamfer = 0.5;    // lead-in of the rod seats and the QM39 bore
beam_d = 24;            // ghost beam in the assembly
corner_screw = "M3";    // countersunk, ISO 10642
csk_head_d = 6;         // ISO 10642 M3 head (90 deg)
csk_clearance = 0.2;    // on the countersink diameter
cone_d = 4;             // centering cone on the butt face, at z = 0: base diameter (45 deg flanks, flat tip)
cone_h = 1.4;           // its height (tip diameter cone_d - 2 cone_h)
cone_tip_gap = 0.3;     // the socket is deeper: the flanks seat, not the tip
nut_wall = 1.2;         // corner nut to the butt face (the wall the screw pulls the nut against)
port_nut_min_wall = 0.8;   // corner nut to the next face's port bore: carries no screw load (the nut is pulled outward), so thinner than min_wall (owner, 2026-12-15)
foot_chamfer = 0.5;     // the next piece's butt face meets the bed at its cage face: chamfered against the elephant's foot
coupon_h = 12;          // the coupon: the piece between z = -coupon_h and +coupon_h (both corner screws of each edge and the cones)
jig_plug_clearance = 0.1;   // the plug in the Ø39.2 bore (diametral): the pieces are held round on it while the screws are tightened
jig_fence_clearance = 0.2;  // the square fence around the cage faces
jig_base_t = 2;
jig_fence_h = 6;
jig_wall = 2;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s      = cage_rod_spacing(standard);
sx     = s / 2;
rod_d  = cage_rod_d(standard);
hole_r = rod_d / 2 + rod_play / 2;
H      = body_h;
cl3    = clearance_d("M3");

// width: near each vertical edge the rod bores of the two faces keep
// rod_wall (the bore end of one face to the side of the other face's bore)
L2 = ceil((rod_depth + sx + hole_r + rod_wall) * 10 - 1e-6) / 10;
L  = 2 * L2;

// rods: set screw nuts centered between the rod hole and the top / bottom
// face (the rod hole stays closed; the outer wall carries the screw load)
rod_nut_wall = ((H / 2 - sx) - hole_r - (nut_t(rod_screw) + rod_nut_clearance)) / 2;
g        = rod_grub_slot(rod_d, rod_play, rod_screw, rod_nut_clearance, hole_r + rod_nut_wall - rod_d / 2);
dep_slot = rod_depth / 2 + g[3] / 2;
grub_max = H / 2 - sx - rod_d / 2;                      // flush with the face
grub_min = g[1] - rod_nut_clearance / 2 - rod_d / 2;    // through the nut
grub_len = screw_len_fit(grub_min, grub_max, set_screw_lengths());

// ports: a QM30 receptor on each cage face, bored through into the
// cavity; its M3 lock set screw comes from the top face, through a captive
// nut centered between the bore and the top face (slot open on the cage face)
qm       = "QM30";
port_R   = qm_d(qm) / 2;
port_rb  = port_R + qm_bore_clearance / 2;
qsd      = qm_screw_depth(qm);
lock_screw = qm_screw(qm);
port_nut_depth = (H / 2 - port_rb) / 2;
lock_min = H / 2 - (port_R - qm_groove_depth(qm) / 2);  // reaches into the groove
lock_max = H / 2 - (port_R - qm_groove_depth(qm));      // flush when it bottoms
lock_len = screw_len_fit(lock_min, lock_max, set_screw_lengths());
wall_port_rod  = sx * r2 - hole_r - port_rb;
wall_port_grub = norm([sx - g[2] / 2, sx + g[0]]) - port_rb;
gap_flange_rod = sx * r2 - rod_d / 2 - qm_flange_d(qm) / 2;

// top and bottom: a QM39 receptor (radius ch). The largest bore the walls
// allow (cav_lim): rod_wall to the rod bores, min_wall to the rod set
// screws and their nuts and to the port lock nuts (these set it: they
// reach 6.9 into the face center line).
cav_lim = min(norm([L2 - rod_depth, sx - hole_r]) - rod_wall,
              norm([L2 - dep_slot, sx - g[2] / 2]) - min_wall,
              norm([L2 - rod_depth / 2, sx]) - cl3 / 2 - min_wall,
              L2 - qsd - nut_ac(nut_af(lock_screw)) / 2 - 0.1 - min_wall);
tq  = "QM39";
ch  = qm_d(tq) / 2 + qm_bore_clearance / 2;
// QM39 lock: horizontal M3 set screw at top_lock_a from the +X face normal
// (toward +Y), qm_screw_depth below the top face (mirrored at the bottom);
// captive nut on edge centered between the bore and the cage face, slot
// open on the top face
top_lock_a      = 17.3;   // 17.5 in the design note: 1.18 to the rod set screw nut
top_lock_screw  = qm_screw(tq);
top_lock_z      = H / 2 - qm_screw_depth(tq);
top_edge_d      = L2 / cos(top_lock_a);                 // axis to the cage face along the screw
top_nut_depth   = (top_edge_d - ch) / 2;
top_nut_r       = top_edge_d - top_nut_depth;
top_lock_min    = top_edge_d - (qm_d(tq) / 2 - qm_groove_depth(tq) / 2);  // reaches into the groove
top_lock_max    = top_edge_d - (qm_d(tq) / 2 - qm_groove_depth(tq));      // flush when it bottoms
top_lock_len    = screw_len(top_lock_min, set_screw_lengths());
top_lock_out    = top_lock_len - top_lock_max;          // > 0: sticks out of the face when it bottoms
// where it comes out of the cage face: off the QM30 adapter flange
top_exit        = [L2 * tan(top_lock_a), top_lock_z];
gap_lock_flange = norm(top_exit) - cl3 / 2 - qm_flange_d(qm) / 2;

// joints: seen from the +X piece, it owns the outer corner of the +Y piece
// (x >= jx, y >= x) and gives its own -Y corner to the -Y piece. The two
// meet on the butt face x = jx; the diagonal part (x = y, from the bore out
// to the butt face) keeps joint_gap, half on each side, so only the butt
// face bears.
jx  = joint_x;
jgo = joint_gap / r2;        // the diagonal's offset along x (or y), each side
// signed distance inside the +X piece near its +Y edge (owner: a union, so
// the larger of the two is a lower bound) and inside the +Y piece near its +X
// edge (next: an intersection)
function in_owner(p) = max(((p[0] - p[1]) - jgo) / r2, p[0] - jx);
function in_next(p)  = min(to_diag(p), jx - p[0]);
function to_diag(p)  = ((p[1] - p[0]) - jgo) / r2;   // from a point in the +Y piece to its diagonal face

// corner screws: two per vertical edge, at z = +-cz. Seen from the +X piece:
// each enters the +X face at y = cy along -x, crosses the butt face at 90
// deg and takes a nut in the +Y piece, nut_wall inside the butt face, flats
// facing +-y. The screw pulls the nut toward the butt face: that wall carries
// the load; the nut's other side is near the +Y port bore (port_nut_min_wall).
// The nut slot opens on the +Y cage face: the nut goes in from the face.
cy     = corner_screw_y;
cz     = corner_screw_z;
cl_cs  = clearance_d(corner_screw);
cn_af  = nut_af(corner_screw) + rod_nut_clearance;
cn_t   = nut_t(corner_screw) + rod_nut_clearance;
cn_ac  = nut_ac(nut_af(corner_screw)) + rod_nut_clearance;
cn_x1  = jx - nut_wall;                                   // bearing face
cn_x0  = cn_x1 - cn_t;                                    // port side of the slot
csk_d  = csk_head_d + csk_clearance;
csk_h  = (csk_d - cl_cs) / 2;                             // 90 deg countersink
cs_min = L2 - (cn_x1 - nut_t(corner_screw));             // through the nut, head flush
cs_max = L2 - cn_x0;                                      // the tip stays in the nut slot
cs_len = screw_len_fit(cs_min - 0.05, cs_max, cap_screw_lengths());   // 0.05: rounding
cs_tip = L2 - (cs_len == undef ? cs_min : cs_len);
wall_cnut_port = norm([cn_x0, cz - cn_ac / 2]) - port_rb;            // the slot's corner nearest the +Y port axis
wall_cnut_rod  = norm([cn_x0 - sx, sx - (cz + cn_ac / 2)]) - hole_r; // to the +Y face's upper rod bore
wall_cnut_diag = to_diag([cn_x1, cy - cn_af / 2]);                   // to the diagonal
wall_hole_diag = to_diag([jx, cy - cl_cs / 2]);                      // the screw hole where it enters the +Y piece
wall_csk_edge  = L2 - corner_chamfer - (cy + csk_d / 2);  // countersink to the edge chamfer, on the face
gap_csk_flange = norm([cy, cz]) - csk_d / 2 - qm_flange_d(qm) / 2;   // countersink to the QM30 adapter flange
wall_rod_butt  = jx - (sx + hole_r);                      // the +Y face's rod bores to the butt face

// centering cone: on the +X piece's butt face at z = 0, pointing -x into a
// socket of the +Y piece; as high on the face as min_wall to the foot
// chamfer of the butt face allows (away from the diagonal)
sock_r0 = cone_d / 2 + cone_clearance * r2;               // socket radius at the butt face
sock_d  = cone_h + cone_tip_gap;                          // socket depth
cone_y  = L2 - foot_chamfer - min_wall - sock_r0 - 0.05;   // min_wall to the foot chamfer of the butt face; 0.05: rounding
wall_sock_diag = to_diag([jx, cone_y - sock_r0]);
gap_sock_nut   = (cz - cn_ac / 2) - sock_r0;              // in z, to the corner nut slots
gap_sock_hole  = (cz - cl_cs / 2) - sock_r0;              // in z, to the corner screw holes
wall_sock_foot = L2 - foot_chamfer - (cone_y + sock_r0);  // along the butt face, to its foot chamfer

// QM39 lock nut slots: on the bed (print Z = L2 - x) the slot's inner face
// would be a roof 17.3 deg from horizontal. Raised to a flat bridge at the
// height of its upper corner, on a layer, with a 45 deg ramp from its
// lower corner (the slot's sides stay where they are); the screw hole
// through it starts on the two bridging layers (layer 1 bridges along y
// and leaves a strip as wide as the hole, layer 2 leaves a square).
lr_u  = [cos(top_lock_a), sin(top_lock_a)];
lr_p  = [-sin(top_lock_a), cos(top_lock_a)];
lr_w  = nut_af(top_lock_screw) + rod_nut_clearance;
lr_ri = top_nut_r - (nut_t(top_lock_screw) + rod_nut_clearance) / 2;   // the slot's inner face
lr_z0 = top_lock_z - nut_ac(nut_af(top_lock_screw)) / 2 - 0.1;        // the slot's bottom (captive_nut_slot_y)
LR_LO = lr_ri * lr_u - lr_w / 2 * lr_p;                                // lower corner of the roof in print
LR_HI = lr_ri * lr_u + lr_w / 2 * lr_p;                                // upper corner
lr_x  = L2 - ceil((L2 - LR_HI[0]) / layer_h - 1e-6) * layer_h;         // the bridge, on a layer
LR_Q  = [lr_x, LR_LO[1] + LR_LO[0] - lr_x];                            // top of the 45 deg ramp
LR_R  = LR_HI - (LR_HI[0] - lr_x) / lr_u[0] * lr_u;                    // the slot's upper side, up to the bridge
LR_XY = [LR_LO, LR_Q, LR_R, LR_HI];
lr_hy = cl3 / 2 / cos(top_lock_a) + layer_h * tan(top_lock_a);         // the hole's half width along y at the bridge
lr_yc = (lr_x - 1.5 * layer_h) * tan(top_lock_a);                      // its centre in layer 2

// ---------------------------------------------------------------------
// Wall checks. One corner (+X +Y) of the top half, by symmetry. Every cut
// as a z-prism [convex polygon in XY, [z0, z1]], in groups that are meant
// to touch each other.
// ---------------------------------------------------------------------
function box_xy(x0, x1, y0, y1) = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function circ_xy(cc, r) = [for (i = [0:23]) cc + r / cos(7.5) * [cos(15 * i), sin(15 * i)]];   // circumscribed 24-gon
function sw(P) = [for (p = P) [p[1], p[0]]];
function outline_pts(P) = [for (i = [0:len(P) - 1], t = [0:0.1:0.95]) P[i] + t * (P[(i + 1) % len(P)] - P[i])];
// signed distance to a square of half width h with 45 deg corner chamfers c (> 0 outside; inside: to the nearest side)
function csq_dist(p, h, c) = max(abs(p[0]) - h, abs(p[1]) - h, (abs(p[0]) + abs(p[1]) - (2 * h - c)) / r2);
function worst(Lst) = [for (w = Lst) if (w[0] == min([for (v = Lst) v[0]])) w][0];

ROD_X = [  // the upper rod of the +X face at y = +s/2: bore, set screw, nut slot
    ["rod bore",       [box_xy(L2 - rod_depth, L2, sx - hole_r, sx + hole_r), [sx - hole_r, sx + hole_r]]],
    ["rod set screw",  [circ_xy([L2 - rod_depth / 2, sx], cl3 / 2), [sx, H / 2]]],
    ["rod nut",        [box_xy(L2 - dep_slot, L2, sx - g[2] / 2, sx + g[2] / 2), [sx + g[0], sx + g[1]]]]];
PORT_X = let(naf = nut_af(lock_screw) + rod_nut_clearance, nt = nut_t(lock_screw) + rod_nut_clearance) [
    ["port lock screw", [circ_xy([L2 - qsd, 0], cl3 / 2), [port_R - 1, H / 2]]],
    ["port lock nut",   [box_xy(L2 - qsd - nut_ac(nut_af(lock_screw)) / 2 - 0.1, L2, -naf / 2, naf / 2),
                         [H / 2 - port_nut_depth - nt / 2, H / 2 - port_nut_depth + nt / 2]]]];
// box along the direction a: radial r0..r1, width w
function rbox_xy(a, r0, r1, w) = [for (p = box_xy(r0, r1, -w / 2, w / 2)) [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)]];
LOCK_TOP = let(naf = nut_af(top_lock_screw) + rod_nut_clearance, nt = nut_t(top_lock_screw) + rod_nut_clearance) [  // the QM39 lock of the top face (it opens into the bore)
    ["QM39 lock screw", [rbox_xy(top_lock_a, ch, top_edge_d + 1, cl3), [top_lock_z - cl3 / 2, top_lock_z + cl3 / 2]]],
    ["QM39 lock nut",   [rbox_xy(top_lock_a, top_nut_r - nt / 2, top_nut_r + nt / 2, naf),
                         [top_lock_z - nut_ac(nut_af(top_lock_screw)) / 2 - 0.1, H / 2]]],
    ["QM39 lock roof",  [LR_XY, [lr_z0, H / 2]]],
    ["QM39 lock bridge layers", [box_xy(lr_x - 2 * layer_h, lr_x, LR_Q[1], LR_R[1]), [top_lock_z - cl3 / 2, top_lock_z + cl3 / 2]]]];
JOINT = [  // the upper corner screw of this edge in the +Y piece (it crosses the butt face), its nut slot (open on the +Y face), the cone's socket
    ["corner screw", [box_xy(cn_x0, jx, cy - cl_cs / 2, cy + cl_cs / 2), [cz - cl_cs / 2, cz + cl_cs / 2]]],
    ["corner nut",   [box_xy(cn_x0, cn_x1, cy - cn_af / 2, L2), [cz - cn_ac / 2, cz + cn_ac / 2]]],
    ["cone socket",  [box_xy(jx - sock_d, jx, cone_y - sock_r0, cone_y + sock_r0), [-sock_r0, sock_r0]]]];
// [group, label, prism]
FEATURES = concat(
    [for (f = ROD_X) ["rod +X", str(f[0], " +X"), f[1]]],
    [for (f = ROD_X) ["rod +Y", str(f[0], " +Y"), [sw(f[1][0]), f[1][1]]]],
    [for (f = PORT_X) ["port +X", str(f[0], " +X"), f[1]]],
    [for (f = PORT_X) ["port +Y", str(f[0], " +Y"), [sw(f[1][0]), f[1][1]]]],
    [for (f = LOCK_TOP) ["lock", f[0], f[1]]],
    [for (f = JOINT) ["joint", f[0], f[1]]]);
// to the joint between the +X and the +Y piece: every cut stays in its own
// piece with min_wall. The +X face's cuts (and the QM39 lock, at 17.3 deg
// toward +Y) are in the owner piece, the +Y face's cuts in the next one; by
// the 90 deg symmetry this covers both roles of every piece. The joint
// cuts are checked one by one (they cross the butt face by design).
WALLS_JOINT = [for (f = FEATURES) if (f[0] != "joint")
    [min([for (p = outline_pts(f[2][0])) (f[0] == "rod +Y" || f[0] == "port +Y" ? in_next(p) : in_owner(p))]), f[1]]];
w_joint = worst(WALLS_JOINT);
WALLS_FEAT = [for (i = [0:len(FEATURES) - 1], j = [0:len(FEATURES) - 1]) if (i < j && FEATURES[i][0] != FEATURES[j][0])
    [prism_dist(FEATURES[i][2], FEATURES[j][2]), str(FEATURES[i][1], " - ", FEATURES[j][1])]];
// to the vertical bore (the QM39 lock opens into it)
WALLS_CAV = [for (f = FEATURES) if (f[0] != "lock") [min([for (p = outline_pts(f[2][0])) norm(p) - ch]), f[1]]];
// to the side faces and the rounded vertical edges (the cuts that do not open on them)
WALLS_OUT = [for (f = FEATURES) if (f[1] == "rod set screw +X" || f[1] == "rod set screw +Y" || f[1] == "port lock screw +X" || f[1] == "QM39 lock nut" || f[1] == "cone socket")
    [min([for (p = outline_pts(f[2][0])) -csq_dist(p, L2, corner_chamfer)]), f[1]]];
// the QM39 lock cuts to each of the others (the walls the design note lists)
WALLS_LOCK = [for (i = [0:len(FEATURES) - 1], j = [0:len(FEATURES) - 1]) if (FEATURES[i][0] == "lock" && FEATURES[j][0] != "lock")
    [prism_dist(FEATURES[i][2], FEATURES[j][2]), str(FEATURES[i][1], " - ", FEATURES[j][1])]];
function lock_wall(a, b) = min([for (w = WALLS_LOCK) if (w[1] == str(a, " - ", b)) w[0]]);
w_feat = worst(WALLS_FEAT);
w_cav  = worst(WALLS_CAV);
w_out  = worst(WALLS_OUT);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(str(standard) == "30mm", "Only the 30mm standard for now");
assert(rod_nut_wall >= min_wall, str("The rod set screw nuts leave ", fmt2(rod_nut_wall), " mm to the rod hole and to the face (needs ", min_wall, "): increase body_h"));
assert(g[4] == 0, "The rod set screw nut slots open into the rod holes: increase body_h");
assert(grub_len != undef, str("No stock ", rod_screw, " set screw between ", fmt1(grub_min), " and ", fmt1(grub_max), " mm for the rods: change body_h"));
assert(lock_len != undef, str("No stock ", lock_screw, " set screw between ", fmt2(lock_min), " and ", fmt2(lock_max), " mm for the port locks: use body_h 52 to 52.5 (M3 x 12) or 59 to 60.5 (M3 x 16)"));
assert(min(wall_port_rod, wall_port_grub) >= min_wall, str("The QM30 port bore comes ", fmt2(min(wall_port_rod, wall_port_grub)), " mm from the rod holes / set screw nuts: reduce qm_bore_clearance"));
assert(gap_flange_rod >= 0.5, str("The QM30 adapter flange comes ", fmt2(gap_flange_rod), " mm from the rods"));
assert(ch <= cav_lim, str("The QM39 receptor (Ø", fmt2(2 * ch), ") does not fit: the walls of this body leave room for Ø", fmt2(2 * cav_lim), ". Increase rod_depth (it sets L) or reduce qm_bore_clearance"));
assert(w_feat[0] >= min_wall, str("Wall ", w_feat[1], " is ", fmt2(w_feat[0]), " mm (needs ", min_wall, "): increase rod_wall or body_h"));
assert(w_cav[0] >= min_wall, str("The ", w_cav[1], " comes ", fmt2(w_cav[0]), " mm from the bore (needs ", min_wall, ")"));
assert(w_out[0] >= min_wall, str("The ", w_out[1], " comes ", fmt2(w_out[0]), " mm from a side face or an edge chamfer (needs ", min_wall, "): reduce corner_chamfer"));
assert(top_lock_len != undef, str("No stock ", top_lock_screw, " set screw from ", fmt2(top_lock_min), " mm for the QM39 locks"));
assert(gap_lock_flange >= 0.5, str("The QM39 lock screw comes out ", fmt2(gap_lock_flange), " mm from the QM30 adapter flange"));
assert(w_joint[0] >= min_wall, str("The ", w_joint[1], " comes ", fmt2(w_joint[0]), " mm from the joint between two pieces (needs ", min_wall, "): increase rod_wall"));
assert(cs_len != undef, str("No stock ", corner_screw, " countersunk screw between ", fmt2(cs_min), " and ", fmt2(cs_max), " mm for the corner screws: change joint_x"));
assert(nut_wall >= min_wall, str("The corner nut wall to the butt face (nut_wall, Hidden) is under ", min_wall));
assert(wall_cnut_port >= port_nut_min_wall, str("The corner screw nut comes ", fmt2(wall_cnut_port), " mm from the port bore (needs ", port_nut_min_wall, "): increase corner_screw_z or joint_x"));
assert(wall_cnut_rod >= min_wall, str("The corner screw nut comes ", fmt2(wall_cnut_rod), " mm from the rod bore (needs ", min_wall, "): reduce corner_screw_z"));
assert(wall_cnut_diag >= min_wall, str("The corner screw nut comes ", fmt2(wall_cnut_diag), " mm from the diagonal joint (needs ", min_wall, "): increase corner_screw_y or reduce joint_x"));
assert(wall_hole_diag >= min_wall, str("The corner screw hole comes ", fmt2(wall_hole_diag), " mm from the diagonal joint at the butt face (needs ", min_wall, "): increase corner_screw_y or reduce joint_x"));
assert(wall_csk_edge >= min_wall, str("The corner screw countersink comes ", fmt2(wall_csk_edge), " mm from the edge chamfer (needs ", min_wall, "): reduce corner_screw_y or corner_chamfer"));
assert(gap_csk_flange >= 0.5, str("The corner screw head comes ", fmt2(gap_csk_flange), " mm from the QM30 adapter flange: increase corner_screw_y"));
assert(wall_rod_butt >= min_wall, str("The rod bores come ", fmt2(wall_rod_butt), " mm from the butt face (needs ", min_wall, "): increase joint_x"));
assert(wall_sock_diag >= min_wall, str("The cone socket comes ", fmt2(wall_sock_diag), " mm from the diagonal joint (needs ", min_wall, "): reduce cone_d (Hidden) or corner_chamfer"));
assert(gap_sock_nut >= min_wall, str("The cone socket comes ", fmt2(gap_sock_nut), " mm from the corner nut slots (needs ", min_wall, "): increase corner_screw_z"));
assert(gap_sock_hole >= min_wall, str("The cone socket comes ", fmt2(gap_sock_hole), " mm from the corner screw holes (needs ", min_wall, "): increase corner_screw_z"));
assert(wall_sock_foot >= min_wall, str("The cone socket comes ", fmt2(wall_sock_foot), " mm from the foot chamfer of the butt face (needs ", min_wall, ")"));
assert(cone_d - 2 * cone_h > 0.4, "The cone's flat tip is too small: reduce cone_h");
assert(LR_Q[1] <= LR_R[1], "The QM39 lock nut slot roof: the 45 deg ramp passes its upper corner");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str(standard, " cage cube: L = ", L, " (body ", L, " x ", L, " x ", H, "), QM39 receptors Ø", fmt1(2 * ch), " through the top and bottom faces, QM30 ports Ø", fmt2(2 * port_rb),
         " through the four cage faces; four identical pieces (print the piece 4 times), butt-jointed and screwed, no glue"));
echo(str("Hardware: 16x ", rod_screw, " x ", grub_len, " set screw + nut (rods, upper from the top face, lower from the bottom face); 4x ", lock_screw, " x ", lock_len,
         " set screw + nut (port locks, from the top face); 2x ", top_lock_screw, " x ", top_lock_len, " set screw + nut (QM39 locks, top and bottom, ",
         top_lock_a, " deg from the +X face); 8x ", corner_screw, " x ", cs_len, " countersunk screw (ISO 10642) + nut (corner screws, nuts in from the cage faces)"));
echo(str("Joints: butt faces ", fmt2(jx), " from the axis (rod bores ", fmt2(wall_rod_butt), " from them), diagonal gap ", joint_gap, "; corner screws ", fmt2(cy), " from the face center line at z = +-", fmt1(cz),
         ", nut ", fmt2(cn_x0), " to ", fmt2(cn_x1), " (", nut_wall, " to the butt face, ", fmt2(wall_cnut_port), " to the port bore, ", fmt2(wall_cnut_rod), " to the rod bore, ", fmt2(wall_cnut_diag),
         " to the diagonal), hole ", fmt2(wall_hole_diag), " to the diagonal; countersink Ø", fmt1(csk_d), ": ", fmt2(wall_csk_edge), " to the edge chamfer, ", fmt2(gap_csk_flange),
         " off the QM30 adapter flange. Cone Ø", cone_d, " x ", cone_h, " at ", fmt2(cone_y), " (socket ", fmt2(wall_sock_diag), " to the diagonal, ", fmt2(gap_sock_nut), " to the nut slots, ", fmt2(wall_sock_foot), " to the foot chamfer). Thinnest wall to a joint: ",
         w_joint[1], " ", fmt2(w_joint[0])));
echo(str("QM39 locks: ", fmt2(top_lock_z), " from the center, nut at r ", fmt2(top_nut_r), ", screw ", fmt2(top_edge_d), " from the axis to the face, out of the +X face ",
         fmt2(top_exit[0]), " from its center line (", fmt2(gap_lock_flange), " off the QM30 adapter flange); a ", top_lock_len, " mm set screw ",
         top_lock_out > 0 ? str("sticks out ", fmt2(top_lock_out), " when it bottoms in the groove") : "stays inside",
         ". Walls (screw / nut): to the port lock nut ", fmt2(lock_wall("QM39 lock screw", "port lock nut +X")), " / ", fmt2(lock_wall("QM39 lock nut", "port lock nut +X")),
         ", to the rod set screw nut ", fmt2(lock_wall("QM39 lock screw", "rod nut +X")), " / ", fmt2(lock_wall("QM39 lock nut", "rod nut +X")),
         ", to the upper rod bore ", fmt2(lock_wall("QM39 lock screw", "rod bore +X")), " / ", fmt2(lock_wall("QM39 lock nut", "rod bore +X")),
         ". Nut slot roof (print): a flat bridge ", fmt2(LR_R[1] - LR_Q[1]), " wide at ", fmt2(L2 - lr_x), " above the bed, raised up to ", fmt2(LR_LO[0] - lr_x),
         " (45 deg ramp); walls ", fmt2(lock_wall("QM39 lock roof", "port lock nut +X")), " to the port lock nut, ", fmt2(lock_wall("QM39 lock roof", "rod nut +X")), " to the rod set screw nut"));
echo(str("Walls: rod nuts to the rod hole and to the face ", fmt2(rod_nut_wall), ", ", w_feat[1], " ", fmt2(w_feat[0]), ", ", w_cav[1], " to the bore ", fmt2(w_cav[0]),
         ", ", w_out[1], " to the outside ", fmt2(w_out[0]), ", port bore to the rods ", fmt2(min(wall_port_rod, wall_port_grub)),
         ", adapter flange to the rods ", fmt2(gap_flange_rod)));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module body2d() { c = corner_chamfer; polygon([[L2, -L2 + c], [L2, L2 - c], [L2 - c, L2], [-L2 + c, L2], [-L2, L2 - c], [-L2, -L2 + c], [-L2 + c, -L2], [L2 - c, -L2]]); }

// cage face: local z = outward normal (+X), local x = world Y, local y = world Z
module face() { translate([L2, 0, 0]) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) children(); }

module body() {
    render(convexity = 8) difference() {
        translate([0, 0, -H / 2]) chamfered_extrude(H, edge_chamfer, chamfer_steps, eps) body2d();
        // QM39 receptors in the top and bottom faces (through: they meet in
        // the middle), 0.5 entry chamfers, lock screw and captive nut
        for (sz = [0, 1]) mirror([0, 0, sz])
            qm_receptor_cut(tq, H / 2, top_edge_d, top_lock_a, qm_bore_clearance, top_nut_depth, H / 2, rod_nut_clearance,
                            entry_chamfer = entry_chamfer, z_bottom = -1, $fn = 180);
        lock_roof();
        for (k = [0:3]) rotate(90 * k) face() {
            // QM30 receptor bored to the axis, through the cavity (entry chamfer,
            // lock set screw from the top face, captive nut)
            qm_receptor_cut(qm, 0, H / 2, 90, qm_bore_clearance, port_nut_depth, undef, rod_nut_clearance,
                            z_bottom = -L2, $fn = 96);   // to the axis: the four ports meet in the center
            // rods: V seat toward z = 0, set screw from the top (upper rods) or the bottom face
            for (qx = [-1, 1], qy = [-1, 1]) translate([qx * sx, qy * sx, 0]) mirror([0, qy < 0 ? 1 : 0, 0]) {
                rod_grub_seat_cut(rod_d, rod_v_angle, rod_play, rod_screw, rod_nut_clearance,
                                  -rod_depth, 0, -rod_depth / 2, 0, H / 2 - sx + 1, g[0] - rod_d / 2);
                // entry chamfer of the rod seat (guides the rod in)
                translate([0, 0, -entry_chamfer]) drafted_convex(entry_chamfer, entry_chamfer, eps) rod_seat_v_closed2d(rod_d, rod_v_angle, rod_play / 2);
            }
        }
    }
}

// ---------------------------------------------------------------------
// Pieces: piece 0 is the +X piece; piece k is piece 0 turned by 90k deg.
// Piece 0 is the body's x >= |y| quarter, plus the outer corner of the +Y
// piece beyond the butt face x = jx, minus its own outer corner beyond
// y = -jx (which the -Y piece takes); the diagonal parts are moved back by
// half the joint gap.
// ---------------------------------------------------------------------
module region() translate([0, 0, -H]) linear_extrude(2 * H)
    polygon([[jgo, 0], [jx, jx - jgo], [jx, 2 * L], [2 * L, 2 * L], [2 * L, -jx], [jx + jgo, -jx]]);

// the corner screws of the +X / +Y edge, seen from the +X piece:
// in the piece that owns the corner (countersink and hole, to the butt face) ...
module corner_screw_entry() for (sz = [-1, 1]) {
    translate([L2, cy, sz * cz]) rotate([0, -90, 0]) {
        translate([0, 0, -1]) cylinder(d = csk_d + 2, h = 1 + eps, $fn = 32);
        cylinder(d1 = csk_d, d2 = cl_cs - eps, h = csk_h, $fn = 32);
        cylinder(d = cl_cs, h = L2 - jx + 0.5, $fn = 24);
    }
}
// ... and in the next piece: the hole from the butt face to the nut, and the
// nut slot, open on the +Y cage face (the nut drops in from the face)
module corner_screw_far() for (sz = [-1, 1]) {
    translate([jx + 0.5, cy, sz * cz]) rotate([0, -90, 0]) cylinder(d = cl_cs, h = jx + 0.5 - cn_x0 + eps, $fn = 24);
    translate([cn_x0, cy - cn_af / 2, sz * cz - cn_ac / 2]) cube([cn_t, L2 + 1 - (cy - cn_af / 2), cn_ac]);
}
// the centering cone of the +X piece on its butt face (0.5 into it, so it
// joins), pointing -x ...
module cone() translate([jx, cone_y, 0]) rotate([0, -90, 0]) {
    translate([0, 0, -0.5]) cylinder(d = cone_d, h = 0.5 + eps, $fn = 48);
    cylinder(d1 = cone_d, d2 = cone_d - 2 * cone_h, h = cone_h, $fn = 48);
}
// ... and its socket in the +Y piece (1 mm back past the butt face, into
// the piece it does not cut): cone_clearance normal to the flanks, deeper
// at the tip
module socket() translate([jx, cone_y, 0]) rotate([0, -90, 0]) {
    translate([0, 0, -1]) cylinder(r = sock_r0 + 1, h = 1 + eps, $fn = 48);
    cylinder(r1 = sock_r0, r2 = sock_r0 - sock_d, h = sock_d, $fn = 48);
}
// the +Y piece's butt face meets the bed (its cage face, y = L2): chamfered
// against the elephant's foot
module foot_chamfer() translate([0, 0, -H]) linear_extrude(2 * H)
    polygon([[jx + eps, L2 - foot_chamfer - eps], [jx + eps, L2 + 1], [jx - foot_chamfer - 1 - eps, L2 + 1]]);

// the QM39 lock nut slot roof (see LR_XY), top and bottom
module lock_roof() for (sz = [0, 1]) mirror([0, 0, sz]) {
    translate([0, 0, lr_z0]) linear_extrude(H / 2 + 1 - lr_z0) polygon(LR_XY);
    // bridging layers: 1 leaves a strip along y as wide as the hole, 2 a square
    translate([lr_x - layer_h, LR_Q[1], top_lock_z - cl3 / 2]) cube([layer_h + eps, LR_R[1] - LR_Q[1], cl3]);
    translate([lr_x - 2 * layer_h, lr_yc - lr_hy, top_lock_z - cl3 / 2]) cube([layer_h + eps, 2 * lr_hy, cl3]);
}

module piece0() {
    difference() {
        union() { intersection() { body(); region(); } cone(); }   // its cone, into the +Y piece
        corner_screw_entry();                                      // its own screws, into the +Y piece
        rotate(-90) { corner_screw_far(); socket(); foot_chamfer(); }   // the -Y piece's screws and cone, into this one
    }
}
// a separate render node per position, so each keeps its color
module piece(k) { render(convexity = 8) rotate(90 * k) piece0(); }
module pieces() for (k = [0:3]) color(k % 2 == 0 ? "SteelBlue" : "LightSteelBlue") piece(k);

// print orientation: the cage face on the bed
module print_orient() translate([0, 0, L2]) rotate([0, 90, 0]) children();

// ---------------------------------------------------------------------
// Assembly jig (optional): a plug that holds the four pieces round in the
// QM39 bore, full height, and a square fence around the cage faces, while
// the corner screws are tightened.
// ---------------------------------------------------------------------
module jig() {
    plug_r = ch - jig_plug_clearance / 2;
    fi = L / 2 + jig_fence_clearance / 2;       // fence inner half width
    difference() {
        translate([-fi - jig_wall, -fi - jig_wall, 0]) cube([2 * (fi + jig_wall), 2 * (fi + jig_wall), jig_base_t + jig_fence_h]);
        translate([-fi, -fi, jig_base_t]) cube([2 * fi, 2 * fi, jig_fence_h + 1]);
        translate([0, 0, -1]) cylinder(r = plug_r - jig_wall, h = jig_base_t + 2, $fn = 120);
    }
    // plug: a tube, 1 mm short of the top face, chamfered to lead the pieces in
    translate([0, 0, jig_base_t - eps]) rotate_extrude($fn = 180)
        polygon([[plug_r - jig_wall, 0], [plug_r, 0], [plug_r, H - 2], [plug_r - 1, H - 1], [plug_r - jig_wall, H - 1]]);
}

// For the inserts (cage_cube_insert_rotary.scad, `use <cage_cube.scad>`):
// the cube with its defaults, at the origin, and its data by key.
module cage_cube_body() pieces();
function cage_cube_info(key) = let(d = [
    ["L", L], ["H", H], ["bore_d", 2 * ch],
    ["rod_screws", [for (k = [0:3], q = [-1, 1]) let(p = [L2 - rod_depth / 2, q * sx]) [p[0] * cos(90 * k) - p[1] * sin(90 * k), p[0] * sin(90 * k) + p[1] * cos(90 * k)]]],
    ["port_screws", [for (k = [0:3]) (L2 - qsd) * [cos(90 * k), sin(90 * k)]]],
    ["screw_hole_d", cl3],
    ["lock_a", top_lock_a], ["lock_z", top_lock_z], ["lock_len", top_lock_len],
    ["lock_nut", LOCK_TOP[1][1][0]]]) d[search([key], d)[0]][1];

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
module cut() {
    if (section == "none") children();
    else if (section == "joint") intersection() { children(); translate([-500, -500, -1000]) cube(1000); }
    else if (section == "screws") intersection() { children(); translate([-500, -500, cz - 1000]) cube(1000); }
    else intersection() {
        children();
        rotate(section == "lock" ? top_lock_a : 0) translate([-500, section == "rods" ? sx : 0, -500]) cube(1000);
    }
}

module ghosts() {
    // rods and their set screws
    for (k = [0:3]) rotate(90 * k) face() for (qx = [-1, 1], qy = [-1, 1]) translate([qx * sx, qy * sx, 0]) {
        translate([0, 0, -rod_depth]) cylinder(d = rod_d, h = rod_depth + 40, $fn = 24);
        mirror([0, qy < 0 ? 1 : 0, 0]) translate([0, rod_d / 2, -rod_depth / 2]) rotate([-90, 0, 0]) cylinder(d = 3, h = grub_len, $fn = 16);
    }
    // QM30 adapters in the ports and their lock set screws
    for (k = [0:3]) rotate(90 * k) face() {
        difference() { qm_spigot_flange(qm); translate([0, 0, -10]) cylinder(d = qm_max_bore(qm), h = 20); }
        translate([0, H / 2 - lock_len, -qsd]) rotate([-90, 0, 0]) cylinder(d = 3, h = lock_len, $fn = 16);
    }
    // QM39 lock set screws (top and bottom), bottomed in the groove of an insert
    for (sz = [0, 1]) mirror([0, 0, sz]) rotate(top_lock_a) translate([qm_d(tq) / 2 - qm_groove_depth(tq), 0, top_lock_z])
        rotate([0, 90, 0]) cylinder(d = 3, h = top_lock_len, $fn = 16);
    // corner screws (countersunk) and their nuts
    for (k = [0:3]) rotate(90 * k) {
        for (sz = [-1, 1]) {
            translate([L2, cy, sz * cz]) rotate([0, -90, 0]) {
                cylinder(d1 = csk_head_d, d2 = 3, h = (csk_head_d - 3) / 2, $fn = 24);
                cylinder(d = 3, h = cs_len, $fn = 16);
            }
            translate([cn_x1 - nut_t(corner_screw), cy, sz * cz]) rotate([0, 90, 0]) cylinder(d = nut_ac(nut_af(corner_screw)), h = nut_t(corner_screw), $fn = 6);
        }
    }
}

module beam() {
    for (a = [0, 90]) rotate(a) rotate([0, 90, 0]) cylinder(d = beam_d, h = L + 60, center = true, $fn = 48);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
module body_dims(zt) {
    dim_linear([-L2, -L2 - 4], [L2, -L2 - 4], str("L ", L), dim_size, zt);
    dim_linear([-ch, 0], [ch, 0], str("QM39 Ø", fmt1(2 * ch)), dim_size, zt);
    dim_linear(ch * [cos(top_lock_a), sin(top_lock_a)], [L2, top_exit[0]], str("lock ", top_lock_a, "°"), dim_size, zt);
    dim_vertical([L2 + 4, -L2], H, str("H ", H), dim_size);
    note_block([str(standard, " cage cube ", L, " x ", L, " x ", H),
                str("QM39 top / bottom Ø", fmt1(2 * ch), ", QM30 ports through"),
                str("QM39 locks ", top_lock_a, "° from +X, ", fmt1(top_lock_z), " from the center: ", top_lock_screw, " x ", top_lock_len),
                str("Rod nuts ", fmt2(rod_nut_wall), " from the hole and the face"),
                str("4 pieces, butt faces at ", fmt2(jx), "; corner screws 8x ", corner_screw, " x ", cs_len, " countersunk, ", fmt2(cy), " from the face center, z +-", fmt1(cz)),
                str("Thinnest: ", w_feat[1], " ", fmt2(w_feat[0]), "; to a joint: ", w_joint[1], " ", fmt2(w_joint[0]))],
               [L2 + 10, L2], dim_size, zt);
}
// one piece in its print orientation (cage face on the bed)
module piece_dims(zt) {
    dim_linear([0, -L2], [0, L2], str("face ", L), dim_size, zt);
    note_block([str("Print 4 (cage face on the bed)"),
                str("Corner nut slots on the cage face: ", corner_screw, " nuts in from the face before assembly"),
                str("Corner screws ", corner_screw, " x ", cs_len, " countersunk; cone and socket at z = 0 on the butt faces")],
               [H / 2 + 6, L2], dim_size, zt);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "piece") {
    print_orient() piece0();
    if (show_dims) %piece_dims(L2 + 0.5);
} else if (part == "coupon") {
    print_orient() intersection() { piece0(); translate([-L, -L, -coupon_h]) cube([2 * L, 2 * L, 2 * coupon_h]); }
    if (show_dims) %note_block(["Coupon: the corner band of a piece (both corner screws and the cone of each edge).",
                                "Print once: the two blocks fit each other (butt face, cone, two corner screws)"], [H / 2 + 6, L2], dim_size, L2 + 0.5);
} else if (part == "jig") {
    jig();
    if (show_dims) %note_block([str("Assembly jig (optional): plug Ø", fmt2(2 * ch - jig_plug_clearance), " in the QM39 bore, fence ", fmt1(L + jig_fence_clearance)),
                                "Holds the bore round while the corner screws are tightened"], [L2 + 10, L2], dim_size, jig_base_t + jig_fence_h + 0.5);
} else if (part == "assembly") {
    cut() pieces();
    %cut() ghosts();
    cut() color("Red", 0.3) beam();
    if (show_dims && section == "none") %body_dims(H / 2 + 4);
}
