# Rotation stage

*Part of [OptSys](../../README.md).*

Also in this folder: the [kinematic platform](kinematic_platform.md), a tip/tilt platform on a post (M6 and M4 captive nuts on top).

![Rotation stage: base with the fine screw tower, table with the white scale, collar with the clutch knob and the tangent arm](../../docs/rotation_stage.png)

A small manual rotation stage for the breadboard, to turn a prism or a diffraction grating about a vertical axis. A post, a post holder or another part goes on top. Modelled on the OptoSigma KSP-406FP (a Ø40 brass table: 360° by hand, a clutch, then ±5° fine with a screw); this one has a Ø50 table, set by the Ø42 thrust bearing, and stands 39 high. Design note: [`docs/design/rotation_stage.md`](../../docs/design/rotation_stage.md).

## How it works

- **Bearings:**
  - **Height and tilt:** an **AXK2542 needle thrust cage between two AS2542 washers** (25 × 42 × 2 + 2 × 1). The washers sit in 0.8 recesses in the base top and the table bottom; steel rolls on steel and nothing printed slides. The flatness of the two printed seats sets the wobble.
  - **Centre:** a **608ZZ** inside the thrust bearing's bore, at the same height. Its outer ring is pressed into the base from below, up to a shoulder; the table's printed Ø8 hub runs in its inner ring.
  - A collar of the base around the 608 rises inside the thrust bearing and centres the lower washer and the cage; a boss of the table centres the upper washer.
- **Preload:** an M3 cap screw from below goes up through the hub into a captive nut in the table. A compression spring between its head (on an M3 washer, OD 7: the spring's bore is about the head's diameter) and the 608's inner ring (through an M5 washer, OD 10) pushes the inner ring up. The hub stops 1 above the inner ring bottom, so the washer never touches it. The force goes through the balls to the outer ring and its shoulder, so the screw pulls the table onto the thrust bearing. The spring sets the force: 30 N by default, ≈ 9.5 N per turn of the screw. The table turns almost freely; the clutch holds it.
- **Clutch, lock and fine drive:**
  - A **split collar** around the table carries a **tangent arm**. A knob on an M3 screw across the slit clamps the collar to the table.
  - **Collar loose:** the table turns 360° by hand; read the angle on the scale against the index on the tower.
  - **Collar clamped:** an extension spring pulls the arm onto the **fine screw** in a tower of the base: that locks the table. Turning the screw turns the table ±5°, **0.84° per turn** (M3 × 0.5 at a 34 mm lever).
  - The fine screw runs in **two captive nuts 6 apart**: as on the [compact kinematic mount](../mirror_mounts/mirror_mount_kinematic.md), turn nut 2 by 60° (or flip it) to set the friction and take out the play. Its flat tip pushes a **3/16 in steel ball** glued in a pocket in the arm. The **tower rises to the table top**: the two nuts slide in from its outer face (corner first, flats on top and bottom), the spring runs from a pin in the arm (2.5 of wall around its channel) into a tunnel in the tower to a pin between the two nuts, and the index sits on its top, next to the scale. Plan outlines have their inside corners rounded (r 3) for the print.
- **Top:** a **captive M6 nut** in the centre (an M6 stud for a post or a post holder bottoms on the wall under the nut). The nuts go in from the table's side, corner first: they stop centred on their holes. The preload nut bears on a bridged roof, printed with two bridging layers.
- **Scale:** marks every 5° (longer every 10°), 0.45 wide (`mark_w`: one extrusion line, so the slicer prints a single line instead of a closed loop), numbers every 30° in single-line digits (strokes `mark_w` wide with 0.6 of body between them, so they print as lines too), inlaid 3 layers deep in the table top in a second colour, 0 at the index. The index is a triangle inlaid in the tower top.
- **Breadboard:** a square base (67.9, the console prints it) with a 15 high plinth under the knobs and 2 counterbored M6 slots on its diagonal, 50 apart on the 25 mm grid, ±1 mm of travel, 8 of floor under the heads, M6 × 16 cap screws. The fourth corner is the fine screw tower's.

