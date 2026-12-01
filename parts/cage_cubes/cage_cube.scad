// =====================================================================
//  OptSys - cage cube (30 mm cage)
//
//  A six-face cube for the cage (in the spirit of Newport OC1-CM): four
//  cage faces around a vertical axis and an opening in the top and the
//  bottom face, where inserts drop in. It folds, splits or combines beams;
//  the optic can be changed without taking the cage apart. Design note:
//  docs/design/cage_cube.md.
//
//  Body: a square through cavity between the four cage faces. Each cage
//  face takes four Ø6 rods in blind V seats, locked by M3 set screws in
//  captive nuts (upper rods from the top face, lower rods from the bottom
//  face), and a QM30 receptor locked by an M3 set screw from the top face
//  (adapters: parts/quick_mount/qm_adapter.scad with qm = QM30).
//
//  Inserts: a plug that fills the cavity and a flange with two ears on a
//  diagonal, held by two M3 screws in nuts that slide into the body along
//  the diagonals from the cavity. Every insert fits either opening, in any
//  of its four positions: 45 deg mirror or plate, beamsplitter cube, post
//  (captive M4 nut), blank cover.
//
//  Printed in a single material: body on its bottom face, inserts with the
//  flange on the bed, the mirror clamp bars flat.
//
//  Coordinates: cube center at the origin; the beams lie in the XY plane
//  (an exception to the "optical axis = +Z" convention, as on the mirror
//  mount); Z vertical, the insert axis; top face at +Z.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body, mirror:Mirror insert, mirror_cover:Mirror clamp bars, cube:Cube insert, post:Post insert, cover:Blank cover]
// Assembly cut by a plane: checks the walls between the rod screws, the port locks and the insert nuts
section = "none"; // [none:No section, ports:Through the +-X ports (y = 0), rods:Through the +-X face rods (y = s/2), diagonal:Through the insert screws and the mirror (x = y), nuts:Through the top insert nuts (horizontal)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad). 16 mm and 60 mm later
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30]

/* [Inserts] */
// Insert in the top opening of the assembly view (the post insert is in the bottom one)
top_insert = "mirror"; // [mirror:45 deg mirror or plate, cube:Beamsplitter cube, cover:Blank cover, post:Post]
// Clearance of the plugs in the cavity and of the flanges in their recesses (difference in width)
insert_fit = 0.4; // [0:0.05:1]
// Flange thickness
flange_t = 3; // [2:0.5:6]
// Depth of the flange recess in the top and bottom faces (the ears pass over the rod set screw nuts: an assert limits it)
flange_recess = 1; // [0:0.25:1.5]
// Depth of the plug in the cavity, below the recess floor
plug_h = 3; // [1:0.5:8]
// Insert screws and their body nuts on the diagonals, at (+-c, +-c)
insert_screw_c = 22; // [19:0.5:25]
// Fit of the insert nuts (body), the clamp bar nuts and the post nut in their slots
insert_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Ports (QM30)] */
// Diametral clearance of the Ø30 QM30 receptor bores on the four cage faces (0.4 fitted the owner's QM42 adapters). Adapters: parts/quick_mount/qm_adapter.scad with qm = QM30
qm_bore_clearance = 0.4; // [0:0.05:1]

/* [Optic] */
// Mirror insert: outline of the mirror or plate. rect: long side horizontal, along the diagonal, where the 45 deg footprint of the beam is sqrt(2) longer
optic_shape = "rect"; // [rect:Rectangle (full Ø24 beam), square:Square, round:Round]
// Height (vertical side) of a rect or square mirror (0 = 30)
optic_w_set = 0; // [0:0.1:40]
// Length along the diagonal of a rect mirror (0 = 42)
optic_l_set = 0; // [0:0.1:50]
// Diameter of a round mirror (0 = 25.4)
optic_d_set = 0; // [0:0.1:34]
// Mirror thickness (the reflecting face stays on the pads, on the vertical axis, whatever the thickness)
optic_t = 1; // [0.3:0.05:6]
// Clearance of the mirror in its pocket (added to each side length / the diameter)
optic_fit = 0.4; // [0:0.05:1.5]
// Foam or felt strips behind the mirror (and under the cube), uncompressed thickness
pad_t = 1; // [0:0.1:5]
// How much the clamp bars (or the cube) compress the strips
pad_compression = 0.3; // [0:0.05:2]
// Height of the three pads that touch the reflecting face (and the top of the cube)
front_pad_h = 0.3; // [0.1:0.05:1]
// Cube insert: beamsplitter cube (or 1 in right-angle prism) side
cube_size = 25.4; // [10:0.1:30]
// Clearance of the cube in its basket
cube_fit = 0.4; // [0:0.05:1]

