# Focus cage plate (30 mm)

*Part of [OptSys](../../README.md). Same series as the [XY centering plate](xy_cage_plate.md) and the [small lens plates](lens_cage_plate_small.md).*

![30 mm focus plate on ghost rods: carrier with the RMS thread and its tongue, the differential screw at the top, a PTFE tube and the flexure on the right](../../docs/focus_cage_plate.png)

A 30 mm cage plate whose center, a carrier with an **RMS thread**, moves **±1 mm along the optical axis**: the fine focus of a microscope objective (Thorlabs SM1Z: ±1 mm). First use: the objective of a **spatial filter**, the pinhole on an [XY centering plate](xy_cage_plate.md) further along the rods. Coarse focus: slide the plate on the rods. Design note: [`docs/design/focus_cage_plate.md`](../../docs/design/focus_cage_plate.md).

## How it works

- **Guide:** two **Ø4 PTFE tubes** (Bowden tube) parallel to the axis at x = ±15, each pinched between a 90° V in the carrier and a V in the plate, as the two rows of a crossed-roller stage. The tubes ride in grooves in the carrier (closed at both ends) and slide on the plate V's. The two tubes locate the carrier in X, Y and every rotation; only Z is free.
- **Preload:** the left plate V is fixed. The right one is on a **block carried by two flexure blades** (0.8 × 7.2), with a 0.8 slot behind it (wide enough that elephant foot does not close it); an **M3 set screw** through a captive nut in the bulge on the right face pushes the block against its tube. The block is drawn 0.15 clear of the tube (`flexure_gap`), so the carrier goes in freely; tighten the screw until the carrier has no play, then about 1/8 turn more. The screw also takes up print tolerances and PTFE creep: retighten it if play comes back.
- **Differential screw:** a steel **M6 × 1** screw runs in a captive M6 nut in the plate boss; its front end is turned down and threaded **M4 × 0.7** into an M4 nut in the carrier tongue. Per turn the screw moves 1.0 in the plate and the carrier 0.7 back along the screw: **0.30 mm per turn** (0.83 µm per degree), 6.7 turns end to end.
- **Backlash:** a **compression spring around the screw** (Ø8 × 10, between the plate wall in front of the M6 nut and a counterbore in the tongue) pushes the carrier forward all the time, so both threads stay on the same flanks.
- **Floating nut:** the M4 nut has 0.4 of play sideways and upward in its slot, so the screw does not bind if the two nuts are not exactly coaxial; the spring keeps it pressed on the back face of its slot, without axial play. It sits on the slot floor (no play downward): the floor is what stops it turning with the screw (a real ISO 4032 nut reaches 0.27 below it), and the differential depends on that. The M6 screw runs in Ø6.2 guide holes in the walls either side of its nut, which keeps the screw axis, so both floors work.
- **Objective:** the RMS thread runs through the whole carrier (21.2 long), the objective shoulder seats on the carrier front face (2.2 in front of the plate, ±1). `thread_clearance` 0.15 radial and `thread_z_clearance` 0.2 axial as the OPM32 RMS preset, 0.5 entry chamfers.
- **Knob at the back:** the screw head sits 0.6 to 7.3 behind the back face over the travel. A knob that reaches in front of the head underside (the `thumbscrew` in hex head mode: about 6.4 on M6) needs `knob_front` **before you turn the screw**: it lengthens the M6 part (6.4 → keep 22.5 of M6, M6 × 35), otherwise the knob hits the plate and eats the forward travel. an RMS objective has its thread at the back and its body in front, so the knob does not reach it. The M4 tip ends up to 4.2 in front of the carrier tongue.
- **Rods:** V seats with M3 set screws through captive nuts from the side faces (all four rods), as on the small plates. **Post:** captive M4 nut 3.5 from the base, the axis 22 above the base (`post_h`, smallest 19.2, so the Thorlabs 20.32 fits).

The console gives every size, the screw lengths, the spring compression range and the lengths of the M6 screw to keep and to turn. `part = assembly` shows the plate, the carrier at `show_z`, the tubes, the screw and its nuts, the spring and a ghost objective; `section` cuts it through the screw (x = 0) or through the tubes (y = 0).

## Hardware

For the defaults:

- 1× **M6 × 30** screw, hex or cap head, **fully threaded**: keep **16 mm of M6** under the head, turn the next **12 mm down to Ø4 and thread it M4 × 0.7** with a die (cut the rest). 1× M6 nut, 1× M4 nut. A knob on the head: [`thumbscrew`](../thumbscrews/README.md) in hex head mode, with `knob_front` set first (see above). Finish the M4 thread with the die reversed, so the full thread reaches the step.
- 1× compression spring **Ø8 × 10** (inner diameter at least 6.2, to clear the M6 thread): measure yours and set `spring_od`, `spring_wire`, `spring_free_l`.
- 2× **Ø4 PTFE tube**, cut **16 mm**.
- 1× **M3 × 4** set screw + M3 nut (preload).
- 4× **M3 × 4** set screw + 4× M3 nut (rods).
- 1× M4 nut and an M4 × 10 set screw as the post stud (it bottoms on the wall behind the nut).

