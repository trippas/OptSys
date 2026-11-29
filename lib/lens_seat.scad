// OptSys - lens seat with retaining-ring thread, and the retaining ring.
//
// The lens is centered by a close-fitting bore and rests on a flat ledge;
// an externally threaded ring screws in above the bore and holds it. Used
// by the cage plates and the OPM32 mounts.
//
// Coordinates: optical axis = Z. The seat is at the bottom (z_floor, the
// back face or recess floor), the thread runs up to z_top (the front face
// or recess floor), where the ring goes in.

// Nominal thread diameter for a lens: rounded up to the next whole mm
// with `margin` of radial room around the lens.
function lens_thread_d(lens_d, margin = 2) = ceil(lens_d + 2 * margin);
// Retaining ring: external thread d x P, height h, inner diameter id, 45 deg
// chamfers of size `chamfer` on both thread ends, two spanner slots
// (slot_w wide, slot_d deep) across the top face, from the bore out
// through the thread.
module retaining_ring(d, P, h, id, clearance = 0.2, z_clearance = 0, chamfer = 0.5,
                      slot_w = 3, slot_d = 1.5, fn = 180, zres = 16) {
    eps = 0.01;
    difference() {
        external_thread(d, P, h, clearance, fn, zres, z_clearance);
        translate([0, 0, -1]) cylinder(d = id, h = h + 2);
        // 45 deg chamfers on both ends of the thread
        if (chamfer > 0) for (top = [0, 1]) translate([0, 0, top * h]) mirror([0, 0, top]) {
            ro = (d - clearance) / 2;
            difference() {
                translate([0, 0, -1]) cylinder(r = ro + 1, h = chamfer + 1);
                translate([0, 0, -eps]) cylinder(r1 = ro - chamfer, r2 = ro + eps, h = chamfer + 2 * eps);
            }
        }
        // spanner slots across the whole ring, through the thread: a slot that
        // stops near the thread root leaves thin loose slivers of the teeth
        for (a = [0, 180]) rotate(a) translate([id / 2 - 1, -slot_w / 2, h - slot_d]) cube([(d - id) / 2 + 2, slot_w, slot_d + 1]);
    }
}

// Centered lens seat: the lens rim sits in a pilot bore of lens_d + fit
// (radial centering, set by `fit` alone) on a flat ledge at z_ledge (axial
// reference: a flat face rests on it, a convex face on its inner edge),
// and the retaining-ring thread starts above the bore, at z_thread. Keep
// z_thread a little below the lens front face, so the ring always presses
// on the glass and never bottoms on the step. The ring thread only pushes
// along Z: its play does not move the lens off the axis.
// Bottom to top: aperture through the floor (45 deg back chamfer), ledge,
// pilot bore (45 deg lead-in at its top), thread up to z_top.
// thread = false: no ring thread, the centering bore runs up to z_top.
// z_floor: the face the aperture opens on (its back chamfer is there).
// entry_chamfer: 45 deg chamfer where the thread exits at z_top (0 = none).
module lens_pilot_cut(lens_d, aperture_d, z_ledge, z_thread, z_top, fit, thread_d, P,
                      clearance = 0.2, z_clearance = 0, back_chamfer = 0.5, lead_in = 0.4, fn = 180, zres = 16,
                      thread = true, z_floor = 0, entry_chamfer = 0.6) {
    eps = 0.01;
    pd = lens_d + fit;
    assert(!thread || thread_minor_d(thread_d, P) + clearance > pd + 2 * lead_in, "lens_pilot_cut: the thread minor diameter must clear the pilot bore and its lead-in");
    translate([0, 0, z_floor - 1]) cylinder(d = aperture_d, h = z_ledge - z_floor + 1 + eps);
    if (back_chamfer > 0) translate([0, 0, z_floor - eps]) cylinder(d1 = aperture_d + 2 * back_chamfer + 2 * eps, d2 = aperture_d, h = back_chamfer + eps);
    if (thread) {
        translate([0, 0, z_ledge]) cylinder(d = pd, h = z_thread - z_ledge + eps);
        if (lead_in > 0) translate([0, 0, z_thread - lead_in]) cylinder(d1 = pd, d2 = pd + 2 * lead_in + 2 * eps, h = lead_in + eps);
        translate([0, 0, z_thread]) internal_thread_cutter(thread_d, P, z_top - z_thread + 0.5, clearance, fn, zres, z_clearance);
        // entry chamfer where the thread exits
        if (entry_chamfer > 0) translate([0, 0, z_top - entry_chamfer])
            cylinder(d1 = thread_d + clearance, d2 = thread_d + clearance + 2 * entry_chamfer + 2 * eps, h = entry_chamfer + eps);
    } else {
        translate([0, 0, z_ledge]) cylinder(d = pd, h = z_top - z_ledge + 1);
        if (lead_in > 0) translate([0, 0, z_top - lead_in]) cylinder(d1 = pd, d2 = pd + 2 * lead_in + 2 * eps, h = lead_in + eps);
    }
}

