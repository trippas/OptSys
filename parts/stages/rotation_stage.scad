// =====================================================================
//  OptSys - rotation stage (breadboard M6, post / post holder on top)
//
//  A table turning about a vertical axis on an AXK2542 needle thrust
//  bearing between two AS2542 washers (height and tilt), centred by a
//  608ZZ inside the thrust bearing's bore (outer ring in the base, inner
//  ring on a printed hub under the table). A spring on a screw from below
//  pushes the 608's inner ring up and so pulls the table onto the thrust
//  bearing. A split collar around the table carries a tangent arm: with
//  the collar clamped (the clutch) a spring holds the arm on the fine
//  screw in a tower of the base: that locks the table, and the screw
//  turns it +-5 deg. With the collar loose the table turns 360 deg.
//  Top: captive M6 nut at the centre, scale inlaid in a second colour
//  (single-line marks and digits). Base: 2 M6 slots for the breadboard.
//  Design note: docs/design/rotation_stage.md.
//
//  Printed in PETG. Base upright; table on its top face (the scale on the
//  bed, white inlay + black body); collar flat. The scale inlay is
//  optional (scale_marks): off, the table top is plain.
//  Coordinates: rotation axis +Z through the origin, base bottom at z = 0,
//  tangent arm toward +X, fine screw pushing toward +Y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), base:Base, base_index:Base - index inlay (2nd colour), table:Table, table_scale:Table - scale inlay (2nd colour), collar:Collar (clutch and tangent arm), coupon:Coupon - 608 seat and hub clearances]
// Cut the assembly in half (view)
section = false;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Bearings] */
// Centring bearing (in the base; the table's hub in its inner ring)
bearing = "608ZZ"; // [608ZZ:608ZZ - 8 x 22 x 7]
// Thrust bearing (needle cage + 2 washers)
thrust = "AXK2542"; // [AXK2542:AXK2542 + 2 x AS2542 - 25 x 42]
// Diametral clearance of the base bore on the 608's outer ring (coupon: 0.1)
bore_play = 0.1; // [-0.2:0.01:0.5]
// Diametral clearance of the hub in the 608's inner ring (coupon: 0.1)
hub_play = 0.1; // [-0.2:0.01:0.5]

/* [Preload spring] */
// Free length of the compression spring (cut to length)
spring_free_l = 8.5; // [3:0.5:30]
// Spring rate, N/mm (measure: force at 1 mm of compression)
spring_k = 18; // [1:0.5:100]
// Outside diameter of the spring
spring_od = 7.5; // [3:0.1:12]
// Preload: force of the spring on the thrust bearing at the nominal screw position (N)
preload = 30; // [5:1:100]

/* [Fine drive] */
// Radius of the arm contact (lever of the fine screw)
arm_r = 34; // [30:0.5:45]
// Fine range each side (deg)
fine_range = 5; // [2:0.5:10]
// Fine screw nuts apart, in pitches (as the kinematic mount: friction set by turning nut 2 by 60 deg)
nut_pitches = 12; // [6:1:24]
// Screw length taken by the thumbscrew knob
knob_l = 4; // [0:0.5:10]
// Spring pins (steel wire) diameter
pin_d = 1.5; // [0.8:0.1:2.5]
// Extension spring outside diameter
xspring_d = 5; // [2:0.5:6]

/* [Table and scale] */
// Table diameter (over the thrust bearing)
table_d = 50; // [46:1:70]
// Scale step (deg); longer marks every 2 steps, numbers every 30 deg
scale_step = 5; // [2:1:10]
// Scale inlay depth, in layers
scale_layers = 3; // [2:1:6]
// Width of the scale marks: one extrusion line (0.45 for a 0.4 nozzle) prints as a single line, not a closed loop
mark_w = 0.45; // [0.3:0.05:1.2]
// Scale marks and numbers on the table top (second colour inlay); off: plain top, one colour
scale_marks = true;

/* [Collar] */
// Collar height
collar_h = 8; // [6:0.5:14]
// Collar radial wall
collar_wall = 4; // [3:0.5:8]
// Diametral clearance of the collar on the table
collar_play = 0.3; // [0:0.05:1]

/* [Breadboard] */
// Radius of the 2 M6 slots, on the base diagonal (35: 50 mm apart on the 25 mm grid)
hole_r = 35; // [30:0.5:50]
// Slot travel each way along the diagonal
hole_slot = 1; // [0:0.5:3]
// Floor under the M6 heads
floor_t = 8; // [5:0.5:12]

