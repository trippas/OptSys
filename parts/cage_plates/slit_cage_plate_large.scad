// =====================================================================
//  OptSys - adjustable slit cage plate (50 / 60 mm), on printed flexures
//
//  The 30 mm slit plate (slit_cage_plate.scad) for the larger cages, tuned
//  for a spectrometer: a vertical slit that opens symmetrically from 0 to
//  opening_max with one knob, 0.1 mm per turn. Each jaw hangs from two
//  straight printed blades and carries a piece of snap-off cutter blade on
//  two magnets; a wedge between the jaws pushes a steel pin on each one. The
//  knob's M3 screw turns on the top edge without advancing; the captive nut
//  in the wedge does, so the wedge rises and the jaws open. A pen spring
//  around the screw pushes the wedge back.
//  The jaws are printed `preload` past closed, so both pins always press on
//  the wedge: no rattle, and the opening is the width of the wedge.
//  A cover in a recess, hooked under a 45 deg lip, sets the height of the
//  slit, blocks the light through the flexure slots and guards the edges.
//  The jaws, the wedge and the cover are the same in both cages.
//  Design note: docs/design/slit_cage_plate_large.md.
//
//  Printed flat, no supports, single material (PETG-CF): plate with z = 0 on
//  the bed, wedge on its side (its ramps are vertical walls), cover with
//  its inner face down.
//  Coordinates: optical axis +Z through the origin, the light enters at
//  z = 0, the cover on the front face (highest Z); knob at the top (+Y), post at
//  the bottom. Symmetric about x = 0: the values are for the right side, with
//  the slit closed ("zero").
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), plate:Plate, wedge:Wedge, cover:Cover]
// Assembly: opening of the slit (clamped to opening_max)
opening = 0; // [0:0.05:1.2]
// Assembly: section view
section = "none"; // [none:No section, knob:Through the knob and the axis (x = 0), slit:Through the slit (y = 0)]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad): only the frame and the knob screw change
standard = "50mm"; // [50mm:50 mm - Ø6 rods at 50 (OptSys), 60mm:60 mm - Ø6 rods at 60 (Thorlabs 60 mm compatible)]

/* [Slit] */
// Height of the slit: the window of the cover (print another cover to change it)
slit_h = 10; // [1:0.5:15]
// Largest opening (more than 1 needs a larger slope)
opening_max = 1; // [0.2:0.1:1.2]

/* [Flexures] */
// Thickness of the flexure blades (two extrusion lines). The force goes with its cube
blade_t = 0.8; // [0.6:0.05:1.2]
// Free length of the flexure blades
blade_l = 25; // [23:0.1:26]
// How far past closed each jaw is printed: it keeps the pins pressed on the wedge
preload = 0.3; // [0:0.05:0.4]

/* [Wedge] */
// Slope of each ramp: the slit opens 2 x slope per mm of wedge travel
slope = 0.1; // [0.1:0.01:0.14]
// Diameter of the steel pins
pin_d = 3; // [2:0.5:3]
// Outer diameter of the spring around the screw (ballpoint pen; its inner diameter must clear the M3 thread)
spring_od = 4.4; // [4:0.1:4.8]
// Spring wire diameter
spring_wire = 0.4; // [0.2:0.05:0.6]
// Spring length, cut and uncompressed
spring_free_l = 18; // [14:0.5:30]

/* [Steel blades and magnets] */
// Snap-off cutter blade: width
steel_w = 9; // [8.8:0.1:9.2]
// Snap-off cutter blade: length along the edge (4 segments)
steel_l = 20; // [18:0.5:21]
// Snap-off cutter blade: thickness
steel_t = 0.38; // [0.3:0.01:0.5]
// Angle of the snap lines to the edge
steel_angle = 60; // [45:1:90]
// Magnet diameter
magnet_d = 6; // [4:0.5:6]
// Magnet thickness
magnet_t = 3; // [1:0.5:3]

/* [Post mount] */
// Stud hole diameter
post_hole_d = 4.5; // [3:0.05:6]

/* [Rods] */
// V seat angle
rod_v_angle = 100; // [60:1:150]

/* [Plate] */
// Corner radius of the plate outline
corner_r = 4; // [0:0.1:4]
// Edge chamfer of the outlines
edge_chamfer = 0.2; // [0:0.1:0.5]

/* [Quality] */
// Printed layer height: every height inside the plate lands on a layer
layer_h = 0.16; // [0.08:0.04:0.2]
$fn = 96; // [24:8:192]
// Steps of the edge chamfer (5 -> 0.04 mm on 0.2)
chamfer_steps = 5; // [1:1:10]