// ---------------------------------------------------------------------
// Lens shape (assembly / section views and the ring position)
// ---------------------------------------------------------------------
// Faces are spheres given by their sag at the center relative to the rim
// (> 0 convex, < 0 concave), from the measured edge and center thickness.
//   shape  "disk" (edge thickness only), "biconvex", "planoconvex",
//          "biconcave", "planoconcave". Bi- lenses: equal radii.
//   flat_down  plano lenses: flat face down on the seat
// Returns [top sag, bottom sag].
function lens_sags(shape, edge_t, center_t, flat_down = true) =
    let(dt    = shape == "disk" ? 0 : center_t - edge_t,
        bi    = shape == "biconvex" || shape == "biconcave",
        plano = shape == "planoconvex" || shape == "planoconcave",
        st    = bi ? dt / 2 : plano && flat_down ? dt : 0)
    [st, dt - st];
// Sphere radius of a face with sag s0 (R = (r^2 + s^2) / 2s).
function lens_face_R(lens_d, s0) = (lens_d * lens_d / 4 + s0 * s0) / (2 * abs(s0));
// Height of a face above the rim at radius r (sag s0 at the center).
function lens_face_sag(lens_d, r, s0) =
    s0 == 0 ? 0 : let(R = lens_face_R(lens_d, s0)) sign(s0) * (sqrt(R * R - r * r) - sqrt(R * R - lens_d * lens_d / 4));
// How far the rim sits above a flat ledge whose inner edge is at aperture_d:
// a convex back face rests on that edge.
function lens_rim_lift(lens_d, aperture_d, s_bot) = max(0, lens_face_sag(lens_d, aperture_d / 2, s_bot));
// Where a ring of inner diameter ring_id rests, above the rim bottom: on the
// highest point of the lens under it (inside the rim on a convex face).
function lens_ring_rest(lens_d, edge_t, ring_id, s_top) = edge_t + max(0, lens_face_sag(lens_d, max(0, ring_id / 2), s_top));
// One line for the console: face radii and where the ring rests.
function lens_shape_txt(lens_d, shape, edge_t, center_t, sags, ring_rest) =
    let(f = function(s) s == 0 ? "flat" : str(s > 0 ? "convex R" : "concave R", round(lens_face_R(lens_d, s) * 10) / 10))
    str("Lens ", shape, ": center ", center_t, ", edge ", edge_t, " -> face radii ", f(sags[0]), " (top), ", f(sags[1]),
        " (bottom); the ring rests ", round(ring_rest * 100) / 100, " mm above the rim bottom");

module lens_shape_check(lens_d, shape, edge_t, center_t, sags) {
    assert(!(shape == "biconvex" || shape == "planoconvex") || center_t > edge_t + 0.05,
           str("A ", shape, " lens is thicker at the center than at the edge: check lens_center_t / lens_edge_t"));
    assert(!(shape == "biconcave" || shape == "planoconcave") || center_t < edge_t - 0.05,
           str("A ", shape, " lens is thinner at the center than at the edge: check lens_center_t / lens_edge_t"));
    assert(abs(sags[0]) <= lens_d / 2 && abs(sags[1]) <= lens_d / 2, "The lens faces would be more than a hemisphere: check lens_center_t / lens_edge_t");
}

// The lens as a solid of revolution, rim bottom at z = 0.
module lens_solid(lens_d, edge_t, sags, n = 32) {
    r0 = lens_d / 2;
    rotate_extrude($fn = 96) polygon(concat(
        [for (i = [0:n]) let(r = r0 * i / n) [r, -lens_face_sag(lens_d, r, sags[1])]],
        [for (i = [n:-1:0]) let(r = r0 * i / n) [r, edge_t + lens_face_sag(lens_d, r, sags[0])]]));
}

// A retaining ring placed with its bottom at z, screwed into a thread that
// starts at z_thread with pitch P: a thread advances one pitch per turn,
// so it is turned by 360 * (z - z_thread) / P (right-handed). In a section
// this shows the real play between both threads.
module ring_screwed(z, z_thread, P) {
    translate([0, 0, z]) rotate(360 * (z - z_thread) / P) children();
}