/* [Fine geometry] */
// Thrust washer recess depth (base and table)
washer_recess = 0.8; // [0.3:0.1:0.95]
// Diametral clearance of the thrust washers in their recesses
washer_play = 0.4; // [0:0.05:1]
// Shoulder over the 608's outer ring: hole diameter (clears the inner ring and its shields)
shoulder_d = 15; // [12:0.5:20]
// Shoulder thickness (the preload pushes the outer ring against it)
shoulder_t = 1.6; // [1:0.16:4]
// Washer between the spring and the 608's inner ring (OD <= 12: M5 washer)
spring_washer_t = 1; // [0.5:0.1:2]
// Washer under the preload screw head (the spring's ID is about the head's diameter: M3 DIN 125, OD 7)
head_washer_t = 0.5; // [0:0.1:2]
// Room under the preload screw head when loose
head_margin = 0.5; // [0:0.1:3]
// Preload screw: hole above its nut, for tightening
preload_up = 1.5; // [0:0.5:4]
// Hole through the hub for the preload screw (M3 clearance)
hub_hole_d = 3.4; // [0:0.1:5]
// Lead-in chamfer of the bore and the hub
lead_c = 0.5; // [0:0.1:1.5]
// Minimum wall
wall = 1.2; // [0.8:0.1:3]
// Table top skin over the nuts
top_skin = 2.08; // [1.28:0.16:4.16]
// Edge chamfer
edge_chamfer = 0.2; // [0:0.1:1.5]
// Wall around the bearing bore in the coupon rings
coupon_wall = 3; // [1.5:0.1:6]
// Hub length beyond the bearing in the coupon (lead-in)
hub_extra = 1; // [0:0.5:5]
// Plate under the coupon (thickness)
coupon_plate_t = 1.6; // [0.8:0.16:4]
// Engraving depth of the coupon labels
engrave = 0.6; // [0.2:0.1:1.2]
// bore_play of each ring of the coupon
coupon_bore_plays = [0, 0.05, 0.1, 0.15];
// hub_play of each hub of the coupon
coupon_hub_plays = [0, 0.05, 0.1, 0.15];

/* [Quality] */
$fn = 144; // [48:8:256]
// Printed layer height (nut slots and inlays snap to it)
layer_h = 0.16; // [0.08:0.04:0.32]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
nut_z_fit = nut_z_fit(); // tested fit along a nut axis that prints along Z (lib/hardware.scad)
nut_fit = nut_fit(); // OptSys fit of the captive nuts (lib/hardware.scad)
eps = 0.01;
function to_layers(x) = ceil(x / layer_h - 1e-6) * layer_h;

// ---------- hardware ----------
b_od = bearing_od(bearing);  b_id = bearing_id(bearing);  b_w = bearing_w(bearing);
t_id = thrust_id(thrust);    t_od = thrust_od(thrust);
t_ct = thrust_cage_t(thrust); t_wt = thrust_washer_t(thrust);
af3 = nut_af("M3") + nut_fit;   ac3 = nut_ac(af3);
af6 = nut_af("M6") + nut_fit;   ac6 = nut_ac(af6);
tz3 = to_layers(nut_t("M3") + nut_z_fit);           // nut slots with the nut axis along Z
tz6 = to_layers(nut_t("M6") + nut_z_fit);
ty3 = nut_t("M3") + nut_fit;                         // nut slots with the nut axis horizontal
hk3 = cap_head_k("M3");
ball = ball_d("3/16in");
pitch3 = 0.5;

// ---------- stack (z) ----------
work    = spring_free_l - preload / spring_k;          // spring length at the nominal preload
z_608   = head_margin + hk3 + head_washer_t + work + spring_washer_t;  // 608 bottom
z_sh    = z_608 + b_w + shoulder_t;                    // shoulder top = inner collar top
z_f     = z_sh - 2.6;                                  // lower thrust washer seat (base)
z_bt    = z_f + washer_recess;                         // base top face
z_up    = z_f + 2 * t_wt + t_ct;                       // upper washer top = table seat
z_tb    = z_up - washer_recess;                        // table bottom face
// preload screw: head underside at the nominal preload to the M3 nut top, with the nut floor f
d0      = z_tb - (z_608 - spring_washer_t - work - head_washer_t) + tz3;
pl_len  = screw_len(d0 + 1 - 0.8);                     // the tip may stop 0.8 under the nut top
pl_floor = to_layers(max(1, pl_len - d0));
table_t = to_layers(to_layers(top_skin) + tz6 + wall + preload_up + tz3 + pl_floor);
z_top   = z_tb + table_t;
z_n3    = z_tb + pl_floor;                             // M3 preload nut slot bottom
z_n6    = z_top - to_layers(top_skin) - tz6;           // M6 nut slot bottom: the post stud stops here
r_tab   = table_d / 2;
r_ci    = (table_d + collar_play) / 2;                 // collar bore
r_co    = r_ci + collar_wall;                          // collar outside
base_r  = r_co + 0.8;
r_icol  = (t_id - washer_play) / 2;                    // base inner collar / table boss radius
r_wrec  = (t_od + washer_play) / 2;                    // washer recess radius
hub_bot = z_608 + 1;                                   // the hub stops 1 above the inner ring bottom: the spring washer must not touch it
scale_t = scale_layers * layer_h;