/* [Hidden] */
rod_play = rod_play();      // tested play of a rod in a closed V seat (lib/rod_seats.scad)
nut_fit = nut_fit();        // OptSys fit of the captive nuts (lib/hardware.scad)
eps = 0.01;
T = 10;                     // plate thickness
screw = "M3";               // knob, cover and rod screws
min_wall = 1.2;
base_wall = 6.5;            // rod axis to the top and bottom edges, as lens_cage_plate: same height on a post
nut_wall = 1.2;             // set screw nut to the side face
blade_x = [11.6, 23];       // mid planes of the two blades of a jaw, at their roots
blade_gap = 1.5;            // slots beside the blades, as printed
jaw_gap = 1;                // slot above the jaws
root_r = 0.3;               // fillets at the blade roots
strain_max = 0.007;         // PETG, as in the focus plate note
pin_y = 15.1;
pin_l = 6;
pin_fit = 0.1;              // on the pin diameter
pin_wall = 1.2;             // jaw above and beside the pin
pad_x0 = 1.2;               // jaw: edge toward the slit
pad_x1 = 10;                // jaw: outer edge, toward the inner blade
pad_y0 = -13;               // jaw: lower edge
pad_y1 = 8.7;               // pads: upper edge, under the wedge
pad_slot = 0.8;             // slot under the pads and at the ends of the islands
bevel_x = 3;                // the pads are cut back this much at z = 0 ...
bevel_z = 5.2;              // ... up to this height: clear of a cone of 28 deg (f/1)
wedge_b = 5;                // half base of the wedge
wedge_h = 13;
wedge_gap = 0.5;            // jaws, pads and channel to the wedge, at zero
wedge_over = 0.4;           // wedge travel left past opening_max: the channel is the stop
wedge_nut_wall = 1.2;       // wedge, between the nut and the spring seat
nut_dy = 5.1;               // wedge bottom to the face its nut pulls on
tongue_gap = 0.9;           // jaws, as printed, to the tongue of the floor under the wedge
seat_top = 1.4;             // spring seat in the top edge of the plate
seat_fit = 0.7;             // spring seats over the spring diameter
floor_layers = 3;           // plate under the wedge
z_play = 0.3;               // least play of the wedge and of the steel blades under the cover
steel_over = 0.3;           // steel blades above the top of the pads: their cut end runs down from the edge, and must cover the slit up to the pads
steel_clear = 0.6;          // room around the steel blades at any opening
magnet_fit = 0.1;           // on the magnet diameter
magnet_x = 6;
magnet_y = [-8.6, 1.4];
cover_depth = 2;            // recess, rounded up to whole layers from the bed
cover_clear = 0.15;         // cover to the recess, each side
cover_rim = 1;              // recess past the flexure pocket: the cover rests on it and on the islands
csk_d = 6.2;                // M3 countersunk head (ISO 10642) Ø6 + 0.2
cover_screw_l = 8;
window_w = 3;
knob_d = 12;                // thumbscrew preset "M3 head", pressed on the screw head: only for the view
knob_h = 6;
m3_thread = 18;             // thread of M3 cap screws longer than 20 (ISO 4762)
force_ref = 77;             // g at one pin for 0.5 mm with blades 0.8 x 25, 6.72 high (design note, 2D model)
QUADS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

// ---------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------
s      = cage_rod_spacing(standard);
sx     = s / 2;
rod_d  = cage_rod_d(standard);
hole_r = rod_d / 2 + rod_play / 2;
g      = rod_grub_slot(rod_d, rod_play, screw, nut_fit);
W      = ceil(2 * (sx + g[1] + nut_wall) - 1e-6);         // 64 / 74, as lens_cage_plate with closed seats
post_h = sx + base_wall;                                  // axis to the base face: 31.5 / 36.5
y_top  = post_h;                                          // top edge: the knob turns on it
function layers_down(z) = floor(z / layer_h + 1e-6) * layer_h;

// heights
z_rec   = layers_down(T - cover_depth + layer_h / 2);     // recess floor, top of the islands
cover_t = layers_down(T - z_rec - layer_h / 4);
pad_h   = layers_down(z_rec - steel_t - z_play);          // pads: the steel blades lie on them
jaw_h   = pad_h - 3 * layer_h;                            // blades, bridges: clear of the steel
z_floor = floor_layers * layer_h;
wedge_t = layers_down(z_rec - z_floor - z_play);
z_w     = z_floor + (z_rec - z_floor - wedge_t) / 2;      // wedge, in the middle of its play
z_s     = z_w + wedge_t / 2;                              // screw axis
z_steel = pad_h + steel_t / 2;                            // mid plane of the steel blades: the slit
pin_z   = jaw_h - kin_layers(pin_l, layer_h);             // floor of the pin bores
mag_z   = pad_h - kin_layers(magnet_t, layer_h);          // floor of the magnet pockets

// flexures: blades from y_root up to y_tip, a bridge over them
y_root   = pad_y0 - pad_slot;                             // bottom of the pocket
y_tip    = y_root + blade_l;
arm_y    = pin_y + (pin_d + pin_fit) / 2 + pin_wall;      // the least the jaw needs above the pin
bridge_y = 18;                                            // top of the jaws and bridges
y_pocket = bridge_y + jaw_gap;                            // top of the pocket
x_out    = blade_x[1] + preload + blade_t / 2;            // outer face of the jaws, at zero
x_pocket = blade_x[1] + blade_t / 2 + blade_gap;
island   = [blade_x[0] + blade_t / 2 + blade_gap, blade_x[1] - blade_t / 2 - blade_gap];
delta    = opening_max / 2;                               // travel of a jaw from zero
delta_stop = delta + slope * wedge_over;                  // ... at the hard stop
function blade_strain(d) = 3 * blade_t * (preload + d) / (blade_l * blade_l);   // parallel-guided blade, d from zero
strain   = blade_strain(delta);
force_g  = force_ref * pow(blade_t / 0.8, 3) * pow(25 / blade_l, 3) * jaw_h / 6.72;   // one jaw, 0.5 mm
slot_left = blade_gap - preload - delta_stop;             // beside the blades at the hard stop

