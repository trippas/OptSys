// =====================================================================
//  OptSys - cage post mount
//
//  Holds an assembled cage on a post by its two lower rods, anywhere
//  along the cage, without taking anything apart (in the spirit of
//  Thorlabs CPMA3 / CPMA4). Design note: docs/design/cage_post_mount.md.
//
//  Each rod snaps into a round split seat (its lips rise above the rod
//  center, so the mount hangs on the rods while it is positioned). A
//  vertical split through the rod center runs down to a hinge near the
//  base; an M4 pull screw enters from the outer face, passes free through
//  the jaw and threads into a captive nut in the body, closing the seat.
//  Round seats, not V seats: this part only holds the cage, the plates
//  align it.
//
//  Post: one M4 cap screw from above, through an oval counterbored slot,
//  straight into the M4 tapped top of the post.
//
//  Printed lying on its front face in a single material (PLA / PETG):
//  z = 0 on the bed, nut slots open on the top face (z = length).
//
//  Coordinates: as the cage plates. Optical axis = Z through the origin,
//  lower rods at (+-s/2, -s/2), base face at y = base_y (below the rods).
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "mount"; // [mount:Mount, assembly:Assembly (view, with ghost rods, plate and post)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad). On 16 mm the clamp screws are M3 and sit above the post screw along the rods (the mount grows longer)
standard = "30mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]

/* [Clamp] */
// Diametral clearance of the round seat around the rod
seat_clearance = 0.1; // [0:0.05:0.5]
// Height of the lip tops above the rod center: sets the snap (mouth = 2 * sqrt(r^2 - lip_h^2))
lip_h = 1.0; // [0:0.1:2.5]
// 45 deg lead-in chamfer above the mouth: the lips grow by this much, the mouth (snap) stays the same
lip_chamfer = 0.4; // [0:0.05:1.5]
// Flat land on top of the inner lip before the concave top starts, so the lip has no knife edge
lip_land = 1; // [0:0.1:3]
// Width of the vertical split through the rod center (round end at the hinge)
split_w = 1.0; // [0.5:0.1:2]
// Hinge: material left between the bottom of the split and the base face
hinge_t = 2; // [1:0.1:5]
// Jaw: wall outside the seat (outer face at s/2 + d/2 + jaw_w)
jaw_w = 3; // [2:0.1:8]
// Clamp screw hole (0 = clearance of the clamp screw: M4 4.5, M3 3.4 on 16 mm)
clamp_hole_d = 0; // [0:0.05:6]
// Depth of the counterbore for the clamp screw head in the outer faces (0 = head height, head flush: M4 4, M3 3)
clamp_cb_depth = 0; // [0:0.1:6]
// Clearance added to across-flats and thickness of the clamp nut slots
nut_clearance = 0.2; // [0:0.05:0.5]

/* [Post screw] */
// Travel of the post screw slot to each side, along X
post_slot_travel = 2; // [0:0.5:5]
// Post screw slot width (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// Counterbore for the screw head (M4 cap screw: head Ø7)
post_cb_d = 8; // [6:0.1:12]
// Floor under the screw head (sets the screw length: floor + ~6 mm into the post)
post_floor = 4; // [2:0.5:10]

/* [Shape] */
// Length along the rods (grows if the clamp screws must sit above the post screw, as on 16 mm)
length = 12; // [8:0.5:30]
// Lowest point of the concave top, below the rods' tops: y = -(s/2 + arc_drop)
arc_drop = 2; // [0:0.5:10]
// Chamfer of the top outer corner of the jaws
jaw_chamfer = 1; // [0:0.1:3]
// Edge chamfer of the front and back faces (0 = none)
edge_chamfer = 0.5; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
screw = standard == "16mm" ? "M3" : "M4";   // clamp screws
post_screw = "M4";                           // into the post's M4 top
head_h = 4;        // M4 cap screw head height (ISO 4762)
// clamp cap screw head (ISO 4762): [diameter, height]
clamp_head = screw == "M3" ? [5.5, 3] : [7, 4];
wall = 1.2;        // minimum wall between cuts
seat_fillet = 0.5; // rounds the corners where the split meets the seat

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s     = cage_rod_spacing(standard);
rod_d = cage_rod_d(standard);
sx    = s / 2;                       // rod axis x (right rod; left is mirrored)
sy    = -s / 2;                      // rod axis y
r_s   = (rod_d + seat_clearance) / 2;
mouth_y = sy + lip_h;                // narrowest point of the mouth
top_y = mouth_y + lip_chamfer;       // lip tops = top of the jaws
mouth_h = sqrt(r_s * r_s - lip_h * lip_h);   // half mouth
snap  = rod_d - 2 * mouth_h;         // interference when snapping in
x_out = sx + rod_d / 2 + jaw_w;      // outer face of the jaws