// ---------- fine drive (y) ----------
z_s     = z_bt + collar_h / 2;                         // fine screw and clamp screw axis
arm_w   = 8;
ball_out = 1.6;                                        // ball protrudes from the arm face
y_tip0  = -arm_w / 2 - ball_out;                       // screw tip at 0 deg
travel  = arm_r * tan(fine_range);
y_tf    = y_tip0 - travel - 1;                         // tower front face
y_n1    = y_tf - wall - ty3 / 2;
y_n2    = y_n1 - nut_pitches * pitch3;
y_tbk   = y_n2 - ty3 / 2 - wall;                       // tower back face
tw_w    = 10;                                          // tower width (X): nuts slide in from its outer face
nut_top = z_s + af3 / 2;                               // fine nut slots: flats on top and bottom
z_sp    = nut_top + 2 + xspring_d / 2 + 0.3;           // extension spring axis: its tunnel 2 above the nut slots
spring_wall = 2.5;                                      // arm wall around the spring channel
arm_top = z_sp + (xspring_d + 0.6) / 2 + spring_wall;
arm_x1  = arm_r + (xspring_d + 0.6) / 2 + spring_wall;   // arm outer face
y_pin_a = 1.5;                                         // pin in the arm
y_pin_t = (y_n1 + y_n2) / 2;                           // pin in the tower, between the two nut slots
pin_z0  = z_sp - (xspring_d + 0.6) / 2 - 1.5;          // blind pin holes from the top, 1.5 below the spring channel
pin_len = arm_top - pin_z0;                            // arm pin; the tower pin is z_top - pin_z0
fine_len_need = knob_l + 0.5 + (y_tf - y_tbk) + (y_tip0 + travel - y_tf);
fine_len = screw_len(fine_len_need);
// clamp (clutch) screw
slit = 2;                                              // closes by PI * collar_play to grip
lug_w = 7;
x_cl = -(r_co + 5.5);                                 // the clamp knob (Ø12) clears the collar ring and the base
clamp_wall = 2;                                         // clamp nut to the slit: carries the clamp force
y_cn = -(slit / 2 + clamp_wall + ty3 / 2);             // clamp nut centre
clamp_len = screw_len_fit(knob_l + lug_w + slit / 2 + (slit / 2 + clamp_wall + ty3), knob_l + 2 * lug_w + slit);
clamp_floor = collar_h / 2 - nut_slot_drop(nut_af("M3"), nut_fit);   // under the corner of the nut slot
lug_out = (nut_af("M3") + nut_fit) / 2 + 1.5;  // lug beyond the clamp screw: 1.5 outside the nut slot
// square plinth with the 2 M6 slots on its diagonal; index on the tower top, pointing at the axis
ear_a   = 45;
plinth_h = floor((z_s - 6 - 1.5) / layer_h) * layer_h;   // plinth top 1.5 under the Ø12 knobs of the fine and clutch screws
sq_half = (hole_r + hole_slot) / sqrt(2) + (cap_head_d("M6") + 1) / 2 + 3;   // 3 of wall outside the head pockets
idx_p   = [arm_r - tw_w / 2 + 2.5, y_tf - 2.5];         // index centre on the tower top
idx_a   = atan2(idx_p[1], idx_p[0]);
tab_a   = idx_a - 90;                                  // table nut slots turn with the scale
m6_len  = screw_len(floor_t + 8);                     // 8 of thread in the breadboard

