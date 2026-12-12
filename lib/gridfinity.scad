// OptSys - Gridfinity bin base (dimensions in lib/standards.scad).

// Rectangle of size [x, y] centered on the origin with corner radius r.
module rounded_square2d(size, r) {
    if (r <= 0) square(size, center = true);
    else offset(r = r) square([size[0] - 2 * r, size[1] - 2 * r], center = true);
}

// Foot of one grid unit, bottom at z = 0, centered on the origin.
module gridfinity_foot(eps = 0.01) {
    s  = gridfinity_pitch() - gridfinity_gap();
    r  = gridfinity_corner_r();
    f  = gridfinity_foot_profile();
    bh = gridfinity_base_h();
    c0 = f[0] + f[2];                 // inset at the bottom
    hull() {
        linear_extrude(eps) rounded_square2d([s - 2 * c0, s - 2 * c0], r - c0);
        translate([0, 0, f[0]]) linear_extrude(f[1]) rounded_square2d([s - 2 * f[2], s - 2 * f[2]], r - f[2]);
        translate([0, 0, bh - eps]) linear_extrude(eps) rounded_square2d([s, s], r);
    }
}

// Outside size [x, y] of a bin of gx x gy units.
function gridfinity_bin_size(gx, gy) =
    [gx * gridfinity_pitch() - gridfinity_gap(), gy * gridfinity_pitch() - gridfinity_gap()];

// Solid bin block of gx x gy units and total height h: one foot per unit and
// the body above the base, bottom at z = 0, centered on the origin.
// magnets = true: blind magnet holes from the bottom, 4 per unit.
module gridfinity_block(gx, gy, h, magnets = false, eps = 0.01) {
    p  = gridfinity_pitch();
    bh = gridfinity_base_h();
    m  = gridfinity_magnet();
    difference() {
        union() {
            for (i = [0:gx - 1], j = [0:gy - 1])
                translate([(i - (gx - 1) / 2) * p, (j - (gy - 1) / 2) * p, 0]) gridfinity_foot(eps);
            translate([0, 0, bh - 0.02]) linear_extrude(h - bh + 0.02)
                rounded_square2d(gridfinity_bin_size(gx, gy), gridfinity_corner_r());
        }
        if (magnets)
            for (i = [0:gx - 1], j = [0:gy - 1], sx = [-1, 1], sy = [-1, 1])
                translate([(i - (gx - 1) / 2) * p + sx * m[2], (j - (gy - 1) / 2) * p + sy * m[2], -eps])
                    cylinder(d = m[0], h = m[1] + eps);
    }
}
