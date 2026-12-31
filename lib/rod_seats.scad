// OptSys - rod seats.
//
// V seat: the rod is pushed (by a clamp arm or a screw coming from +Y)
// into a V cut in the body. It touches the two flanks along the whole
// plate thickness, so the plate cannot tilt on the rod and needs no
// clearance: a printed hole that comes out a bit large or small only moves
// the rod along the V bisector.
//
// 2D, rod axis at the origin, V apex on -Y, opening toward +Y.

// Diametral play of a rod in a closed V seat, the same for every part
// (Ø6, 0.16 layers: 0.1 jams in printed parts, 0.15 works in the cage cube; in
// the slit cage plate, with the relief below and chamfered holes, 0.2 goes in
// well but a touch tight; parts/test_coupons/rod_hole_test.scad).
OPTSYS_ROD_PLAY = 0.25;
function rod_play() = OPTSYS_ROD_PLAY;

// Seats whose nut slot opens into the rod hole: the hole is stretched this
// much toward the screw (nothing at the sides), and the slit leaves only
// this much of the nut held on each side. The walls between the slot and the
// hole end in thin fingers beside the rod, which may print into the hole: the
// rods jammed at play 0.2 without relief or hole chamfer, and went in well
// with both (slit cage plate, owner, 2026-12-26 and 27). The V and
// the sides, which locate the rod, stay as they are.
OPTSYS_ROD_RELIEF = 0.2;
OPTSYS_ROD_NUT_HOLD = 0.5;
function rod_relief() = OPTSYS_ROD_RELIEF;

// Distance from the rod axis to the V apex.
function rod_seat_v_depth(rod_d, angle) = rod_d / 2 / sin(angle / 2);
// Half width of the V at the height of the rod axis (y = 0).
function rod_seat_v_halfwidth(rod_d, angle) = rod_d / 2 / cos(angle / 2);
// Contact points of the rod on the two flanks (y < 0).
function rod_seat_v_contacts(rod_d, angle) =
    let(r = rod_d / 2) [[-r * cos(angle / 2), -r * sin(angle / 2)], [r * cos(angle / 2), -r * sin(angle / 2)]];

// Cutout: the V from its apex up to the rod axis, then straight walls up
// to y = top (>= 0) so the rod can enter from +Y.
module rod_seat_v2d(rod_d, angle = 90, top = 0) {
    a = rod_seat_v_depth(rod_d, angle);
    w = rod_seat_v_halfwidth(rod_d, angle);
    polygon([[0, -a], [w, 0], [w, top], [-w, top], [-w, 0]]);
}

// Closed V seat, for a part threaded onto the rod from its end: the V
// above cut by a circle of radius rod_d / 2 + clearance around the rod
// axis. The rod touches both flanks; the opposite side (+Y, where a screw
// pushes it into the V) keeps `clearance` of radial play, plus `relief`
// toward +Y (the circle stretched that way, so it fades out at the sides).
module rod_seat_v_closed2d(rod_d, angle = 100, clearance = 0.4, relief = 0) {
    assert(clearance > 0, "rod_seat_v_closed2d: clearance must be > 0 (the rod must slide in)");
    intersection() {
        if (relief > 0) hull() {
            circle(rod_d / 2 + clearance);
            translate([0, relief]) circle(rod_d / 2 + clearance);
        }
        else circle(rod_d / 2 + clearance);
        rod_seat_v2d(rod_d, angle, rod_d / 2 + clearance + relief + 1);
    }
}

// Rod locked by a set screw (grub) through a captive nut, the nut slot open
// toward the rod (as on lens_cage_plate_small): the screw pushes the rod
// into the V and the nut outward, so only the wall between the nut and the
// outer face carries load. Rod axis on Z through the origin, the screw along
// +Y. Distances along +Y from the rod axis:
//   [slot face toward the rod, slot face toward the outside, slot width
//    (across flats + clearance, along X), nut height in the slot (corner to
//    corner, along Z: half of it is the depth below the screw), half width
//    of the slit that opens the slot into the rod hole]
// rod_gap: slot face outside the rod surface. Where the wall between the
// slot and the rod hole would be thinner than `sliver`, the slot opens into
// the hole through a slit OPTSYS_ROD_NUT_HOLD narrower than the nut on each
// side, so the nut cannot fall into the hole (3/4 of the hole at most, for
// thin rods: its sides must stay).
function rod_grub_slot(rod_d, play, screw, nut_clearance, rod_gap = 0.2, sliver = 0.6) =
    let(s_in = rod_d / 2 + rod_gap, s_out = s_in + nut_t(screw) + nut_clearance,
        hole_r = rod_d / 2 + play / 2)
    [s_in, s_out, nut_af(screw) + nut_clearance, 2 * nut_slot_drop(nut_af(screw), nut_clearance),
     s_in - hole_r < sliver - 1e-6 ? min(nut_af(screw) / 2 - OPTSYS_ROD_NUT_HOLD, 0.75 * hole_r) : 0];
