# XY centering cage plate (30 mm)

*Part of [OptSys](../../README.md). Same series as the [small lens plates](lens_cage_plate_small.md), the [right-angle mirror mount](../mirror_mounts/README.md) and the [cage cube](../cage_cubes/README.md).*

![30 mm XY plate on ghost rods, carrier moved toward a corner, the two M4 adjusters and the plunger screw](../../docs/xy_cage_plate.png)

A 30 mm cage plate whose center moves **±1 mm in every direction** to center an LED or another optic on the axis (Thorlabs CP1XY: ±0.25; HPT1: ±1). The mechanism is the one used to center microscope condensers, with the carrier seat of the owner's Standa centering mount. Design note: [`docs/design/xy_cage_plate.md`](../../docs/design/xy_cage_plate.md) (read "Found while implementing" for what changed from the first estimates).

![Section through the right adjuster: carrier with its skirt and cone on the back lip, ball, pusher, M4 nut and screw](../../docs/xy_cage_plate_section.png)

## How it works

- **Carrier:** a round part (Ø27.6) in a round pocket (Ø30) open to the front. One **spring plunger** at the top pushes it against **two M4 adjusters** at 200° and 340° (110° from the plunger, knobs left and right). The three forces are radial, so they pass through the center and do not turn the carrier.
- **Half V + lip:** each push goes through a printed **pusher** (Ø6 × 5) with a **Ø3.97 steel ball** (from a 608 bearing) pressed into its tip. The balls press a **cone** on the carrier rim (22° from the plate plane, smaller toward the front), which pushes the carrier back onto a flat **lip** at the back of the pocket. The lip sets Z and tilt and closes the back. A ball always touches the cone at the same height, whatever the offset. Above the balls the carrier widens back to its full Ø27.6 along a 45° shoulder that keeps 0.3 from them, so the front of the carrier is solid.
- **Skirt:** a front skirt on the carrier (Ø33.8, 0.25 clear of the face) covers the gap to the pocket: 1.9 mm of overlap centered, 0.9 with the carrier at full travel toward a diagonal; at full travel it stays 0.3 from the rods.
- **Adjusting:** each adjuster moves the carrier across the other adjuster's axis, **1.09 mm per turn** with M4 × 0.7 (0.78 with M4 × 0.5 or M3); the axes are not orthogonal, as on a microscope. Each adjuster carries 1.46 × the spring force: keep the spring soft.
- **Bosses:** the adjusters and the plunger sit in bosses on the plate edge (52.9 wide over the adjuster bosses, 30.1 from the axis to the top of the plunger boss, 53.6 high in all): the pusher stroke, its guidance (≥ 3.5) and the captive nut do not fit in the 7 mm between the pocket and the edge.
- **Rods:** V seats with M3 set screws through captive nuts, as on the small plates; the **lower rods are locked from the base face**, so the side faces stay free for the adjuster nuts.
- **Center (`center`):** one of
  - a plain Ø18 bore (`center_d`, 0.4 chamfers on both ends);
  - an **RMS thread** (0.8 in × 36 TPI) for a microscope objective, through the whole carrier (10.25 long), the objective shoulder on the skirt face. The thread leaves 1.84 mm of carrier wall at its narrowest point (Ø24.1, where the cone ends) and 3.56 in front of the balls; `thread_clearance` 0.15 radial and `thread_z_clearance` 0.2 axial as the OPM32 RMS preset, 0.5 entry chamfers. RMS is the only standard thread that fits the neck (M25, M27 and C-mount do not); with `travel` above 1.3 it does not fit either;
  - a **custom thread** (`custom_thread_d` × `custom_thread_pitch`, 60° profile, default M20 × 0.75), cut like the RMS one; it must leave 1.2 of wall at the neck (about Ø21.5 at most with `travel` 1). `part = ring` then makes a retaining ring for that thread (inner diameter `custom_ring_id`, 0 = minor diameter − 3; its `ring_thread_clearance` and `ring_thread_z_clearance` add to the carrier thread clearances): two rings can hold a disc, such as a pinhole, anywhere along the 10.25 of thread;
  - a **lens and a retaining ring** (`center = lens`, as on the [small lens plates](lens_cage_plate_small.md), `lib/lens_seat.scad`). The lens sits in a centering bore (`lens_d` + `lens_fit`) on a flat ledge **at the front** of the carrier (`seat_floor` 2 from the skirt face), and the ring screws in **from the back face**: the carrier prints skirt down, so the floor is on the bed and the ledge is a top surface, not an overhang. The ring can be tightened from the back of the plate through the lip (Ø24.2) without taking the carrier out. Default: a Ø12.7 lens, ring thread M16 × 1 (`thread_margin` 1.5, or `ring_thread_d_set`), ring ID 9.7 = aperture; largest ring thread about M21 (a lens up to about Ø18). The ring must stay inside the carrier, off the lip (asserted).
- **Post:** captive M4 nut 3.5 from the base, the axis 23.5 above the base (the Thorlabs 20.32 does not fit: smallest `post_h` 21.8).

The console gives every size and the screw lengths. `part = assembly` shows the plate, the carrier moved by `show_offset`, the pushers, balls, screws and the spring; `section` cuts it through the plunger or the right adjuster axis.

## Hardware

For the defaults:

