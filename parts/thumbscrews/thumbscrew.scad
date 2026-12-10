// =====================================================================
//  OptSys - thumbscrew generator
//
//  A knurled knob on a stock metric screw, or a knurled thumb nut.
//    cap   socket head cap screw (ISO 4762): the head drops into a round
//          pocket in the outer face, the shank goes through a web and a
//          nut in a hex pocket in the shank face. Tightening the screw
//          with the hex key (the socket stays reachable) pulls the nut up
//          and clamps the web between the head and the nut: the nut holds
//          the screw in the knob and turns it.
//    hex   hex head screw (ISO 4017): the same, the head in a hex pocket
//          (it drives the screw by itself; the nut keeps it in the knob).
//    nut   thumb nut: only a nut in a hex pocket, the hole goes through.
//
//  Single material (PLA / PETG). Printed with the outer face on the bed:
//  the head pocket opens on the bed and its ceiling is printed with two
//  bridging layers (layer_h); the nut pocket opens on the top.
//
//  Coordinates: the screw axis is Z, the knob's shank face at z = 0, its
//  outer face at z = h, the shank toward -Z. part = knob is output in its
//  print orientation.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate
part = "assembly"; // [assembly:Assembly (view) with the screw and the nut, knob:Knob (print orientation)]
// Assembly cut in half through the axis
section = true;
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Screw] */
// cap: socket head cap screw + nut; hex: hex head screw + nut; nut: thumb nut only
screw_type = "cap"; // [cap:Socket head cap screw (ISO 4762) + nut, hex:Hex head screw (ISO 4017) + nut, nut:Thumb nut (nut only)]
// Metric size
screw = "M4"; // [M2, M2.5, M3, M4, M5, M6]
// Stock length of the screw (under the head): the console gives how much comes out of the knob
screw_l = 16; // [6, 8, 10, 12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50, 55, 60]

/* [Knob] */
// Outer diameter of the knob
d = 16; // [6:0.5:60]
// Thickness of the knob
h = 9; // [3:0.5:30]

/* [Knurl] */
// straight: V ribs; diamond: crossed helical ribs; grooves: round grooves; lobes: star knob; none: smooth
knurl = "straight"; // [straight:Straight (V ribs), diamond:Diamond, grooves:Round grooves, lobes:Lobes (star knob), none:None (smooth)]
// Rib spacing along the rim (straight, diamond, grooves: the grooves are pitch / 3 in radius, so use 2.5 - 4)
knurl_pitch = 1.6; // [0.8:0.1:5]
// Depth of the ribs (straight, diamond: pitch / 2 gives 90 deg V ribs)
knurl_depth = 0.8; // [0.2:0.05:3]
// Angle of the diamond ribs to the axis
knurl_angle = 30; // [10:1:45]
// Number of lobes (lobes)
lobes = 6; // [3:1:12]
// 45 deg chamfer on the outer edge of both faces
chamfer = 0.6; // [0:0.1:2]

/* [Fit] */
// Added to the head pocket diameter (cap) or across flats (hex)
head_clearance = 0.3; // [0:0.05:1]
// Added to the nut pocket across flats (0: press fit)
nut_clearance = 0.2; // [0:0.05:0.5]
// Thinnest web allowed between the head pocket and the nut pocket
min_web = 1.2; // [0.8:0.1:5]
// Thinnest wall allowed between a pocket and the bottom of the knurl
min_wall = 1.2; // [0.8:0.1:5]
// Printed layer height: two bridging layers over the head pocket
layer_h = 0.16; // [0.1:0.02:0.4]

/* [Quality] */
$fn = 64;

/* [Hidden] */
eps = 0.01;

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
has_head = screw_type != "nut";
naf   = nut_af(screw) + nut_clearance;           // nut pocket across flats
nt    = nut_t(screw);                             // nut pocket depth: the nut flush, pulled up onto the ceiling
hole  = clearance_d(screw);
// head pocket: from the outer face, head flush
hk    = !has_head ? 0 : screw_type == "cap" ? cap_head_k(screw) : hex_head_k(screw);
hd    = screw_type == "cap" ? cap_head_d(screw) + head_clearance : nut_af(screw) + head_clearance;   // diameter / across flats
web   = h - hk - nt;
r_pocket = max(nut_ac(naf), has_head && screw_type == "hex" ? nut_ac(hd) : has_head ? hd : 0) / 2;
wall  = d / 2 - knurl_depth(d, knurl, knurl_pitch, knurl_depth, lobes) - r_pocket;
out   = screw_l - (h - hk);                       // shank out of the shank face
n_rib = knurl_count(d, knurl_pitch);

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(web >= min_web, str("The web between the pockets is ", web, " mm (min_web ", min_web, "): increase h to at least ", h - web + min_web));
assert(wall >= min_wall, str("The wall between the pockets and the knurl is ", wall, " mm (min_wall ", min_wall, "): increase d or reduce knurl_depth"));
assert(2 * chamfer < h, "chamfer is too large for h");
assert(knurl == "lobes" || knurl == "none" || knurl_depth < d / 4, "knurl_depth is too large for d");
assert(!has_head || out > 0, str("The screw does not come out of the knob: choose screw_l longer than ", h - hk));

