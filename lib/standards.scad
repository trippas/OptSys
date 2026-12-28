// OptSys - interface standards shared by all parts.
//
// Cage systems: [name, rod spacing (center to center), rod diameter,
//                series thread name, typical plate width]
// The 16/30/60 mm entries follow the Thorlabs cage standards (rod spacing,
// rod size and SM thread series); "50mm", "70mm" and "100mm" are OptSys
// formats ("50mm" has the QM42L quick mount as its series interface; "70mm"
// is the 60 mm layout grown 5 mm in radius, with room for the BQ42 bayonet,
// its spring ring and the bellows recess around lenses up to ~Ø55).
// Plate widths of "16mm" / "30mm" are the OptSys sizes (28 / 44, with the
// nut slot open toward the rod and 1.2 mm outside it): a captive M3 nut does
// not fit between the rod and the edge of a Thorlabs-size plate (25 / 41,
// which uses 4-40 setscrews tapped in aluminium). Rods, spacing
// and the SM series stay Thorlabs compatible; the series thread also sets
// the optic size for cage_optic_d().
OPTSYS_CAGES = [
    ["16mm",  16, 4, "SM05", 28],
    ["30mm",  30, 6, "SM1",  44],
    ["50mm",  50, 6, "QM42L", 63],
    ["60mm",  60, 6, "SM2",  71.1],
    ["70mm",  70, 6, "QM42", 83],
    ["100mm", 85, 8, "M64x1.5", 100],
];

function _cage(name) = OPTSYS_CAGES[search([str(name)], OPTSYS_CAGES)[0]];
function cage_rod_spacing(name) = _cage(name)[1];
function cage_rod_d(name)       = _cage(name)[2];
function cage_thread(name)      = _cage(name)[3];
function cage_plate_w(name)     = _cage(name)[4];

// Threads: [name, nominal diameter (mm), pitch (mm)]
// SM series are UN 40 TPI (pitch 0.635 mm): at the limit of FDM printing,
// test before relying on them for commercial lens tubes.
OPTSYS_THREADS = [
    ["SM05",   0.535 * 25.4, 25.4 / 40],
    ["SM1",    1.035 * 25.4, 25.4 / 40],
    ["SM2",    2.035 * 25.4, 25.4 / 40],
    ["SM30",   30.5,         0.5],
    ["C-mount", 1.0 * 25.4,  25.4 / 32],
    // Lens threads. Enlarger lenses use the Leica thread mount: 39 mm x
    // 26 TPI (sold as "M39x1"; true M39x1 differs by 0.023 mm per turn).
    // OptSys prints them with its 60 deg profile plus clearance.
    ["L39",      39,           25.4 / 26],
    ["M39x1",    39,           1],
    ["M42x1",    42,           1],
    ["T2",       42,           0.75],
    // Rear thread of enlarger lenses under their removable L39 ring (metal
    // barrel EL-Nikkor 80 and 105 mm): the front thread of a size 0 shutter.
    ["M32.5x0.5", 32.5,        0.5],
    ["M64x1.5",  64,           1.5],   // series thread of the 100 mm cage
    // OptSys tube thread of the 30 mm cage: the same as the retaining ring
    // thread of lens_cage_plate_small for a 1 in lens, so a printed tube
    // with a male M30 x 1.5 end fits both the plate and a QM30 adapter.
    ["M30x1.5",  30,           1.5],
    // Microscope objectives (RMS = 0.8"-36 Whitworth; M25 Leica/Nikon,
    // M27 Zeiss, M26 x 36 TPI Mitutoyo).
    ["RMS",      0.8 * 25.4,   25.4 / 36],
    ["M25x0.75", 25,           0.75],
    ["M27x0.75", 27,           0.75],
    ["M26x36TPI", 26,          25.4 / 36],
];

function _thread(name) = OPTSYS_THREADS[search([name], OPTSYS_THREADS)[0]];
function thread_spec_d(name) = _thread(name)[1];
function thread_spec_pitch(name) = _thread(name)[2];

