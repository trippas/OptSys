// =====================================================================
//  OptSys - spectrometer case for two 50 mm cages (slit arm, camera arm)
//
//  A low base carries the two cages on four cage post mounts
//  (parts/cage_mounts/cage_post_mount.scad, preset "OptSys 50"). Each mount
//  drops inside a low border of the base; its own M4 screw, from above, goes
//  into a nut under the base. The inner mount of the camera arm slides along
//  the arm, its nut in a track under the base. The lens plates (BQ42 bayonet, L39 adapters)
//  slide on the rods to focus.
//  The lid is the wall and the roof. It sits around a low rim, and its ends
//  wrap the slit plate and the camera plate, which close the case. Four M4
//  screws from under the base hold it, in captive nuts in blocks on its walls.
//  Drop-in cage baffles (parts/cage_plates/cage_baffle.scad) hang from the
//  upper rods of the slit arm, wherever they are needed.
//
//  Printed flat without supports: base as it is, lid with its roof on the bed.
//  Design note: docs/design/spectrometer_case.md.
//
//  Coordinates: the grating pivot is the origin, z = 0 the table. Slit arm at
//  the left (-X), camera arm at the right (+X), both toward -Y.
//  In an arm: s = distance from the grating, o = sideways, + is outward.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), base:Base, lid:Lid, lid_in_place:Lid in place (not for printing)]
// Assembly: show the lid
show_lid = true;
// Assembly: lift the lid
lid_lift = 0; // [0:1:120]

/* [Optical layout] */
// Angle between the arms
arm_angle = 50; // [45:0.5:60]
// Grating to the slit
slit_s = 190; // [180:0.5:200]
// Grating to the sensor
sensor_s = 168; // [160:0.5:190]
// Sensor to the outer face of the camera plate (adapter and camera, measured)
sensor_to_plate = 50; // [40:0.5:70]
// Grating to the middle of the slit arm lens plate (it slides on the rods)
slit_lens_s = 103.8; // [90:0.1:115]
// Grating to the middle of the camera arm lens plate (it slides on the rods)
cam_lens_s = 87.8; // [60:0.1:89.5]

/* [Cage post mounts] */
// Slit arm: grating to the middle of each mount
slit_mounts = [128, 177];
// Camera arm: grating to the middle of each mount
cam_mounts = [60, 101];
// Camera arm: where the inner mount can slide, its middle from the grating
cam_slide = [42, 72];
// Length of the mounts along the rods (length in cage_post_mount)
mount_l = 12; // [8:0.5:30]
// Height of the border around each mount: below its clamp screws
border_h = 2.4; // [1:0.2:2.6]
// Clearance of a mount inside its border, each side
mount_fit = 0.2; // [0.1:0.05:0.5]

/* [Base] */
// Floor thickness (the nuts go in from below)
base_t = 6.4; // [6.08:0.16:8.96]
// Height of the rim that goes inside the lid
rim_h = 4; // [3:0.5:8]

/* [Lid] */
// Wall and roof thickness
wall = 2.8; // [2:0.1:4]
// Radius of the vertical corners
corner_r = 12; // [4:1:14]
// 45 deg chamfer between the walls and the roof
roof_chamfer = 5; // [2:0.5:8]
// Room between the top of the cage plates and the roof
head_room = 8; // [6:0.5:20]
// Clearance between the lid and the base, each side
lid_fit = 0.25; // [0.1:0.05:0.5]

/* [Baffles] */
// Grating to each cage_baffle of the slit arm (view and console: they slide on the rods)
baffle_s = [143, 160];

/* [Quality] */
layer_h = 0.16; // [0.08:0.04:0.2]
$fn = 96; // [24:8:128]

