// =====================================================================
//  OptSys - V clamp for cylinders on a post (post M4)
//
//  Holds a cylinder (laser pointer, laser diode module, a tube, a pen
//  light...) on a post, like Thorlabs VC1 / V-block clamps: a base with a
//  V and a clamp bar with an inverted V close on it with two screws, so
//  the cylinder touches four lines and centres itself in X. One print
//  covers a range of diameters (cyl_min ... cyl_max): the gap between
//  base and bar takes up the difference. Both V's are the OptSys 100 deg.
//  Clamp: two stock cap screws (OptSys thumbscrew knobs or plain heads)
//  down through the bar into captive nuts in the base. Post: captive M4
//  nut at the bottom, M4 set screw as the stud, the hole stopping at the
//  nut (as on the cage plates).
//  For Ø20 and Ø25 bars in a 30 mm cage use the small lens plate
//  (optic = cylinder) instead.
//  Design note: docs/design/v_clamp.md.
//
//  Both pieces printed standing on an end face (the V profile on the
//  bed), so the V flanks are vertical walls and the screw holes round.
//  Coordinates: cylinder axis +Z through the origin for a cylinder of
//  cyl_d (its centre moves with the diameter), post along -Y, the block
//  spans z = 0 ... block_l.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable pieces are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view\, with ghost cylinder and post), base:Base, bar:Clamp bar, both:Base and bar]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Cylinder] */
// Smallest cylinder the clamp holds (the base and the bar almost touch)
cyl_min = 10; // [3:0.5:60]
// Largest cylinder the clamp holds (it must still touch the V flanks)
cyl_max = 20; // [3:0.5:80]
// Cylinder shown in the assembly and used for the centre height in the echo
cyl_d = 15; // [3:0.5:80]

/* [Clamp] */
// Clamp screws (stock cap screws, with OptSys thumbscrew knobs or plain heads)
clamp_screw = "M4"; // [M3:M3, M4:M4]
// Fit of the nuts (clamp and post) in their slots: clearance added to across-flats, across-corners and thickness
nut_clearance = 0.2; // [0:0.05:0.5]

/* [Shape] */
// Block length along the cylinder
block_l = 20; // [10:1:80]
// Clamp bar thickness above its V apex
bar_t = 4; // [2.5:0.5:10]
// Edge chamfer (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Post] */
// Captive M4 nut at the bottom, for an M4 stud into a post
post_mount = true;
// Post hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
v_angle  = 100;                 // OptSys V (rod_v_angle)
gap_min  = 0.5;                 // base to bar at cyl_min
edge_keep = 0.8;                // contact line below the V edge (chamfer + margin)
apex_flat = 0.8;                // V apex truncated (relief, no sharp corner)
wall     = 1.2;
side_wall = 1.5;                // nut slot to the side face
nut_top  = 2;                   // clamp nut slot to the base top face (carries the pull)
cyl_gap  = 0.5;                 // cylinder at cyl_max to the clamp screws
post_nut = "M4";
post_nut_depth = 3.5;           // post nut centre above the base face
post_d   = 12.7;                // ghost post

