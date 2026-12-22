# Design: slot filter holder (`filter_holder_slot`)

Status: **redesigned with the owner (2026-12-22), implemented in `parts/filter_holders/filter_holder_slot.scad`, not printed yet.**

A holder for **dichroic filters**, 0.5 to 1.8 mm thick, cut by the owner to several sizes. It grips the filter by its **lower edge** in a slot, square to the optical axis. It clamps on the **two lower rods** of a cage and has a captive M4 nut in its base for a post, so it also stands on a post without a cage.

## Why it was redesigned

The first version (agreed 2026-12-08, branch `feature-filter-holder-slot`, never merged or printed) pressed the filter with an L pusher and an M3 thumbscrew, and had an M4 cap screw from above into the post. On 30 mm it was 26 long without the knob, 22 high and used about 13.5 cm³. The owner found it too big for what it does and asked for a captive nut for the post and 10 mm of length, as the other parts. A lever instead of the L (10 long, one print for every thickness) was modelled and dropped: the ribs are simpler.

## Agreed decisions (owner, 2026-12-22)

- **10 mm along the axis**, as the plates.
- **Post: captive M4 nut** in the base and a set screw as the stud (`lib/post_mount.scad`). No screw from above.
- **Crush ribs instead of the pusher and the thumbscrew**, as on the [screen holder](screen_holder.md): one piece, one filter thickness per print.
- **The clamp of the [cage post mount](cage_post_mount.md)** on the rods (`split_clamp`), not a snap fit alone.
- **Printed lying down, with a support in the filter slot.**
- **As low as possible:** the filter goes down between the lower rods. For that it is a little narrower than the gap between them, and it gives up some of its area.

## Geometry

Coordinates as the plates: optical axis = Z through the origin, lower rods at `(±s/2, −s/2)`. z = 0 is the bed side.

| Feature | Rule | 30 mm |
|---|---|---|
| Filter width | `filter_w` ≤ s − d − 1 (0.5 to each rod) | 23 |
| Slot floor | the lowest: 1.2 above the clamp nuts and the post nut; plus `raise` | y = −17.2 |
| Top | the lips of the clamp, or `grip` above the floor if that is higher | y = −13.6, grip 3.6 |
| Base | what the clamp needs | y = −26 |
| Size | | 42 × 12.4 × 10, 3.7 cm³ |

**Clamp screws are M3 on every standard** (the cage post mount uses M4 except on 16 mm): in 10 mm an M4 head would leave 1.0 of wall beside its counterbore; M3 leaves 1.75. The axis is 26 above the base, not the 28 of the cage post mount.

**Slot ends:** beside a filter as wide as the gap there is no room for a wall, so the slot opens into the rod seats and the rods are the side stops. Beside a narrow filter the ends are closed, with 0.3 of clearance.

### Filter height and clear aperture

The low slot puts a square filter below the axis. The clear circle centred on the axis, 30 mm cage, `filter_w` 23:

| Filter | `raise` | Holder height | Clear circle |
|---|---|---|---|
| 23 × 23 | 0 | 12.4 | Ø11.6 |
| 23 × 23 | 2 | 14.4 | Ø15.6 |
| 23 × 23 | 4 | 16.4 | Ø19.2 |
| 23 × 29 | 0 | 12.4 | Ø23 |

(The first version gave Ø15 with a 23 × 23 filter.) The filters are cut by the owner, so a higher one gives the full width with the lowest holder. `raise` also serves the larger cages, where the rods are far below the axis.

### Slot and ribs

- **Reference wall** on the bed side: its face is a top surface in print, flat, and does not touch the support.
- **Ribs** at x = ±`rib_x` on the other wall, 2.4 wide at the wall and 0.8 at the tip, fading over the top 1.5.
- **Slot width** ≥ `slot_min` 2 whatever the filter, so the support comes out; thinner filters get taller ribs (1.76 for a 0.5 filter).
- **Whole layers:** the slot faces and the rib tips land on layers of `layer_h`, because the thickness of the filter is along Z in print. So the squeeze moves in steps of one layer (0.16): the console gives the real one. `rib_interference` 0.2 is a first guess, less than the 0.3 of the screen holder, because glass does not give and the supported wall prints a little low.

## Printing

Lying down (`part = holder` is output that way), single material. The clamp has to be printed like this, as on the cage post mount: upright, the jaw would bend across the layers when the screw is tightened. The cost is **support in the slot, and only there**: 25 × 3.6 × 2.2 mm, open at the top and at both ends. Nut slots open on the top face.

The ribs on the supported wall are the least accurate faces of the part; that is why they are the ones that crush and the other wall is the reference.

**Coating:** the ribs rub the lower 3.6 mm of one face when the filter goes in. Put the coated face against the flat wall.

## Not on 16 mm

The clamp nuts and the post nut do not fit side by side there.

## To test

- Support out of the slot, clean enough for the filter to go in.
- Squeeze on a 1.8 filter; then on a 0.5 one, with care: thin glass chips. Loose or too hard: change `rib_interference` by 0.16, one layer.
- Clamping with M3 screws.
- Whether the filter stands square to the axis with 3.6 of grip.