// ---------- checks ----------
assert(work > 2, str("The spring works at ", work, ": lower preload or use a softer / longer spring (spring_k, spring_free_l)"));
assert(spring_od <= 10, "spring_od: the spring must sit on the washer under the 608's inner ring (OD 10)");
assert(r_icol - (b_od + bore_play) / 2 >= 1.0, str("The inner collar around the 608 is ", r_icol - (b_od + bore_play) / 2, " thick: needs 1.0 (lower bore_play or washer_play)"));
assert(shoulder_d < b_od - 2 && shoulder_d > b_id + 4, "shoulder_d: must cover the outer ring and clear the inner ring");
assert(hub_hole_d < b_id - hub_play - 2.4, "hub_hole_d: the hub wall around the preload screw is under 1.2");
assert(r_tab >= r_wrec + 2, str("table_d: at least ", 2 * (r_wrec + 2), " for the thrust washer recess"));
assert(norm([arm_r - tw_w / 2, y_tf]) >= r_co + 1, str("arm_r: the tower comes ", fmt2(norm([arm_r - tw_w / 2, y_tf]) - r_co), " from the collar (needs 1)"));
assert(hole_r - hole_slot - 5.5 >= r_tab, "hole_r: the M6 heads must clear the table");
assert(plinth_h - floor_t >= cap_head_k("M6"), str("floor_t: the M6 heads stand above the plinth (", fmt2(plinth_h), " high)"));
assert(coupon_plate_t >= shoulder_t, "coupon_plate_t: the plate must be at least the shoulder thickness");
assert(pl_len != undef && fine_len != undef && clamp_len != undef, "No stock screw length fits: change spring_free_l / preload (preload screw), fine_range / nut_pitches (fine screw) or knob_l (clutch)");
assert(arm_top <= z_top, "spring_wall / xspring_d: the arm rises above the table top");
assert(z_top - (z_sp + (xspring_d + 0.6) / 2) >= 2, "xspring_d: the tower needs 2 over the spring tunnel");
assert(slit >= PI * collar_play + 0.5, "collar_play: the collar slit cannot close enough to grip the table");
assert(clamp_floor >= 0.6, "collar_h: the clutch nut slot needs 0.6 of floor");
assert(hub_bot + 5 <= z_608 + b_w, "The hub engages the 608 by less than 5");

// ---------- shared cuts ----------
module bearing_bore_cut(play, h) {
    d = b_od + play;
    cylinder(d = d, h = h + eps);
    if (lead_c > 0) translate([0, 0, h - lead_c]) cylinder(d1 = d, d2 = d + 2 * lead_c + 2 * eps, h = lead_c + 2 * eps);
}
module hub(play, h) {
    d = b_id - play;
    difference() {
        union() {
            cylinder(d = d, h = h - lead_c);
            translate([0, 0, h - lead_c - eps]) cylinder(d1 = d, d2 = d - 2 * lead_c, h = lead_c + eps);
        }
        if (hub_hole_d > 0) translate([0, 0, -1]) cylinder(d = hub_hole_d, h = h + 2);
    }
}
// Nut with its axis along Z, slot open toward the angle a (radially out of the table)
module nut_slot_z(p, af, t, a) {
    translate(p) {
        rotate(a) cylinder(d = nut_ac(af), h = t, $fn = 6);   // corner first toward the closed end, flats along the channel
        rotate(a) translate([0, -af / 2, 0]) cube([60, af, t]);
    }
}
module chamfered_cyl(r, h, c = edge_chamfer) chamfered_extrude(h, c, chamfer_steps, eps) circle(r = r);