// wedge and pins: w(y) = half width of the wedge at height y, at zero
ramp     = atan(slope);
wedge_y0 = pad_y1 + wedge_gap;                            // wedge bottom at zero
wedge_y1 = wedge_y0 + wedge_h;
function wedge_w(y) = wedge_b - slope * (y - wedge_y0);
function jaw_x(y) = wedge_w(y) + wedge_gap / cos(ramp);   // jaw face toward the wedge
pin_c    = [wedge_w(pin_y) + pin_d / 2 / cos(ramp), pin_y];   // it touches the ramp at zero
travel   = opening_max / (2 * slope);                     // of the wedge, 0 to opening_max
pin_r    = (pin_d + pin_fit) / 2;
pin_mouth = 2 * sqrt(max(0, pin_r * pin_r - pow(pin_d / 2 - wedge_gap, 2)));   // the bore opens toward the wedge
tongue_w = jaw_x(bridge_y) - preload - tongue_gap;        // half width of the tongue
wall_pin = pad_x1 - pin_c[0] - pin_r;                     // jaw on the outer side of the pin
chan_y   = wedge_y1 + travel + wedge_over;                // top of the wedge channel
chan_w   = wedge_w(y_pocket - travel - wedge_over) + wedge_gap;   // half width: the wedge is widest there at the hard stop
contact  = pin_y + pin_d / 2 * sin(ramp);                 // where the pins touch the ramps

// knob screw (its head on the top edge, the knob pressed on it), nut and spring
screw_hd   = clearance_d(screw);
seat_d     = spring_od + seat_fit;
spring_id  = spring_od - 2 * spring_wire;
nut_slot   = nut_t(screw) + nut_fit;
nut_y1     = wedge_y0 + nut_dy;                           // nut slot in the wedge: face the nut pulls on, at zero
seat_w     = wedge_y1 - (nut_y1 + wedge_nut_wall);        // depth of the spring seat in the wedge
spring_l0  = chan_y - wedge_y1 + seat_top + seat_w;       // spring length at zero
spring_l1  = spring_l0 - travel;
knob_l     = screw_len_fit(y_top - (nut_y1 - nut_t(screw)), y_top - (pad_y1 + 0.3));
y_tip_s    = y_top - knob_l;                              // screw tip, at any opening
per_turn   = adjuster_pitch(screw) * 2 * slope;
knob_out   = knob_d / 2 - z_s;                            // knob past the z = 0 face

// steel blades (right one, at zero): edge on x = 0, the snap lines run down
// from the edge to the spine: only their tips reach the wedge, which has a notch there
steel_y1 = pad_y1 + steel_over;
steel_end = steel_y1 - pad_x0 / tan(steel_angle);         // the cut end where it meets the pad: above the slit, or light passes beside it
steel_drop = steel_w / tan(steel_angle);
steel_pts = [[0, steel_y1], [0, steel_y1 - steel_l], [steel_w, steel_y1 - steel_l - steel_drop], [steel_w, steel_y1 - steel_drop]];
notch_y  = pad_y1 + steel_over + wedge_gap + 0.4;         // notch over the ends of the steel blades: the wedge stops on the pads, not on the steel
notch_z  = pad_h - 2 * layer_h - z_floor - layers_down(z_w - z_floor);
magnet_r = (magnet_d + magnet_fit) / 2;
wall_mag_slit = magnet_x - magnet_r - pad_x0;             // pad beside the magnets, toward the slit
wall_mag_out  = pad_x1 - magnet_x - magnet_r;             // ... and toward the inner blade
wall_mag_bevel = ((magnet_x - magnet_r - pad_x0) * bevel_z - (bevel_z - mag_z) * bevel_x) / norm([bevel_x, bevel_z]);   // to the cut-back face
function steel_top(x) = steel_y1 - x / tan(steel_angle);
wall_mag_steel = min(steel_top(magnet_x) * sin(steel_angle) - magnet_y[1] * sin(steel_angle),
                     (magnet_y[0] - steel_top(magnet_x) + steel_l) * sin(steel_angle)) - magnet_d / 2;   // the magnets stay under the steel

// cover: recess outline, hook at the top, countersunk screw and nut at the bottom
rec_x    = x_pocket + cover_rim;                          // wide band over the flexures
rec_y    = [y_root - cover_rim, y_pocket + cover_rim];
rec_xn   = steel_w + delta + steel_clear + 0.4;           // narrow band over the wedge and the steel
rec_top  = chan_y + seat_top + 0.1;                       // at the recess floor; the lip leans 45 deg over it
cs_y     = y_root - 1.4 - (nut_af(screw) + nut_fit_bed()) / 2;   // cover screw
rec_bot  = cs_y - csk_d / 2 - 1.1;
cs_tip   = z_rec + cover_t - (csk_d - 6) / 2 - cover_screw_l;               // head seated in the countersink
cs_roof  = kin_layers(cs_tip + nut_t(screw) + 0.1, layer_h);                // roof of the nut pocket
cs_nut_y = [cs_y - (nut_af(screw) + nut_fit_bed()) / 2, cs_y + (nut_af(screw) + nut_fit_bed()) / 2];

