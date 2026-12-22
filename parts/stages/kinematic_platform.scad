// =====================================================================
//  OptSys - kinematic platform (post mounted)
//
//  A tip/tilt platform on a post, to level what is screwed on it. It is the
//  compact kinematic mount (parts/mirror_mounts/mirror_mount_kinematic.scad) laid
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
//  Top: captive nuts in the plate, as on the commercial platforms: M6 at the
//  centre, and three M4 close to the edges at the free corner (-X, +Y): the
//  middle of the -X edge, the middle of the +Y edge and the corner between
//  them. Post: captive M4 nut at the centre of the body, its hole stopping at the
//  nut.
//
//  Single material (PETG / PETG-CF). Body printed on its bottom face, plate
//  on its top face.
//  Coordinates: post axis Z through the origin, platform top face at z = 0,
//  body below it. Seen from above: P at +X / -Y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body, plate:Plate (platform), nut_coupon:Double nut test coupon]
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
// Screw length taken up by the thumbscrew knob on each adjuster (0 = bare cap screw): the console picks the screw length with it
knob_l = 4; // [0:0.5:12]
// Flat at A: side of the square cut from a microscope slide (glued in a pocket in the plate bottom)
flat_w = 7; // [5:0.5:12]
// Thickness of the slide (measure it)
flat_t = 1; // [0.5:0.05:2]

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
body_t = 13; // [10:0.5:30]
// Plate thickness
plate_t = 10; // [10:0.5:16]
// Gap between plate and body (sets the downward tilt; 1.6 leaves three layers of plate under the B rod holes with 3/16 in balls)
gap = 1.6; // [0.5:0.1:3]
// Radius of the outer vertical corners
corner_r = 1; // [0:0.1:3]
// 45 deg chamfer on every outline edge
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Layer height of the print: the nut slots are snapped to it
layer_h = 0.16; // [0.08:0.04:0.32]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
nut_z_fit = nut_z_fit(); // tested fit along a nut axis that prints along Z (lib/hardware.scad)
nut_fit = nut_fit(); // OptSys fit of the captive nuts (lib/hardware.scad)
eps = 0.01;
wall = 1.2;            // minimum wall between cuts
c = 7;                 // seats from the edges
nut_web = 4 * layer_h; // plate between the two nuts of an adjuster (2 of them the bridging layers of the hole): the nuts only press on it; keeps the body thin
post = "M4";
grid_c = "M6";         // top: centre nut
grid_e = "M4";         // top: nuts at the edges
grid_edge = 5;         // edge nuts: hole centres from the side faces
grid_top = 3.5;        // plate top face to the grid nut centres (nut rule)
grid_skin = 1.6;       // plate over a grid nut at least (the M6 sits deeper than 3.5 to fit in 10)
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
n_min = ceil((tz + nut_web) / pitch - 1e-6);      // closest nut spacing, in pitches
t_b_min = f1 + n_min * pitch + tz / 2 + wall + layer_h;
// Nut 2 as far down as the body allows (`wall` to the bottom face, one
// layer spare for the layer snapping).
n_pitch = floor((t_b - wall - layer_h - tz / 2 - f1) / pitch + 1e-6);
nut_gap = n_pitch * pitch;                        // nut centre distance
f2 = f1 + nut_gap;
function slot_z0(zc, bed) = kin_slot_z0(zc, tz, bed, layer_h);
// Distance between the two slots of an adjuster (as snapped to the layers)
// for a slot thickness t, with the nuts as far apart as the body allows.
function stack_dz(t) = let(f1t = pocket + wall + t / 2,
                           np = max(floor((t_b - wall - layer_h - t / 2 - f1t) / pitch + 1e-6),
                                    ceil((t + nut_web) / pitch - 1e-6)))
    kin_slot_z0(zbf - f1t, t, zbb, layer_h) - kin_slot_z0(zbf - f1t - np * pitch, t, zbb, layer_h);

// --- post -------------------------------------------------------------------
t4 = nut_t(post);  af4 = nut_af(post) + nut_fit;  ac4 = nut_ac(af4);
tz4 = kin_layers(t4 + nut_z_fit, layer_h);
post_z0 = kin_slot_z0(zbb + post_nut_depth(), tz4, zbb, layer_h);   // nut centred 3.5 above the bottom face
post_stop = post_z0 + tz4 - zbb;                  // bottom face to the wall over the nut