// concave top: circle through both inner lip tips, lowest at y = arc_y0
arc_y0 = -(s / 2 + arc_drop);
lip_x  = sx - mouth_h - lip_chamfer - lip_land;   // inner lip: end of its flat land
arc_R  = (lip_x * lip_x + (top_y - arc_y0) * (top_y - arc_y0)) / (2 * (top_y - arc_y0));
arc_c  = arc_y0 + arc_R;             // center y
function arc_y(x) = arc_c - sqrt(arc_R * arc_R - x * x);

// clamp screw: axis X, 1 mm of wall below the seat
n_af = nut_af(screw); n_t = nut_t(screw);
hole_d   = clamp_hole_d > 0 ? clamp_hole_d : clearance_d(screw);
// head counterbore in the outer face of the jaw (head diameter + 1)
ccb_r    = (clamp_head[0] + 1) / 2;
ccb_depth = clamp_cb_depth > 0 ? clamp_cb_depth : clamp_head[1];
x_head   = x_out - ccb_depth;                        // head seat
// the screw goes low enough for the counterbore to keep `wall` from the seat
dx_ccb   = max(0, x_head - sx);
y_ccb    = dx_ccb >= r_s + wall ? 0 : sy - sqrt((r_s + wall) * (r_s + wall) - dx_ccb * dx_ccb) - ccb_r;
clamp_y  = min(sy - r_s - 1 - hole_d / 2, y_ccb);
// nut slot (nut standing on a corner, flats toward +-Y, open on the top face)
slot_hw  = (n_af + nut_clearance) / 2;              // half width in Y
slot_d   = n_t + nut_clearance;                      // thickness along X
slot_top = clamp_y + slot_hw;
slot_bot = clamp_y - slot_hw;
// outer face of the slot: wall to the split and to the seat circle
dyc = sy - slot_top;
x_slot_seat = dyc >= r_s + wall ? 1e9 : sx - sqrt((r_s + wall) * (r_s + wall) - dyc * dyc);
nut_x1 = min(sx - split_w / 2 - wall, x_slot_seat);
nut_x0 = nut_x1 - slot_d;
nut_hz = nut_ac(n_af) / 2 + 0.1;                     // nut center to slot floor (corner down)

// post screw counterbore and slot: half widths along X. The counterbore
// reaches up to the top, so the slot travel is limited by the seats.
travel_max = sx - r_s - wall - post_cb_d / 2;
travel  = max(0, min(post_slot_travel, travel_max));
cb_hx   = travel + post_cb_d / 2;
hole_hx = travel + post_hole_d / 2;

// Layout along the rods. Side by side (all but 16 mm): post and clamp
// screws centered in the length. Staggered (when the clamp nuts and the
// counterbore overlap in X): post screw near the back face (z = 0), clamp
// screws above it, and the mount grows to fit.
side_by_side = nut_x0 - cb_hx >= wall;
post_z_stag  = post_cb_d / 2 + wall;
clamp_z_stag = post_z_stag + post_cb_d / 2 + wall + nut_hz;
L_stag       = ceil(max(clamp_z_stag + nut_ac(n_af) / 2 + 0.5, clamp_z_stag + ccb_r + wall) * 2) / 2;
L       = side_by_side ? length : max(length, L_stag);
post_z  = side_by_side ? L / 2 : post_z_stag;
clamp_z = side_by_side ? L / 2 : clamp_z_stag;
nut_zb  = clamp_z - nut_hz;                          // slot floor

// base: the lowest of what the clamp, the hinge and the post screw need
split_bot_max = clamp_y - hole_d / 2 - 1;            // split 1 mm below the clamp hole
base_need = min(arc_y0 - 0.5 - head_h - post_floor,  // head 0.5 below the arc + floor
                slot_bot - 1,                         // clamp nut + 1 mm
                clamp_y - ccb_r - wall,               // clamp head counterbore
                split_bot_max - hinge_t);             // split + hinge
base_y    = floor(base_need * 2) / 2;                 // 0.5 mm steps
split_bot = base_y + hinge_t;                        // lowest point of the round end
cb_bot    = base_y + post_floor;                      // head seat
axis_h    = -base_y;