/* [Hidden] */
eps = 0.01;
std = "50mm";
screw = "M4";
plate_w = 64;               // slit plate and lens plates with closed rod seats
plate_t = 10;
lens_seat = plate_t / 2 + bay_gap(bayonet_named("BQ42")) + bq_flange_t("BQ42");   // middle of a lens plate to the flange of its lens, on a BQ42 to L39 adapter
base_wall = 6.5;            // rod axis to the edge of the plates
mount_w = 62;               // cage_post_mount on 50 mm: width, axis over its base, height, floor under the screw head
mount_axis = 38;
mount_top = 14.4;
mount_floor = 4;
border_t = 2;
plate_fit = 0.2;            // lid around the fixed plates
slit_back = 7.39;           // slit plane to the outer face of its plate (slit_cage_plate_large)
knob_back = 4.2;            // knob axis to that same face
knob_r = 6.6;               // notch for the knob, Ø12
dish_r = 13;                // room for the fingers around it
rim_t = 2;
over = 2.6;                 // lid ends and sills over the faces of the plates
end_out = 3;                // lid ends past the faces of a plate
baffle_top = 12;            // cage_baffle on 50 mm: top over the rod axes, thickness of its bar and panel, half width of the panel
baffle_t = 6;
baffle_pt = 2.4;
baffle_hw = 21.5;
beam_f = 8;                 // slit arm at f/8, for the openings of the baffles
f_col = 105;
lid_screw_l = 10;
lid_nut_in = 5.8;           // lid screws: axis to the outside of the wall
lid_block = [10.1, 12];     // their blocks: depth from the outside of the wall, width
// where they go: side of outline_pts, distance along it (negative: from its end).
// Camera arm, behind the grating, slit arm, between the arms
LID_SCREWS = [[0, 41], [1, 38], [2, -60.5], [5, -14]];
boss_h = 3.04;              // seat of the grating mount: room for the screw heads under it. grating_mount.scad copies its heights (case_*), so change them there with base_t

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
sx      = cage_rod_spacing(std) / 2;
rod_d   = cage_rod_d(std);
post_h  = sx + base_wall;                     // axis to the edge of the plates: 31.5
axis_z  = base_t + mount_axis;                // optical axis over the table
sill_h  = mount_axis - post_h;                // under the fixed plates
head_k  = ceil((cap_head_k(screw) + 0.2) / layer_h) * layer_h;
nut_dep = ceil((nut_t(screw) + 0.3) / layer_h) * layer_h;
track_w = nut_af(screw) + 2 * nut_fit();        // track of the sliding nut: twice the fit of a fixed one, it has to run
track_end = 1.7;                                // room for the corners of the nut in the round ends of the track
roof_in = axis_z + post_h + head_room;
lid_top = roof_in + wall;
cam_out = sensor_s - sensor_to_plate;         // outer face of the camera plate
slit_out = slit_s + slit_back;
cam_s   = cam_out - plate_t / 2;              // middle of the fixed plates
slit_ps = slit_out - plate_t / 2;
ha      = arm_angle / 2;
o_w     = mount_w / 2 + mount_fit + border_t + 1.6 + rim_t + lid_fit + wall;   // half width of the case along an arm
roof_c_in = max(0, roof_chamfer - wall * (2 - sqrt(2)));   // inside, so the chamfer is as thick as the walls
ENDS   = [[-1, slit_ps], [1, cam_s]];
FIXED  = [[-1, slit_mounts[0]], [-1, slit_mounts[1]], [1, cam_mounts[1]]];
MOUNTS = concat(FIXED, [[1, cam_mounts[0]]]);   // the last one slides
function lens_room(m) = [m[0] + mount_l / 2 + plate_t / 2 + 0.5, m[1] - mount_l / 2 - plate_t / 2 - 0.5];
cam_room = lens_room(cam_mounts);             // where the camera lens plate can go
// nut of the lid screws: its lower face is a ceiling in print, so it lands on a layer from the roof
lid_nut_z = lid_top - floor((lid_top - base_t - 3.6) / layer_h) * layer_h;
lid_tip = head_k + lid_screw_l;
baffle_room = [slit_mounts[0] + mount_l / 2 + 0.5 + baffle_t / 2, slit_mounts[1] - mount_l / 2 - 0.5 - baffle_t / 2];
// beam at a baffle, half width and half height: a cone of f/8 from each point of the 10 mm slit, 1.5 and 2 clear
function beam(s) = let(r = (slit_s - s) / (2 * beam_f) + 1.5) [r, r + 5 * (1 - (slit_s - s) / f_col) + 0.5];

