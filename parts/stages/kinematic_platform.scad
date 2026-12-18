// =====================================================================
//  OptSys - kinematic platform (post mounted)
//
//  A tip/tilt platform on a post, to level what sits on it: a beamsplitter
//  cube on a cube adapter (X-cubes and PBS cubes from projectors, about 20
//  to 50), later other adapters on the same grid. It is the compact
//  kinematic mount (parts/mirror_mounts/mirror_mount_kinematic.scad) laid
//  flat and larger: a square fixed body on the post and a square plate on
//  top of it. Pivot P at one corner, adjusters A (tilt about X) and B (tilt
//  about Y) at the two neighbouring corners, pushing up from below; their
//  knobs hang under the body, so the load never covers them. Design note:
//  docs/design/kinematic_platform.md.
//
//  Kinematics (Kelvin: cone, groove, flat), as the compact mount: three
//  steel balls at mid-gap, P between two cones, B in a V groove of two hard
//  rods slid in from the plate edge, A on a square of microscope slide; the
//  A and B balls ride in a 140 deg cone turned in the screw tips
//  (seats = kelvin_tip), loose in the body (kelvin_loose) or glued in plate
//  cones (cones). Each adjuster runs through two captive nuts set by turning
//  nut 2 by 60 deg. One extension spring, halfway from P to the centre,
//  pulls the plate down; the weight of the load helps.
//
//  Top: 4 M4 captive nuts at (+-12.5, 0) and (0, +-12.5) for the adapters.
//  part = cube_holder: floor with three low pads that locate the cube on
//  two faces and two posts at opposite corners carrying a bridge
//  (part = bridge) that presses the top face through two felt pads; the
//  bridge bottoms on the posts, so the force is set by the felt squeeze.
//  Post: captive M4 nut at the centre of the body, its hole stopping at the
//  nut.
//
//  Single material (PETG / PETG-CF). Body printed on its bottom face, plate
//  on its top face, cube holder on its floor, bridge on its top face.
//  Coordinates: post axis Z through the origin, platform top face at z = 0,
//  body below it. Seen from above: P at +X / -Y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body, plate:Plate (platform), cube_holder:Cube holder (adapter), bridge:Cube holder bridge, nut_coupon:Double nut test coupon]
// Assembly cut by a vertical plane (keeps the +Y / +X side): checks the nut stacks, the seats and the post nut
section = "none"; // [none:No section, adjuster:Through B and P (y = P), post:Through the post axis (x = 0)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Platform] */
// Side of the square body and plate
size = 56; // [40:0.5:80]

/* [Adjusters] */
// Adjuster screws (cap screws in thumbscrew knobs, two captive nuts each). M3: slot fits tested; M4: print the nut coupon first
adjuster = "M4"; // [M4:M4 x 0.7, M3:M3 x 0.5]
// Ball seats of A and B. Kelvin: B in a V groove of two rods, A on a glass flat, the balls on the screw tips (in a 140 deg cone turned in each tip, or loose in the body if there is no lathe). Cones: balls glued in plate cones (basic)
seats = "kelvin_tip"; // [kelvin_tip:Kelvin - balls in cones turned in the screw tips (lathe), kelvin_loose:Kelvin - balls loose in the body (no lathe), cones:Three cones - balls glued in the plate (basic)]
// Steel balls (bicycle shop)
ball = "3/16in"; // [3/16in:3/16 in (Ø4.76), 5/32in:5/32 in (Ø3.97)]
// Axial play of the adjuster nut slots: the slot is the nut thickness plus this, rounded up to whole layers. Choose it with part = nut_coupon (0.26 tested with M3: PETG, 0.16 layers)
nut_z_fit = 0.26; // [0:0.01:0.8]
// Lateral clearance of every nut slot (added to across flats)
nut_fit = 0.2; // [0:0.05:0.5]
// Screw length taken up by the thumbscrew knob on each adjuster (0 = bare cap screw): the console picks the screw length with it
knob_l = 4; // [0:0.5:12]
// Flat at A: side of the square cut from a microscope slide (glued in a pocket in the plate bottom)
flat_w = 7; // [5:0.5:12]
// Thickness of the slide (measure it)
flat_t = 1; // [0.5:0.05:2]

