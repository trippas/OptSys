# Thumbscrews

*Part of [OptSys](../../README.md).*

![Knurl types: straight, diamond, round grooves, lobes, none](../../docs/thumbscrew.png)

A knurled knob on a stock metric screw (M2 to M6), or a knurled thumb nut. Choose the screw, the knob diameter and thickness and the knurl; the console gives the hardware and how much shank comes out of the knob.

## How it works

![Section: cap screw head in the outer face, web, nut in the shank face](../../docs/thumbscrew_section.png)

- **`cap`** (socket head cap screw, ISO 4762): the round head drops into a pocket in the outer face, flush; the shank goes through a web and through a **nut in a hex pocket** in the shank face. Turning the screw with the hex key (the socket stays reachable) threads it into the nut, pulls the nut up and clamps the web between the head and the nut. The nut holds the screw in the knob and turns it: a round head cannot.
- **`hex`** (hex head screw, ISO 4017): the same, with the head in a hex pocket. The head drives the screw by itself; the nut keeps it in the knob.
- **`nut`** (thumb nut): only the nut in its hex pocket and a through hole.

Knurls (`knurl`): `straight` (V ribs, `knurl_pitch` along the rim, `knurl_depth` deep), `diamond` (two straight knurls twisted at ±`knurl_angle`, intersected), `grooves` (round grooves of radius `knurl_pitch` / 3), `lobes` (star knob, `lobes`), `none`. Both faces have a 45° edge chamfer (`chamfer`).

The console checks the **web** between the pockets (`min_web`) and the **wall** between the pockets and the bottom of the knurl (`min_wall`), and says which parameter to change.

## Hardware

- `cap` / `hex`: 1× screw of `screw_l` + 1× nut of the same size. The console gives the shank out of the knob (`screw_l` − head pocket floor height).
- `nut`: 1× nut, pressed into the pocket (glue it if it turns).

## Printing

`part = knob` is output with the **outer face on the bed**, single material (PLA / PETG). The head pocket opens on the bed: its ceiling is printed with two bridging layers (`layer_h`, set it to your layer height), one leaving a strip as wide as the hole, the next a square, so the hole starts on solid layers. The nut pocket opens on the top.

Assembly: drop the nut into its pocket, put the screw in from the outer face and tighten it with the hex key until the head and the nut clamp the web (a drop of threadlocker if it is going to be turned hard).

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, knob), `section`, `show_dims` |
| Screw | `screw_type` (cap, hex, nut), `screw` (M2 … M6), `screw_l` |
| Knob | `d` 16, `h` 9 |
| Knurl | `knurl`, `knurl_pitch` 1.6, `knurl_depth` 0.8, `knurl_angle` 30, `lobes` 6, `chamfer` 0.6 |
| Fit | `head_clearance` 0.3, `nut_clearance` 0.2, `min_web` 1.2, `min_wall` 1.2, `layer_h` 0.16 |

Presets in `thumbscrew.json`: M3 cap Ø12 × 7, M4 cap Ø16 × 9, M4 thumb nut Ø16 × 6 with lobes.

## To test

Not printed yet. Check the head and nut pocket fits, the bridging layers over the head pocket, the grip of each knurl, and that the clamped web does not let the screw turn in the knob.
