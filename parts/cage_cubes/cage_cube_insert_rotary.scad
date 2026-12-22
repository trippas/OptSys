// =====================================================================
//  OptSys - rotary insert for the cage cube (30 mm cage)
//
//  Drops into the top QM39 receptor of the cage cube (cage_cube.scad),
//  turns about the vertical axis to set the angle of the optic and locks.
//  Design note: docs/design/cage_cube_rotary_insert.md (read "Found while
//  implementing").
//
//  Three printed parts:
//    ring     fixed: a QM39 spigot locked in the cube like a QM adapter,
//             with a round seat for a Ø4 PTFE tube in its bore. The tube
//             goes in after the rotor, through a tangential loading hole,
//             and closes the channel between the seat and the rotor. An M3
//             set screw in a boss presses the tube onto the rotor (the
//             rotor lock; the tube is the pad) and closes the loading hole.
//    rotor    knurled knob, a body that turns on the PTFE ring and a stem
//             down into the cube with two captive M3 nuts for the carrier.
//             rotor_seat = v: a V groove takes the tube above and below (the
//             tube sets Z and tilt); groove: a groove rides on the tube
//             (centering) and the knob seats on the ring (Z and tilt).
//    carrier  screwed under the rotor by two M3 from below; holds a round
//             microscope coverslip as a plate beamsplitter, its reflecting
//             face on the rotation axis, on three pads, pressed by three
//             printed leaf springs; the coverslip slides in through a slot
//             in the plate, closed by the rotor.
//  part = coupon: the seat zone of the ring and of the rotor, in both seat
//  variants, to test the loading, the play, the drag and the lock.
//
//  Single material. Ring: top face on the bed. Rotor: knob on the bed.
//  Carrier: plate on the bed, the frame up.
//
//  Coordinates: those of the cube (cage_cube.scad): cube center at the
//  origin, the beams in the XY plane, Z the insert axis, top face of the
//  cube at z = H / 2. The printable parts are output in their print
//  orientation.
// =====================================================================

use <../../lib/optsys.scad>
use <cage_cube.scad>

/* [Output] */
// What to generate (printable parts in their print orientation)
part = "assembly"; // [assembly:Assembly (view) with the cube body, ring:Ring, rotor:Rotor, carrier:Carrier, coupon:Coupon (seat zone of ring and rotor - both seats)]
// Assembly cut by a vertical plane through the axis
section = "none"; // [none:No section, boss:Through the rotor lock and the carrier screws (45 deg), lock:Through the cube's QM39 lock]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "30mm"; // [30mm:30 mm - cage cube with QM39 openings]

/* [Rotor seat] */
// v: a V groove takes the tube above and below, the tube sets Z and tilt (knob 0.5 over the ring). groove: a groove rides on the tube (centering), the knob seats on the ring (Z and tilt)
rotor_seat = "v"; // [v:V groove on the tube, groove:Groove on the tube + knob on the ring]
// Included angle of the V (rotor_seat = v). Wider: less axial hold
v_angle = 90; // [60:1:150]
// The V flanks (or the groove bottom) clear the tube by this much, so it slides in on loading; the rotor lock takes the play out
tube_play = 0.3; // [0:0.01:0.5]

/* [PTFE tube] */
// Outer diameter of the PTFE tube (Bowden tube Ø4 x 2)
tube_d = 4; // [3:0.05:6]
// Diameter of its seat in the ring bore (with play: the tube slides in through the loading hole)
seat_d = 4.4; // [3:0.05:6.5]

/* [Coverslip] */
// Diameter of the round coverslip
cs_d = 25; // [12:0.5:27]
// Thickness of the coverslip (#1.5: 0.17)
cs_t = 0.17; // [0.08:0.01:1]
// Height of the two reference ridges that hold the reflecting face at its sides (the front wall stands off by this)
ridge_h = 0.4; // [0.2:0.05:0.9]
// The two side springs press the coverslip onto the ridges with this deflection
spring_preload = 0.25; // [0:0.05:0.8]
// Thickness of the side springs (stiffness goes with its cube)
leaf_t = 0.6; // [0.4:0.05:1.2]

/* [Ring and lock] */
// Outer face of the rotor lock boss, from the axis (it sits on a cube diagonal; the port lock set screws stay reachable)
boss_r = 25; // [23:0.1:27]
// Width of the boss (the nut slot leaves (boss_w - 6.55) / 2 each side)
boss_w = 9.2; // [8:0.1:12]

