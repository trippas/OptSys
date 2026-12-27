# Small lens cage plate (16 / 30 mm)

*Part of [OptSys](../../README.md). For the 50 / 60 / 70 / 100 mm plates see the [lens cage plate](README.md).*

![Small lens plates: 30 mm with a 1 in lens and 16 mm with a 1/2 in lens, rings lifted off](../../docs/lens_cage_plate_small.png)

A simpler lens plate for the small cage standards: rods and rod spacing are Thorlabs compatible, the plate size is OptSys. No compliant clamp, bellows recess, magnets, quick mount or bayonet: those don't fit at these sizes (they stay in `lens_cage_plate`). Design note: [`docs/design/lens_cage_plate_small.md`](../../docs/design/lens_cage_plate_small.md).

| Standard | Rods | Plate | Default lens | Ring thread | Rod screws | Largest lens |
|---|---|---|---|---|---|---|
| `30mm` | Ø6 at 30 | 44 × 44 × 10 (46 at 45°) | Ø25.4 | M30 × 1.5 | 4× M3 × 4 set screw (M3 × 8 at 45°) | about Ø30 |
| `16mm` | Ø4 at 16 | 28 × 28 × 10 | Ø12.7 | M16 × 1 | 4× M3 × 4 set screw | about Ø13 |

The plates are larger than Thorlabs' (41 / 25): a captive M3 nut does not fit between the rod and the edge of a Thorlabs-size plate, which uses 4-40 setscrews tapped in aluminium. M2 would allow a 26 mm plate on 16 mm, but with a ~0.8 mm outer wall, too weak in PLA: not offered.

## Lens

Same system as the [OPM32 mounts](../opm32/README.md) ([`lib/lens_seat.scad`](../../lib/lens_seat.scad)): the lens is centered by a close bore (`lens_fit` 0.2) on a flat ledge (`lens_ledge` 1.5), and a printed retaining ring screws in above it and only pushes it along Z. Give the measured lens diameter (`lens_d_set`, 0 = 25.4 / 12.7) and edge thickness; the ring thread is the lens plus `thread_margin` on each side, rounded up to the next mm (2 → M30 on 30 mm, 1.5 → M16 on 16 mm; pitch 1.5 / 1). `lens_shape` and `lens_center_t` place the ring on a curved lens; a thick lens makes the plate grow past 10 mm (with a `Note:`). No SM thread: too fine for FDM.

`part = ring` makes the ring; `part = assembly` shows the plate, the lens, the ring screwed on and the ghost rods and set screws; `section = true` cuts it in half through the axis.

## Rods

Each rod sits in a closed **100° V seat**; an **M3 set screw** (grub, flat or cup point, ISO 4026 / 4029) through a **captive M3 nut** pushes it into the V. The screw enters from the side face and stays flush with it: tighten it with a hex key through the face. The nut slots open on the front face, and end in a V: the nut goes in corner first, wedges and cannot turn. The post nut slot too, except in plates thinner than 9.4 mm, where the corner does not fit and the slot has a flat floor.

The screw pushes the rod in and the nut out, so only the wall between the nut and the side face carries load: `nut_wall` 1.2 (not below 1). On the rod side the slot has no wall: its face sits 0.2 mm outside the rod surface, and it opens into the hole through a slit 4.4 mm wide (3.2 on 16 mm), 0.5 narrower than the nut (5.4 across flats) on each side, so the nut cannot pass it. The walls beside the slit are thin and may print a little into the hole, so the hole is stretched 0.2 toward the screw (`rod_relief()`, `lib/rod_seats.scad`; owner, 2026-12-26); the V and the sides, which locate the rod, are not touched. The plate is sized from that: the standard width, grown to whole mm until every nut keeps `nut_wall` (46 at 45°, with a `Note:`).

**Assembly:** drop the nuts in, start the set screws a couple of turns, then slide the rods in.

