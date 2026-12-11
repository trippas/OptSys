// Gallery scene: a 70 mm QM42 receptor plate with an L39 adapter above its
// receptor, and the other adapters in a row: RMS objective, M42 x 1 male,
// L39 on the BQ42 bayonet, QM30 M30 x 1.5 for a
// printed tube and the QM30 tube sleeve. Parts exported by
// docs/scenes/render.sh into dir.

dir = ".";
lift = 28;      // L39 adapter above the receptor

module part(name) import(str(dir, "/", name, ".stl"));

color("SteelBlue") part("qm_plate");
color("Peru") translate([0, 0, lift]) part("qm_0");
row = [["qm_1", "Peru"], ["qm_2", "Peru"], ["qm_3", "Goldenrod"], ["qm_4", "CadetBlue"], ["qm_5", "CadetBlue"]];
for (i = [0 : len(row) - 1]) translate([-112 + i * 56, -72, 0]) color(row[i][1]) part(row[i][0]);
