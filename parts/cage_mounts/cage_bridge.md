# Cage bridge

*Part of [OptSys](../../README.md).*

![Cage bridge joining two 30 mm cages](../../docs/cage_bridge.png)

Joins two cages side by side with their axes parallel and their **plates 1 mm apart** (`plate_gap`). The cages can be two 30 mm ones, or two different standards, such as a 30 mm cage with a 60 mm one. It is a rigid bar that snaps onto two rods of each cage, along the rods between the plates, like the owner's EPI separator. Upright it stacks one cage over the other; turned 90° it joins them side by side. Design note: [`docs/design/cage_bridge.md`](../../docs/design/cage_bridge.md).

Standards: any two of 16 mm and 30 mm (Thorlabs), OptSys 50, 60 mm (Thorlabs), OptSys 70 and OptSys 100 (`standard_a`, `standard_b`). Rod spacing, rod diameter and plate width come from [`lib/standards.scad`](../../lib/standards.scad).

## How it works

- **Four open round seats**, the size of the rod (`seat_clearance` 0: a rigid fit). Each mouth opens on a face 1 mm from the rod center, so it is narrower than the rod. The lips are rounded (r 0.3), and the snap is 0.15 on Ø6 rods. Push the bar onto two rods of one cage, then push the other cage's rods into it.
- **No screws, no flexures**: the bar holds by the snap.
- **Concave faces** between the seats, out of each cage's optical path.

| Cages | Axes apart | Bar | Snap |
|---|---|---|---|
| 30 + 30 mm | 45 | 39 × 17 × 10 | 0.15 on Ø6 |
| 16 + 16 mm | 29 | 23 × 15 × 10 | 0.22 on Ø4 |
| 30 + 60 mm | 58.55 | 69 × 15.5 × 10 | 0.15 |
| OptSys 100 | 101 | 96 × 18 × 10 | 0.11 on Ø8 |

For a long cage use two bars along it.

## Hardware

None.

## Printing

Lying on its front face (the profile on the bed), single material, no supports. The first one in plain PETG: the snap flexes the wall around the outer side of each seat, and PETG-CF is stiffer.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (bridge, assembly with ghost rods and plates of both cages), `show_dims` |
| Standard | `standard_a`, `standard_b`, `plate_gap` 1 |
| Seats | `seat_clearance` 0, `lip_h` 1, `lip_round` 0.3, `end_wall` 1.5 |
| Shape | `length` 10, `land` 1.5, `arc_drop` 2, `edge_chamfer` 0.2 |

## To test

Not printed yet. Print the 30 + 30 mm version and check how hard it snaps on and off. If it is too hard, try `seat_clearance` 0.1 or `lip_h` 1.2. Check also that the cages stay parallel with their plates 1 mm apart.