| Parameter | Values |
|---|---|
| `rod_lock` | `all`: a screw on each rod (stiff). `diagonal`: screws on two opposite rods (+X+Y and −X−Y); the other two sit in their V with `rod_play` and only guide, so the plate never binds on rods that are not quite parallel |
| `rod_screw_angle` | `0`: screw horizontal at the rod height. `45`: the screw enters the side face 7 mm from its middle and pushes the rod diagonally toward the top / bottom face (30 mm only; the nut would break the side face of the 16 mm plate) |
| `nut_wall` | Wall between the nut and the side face (1.2) |

The play of the rod in its seat is `rod_play()` (0.25 diametral, one value for every part in `lib/rod_seats.scad`; 0.1 jammed in printed parts and 0.2 was a touch tight in the slit plate, owner 2026-12-18 and 2026-12-27): how loosely an unlocked rod guides. A rod with a screw also has the 0.2 of relief above, so its screw travels a little more before it locks.

The console gives the set screw length: the longest stock length that goes through the nut and stays flush with the face (M3 × 4 at 0°, M3 × 8 at 45°).

## Cylinder mount (`optic = cylinder`, 30 mm)

![30 mm plate for a Ø25 bar: through bore with three flexure pads](../../docs/lens_cage_plate_cylinder.png)

For LEDs mounted on the end of a **Ø25 bar used as a heatsink**: in place of the lens seat and ring, a **through bore** the bar slides into by hand and is held by friction, at any depth. Works with both `lower_rods` options. Design note: [`docs/design/lens_cage_plate_cylinder.md`](../../docs/design/lens_cage_plate_cylinder.md).

- **Bore** Ø `cyl_d` + `cyl_clearance` (25 + 0.4), with 45° lead-ins on both faces.
- **Three flexure pads** centred at 90°, 210° and 330° (the bottom, with the post nut, stays solid). Each is a curved cantilever `pad_t` (2.0) thick and `pad_arc` (60°) long: the arc relief slot behind it is round at its root and opens into the bore at its free tip. A 3 mm contact land near the tip stands `cyl_grip` (0.5) inside the bar's surface. Estimate: ~12 N per pad, ~1.0 % strain, ~11 N of axial hold.
- **Measure the bars** and set `cyl_d`. Too tight: `cyl_grip` 0.4 or `pad_t` 1.8; too loose: `cyl_grip` 0.6.
- The bore is 10 mm long, so the bar can tilt about 2°; a thicker plate (`plate_t_set`) guides it better.
- **PETG or PETG-CF, not PLA:** the heatsink gets warm, and PLA softens around 60 °C and would lose the grip.
- `part = ring` does not apply; the assembly shows the bar as a ghost.

## Snap-in lower rods (`lower_rods = snap`, 30 mm)

![30 mm plate with snap-in lower rods: open seats at the bottom with a relief slot beside each](../../docs/lens_cage_plate_snap.png)

To try a lens train quickly: build the cage with only its **two lower rods** (held by normal plates or [cage post mounts](../cage_mounts/README.md) at the ends), press the plates down onto them from above, slide them by hand along the rods, and swap them without taking anything apart. When the train is right, push the two upper rods through all the plates and tighten their set screws. Design note: [`docs/design/lens_cage_plate_snap.md`](../../docs/design/lens_cage_plate_snap.md).