// Relief of the rod hole of a slot g = rod_grub_slot(...): only where the
// slot opens into the hole.
function rod_grub_relief(g) = g[4] > 0 ? rod_relief() : 0;

// Cutter: closed V seat (apex -Y, `play` diametral) from z0 to z1 (+1 above
// for a clean cut), the round screw hole along +Y at z = zs up to y = reach,
// and the nut slot (corner first, captive_nut_slot_v) open toward +Z up to `top`.
// ends: the faces where the hole comes out, [z, side] with side 1 for a face
// looking +Z and -1 for -Z; the hole gets a 45 deg chamfer `c_end` there (on
// the bed face it also takes the elephant's foot, which narrows the hole).
module rod_grub_seat_cut(rod_d, angle, play, screw, nut_clearance, z0, z1, zs, top, reach,
                         rod_gap = 0.2, sliver = 0.6, eps = 0.01, c_end = 0, ends = []) {
    g = rod_grub_slot(rod_d, play, screw, nut_clearance, rod_gap, sliver);
    translate([0, 0, z0]) linear_extrude(z1 - z0 + 1) rod_seat_v_closed2d(rod_d, angle, play / 2, rod_grub_relief(g));
    if (c_end > 0) for (e = ends) translate([0, 0, e[0]]) mirror([0, 0, e[1] < 0 ? 1 : 0]) translate([0, 0, -c_end])
        drafted_convex(c_end, c_end, eps) rod_seat_v_closed2d(rod_d, angle, play / 2, rod_grub_relief(g));
    translate([0, 0, zs]) rotate([-90, 0, 0]) cylinder(d = clearance_d(screw), h = reach, $fn = 48);
    captive_nut_slot_v([0, (g[0] + g[1]) / 2, zs], "y", nut_af(screw), nut_t(screw), top, nut_clearance);
    translate([0, 0, zs]) rod_grub_slit(g[0], g[4], nut_af(screw), top - zs, nut_clearance, eps);
}

// The slit from the rod hole to a nut slot whose face is s_in from the rod
// axis, 2 * hw wide (narrower than the nut), with the floor of the slot's
// own V. Screw along +Y at z = 0, open toward +Z up to `top`.
module rod_grub_slit(s_in, hw, af, top, nut_clearance, eps = 0.01)
    if (hw > 0) intersection() {
        captive_nut_slot_v([0, s_in / 2, 0], "y", af, s_in + 2 * eps - nut_clearance, top, nut_clearance);
        translate([-hw, -1, -af]) cube([2 * hw, s_in + 2, top + 2 * af + 1]);
    }

// Snap seat: the part snaps down onto a rod from above (as on Thorlabs
// CP45). 2D, rod axis at the origin, the flexing jaw on +X, the mouth
// opening toward -Y. Above the rod center the closed V seat turned over
// (apex +Y, `clearance` radial, as rod_seat_v_closed2d): the part's weight
// seats the rod in the V. Below it a round seat, radius rod_d / 2 +
// seat_clearance / 2 on the inner (-X) half and rod_d / 2 - grip on the
// jaw's (+X) half, so the jaw stays bent by `grip` and squeezes the rod
// against the inner side. The lips close lip_h below the rod center; under
// the mouth a 45 deg lead-in (lip_chamfer) and a channel with straight
// walls down to y = bottom, flared by `flare` there. The relief slot frees
// the jaw: it leaves the seat at y = slot_leg_y, runs out to x = slot_x0
// (its inner face) and up to slot_top, round top. Used by
// lens_cage_plate_small (lower_rods = snap) and alignment_target.
// [half mouth on the inner side, half mouth on the jaw side, half channel
//  inner, half channel jaw, end of the lead-in (y)]
function rod_seat_snap(rod_d, seat_clearance, grip, lip_h, lip_chamfer) =
    let(r_s = (rod_d + seat_clearance) / 2, r_o = rod_d / 2 - grip,
        m_i = sqrt(max(0, r_s * r_s - lip_h * lip_h)), m_o = sqrt(max(0, r_o * r_o - lip_h * lip_h)))
    [m_i, m_o, m_i + lip_chamfer, m_o + lip_chamfer, -lip_h - lip_chamfer];

