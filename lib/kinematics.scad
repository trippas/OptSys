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
// pocket from the z = 0 face (flush; glue it), the shank comes out of the
// z = h face. `ridges` round grooves on the rim; 45 deg edge chamfers.
module knurled_knob(d, h, ridges, screw, fit = 0.15, chamfer = 0.6, steps = 5) {
    af = nut_af(screw) + fit;
    g = PI * d / ridges / 4;                     // groove radius
    difference() {
        chamfered_extrude(h, chamfer, steps) difference() {
            circle(d = d, $fn = 4 * ridges);
            for (i = [0:ridges - 1]) rotate(360 * i / ridges) translate([d / 2, 0]) circle(g, $fn = 16);
        }
        translate([0, 0, -1]) cylinder(d = nut_ac(af), h = hex_head_k(screw) + 1, $fn = 6);
        translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = h + 2, $fn = 32);
    }
}
