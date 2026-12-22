// OptSys - fasteners: metric nut and clearance hole data, captive nut slots.

// [size, nut across flats, nut thickness, clearance hole (medium fit),
//  hex head height, nominal diameter]
// Nuts: ISO 4032 nominal, except M3 and M4: the owner's nuts as measured
// (M3 5.4 x 2.3, M4 6.9 x 3.15; nominal 5.5 x 2.4, 7 x 3.2). Clearance holes:
// ISO 273 medium series. Hex head screws (ISO 4017): head across flats = nut
// across flats, height k.
OPTSYS_METRIC = [
    ["M2",   4.0, 1.6, 2.4, 1.4, 2],
    ["M2.5", 5.0, 2.0, 2.9, 1.7, 2.5],
    ["M3",   5.4, 2.3, 3.4, 2.0, 3],
    ["M4",   6.9, 3.15, 4.5, 2.8, 4],
    ["M5",   8.0, 4.7, 5.5, 3.5, 5],
    ["M6",  10.0, 5.2, 6.6, 4.0, 6],
];

// OptSys fit of the captive nuts, the same for every part: added to
// across-flats and thickness of a slot for a horizontal screw (tested, PETG,
// 0.16 layers). Slots that open on the bed face print looser and take
// nut_fit_bed() (tested on the cage cube). Parts don't have their own value.
OPTSYS_NUT_FIT = 0.2;
OPTSYS_NUT_FIT_BED = 0.1;
function nut_fit_bed() = OPTSYS_NUT_FIT_BED;
function nut_fit() = OPTSYS_NUT_FIT;
// Axial play of a nut slot whose nut axis prints along Z, rounded up to
// whole layers by the part (tested with the nut coupon of the kinematic
// mount, PETG, 0.16 layers).
OPTSYS_NUT_Z_FIT = 0.26;
function nut_z_fit() = OPTSYS_NUT_Z_FIT;

function _metric(size) = OPTSYS_METRIC[search([size], OPTSYS_METRIC)[0]];
function nut_af(size)       = _metric(size)[1];   // across flats
function nut_t(size)        = _metric(size)[2];   // thickness
function clearance_d(size)  = _metric(size)[3];   // clearance hole
function hex_head_k(size)   = _metric(size)[4];   // hex head height (ISO 4017)
function screw_d(size)      = _metric(size)[5];   // nominal (thread) diameter
function nut_ac(af)         = af / cos(30);       // across corners

// Socket head cap screws (ISO 4762): [size, head diameter dk, head height k,
// hex key, socket depth t (minimum key engagement)]
OPTSYS_CAP_HEADS = [
    ["M2",    3.8, 2.0, 1.5, 1.0],
    ["M2.5",  4.5, 2.5, 2,   1.1],
    ["M3",    5.5, 3.0, 2.5, 1.3],
    ["M4",    7.0, 4.0, 3,   2.0],
    ["M5",    8.5, 5.0, 4,   2.5],
    ["M6",   10.0, 6.0, 5,   3.0],
];
function _cap_head(size) = OPTSYS_CAP_HEADS[search([size], OPTSYS_CAP_HEADS)[0]];
function cap_head_d(size)   = _cap_head(size)[1];
function cap_head_k(size)   = _cap_head(size)[2];
function cap_head_key(size) = _cap_head(size)[3];
function cap_head_t(size)   = _cap_head(size)[4];

// Ball bearings: [name, bore, outer diameter, width] (ISO 15 / miniature series)
OPTSYS_BEARINGS = [
    ["MR84ZZ", 4,  8, 3],
    ["623ZZ",  3, 10, 4],
    ["604ZZ",  4, 12, 4],
    ["624ZZ",  4, 13, 5],
    ["605ZZ",  5, 14, 5],
    ["625ZZ",  5, 16, 5],
    ["608ZZ",  8, 22, 7],
];

function _bearing(name) = OPTSYS_BEARINGS[search([str(name)], OPTSYS_BEARINGS)[0]];
function bearing_id(name) = _bearing(name)[1];
function bearing_od(name) = _bearing(name)[2];
function bearing_w(name)  = _bearing(name)[3];

// Needle thrust bearings: [name, bore, outer diameter, cage thickness,
// washer thickness] (cage AXK.., two AS.. washers)
OPTSYS_THRUST_BEARINGS = [
    ["AXK2542", 25, 42, 2, 1],
];
function _thrust(name) = OPTSYS_THRUST_BEARINGS[search([str(name)], OPTSYS_THRUST_BEARINGS)[0]];
function thrust_id(name)       = _thrust(name)[1];
function thrust_od(name)       = _thrust(name)[2];
function thrust_cage_t(name)   = _thrust(name)[3];
function thrust_washer_t(name) = _thrust(name)[4];