- 2× **M4 × 16** cap screw in a [thumbscrew](../thumbscrews/README.md) + 2× M4 nut (adjusters). The knob (9 thick) takes 5 mm of the screw (`knob_l`); the plate needs 9 mm out of it for the full travel. Bare screws (`knob_l` 0): M4 × 10.
- 1× **M4 × 6** cap screw + M4 nut (plunger), 1× compression spring Ø4 (8 free by default: measure yours and set `spring_free_l`; the plunger boss follows it).
- 3× **Ø3.97 steel ball** (5/32 in, from a 608 bearing).
- 2× **M3 × 4** set screw (upper rods, from the side faces), 2× **M3 × 5** set screw (lower rods, from the base face), 4× M3 nut.
- 1× M4 nut and an M4 × 10 set screw as the post stud (it bottoms on the wall behind the nut: the hole stops there).

## Printing and assembly

Single material, black (the skirt and the lip are the light seals).

- **Plate** (`part = plate`): back face on the bed. The lip is the first layers; the pocket walls rise straight. The pusher bores and screw holes are horizontal and round; the nut slots open on the front face.
- **Carrier** (`part = carrier`): skirt on the bed. The cone overhangs 22° from vertical, no supports. Its back face, the sliding face, is the top surface: ironing recommended.
- **Pushers** (`part = pusher`): print 3, back face on the bed. Press a ball into each tip (or glue it with cyanoacrylate). The same pusher goes in all three bores: at the plunger the spring sits in the hole in its back; at the adjusters the screw tip pushes the floor of that hole.
- **Retaining ring** (`part = ring`, from the *Lens and retaining ring* group): thread on the bed, spanner slots up. Put the lens in from the back onto the ledge, then the ring, slots toward you.

Assembly: drop the nuts into their slots from the front (rods, adjusters, plunger, post); start the rod set screws. Put the three pushers in, ball first; put the carrier in from the front onto the lip; then the adjuster screws, the spring and the plunger cap screw. To take the carrier out, back off the plunger screw and lift it out to the front.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, plate, carrier, pusher, ring), `show_offset` (carrier offset in the assembly), `section` (none, plunger, adjuster), `show_dims` |
| Standard | `standard` (30 mm) |
| Travel | `travel` 1 (pocket, carrier, skirt and lip follow from it), `carrier_clear` 0.2 |
| Carrier | `center` (bore, RMS, custom, lens), `center_d` 18, `custom_thread_d` 20, `custom_thread_pitch` 0.75, `thread_clearance` 0.15, `thread_z_clearance` 0.2, `thread_chamfer` 0.5, `cone_angle` 22, `lip_t` 1.5, `skirt_t` 1.5, `skirt_gap` 0.25 |
| Lens and retaining ring | `lens_d` 12.7, `lens_edge_t` 3, `lens_shape`, `lens_center_t`, `lens_flat_down`, `lens_fit` 0.2, `lens_ledge` 1.5, `seat_floor` 2, `lens_play` 0.5, `thread_margin` 1.5, `ring_thread_d_set`, `ring_thread_pitch` 1, `ring_thread_clearance` 0.2, `ring_thread_z_clearance` 0.25, `ring_h` 3, `ring_overlap` 1.5, `custom_ring_id` 0, `ring_slot_w`, `ring_slot_d`, `ring_chamfer` 0.5 |
| Adjusters | `adjuster` (M4, M4 × 0.5, M3), `adjuster_angle` 110, `knob_l` 5 (screw length inside the knob; it changes only the screw, not the printed parts), `ball`, `pusher_d` 6, `pusher_l` 5, `pusher_fit` 0.2, `ball_fit` 0 |
| Plunger | `spring_d` 4, `spring_free_l` 8, `spring_preload` 2 (compression with the carrier centered; it varies ±`travel`) |
| Post mount | `post_h` 23.5, `post_hole_d` (nut 3.5 from the base face, `lib/post_mount.scad`) |
| Rods | `rod_v_angle` 100 (play: `rod_play()` 0.15) |
| Plate | `corner_r`, `edge_chamfer` |

The asserts check the skirt overlap at full travel (≥ 0.5), the walls between every cut (rod bores, set screws and nuts, pusher bores, adjuster and plunger nuts, post nut: ≥ 1.2), the pocket to the rods and the post nut, the pusher guidance, where the ball touches the cone, the carrier wall around the center bore, the spring length and the stock screw lengths. For the defaults the thinnest wall is 2.13, between the lower rod bore and the adjuster nut.

More travel costs center aperture and pusher length: ±1.5 works with `pusher_l` 5.6 (pocket Ø28.8, carrier Ø25.4); ±2 needs `pusher_l` 6.6 and `center_d` ≤ 15.5.

Presets in `xy_cage_plate.json`: 30 mm, ±1 mm; 30 mm, ±1 mm, RMS objective.

## Limits and to test

- **`cone_angle`** is the first thing to test (15–30°): too steep and the lip friction keeps the carrier from following an adjuster that is backed off; too flat and the carrier is held less firmly on the lip.
- **Spring:** not measured yet. The default is Ø4 × 8; the boss grows or shrinks with `spring_free_l - spring_preload`. Check that it does not go solid at the top of its compression (`spring_preload` + `travel`).
- **Ball press fit:** `ball_fit` 0 relies on printed holes coming out small; glue the balls if they are loose.
- **RMS thread:** pitch 0.706, fine for FDM and not printed yet: print [`thread_ring_test`](../test_coupons/README.md) with its RMS preset first and carry the clearance that works over. The carrier prints skirt down, so the thread axis is vertical and its entry is on the bed (the chamfer absorbs the elephant's foot).
- **Heavy optics:** the carrier is held on the lip only by the cone preload (≈ 1.6 × the spring force). A long objective cantilevered in a horizontal cage may lift it off the lip; vertical, or with small objectives, no problem.
- Only the 30 mm standard. Carriers for an LED, a lens or a pinhole come later.
- Printed and working (owner, 2026-12-15): several plates in use, with carriers for an LED, a pinhole and a microscope objective.