/* [Cube] */
// Side of the beamsplitter cube (its centre lands on the post axis)
cube_size = 30; // [20:0.5:60]
// Height of the three locating pads (keep it under the clear aperture of the cube faces)
pad_h = 3; // [1:0.5:8]
// Felt pads under the bridge: thickness
felt_t = 1; // [0.5:0.1:3]
// How much the bridge squeezes the felt when it bottoms on the posts (sets the hold-down force)
felt_squeeze = 0.3; // [0:0.05:1]

/* [Spring] */
// Pins: one through the last coil at each end of the spring, and the two rods of the V groove at B
pin_d = 2; // [1:0.1:3]
// Pin length (fits the grooves; Kelvin: the B rods are this long too)
pin_l = 8; // [4:0.5:14]
// Spring channel diameter (Ø4 extension spring)
spring_hole_d = 5; // [3:0.1:8]
// Spring preload: the spring is cut to the pin-to-pin distance minus this
spring_preload = 3; // [0:0.5:10]

/* [Body and plate] */
// Body depth (the double nut stacks need a minimum: the console says)
body_t = 16; // [10:0.5:30]
// Plate thickness
plate_t = 10; // [9.5:0.5:16]
// Gap between plate and body (sets the downward tilt; 1.6 leaves three layers of plate under the B rod holes with 3/16 in balls)
gap = 1.6; // [0.5:0.1:3]
// Radius of the outer vertical corners
corner_r = 1; // [0:0.1:3]
// 45 deg chamfer on every outline edge
edge_chamfer = 0.5; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Layer height of the print: the nut slots are snapped to it
layer_h = 0.16; // [0.08:0.04:0.32]
// Steps of the edge chamfer (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
wall = 1.2;            // minimum wall between cuts
c = 7;                 // seats from the edges
post = "M4";
grid = "M4";           // adapter screws
grid_r = 12.5;         // grid nuts on the axes at +-grid_r
grid_top = 3.5;        // plate top face to the grid nut centres
pin_fit = 0.2;         // diametral clearance of the pin in its groove
coil_w = 0.6;          // room for the spring wire over each pin
ball_fit = 0.4;        // diametral clearance of the loose A / B balls in their body pockets
flat_fit = 0.4;        // clearance of the glass square in its pocket
ball_clear = 0.15;     // clearance around the groove ball in the plate (sets the rod hole opening)
tip_cone_a = 140;      // included angle of the cone turned in the screw tips (kelvin_tip)
tip_cone_d = 2;        // its diameter at the tip face
rod_slide = 1.5;       // room for the B ball to roll along the groove
rod_keep = 0.4;        // the B rods stay held by this much
spring_k = 0.5;        // spring from P toward the centre (0 = at P, 1 = centre)
// cube holder
floor_t = 6;           // floor of the cube holder (the grid screw heads are counterbored in it)
pad_t = 2;             // pad thickness behind the cube face
pad_w = 3;             // pad width along the face
pad_k = 0.35;          // pads at +-pad_k * cube_size from the face centre
post_w = 11;           // bridge posts, square
post_gap = 1;          // posts this far out from the cube corner, both ways
bridge_w = 10;         // bridge bar width
bridge_t = 5;          // bridge bar thickness
boss_d = 8;            // felt bosses under the bridge
boss_h = 1;            // their height (the bar clears the cube top by this plus the squeezed felt)
boss_k = 0.6;          // bosses at +-boss_k of the half diagonal of the cube top (its centre is not pressed)
nut_tail = 4;          // screw hole beyond the bridge post nuts

S = size;
h2 = S / 2;
L = -h2;  R = h2;  Bt = -h2;  T = h2;
P = [R - c, Bt + c];  A = [R - c, T - c];  B = [L + c, Bt + c];
lever = S - 2 * c;

