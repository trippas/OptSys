// =====================================================================
//  OptSys - cage cover: end frames for black card (any cage standard)
//
//  Covers a cage between two plates with black pulp card instead of large
//  printed panels. A lid is one card bent in a U, its ends in the groove
//  of two printed half frames; it snaps onto two adjacent rods, a frame
//  against each plate, and comes off in one piece. Two equal lids, one
//  turned 180 deg about the axis, close the cage all around.
//  Each rod sits against a fixed round seat on the outer side, squeezed by
//  a flexing finger on the inner side: an arm under the bar, bent down
//  around the rod, with a lip below the rod center. No hardware.
//  Design note: docs/design/cage_cover.md.
//
//  Printed flat, plate side on the bed (z = 0), groove up, single material.
//  Coordinates: optical axis = Z through the origin, the frame's rods at
//  (+-s/2, +s/2), legs down to the axis (y = 0).
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (print two frames per lid)
part = "assembly"; // [assembly:Assembly (view\, two lids on a ghost cage), frame:Half frame]
// Show dimensions and the flat card in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "30mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]

/* [Card] */
// Free length between the faces of the two plates: only sets the card, the frames do not change
gap = 60; // [15:0.5:400]
// Card thickness, measured
card_t = 0.3; // [0.1:0.05:1.5]
// Groove wider than the card by this much
card_fit = 0.2; // [0:0.05:0.6]
// Flaps on the sides of one of the two cards, tucked inside the other card to close the side joint
flap = 5; // [0:0.5:15]
// Lid shorter than the gap by this much, so it goes in between the plates
lid_play = 0.5; // [0:0.1:3]

// Radius of the card's corners (inner face of the groove); the outer edge of the frame follows it, concentric (0 = square)
corner_r = 1; // [0:0.1:4]

/* [Rod seats] */
// Lip of the finger below the rod center, for Ø6 rods, scaled with the rod: more = stronger snap
lip_h = 1.2; // [0.3:0.1:2.5]
// The finger stands this much inside the rod, so it stays bent and squeezes it
grip = 0.1; // [0:0.05:0.4]
// Thickness of the finger. Thinner = softer (force goes with the cube)
arm_t = 1.2; // [0.8:0.1:2.5]
// Length of the arm under the bar. Longer = softer (shortened where there is no room)
arm_l = 5; // [2:0.5:15]
// Diametral clearance of the fixed seat
seat_clearance = 0.1; // [0:0.05:0.4]

/* [Frame] */
// Thickness along the rods
frame_t = 5; // [3:0.5:10]
// Floor under the groove, against the plate (rounded to whole layers)
floor_t = 2; // [0.8:0.1:5]
// Wall between the rod seat and the groove
wall_in = 1.2; // [1.2:0.1:3]
// Wall outside the groove
wall_out = 1.2; // [1:0.1:3]
// Edge chamfer of both faces (0 = none)
edge_chamfer = 0.2; // [0:0.1:0.4]