/* [Knob] */
// Straight ribs around the knob
knob_ribs = 48; // [24:1:72]
// Height of the knob
knob_h = 5.5; // [4:0.5:10]

/* [Quality] */
// Printed layer height: the faces the carrier nuts bear on (roofs as printed) land on a layer, with two bridging layers around the screw hole
layer_h = 0.16; // [0.08:0.04:0.32]
$fn = 96;
// Steps of the edge chamfers (5 -> 0.04 mm on 0.2)
chamfer_steps = 5;

/* [Hidden] */
nut_fit = nut_fit(); // OptSys fit of the captive nuts (lib/hardware.scad)
eps = 0.01;
min_wall = 1.2;
edge_ch = 0.5;          // edge chamfers
screw = "M3";
beam_d = 24;            // ghost beam (the cube's)
tq = "QM39";

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
H      = cage_cube_info("H");
L      = cage_cube_info("L");
zf     = H / 2;                                  // the cube's top face
cl3    = clearance_d(screw);
naf    = nut_af(screw);
nt     = nut_t(screw);

// ring: QM39 spigot (z zf - 7 .. zf) and a body above the face
ring_R   = qm_flange_d(tq) / 2;                  // 21.5: keeps the port lock set screws reachable
ring_h   = 8;
ring_rb  = qm_d(tq) / 2 - qm_groove_depth(tq) - 1.4;   // bore: 1.4 of spigot wall at the QM groove
corner_r = 1.5;                                  // fillet between the boss and the ring
ring_a   = 45;                                   // the boss sits on a cube diagonal
// PTFE seat: round, in the bore wall; the tube stands into the bore
seat_rc  = ring_rb + 0.8;
seat_zc  = zf + 4.3;
tube_rc  = seat_rc + (seat_d - tube_d) / 2;      // the tube against the outside of its seat (the rotor is built from here)
tube_ri  = tube_rc - tube_d / 2;                 // inner edge of the tube
tube_ro  = tube_rc + tube_d / 2;
tube_len = PI * 2 * seat_rc;                     // centerline
// rotor lock: radial M3 set screw at the tube height, nut corner first,
// min_wall from the boss face (away from the loading hole), slot open to
// the top face
rn_t     = nt + nut_fit;
rn_r     = boss_r - min_wall - rn_t / 2;
rn_w     = naf + nut_fit;
rn_floor = seat_zc - nut_slot_drop(naf, nut_fit) - zf;
rlock_min = rn_r + rn_t / 2 - tube_ro;           // through the nut onto the tube
rlock_max = boss_r - tube_ro;                    // flush with the boss face
rlock_len = screw_len_fit(rlock_min, rlock_max, set_screw_lengths());
// loading hole: horizontal, tangent to the tube's centerline at load_a ahead
// of the lock screw (ring frame: the boss on +X), running back past the
// screw to the ring's outer face. The tube is pushed in there and turns
// counterclockwise (seen from above) around the channel; its ends butt at
// the tangent point. The lock screw crosses the hole: it is the gate that
// keeps a tube end from leaving through it.
load_d   = tube_d + 0.2;
// the largest angle (in 0.5 deg steps) that keeps min_wall to the lock nut's corner
load_nut = [rn_r - rn_t / 2, -rn_w / 2];
load_a   = floor(2 * (atan2(load_nut[1], load_nut[0]) + acos((tube_rc + load_d / 2 + min_wall) / norm(load_nut)))) / 2;
load_t   = tube_rc * [cos(load_a), sin(load_a)]; // tangent point
load_dir = [sin(load_a), -cos(load_a)];          // from the tangent point out
load_len = sqrt(pow(ring_R, 2) - pow(tube_rc, 2));   // tangent point to the outer face
load_wall = [cos(load_a), sin(load_a)] * [rn_r - rn_t / 2, -rn_w / 2] - tube_rc - load_d / 2;
// the lock pushes the tube from its seat into the rotor: this far
lock_travel = (seat_d - tube_d) / 2 + (rotor_seat == "v" ? tube_play / sin(v_angle / 2) : tube_play);
// the gate: a tube end leaving straight along the hole reaches the edge of
// the set screw's flat point (Ø2) this far outside the tube's circle; the
// screw stops it while it is backed off less than that from the locked position
load_gate = let(s = (tube_rc * sin(load_a) + 1) / cos(load_a))
            tube_rc * cos(load_a) + s * sin(load_a) + tube_d / 2 / cos(load_a) - tube_ro + lock_travel;

