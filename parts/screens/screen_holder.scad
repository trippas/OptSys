// =====================================================================
//  OptSys - post-mounted screen holder (post M4)
//
//  Holds a flat viewing screen (the user's own card: paper glued on a
//  rigid board, plastic, ...) upright on a post, like Thorlabs EDU-VS1 /
//  EDU-VS2/M. The card is pressed into a slot and held by two printed
//  crush ribs on the back wall; the front wall is flat and is the
//  reference, so the screen face sits in the same plane whatever the
//  card's real thickness. How tight it holds is set by card_t and
//  rib_interference: reprint the base to change it.
//  Post: one M4 cap screw from above, head in a counterbore under the
//  card, straight into the post's M4 tapped top (as the cage post mount).
//  Design note: docs/design/screen_holder.md.
//
//  Printed standing on its base face, slot up, single material.
//  Coordinates: optical axis +Z through the origin, which is the centre
//  of the screen face; the screen faces +Z, the card lies in
//  z = -card_t ... 0; the post is along -Y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the holder is placed in its print orientation)
part = "assembly"; // [assembly:Assembly (view\, with ghost card and post), holder:Holder]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Card] */
// Card (screen) thickness: measure your card
card_t = 3; // [0.2:0.05:8]
// Card width (ghost and checks only: the slot is open at both ends)
card_w = 75; // [20:1:300]
// Card height (ghost and the screen centre height only)
card_h = 75; // [20:1:300]

/* [Grip] */
// Slot depth above the slot floor
slot_depth = 7; // [3:0.5:20]
// Slot width beyond the card thickness (the ribs close it)
slot_clearance = 0.3; // [0:0.05:1]
// How much the ribs squeeze the card (rib tips at card_t - this from the front wall)
rib_interference = 0.3; // [0:0.05:1]
// Rib position along the slot, each side of the centre
rib_x = 14; // [3:0.5:100]
// Radius of the round rib tip
rib_r = 1; // [0.5:0.1:3]
// Height over which the ribs fade out below the slot lead-in
rib_lead = 1.5; // [0:0.1:5]
// 45 deg lead-in chamfer on the top edges of the slot
slot_chamfer = 0.6; // [0:0.1:2]

/* [Post screw] */
// Post screw hole (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// Counterbore for the screw head, open to the top (M4 cap screw: head Ø7)
post_cb_d = 8; // [6:0.1:12]
// Floor under the screw head (sets the screw length: floor + ~6 mm into the post)
post_floor = 4; // [2:0.5:10]

/* [Shape] */
// Base width, along the slot
base_w = 40; // [20:1:200]
// Base depth, across the slot
base_d = 15; // [8:0.5:40]
// Round boss around the post screw (0 = none)
boss_d = 18; // [0:0.5:40]
// Fillet between the boss and the base
boss_fillet = 3; // [0:0.5:10]
// Edge chamfer of the top and bottom faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
post_screw = "M4";              // into the post's M4 tapped top
head_d   = cap_head_d(post_screw);
head_k   = cap_head_k(post_screw);
head_gap = 0.5;                 // screw head top to slot floor
wall     = 1.2;                 // minimum wall
post_d   = 12.7;                // ghost post (metric post, M4 on top)

