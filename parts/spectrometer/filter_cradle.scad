// =====================================================================
//  OptSys - filter cradle for measuring filters in the collimated beam
//  (OptSys 50)
//
//  The filter leans on a support by its own weight: nothing to tighten,
//  any thickness up to 3, sizes from 20 x 20 to 100 x 100. Two stations on
//  one base: "0 deg" (really lean0 = 5 deg, so gravity seats the glass) and
//  45 deg. Two printed pieces, 2x M3 cap screws and nuts:
//    plate - the 0 deg station, printed flat on its back face, so the face
//            the filter rests on is a flat top surface;
//    base  - rod rest and 45 deg ramp, printed as used.
//  The base sits over the two lower rods with a notch for each one: two
//  45 deg flanks rest on the rod and two vertical sides hold it, a snug fit.
//  This stretch of the cage has no upper rods.
//  Design note: docs/design/filter_cradle.md.
//
//  Single material (black), no supports.
//  Coordinates: optical axis = Z through the origin, lower rods at
//  (+-25, -25), light toward +Z.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view\, with ghost filter\, rods and beam), base:Base (print), plate:Plate (print)]
// Ghost filter in the assembly
show = "45deg"; // [0deg:0 deg station, 45deg:45 deg station, both:Both]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Filter] */
// Ghost filter width, across the rods
filter_w = 100; // [20:0.5:110]
// Ghost filter height, from its lower edge
filter_h = 100; // [20:0.5:100]
// Ghost filter thickness (any up to 3 rests the same way)
filter_t = 1.5; // [0.3:0.1:3]

/* [Stations] */
// Lean of the "0 deg" station: gravity seats the glass
lean0 = 5; // [3:0.5:10]
// Collimated beam: set the iris to this
beam_d = 10; // [5:0.5:12]
// Width of the open-topped beam window (round bottom)
window_w = 14; // [12:0.5:18]

/* [Plate] */
// Thickness of the 0 deg plate
plate_t = 5; // [4.5:0.5:8]
// Material between the joint face and the screw nuts
nut_wall = 2.5; // [1.5:0.5:4]

/* [Quality] */
// Edge chamfer of the plate and the ends of the base (0 = none)
edge_chamfer = 0.2; // [0:0.1:1]
$fn = 96;
// Steps of the edge chamfer
chamfer_steps = 5;

/* [Hidden] */
eps = 0.02;
screw = "M3";
// cross section
s      = cage_rod_spacing("50mm");
rod_d  = cage_rod_d("50mm");
width  = 48;            // body: ramp, plate and nuts
rail_w = 60;            // foot with the rod notches; under the 63 of a cage plate
rail_h = 6;             // its vertical side, then 45 deg in to the body
base_y = -26;           // flat bottom, above the arc of the post mount
base_top = -14;
// supports
ledge   = 3.5;          // holds glass up to 3 thick
floor_a = 25;           // ledge floor of the plate, from its normal (overhang in print)
y0 = -9.5;  z0 = 7;     // corner of the 0 deg station, on the reference face
y45 = -8;   z45 = 20;   // corner of the 45 deg station
top0 = 6;               // top of the plate beside the window
horn_top = 30;          // side horns, for large filters; under the cage (31.5)
horn_x = 18;            // small filters are pinched between the horns
top45 = 30;             // the ramp reaches past the centre of a 100 filter
v_bot = -16;            // lower edge of the plate, from the corner, along its face
rod_free = 0.6;         // the plate stays clear of the rods: only the base rests on them
notch_r = rod_d / 2 + rod_play() / 2;
notch_lead = 0.4;       // chamfer at the mouth of the notches
screw_x = 14;
screw_y = -20;
nut_fit = nut_fit();