assert(cam_mounts[1] + mount_l / 2 < cam_s - plate_t / 2, "cam_mounts: the outer mount runs into the camera plate");
assert(slit_mounts[1] + mount_l / 2 < slit_ps - plate_t / 2, "slit_mounts: the outer mount runs into the slit plate");
assert(cam_mounts[0] >= cam_slide[0] && cam_mounts[0] <= cam_slide[1], "cam_mounts: the inner mount is outside cam_slide");
assert(cam_lens_s >= cam_room[0] && cam_lens_s <= cam_room[1], "cam_lens_s: the lens plate runs into a mount");
assert(slit_lens_s <= slit_mounts[0] - mount_l / 2 - plate_t / 2 - 0.5, "slit_lens_s: the lens plate runs into a mount");
assert(min(baffle_s) >= baffle_room[0] && max(baffle_s) <= baffle_room[1], str("baffle_s: a baffle runs into a mount, use ", baffle_room[0], " to ", baffle_room[1]));
assert(head_room + base_wall >= baffle_top + 1, "head_room: the lid touches the baffles");

echo(str("Optical axis ", fmt1(axis_z), " mm over the table, case ", fmt1(lid_top), " high, ", fmt1(2 * o_w), " wide along each arm. Outer faces: camera plate ", cam_out, ", slit plate ", fmt1(slit_out), " from the grating"));
echo(str("Mounts: 4x cage_post_mount, preset OptSys 50, each with its M4 x 10 cap screw from above and an M4 nut under the base (reach ", fmt1(10 - mount_floor - (base_t - nut_dep)), " in the nut)"));
echo(str("The inner mount of the camera arm slides from ", cam_slide[0], " to ", cam_slide[1], ", its nut in the track under the base"));
echo(str("Focus: the camera lens plate slides from ", fmt1(cam_room[0]), " to ", fmt1(cam_room[1]), ", the slit lens plate up to ", fmt1(slit_mounts[0] - mount_l / 2 - plate_t / 2 - 0.5),
         ". As set, the lens flanges are ", fmt1(sensor_s - cam_lens_s + lens_seat), " from the sensor and ", fmt1(slit_s - slit_lens_s + lens_seat), " from the slit"));
echo(str("Rods Ø", rod_d, ": 4x ", ceil(slit_out - slit_lens_s + plate_t / 2 + 12), " in the slit arm, 4x ", ceil(cam_out - cam_mounts[0] + mount_l / 2 + 1), " in the camera arm, flush with the outer faces"));

assert(lid_tip >= lid_nut_z + nut_dep, "base_t: the lid screws do not fill their nuts");
echo(str("Lid: ", len(LID_SCREWS), "x M4 x ", lid_screw_l, " cap screw from under the base into M4 nuts in the lid, ", fmt1(lid_nut_z - base_t), " of plastic under each nut"));
echo(str("Baffles: ", len(baffle_s), "x cage_baffle, standard 50mm, hung from the upper rods between ", fmt1(baffle_room[0]), " and ", fmt1(baffle_room[1]), " from the grating. Opening for f/", beam_f, ", at least ",
         fmt1(2 * max([for (s = baffle_s) beam(s)[0]])), " x ", fmt1(2 * max([for (s = baffle_s) beam(s)[1]]))));

// ---------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------
// point of an arm: side -1 slit, +1 camera
function P(side, s, o) = [side * (s * sin(ha) + o * cos(ha)), -s * cos(ha) + o * sin(ha)];
// arm frame: +X outward, +Y away from the grating (mirrored on the slit arm)
module arm(side) mirror([side < 0 ? 1 : 0, 0, 0]) rotate(ha - 180) mirror([1, 0, 0]) children();
// a cage plate in place: its +Z toward the grating
module cage_plate_at(side, s)
    translate([side * s * sin(ha), -s * cos(ha), axis_z])
        rotate([0, 0, side * ha + 180]) rotate([90, 0, 0]) translate([0, 0, -plate_t / 2]) children();

