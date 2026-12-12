// =====================================================================
//  OptSys - optics organizer: Gridfinity bins for posts, rods, post
//  holders and screws
//
//  Desk bins on the Gridfinity grid (42 mm, heights in 7 mm units) that
//  drop into Gridfinity baseplates. One content per bin:
//    posts    Ø10 posts standing in blind holes, with a relief under each
//             hole for a stud or set screw left in the post
//    rods     Ø6 rods in deep blind holes, so long rods stand upright
//    holders  Ø25 post holders, one per grid unit
//    screws   open compartments with a rounded front floor (scoop)
//  The holes fill the bin at a fixed pitch: the size of the bin sets the
//  quantity, and the console prints it. No stacking lip (the items stick
//  out of the top); magnets in blind holes from the bottom, off by default.
//  Design note: docs/design/optics_organizer.md.
//
//  Single material (PLA / PETG), printed as modelled, on its base, without
//  supports.
//  Coordinates: bin centered on the origin, bottom at z = 0, top face at
//  the highest Z; the scoops of the screw compartments face -Y.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (the bin is placed in its print orientation)
part = "assembly"; // [assembly:Assembly (view) with ghost items, bin:Bin]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Content] */
// What the bin holds
content = "posts"; // [posts:Posts (Ø10), rods:Rods (Ø6), holders:Post holders (Ø25), screws:Screws (compartments)]

/* [Grid] */
// Width in Gridfinity units (42 mm)
grid_x = 2; // [1:1:6]
// Depth in Gridfinity units (42 mm)
grid_y = 2; // [1:1:6]
// Height in 7 mm units, base included (0 = the lowest that fits the holes; screws: 3)
height_u = 0; // [0:1:15]
// Magnet holes in the base (Ø6.5 x 2.4, 4 per unit)
magnets = false;

/* [Posts] */
// Post diameter
post_d = 10; // [3:0.1:30]
// Depth of the post holes
post_depth = 15; // [3:0.5:60]
// Hole spacing (center to center)
post_pitch = 13.5; // [5:0.5:50]
// Relief under each hole for a stud or set screw left in the post (0 = none)
post_relief_d = 6.5; // [0:0.1:20]
// Depth of the relief
post_relief_depth = 7; // [0:0.5:20]

/* [Rods] */
// Rod diameter
rod_d = 6; // [2:0.1:20]
// Depth of the rod holes
rod_depth = 25; // [3:0.5:80]
// Hole spacing (center to center)
rod_pitch = 10; // [4:0.5:40]

/* [Post holders] */
// Post holder diameter
holder_d = 25; // [10:0.1:60]
// Diametral clearance of the holder holes
holder_clearance = 0.8; // [0:0.05:3]
// Depth of the holder holes
holder_depth = 20; // [3:0.5:60]
// Hole spacing (center to center)
holder_pitch = 42; // [12:0.5:84]

/* [Screws] */
// Compartments along X
cells_x = 3; // [1:1:12]
// Compartments along Y
cells_y = 2; // [1:1:12]
// Radius of the rounded floor along the front (-Y) wall of each compartment
scoop_r = 6; // [0:0.5:30]

/* [Holes] */
// Diametral clearance of the post and rod holes (0.4 fits the QM receptor bore)
hole_clearance = 0.4; // [0:0.05:2]
// Minimum wall between holes, to the outside and under the holes; walls and floor of the compartments
wall_min = 1.2; // [0.8:0.1:5]
// 45 deg lead-in chamfer at the top of every hole
lead_in = 0.6; // [0:0.1:2]

/* [Quality] */
$fn = 64;

/* [Hidden] */
eps = 0.01;
bh  = gridfinity_base_h();
hu  = gridfinity_height_unit();
W   = gridfinity_bin_size(grid_x, grid_y);
is_screws = str(content) == "screws";

