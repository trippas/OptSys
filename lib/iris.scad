// OptSys - iris diaphragm: leaf geometry and kinematics
// (docs/design/iris_cage_plate.md; tools/iris_check.py simulates the same
// geometry in 2D and checks light leaks, roundness and the leaf stack).
//
// Front view, optical axis +Z toward the viewer. Leaf 0 fully open has its
// pivot at [pivot_r, 0]; leaf i is turned by 360 i / leaves about the axis.
// Closing turns each leaf by beta counterclockwise about its pivot, and the
// rotor by lever_travel * beta / beta_stop, also counterclockwise.
//
// Leaf (fully open): annular sector from the pivot angle over `span`
// degrees, inner edge at edge_r (just outside the aperture), outer edge at
// outer_r, plus a boss of radius boss_r around the pivot.
//
// Aperture: the leaves' inner arcs are centred on the axis fully open; a
// leaf turned by beta moves its arc centre 2 pivot_r sin(beta / 2) off the
// axis, so the aperture radius is edge_r - 2 pivot_r sin(beta / 2) (as long
// as the leaves are long enough to keep their tips covered: iris_check.py).

// Point p turned by a degrees about o (2D).
function iris_rot2(p, a, o = [0, 0]) =
    let(v = p - o) o + [v[0] * cos(a) - v[1] * sin(a), v[0] * sin(a) + v[1] * cos(a)];

// Leaf rotation that leaves an aperture of diameter d.
function iris_beta(d, edge_r, pivot_r) = 2 * asin((edge_r - d / 2) / (2 * pivot_r));
// Aperture diameter with the leaves turned by beta.
function iris_aperture(beta, edge_r, pivot_r) = 2 * (edge_r - 2 * pivot_r * sin(beta / 2));

// Drive pin of leaf 0 with the leaf turned by beta (fixed frame).
function iris_drive_pin(beta, pivot_r, drive_r, drive_angle) =
    iris_rot2(drive_r * [cos(drive_angle), sin(drive_angle)], beta, [pivot_r, 0]);

// Path of the drive pin of leaf 0 from beta b0 to b1, n steps:
// in the fixed frame (the stator window) or in the rotor frame (the rotor
// slot; k = rotor degrees per leaf degree).
function iris_window_path(b0, b1, pivot_r, drive_r, drive_angle, n = 40) =
    [for (i = [0:n]) iris_drive_pin(b0 + (b1 - b0) * i / n, pivot_r, drive_r, drive_angle)];
function iris_slot_path(b0, b1, k, pivot_r, drive_r, drive_angle, n = 40) =
    [for (i = [0:n]) let(b = b0 + (b1 - b0) * i / n) iris_rot2(iris_drive_pin(b, pivot_r, drive_r, drive_angle), -k * b)];

// Smallest distance between two point lists (paths sampled finely enough).
function iris_path_dist(A, B) = min([for (a = A, b = B) norm(a - b)]);
// Smallest and largest distance of a path from the axis.
function iris_path_rmin(P) = min([for (p = P) norm(p)]);
function iris_path_rmax(P) = max([for (p = P) norm(p)]);

// Leaf outline, fully open, pivot at [pivot_r, 0].
module iris_leaf2d(edge_r, outer_r, span, pivot_r, boss_r, n = 90) {
    polygon(concat([for (i = [0:n]) outer_r * [cos(span * i / n), sin(span * i / n)]],
                   [for (i = [n:-1:0]) edge_r * [cos(span * i / n), sin(span * i / n)]]));
    translate([pivot_r, 0]) circle(boss_r);
}

// A path widened to radius r: hull of consecutive circles.
module iris_path2d(P, r) {
    for (i = [0:len(P) - 2]) hull() {
        translate(P[i]) circle(r);
        translate(P[i + 1]) circle(r);
    }
}

// One leaf, fully open, pivot at [pivot_r, 0]: z = 0 at its back face, thickness t,
// a pivot pin and a drive pin of diameter pin_d toward -Z (lengths pivot_l and
// drive_l), with a cone at the root (`root`) and a chamfer at the tip (`tip`).
module iris_leaf(edge_r, outer_r, span, pivot_r, boss_r, drive_pt, t, pin_d, pivot_l, drive_l, root = 0.3, tip = 0.2, eps = 0.01) {
    r = pin_d / 2;
    module pin(l) {
        translate([0, 0, -(l - tip)]) cylinder(r = r, h = l - tip + eps, $fn = 32);
        translate([0, 0, -l]) cylinder(r1 = r - tip, r2 = r, h = tip + eps, $fn = 32);
        translate([0, 0, -root]) cylinder(r1 = r, r2 = r + root, h = root + eps, $fn = 32);
    }
    linear_extrude(t) iris_leaf2d(edge_r, outer_r, span, pivot_r, boss_r);
    translate([pivot_r, 0]) pin(pivot_l);
    translate(drive_pt) pin(drive_l);
}
