// =====================================================================
//  OptSys - compact kinematic mount (post mounted)
//
//  A small tip/tilt mount for a round optic or a cut mirror, after the
//  Edmund Optics TechSpec SM kinematic mounts: an L-shaped fixed body and a
//  square moving plate in front of it. Pivot P at the elbow of the L,
//  adjusters A (tilt about X) and B (tilt about Y) at the ends of its legs;
//  the beam passes through the open corner of the L. Design note:
//  docs/design/mirror_mount_kinematic.md.
//
//  Kinematics: three steel balls at mid-gap. A and B are glued into 90 deg
//  cones in the plate back; the flat tips of two stock M3 x 0.5 cap screws
//  push on them through the body. P sits between a cone in the plate and a
//  cone in the body. One extension spring at the elbow pulls the plate onto
//  the balls; a pin crosses its last coil at each end, lying in an open
//  groove on the plate front and on the body back.
//
//  Adjusters: each screw runs through two captive nuts n * pitch apart, in
//  slots with little axial play (whole layers). The thread of each nut
//  starts at a random angle to its flats, so the friction is set by taking
//  nut 2 out and putting it back turned by 60 deg (or flipped) until the
//  screw turns firm: the two nuts then load the screw in opposite
//  directions (no thread backlash, no lock screws needed).
//  part = nut_coupon tests the slot play the nuts need.
//
//  Optic: round (bore with a front lip, one M3 set screw through a captive
//  nut in the free corner) or flat (tape a cut mirror on the front face).
//  Post: captive M4 nut in the bottom face, under the optic axis (shifted
//  just enough to clear B's nuts) and halfway through the depth; it drops
//  in from the body front, hidden by the plate.
//
//  Everything scales with the size S (30 for a 12.7 optic) in the
//  proportions of the reference. Single material (PETG preferred: constant
//  spring load). Body printed on its back face, plate on its front face
//  (the optic seat on the lip is then a flat top surface, not an overhang).
//
//  Coordinates: optical axis +Z through the origin, plate front face at
//  z = 0 (the highest Z), body behind it. Front view: elbow at +X / -Y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body, plate:Plate, nut_coupon:Double nut test coupon]
// Assembly cut by a plane (keeps the +X / +Y side): checks the nut stacks, the cones and the post nut
section = "none"; // [none:No section, adjuster:Through B and P (y = P), post:Through the post screw]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Optic] */
// round: bore with a front lip and a corner set screw. flat: plain front face to tape a cut mirror on
optic = "round"; // [round:Round optic (bore + set screw), flat:Flat face (cut mirror on tape)]
// Optic diameter (round). The mount grows above 30 when the optic needs it
optic_d = 12.7; // [5:0.1:40]
// Optic thickness (round): sets the height of the set screw
optic_t = 3; // [1:0.1:10]
// Diametral clearance of the optic in its bore
optic_fit = 0.3; // [0:0.05:1]
// Front lip that stops the optic: radial width
lip_w = 1; // [0.5:0.1:3]
// Front lip thickness
lip_t = 0.8; // [0.4:0.1:2]

/* [Adjusters] */
// Steel balls (bicycle shop)
ball = "3/16in"; // [3/16in:3/16 in (Ø4.76), 5/32in:5/32 in (Ø3.97)]
// Axial play of the adjuster nut slots: the slot is the nut thickness plus this, rounded up to whole layers. Choose it with part = nut_coupon (0.26 tested: PETG, 0.16 layers)
nut_z_fit = 0.26; // [0:0.01:0.8]
// Lateral clearance of every nut slot (added to across flats)
nut_fit = 0.2; // [0:0.05:0.5]
// Screw length taken up by the thumbscrew knob on each adjuster (0 = bare cap screw): the console picks the screw length with it
knob_l = 4; // [0:0.5:12]

/* [Spring] */
// Pin through the last coil at each end (steel wire, nail, paper clip)
pin_d = 2; // [1:0.1:3]
// Pin length (fits the groove; at most the leg width minus 1)
pin_l = 8; // [4:0.5:20]
// Spring channel diameter (Ø4 extension spring)
spring_hole_d = 5; // [3:0.1:8]
// Spring preload: the spring is cut to the pin-to-pin distance minus this
spring_preload = 3; // [0:0.5:10]