adj = adjuster;
asz = adjuster_size(adj);
pitch = adjuster_pitch(adj);
bd = ball_d(ball);
br = bd / 2;
kelvin = seats != "cones";

// --- Z stack ------------------------------------------------------------
t_p = plate_t;
t_b = body_t;
z_ball = -t_p - gap / 2;                          // ball centres
zbf = -t_p - gap;                                 // body top face
zbb = zbf - t_b;                                  // body bottom face (on the post)
pocket = br + 0.3;                                // ball pocket depth (plate against body)
t3 = nut_t(asz);  af3 = nut_af(asz) + nut_fit;  ac3 = nut_ac(af3);
tz = kin_layers(t3 + nut_z_fit, layer_h);         // adjuster nut slot thickness, whole layers
f1 = pocket + wall + tz / 2;                      // nut 1 centre below the body top
n_min = ceil((tz + wall) / pitch);                // closest nut spacing, in pitches
t_b_min = f1 + n_min * pitch + tz / 2 + wall;
// Nut 2 as far down as the body allows (`wall` to the bottom face, one
// layer spare for the layer snapping).
n_pitch = floor((t_b - wall - layer_h - tz / 2 - f1) / pitch + 1e-6);
nut_gap = n_pitch * pitch;                        // nut centre distance
f2 = f1 + nut_gap;
function slot_z0(zc, bed) = kin_slot_z0(zc, tz, bed, layer_h);

// --- post -------------------------------------------------------------------
t4 = nut_t(post);  af4 = nut_af(post) + nut_fit;  ac4 = nut_ac(af4);
tz4 = kin_layers(t4 + nut_fit, layer_h);
post_z0 = kin_slot_z0(zbb + 3.5, tz4, zbb, layer_h);   // nut centred 3.5 above the bottom face
post_stop = post_z0 + tz4 - zbb;                  // bottom face to the wall over the nut

// --- spring -------------------------------------------------------------------
r_s = spring_hole_d / 2;
Sp = P * (1 - spring_k);
r_g = (pin_d + pin_fit) / 2;                      // pin groove radius
pin_pin = t_p + gap + t_b - 2 * (r_g + coil_w);   // pin centre to pin centre
share_a = (Sp[1] - P[1]) / lever;  share_b = (P[0] - Sp[0]) / lever;

// --- ball seats ------------------------------------------------------------
rod_end = max(B[0] + pin_l / 2, L + pin_l);       // inner end of the B rods
kg = kin_groove(bd, pin_d, pin_fit, ball_clear, rod_keep, gap / 2, rod_slide);
r_rg = kg[0];  g_half = kg[1];  z_rod = z_ball + kg[2];  rod_open = kg[3];  lead_w = kg[6];
flat_p = flat_w + flat_fit;                       // glass pocket side
Af = A - max(0, flat_p / 2 + wall - c) * [1, 1];  // pocket centre, in from the corner
z_flat = z_ball + br;                             // glass face toward the ball
tip_rc = br * cos(tip_cone_a / 2);                // contact ring radius in the tip cone
tip_h = kin_tip_ball_h(bd, seats == "kelvin_tip", tip_cone_a, tip_cone_d);

// --- screws -----------------------------------------------------------------
l_adj0 = (z_ball - tip_h) - zbb;                  // bottom face to the screw tip (nominal)
adj_travel = 3;                                   // upward travel past the nominal position, at least
l_adj = screw_len(l_adj0 + knob_l + adj_travel);
tilt_up = atan((l_adj - knob_l - l_adj0) / lever);
tilt_down = atan(gap / (lever + c));              // the plate edge beyond A / B touches the body