/* [Quality] */
// Layer height: the groove floor lands on a layer
layer_h = 0.16; // [0.08:0.01:0.32]
$fn = 96; // [24:4:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
eps = 0.01;
relief = 0.6;         // slot between the arm and the bar
lead = 0.4;           // 45 deg lead-in under the lip
leg_clear = 0.2;      // legs to the rods, below the seats
leg_gap = 0.2;        // between the legs of the two lids
groove_lead = 0.3;    // chamfer at the mouth of the groove
gusset = 3;           // length of the arm's root
T = frame_t;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
sx = cage_rod_spacing(standard) / 2;      // rod center, x = y
rod_d = cage_rod_d(standard);
r = rod_d / 2;
r_s = r + seat_clearance / 2;             // fixed seat
fl = round(floor_t / layer_h) * layer_h;
groove_w = card_t + card_fit;
xg = sx + r_s + wall_in;                  // groove, inner face
xo = xg + groove_w + wall_out;            // outer faces
// corner radius of a square of half width h, concentric with the groove's
function cr(h) = corner_r > 0 ? max(0, corner_r + h - xg) : 0;
y_bar = sx + r_s;                         // underside of the bar
y_end = leg_gap / 2;                      // leg ends
// finger: seat circle of the rod's radius, moved `grip` toward the rod
xf = sx + grip;
lip = lip_h * rod_d / 6;
x_lip = xf - sqrt(r * r - lip * lip);
arm_y1 = y_bar - relief;
arm_y0 = arm_y1 - arm_t;
x_ring = xf - r - arm_t;                  // inner side of the finger
arm_len = min(arm_l, x_ring - 1);
x_root = x_ring - arm_len;
x_nose = xf - 0.8 * r;                    // the arm stops here, over the rod
// deflection of the lip while the rod passes, against the outer wall
snap = x_lip - (sx + r_s - rod_d);
// cantilever with a bend: arm (constant moment) + finger down to the lip. Rough upper estimate:
// a sideways push on a rigid frame; the bar flexes too, so the real force is lower
lev = (arm_y0 + arm_y1) / 2 - (sx - lip);
flex_k = lev * (arm_len + arm_t / 2) + lev * lev / 3;
strain = snap / flex_k * arm_t / 2 * 100;
E = 2000;                                 // PETG, MPa
force = E * T * pow(arm_t, 3) / 12 * snap / flex_k / lev;
// closest point to the axis
r_free = min(norm([x_ring, sx - r / 2]), norm([x_root, arm_y0]), norm([xf - sqrt(pow(r + arm_t, 2) - pow(lip + lead, 2)), sx - lip - lead]));
// card
xc = xg + groove_w / 2;                   // middle of the card
lid_l = gap - lid_play;
card_l = lid_l - 2 * fl;                  // along the rods
bend = (2 - PI / 2) * cr(xc);              // a rounded corner takes this much less card
card_w = 2 * xc - bend;                   // between the middles of the two bends
card_side = xc - y_end - bend / 2;        // each side, to the middle of the bend
flap_cut = flap > 0 ? T - fl + 1 : 0;     // flap set back from the card ends, clear of the frames

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(lip < r - 0.5, "lip_h is too high: the mouth closes. Reduce lip_h");
assert(snap > 0.05, "The finger does not hold the rod: increase lip_h or grip");
assert(strain < 2, str("The finger bends too much (", fmt2(strain), " % strain): reduce lip_h, grip or arm_t, or increase arm_l"));
assert(corner_r <= r_s + wall_in, str("corner_r is too large: the groove comes closer than wall_in to the rod seat. Use ", fmt2(r_s + wall_in), " or less"));
assert(T - fl >= 1.5, "The groove is too shallow: reduce floor_t or increase frame_t");
assert(r_free > cage_optic_d(standard) / 2 + 1, "The fingers reach into the optic: reduce arm_t or arm_l");
assert(card_l > 2 * max(flap_cut, T - fl) + 2, "gap is too short for two frames and their card: increase gap");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str(standard, " cage cover: half frame ", fmt1(2 * xo), " x ", fmt2(xo - y_end), " x ", T, " (plate ", cage_plate_w(standard),
         "), groove ", fmt2(groove_w), " x ", fmt2(T - fl), ", corners r ", fmt1(cr(xg)), " (outside r ", fmt1(cr(xo)), "); free radius ", fmt2(r_free), ". 2 frames per lid, 2 lids close the cage. No hardware"));
echo(str("Card for a gap of ", gap, ": ", fmt1(card_l), " along the rods x ", fmt1(card_w + 2 * card_side), " (bends at ", fmt1(card_side), " and ", fmt1(card_side + card_w), ")",
         flap > 0 ? str("; one of the two with a flap of ", flap, " on each side, ", fmt1(flap_cut), " shorter at both ends") : ""));
echo(str("Rod snap: finger ", arm_t, " thick, arm ", fmt1(arm_len), ", opens ", fmt2(snap), " mm, rough upper estimate ", fmt1(strain), " % strain and ", fmt1(force), " N sideways per rod (PETG; PETG-CF is stiffer)"));

// ---------------------------------------------------------------------
// Half frame
// ---------------------------------------------------------------------
module finger2d() {
    difference() {
        union() {
            // around the rod, down to the end of the lead-in
            intersection() {
                translate([xf, sx]) circle(r + arm_t);
                translate([0, sx - lip - lead]) square([x_nose, arm_y1 - (sx - lip - lead)]);
            }
            translate([x_root - eps, arm_y0]) square([x_nose - x_root, arm_t]);
        }
        translate([xf, sx]) circle(r);
        // lead-in under the lip
        polygon([[x_lip, sx - lip], [x_lip - lead - 1, sx - lip - lead - 1], [sx, sx - lip - lead - 1], [sx, sx - lip]]);
    }
    // root: slopes back up to the bar
    polygon([[x_root, arm_y0], [x_root, y_bar + eps], [max(0, x_root - gusset), y_bar + eps],
             [max(0, x_root - gusset), x_root < gusset ? arm_y0 + (y_bar - arm_y0) * x_root / gusset : y_bar]]);
}

module profile2d() {
    difference() {
        intersection() {
            union()
            for (m = [0, 1]) mirror([m, 0]) {
                // half bar (overlapping at x = 0), corner and leg
                translate([-eps, y_bar]) square([xo + eps, xo - y_bar]);
                translate([sx, sx]) square([xo - sx, xo - sx]);
                polygon([[xo, y_end], [xo, sx + eps], [sx + r_s, sx + eps], [sx + r_s, sx - 1],
                         [sx + r_s + leg_clear, sx - 1 - leg_clear], [sx + r_s + leg_clear, y_end]]);
                finger2d();
            }
            block2d(xo, y_end);
        }
        for (x = [-1, 1]) translate([x * sx, sx]) intersection() {
            circle(r_s);
            translate([x > 0 ? 0 : -r_s, 0]) square(r_s);
        }
    }
}

