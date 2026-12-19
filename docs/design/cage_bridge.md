# Design: cage bridge (`cage_bridge`)

Status: **agreed with the owner (2026-12-19), implemented in `parts/cage_mounts/cage_bridge.scad`, not printed yet.**

Joins two cages side by side with their axes parallel, for example two 30 mm cages, or a 30 mm cage with a 60 mm one. Asked for by the owner as "a part like the cage post mount, but with a clamp on both sides": it is the [cage post mount](cage_post_mount.md)'s clamp twice, base to base, without the post screw. It clamps two rods of cage A on one side and two rods of cage B on the other, anywhere along both cages and without taking them apart. Upright it stacks one cage over the other; turned 90° it joins them side by side. For a rigid joint over a long cage, use two bridges.

## Agreed decisions

- **The cage post mount's clamp on both sides**, as printed and tested on 30 mm: round split seats that snap onto the rods, a vertical split down to a hinge, an M4 pull screw (M3 on 16 mm) per rod from the outer face, its head flush in a counterbore, and a captive nut inside the split. This extends the round-seat exception: like the cage post mount, the bridge only holds the cages, and each cage's plates align it (owner, 2026-12-19).
- **A separate standard for each side**: `standard_a` and `standard_b`, any key of `OPTSYS_CAGES`. Each side has its own rod spacing, rod diameter and clamp screw. If the widths differ, the narrower half has a step at the relief slot.
- **Minimum axis distance only.** Each half is as deep as its clamp needs, the same depth as the cage post mount without its post screw (rods 13 mm from the relief slot at 30 mm). There is no axis-distance parameter: the console echoes the distance.
- **Relief slot between the halves** (found while building it, 2026-12-19). Base to base, the A jaw and the B jaw of a side would be one rigid column, joined to the body only by the ligament between the two split ends. Tightening one screw would swing the column, closing that seat and opening the other. A slot `split_w` wide between the halves, from the outer faces in to under the inner edge of the narrower side's seats (`s/2 − r_seat`), gives each jaw its own hinge with a free face under it, exactly as the cage post mount's base. It adds 1 mm to the axis distance. The halves stay joined across the middle (22.9 mm on 30 mm, 10.9 when one side is 16 mm).
- **Clamp nuts go in corner first** (the rule from 2026-12-19): the slot is as wide as the flats + `nut_clearance` 0.2 and ends in a V, as in the kinematic mount and the post collar (`kin_nut_slot2d`). The cage post mount keeps its tested flat-bottomed slot.
- **Shared code**: the clamp (its derived geometry and the 2D profile of one half) moves to `lib/rod_seats.scad`, so the cage post mount, the bridge and the future slot filter holder use the same clamp. The cage post mount's CSG must stay identical after the move.
- Single material, chamfered edges, as on the cage post mount.

## Geometry

Coordinates: cage A's axis = Z through the origin, its rods at `(±s_a/2, -s_a/2)`. The relief slot runs from `y = base_y(A)`, where the cage post mount would have its base, down by `split_w`. Cage B hangs below it, mirrored, with its axis at `y = -(h_a + split_w + h_b)`. Here `h` is a half's depth from its axis to its face of the slot, rounded down to 0.5 mm, as the cage post mount's base.

| Feature | Rule | 30 + 30 |
|---|---|---|
| Each half | the cage post mount profile: seats, lips with lead-in and land, split, jaws, concave top | as the cage post mount |
| Half depth `h` | lowest of: clamp nut + 1 mm, clamp head counterbore + 1.2, split (1 mm below the clamp hole) + `hinge_t` | 28 (rods 13 from the mid plane) |
| Relief slot | `split_w` wide, from the outer faces in to `min(s/2 − r_seat)`, round end | 1, in to ±11.95 |
| Axis distance | `h_a + split_w + h_b` | **57** |
| Width | `2 · max(x_out_a, x_out_b)`, step at the relief slot if they differ | 42 |
| Clamp screws | 4, at z = `length`/2; each hole stops 2 mm past its nut | 4× M4 × 8 |
| Clamp nuts | corner first, the slot open on the top face (z = `length`) | 4× M4 |
| Length | `length` | 12 |

Axis distance per pair (from the console): 16 + 16 = 39, 30 + 30 = 57, 60 + 60 = 87, 30 + 60 = 72.

## Parameters (Customizer groups, by use)

- **Output:** `part` = `bridge` | `assembly` (ghost rods and plate outlines of both cages), `show_dims`.
- **Standard:** `standard_a`, `standard_b`.
- **Clamp:** as the cage post mount: `seat_clearance` 0.1, `lip_h` 1.0, `lip_chamfer` 0.4, `lip_land` 1, `split_w` 1, `hinge_t` 2, `jaw_w` 3, `clamp_hole_d` 0 (clearance), `clamp_cb_depth` 0 (flush), `nut_clearance` 0.2.
- **Shape:** `length` 12, `arc_drop` 2, `jaw_chamfer` 1, `edge_chamfer` 0.2.
- **Quality.**

Echo: axis distance, width, clamp screws and their length range, snap per side, walls.

## Printing

Lying on its front face (the profile on the bed), as the cage post mount: seats, splits, hinges and the relief slot are printed in-plane. All four nut slots open on the top face.

## To test

- Whether the V nut slots hold the nuts on this clamp (they are new here: the cage post mount's are flat-bottomed).
- That each seat closes on its own when its screw is tightened (the relief slot).
- How rigid one 12 mm bridge is between two cages, against two bridges or a longer `length`; with a 16 mm side, how much the 10.9 mm neck bends under a heavier cage.
- Other standards and mixed pairs: snap force and clamping, as for the cage post mount.
