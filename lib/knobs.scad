// OptSys - knobs: knurled rims (straight, diamond, round grooves, lobes) and
// bridging layers over a pocket on the bed.

// Number of ribs of pitch `pitch` (mm, along the rim) on a knob of diameter d.
function knurl_count(d, pitch) = max(6, round(PI * d / pitch));

// 2D outline of a knob rim, outer diameter d.
//   straight  V ribs (90 deg when depth = pitch / 2), `depth` deep
//   grooves   round grooves of radius pitch / 3 (centered on the rim; depth unused)
//   lobes     `lobes` rounded lobes between deep scallops (star knob)
//   none      plain circle
// (diamond is 3D: see knurled_body.)
module knurl_profile(d, type, pitch, depth, lobes = 6) {
    r = d / 2;
    if (type == "straight" || type == "diamond") {
        n = knurl_count(d, pitch);
        polygon([for (i = [0:2 * n - 1]) let(a = 180 * i / n) (i % 2 == 0 ? r : r - depth) * [cos(a), sin(a)]]);
    } else if (type == "grooves") {
        n = knurl_count(d, pitch);
        difference() {
            circle(r, $fn = 4 * n);
            for (i = [0:n - 1]) rotate(360 * i / n) translate([r, 0]) circle(pitch / 3, $fn = 16);
        }
    } else if (type == "lobes") {
        rs = PI * d / lobes * 0.3;            // scallop radius
        rt = min(1, rs / 3);                  // tip rounding
        offset(r = rt) offset(delta = -rt) difference() {
            circle(r);
            for (i = [0:lobes - 1]) rotate(360 * (i + 0.5) / lobes) translate([r + 0.45 * rs, 0]) circle(rs);
        }
    } else circle(r);
}

// Depth of the rim outline below the outer diameter (the wall left inside
// the knob is d / 2 - knurl_depth(...) - pocket radius).
function knurl_depth(d, type, pitch, depth, lobes = 6) =
    type == "none" ? 0 :
    type == "grooves" ? pitch / 3 :
    type == "lobes" ? 0.55 * PI * d / lobes * 0.3 : depth;

// Knob body, z = 0 to h, outer diameter d, with a 45 deg chamfer c on the
// outer edge of both faces. type: see knurl_profile; diamond = two straight
// knurls twisted at +-angle (deg, to the axis), intersected.
module knurled_body(d, h, type, pitch, depth, angle = 30, lobes = 6, c = 0.5) {
    r = d / 2;
    tw = h * tan(angle) / r * 180 / PI;       // twist of a helix at `angle` over h
    intersection() {
        rotate_extrude() polygon([[0, 0], [r - c, 0], [r, c], [r, h - c], [r - c, h], [0, h]]);
        if (type == "diamond")
            intersection_for(s = [-1, 1]) linear_extrude(h, twist = s * tw, slices = max(8, ceil(h / 0.2)), convexity = 4)
                knurl_profile(d, type, pitch, depth);
        else linear_extrude(h, convexity = 4) knurl_profile(d, type, pitch, depth, lobes);
    }
}

// Cutter for the two bridging layers over a pocket printed on the bed, with
// a hole of diameter hole_d going on through its ceiling: the ceiling is at
// z = 0, the layers go up (+Z). Layer 1 bridges across the pocket and leaves
// a strip as wide as the hole (along X); layer 2 bridges across the strip
// and leaves a square: the hole then starts on solid layers, no bridge
// sagging into it. children() = the pocket's 2D outline. layer_h = the
// printed layer height.
module bridge_layers(hole_d, layer_h) {
    linear_extrude(layer_h + 0.01) intersection() {
        children();
        square([1000, hole_d], center = true);
    }
    translate([0, 0, layer_h]) linear_extrude(layer_h + 0.01) square(hole_d, center = true);
}
