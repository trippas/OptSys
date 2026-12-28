// =====================================================================
//  OptSys - spectrometer case for two 50 mm cages (slit arm, camera arm)
//
//  A low base carries the two cages on four cage post mounts
//  (parts/cage_mounts/cage_post_mount.scad, preset "OptSys 50"). Each mount
//  drops inside a low border of the base; its own M4 screw, from above, goes
//  into a nut under the base. The lens plates slide on the rods to focus.
//  The lid is the wall and the roof. It sits around a low rim, and its ends
//  wrap the slit plate and the camera plate, which close the case.
//  Baffles stand in grooves of the base and are held by the lid.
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
part = "assembly"; // [assembly:Assembly (view), base:Base, lid:Lid, baffle:Baffle, lid_in_place:Lid in place (not for printing)]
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
slit_lens_s = 102; // [90:0.5:115]
// Grating to the middle of the camera arm lens plate (it slides on the rods)
cam_lens_s = 86; // [79:0.5:89]

/* [Cage post mounts] */
// Slit arm: grating to the middle of each mount
slit_mounts = [128, 177];
// Camera arm: grating to the middle of each mount
cam_mounts = [67.5, 101];
// Length of the mounts along the rods (length in cage_post_mount)
mount_l = 12; // [8:0.5:30]
// Height of the border around each mount: below its clamp screws
border_h = 2.4; // [1:0.2:2.6]
// Clearance of a mount inside its border, each side
mount_fit = 0.2; // [0.1:0.05:0.5]

/* [Base] */
// Floor thickness (the nuts go in from below)
base_t = 6.4; // [6:0.16:9]
// Height of the rim that goes inside the lid
rim_h = 4; // [3:0.5:8]

/* [Lid] */
// Wall and roof thickness
wall = 2.8; // [2:0.1:4]
// Radius of the vertical corners
corner_r = 12; // [4:1:14]
// Height of the rounded edge between the wall and the roof
crown_h = 5; // [2:0.5:12]
// Room between the top of the cage plates and the roof
head_room = 8; // [6:0.5:20]
// Clearance between the lid and the base, each side
lid_fit = 0.25; // [0.1:0.05:0.5]

/* [Baffles] */
// Grating to the baffle grooves of the slit arm
baffle_s = [143, 160];
// Thickness of the baffles
baffle_t = 2; // [1.2:0.1:3]
// Which baffle to print (0 = nearest to the lens)
baffle_n = 0; // [0:1:1]

/* [Quality] */
layer_h = 0.16; // [0.08:0.04:0.2]
$fn = 96; // [24:8:128]
// Steps of the rounded edge of the lid
crown_steps = 12; // [6:2:80]

/* [Hidden] */
eps = 0.01;
std = "50mm";
screw = "M4";
plate_w = 64;               // slit plate and lens plates with closed rod seats
plate_t = 10;
base_wall = 6.5;            // rod axis to the edge of the plates
mount_w = 62;               // cage_post_mount on 50 mm: width, axis over its base, height, floor under the screw head
mount_axis = 38;
mount_top = 14.4;
mount_floor = 4;
border_t = 2;
plate_fit = 0.2;            // lid around the fixed plates
slit_back = 7.39;           // slit plane to the outer face of its plate (slit_cage_plate_large)
knob_back = 4.2;            // knob axis to that same face
knob_hole = 14;             // the knob is Ø12
rim_t = 2;
over = 2.6;                 // lid ends and sills over the faces of the plates
end_out = 3;                // lid ends past the faces of a plate
crown_a = 52;               // end of the rounded edge of the lid, from vertical: it prints without supports
baffle_w = 42;              // between the rods
beam_f = 8;                 // slit arm at f/8, for the holes of the baffles
f_col = 105;
groove_d = 2;
boss_h = 3.04;              // seat of the grating mount: room for the screw heads under it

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
roof_in = axis_z + post_h + head_room;
lid_top = roof_in + wall;
cam_out = sensor_s - sensor_to_plate;         // outer face of the camera plate
slit_out = slit_s + slit_back;
cam_s   = cam_out - plate_t / 2;              // middle of the fixed plates
slit_ps = slit_out - plate_t / 2;
ha      = arm_angle / 2;
o_w     = mount_w / 2 + mount_fit + border_t + 1.6 + rim_t + lid_fit + wall;   // half width of the case along an arm
crown_R = crown_h / sin(crown_a);
crown_z = lid_top - crown_h;
baffle_h = roof_in - base_t + groove_d - 0.4;
ENDS   = [[-1, slit_ps], [1, cam_s]];
MOUNTS = [[-1, slit_mounts[0]], [-1, slit_mounts[1]], [1, cam_mounts[0]], [1, cam_mounts[1]]];
function lens_room(m) = [m[0] + mount_l / 2 + plate_t / 2 + 0.5, m[1] - mount_l / 2 - plate_t / 2 - 0.5];
cam_room = lens_room(cam_mounts);             // where the camera lens plate can go