// Quick mounts (QM): a flanged spigot on the lens adapter goes into a bore
// in the receptor plate; a radial screw presses on a conical flank of a
// groove in the spigot, which pulls the flange against the seat face
// (axial position and tilt) and pushes the spigot against the opposite
// bore wall (centering). The groove runs all around, so the
// adapter can be clocked freely.
//   QM42      OptSys: 7 mm spigot and screw 3.5 mm below the seat face, so
//             in a 10 mm plate with 1.5 mm bellows recesses on both faces
//             the flange sits on the front recess floor, the spigot fills
//             the web between both floors and the screw is centered.
//             Ø46 flange: fits on the 47 mm recess floor of the 60 mm
//             plate, inside its magnets (from r = 23.4).
//   QM30      OptSys, for the 30 mm cage (the ports of the right-angle mirror
//             mount, parts/mirror_mounts): the QM42 profile on a Ø30
//             spigot, Ø34 flange (clears Ø6 rods at 30 by 1.2 mm), M3 lock
//             screw (set screw), groove 1.5 deep.
//   QM39      OptSys, the top and bottom openings of the 30 mm cage cube
//             (parts/cage_cubes, inserts): the QM30 profile on a Ø38.8
//             spigot, Ø43 flange; with a 0.4 bore clearance the receptor
//             is Ø39.2.
//   QM42L     long spigot: the user's first tested quick-mount plate and M39 adapter
//             (10 mm plate without recesses, screw at mid thickness).
//             Same groove, 1.5 mm deeper; not interchangeable with QM42.
// [name, spigot d, spigot length, flange d, flange t, screw depth,
//  groove top depth, cone top depth, cone bottom depth, groove depth, screw]
// Depths are measured from the seat plane (flange underside) into the
// receptor. Groove: flat step at "groove top", bottom (r - groove depth)
// down to "cone top", conical flank back to r at "cone bottom".
OPTSYS_QUICKMOUNTS = [
    ["QM42",     42,  7, 46, 3, 3.5, 1.9, 3.7, 4.9, 1.7, "M4"],
    ["QM42L",    42, 10, 50, 3, 5,   3.4, 5.2, 6.4, 1.7, "M4"],
    ["QM30",     30,  7, 34, 3, 3.5, 1.9, 3.7, 4.9, 1.5, "M3"],
    ["QM39",   38.8,  7, 43, 3, 3.5, 1.9, 3.7, 4.9, 1.5, "M3"],
];

// Bayonet quick mounts (BQ, experimental, see lib/bayonet.scad): the same
// Ø42 spigot with n lugs, pushed in and turned clockwise (seen from the
// front) under a ledge; a printed TPU spring ring pulls the 45 deg lug faces
// onto the ledge (centering) and drops them into a detent pocket (click).
//   BQ42  values of the bayonet test coupon (parts/test_coupons/bayonet_test).
//         Tested by the user (26/11): detent 0.5 and a TPU spring ring with a
//         0.9 lip, 0.7 base and 0.6 preload (the plate and adapter defaults),
//         with a flat flange underside; now a 45 deg cone (bayonet_flange).
//         Lug tips Ø45.6, groove Ø46.2: fits the 60 mm magnets (from r 23.9
//         with Ø4 magnets) and the 70 mm plates.
// [name, spigot d, bore clearance, lugs, lug width (deg), lug depth, lug
//  height, turn (deg), ledge, entry chamfer, flange-to-seat gap, radial,
//  axial, floor and arc clearances, flange d, flange t]
OPTSYS_BAYONETS = [
    ["BQ42", 42, 0.4, 3, 35, 1.8, 2.6, 45, 1.0, 0.5, 1.8, 0.3, 0.15, 0.25, 0.3, 46, 3],
];
function _bq(name) = OPTSYS_BAYONETS[search([str(name)], OPTSYS_BAYONETS)[0]];
function is_bayonet(name) = search([str(name)], OPTSYS_BAYONETS)[0] != [];
function bq_flange_d(name) = _bq(name)[15];
function bq_flange_t(name) = _bq(name)[16];

// Diameter of the largest optic a cage standard carries: its series thread,
// or the flange of its quick mount. Parts that reach between the rods keep
// out of it.
function cage_optic_d(name) = let(t = cage_thread(name))
    search([t], OPTSYS_THREADS)[0] != [] ? thread_spec_d(t) : qm_flange_d(t);

