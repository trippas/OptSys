# Cross clamp

*Part of [OptSys](../../README.md).*

![Cross clamp holding a Ø6 rod across a Ø10 post](../../docs/cross_clamp.png)

Holds two rods or posts crossed at 90°: a Ø6 rod hung from a Ø10 post, two posts crossed, a rod across a rod. Two printed halves, each a split clamp for one of the bores, joined by a half lap with two screws. Design note: [`docs/design/cross_clamp.md`](../../docs/design/cross_clamp.md).

## How it works

![The two halves apart, with the lap screws](../../docs/cross_clamp_exploded.png)

- **Each half is a split clamp.** An M3 screw beyond the bore closes the slit, and the jaws push the rod into a closed **V seat** (`rod_v_angle` 100°, `rod_play()` 0.15) on the side of the center.
- **Two halves so that both print well:** each bore is vertical on the plate, so it comes out exact and its jaws bend within the layers instead of pulling them apart.
- **The half lap sets the 90°.** Two M3 screws press the flat faces of the lap together; nothing else touches (0.2 of gap at both ends).
- **Relief slit** behind bore B, at the height of the lap: the lap lies behind both jaws there and would make them too stiff to close.
- **Any half A fits any half B:** the lap is the same for every diameter. Print one half per diameter and combine them.
- **Each bore's diameter from a dropdown** (`bore_a`, `bore_b`): `rod4` (Ø4, 16 mm cage), `rod6` (Ø6, 30 to 70 mm cages), `rod8` (Ø8, 100 mm cage), `post10` (Ø10, the owner's posts), `post12_7` (Ø12.7, metric posts). A Ø4 rod goes in A: the jaws of half B are very stiff for it.

Default (Ø10 × Ø6): 42.1 long, axes 20.15 apart, half A 19 × 17, half B 17 × 17. A half is 17 wide up to Ø8, 19 for Ø10 and 22 for Ø12.7. The console gives the sizes and the screws for any pair.

## Hardware

- 4× M3 nut.
- 2× M3 × 12 cap screw (ISO 4762) for the lap.
- 2× M3 × 12 cap screw for the clamps (M3 × 14 for a Ø12.7 bore).

## Printing

`part` = `plate` gives both halves as they print: bores vertical, half B with its lap on the bed. No supports, single material (PETG-CF). The nut slots of the clamp screws open on the top face.

Assembly: put the two lap nuts in the hexagonal pockets of half A, join the halves and tighten the lap screws from half B. Drop the clamp nuts into their slots, start the clamp screws, slide in the rods and tighten gradually, only until they hold.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, exploded, plate, half_a, half_b), `show_dims` |
| Bores | `bore_a`, `bore_b` |
| Clamp | `rod_v_angle` 100, `slit_w` 1.5, `jaw_t` 4.4, `web` 2 |
| Block | `edge_chamfer` 0.2, `bore_chamfer` 0.5 |
| Quality | `layer_h` 0.16, `$fn`, `chamfer_steps` |

## To test

Not printed yet. Check that the jaws close and hold the rod with the M3 tightened by hand, that the lap does not turn under load, and that the Ø10 post slides in by hand (`rod_play()` 0.15 was tested on Ø6 rods).
