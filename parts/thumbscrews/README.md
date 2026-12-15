# Thumbscrews

*Part of [OptSys](../../README.md).*

![Knurl types: straight, diamond, round grooves, lobes, none](../../docs/thumbscrew.png)

A knurled knob on a stock metric screw (M2 to M6), or a knurled thumb nut. Choose the screw, the knob diameter and thickness and the knurl; the console gives the hardware and how much shank comes out of the knob.

## How it works

![Section: cap screw head in the outer face, web, nut in the shank face](../../docs/thumbscrew_section.png)

- **`cap`** (socket head cap screw, ISO 4762): the round head drops into a pocket in the outer face, flush; the shank goes through a web and through a **nut in a hex pocket** in the shank face. Turning the screw with the hex key (the socket stays reachable) threads it into the nut, pulls the nut up and clamps the web between the head and the nut. The nut holds the screw in the knob and turns it: a round head cannot.
- **`hex`** (hex head screw, ISO 4017): the same, with the head in a hex pocket. The head drives the screw by itself; the nut keeps it in the knob.
- **`nut`** (thumb nut): only the nut in its hex pocket and a through hole.
- **`head`** (no nut): for cap screws threaded only part of the way, where a nut cannot reach the head. The knob is pressed onto the head: a blind pocket in the shank face takes the whole head, and a printed hex in the pocket floor (the hex key less `key_clearance`, as long as the socket depth `t` of ISO 4762) fits the socket and turns the screw. The pocket is **loose** (head + `head_clearance`, 0.3 lead-in at the mouth) until the hex tip is in the socket, so the head can still be turned to line them up; then a 45° step to the **press fit** (head + `head_press`) for the last part (M3: 2 loose, 1 pressed). The head underside is flush with the shank face, so the knob takes up no screw length (on the [kinematic mount](../mirror_mounts/mirror_mount_kinematic.md) set `knob_l` 0). The socket is covered: no hex key access.

![Section, head mode: the knob pressed onto the cap screw head, a printed hex in the socket](../../docs/thumbscrew_head_section.png)

Knurls (`knurl`): `straight` (V ribs, `knurl_pitch` along the rim, `knurl_depth` deep), `diamond` (two straight knurls twisted at ±`knurl_angle`, intersected), `grooves` (round grooves of radius `knurl_pitch` / 3), `lobes` (star knob, `lobes`), `none`. Both faces have a 45° edge chamfer (`chamfer`).

The console checks the **web** between the pockets (`min_web`) and the **wall** between the pockets and the bottom of the knurl (`min_wall`), and says which parameter to change.

## Hardware

- `cap` / `hex`: 1× screw of `screw_l` + 1× nut of the same size. The console gives the shank out of the knob (`screw_l` − head pocket floor height).
- `nut`: 1× nut, pressed into the pocket (glue it if it turns).
- `head`: 1× socket head cap screw of `screw_l`, threaded all the way or not. The whole `screw_l` comes out of the knob.

## Printing

`part = knob` is output with the **outer face on the bed**, single material (PLA / PETG). The head pocket opens on the bed: its ceiling is printed with two bridging layers (`layer_h`, set it to your layer height), one leaving a strip as wide as the hole, the next a square, so the hole starts on solid layers. The nut pocket opens on the top.

Assembly: drop the nut into its pocket, put the screw in from the outer face and tighten it with the hex key until the head and the nut clamp the web (a drop of threadlocker if it is going to be turned hard).

In `head` mode the pocket opens on the top and the hex rises from its floor: no bridges. Assembly: drop the head into the loose part of the pocket, turn it until its socket drops onto the printed hex, then press it in (a vise with soft jaws); a drop of cyanoacrylate in the pocket if it comes loose.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, knob), `section`, `show_dims` |
| Screw | `screw_type` (cap, hex, nut, head), `screw` (M2 … M6), `screw_l` |
| Knob | `d` 16, `h` 9 |
| Knurl | `knurl`, `knurl_pitch` 1.6, `knurl_depth` 0.8, `knurl_angle` 30, `lobes` 6, `chamfer` 0.6 |
| Fit | `head_clearance` 0.3, `nut_clearance` 0.2, `head_press` 0, `key_clearance` 0.15, `min_web` 1.2, `min_wall` 1.2, `layer_h` 0.16 |

Presets in `thumbscrew.json`: M3 cap Ø12 × 7, M4 cap Ø16 × 9, M4 thumb nut Ø16 × 6 with lobes, M3 head Ø12 × 6 (M3 × 20).

## To test

Printed (several) and working (owner, 2026-12-15). For a new screw size or knurl, check the head and nut pocket fits, the bridging layers over the head pocket, the grip of each knurl, and that the clamped web does not let the screw turn in the knob. `head` mode: measure the heads of your screws first. `head_press` is added to the ISO 4762 maximum (M3 5.50, M4 7.00), but real heads vary: plain heads are down to 5.32 / 6.78 and need `head_press` below 0; knurled heads are up to 5.68 / 7.22 and bite at 0. Then check the printed hex (M3: 2.35 across flats × 1.3, two or three perimeters): it carries the adjuster torque with the press fit, so turn a mounted knob against the real load (the double nut friction on the kinematic mount) and see that it does not shear; cyanoacrylate in the pocket is the fallback.
