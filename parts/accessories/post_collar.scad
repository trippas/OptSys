// =====================================================================
//  OptSys - post collar (posts Ø10, Ø12.7, any Ø)
//
//  Split ring clamped on a post (Thorlabs R2 / Newport style), so the post
//  always goes back into its post holder at the same height: the collar
//  rests on the top of the holder. One tangential screw across the slit,
//  a stock socket head cap screw with its head sunk flush in a seat, and a
//  captive nut on the other side: it squeezes the ring round the post
//  without marking it.
//  Design note: docs/design/post_collar.md.
//
//  Printed flat on its bottom face (the face that rests on the holder),
//  single material.
//  Coordinates: post axis +Z through the origin, bottom face at z = 0,
//  the slit and the screw lug toward +Y, the screw along X.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the collar is in its print orientation in both)
part = "assembly"; // [assembly:Assembly (view\, with ghost post and screw), collar:Collar]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Post] */
// Post diameter (the owner's posts Ø10; metric optical posts Ø12.7)
post_d = 10; // [3:0.1:30]
// Diametral clearance of the bore: the screw closes it
bore_clearance = 0.3; // [0:0.05:1]

/* [Clamp] */
// Clamp screw (a stock socket head cap screw, head flush in its seat)
clamp_screw = "M4"; // [M3:M3, M4:M4]
// Slit width (the screw closes it by about pi x bore_clearance)
slit_w = 1.5; // [0.8:0.1:3]
// Fit of the clamp nut in its corner-down slot: clearance added to across-flats and thickness
nut_clearance = 0.2; // [0:0.05:0.5]

/* [Shape] */
// Collar height (the screw axis rises above mid-height if the nut slot needs it: 2 of floor under its corner)
collar_h = 12; // [8:0.5:20]
// Ring wall around the bore
ring_wall = 4; // [2:0.5:10]
// Edge chamfer of the top and bottom faces, bore included (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
bore_wall = 1.5;                        // screw hole to the bore
nut_in    = 2;                          // slit face to the nut slot (the nut is pulled against it)
nut_out   = 3.5;                        // nut slot to the outer face and to the lug end (OptSys: nut 3.5 from the edge)
nut_wall  = 2.5;                        // nut slot to the bore
nut_floor_min = 2;                      // under the corner of the nut slot
head_wall = 2;                          // slit face to the head seat (the head bears on it)
lug_r     = 2;                          // rounded outer corners of the lug
hole_d   = clearance_d(clamp_screw);
n_af     = nut_af(clamp_screw);
n_t      = nut_t(clamp_screw);
n_ac     = nut_ac(n_af);
head_d   = cap_head_d(clamp_screw);
head_k   = cap_head_k(clamp_screw);

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
r_in   = (post_d + bore_clearance) / 2;
r_out  = r_in + ring_wall;
// nut slot: corner down (the nut drops in from the top face and wedges in the V
// of its two lower faces), as wide as the flats along Y
slot_w  = n_af + nut_clearance;                         // nut slot extent along Y
slot_ac = nut_ac(slot_w);                               // nut slot extent along Z (corner to corner)
zs     = max(collar_h / 2, nut_floor_min + slot_ac / 2); // screw axis (z)
slot_d = n_t + nut_clearance;                           // nut slot extent along X
nx0    = slit_w / 2 + nut_in;                           // nut slot, slit side
nx1    = nx0 + slot_d;                                  // nut slot, outer side
// screw axis (y): the hole keeps bore_wall to the bore, and the nut slot corner
// nearest the axis (nx0, ys - slot_w / 2) keeps nut_wall to it
ys     = max(r_in + bore_wall + hole_d / 2,
             slot_w / 2 + sqrt(max(0, pow(r_in + nut_wall, 2) - nx0 * nx0)));