assert(cam_mounts[1] + mount_l / 2 < cam_s - plate_t / 2, "cam_mounts: the outer mount runs into the camera plate");
assert(slit_mounts[1] + mount_l / 2 < slit_ps - plate_t / 2, "slit_mounts: the outer mount runs into the slit plate");
assert(cam_lens_s >= cam_room[0] && cam_lens_s <= cam_room[1], "cam_lens_s: the lens plate runs into a mount");
assert(slit_lens_s <= slit_mounts[0] - mount_l / 2 - plate_t / 2 - 0.5, "slit_lens_s: the lens plate runs into a mount");

echo(str("Optical axis ", fmt1(axis_z), " mm over the table, case ", fmt1(lid_top), " high, ", fmt1(2 * o_w), " wide along each arm. Outer faces: camera plate ", cam_out, ", slit plate ", fmt1(slit_out), " from the grating"));
echo(str("Mounts: 4x cage_post_mount, preset OptSys 50, each with its M4 x 10 cap screw from above and an M4 nut under the base (reach ", fmt1(10 - mount_floor - (base_t - nut_dep)), " in the nut)"));
echo(str("Focus: the camera lens plate slides from ", fmt1(cam_room[0]), " to ", fmt1(cam_room[1]), ", the slit lens plate up to ", fmt1(slit_mounts[0] - mount_l / 2 - plate_t / 2 - 0.5)));
echo(str("Rods Ø", rod_d, ": 4x ", ceil(slit_out - slit_lens_s + plate_t / 2 + 12), " in the slit arm, 4x ", ceil(cam_out - cam_mounts[0] + mount_l / 2 + 1), " in the camera arm, flush with the outer faces"));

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
module outline2d()
    offset(r = corner_r) offset(delta = -corner_r)          // outer corners
        offset(r = -20) offset(delta = 20) polygon(outline_pts);   // inner corner

// ---------------------------------------------------------------------
// Base
// ---------------------------------------------------------------------
module end_block(side, s, d = 0) arm(side)
    translate([-plate_w / 2 - plate_fit - wall - d, s - plate_t / 2 - end_out - d, base_t])
        cube([plate_w + 2 * (plate_fit + wall + d), plate_t + 2 * (end_out + d), lid_top - base_t]);
