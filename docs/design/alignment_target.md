# Design: alignment target for the 30 mm cage (`alignment_target`)

Status: **agreed with the owner (2026-12-16), implemented in `parts/cage_plates/alignment_target.scad` (README `parts/cage_plates/alignment_target.md`), printed and working.** Read "Found while implementing" at the end.

**Print result (owner, 2026-12-18): works** (defaults, `target_t` 6).

A drop-in beam target for the 30 mm cage, like Thorlabs VRC3CPT (the owner's reference photo, 2026-12-16: a black T-shaped plate hanging on the two upper rods, white crosshair and rings) and CPA1 (Ø1 mm hole) / CPA2 (Ø5 mm hole): it goes into an assembled cage without taking it apart, puts a small hole and a crosshair on the cage axis, and comes out again. The usual procedure: two targets far apart along the cage; adjust the source (or a mirror) until the beam passes through both holes.

## Agreed decisions (owner, 2026-12-16)

- **Hangs on two adjacent rods**, snapped on from outside. With all four rods in place, a 44 mm plate that wraps the rods cannot get in (the rods of one side are in line), so the target clips onto the **two upper rods** from above, and its panel hangs down between them. The rods it hangs from don't matter: it goes on any pair of adjacent rods (the cage on its side, or upside down).
- **The snap seat of the small lens plate** ([`lens_cage_plate_snap`](lens_cage_plate_snap.md), printed and working), unchanged: V roof (`rod_v_angle` 100, apex up, the target's weight seats the rods in it and centers it in X and Y), round seat below with `seat_clearance` 0.1, lips `lip_h` 1.0 under the rod center, lead-in `lip_chamfer` 0.4, outer jaw `jaw_w` 2.2 hanging from a relief slot `flex_h` 9 above the rod center, `snap_grip` 0.15. The inner lip is the edge of the panel (rigid), the outer jaw takes the whole snap, as on the plate. No screws.
- **Second user of the snap seat:** its 2D profile moves to `lib/rod_seats.scad` (`rod_seat_snap2d`) and both parts use it. The CSG of every `lens_cage_plate_small` preset must not change.
- **Two versions, one part:** `marks` on (default): crosshair and rings inlaid in a second colour, **white lines on a black body** (white PETG in PETG-CF), flush in the target face, which prints on the bed. `marks` off: one colour, plain face, **only the hole**.
- **Centre hole:** `hole_d` 1.0 by default (Thorlabs CPA1), 0 = no hole, up to 5 (CPA2). A printed Ø1 comes out rough: ream it with a 1 mm drill.
- 30 mm only.

## Geometry (30 mm: Ø6 rods at 30)

Coordinates: optical axis +Z through the origin; upper rods at (±15, +15); the target face (marks) is the front face, at the highest Z.

| Feature | Rule | 30 mm |
|---|---|---|
| Outline | 44 wide like the plates, from the top bar down to the panel | x ±22, y −14 … +27 |
| Thickness | `target_t` | 6 |
| V roofs | as the snap plate, over the two upper rods | apex at y = 18.92 |
| Relief slot | 0.8 wide, from 0.6 above the rod center out to x = 19.0 … 19.8 and up to `flex_h` | top at y = 24 |
| Top bar | 3 above the slot top (see below) | top at y = 27 |
| Outer jaw | strip 19.8 … 22, then the block that carries the lip, down to 3 below the rod center | block bottom y = 12 |
| Channel | lead-in under the mouth, open downward | mouth 5.55: the jaw opens 0.45 (as on the plate, with `snap_grip`) |
| Panel | between the rods: half width 15 − 3 − 0.5 (passes 0.5 clear of the upper rods going down, and 0.5 clear of the lower rods) | x ±11.5, y −14 … |
| Centre hole | `hole_d` over 1.5 from the target face, then a 90° cone opening toward the back face, capped at Ø19 (1.5 inside the panel's chamfered edge; a straight bore from there to the back). A short hole, not a 6 mm tube; prints without overhang, target face on the bed | Ø1 → Ø10 at the back |

The jaw is the plate's (same strip, same slot), and the target is 6 thick instead of 10: the snap force scales with the thickness, so it is about 0.6 of the plate's (~5 N per rod with `snap_grip` 0.15). The plate's snap is the tested reference; the target needs no coupon.

## Marks (`marks` on)

- **Crosshair** across the whole face (as on the VRC3CPT): the horizontal line to 10.7 (the panel edge less 0.8), the vertical one from the panel bottom to the top bar, 0.8 inside the outline; **rings** Ø5, Ø10, Ø20 (`rings`).
- Every line `mark_w` 0.45 wide, a single extrusion line of a 0.4 nozzle, as on the rotation stage scale (at 0.8 the slicer made closed loops).
- Inlay **3 layers** deep (`mark_layers`, 0.48 at 0.16), flush in the target face, which prints on the bed. The hole cuts through the marks.
- Outputs `body` (black) and `marks` (white), placed in print orientation, sharing the origin so they load in the slicer as one object with two parts. Check: zero-volume intersection between the two STLs.

## Output and echo

- `part` = `assembly` (target on ghost rods, marks in white) | `body` | `marks` (`marks` off: a `Note:` that there is nothing to print).
- Echo: standard, outline and thickness, snap (mouth, how far the jaw opens, grip), hole, marks (rings, line width, depth); "no hardware".
- `show_dims`: outline, hole, rod spacing, and a note line with the snap.

## Print

Flat, target face on the bed, no supports; PETG-CF body (PETG recommended for the jaws, as on the snap plate), white PETG marks. Single colour: `marks` off.

## Open questions

- Rings Ø5 / Ø10 / Ø20: agreed (owner, 2026-12-16).
- Thickness: a parameter to test (owner): `target_t` 6 by default, 4 … 10 (a thinner target snaps more softly and rocks more on the rods along the axis; 10 = the snap plate's feel).
- Snap vs a Thorlabs VRC-style target (owner's question, 2026-12-16): the VRC3CPT hangs on the two upper rods the same way (owner's photo); the snap is kept, it only adds the grip.

## To test

The snap on the rods and the hold while sliding by hand along the cage; the hole centred on the axis (two targets swapped end for end must show the beam at the same place); the lines as single lines in the slicer; the Ø1 hole after reaming.

## Checklist

`parts/cage_plates/alignment_target.scad`, `rod_seat_snap2d` in `lib/rod_seats.scad` (snap plate CSG unchanged), README `parts/cage_plates/alignment_target.md`, image `docs/alignment_target.png`, row in the root README parts table (*Not printed yet*), CLAUDE.md pending ideas, `tools/check.sh` green, body ∩ marks empty.

## Found while implementing (2026-12-16)

- The snap seat's channel flares at its bottom on both sides (`rod_seat_snap2d` is symmetric there): cut from the whole outline, the flare notched the panel edge under each seat. The panel is added **after** the seats are cut: it stays `panel_gap` (0.5) inside the rods, so it never reaches a seat or a channel (assert). The top bar's lower edge on the inner side sits 0.02 above the end of the lead-in, so the inner lip keeps its 45° lead-in.
- A hole that covers the smaller rings leaves them out with a `Note:` (Ø5 hole: rings Ø10 / Ø20), instead of stopping.
- Checked: body ∩ marks has zero volume (STLs); body + marks volume = the sum of both. The `lens_cage_plate_small` CSG (defaults, both presets, `snap` at 0° and 45°) is unchanged by the move of its snap seat to `lib/` (apart from one level of grouping).
- Review (2026-12-16): with 2 above the relief slot top, the section between the slot's round end and the top face (2.0) was thinner than the jaw strip (2.2), so the jaw would bend there and not at its own root as on the tested plate (about 1.3 × the stress). The top bar is now **3** above the slot top: the target is 41 high (y −14 … +27).
- Review: at `target_t` 10 with `hole_d` 5 the uncapped cone (Ø22) broke out of the panel's chamfered edge at the back. It is now capped at Ø19.
