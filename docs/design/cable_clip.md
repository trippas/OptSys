# Design: cable clip (`cable_clip`)

Status: **implemented in `parts/accessories/cable_clip.scad` (2026-12-18), not printed yet.** Asked for by the owner from a list of bench accessories (2026-12-18); the details below were Claude's defaults, to confirm with the first print.

A small clip that snaps onto a cage rod (or a post) from the side and holds one or more cables, so the wires of LEDs and detectors run along the cage. No hardware.

## Decisions

- **Two C snaps joined by a neck:** the rod snap opens toward −Y, the cable seats toward +Y, each with a lead-in chamfer at the mouth.
- **The rod snap grips** a little (`rod_grip`, diametral interference 0.1), so the clip stays where it is put but can be slid along the rod by hand.
- **Cable seats are open snaps**: the cable is pushed in and can be pulled out without opening anything. Several seats side by side (`cables`).
- **Any rod or post diameter** (Ø4 and Ø6 rods, Ø10 / Ø12.7 posts), default Ø6.
- Printed flat (profile on the bed), so the C's flex in the plane of the layers.

## Geometry

Coordinates: rod axis +Z through the origin.

| Feature | Rule | Default |
|---|---|---|
| Rod seat | Ø(`rod_d` − `rod_grip`), wall `snap_wall`, mouth `rod_d` − 2 · `rod_snap` | Ø5.9, wall 1.6, mouth 4.8 |
| Cable seats | Ø(`cable_d` + `cable_clearance`), wall `snap_wall`, mouth `cable_d` − 2 · `cable_snap`, pitch seat Ø + wall | Ø4.2, mouth 3.2 |
| Neck | web as wide as the rod snap (or the row of seats, if narrower), gap `neck` between the snaps | 1 |
| Width | `clip_w` along the rod | 6 |
| Edges | `edge_chamfer` on top and bottom, `mouth_chamfer` at the mouths | 0.2, 0.6 |

Default clip: 9.1 × 17.5 × 6.

## To test

- Snap force on Ø6 and Ø4 rods in the owner's material (PETG-CF is stiffer and more brittle than PETG: if the arms crack, print it in PETG or reduce `rod_snap`).
- Whether `rod_grip` 0.1 holds the clip in place on a vertical rod.