// ---------- base ----------
// Plan outlines; closing2d rounds the inside corners (no sharp re-entrant angles to print).
module tower2d() translate([arm_r - tw_w / 2, y_tbk]) square([tw_w, y_tf - y_tbk]);
module plinth2d() closing2d(3) union() {
    offset(r = 5) square(2 * (sq_half - 5), center = true);   // rounded corners
    tower2d();
}
// Fine screw nut: axis along Y, flats on top and bottom, slides in from the tower's outer (+X) face, corner first.
module nut_slot_side(c) translate(c) rotate([90, 0, 0]) linear_extrude(ty3, center = true) {
    circle(d = ac3, $fn = 6);
    translate([0, -af3 / 2]) square([20, af3]);
}
module base() {
    difference() {
        union() {
            chamfered_extrude(plinth_h, edge_chamfer, chamfer_steps, eps) plinth2d();
            chamfered_extrude(z_bt, edge_chamfer, chamfer_steps, eps) closing2d(3) union() { circle(r = base_r); tower2d(); }
            // inner collar around the 608, centres the thrust washers
            cylinder(r = r_icol, h = z_sh);
            // fine screw tower, up to the table top: it holds the screw nuts, the spring pin and the index
            chamfered_box([arm_r - tw_w / 2, y_tbk, 0], [arm_r + tw_w / 2, y_tf, z_top], edge_chamfer);
        }
        // 608 bore from below, shoulder, washer recess
        translate([0, 0, -1]) cylinder(d = b_od + bore_play + 2 * lead_c, h = 1 + lead_c);
        translate([0, 0, -eps]) cylinder(d = b_od + bore_play, h = z_608 + b_w + eps);
        translate([0, 0, z_608 + b_w - eps]) bridge_layers(shoulder_d, layer_h) circle(d = b_od + bore_play);
        translate([0, 0, z_608]) cylinder(d = shoulder_d, h = 50);
        translate([0, 0, z_f]) difference() { cylinder(r = r_wrec, h = 50); translate([0, 0, -1]) cylinder(r = r_icol, h = z_sh - z_f + 1 + eps); }
        // M6 slots and the pockets for their heads
        for (s = [0, 180]) rotate(ear_a + s) {
            hull() for (d = [-hole_slot, hole_slot]) translate([hole_r + d, 0, -1]) cylinder(d = clearance_d("M6"), h = 50);
            hull() for (d = [-hole_slot, hole_slot]) translate([hole_r + d, 0, floor_t]) cylinder(d = cap_head_d("M6") + 1, h = 50);
        }
        // fine screw and its nuts
        translate([arm_r, y_tbk - 1, z_s]) rotate([-90, 0, 0]) cylinder(d = clearance_d("M3"), h = y_tf - y_tbk + 2, $fn = 32);
        for (y = [y_n1, y_n2]) nut_slot_side([arm_r, y, z_s]);
        // spring tunnel from the front face past the pin; pin blind from the top, between the nut slots
        translate([arm_r - (xspring_d + 0.6) / 2, y_pin_t - xspring_d / 2 - 0.5, z_sp - (xspring_d + 0.6) / 2])
            cube([xspring_d + 0.6, y_tf - y_pin_t + xspring_d / 2 + 1.5, xspring_d + 0.6]);
        translate([arm_r, y_pin_t, pin_z0]) cylinder(d = pin_d + 0.2, h = 50, $fn = 24);
        // index inlay (second colour)
        translate([idx_p[0], idx_p[1], z_top - scale_t]) linear_extrude(1) rotate(idx_a) index_mark2d();
    }
}
module index_mark2d() polygon([[-1.8, 0], [1.4, -1.1], [1.4, 1.1]]);   // points at the axis
module base_index() translate([idx_p[0], idx_p[1], z_top - scale_t]) linear_extrude(scale_t) rotate(idx_a) index_mark2d();

// ---------- table ----------
// Scale, 0 toward the index post; clear of the M6 hole. Marks and digits are
// mark_w wide (one extrusion line) with num_gap of body between strokes.
mark_long = 2.8; mark_short = 1.8;            // every 2 steps / every step
num_gap = 0.6;                                // body between two strokes: one line of the first colour
num_w = 2 * mark_w + num_gap;                 // digit cell
num_h = 3 * mark_w + 2 * num_gap;
r_mark = r_tab - edge_chamfer - 0.3;          // outer end of the marks
r_num  = r_mark - mark_long - num_gap - num_h / 2;   // centre of the numbers
// Seven-segment digits from strokes: a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle
SEGS = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgecd", "abc", "abcdefg", "abcdfg"];
module seg(c) {
    w = mark_w; W = num_w; H = num_h; m = (H - w) / 2;
    if (c == "a") translate([0, H - w]) square([W, w]);
    if (c == "d") square([W, w]);
    if (c == "g") translate([0, m]) square([W, w]);
    if (c == "f") translate([0, m]) square([w, H - m]);
    if (c == "b") translate([W - w, m]) square([w, H - m]);
    if (c == "e") square([w, m + w]);
    if (c == "c") translate([W - w, 0]) square([w, m + w]);
}
module seg_number(n) {   // centred on the origin, reading along +X
    s = str(n); k = len(s);
    translate([-(k * num_w + (k - 1) * num_gap) / 2, -num_h / 2])
        for (i = [0 : k - 1]) translate([i * (num_w + num_gap), 0])
            for (c = SEGS[ord(s[i]) - ord("0")]) seg(c);
}
module scale2d() difference() {
    rotate(idx_a) {
        for (a = [0 : scale_step : 359.9]) {
            l = round(a / scale_step) % 2 == 0 ? mark_long : mark_short;
            rotate(a) translate([r_mark - l, -mark_w / 2]) square([l, mark_w]);
        }
        for (a = [0 : 30 : 330]) rotate(a) translate([r_num, 0]) rotate(-90) seg_number(a);
    }
    circle(d = clearance_d("M6") + 1.2);
}
module table_body() {
    difference() {
        union() {
            translate([0, 0, z_tb]) chamfered_cyl(r_tab, table_t);
            translate([0, 0, z_tb + eps]) mirror([0, 0, 1]) hub(hub_play, z_tb - hub_bot + eps);   // lead-in at its free (lower) end
        }
        // thrust washer recess (the boss inside centres the upper washer)
        translate([0, 0, z_tb - 1]) difference() { cylinder(r = r_wrec, h = 1 + washer_recess); cylinder(r = r_icol, h = 5); }
        // preload screw and its nut (slot toward 180 deg)
        translate([0, 0, z_tb - 1]) cylinder(d = hub_hole_d, h = pl_floor + tz3 + preload_up + 1, $fn = 32);
        translate([0, 0, z_n3]) nut_slot_z([0, 0, 0], af3, tz3, tab_a + 180);
        // the preload nut bears on the slot's lower face, a bridged roof as printed: two bridging layers around the screw hole
        translate([0, 0, z_n3 + eps]) mirror([0, 0, 1]) rotate(tab_a + 90) bridge_layers(hub_hole_d, layer_h) rotate(-tab_a - 90) projection() nut_slot_z([0, 0, 0], af3, 1, tab_a + 180);
        // M6 nut (slot toward 0 deg) and the post stud hole: the stud stops on the wall under the nut
        translate([0, 0, z_n6]) nut_slot_z([0, 0, 0], af6, tz6, tab_a);
        translate([0, 0, z_n6]) cylinder(d = clearance_d("M6"), h = 50);
        // scale inlay pocket (second colour)
        if (scale_marks) translate([0, 0, z_top - scale_t]) linear_extrude(1) scale2d();
    }
}
module table_scale() intersection() {
    translate([0, 0, z_top - scale_t]) linear_extrude(scale_t) scale2d();
    translate([0, 0, z_tb]) chamfered_cyl(r_tab, table_t);
}