/* [Body and plate] */
// Smallest size of the square (the optic may need more)
size_min = 30; // [30:0.5:80]
// Gap between plate and body
gap = 1.5; // [0.5:0.1:4]
// Radius of the outer vertical corners
corner_r = 1; // [0:0.1:3]
// 45 deg chamfer on every outline edge
edge_chamfer = 0.5; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Layer height of the print: the adjuster nut slots are snapped to it
layer_h = 0.16; // [0.08:0.04:0.32]
// Steps of the edge chamfer (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
wall = 1.2;            // minimum wall between cuts
// Proportions of the reference (Edmund #34720: 23 body, 23.5 plate, 19.3 deep)
leg_k    = 0.34;       // leg width / S
fillet_k = 0.28;       // inner fillet radius / S
optic_k  = 0.4;        // optic centre from the left and top edges / S
plate_k  = 0.217;      // plate thickness / S
body_k   = 0.466;      // minimum body depth / S (14 at S = 30: an M3 x 20 under a 4 mm thumbscrew knob)

adj = "M3";            // adjuster screws (ISO 4762), pitch 0.5
pitch = adjuster_pitch(adj);
post = "M4";
pin_fit = 0.2;         // diametral clearance of the pin in its groove
coil_w = 0.6;          // room for the spring wire over each pin

round_optic = optic == "round";
bd = ball_d(ball);
br = bd / 2;

// --- size -------------------------------------------------------------
cone_r = ball_cone_apex(bd) - gap / 2;            // cone radius at the body / plate face
// The spring sits on the diagonal from P toward the inner corner, `wall` from P's cone.
sp_t = (cone_r + wall + spring_hole_d / 2) / sqrt(2);
r_bore = (optic_d + optic_fit) / 2;
r_ap = round_optic ? r_bore - lip_w : 0;          // clear aperture radius
// The bore needs `wall` to the left / top edges; the aperture 0.5 to the
// legs and to the inner fillet, whose centre (fc_k * S) lies near the axis.
fc_k = norm([1 - optic_k - leg_k - fillet_k, leg_k + fillet_k - (1 - optic_k)]);
// The spring channel (on the diagonal, sp_t from the pivot) needs `wall` to the bore.
p_k = 1 - optic_k - leg_k / 2;                    // pivot distance from the axis along X and Y / S
S_optic = round_optic
    ? max((r_bore + wall) / optic_k, (r_ap + 0.5) / (1 - leg_k - optic_k), (r_ap + 0.5) / (fillet_k - fc_k),
          (r_bore + spring_hole_d / 2 + wall + sqrt(2) * sp_t) / (sqrt(2) * p_k))
    : 0;
S = ceil(max(size_min, S_optic) * 2) / 2;
w = leg_k * S;  c = w / 2;  R_f = fillet_k * S;
t_p = round(plate_k * S * 10) / 10;

// Outline in optic coordinates
L = -optic_k * S;  R = (1 - optic_k) * S;  Bt = -(1 - optic_k) * S;  T = optic_k * S;
x_in = R - w;  y_in = Bt + w;                     // inner edges of the legs
P = [R - c, Bt + c];  A = [R - c, T - c];  B = [L + c, Bt + c];
lever = S - w;

