// OptSys - split rod clamp on the two lower rods of a cage (CPMA style).
//
// Each lower rod snaps into a round split seat: its lips rise lip_h above
// the rod center, so the part hangs on the rods while it is positioned. A
// vertical split through the rod center runs down to a hinge near the
// base; a pull screw (M3 on 16 mm, M4 otherwise) enters from the outer
// face, its head flush in a counterbore, passes free through the jaw and
// threads into a captive nut in the body (standing on a corner, flats
// toward +-Y, slot open toward +Z), closing the seat.
//
// Round seats, not V seats: an exception to the OptSys rule for parts that
// only hold the cage (the plates align it). Used by
// parts/cage_mounts/cage_post_mount.scad and
// parts/filter_holders/filter_holder_slot.scad.
//
// Coordinates: as the cage plates. Optical axis = Z, lower rods at
// (+-s/2, -s/2); the profile is drawn in XY and extruded along Z.
//
// The derived values come from rod_clamp() as a table of [key, value];
// read them with rod_clamp_get(c, "key"):
//   s, rod_d, sx, sy      rod spacing and diameter, right rod axis
//   r_s                   seat radius
//   mouth_y, mouth_h      narrowest point of the mouth, half mouth
//   top_y                 lip tops = top of the jaws
//   lip_x                 inner lip: end of its flat land (|x|)
//   snap                  interference when snapping in
//   x_out                 outer face of the jaws
//   screw, n_af, n_t      clamp screw size, its nut
//   hole_d                clamp screw hole
//   head                  clamp cap screw head [diameter, height]
//   ccb_r, ccb_depth      head counterbore in the outer face
//   x_head                head seat (x)
//   clamp_y               clamp screw axis (y)
//   slot_hw, slot_d       nut slot half width (Y), thickness (X)
//   slot_top, slot_bot    nut slot top and bottom (y)
//   nut_x0, nut_x1        nut slot inner and outer faces (x)
//   nut_hz                nut center to slot floor (corner down)
//   split_bot_max         lowest top of the split's round end (1 mm below the clamp hole)
//   wall_head_split       wall between the head counterbore and the split
//   wall                  minimum wall between cuts

function rod_clamp(standard, seat_clearance, lip_h, lip_chamfer, lip_land, split_w, jaw_w,
                   clamp_hole_d = 0, clamp_cb_depth = 0, nut_clearance = 0.2, wall = 1.2) =
    let(s       = cage_rod_spacing(standard),
        rod_d   = cage_rod_d(standard),
        sx      = s / 2,
        sy      = -s / 2,
        r_s     = (rod_d + seat_clearance) / 2,
        mouth_y = sy + lip_h,
        top_y   = mouth_y + lip_chamfer,
        mouth_h = sqrt(r_s * r_s - lip_h * lip_h),
        snap    = rod_d - 2 * mouth_h,
        x_out   = sx + rod_d / 2 + jaw_w,
        lip_x   = sx - mouth_h - lip_chamfer - lip_land,
        screw   = standard == "16mm" ? "M3" : "M4",
        head    = [cap_head_d(screw), cap_head_k(screw)],
        n_af    = nut_af(screw), n_t = nut_t(screw),
        hole_d  = clamp_hole_d > 0 ? clamp_hole_d : clearance_d(screw),
        // head counterbore in the outer face of the jaw (head diameter + 1)
        ccb_r   = (head[0] + 1) / 2,
        ccb_depth = clamp_cb_depth > 0 ? clamp_cb_depth : head[1],
        x_head  = x_out - ccb_depth,
        // the screw goes low enough for the counterbore to keep `wall` from the seat
        dx_ccb  = max(0, x_head - sx),
        y_ccb   = dx_ccb >= r_s + wall ? 0 : sy - sqrt((r_s + wall) * (r_s + wall) - dx_ccb * dx_ccb) - ccb_r,
        clamp_y = min(sy - r_s - 1 - hole_d / 2, y_ccb),
        // nut slot (nut standing on a corner, flats toward +-Y, open toward +Z)
        slot_hw = (n_af + nut_clearance) / 2,
        slot_d  = n_t + nut_clearance,
        slot_top = clamp_y + slot_hw,
        slot_bot = clamp_y - slot_hw,
        // outer face of the slot: wall to the split and to the seat circle
        dyc     = sy - slot_top,
        x_slot_seat = dyc >= r_s + wall ? 1e9 : sx - sqrt((r_s + wall) * (r_s + wall) - dyc * dyc),
        nut_x1  = min(sx - split_w / 2 - wall, x_slot_seat),
        nut_x0  = nut_x1 - slot_d,
        nut_hz  = nut_ac(n_af) / 2 + 0.1)
    [["s", s], ["rod_d", rod_d], ["sx", sx], ["sy", sy], ["r_s", r_s],
     ["mouth_y", mouth_y], ["mouth_h", mouth_h], ["top_y", top_y], ["lip_x", lip_x], ["snap", snap],
     ["x_out", x_out], ["screw", screw], ["n_af", n_af], ["n_t", n_t], ["hole_d", hole_d], ["head", head],
     ["ccb_r", ccb_r], ["ccb_depth", ccb_depth], ["x_head", x_head], ["clamp_y", clamp_y],
     ["slot_hw", slot_hw], ["slot_d", slot_d], ["slot_top", slot_top], ["slot_bot", slot_bot],
     ["nut_x0", nut_x0], ["nut_x1", nut_x1], ["nut_hz", nut_hz],
     ["split_bot_max", clamp_y - hole_d / 2 - 1],
     ["wall_head_split", x_head - (sx + split_w / 2)],
     ["wall", wall],
     ["lip_h", lip_h], ["lip_chamfer", lip_chamfer], ["split_w", split_w]];

