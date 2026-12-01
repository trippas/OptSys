// =====================================================================
//  OptSys - cage cube (30, 50 and 60 mm cages)
//
//  A six-face cube for the cage (in the spirit of Newport OC1-CM): four
//  cage faces around a vertical axis and a round bore through the top and
//  the bottom face, where inserts will drop in (not designed yet). Design
//  note: docs/design/cage_cube.md.
//
//  Each cage face takes four Ø6 rods in blind V seats, locked by M3 set
//  screws in captive nuts (upper rods from the top face, lower rods from
//  the bottom face), and a quick-mount receptor bored through into the
//  cavity, locked by a set screw from the top face: QM30 (M3) on the 30 mm
//  cage, the receptor of the plates of the larger standards (QM42-EPI on
//  50, QM42 on 60, M4) (lib/standards.scad cage_port_qm(); adapters:
//  parts/quick_mount/qm_adapter.scad).
//
//  Printed in a single material, on its bottom face, with supports in the
//  port bores.
//
//  Coordinates: cube center at the origin; the beams lie in the XY plane
//  (an exception to the "optical axis = +Z" convention, as on the mirror
//  mount); Z vertical, the bore axis; top face at +Z.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the body is placed in its print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body]
// Assembly cut by a plane: checks the walls between the rods, their set screws and the port locks
section = "none"; // [none:No section, ports:Through the +-X ports (y = 0), rods:Through the +-X face rods (y = s/2)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad); it also sets the ports: QM30 on 30, QM42-EPI on 50, QM42 on 60. 16 mm later
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30 (QM30 ports), 50mm:50 mm - Ø6 rods at 50 (QM42-EPI ports), 60mm:60 mm - Ø6 rods at 60 (QM42 ports)]

/* [Ports] */
// Diametral clearance of the receptor bores on the four cage faces (0.4 fitted the owner's QM42 adapters). Adapters: parts/quick_mount/qm_adapter.scad with the qm of the standard
qm_bore_clearance = 0.4; // [0:0.05:1]

/* [Rods] */
// Rod bore depth
rod_depth = 8; // [4:0.5:15]
// Diametral play of the rod in its seat: how far the set screw travels before it locks
rod_play = 0.2; // [0.05:0.05:1]
// Included angle of the V seat (the set screw pushes the rod into it, toward z = 0)
rod_v_angle = 100; // [60:1:150]
// Wall between the rod bores of two faces near each vertical edge, and from the rod bores to the bore: sets the width L
rod_wall = 1.5; // [1:0.1:4]
// Fit of the M3 set screw nuts (rods and port locks) in their slots
rod_nut_clearance = 0.2; // [0:0.05:0.5]

/* [Body] */
// Height between the top and bottom faces (0 = from standard: 52 on 30, 72 on 50, 80 on 60: the port lock set screws are flush, as on the mirror mount)
body_h = 0; // [0:0.5:100]
// Corner radius of the four vertical edges of the body
corner_r = 3; // [0:0.5:6]

/* [Quality] */
$fn = 64;
// Steps of the edge chamfers (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
r2 = sqrt(2);
rod_screw = "M3";
min_wall = 1.2;
edge_chamfer = 0.5;
// per standard: [name, body_h, ghost beam in the assembly]
CUBE_STD = [["30mm", 52, 24], ["50mm", 72, 36], ["60mm", 80, 36]];

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
cs     = CUBE_STD[search([str(standard)], CUBE_STD)[0]];
beam_d = cs[2];
s      = cage_rod_spacing(standard);
sx     = s / 2;
rod_d  = cage_rod_d(standard);
hole_r = rod_d / 2 + rod_play / 2;
H      = body_h > 0 ? body_h : cs[1];
cl3    = clearance_d(rod_screw);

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

// ports: a QM receptor on each cage face, bored through into the cavity;
// its lock set screw comes from the top face, through a captive nut
// centered between the bore and the top face (slot open on the cage face)
qm       = cage_port_qm(standard);
port_R   = qm_d(qm) / 2;
port_rb  = port_R + qm_bore_clearance / 2;
qsd      = qm_screw_depth(qm);
lock_screw = qm_screw(qm);
cl_lock  = clearance_d(lock_screw);
port_nut_depth = (H / 2 - port_rb) / 2;
lock_min = H / 2 - (port_R - qm_groove_depth(qm) / 2);  // reaches into the groove
lock_max = H / 2 - (port_R - qm_groove_depth(qm));      // flush when it bottoms
lock_len = screw_len_fit(lock_min, lock_max, set_screw_lengths());
wall_port_rod  = sx * r2 - hole_r - port_rb;
wall_port_grub = norm([sx - g[2] / 2, sx + g[0]]) - port_rb;
gap_flange_rod = sx * r2 - rod_d / 2 - qm_flange_d(qm) / 2;

