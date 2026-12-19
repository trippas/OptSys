# Design: slot filter holder (`filter_holder_slot`)

Status: **agreed with the owner (2026-12-08), not implemented.** Numbers marked "≈" are estimates to confirm in CAD.

A holder for **square dichroic filters**, 0.5 to 1.8 mm thick, cut by the owner to several sizes. It grips the filter by its **lower edge** in a slot, like a single-slot plate holder, and holds it centered on the optical axis, perpendicular to it. It mounts on the **two lower rods** of any OptSys cage with the clamp of the [cage post mount](cage_post_mount.md), and has the same M4 post screw from above, so it also goes straight onto a post, with or without a cage.

## Agreed decisions

- **Shared clamp.** The rod grip is the cage post mount's: round split seats that snap onto the rods, an M4 (M3 on 16 mm) pull screw per rod and a captive nut in the body. It works for every standard in `OPTSYS_CAGES` and puts the axis at the same height above the base as the cage post mount. This extends the round-seat exception to this part: like the cage post mount, it holds by the rods and does not locate the cage.
- **Post screw like the cage post mount:** M4 cap screw from above, oval counterbored slot (±2 along X), floor `post_floor` 4 under the head, straight into the post's M4 tapped top.
- **Fixed reference wall in front.** The filter is pressed against it, so its front face sits at a known Z whatever its thickness.
- **L pusher, M3 thumbscrew.** An M3 screw with the `M3 cap, Ø12` knob from [`parts/thumbscrews`](../../parts/thumbscrews/README.md), entering from the back, below the floor, pushes the foot of a printed L; the L's tongue rises through the floor into the slot and presses the filter against the reference wall. The knob stays in the shadow of the block, so the holder covers no more of the filter than the grip. The owner chose this over a straight Ø6 pusher on the screw axis, which is simpler but lets the Ø12 knob cover the filter up to 7 mm from its edge (the grip is 4).
- **Square filters, one size per print:** `filter_w`. The floor sits at y = −`filter_w`/2, so the filter is centered on the axis. A smaller cut also fits but sits low by half the difference.
- Captive nuts, single material, chamfered edges, as on the other parts.

## Geometry

Same coordinates as the plates and the cage post mount: optical axis = Z through the origin, front view in XY, lower rods at `(±s/2, −s/2)`. Along Z, from the back face to the front face: back wall (thumbscrew nut and pusher channel), slot, reference wall (post screw).

### Slot and grip

| Feature | Rule | Default |
|---|---|---|
| Floor | y = −`filter_w`/2 | |
| Grip | slot depth above the floor = `grip` | 4 |
| Slot width (Z) | `tongue_t` + `filter_t_max` + `slot_clearance` | 1.5 + 1.8 + 0.4 = 3.7 |
| Pocket length (X) | `filter_w` + 2·`pocket_clearance`, **closed at both ends** by cheeks of `cheek_w` | clearance 0.3, cheek 2 |
| Clear aperture | the filter minus the grip: square from y = −`filter_w`/2 + `grip` up | echo it, and the largest centered circle (r = `filter_w`/2 − `grip`) |

The pocket is closed at its ends so it prints (see Printing): the filter cannot be wider than the pocket. The cheeks only exist above the floor, where the filter is already above the rods.

### Size limit in a cage

The filter must pass above the lower rods: floor ≥ rod top + 0.5, i.e. `filter_w` ≤ s − d − 1. Below the floor only the narrow column goes down between the rods. `assert` it, saying which `filter_w` fits.

| Standard | Largest `filter_w` |
|---|---|
| 16 mm | 11 |
| 30 mm | 23 |
| OptSys 50 | 43 |
| 60 mm | 53 |
| OptSys 70 | 63 |
| OptSys 100 | 76 |

Clear circle with the 4 mm grip and the largest filter: Ø15 on 30 mm, Ø35 on 50.

### L pusher

- **Foot:** slides along Z in a rectangular channel under the floor, `foot_l` ≈ 7 long (the guide that keeps the L from tilting: it is pushed at the foot and presses at the top of the tongue), ≈ 5 tall, ≈ 8 wide in X. Floor ≥ 1 above the channel.
- **Tongue:** `tongue_t` 1.5 thick, ≈ 8 wide, rising from the front end of the foot through a slit in the floor up to the top of the grip. Flat face on the filter over the whole grip band.
- **Travel:** from the thinnest filter (0.5) to the tongue touching the back of the slot. The channel stops the foot before the tongue hits the reference wall with no filter in.
- **Slit in the floor:** only as wide in X as the tongue + clearance. Across it the filter rests on the floor on both sides; in Z it covers the tongue's whole travel, so a 0.5 filter rests on a 0.5 strip in front of the slit and, beside the slit, on the full floor.
- **Loading:** the channel opens on one side face of the column (a tunnel along X); put the L in before mounting the holder, then the screw. With the screw backed off, the L can be pulled back to open the slot.
- Printed separately, **lying on its side** (the L profile on the bed), so the corner between foot and tongue is printed in-plane.

