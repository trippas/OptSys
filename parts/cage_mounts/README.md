# Cage post mount

*Part of [OptSys](../../README.md).*

![Cage post mount on the two lower rods of a 30 mm cage, on a Ø12.7 post](../../docs/cage_post_mount.png)

Holds an assembled cage on a post by its **two lower rods**, anywhere along the cage, without taking anything apart. Modelled on Thorlabs CPMA3 / CPMA4: the screws *close* the clamp, so a printed part does not lose its grip to creep. Design note: [`docs/design/cage_post_mount.md`](../../docs/design/cage_post_mount.md).

The clamp lives in [`lib/rod_seats.scad`](../../lib/rod_seats.scad) (`split_clamp`). To join two cages with their plates 1 mm apart, see the [cage bridge](cage_bridge.md).

Standards: 16 mm and 30 mm (Thorlabs), OptSys 50, 60 mm (Thorlabs), OptSys 70 and OptSys 100. Rod spacing and rod diameter come from [`lib/standards.scad`](../../lib/standards.scad).

## How it works

- **Snap on:** each rod goes into a round seat (Ø rod + 0.1) whose lips rise `lip_h` (1 mm) above the rod center. The mouth is a little narrower than the rod (0.24 mm on Ø6, 0.15 on Ø8, 0.42 on Ø4), so the mount snaps onto the rods from below and hangs there while you position it. A 45° lead-in chamfer (`lip_chamfer` 0.4) above the mouth guides the rod in, and the inner lip ends in a flat land (`lip_land` 1) before the concave top: no knife edges, so the print matches the model. The corners where the split meets the seat are rounded (r 0.5).
- **Clamp:** a vertical split (`split_w` 1 mm, with a round end) runs through each rod center down to a hinge `hinge_t` (2 mm) above the base. An **M4 cap screw** enters from the outer face, its head sunk flush in a counterbore (Ø8 × 4; `clamp_cb_depth`), passes free through the jaw, crosses the split and threads into a **captive M4 nut** in the body: tightening pulls the jaw in and closes the seat around the rod. Loosening lets the jaw spring back open.
- **Round seats, not V seats:** an exception to the OptSys rule, on purpose. The plates locate the optics; this part only holds the cage, and a precise V here could fight the plates.
- **Post:** one **M4 cap screw** from above, through an oval counterbored slot in the middle, straight into the M4 tapped top of the post (no nut). The slot lets the mount slide ±2 mm across before tightening.
- **Concave top** between the rods, kept out of the optical path: its lowest point is `arc_drop` (2 mm) below the rods' tops, and an assert checks it against the standard's series optic.

The **height of the optical axis above the base** is derived from what the clamp and the post screw need, so it does not match the plates' own post mounts. The console prints it.

| Standard | Rods | Axis above the base | Width | Clamp screws | Post screw |
|---|---|---|---|---|---|
| 16 mm | Ø4 at 16 | 19 | 26 (18.5 long) | 2× M3 × 8 | M4 × 10 |
| 30 mm | Ø6 at 30 | 28 | 42 | 2× M4 × 8 | M4 × 10 |
| OptSys 50 | Ø6 at 50 | 38 | 62 | 2× M4 × 8 | M4 × 10 |
| 60 mm | Ø6 at 60 | 43 | 72 | 2× M4 × 8 | M4 × 10 |
| OptSys 70 | Ø6 at 70 | 48 | 82 | 2× M4 × 8 | M4 × 10 |
| OptSys 100 | Ø8 at 85 | 56.5 | 99 | 2× M4 × 10 | M4 × 10 |

**16 mm** is tight: M3 clamp screws and nuts, and the post screw counterbore (Ø8) does not fit beside the clamp nuts between the rods. So the post screw sits near the back face (z = 5.2) and the clamp screws above it along the rods (z = 13.7, head counterbore Ø6.5 × 3); the mount grows from 12 to 18.5 mm and the post slot travel is limited to ±0.75 (the console says both with a `Note:`). The snap is 0.42 on Ø4 rods, stronger than on the others: try it first.

On 16 and 30 mm cages with the [small lens plates](../cage_plates/lens_cage_plate_small.md):

![30 mm and 16 mm cages with small lens plates on cage post mounts](../../docs/small_cages_on_posts.png)

## Hardware

- 2× M4 cap screw (ISO 4762), M3 on 16 mm, length from the table (the console gives the range that fits), and 2× M4 (M3) nut.
- 1× M4 cap screw for the post (`post_floor` 4 + about 6 mm into the post).

## Printing

Lying on its front face (the profile on the bed), single material (PLA / PETG). The seats, splits and hinges are printed in-plane, so the hinges are strong and the seats round. The nut slots open on the top face: drop the nuts in (standing on a corner) before inserting the clamp screws.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (mount, assembly with ghost rods, plate and post), `show_dims` |
| Standard | `standard` |
| Clamp | `seat_clearance` 0.1, `lip_h` 1.0, `lip_chamfer` 0.4, `lip_land` 1, `split_w` 1.0, `hinge_t` 2, `jaw_w` 3, `clamp_hole_d` (0 = clearance of the screw), `clamp_cb_depth` (0 = head height, flush) |
| Post screw | `post_slot_travel` 2, `post_hole_d` 4.5, `post_cb_d` 8, `post_floor` 4 |
| Shape | `length` 12, `arc_drop` 2, `jaw_chamfer` 1, `edge_chamfer` 0.2; bottom outer edges rounded r 1 (fixed, `split_clamp_profile2d`) |

Presets in `cage_post_mount.json`: one per standard.

## To test

Printed and working on 30 mm (owner, 2026-12-15: several in use). The other standards are not printed yet; check on them the snap force when pressing the mount onto the rods, the clamping, the hinge after several cycles and the post screw slot.

# Cage foot

![A 50 mm cage post mount on its foot](../../docs/cage_foot.png)

[`cage_foot.scad`](cage_foot.scad) stands an OptSys 50 cage on the table without posts: it goes under a cage post mount and takes the optical axis to **44.4 mm**, the height of the [spectrometer case](../spectrometer/README.md). Design note: [`docs/design/cage_foot.md`](../../docs/design/cage_foot.md).

- **Hardware:** the M4 × 10 cap screw of the post mount and 1× M4 nut, pushed in from below.
- **Print:** as it stands, single material, no supports. Two feet for each cage.
- `axis_h` changes the height.

# Cage joiner

![Cage joiner between two 50 mm cages](../../docs/cage_joiner.png)

[`cage_joiner.scad`](cage_joiner.scad) joins two cages of the same standard **end to end**, on one axis, by the two lower rods of each. One body with the cage post mount's clamp; a cross cut through the jaws separates the two ends, so each cage has its own two screws. Design note: [`docs/design/cage_joiner.md`](../../docs/design/cage_joiner.md).

- **Rods:** each cage's lower rods stick out 11 mm (`grip` + `gap` / 2) past its last plate and meet in the cut; add whatever else stands between the plate and the joiner.
- **Hardware:** 4× cap screw (M4 × 8; M3 × 8 on 16 mm, M4 × 10 on 100 mm) and 4× nut.
- **Print:** lying on an end face, no supports. Drop two nuts in from each end, then cut the four thin ties across the cut with a blade.
- **Support:** it aligns the cages; it is not meant to carry the weight of one.

Not printed yet.