// Holes per content: [diameter, depth, pitch, relief d, relief depth, nominal item d]
spec = str(content) == "posts"   ? [post_d + hole_clearance, post_depth, post_pitch, post_relief_d, post_relief_d > 0 ? post_relief_depth : 0, post_d]
     : str(content) == "rods"    ? [rod_d + hole_clearance, rod_depth, rod_pitch, 0, 0, rod_d]
     : str(content) == "holders" ? [holder_d + holder_clearance, holder_depth, holder_pitch, 0, 0, holder_d]
     : [0, 0, 1, 0, 0, 0];
hole_d   = spec[0];
hole_dp  = spec[1];
pitch    = spec[2];
relief_d = spec[3];
relief_h = spec[4];
cut_h    = hole_dp + relief_h;        // total depth below the top face

// Holes that fit along a side of length L, keeping wall_min to the outside.
function n_fit(L) = L - 2 * wall_min - hole_d < 0 ? 0 : floor((L - 2 * wall_min - hole_d) / pitch + 1e-6) + 1;
nx = is_screws ? 0 : n_fit(W[0]);
ny = is_screws ? 0 : n_fit(W[1]);
n_holes = nx * ny;
// Outside wall: smallest of the straight sides and of the rounded corners
rc = gridfinity_corner_r();
corner_off = [max(0, (nx - 1) / 2 * pitch - (W[0] / 2 - rc)), max(0, (ny - 1) / 2 * pitch - (W[1] / 2 - rc))];
wall_corner = min(corner_off) > 0 ? rc - norm(corner_off) - hole_d / 2 : 1e9;
wall_out = is_screws ? wall_min : min(min(W[0] - (nx - 1) * pitch - hole_d, W[1] - (ny - 1) * pitch - hole_d) / 2, wall_corner);
wall_in  = pitch - hole_d;

// Screw compartments
floor_z = bh + wall_min;              // compartment floor
// Compartment corner radius: the outside corner minus the wall, so the wall stays wall_min there too
cell_r = max(0, rc - wall_min);
cell = [(W[0] - (cells_x + 1) * wall_min) / cells_x, (W[1] - (cells_y + 1) * wall_min) / cells_y];

// Height: given, or the lowest multiple of 7 that keeps wall_min under the holes, above the base foot
h_need = is_screws ? 3 * hu : bh + wall_min + cut_h;
H = height_u > 0 ? height_u * hu : hu * ceil(h_need / hu - 1e-6);

hole_pos = [for (i = [0:max(nx, 1) - 1], j = [0:max(ny, 1) - 1])
    [(i - (nx - 1) / 2) * pitch, (j - (ny - 1) / 2) * pitch]];

// ---------------------------------------------------------------- checks
if (!is_screws) {
    assert(n_holes > 0, str("No hole fits in a ", grid_x, " x ", grid_y, " bin: raise grid_x / grid_y or reduce the diameter"));
    assert(wall_in >= wall_min - 1e-6, str("Wall between holes ", fmt2(wall_in), " < wall_min ", wall_min, ": raise the pitch of the ", content));
    assert(wall_out >= wall_min - 1e-6, str("Outside wall ", fmt2(wall_out), " < wall_min ", wall_min, " at the corners: raise the pitch of the ", content));
    assert(H - cut_h >= bh + wall_min - 1e-6, str("Less than wall_min under the holes (", fmt2(cut_h), " deep) above the base foot: raise height_u (or 0 for auto) or reduce the depth"));
} else {
    assert(min(cell) >= max(5, 2 * cell_r), str("Compartments ", fmt2(cell[0]), " x ", fmt2(cell[1]), " are too small: reduce cells_x / cells_y or enlarge the bin"));
    assert(H - floor_z >= 5, "Compartments less than 5 deep: raise height_u");
    assert(scoop_r <= min(cell[1] - 2 * cell_r, H - floor_z), str("scoop_r ", scoop_r, " larger than the compartment allows (", fmt2(min(cell[1] - 2 * cell_r, H - floor_z)), "): reduce scoop_r"));
}

