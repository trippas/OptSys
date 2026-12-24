// =====================================================================
//  OptSys - BS clamp (arm on a post that presses a beamsplitter cube)
//
//  An arm clamped on a post, with a screw at its end that presses a cube
//  down on its base. It complements the kinematic platform
//  (parts/stages/kinematic_platform.scad), which has no cube holder: the
//  post screws into the M4 nut of the platform's free corner, arm_l from
//  its centre.
//  Post clamp: the jaw clamp of the cross clamp (lib/rod_seats.scad), a
//  closed 100 deg V seat toward the arm and an M3 cap screw with a captive
//  nut beyond the bore. A relief slit behind the bore lets the jaws close.
//  Press screw: an M4 cap screw pressed in a printed thumbscrew knob, through one
//  captive nut near the bottom face: the reaction pushes the nut up against
//  the thick side of the arm. Pad: an M4 nut locked on the screw tip turns
//  in a slot of the pad, so the pad does not turn the cube; felt glued under
//  it. Hanging, the nut sinks in a recess and the pad cannot slide off.
//  Design note: docs/design/bs_clamp.md.
//
//  Arm printed on its bottom face (bore vertical), pad on its top face (felt
//  side up). No supports, single material (PETG-CF).
//  Coordinates: post axis Z through the origin, the arm toward +X, its
//  bottom face at z = 0.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view\, with ghost post and cube), plate:Arm and pad on the plate, arm:Arm, pad:Pad]
// Assembly cut by the plane through the post and the press screw: checks the nuts and the pad
section = "none"; // [none:No section, axis:Through the post and the press screw]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Arm] */
// Post axis to press screw. 32.5: from the corner nut of the kinematic platform (size 56) to its centre
arm_l = 32.5; // [16:0.5:100]
// Post or rod the arm clamps on
post_bore = "post10"; // [rod4:Ø4 rod, rod6:Ø6 rod, rod8:Ø8 rod, post10:Ø10 post, post12_7:Ø12.7 post (metric)]
// Arm thickness: the grip on the post
arm_h = 14; // [12:0.5:25]

/* [Press screw] */
// Length of the M4 cap screw in its thumbscrew knob (mode head): 25 is threaded up to the head; 30 gives more travel
press_screw_l = 25; // [20:5:40]
// Pad diameter
pad_d = 14; // [13:0.5:30]

/* [View] */
// Side of the ghost cube in the assembly, and for the post length in the console
cube_size = 25.4; // [10:0.1:60]

/* [Clamp] */
// Included angle of the V seat
rod_v_angle = 100; // [60:1:150]
// Width of the slit that closes
slit_w = 1.5; // [0.8:0.1:3]
// Wall beside the bore: thinner closes more easily, thicker stands more screw force
jaw_t = 4.4; // [3:0.1:7]

/* [Edges] */
// 45 deg chamfer of the edges (0 = none)
edge_chamfer = 0.2; // [0:0.1:1]
// 45 deg chamfer on both ends of the bore
bore_chamfer = 0.5; // [0:0.1:1.5]

