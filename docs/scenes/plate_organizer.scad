// Gallery scene: a 3 x 2 organizer bin with 30 mm cage plates standing in its
// slots (two columns of six, one slot left empty). Bin and plates are exported
// by docs/scenes/render.sh into dir; the slot positions are those of the
// part's defaults for grid_x = 3.

dir = ".";
slot_x = 49.5 + 8.8333;      // column pitch
slot_y = 10.5 + 2.9286;      // row pitch
floor_z = 28 - 15;
t = 10;                      // plate thickness

// Plate name in slot (i, j), standing on its base (22 below the axis; the iris 24)
module plate(name, i, j, c) color(c)
    translate([(i - 0.5) * slot_x, (j - 2.5) * slot_y + t / 2, floor_z + (name == "iris" ? 24 : 22)]) rotate([90, 0, 0])
        import(str(dir, "/pl_", name, ".stl"));

color("SlateGray") import(str(dir, "/org_plates.stl"));
row = ["slit", "iris", "lens", "lens", "iris", "lens"];
for (i = [0, 1], j = [0:5]) if (!(i == 1 && j == 0))
    plate(row[(j + 2 * i) % 6], i, j, ["DimGray", "Silver", "Gainsboro"][(j + i) % 3]);