// --- spring -------------------------------------------------------------------
r_s = spring_hole_d / 2;
// Halfway from P to the centre; on smaller platforms it moves toward -Y
// (A then gets less of the pull) to keep `wall` to the slot of the centre
// nut on top, which runs to the +X face along y = 0, and toward -X if that
// brings it too close to the pivot cone.
Sp0 = P * (1 - spring_k);
sp_y = min(Sp0[1], -(nut_af(grid_c) + nut_fit) / 2 - spring_hole_d / 2 - wall);
sp_dp = spring_hole_d / 2 + ball_cone_apex(ball_d(ball)) + gap / 2 + wall;   // spring axis to P, at least
Sp = [min(Sp0[0], P[0] - sqrt(max(0, sp_dp * sp_dp - (sp_y - P[1]) * (sp_y - P[1])))), sp_y];
pin_a = 0;                                        // the spring pins lie along X (clear of the centre nut slot)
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

// --- grid (top) ---------------------------------------------------------------
// [centre, nut size, direction of its slot (to the nearest side face)]: M6 at
// the centre (slot to +X, between the spring and the +Y edge nut), three M4
// grid_edge from the -X and +Y faces at the free corner (nothing of the
// seats under them).
ge = h2 - grid_edge;
G = [[[0, 0], grid_c, [1, 0]],
     [[-ge, 0], grid_e, [-1, 0]],
     [[0, ge], grid_e, [0, 1]],
     [[-ge, ge], grid_e, [-1, 0]]];
function g_t(sz) = kin_layers(nut_t(sz) + nut_z_fit, layer_h);           // slot thickness, whole layers
function g_af(sz) = nut_af(sz) + nut_fit;
function g_ac(sz) = nut_ac(g_af(sz));
function g_z0(sz) = max(kin_layers(grid_top - g_t(sz) / 2, layer_h), grid_skin);   // slot top below the top face
g_depth = t_p - wall;                             // blind screw hole depth (a screw can't reach the body)
function g_thread(sz) = [g_z0(sz) + g_t(sz), g_depth];   // screw thread below the top face: through the nut .. hole bottom
top_h = -zbb;                                     // platform top above the post top

// --- checks ------------------------------------------------------------------
function rect_dist(p, ctr, h) = norm([max(abs(p[0] - ctr[0]) - h[0], 0), max(abs(p[1] - ctr[1]) - h[1], 0)]);
assert(t_b >= t_b_min - eps, str("body_t must be at least ", ceil(t_b_min * 10) / 10, " for the double nut stacks of the ", adj, " adjusters"));
assert(br / sqrt(2) - gap / 2 >= 0.5, str("The balls would sit on the P cone edges: lower gap to ", floor((br / sqrt(2) - 0.5) * 20) / 10, " or less"));
assert(c - af3 / 2 >= wall - eps, "The adjuster nut slots come too close to the side faces");
assert(n_pitch >= n_min, "No room for the second adjuster nut: raise body_t");
assert(stack_dz(tz) - tz >= nut_web - eps, "The layer snapping leaves too little plate between the adjuster nuts: raise body_t by 0.5");
// post nut slot: along +Y from the centre (the spring is on the -Y side), flats +-af4 / 2, V end ac4 / 2 toward -Y
post_slot_ctr = [0, (T + 1 - ac4 / 2) / 2];  post_slot_h = [af4 / 2, (T + 1 + ac4 / 2) / 2];
body_pin_ends = [for (s = [-1, 1]) Sp + s * (pin_l + 0.4) / 2 * [cos(pin_a), sin(pin_a)]];
sp_post_wall = min(rect_dist(Sp, post_slot_ctr, post_slot_h) - r_s,
                   min([for (e = body_pin_ends) rect_dist(e, post_slot_ctr, post_slot_h) - r_g]));
assert(sp_post_wall >= wall - eps, str("The spring channel is ", sp_post_wall, " from the post nut slot: raise size or lower spring_hole_d"));
b_slot_ctr = [(L - 1 + B[0] + ac3 / 2) / 2, B[1]];  b_slot_h = [(B[0] + ac3 / 2 - (L - 1)) / 2, af3 / 2];   // B's nut slots, to the -X face
sp_b_wall = min(rect_dist(Sp, b_slot_ctr, b_slot_h) - r_s, min([for (e = body_pin_ends) rect_dist(e, b_slot_ctr, b_slot_h) - r_g]));
assert(sp_b_wall >= wall - eps, str("The spring channel is ", sp_b_wall, " from B's nut slots: raise size or lower spring_hole_d"));
b_post_wall = min(rect_dist(B, post_slot_ctr, post_slot_h) - ac3 / 2, (A[0] - ac3 / 2) - af4 / 2);   // A's stack runs beside it to +Y
assert(b_post_wall >= wall - eps, "An adjuster nut stack comes too close to the post nut: raise size");
// grid nut slots as rectangles, from behind the nut out to the side face
function slot_rect(g) = let(c = g[0], d = g[2], a = g_ac(g[1]) / 2, f = g_af(g[1]) / 2,
        lo = [for (k = [0:1]) d[k] == 0 ? c[k] - f : min(c[k] - d[k] * a, d[k] * h2)],
        hi = [for (k = [0:1]) d[k] == 0 ? c[k] + f : max(c[k] - d[k] * a, d[k] * h2)])
    [(lo + hi) / 2, (hi - lo) / 2];
