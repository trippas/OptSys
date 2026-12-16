# Alignment target (30 mm)

*Part of [OptSys](../../README.md). Same series as the [small lens plates](lens_cage_plate_small.md), whose snap-in lower rods it borrows, and the [iris plate](iris_cage_plate.md).*

![Alignment target hanging on the two upper rods of a 30 mm cage: white crosshair and rings on a black body, Ø1 hole on the axis](../../docs/alignment_target.png)

A drop-in beam target for the 30 mm cage (Thorlabs VRC3CPT / CPA1 style). It **snaps onto two adjacent rods of an assembled cage**, anywhere along it and without taking the cage apart, and puts a **Ø1 hole and a crosshair on the cage axis**. Design note: [`docs/design/alignment_target.md`](../../docs/design/alignment_target.md).

Use: put two targets far apart along the cage and adjust the source (or a mirror) until the beam goes through both holes. Swapping a target end for end must leave the beam at the same place on it: that checks that the hole is centred.

## How it works

- **T shape:** a top bar 44 wide (as the plates) over the two upper rods, and a panel 23 wide hanging between them. With all four rods in place a plate that wraps them cannot get in, so the target hangs from two rods only. Any pair of adjacent rods works (the cage on its side or upside down).
- **Snap seats**, the same as the small lens plate's `lower_rods = snap` (printed and working; `rod_seat_snap2d` in [`lib/rod_seats.scad`](../../lib/rod_seats.scad)). A **V roof** over each rod (100°, apex up): the target's weight seats the rods in the V and centres it in X and Y. Below the rod a round seat closes to **lips 1.0 below the rod center** (mouth 5.55 on Ø6). A **relief slot** frees the outer jaw: it hangs from 9 above the rod and stays bent by `snap_grip` (0.15), squeezing the rod against the rigid inner lip on the panel's edge. Pushing down, the jaw opens 0.45 to let the rod in. No screws.
- **Hole:** `hole_d` (Ø1 by default, as Thorlabs CPA1; up to 5 as CPA2; 0 = none) runs 1.5 deep from the target face, then a 45° cone opens it toward the back face (capped at Ø19, then straight). It is a short hole, not a 6 mm tube.
- **Marks** (`marks`, on): a crosshair across the whole face and rings Ø5 / Ø10 / Ø20 (`rings`), inlaid flush in the target face in a second colour, 3 layers deep (0.48). Every line is `mark_w` 0.45 wide, a single extrusion line of a 0.4 nozzle (as the rotation stage scale). A larger hole leaves out the rings it would cut (the console says so). `marks` off: plain face, one colour, only the hole.
- **Thickness:** `target_t` (6 by default, 4 … 10). The snap force goes with it, about 5 N per rod at 6 (10 = the snap plate's feel). A thinner target rocks more on the rods along the axis.

## Hardware

None.

## Printing

Flat, **target face on the bed**, no supports, 0.16 layers.

- **Body** (`part = body`): PETG-CF or black PETG (PETG for the jaws, as on the snap plate; PLA is more brittle).
- **Marks** (`part = marks`): white PETG. Load body and marks as **one object with two parts** (they share the origin) and give the marks the second filament. Check in the slicer that the lines print as single lines, not as closed loops.
- One colour: `marks = false`, print the body only.

Ream the Ø1 hole with a 1 mm drill.

## Customizer

- *Target:* `hole_d`, `target_t`, `marks`, `rings`, `mark_w`, `mark_layers`, `panel_h` (panel bottom below the axis).
- *Snap seats:* `rod_play`, `rod_v_angle`, `seat_clearance`, `snap_grip`, `lip_h`, `lip_chamfer`, `jaw_w`, `flex_h`: the snap plate's values. If the snap is too hard, try `jaw_w` 1.8 or `flex_h` 11 before lowering `lip_h`.
- *Outline:* `corner_r`, `edge_chamfer`, `layer_h` (the inlay depth snaps to it).
- `show_dims`: outline, panel width, rod spacing and a note block in the preview (F5) only.

## Status

Not printed yet. To test: the snap and the hold while sliding by hand along the cage, the centring (swap end for end), the lines in the slicer and the hole after reaming.