/* [Rods] */
// Rod bore depth
rod_depth = 8; // [4:0.5:15]
// Diametral play of the rod in its seat: how far the set screw travels before it locks
rod_play = 0.2; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it, toward z = 0)
rod_v_angle = 100; // [60:1:150]
// Wall between the rod bores of two faces near each vertical edge, and from the rod bores to the cavity and to the insert nuts: sets the width L
rod_wall = 1.5; // [1:0.1:4]
// Fit of the M3 set screw nuts (rods and port locks) in their slots
rod_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Body] */
// Height between the two insert faces. 52: the port lock set screws (M3 x 12) are flush, as on the mirror mount
body_h = 52; // [44:0.5:70]
// Beam bores from the ports into the cavity
beam_d = 24; // [10:0.5:30]
// Corner radius of the four vertical edges of the body
corner_r = 3; // [0:0.5:6]
// Corner radius of the square cavity
cavity_r = 3; // [0.5:0.5:6]

/* [Quality] */
$fn = 64;
// Steps of the edge chamfers (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
r2 = sqrt(2);
rod_screw = "M3";
insert_screw = "M3";
clamp_screw = "M3";
post_nut = "M4";
post_nut_depth = 3.5;   // post nut center from the outer face of the insert
post_hole_d = 4.5;      // M4 stud
post_d = 12.7;          // metric post (OPTSYS_POST_D, lib/standards.scad)
min_wall = 1.2;
edge_chamfer = 0.5;
ear_r = 4;              // flange ears around the insert screws (M3 cap head Ø5.5)
flange_cr = 2;          // corner radius of the flange square
lip_t = 1;              // mirror insert: front lip over the pads
lip_rim = 1;            // lip kept around the window, inside the optic
pad_d = 2;              // front pads
pad_inset = 1.5;        // front pad centers from the optic edges
cube_rim = 0.5;         // cube insert: rim around the top of the cube (locates it)
floor_t = 2;            // cube insert: floor bars
floor_overlap = 4;      // cube insert: floor bars under the cube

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
// square through cavity: it stops rod_wall short of the rod bores
ch = L2 - rod_depth - rod_wall;

// rods: set screw nuts centered between the rod hole and the top / bottom
// face (the rod hole stays closed; the outer wall carries the screw load)
rod_nut_wall = ((H / 2 - sx) - hole_r - (nut_t(rod_screw) + rod_nut_clearance)) / 2;
g        = rod_grub_slot(rod_d, rod_play, rod_screw, rod_nut_clearance, hole_r + rod_nut_wall - rod_d / 2);
dep_slot = rod_depth / 2 + g[3] / 2;
grub_max = H / 2 - sx - rod_d / 2;                      // flush with the face
grub_min = g[1] - rod_nut_clearance / 2 - rod_d / 2;    // through the nut
grub_len = screw_len_fit(grub_min, grub_max, set_screw_lengths());

// ports: a QM30 receptor on each cage face, its M3 lock set screw from the
// top face, through a captive nut centered between the bore and the top
// face (slot open on the cage face)
qm       = "QM30";
port_R   = qm_d(qm) / 2;
port_rb  = port_R + qm_bore_clearance / 2;
port_depth = qm_l(qm) + 0.5;
qsd      = qm_screw_depth(qm);
lock_screw = qm_screw(qm);
port_nut_depth = (H / 2 - port_rb) / 2;
lock_min = H / 2 - (port_R - qm_groove_depth(qm) / 2);  // reaches into the groove
lock_max = H / 2 - (port_R - qm_groove_depth(qm));      // flush when it bottoms
lock_len = screw_len_fit(lock_min, lock_max, set_screw_lengths());
wall_port_rod  = sx * r2 - hole_r - port_rb;
wall_port_grub = norm([sx - g[2] / 2, sx + g[0]]) - port_rb;
gap_flange_rod = sx * r2 - rod_d / 2 - qm_flange_d(qm) / 2;