// Slot for a hex nut with two flats facing +-Z (one flat on the slot
// floor), open toward +Z up to `top`, so the nut drops in from the top
// face. axis = "x" or "y" is the nut (screw) axis; the slot is centered on
// the nut center `c` = [x, y, z]. Needs af / 2 below the center instead of
// the corner-down slot's ac / 2, but is ac wide. The screw through the nut
// keeps it from lifting, so the floor stops it from turning.
// clearance is added to across-flats, across-corners and thickness.
module captive_nut_slot_flat(c, axis, af, t, top, clearance = 0) {
    w = nut_ac(af) + clearance; d = t + clearance;
    s = axis == "x" ? [d, w] : [w, d];
    z0 = c[2] - (af + clearance) / 2;
    assert(axis == "x" || axis == "y", "captive_nut_slot_flat: axis must be \"x\" or \"y\"");
    translate([c[0] - s[0] / 2, c[1] - s[1] / 2, z0]) cube([s[0], s[1], top - z0 + 1]);
}

// Slot for a hex nut dropped in corner first, open toward +Z up to `top`:
// as wide as the flats, with a V at the bottom where the nut wedges and
// cannot turn (kin_nut_slot2d, lib/kinematics.scad). The default nut slot
// for a horizontal screw; captive_nut_slot_flat only where the corner does
// not fit below the screw. axis = "x" or "y" is the nut (screw) axis, `c`
// the nut center. clearance is added to across-flats and thickness.
// The slot is nut_af + clearance wide; nut_slot_drop is the nut center to
// the bottom of the V.
function nut_slot_drop(af, clearance = nut_fit()) = nut_ac(af + clearance) / 2;
module captive_nut_slot_v(c, axis, af, t, top, clearance = nut_fit()) {
    d = t + clearance;
    assert(axis == "x" || axis == "y", "captive_nut_slot_v: axis must be \"x\" or \"y\"");
    translate(c) rotate(axis == "x" ? 0 : 90) translate([-d / 2, 0, 0]) rotate([0, 90, 0])
        linear_extrude(d) kin_nut_slot2d(nut_ac(af + clearance), 180, top - c[2] + af);
}

// Stock screw lengths (mm): cap screws (ISO 4762) and set screws / grub
// screws (ISO 4026 flat point, ISO 4029 cup point).
OPTSYS_CAP_SCREW_LENGTHS = [6, 8, 10, 12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50, 55, 60];
OPTSYS_SET_SCREW_LENGTHS = [3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30];
function cap_screw_lengths() = OPTSYS_CAP_SCREW_LENGTHS;
function set_screw_lengths() = OPTSYS_SET_SCREW_LENGTHS;
// The shortest stock length >= l (undef if none).
function screw_len(l, lengths = OPTSYS_CAP_SCREW_LENGTHS) = [for (v = lengths) if (v >= l) v][0];
// The longest stock length between lmin and lmax (undef if none).
function screw_len_fit(lmin, lmax, lengths = OPTSYS_CAP_SCREW_LENGTHS) =
    let(fit = [for (v = lengths) if (v >= lmin && v <= lmax) v]) fit == [] ? undef : fit[len(fit) - 1];

// Steel balls (bicycle bearing balls): [name, diameter]
OPTSYS_BALLS = [
    ["3/16in", 3 / 16 * 25.4],
    ["5/32in", 5 / 32 * 25.4],
];
function ball_d(name) = OPTSYS_BALLS[search([str(name)], OPTSYS_BALLS)[0]][1];

// Adjuster screws for kinematic mounts: [name, size (nut, head, clearance),
// pitch, held by] - "nut": a captive nut of that size; "bushing": the
// threaded brass bushing of a fine-adjust kit, pressed into the part.
OPTSYS_ADJUSTERS = [
    ["M4",      "M4", 0.7,  "nut"],
    ["M4x0.5",  "M4", 0.5,  "nut"],
    ["M3",      "M3", 0.5,  "nut"],
    ["M6x0.25", "M6", 0.25, "bushing"],
];
function _adjuster(name) = OPTSYS_ADJUSTERS[search([str(name)], OPTSYS_ADJUSTERS)[0]];
function adjuster_size(name)  = _adjuster(name)[1];
function adjuster_pitch(name) = _adjuster(name)[2];
function adjuster_held(name)  = _adjuster(name)[3];

// Hardware of an assembly for the part viewer (viewer/): what the assembly
// view does not draw. It prints nothing and adds no geometry in OpenSCAD: the
// viewer sets $viewer and reads the echo. Call it at the end of the part,
// under `if (part == "assembly")`, in assembly coordinates. Each item is
// [kind, d, l, point, direction, extra]; kinds and conventions in
// viewer/README.md. Nuts in hexagonal pockets and what the assembly draws
// (screws, rods, balls, springs) are found by the viewer: list only what is
// missing or drawn cut short; an item listed here wins over a drawn one on the
// same axis.
module viewer_hardware(items) if (!is_undef($viewer)) echo(HW = items);