module groove(s) arm(-1) translate([-baffle_w / 2 - 0.2, s - baffle_t / 2 - 0.15, 0]) cube([baffle_w + 0.4, baffle_t + 0.3, roof_in]);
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
        }
        // borders of the mounts
        for (m = MOUNTS) arm(m[0]) translate([0, m[1], base_t - eps]) linear_extrude(border_h) mount_plan2d(mount_fit + border_t);
        // sills: they close the case under the fixed plates, with a lip over their outer face
        for (e = ENDS) arm(e[0]) translate([0, e[1], base_t - eps]) {
            translate([-plate_w / 2, -plate_t / 2, 0]) cube([plate_w, plate_t, sill_h - 0.2]);
            translate([-plate_w / 2 + over + lid_fit, plate_t / 2 - 0.5, 0]) cube([plate_w - 2 * (over + lid_fit), 0.5 + end_out, sill_h - 0.2]);
            translate([-plate_w / 2 + over + lid_fit, plate_t / 2 + plate_fit, 0]) cube([plate_w - 2 * (over + lid_fit), end_out - plate_fit, sill_h + over]);
        }
    }
    // mounts: pocket inside the border, screw and nut from below
    for (m = MOUNTS) arm(m[0]) translate([0, m[1], 0]) {
        translate([0, 0, base_t]) linear_extrude(60) mount_plan2d(mount_fit);
        translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = 40);
        translate([0, 0, -1]) rotate(30) cylinder(d = nut_ac(nut_af(screw) + nut_fit_bed()), h = 1 + nut_dep, $fn = 6);
        translate([0, 0, nut_dep - eps]) bridge_layers(clearance_d(screw), layer_h) rotate(30) circle(d = nut_ac(nut_af(screw) + nut_fit_bed()), $fn = 6);
    }
    // baffle grooves
    for (s = baffle_s) translate([0, 0, base_t - groove_d]) groove(s);
    // grating mount: pivot and two arc slots, screws from below with their heads inside the base
    translate([0, 0, base_t + boss_h - 1.6]) cylinder(d = 40.4, h = 10);
    translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = 20);
    translate([0, 0, -1]) cylinder(d = cap_head_d(screw) + 0.6, h = 1 + head_k);
    translate([0, 0, head_k - eps]) bridge_layers(clearance_d(screw), layer_h) circle(d = cap_head_d(screw) + 0.6);
    for (a = [0, 180]) rotate(a) {
        arc_slot(14, 10, clearance_d(screw), -1, 20);
        arc_slot(14, 10, cap_head_d(screw) + 0.6, -1, 1 + head_k);
    }
}
module arc_slot(r, da, d, z, h) for (i = [0:7]) hull() for (k = [i, i + 1])
    rotate(-da + 2 * da * k / 8) translate([r, 0, z]) cylinder(d = d, h = h, $fn = 24);

// ---------------------------------------------------------------------
// Lid
// ---------------------------------------------------------------------
// solid with a rounded upper edge: r = radius of the edge around the height crown_z
module crown(d, z0, top, r) {
    translate([0, 0, z0]) linear_extrude(crown_z - z0 + eps) offset(delta = -d) outline2d();
    am = asin((top - crown_z) / r);
    for (i = [0:crown_steps - 1]) {
        a0 = am * i / crown_steps; a1 = am * (i + 1) / crown_steps;
        translate([0, 0, crown_z + r * sin(a0)]) linear_extrude(r * (sin(a1) - sin(a0)) + (i < crown_steps - 1 ? eps : 0))
            offset(delta = -d - r * (1 - cos((a0 + a1) / 2))) outline2d();
    }
}
dish_r = 13;
dish_z = axis_z + post_h + plate_fit + 2;       // floor of the finger dish around the knob
module knob_axis(z) arm(-1) translate([0, slit_out - knob_back, z]) children();