// rotor
rotor_rb = ring_rb - 0.2;                        // body in the ring bore, above the tube
stem_r   = 15;
stem_z   = beam_d / 2 + 3;                       // bottom of the stem: 3 above the beam
hollow_r = 6;
top_wall = 2;
knob_gap = rotor_seat == "v" ? 0.5 : 0;          // V: the tube sets Z; groove: the knob seats on the ring
function knob_z0(seat) = zf + ring_h + (seat == "v" ? 0.5 : 0);
kz0      = knob_z0(rotor_seat);
kz1      = kz0 + knob_h;
lip_band = 0.3;
groove_play = 0.9;                               // axial play of the groove seat
// V seat: flanks at v_angle / 2 from the horizontal, tube_play from the tube against its seat
function v_apex(ang) = tube_rc - (tube_d / 2 + tube_play) / sin(ang / 2);
function v_contact_r(ang) = let(ra = v_apex(ang)) ra + (tube_rc - ra) * pow(cos(ang / 2), 2);
groove_r = tube_ri - tube_play;
// carrier interface: 2 captive M3 nuts at r 11, 3.5 above the stem bottom, slots open on the stem side.
// The rotor prints knob down: the slot's lower face, which the nut bears on, is a bridged roof, on a layer
cn_r     = 11;
cn_t     = kin_layers(nt + nut_z_fit(), layer_h);   // slot thickness, whole layers
cn_z0    = kz1 - floor((kz1 - (stem_z + 3.5 - cn_t / 2)) / layer_h + 1e-6) * layer_h;   // its lower face
plate_t  = 2.5;
plate_hole_d = 3.2;                              // the two screws locate the carrier
cscrew_len = screw_len(plate_t + cn_z0 - stem_z + nt);
chole_top  = stem_z + cscrew_len - plate_t + 0.5;

// carrier (local: coverslip plane = YZ, reflecting face at x = 0 facing +X,
// coverslip center on the beam axis z = 0). Printed on its side (+Y up, on a
// flat foot at y = foot_y): the coverslip's tilt about Y, the one the rotor
// cannot correct, is then set within the layers, not by the Z axis.
pocket_d = cs_d + 0.4;
zp       = (pocket_d - cs_d) / 2;                // pocket center: the coverslip rests on its bottom, centered on z = 0
frame_wall = 1.2;
rf       = pocket_d / 2 + frame_wall;
zp0      = stem_z - plate_t;                     // plate bottom
ap_y     = (cs_d - 2.4) / 2;                     // window: half width along the coverslip (horizontal)
ap_z     = ap_y * cos(45);                       // and half height: the footprint of a beam at 45 deg
ap_tip   = sqrt(ap_y * ap_y + ap_z * ap_z);      // 45 deg point of the window toward +Y (the print's top)
ap_flat  = pocket_d / 2 - 0.5;                   // the point stops here
ridge_y  = cs_d / 2 - 0.5;                       // reference ridges: lines along Z at the coverslip's sides, outside the window
ridge_r  = 0.5;
ridge_half = sqrt(pow(cs_d / 2, 2) - pow(ridge_y, 2)) - 0.8;
front_t  = 1.6;
xf0 = ridge_h;  xf1 = ridge_h + front_t;         // front wall
xr  = -(cs_t + 0.15);                            // back face of the frame: the pocket edge behind the coverslip
// side springs: bars along Z behind the coverslip, opposite the ridges,
// held at both ends (the plate above, a block on the frame below); printed
// on the side they are short bridges and bend within the layers
leaf_gap = 0.5;                                  // spring face to the coverslip's back face (the bump spans it)
leaf_x1  = -(cs_t + leaf_gap);  leaf_x0 = leaf_x1 - leaf_t;
spring_w = 1.2;                                  // along Y
spring_y0 = ridge_y - spring_w / 2;
anchor_z1 = zp - sqrt(pow(pocket_d / 2, 2) - pow(spring_y0, 2)) + 1;   // top of the lower anchor block
anchor_z0 = zp - sqrt(pow(rf, 2) - pow(spring_y0, 2)) + 0.6;            // its bottom, on the frame's outer edge
foot_y   = -(pocket_d / 2 + 0.8);
// stiffness at the bump (z = 0) of a bar held at both ends, PETG (E about 2 GPa)
spring_a = -anchor_z1;  spring_b = zp0;  spring_L = spring_a + spring_b;
spring_k = 3 * 2000 * (spring_w * pow(leaf_t, 3) / 12) * pow(spring_L, 3) / (pow(spring_a, 3) * pow(spring_b, 3));
// transmitted beam: a ray leaving the back face at 45 deg toward a spring passes its far edge from here on
trans_y  = spring_y0 - (leaf_gap + leaf_t);