module rod_seat_snap2d(rod_d, angle, clearance, seat_clearance, grip, lip_h, lip_chamfer,
                       slot_x0, slot_w, slot_leg_y, slot_top, bottom, flare, eps = 0.01) {
    g = rod_seat_snap(rod_d, seat_clearance, grip, lip_h, lip_chamfer);
    mouth_y = -lip_h;
    intersection() {
        rotate(180) rod_seat_v_closed2d(rod_d, angle, clearance);
        translate([-rod_d, -eps]) square(2 * rod_d);
    }
    intersection() {
        circle((rod_d + seat_clearance) / 2);
        translate([-rod_d, -2 * rod_d]) square([rod_d, 2 * rod_d]);
    }
    intersection() {
        circle(rod_d / 2 - grip);
        translate([-eps, -2 * rod_d]) square([rod_d, 2 * rod_d]);
    }
    polygon([[-g[0], mouth_y + eps], [g[1], mouth_y + eps], [g[3], g[4]], [g[3], bottom + flare],
             [g[3] + flare + 1, bottom - 1], [-g[2] - flare - 1, bottom - 1], [-g[2], bottom + flare], [-g[2], g[4]]]);
    translate([0, slot_leg_y - slot_w / 2]) square([slot_x0 + slot_w, slot_w]);
    translate([slot_x0, slot_leg_y - slot_w / 2]) square([slot_w, slot_top - slot_leg_y]);
    translate([slot_x0 + slot_w / 2, slot_top - slot_w / 2]) circle(d = slot_w, $fn = 32);
}

// Split seat clamp (cage post mount, slot filter holder): holds a cage by a pair
// of rods without locating it (an exception to the V seat rule: the plates
// align the cage). Frame of the cage: axis at the origin, the rods at
// (+-s/2, -s/2), the clamp below them down to its base. Each rod snaps into
// a round seat whose lips rise lip_h above the rod center (45 deg lead-in
// lip_chamfer above the mouth, a flat land lip_land on the inner lip); a
// vertical split through the rod center runs down to a hinge hinge_t above
// the base; a pull screw (hole_d, cap head Ø head_d, counterbore cb_depth
// deep in the outer face) enters from the outer face, passes free through
// the jaw and threads into a captive nut (nut_af x nut_t + nut_clearance)
// just inboard of the split, `wall` from the split and the seat. A concave
// top between the inner lips, lowest at y = -(s/2 + arc_drop).
// Returns [key, value] pairs, read with split_clamp_get(g, key). base_need:
// the lowest y the clamp needs (nut + 1, head counterbore + wall, split
// split_over below the hole + hinge); the part rounds it into its base.
function split_clamp(s, rod_d, seat_clearance, lip_h, lip_chamfer, lip_land, split_w, hinge_t, jaw_w,
                     arc_drop, hole_d, head_d, cb_depth, nut_af, nut_t, nut_clearance, wall, split_over = 1) =
    let(sx = s / 2, sy = -s / 2,
        r_s = (rod_d + seat_clearance) / 2,
        mouth_y = sy + lip_h,                         // narrowest point of the mouth
        top_y = mouth_y + lip_chamfer,                // lip tops = top of the jaws
        mouth_h = sqrt(r_s * r_s - lip_h * lip_h),    // half mouth
        snap = rod_d - 2 * mouth_h,                   // interference when snapping in
        x_out = sx + rod_d / 2 + jaw_w,               // outer face of the jaws
        // concave top: circle through both inner lip tips, lowest at y = arc_y0
        arc_y0 = -(s / 2 + arc_drop),
        lip_x = sx - mouth_h - lip_chamfer - lip_land,   // inner lip: end of its flat land
        arc_R = (lip_x * lip_x + (top_y - arc_y0) * (top_y - arc_y0)) / (2 * (top_y - arc_y0)),
        arc_c = arc_y0 + arc_R,
        // clamp screw along X, 1 mm of wall below the seat, low enough for the
        // head counterbore to keep `wall` from the seat
        ccb_r = (head_d + 1) / 2,
        x_head = x_out - cb_depth,                    // head seat
        dx_ccb = max(0, x_head - sx),
        y_ccb = dx_ccb >= r_s + wall ? 0 : sy - sqrt((r_s + wall) * (r_s + wall) - dx_ccb * dx_ccb) - ccb_r,
        clamp_y = min(sy - r_s - 1 - hole_d / 2, y_ccb),
        // nut slot: flats toward +-Y, along X between nut_x0 and nut_x1
        slot_hw = (nut_af + nut_clearance) / 2,
        slot_d = nut_t + nut_clearance,
        slot_top = clamp_y + slot_hw,
        slot_bot = clamp_y - slot_hw,
        dyc = sy - slot_top,
        x_slot_seat = dyc >= r_s + wall ? 1e9 : sx - sqrt((r_s + wall) * (r_s + wall) - dyc * dyc),
        nut_x1 = min(sx - split_w / 2 - wall, x_slot_seat),
        nut_x0 = nut_x1 - slot_d,
        split_bot_max = clamp_y - hole_d / 2 - split_over)     // split at least this far below the clamp hole
    [["sx", sx], ["sy", sy], ["r_s", r_s], ["mouth_y", mouth_y], ["top_y", top_y], ["mouth_h", mouth_h],
     ["snap", snap], ["x_out", x_out], ["arc_y0", arc_y0], ["lip_x", lip_x], ["arc_R", arc_R], ["arc_c", arc_c],
     ["ccb_r", ccb_r], ["x_head", x_head], ["clamp_y", clamp_y], ["slot_hw", slot_hw], ["slot_d", slot_d],
     ["slot_top", slot_top], ["slot_bot", slot_bot], ["nut_x0", nut_x0], ["nut_x1", nut_x1],
     ["split_bot_max", split_bot_max], ["split_w", split_w], ["hinge_t", hinge_t], ["lip_chamfer", lip_chamfer],
     ["base_need", min(slot_bot - 1, clamp_y - ccb_r - wall, split_bot_max - hinge_t)]];

