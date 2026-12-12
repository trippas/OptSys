// =====================================================================
//  OptSys - rod hole test coupon
//
//  A bar with one closed rod hole per cell, each with a different
//  rod_play, to choose the value for the cage plates: slide a rod
//  through each hole and keep the one that slides by hand without play.
//  The holes are the plates' own seat (lens_cage_plate_small,
//  xy_cage_plate): a closed V seat (rod_v_angle) with rod_play of
//  diametral clearance on the side away from the V. The label on the
//  top face is the rod_play of the hole above it.
//
//  Coordinates: bar along X, rod axes along Z (vertical as printed, like
//  the rods in a plate printed flat), rod axes at y = 0, bottom face at
//  z = 0. The V apex points to +Y, the labels are below the holes.
// =====================================================================

use <../../lib/optsys.scad>

/* [Rods] */
// Rod standard (sets the rod diameter)
standard = "60mm"; // [60mm:Ø6 rods (30 / 50 / 60 mm cages), 100mm:Ø8 rods (OptSys 100)]
// Rod diameter (0 = from standard)
rod_d_set = 0; // [0:0.05:20]

/* [Holes] */
// rod_play of the first hole (diametral)
play_min = 0; // [0:0.05:1]
// rod_play step from one hole to the next
play_step = 0.05; // [0.01:0.01:0.2]
// Number of holes
count = 6; // [2:1:10]
// Included angle of the V (as rod_v_angle in the plates)
rod_v_angle = 100; // [60:1:150]

/* [Body] */
// Thickness = length of contact with the rod (the plates are 9-10)
block_t = 10; // [4:0.5:30]
// Wall between holes and to the faces
wall = 2.5; // [1.5:0.1:6]
// Edge chamfer (also opens the hole entries)
chamfer = 0.4; // [0:0.1:1.5]

/* [Labels] */
// Strip below the holes for the engraved labels
label_h = 6; // [0:0.5:12]
// Maximum text height
text_size = 3.5; // [2:0.1:6]
// Engraving depth
engrave = 0.6; // [0.2:0.1:1.5]

/* [View] */
// Ghost rods in the preview
show_rods = true;

/* [Hidden] */
$fn = 96;
eps = 0.01;

rod_d  = rod_d_set > 0 ? rod_d_set : cage_rod_d(standard);
plays  = [for (i = [0:count - 1]) play_min + i * play_step];
r_max  = rod_d / 2 + plays[count - 1] / 2;
cell_w = 2 * r_max + wall;
total_l = count * cell_w + wall;
y_top  = r_max + wall;                     // the closed V stays inside r_max
y_bot  = -r_max - wall - label_h;

function cx(i) = wall + (i + 0.5) * cell_w;
function label(p) = str(round(p * 100) / 100);

echo(str("Rod Ø", rod_d, ": ", count, " holes, rod_play ", [for (p = plays) label(p)], " (", rod_v_angle, " deg closed V seats, as in the plates), bar ",
         total_l, " x ", y_top - y_bot, " x ", block_t, " mm. Keep the rod_play whose hole slides by hand without play"));

module coupon() {
    difference() {
        chamfered_extrude(block_t, chamfer, 4, eps) difference() {
            translate([0, y_bot]) square([total_l, y_top - y_bot]);
            for (i = [0:count - 1]) translate([cx(i), 0]) rotate(180)
                rod_seat_v_closed2d(rod_d, rod_v_angle, max(plays[i] / 2, eps));
        }
        if (label_h > 0) for (i = [0:count - 1]) {
            s = label(plays[i]);
            translate([cx(i), y_bot + label_h / 2, block_t - engrave])
                linear_extrude(engrave + 1)
                    text(s, size = min(text_size, label_h * 0.7, 0.85 * cell_w / (0.72 * len(s))),
                         halign = "center", valign = "center");
        }
    }
}

color("SteelBlue") render(convexity = 6) coupon();
if (show_rods && $preview)
    for (i = [0:count - 1]) %translate([cx(i), 0, -10]) cylinder(d = rod_d, h = block_t + 20);
