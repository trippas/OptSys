# Design: cage bridge (`cage_bridge`)

Status: **agreed with the owner (2026-12-19), implemented in `parts/cage_mounts/cage_bridge.scad`, printed and working.**

Print result (owner, 2026-12-20): works, printed from the owner's preset `30mm cage ` (30 + 30 mm, `lip_h` 1.5, `lip_round` 0, `arc_drop` 4, `seat_clearance` 0: mouths 5.20, snap 0.80 on Ø6, 7 thick at the middle). Its values are now the defaults (owner, 2026-12-20), with `lip_h` scaled with the rod so that it fits the Ø4 rods of 16 mm. The preset stays.

Joins two cages side by side with their axes parallel and their **plates 1 mm apart**. The cages can be two 30 mm ones, or a 30 mm cage with a 60 mm one. It is a rigid bar that snaps onto two rods of cage A on one side and two rods of cage B on the other, along the rods between the plates. Upright it stacks one cage over the other; turned 90° it joins them side by side.

## Reference: the owner's EPI separator

Modelled on the owner's own part `EPI2_Corrected_separador.stl` (EPI 50 mm cage, outside the repository; owner, 2026-12-19: "something more like this; if it has no compliant part, fine, a more rigid fit"). Measured from the STL:

- a bar 22 × 58.85 × 10, holding two rods of each cage, rows 20 apart;
- open round seats Ø6.0 (no clearance) at the corners, their centers 1 mm inside the long faces, so the mouth is the chord 1 mm from the center (5.66);
- the lips rounded r 0.3, which widens the mouth to about 5.85: a snap of about 0.15 on Ø6;
- long faces concave between the seats, about 4 mm deep, and a flat land of about 1.8 beside each seat;
- no screws, no flexures.

## History (same day)

1. The cage post mount's clamp twice, base to base (axes 57 apart on 30 + 30), merged in PR #89: much too far for the owner, who asked for the plates 1 mm apart.
2. Tilted V seats with snap jaws hanging from towers and M3 set screws (53 × 37 on 30 + 30). The owner did not like it at all and pointed to the EPI separator: a plain rigid snap bar.

The clamp of version 1 stays in `lib/rod_seats.scad` (`split_clamp`), used by the cage post mount and the slot filter holder.

## Agreed decisions (owner, 2026-12-19)

- **The EPI separator, made parametric**: one rigid bar, four open round seats, no hardware.
- **Round seats**, as on the owner's separator: an exception to the V-seat rule that the owner asked for with this reference. The bar holds the cages together; each cage's plates align its own optics.
- **Plates `plate_gap` apart**, default 1 mm: axis distance = (plate width A + plate width B) / 2 + `plate_gap` (OptSys plate widths, `cage_plate_w`).
- **A separate standard for each side**: `standard_a`, `standard_b`.
- **The printed fit as the default** (2026-12-20): `seat_clearance` 0, `lip_h` 1.5, square lips (`lip_round` 0), `arc_drop` 4, `length` 10. The first defaults copied the EPI separator (`lip_h` 1, `lip_round` 0.3, `arc_drop` 2: snap 0.15); the owner printed the stronger snap instead.
- **`lip_h` is given for Ø6 rods and scales with the rod** (× d / 6: 1.0 on Ø4, 2.0 on Ø8), so the snap is the same in proportion on every standard. A fixed 1.5 closes the mouth on Ø4 rods.

## Geometry

Coordinates: cage A's axis = Z through the origin, its held rods at `(±s_a/2, -s_a/2)`. Cage B's axis at `y = -axis_dist`, its upper rods at `(±s_b/2, -axis_dist + s_b/2)`.

| Feature | Rule | 30 + 30 |
|---|---|---|
| Axis distance | (44 + 44) / 2 + 1 | 45 |
| Rod rows | 15 apart, 9 between the facing rods | |
| Seats | Ø rod + `seat_clearance` | Ø6.0 |
| Faces | `lip_h` × d / 6 beyond the rod centers, toward each cage | y −13.5 and −31.5 |
| Mouth | chord at the face; with `lip_round` > 0 the lips are rounded (circle tangent to the face and the seat) | 5.20, snap 0.80 |
| Ends | hull of circles r + `end_wall` (1.5) around the seats | |
| Concave faces | from `land` (1.5) beside each seat, lowest at `s/2 + arc_drop` (4) from the axis, out of the optic (assert) | 19 from each axis |
| Bar | | 39 × 18 × 10, 7 thick at the middle |

With different standards the bar is a trapezoid: the seats of each side at their own spacing.

## Parameters (Customizer groups, by use)

- **Output:** `part` = `bridge` | `assembly` (ghost rods and plates of both cages), `show_dims`.
- **Standard:** `standard_a`, `standard_b`, `plate_gap` 1.
- **Seats:** `seat_clearance` 0, `lip_h` 1.5 (for Ø6), `lip_round` 0, `end_wall` 1.5.
- **Shape:** `length` 10, `land` 1.5, `arc_drop` 4, `edge_chamfer` 0.2.
- **Quality.**

Echo: axis distance, bar size, seat and mouth with the rounded lips, snap per side, concave faces against the optics.

## Presets

- `30mm cage ` (owner): 30 + 30 mm, the printed bar. Same as the defaults.

## Printing

Lying on its front face (the profile on the bed), single material. The seats and lips are printed in-plane.

## To test

- 30 + 30 mm: printed and working (2026-12-20).
- What flexes: the inner side of each seat is backed by the solid bar, so the snap comes from the 1.5 mm end wall around the outer side of each seat and from the rods spreading a little.
- 16 mm (snap 0.54 on Ø4) and 100 mm (1.07 on Ø8) are not printed: `lip_h` scales with the rod, untested there.
