// OptSys - generic 2D/3D geometry helpers.

// Morphological closing: fills concave corners of the children with radius r.
module closing2d(r) { offset(r = -r) offset(r = r) children(); }

// Pie slice of radius r from angle a0 to a1 (degrees).
module sector2d(r, a0, a1, n = 48) {
    polygon(concat([[0, 0]], [for (i = [0:n]) let(a = a0 + (a1 - a0) * i / n) r * [cos(a), sin(a)]]));
}

// Ring slice between radii r0 and r1, from angle a0 to a1.
module annular_sector2d(r0, r1, a0, a1) {
    difference() { sector2d(r1, a0, a1); circle(r0); }
}

// Square of side s centered on the origin, with 45 deg corner chamfers of leg c.
module chamfered_square2d(s, c) {
    h = s / 2;
    polygon([[h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c],
             [-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c]]);
}

// Roof over a horizontal round hole of radius r (axis on the origin, up =
// +Y), so it prints without supports: the region between the circle and
// its two 45 deg tangents, up to y = top. top = r: flat top (a bridge
// 2 r (sqrt(2) - 1) wide); top = r sqrt(2): pointed (teardrop). Only the
// cap: union it with the hole.
module teardrop_cap2d(r, top) {
    c = r / sqrt(2);
    t = min(top, r * sqrt(2));
    w = 2 * c - t;                  // half width at y = t
    polygon(w > 0.001 ? [[c, c], [w, t], [-w, t], [-c, c]] : [[c, c], [0, t], [-c, c]]);
}

// Repeats the children mirrored into the four XY quadrants (D2 symmetry).
module mirror4() {
    for (mx = [0, 1], my = [0, 1])
        mirror([mx, 0, 0]) mirror([0, my, 0]) children();
}

// Box from p0 to p1 with all 12 edges chamfered at 45 deg (leg c). Convex.
module chamfered_box(p0, p1, c) {
    s = p1 - p0;
    translate(p0) if (c <= 0) cube(s);
    else hull() {
        translate([0, c, c]) cube([s[0], s[1] - 2 * c, s[2] - 2 * c]);
        translate([c, 0, c]) cube([s[0] - 2 * c, s[1], s[2] - 2 * c]);
        translate([c, c, 0]) cube([s[0] - 2 * c, s[1] - 2 * c, s[2]]);
    }
}

// Extrudes a 2D outline drawn in the YZ plane (2D x -> Y, 2D y -> Z)
// along +X, from x0 to x1.
module yz_extrude(x0, x1) {
    translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
}

// Extrudes a 2D outline drawn in the XZ plane (2D x -> X, 2D y -> Z)
// along Y, centered on y = 0, total width w.
module xz_extrude(w) {
    rotate([90, 0, 0]) linear_extrude(w, center = true) children();
}

// Section view: keeps only the x >= 0 half of the children (cut by the
// plane x = 0, through the optical axis) when `on`.
module half_section(on = true) {
    if (on) intersection() { children(); translate([0, -500, -500]) cube(1000); }
    else children();
}

// Distances for wall checks (asserts and echoes).
// Distance from point p to segment a-b (2D).
function seg_point_dist(p, a, b) =
    let(ab = b - a, t = max(0, min(1, ((p - a) * ab) / (ab * ab)))) norm(p - (a + t * ab));
// True if two convex 2D polygons (lists of points) overlap (separating axes).
function convex_overlap(P, Q) =
    let(axes = [for (S = [P, Q]) for (i = [0:len(S) - 1]) let(e = S[(i + 1) % len(S)] - S[i]) [-e[1], e[0]]])
    len([for (n = axes) let(pp = [for (p = P) p * n], qq = [for (q = Q) q * n])
        if (max(pp) < min(qq) || max(qq) < min(pp)) 1]) == 0;
// Distance between two convex 2D polygons (0 if they overlap).
function convex_dist(P, Q) = convex_overlap(P, Q) ? 0 : min(concat(
    [for (p = P, i = [0:len(Q) - 1]) seg_point_dist(p, Q[i], Q[(i + 1) % len(Q)])],
    [for (q = Q, i = [0:len(P) - 1]) seg_point_dist(q, P[i], P[(i + 1) % len(P)])]));
// Prism = [convex polygon in the XZ plane, [y0, y1]]. Distance between two
// prisms (exact for these shapes; 0 if they overlap).
function prism_dist(A, B) =
    let(dxz = convex_dist(A[0], B[0]), dy = max(0, max(A[1][0], B[1][0]) - min(A[1][1], B[1][1])))
    sqrt(dxz * dxz + dy * dy);