// round bore through the top and bottom faces, as large as the walls allow:
// rod_wall to the rod bores, min_wall to the rod set screws and their nuts
// and to the port lock nuts (these set it on 30 mm: they reach 6.9 into the
// face center line). ch is its radius; the diameter is rounded down to 0.1.
cav_lim = min(norm([L2 - rod_depth, sx - hole_r]) - rod_wall,
              norm([L2 - dep_slot, sx - g[2] / 2]) - min_wall,
              norm([L2 - rod_depth / 2, sx]) - cl3 / 2 - min_wall,
              L2 - qsd - nut_ac(nut_af(lock_screw)) / 2 - 0.1 - min_wall);
ch = floor(2 * cav_lim * 10 - 1e-6) / 20;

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

ROD_X = [  // the upper rod of the +X face at y = +s/2: bore, set screw, nut slot
    ["rod bore",       [box_xy(L2 - rod_depth, L2, sx - hole_r, sx + hole_r), [sx - hole_r, sx + hole_r]]],
    ["rod set screw",  [circ_xy([L2 - rod_depth / 2, sx], cl3 / 2), [sx, H / 2]]],
    ["rod nut",        [box_xy(L2 - dep_slot, L2, sx - g[2] / 2, sx + g[2] / 2), [sx + g[0], sx + g[1]]]]];
PORT_X = let(naf = nut_af(lock_screw) + rod_nut_clearance, nt = nut_t(lock_screw) + rod_nut_clearance) [
    ["port lock screw", [circ_xy([L2 - qsd, 0], cl_lock / 2), [port_R - 1, H / 2]]],
    ["port lock nut",   [box_xy(L2 - qsd - nut_ac(nut_af(lock_screw)) / 2 - 0.1, L2, -naf / 2, naf / 2),
                         [H / 2 - port_nut_depth - nt / 2, H / 2 - port_nut_depth + nt / 2]]]];
// [group, label, prism]
FEATURES = concat(
    [for (f = ROD_X) ["rod +X", str(f[0], " +X"), f[1]]],
    [for (f = ROD_X) ["rod +Y", str(f[0], " +Y"), [sw(f[1][0]), f[1][1]]]],
    [for (f = PORT_X) ["port +X", str(f[0], " +X"), f[1]]],
    [for (f = PORT_X) ["port +Y", str(f[0], " +Y"), [sw(f[1][0]), f[1][1]]]]);
WALLS_FEAT = [for (i = [0:len(FEATURES) - 1], j = [0:len(FEATURES) - 1]) if (i < j && FEATURES[i][0] != FEATURES[j][0])
    [prism_dist(FEATURES[i][2], FEATURES[j][2]), str(FEATURES[i][1], " - ", FEATURES[j][1])]];
// to the vertical bore
WALLS_CAV = [for (f = FEATURES) [min([for (p = outline_pts(f[2][0])) norm(p) - ch]), f[1]]];
// to the side faces and the rounded vertical edges (the cuts that do not open on them)
WALLS_OUT = [for (f = FEATURES) if (f[1] == "rod set screw +X" || f[1] == "rod set screw +Y" || f[1] == "port lock screw +X")
    [min([for (p = outline_pts(f[2][0])) -rsq_dist(p, L2, corner_r)]), f[1]]];
w_feat = worst(WALLS_FEAT);
w_cav  = worst(WALLS_CAV);
w_out  = worst(WALLS_OUT);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(cs != undef && qm != undef, "Only the 30mm, 50mm and 60mm standards for now");
assert(rod_nut_wall >= min_wall, str("The rod set screw nuts leave ", fmt2(rod_nut_wall), " mm to the rod hole and to the face (needs ", min_wall, "): increase body_h"));
assert(g[4] == 0, "The rod set screw nut slots open into the rod holes: increase body_h");
assert(grub_len != undef, str("No stock ", rod_screw, " set screw between ", fmt1(grub_min), " and ", fmt1(grub_max), " mm for the rods: change body_h"));
assert(lock_len != undef, str("No stock ", lock_screw, " set screw between ", fmt2(lock_min), " and ", fmt2(lock_max), " mm for the port locks: change body_h"));
assert(min(wall_port_rod, wall_port_grub) >= min_wall, str("The ", qm, " port bore comes ", fmt2(min(wall_port_rod, wall_port_grub)), " mm from the rod holes / set screw nuts: reduce qm_bore_clearance"));
assert(gap_flange_rod >= 0.5, str("The ", qm, " adapter flange comes ", fmt2(gap_flange_rod), " mm from the rods"));
assert(w_feat[0] >= min_wall, str("Wall ", w_feat[1], " is ", fmt2(w_feat[0]), " mm (needs ", min_wall, "): increase rod_wall or body_h"));
assert(w_cav[0] >= min_wall, str("The ", w_cav[1], " comes ", fmt2(w_cav[0]), " mm from the bore (needs ", min_wall, ")"));
assert(w_out[0] >= min_wall, str("The ", w_out[1], " comes ", fmt2(w_out[0]), " mm from a side face or a rounded edge (needs ", min_wall, "): reduce corner_r"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str(standard, " cage cube: L = ", L, " (body ", L, " x ", L, " x ", H, "), bore Ø", fmt1(2 * ch), " through the top and bottom faces, ", qm, " ports Ø", fmt2(2 * port_rb),
         " through the four cage faces"));
echo(str("Hardware: 16x ", rod_screw, " x ", grub_len, " set screw + nut (rods, upper from the top face, lower from the bottom face); 4x ", lock_screw, " x ", lock_len,
         " set screw + nut (port locks, from the top face)"));
echo(str("Walls: rod nuts to the rod hole and to the face ", fmt2(rod_nut_wall), ", ", w_feat[1], " ", fmt2(w_feat[0]), ", ", w_cav[1], " to the bore ", fmt2(w_cav[0]),
         ", ", w_out[1], " to the outside ", fmt2(w_out[0]), ", port bore to the rods ", fmt2(min(wall_port_rod, wall_port_grub)),
         ", adapter flange to the rods ", fmt2(gap_flange_rod)));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module body2d() { offset(r = corner_r) square(2 * (L2 - corner_r), center = true); }

// cage face: local z = outward normal (+X), local x = world Y, local y = world Z
module face() { translate([L2, 0, 0]) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) children(); }