// --- Z stack ------------------------------------------------------------
z_ball = -t_p - gap / 2;                          // ball centres
zbf = -t_p - gap;                                 // body front face
pocket = br + 0.3;                                // ball pocket depth (plate against body)
t3 = nut_t(adj);  af3 = nut_af(adj) + nut_fit;  ac3 = nut_ac(af3);
function to_layers(x) = ceil(x / layer_h - 1e-6) * layer_h;
tz = to_layers(t3 + nut_z_fit);                   // adjuster nut slot thickness, whole layers
f1 = pocket + wall + tz / 2;                      // nut 1 centre below the body front
n_min = ceil((tz + wall) / pitch);                // closest nut spacing, in pitches
t_b = ceil(max(body_k * S, f1 + n_min * pitch + tz / 2 + wall) * 10) / 10;
// Nut 2 as far back as the body allows (`wall` to the back face, one layer
// spare for the layer snapping): the longer the span between the nuts, the
// less the screw can tilt in them.
n_pitch = floor((t_b - wall - layer_h - tz / 2 - f1) / pitch + 1e-6);
nut_gap = n_pitch * pitch;                        // nut centre distance
f2 = f1 + nut_gap;                                // nut 2
t4 = nut_t(post);  af4 = nut_af(post) + nut_fit;  ac4 = nut_ac(af4);
post_y = Bt + 3.5;                                // post nut centre, 3.5 from the bottom
post_stop = 3.5 + (nut_t(post) + nut_fit) / 2;    // bottom face to the wall behind the nut
zbb = zbf - t_b;                                  // body back face
// Post nut: flats facing +-X, a corner toward the back; its slot opens on the
// body front. It shares B's nut depths, so it moves off the optic axis
// (toward +X) until `wall` separates it from B's nut slots: their V end
// reaches ac3 / 2 past B at B's height, less beside it (60 deg flanks).
b_reach = ac3 / 2 - max(0, B[1] - (post_y + (t4 + nut_fit) / 2)) / sqrt(3);
post_x = max(0, B[0] + b_reach + wall + af4 / 2);
// Halfway through the whole mount, but at least 2 more behind the body front
// than the nut needs, so the washer between the post and the body does not
// stand out in front of the body; inside the body and `wall` from the back.
post_front = ac4 / 2 + 2;                         // least post axis distance behind the body front
post_z = max(min(-(t_p + gap + t_b) / 2, zbf - post_front), zbb + wall + ac4 / 2);
// Slot from z0 to z0 + tz with z0 snapped to the layers of a print on `bed`.
function slot_z0(zc, bed) = bed + floor((zc - tz / 2 - bed) / layer_h + 1e-6) * layer_h;

// --- spring ---------------------------------------------------------------
r_s = spring_hole_d / 2;
Sp = P + sp_t * [-1, 1];
r_g = (pin_d + pin_fit) / 2;                      // pin groove radius
pin_pin = t_p + gap + t_b - 2 * (r_g + coil_w);   // pin centre to pin centre
// Load shares of the spring on A, B, P (barycentric)
share_a = (Sp[1] - P[1]) / lever;  share_b = (P[0] - Sp[0]) / lever;

// --- set screw (round) ------------------------------------------------------
z_s = max(-(lip_t + optic_t / 2), -(t_p - 0.6 - af3 / 2));
d_nut = r_bore + wall + tz / 2;                   // set screw nut centre from the axis
d_face = d_nut + tz / 2 + wall;                   // corner face from the axis
set_len = screw_len_fit(3, d_face - r_bore, set_screw_lengths());

// --- screws -----------------------------------------------------------------
l_adj0 = (z_ball - br) - zbb;                     // back face to the ball (nominal)
adj_travel = 3.5;                                 // forward screw travel past the nominal position, at least
l_adj = screw_len(l_adj0 + knob_l + adj_travel);
tilt_fwd = atan((l_adj - knob_l - l_adj0) / lever);
tilt_back = atan(gap / (lever + c));                // the plate edge beyond A / B touches the body

// --- checks ------------------------------------------------------------------
function material(q) =                            // body outline (without corner_r)
    let(fc = [x_in - R_f, y_in + R_f])
    q[0] >= x_in || q[1] <= y_in || (q[0] > fc[0] && q[1] < fc[1] && norm(q - fc) > R_f);