// cube interfaces for the checks (plan view)
rod_screws  = cage_cube_info("rod_screws");
port_screws = cage_cube_info("port_screws");
cube_hole_r = cage_cube_info("screw_hole_d") / 2;
key_r       = 1.5 / 2 / cos(30);                 // 1.5 mm hex key, across corners
lock_nut    = cage_cube_info("lock_nut");
function rot2(p, a) = [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
boss_poly = [for (p = [[0, -boss_w / 2], [boss_r, -boss_w / 2], [boss_r, boss_w / 2], [0, boss_w / 2]]) rot2(p, ring_a)];
function poly_dist(p, P) = min([for (i = [0:len(P) - 1]) seg_point_dist(p, P[i], P[(i + 1) % len(P)])]);
function ring_dist(p) = min(norm(p) - ring_R, poly_dist(p, boss_poly));     // > 0 outside the ring in plan
gap_rod  = min([for (c = rod_screws) ring_dist(c)]) - cube_hole_r;
gap_key  = min([for (c = rod_screws) ring_dist(c)]) - key_r;
gap_port = min([for (c = port_screws) ring_dist(c)]) - cube_hole_r;
gap_cube_nut = min(min([for (p = lock_nut) norm(p)]) - ring_R, convex_dist(boss_poly, lock_nut));
// the carrier screw heads (ISO 4762 M3: Ø5.5 x 3) to the Ø24 beams
head_gap = let(c = cn_r * cos(45), zb = zp0 - 3) norm([c - 5.5 / 2, zb]) - beam_d / 2;
// usable beam at 45 deg through the clear aperture (both walls flared where the beam meets them)
beam_use = 2 * ap_z;
beam_trans = (ap_y + trans_y) * cos(45);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(str(standard) == "30mm", "Only the 30mm standard for now");
assert(str(rotor_seat) == "v" || str(rotor_seat) == "groove", "rotor_seat must be v or groove");
assert(tube_d < seat_d, str("The PTFE seat (Ø", seat_d, ") must be larger than the tube"));
assert(load_a > 0, "No room for the loading hole beside the rotor lock nut: increase boss_r");
assert(rlock_len != undef, str("No stock M3 set screw between ", fmt2(rlock_min), " and ", fmt2(rlock_max), " for the rotor lock: change boss_r"));
assert((boss_w - rn_w) / 2 >= min_wall, str("The rotor lock nut leaves ", fmt2((boss_w - rn_w) / 2), " each side in the boss (needs ", min_wall, "): increase boss_w"));
assert(rn_r - rn_t / 2 - (seat_rc + seat_d / 2) >= min_wall && boss_r - rn_r - rn_t / 2 >= min_wall - 1e-6,
       str("The rotor lock nut leaves ", fmt2(rn_r - rn_t / 2 - (seat_rc + seat_d / 2)), " to the tube seat and ", fmt2(boss_r - rn_r - rn_t / 2), " to the boss face (needs ", min_wall, "): increase boss_r"));
assert(rn_floor >= 1, str("The rotor lock nut slot leaves ", fmt2(rn_floor), " above the cube face (needs 1)"));
assert(gap_rod >= 0.5, str("The rotor lock boss comes ", fmt2(gap_rod), " from the cube's rod set screws: reduce boss_r or boss_w"));
assert(gap_port >= 0.5, str("The ring comes ", fmt2(gap_port), " from the cube's port lock set screws"));
assert(gap_cube_nut >= 0.5, str("The ring covers the cube's QM39 lock nut (", fmt2(gap_cube_nut), ")"));
assert(load_wall >= min_wall, str("The loading hole comes ", fmt2(load_wall), " from the rotor lock nut (needs ", min_wall, ")"));
assert(rotor_seat != "v" || seat_zc + (rotor_rb - v_apex(v_angle)) * tan(v_angle / 2) < kz0 - 0.5, "The V's upper flank reaches the knob: increase v_angle");
assert(rf <= stem_r, str("cs_d ", cs_d, " too large: the frame (r ", fmt2(rf), ") must stay under the rotor stem (r ", stem_r, "): up to ", 2 * (stem_r - frame_wall) - 0.4));
assert(cs_d / 2 + (pocket_d - cs_d) <= stem_z, str("cs_d ", cs_d, " too large: the coverslip must stay below the rotor stem"));
assert(ridge_half >= 2 && anchor_z1 < -1, "cs_d too small for the side ridges and springs");
assert(ridge_h <= 2 * ridge_r - 0.1, "ridge_h too large for the ridges (radius 0.5)");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
echo(str(standard, " cage cube rotary insert (QM39): ring Ø", 2 * ring_R, " x ", ring_h, " above the cube face (boss to r ", boss_r, "), rotor seat ",
         rotor_seat == "v" ? str("V ", v_angle, " deg (knob ", knob_gap, " over the ring)") : "groove (knob on the ring)", ", knob Ø", 2 * ring_R, " x ", knob_h,
         ", top ", fmt1(kz1 - zf), " above the cube face; carrier for a Ø", cs_d, " x ", cs_t, " coverslip (window ", fmt1(2 * ap_y), " x ", fmt1(2 * ap_z), ")"));
echo(str("PTFE tube Ø", tube_d, ": cut ", fmt1(tube_len), " mm (centerline Ø", fmt1(2 * seat_rc), "). Load it after the rotor, through the tangential hole Ø", load_d,
         " (", fmt1(load_len), " from the ring's outer face to the channel), the lock screw backed off 2 turns; push its end in ", fmt1(load_len), " so the ends butt",
         ". Hole tangent ", load_a, " deg ahead of the lock screw. Play: the lock pushes the tube ", fmt2(lock_travel), " into the rotor. Turn the rotor with the lock screw backed off less than ",
         fmt2(load_gate), " from locked (", load_gate >= 0.25 ? "half a turn" : "a quarter turn", "): the screw keeps a tube end from leaving through the hole"));
echo(str("Hardware: ring 1x M3 x ", rlock_len, " set screw + nut (rotor lock, onto the tube); carrier 2x M3 x ", cscrew_len,
         " cap screw into the rotor nuts; ", fmt1(tube_len), " mm of Ø", tube_d, " PTFE tube; the cube's QM39 lock (M3 x ", cage_cube_info("lock_len"), " set screw + nut)"));
echo(str("Checks: boss to the cube's rod set screw holes ", fmt2(gap_rod), " (hex key ", fmt2(gap_key), "), ring to the port lock screw holes ", fmt2(gap_port),
         ", to the cube's QM39 lock nut ", fmt2(gap_cube_nut), "; rotor lock nut floor ", fmt2(rn_floor), " above the face, side walls ", fmt2((boss_w - rn_w) / 2),
         "; carrier screw heads ", head_gap >= 0 ? str(fmt2(head_gap), " off") : str(fmt2(-head_gap), " into"), " the Ø", beam_d, " beams; beam at 45 deg through the window Ø",
         fmt1(beam_use), " reflected, Ø", fmt1(beam_trans), " transmitted (one side spring shades its edge)"));
echo(str("Carrier: print it on its side (part = carrier), on the flat foot. Reference ridges at y ±", fmt2(ridge_y), " (lines along Z, ", fmt1(2 * ridge_half),
         " long); side springs ", leaf_t, " x ", spring_w, ", held at z ", fmt1(anchor_z1), " and ", fmt1(zp0), ": about ", fmt1(spring_k), " N/mm, ",
         fmt1(spring_k * spring_preload), " N each at ", spring_preload, " of preload (PETG; stiffer in PETG-CF)"));

// ---------------------------------------------------------------------
// Ring
// ---------------------------------------------------------------------
module ring2d() {
    // convex corners r 1, the corners between the boss and the ring r corner_r
    offset(r = 1) offset(delta = -1) offset(r = -corner_r) offset(delta = corner_r) union() {
        circle(r = ring_R);
        translate([0, -boss_w / 2]) square([boss_r, boss_w]);
    }
}

module ring(coupon = false) {
    zb = coupon ? zf : zf - qm_l(tq);
    render(convexity = 6) difference() {
        union() {
            if (!coupon) translate([0, 0, zf]) intersection() {
                qm_spigot_flange(tq);
                translate([0, 0, -qm_l(tq) - 1]) cylinder(r = ring_R, h = qm_l(tq) + 1 + 0.02);
            }
            translate([0, 0, zf]) chamfered_extrude(ring_h, edge_ch, chamfer_steps, eps) ring2d();
        }
        // bore with entry chamfers
        translate([0, 0, zb - 1]) cylinder(r = ring_rb, h = zf + ring_h - zb + 2);
        for (z = [zb, zf + ring_h]) translate([0, 0, z]) mirror([0, 0, z == zb ? 0 : 1])
            translate([0, 0, -eps]) cylinder(r1 = ring_rb + edge_ch + eps, r2 = ring_rb, h = edge_ch + eps);
        // PTFE seat
        rotate_extrude(convexity = 4, $fn = 180) translate([seat_rc, seat_zc]) circle(d = seat_d, $fn = 48);
        // rotor lock: set screw onto the tube, nut flat, slot open to the top face
        translate([seat_rc, 0, seat_zc]) rotate([0, 90, 0]) cylinder(d = cl3, h = boss_r - seat_rc + 1, $fn = 32);
        captive_nut_slot_v([rn_r, 0, seat_zc], "x", naf, nt, zf + ring_h, nut_fit);
        // tangential loading hole for the tube, from the tangent point out
        translate([load_t[0], load_t[1], seat_zc]) rotate(atan2(load_dir[1], load_dir[0])) rotate([0, 90, 0])
            cylinder(d = load_d, h = load_len + 1, $fn = 32);
    }
}

// ---------------------------------------------------------------------
// Rotor
// ---------------------------------------------------------------------
module knob2d() {
    g = PI * 2 * ring_R / knob_ribs / 4;           // rib groove radius
    difference() {
        circle(r = ring_R, $fn = 4 * knob_ribs);
        for (i = [0:knob_ribs - 1]) rotate(360 * i / knob_ribs) translate([ring_R, 0]) circle(g, $fn = 16);
    }
}

// outer profile (r, z) of the body and stem, up into the knob
function rotor_profile(seat, k0) = seat == "v"
    ? let(ra = v_apex(v_angle), lip = rotor_rb, b = v_angle / 2,
          z_lf = seat_zc - (lip - ra) * tan(b), z_uf = seat_zc + (rotor_rb - ra) * tan(b))
      [[0, stem_z], [stem_r - edge_ch, stem_z], [stem_r, stem_z + edge_ch],
       [stem_r, z_lf - lip_band - (lip - stem_r)], [lip, z_lf - lip_band], [lip, z_lf],
       [ra, seat_zc], [rotor_rb, z_uf], [rotor_rb, k0 + 1], [0, k0 + 1]]
    : let(zg0 = seat_zc - tube_d / 2 - groove_play, zg1 = seat_zc + tube_d / 2 + groove_play,
          zl = zg0 - (rotor_rb - groove_r))
      [[0, stem_z], [stem_r - edge_ch, stem_z], [stem_r, stem_z + edge_ch],
       [stem_r, zl - lip_band - (rotor_rb - stem_r)], [rotor_rb, zl - lip_band], [rotor_rb, zl],
       [groove_r, zg0], [groove_r, zg1], [rotor_rb, zg1], [rotor_rb, k0 + 1], [0, k0 + 1]];

// lowest point of the seat zone (lead-in of the lower lip)
function rotor_seat_bottom(seat) = rotor_profile(seat, knob_z0(seat))[3][1];

module rotor(seat = rotor_seat, coupon = false) {
    k0 = knob_z0(seat);
    k1 = k0 + knob_h;
    zc = coupon ? rotor_seat_bottom(seat) - 1 : stem_z - 1;
    render(convexity = 6) difference() {
        union() {
            // knob: straight ribs, chamfers 0.5 below and 1 on top
            intersection() {
                translate([0, 0, k0]) linear_extrude(knob_h) knob2d();
                rotate_extrude($fn = 4 * knob_ribs) polygon([[0, k0], [ring_R - edge_ch, k0], [ring_R + eps, k0 + edge_ch + eps],
                                                             [ring_R + eps, k1 - 1 - eps], [ring_R - 1, k1], [0, k1]]);
            }
            rotate_extrude($fn = 180) polygon(rotor_profile(seat, k0));
        }
        // hollow from below (blind), entry chamfer
        translate([0, 0, zc - 1]) cylinder(r = hollow_r, h = k1 - top_wall - zc + 1);
        if (!coupon) translate([0, 0, stem_z - eps]) cylinder(r1 = hollow_r + edge_ch, r2 = hollow_r, h = edge_ch + eps);
        // carrier nuts (slots open on the stem side) and screw holes
        if (!coupon) for (s = [0, 1]) rotate(180 * s) {
            translate([0, 0, cn_z0 + cn_t]) mirror([0, 0, 1])
                kin_nut_slot([cn_r, 0], [1, 0], 0, cn_t, nut_ac(naf + nut_fit), cl3, layer_h, stem_r + 1 - cn_r, eps);
            translate([cn_r, 0, stem_z - 1]) cylinder(d = cl3, h = chole_top - stem_z + 1, $fn = 32);
        }
        // coupon: cut below the seat zone
        if (coupon) translate([0, 0, zc - 50]) cylinder(r = ring_R + 5, h = 50);
    }
}

// ---------------------------------------------------------------------
// Carrier
// ---------------------------------------------------------------------
// 2D in the coverslip plane (u = y, v = z) extruded along +X from x0
module yz_ext(x0, h) { translate([x0, 0, 0]) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) linear_extrude(h) children(); }