/* [Quality] */
// Layer height: the nut slot and the pad land on it
layer_h = 0.16; // [0.08:0.01:0.32]
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
nut_fit = nut_fit();      // OptSys fit of the captive nuts (lib/hardware.scad)
nut_z_fit = nut_z_fit();  // the same along a nut axis that prints along Z
eps = 0.01;
wall = 1.2;
// post clamp (docs/design/bs_clamp.md has the jaw forces)
web = 2;                  // bore to where the arm starts to narrow
relief_w = 1;             // relief slit behind the bore, over the whole height
relief_l = 6;             // its length from the bore
// press screw
press = "M4";
tip_r = 8;                // round end of the arm, as the knob
press_skin = 2;           // arm under the press nut, at least
knob_d = 16;              // the M4 knob of parts/thumbscrews in mode head: the whole
knob_h = 7;               // screw comes out of it, and it needs no thread under the head
thread_full = 25;         // stock M4 cap screws are threaded up to the head to this length (ISO 4762)
thread_b = 20;            // thread of the longer ones, from the tip
// pad, from its top face (on the bed) up
pad_roof_t = 1.6;         // over the nut: carries only the pad's weight
pad_recess = 0.4;         // recess the nut sinks in when the pad hangs, at least
pad_floor_t = 2.4;        // under the screw tip: carries the force
tip_out = 0.7;            // screw tip past the locked nut: one turn
tip_room = 0.3;           // to slide the nut in
nut_turn = 0.5;           // the nut turns free in the pad (diametral)
felt_t = 2;               // felt glued under the pad (view)

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
function bore_d(k) =
    str(k) == "rod4" ? cage_rod_d("16mm") :
    str(k) == "rod6" ? cage_rod_d("30mm") :
    str(k) == "rod8" ? cage_rod_d("100mm") : post_d(k);
d_post = let(d = bore_d(post_bore)) assert(d != undef, str("post_bore: unknown key ", post_bore)) d;

hole_r = jaw_hole_r(d_post);
head_w = max(2 * tip_r, jaw_width(d_post, jaw_t));   // width of the clamp end
end_x = jaw_end_y(d_post);                    // post axis to the end face
total = end_x + arm_l + tip_r;
clamp_l = jaw_screw_l(d_post, head_w, layer_h);
clamp_r = jaw_screw_range(d_post, head_w, layer_h);

// press nut: axis along Z, slot from the round end
pn_ac = nut_ac(nut_af(press) + nut_fit);
pn_t = kin_layers(nut_t(press) + nut_z_fit, layer_h);
pn_z0 = kin_layers(press_skin, layer_h);
pn_roof = arm_h - pn_z0 - pn_t;               // arm over the nut: carries the force

// pad, heights in its print frame (top face on the bed)
pad_z1 = kin_layers(pad_roof_t, layer_h);                                   // bottom of the recess
pad_z2 = pad_z1 + kin_layers(pad_recess, layer_h);                          // floor of the side slot
pad_z3 = pad_z2 + kin_layers(nut_t(press) + tip_out + tip_room, layer_h);   // the screw tip bears here
pad_h = pad_z3 + kin_layers(pad_floor_t, layer_h);
pad_slot_w = nut_ac(nut_af(press)) + nut_turn;
tip_max = pad_z3 - pad_z2 - nut_t(press);     // most the tip can stand out of its nut

// travel of the press screw: the pad against the arm ... the knob against the arm
out = press_screw_l;                          // shank out of the knob
thread_l = press_screw_l <= thread_full ? press_screw_l : thread_b;
travel = min(out - arm_h, thread_l - pn_z0 - pn_t) - pad_z3;   // or the end of the thread in the nut
reach_min = pad_h + felt_t;                   // arm bottom face to the cube, screw all the way up
reach = reach_min + travel / 2;               // in the view: half way
z_cube = -reach;                              // top of the cube
z_tip = z_cube + felt_t + pad_h - pad_z3;
z_knob = z_tip + out;                         // underside of the knob
post_min = cube_size + reach_min + travel + arm_h;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
jaw_clamp_check(d_post, head_w, slit_w, layer_h);
nut_bore = arm_l - pn_ac / 2 - hole_r - relief_l;      // press nut slot to the relief slit
assert(nut_bore >= wall, str("arm_l is too short: the press nut comes too close to the post clamp; at least ", arm_l + wall - nut_bore));
assert(arm_l >= d_post / 2 + max(knob_d, pad_d) / 2 + 0.5, str("arm_l is too short: the knob or the pad meets the post; at least ",
       d_post / 2 + max(knob_d, pad_d) / 2 + 0.5));