### Thumbscrew

- M3, axis along Z at x = 0, y ≈ floor − 3.5 (the middle of the foot), entering from the back face.
- **Captive M3 nut** in the back wall, 3.5 from the back face, its slot open on the column's top face (behind the slot), so the nut reacts against solid wall when the screw pushes forward.
- Knob `M3 cap, Ø12` (Ø12 × 7): its top stays at ≈ floor + 2.5, below the top of the grip. Echo the shank needed outside the knob (back wall to the foot + travel); its console gives the screw length.

### Post screw

- In the **reference wall**, at x = 0: the wall is thick enough for the oval counterbore (Ø8 + 2·`post_slot_travel` along X, ≥ 1.2 of wall front and back) → ≈ 10.5.
- The counterbore opens on the top of the reference wall, in front of the filter, and goes down to `post_floor` above the base (M4 × 10, as on the cage post mount). Hex key from above, in front of the filter, as with the cage post mount inside a cage.
- It cannot go under the slot: the head (Ø7) does not pass a 3.7 slot, and at x = 0 behind the slot it would cross the thumbscrew.

### Body and length

- Below the floor: the cage post mount's profile (seats, splits, jaws, clamp screws, base), with the concave top replaced by the column. Base and axis height as on the cage post mount, deeper only if the pusher channel or the post counterbore needs it (echo the axis height).
- **Length along Z** ≈ back wall 8 + slot 3.7 + reference wall 10.5 ≈ 22 on 30 mm (the cage post mount is 12). Clamp screws and their nuts move to where they clear the post counterbore and the pusher channel: check in CAD, as for 16 mm on the cage post mount.
- Knob and post bore on 30 mm with `filter_w` 23: floor y = −11.5, channel ≈ y −17.5…−12.5 at |x| ≤ 4.5, knob ≈ y −21…−9 behind the back face; clamp nuts at x ≈ 9.5–12.9, y ≈ −21.5. Check the walls in CAD.

### Without a cage

`mount` = `cage` (default) | `post`. With `post`, no seats, jaws or clamp screws: the column on a flat base, the same post screw, no filter size limit. Base under the channel with ≥ 4 of floor for the post screw; echo the axis height.

## Shared code

The cage post mount's clamp is in `lib/rod_seats.scad` since the cage bridge (2026-12-19): `split_clamp` (geometry: seats, lips, split, jaws, clamp screw, nut slot, base rule) and `split_clamp_profile2d` (the 2D profile). The screw, counterbore and nut cuts stay in each part (`hardware_cuts` in the cage post mount, `side_cuts` in the cage bridge). If this part moves more of the clamp into the library, **compare the cage post mount's CSG before and after** for every preset (`show_dims = false`): it must be identical.

## Parameters (Customizer groups, by use)

- **Output:** `part` = `holder` | `pusher` | `assembly` (ghost rods, filter, post, knob), `show_dims`.
- **Standard:** `standard`, `mount`.
- **Filter:** `filter_w` 20, `filter_t_max` 1.8, `filter_t_min` 0.5, `grip` 4.
- **Pusher:** `tongue_t` 1.5, `foot_l` 7, pusher clearance.
- **Post screw:** `post_slot_travel` 2, `post_cb_d` 8, `post_floor` 4 (as on the cage post mount).
- **Clamp:** the cage post mount's (`split_clamp` in `lib/rod_seats.scad`).
- **Fit and shape:** `slot_clearance` 0.4, `pocket_clearance` 0.3, `cheek_w` 2, nut clearance, chamfers.
- **Quality.**

Echo: axis height, clear aperture (square and largest circle), slot width, thumbscrew shank needed, screw lengths (clamp, post). Preview-only dimensions with `%`.

Presets: one per filter size and standard the owner uses (to be given by the owner).

## Printing

- **Holder: lying on its front face**, like the cage post mount: seats, splits and hinges in-plane. The front face of the reference wall is on the bed and its slot face, the one the filter rests on, is a **top surface** (ironing helps). The back wall bridges over the slot: the bridge spans the pocket length between the cheeks, on the pusher side, where its finish does not matter. Nut slots open on the top face, as on the other parts.
- **Pusher:** on its side, see above.

## To test

Print a 30 mm holder with `filter_w` 23:
- clamping on the rods (as the cage post mount);
- the bridge over the pocket;
- the L: sliding in its channel, tilting under load, grip on 0.5 and 1.8 filters (no rocking, no marks on the coating);
- whether the reference wall face is flat enough to hold the filter square to the axis.

## Checklist

`parts/filter_holders/filter_holder_slot.scad` + `.json` + `README.md`, image in `docs/`, row in the root README parts table, the clamp from `lib/rod_seats.scad` (the cage post mount's CSG unchanged if the library changes), `tools/check.sh` green. Update the round-seat exception in `CLAUDE.md`.