module frame2d() {
    hull() {
        translate([0, zp]) circle(r = rf);
        translate([-rf, zp]) square([2 * rf, zp0 + 1 - zp]);
    }
}
module pocket2d() {
    hull() {
        translate([0, zp]) circle(d = pocket_d);
        translate([-pocket_d / 2, zp]) square([pocket_d, stem_z + 1 - zp]);
    }
}
// window: the footprint of a beam at 45 deg, with a 45 deg point toward +Y
// (the top of the print) so it needs no bridge there
module window2d() intersection() {
    hull() { scale([ap_y, ap_z]) circle(1, $fn = 120); translate([ap_tip, 0]) circle(0.01, $fn = 4); }
    translate([-50, -50]) square([50 + ap_flat, 100]);
}

// side spring at y = t * ridge_y: a bar along Z from the lower anchor block to
// the plate, with a rounded bump toward the coverslip at z = 0
module side_spring(t) mirror([0, t > 0 ? 0 : 1, 0]) {
    translate([leaf_x0, spring_y0, anchor_z0]) cube([leaf_t, spring_w, zp0 - anchor_z0 + 0.5]);
    translate([leaf_x0, spring_y0, anchor_z0]) cube([xr - leaf_x0 + eps, spring_w, anchor_z1 - anchor_z0]);
    hull() {
        translate([leaf_x1 - 0.1, spring_y0 + 0.1, -0.8]) cube([0.1, spring_w - 0.2, 1.6]);
        translate([-cs_t + spring_preload - 0.5, ridge_y, 0]) rotate([90, 0, 0]) cylinder(r = 0.5, h = spring_w - 0.2, center = true, $fn = 24);
    }
}

