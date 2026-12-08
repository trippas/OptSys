// =====================================================================
//  OptSys - slot filter holder
//
//  Holds a square dichroic filter (0.5 to 1.8 mm thick) by its lower edge
//  in a slot, centered on the optical axis and square to it. Design note:
//  docs/design/filter_holder_slot.md.
//
//  The filter is pressed against a fixed reference wall in front by the
//  tongue of a printed L pusher: an M3 thumbscrew (the "M3 cap, Ø12" knob
//  of parts/thumbscrews) enters from the back, below the floor, through a
//  captive nut, and pushes the L's foot along a channel under the floor;
//  the tongue rises through a slit in the floor. The L is loaded from
//  below, through the channel, before the holder is mounted; the screw tip
//  sits in a recess in the foot, so the L stays in when the screw is
//  backed off to open the slot.
//
//  mount = cage: on the two lower rods with the clamp of the cage post
//  mount (lib/rod_clamps.scad: round split seats that snap on, pull
//  screws into captive nuts), the axis at the cage post mount's height.
//  Both mounts take an M4 cap screw from above, in the reference wall,
//  into the M4 tapped top of a post.
//
//  Printed lying on its front face (the reference wall's slot face is a
//  top surface), single material; the pusher on its side.
//
//  Coordinates: as the cage plates. Optical axis = Z through the origin,
//  lower rods at (+-s/2, -s/2). Back face at z = 0, front face at z = L.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (holder and pusher in their print orientation)
part = "assembly"; // [assembly:Assembly (view, with ghost rods, filter, knob and post), holder:Holder, pusher:Pusher]
// Assembly cut in half through the axis (plane x = 0): side view of the slot, the pusher and the screws
section = false;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "30mm"; // [16mm:16 mm (Thorlabs) - Ø4 rods, 30mm:30 mm (Thorlabs) - Ø6 rods, 50mm:OptSys 50 - Ø6 rods, 60mm:60 mm (Thorlabs) - Ø6 rods, 70mm:OptSys 70 - Ø6 rods, 100mm:OptSys 100 - Ø8 rods at 85]
// cage: clamp on the two lower rods (and the post screw); post: only on a post, no clamp, no filter size limit
mount = "cage"; // [cage:On the lower rods of the cage, post:On a post only]

/* [Filter] */
// Side of the square filter: the floor is at y = -filter_w / 2, so the filter is centered on the axis
filter_w = 20; // [5:0.5:80]
// Thickest filter the slot takes
filter_t_max = 1.8; // [0.3:0.05:4]
// Thinnest filter the pusher reaches
filter_t_min = 0.5; // [0.1:0.05:4]
// Grip: depth of the slot above the floor (the filter edge covered by the walls)
grip = 4; // [2:0.5:10]

/* [Pusher] */
// Thickness of the pusher's tongue (along the axis)
tongue_t = 1.5; // [1:0.1:3]
// Length of the pusher's foot along the axis (its guide in the channel)
foot_l = 7; // [4:0.5:15]
// Clearance of the pusher in its channel and slit (per side)
pusher_clearance = 0.2; // [0:0.05:0.5]

/* [Post screw] */
// Travel of the post screw slot to each side, along X
post_slot_travel = 2; // [0:0.5:5]
// Post screw slot width (M4: 4.5 = clearance)
post_hole_d = 4.5; // [3:0.05:6]
// Counterbore for the screw head (M4 cap screw: head Ø7)
post_cb_d = 8; // [6:0.1:12]
// Floor under the screw head (sets the screw length: floor + ~6 mm into the post)
post_floor = 4; // [2:0.5:10]

/* [Clamp] */
// Diametral clearance of the round seat around the rod
seat_clearance = 0.1; // [0:0.05:0.5]
// Height of the lip tops above the rod center: sets the snap (mouth = 2 * sqrt(r^2 - lip_h^2))
lip_h = 1.0; // [0:0.1:2.5]
// 45 deg lead-in chamfer above the mouth: the lips grow by this much, the mouth (snap) stays the same
lip_chamfer = 0.4; // [0:0.05:1.5]
// Flat land on top of the inner lip, beside the column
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