// rods
function rod_a(q) = q[0] > 0 ? 0 : 180;
rod_face = W / 2 - sx;
grub_min = g[1] - nut_fit / 2 - rod_d / 2;
grub_len = screw_len_fit(grub_min, rod_face - rod_d / 2, set_screw_lengths());

// post
post_top = -post_h + post_stop();                         // wall behind the post nut

// walls
function out(p, x, y) = norm([max(0, p[0] - x), max(0, p[1] - y)]);   // point to the corner region x, y
wall_bore     = out([sx, sx], x_pocket, y_pocket) - hole_r;           // pocket to the upper rod bores
wall_bore_rec = min(out([sx, sx], rec_x, rec_y[1]), out([sx, sx], rec_x, -rec_y[0])) - hole_r;   // recess, only over z_rec
wall_bore_steel = sx - hole_r - rec_xn;
wall_side     = W / 2 - rec_x;
wall_cs_post  = cs_nut_y[0] - post_top;                   // cover nut to the post nut
wall_wedge_seat = wedge_w(wedge_y1) - seat_d / 2;         // beside the spring seat, at the top
wall_wedge_nut  = wedge_w(nut_y1) - (nut_ac(nut_af(screw)) + nut_fit) / 2;
wall_wedge_floor = wedge_t / 2 - (nut_af(screw) + nut_fit) / 2;
wall_top      = y_top - chan_y - seat_top;                // top edge under the knob

// for docs/scenes/slit_large_exploded.scad: wedge z, wedge travel, knob screw [tip y, z, length], knob [y, Ø, thickness], pins [x, y, z, Ø, length], half width of the cover recess
function slit_stack() = [z_w, travel, [y_tip_s, z_s, knob_l], [y_top, knob_d, knob_h], [pin_c[0], pin_c[1], pin_z, pin_d, pin_l], rec_x];

// ---------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------
assert(str(standard) == "50mm" || str(standard) == "60mm", "Only the 50mm and 60mm standards (30mm: slit_cage_plate.scad)");
assert(blade_strain(delta_stop) <= strain_max, str("The flexure blades bend to ", fmt2(100 * blade_strain(delta_stop)), " % strain at the hard stop (limit ", fmt2(100 * strain_max), "): reduce opening_max, preload or blade_t"));
assert(slot_left >= 0.5, str("Only ", fmt2(slot_left), " mm would be left beside the blades at the hard stop (needs 0.5): reduce opening_max or preload"));
assert(tongue_w >= 2.5, "The tongue under the wedge gets too narrow: reduce slope or preload");
assert(island[1] - island[0] >= 2, "The islands between the blades get too thin: reduce blade_t");
assert(bridge_y - y_tip >= 5, str("The bridge over the blades is only ", fmt2(bridge_y - y_tip), " mm thick (needs 5): reduce blade_l"));
assert(y_tip >= pad_y1 + 0.5, "The blades end too low for the jaw pads: increase blade_l");
assert(bridge_y >= arm_y - eps, "The jaw is too thin above the pins: reduce pin_d");
assert(wall_bore >= 1.45 && wall_bore_rec >= min_wall && wall_bore_steel >= min_wall, "The flexure pocket or the cover recess comes too close to the rod bores");
assert(wall_wedge_seat >= 0.6, str("The wedge is only ", fmt2(wall_wedge_seat), " mm thick beside the spring seat (needs 0.6): reduce slope or spring_od"));
assert(wall_wedge_nut >= 0.8, "The wedge is too narrow for its nut: reduce slope");
assert(wall_wedge_floor >= 0.6, "The wedge is too thin under its nut");
assert(contact - travel - wedge_over >= wedge_y0 + 0.5, str("At the hard stop the pins come to ", fmt2(contact - travel - wedge_over - wedge_y0), " mm from the bottom of the wedge (needs 0.5, or they snap in under it): increase slope or reduce opening_max"));
assert(pin_mouth <= pin_d - 0.15, str("The pins can fall out toward the wedge (mouth ", fmt2(pin_mouth), "): increase pin_d"));
assert(wall_pin >= pin_wall, str("The jaw is only ", fmt2(wall_pin), " mm thick beside the pin (needs ", pin_wall, "): reduce pin_d"));
assert(pin_z >= 2 * layer_h, "The pin bores go through the jaws");
assert(wall_top >= 1.5, str("The top edge is only ", fmt2(wall_top), " mm thick under the knob (needs 1.5): increase slope or reduce opening_max"));
assert(spring_id >= screw_d(screw) + 0.2, str("The spring inner diameter (", fmt1(spring_id), ") must clear the ", screw, " thread (at least ", screw_d(screw) + 0.2, "): use a larger spring_od or a thinner wire"));
assert(spring_free_l >= spring_l0 + 1, str("The spring does not push at zero: spring_free_l must be at least ", fmt1(spring_l0 + 1)));
assert(knob_l != undef, str("No stock ", screw, " screw fits between the wedge nut and the jaw pads (", fmt1(y_top - nut_y1 + nut_t(screw)), " to ", fmt1(y_top - pad_y1 - 0.3), " mm)"));
assert(knob_l <= 20 || y_tip_s + m3_thread >= nut_y1 + travel + wedge_over, "The thread of the knob screw is too short for the wedge travel: reduce opening_max");
assert(steel_end >= slit_h / 2 + 0.25, str("The slanted ends of the steel blades leave the top of the slit open: with steel_angle ", steel_angle, " reduce slit_h to ", floor(4 * (steel_end - 0.25)) / 2, " or less"));
assert(steel_y1 - steel_l <= -slit_h / 2 - 0.3, "The steel blades do not cover the bottom of the slit: increase steel_l or reduce slit_h");
assert(magnet_y[1] - magnet_y[0] >= magnet_d + 1, "The two magnets of a jaw touch: reduce magnet_d");
assert(min(wall_mag_slit, wall_mag_out, wall_mag_bevel) >= 0.8, "The jaw is too thin around the magnets: reduce magnet_d or magnet_t");
assert(wall_mag_steel >= -eps, "The magnets stick out from under the steel blades: reduce magnet_d");
assert(grub_len != undef, str("No stock ", screw, " set screw fits the rods (", fmt1(grub_min), " to ", fmt1(rod_face - rod_d / 2), " mm)"));
assert(wall_cs_post >= min_wall, str("The cover nut comes ", fmt2(wall_cs_post), " mm from the post nut (needs ", min_wall, ")"));
assert(cs_tip >= 0, "The cover screw comes out of the back face");
assert(z_rec - cs_roof >= 2 * layer_h + 0.5, "The wall over the cover nut is too thin for the two bridging layers: reduce layer_h");
assert(post_wall() >= 0.8, "The post nut is too close to the base face");

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
op = max(0, min(opening_max, opening));
if (part == "assembly" && opening > opening_max + eps) echo(str("Note: opening is clamped to opening_max (", opening_max, " mm)"));
echo(str(standard, " slit plate ", W, " x ", fmt1(y_top + post_h), " x ", T, ": slit ", slit_h, " high, 0 to ", opening_max, " mm, ", fmt2(per_turn), " mm per turn, ",
         fmt1(opening_max / per_turn), " turns and ", fmt2(travel), " mm of wedge travel to full opening (hard stop at ", fmt2(2 * delta_stop), "); slit plane ", fmt2(T - z_steel),
         " mm behind the front face"));