// inserts (drawn in the top opening): flange in its recess, plug in the cavity
fit2 = insert_fit / 2;
ph   = ch - fit2;                    // plug half width
pr   = max(0, cavity_r - fit2);      // plug corner radius
z_rf = H / 2 - flange_recess;        // recess floor = flange underside
z_ft = z_rf + flange_t;              // outer face of an insert
z_pb = z_rf - plug_h;                // plug bottom
c    = insert_screw_c;
// flange square: the rod set screws (L/2 - rod_depth / 2) and the port
// locks (L/2 - qsd) stay outside it, min_wall from the recess (rounded
// down to 0.1)
fh   = floor((min(L2 - rod_depth / 2, L2 - qsd) - cl3 / 2 - min_wall - fit2 - 0.02) * 10) / 10;
rh   = fh + fit2;
// body nuts of the insert screws: flat, in a channel along the diagonal
// from the cavity corner, with a hex end that stops the nut under the
// screw. The screw pulls the nut against the channel roof, rod_wall below
// the upper rod bores (between the upper and the lower rods).
in_af = nut_af(insert_screw) + insert_nut_clearance;
in_t  = nut_t(insert_screw) + insert_nut_clearance;
in_R  = in_af / sqrt(3);
z_nt  = sx - hole_r - rod_wall;      // channel roof
z_nb  = z_nt - in_t;
insert_len = screw_len(z_ft - z_nt + nut_t(insert_screw) - 0.01);   // tip flush with the nut
z_ihb = z_ft - insert_len - 1;       // screw hole bottom
d0 = (ch - cavity_r) * r2;           // channel start, inside the cavity corner
dn = c * r2;
CHAN_D = [[d0, -in_af / 2], [dn + in_R / 2, -in_af / 2], [dn + in_R, 0], [dn + in_R / 2, in_af / 2], [d0, in_af / 2]];
CHAN = [for (p = CHAN_D) [(p[0] + p[1]) / r2, (p[0] - p[1]) / r2]];   // along the (+1, +1) diagonal

// mirror insert: the optic holder of the mirror mount (lib/optic_holder.scad),
// vertical on the (+1, +1) diagonal. Holder frame: x along the diagonal, y =
// world Z, z = the normal (1, -1) / sqrt 2 toward the reflecting side.
z_pf   = front_pad_h + lip_t;        // front of the lip
z_back = -(optic_t + pad_t - pad_compression);   // back of the strips = front of the clamp bars
osz = optic_size(optic_shape, optic_w_set, optic_l_set, optic_d_set);
o_l = osz[0]; o_w = osz[1];
px  = o_l / 2 + optic_fit / 2;       // pocket half length
py  = o_w / 2 + optic_fit / 2;       // pocket half height
Du  = optic_aperture(optic_shape, osz, beam_d, lip_rim, z_pf);
win = optic_window(Du);
PADS = optic_pads(optic_shape, osz, pad_inset);
hx  = px + min_wall;                 // frame half length
// clamp bars above and below the beam: an M3 screw from the front of the
// frame into a nut in each bar; the bars press felt strips on the top and
// bottom edges of the mirror (over the pads), the beam passes between them
y_cs  = py + min_wall + cl3 / 2;     // clamp screws at y = +-y_cs
y_bot = -(y_cs + cl3 / 2 + min_wall);   // frame bottom
c_af  = nut_af(clamp_screw) + insert_nut_clearance;
c_ac  = nut_ac(nut_af(clamp_screw)) + insert_nut_clearance;
c_t   = nut_t(clamp_screw) + insert_nut_clearance;
clamp_t = min_wall + c_t;
y_ci  = win[1];                      // inner edge of the bars
y_co  = y_cs + c_af / 2;             // outer edge: the nut slot opens on it
clamp_len = screw_len(z_pf - z_back + min_wall + nut_t(clamp_screw));
// holder frame transform (frame x, y, z -> world)
M_INS = [[1 / r2, 0, 1 / r2, 0], [1 / r2, 0, -1 / r2, 0], [0, 1, 0, 0], [0, 0, 0, 1]];
function to_world(x, z) = [(x + z) / r2, (x - z) / r2];

// cube insert: the cube centered on the beams, its top face on three pads
// in a shallow pocket under the plug (printed face up: precise), pushed up
// by foam strips on two floor bars (printed as bridges)
cs2   = (cube_size + cube_fit) / 2;  // basket half width
z_ct  = cube_size / 2;               // cube top
z_cc  = z_ct + front_pad_h;          // pocket ceiling, pad bases
z_rim = z_ct - cube_rim;             // rim bottom
cb    = cs2 + min_wall;              // boss half width
z_flt = -z_ct - (pad_t - pad_compression);   // floor bar tops
z_flb = z_flt - floor_t;
y_bar = cs2 - floor_overlap;
CPADS = optic_pads("square", [cube_size, cube_size], pad_inset);

// post insert
p_ac = nut_ac(nut_af(post_nut)) + insert_nut_clearance;
p_t  = nut_t(post_nut) + insert_nut_clearance;
z_pn = z_ft - post_nut_depth;        // nut center

// ---------------------------------------------------------------------
// Wall checks. One corner (+X +Y) of the top half, by symmetry. Every cut
// as a z-prism [convex polygon in XY, [z0, z1]], in groups that are meant
// to touch each other.
// ---------------------------------------------------------------------
function box_xy(x0, x1, y0, y1) = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function circ_xy(cc, r) = [for (i = [0:23]) cc + r / cos(7.5) * [cos(15 * i), sin(15 * i)]];   // circumscribed 24-gon
function sw(P) = [for (p = P) [p[1], p[0]]];
function outline_pts(P) = [for (i = [0:len(P) - 1], t = [0:0.1:0.95]) P[i] + t * (P[(i + 1) % len(P)] - P[i])];
// signed distance to a rounded square of half width h, corner radius r (> 0 outside)
function rsq_dist(p, h, r) = let(q = [abs(p[0]) - (h - r), abs(p[1]) - (h - r)])
    norm([max(q[0], 0), max(q[1], 0)]) + min(max(q[0], q[1]), 0) - r;