/* [Fit and shape] */
// Slot width (along the axis) = tongue_t + filter_t_max + slot_clearance
slot_clearance = 0.4; // [0:0.05:1]
// Clearance between the filter edges and the closed ends of the pocket (per side)
pocket_clearance = 0.3; // [0:0.05:1]
// Cheeks closing the pocket ends (along X)
cheek_w = 2; // [1.2:0.1:5]
// Clearance added to across-flats and thickness of the nut slots
nut_clearance = 0.2; // [0:0.05:0.5]
// Chamfer of the top outer corners of the jaws and of the walls
jaw_chamfer = 1; // [0:0.1:3]
// Edge chamfer of the front and back faces (0 = none)
edge_chamfer = 0.5; // [0:0.1:1.5]

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
wall = 1.2;          // minimum wall between cuts
post_screw = "M4";   // into the post's M4 top
head_h = cap_head_k(post_screw);
arc_drop = 2;        // the cage post mount's: the base, so the axis height, matches it
// pusher
pusher_w = 8;        // foot and tongue width (X)
foot_h = 5;          // foot height (Y)
floor_t = 1;         // floor between the slot and the channel
press_over = 0.2;    // the tongue's stop, past the thinnest filter
// thumbscrew: M3 cap screw in the "M3 cap, Ø12" knob of parts/thumbscrews
ts_screw = "M3";
ts_nut_depth = 3.5;  // back face to the nut center
knob_d = 12; knob_h = 7;
knob_in = knob_h - cap_head_k(ts_screw);   // knob thickness from the shank face to the head seat

is_cage = mount == "cage";

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
// the clamp (seats, splits, jaws, clamp screws): lib/rod_clamps.scad
clamp = rod_clamp(standard, seat_clearance, lip_h, lip_chamfer, lip_land, split_w, jaw_w,
                  clamp_hole_d, clamp_cb_depth, nut_clearance, wall);
function cl(k) = rod_clamp_get(clamp, k);
s     = cl("s");
rod_d = cl("rod_d");
sx    = cl("sx");
sy    = cl("sy");
r_s   = cl("r_s");
top_y = cl("top_y");                 // lip tops = top of the jaws
lip_x = cl("lip_x");                 // inner lip: end of its flat land
x_out = cl("x_out");

// slot and pocket
yf      = -filter_w / 2;             // floor
y_top   = yf + grip;                 // top of the walls
slot_w  = tongue_t + filter_t_max + slot_clearance;
pocket_hl = filter_w / 2 + pocket_clearance;
xw      = pocket_hl + cheek_w;       // half width of the walls above the floor

// along Z (back face z = 0): thumbscrew nut, channel, slot, reference wall
ts_af   = nut_af(ts_screw) + nut_clearance;
ts_t    = nut_t(ts_screw) + nut_clearance;
ts_nut_z1 = ts_nut_depth + ts_t / 2;           // front of the nut slot
zc0     = ts_nut_z1 + wall;                    // back of the channel
z_s0    = zc0 + pusher_clearance + foot_l - tongue_t;   // slot back face (tongue retracted: foot at zc0 + clearance)
z_ref   = z_s0 + slot_w;                       // reference face
zc1     = z_ref - filter_t_min + press_over;   // front of the channel and the slit: the tongue's stop
L       = ceil((z_ref + post_cb_d + 2 * wall) * 2) / 2;
z_post  = (z_ref + L) / 2;                     // post screw, centered in the reference wall
travel_t = zc1 - (z_s0 + tongue_t);            // tongue travel, retracted to the stop

// channel (open below down to the base: the L is loaded from there)
ch_hx   = pusher_w / 2 + pusher_clearance;
ch_top  = yf - floor_t;
slit_hx = pusher_w / 2 + pusher_clearance;
ts_y    = ch_top - foot_h / 2;                 // thumbscrew axis = foot center
recess_d = ceil((travel_t + 1) * 2) / 2;       // screw tip recess in the foot
recess_dia = clearance_d(ts_screw);