// --- grid -------------------------------------------------------------------
G = [[grid_r, 0], [-grid_r, 0], [0, grid_r], [0, -grid_r]];
G_dir = [[1, 0], [-1, 0], [0, 1], [0, -1]];       // their nut slots open on the nearest side face
tg = kin_layers(nut_t(grid) + nut_fit, layer_h);
afg = nut_af(grid) + nut_fit;  acg = nut_ac(afg);
g_z0 = kin_layers(grid_top - tg / 2, layer_h);    // slot top, below the plate top face (whole layers)
g_depth = t_p - wall;                             // blind screw hole depth
cb_d = cap_head_d(grid) + 0.4;  cb_h = cap_head_k(grid) + 0.3;
under_head = floor_t - cb_h;
l_grid = screw_len_fit(under_head + g_z0 + tg, under_head + g_depth);

// --- cube holder ------------------------------------------------------------
hc = cube_size / 2;
pads = [[[-hc - pad_t, pad_k * cube_size - pad_w / 2], [pad_t, pad_w]],
        [[-hc - pad_t, -pad_k * cube_size - pad_w / 2], [pad_t, pad_w]],
        [[pad_k * cube_size - pad_w / 2, -hc - pad_t], [pad_w, pad_t]]];   // [corner, size] in XY
qo = hc + post_gap + post_w / 2;
Q = [[-qo, qo], [qo, -qo]];                       // bridge post centres
Q_dir = [[-1, 0], [1, 0]];
z_cube = floor_t;                                 // cube bottom (above the platform top)
z_bu = z_cube + cube_size + felt_t - felt_squeeze + boss_h;   // bridge underside = post tops
pz_c = z_bu - 3.5;                                // post nut centre
pz0 = kin_slot_z0(pz_c, tg, 0, layer_h);
l_bridge = screw_len_fit(bridge_t + (z_bu - pz0), bridge_t + (z_bu - pz0) + nut_tail);
u = [1, -1] / sqrt(2);                            // the bridge diagonal
boss_r = boss_k * hc * sqrt(2);
floor_side = max(S, cube_size + 2 * (pad_t + 1));
cube_axis = -zbb + z_cube + hc;                   // cube centre above the post top

