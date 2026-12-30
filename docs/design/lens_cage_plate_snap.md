# Design: snap-in lower rods for the small lens plate (`lens_cage_plate_small`, `lower_rods = snap`)

Status: **agreed with the owner (2026-12-12), implemented in `parts/cage_plates/lens_cage_plate_small.scad` (`lower_rods = snap`).** Found while implementing: the V above the rod center keeps the other seats' clearance (`rod_play` 0.2, flanks about 1.6 mm long; with `seat_clearance` alone they would be about 1 mm), the round seat below it `seat_clearance`, so there is a 0.05 mm step at the rod center line. A variant of [`lens_cage_plate_small`](lens_cage_plate_small.md), not a new part.

Print result (owner, 2026-12-15): works.

**Print result (owner, 2026-12-15): printed in PETG-CF (two rod bores on top, two snap seats below for quick coupling) and tested; works.**

The plate snaps **down onto the two lower rods** of a 30 mm cage from above, like the [cage post mount](cage_post_mount.md) turned upside down, and keeps the normal closed V seats with set screws for the two upper rods. Use: build a cage with only the two lower rods (held by normal plates or cage post mounts at the ends), drop in lens plates, slide them by hand to test a lens train quickly, and swap them without taking the cage apart. When the train is right, push the two upper rods through and tighten their set screws.

## After the first print (2026-12-12)

Printed with the values below: **very loose, no grip.** The STL matched the design (V flanks touching the rod, lips 0.05 radial away from it): the jaw had no preload, so nothing held the plate except its weight. Change: new `snap_grip` (default 0.15, radial): the outer (jaw) half of the round seat has radius `rod_d / 2 - snap_grip`, so the jaw stays bent by 0.15 and squeezes the rod horizontally against the inner half (still `seat_clearance`), ~8 N per rod. The mouth narrows to 5.55: the jaw opens 0.45 to let the rod in (~24 N, ~1.5 % strain). An assert stops `snap_d` above 0.6. The bullet below about "no preload" is replaced by this.

## Agreed decisions