ap_hits = [for (a = [0:5:355]) if (round_optic && material((r_ap + 0.5) * [cos(a), sin(a)])) a];
assert(ap_hits == [], str("The aperture comes within 0.5 of the body legs: raise size_min or lower optic_d"));
assert(!round_optic || T - r_bore >= wall - eps, "The optic bore is too close to the plate edge: raise size_min");
assert(pin_l <= w - 1, str("pin_l must be at most ", w - 1, " (leg width - 1)"));
assert(post_z - ac4 / 2 >= zbb + wall - eps, "No room for the post nut in the body depth: raise size_min");
leg_wall = (w - af3) / 2;
assert(leg_wall >= wall - eps, str("The adjuster nut slots leave ", leg_wall, " to the leg edges: raise size_min or lower nut_fit"));
assert(br / sqrt(2) - gap / 2 >= 0.5, "The balls would sit on the cone edges: lower gap (or use the larger balls)");
assert(!round_optic || r_ap >= 1, "The lip closes the aperture: lower lip_w or raise optic_d");
sp_bore_wall = norm(Sp) - r_s - (round_optic ? r_bore : 0);
assert(!round_optic || sp_bore_wall >= wall - eps, str("The spring channel is ", sp_bore_wall, " from the optic bore: raise size_min or lower spring_hole_d"));
sp_fillet_wall = norm(Sp - [x_in - R_f, y_in + R_f]) - R_f - r_s;
assert(sp_fillet_wall >= wall - eps, str("The spring channel is ", sp_fillet_wall, " from the inner fillet: raise size_min or lower spring_hole_d"));
sp_post_wall = Sp[0] - r_s - (post_x + af4 / 2);
assert(sp_post_wall >= wall - eps, str("The spring channel is ", sp_post_wall, " from the post nut: lower spring_hole_d"));
assert(d_face <= -L * sqrt(2) - 1, "No room for the set screw nut in the corner: raise size_min");

echo(str("Kinematic mount: ", S, " x ", S, ", depth ", t_p + gap + t_b,
         " (plate ", t_p, ", gap ", gap, ", body ", t_b, "); ",
         round_optic ? str("optic Ø", optic_d, " clear Ø", 2 * r_ap) : "flat face",
         "; levers ", lever, ", M3: ", round(adjuster_mrad(pitch, lever) * 10) / 10, " mrad/turn (beam x2)",
         "; adjusters 2 x M3x", l_adj, " cap screw", knob_l > 0 ? str(" in a thumbscrew (knob ", knob_l, ")") : "", " + 4 M3 nuts (tilt +", round(tilt_fwd * 10) / 10, " / -", round(tilt_back * 10) / 10, " deg)",
         "; nut slots ", tz, " spaced ", n_pitch, " x ", pitch,
         "; spring pins Ø", pin_d, " x ", pin_l, " at ", round(pin_pin * 10) / 10, ": cut the spring to ", round((pin_pin - spring_preload) * 10) / 10,
         " (load A ", round(share_a * 100) / 100, " B ", round(share_b * 100) / 100, ")",
         "; balls 3 x ", ball,
         round_optic ? str("; set screw M3x", set_len, " (nylon tip) + M3 nut") : "",
         "; post: M4 nut from the body front, ", round(post_x * 100) / 100, " off the optic axis; M4 set screw ", round(post_stop * 10) / 10, " + the post thread depth long, tightened against the wall behind the nut"));
if (round_optic && optic_t > t_p - lip_t)
    echo(str("Note: the optic (", optic_t, ") is thicker than the plate seat (", t_p - lip_t, "): it stands out behind the plate"));

// --- 2D outlines --------------------------------------------------------------
module body2d()
    offset(r = corner_r) offset(delta = -corner_r) difference() {
        translate([L, Bt]) square([S, S]);
        offset(r = R_f) offset(delta = -R_f)
            translate([L - R_f - 1, y_in]) square([x_in - L + R_f + 1, T - y_in + R_f + 1]);
    }

module plate2d()
    offset(r = corner_r) offset(delta = -corner_r) difference() {
        translate([L, Bt]) square([S, S]);
        if (round_optic) rotate(135) translate([d_face, -S]) square([S, 2 * S]);
    }