echo(str("Flexures: 2 blades per jaw, ", blade_t, " x ", blade_l, " x ", fmt2(jaw_h), ", printed ", preload, " past closed, strain ", fmt2(100 * strain), " % at full opening (", fmt2(100 * blade_strain(delta_stop)),
         " at the hard stop). Each jaw presses the wedge with about ", round(force_g * preload / 0.5 / 5) * 5, " g at zero and ", round(force_g * (preload + delta) / 0.5 / 5) * 5,
         " g at full opening. Coupon (plate alone): about ", round(force_g), " g sideways at one pin for 0.5 mm (estimated; it goes with the cube of the real thickness)"));
echo(str("Knob: ", screw, " x ", knob_l, " cap screw with a thumbscrew pressed on its head (screw_type head), its head on the top edge; ", screw, " nut in the wedge; a Ø", knob_d, " knob stands ", fmt1(knob_out),
         " mm past the back face, above the top edge. Spring Ø", spring_od, " x ", spring_wire, " wire, ", spring_free_l, " long: ", fmt2(spring_l0), " at zero, ", fmt2(spring_l1), " open"));
echo(str("Jaws: 2x steel pin Ø", pin_d, " x ", pin_l, ", 4x magnet Ø", magnet_d, " x ", magnet_t, ", 2x snap-off blade ", steel_w, " wide, ", steel_l,
         " along the edge. Cover: ", screw, " x ", cover_screw_l, " countersunk screw + nut from the back face"));
echo(str("Rods Ø", rod_d, " at ", s, " in ", rod_v_angle, " deg V seats, play ", rod_play, ": 4x ", screw, " x ", grub_len, " set screw + nut from the side faces. Post (",
         post_h, " below the axis): ", post_txt()));
echo(str("Walls: pocket to the rod bores ", fmt2(wall_bore), " (cover recess ", fmt2(wall_bore_rec), "), recess to the side faces ", fmt2(wall_side), ", bridge over the blades ", fmt2(bridge_y - y_tip),
         ", slots beside the blades ", blade_gap, " (", fmt2(slot_left), " at the hard stop), top edge under the knob ", fmt2(wall_top), ", cover nut to the post nut ", fmt2(wall_cs_post), "; wedge: beside the spring ", fmt2(wall_wedge_seat),
         ", beside the nut ", fmt2(wall_wedge_nut), ", under the nut ", fmt2(wall_wedge_floor), "; jaw: beside the pin ", fmt2(wall_pin), ", pin bore mouth ", fmt2(pin_mouth),
         ", wedge left under the pins at the hard stop ", fmt2(contact - travel - wedge_over - wedge_y0), ", around the magnets ", fmt2(min(wall_mag_slit, wall_mag_out, wall_mag_bevel))));

// ---------------------------------------------------------------------
// 2D outlines (front view)
// ---------------------------------------------------------------------
module both() { children(); mirror([1, 0]) children(); }