- **Lower seats:** open at the bottom. Above the rod, the same closed 100° V as the other seats, turned over (apex up): the plate's weight seats the rods in the V and centers it. Below, a round seat (`seat_clearance` 0.1) whose lips close `lip_h` (1) under the rod center: mouth 5.76 on Ø6, 0.24 of snap (the [cage post mount](../cage_mounts/README.md)'s values). A 45° lead-in (`lip_chamfer` 0.4) and a channel open to the base face guide the rod in.
- **The outer jaw flexes** (as on Thorlabs CP45): a 0.8 mm relief slot leaves each seat on the outer side, between the lip and the V, and runs up beside it to `flex_h` (9) above the rod center. The jaw outside it, a strip `jaw_w` (2.2) wide, hangs from the slot top and bends outward by the whole snap. The V and the inner lip stay in the rigid plate.
- **Grip:** the jaw's half of the round seat is `snap_grip` (0.15) inside the rod's surface (Ø5.70 against Ø6.1 on the inner side), so the jaw stays bent and squeezes the rod against the inner side: about 8 N per rod. To let the rod in, the jaw opens 0.45 (mouth 5.55): about 24 N per rod, 1.5 % strain at its root (estimates, jaw about 50 N/mm). The first print, with no grip (lips 0.05 away from the rod), held nothing: the plate only rested on the rods.
- **Upper rods:** V seats with set screws on **both** (`rod_lock` does not apply). The lower rods have no screws: the upper set screws fix the plate along the rods.
- 30 mm only (assert on 16 mm). **PETG** for the lips: PLA is more brittle and creeps under the snap.

## On posts

30 mm (left) and 16 mm (right) cages, three plates each, held on posts by two [cage post mounts](../cage_mounts/README.md) on the lower rods:

![30 mm and 16 mm cages with three small lens plates each, on cage post mounts and Ø12.7 posts](../../docs/small_cages_on_posts.png)

![The same cages seen from the front: the optical axis is higher above the post mount base than above the plate base](../../docs/small_cages_on_posts_front.png)

![Close-up: a 30 mm cage post mount on the lower rods between two plates, clamp screw heads flush in the jaws](../../docs/small_cage_post_mount_closeup.png)

## Post mount

Captive M4 nut at the bottom, 3.5 mm from the base face on 30 mm and 3.0 on 16 mm (at 3.5 the 28 mm plate would leave only ~0.7 mm to the M16 thread), for an M4 stud. `post_h` is the distance from the optical axis to the base face: 0 = half the standard plate (22 / 14; the 46 mm plate at 45° is cut flat to 22, so both sit at the same height on a post). A smaller value cuts the bottom flat; asserts keep 1 mm under the lower rod holes and their nuts, and 1 mm between the post nut and the ring thread. With the default M30 thread, `post_h` can go down to 21.3 (so 20.32, the Thorlabs 30 mm height, does not fit; accepted by the owner).

The ring thread's entry chamfer at the front face is 0.6, reduced where the wall to the rod holes is thin (0.3 on 16 mm) so it keeps 0.8 mm.

## Hardware

- 4× (or 2× with `rod_lock = diagonal` or `lower_rods = snap`) M3 set screw, length from the console, and M3 nuts.
- 1× M4 nut and an M4 × 10 set screw as the post stud (it bottoms on the wall behind the nut: the hole stops there).

## Printing

Flat, back face (lens seat) on the bed, single material (PLA / PETG). Drop the nuts into their slots from the front face before inserting the screws.

Nut fit: the OptSys one, `nut_fit()` (0.2) in `lib/hardware.scad`, for the M3 set screw nuts and the M4 post nut; added to the nut's across-flats and thickness.

## Presets

`lens_cage_plate_small.json`: "30 mm, 1 in lens" and "16 mm, 1/2 in lens".

## To test

Printed and working on 30 mm in PETG-CF (owner, 2026-12-15): lens + retaining ring, `optic = cylinder` for Ø20 and Ø25 cylinders, and `lower_rods = snap`. The 16 mm standard is not printed yet. Print a 30 mm plate with `rod_lock = all` and one with `rod_screw_angle = 45` to compare the grip, and check `rod_play` and `lens_fit` with your printer. Tested values become the defaults.

Cylinder mount (in PETG): insertion and hold with your bars (after measuring them), the grip after the heatsink has run warm for a while, the pads after several insertions.

Snap variant (in PETG): the force to snap the plate onto the rods, how well it holds while you slide it by hand, whether the upper rods pass through every plate before their set screws are tightened, and the jaw after several cycles. Grip: `snap_grip` 0.15; if it slides too hard or the snap is too stiff, 0.1 (or `jaw_w` 1.8, `flex_h` 11), if it is still loose, 0.2.
