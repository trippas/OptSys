// =====================================================================
//  OptSys - cage foot (OptSys 50)
//
//  Stands a cage on the table without posts, its axis at a set height. A
//  cage post mount drops inside a low border and its own M4 screw, from
//  above, goes into a captive nut under the foot: the same fixing as on the
//  base of the spectrometer case, and by default the same height, so an arm
//  on two feet lines up with the slit of the spectrometer.
//  Design note: docs/design/cage_foot.md.
//
//  Printed as used, single material, no supports.
//  Coordinates: table = z 0, rods along Y, mount centered on the origin.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "foot"; // [foot:Foot, assembly:Assembly (view\, with ghost mount)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Foot] */
// Height of the optical axis over the table. 44.4 = the spectrometer case
axis_h = 44.4; // [44.4:0.1:80]
// Length along the rods
length = 36; // [20:1:80]

/* [Mount] */
// Height of the border around the mount: below the heads of its clamp screws, so they can come out
border_h = 1.6; // [0.96:0.16:1.6]
// Clearance of the mount inside its border, each side
mount_fit = 0.2; // [0.1:0.05:0.5]

/* [Quality] */
// Layer height: the roof over the nut lands on a layer
layer_h = 0.16; // [0.08:0.01:0.32]
// Edge chamfer (0 = none)
edge_chamfer = 0.2; // [0:0.1:1]
$fn = 96;
// Steps of the edge chamfer
chamfer_steps = 5;

/* [Hidden] */
eps = 0.02;
screw = "M4";
// cage_post_mount on 50 mm: width, length, axis over its base, floor under the screw head
mount_w = 62;
mount_l = 12;
mount_axis = 38;
mount_floor = 4;
screw_l = 10;                // its post screw
border_t = 2;
corner_r = 4;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
foot_t = axis_h - mount_axis;
foot_w = mount_w + 2 * (mount_fit + border_t);
nut_h  = nut_t(screw);
// roof of the nut: the screw fills the nut and stops 0.1 or more before the end of the pocket
nut_roof = ceil((foot_t - (screw_l - mount_floor) + nut_h + 0.1) / layer_h - 1e-6) * layer_h;
web      = foot_t - nut_roof;
in_nut   = screw_l - mount_floor - web;

// ---------------------------------------------------------------------
// Checks and summary
// ---------------------------------------------------------------------
assert(nut_roof >= nut_h + 0.1, "axis_h is too low: the nut sticks out under the foot");
assert(web >= 2 * layer_h + 0.5, "axis_h, layer_h: too little material over the nut");
assert(length >= mount_l + 2 * (mount_fit + border_t), "length: the border does not fit");

echo(str("50mm cage foot: ", fmt1(foot_w), " x ", length, " x ", fmt1(foot_t + border_h), ", optical axis ", axis_h, " over the table; M4 x ", screw_l,
         " cap screw of the post mount from above and 1x M4 nut from below, ", fmt1(in_nut), " of screw in the nut, ", fmt2(web), " of material over it"));

// ---------------------------------------------------------------------
// Foot
// ---------------------------------------------------------------------
module plan2d(w, l, r) offset(r) square([w - 2 * r, l - 2 * r], center = true);
module nut2d() rotate(30) circle(d = nut_ac(nut_af(screw) + nut_fit_bed()), $fn = 6);

module cage_foot() {
    difference() {
        union() {
            chamfered_extrude(foot_t, edge_chamfer, chamfer_steps) plan2d(foot_w, length, corner_r);
            translate([0, 0, foot_t - eps]) linear_extrude(border_h + eps) difference() {
                plan2d(foot_w, mount_l + 2 * (mount_fit + border_t), 2);
                square([mount_w + 2 * mount_fit, mount_l + 2 * mount_fit], center = true);
            }
        }
        translate([0, 0, -1]) cylinder(d = clearance_d(screw), h = foot_t + 2, $fn = 48);
        translate([0, 0, -1]) linear_extrude(nut_roof + 1) nut2d();
        translate([0, 0, nut_roof - eps]) bridge_layers(clearance_d(screw), layer_h) nut2d();
    }
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
module dims() {
    z = foot_t + border_h + 0.5;
    dim_linear([-foot_w / 2, -length / 2 - 4], [foot_w / 2, -length / 2 - 4], fmt1(foot_w), 2, z);
    dim_linear([foot_w / 2 + 4, -length / 2], [foot_w / 2 + 4, length / 2], fmt1(length), 2, z);
    note_block([str("50mm cage foot, ", fmt1(foot_t), " under the mount"), str("Axis ", axis_h, " over the table"), str("M4 x ", screw_l, " + M4 nut")],
               [foot_w / 2 + 12, 0], 2, z);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (show_dims) %dims();
if (part == "assembly") {
    color("SteelBlue") cage_foot();
    %translate([-mount_w / 2, -mount_l / 2, foot_t]) difference() {
        cube([mount_w, mount_l, 9]);
        translate([mount_w / 2, mount_l / 2, mount_floor]) cylinder(d = 12, h = 10);
    }
} else cage_foot();

// Hardware the assembly does not draw, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    ["cap", 4, screw_l, [0, 0, foot_t + mount_floor], [0, 0, -1]],
    ["nut", 4, 0, [0, 0, nut_roof - nut_h / 2], [0, 0, 1]]
]);