// --- checks ------------------------------------------------------------------
function rect_dist(p, ctr, h) = norm([max(abs(p[0] - ctr[0]) - h[0], 0), max(abs(p[1] - ctr[1]) - h[1], 0)]);
assert(t_b >= t_b_min - eps, str("body_t must be at least ", ceil(t_b_min * 10) / 10, " for the double nut stacks of the ", adj, " adjusters"));
assert(br / sqrt(2) - gap / 2 >= 0.5, str("The balls would sit on the P cone edges: lower gap to ", floor((br / sqrt(2) - 0.5) * 20) / 10, " or less"));
assert(c - af3 / 2 >= wall - eps, "The adjuster nut slots come too close to the side faces: lower nut_fit");
assert(n_pitch >= n_min, "No room for the second adjuster nut: raise body_t");
// post nut slot: along -Y from the centre, flats +-af4 / 2, V end ac4 / 2 toward +Y
post_slot_ctr = [0, (Bt - 1 + ac4 / 2) / 2];  post_slot_h = [af4 / 2, (ac4 / 2 - (Bt - 1)) / 2];
sp_post_wall = rect_dist(Sp, post_slot_ctr, post_slot_h) - r_s;
assert(sp_post_wall >= wall - eps, str("The spring channel is ", sp_post_wall, " from the post nut slot: raise size or lower spring_hole_d"));
b_post_wall = rect_dist(B, post_slot_ctr, post_slot_h) - ac3 / 2;
assert(b_post_wall >= wall - eps, "B's nut stack comes too close to the post nut: raise size");
sp_grid_wall = min([for (g = G) norm(Sp - g)]) - r_s - acg / 2;
assert(sp_grid_wall >= wall - eps, str("The spring channel is ", sp_grid_wall, " from a grid nut: raise size or lower spring_hole_d"));
assert(g_z0 + tg + 2 * layer_h + wall <= g_depth + eps, "The plate is too thin for the grid nuts: raise plate_t");
assert(norm(Sp - P) - r_s - (ball_cone_apex(bd) + gap / 2) >= wall - eps, "The spring channel comes too close to the pivot cone: raise size or lower spring_hole_d");
groove_edge = (B[1] - Bt) - (g_half + r_rg);
assert(!kelvin || groove_edge >= wall - eps, str("The rod holes at B leave ", groove_edge, " to the plate edge: lower pin_d"));
assert(!kelvin || (B[1] - Bt) - lead_w >= wall - eps, "The lead-in at B comes too close to the plate edge: lower pin_d");
assert(!kelvin || rod_open < pin_d - 0.1, str("The rod holes at B open ", rod_open, " toward the ball: the ", pin_d, " rods would fall out; raise pin_d"));
assert(!kelvin || (B[0] - rod_slide - (rod_end - pin_l) >= 1 && rod_end - (B[0] + rod_slide) >= 1), "The rods at B are too short for the ball: raise pin_l");
flat_margin = flat_w / 2 - (A[0] - Af[0]) - flat_fit / 2;
assert(!kelvin || flat_margin >= 1.5, str("The ball touches the glass ", flat_margin, " from its edge: raise flat_w"));
assert(!kelvin || z_flat + flat_t <= -(g_z0 + tg) - wall || norm(Af - [grid_r, 0]) > flat_p, "The glass pocket at A reaches the grid nuts: raise plate_t");
assert(seats != "kelvin_tip" || tip_rc < tip_cone_d / 2, "The ball would sit on the rim of the screw tip cone: raise tip_cone_d");
rod_roof = (z_rod - r_rg) + t_p;                  // plate over the rod holes
assert(!kelvin || rod_roof >= 2 * layer_h - eps, str("Only ", rod_roof, " of plate over the rod holes at B: lower gap or pin_d"));
assert(l_adj != undef, "No stock adjuster screw is long enough: lower body_t or knob_l");
assert(l_grid != undef, "No stock M4 screw fits the grid nuts: change plate_t");
// cube holder
pad_cb_wall = min([for (p = pads, g = G) rect_dist(g, p[0] + p[1] / 2, p[1] / 2)]) - cb_d / 2;
assert(pad_cb_wall >= 0.5, str("A locating pad stands on a grid screw counterbore (", pad_cb_wall, "): change cube_size"));
assert(boss_r + boss_d / 2 <= hc * sqrt(2) - 1, "The felt bosses fall off the cube top: raise cube_size");
assert(boss_r - boss_d / 2 >= 2, "The felt bosses meet at the cube top centre: raise cube_size");
assert(l_bridge != undef, "No stock M4 screw fits the bridge: change cube_size");
assert(post_w / 2 - acg / 2 >= wall - eps && (post_w - afg) / 2 >= wall - eps, "The bridge post nuts leave too little wall: raise post_w");

echo(str("Kinematic platform: ", S, " x ", S, ", height ", t_p + gap + t_b, " (plate ", t_p, ", gap ", gap, ", body ", t_b, ", at least ", ceil(t_b_min * 10) / 10, ")",
         "; levers ", lever, ", ", adj, ": ", round(adjuster_mrad(pitch, lever) * 10) / 10, " mrad/turn",
         "; adjusters 2 x ", asz, "x", l_adj, " cap screw", knob_l > 0 ? str(" in a thumbscrew (knob ", knob_l, ")") : "", " + 4 ", asz, " nuts (tilt +", round(tilt_up * 10) / 10, " / -", round(tilt_down * 10) / 10, " deg)",
         "; nut slots ", tz, " spaced ", n_pitch, " x ", pitch,
         "; spring pins Ø", pin_d, " x ", pin_l, " at ", round(pin_pin * 10) / 10, ": cut the spring to ", round((pin_pin - spring_preload) * 10) / 10,
         " (spring load A ", round(share_a * 100) / 100, " B ", round(share_b * 100) / 100, " P ", round((1 - share_a - share_b) * 100) / 100, "; a centred load goes to A and B)",
         "; balls 3 x ", ball,
         seats == "cones" ? " (A, B glued in the plate cones)"
         : str(seats == "kelvin_tip" ? str(" (A, B in a ", tip_cone_a, " deg cone Ø", tip_cone_d, " turned in each screw tip)") : " (A, B loose in the body)",
               "; B groove: 2 hard rods Ø", pin_d, " x ", pin_l, " slid in from the plate's -X edge",
               "; A flat: slide glass ", flat_w, " x ", flat_w, " x ", flat_t, " glued in its pocket"),
         "; grid: 4 x M4 nut in the plate (from the side faces), M4x", l_grid, " cap screws from the adapter",
         "; post: M4 nut, M4 set screw ", round(post_stop * 10) / 10, " + the post thread depth long, tightened against the wall over the nut"));