// clamp hole continues past the nut, short of the counterbore (side by
// side) or of the other clamp hole (staggered)
clamp_hole_end = max(nut_x0 - 2, side_by_side ? cb_hx + wall : wall / 2);

// hardware
SCREW_LENGTHS = [6, 8, 10, 12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50, 55, 60];
function screw_len(l) = [for (v = SCREW_LENGTHS) if (v >= l) v][0];
clamp_min = x_head - nut_x1 + 0.8 * n_t;              // from the head seat, 80 % of the nut engaged
clamp_max = x_head - clamp_hole_end;                   // end of the hole
// the longest stock length that fits in the hole
clamp_fit = [for (v = SCREW_LENGTHS) if (v >= clamp_min && v <= clamp_max) v];
clamp_len = clamp_fit == [] ? undef : clamp_fit[len(clamp_fit) - 1];
post_len  = screw_len(post_floor + 5);                // ~6 mm into the post

optic_r = cage_optic_d(standard) / 2;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
wall_nut_cb   = side_by_side ? nut_x0 - cb_hx : nut_zb - (post_z + post_cb_d / 2);
// the concave top is lowest toward the center: check above the slot's inner face (past lip_x the top is the flat land)
wall_nut_arc  = arc_y(min(nut_x0, lip_x)) - slot_top;
wall_cb_faces = min(post_z, L - post_z) - post_cb_d / 2;
wall_head_split = x_head - (sx + split_w / 2);
wall_ccb_faces  = min(clamp_z, L - clamp_z) - ccb_r;

assert(lip_h < r_s - 0.5, "lip_h is too high: the mouth closes. Reduce lip_h");
assert(arc_y0 < top_y - 0.5, "arc_drop is too small for the concave top");
assert(lip_x > 1, "lip_land is too wide: the inner lips meet. Reduce lip_land");
assert(-arc_y0 > optic_r + 1, str("The concave top (", -arc_y0, " mm from the axis) reaches into the ", cage_thread(standard), " optic (r ", optic_r, "): increase arc_drop"));
assert(travel_max >= 0, str("The post screw counterbore (Ø", post_cb_d, ") reaches the seats: reduce post_cb_d"));
assert(wall_nut_arc >= wall, str("The clamp nut slot comes too close to the concave top (wall ", fmt2(wall_nut_arc), " mm): increase arc_drop"));
assert(nut_zb >= 0.8, "The mount is too short for the clamp nuts: increase length");
assert(wall_cb_faces >= wall, "The mount is too short for the post screw counterbore: increase length");
assert(wall_head_split >= wall, str("The clamp head counterbore comes too close to the split (wall ", fmt2(wall_head_split), " mm): reduce clamp_cb_depth or increase jaw_w"));
assert(wall_ccb_faces >= wall, "The mount is too short for the clamp head counterbore: increase length");
assert(clamp_fit != [], str("No stock ", screw, " length between ", fmt1(clamp_min), " (through the nut) and ", fmt1(clamp_max), " mm (end of the hole): reduce post_slot_travel or post_cb_d"));

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
if (travel < post_slot_travel) echo(str("Note: post_slot_travel limited to +-", fmt2(travel), " so the counterbore keeps ", wall, " mm from the seats"));
if (L > length) echo(str("Note: the clamp screws sit above the post screw along the rods, so the mount grows from ", length, " to ", L, " mm"));
echo(str(standard, " cage post mount: optical axis ", axis_h, " mm above the base (the plates' own post mounts differ), ",
         2 * x_out, " wide, ", L, " long. Seats Ø", 2 * r_s, ", mouth ", fmt2(2 * mouth_h), " (snap ", fmt2(snap), " on Ø", rod_d, "), split ", split_w, ", hinge ", hinge_t));
echo(str("Clamp: 2x ", screw, " x ", clamp_len, " cap screw from the outer faces (", fmt1(clamp_min), " to ", fmt1(clamp_max), " mm), head in a Ø", 2 * ccb_r, " x ", ccb_depth, " counterbore, ", screw, " nuts from x = ", fmt2(nut_x0), " to ", fmt2(nut_x1),
         side_by_side ? "" : str(", at z = ", fmt2(clamp_z)),
         ". Post: ", post_screw, " x ", post_len, " cap screw from above, floor ", post_floor, ", slot +-", fmt2(travel), side_by_side ? "" : str(", at z = ", fmt2(post_z))));
