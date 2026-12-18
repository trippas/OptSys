# Cross clamp

*Part of [OptSys](../../README.md).*

![Cross clamp holding a Ø6 rod across a Ø10 post, with its two thumbscrews](../../docs/cross_clamp.png)

A one-piece block that holds two rods or posts crossed at 90°, like Newport M-MCA-1: a Ø6 rod hung from a Ø10 post, two posts crossed, a rod across a rod. Instead of split bores it uses the OptSys rod grip: each bore is a closed **V seat** and an **M4 thumbscrew** through a captive nut pushes the rod or post into it. Design note: [`docs/design/cross_clamp.md`](../../docs/design/cross_clamp.md).

## How it works

![Section through both screws: the two V seats facing the web, the enclosed nuts](../../docs/cross_clamp_section.png)

- **Two through bores at 90°**, their axes offset so they cross without touching: bore A vertical (as printed), bore B horizontal.
- **Each bore's diameter from a dropdown** (`bore_a`, `bore_b`): `rod4` (Ø4, 16 mm cage), `rod6` (Ø6, 30 to 70 mm cages), `rod8` (Ø8, 100 mm cage), `post10` (Ø10, the owner's posts), `post12_7` (Ø12.7, metric posts). Default: Ø10 post in A, Ø6 rod in B.
- **Closed V seats** (`rod_v_angle` 100°, `rod_play` 0.15): the rod touches both flanks along the whole block, so the clamp cannot rock on it; the play is on the screw side.
- **Both screws push toward one web.** Screw A enters from one face and screw B from the opposite one, both along the line that joins the two axes, so both V apexes face the same 2 mm wall between the bores: one piece of material sets the 90°, and the knobs stand clear of both rods.
- **Nuts fully enclosed:** each M4 nut drops into a slot from the top face, with a solid wall (0.6) between it and its bore and **2** between it and the face it is pulled against (`nut_wall`: that wall carries the thumbscrew load).
- **Bore B has 0.2 more clearance above and below the rod** than around the rest of it: it is printed horizontal, where layer steps and the bridged arc close a round hole. The rod is located only by the two V flanks and the screw, so this does not move it.

Default (Ø10 × Ø6): axes 10.15 apart, block 16 × 30.2 × 16. The console gives the axis offset, the block size, the walls and the screw lengths for any pair (from 16 × 22.2 × 16 for Ø4 × Ø4 to 17 × 39.6 × 17 for Ø12.7 × Ø12.7).

## Hardware

- 2× M4 nut.
- 2× M4 [thumbscrew](../thumbscrews/README.md) (M4 cap, Ø16 × 9 preset): the shank must reach **at least 6.6 mm past the face** (the console gives it for each bore).
- Or 2× **M4 × 6 set screws**, flush with the faces, tightened with a hex key (the same holes).

## Printing

As placed: bore A vertical, the block on its bottom face, no supports, single material (PETG-CF). Bore A's V lies in the print plane and comes out exact: put the larger or the more critical bore in A. Bore B is horizontal with its V apex sideways: the upper flank is 40° from vertical and the arc above the rod bridges. The screw holes are horizontal and round; the nut slots open on the top face.

Assembly: drop the nuts into their slots, start the screws (or thumbscrews) a couple of turns, slide the rod or post through each bore and tighten.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, body), `section`, `show_dims` |
| Bores | `bore_a`, `bore_b` |
| Grip | `rod_play` 0.15, `rod_v_angle` 100, `web` 2, `rod_nut_clearance` 0.2, `nut_wall` 2 |
| Block | `clamp_len` (0 = automatic: 16, 17 with a Ø12.7 bore), `edge_chamfer` 0.5, `bore_chamfer` 0.5 |

## To test

Not printed yet. `rod_play` 0.15 is the value tested on Ø6 rods; check that the Ø10 post slides in by hand and locks without play. Check that the M4 nuts stay in their slots (`rod_nut_clearance`) and that the rod slides through the horizontal bore B (0.2 more clearance above and below).