function worst(Lst) = [for (w = Lst) if (w[0] == min([for (v = Lst) v[0]])) w][0];

ROD_X = [  // the upper rod of the +X face at y = +s/2: bore (teardrop roof), set screw, nut slot
    ["rod bore",       [box_xy(L2 - rod_depth, L2, sx - hole_r, sx + hole_r), [sx - hole_r, sx + hole_r * r2]]],
    ["rod set screw",  [circ_xy([L2 - rod_depth / 2, sx], cl3 / 2), [sx, H / 2]]],
    ["rod nut",        [box_xy(L2 - dep_slot, L2, sx - g[2] / 2, sx + g[2] / 2), [sx + g[0], sx + g[1]]]]];
PORT_X = let(naf = nut_af(lock_screw) + rod_nut_clearance, nt = nut_t(lock_screw) + rod_nut_clearance) [
    ["port lock screw", [circ_xy([L2 - qsd, 0], cl3 / 2), [port_R - 1, H / 2]]],
    ["port lock nut",   [box_xy(L2 - qsd - nut_ac(nut_af(lock_screw)) / 2 - 0.1, L2, -naf / 2, naf / 2),
                         [H / 2 - port_nut_depth - nt / 2, H / 2 - port_nut_depth + nt / 2]]]];
INS = concat(
    [["insert screw", [circ_xy([c, c], cl3 / 2), [z_ihb, H / 2]]],
     ["insert nut",   [CHAN, [z_nb, z_nt]]]],
    flange_recess > 0 ? [["flange recess", [circ_xy([c, c], ear_r + fit2), [z_rf, H / 2]]],
                         ["flange recess", [box_xy(-rh, rh, -rh, rh), [z_rf, H / 2]]]] : []);
// [group, label, prism]
FEATURES = concat(
    [for (f = ROD_X) ["rod +X", str(f[0], " +X"), f[1]]],
    [for (f = ROD_X) ["rod +Y", str(f[0], " +Y"), [sw(f[1][0]), f[1][1]]]],
    [for (f = PORT_X) ["port +X", str(f[0], " +X"), f[1]]],
    [for (f = PORT_X) ["port +Y", str(f[0], " +Y"), [sw(f[1][0]), f[1][1]]]],
    [for (f = INS) ["insert", f[0], f[1]]]);
WALLS_FEAT = [for (i = [0:len(FEATURES) - 1], j = [0:len(FEATURES) - 1]) if (i < j && FEATURES[i][0] != FEATURES[j][0])
    [prism_dist(FEATURES[i][2], FEATURES[j][2]), str(FEATURES[i][1], " - ", FEATURES[j][1])]];
// to the cavity (all but the nut channel and the recess, which open into it)
WALLS_CAV = [for (f = FEATURES) if (f[1] != "insert nut" && f[1] != "flange recess")
    [min([for (p = outline_pts(f[2][0])) rsq_dist(p, ch, cavity_r)]), f[1]]];
// to the side faces and the rounded vertical edges (the cuts that do not open on them)
WALLS_OUT = [for (f = FEATURES) if (f[1] == "insert screw" || f[1] == "insert nut" || f[1] == "flange recess"
                                    || f[1] == "rod set screw +X" || f[1] == "rod set screw +Y" || f[1] == "port lock screw +X")
    [min([for (p = outline_pts(f[2][0])) -rsq_dist(p, L2, corner_r)]), f[1]]];
// to the +X port bore and beam bore (the other faces' cuts)
function port_dist(P, zr) = let(zc = max(zr[0], min(zr[1], 0)))
    min([for (p = outline_pts(P)) p[0] >= L2 - port_depth ? norm([p[1], zc]) - port_rb
                                : p[0] >= ch - 1 ? norm([p[1], zc]) - beam_d / 2 : 1e9]);
WALLS_PORT = [for (f = FEATURES) if (f[0] != "rod +X" && f[0] != "port +X") [port_dist(f[2][0], f[2][1]), f[1]]];
w_feat = worst(WALLS_FEAT);
w_cav  = worst(WALLS_CAV);
w_out  = worst(WALLS_OUT);
w_port = worst(WALLS_PORT);
ear_join = norm([c, c] - (fh - flange_cr + flange_cr / r2) * [1, 1]);   // ear center to the flange square corner