// ---------------------------------------------------------------------
// Derived values. Print frame: x along the slot, y across it (y = -z of
// the optical frame: the screen face at y = 0, the card in y = 0 ... card_t),
// z up from the base face on the bed.
// ---------------------------------------------------------------------
sw      = card_t + slot_clearance;          // slot width
pc      = sw / 2;                           // slot centre = post axis (y)
z_floor = post_floor + head_k + head_gap;   // slot floor
H       = z_floor + slot_depth;             // base height
rib_p   = slot_clearance + rib_interference;            // rib standing out of the back wall
rib_hw  = sqrt(max(0, 2 * rib_r * rib_p - rib_p * rib_p)); // half chord at the wall
rib_top = H - slot_chamfer;                 // ribs end where the lead-in starts
rib_full = rib_top - rib_lead;              // full rib up to here
centre_h = z_floor + card_h / 2;            // screen centre above the post top
y_base  = -centre_h;                        // base face in the optical frame
front_wall = (base_d - sw) / 2;
wall_cb  = max(base_d, boss_d) / 2 - post_cb_d / 2;
post_len = screw_len(post_floor + 5);       // ~6 mm into the post
grip_w   = 2 * (rib_x + rib_hw);            // the card must reach both ribs

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(rib_p < rib_r, str("The ribs stand ", fmt2(rib_p), " out of the wall, more than their radius: increase rib_r or reduce slot_clearance / rib_interference"));
assert(rib_interference < card_t, "rib_interference is larger than the card: reduce it");
assert(front_wall >= 2, str("The walls beside the slot are only ", fmt2(front_wall), " thick: increase base_d"));
assert(rib_x + rib_hw <= base_w / 2 - 1, "The ribs reach the ends of the base: reduce rib_x or increase base_w");
assert(rib_x - rib_hw >= post_cb_d / 2 + wall, "The ribs cut into the post screw counterbore: increase rib_x");
assert(wall_cb >= wall, str("The post screw counterbore leaves ", fmt2(wall_cb), " of wall: increase boss_d or base_d"));
assert(post_cb_d >= head_d + 0.5, str("post_cb_d is too small for the ", post_screw, " head (Ø", head_d, ")"));
assert(rib_full > z_floor + 1, "The slot is too shallow for the ribs: increase slot_depth or reduce rib_lead / slot_chamfer");
assert(card_w >= grip_w, str("The card (", card_w, " wide) does not reach both ribs (", fmt1(grip_w), "): reduce rib_x"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("Screen holder: slot ", fmt2(sw), " wide (card ", card_t, " + ", slot_clearance, "), ", slot_depth, " deep; 2 ribs at x = +-", rib_x,
         " squeeze the card by ", rib_interference, "; screen centre ", fmt1(centre_h), " above the post top (card ", card_h, " high)"));
echo(str("Base ", base_w, " x ", base_d, " x ", fmt1(H), ", boss Ø", boss_d, ". Post: ", post_screw, " x ", post_len,
         " cap screw from above (floor ", post_floor, ", counterbore Ø", post_cb_d, "): screw it before pressing the card in. Walls: beside the slot ",
         fmt2(front_wall), ", around the counterbore ", fmt2(wall_cb)));

// ---------------------------------------------------------------------
// Body (print frame)
// ---------------------------------------------------------------------
module footprint2d() {
    closing2d(boss_fillet) {
        translate([-base_w / 2, pc - base_d / 2]) square([base_w, base_d]);
        if (boss_d > 0) translate([0, pc]) circle(d = boss_d);
    }
}

// round-tipped rib on the back wall (y = sw), fading out toward the top
module rib(x) {
    module tip(z0, h) translate([0, 0, z0]) linear_extrude(h) intersection() {
        translate([x, sw + rib_r - rib_p]) circle(r = rib_r, $fn = 48);
        translate([x - rib_r, sw - rib_p - eps]) square([2 * rib_r, rib_p + 0.02 + eps]);
    }
    hull() {
        tip(z_floor - 0.02, rib_full - z_floor + 0.02);
        translate([x - rib_hw, sw - eps, rib_top - eps]) cube([2 * rib_hw, 0.02 + eps, eps]);
    }
}

module screen_holder() {
    L = max(base_w, boss_d) + 2;
    difference() {
        union() {
            difference() {
                render(convexity = 4) chamfered_extrude(H, edge_chamfer, chamfer_steps, eps) footprint2d();
                // slot, open at both ends
                translate([-L / 2, 0, z_floor]) cube([L, sw, H]);
                // lead-in chamfers on its top edges
                if (slot_chamfer > 0) for (y = [0, sw])
                    translate([0, y, H]) rotate([45, 0, 0]) cube([L, slot_chamfer * sqrt(2), slot_chamfer * sqrt(2)], center = true);
            }
            for (x = [-rib_x, rib_x]) rib(x);
        }
        // post screw: hole through the floor, counterbore up through the top
        translate([0, pc, -1]) cylinder(d = post_hole_d, h = post_floor + 1 + eps, $fn = 48);
        translate([0, pc, post_floor]) cylinder(d = post_cb_d, h = H);
    }
}

// print frame -> optical frame
module to_optical() translate([0, y_base, 0]) rotate([-90, 0, 0]) children();
// optical frame -> print frame
module to_print() rotate([90, 0, 0]) translate([0, -y_base, 0]) children();

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only), front view in the optical frame
// ---------------------------------------------------------------------
dim_size = 3;
module dims() {
    z = 1;
    xr = card_w / 2 + 4;
    dim_linear([xr, 0], [xr, y_base], fmt1(centre_h), dim_size, z);
    dim_linear([-xr, y_base], [-xr, y_base + H], fmt1(H), dim_size, z);
    note_block([str("Screen holder, card ", card_t, " (slot ", fmt2(sw), ")"),
                str("Base ", base_w, " x ", base_d, " x ", fmt1(H)),
                str("Squeeze ", rib_interference, ", ribs at +-", rib_x),
                str("Centre ", fmt1(centre_h), " above the post top"),
                str("Post ", post_screw, " x ", post_len, " from above")],
               [xr + 4 * dim_size, card_h / 2], dim_size, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "assembly") {
    if (show_dims) %dims();
    color("SteelBlue") to_optical() screen_holder();
    %translate([-card_w / 2, -card_h / 2, -card_t]) cube([card_w, card_h, card_t]);
    %translate([0, y_base, -pc]) rotate([90, 0, 0]) cylinder(d = post_d, h = 40);
} else {
    if (show_dims) %to_print() dims();
    screen_holder();
}

// Hardware the assembly does not draw in full, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    ["cap", 4, post_len, [0, y_base + post_floor, -pc], [0, -1, 0]]
]);