module carrier() {
    render(convexity = 6) difference() {
        union() {
            difference() {
                union() {
                    translate([0, 0, zp0]) chamfered_extrude(plate_t, edge_ch, chamfer_steps, eps) circle(r = stem_r);
                    translate([xr, 0, 0]) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]])
                        chamfered_extrude(xf1 - xr, 0.3, chamfer_steps, eps) frame2d();
                }
                // pocket (the frame has no back wall) and the slot through the plate (the coverslip slides in from the top)
                yz_ext(xr - eps, xf0 - xr + eps) pocket2d();
                // window, flared at 45 deg toward +-Y (the plane of incidence)
                intersection() {
                    hull() {
                        yz_ext(xf0 - eps, eps) window2d();
                        yz_ext(xf1, 2 * eps) for (t = [-1, 1]) translate([t * (front_t + eps), 0]) window2d();
                    }
                    yz_ext(xf0 - 1, front_t + 2) translate([-50, -50]) square([50 + ap_flat, 100]);
                }
                // the two M3 screws, on the line perpendicular to the coverslip
                for (t = [-1, 1]) translate([t * cn_r, 0, zp0 - 1]) cylinder(d = plate_hole_d, h = plate_t + 2, $fn = 32);
            }
            // reference ridges (lines along Z at the sides) and the side springs
            for (t = [-1, 1]) translate([ridge_r, t * ridge_y, 0]) cylinder(r = ridge_r, h = 2 * ridge_half, center = true, $fn = 24);
            for (t = [-1, 1]) side_spring(t);
        }
        // flat foot for printing on the side
        translate([-50, foot_y - 100, -50]) cube(100);
    }
}

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
module cut() {
    if (section == "none") children();
    else intersection() {
        children();
        rotate(section == "boss" ? ring_a : cage_cube_info("lock_a")) translate([-500, 0, -500]) cube(1000);
    }
}