pin_ends = body_pin_ends;                         // the top pin groove lies over the bottom one
sp_grid_wall = min([for (g = G) let(r = slot_rect(g))
    min(rect_dist(Sp, r[0], r[1]) - r_s, min([for (e = pin_ends) rect_dist(e, r[0], r[1]) - r_g]))]);
assert(sp_grid_wall >= wall - eps, str("The spring channel or its pin groove is ", sp_grid_wall, " from a grid nut slot: raise size or lower spring_hole_d"));
grid_grid_wall = min([for (i = [0:len(G) - 1], j = [0:len(G) - 1]) if (i != j)
    let(r = slot_rect(G[i])) rect_dist(G[j][0], r[0], r[1]) - g_ac(G[j][1]) / 2]);
assert(grid_grid_wall >= wall - eps, str("Two grid nut slots come ", grid_grid_wall, " from each other: raise size"));
for (g = G) assert(g_z0(g[1]) + g_t(g[1]) + 2 * layer_h + wall <= g_depth + eps, str("The plate is too thin for the ", g[1], " grid nut: raise plate_t"));
assert(norm(Sp - P) - r_s - (ball_cone_apex(bd) + gap / 2) >= wall - eps, "The spring channel comes too close to the pivot cone: raise size or lower spring_hole_d");
groove_edge = (B[1] - Bt) - (g_half + r_rg);
assert(!kelvin || groove_edge >= wall - eps, str("The rod holes at B leave ", groove_edge, " to the plate edge: lower pin_d"));
assert(!kelvin || (B[1] - Bt) - lead_w >= wall - eps, "The lead-in at B comes too close to the plate edge: lower pin_d");
assert(!kelvin || rod_open < pin_d - 0.1, str("The rod holes at B open ", rod_open, " toward the ball: the ", pin_d, " rods would fall out; raise pin_d"));
assert(!kelvin || (B[0] - rod_slide - (rod_end - pin_l) >= 1 && rod_end - (B[0] + rod_slide) >= 1), "The rods at B are too short for the ball: raise pin_l");
flat_margin = flat_w / 2 - (A[0] - Af[0]) - flat_fit / 2;
assert(!kelvin || flat_margin >= 1.5, str("The ball touches the glass ", flat_margin, " from its edge: raise flat_w"));
for (g = G) assert(!kelvin || z_flat + flat_t <= -g_depth - wall || rect_dist(g[0], Af, [1, 1] * flat_p / 2) - g_ac(g[1]) / 2 >= wall - eps,
                   "The glass pocket at A reaches a grid nut: raise plate_t");
assert(seats != "kelvin_tip" || tip_rc < tip_cone_d / 2, "The ball would sit on the rim of the screw tip cone: raise tip_cone_d");
rod_roof = (z_rod - r_rg) + t_p;                  // plate over the rod holes
assert(!kelvin || rod_roof >= 2 * layer_h - eps, str("Only ", rod_roof, " of plate over the rod holes at B: lower gap or pin_d"));
assert(l_adj != undef, "No stock adjuster screw is long enough: lower body_t or knob_l");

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
         "; top: ", grid_c, " nut at the centre (from the +X face), 3 x ", grid_e, " nut ", grid_edge, " from the -X / +Y edges (from those faces)",
         "; screws: the part screwed on plus ", g_thread(grid_c)[0], " to ", g_thread(grid_c)[1], " (", grid_c, "), ", g_thread(grid_e)[0], " to ", g_thread(grid_e)[1], " (", grid_e, ")",
         "; platform top ", top_h, " above the post top",
         "; post: M4 nut, M4 set screw ", round(post_stop * 10) / 10, " + the post thread depth long, tightened against the wall over the nut"));

