# Slot filter holder

*Part of [OptSys](../../README.md).*

![Slot filter holder on the two lower rods of a 30 mm cage, with a 23 mm filter, the thumbscrew knob behind](../../docs/filter_holder_slot.png)

Holds a **square dichroic filter** (0.5 to 1.8 mm thick) by its lower edge in a slot, centered on the optical axis and square to it. It clamps onto the **two lower rods** of any OptSys cage with the clamp of the [cage post mount](../cage_mounts/README.md), anywhere along the cage, and takes an M4 screw from above into a post, so it also stands on a post without a cage. Design note: [`docs/design/filter_holder_slot.md`](../../docs/design/filter_holder_slot.md).

Standards: 30 mm and 60 mm (Thorlabs), OptSys 50, 70 and 100 (`mount = cage`); any filter size on a post (`mount = post`). On 16 mm the Ø12 knob touches the rods: use `mount = post` (an assert says so).

## How it works

![Side section through the axis: knob and M3 screw, captive nut, L pusher in its channel, filter pressed on the reference wall, post screw counterbore](../../docs/filter_holder_slot_section.png)

- **Slot:** the filter stands on a floor at y = −`filter_w`/2, so it is centered on the axis, in a pocket closed at both ends by cheeks (`pocket_clearance` 0.3, `cheek_w` 2). The walls cover the lower `grip` (4 mm) of the filter, nothing else. Slot width = `tongue_t` + `filter_t_max` + `slot_clearance` = 1.5 + 1.8 + 0.4 = 3.7.
- **Reference wall in front:** the filter is pressed against it, so its front face sits at a known position whatever its thickness (the console gives it).
- **L pusher:** an **M3** screw with the `M3 cap, Ø12` knob from [`parts/thumbscrews`](../thumbscrews/README.md) enters from the back face, below the floor, through a **captive M3 nut** 3.5 mm from the back face, and pushes the foot of a printed L along a channel under the floor. The L's tongue rises through a slit in the floor and presses the filter against the reference wall. The knob stays below the top of the grip, so it covers no more of the filter than the walls. The channel stops the L 0.2 mm past the thinnest filter (`filter_t_min`), so the tongue never hits the reference wall.
- **Loading the L:** the channel opens downward through the base. Before mounting the holder, push the L up from below (tongue first) into the channel, then put in the screw: its tip sits in a Ø3.4 × 3 recess in the back of the foot, which holds the L up. Back the knob off at most 3 mm (6 turns) from where it presses, or the L drops out below; to change the filter, back it off a turn or two and push the tongue back.
- **Clamp (`mount = cage`):** the cage post mount's, from [`lib/rod_clamps.scad`](../../lib/rod_clamps.scad): round split seats that snap onto the rods, an M4 pull screw per rod (head flush in the outer face) into a captive nut in the body. The axis is at the same height above the base as on the cage post mount.
- **Post screw:** one **M4 cap screw** from above, in the reference wall at x = 0, through an oval counterbored slot (±2 along X, floor `post_floor` 4) into the M4 tapped top of the post. The hex key goes in from above, in front of the filter.

### Fitting it on the rods

The filter must pass above the lower rods: `filter_w` ≤ s − d − 1 (an assert gives the largest size). Above the floor the walls are `filter_w` + 4.6 wide, so with large filters they do not pass between the lower rods: the holder then **slides on from a rod end** instead of snapping on from below. The console says so with a `Note:` and gives the largest filter that snaps on.

| Standard | Largest `filter_w` | Snaps on from below up to | Clear circle with the largest filter |
|---|---|---|---|
| 30 mm | 23 | 18 | Ø15 |
| OptSys 50 | 43 | 38 | Ø35 |
| 60 mm | 53 | 48 | Ø45 |
| OptSys 70 | 63 | 58 | Ø55 |
| OptSys 100 | 76 | 71 | Ø68 |

30 mm with a 23 mm filter: axis 28 mm above the base, 42 wide, 26 long; clear aperture 23 × 19 above the grip.

## Hardware

- 1× M3 cap screw + M3 nut for the knob (`M3 cap, Ø12` in `parts/thumbscrews`), and 1× M3 nut captive in the holder. The holder's console gives the screw length: **M3 × 16** with the default pusher (the shank out of the knob must reach ≥ 10.9 mm). The thumbscrews preset has `screw_l` 12: set it to 16 when you print the knob.
- `mount = cage`: 2× M4 cap screw (M4 × 8 on 30 to 70 mm, M4 × 10 on 100) and 2× M4 nut for the clamp.
- 1× M4 × 10 cap screw for the post.

## Printing

- **Holder:** lying on its front face (`part = holder` is output that way), single material. The reference wall's slot face, the one the filter rests on, is a top surface (ironing helps). The back wall bridges over the slot, between the cheeks, on the pusher's side. The clamp nut slots open on the back face (the top of the print), the M3 nut slot on the top of the walls, behind the slot.
- **Pusher:** on its side (`part = pusher`), the L profile on the bed, so the corner between foot and tongue is printed in-plane.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost rods, filter, knob and post; holder; pusher), `section` (cut through the axis), `show_dims` |
| Standard | `standard`, `mount` (cage, post) |
| Filter | `filter_w` 20, `filter_t_max` 1.8, `filter_t_min` 0.5, `grip` 4 |
| Pusher | `tongue_t` 1.5, `foot_l` 7, `pusher_clearance` 0.2 |
| Post screw | `post_slot_travel` 2, `post_hole_d` 4.5, `post_cb_d` 8, `post_floor` 4 |
| Clamp | `seat_clearance` 0.1, `lip_h` 1.0, `lip_chamfer` 0.4, `lip_land` 1, `split_w` 1.0, `hinge_t` 2, `jaw_w` 3, `clamp_hole_d`, `clamp_cb_depth` |
| Fit and shape | `slot_clearance` 0.4, `pocket_clearance` 0.3, `cheek_w` 2, `nut_clearance` 0.2, `jaw_chamfer` 1, `edge_chamfer` 0.5 |

Presets in `filter_holder_slot.json`: `30 mm, 23 mm filter`.

## To test

Not printed yet. Print the 30 mm holder with a 23 mm filter and check: clamping on the rods (as the cage post mount), the bridge over the pocket, the L (sliding in its channel, held up by the screw tip, tilting under load, grip on 0.5 and 1.8 filters without rocking or marking the coating), and whether the reference wall face is flat enough to hold the filter square to the axis.
