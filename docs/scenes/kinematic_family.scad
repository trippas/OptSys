// Gallery scene: the compact kinematic mount with its three plates (round
// optic, flat face with a cut mirror, L plate with a beamsplitter), on
// posts in post holders, M3 thumbscrews on the adjusters. Parts exported
// by docs/scenes/render.sh into dir.

dir = ".";
pitch = 48;

module part(name) import(str(dir, "/", name, ".stl"));

for (v = [["round", 0], ["flat", 1], ["open", 2]]) {
    o = v[0];
    translate([v[1] * pitch, 0, 0]) rotate([90, 0, 0]) {
        color("SlateGray") part(str("km_", o, "_body"));
        color("Gainsboro") part(str("km_", o, "_plate"));
        color("Silver") part(str("km_", o, "_metal"));
        color("SteelBlue") part(str("km_", o, "_knobs"));
        color("LightSteelBlue") part(str("km_", o, "_post"));
        color("DimGray") part(str("km_", o, "_holder"));
        color(o == "flat" ? "LightSteelBlue" : "LightCyan", 0.55) part(str("km_", o, "_glass"));
    }
}