echo(str("Cube holder: cube ", cube_size, ", centre ", round(cube_axis * 10) / 10, " above the post top (", round((z_cube + hc) * 10) / 10, " above the platform)",
         "; 3 pads ", pad_h, " high; bridge on posts ", post_w, " at the (-X, +Y) / (+X, -Y) corners, 2 x M4x", l_bridge, " + 2 M4 nuts",
         "; 2 felt pads Ø", boss_d, " x ", felt_t, " (squeezed ", felt_squeeze, ")"));

// --- 2D outlines --------------------------------------------------------------
module square2d() offset(r = corner_r) offset(delta = -corner_r) square(S, center = true);
module holder2d() offset(r = corner_r) offset(delta = -corner_r) union() {
    square(floor_side, center = true);
    for (q = Q) translate(q) square(post_w, center = true);
}

// --- cutters --------------------------------------------------------------------
module pin_groove(c, ang, z_face, up) kin_pin_groove(c, ang, z_face, up, pin_l, r_g, coil_w);
module nut_slot_t(c, dir, z0, t = tz) kin_nut_slot(c, dir, z0, t, ac3, clearance_d(asz), layer_h, S, eps);

// --- parts ------------------------------------------------------------------------
module body() {
    difference() {
        translate([0, 0, zbb]) chamfered_extrude(t_b, edge_chamfer, chamfer_steps) square2d();
        // adjusters: screw, ball pocket, two nuts (A from the +Y face, B from the -X face)
        for (s = [[A, [0, 1]], [B, [-1, 0]]]) {
            p = s[0];
            translate([p[0], p[1], zbb - 1]) cylinder(d = clearance_d(asz), h = t_b + 2, $fn = 32);
            translate([p[0], p[1], zbf - pocket]) cylinder(d = bd + (seats == "kelvin_loose" ? ball_fit : 1), h = pocket + 1, $fn = 48);
            for (f = [f1, f2]) nut_slot_t([p[0], p[1]], s[1], slot_z0(zbf - f, zbb));
        }
        // pivot cone
        translate([P[0], P[1], z_ball]) mirror([0, 0, 1]) ball_cone_cut(bd, gap / 2 + 1);
        // spring channel and pin groove on the bottom
        translate([Sp[0], Sp[1], zbb - 1]) cylinder(r = r_s, h = t_b + 2, $fn = 48);
        pin_groove(Sp, 45, zbb, false);
        // post: M4 hole from the bottom face up to the nut only, nut slot from the -Y face
        translate([0, 0, zbb - 1]) cylinder(d = clearance_d(post), h = post_z0 - zbb + 1 + eps, $fn = 32);
        translate([0, 0, post_z0]) linear_extrude(tz4) kin_nut_slot2d(ac4, -90, S);
    }
}

