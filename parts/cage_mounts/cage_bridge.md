# Cage bridge

*Part of [OptSys](../../README.md).*

![Cage bridge joining two 30 mm cages](../../docs/cage_bridge.png)

Joins two cages side by side with their axes parallel: two 30 mm cages, or two different standards (a 30 mm cage with a 60 mm one, for example). It is the [cage post mount](README.md)'s clamp twice, base to base, without the post screw. It clamps two rods of each cage anywhere along both cages, without taking anything apart. Upright it stacks one cage over the other; turned 90° it joins them side by side. Design note: [`docs/design/cage_bridge.md`](../../docs/design/cage_bridge.md).

Standards: any two of 16 mm and 30 mm (Thorlabs), OptSys 50, 60 mm (Thorlabs), OptSys 70 and OptSys 100 (`standard_a`, `standard_b`). Rod spacing and rod diameter come from [`lib/standards.scad`](../../lib/standards.scad).

## How it works

- **Each side is the cage post mount's clamp**, from [`lib/rod_seats.scad`](../../lib/rod_seats.scad) (`split_clamp`). Each rod snaps into a round seat (Ø rod + 0.1) whose lips rise 1 mm above the rod center, so the bridge hangs on one cage while you bring the other in. A vertical split through each rod center runs down to a hinge. An M4 cap screw (M3 on 16 mm) goes in from the outer face, its head flush in a counterbore. It passes free through the jaw and threads into a captive nut inside the split, closing the seat.
- **Relief slot** between the two halves (`split_w` wide, from the outer faces in to under the seats): each jaw gets its own hinge with a free face under it, as on the cage post mount. Without the slot, the two jaws of a side would be one piece pivoting in the middle, and closing one seat would open the other.
- **Nuts corner first:** the slots are as wide as the nut's flats + `nut_clearance` (0.2) and end in a V where the nut wedges and cannot turn. All four nut slots open on the top face of the print.
- **Round seats, not V seats**, as on the cage post mount: the bridge only holds the cages, their plates align them.

The **axis distance** is the smallest the two clamps allow; the console prints it.

| Cages | Axes apart | Width | Clamp screws |
|---|---|---|---|
| 16 + 16 mm | 39 | 26 | 4× M3 × 8 |
| 30 + 30 mm | 57 | 42 | 4× M4 × 8 |
| 60 + 60 mm | 87 | 72 | 4× M4 × 8 |
| 30 + 60 mm | 72 | 72 | 4× M4 × 8 |

For a long cage, or where the joint has to be stiff, use two bridges along the cages (or a longer `length`).

## Hardware

- 4× cap screw (ISO 4762), M4 (M3 on a 16 mm side), length from the console (M4 × 8 on 30 to 70 mm, M4 × 10 on 100 mm, M3 × 8 on 16 mm).
- 4× nut of the same size.

## Printing

Lying on its front face (the profile on the bed), single material (PLA / PETG). Seats, splits, hinges and the relief slot are printed in-plane. Drop the nuts into the slots on the top face, corner first, before inserting the screws.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (bridge, assembly with ghost rods and plates of both cages), `show_dims` |
| Standard | `standard_a`, `standard_b` |
| Clamp | `seat_clearance` 0.1, `lip_h` 1.0, `lip_chamfer` 0.4, `lip_land` 1, `split_w` 1.0 (also the relief slot), `hinge_t` 2, `jaw_w` 3, `clamp_hole_d` (0 = clearance of the screw), `clamp_cb_depth` (0 = head height, flush), `nut_clearance` 0.2 |
| Shape | `length` 12, `arc_drop` 2, `jaw_chamfer` 1, `edge_chamfer` 0.2 |

## To test

Not printed yet. Print the 30 + 30 mm version first and check:

- that the corner-first nut slots hold the M4 nuts (the cage post mount's are flat-bottomed);
- that each seat closes on its own when its screw is tightened, and the snap onto the rods;
- how rigid one 12 mm bridge is between two cages. With a 16 mm side the halves are joined across only 10.9 mm: a heavy 60 or 100 mm cage hanging off a 16 mm one bends that neck.