echo(str("Walls: clamp head to split ", fmt2(wall_head_split), ", clamp nut to post counterbore ", fmt2(wall_nut_cb), side_by_side ? "" : " (along the rods)", ", clamp nut to top ", fmt2(wall_nut_arc), "; concave top ", -arc_y0, " mm from the axis (optic r ", optic_r, ")"));

// ---------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------
module profile2d() {
    c = jaw_chamfer;
    difference() {
        polygon([[-x_out, base_y], [x_out, base_y], [x_out, top_y - c], [x_out - c, top_y],
                 [-x_out + c, top_y], [-x_out, top_y - c]]);
        for (m = [0, 1]) mirror([m, 0]) {
            // seat and split, the corners between them rounded
            closing2d(seat_fillet) {
                translate([sx, sy]) circle(r_s);
                translate([sx - split_w / 2, split_bot + split_w / 2]) square([split_w, sy - split_bot - split_w / 2]);
                translate([sx, split_bot + split_w / 2]) circle(split_w / 2, $fn = 32);
            }
            // lead-in chamfer above the mouth
            polygon([[sx - mouth_h, mouth_y], [sx + mouth_h, mouth_y], [sx + mouth_h + lip_chamfer, top_y],
                     [sx + mouth_h + lip_chamfer, top_y + 1], [sx - mouth_h - lip_chamfer, top_y + 1], [sx - mouth_h - lip_chamfer, top_y]]);
        }
        translate([0, arc_c]) circle(arc_R, $fn = 360);
    }
}

// stadium along X in the XZ plane, extruded along Y from y0 to y1
module slot_y(hx, r, y0, y1) {
    translate([0, y1, post_z]) rotate([90, 0, 0]) linear_extrude(y1 - y0)
        hull() for (x = [-1, 1]) translate([x * (hx - r), 0]) circle(r);
}

module hardware_cuts() {
    for (m = [0, 1]) mirror([m, 0, 0]) {
        // clamp screw: round hole along X, from the outer face through the nut
        translate([clamp_hole_end, clamp_y, clamp_z]) rotate([0, 90, 0]) cylinder(d = hole_d, h = x_out - clamp_hole_end + 1, $fn = 48);
        // head counterbore
        translate([x_head, clamp_y, clamp_z]) rotate([0, 90, 0]) cylinder(r = ccb_r, h = ccb_depth + 1);
        // captive nut, corner down, open on the top face
        translate([nut_x0, clamp_y - slot_hw, nut_zb]) cube([slot_d, 2 * slot_hw, L - nut_zb + 1]);
    }
    // post screw: oval slot through the floor, oval counterbore up to the top
    slot_y(hole_hx, post_hole_d / 2, base_y - 1, cb_bot + eps);
    slot_y(cb_hx, post_cb_d / 2, cb_bot, top_y + 1);
}

module cage_post_mount() {
    difference() {
        render(convexity = 4) chamfered_extrude(L, edge_chamfer, chamfer_steps, eps) profile2d();
        hardware_cuts();
    }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = s >= 60 ? 3 : 2;
dim_z    = L + 0.5;
module dims() {
    xr = x_out + 3;
    dim_linear([xr, 0], [xr, base_y], fmt1(axis_h), dim_size, dim_z);
    dim_linear([-x_out, base_y - 2 * dim_size], [x_out, base_y - 2 * dim_size], fmt1(2 * x_out), dim_size, dim_z);
    dim_linear([-sx, sy - 0.5], [sx, sy - 0.5], fmt1(s), dim_size, dim_z);
    note_block([str(standard, " cage post mount, ", L, " long"),
                str("Axis ", fmt1(axis_h), " above the base"),
                str("Seat Ø", fmt2(2 * r_s), ", snap ", fmt2(snap)),
                str("Clamp 2x ", screw, " x ", clamp_len),
                str("Post ", post_screw, " x ", post_len, ", slot +-", fmt2(travel))],
               [xr + 4 * dim_size, 0], dim_size, dim_z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

if (part == "assembly") {
    color("SteelBlue") cage_post_mount();
    // ghost rods, a plate outline and the post
    for (x = [-sx, sx], y = [-s / 2, s / 2]) %translate([x, y, -40]) cylinder(d = rod_d, h = L + 80);
    pw = cage_plate_w(standard);
    %translate([-pw / 2, -pw / 2, L + 25]) cube([pw, pw, 10]);
    %translate([0, base_y, post_z]) rotate([90, 0, 0]) cylinder(d = 12.7, h = 50);
} else cage_post_mount();