// ---------------------------------------------------------------------
// Derived values (use frame; the V geometry is set by cyl_min / cyl_max)
// ---------------------------------------------------------------------
ha    = v_angle / 2;
k     = 1 / sin(ha);                                // apex to centre, per unit radius
ct    = k - sin(ha);                                // apex to contact line height, per unit radius
h     = k * cyl_min / 2 - gap_min / 2;              // V depth below each face
vhw   = h * tan(ha);                                // V half width at the face
gap   = function(d) k * d - 2 * h;                  // base face to bar face
hole_d = clearance_d(clamp_screw);
n_af  = nut_af(clamp_screw); n_t = nut_t(clamp_screw); n_ac = nut_ac(n_af);
xs    = max(vhw + hole_d / 2 + wall, cyl_max / 2 + cyl_gap + screw_d(clamp_screw) / 2);   // clamp screws at +-xs
nslot_w = n_ac + nut_clearance; nslot_t = n_t + nut_clearance;
W2    = xs + nslot_w / 2 + side_wall;               // half width of both pieces
p_af  = nut_af(post_nut); p_t = nut_t(post_nut);
pslot_t = p_t + nut_clearance;
below = post_mount ? post_nut_depth + pslot_t / 2 + 1.5 : 3;    // base under the V apex
// heights (y), use frame: cylinder of cyl_d centred at the origin
y_apex = -k * cyl_d / 2;                            // base V apex
y_face = y_apex + h;                                // base top face
y_bot  = y_apex - below;                            // base bottom face
base_h = y_face - y_bot;
y_bar  = y_face + gap(cyl_d);                       // bar bottom face (for cyl_d)
bar_h  = h + bar_t;
nut_y  = y_face - nut_top - nslot_t / 2;            // clamp nut centres (y)
// walls
wall_nut_v = let(d = y_face - (nut_y + nslot_t / 2)) (xs - nslot_w / 2) - (vhw - d * tan(ha)); // nut slot to V flank
wall_nut_floor = block_l / 2 - (n_af + nut_clearance) / 2;
// screws: head on the bar top, through the nut and 1 past it at cyl_max
screw_min = bar_h + gap(cyl_max) + nut_top + nslot_t + 1;
screw_l   = screw_len(screw_min);
stick_out = screw_l - (bar_h + gap(cyl_min) + base_h);          // below the base at cyl_min
post_stop = post_nut_depth + pslot_t / 2;                       // base face to the wall behind the nut
post_set  = floor((post_stop + 6) / 2) * 2;
centre = function(d) k * d / 2 + below;                         // cylinder axis above the post top

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(cyl_max > cyl_min, "cyl_max must be larger than cyl_min");
assert(ct * cyl_max / 2 <= h - edge_keep, str("cyl_max is too large for this V: it would touch the V edges. With cyl_min ", cyl_min,
       " the largest is ", fmt1(2 * (h - edge_keep) / ct), ": raise cyl_min or lower cyl_max"));
assert(h >= 2, "cyl_min is too small for a V clamp");
assert(wall_nut_v >= wall, str("The clamp nuts come too close to the V (wall ", fmt2(wall_nut_v), ")"));
assert(wall_nut_floor >= 0.8, str("block_l is too short for the ", clamp_screw, " nuts"));
assert(screw_l != undef, str("No stock ", clamp_screw, " screw of ", fmt1(screw_min), " or more: reduce cyl_max - cyl_min"));
assert(cyl_d >= cyl_min && cyl_d <= cyl_max, "cyl_d (the ghost cylinder) must be between cyl_min and cyl_max");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("V clamp: cylinders Ø", cyl_min, " ... Ø", cyl_max, " (V ", v_angle, " deg, ", fmt2(h), " deep, ", fmt1(2 * vhw), " wide); gap base-bar ",
         fmt1(gap(cyl_min)), " ... ", fmt1(gap(cyl_max)), "; cylinder axis ", fmt1(centre(cyl_min)), " ... ", fmt1(centre(cyl_max)),
         " above the post top (Ø", cyl_d, ": ", fmt1(centre(cyl_d)), ")"));
echo(str("Pieces ", fmt1(2 * W2), " wide x ", block_l, " long: base ", fmt1(base_h), " high, bar ", fmt1(bar_h), ". Clamp: 2x ", clamp_screw, " x ", screw_l,
         " cap screws (OptSys thumbscrew knobs or plain heads) at x = +-", fmt1(xs), ", captive nuts in the base",
         stick_out > 0 ? str(" (at Ø", cyl_min, " they stick ", fmt1(stick_out), " out under the base, beside the post)") : ""));