// column below the floor: between the inner lips (cage) or as wide as the walls (post)
xc_need = max(xw, post_slot_travel + post_cb_d / 2 + wall, ch_hx + wall);
xc      = is_cage ? min(lip_x, xc_need) : xc_need;

// post screw counterbore: half widths along X, limited by the column, the walls and the seats
travel_max = min(xc, xw, is_cage ? sx - r_s : 1e9) - wall - post_cb_d / 2;
travel  = max(0, min(post_slot_travel, travel_max));
cb_hx   = travel + post_cb_d / 2;
hole_hx = travel + post_hole_d / 2;

// clamp screws along Z: centered when the nuts clear the counterbore in X,
// otherwise behind it (the nut slots open on the back face)
nut_x0  = cl("nut_x0");
nut_hz  = cl("nut_hz");
ccb_r   = cl("ccb_r");
side_by_side = nut_x0 - cb_hx >= wall;
clamp_z = side_by_side ? L / 2 : z_post - post_cb_d / 2 - wall - nut_hz;
nut_zf  = clamp_z + nut_hz;                    // slot floor (front end), open toward z = 0
clamp_hole_end = max(nut_x0 - 2, ch_hx + wall, side_by_side ? cb_hx + wall : 0);

// base: as the cage post mount (cage), or under the channel with post_floor (post)
base_need = is_cage ? min(-(s / 2 + arc_drop) - 0.5 - head_h - post_floor, rod_clamp_base_need(clamp, hinge_t))
                    : ch_top - foot_h - post_floor;
base_y  = floor(base_need * 2) / 2;
split_bot = base_y + hinge_t;
cb_bot  = base_y + post_floor;
axis_h  = -base_y;

// hardware
clamp_lens = rod_clamp_screw_len(clamp, clamp_hole_end);
clamp_len = clamp_lens[2];
post_len  = screw_len(post_floor + 5);
// thumbscrew: shank out of the knob, from the back face to the recess bottom
// with the thinnest filter pressed (the knob then touches the back face)
shank_min = zc1 - press_over - foot_l + recess_d;
ts_len    = screw_len(shank_min + knob_in);

// fit on the rods: the walls pass between the lower rods only if narrower
rod_gap_h = sx - rod_d / 2;                    // half gap between the lower rods
snap_fw   = floor(2 * (rod_gap_h - 0.5 - cheek_w - pocket_clearance) * 2) / 2;
fw_max    = s - rod_d - 1;                     // filter above the lower rods

knob_top  = ts_y + knob_d / 2;

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
wall_tsnut_channel = zc0 - ts_nut_z1;
wall_channel_cb    = (z_post - post_cb_d / 2) - zc1;
wall_channel_side  = xc - ch_hx;
wall_nut_channel   = nut_x0 - ch_hx;
wall_nut_cb   = side_by_side ? nut_x0 - cb_hx : (z_post - post_cb_d / 2) - nut_zf;
wall_nut_top  = top_y - cl("slot_top");
wall_ccb_faces = min(clamp_z, L - clamp_z) - ccb_r;
knob_rod      = norm([sx, sy - ts_y]) - knob_d / 2 - rod_d / 2;

assert(filter_t_min < filter_t_max, "filter_t_min must be smaller than filter_t_max");
assert(!is_cage || filter_w <= fw_max, str("A ", filter_w, " mm filter does not pass above the lower rods of the ", standard,
       " cage: use filter_w <= ", fw_max, " (or mount = post)"));