// mirror holder in the cavity: the frame corners inside the plug outline,
// above the bottom insert and below the plug
DIAG_PTS = [for (x = [-hx, hx], z = [z_back, z_pf]) to_world(x, z)];
wall_diag = -max([for (p = DIAG_PTS) rsq_dist(p, ph, pr)]);
gap_bottom = y_bot + z_pb;           // frame bottom to the plug of a bottom insert
gap_bars   = z_pb - y_co;            // clamp bars to the plug bottom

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
assert(w_feat[0] >= min_wall, str("Wall ", w_feat[1], " is ", fmt2(w_feat[0]), " mm (needs ", min_wall, "): change insert_screw_c, flange_recess or body_h"));
assert(w_cav[0] >= min_wall, str("The ", w_cav[1], " comes ", fmt2(w_cav[0]), " mm from the cavity (needs ", min_wall, "): increase rod_wall or reduce cavity_r"));
assert(w_out[0] >= min_wall, str("The ", w_out[1], " comes ", fmt2(w_out[0]), " mm from a side face or a rounded edge (needs ", min_wall, "): reduce insert_screw_c or corner_r"));
assert(w_port[0] >= min_wall, str("The ", w_port[1], " comes ", fmt2(w_port[0]), " mm from a port bore (needs ", min_wall, ")"));
assert(fh > ch + 0.5, "The flange is smaller than the cavity: the set screws leave no room for it");
assert(ear_join <= ear_r - 0.5, "The flange ears do not join the flange square: reduce insert_screw_c");
assert(z_ihb >= 1, "The insert screw holes reach the middle of the body: reduce flange_t");
assert(plug_h + flange_recess > 0.5, "The plug and the recess are too shallow to locate the inserts");
// mirror insert
assert(Du >= 5, str("The optic is too small for a useful beam (", fmt1(Du), " mm)"));
assert(min([for (p = PADS) optic_in_window(p, win, z_pf, pad_d / 2)]) >= 1, "The front pads fall inside the beam window: use a larger optic");
assert(wall_diag >= 0, str("The optic does not fit the cavity diagonal (the frame ends stick out ", fmt2(-wall_diag), " mm): reduce optic_l_set"));
assert(gap_bottom >= 0.5, str("The mirror holder comes ", fmt2(gap_bottom), " mm from the plug of the bottom insert: reduce optic_w_set or plug_h"));
assert(gap_bars >= 0.5, str("The mirror clamp bars come ", fmt2(gap_bars), " mm from the plug: reduce optic_w_set or plug_h"));
assert(y_cs + 5.5 / 2 <= z_pb, "The top clamp screw head does not fit under the plug: reduce optic_w_set or plug_h");
assert(py - y_ci >= 1.5, "The felt strips behind the mirror are too narrow: use a taller optic");
// cube insert
assert(cs2 >= beam_d / 2, str("The cube basket is narrower than the beam (", fmt1(2 * cs2), " < ", beam_d, "): the posts would cut it"));
assert(z_rim >= beam_d / 2 && z_flt <= -beam_d / 2, str("The cube (", cube_size, ") is too small for beam_d ", beam_d, ": the boss or the floor would cut the beam"));
assert(cb <= ph - 1, "The cube is too large for the cavity");
assert(z_flb >= -z_pb + 0.5, "The cube floor reaches the bottom insert: reduce cube_size");
// post insert
assert(z_pn - p_t / 2 >= z_pb, "The post nut sticks out of the insert: increase plug_h");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str(standard, " cage cube: L = ", L, " (body ", L, " x ", L, " x ", H, "), cavity ", fmt1(2 * ch), " x ", fmt1(2 * ch), " (r ", cavity_r, "), QM30 ports Ø", fmt2(2 * port_rb),
         " on the four faces, beam bores Ø", beam_d, ". Inserts: flange ", fmt1(2 * fh), " square + ears at (", c, ", ", c, "), ", flange_t, " thick in a ", flange_recess, " mm recess, plug ", fmt1(2 * ph), " x ", plug_h));
echo(str("Mirror insert: ", optic_shape == "round" ? str("Ø", o_w) : str(o_l, " (diagonal) x ", o_w, " (vertical)"), " x ", optic_t, ", clear aperture Ø", fmt1(Du), " (footprint ", fmt1(Du), " x ", fmt1(Du * r2),
         "); felt strips ", fmt1(2 * px), " x ", fmt1(py - y_ci), " x ", pad_t, " above and below the beam. Cube insert: ", cube_size, " cube, clear aperture Ø", fmt1(min(beam_d, 2 * cs2)), ", foam strips on the floor bars"));
echo(str("Hardware: 16x ", rod_screw, " x ", grub_len, " set screw + nut (rods, upper from the top face, lower from the bottom face); 4x ", lock_screw, " x ", lock_len,
         " set screw + nut (port locks, from the top face); per insert 2x ", insert_screw, " x ", insert_len, " cap screw + nut (8 nut channels in the body); mirror insert 2x ",
         clamp_screw, " x ", clamp_len, " cap screw + nut (clamp bars); post insert 1x ", post_nut, " nut + stud"));