// Straight sides with rounded corners
cap_c = cam_out + end_out;
cap_s = slit_out + end_out;
head_x = 38; head_y = 42;                     // corners behind the grating
// inner corner: the inner side of the slit arm meets the end of the camera arm
function notch() = let(a = P(-1, 0, -o_w), u = [-sin(ha), -cos(ha)], b = P(1, cap_c, 0), v = [-cos(ha), -sin(ha)],
                       d = b - a, k = u[0] * v[1] - u[1] * v[0]) a + u * ((d[0] * v[1] - d[1] * v[0]) / k);
outline_pts = [P(1, cap_c, o_w), [head_x, head_y], [-head_x, head_y], P(-1, cap_s, o_w), P(-1, cap_s, -o_w), notch(), P(1, cap_c, -o_w)];
// a point of the wall: +X inward from its outer face
module on_wall(q) {
    a = outline_pts[q[0]]; d = outline_pts[(q[0] + 1) % len(outline_pts)] - a; l = norm(d);
    translate(a + d * ((q[1] < 0 ? l : 0) + q[1]) / l) rotate(atan2(d[1], d[0]) + 90) children();
}
module outline2d()
    offset(r = corner_r) offset(delta = -corner_r)          // outer corners
        offset(r = -20) offset(delta = 20) polygon(outline_pts);   // inner corner

// ---------------------------------------------------------------------
// Base
// ---------------------------------------------------------------------
// solid from the pocket of the plate out to the walls of the lid (cut to the outline there). The inner side of
// the camera arm has no wall beside it: there it is as thick as a wall
module end_block(side, s, d = 0) arm(side) {
    x0 = side < 0 ? -o_w - 1 : -plate_w / 2 - plate_fit - wall;
    translate([x0 - d, s - plate_t / 2 - end_out - d, base_t])
        cube([o_w + 1 - x0 + 2 * d, plate_t + 2 * (end_out + d), lid_top - base_t]);
}
// round-ended slot along the slide of the inner camera mount, d1 wide at the bottom and d2 at the top
module track(d1, d2, h) hull() for (s = [cam_slide[0] - track_end, cam_slide[1] + track_end])
    translate([0, s, 0]) cylinder(d1 = d1, d2 = d2, h = h);

// what a piece w wide and l long covers as the inner mount of the camera arm slides
module slide2d(w, l) translate([-w / 2, cam_slide[0] - l / 2]) square([w, cam_slide[1] - cam_slide[0] + l]);
module mount_plan2d(d) offset(r = min(d, 1)) offset(delta = d - min(d, 1)) square([mount_w, mount_l], center = true);

