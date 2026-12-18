# Cage adapter plate

*Part of [OptSys](../../README.md). Joins the cages of the [lens cage plates](README.md) and the [small lens plates](lens_cage_plate_small.md).*

![Cage adapter plate joining a 30 mm cage (below) and a 60 mm cage (above): X-shaped plate, each arm carrying one rod of each cage](../../docs/cage_adapter_plate.png)

Joins two cages of **different standards** on one optical axis (Thorlabs LCP33/M and SP05/M style). One printed plate carries both rod patterns, so the two cages are coaxial by construction. Any pair of the OptSys standards works: 16, 30, 50, 60, 70 and 100 mm. Design note: [`docs/design/cage_adapter_plate.md`](../../docs/design/cage_adapter_plate.md).

## How it works

- **X shape.** All eight rods lie on the two diagonals, so the plate is a hub ring around a clear bore (6 mm wall, `hub_wall`) and four arms along the diagonals. Each arm carries one rod of each cage. The arms taper toward the outer rod (`arm_taper`), end in a semicircle around it, and join the hub with large fillets (`fillet_r`).
- **Rods through, or blind.** Both sets of rods go **through** the plate when their holes keep at least 2 mm of wall between them, so the adapter can sit anywhere along a cage. That is every pair except **50 ↔ 60** and **60 ↔ 70**, whose holes are 0.97 mm apart: there each set enters **blind** from its own face and stops at the middle of the plate. The plate is then 16 mm thick (8 mm of seat for each cage) instead of 10.
- **Rod seats:** each rod sits in a closed **V seat** (`rod_v_angle` 100°, `rod_play` 0.1), and an **M3 set screw** through a captive nut pushes it into the V (`rod_grub_seat_cut` in [`lib/rod_seats.scad`](../../lib/rod_seats.scad), as on the small lens plate). The screw lies in the plate plane, across the arm. The inner rods' screws enter from the sides (±X) and the outer rods' from the top and bottom, so on each arm the two nuts sit on opposite flanks and never meet. The plate is symmetric about X and Y.
- **Bore:** a clear bore with 0.5 mm chamfers, the size of the smaller optic of the two standards (Ø13.6 on 16 mm, Ø26.3 on 30 mm, Ø46 on 70 mm …; `bore_d` to override). Lenses and QM receptors stay in the plates of each cage.
- **Post mount** (`post_mount`): **none** by default, because the adapter hangs on the rods of both cages. `bottom` adds a rounded tab under the hub, as wide as the post, with a captive M4 nut 3.5 mm from its base face. The stud hole stops at the nut, so the M4 set screw bottoms on the wall behind it. `post_h` 0 puts the base face just below the lower arms.

| Pair | Outline | Thickness | Rods | Set screws |
|---|---|---|---|---|
| 16 ↔ 30 | 45.5 | 10 | through | M3 × 6 (inner, 16) / M3 × 4 (outer, 30) |
| 30 ↔ 50 | 65.5 | 10 | through | M3 × 5 / M3 × 4 |
| 30 ↔ 60 | 75.5 | 10 | through | M3 × 6 / M3 × 4 |
| 30 ↔ 70 | 85.5 | 10 | through | M3 × 6 / M3 × 4 |
| 50 ↔ 60, 60 ↔ 70 | 75.5, 85.5 | 16 | blind | M3 × 5 / M3 × 4 |

(The console prints the values for the chosen pair.)

## Hardware

- 8 × M3 set screw (flat or cup point; lengths in the console, M3 × 4 to × 8) + 8 × M3 nut.
- Post mount (`bottom` only): 1 × M4 nut + 1 × M4 set screw as the stud (length in the console, M4 × 10).

## Printing

Flat, **back face (`standard_a`) on the bed**, no supports, 0.16 layers, PETG-CF. The nut slots open on the front face, so the nuts drop in from the top. With blind rods, the `standard_a` nuts go in from the back face (the bed side).

## Customizer

- *Standards:* `standard_a` (back face) and `standard_b` (front face). Presets: `30 mm to 50 mm (EPI cage)`, `30 mm to 60 mm (LCP33)`, `30 mm to 70 mm`.
- *Bore:* `bore_d` (0 = from the standards), `bore_chamfer`.
- *Rod clamp:* `rod_play`, `rod_v_angle`, `rod_nut_clearance` (0.2, as on the small plate; lower it if the nuts are loose), `nut_wall`.
- *Post mount:* `post_mount`, `post_h`, `post_hole_d`, `post_nut_clearance`.
- *Outline:* `plate_t_set` (0 = 10 through / 16 blind), `hub_wall`, `arm_taper`, `fillet_r`, `edge_chamfer`.
- `part = assembly` shows ghost rods, the set screws and a ghost plate of each cage. `section` cuts it through the plane of two arms to show the seats, screws and nuts. `show_dims` adds the rod spacings, bore, outline and a note block to the preview (F5) only.

## Status

Not printed yet. To test: both rod patterns slide in by hand and lock without play, and two cages on the same adapter are coaxial (an alignment target at each end).