assert(travel >= 3, str("Travel ", fmt1(travel), ", at least 3: raise press_screw_l or lower arm_h"));
assert((pad_d - pad_slot_w) / 2 >= 2, "pad_d is too small: under 2 of wall beside the nut slot");
assert(pn_roof >= 5, "arm_h is too small: under 5 of arm over the press nut");
assert(arm_h / 2 - nut_slot_drop(nut_af(jaw_screw())) >= wall, "arm_h is too small for the clamp nut");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("BS clamp: post Ø", d_post, " (", post_bore, "), arm ", fmt1(arm_l), " from the post to the press screw, ", fmt1(total), " x ",
         fmt1(head_w), " x ", fmt1(arm_h), ", V ", rod_v_angle, " deg, rod_play ", rod_play()));
echo(str("Screws: clamp M3 x ", clamp_l, " cap (", fmt1(clamp_r[0]), " to ", fmt1(clamp_r[1]), " fits) + nut; press M4 x ", press_screw_l,
         " cap in a Ø", knob_d, " x ", knob_h, " thumbscrew knob (mode head) + 2 nuts (arm, pad)"));
echo(str("Press screw: travel ", fmt1(travel), ", cube top ", fmt1(reach_min), " to ", fmt1(reach_min + travel), " below the arm (felt ", felt_t,
         "). Pad Ø", pad_d, " x ", fmt1(pad_h), ": lock its nut with the tip ", tip_out, " out (one turn; ", fmt2(tip_max), " at most)"));
echo(str("Post for a ", cube_size, " cube: at least ", ceil(post_min), " over the base"));

// ---------------------------------------------------------------------
// Arm
// ---------------------------------------------------------------------
module arm2d() {
    x_web = hole_r + web;
    translate([-end_x, -head_w / 2]) square([end_x + x_web, head_w]);
    hull() {
        translate([x_web - 0.02, -head_w / 2]) square([0.02, head_w]);
        translate([arm_l, 0]) circle(tip_r);
    }
}

module arm() difference() {
    render(convexity = 4) chamfered_extrude(arm_h, edge_chamfer, chamfer_steps, eps)
        offset(delta = edge_chamfer, chamfer = true) offset(delta = -edge_chamfer) arm2d();
    // the jaw clamp has its end face toward -Y: turned toward -X
    translate([0, 0, arm_h / 2]) rotate(-90)
        jaw_clamp_cut(d_post, head_w, arm_h, rod_v_angle, slit_w, bore_chamfer, layer_h);
    // relief slit behind the bore
    translate([0, 0, -1]) linear_extrude(arm_h + 2) hull() {
        circle(d = relief_w, $fn = 32);
        translate([hole_r + relief_l - relief_w / 2, 0]) circle(d = relief_w, $fn = 32);
    }
    // press screw and its nut
    translate([arm_l, 0, -1]) cylinder(d = clearance_d(press), h = arm_h + 2, $fn = 48);
    kin_nut_slot([arm_l, 0], [1, 0], pn_z0, pn_t, pn_ac, clearance_d(press), layer_h, tip_r + 2);
}

// ---------------------------------------------------------------------
// Pad, in its print frame: top face on the bed, the felt side up, the slot
// open toward +X
// ---------------------------------------------------------------------
module u_slot(w) hull() {
    circle(d = w);
    translate([pad_d, 0]) circle(d = w);
}
module pad() difference() {
    render(convexity = 4) chamfered_extrude(pad_h, edge_chamfer, chamfer_steps, eps) circle(d = pad_d);
    translate([0, 0, -1]) linear_extrude(pad_z2 + 1 + eps) u_slot(clearance_d(press));
    translate([0, 0, pad_z1]) cylinder(d = pad_slot_w, h = pad_z2 - pad_z1 + eps);
    translate([0, 0, pad_z2]) linear_extrude(pad_z3 - pad_z2) u_slot(pad_slot_w);
}