- **Variant of `lens_cage_plate_small`:** new option `lower_rods` = `screw` (default, the plate as it is) | `snap`. The lens seat, retaining ring, upper rod clamp, post mount and plate size stay shared. With `screw`, the CSG of every existing preset must not change.
- **30 mm only.** `snap` with `16mm`: assert.
- **Upper rods:** closed V seat + M3 set screw through a captive nut on **both** upper rods, as on the plate today (0° or 45°). With `snap`, `rod_lock` does not apply: both upper rods are always locked and the lower ones never have screws.
- **Lower rods: V roof + snap lips, no screw.** Above the rod center the seat is the closed V seat of the other rods (`rod_seat_v_closed2d`, `rod_play`) turned upside down: V apex **up**, so the plate's weight seats the rods in the V and centers it in X and Y (the owner's V-seat rule holds: this plate locates the optic). Below the rod the seat is round with `seat_clearance`, and its lips close `lip_h` below the rod center; under the mouth a channel opens to the base face.
- **Snap values from the cage post mount:** `seat_clearance` 0.1 (diametral), `lip_h` 1.0 → mouth 5.76 on Ø6 (snap 0.24), `lip_chamfer` 0.4 (45° lead-in under the mouth). No test coupon: the owner takes them from the cage post mount.
- **A part that flexes (lesson 16), as on Thorlabs CP45 (owner's reference, 2026-12-12):** a plate has no split and hinge, so a **relief slot leaves each lower seat** on the outer side, between the lip and the outer V flank, and runs up beside the seat. The outer jaw (the strip between the slot and the side face, and the lip below) hangs from the slot top, well above the rod; the V stays whole in the rigid plate. The inner lip is rigid; the outer jaw takes the whole snap.
  - First version, replaced: a separate vertical slot beside the seat left a 1.2 mm lip hanging from the V roof itself. The review found its real lever was only ~4.5 mm (the plate is solid above the V apex): ~3–4 % strain and 40–150 N per rod. The jaw has no preload against the V: a jaw that pushed the rod diagonally into a V pointing at the axis would need its nose under the rod, which blocks a vertical entry; the plate's weight seats the rod in the V, as before.
- Single material, printed flat as the plate today. **PETG recommended** for the lips (PLA is more brittle and creeps).

## Geometry (30 mm: Ø6 rods at 30, plate 44, base at y = −22)

Lower rods at (±15, −15). Along X from a lower rod center outward:

| Feature | Rule | 30 mm |
|---|---|---|
| V roof | apex up, `rod_v_angle` 100°, the rod touches both flanks | apex at y = −11.08 |
| Round seat | circle Ø `rod_d + seat_clearance` under the V | Ø6.1 |
| Mouth | `lip_h` below the rod center, width 2·√(r² − lip_h²) | y = −16, 5.76 |
| Channel | 45° lead-in `lip_chamfer` under the mouth, then straight walls (half width mouth/2 + `lip_chamfer`) down to the base face, with a 0.5 flare at the base | 6.56 wide, y −16.4 … −22 |
| Relief slot | 0.8 wide: leaves the seat at 0.6 above the rod center (above the lip, below the outer V flank, whose contact is at +2.3), runs out to the vertical leg and up to `flex_h` above the rod center, round top | leg x = 19.0 … 19.8, top at y = −6 |
| Flexing jaw | vertical leg to the side face: `jaw_w`; below the slot it widens into the block that carries the lip | 2.2 |
| Rigid strip | seat to the vertical leg: carries the outer V flank | 0.9 at the leg (1.9 at 45°, plate 46) |

Cantilever estimate (Euler, E ≈ 2 GPa, T = 10): strip 2.2 thick and 8.4 long (slot top to the leg), then the rigid block down to the lip 1.6 below → 0.24 at the lip needs **~13 N per rod**, **~0.8 % strain** at the root. `jaw_w` and `flex_h` soften it (both scale strongly: thickness³, length²–³).

## Checks

- Base face below the lead-in: base_y ≤ mouth − `lip_chamfer` − 0.5 (`post_h` ≥ 16.9: never a limit, the post nut needs 21.3).
- The relief slot keeps `wall` (0.8) to the seat and to the ring thread.
- Mouth narrower than the rod (`lip_h` large enough that the snap is > 0), and not so narrow that it cannot open (`lip_h` < r − 0.5, as on the cage post mount).

## Output and echo

- Assembly: ghost rods as today; the lower rods sit in their V.
- Echo: mouth width and snap, relief slot, "lower rods snap in from above (no screws)"; set screws 2× (upper rods only).
- `show_dims`: one line in the note block ("Lower rods: snap, mouth 5.76 (0.24)").

## Customizer

In the **Rod clamp** group: `lower_rods` after `rod_lock`. New group **Snap seats (lower_rods = snap)** after it: `seat_clearance` 0.1, `lip_h` 1.0, `lip_chamfer` 0.4, `jaw_w` 2.2, `flex_h` 9.

## To test

Snap force on the rods (PETG), the hold along the rods while sliding by hand, centering against a normal plate (the upper rods must slide through every plate before the set screws are tightened), the jaw after several cycles. If the snap is too hard, try `jaw_w` 1.8 or `flex_h` 11 before lowering `lip_h`. Tested values become defaults.

## Checklist

`lens_cage_plate_small.scad` (+ preset "30 mm, snap lower rods" if the owner wants one), README `parts/cage_plates/lens_cage_plate_small.md`, image `docs/lens_cage_plate_snap.png`, row or mention in the root README parts table, CSG of the existing presets unchanged, `tools/check.sh` green.

## Shared seat (2026-12-16)

The 2D profile of the snap seat now lives in `lib/rod_seats.scad` (`rod_seat_snap2d`, with `rod_seat_snap()` for the mouth and channel widths); the [alignment target](alignment_target.md) is its second user. The plate's CSG did not change.
