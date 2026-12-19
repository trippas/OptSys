# Cage bridge

*Part of [OptSys](../../README.md).*

![Cage bridge joining two 30 mm cages](../../docs/cage_bridge.png)

Joins two cages side by side with their axes parallel and their **plates 1 mm apart** (`plate_gap`). The cages can be two 30 mm ones, or two different standards, such as a 30 mm cage with a 60 mm one. It snaps onto two rods of each cage, along the rods between the plates, without taking anything apart. Upright it stacks one cage over the other; turned 90° it joins them side by side. Design note: [`docs/design/cage_bridge.md`](../../docs/design/cage_bridge.md).

Standards: any two of 16 mm and 30 mm (Thorlabs), OptSys 50, 60 mm (Thorlabs), OptSys 70 and OptSys 100 (`standard_a`, `standard_b`). Rod spacing, rod diameter and plate width come from [`lib/standards.scad`](../../lib/standards.scad).

## How it works

- **Snap on:** each rod comes in straight from its cage. The seat's mouth is narrower than the rod. A snap jaw on the outer side gives way: a strip that hangs from a tower beside the rod, as on the [snap seats of the small lens plate](../cage_plates/lens_cage_plate_small.md). The jaw keeps 0.15 of preload, so the bridge stays where you put it.
- **V seats** (100°), tilted 30° toward the bridge's middle, so that the lip pushes the rod onto both flanks. The bridge locates one cage against the other.
- **Lock:** an M3 set screw, flush, through a captive nut in each tower's outer wall, pushes the jaw onto the rod. To take the bridge off, back the four screws off half a turn and pull.

| Cages | Plates apart | Axes apart | Width × height |
|---|---|---|---|
| 30 + 30 mm | 1 | 45 | 53.2 × 36.6 |
| 16 + 16 mm | 1 | 29 | 37.2 × 34.6 |
| 30 + 60 mm | 1 | 58.55 | 83.2 × 35.1 |

The towers stand beside the cages, outside the rods, so the bridge is wider than the plates. For a long cage use two bridges along it.

## Hardware

- 4× M3 × 6 set screw (flat or cup point), flush with the outer faces.
- 4× M3 nut.

## Printing

Lying on its front face (the profile on the bed), single material, **PETG** for the snap jaws. Drop the nuts into the slots on the top face, corner first, before inserting the set screws.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (bridge, assembly with ghost rods and plates of both cages), `show_dims` |
| Standard | `standard_a`, `standard_b`, `plate_gap` 1 |
| Seats | `rod_v_angle` 100, `rod_play` 0.15, `v_tilt` 30, `seat_clearance` 0.1, `lip_h` 1, `lip_chamfer` 0.4, `lip_land` 1 |
| Snap jaw | `snap_grip` 0.15, `jaw_w` 2.2, `flex_h` 8.4, `slot_w` 0.8, `strip_gap` 0.4 |
| Lock screws | `nut_clearance` 0.2, `screw_y` 1.5 |
| Shape | `length` 12, `arc_drop` 2, `tower_chamfer` 1, `edge_chamfer` 0.2 |

## To test

Not printed yet. Print the 30 + 30 mm version first and check:

- the snap force on and off with the screws backed off (if it is too hard: `jaw_w` 1.8 or `flex_h` 10, before lowering `lip_h`);
- that the cages sit parallel with their plates 1 mm apart once the screws are tightened;
- that the corner-first slots hold the M3 nuts;
- how stiff one 12 mm bridge is between two cages.
