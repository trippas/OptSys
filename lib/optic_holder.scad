// OptSys - holder for a cut flat optic at 45 deg (first-surface mirror,
// plate beamsplitter, dichroic), referenced on its front face.
//
// Local frame: the front (reflecting) face of the optic is the plane z = 0
// and faces +Z, toward the beams; the optic lies at z < 0. The beams lie in
// the XZ plane at +-45 deg, so the footprint of a round beam is sqrt(2)
// longer along X. A lip in front of the optic (z = front_pad_h .. z_pf)
// carries three small pads (z = 0 .. front_pad_h) that touch the front face
// near its edge, outside the beam window; the optic goes into its pocket
// from the back (-Z) and is pushed onto the pads by a felt pad.
//
// Used by parts/mirror_mounts/mirror_mount_right_angle.scad (the kinematic
// plate) and parts/cage_cubes/cage_cube.scad (the mirror insert).

// [length along X, width along Y] of the optic. shape: "rect" (42 x 30 by
// default: the 45 deg footprint of a Ø24 beam is 24 x 34), "square" (30) or
// "round" (Ø25.4: [d, d]). A *_set of 0 keeps the default.
function optic_size(shape, w_set = 0, l_set = 0, d_set = 0) =
    let(o_w = shape == "round" ? (d_set > 0 ? d_set : 25.4) : w_set > 0 ? w_set : 30,
        o_l = shape == "round" ? o_w : shape == "square" ? o_w : l_set > 0 ? l_set : 42)
    [o_l, o_w];

// Useful beam diameter: its 45 deg footprint (Du x Du sqrt 2), shifted by
// the lip thickness z_pf, stays lip_rim inside the optic.
function optic_aperture(shape, size, beam_d, lip_rim, z_pf) =
    let(r2 = sqrt(2), ox = size[0] / 2, o_w = size[1])
    shape == "round" ? min(beam_d, r2 * (ox - lip_rim - z_pf))
                     : min(beam_d, o_w - 2 * lip_rim, r2 * (ox - lip_rim - z_pf));

// Semi-axes of the window ellipse for a beam of diameter Du (+0.3 margin).
function optic_window(Du) = [Du / sqrt(2) + 0.3, Du / 2 + 0.3];

// The three front pads: two at the corners of the -Y long side and one in
// the middle of the +Y side (rect, square), so the center of the optic,
// where the backing pushes, is well inside their triangle; round: at 90,
// 230 and 310 deg. inset: pad centers from the edges.
function optic_pads(shape, size, inset) =
    let(ox = size[0] / 2, oy = size[1] / 2)
    shape == "round" ? [for (a = [90, 230, 310]) (ox - inset) * [cos(a), sin(a)]]
                     : [[-ox + inset, -oy + inset], [ox - inset, -oy + inset], [0, oy - inset]];

// < 1 when point p is inside the window (semi-axes win grown by `grow`)
// hull of the ellipses shifted by +-shift along X.
function optic_in_window(p, win, shift, grow) =
    min([for (c = [-shift, shift]) pow((p[0] - c) / (win[0] + grow), 2) + pow(p[1] / (win[1] + grow), 2)]);

// Outline of the optic grown by off.
module optic_outline2d(shape, size, off = 0) {
    if (shape == "round") circle(d = size[1] + 2 * off, $fn = 128);
    else offset(delta = off) square([size[0], size[1]], center = true);
}

// Beam window: the hull of the footprint ellipses shifted by +-shift along X
// (a beam crossing a wall of thickness shift at 45 deg, either way).
module optic_window2d(win, shift) {
    hull() for (c = [-shift, shift]) translate([c, 0]) scale(win) circle(1, $fn = 96);
}

// Cutter for the seat: the pocket (optic + fit, from z_back up to the pad
// tops) and the window through the lip (z_pf thick).
module optic_seat_cut(shape, size, fit, z_back, front_pad_h, z_pf, win) {
    translate([0, 0, z_back - 1]) linear_extrude(front_pad_h - z_back + 1) optic_outline2d(shape, size, fit / 2);
    translate([0, 0, -1]) linear_extrude(z_pf + 2) optic_window2d(win, z_pf);
}

// The front pads, from z = 0 up into the lip.
module optic_front_pads(pads, pad_d, front_pad_h) {
    for (p = pads) translate([p[0], p[1], 0]) cylinder(d = pad_d, h = front_pad_h + 0.02, $fn = 24);
}