function split_clamp_get(g, key) = let(i = search([key], g)[0])
    assert(i != [], str("split_clamp_get: unknown key ", key)) g[i][1];
// y of the concave top at x
function split_clamp_arc_y(g, x) = let(R = split_clamp_get(g, "arc_R")) split_clamp_get(g, "arc_c") - sqrt(R * R - x * x);

// Profile of the clamp from its base (y = base_y) up to the lip tops: the
// outer block (top outer corners chamfered by jaw_chamfer, bottom ones
// rounded by base_r, less than the wall under the head counterbore) minus both seats,
// splits (round end, corners with the seat rounded by seat_fillet), lead-ins
// and the concave top. Extrude it along the rods.
module split_clamp_profile2d(g, base_y, jaw_chamfer, seat_fillet, base_r = 1) {
    sx = split_clamp_get(g, "sx");
    sy = split_clamp_get(g, "sy");
    r_s = split_clamp_get(g, "r_s");
    mouth_y = split_clamp_get(g, "mouth_y");
    top_y = split_clamp_get(g, "top_y");
    mouth_h = split_clamp_get(g, "mouth_h");
    x_out = split_clamp_get(g, "x_out");
    split_w = split_clamp_get(g, "split_w");
    lip_chamfer = split_clamp_get(g, "lip_chamfer");
    split_bot = base_y + split_clamp_get(g, "hinge_t");   // lowest point of the round end
    c = jaw_chamfer;
    difference() {
        hull() {
            for (x = [-1, 1]) translate([x * (x_out - base_r), base_y + base_r]) circle(base_r);
            polygon([[-x_out, base_y + base_r], [x_out, base_y + base_r], [x_out, top_y - c], [x_out - c, top_y],
                     [-x_out + c, top_y], [-x_out, top_y - c]]);
        }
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
        translate([0, split_clamp_get(g, "arc_c")]) circle(split_clamp_get(g, "arc_R"), $fn = 360);
    }
}