// room of the jaws, through the plate up to the recess; a tongue of the floor
// stays under the wedge
module pocket2d() {
    difference() {
        translate([-x_pocket, y_root]) square([2 * x_pocket, y_pocket - y_root]);
        translate([-tongue_w, pad_y1 + pad_slot]) square([2 * tongue_w, y_pocket]);
    }
}

// a blade with its root at x, bent to d at its top (both ends stay vertical), its ends inside the frame and the bridge
module blade2d(x, d) {
    n = 24;
    function at(i) = let(u = i / n) [x + d * u * u * (3 - 2 * u), y_root + blade_l * u];
    p = concat([[x, y_root - 0.4]], [for (i = [0:n]) at(i)], [[x + d, y_tip + 0.4]]);
    polygon(concat([for (q = p) q - [blade_t / 2, 0]], [for (i = [len(p) - 1:-1:0]) p[i] + [blade_t / 2, 0]]));
}

// right jaw without its blades, at zero
module jaw2d() {
    translate([pad_x0, pad_y0]) square([pad_x1 - pad_x0, pad_y1 - pad_y0]);
    polygon([[jaw_x(pad_y1 - 0.5), pad_y1 - 0.5], [pad_x1, pad_y1 - 0.5], [pad_x1, y_tip], [x_out, y_tip],
             [x_out, bridge_y], [jaw_x(bridge_y), bridge_y]]);
}

module island2d() { translate([island[0], y_root - 0.4]) square([island[1] - island[0], y_tip - pad_slot - y_root + 0.4]); }

// everything that stands in the pocket: jaws (d from zero), blades, islands and the root fillets
module inside2d(d) {
    intersection() {
        closing2d(root_r) {
            difference() { square(2 * W, center = true); pocket2d(); }
            both() {
                translate([d, 0]) jaw2d();
                for (x = blade_x) blade2d(x, d + preload);
                island2d();
            }
        }
        offset(delta = 0.2) pocket2d();
    }
}

module steel2d() { polygon(steel_pts); }

// room of the steel blades over the jaws, zero to full opening
module steel_room2d() {
    both() offset(delta = steel_clear) hull() for (x = [0, delta]) translate([x, 0]) steel2d();
}

module recess2d() {
    offset(r = 1) offset(delta = -1) union() {
        translate([-rec_x, rec_y[0]]) square([2 * rec_x, rec_y[1] - rec_y[0]]);
        translate([-rec_xn, rec_bot]) square([2 * rec_xn, rec_top - rec_bot]);
    }
}

// ---------------------------------------------------------------------
// Plate (d: how far each jaw is open from zero; -preload = as printed)
// ---------------------------------------------------------------------
// U seat of the spring around the screw axis (z = 0), open toward +Z up to top, from y0 to y1
module spring_seat(y0, y1, top) {
    translate([0, y0, 0]) rotate([-90, 0, 0]) cylinder(d = seat_d, h = y1 - y0, $fn = 48);
    translate([-seat_d / 2, y0, 0]) cube([seat_d, y1 - y0, top]);
}

// under the lip: the part of the recess with y + z below the 45 deg plane through its top edge
module under_lip(off = 0) {
    yz_extrude(-W, W) polygon([[-2 * W, z_rec - 1], [rec_top + 1 - off, z_rec - 1], [rec_top + z_rec - T - 1 - off, T + 1], [-2 * W, T + 1]]);
}

module frame() {
    difference() {
        chamfered_extrude(T, edge_chamfer, chamfer_steps, eps)
            offset(r = corner_r) offset(delta = -corner_r) translate([-W / 2, -post_h]) square([W, y_top + post_h]);
        translate([0, 0, -1]) linear_extrude(T + 2) pocket2d();
        translate([0, 0, jaw_h]) linear_extrude(T) intersection() { steel_room2d(); recess2d(); }
        // cover recess, its top edge under the lip
        intersection() {
            translate([0, 0, z_rec]) linear_extrude(T) recess2d();
            under_lip();
        }
        // cover screw, its nut from the back face: two bridging layers over the nut
        translate([0, cs_y, -1]) {
            cylinder(d = screw_hd, h = T, $fn = 48);
            cylinder(d = nut_ac(nut_af(screw) + nut_fit_bed()), h = cs_roof + 1, $fn = 6);
        }
        translate([0, cs_y, cs_roof - eps]) bridge_layers(screw_hd, layer_h) circle(d = nut_ac(nut_af(screw) + nut_fit_bed()), $fn = 6);
        // rods: V seat, set screw from the side face, captive nut open on the front face
        for (q = QUADS) translate(sx * q) rotate(rod_a(q) - 90)
            rod_grub_seat_cut(rod_d, rod_v_angle, rod_play, screw, nut_fit, -1, T, T / 2, T, rod_face + 1, c_end = edge_chamfer, ends = [[0, -1], [T, 1]]);
        // post: stud hole (stops at the nut) and captive nut
        translate([0, -post_h, T / 2]) post_mount_cut(post_hole_d, T / 2);
    }
}

