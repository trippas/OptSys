# Cage bridge

*Part of [OptSys](../../README.md).*

![Cage bridge joining two 30 mm cages](../../docs/cage_bridge.png)

Joins two cages side by side with their axes parallel and their **plates 1 mm apart** (`plate_gap`). The cages can be two 30 mm ones, or two different standards, such as a 30 mm cage with a 60 mm one. It is a rigid bar that snaps onto two rods of each cage, along the rods between the plates, like the owner's EPI separator. Upright it stacks one cage over the other; turned 90° it joins them side by side. Design note: [`docs/design/cage_bridge.md`](../../docs/design/cage_bridge.md).

Standards: any two of 16 mm and 30 mm (Thorlabs), OptSys 50, 60 mm (Thorlabs), OptSys 70 and OptSys 100 (`standard_a`, `standard_b`). Rod spacing, rod diameter and plate width come from [`lib/standards.scad`](../../lib/standards.scad).

## How it works

- **Four open round seats**, the size of the rod (`seat_clearance` 0: a rigid fit). Each mouth opens on a face 1.5 mm from the rod center (`lip_h`, given for Ø6 rods and scaled with the rod), so it is narrower than the rod: a snap of 0.80 on Ø6 rods, square lips. Push the bar onto two rods of one cage, then push the other cage's rods into it.
- **No screws, no flexures**: the bar holds by the snap.
- **Concave faces** between the seats, out of each cage's optical path.

| Cages | Axes apart | Bar | Snap |
|---|---|---|---|
| 30 + 30 mm | 45 | 39 × 18 × 10 | 0.80 on Ø6 |
| 16 + 16 mm | 29 | 23 × 15 × 10 | 0.54 on Ø4 |
| 30 + 60 mm | 58.55 | 69 × 16.5 × 10 | 0.80 |
| OptSys 100 | 101 | 96 × 20 × 10 | 1.07 on Ø8 |

For a long cage use two bars along it.

## Hardware

None.

## Printing

Lying on its front face (the profile on the bed), single material, no supports. The snap flexes the wall around the outer side of each seat.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (bridge, assembly with ghost rods and plates of both cages), `show_dims` |
| Standard | `standard_a`, `standard_b`, `plate_gap` 1 |
| Seats | `seat_clearance` 0, `lip_h` 1.5 (for Ø6 rods, scaled with the rod), `lip_round` 0 (square lips), `end_wall` 1.5 |
| Shape | `length` 10, `land` 1.5, `arc_drop` 4, `edge_chamfer` 0.2 |

## Presets

- `30mm cage `: 30 + 30 mm, the printed bar (the same as the defaults).

## Status

Printed and working on 30 + 30 mm (owner, 2026-12-20, the `30mm cage ` preset, now the defaults). The other standards are not printed: there `lip_h` scales with the rod.