n_af = nut_af(screw); n_t = nut_t(screw);
hole_d = clearance_d(screw);
cb_d = cap_head_d(screw) + 0.7;
cb_h = cap_head_k(screw) + 0.2;
nut_ac = nut_ac(n_af + nut_fit);
slot_t = n_t + nut_fit;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
cline = 2 * (s / 2 - rod_d / 2 * cos(45));  // |x| - y = cline: the line that clears the rods
xo = width / 2;
xr = rail_w / 2;
len = z45 + (top45 - y45) + 2.5;            // far end of the base
function v_of(y) = (y - y0) / cos(lean0);   // height -> distance along the plate face
sv = v_of(screw_y);
under_head = plate_t - cb_h;
clamp_len = screw_len(under_head + nut_wall + slot_t);
hole_depth = clamp_len - under_head + 1;    // hole in the base, from the joint face

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(xr - s / 2 - notch_r - notch_lead >= 1.2, "The outer wall of the rod notches is too thin");
assert(sv + cb_d / 2 < -ledge - 0.3, "The screw heads reach the ledge");
assert(under_head >= 1.2, "Too little plate under the screw heads: increase plate_t");
assert(screw_y - nut_ac / 2 >= base_y + 1.2, "The nuts are too close to the base face");
assert((top45 - y45) / sin(45) >= filter_h / 2 + 3, "The filter is too high for the 45 deg ramp: it would tip over: reduce filter_h");
assert(y45 + filter_h * cos(45) >= beam_d / 2 + 0.5, "The filter is too low to cover the beam at 45 deg: reduce beam_d");
assert(window_w >= beam_d + 2, "The window clips the beam: increase window_w");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str("50mm filter cradle: ", rail_w, " wide, ", top45 - base_y, " high; filters 20 x 20 to 100 x 100 x 3; beam Ø", beam_d,
         "; 0 deg station at ", lean0, " deg, 45 deg ramp; 2x ", screw, " x ", clamp_len, " cap screw and 2x ", screw, " nut"));

// ---------------------------------------------------------------------
// Plate (0 deg station)
// ---------------------------------------------------------------------
// beam window, around the axis: round bottom, open on top
module window2d() {
    circle(d = window_w);
    translate([-window_w / 2, 0]) square([window_w, 80]);
}

// plate frame: X, v up along the reference face, p out of it (p = 0 is the face)
module in_plate() {
    multmatrix([[1, 0, 0, 0],
                [0, cos(lean0), sin(lean0), y0],
                [0, sin(lean0), -cos(lean0), z0],
                [0, 0, 0, 1]]) children();
}

module plate_outline() {
    bx = cline - rod_free + (y0 + v_bot);
    polygon([[-bx, v_bot], [bx, v_bot], [xo, v_bot + (xo - bx)],
             [xo, v_of(horn_top)], [horn_x, v_of(horn_top)], [horn_x, v_of(top0)],
             [-horn_x, v_of(top0)], [-horn_x, v_of(horn_top)], [-xo, v_of(horn_top)],
             [-xo, v_bot + (xo - bx)]]);
}

module plate_local() {
    difference() {
        union() {
            translate([0, 0, -plate_t]) chamfered_extrude(plate_t, edge_chamfer, chamfer_steps) plate_outline();
            // ledge: its floor slopes down to the face, so the glass slides to it
            rotate([0, -90, 0]) translate([0, 0, -xo]) linear_extrude(2 * xo)
                polygon([[-0.3, -ledge], [ledge, -ledge], [ledge, ledge * tan(floor_a)], [0, 0], [-0.3, 0]]);
        }
        translate([0, v_of(0), -plate_t - 1]) linear_extrude(plate_t + ledge + 2) window2d();
        for (x = [-screw_x, screw_x]) translate([x, sv, -plate_t - 1]) {
            cylinder(d = hole_d, h = plate_t + 2, $fn = 48);
            translate([0, 0, plate_t + 1 - cb_h]) cylinder(d = cb_d, h = cb_h + 1, $fn = 48);
        }
    }
}

module filter_cradle_plate() { in_plate() plate_local(); }

// ---------------------------------------------------------------------
// Base (rod rest and 45 deg ramp)
// ---------------------------------------------------------------------
// an [z, y] profile extruded along X
module side(pts) { rotate([0, -90, 0]) translate([0, 0, -xo]) linear_extrude(2 * xo) polygon(pts); }

module joint_cuts() { // in the plate frame: screw holes and nut slots, open on the top, corner down
    for (x = [-screw_x, screw_x]) translate([x, sv, -plate_t]) {
        translate([0, 0, -hole_depth]) cylinder(d = hole_d, h = hole_depth + 1, $fn = 48);
        translate([0, 0, -nut_wall - slot_t]) linear_extrude(slot_t) kin_nut_slot2d(nut_ac, 90, 14);
    }
}