module base() difference() {
    union() {
        // floor, with a small bevel at the table
        translate([0, 0, 0.6]) linear_extrude(base_t - 0.6) outline2d();
        linear_extrude(0.7) offset(delta = -0.5) outline2d();
        // seat of the grating mount
        translate([0, 0, base_t - eps]) cylinder(d1 = 50, d2 = 46, h = boss_h);
        // rim inside the lid
        difference() {
            translate([0, 0, base_t - eps]) linear_extrude(rim_h) difference() {
                offset(delta = -wall - lid_fit) outline2d();
                offset(delta = -wall - lid_fit - rim_t) outline2d();
            }
            for (e = ENDS) end_block(e[0], e[1], lid_fit);
            for (q = LID_SCREWS) on_wall(q) translate([0, -lid_block[1] / 2 - lid_fit, base_t]) cube([lid_block[0] + lid_fit, lid_block[1] + 2 * lid_fit, 20]);
        }
        // borders of the mounts
        for (m = FIXED) arm(m[0]) translate([0, m[1], base_t - eps]) linear_extrude(border_h) mount_plan2d(mount_fit + border_t);
        // the sliding one has only a rail at each side
        arm(1) translate([0, 0, base_t - eps]) linear_extrude(border_h) difference() {
            slide2d(mount_w + 2 * (mount_fit + border_t), mount_l);
            slide2d(mount_w + 2 * mount_fit, mount_l + 1);
        }
        // sills: they close the case under the fixed plates, with a lip over their outer face
        for (e = ENDS) arm(e[0]) translate([0, e[1], base_t - eps]) {
            translate([-plate_w / 2, -plate_t / 2, 0]) cube([plate_w, plate_t, sill_h - 0.2]);
            translate([-plate_w / 2 + over + lid_fit, plate_t / 2 - 0.5, 0]) cube([plate_w - 2 * (over + lid_fit), 0.5 + end_out, sill_h - 0.2]);
            translate([-plate_w / 2 + over + lid_fit, plate_t / 2 + plate_fit, 0]) cube([plate_w - 2 * (over + lid_fit), end_out - plate_fit, sill_h + over]);
        }
    }
    // mounts: pocket inside the border, screw and nut from below
    for (m = FIXED) arm(m[0]) translate([0, m[1], 0]) {
        translate([0, 0, base_t]) linear_extrude(60) mount_plan2d(mount_fit);
        translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = 40);
        translate([0, 0, -1]) rotate(30) cylinder(d = nut_ac(nut_af(screw) + nut_fit_bed()), h = 1 + nut_dep, $fn = 6);
        translate([0, 0, nut_dep - eps]) bridge_layers(clearance_d(screw), layer_h) rotate(30) circle(d = nut_ac(nut_af(screw) + nut_fit_bed()), $fn = 6);
    }
    // sliding mount: track for its nut and a through slot for the screw. The track narrows
    // to the slot at 45 deg, so nothing hangs in print; the nut pulls against the two slopes and cannot turn.
    // The ends are round, and the nut meets the end of the track right at the ends of cam_slide
    arm(1) {
        translate([0, 0, -1]) track(track_w, track_w, 1 + nut_dep + eps);
        translate([0, 0, -eps]) track(track_w + 1, track_w, 0.5);    // way in, and room for the elephant's foot
        translate([0, 0, nut_dep]) track(track_w, clearance_d(screw), (track_w - clearance_d(screw)) / 2);
        translate([0, 0, nut_dep]) track(clearance_d(screw), clearance_d(screw), base_t);
    }
    // lid screws, heads inside the base
    for (q = LID_SCREWS) on_wall(q) translate([lid_nut_in, 0, 0]) cap_hole();
    // grating mount: pivot and two arc slots, screws from below with their heads inside the base
    translate([0, 0, base_t + boss_h - 1.6]) cylinder(d = 40.4, h = 10);
    cap_hole();
    for (a = [0, 180]) rotate(a) {
        arc_slot(14, 10, clearance_d(screw), -1, 20);
        arc_slot(14, 10, cap_head_d(screw) + 0.6, -1, 1 + head_k);
    }
}
// screw from below, its head inside the base
module cap_hole() {
    translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = 20);
    translate([0, 0, -1]) cylinder(d = cap_head_d(screw) + 0.6, h = 1 + head_k);
    translate([0, 0, head_k - eps]) bridge_layers(clearance_d(screw), layer_h) circle(d = cap_head_d(screw) + 0.6);
}
module arc_slot(r, da, d, z, h) for (i = [0:7]) hull() for (k = [i, i + 1])
    rotate(-da + 2 * da * k / 8) translate([r, 0, z]) cylinder(d = d, h = h, $fn = 24);

