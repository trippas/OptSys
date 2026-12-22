# Slot filter holder

*Part of [OptSys](../../README.md).*

![Slot filter holder on the two lower rods of a 30 mm cage, with a 23 × 23 filter](../../docs/filter_holder_slot.png)

Holds a **dichroic filter** by its lower edge, square to the optical axis, on the **two lower rods** of a cage or straight on a post. One piece, 10 mm along the axis. Design note: [`docs/design/filter_holder_slot.md`](../../docs/design/filter_holder_slot.md).

Standards: 30 mm and 60 mm (Thorlabs), OptSys 50, 70 and 100. Not 16 mm: the nuts do not fit side by side.

## How it works

![Sections through the clamp screws and through the axis: ribs in orange, captive nuts, filter between the rods](../../docs/filter_holder_slot_section.png)

- **Slot with crush ribs:** the filter is pressed in; two ribs on one wall (orange) push it against the other wall, flat, the reference. **One thickness per print:** measure the filter and set `filter_t`.
- **Low:** the filter goes down between the lower rods, so it must be narrower than the gap between them: `filter_w` at most 23 on 30 mm (an assert gives the limit).
- **Clamp:** the one of the [cage post mount](../cage_mounts/README.md), with M3 screws. The holder snaps onto the rods from below and a pull screw closes each seat. Put it on the rods first, then the filter.
- **Post:** captive M4 nut in the base, with a set screw as the stud.

### Which filter

The console gives the clear circle centred on the axis. On 30 mm:

| Filter | `raise` | Holder height | Clear circle |
|---|---|---|---|
| 23 × 23 | 0 | 12.4 | Ø11.6 |
| 23 × 23 | 2 | 14.4 | Ø15.6 |
| 23 × 23 | 4 | 16.4 | Ø19.2 |
| 23 × 29 | 0 | 12.4 | Ø23 |

On the larger cages the rods are far below the axis: use a higher filter or `raise`.

## Hardware

- 2× M3 × 8 cap screw (M3 × 10 on OptSys 100) and 2× M3 nut, for the clamp.
- 1× M4 nut and 1× M4 × 10 set screw, for the post.

## Printing

- Lying down, as `part = holder` is output: nut slots facing up. Single material.
- **Support in the filter slot only** (paint it, or block it elsewhere). It comes out from the top or from the ends.
- Print with the layer height set in `layer_h` (0.16): the slot and the ribs land on whole layers.
- Put the coated face of the filter against the flat wall, not against the ribs.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost filter, rods and post; holder), `show_dims` |
| Standard | `standard` |
| Filter | `filter_w` 23, `filter_h` 23, `filter_t` 1.8, `raise` 0 |
| Fit | `rib_interference` 0.2 (rounded to layers), `rib_x` 7, `slot_min` 2, `slot_clearance` 0.3 |
| Clamp | `seat_clearance` 0.1, `lip_h` 1.0, `split_w` 1.0, `hinge_t` 2, `jaw_w` 3 |
| Shape | `length` 10, `grip` 3.6, `post_hole_d` 4.5, `slot_chamfer` 0.5, `jaw_chamfer` 1, `edge_chamfer` 0.2; bottom outer edges rounded r 1 (fixed, `split_clamp_profile2d`) |
| Quality | `layer_h` 0.16 |

## Status

Not printed yet. To check: the support comes out clean, the squeeze (change `rib_interference` by one layer, 0.16, if it is loose or too hard; go gently with 0.5 mm glass), and the clamp with M3 screws.