module plate(d = -preload) {
    render(convexity = 8) difference() {
        union() {
            frame();
            linear_extrude(jaw_h) inside2d(d);
            linear_extrude(z_rec) both() island2d();
            for (m = [0, 1]) mirror([m, 0, 0]) translate([d + pad_x0, pad_y0, 0]) cube([pad_x1 - pad_x0, pad_y1 - pad_y0, pad_h]);
        }
        // wedge channel (over the tongue and beyond the pocket) and spring seat, open to the recess; hole of the knob screw
        translate([-tongue_w - 0.4, pad_y1 + 0.2, z_floor]) cube([2 * tongue_w + 0.8, y_pocket - pad_y1, z_rec - z_floor + eps]);
        translate([-chan_w, y_pocket - 0.4, z_floor]) cube([2 * chan_w, chan_y - y_pocket + 0.4, z_rec - z_floor + eps]);
        translate([0, 0, z_s]) {
            spring_seat(chan_y - 1, chan_y + seat_top, z_rec - z_s + eps);
            translate([0, chan_y, 0]) rotate([-90, 0, 0]) cylinder(d = screw_hd, h = W, $fn = 48);
        }
        for (m = [0, 1]) mirror([m, 0, 0]) translate([d, 0, 0]) {
            // the pads are cut back on the side the light comes from
            translate([0, pad_y1 + 0.3, 0]) rotate([90, 0, 0]) linear_extrude(pad_y1 - pad_y0 + 0.6)
                polygon([[pad_x0 - 0.5, -1], [pad_x0 + bevel_x * (1 + 1 / bevel_z), -1], [pad_x0, bevel_z], [pad_x0 - 0.5, bevel_z]]);
            for (y = magnet_y) translate([magnet_x, y, mag_z]) cylinder(r = magnet_r, h = T, $fn = 48);
            translate([pin_c[0], pin_c[1], pin_z]) cylinder(r = pin_r, h = T, $fn = 32);
        }
    }
}

// ---------------------------------------------------------------------
// Wedge (print orientation = assembly orientation: z = 0 on the bed)
// ---------------------------------------------------------------------
module wedge() {
    render(convexity = 4) difference() {
        chamfered_extrude(wedge_t, edge_chamfer, chamfer_steps, eps)
            polygon([[-wedge_b, wedge_y0], [wedge_b, wedge_y0], [wedge_w(wedge_y1), wedge_y1], [-wedge_w(wedge_y1), wedge_y1]]);
        translate([0, 0, wedge_t / 2]) {
            translate([0, wedge_y0 - 1, 0]) rotate([-90, 0, 0]) cylinder(d = screw_hd, h = wedge_h + 2, $fn = 48);
            spring_seat(wedge_y1 - seat_w, wedge_y1 + 1, wedge_t);
        }
        translate([-W, wedge_y0 - 1, notch_z]) cube([2 * W, notch_y - wedge_y0 + 1, wedge_t]);
        // flat slot: corner first leaves 0.4 under the nut, the wedge has no depth for it
        captive_nut_slot_flat([0, nut_y1 - nut_slot / 2, wedge_t / 2], "y", nut_af(screw), nut_t(screw), wedge_t, nut_fit);
    }
}

// ---------------------------------------------------------------------
// Cover (inner face at z = 0 = on the bed)
// ---------------------------------------------------------------------
module cover() {
    render(convexity = 4) difference() {
        intersection() {
            chamfered_extrude(cover_t, edge_chamfer, chamfer_steps, eps) offset(delta = -cover_clear) recess2d();
            translate([0, 0, -z_rec]) under_lip(cover_clear * sqrt(2));
            translate([-W, -W, -1]) cube([2 * W, W + rec_top - cover_clear - 0.3, T]);   // blunt tip of the hook
        }
        translate([-window_w / 2, -slit_h / 2, -1]) cube([window_w, slit_h, T]);
        translate([0, cs_y, -1]) cylinder(d = screw_hd, h = T, $fn = 48);
        translate([0, cs_y, cover_t - (csk_d - screw_hd) / 2]) cylinder(d1 = screw_hd, d2 = csk_d + 2 * eps, h = (csk_d - screw_hd) / 2 + eps, $fn = 48);
    }
}

// ---------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------
module cut() {
    if (section == "knob") half_section(true) children();
    else if (section == "slit") intersection() { children(); translate([-500, 0, -500]) cube(1000); }
    else children();
}

// a piece of cutter blade at zero, the edge on the axis: bevels on both faces
module steel_blade() {
    hull() {
        translate([0, 0, -0.005]) linear_extrude(0.01) steel2d();
        translate([0, 0, -steel_t / 2]) linear_extrude(steel_t) intersection() { steel2d(); translate([1, -W]) square(2 * W); }
    }
}
module steel_right() { translate([op / 2, 0, z_steel]) steel_blade(); }
module steel_left() { translate([-op / 2, 0, z_steel]) rotate([0, 180, 0]) steel_blade(); }