// ---------- collar ----------
module collar() {
    difference() {
        union() {
            translate([0, 0, z_bt]) chamfered_extrude(collar_h, edge_chamfer, chamfer_steps, eps) difference() {
                closing2d(3) union() {   // rounded inside corners at the arm and the lugs
                    circle(r = r_co);
                    translate([r_ci + 1, -arm_w / 2]) square([arm_x1 - r_ci - 1, arm_w]);
                    translate([x_cl - lug_out, -lug_w - slit / 2]) square([-(r_ci + 1) - (x_cl - lug_out), 2 * lug_w + slit]);   // lugs from the ring out past the clamp nut
                }
                circle(r = r_ci);
            }
            // arm block over the collar, beside the table, carries the spring pin
            chamfered_box([r_tab + 2, -arm_w / 2, z_bt], [arm_x1, arm_w / 2, arm_top], edge_chamfer);
        }
        // slit and clamp screw
        translate([x_cl - 10, -slit / 2, z_bt - 1]) cube([(-r_ci + 1) - (x_cl - 10), slit, collar_h + 2]);   // slit through the lugs into the bore
        translate([x_cl, -lug_w - slit / 2 - 1, z_s]) rotate([-90, 0, 0]) cylinder(d = clearance_d("M3"), h = 2 * lug_w + slit + 2, $fn = 32);
        captive_nut_slot_v([x_cl, y_cn, z_s], "y", nut_af("M3"), nut_t("M3"), z_bt + collar_h, nut_fit);
        // ball pocket on the -Y face of the arm
        translate([arm_r, -arm_w / 2 - 1, z_s]) rotate([-90, 0, 0]) cylinder(d = ball + 0.1, h = ball - ball_out + 1, $fn = 32);
        // spring channel and pin
        translate([arm_r - (xspring_d + 0.6) / 2, -arm_w / 2 - 1, z_sp - (xspring_d + 0.6) / 2]) cube([xspring_d + 0.6, arm_w + 2, xspring_d + 0.6]);   // through the arm: no thin skin at its +Y face
        translate([arm_r, y_pin_a, pin_z0]) cylinder(d = pin_d + 0.2, h = 50, $fn = 24);
    }
}

