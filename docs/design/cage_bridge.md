# Design: cage bridge (`cage_bridge`)

Status: **agreed with the owner (2026-12-19), implemented in `parts/cage_mounts/cage_bridge.scad`, not printed yet.**

Joins two cages side by side with their axes parallel, for example two 30 mm cages, or a 30 mm cage with a 60 mm one, with their **plates 1 mm apart**. It snaps onto two rods of cage A on one side and two rods of cage B on the other, along the rods between the plates, without taking the cages apart. Upright it stacks one cage over the other; turned 90° it joins them side by side.

## History

The first version (same day) was the [cage post mount](cage_post_mount.md)'s clamp twice, base to base. With a relief slot between the halves, so each jaw had its own hinge, it put the axes 57 mm apart on 30 + 30. The owner found that much too far (2026-12-19) and asked for the cages **1 mm apart**. At 30 mm that leaves 9 mm between the facing rods (axes at 45, rod rows 15 apart), and a split clamp with its hinge and pull screw does not fit there. The clamp of that version stays in `lib/rod_seats.scad` (`split_clamp`), used by the cage post mount and the slot filter holder.

## Agreed decisions (owner, 2026-12-19)

- **Plates `plate_gap` apart**, default 1 mm: axis distance = (plate width A + plate width B) / 2 + `plate_gap` (OptSys plate widths, `cage_plate_w`). 30 + 30: 45.
- **A separate standard for each side**: `standard_a`, `standard_b`.
- **V seats + M3 set screws + snap.** The owner wants it easy to put on and take off without thinking about it first: it snaps on and pulls off. The set screws lock it.
- **V seats** (`rod_v_angle` 100), open toward their cage: the bridge locates one cage against the other, so no round-seat exception.

## How it works

- **Seat.** The V is tilted `v_tilt` (30°) toward the bridge's middle: its apex is below the rod and inward. Above the rod center the seat is round: the inner half `seat_clearance` larger than the rod, the jaw half `snap_grip` (0.15) smaller. The lips close `lip_h` (1) above the center, with a 45° lead-in. The rod comes in straight from its cage.
- **Snap jaw**, from the tested snap seats of the small lens plate (`docs/design/lens_cage_plate_snap.md`). On the outer side, a strip `jaw_w` (2.2) thick hangs `flex_h` (8.4) from a tower beside the rod. The lip is its lower end. A slot under the lip and a gap outside the strip (`slot_w` 0.8) free it. The jaw stays bent by `snap_grip`, and its lip pushes the rod down and inward at about 19° below horizontal: inside the tilted V's cone (190°–290°), so the rod seats on both flanks. With an untilted V (220°–320°) the lip would push the rod up the inner flank.
- **Lock.** An M3 set screw, flush, through a captive nut in the tower's outer wall, pushes the strip onto the rod at `screw_y` (1.5) above its center. Backed off half a turn, the jaw is free again and the bridge pulls off. The nut goes in from the top face corner first (`kin_nut_slot2d`, `nut_clearance` 0.2). The screw hole is round and horizontal.
- **Optics.** Between the inner lips of each cage a concave top keeps out of the optical path, as on the cage post mount (lowest at `s/2 + arc_drop`, assert against the standard's optic).

The first idea, a set screw at 45° straight onto the rod, collided with the snap lip: the screw must pass above the lip, so the nut moved far out into a tall ear. The screw on the jaw keeps the tower low and the holes horizontal.

## Geometry

Coordinates: cage A's axis = Z through the origin, its held rods at `(±s_a/2, -s_a/2)`. Cage B's axis at `y = -axis_dist`, mirrored, its held rods facing cage A. The two halves meet in the middle of the web between the rod rows.

Local values from a rod center, outward (30 mm):

| Feature | Rule | 30 mm |
|---|---|---|
| Strip, inner face | r + `strip_gap` (0.4): the rod passes beside it | 3.4 |
| Strip | `jaw_w`, from the lip up to its root at `flex_h` | 3.4–5.6, 8.4 long |
| Gap outside the strip | `slot_w`, from under the lip up to the root | 5.6–6.4 |
| Nut slot | 1.2 from the gap, M3 thickness + 0.2 | 7.6–10.1 |
| Outer face | 1.5 beyond the nut | 11.6 → 26.6 from the axis |
| Tower top | root + `slot_w`/2 + 2 | 10.8 beyond the rod centers |
| Set screw | from the strip to the outer face | M3 × 6, flush |

| Cages | Axes apart | Width | High |
|---|---|---|---|
| 30 + 30 | 45 | 53.2 | 36.6 |
| 16 + 16 | 29 | 37.2 | 34.6 |
| 30 + 60 | 58.55 | 83.2 | 35.1 |

The towers stand beside the cages, outside their rods: the bridge is wider than the 44 mm plates (53.2 on 30 mm), which does not matter, since it sits between them along the rods.

## Parameters (Customizer groups, by use)

- **Output:** `part` = `bridge` | `assembly` (ghost rods and plates of both cages), `show_dims`.
- **Standard:** `standard_a`, `standard_b`, `plate_gap` 1.
- **Seats:** `rod_v_angle` 100, `rod_play` 0.15, `v_tilt` 30, `seat_clearance` 0.1, `lip_h` 1, `lip_chamfer` 0.4, `lip_land` 1.
- **Snap jaw:** `snap_grip` 0.15, `jaw_w` 2.2, `flex_h` 8.4, `slot_w` 0.8, `strip_gap` 0.4.
- **Lock screws:** `nut_clearance` 0.2, `screw_y` 1.5.
- **Shape:** `length` 12, `arc_drop` 2, `tower_chamfer` 1, `edge_chamfer` 0.2.
- **Quality.**

## Printing

Lying on its front face (the profile on the bed), single material, **PETG** (for the snap jaws, as on the snap plate). Seats, jaws and slots are printed in-plane. Drop the four M3 nuts into the slots on the top face, corner first.

## To test

- The snap: force to put it on and pull it off with the screws backed off. On 16 mm the mouth is 0.65 narrower than the Ø4 rod: try 30 mm first.
- That the lip and the set screw seat the rod in the tilted V: the two cages parallel and their plates 1 mm apart.
- That the V nut slots hold the M3 nuts and the set screws lock the jaws.
- How stiff one 12 mm bridge is between two cages, against two bridges.