// ---------------------------------------------------------------------
// Lid
// ---------------------------------------------------------------------
// the outline inset by d, from z0 up to top, its upper edge chamfered by c at 45 deg in steps of one printed layer
module lid_solid(d, z0, top, c) {
    n = ceil(c / layer_h);
    translate([0, 0, z0]) linear_extrude(top - c - z0 + eps) offset(delta = -d) outline2d();
    for (i = [0:1:n - 1]) translate([0, 0, top - c + c * i / n]) linear_extrude(c / n + (i < n - 1 ? eps : 0))
        offset(delta = -d - c * (i + 0.5) / n) outline2d();
}
// Notch for the knob of the slit, open toward the outside: the knob stands so near the end of the lid that a
// closed hole leaves a 0.2 bridge there. It widens upward at 45 deg, so it has no flat floor to bridge in print
knob_z = axis_z + post_h + plate_fit + 1.2;     // where it starts to widen
module knob_notch() {
    module out() hull() for (y = [0, 30]) translate([0, y, 0]) children();
    knob_axis(0) out() cylinder(r = knob_r, h = lid_top + 1);
    knob_axis(knob_z) out() cylinder(r1 = knob_r, r2 = dish_r, h = dish_r - knob_r);
    knob_axis(knob_z + dish_r - knob_r - eps) out() cylinder(r = dish_r, h = lid_top);
}
// the lid around it, wall thick
module knob_wall() let(z0 = axis_z + post_h - over, t = wall * sqrt(2)) {
    knob_axis(z0) cylinder(r1 = knob_r + t - (knob_z - z0), r2 = dish_r + t, h = dish_r - knob_r + knob_z - z0);
    knob_axis(knob_z + dish_r - knob_r - eps) cylinder(r = dish_r + t, h = lid_top - knob_z);
}
// block on a wall for the nut of a lid screw: a 45 deg slope over it, so it prints without supports (the lid is printed roof down)
module nut_block() let(top = lid_tip + 3, d = lid_block[0])
    translate([0, lid_block[1] / 2, 0]) rotate([90, 0, 0]) linear_extrude(lid_block[1])
        polygon([[1, base_t], [d, base_t], [d, top], [1, top + d - 1]]);
// the nut goes in from inside the case, corner first
module nut_block_cut() translate([lid_nut_in, 0, 0]) {
    translate([0, 0, base_t - 1]) cylinder(d = clearance_d(screw), h = lid_tip + 1 - base_t + 1);
    translate([0, 0, lid_nut_z + nut_dep]) mirror([0, 0, 1])
        kin_nut_slot([0, 0], [1, 0], 0, nut_dep, nut_ac(nut_af(screw) + nut_fit()), clearance_d(screw), layer_h, 12);
}
module knob_axis(z) arm(-1) translate([0, slit_out - knob_back, z]) children();

module lid() difference() {
    union() {
        difference() {
            lid_solid(0, base_t, lid_top, roof_chamfer);
            lid_solid(wall, base_t - 1, roof_in, roof_c_in);
        }
        // ends around the fixed plates, one body with the walls; around the knob
        intersection() {
            union() {
                for (e = ENDS) end_block(e[0], e[1]);
                knob_wall();
            }
            lid_solid(0, base_t, lid_top, roof_chamfer);
        }
        for (q = LID_SCREWS) on_wall(q) nut_block();
    }
    for (q = LID_SCREWS) on_wall(q) nut_block_cut();
    for (e = ENDS) arm(e[0]) translate([0, e[1], 0]) {
        // the plate slides in from below
        translate([-plate_w / 2 - plate_fit, -plate_t / 2 - plate_fit, 0]) cube([plate_w + 2 * plate_fit, plate_t + 2 * plate_fit, axis_z + post_h + plate_fit]);
        // opening, open at the bottom, flared toward the outside
        translate([-plate_w / 2 + over, -30, 0]) cube([plate_w - 2 * over, 60, axis_z + post_h - over]);
        hull() {
            translate([-plate_w / 2 + over, plate_t / 2 + 0.8, base_t + sill_h + over]) cube([plate_w - 2 * over, eps, 2 * post_h - 2 * over]);
            translate([-plate_w / 2 + over - 3, plate_t / 2 + 3.8, base_t + sill_h + over - 3]) cube([plate_w - 2 * over + 6, eps, 2 * post_h - 2 * over + 6]);
        }
    }
    // mounts beside the fixed plates, with their borders
    for (m = FIXED) arm(m[0]) translate([0, m[1], 0]) linear_extrude(base_t + mount_top + 1) mount_plan2d(mount_fit + border_t + lid_fit);
    arm(1) linear_extrude(base_t + mount_top + 1) slide2d(mount_w + 2 * (mount_fit + border_t + lid_fit), mount_l + 1);
    // knob of the slit
    knob_notch();
}