// --- cutters --------------------------------------------------------------------
// Groove shaped like the pin, along `ang`, sunk below the face at z_face.
// up = true: open toward +Z (plate front); false: toward -Z (body back).
module pin_groove(c, ang, z_face, up) {
    g = pin_l + 0.4;
    translate([c[0], c[1], z_face]) rotate(ang) mirror([0, 0, up ? 0 : 1]) {
        translate([-g / 2, 0, -r_g - coil_w]) rotate([0, 90, 0]) cylinder(r = r_g, h = g, $fn = 24);
        translate([-g / 2, -r_g, -r_g - coil_w]) cube([g, 2 * r_g, r_g + coil_w + 1]);
    }
}

// Slot for a nut with its axis along Z at c = [x, y], a corner toward dir,
// open toward dir (a unit 2D vector), from z0 to z0 + t: the opening is as
// wide as the flats and the nut centres itself in the V at the closed end.
// Its ceiling gets the two bridging layers of the screw hole (printed with
// +Z up): layer 1 spans the slot from side wall to side wall and leaves a
// strip across it as wide as the hole, layer 2 leaves a square.
module nut_slot_t(c, dir, z0, t = tz) {
    a = atan2(dir[1], dir[0]);
    translate([c[0], c[1], z0]) {
        linear_extrude(t) nut_slot2d(a);
        translate([0, 0, t - eps]) rotate(a + 90) bridge_layers(clearance_d(adj), layer_h) rotate(-a - 90) nut_slot2d(a);
    }
}
module nut_slot2d(a) hull() {
    rotate(a) circle(d = ac3, $fn = 6);
    rotate(a) translate([S, 0]) circle(d = ac3, $fn = 6);
}

// --- parts ------------------------------------------------------------------------
module body() {
    difference() {
        translate([0, 0, zbb]) chamfered_extrude(t_b, edge_chamfer, chamfer_steps) body2d();
        // adjusters: screw, ball pocket, two nuts (A from the top face, B from the left)
        for (s = [[A, [0, 1]], [B, [-1, 0]]]) {
            p = s[0];
            translate([p[0], p[1], zbb - 1]) cylinder(d = clearance_d(adj), h = t_b + 2, $fn = 32);
            translate([p[0], p[1], zbf - pocket]) cylinder(d = bd + 1, h = pocket + 1, $fn = 48);
            for (f = [f1, f2]) nut_slot_t([p[0], p[1]], s[1], slot_z0(zbf - f, zbb));
        }
        // pivot cone
        translate([P[0], P[1], z_ball]) mirror([0, 0, 1]) ball_cone_cut(bd, gap / 2 + 1);
        // spring channel and pin groove on the back
        translate([Sp[0], Sp[1], zbb - 1]) cylinder(r = r_s, h = t_b + 2, $fn = 48);
        pin_groove(Sp, 45, zbb, false);
        // post: M4 hole from the bottom face up to the nut only, so the set
        // screw bottoms on the wall behind the nut and locks; nut slot open
        // on the body front
        translate([post_x, Bt - 1, post_z]) rotate([-90, 0, 0])
            cylinder(d = clearance_d(post), h = 1 + 3.5, $fn = 32);
        hull() for (z = [post_z, zbf + 1])
            translate([post_x, post_y, z]) rotate([90, 0, 0]) rotate(30) cylinder(d = ac4, h = t4 + nut_fit, center = true, $fn = 6);
    }
}

module plate() {
    difference() {
        translate([0, 0, -t_p]) chamfered_extrude(t_p, edge_chamfer, chamfer_steps) plate2d();
        // ball cones (A, B: balls glued; P: pivot)
        for (p = [A, B, P]) translate([p[0], p[1], z_ball]) ball_cone_cut(bd, gap / 2 + 1);
        // spring channel and pin groove on the front
        translate([Sp[0], Sp[1], -t_p - 1]) cylinder(r = r_s, h = t_p + 2, $fn = 48);
        pin_groove(Sp, 45, 0, true);
        if (round_optic) {
            translate([0, 0, -t_p - 1]) cylinder(r = r_bore, h = t_p + 1 - lip_t);
            translate([0, 0, -t_p - 1]) cylinder(r = r_ap, h = t_p + 2);
            // set screw along the diagonal to the free corner, nut dropped in from the front
            translate([0, 0, z_s]) rotate(135) {
                translate([r_bore - 0.5, 0, 0]) rotate([0, 90, 0]) cylinder(d = clearance_d(adj), h = d_face - r_bore + 1.5, $fn = 32);
                hull() for (z = [0, -z_s + 1]) translate([d_nut, 0, z]) rotate([0, 90, 0]) rotate(30)
                    cylinder(d = ac3, h = tz, center = true, $fn = 6);
            }
        }
    }
}