echo(str("Walls: rod nuts to the rod hole and to the face ", fmt2(rod_nut_wall), ", ", w_feat[1], " ", fmt2(w_feat[0]), ", ", w_cav[1], " to the cavity ", fmt2(w_cav[0]),
         ", ", w_out[1], " to the outside ", fmt2(w_out[0]), ", ", w_port[1], " to a port ", fmt2(w_port[0]), ", port bore to the rods ", fmt2(min(wall_port_rod, wall_port_grub)),
         ", adapter flange to the rods ", fmt2(gap_flange_rod), "; mirror frame in the diagonal ", fmt2(wall_diag), ", to the bottom insert ", fmt2(gap_bottom)));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module body2d()   { offset(r = corner_r) square(2 * (L2 - corner_r), center = true); }
module cavity2d() { offset(r = cavity_r) square(2 * (ch - cavity_r), center = true); }
module plug2d()   { offset(r = pr) square(2 * (ph - pr), center = true); }
// one insert flange: rounded square + two ears on the (+1, +1) diagonal
module flange2d() {
    closing2d(1) union() {
        offset(r = flange_cr) square(2 * (fh - flange_cr), center = true);
        for (sg = [1, -1]) translate(sg * [c, c]) circle(r = ear_r, $fn = 48);
    }
}
// the recess takes a flange in any of its four positions
module recess2d() { offset(delta = fit2) for (a = [0, 90]) rotate(a) flange2d(); }

// cage face: local z = outward normal (+X), local x = world Y, local y = world Z
module face() { translate([L2, 0, 0]) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) children(); }

module body() {
    render(convexity = 8) difference() {
        translate([0, 0, -H / 2]) chamfered_extrude(H, edge_chamfer, chamfer_steps, eps) body2d();
        translate([0, 0, -H / 2 - 1]) linear_extrude(H + 2) cavity2d();
        // insert seats, top and bottom: recess, screw holes, nut channels
        for (sz = [0, 1]) mirror([0, 0, sz]) {
            if (flange_recess > 0) translate([0, 0, z_rf]) linear_extrude(flange_recess + 1) recess2d();
            for (k = [0:3]) rotate(90 * k) {
                translate([c, c, z_ihb]) cylinder(d = cl3, h = H / 2 - z_ihb + 1, $fn = 24);
                translate([0, 0, z_nb]) linear_extrude(in_t) polygon(CHAN);
            }
        }
        for (k = [0:3]) rotate(90 * k) face() {
            // beam bore into the cavity and the QM30 receptor (bore, entry
            // chamfer, lock set screw from the top face, captive nut), both
            // with a flat top for printing
            translate([0, 0, -(L2 - ch) - 1]) cylinder(d = beam_d, h = L2 - ch - port_depth + 1.5, $fn = 96);
            translate([0, 0, -(L2 - ch) - 1]) linear_extrude(L2 - ch - port_depth + 1.5) teardrop_cap2d(beam_d / 2, beam_d / 2);
            qm_receptor_cut(qm, 0, H / 2, 90, qm_bore_clearance, port_nut_depth, undef, rod_nut_clearance,
                            z_bottom = -port_depth, $fn = 96);
            translate([0, 0, -port_depth]) linear_extrude(port_depth + 1) teardrop_cap2d(port_rb, port_rb);
            // rods: V seat toward z = 0, set screw from the top (upper rods) or the bottom face
            for (qx = [-1, 1], qy = [-1, 1]) translate([qx * sx, qy * sx, 0]) mirror([0, qy < 0 ? 1 : 0, 0]) {
                rod_grub_seat_cut(rod_d, rod_v_angle, rod_play, rod_screw, rod_nut_clearance,
                                  -rod_depth, 0, -rod_depth / 2, 0, H / 2 - sx + 1, g[0] - rod_d / 2);
                // entry chamfer of the rod seat (guides the rod in)
                translate([0, 0, -edge_chamfer]) drafted_convex(edge_chamfer, edge_chamfer, eps) rod_seat_v_closed2d(rod_d, rod_v_angle, rod_play / 2);
                // upper rods: teardrop roof (the V is the floor); lower rods: the V is the roof
                if (qy > 0) translate([0, 0, -rod_depth]) linear_extrude(rod_depth + 1) teardrop_cap2d(hole_r, hole_r * r2);
            }
        }
    }
}

// ---------------------------------------------------------------------
// Inserts (drawn in the top opening; the bottom one is mirrored)
// ---------------------------------------------------------------------
module insert_base() {
    difference() {
        union() {
            translate([0, 0, z_rf]) chamfered_extrude(flange_t, edge_chamfer, chamfer_steps, eps) flange2d();
            translate([0, 0, z_pb]) linear_extrude(plug_h + 0.02) plug2d();
        }
        for (sg = [1, -1]) translate([sg * c, sg * c, z_pb - 1]) cylinder(d = cl3, h = z_ft - z_pb + 2, $fn = 24);
    }
}