// ---------- hardware (assembly view) ----------
module ring(ro, ri, h) difference() { cylinder(r = ro, h = h); translate([0, 0, -1]) cylinder(r = ri, h = h + 2); }
module hardware() {
    color("Silver") { translate([0, 0, z_f]) ring(t_od / 2, t_id / 2, t_wt); translate([0, 0, z_up - t_wt]) ring(t_od / 2, t_id / 2, t_wt); }
    color("Goldenrod") translate([0, 0, z_f + t_wt]) ring(t_od / 2 - 0.3, t_id / 2 + 0.3, t_ct);
    color("DimGray") translate([0, 0, z_608]) ring(b_od / 2, b_id / 2, b_w);
    color("Silver") {
        translate([0, 0, z_608 - spring_washer_t]) ring(5, 2.7, spring_washer_t);
        translate([0, 0, z_608 - spring_washer_t - work - head_washer_t]) ring(3.5, 1.7, head_washer_t);
        translate([0, 0, z_608 - spring_washer_t - work - head_washer_t - hk3]) cylinder(d = cap_head_d("M3"), h = hk3);
        translate([0, 0, z_608 - spring_washer_t - work - head_washer_t]) cylinder(d = 3, h = pl_len);
        translate([arm_r, y_tbk - 0.5, z_s]) rotate([-90, 0, 0]) cylinder(d = 3, h = y_tip0 - y_tbk + 0.5);
        translate([arm_r, y_tip0 + ball / 2, z_s]) sphere(d = ball, $fn = 32);
        translate([x_cl, lug_w + slit / 2 + 0.5, z_s]) rotate([90, 0, 0]) cylinder(d = 3, h = clamp_len - knob_l);
    }
    color("DarkOrange") translate([0, 0, z_608 - spring_washer_t - work]) ring(spring_od / 2, spring_od / 2 - 1, work);
    color("DarkOrange") hull() for (y = [y_pin_t, y_pin_a]) translate([arm_r, y, z_sp]) sphere(d = xspring_d, $fn = 16);
    color("WhiteSmoke") {
        translate([arm_r, y_tbk - 0.5, z_s]) rotate([90, 0, 0]) cylinder(d = 12, h = 7);
        translate([x_cl, lug_w + slit / 2 + 0.5, z_s]) rotate([-90, 0, 0]) cylinder(d = 12, h = 7);
    }
    color("Silver") for (s = [0, 180]) rotate(ear_a + s) translate([hole_r, 0, floor_t]) cylinder(d = cap_head_d("M6"), h = cap_head_k("M6"));
}

// ---------- coupon ----------
nb = len(coupon_bore_plays);
nh = len(coupon_hub_plays);
ring_od = b_od + max(coupon_bore_plays) + 2 * coupon_wall;
cpitch  = ring_od + 3;
ring_h  = shoulder_t + b_w;
c_hub_h = b_w + hub_extra;
y_hub   = ring_od / 2 + b_od / 2 + 2;
y_lab_b = -ring_od / 2 - 4;
y_lab_h = y_hub + b_od / 2 + 3;
plate_x = [-cpitch / 2, (max(nb, nh) - 0.5) * cpitch];
plate_y = [y_lab_b - 4, y_lab_h + 4];
function lbl(p) = str(round(p * 100) / 100);
module label(s) linear_extrude(engrave + 1) text(s, size = 3.5, halign = "center", valign = "center");
module coupon() {
    difference() {
        union() {
            chamfered_extrude(coupon_plate_t, 0.4, chamfer_steps, eps)
                translate([plate_x[0], plate_y[0]]) square([plate_x[1] - plate_x[0], plate_y[1] - plate_y[0]]);
            for (i = [0:nb - 1]) translate([i * cpitch, 0, 0]) chamfered_extrude(ring_h, 0.4, chamfer_steps, eps) circle(d = ring_od);
            for (i = [0:nh - 1]) translate([i * cpitch, y_hub, coupon_plate_t - eps]) hub(coupon_hub_plays[i], c_hub_h + eps);
        }
        for (i = [0:nb - 1]) translate([i * cpitch, 0, 0]) {
            translate([0, 0, shoulder_t]) bearing_bore_cut(coupon_bore_plays[i], b_w);
            translate([0, 0, -1]) cylinder(d = shoulder_d, h = ring_h + 2);
        }
        for (i = [0:nh - 1]) if (hub_hole_d > 0) translate([i * cpitch, y_hub, -1]) cylinder(d = hub_hole_d, h = 5);
        for (i = [0:nb - 1]) translate([i * cpitch, y_lab_b, coupon_plate_t - engrave]) label(lbl(coupon_bore_plays[i]));
        for (i = [0:nh - 1]) translate([i * cpitch, y_lab_h, coupon_plate_t - engrave]) label(lbl(coupon_hub_plays[i]));
    }
}

// ---------- console ----------
if (part == "coupon")
    echo(str("Rotation stage coupon: ", bearing, " seats, bore Ø", b_od, " + ", [for (p = coupon_bore_plays) lbl(p)],
             " (front row), hubs Ø", b_id, " - ", [for (p = coupon_hub_plays) lbl(p)], " (back row). Keep the bore_play that holds the outer ring",
             " without play and the hub_play that slides into the inner ring by hand without play"));