// ---------------------------------------------------------------------
RODS = [for (q = [[-1, slit_lens_s - plate_t / 2 - 12, slit_out], [1, cam_mounts[0] - mount_l / 2 - 1, cam_out]], x = [-sx, sx], z = [-sx, sx]) [q[0], x, z, q[1], q[2]]];
module assembly() {
    color("SteelBlue") base();
    if (show_lid) color("SlateGray", 0.55) translate([0, 0, lid_lift]) lid();
    // ghosts: baffles (outline of cage_baffle), mounts (of cage_post_mount) and plates
    for (s = baffle_s) %arm(-1) translate([0, s + baffle_t / 2, axis_z]) rotate([90, 0, 0]) {
        translate([-plate_w / 2, sx + rod_d / 2, 0]) cube([plate_w, baffle_top - rod_d / 2, baffle_t]);
        linear_extrude(baffle_pt) difference() {
            translate([-baffle_hw, -post_h]) square([2 * baffle_hw, post_h + sx + rod_d / 2]);
            hull() for (m = [-1, 1]) translate([0, m * (beam(s)[1] - beam(s)[0])]) circle(beam(s)[0]);
        }
    }
    for (m = MOUNTS) %arm(m[0]) translate([-mount_w / 2, m[1] - mount_l / 2, base_t]) difference() {
        cube([mount_w, mount_l, mount_axis - sx - rod_d / 2 - 1]);
        translate([mount_w / 2, mount_l / 2, mount_floor]) cylinder(d = 12, h = 40);
    }
    for (q = [[-1, slit_ps], [-1, slit_lens_s], [1, cam_s], [1, cam_lens_s]])
        %cage_plate_at(q[0], q[1]) difference() {
            translate([-plate_w / 2, -post_h, 0]) cube([plate_w, 2 * post_h, plate_t]);
            translate([0, 0, -1]) cylinder(d = 42, h = 20);
            for (x = [-sx, sx], y = [-sx, sx]) translate([x, y, -1]) cylinder(d = rod_d + 0.3, h = 20, $fn = 24);
        }
    if (is_undef($viewer)) for (q = RODS) %arm(q[0]) translate([q[1], q[3], axis_z + q[2]]) rotate([-90, 0, 0]) cylinder(d = rod_d, h = q[4] - q[3], $fn = 24);
}

if (part == "base") base();
else if (part == "lid") translate([0, 0, lid_top]) rotate([180, 0, 0]) lid();
else if (part == "lid_in_place") lid();
else assembly();

// Hardware for the part viewer (lib/hardware.scad)
function P3(side, s, o, z) = concat(P(side, s, o), z);
function W3(q, z) = let(a = outline_pts[q[0]], d = outline_pts[(q[0] + 1) % len(outline_pts)] - a, u = d / norm(d))
    concat(a + u * ((q[1] < 0 ? norm(d) : 0) + q[1]) + [-u[1], u[0]] * lid_nut_in, z);
if (part == "assembly") viewer_hardware([
    for (m = MOUNTS) ["cap", 4, 10, P3(m[0], m[1], 0, base_t + mount_floor), [0, 0, -1]],
    for (m = MOUNTS) ["nut", 4, 0, P3(m[0], m[1], 0, nut_dep - nut_t(screw) / 2), [0, 0, 1]],
    for (q = LID_SCREWS) ["cap", 4, lid_screw_l, W3(q, head_k), [0, 0, 1]],
    if (show_lid) for (q = LID_SCREWS) ["nut", 4, 0, W3(q, lid_lift + lid_nut_z + nut_t(screw) / 2), [0, 0, 1]],
    for (q = RODS) ["rod", rod_d, q[4] - q[3], P3(q[0], q[3], q[1], axis_z + q[2]), P3(q[0], 1, 0, 0)]
]);
