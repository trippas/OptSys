# Iris diaphragm cage plate (30 mm)

*Part of [OptSys](../../README.md). Same series as the [small lens plates](lens_cage_plate_small.md), the [XY centering plate](xy_cage_plate.md) and the [cage post mount](../cage_mounts/README.md).*

![30 mm iris plate on ghost rods, leaves half closed, lever at the top](../../docs/iris_cage_plate.png)

An adjustable iris in a 30 mm cage plate (Thorlabs CP20S style): clear aperture **Ø18 fully open, Ø1.5 at the closing stop**, **10 printed leaves**, set by a **lever on the top edge**. Design note: [`docs/design/iris_cage_plate.md`](../../docs/design/iris_cage_plate.md). The leaf geometry is checked by [`tools/iris_check.py`](../../tools/iris_check.py) (no light leak over the whole travel, roundness 0.955 or better, at most 5 leaves stacked). **Print the [iris test coupon](../test_coupons/README.md#iris-leaf-and-pin-test-iris_testscad) first.**

![Exploded: plate, rotor with the lever, stator with its tab, the ten leaves, retaining ring](../../docs/iris_cage_plate_exploded.png)

## How it works

- **Leaves:** ten annular sectors of 88°, 0.48 thick, each with two Ø2 pins on its back face. The **pivot pin** (1.08 long) turns in a hole of the **stator**; the **drive pin** (2.64 long) passes through a window of the stator into a **slot of the rotor**. The leaves overlap in a closed spiral staircase (each tip over the roots of the next two), so a root is always the lowest layer where it is: that is why both pins go back.
- **Rotor:** the rearmost ring (2.4 thick), with one blind slot per leaf, open toward the front, and the **lever arm**. Turning it 22° turns the leaves 40.3°: from Ø18 to Ø1.5. Closing turns it counterclockwise seen from the front: **the lever moves to the left**.
- **Stops:** the arm runs in a **notch in the top wall**, between the upper rods; the two side faces of the notch stop it fully open and at `d_min`. The knob (Ø6, along Z, 0.5 above the top face) stays inside the plate's thickness.
- **Stator:** a fixed ring (1.28 thick) on a shoulder above the rotor, with ten pivot holes and ten windows, no chamfers. It stands one layer (0.16) above the plate ledge around it. Its **tab** fills the notch above the arm, out to the top face: it keeps the stator from turning and closes the notch above the arm.
- **Retaining ring:** M34 × 1.5, screwed down onto the stator rim (r 14.78 to 15.9): it clamps the stator, never the leaves, the rotor or the plate. The rotor turns free between the plate floor and the stator (0.16), the leaves have a 2.72 gap (5 × 0.48 + 0.3, up to whole layers). Spanner slots on its front face.
- **Layers:** the stack lands on `layer_h` (0.16): floor 1.6, rotor 2.4, gap 0.16, stator 1.28, leaves 2.72, ring wall 1.44; the ring's front face is 0.4 below the plate's.
- **Rods:** closed 100° V seats with `rod_play` 0.15, M3 set screws through captive nuts from the side faces, as on the small plates.
- **Post:** captive M4 nut 3.5 from the base, the axis 24 above the base (the nut keeps 1.5 to the ring thread). Plate 44 × 46 × 10.

The console gives every size and wall. `part = assembly` shows everything at `aperture` (0 open, 1 at the stop); `section` cuts it through the axis.

## Hardware

- 4× **M3 × 4** set screw (flat or cup point) + 4× M3 nut (rods).
- 1× M4 nut and an **M4 × 10** set screw as the post stud (it bottoms on the wall behind the nut).

No other hardware: the pins are printed on the leaves.

## Printing

Single material, black or PETG-CF, 0.16 layers.

- **Plate** (`part = plate`): back face on the bed.
- **Rotor** (`rotor`): back face on the bed, slots and knob up.
- **Stator** (`stator`): flat.
- **Leaves** (`leaves`: all ten, or `leaf`): front face on the bed, pins up; first layer slow. Take them off the bed gently (the pins).
- **Ring** (`ring`): front face on the bed, thread up.

## Assembly

1. Nuts into their slots from the front face; start the set screws.
2. **Rotor** into its pocket, the arm through the notch, at the open stop (lever to the right, seen from the front).
3. **Stator** on its shoulder, the tab down the notch above the arm.
4. **Leaves** one by one, going **clockwise** seen from the front: pivot pin in its hole, drive pin through its window into its slot, each new leaf's tip over the roots of the two placed before it. The last two go under the tips of the first two: lift those tips with a pick.
5. **Ring** screwed down onto the stator with a spanner (or two pins in the slots).

Move the lever through its range before screwing the ring fully down: every leaf should turn.

## Parameters

- **Iris:** `d_min` (the closing stop), `leaf_t` (the gap follows).
- **Pins and fits:** `pin_d`, `pin_clearance` (0.15 until the coupon says otherwise), rotor / stator / tab clearances.
- **Lever:** `knob_d`, `knob_r`, `arm_w`.
- **Retaining ring:** thread diameter and pitch, clearances, spanner slots.
- **Rod clamp**, **Post mount**, **Plate**: as the small plates.
- **Leaf geometry:** `leaves`, `leaf_span`, `pivot_r`, `pivot_boss`, `leaf_outer_r`, `drive_r`, `drive_angle`, `lever_travel`, `edge_margin`, `leaf_stack`. Change them only together with `tools/iris_check.py` (same names, same defaults): the part checks the walls (rotor slots, stator windows, pins in the leaf), the script checks light leaks, roundness and the stack.

## To test

From the coupon: `pin_clearance` (pivot holes, windows and slots) and `leaf_t`. Then on the iris: the lever's friction (no lock: the stack holds it), the leaf tips flexing near the stop, light through the arm's opening in the top face (it reaches the 0.16 gap between rotor and stator, black and about 6 mm long). Thin walls to watch: 0.55 between the stator windows and the bore, and at the inner ends of the rotor slots. The rotor and stator bores are Ø18 with 0.1 radial clearance in their pockets: off centre they can clip the edge of the Ø18 by up to 0.1, fully open only.