function _qm(name) = OPTSYS_QUICKMOUNTS[search([str(name)], OPTSYS_QUICKMOUNTS)[0]];
function qm_d(name)            = _qm(name)[1];
function qm_l(name)            = _qm(name)[2];
function qm_flange_d(name)     = _qm(name)[3];
function qm_flange_t(name)     = _qm(name)[4];
function qm_screw_depth(name)  = _qm(name)[5];
function qm_groove_top(name)   = _qm(name)[6];
function qm_cone_top(name)     = _qm(name)[7];
function qm_cone_bottom(name)  = _qm(name)[8];
function qm_groove_depth(name) = _qm(name)[9];
function qm_screw(name)        = _qm(name)[10];

// Single-rod optic mounts (OPM, in the spirit of Newport A-Line): the
// mount is threaded onto one rod from its end, a knob screw pushes the rod
// into a V seat, and a post can be fixed to the flat base.
//   OPM32  the user's mounts: Ø6 rod 32 mm below the optical axis, base
//          face 44 mm below it.
// [name, rod d, optical axis to rod axis, optical axis to base face]
OPTSYS_ROD_MOUNTS = [
    ["OPM32", 6, 32, 44],
];
function _opm(name) = OPTSYS_ROD_MOUNTS[search([str(name)], OPTSYS_ROD_MOUNTS)[0]];
function opm_rod_d(name)  = _opm(name)[1];
function opm_rod_y(name)  = _opm(name)[2];
function opm_base_y(name) = _opm(name)[3];

// Optical posts (metric): diameter, top thread, bottom thread.
OPTSYS_POST_D = 12.7;
OPTSYS_POST_TOP_THREAD = "M4";
OPTSYS_POST_BOTTOM_THREAD = "M6";
// Post diameters a part can grip (cross clamp): [name, diameter]. "post10"
// are the owner's posts; "post12_7" the metric standard above.
OPTSYS_POSTS = [
    ["post10",   10],
    ["post12_7", OPTSYS_POST_D],
];
function post_d(name) = OPTSYS_POSTS[search([str(name)], OPTSYS_POSTS)[0]][1];
// Metric breadboard: M6 holes on a 25 mm grid.
OPTSYS_BREADBOARD_PITCH = 25;
OPTSYS_BREADBOARD_THREAD = "M6";

// Aluminium extrusions (slotted profiles):
// [name, size, slot opening, V width at the face (90 deg V), lip thickness,
//  slot depth (face to cavity floor), cavity width, core bore]
// "2020V" = 2020 V-slot (OpenBuilds type): 20 x 20, 6.2 mm slot, 90 deg V,
// 4.2 mm core (tapped M5 by default; a 4.2 core can also take an M4 tap).
// The V width and the slot cavity reproduce the tested OptSys rail
// carriage and rack (PETG-CF, Nov 2026); check them against your profile.
OPTSYS_EXTRUSIONS = [
    ["2020V", 20, 6.2, 9.26, 1.9, 6.0, 11.0, 4.2],
];

function _extrusion(name) = OPTSYS_EXTRUSIONS[search([str(name)], OPTSYS_EXTRUSIONS)[0]];
function extrusion_size(name)      = _extrusion(name)[1];
function extrusion_slot_w(name)    = _extrusion(name)[2];
function extrusion_v_w(name)       = _extrusion(name)[3];
function extrusion_lip_t(name)     = _extrusion(name)[4];
function extrusion_slot_depth(name)= _extrusion(name)[5];
function extrusion_cavity_w(name)  = _extrusion(name)[6];
function extrusion_core_d(name)    = _extrusion(name)[7];

// Gridfinity storage bins (open standard by Zack Freedman, MIT licence):
// bins on a 42 mm grid, heights in 7 mm units (base included), each grid
// unit of a bin standing on its own foot that drops into the baseplate.
function gridfinity_pitch()       = 42;
function gridfinity_height_unit() = 7;
function gridfinity_gap()         = 0.5;    // bin outside = n * pitch - gap
function gridfinity_corner_r()    = 3.75;   // outside corner radius
// Foot profile, bottom up: 45 deg chamfer, vertical, 45 deg chamfer.
function gridfinity_foot_profile() = [0.8, 1.8, 2.15];
function gridfinity_base_h()      = let(f = gridfinity_foot_profile()) f[0] + f[1] + f[2];   // 4.75
// Magnets: [hole d, hole depth, offset of the 4 holes from the unit centre].
function gridfinity_magnet()      = [6.5, 2.4, 13];