function rod_clamp_get(c, key) = c[search([key], c)[0]][1];

// Base rule of the clamp: the highest base face (y) that leaves 1 mm under
// the clamp nut, `wall` under the head counterbore and hinge_t under the
// split. The part takes the lowest of this and what its own features need.
function rod_clamp_base_need(c, hinge_t) =
    let(g = function(k) rod_clamp_get(c, k))
    min(g("slot_bot") - 1,                          // clamp nut + 1 mm
        g("clamp_y") - g("ccb_r") - g("wall"),      // clamp head counterbore
        g("split_bot_max") - hinge_t);              // split + hinge

// Clamp screw length: [shortest (80 % of the nut engaged), longest (end of
// the hole at x = hole_end), the longest stock length between them or undef].
function rod_clamp_screw_len(c, hole_end) =
    let(g = function(k) rod_clamp_get(c, k),
        lmin = g("x_head") - g("nut_x1") + 0.8 * g("n_t"),
        lmax = g("x_head") - hole_end)
    [lmin, lmax, screw_len_fit(lmin, lmax)];

// Outline of the clamp body from the base face (y = base_y) up to the lip
// tops, the top outer corners of the jaws chamfered by c. Seats not cut.
module rod_clamp_body2d(c, base_y, jaw_chamfer) {
    x_out = rod_clamp_get(c, "x_out");
    top_y = rod_clamp_get(c, "top_y");
    ch = jaw_chamfer;
    polygon([[-x_out, base_y], [x_out, base_y], [x_out, top_y - ch], [x_out - ch, top_y],
             [-x_out + ch, top_y], [-x_out, top_y - ch]]);
}

// The two seats with their splits (round end at split_bot, the corners
// between split and seat rounded by seat_fillet) and the lead-in chamfers
// above the mouths: subtract from the body outline.
module rod_clamp_seats2d(c, split_bot, seat_fillet = 0.5) {
    g = function(k) rod_clamp_get(c, k);
    sx = g("sx"); sy = g("sy"); r_s = g("r_s"); split_w = g("split_w");
    mouth_h = g("mouth_h"); mouth_y = g("mouth_y"); top_y = g("top_y"); lip_chamfer = g("lip_chamfer");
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
}

// Cuts for both clamp screws at z = clamp_z: round hole along X from the
// outer face to x = hole_end (inboard of the nut), the head counterbore and
// the captive nut slot from nut_zb (its floor) open toward +Z up to `top`.
module rod_clamp_screw_cuts(c, clamp_z, hole_end, nut_zb, top) {
    g = function(k) rod_clamp_get(c, k);
    x_out = g("x_out"); clamp_y = g("clamp_y"); hole_d = g("hole_d");
    x_head = g("x_head"); ccb_r = g("ccb_r"); ccb_depth = g("ccb_depth");
    nut_x0 = g("nut_x0"); slot_hw = g("slot_hw"); slot_d = g("slot_d");
    for (m = [0, 1]) mirror([m, 0, 0]) {
        // clamp screw: round hole along X, from the outer face through the nut
        translate([hole_end, clamp_y, clamp_z]) rotate([0, 90, 0]) cylinder(d = hole_d, h = x_out - hole_end + 1, $fn = 48);
        // head counterbore
        translate([x_head, clamp_y, clamp_z]) rotate([0, 90, 0]) cylinder(r = ccb_r, h = ccb_depth + 1);
        // captive nut, corner down, open toward +Z
        translate([nut_x0, clamp_y - slot_hw, nut_zb]) cube([slot_d, 2 * slot_hw, top - nut_zb + 1]);
    }
}
