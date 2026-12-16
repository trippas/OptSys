// OptSys - rod seats.
//
// V seat: the rod is pushed (by a clamp arm or a screw coming from +Y)
// into a V cut in the body. It touches the two flanks along the whole
// plate thickness, so the plate cannot tilt on the rod and needs no
// clearance: a printed hole that comes out a bit large or small only moves
// the rod along the V bisector.
//
// 2D, rod axis at the origin, V apex on -Y, opening toward +Y.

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
// pushes it into the V) keeps `clearance` of radial play.
module rod_seat_v_closed2d(rod_d, angle = 100, clearance = 0.4) {
    assert(clearance > 0, "rod_seat_v_closed2d: clearance must be > 0 (the rod must slide in)");
    intersection() {
        circle(rod_d / 2 + clearance);
        rod_seat_v2d(rod_d, angle, rod_d / 2 + clearance + 1);
    }
}

// Rod locked by a set screw (grub) through a captive nut, the nut slot open
// toward the rod (as on lens_cage_plate_small): the screw pushes the rod
// into the V and the nut outward, so only the wall between the nut and the
// outer face carries load. Rod axis on Z through the origin, the screw along
// +Y. Distances along +Y from the rod axis:
//   [slot face toward the rod, slot face toward the outside, slot width
//    (across corners + clearance, along X), slot height (across flats +
//    clearance, along Z), half width of the slit that opens the slot into
//    the rod hole]
// rod_gap: slot face outside the rod surface; material thinner than
// `sliver` between the slot and the rod hole is cut away (a slit narrower
// than the nut, so the nut cannot fall into the hole).
function rod_grub_slot(rod_d, play, screw, nut_clearance, rod_gap = 0.2, sliver = 0.6) =
    let(s_in = rod_d / 2 + rod_gap, s_out = s_in + nut_t(screw) + nut_clearance,
        hole_r = rod_d / 2 + play / 2)
    [s_in, s_out, nut_ac(nut_af(screw)) + nut_clearance, nut_af(screw) + nut_clearance,
     sqrt(max(0, hole_r * hole_r - (s_in - sliver) * (s_in - sliver)))];

// Cutter: closed V seat (apex -Y, `play` diametral) from z0 to z1 (+1 above
// for a clean cut), the round screw hole along +Y at z = zs up to y = reach,
// and the nut slot (flats toward +-Z) open toward +Z up to `top`.
module rod_grub_seat_cut(rod_d, angle, play, screw, nut_clearance, z0, z1, zs, top, reach,
                         rod_gap = 0.2, sliver = 0.6, eps = 0.01) {
    g = rod_grub_slot(rod_d, play, screw, nut_clearance, rod_gap, sliver);
    translate([0, 0, z0]) linear_extrude(z1 - z0 + 1) rod_seat_v_closed2d(rod_d, angle, play / 2);
    translate([0, 0, zs]) rotate([-90, 0, 0]) cylinder(d = clearance_d(screw), h = reach, $fn = 48);
    captive_nut_slot_flat([0, (g[0] + g[1]) / 2, zs], "y", nut_af(screw), nut_t(screw), top, nut_clearance);
    if (g[4] > 0) translate([-g[4], 0, zs - g[3] / 2]) cube([2 * g[4], g[0] + eps, top - zs + g[3] / 2 + 1]);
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