assert(knob_top <= y_top, str("The knob (Ø", knob_d, ") reaches ", fmt2(knob_top - y_top), " mm above the grip: increase grip"));
assert(!is_cage || knob_rod >= 0.5, str("The knob (Ø", knob_d, ") comes within ", fmt2(knob_rod), " mm of the lower rods: the ", standard, " cage is too small, use mount = post"));
assert(pusher_w + 2 * pusher_clearance < 2 * pocket_hl, "The filter is narrower than the pusher's tongue");
assert(wall_channel_side >= wall, str("The pusher channel leaves ", fmt2(wall_channel_side), " mm to the column sides (min ", wall, "): this standard is too small"));
assert(travel_max >= 0, str("The post screw counterbore (Ø", post_cb_d, ") does not fit in the column: reduce post_cb_d"));
if (is_cage) {
    assert(lip_x > 1, "lip_land is too wide: the inner lips meet. Reduce lip_land");
    assert(wall_nut_channel >= wall, str("The clamp nuts come within ", fmt2(wall_nut_channel), " mm of the pusher channel (min ", wall, ")"));
    assert(wall_nut_cb >= wall, str("The clamp nuts come within ", fmt2(wall_nut_cb), " mm of the post screw counterbore (min ", wall, ")"));
    assert(wall_nut_top >= wall, str("The clamp nut slots come within ", fmt2(wall_nut_top), " mm of the lip tops (min ", wall, ")"));
    assert(wall_ccb_faces >= wall, "The holder is too short for the clamp head counterbores along the rods");
    assert(cl("wall_head_split") >= wall, str("The clamp head counterbore comes too close to the split (wall ", fmt2(cl("wall_head_split")), " mm): reduce clamp_cb_depth or increase jaw_w"));
    assert(clamp_len != undef, str("No stock ", cl("screw"), " length between ", fmt1(clamp_lens[0]), " (through the nut) and ", fmt1(clamp_lens[1]), " mm (end of the hole)"));
}

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
if (travel < post_slot_travel) echo(str("Note: post_slot_travel limited to +-", fmt2(travel), " so the counterbore keeps ", wall, " mm from the column sides"));
if (is_cage && xw > rod_gap_h - 0.5)
    echo(str("Note: the walls are ", fmt1(2 * xw), " wide above the floor and the lower rods leave ", fmt1(2 * rod_gap_h),
             ": the holder does not snap on from below between the rods, slide it on from a rod end (filter_w <= ", snap_fw, " snaps on)"));
echo(str(standard, " slot filter holder (", is_cage ? "on the lower rods" : "post only", ") for a ", filter_w, " mm square filter ", filter_t_min, " to ", filter_t_max,
         " thick: optical axis ", axis_h, " mm above the base, ", fmt1(is_cage ? 2 * x_out : 2 * xc), " wide, ", L, " long"));
echo(str("Slot ", fmt2(slot_w), " wide (tongue ", tongue_t, " + filter ", filter_t_max, " + ", slot_clearance, "), floor at y = ", fmt2(yf), ", grip ", grip,
         ". Clear aperture: ", filter_w, " x ", filter_w - grip, " (from y = ", fmt2(y_top), "), largest centered circle Ø", fmt2(filter_w - 2 * grip),
         ". Reference face at z = ", fmt2(z_ref)));
echo(str("Thumbscrew: ", ts_screw, " cap screw in the 'M3 cap, Ø", knob_d, "' knob (parts/thumbscrews), shank out of the knob >= ", fmt1(shank_min),
         ": ", ts_screw, " x ", ts_len, " (set screw_l = ", ts_len, " there). ", ts_screw, " nut ", ts_nut_depth, " from the back face; tongue travel ",
         fmt2(travel_t), "; the screw tip sits in a Ø", recess_dia, " x ", recess_d, " recess in the foot: back the knob off at most ", recess_d,
         " mm (", recess_d / 0.5, " turns) from where it presses, or the L drops out below"));
echo(str(is_cage ? str("Clamp: 2x ", cl("screw"), " x ", clamp_len, " cap screw from the outer faces (", fmt1(clamp_lens[0]), " to ", fmt1(clamp_lens[1]),
                       " mm), ", cl("screw"), " nuts at z = ", fmt2(clamp_z), ", open on the back face. ") : "",
         "Post: ", post_screw, " x ", post_len, " cap screw from above at z = ", fmt2(z_post), ", floor ", post_floor, ", slot +-", fmt2(travel)));
echo(str("Walls: thumbscrew nut to channel ", fmt2(wall_tsnut_channel), ", channel to post counterbore ", fmt2(wall_channel_cb),
         ", channel to column sides ", fmt2(wall_channel_side),
         is_cage ? str(", clamp nut to channel ", fmt2(wall_nut_channel), ", clamp nut to post counterbore ", fmt2(wall_nut_cb), side_by_side ? "" : " (along the rods)",
                       ", clamp head to split ", fmt2(cl("wall_head_split")), ", knob to rods ", fmt2(knob_rod)) : ""));