up = op / (2 * slope);                                    // wedge travel shown
module assembly() {
    color("SteelBlue") cut() plate(op / 2);
    color("Goldenrod") cut() translate([0, up, z_w]) wedge();
    color("DarkOrange") cut() translate([0, 0, z_rec]) cover();
    color("Silver") cut() steel_right();
    color("Silver") cut() steel_left();
    // knob screw and knob
    color("DimGray") cut() translate([0, y_tip_s, z_s]) rotate([-90, 0, 0]) cylinder(d = screw_d(screw), h = knob_l, $fn = 24);
    color("DimGray") cut() translate([0, y_top, z_s]) rotate([-90, 0, 0]) cylinder(d = knob_d, h = knob_h, $fn = 48);
    // nuts: wedge (it pulls on the upper face of its slot), cover
    color("Silver") cut() translate([0, nut_y1 - nut_t(screw) + up, z_s]) rotate([-90, 0, 0]) cylinder(d = nut_ac(nut_af(screw)), h = nut_t(screw), $fn = 6);
    color("Silver") cut() translate([0, cs_y, cs_roof - nut_t(screw)]) cylinder(d = nut_ac(nut_af(screw)), h = nut_t(screw), $fn = 6);
    // the viewer takes these from viewer_hardware
    if (is_undef($viewer)) {
        color("Silver") cut() for (m = [-1, 1]) {
            translate([m * (pin_c[0] + op / 2), pin_c[1], pin_z]) cylinder(d = pin_d, h = pin_l, $fn = 24);
            for (y = magnet_y) translate([m * (magnet_x + op / 2), y, mag_z]) cylinder(d = magnet_d, h = magnet_t, $fn = 32);
        }
        color("Silver") cut() translate([0, wedge_y1 - seat_w + up, z_s]) rotate([-90, 0, 0]) difference() {
            cylinder(d = spring_od, h = spring_l0 - up, $fn = 32);
            translate([0, 0, -1]) cylinder(d = spring_id, h = spring_l0 + 2, $fn = 32);
        }
        color("DimGray") cut() translate([0, cs_y, cs_tip]) {
            cylinder(d = screw_d(screw), h = cover_screw_l, $fn = 24);
            translate([0, 0, cover_screw_l - 1.5]) cylinder(d1 = 3, d2 = 6, h = 1.5, $fn = 32);
        }
    }
    // ghost rods and set screws
    for (q = QUADS) %cut() translate(concat(sx * q, -20)) cylinder(d = rod_d, h = T + 40, $fn = 32);
    for (q = QUADS) %cut() translate(sx * q) rotate(rod_a(q)) translate([rod_d / 2, 0, T / 2]) rotate([0, 90, 0]) cylinder(d = 3, h = grub_len, $fn = 16);
}

// ---------------------------------------------------------------------
// Preview-only dimensions (% modifier: F5 only, not in the render / STL)
// ---------------------------------------------------------------------
dim_size = 3;
module plate_dims(z) {
    xl = -W / 2 - 4;
    dim_linear([-W / 2, -post_h - 4], [W / 2, -post_h - 4], fmt1(W), dim_size, z);
    dim_linear([xl, 0], [xl, -post_h], fmt2(post_h), dim_size, z);
    note_block([str(standard, " slit plate, slit ", slit_h, " x 0-", opening_max),
                str(fmt2(per_turn), " mm per turn, ", fmt1(opening_max / per_turn), " turns"),
                str("Blades ", blade_t, " x ", blade_l, ": ", fmt2(100 * strain), " % at full opening"),
                str("Coupon: ~", round(force_g), " g at one pin for 0.5 mm"),
                str("Knob ", screw, " x ", knob_l, ", Ø", knob_d, " x ", knob_h, " pressed on the head"),
                str("Spring ", fmt2(spring_l0), " long, ", fmt2(spring_l1), " open"),
                str("Rods: 4x ", screw, " x ", grub_len, " set screw + nut"),
                str("Post M4 nut, axis ", fmt2(post_h), " above the base")],
               [W / 2 + 5, W / 2], dim_size, z);
    dim_vertical([W / 2 + 2, -post_h - 1], T, fmt1(T), dim_size);
}

// ---------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------
if (part == "plate") {
    plate();
    if (show_dims) %plate_dims(T + 0.5);
} else if (part == "wedge") {
    wedge();
    if (show_dims) %note_block([str("Wedge ", fmt2(2 * wedge_b), " x ", wedge_h, " x ", fmt2(wedge_t)), "On its side, 100 % infill"], [wedge_b + 4, wedge_y1], dim_size, wedge_t + 0.5);
} else if (part == "cover") {
    cover();
    if (show_dims) %note_block([str("Cover ", fmt2(cover_t), " thick, window ", window_w, " x ", slit_h), "Inner face down"], [rec_x + 4, rec_y[1]], dim_size, cover_t + 0.5);
} else if (part == "assembly") {
    assembly();
    if (show_dims && section == "none") %plate_dims(T + 0.5);
    viewer_hardware([
        for (m = [-1, 1]) ["rod", pin_d, pin_l, [m * (pin_c[0] + op / 2), pin_c[1], pin_z], [0, 0, 1], "pin"],
        for (m = [-1, 1], y = magnet_y) ["mag", magnet_d, magnet_t, [m * (magnet_x + op / 2), y, mag_z], [0, 0, 1]],
        ["spring", spring_od, spring_l0 - up, [0, wedge_y1 - seat_w + up, z_s], [0, 1, 0], spring_wire],
        ["csk", 3, cover_screw_l, [0, cs_y, cs_tip + cover_screw_l], [0, 0, -1]]
    ]);
}