else {
    echo(str("Rotation stage: table Ø", table_d, ", height ", fmt2(z_top), " (base ", fmt2(z_bt), ", table ", fmt2(table_t), "), base ",
             fmt1(2 * sq_half), " square, plinth ", fmt2(plinth_h), " high. Fine drive: lever ", arm_r, ", +-", fine_range, " deg = +-", fmt2(travel),
             " mm, ", fmt2(pitch3 / arm_r * 180 / PI), " deg per turn"));
    echo(str("Hardware: ", bearing, "; ", thrust, " + 2 washers; preload M3 x ", pl_len, " cap screw from below + washer OD 7 x ", head_washer_t,
             " under its head + spring ", spring_free_l, " long (", fmt1(preload), " N at ", fmt2(work), ", ", fmt1(spring_k * pitch3),
             " N per turn of the screw) + washer OD <= 10 x ", spring_washer_t, " under the 608, nut in the table; fine M3 x ", fine_len,
             " cap screw in a ", knob_l, " mm knob + 2 M3 nuts ", nut_pitches * pitch3, " apart + 3/16 in ball (glued in the arm) + Ø", xspring_d,
             " extension spring, pins ", fmt2(y_pin_a - y_pin_t), " apart (cut it shorter by the preload, ~8) + pins Ø", pin_d, " x ", fmt1(pin_len), " (arm) and x ", fmt1(z_top - pin_z0), " (tower)",
             "; clutch M3 x ", clamp_len, " in a knob + M3 nut; top: M6 nut, post stud ", fmt2(z_top - z_n6),
             " from the top face to the wall under the nut + the post's thread depth; breadboard: 2 x M6 x ", m6_len));
}

// ---------- dimensions ----------
module dims() {
    note_block([str("Height ", fmt2(z_top), ", table Ø", table_d),
                str("Fine: ", fmt2(pitch3 / arm_r * 180 / PI), " deg/turn, +-", fine_range, " deg"),
                str("Preload ", fmt1(preload), " N (M3 x ", pl_len, ")")], [-sq_half - 6, -sq_half - 8], 3, 0);
    dim_vertical([-sq_half - 8, 0], z_top, fmt2(z_top), 3);
}

// ---------- output ----------
if (part == "coupon") {
    color("SteelBlue") render(convexity = 8) coupon();
} else if (part == "assembly") {
    half_section(section) {
        color([0.2, 0.2, 0.22]) render(convexity = 8) base();
        color("White") render() base_index();
        color([0.16, 0.16, 0.18]) render(convexity = 8) table_body();
        if (scale_marks) color("White") render(convexity = 8) table_scale();
        color("SteelBlue") render(convexity = 6) collar();
        hardware();
    }
    if (show_dims) %dims();
} else if (part == "base") render(convexity = 8) base();
else if (part == "base_index") base_index();
else if (part == "table") translate([0, 0, z_top]) rotate([180, 0, 0]) render(convexity = 8) table_body();
else if (part == "table_scale") {
    if (scale_marks) translate([0, 0, z_top]) rotate([180, 0, 0]) table_scale();
    else echo("Note: scale_marks is off: the table top is plain, there is no scale to print");
}
else if (part == "collar") translate([0, 0, -z_bt]) render(convexity = 6) collar();

// Hardware the assembly does not draw in full, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    ["cap", 3, pl_len, [0, 0, z_608 - spring_washer_t - work - head_washer_t], [0, 0, 1]],
    if (head_washer_t > 0) ["ring", 7, head_washer_t, [0, 0, z_608 - spring_washer_t - work - head_washer_t], [0, 0, 1], [3.4, "st"]],
    ["spring", spring_od, work, [0, 0, z_608 - spring_washer_t - work], [0, 0, 1], 1],
    ["kcap", 3, fine_len, [arm_r, y_tip0 - fine_len, z_s], [0, 1, 0], 12],
    ["kcap", 3, clamp_len, [x_cl, lug_w + slit / 2 + 0.5 + knob_l, z_s], [0, -1, 0], 12],
    ["spring", xspring_d, y_pin_a - y_pin_t, [arm_r, y_pin_t, z_sp], [0, 1, 0], 0.6],
    ["rod", pin_d, pin_len, [arm_r, y_pin_a, pin_z0], [0, 0, 1], "pin"],
    ["rod", pin_d, z_top - pin_z0, [arm_r, y_pin_t, pin_z0], [0, 0, 1], "pin"],
    for (s = [0, 180]) ["cap", 6, m6_len, [hole_r * cos(ear_a + s), hole_r * sin(ear_a + s), floor_t], [0, 0, -1]]
]);