// ---------------------------------------------------------------------
// Holder
// ---------------------------------------------------------------------
// walls above the floor, top outer corners chamfered
module walls2d() {
    c = jaw_chamfer;
    polygon([[-xw, yf - eps], [xw, yf - eps], [xw, y_top - c], [xw - c, y_top], [-xw + c, y_top], [-xw, y_top - c]]);
}

module profile2d() {
    if (is_cage) difference() {
        union() {
            rod_clamp_body2d(clamp, base_y, jaw_chamfer);
            // column between the inner lips, up to the floor
            translate([-xc, top_y - eps]) square([2 * xc, yf - top_y + 2 * eps]);
            walls2d();
        }
        rod_clamp_seats2d(clamp, split_bot);
    } else union() {
        translate([-xc, base_y]) square([2 * xc, yf - base_y + eps]);
        walls2d();
    }
}

// stadium along X in the XZ plane at z = z_post, extruded along Y from y0 to y1
module slot_y(hx, r, y0, y1) {
    translate([0, y1, z_post]) rotate([90, 0, 0]) linear_extrude(y1 - y0)
        hull() for (x = [-1, 1]) translate([x * (hx - r), 0]) circle(r);
}

module holder_cuts() {
    // pocket for the filter, closed at both ends by the cheeks
    translate([-pocket_hl, yf, z_s0]) cube([2 * pocket_hl, y_top - yf + 1, slot_w]);
    // slit for the tongue through the floor, over its travel
    translate([-slit_hx, ch_top - eps, z_s0]) cube([2 * slit_hx, floor_t + 2 * eps, zc1 - z_s0]);
    // channel for the foot, open down through the base (the L is loaded from below)
    translate([-ch_hx, base_y - 1, zc0]) cube([2 * ch_hx, ch_top - base_y + 1, zc1 - zc0]);
    // thumbscrew: hole from the back face to the channel, captive nut (corner down, open on the top)
    translate([0, ts_y, -1]) cylinder(d = clearance_d(ts_screw), h = zc0 + 2, $fn = 48);
    translate([-ts_af / 2, ts_y - nut_ac(nut_af(ts_screw) + nut_clearance) / 2 - 0.1, ts_nut_depth - ts_t / 2])
        cube([ts_af, y_top - ts_y + nut_ac(nut_af(ts_screw) + nut_clearance) / 2 + 1.1, ts_t]);
    // post screw: oval slot through the floor, oval counterbore up to the top
    slot_y(hole_hx, post_hole_d / 2, base_y - 1, cb_bot + eps);
    slot_y(cb_hx, post_cb_d / 2, cb_bot, y_top + 1);
    // clamp screws, head counterbores and captive nuts open on the back face (z = 0)
    if (is_cage) translate([0, 0, L]) mirror([0, 0, 1]) rod_clamp_screw_cuts(clamp, L - clamp_z, clamp_hole_end, L - nut_zf, L);
}

module holder() {
    difference() {
        render(convexity = 6) chamfered_extrude(L, edge_chamfer, chamfer_steps, eps) profile2d();
        holder_cuts();
    }
}

// ---------------------------------------------------------------------
// Pusher (L): foot along Z in the channel, tongue up through the slit.
// Drawn at the position that presses a filter of thickness t.
// ---------------------------------------------------------------------
function tongue_front(t) = z_ref - t;

module pusher(t = filter_t_min - press_over) {
    tf = tongue_front(t);
    hx = pusher_w / 2;
    difference() {
        union() {
            // foot, its top against the channel ceiling
            translate([-hx, ch_top - foot_h, tf - foot_l]) cube([2 * hx, foot_h, foot_l]);
            // tongue, up to just below the top of the walls
            translate([-hx, ch_top - foot_h + eps, tf - tongue_t]) cube([2 * hx, y_top - 0.2 - ch_top + foot_h - eps, tongue_t]);
        }
        // recess for the screw tip in the back of the foot
        translate([0, ts_y, tf - foot_l - 1]) cylinder(d = recess_dia, h = recess_d + 1, $fn = 48);
    }
}