// the plug outline in the holder frame (x along the diagonal, z across it)
module clip_frame() { rotate([90, 0, 0]) linear_extrude(4 * H, center = true) rotate(45) plug2d(); }

// 45 deg mirror or plate: the frame hangs from the plug on the diagonal; the
// optic goes in from the back onto the three pads; the beam window crosses
// the lip in front and the back is open (dichroic, plate beamsplitter)
module mirror_holder() {
    render(convexity = 6) difference() {
        union() {
            difference() {
                intersection() {
                    translate([-hx, y_bot, z_back]) cube([2 * hx, z_pb + 1 - y_bot, z_pf - z_back]);
                    clip_frame();
                }
                optic_seat_cut(optic_shape, osz, optic_fit, z_back, front_pad_h, z_pf, win);
            }
            optic_front_pads(PADS, pad_d, front_pad_h);
        }
        // clamp screws, from the front
        for (sy = [1, -1]) translate([0, sy * y_cs, z_back - 1]) cylinder(d = cl3, h = z_pf - z_back + 2, $fn = 24);
    }
}
module mirror_insert() {
    insert_base();
    multmatrix(M_INS) mirror_holder();
}

// clamp bar (frame coordinates): flat, pressed on the felt strip by an M3
// screw from the front into a nut slot open at the back and the outer edge
module clamp_bar(sy) {
    render(convexity = 4) difference() {
        intersection() {
            translate([-hx, sy > 0 ? y_ci : -y_co, z_back - clamp_t]) cube([2 * hx, y_co - y_ci, clamp_t]);
            clip_frame();
        }
        translate([0, sy * y_cs, z_back - clamp_t - 1]) cylinder(d = cl3, h = clamp_t + 2, $fn = 24);
        translate([-c_ac / 2, sy > 0 ? y_cs - c_af / 2 : -y_co - 1, z_back - clamp_t - 1]) cube([c_ac, c_af + 1, c_t + 1]);
    }
}

// beamsplitter cube: four corner posts outside the beams, the cube top in a
// rim (open toward -X, where the cube slides in) on three pads, two floor
// bars along X for the foam strips
module cube_insert() {
    insert_base();
    render(convexity = 6) difference() {
        union() {
            translate([0, 0, z_rim]) linear_extrude(z_pb - z_rim + 0.02) offset(r = 1) square(2 * (cb - 1), center = true);
            intersection() {
                union() {
                    for (qx = [-1, 1], qy = [-1, 1])
                        translate([qx > 0 ? cs2 : -ph - 1, qy > 0 ? cs2 : -ph - 1, z_flb]) cube([ph + 1 - cs2, ph + 1 - cs2, z_pb - z_flb + 0.02]);
                    for (sy = [1, -1]) translate([-ph - 1, sy > 0 ? y_bar : -ph - 1, z_flb]) cube([2 * ph + 2, ph + 1 - y_bar, floor_t]);
                }
                translate([0, 0, z_flb - 1]) linear_extrude(z_pb - z_flb + 2) plug2d();
            }
        }
        translate([-ph - 2, -cs2, z_rim - 1]) cube([ph + 2 + cs2, 2 * cs2, z_cc - z_rim + 1]);
    }
    translate([0, 0, z_ct]) optic_front_pads(CPADS, pad_d, front_pad_h);
}

// post: captive M4 nut at the center, post_nut_depth from the outer face,
// dropped in from the inner face
module post_insert() {
    render(convexity = 4) difference() {
        insert_base();
        translate([0, 0, z_pb - 1]) cylinder(d = post_hole_d, h = z_ft - z_pb + 2, $fn = 48);
        translate([0, 0, z_pb - 1]) cylinder(d = p_ac, h = z_pn + p_t / 2 - z_pb + 1, $fn = 6);
    }
}

module cover_insert() { render(convexity = 4) insert_base(); }

module insert(type) {
    if (type == "mirror") mirror_insert();
    else if (type == "cube") cube_insert();
    else if (type == "post") post_insert();
    else cover_insert();
}