hx     = slit_w / 2 + head_wall;                        // head seat floor at x = -hx
cb_r   = (head_d + 1) / 2;                              // head seat (counterbore), head diameter + 1
lug_x0 = -(hx + head_k);                                // lug face on the head side: the head sits flush
lug_x1 = nx1 + nut_out;                                 // lug face on the nut side
lug_y  = ys + slot_w / 2 + nut_out;                     // lug outer face
nut_floor = zs - slot_ac / 2;                           // under the corner of the nut slot
wall_nut_bore = norm([nx0, ys - slot_w / 2]) - r_in;    // nut slot corner to the bore
wall_cb_face  = min(zs, collar_h - zs) - cb_r;         // head seat to the top or bottom face
wall_cb_end   = lug_y - ys - cb_r;                      // head seat to the lug end
wall_cb_bore  = norm([hx, ys - cb_r]) - r_in;           // head seat edge to the bore
close_gap = slit_w - PI * bore_clearance;               // slit left when the bore closes on the post
// screw: from under the head through the nut and 0.5 past it; no longer than the lug once the
// slit has closed on the post (slit_w - close_gap)
screw_min = hx + nx1 + 0.5;
screw_max = hx + lug_x1 - (slit_w - close_gap);
screw_l   = screw_len_fit(screw_min, screw_max);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(wall_cb_face >= 1.5, str("The head seat comes ", fmt2(wall_cb_face), " from the top face: increase collar_h (or use M3)"));
assert(lug_y > r_out, "The lug does not reach out of the ring: increase ring_wall");
assert(close_gap >= 0.3, str("The slit closes before the bore grips the post (", fmt2(close_gap), " left): increase slit_w or reduce bore_clearance"));
assert(screw_l != undef, str("No stock ", clamp_screw, " length between ", fmt1(screw_min), " and ", fmt1(screw_max), ": change the screw size"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("Post collar: bore Ø", fmt2(2 * r_in), " for a Ø", post_d, " post, Ø", fmt1(2 * r_out), " x ", collar_h,
         "; lug ", fmt1(lug_x1 - lug_x0), " wide (", fmt1(-lug_x0), " head side, ", fmt1(lug_x1), " nut side), reaching ", fmt1(lug_y), " from the axis"));
echo(str("Clamp: ", clamp_screw, " x ", screw_l, " socket head cap screw across the ", slit_w,
         " slit, ", fmt1(ys), " from the axis, head flush in a Ø", fmt1(2 * cb_r), " x ", head_k, " seat, captive ", clamp_screw,
         " nut (drops in from the top face, corner down); slit left when closed on the post ", fmt2(close_gap)));
echo(str("Nut slot walls: outer face ", nut_out, ", lug end ", nut_out, ", bore ", fmt2(wall_nut_bore), ", slit ", nut_in, ", floor ", fmt2(nut_floor)));
echo(str("Head seat walls: slit ", head_wall, ", top or bottom face ", fmt2(wall_cb_face), ", lug end ", fmt2(wall_cb_end), ", bore ", fmt2(wall_cb_bore)));

// ---------------------------------------------------------------------
// Collar (print frame = use frame)
// ---------------------------------------------------------------------
module footprint2d() {
    difference() {
        union() {
            circle(r = r_out);
            hull() {
                translate([lug_x0, 0]) square([lug_x1 - lug_x0, eps]);
                for (x = [lug_x0 + lug_r, lug_x1 - lug_r]) translate([x, lug_y - lug_r]) circle(r = lug_r, $fn = 32);
            }
        }
        circle(r = r_in);
    }
}

module post_collar() {
    difference() {
        render(convexity = 4) chamfered_extrude(collar_h, edge_chamfer, chamfer_steps, eps) footprint2d();
        // slit, from the bore out through the lug
        translate([-slit_w / 2, 0, -1]) cube([slit_w, lug_y + 1, collar_h + 2]);
        // clamp screw hole, through the lug along X (round: horizontal hole)
        translate([lug_x0 - 1, ys, zs]) rotate([0, 90, 0]) cylinder(d = hole_d, h = lug_x1 - lug_x0 + 2, $fn = 48);
        // head seat, from the head-side face down to -hx; carried out past the ring so the key gets in
        translate([-r_out - 1, ys, zs]) rotate([0, 90, 0]) cylinder(r = cb_r, h = r_out + 1 - hx, $fn = 48);
        // captive nut, dropped in from the top face corner down: it wedges in the V
        // at the bottom of the slot, which is as wide as its flats
        translate([nx0, ys, zs]) rotate([0, 90, 0]) linear_extrude(slot_d) kin_nut_slot2d(slot_ac, 180, collar_h);
    }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only), top view
// ---------------------------------------------------------------------
dim_size = 2.5;
module dims() {
    z = collar_h + 1;
    dim_linear([-r_out, -r_out - 4], [r_out, -r_out - 4], str("Ø", fmt1(2 * r_out)), dim_size, z);
    dim_linear([lug_x0, lug_y + 4], [lug_x1, lug_y + 4], fmt1(lug_x1 - lug_x0), dim_size, z);
    note_block([str("Post collar Ø", post_d, " (bore Ø", fmt2(2 * r_in), ")"),
                str("Height ", collar_h),
                str("Clamp ", clamp_screw, " x ", screw_l, " cap screw + nut")],
               [r_out + 6, 0], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();
color("SteelBlue") post_collar();
if (part == "assembly") {
    %translate([0, 0, -20]) cylinder(d = post_d, h = collar_h + 40);
    %translate([-hx, ys, zs]) rotate([0, 90, 0]) cylinder(d = screw_d(clamp_screw), h = screw_l);
    %translate([-hx - head_k, ys, zs]) rotate([0, 90, 0]) cylinder(d = head_d, h = head_k);
}