// ---------------------------------------------------------------------
// Ghosts for the assembly: filter, thumbscrew, rods, post
// ---------------------------------------------------------------------
module ghost_filter(t) {
    translate([-filter_w / 2, yf, z_ref - t]) cube([filter_w, filter_w, t]);
}

module ghost_thumbscrew(t) {
    // the screw tip on the recess bottom; screw_l = ts_len
    tip = tongue_front(t) - foot_l + recess_d;
    shank = ts_len - knob_in;
    translate([0, ts_y, tip - shank]) mirror([0, 0, 1]) {
        cylinder(d = knob_d, h = knob_h);
    }
    translate([0, ts_y, tip - shank]) cylinder(d = screw_d(ts_screw), h = shank);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = s >= 60 ? 3 : 2;
module dims() {
    xr = (is_cage ? x_out : xc) + 3;
    dim_z = L + 0.5;
    dim_linear([xr, 0], [xr, base_y], fmt1(axis_h), dim_size, dim_z);
    dim_linear([-filter_w / 2, y_top + 2], [filter_w / 2, y_top + 2], str("filter ", filter_w), dim_size, dim_z);
    dim_linear([-xw - 2, y_top], [-xw - 2, yf], fmt1(grip), dim_size * 0.6, dim_z);
    note_block([str(standard, " slot filter holder, ", L, " long"),
                str("Axis ", fmt1(axis_h), " above the base"),
                str("Slot ", fmt2(slot_w), ", grip ", grip),
                str("Clear ", filter_w, " x ", filter_w - grip, ", Ø", fmt1(filter_w - 2 * grip)),
                str("Thumbscrew ", ts_screw, " x ", ts_len),
                is_cage ? str("Clamp 2x ", cl("screw"), " x ", clamp_len) : "",
                str("Post ", post_screw, " x ", post_len, ", slot +-", fmt2(travel))],
               [xr + 3 * dim_size, 0], dim_size, dim_z);
    // slot width and length along the axis, standing beside the left end
    xl = -(is_cage ? x_out : xc) - 2;
    translate([0, 0, z_s0]) dim_vertical([xl, y_top], slot_w, fmt2(slot_w), dim_size * 0.6);
    dim_vertical([xl, base_y - 1], L, fmt1(L), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
// With section: the x >= 0 half, the cut face (a 0.05 slice) in a lighter
// color so it reads apart from the faces behind it.
module cut_view(col, cap_col) {
    if (section) {
        color(cap_col) intersection() { children(); translate([0, -500, -500]) cube([0.05, 1000, 1000]); }
        color(col) intersection() { children(); translate([0.05, -500, -500]) cube(1000); }
    } else color(col) children();
}

t_show = filter_t_max;   // filter in the assembly

if (part == "assembly") {
    if (show_dims && !section) %dims();
    cut_view("SteelBlue", "LightSteelBlue") holder();
    cut_view("DarkOrange", "Orange") pusher(t_show);
    color("LightSkyBlue", 0.45) half_section(section) ghost_filter(t_show);
    color("DimGray", 0.5) half_section(section) ghost_thumbscrew(t_show);
    if (is_cage) for (x = section ? [sx] : [-sx, sx], y = [-s / 2, s / 2]) %translate([x, y, -30]) cylinder(d = rod_d, h = L + 60);
    %translate([0, base_y, z_post]) rotate([90, 0, 0]) cylinder(d = 12.7, h = 40);
} else if (part == "holder") {
    // lying on its front face
    if (show_dims) %translate([0, 0, L]) rotate([0, 180, 0]) dims();
    translate([0, 0, L]) rotate([0, 180, 0]) holder();
} else if (part == "pusher") {
    // on its side: the L profile on the bed
    translate([0, 0, pusher_w / 2]) rotate([0, 90, 0]) translate([0, -(ch_top - foot_h), -(zc1 - foot_l)]) pusher();
}