The console prints the height (38.95 with the defaults), the fine drive and the hardware with lengths.

## Hardware

| Item | Qty | Note |
|---|---|---|
| 608ZZ | 1 | pressed into the base from below |
| AXK2542 + 2 × AS2542 | 1 | needle thrust bearing |
| M3 × 25 cap screw | 1 | preload, from below |
| M3 washer (DIN 125, OD 7 × 0.5) | 1 | under the preload screw head |
| Compression spring OD ≤ 10, wire 1 | 1 | 8.5 long, 18 N/mm (the owner's 20 mm spring, OD 7.5, cut down; printed and working); with another spring, measure its rate and set `spring_free_l` and `spring_k` |
| M5 washer (OD 10 × 1) | 1 | between the spring and the 608's inner ring |
| M3 × 25 cap screw in a `thumbscrew` knob | 1 | fine screw |
| M3 × 20 cap screw in a `thumbscrew` knob | 1 | clutch |
| M3 nut | 4 | preload, 2 fine, clutch |
| M6 nut | 1 | top centre |
| 3/16 in steel ball | 1 | glued in the arm |
| Extension spring Ø5 | 1 | pins 16.5 apart: cut it shorter by the preload, ≈ 8 (the console prints it) |
| Steel pins Ø1.5 | 2 | 9.6 (arm) and 13 (tower) long, wire or nails, in blind holes from the top, through the spring's end coils |
| M6 × 16 cap screw | 2 | breadboard |

## Printing

PETG, 0.16 layers.

| Part | Orientation | Notes |
|---|---|---|
| `base` | upright, bottom on the bed | The 608 bore opens on the bed; the shoulder over it starts with two bridging layers. Use ironing for the washer seat (top surface). |
| `base_index` | with `base` | Second colour: the index triangle on the tower top. |
| `table` | top face on the bed | The scale and the M6 hole on the bed; the hub points up. Use ironing for the washer seat. |
| `table_scale` | with `table` | Second colour (white), the first 3 layers. Optional: with `scale_marks` off the table top is plain (no marks or numbers) and the table prints in one colour. |
| `collar` | flat | |

Load the body and its inlay as one object with two parts in the slicer and give the inlay the second filament.

## Assembly

1. Press the 608 into the base from below, up to the shoulder.
2. Put the M3 and M6 nuts into the table from the side. Slide the collar over the table.
3. Lay a washer, the needle cage and the second washer on the base; put the table on, its hub into the 608.
4. From below: the M3 × 25 with its washer, the spring and the M5 washer, into the hub. Tighten until the spring is compressed by about `preload / spring_k` (1.7 with the defaults): ≈ 3 turns after it touches.

The M6 stud for a post goes 7.7 into the table (top face to the wall under the nut) plus the post's thread depth.
5. Fine screw: the two nuts into the tower from its outer face, the screw through them, nut 2 turned by 60° for the friction. Ball glued in the arm. Spring on its two pins.
6. Clutch screw and nut; screw the base to the breadboard.

## Coupon

![Coupon: four 608 seats and four Ø8 hubs](../../docs/rotation_stage_coupon.png)

`part = coupon`: four 608 seats (`bore_play` 0 / 0.05 / 0.1 / 0.15, shoulder on the bed) and four hubs (`hub_play` the same). Tested (owner, PETG, 0.16, 2026-12-13): **0.1 for both**, now the defaults.

## Customizer

Output (`part`, `section`, `show_dims`), Bearings (`bore_play`, `hub_play`), Preload spring (`spring_free_l`, `spring_k`, `spring_od`, `preload`), Fine drive (`arm_r`, `fine_range`, `nut_pitches`, `knob_l`, pins and spring), Table and scale (`table_d`, `scale_step`, `scale_layers`, `mark_w`, `scale_marks`), Collar, Breadboard (`hole_r`, `hole_slot`, `floor_t`), Fine geometry, Quality (`layer_h`).