module lid() difference() {
    union() {
        difference() {
            crown(0, base_t, lid_top, crown_R);
            crown(wall, base_t - 1, roof_in, crown_R - wall);
        }
        // ends around the fixed plates, dish for the knob, ribs that hold the baffles
        intersection() {
            union() {
                for (e = ENDS) end_block(e[0], e[1]);
                knob_axis(axis_z) cylinder(r1 = dish_r - 6, r2 = dish_r + wall, h = lid_top - axis_z);
                for (s = baffle_s) arm(-1) translate([-baffle_w / 2 - 2, s - baffle_t / 2 - 2, roof_in - 3]) cube([baffle_w + 4, baffle_t + 4, 4]);
            }
            crown(0, base_t, lid_top, crown_R);
        }
    }
    for (e = ENDS) arm(e[0]) translate([0, e[1], 0]) {
        // the plate slides in from below
        translate([-plate_w / 2 - plate_fit, -plate_t / 2 - plate_fit, 0]) cube([plate_w + 2 * plate_fit, plate_t + 2 * plate_fit, axis_z + post_h + plate_fit]);
        // opening, open at the bottom, flared toward the outside
        translate([-plate_w / 2 + over, -30, 0]) cube([plate_w - 2 * over, 60, axis_z + post_h - over]);
        hull() {
            translate([-plate_w / 2 + over, plate_t / 2 + 0.8, base_t + sill_h + over]) cube([plate_w - 2 * over, eps, 2 * post_h - 2 * over]);
            translate([-plate_w / 2 + over - 3, plate_t / 2 + 3.8, base_t + sill_h + over]) cube([plate_w - 2 * over + 6, eps, 2 * post_h - 2 * over + 3]);
        }
    }
    // mounts beside the fixed plates, with their borders
    for (m = MOUNTS) arm(m[0]) translate([0, m[1], 0]) linear_extrude(base_t + mount_top + 1) mount_plan2d(mount_fit + border_t + lid_fit);
    // knob of the slit
    knob_axis(0) cylinder(d = knob_hole, h = 200);
    knob_axis(dish_z) cylinder(r1 = dish_r - 3, r2 = dish_r, h = 6);
    knob_axis(dish_z + 6 - eps) cylinder(r = dish_r, h = 60);
    // baffles
    for (s = baffle_s) groove(s);
}

// ---------------------------------------------------------------------
// Baffle: the hole follows the beam from the slit to the lens
// ---------------------------------------------------------------------
module baffle(n) {
    r = (slit_s - baffle_s[n]) / (2 * beam_f) + 1.5;            // the slit is at the focus: a cone of f/8
    h = 5 * (1 - (slit_s - baffle_s[n]) / f_col) + 0.5;         // half height of the 10 mm slit on its way to the lens
    linear_extrude(baffle_t) difference() {
        translate([-baffle_w / 2, 0]) square([baffle_w, baffle_h]);
        translate([0, axis_z - base_t + groove_d]) hull() for (m = [-1, 1]) translate([0, m * h]) circle(r = r);
    }
}

// ---------------------------------------------------------------------
RODS = [for (q = [[-1, slit_lens_s - plate_t / 2 - 12, slit_out], [1, cam_mounts[0] - mount_l / 2 - 1, cam_out]], x = [-sx, sx], z = [-sx, sx]) [q[0], x, z, q[1], q[2]]];
module baffles() for (n = [0:len(baffle_s) - 1]) arm(-1) translate([0, baffle_s[n] + baffle_t / 2, base_t - groove_d]) rotate([90, 0, 0]) baffle(n);
module assembly() {
    color("SteelBlue") base();
    color("DarkOrange") baffles();
    if (show_lid) color("SlateGray", 0.55) translate([0, 0, lid_lift]) lid();
    // ghosts: mounts (their outline: the part is cage_post_mount) and plates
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
else if (part == "baffle") baffle(baffle_n);
else if (part == "lid_in_place") lid();
else assembly();

// Hardware for the part viewer (lib/hardware.scad)
function P3(side, s, o, z) = concat(P(side, s, o), z);
if (part == "assembly") viewer_hardware([
    for (m = MOUNTS) ["cap", 4, 10, P3(m[0], m[1], 0, base_t + mount_floor), [0, 0, -1]],
    for (m = MOUNTS) ["nut", 4, 0, P3(m[0], m[1], 0, nut_dep - nut_t(screw) / 2), [0, 0, 1]],
    for (q = RODS) ["rod", rod_d, q[4] - q[3], P3(q[0], q[3], q[1], axis_z + q[2]), P3(q[0], 1, 0, 0)]
]);