module plate() {
    difference() {
        translate([0, 0, -t_p]) chamfered_extrude(t_p, edge_chamfer, chamfer_steps) square2d();
        // P: pivot cone; with seats = cones, A and B too (balls glued)
        for (p = kelvin ? [P] : [A, B, P]) translate([p[0], p[1], z_ball]) ball_cone_cut(bd, gap / 2 + 1);
        if (kelvin) {
            // B: V groove of two rods toward P, slid in from the -X edge, with its lead-in
            kin_groove_cut([B[0], B[1], z_ball], bd, pin_d, pin_fit, ball_clear, rod_keep, gap / 2, rod_slide, L, rod_end, eps);
            // A: pocket for the glass flat, open on the bottom
            translate([Af[0], Af[1], -t_p - 1]) linear_extrude(z_flat + flat_t + t_p + 1) square(flat_p, center = true);
        }
        // spring channel and pin groove on the top (under the adapter)
        translate([Sp[0], Sp[1], -t_p - 1]) cylinder(r = r_s, h = t_p + 2, $fn = 48);
        pin_groove(Sp, 45, 0, true);
        // grid: blind M4 holes from the top, nuts from the side faces. The
        // plate prints on its top face, so the slots are built mirrored: their
        // bridging layers go on the side away from the bed, where the hole
        // goes on.
        for (i = [0:3]) {
            g = G[i];
            translate([g[0], g[1], -g_depth]) cylinder(d = clearance_d(grid), h = g_depth + 1, $fn = 32);
            mirror([0, 0, 1]) kin_nut_slot(g, G_dir[i], g_z0, tg, acg, clearance_d(grid), layer_h, S, eps);
        }
    }
}

module cube_holder() {
    difference() {
        union() {
            chamfered_extrude(floor_t, edge_chamfer, chamfer_steps) holder2d();
            // locating pads
            for (p = pads) translate([p[0][0], p[0][1], floor_t - eps])
                linear_extrude(pad_h + eps) square(p[1]);
            // bridge posts
            for (q = Q) translate([q[0], q[1], floor_t - eps])
                linear_extrude(z_bu - floor_t + eps) offset(r = corner_r) offset(delta = -corner_r) square(post_w, center = true);
        }
        // grid screws, heads counterbored in the floor
        for (g = G) {
            translate([g[0], g[1], -1]) cylinder(d = clearance_d(grid), h = floor_t + 2, $fn = 32);
            translate([g[0], g[1], floor_t - cb_h]) cylinder(d = cb_d, h = cb_h + 1, $fn = 48);
        }
        // bridge post nuts (from the outer faces) and screw holes
        for (i = [0:1]) {
            q = Q[i];
            translate([q[0], q[1], pz0 - nut_tail]) cylinder(d = clearance_d(grid), h = z_bu - pz0 + nut_tail + 1, $fn = 32);
            kin_nut_slot(q, Q_dir[i], pz0, tg, acg, clearance_d(grid), layer_h, post_w, eps);
        }
    }
}

module bridge2d() hull() for (q = Q) translate(q) circle(d = bridge_w, $fn = 48);
module bridge() {
    difference() {
        union() {
            translate([0, 0, z_bu]) chamfered_extrude(bridge_t, edge_chamfer, chamfer_steps) bridge2d();
            for (s = [-1, 1]) translate([s * boss_r * u[0], s * boss_r * u[1], z_bu - boss_h])
                cylinder(d = boss_d, h = boss_h + eps, $fn = 48);
        }
        for (q = Q) translate([q[0], q[1], z_bu - 1]) cylinder(d = clearance_d(grid), h = bridge_t + 2, $fn = 32);
    }
}