// print orientation: outer face (flange) on the bed
module on_flange() { translate([0, 0, z_ft]) rotate([180, 0, 0]) children(); }

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
z_in = (z_nt + z_nb) / 2;
module cut() {
    if (section == "none") children();
    else intersection() {
        children();
        if (section == "ports") translate([-500, 0, -500]) cube(1000);
        else if (section == "rods") translate([-500, sx, -500]) cube(1000);
        else if (section == "diagonal") rotate(45) translate([-500, 0, -500]) cube(1000);
        else translate([-500, -500, z_in - 1000]) cube(1000);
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
    // insert screws, top and bottom
    for (sz = [0, 1]) mirror([0, 0, sz]) for (sg = [1, -1]) translate([sg * c, sg * c, z_ft]) {
        cylinder(d = 5.5, h = 3, $fn = 24);
        translate([0, 0, -insert_len]) cylinder(d = 3, h = insert_len, $fn = 16);
    }
    // the optic of the top insert
    if (top_insert == "mirror") multmatrix(M_INS) {
        translate([0, 0, -optic_t]) linear_extrude(optic_t) optic_outline2d(optic_shape, osz);
        for (sy = [1, -1]) translate([-px, sy > 0 ? y_ci : -py, z_back]) cube([2 * px, py - y_ci, -optic_t - z_back]);
        for (sy = [1, -1]) translate([0, sy * y_cs, 0]) {
            translate([0, 0, z_pf]) cylinder(d = 5.5, h = 3, $fn = 24);
            translate([0, 0, z_pf - clamp_len]) cylinder(d = 3, h = clamp_len, $fn = 16);
        }
    }
    if (top_insert == "cube") {
        cube(cube_size, center = true);
        for (sy = [1, -1]) translate([-cs2, sy > 0 ? y_bar : -cs2, z_flt]) cube([2 * cs2, cs2 - y_bar, -z_ct - z_flt]);
    }
    // post under the bottom insert
    translate([0, 0, -z_ft - 30]) cylinder(d = post_d, h = 30);
}

module beam() {
    bd = top_insert == "mirror" ? Du : beam_d;
    rotate([0, 90, 0]) cylinder(d = bd, h = L + 60, center = true, $fn = 48);
    if (top_insert == "mirror" || top_insert == "cube") rotate([90, 0, 0]) cylinder(d = bd, h = L2 + 30, $fn = 48);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
module body_dims(zt) {
    dim_linear([-L2, -L2 - 4], [L2, -L2 - 4], str("L ", L), dim_size, zt);
    dim_linear([-ch, -ch + 3], [ch, -ch + 3], str("cavity ", fmt1(2 * ch)), dim_size, zt);
    dim_vertical([L2 + 4, -L2], H, str("H ", H), dim_size);
    note_block([str(standard, " cage cube ", L, " x ", L, " x ", H),
                str("Cavity ", fmt1(2 * ch), " x ", fmt1(2 * ch), ", QM30 ports, beam Ø", beam_d),
                str("Rod nuts ", fmt2(rod_nut_wall), " from the hole and the face"),
                str("Thinnest: ", w_feat[1], " ", fmt2(w_feat[0]))],
               [L2 + 10, L2], dim_size, zt);
}
module insert_note(lines) { note_block(lines, [rh + 6, rh], dim_size, z_ft - z_pb + 0.5); }

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "body") {
    translate([0, 0, H / 2]) body();
    if (show_dims) %body_dims(H + 0.5);
} else if (part == "mirror") {
    on_flange() mirror_insert();
    if (show_dims) %insert_note([str("Mirror insert: ", optic_shape == "round" ? str("Ø", o_w) : str(o_l, " x ", o_w), " x ", optic_t, ", aperture Ø", fmt1(Du)),
                                 "Flange on the bed; the mirror goes in from the back", str("2x ", clamp_screw, " x ", clamp_len, " from the front into the clamp bars")]);
} else if (part == "mirror_cover") {
    translate([0, 0, z_back]) rotate([180, 0, 0]) for (sy = [1, -1]) clamp_bar(sy);
    if (show_dims) %note_block([str("Two clamp bars ", fmt1(clamp_t), " thick, front face on the bed"), str("Nut slots open at the back and the outer edge")], [hx + 4, y_co], dim_size, clamp_t + 0.5);
} else if (part == "cube") {
    on_flange() cube_insert();
    if (show_dims) %insert_note([str("Cube insert: ", cube_size, " cube, top on three pads"), "Flange on the bed; the floor bars print as bridges", "The cube slides in from the open side of the rim"]);
} else if (part == "post") {
    on_flange() post_insert();
    if (show_dims) %insert_note([str("Post insert: ", post_nut, " nut ", post_nut_depth, " from the outer face"), "Drop the nut in from the inner face"]);
} else if (part == "cover") {
    on_flange() cover_insert();
    if (show_dims) %insert_note(["Blank cover"]);
} else if (part == "assembly") {
    cut() color("SteelBlue") body();
    cut() color("Goldenrod") insert(top_insert);
    if (top_insert == "mirror") cut() color("Orange") multmatrix(M_INS) for (sy = [1, -1]) clamp_bar(sy);
    cut() color("DimGray") mirror([0, 0, 1]) post_insert();
    %cut() ghosts();
    cut() color("Red", 0.3) beam();
    if (show_dims && section == "none") %body_dims(z_ft + 4);
}