if (post_mount) echo(str("Post: M4 nut ", post_nut_depth, " mm above the base face, M4 x ", post_set, " set screw as the stud: it bottoms on the wall behind the nut (",
                         fmt1(post_stop), " from the face) and leaves ", fmt1(post_set - post_stop), " for the post"));
echo(str("Walls: clamp nut to V ", fmt2(wall_nut_v), ", clamp nut to top face ", nut_top, ", nut slot floor ", fmt2(wall_nut_floor)));

// ---------------------------------------------------------------------
// Profiles (2D, use frame X / Y) and pieces
// ---------------------------------------------------------------------
// V cut opening upward from the apex at y = 0, depth h (+1 above)
module v2d() {
    a = apex_flat / 2;
    polygon([[-a, 0], [a, 0], [a + (h + 1) * tan(ha), h + 1], [-a - (h + 1) * tan(ha), h + 1]]);
}

module base2d() {
    difference() {
        translate([-W2, y_bot]) square([2 * W2, base_h]);
        translate([0, y_apex]) v2d();
    }
}

module bar2d(y0) {
    difference() {
        translate([-W2, y0]) square([2 * W2, bar_h]);
        translate([0, y0 + h]) mirror([0, 1]) v2d();
    }
}

module base_piece() {
    difference() {
        render(convexity = 4) chamfered_extrude(block_l, edge_chamfer, chamfer_steps, eps) base2d();
        for (x = [-xs, xs]) {
            // clamp screw hole, through the base (long screws pass at small diameters)
            translate([x, y_bot - 1, block_l / 2]) rotate([-90, 0, 0]) cylinder(d = hole_d, h = base_h + 2, $fn = 48);
            captive_nut_slot_flat([x, nut_y, block_l / 2], "y", n_af, n_t, block_l, nut_clearance);
        }
        if (post_mount) {
            translate([0, y_bot - 1, block_l / 2]) rotate([-90, 0, 0]) cylinder(d = post_hole_d, h = post_nut_depth + 1, $fn = 48);
            captive_nut_slot_flat([0, y_bot + post_nut_depth, block_l / 2], "y", p_af, p_t, block_l, nut_clearance);
        }
    }
}

module bar_piece(y0) {
    difference() {
        render(convexity = 4) chamfered_extrude(block_l, edge_chamfer, chamfer_steps, eps) bar2d(y0);
        for (x = [-xs, xs]) translate([x, y0 - 1, block_l / 2]) rotate([-90, 0, 0]) cylinder(d = hole_d, h = bar_h + 2, $fn = 48);
    }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only), end view
// ---------------------------------------------------------------------
dim_size = 2.5;
module dims() {
    z = block_l + 1;
    xr = W2 + 4;
    dim_linear([xr, y_bot], [xr, 0], fmt1(centre(cyl_d)), dim_size, z);
    dim_linear([-W2, y_bot - 4], [W2, y_bot - 4], fmt1(2 * W2), dim_size, z);
    note_block([str("V clamp Ø", cyl_min, " ... Ø", cyl_max),
                str("Axis ", fmt1(centre(cyl_min)), " ... ", fmt1(centre(cyl_max)), " above the post"),
                str("2x ", clamp_screw, " x ", screw_l, " + nuts"),
                post_mount ? str("Post: M4 x ", post_set, " set screw") : "No post mount"],
               [xr + 4 * dim_size, 0], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "assembly") {
    if (show_dims) %dims();
    color("SteelBlue") base_piece();
    color("SlateGray") bar_piece(y_bar);
    %translate([0, 0, -20]) cylinder(d = cyl_d, h = block_l + 40);
    if (post_mount) %translate([0, y_bot, block_l / 2]) rotate([90, 0, 0]) cylinder(d = post_d, h = 30);
} else {
    if (part == "base" || part == "both") translate([0, -y_bot, 0]) base_piece();
    if (part == "bar" || part == "both") translate([part == "both" ? 2 * W2 + 5 : 0, 0, 0]) bar_piece(0);
}
