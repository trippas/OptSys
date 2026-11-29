# Small lens cage plate (16 / 30 mm)

*Part of [OptSys](../../README.md). For the 50 / 60 / 70 / 100 mm plates see the [lens cage plate](README.md).*

![Small lens plates: 30 mm with a 1 in lens and 16 mm with a 1/2 in lens, rings lifted off](../../docs/lens_cage_plate_small.png)

A simpler lens plate for the small cage standards: rods and rod spacing are Thorlabs compatible, the plate size is OptSys. No compliant clamp, bellows recess, magnets, quick mount or bayonet: those don't fit at these sizes (they stay in `lens_cage_plate`). Design note: [`docs/design/lens_cage_plate_small.md`](../../docs/design/lens_cage_plate_small.md).

| Standard | Rods | Plate | Default lens | Ring thread | Rod screws | Largest lens |
|---|---|---|---|---|---|---|
| `30mm` | Ø6 at 30 | 46 × 46 × 10 | Ø25.4 | M30 × 1.5 | 4× M3 × 5 set screw (M3 × 8 at 45°) | about Ø30 |
| `16mm` | Ø4 at 16 | 30 × 30 × 10 | Ø12.7 | M16 × 1 | 4× M3 × 5 set screw | about Ø13 |

The plates are larger than Thorlabs' (41 / 25): a captive M3 nut does not fit between the rod and the edge of a Thorlabs-size plate, which uses 4-40 setscrews tapped in aluminium.

## Lens

Same system as the [OPM32 mounts](../opm32/README.md) ([`lib/lens_seat.scad`](../../lib/lens_seat.scad)): the lens is centered by a close bore (`lens_fit` 0.2) on a flat ledge (`lens_ledge` 1.5), and a printed retaining ring screws in above it and only pushes it along Z. Give the measured lens diameter (`lens_d_set`, 0 = 25.4 / 12.7) and edge thickness; the ring thread is the lens plus `thread_margin` on each side, rounded up to the next mm (2 → M30 on 30 mm, 1.5 → M16 on 16 mm; pitch 1.5 / 1). `lens_shape` and `lens_center_t` place the ring on a curved lens; a thick lens makes the plate grow past 10 mm (with a `Note:`). No SM thread: too fine for FDM.

`part = ring` makes the ring; `part = assembly` shows the plate, the lens, the ring screwed on and the ghost rods and set screws; `section = true` cuts it in half through the axis.

## Rods

Each rod sits in a closed **100° V seat**; an **M3 set screw** (grub, flat or cup point, ISO 4026 / 4029) through a **captive M3 nut** pushes it into the V. The screw enters from the side face and stays flush with it: tighten it with a hex key through the face. The nut slots open on the front face, nuts with their flats toward the faces.

| Parameter | Values |
|---|---|
| `rod_lock` | `all`: a screw on each rod (stiff). `diagonal`: screws on two opposite rods (+X+Y and −X−Y); the other two sit in their V with `rod_play` and only guide, so the plate never binds on rods that are not quite parallel |
| `rod_screw_angle` | `0`: screw horizontal at the rod height. `45`: the screw enters the side face 7 mm from its middle and pushes the rod diagonally toward the top / bottom face (30 mm only; the nut would break the side face of the 16 mm plate) |
| `rod_play` | Diametral play of the rod in its seat (0.2): how far the screw travels before it locks, and how loosely an unlocked rod guides |

The console gives the set screw length: the longest stock length that goes through the nut and stays flush with the face (M3 × 5 at 0°, M3 × 8 at 45°).

## On posts

30 mm (left) and 16 mm (right) cages, three plates each, held on posts by two [cage post mounts](../cage_mounts/README.md) on the lower rods:

![30 mm and 16 mm cages with three small lens plates each, on cage post mounts and Ø12.7 posts](../../docs/small_cages_on_posts.png)

![The same cages seen from the front: the optical axis is higher above the post mount base than above the plate base](../../docs/small_cages_on_posts_front.png)

![Close-up: a 30 mm cage post mount on the lower rods between two plates, clamp screw heads flush in the jaws](../../docs/small_cage_post_mount_closeup.png)

## Post mount

Captive M4 nut at the bottom, 3.5 mm from the base face, for an M4 stud. `post_h` is the distance from the optical axis to the base face: 0 = half the plate (23 / 15). A smaller value cuts the bottom flat; asserts keep 1 mm under the lower rod holes and their nuts, and 0.8 mm between the post nut and the ring thread. With the default M30 thread, `post_h` can go down to 21.1 (so 20.32, the Thorlabs 30 mm height, does not fit with the post nut 3.5 mm from the base; accepted by the owner).

The ring thread's entry chamfer at the front face is 0.6, reduced where the wall to the rod holes is thin (0.3 on 16 mm) so it keeps 0.8 mm.

## Hardware

- 4× (or 2× with `rod_lock = diagonal`) M3 set screw, length from the console, and M3 nuts.
- 1× M4 nut and an M4 stud for the post.

## Printing

Flat, back face (lens seat) on the bed, single material (PLA / PETG). Drop the nuts into their slots from the front face before inserting the screws.

## Presets

`lens_cage_plate_small.json`: "30 mm, 1 in lens" and "16 mm, 1/2 in lens".

## To test

Not printed yet. Print a 30 mm plate with `rod_lock = all` and one with `rod_screw_angle = 45` to compare the grip, and check `rod_play` and `lens_fit` with your printer. Tested values become the defaults.
