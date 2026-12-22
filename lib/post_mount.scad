// OptSys - post mount: the captive M4 nut near a face and the M4 set screw
// that is the stud into the post. The stud hole stops at the nut: the set
// screw bottoms on the wall behind it and stays locked in the part (tested).
// The plates, mounts and clamps share this geometry and its numbers;
// post_hole_d (the hole) stays an option of each part.

OPTSYS_POST_NUT = "M4";
OPTSYS_POST_NUT_DEPTH = 3.5;    // face to the nut center
function post_nut() = OPTSYS_POST_NUT;
function post_nut_depth() = OPTSYS_POST_NUT_DEPTH;

// nut slot: width (along the face) and thickness (along the screw)
function post_slot_w() = nut_af(post_nut()) + nut_fit();
function post_slot_t() = nut_t(post_nut()) + nut_fit();
// face to the near side of the slot, and to the wall behind the nut
function post_wall(depth = post_nut_depth()) = depth - post_slot_t() / 2;
function post_stop(depth = post_nut_depth()) = depth + post_slot_t() / 2;
// set screw: to that wall + about 6 into the post, even lengths
function post_screw_len(depth = post_nut_depth()) = floor((post_stop(depth) + 6) / 2) * 2;
// for the console
function post_txt(depth = post_nut_depth(), face = "base face") =
    str(post_nut(), " nut ", depth, " mm from the ", face, ", ", post_nut(), " x ", post_screw_len(depth),
        " set screw as the stud: it bottoms on the wall behind the nut, ", fmt1(post_stop(depth)),
        " mm from the ", face, ", and leaves ", fmt1(post_screw_len(depth) - post_stop(depth)), " for the post");

// Cutter. The face is y = 0 with the part toward +Y, the screw along Y at
// x = 0, z = 0; the nut drops in from +Z (slot open up to `top`), corner
// first. flat = true: flat slot, for parts too thin for the corner.
module post_mount_cut(hole_d, top, depth = post_nut_depth(), flat = false) {
    translate([0, -1, 0]) rotate([-90, 0, 0]) cylinder(d = hole_d, h = depth + 1, $fn = 48);
    if (flat) captive_nut_slot_flat([0, depth, 0], "y", nut_af(post_nut()), nut_t(post_nut()), top, nut_fit());
    else captive_nut_slot_v([0, depth, 0], "y", nut_af(post_nut()), nut_t(post_nut()), top);
}