// Jaw clamp (cross clamp, BS clamp): a split clamp for one rod or post, its
// bore along Z through the origin, printed with the bore vertical so the
// jaws bend within the layers. Closed V seat toward +Y, a slit from the bore
// out through the end face at -Y, and an M3 cap screw along X beyond the
// bore, its head flush in the -X face, into a captive nut whose slot opens
// on the top face. w = width of the block along X, h = its height, centered
// on z = 0. The part behind the bore (+Y) is the caller's.
OPTSYS_JAW_SCREW = "M3";
OPTSYS_JAW_BORE_WALL = 0.7;     // clamp nut slot to the bore
OPTSYS_JAW_BORE_GAP = 1;        // clamp screw hole to the bore
OPTSYS_JAW_END_WALL = 1.2;      // head pocket to the end face
OPTSYS_JAW_NUT_X = 3;           // clamp nut slot from the slit plane, at least
function jaw_screw() = OPTSYS_JAW_SCREW;
// Radius of the bore, the closed V seat's circle.
function jaw_hole_r(d) = d / 2 + rod_play() / 2;
// Width of the block with jaw_t of wall beside the bore, in steps of 0.5.
function jaw_width(d, jaw_t) = ceil(2 * (jaw_hole_r(d) + jaw_t) * 2 - 1e-6) / 2;
// Bore axis to the clamp screw, and to the end face.
function jaw_screw_y(d) = jaw_hole_r(d) + OPTSYS_JAW_BORE_GAP + clearance_d(jaw_screw()) / 2;
function jaw_head_r() = cap_head_d(jaw_screw()) / 2 + 0.25;
function jaw_end_y(d) = jaw_screw_y(d) + jaw_head_r() + OPTSYS_JAW_END_WALL;
// Depth of the head pocket, on a layer, and its seat from the slit plane.
function jaw_head_h(layer_h) = ceil((cap_head_k(jaw_screw()) + 0.1) / layer_h - 1e-6) * layer_h;
function jaw_seat_x(w, layer_h) = w / 2 - jaw_head_h(layer_h);
// Inner face of the nut slot: its corner nearest the bore keeps the wall.
function jaw_nut_x(d) =
    let(y = jaw_screw_y(d) - (nut_af(jaw_screw()) + nut_fit()) / 2, R = jaw_hole_r(d) + OPTSYS_JAW_BORE_WALL)
    max(OPTSYS_JAW_NUT_X, y >= R ? 0 : sqrt(R * R - y * y));
function jaw_nut_slot_t() = nut_t(jaw_screw()) + nut_fit();
// Clamp screw: shortest (through the whole nut) and longest (not out of the
// face) length, and the shortest stock one (undef if none fits).
function jaw_screw_range(d, w, layer_h) =
    let(s = jaw_seat_x(w, layer_h)) [s + jaw_nut_x(d) + jaw_nut_slot_t(), s + w / 2];
function jaw_screw_l(d, w, layer_h) =
    let(r = jaw_screw_range(d, w, layer_h), l = screw_len(r[0])) l != undef && l <= r[1] ? l : undef;

// Checks; the messages name the parameters of the parts (jaw_t, slit_w).
module jaw_clamp_check(d, w, slit_w, layer_h) {
    assert(jaw_screw_l(d, w, layer_h) != undef, str("No stock ", jaw_screw(), " screw fits the clamp of the Ø", d, " bore: change jaw_t"));
    assert(w / 2 - jaw_nut_x(d) - jaw_nut_slot_t() >= 1.2, str("The clamp nut of the Ø", d, " bore is too close to the face: increase jaw_t"));
    assert(jaw_nut_x(d) - slit_w / 2 >= 1.5, "Too little wall between the clamp nut and the slit: reduce slit_w");
    assert(jaw_seat_x(w, layer_h) - slit_w / 2 >= 2, "Too little wall under the clamp screw head: reduce slit_w");
}

module jaw_bore_end(hr, c, eps = 0.01) if (c > 0) translate([0, 0, -eps]) cylinder(r1 = hr + c + eps, r2 = hr, h = c + eps);

// Cutter: everything around the bore (V seat, slit, clamp screw and nut).
module jaw_clamp_cut(d, w, h, angle, slit_w, bore_chamfer, layer_h) {
    hr = jaw_hole_r(d);
    cy = -jaw_screw_y(d);
    s = jaw_screw();
    translate([0, 0, -h / 2 - 1]) linear_extrude(h + 2) {
        rotate(180) rod_seat_v_closed2d(d, angle, rod_play() / 2);
        translate([-slit_w / 2, -jaw_end_y(d) - 1]) square([slit_w, jaw_end_y(d) + 1]);
    }
    translate([0, 0, -h / 2]) jaw_bore_end(hr, bore_chamfer);
    // the top chamfer leaves 0.4 of the wall to the nut slot
    translate([0, 0, h / 2]) mirror([0, 0, 1]) jaw_bore_end(hr, min(bore_chamfer, OPTSYS_JAW_BORE_WALL - 0.4));
    translate([0, cy, 0]) rotate([0, 90, 0]) {
        cylinder(d = clearance_d(s), h = w + 2, center = true, $fn = 48);
        translate([0, 0, -w / 2 - 1]) cylinder(r = jaw_head_r(), h = jaw_head_h(layer_h) + 1, $fn = 48);
    }
    captive_nut_slot_v([jaw_nut_x(d) + jaw_nut_slot_t() / 2, cy, 0], "x", nut_af(s), nut_t(s), h / 2, nut_fit());
}