// notch over a lower rod, rod axis at the origin: the 45 deg flanks touch the
// rod and print without support, the vertical sides hold it
module rod_notch2d() {
    r = notch_r;
    b = base_y + s / 2;       // bottom face, from the rod axis
    polygon([[-r - notch_lead, b - eps], [r + notch_lead, b - eps], [r, b + notch_lead],
             [r, r * (sqrt(2) - 1)], [0, r * sqrt(2)], [-r, r * (sqrt(2) - 1)], [-r, b + notch_lead]]);
}

module filter_cradle_base() {
    difference() {
        union() {
            chamfered_extrude(len, edge_chamfer, chamfer_steps)
                polygon([[-xr, base_y], [xr, base_y], [xr, base_y + rail_h],
                         [xo, base_top], [-xo, base_top], [-xr, base_y + rail_h]]);
            side([[z45 - ledge * cos(45), base_top - eps],
                  [z45 - ledge * cos(45), y45 + ledge * sin(45)],
                  [z45, y45],
                  [z45 + (top45 - y45), top45],
                  [len, top45],
                  [len, base_top - eps]]);
        }
        // everything in front of the back face of the plate
        in_plate() translate([-60, -60, -plate_t]) cube([120, 140, 60]);
        in_plate() joint_cuts();
        translate([0, 0, -5]) linear_extrude(len + 10) window2d();
        for (x = [-s / 2, s / 2]) translate([x, -s / 2, -5]) linear_extrude(len + 10) rod_notch2d();
    }
}

// ---------------------------------------------------------------------
// Ghosts
// ---------------------------------------------------------------------
module glass0() { // outer lower edge on the floor, face side on the plate
    in_plate() rotate([0, -90, 0]) translate([0, 0, -filter_w / 2]) linear_extrude(filter_w)
        translate([0, filter_t * tan(floor_a)]) square([filter_t, filter_h]);
}

module glass45() {
    a = [z45, y45]; u = [cos(45), sin(45)]; n = [-cos(45), sin(45)];
    rotate([0, -90, 0]) translate([0, 0, -filter_w / 2]) linear_extrude(filter_w)
        polygon([a, a + filter_h * u, a + filter_h * u + filter_t * n, a + filter_t * n]);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
module dims() {
    z = len + 0.5;
    xd = xr + 4;
    dim_linear([xd, 0], [xd, base_y], fmt1(-base_y), 2, z);
    dim_linear([-xr, base_y - 4], [xr, base_y - 4], fmt1(rail_w), 2, z);
    note_block([str("50mm filter cradle, ", top45 - base_y, " high"),
                str("Beam Ø", beam_d, ", 0 deg station at ", lean0, " deg"),
                str("2x ", screw, " x ", clamp_len, " + 2x ", screw, " nut")], [xd + 8, 0], 2, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();

if (part == "assembly") {
    color("SteelBlue") filter_cradle_base();
    color("Goldenrod") filter_cradle_plate();
    for (x = [-s / 2, s / 2]) %translate([x, -s / 2, -15]) cylinder(d = rod_d, h = len + 40);
    if (show != "45deg") %glass0();
    if (show != "0deg") %glass45();
    %translate([0, 0, -15]) cylinder(d = beam_d, h = len + 40);
} else if (part == "base") rotate([90, 0, 0]) translate([0, -base_y, 0]) filter_cradle_base();
else if (part == "plate") translate([0, 0, plate_t]) plate_local();

// Hardware the assembly does not draw, for the part viewer (lib/hardware.scad)
function in_asm(x, p) = [x, y0 + sv * cos(lean0) + p * sin(lean0), z0 + sv * sin(lean0) - p * cos(lean0)];
if (part == "assembly") viewer_hardware([
    for (x = [-screw_x, screw_x]) ["cap", screw_d(screw), clamp_len, in_asm(x, -cb_h), [0, -sin(lean0), cos(lean0)]],
    for (x = [-screw_x, screw_x]) ["nut", screw_d(screw), 0, in_asm(x, -plate_t - nut_wall - slot_t / 2), [0, -sin(lean0), cos(lean0)]]
]);