echo(str("Optics organizer: ", content, ", ", grid_x, " x ", grid_y, " units (", fmt2(W[0]), " x ", fmt2(W[1]), "), ",
    H / hu, " u (", H, " high)", magnets ? ", magnet holes" : "", ": ",
    is_screws
        ? str(cells_x * cells_y, " compartments ", fmt2(cell[0]), " x ", fmt2(cell[1]), " x ", fmt2(H - floor_z), " deep, scoop r ", scoop_r)
        : str(n_holes, " holes (", nx, " x ", ny, ") Ø", fmt2(hole_d), " x ", hole_dp, " deep",
              relief_h > 0 ? str(" + relief Ø", relief_d, " x ", relief_h) : "",
              ", pitch ", pitch, ", walls ", fmt2(wall_in), " between / ", fmt2(wall_out), " outside")));

// ---------------------------------------------------------------- geometry
module hole_cutter() {
    translate([0, 0, H - hole_dp]) cylinder(d = hole_d, h = hole_dp + 1);
    if (lead_in > 0) translate([0, 0, H - lead_in]) cylinder(d1 = hole_d, d2 = hole_d + 2 * lead_in + 2, h = lead_in + 1);
    if (relief_h > 0) translate([0, 0, H - cut_h]) cylinder(d = relief_d, h = relief_h + eps);
}

// One compartment, origin at its center on the floor: rounded vertical
// corners and a round floor along the front (-Y) wall. Convex (hull).
module cell_cutter() {
    r = cell_r;
    top = H - floor_z + 1;
    s = scoop_r;
    hull() {
        translate([0, 0, s]) linear_extrude(top - s) rounded_square2d(cell, r);
        if (s > 0) {
            translate([0, s / 2, 0]) linear_extrude(eps) rounded_square2d([cell[0], cell[1] - s], r);
            translate([0, -cell[1] / 2 + s, s]) rotate([0, 90, 0]) cylinder(r = s, h = cell[0] - 2 * r, center = true);
        } else linear_extrude(eps) rounded_square2d(cell, r);
    }
}

module bin() {
    render() difference() {
        gridfinity_block(grid_x, grid_y, H, magnets);
        if (is_screws)
            for (i = [0:cells_x - 1], j = [0:cells_y - 1])
                translate([-W[0] / 2 + wall_min + cell[0] / 2 + i * (cell[0] + wall_min),
                           -W[1] / 2 + wall_min + cell[1] / 2 + j * (cell[1] + wall_min), floor_z]) cell_cutter();
        else
            for (p = hole_pos) translate(p) hole_cutter();
    }
}

// Ghost items in the holes (assembly view)
module ghosts() {
    lengths = str(content) == "posts" ? [20, 40, 75, 100] : str(content) == "rods" ? [50, 100, 150] : [50];
    if (!is_screws)
        for (k = [0:len(hole_pos) - 1])
            translate([hole_pos[k][0], hole_pos[k][1], H - hole_dp])
                cylinder(d = spec[5], h = lengths[k % len(lengths)]);
}

module dims() {
    sz = 3;
    dim_linear([-W[0] / 2, -W[1] / 2 - 8], [W[0] / 2, -W[1] / 2 - 8], fmt1(W[0]), sz);
    dim_linear([W[0] / 2 + 8, -W[1] / 2], [W[0] / 2 + 8, W[1] / 2], fmt1(W[1]), sz);
    dim_vertical([-W[0] / 2 - 8, -W[1] / 2], H, str(H), sz);
    note_block(is_screws
        ? [str(cells_x * cells_y, " compartments"), str(fmt1(cell[0]), " x ", fmt1(cell[1]), " x ", fmt1(H - floor_z))]
        : [str(n_holes, " holes Ø", fmt2(hole_d)), str(hole_dp, " deep", relief_h > 0 ? str(" + Ø", relief_d, " x ", relief_h) : "")],
        [-W[0] / 2, W[1] / 2 + 14], sz);
}

bin();
if (part == "assembly") %ghosts();
if (show_dims) %dims();