// --- 2D outlines --------------------------------------------------------------
module square2d() offset(r = corner_r) offset(delta = -corner_r) square(S, center = true);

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
        pin_groove(Sp, pin_a, zbb, false);
        // post: M4 hole from the bottom face up to the nut only, nut slot from the +Y face
        translate([0, 0, zbb - 1]) cylinder(d = clearance_d(post), h = post_z0 - zbb + 1 + eps, $fn = 32);
        translate([0, 0, post_z0]) linear_extrude(tz4) kin_nut_slot2d(ac4, 90, S);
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
        // spring channel and pin groove on the top (the pin sunk under the face)
        translate([Sp[0], Sp[1], -t_p - 1]) cylinder(r = r_s, h = t_p + 2, $fn = 48);
        pin_groove(Sp, pin_a, 0, true);
        // grid: blind holes from the top, nuts from the side faces. The
        // plate prints on its top face, so the slots are built mirrored: their
        // bridging layers go on the side away from the bed, where the hole
        // goes on.
        for (g = G) {
            sz = g[1];
            translate([g[0][0], g[0][1], -g_depth]) cylinder(d = clearance_d(sz), h = g_depth + 1, $fn = 32);
            mirror([0, 0, 1]) kin_nut_slot(g[0], g[2], g_z0(sz), g_t(sz), g_ac(sz), clearance_d(sz), layer_h, S, eps);
        }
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
    dzs = [for (t = tzs) stack_dz(t)];            // each station spaced as the body would be with that slot
    z1 = kin_layers(wall, layer_h);               // nut 2 (the lower one in the body)
    hh = kin_layers(z1 + max(dzs) + tzs[coupon_n - 1] + 2 * layer_h + wall, layer_h);
    difference() {
        chamfered_extrude(hh, edge_chamfer, chamfer_steps)
            offset(r = corner_r) offset(delta = -corner_r) square([coupon_n * pitch_x, by]);
        for (i = [0:coupon_n - 1]) {
            x = (i + 0.5) * pitch_x;
            translate([x, by / 2, -1]) cylinder(d = clearance_d(asz), h = hh + 2, $fn = 32);
            for (z = [z1, z1 + dzs[i]]) kin_nut_slot([x, by / 2], [0, 1], z, tzs[i], ac3, clearance_d(asz), layer_h, by, eps);
            for (k = [0:i]) translate([x + (k - i / 2) * 1.5, 0, hh]) rotate([0, 45, 0]) cube(1.2, center = true);
        }
    }
    echo(str("Nut coupon (", asz, "): stations 1-", coupon_n, " = slot ", tzs, ", nut_z_fit ", [for (t = tzs) t - t3],
             ", nuts ", [for (d = dzs) d], " apart (web ", [for (i = [0:coupon_n - 1]) dzs[i] - tzs[i]], ", as the ", t_b, " body would space them, or a thicker one where it can't)",
             ". Set OPTSYS_NUT_Z_FIT (lib/hardware.scad) to the station where the nuts go in with the least play"));
}

// --- preview-only dimensions ------------------------------------------------------
module dims() {
    dim_linear([L, T + 4], [R, T + 4], str(S), 3);
    note_block([
        str("Levers ", lever, ": ", round(adjuster_mrad(pitch, lever) * 10) / 10, " mrad/turn (", adj, ")"),
        str("Height ", t_p + gap + t_b, " (plate ", t_p, " + gap ", gap, " + body ", t_b, ")"),
        str("Top: ", grid_c, " centre, 3 x ", grid_e, " ", grid_edge, " from the -X / +Y edges; ", top_h, " above the post top"),
        str("2 x ", asz, "x", l_adj, " + 4 nuts; spring cut to ", round((pin_pin - spring_preload) * 10) / 10),
    ], [L, Bt - 5], 2.5);
}

// --- output -------------------------------------------------------------------------
module assembly() {
    color("SlateGray") render() body();
    color("Gainsboro") render() plate();
    color("Silver") {
        for (p = [A, B, P]) translate([p[0], p[1], z_ball]) sphere(d = bd, $fn = 32);
        if (kelvin) for (s = [-1, 1]) translate([rod_end - pin_l, B[1] + s * g_half, z_rod]) rotate([0, 90, 0]) cylinder(d = pin_d, h = pin_l, $fn = 16);
    }
    if (kelvin) color("LightCyan", 0.6) translate([Af[0] - flat_w / 2, Af[1] - flat_w / 2, z_flat]) cube([flat_w, flat_w, flat_t]);
    %for (p = [A, B]) translate([p[0], p[1], z_ball - tip_h - l_adj]) {
        cylinder(d = screw_d(asz), h = l_adj, $fn = 16);
        translate([0, 0, -cap_head_k(asz)]) cylinder(d = cap_head_d(asz), h = cap_head_k(asz), $fn = 24);
    }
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
else if (part == "nut_coupon") nut_coupon();

// Hardware the assembly does not draw in full, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    ["rod", pin_d, pin_l, [Sp[0] - pin_l / 2 * cos(pin_a), Sp[1] - pin_l / 2 * sin(pin_a), zbb + r_g + coil_w], [cos(pin_a), sin(pin_a), 0], "pin"],
    ["rod", pin_d, pin_l, [Sp[0] - pin_l / 2 * cos(pin_a), Sp[1] - pin_l / 2 * sin(pin_a), -(r_g + coil_w)], [cos(pin_a), sin(pin_a), 0], "pin"],
    ["grub", 4, 10, [0, 0, zbb + post_stop], [0, 0, -1]],
    ["spring", 4, pin_pin, [Sp[0], Sp[1], -(r_g + coil_w)], [0, 0, -1], 0.5]
]);