module tube() { rotate_extrude($fn = 180) translate([tube_rc, seat_zc]) circle(d = tube_d, $fn = 32); }
module coverslip() { yz_ext(-cs_t, cs_t) circle(d = cs_d, $fn = 96); }

module screw_ghosts() {
    // the cube's QM39 lock, bottomed in the ring's groove
    rotate(cage_cube_info("lock_a")) translate([qm_d(tq) / 2 - qm_groove_depth(tq), 0, cage_cube_info("lock_z")])
        rotate([0, 90, 0]) cylinder(d = 3, h = cage_cube_info("lock_len"), $fn = 16);
    // rotor lock set screw onto the tube
    rotate(ring_a) translate([tube_ro, 0, seat_zc]) rotate([0, 90, 0]) cylinder(d = 3, h = rlock_len, $fn = 16);
    // carrier screws with their heads
    rotate(ring_a) for (s = [-1, 1]) translate([s * cn_r, 0, zp0]) {
        cylinder(d = 3, h = cscrew_len, $fn = 16);
        translate([0, 0, -3]) cylinder(d = 5.5, h = 3, $fn = 24);
    }
}

module beam() {
    for (a = [0, 90]) rotate(a) rotate([0, 90, 0]) cylinder(d = beam_d, h = L + 60, center = true, $fn = 48);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 2.5;
module insert_dims(zt) {
    dim_linear([-ring_R, -L / 2 - 4], [ring_R, -L / 2 - 4], str("knob / ring Ø", 2 * ring_R), dim_size, zt);
    translate([0, -L / 2 - 2, zf]) dim_vertical([0, 0], kz1 - zf, str(fmt1(kz1 - zf)), dim_size);
    note_block([str("Rotary insert, QM39: ", rotor_seat == "v" ? str("V ", v_angle, " deg seat") : "groove seat"),
                str("Tube loading hole ", fmt1(load_len), " deep"),
                str("PTFE tube Ø", tube_d, " x ", fmt1(tube_len)),
                str("Coverslip Ø", cs_d, " x ", cs_t, ", window ", fmt1(2 * ap_y), " x ", fmt1(2 * ap_z)),
                str("Lock boss to rod screws ", fmt2(gap_rod))],
               [L / 2 + 10, L / 2], dim_size, zt);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "assembly") {
    color("SteelBlue") cut() cage_cube_body();
    color("Gold") cut() rotate(ring_a) ring();
    color("DarkOrange") cut() rotate(ring_a) rotor();
    color("Orange") cut() rotate(ring_a) carrier();
    color("White") cut() tube();
    color("LightCyan", 0.6) cut() rotate(ring_a) coverslip();
    %cut() screw_ghosts();
    cut() color("Red", 0.3) beam();
    if (show_dims && section == "none") %insert_dims(kz1 + 2);
} else if (part == "ring") {
    translate([0, 0, zf + ring_h]) rotate([180, 0, 0]) ring();
} else if (part == "rotor") {
    translate([0, 0, kz1]) rotate([180, 0, 0]) rotor();
} else if (part == "carrier") {
    translate([0, 0, -foot_y]) rotate([90, 0, 0]) carrier();
} else if (part == "coupon") {
    for (i = [0, 1]) let(seat = i == 0 ? "v" : "groove") translate([0, (i - 0.5) * 52, 0]) {
        translate([-26, 0, zf + ring_h]) rotate([180, 0, 0]) ring(coupon = true);
        translate([26, 0, knob_z0(seat) + knob_h]) rotate([180, 0, 0]) rotor(seat, coupon = true);
    }
    echo("Coupon: left the rings (the same for both seats), right the rotors: V (front, y < 0) and groove (back, y > 0)");
}

// Hardware the assembly does not draw in full, for the part viewer (lib/hardware.scad)
if (part == "assembly") viewer_hardware([
    ["torus", tube_d, tube_rc, [0, 0, seat_zc], [0, 0, 1]]
]);