// ---------------------------------------------------------------------
// Ghosts (view only): head seat at the origin, shank toward -Z
// ---------------------------------------------------------------------
module cap_screw(s, l) {
    difference() {
        cylinder(d = cap_head_d(s), h = cap_head_k(s), $fn = 48);
        translate([0, 0, cap_head_k(s) - cap_head_t(s)]) cylinder(d = nut_ac(cap_head_key(s)), h = 5, $fn = 6);
    }
    translate([0, 0, -l]) cylinder(d = screw_d(s), h = l + eps, $fn = 32);
}
z_head = z_knob;                                  // under the head of the press screw
z_pad_nut = z_tip + tip_out + nut_t(press) / 2;
module knob() translate([0, 0, z_knob]) difference() {
    knurled_body(knob_d, knob_h, "straight", 1.6, 0.8);
    translate([0, 0, -1]) cylinder(d = cap_head_d(press) + 0.3, h = cap_head_k(press) + 1, $fn = 48);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only)
// ---------------------------------------------------------------------
dim_size = 2.5;
module dims() {
    z = arm_h + 0.5;
    y = head_w / 2 + 4;
    dim_linear([0, y], [arm_l, y], fmt1(arm_l), dim_size, z);
    dim_linear([-end_x, -y - 4], [arm_l + tip_r, -y - 4], fmt1(total), dim_size, z);
    translate([0, 0, -reach]) dim_vertical([arm_l + cube_size / 2 + 4, 0], reach, fmt1(reach), dim_size);
    note_block([str("BS clamp, post Ø", d_post, ", arm ", fmt1(arm_l)),
                str("Clamp M3 x ", clamp_l, ", press M4 x ", press_screw_l),
                str("Cube top ", fmt1(reach_min), " to ", fmt1(reach_min + travel), " below the arm"),
                str("Post for a ", cube_size, " cube: ", ceil(post_min), " or more")],
               [arm_l + tip_r + 6, y], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
module cut() {
    if (section == "axis") intersection() {
        children();
        translate([-100, 0, -200]) cube([300, 100, 400]);
    }
    else children();
}

module nut_ghost(s) cylinder(d = nut_ac(nut_af(s)), h = nut_t(s), center = true, $fn = 6);

module assembly() {
    color("SteelBlue") render(convexity = 6) cut() arm();
    color("DarkOrange") render(convexity = 6) cut() translate([arm_l, 0, z_tip + pad_z3]) rotate([180, 0, 0]) pad();
    color("DimGray") render(convexity = 6) cut() translate([arm_l, 0, 0]) knob();
    // the part viewer finds the nuts by itself
    if (is_undef($viewer)) {
        color("OliveDrab") render(convexity = 6) cut() translate([arm_l, 0, z_cube]) cylinder(d = pad_d, h = felt_t);
        // the press nut against its roof, the pad nut on the screw tip
        color("Gold") {
            translate([arm_l, 0, pn_z0 + pn_t - nut_t(press) / 2]) nut_ghost(press);
            translate([arm_l, 0, z_pad_nut]) nut_ghost(press);
        }
    }
    color("Silver") {
        translate([-jaw_screw_y(d_post), jaw_seat_x(head_w, layer_h), arm_h / 2]) rotate([-90, 0, 0]) cap_screw(jaw_screw(), clamp_l);
        translate([arm_l, 0, z_head]) cap_screw(press, press_screw_l);
    }
}

if (part == "arm") arm();
else if (part == "pad") pad();
else if (part == "plate") {
    arm();
    translate([arm_l + tip_r + pad_d / 2 + 5, 0, 0]) pad();
} else {
    if (show_dims) %dims();
    assembly();
    %translate([0, 0, z_cube - cube_size]) cylinder(d = d_post, h = post_min + 15);
    %translate([arm_l - cube_size / 2, -cube_size / 2, z_cube - cube_size]) cube(cube_size);
}

// Hardware the assembly does not draw, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    ["cap", screw_d(press), press_screw_l, [arm_l, 0, z_head], [0, 0, -1]],
    ["nut", screw_d(press), 0, [arm_l, 0, z_pad_nut], [0, 0, 1]]
]);