// from y0 up to h, h to each side, the top corners rounded by cr(h)
module block2d(h, y0) {
    c = cr(h);
    hull() {
        translate([-h, y0]) square([2 * h, h - c - y0]);
        if (c > 0) for (x = [-1, 1]) translate([x * (h - c), h - c]) circle(c);
        else translate([-h, y0]) square([2 * h, h - y0]);
    }
}

// U path from a to b from the axis, open at the legs
module u2d(a, b, y0) {
    difference() {
        block2d(b, y0);
        block2d(a, y0 - 1);
    }
}

module half_frame() render(convexity = 6) difference() {
    chamfered_extrude(T, edge_chamfer, chamfer_steps, eps) profile2d();
    translate([0, 0, fl]) linear_extrude(T) u2d(xg, xg + groove_w, -1);
    for (i = [1:3]) let(c = groove_lead * i / 3)
        translate([0, 0, T - groove_lead + c - groove_lead / 3]) linear_extrude(1) u2d(xg - c, xg + groove_w + c, -1);
}

// ---------------------------------------------------------------------
// Lid and card (view)
// ---------------------------------------------------------------------
module card(flaps = false) {
    translate([0, 0, fl]) linear_extrude(card_l) u2d(xc - card_t / 2, xc + card_t / 2, y_end);
    if (flaps && flap > 0) for (x = [-1, 1])
        // drawn just inside the other card
        translate([x * (xc - card_t) - card_t / 2, -flap, fl + flap_cut]) cube([card_t, flap + y_end + eps, card_l - 2 * flap_cut]);
}
module frames() {
    half_frame();
    translate([0, 0, lid_l]) mirror([0, 0, 1]) half_frame();
}
module lid(flaps = false) {
    color("SteelBlue") frames();
    color([0.13, 0.13, 0.13]) card(flaps);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = sx >= 25 ? 3 : 2;
// flat card beside the frame: middles of the bends as thin lines, flaps on both sides
module flat_card() {
    w = card_w + 2 * card_side;
    lw = 0.25;
    linear_extrude(0.2) {
        difference() {
            union() {
                square([w, card_l]);
                translate([-flap, flap_cut]) square([w + 2 * flap, card_l - 2 * flap_cut]);
            }
            offset(delta = -lw) union() {
                square([w, card_l]);
                translate([-flap, flap_cut]) square([w + 2 * flap, card_l - 2 * flap_cut]);
            }
        }
        for (x = [card_side, card_side + card_w]) translate([x - lw / 2, 0]) square([lw, card_l]);
    }
    dim_linear([0, card_l + dim_size], [card_side, card_l + dim_size], fmt1(card_side), dim_size);
    dim_linear([card_side, card_l + dim_size], [card_side + card_w, card_l + dim_size], fmt1(card_w), dim_size);
    dim_linear([card_side + card_w, card_l + dim_size], [w, card_l + dim_size], fmt1(card_side), dim_size);
    dim_linear([w + flap + 2 * dim_size, card_l], [w + flap + 2 * dim_size, 0], fmt1(card_l), dim_size);
    note_block([str("Card, flat; lines: middle of the bends, r ", fmt1(cr(xc))), flap > 0 ? str("Side flaps ", flap, ": only on one of the two") : ""], [0, -dim_size], dim_size);
}
module dims() {
    z = T + 0.5;
    dim_linear([-xo, xo + dim_size], [xo, xo + dim_size], fmt1(2 * xo), dim_size, z);
    dim_linear([xo + 2 * dim_size, xo], [xo + 2 * dim_size, y_end], fmt2(xo - y_end), dim_size, z);
    note_block([str(standard, " cage cover, half frame"), str("Groove ", fmt2(groove_w), ", snap ", fmt2(snap)), "No hardware"],
               [-xo, y_end - dim_size], dim_size, z);
    translate([xo + 10 * dim_size, 0, 0]) flat_card();
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

if (part == "assembly") {
    lid(true);
    rotate(180) lid();
    pw = cage_plate_w(standard);
    for (x = [-1, 1], y = [-1, 1]) %translate([x * sx, y * sx, -20]) cylinder(d = rod_d, h = gap + 40);
    for (z = [-10 - lid_play / 2, gap - lid_play / 2]) %translate([0, 0, z]) linear_extrude(10) difference() {
        square(pw, center = true);
        circle(d = cage_optic_d(standard));
    }
} else half_frame();
