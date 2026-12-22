// OptSys - kinematic mounts: ball seats, adjuster resolution, knobs.

// 90 deg cone seat for a steel ball of diameter ball_d centered on the
// origin: apex on +Z (ball_d / 2 * sqrt(2) above the center), widening
// toward -Z down to z = -h. The ball touches the cone on a circle of radius
// ball_d / 2 / sqrt(2), that far above its center. Mirror it in Z for a
// seat below the ball.
function ball_cone_apex(ball_d) = ball_d / 2 * sqrt(2);
module ball_cone_cut(ball_d, h) {
    a = ball_cone_apex(ball_d);
    translate([0, 0, -h]) cylinder(r1 = a + h, r2 = 0, h = a + h, $fn = 64);
}

// Tilt of a plate per screw turn (mrad) for a screw `lever` mm from the
// pivot axis. The reflected beam turns twice as much.
function adjuster_mrad(pitch, lever) = pitch / lever * 1000;

// Knurled knob around a hex head screw (ISO 4017): the head goes into a hex
// pocket from the z = 0 face (the bed; flush, glue it), the shank comes out
// of the z = h face. The pocket's ceiling is on a layer (layer_h), with the
// two bridging layers of the hole. `ridges` round grooves on the rim; 45 deg edge chamfers.
module knurled_knob(d, h, ridges, screw, layer_h, fit = 0.15, chamfer = 0.6, steps = 5) {
    af = nut_af(screw) + fit;
    g = PI * d / ridges / 4;                     // groove radius
    pd = kin_layers(hex_head_k(screw), layer_h); // pocket depth
    difference() {
        chamfered_extrude(h, chamfer, steps) difference() {
            circle(d = d, $fn = 4 * ridges);
            for (i = [0:ridges - 1]) rotate(360 * i / ridges) translate([d / 2, 0]) circle(g, $fn = 16);
        }
        translate([0, 0, -1]) cylinder(d = nut_ac(af), h = pd + 1, $fn = 6);
        translate([0, 0, pd - 0.01]) bridge_layers(clearance_d(screw), layer_h) circle(d = nut_ac(af), $fn = 6);
        translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = h + 2, $fn = 32);
    }
}

// --- Kelvin seats and adjusters shared by the compact kinematic mount and
// the kinematic platform (docs/design/mirror_mount_kinematic.md,
// docs/design/kinematic_platform.md) -----------------------------------------

// x rounded up to whole layers of layer_h.
function kin_layers(x, layer_h) = ceil(x / layer_h - 1e-6) * layer_h;
// Bottom of a slot of thickness t centred near zc, snapped to the layers of
// a print whose bed is at z = bed.
function kin_slot_z0(zc, t, bed, layer_h) = bed + floor((zc - t / 2 - bed) / layer_h + 1e-6) * layer_h;

// Ball centre above the face of an adjuster screw tip: in a cone of
// cone_a (included) and cone_d at the face turned in the tip, the ball
// touches the cone wall inside its mouth; on a flat tip, one radius.
function kin_tip_ball_h(ball_d, cone, cone_a = 140, cone_d = 2) =
    let(br = ball_d / 2, al = cone_a / 2)
    cone ? br * sin(al) - (cone_d / 2 - br * cos(al)) / tan(al) : br;

// Corner-first nut slot: a nut with its axis along Z at c = [x, y], from z0
// to z0 + t, a corner toward dir (a unit 2D vector), open toward dir over
// `reach`: the opening is as wide as the flats (ac = across corners of the
// nut plus its fit) and the nut centres itself in the V at the closed end.
// The ceiling gets the two bridging layers of a hole of hole_d going on
// through it (printed with +Z up).
module kin_nut_slot2d(ac, a, reach) hull() {
    rotate(a) circle(d = ac, $fn = 6);
    rotate(a) translate([reach, 0]) circle(d = ac, $fn = 6);
}
module kin_nut_slot(c, dir, z0, t, ac, hole_d, layer_h, reach, eps = 0.01) {
    a = atan2(dir[1], dir[0]);
    translate([c[0], c[1], z0]) {
        linear_extrude(t) kin_nut_slot2d(ac, a, reach);
        translate([0, 0, t - eps]) rotate(a + 90) bridge_layers(hole_d, layer_h) rotate(-a - 90) kin_nut_slot2d(ac, a, reach);
    }
}