## Printing and assembly

Single material. PETG preferred: the flexure blades bend about 1.2 % when the preload screw closes the gap (a one-time, static bend: the screw holds the block, so creep does not matter).

- **Plate** (`part = plate`): back face on the bed. The V grooves, the flexure blades and the tube channels are vertical walls; the rod and preload nut slots open on the front face (the top); the M6 nut slot opens on the top of the boss and its roof (the face the nut bears on) is an 11.7 mm bridge on a layer (`layer_h`, 0.16), with the two bridging layers of the Ø6.2 guide hole: layer 1 leaves a strip as wide as the hole, layer 2 a square.
- **Carrier** (`part = carrier`): **front face on the bed**, so the tongue stands on the bed with the rest and the RMS thread is vertical. The tube grooves close with a 45° roof at the back end (the top), no supports; the M4 nut slot roof (the face the nut bears on) is a 9 mm bridge on a layer, with the two bridging layers of the screw hole, as in the plate.

Assembly:

1. Drop the M3 nuts (rods, preload), the M4 post nut and the M6 nut into their slots. Back the preload screw out.
2. Put the M4 nut in the tongue slot (from the top of the tongue), the spring in the tongue counterbore and the two tubes in the carrier grooves.
3. Slide the carrier into the plate from the front, tongue in the boss slot.
4. Screw the M6 screw in from the back through the M6 nut; push the carrier back against the spring until the M4 tip catches the M4 nut, and keep turning.
5. Tighten the preload screw until the carrier has no play and still slides smoothly.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, plate, carrier), `show_z` (carrier position in the assembly), `section` (none, screw, tubes), `show_dims` |
| Standard | `standard` (30 mm) |
| Travel | `travel` 1 |
| Objective thread | `thread_clearance` 0.15, `thread_z_clearance` 0.2, `thread_chamfer` 0.5 |
| Guide | `tube_d` 4, `tube_x` 15, `flexure_gap` 0.15, `flex_t` 0.8 |
| Drive screw and spring | `nut_float` 0.4, `spring_od` 8, `spring_wire` 0.8, `spring_free_l` 10, `spring_preload` 3 |
| Post mount | `post_h` 22, `post_nut_depth` 3.5, `post_hole_d`, `post_nut_clearance` |
| Rods | `rod_play` 0.15, `rod_v_angle` 100, `rod_nut_clearance` 0.2 |
| Plate | `plate_t` 20 (the guide length), `corner_r`, `edge_chamfer` |

The asserts check the carrier wall between the tube V's and the RMS thread (1.94 with the defaults), the M6 nut to the carrier pocket (1.67), the flexure blades to the rod seats (1.28) and its slot to the side face (1.92), the post nut, the spring (its inner diameter clears the M6 thread, it pushes over the whole travel, the tongue never reaches the M6 wall, it is not compressed solid) and that the screw step (M6 to M4) stays out of the M6 nut and of the tongue over the travel (1.17 of margin each way). More travel needs a longer spring: ±2 needs `spring_free_l` ≈ 13.5.

Checked in CAD: plate ∩ carrier empty at −1, 0 and +1; a tube 0.04 larger touches both carrier V's and the fixed plate V and not the flexure V (0.15 clear); 0.04 smaller touches nothing.

## Limits and to test

- **RMS thread:** not printed yet: print [`thread_ring_test`](../test_coupons/README.md) with its RMS preset first and carry the clearance that works over.
- **Preload and smoothness:** the first thing to try on the print: how far the preload screw goes before the carrier binds, and whether it slides without stick-slip at small steps.
- **Spring:** not measured yet. Its inner diameter should be at least 6.5 (6.4 with the defaults leaves the M6 thread only 0.2: it may rub and wind the spring); measure its solid length and its force at 4 mm (≈ 2 N/mm × 4 for 0.8 wire on Ø8): it must beat the tube friction, which grows with the preload. The asserts keep the compression ≤ 40 % of the free length.
- **Flexure strain:** 1.17 % at 0.25 mm of block travel, above the ≈ 0.7 % the design note aimed at; accepted because the screw holds the block (the strain is static and creep only relaxes the blade). `flex_t` cannot go under 0.8 (two extrusion lines).
- **The differential screw:** the M6 and M4 threads must be cut on the same axis (turn the M4 part between centers or in a collet holding the M6 thread).
- Only the 30 mm standard. Not printed yet.