module body() {
    render(convexity = 8) difference() {
        translate([0, 0, -H / 2]) chamfered_extrude(H, edge_chamfer, chamfer_steps, eps) body2d();
        // vertical bore with 0.5 entry chamfers
        translate([0, 0, -H / 2 - 1]) cylinder(r = ch, h = H + 2, $fn = 180);
        for (sz = [0, 1]) mirror([0, 0, sz]) translate([0, 0, H / 2 - edge_chamfer])
            cylinder(r1 = ch, r2 = ch + edge_chamfer + eps, h = edge_chamfer + eps, $fn = 180);
        for (k = [0:3]) rotate(90 * k) face() {
            // QM receptor bored to the axis, through the cavity (entry chamfer,
            // lock set screw from the top face, captive nut)
            qm_receptor_cut(qm, 0, H / 2, 90, qm_bore_clearance, port_nut_depth, undef, rod_nut_clearance,
                            z_bottom = -L2, $fn = 96);   // to the axis: the four ports meet in the center
            // rods: V seat toward z = 0, set screw from the top (upper rods) or the bottom face
            for (qx = [-1, 1], qy = [-1, 1]) translate([qx * sx, qy * sx, 0]) mirror([0, qy < 0 ? 1 : 0, 0]) {
                rod_grub_seat_cut(rod_d, rod_v_angle, rod_play, rod_screw, rod_nut_clearance,
                                  -rod_depth, 0, -rod_depth / 2, 0, H / 2 - sx + 1, g[0] - rod_d / 2);
                // entry chamfer of the rod seat (guides the rod in)
                translate([0, 0, -edge_chamfer]) drafted_convex(edge_chamfer, edge_chamfer, eps) rod_seat_v_closed2d(rod_d, rod_v_angle, rod_play / 2);
            }
        }
    }
}

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
module cut() {
    if (section == "none") children();
    else intersection() {
        children();
        translate([-500, section == "rods" ? sx : 0, -500]) cube(1000);
    }
}

module ghosts() {
    // rods and their set screws
    for (k = [0:3]) rotate(90 * k) face() for (qx = [-1, 1], qy = [-1, 1]) translate([qx * sx, qy * sx, 0]) {
        translate([0, 0, -rod_depth]) cylinder(d = rod_d, h = rod_depth + 40, $fn = 24);
        mirror([0, qy < 0 ? 1 : 0, 0]) translate([0, rod_d / 2, -rod_depth / 2]) rotate([-90, 0, 0]) cylinder(d = 3, h = grub_len, $fn = 16);
    }
    // QM adapters in the ports and their lock set screws
    for (k = [0:3]) rotate(90 * k) face() {
        difference() { qm_spigot_flange(qm); translate([0, 0, -10]) cylinder(d = qm_max_bore(qm), h = 20); }
        translate([0, H / 2 - lock_len, -qsd]) rotate([-90, 0, 0]) cylinder(d = screw_d(lock_screw), h = lock_len, $fn = 16);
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
    dim_linear([-ch, 0], [ch, 0], str("bore Ø", fmt1(2 * ch)), dim_size, zt);
    dim_vertical([L2 + 4, -L2], H, str("H ", H), dim_size);
    note_block([str(standard, " cage cube ", L, " x ", L, " x ", H),
                str("Bore Ø", fmt1(2 * ch), ", ", qm, " ports through"),
                str("Rod nuts ", fmt2(rod_nut_wall), " from the hole and the face"),
                str("Thinnest: ", w_feat[1], " ", fmt2(w_feat[0]))],
               [L2 + 10, L2], dim_size, zt);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "body") {
    translate([0, 0, H / 2]) body();
    if (show_dims) %body_dims(H + 0.5);
} else if (part == "assembly") {
    cut() color("SteelBlue") body();
    %cut() ghosts();
    cut() color("Red", 0.3) beam();
    if (show_dims && section == "none") %body_dims(H / 2 + 4);
}