echo(str("Thumbscrew: ", screw, " ",
         screw_type == "cap" ? "cap screw (ISO 4762) + nut" : screw_type == "hex" ? "hex head screw (ISO 4017) + nut" : "thumb nut",
         ", knob Ø", d, " x ", h, ", ", knurl,
         knurl == "lobes" ? str(" (", lobes, ")") : knurl == "none" ? "" : str(" (", n_rib, " ribs)"),
         ", web ", fmt2(web), ", wall ", fmt2(wall)));
if (has_head)
    echo(str("Hardware: ", screw, " x ", screw_l, " ", screw_type == "cap" ? "cap" : "hex head", " screw + ", screw, " nut. Shank out of the knob: ",
             fmt1(out), " mm (", fmt1(out + h), " from the outer face)"));
else
    echo(str("Hardware: ", screw, " nut, pressed into the pocket (glue it if it turns)"));

// ---------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------
module head_outline() {
    if (screw_type == "cap") circle(d = hd);
    else circle(d = nut_ac(hd), $fn = 6);
}

module knob() {
    difference() {
        knurled_body(d, h, knurl, knurl_pitch, knurl_depth, knurl_angle, lobes, chamfer);
        // through hole
        translate([0, 0, -1]) cylinder(d = hole, h = h + 2);
        // nut pocket, shank face
        translate([0, 0, -1]) cylinder(d = nut_ac(naf), h = nt + 1, $fn = 6);
        if (has_head) {
            // head pocket, outer face
            translate([0, 0, h - hk]) linear_extrude(hk + 1) head_outline();
            // bridging layers over it (printed upside down: they go toward -Z here)
            translate([0, 0, h - hk]) mirror([0, 0, 1]) bridge_layers(hole, layer_h) head_outline();
        }
    }
}

// Stock screw and nut (ghosts)
module hardware() {
    sd = screw_d(screw);
    union() {
        if (has_head) {
            translate([0, 0, h - hk]) difference() {
                if (screw_type == "cap") cylinder(d = cap_head_d(screw), h = hk);
                else cylinder(d = nut_ac(nut_af(screw)), h = hk, $fn = 6);
                if (screw_type == "cap") translate([0, 0, hk / 2]) cylinder(d = nut_ac(cap_head_key(screw)), h = hk, $fn = 6);
            }
            translate([0, 0, h - hk - screw_l]) cylinder(d = sd, h = screw_l + eps);
        }
        difference() {
            cylinder(d = nut_ac(nut_af(screw)), h = nt, $fn = 6);
            translate([0, 0, -1]) cylinder(d = sd, h = nt + 2);
        }
    }
}

module dims() {
    color("black") {
        dim_linear([-d / 2, -d / 2 - 4], [d / 2, -d / 2 - 4], str("Ø", d), size = 2);
        dim_vertical([d / 2 + 4, 0], h, str(h), size = 2);
        note_block([str(screw, " ", screw_type == "nut" ? "thumb nut" : str(screw_type, " x ", screw_l)),
                    str("web ", fmt2(web), "  wall ", fmt2(wall)),
                    has_head ? str("out ", fmt1(out), " mm") : ""],
                   [-d / 2, -d / 2 - 9], size = 1.6);
    }
}

// The assembly cut in half (section): removes y > 0
module cut() {
    if (section) difference() { children(); translate([-500, 0, -500]) cube(1000); }
    else children();
}

if (part == "assembly") {
    color("SteelBlue") render() cut() knob();
    color("silver") render() cut() hardware();
    if (show_dims) %dims();
} else if (part == "knob") {
    translate([0, 0, h]) mirror([0, 0, 1]) knob();
}