// Nut slot coupon: four stations with the body's double nut stack, slot
// play 0 / 1 / 2 / 3 layers over the first whole-layer slot, marked by 1 to
// 4 notches on the top edge. Printed as the body (screw axis vertical, slots
// from the side).
coupon_n = 4;
module nut_coupon() {
    pitch_x = ac3 + 5;  by = af3 + 2 * 2.3;
    t0 = kin_layers(t3 + 0.05, layer_h);
    tzs = [for (i = [0:coupon_n - 1]) t0 + i * layer_h];
    hh = kin_layers(wall + 2 * tzs[coupon_n - 1] + n_pitch * pitch + wall, layer_h);
    difference() {
        chamfered_extrude(hh, edge_chamfer, chamfer_steps)
            offset(r = corner_r) offset(delta = -corner_r) square([coupon_n * pitch_x, by]);
        for (i = [0:coupon_n - 1]) {
            x = (i + 0.5) * pitch_x;
            z1 = kin_layers(wall, layer_h);
            translate([x, by / 2, -1]) cylinder(d = clearance_d(asz), h = hh + 2, $fn = 32);
            z2 = z1 + (slot_z0(zbf - f2, zbb) - slot_z0(zbf - f1, zbb));   // as in the body
            for (z = [z1, z2]) kin_nut_slot([x, by / 2], [0, 1], z, tzs[i], ac3, clearance_d(asz), layer_h, by, eps);
            for (k = [0:i]) translate([x + (k - i / 2) * 1.5, 0, hh]) rotate([0, 45, 0]) cube(1.2, center = true);
        }
    }
    echo(str("Nut coupon (", asz, "): stations 1-", coupon_n, " = slot ", tzs, ", nut_z_fit ", [for (t = tzs) t - t3],
             ", nuts ", n_pitch, " x ", pitch, " apart. Set nut_z_fit to the station where the nuts go in with the least play"));
}

// --- preview-only dimensions ------------------------------------------------------
module dims() {
    dim_linear([L, T + 4], [R, T + 4], str(S), 3);
    note_block([
        str("Levers ", lever, ": ", round(adjuster_mrad(pitch, lever) * 10) / 10, " mrad/turn (", adj, ")"),
        str("Height ", t_p + gap + t_b, " (plate ", t_p, " + gap ", gap, " + body ", t_b, ")"),
        str("Cube ", cube_size, ": centre ", round(cube_axis * 10) / 10, " above the post top"),
        str("2 x ", asz, "x", l_adj, " + 4 nuts; spring cut to ", round((pin_pin - spring_preload) * 10) / 10),
    ], [L, Bt - 5], 2.5);
}

// --- output -------------------------------------------------------------------------
module assembly() {
    color("SlateGray") render() body();
    color("Gainsboro") render() plate();
    color("DimGray") render() cube_holder();
    color("DarkGray") render() bridge();
    color("Silver") {
        for (p = [A, B, P]) translate([p[0], p[1], z_ball]) sphere(d = bd, $fn = 32);
        if (kelvin) for (s = [-1, 1]) translate([rod_end - pin_l, B[1] + s * g_half, z_rod]) rotate([0, 90, 0]) cylinder(d = pin_d, h = pin_l, $fn = 16);
    }
    if (kelvin) color("LightCyan", 0.6) translate([Af[0] - flat_w / 2, Af[1] - flat_w / 2, z_flat]) cube([flat_w, flat_w, flat_t]);
    %for (p = [A, B]) translate([p[0], p[1], z_ball - tip_h - l_adj]) {
        cylinder(d = screw_d(asz), h = l_adj, $fn = 16);
        translate([0, 0, -cap_head_k(asz)]) cylinder(d = cap_head_d(asz), h = cap_head_k(asz), $fn = 24);
    }
    %translate([0, 0, z_cube]) translate([-hc, -hc, 0]) cube(cube_size);
    %translate([0, 0, zbb - 40]) cylinder(d = 12.7, h = 40);
}

module cut() {
    if (section == "adjuster") intersection() { children(); translate([-100, P[1], -100]) cube(200); }
    else if (section == "post") intersection() { children(); translate([0, -100, -100]) cube(200); }
    else children();
}

if (part == "assembly") { cut() assembly(); if (show_dims) %dims(); }
else if (part == "body") translate([0, 0, -zbb]) body();
else if (part == "plate") rotate([180, 0, 0]) plate();   // top face on the bed
else if (part == "cube_holder") cube_holder();
else if (part == "bridge") translate([0, 0, z_bu + bridge_t]) rotate([180, 0, 0]) bridge();   // top face on the bed
else if (part == "nut_coupon") nut_coupon();