// Nut slot coupon: four stations with the body's double nut stack, slot
// play 0 / 1 / 2 / 3 layers over the first whole-layer slot (play shown by
// the console), marked by 1 to 4 notches on the top edge. Printed as the
// body (screw axis vertical, slots from the side).
coupon_n = 4;
module nut_coupon() {
    pitch_x = 10.5;  by = 10;
    t0 = to_layers(t3 + 0.05);
    tzs = [for (i = [0:coupon_n - 1]) t0 + i * layer_h];
    h = to_layers(wall + 2 * tzs[coupon_n - 1] + n_pitch * pitch + wall);
    difference() {
        chamfered_extrude(h, edge_chamfer, chamfer_steps)
            offset(r = corner_r) offset(delta = -corner_r) square([coupon_n * pitch_x, by]);
        for (i = [0:coupon_n - 1]) {
            x = (i + 0.5) * pitch_x;
            z1 = to_layers(wall);
            translate([x, by / 2, -1]) cylinder(d = clearance_d(adj), h = h + 2, $fn = 32);
            z2 = z1 + floor(n_pitch * pitch / layer_h + 1e-6) * layer_h;   // on the layers, as in the body
            for (z = [z1, z2]) nut_slot_t([x, by / 2], [0, 1], z, tzs[i]);
            for (k = [0:i]) translate([x + (k - i / 2) * 1.5, 0, h]) rotate([0, 45, 0]) cube(1.2, center = true);
        }
    }
    echo(str("Nut coupon: stations 1-", coupon_n, " = slot ", tzs, ", nut_z_fit ", [for (t = tzs) t - t3],
             ". Set nut_z_fit to the station where the nuts go in with the least play"));
}

// --- preview-only dimensions ------------------------------------------------------
module dims() {
    dim_linear([L, T + 4], [R, T + 4], str(S), 2.5);
    dim_linear([R + 4, Bt], [R + 4, T], str(S), 2.5);
    note_block([
        str("Levers ", lever, ": ", round(adjuster_mrad(pitch, lever) * 10) / 10, " mrad/turn"),
        str("Depth ", t_p + gap + t_b, " (plate ", t_p, " + gap ", gap, " + body ", t_b, ")"),
        str("2 x M3x", l_adj, " + 4 nuts, slots ", tz, " at ", n_pitch * pitch),
        str("Spring: cut to ", round((pin_pin - spring_preload) * 10) / 10, ", pins Ø", pin_d, " x ", pin_l),
    ], [L, Bt - 4], 2);
}

// --- output -------------------------------------------------------------------------
module assembly() {
    color("SlateGray") render() body();
    color("Gainsboro") render() plate();
    color("Silver") for (p = [A, B, P]) translate([p[0], p[1], z_ball]) sphere(d = bd, $fn = 32);
    %for (p = [A, B]) translate([p[0], p[1], z_ball - br - l_adj]) {
        cylinder(d = 3, h = l_adj, $fn = 16);
        translate([0, 0, -cap_head_k(adj)]) cylinder(d = cap_head_d(adj), h = cap_head_k(adj), $fn = 24);
    }
    if (round_optic) %translate([0, 0, -lip_t - optic_t]) cylinder(d = optic_d, h = optic_t);
}

module cut() {
    if (section == "adjuster") intersection() { children(); translate([-100, P[1], -100]) cube(200); }
    else if (section == "post") intersection() { children(); translate([post_x, -100, -100]) cube(200); }
    else children();
}

if (part == "assembly") { cut() assembly(); if (show_dims) %dims(); }
else if (part == "body") translate([0, 0, -zbb]) body();
else if (part == "plate") rotate([180, 0, 0]) plate();   // front face on the bed
else if (part == "nut_coupon") nut_coupon();