// Open groove shaped like a pin of length l (groove radius r, room coil_w
// for the spring wire over it) at c along `ang`, sunk below the face at
// z_face. up = true: open toward +Z; false: toward -Z.
module kin_pin_groove(c, ang, z_face, up, l, r, coil_w) {
    g = l + 0.4;
    translate([c[0], c[1], z_face]) rotate(ang) mirror([0, 0, up ? 0 : 1]) {
        translate([-g / 2, 0, -r - coil_w]) rotate([0, 90, 0]) cylinder(r = r, h = g, $fn = 24);
        translate([-g / 2, -r, -r - coil_w]) cube([g, 2 * r, r + coil_w + 1]);
    }
}

// Kelvin V groove of two rods (Ø pin_d, holes pin_d + pin_fit) along X,
// contacts at 45 deg as in a 90 deg cone, the ball centre at the origin and
// the plate face toward the ball at z = d (> 0), the plate toward +Z. Each
// rod slides in from x_edge into a hole that opens toward the ball only
// where the clearance sphere (br + ball_clear) cuts it, so it stays held;
// over the rods the plate is cut away down to where the opening, from its
// edge on the ball side, reaches pin_d - rod_keep (a ball landing off the
// groove rolls into it on a rod), with a 45 deg chamfer to the face.
// Returns [r_rg hole radius, g_half rod axes from the groove line, z_rod,
// rod_open, lead_y, lead_z, lead_w mouth half width at the face, lead_x
// mouth half length].
function kin_groove(ball_d, pin_d, pin_fit, ball_clear, rod_keep, d, slide) =
    let(br = ball_d / 2,
        r_rg = (pin_d + pin_fit) / 2,
        g_half = (br + pin_d / 2) / sqrt(2),
        z_rod = (br + pin_d / 2) / sqrt(2),
        D = br + pin_d / 2, R = br + ball_clear,
        a = (D * D + r_rg * r_rg - R * R) / (2 * D),
        open = 2 * sqrt(max(0, r_rg * r_rg - a * a)),
        th_in = 225 - asin(open / (2 * r_rg)),
        th_out = th_in + 2 * asin(max(open, pin_d - rod_keep) / (2 * r_rg)),
        lead_y = g_half + r_rg * cos(th_out),
        lead_z = z_rod + r_rg * sin(th_out),
        lead_w = lead_y + (lead_z - d),
        lead_x = slide + sqrt(R * R - d * d))
    [r_rg, g_half, z_rod, open, lead_y, lead_z, lead_w, lead_x];
// Cutter for that groove with the ball centre at `at` ([x, y, z]): rod
// holes from x_edge - 1 to x_end + 0.2 (absolute x), the pocket the ball
// rolls in (along X by +-slide) and the lead-in.
module kin_groove_cut(at, ball_d, pin_d, pin_fit, ball_clear, rod_keep, d, slide, x_edge, x_end, eps = 0.01) {
    k = kin_groove(ball_d, pin_d, pin_fit, ball_clear, rod_keep, d, slide);
    r_rg = k[0]; g_half = k[1]; z_rod = at[2] + k[2]; lead_y = k[4]; lead_z = at[2] + k[5]; lead_w = k[6]; lead_x = k[7];
    for (s = [-1, 1]) translate([x_edge - 1, at[1] + s * g_half, z_rod]) rotate([0, 90, 0])
        cylinder(r = r_rg, h = x_end + 0.2 - (x_edge - 1), $fn = 32);
    hull() for (x = [-slide, slide], z = [at[2], at[2] - 2])
        translate([at[0] + x, at[1], z]) sphere(r = ball_d / 2 + ball_clear, $fn = 48);
    hull() {
        translate([at[0] - lead_x, at[1] - lead_y, lead_z]) cube([2 * lead_x, 2 * lead_y, eps]);
        translate([at[0] - lead_x, at[1] - lead_w - 1, at[2] + d - 1]) cube([2 * lead_x, 2 * (lead_w + 1), eps]);
    }
}
