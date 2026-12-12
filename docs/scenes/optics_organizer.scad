// Gallery scene: four optics organizer bins side by side on the Gridfinity
// grid (posts, rods, post holders, screws), with items in the holes. Bins
// exported by docs/scenes/render.sh into dir; the items are placed here
// with the part's default pitches.

dir = ".";
p = 42;

module bin(name) color("SlateGray") import(str(dir, "/org_", name, ".stl"));

// Items standing in an n x m grid of holes at pitch, from z0
module items(n, m, pitch, d, z0, lengths, c) {
    for (i = [0:n - 1], j = [0:m - 1])
        translate([(i - (n - 1) / 2) * pitch, (j - (m - 1) / 2) * pitch, z0])
            color(c) cylinder(d = d, h = lengths[(i + 2 * j) % len(lengths)], $fn = 48);
}

// posts 2 x 2 (6 x 6 holes), rods 1 x 2 (4 x 8), holders 2 x 2 (2 x 2), screws 1 x 2
translate([-2 * p, 0, 0]) { bin("posts");   items(6, 6, 13.5, 10, 28 - 15, [20, 40, 75, 100], "Silver"); }
translate([-0.5 * p, 0, 0]) { bin("rods");  items(4, 8, 10, 6, 35 - 25, [50, 100, 150], "Gainsboro"); }
translate([1 * p, 0, 0]) { bin("holders"); items(2, 2, 42, 25, 28 - 20, [50], "DimGray"); }
translate([2.5 * p, 0, 0]) bin("screws");
