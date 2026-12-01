# XY centering cage plate (30, 50 and 60 mm)

*Part of [OptSys](../../README.md). Same series as the [small lens plates](lens_cage_plate_small.md), the [right-angle mirror mount](../mirror_mounts/README.md) and the [cage cube](../cage_cubes/README.md).*

![30 mm XY plate on ghost rods, carrier moved toward a corner, the two M4 adjusters and the plunger screw](../../docs/xy_cage_plate.png)

A cage plate (30, 50 or 60 mm) whose center moves **±1 mm in every direction** to center an LED or another optic on the axis (Thorlabs CP1XY: ±0.25; HPT1: ±1). The mechanism is the one used to center microscope condensers, with the carrier seat of the owner's Standa centering mount. Design note: [`docs/design/xy_cage_plate.md`](../../docs/design/xy_cage_plate.md) (read "Found while implementing" for what changed from the first estimates).

![Section through the right adjuster: carrier with its skirt and cone on the back lip, ball, pusher, M4 nut and screw](../../docs/xy_cage_plate_section.png)

The text below describes the 30 mm plate; the [50 and 60 mm plates](#50-and-60-mm) follow the same rules.

## How it works

- **Carrier:** a round part (Ø27.6) in a round pocket (Ø30) open to the front. One **spring plunger** at the top pushes it against **two M4 adjusters** at 200° and 340° (110° from the plunger, knobs left and right). The three forces are radial, so they pass through the center and do not turn the carrier.
- **Half V + lip:** each push goes through a printed **pusher** (Ø6 × 5) with a **Ø3.97 steel ball** (from a 608 bearing) pressed into its tip. The balls press a **cone** on the carrier rim (22° from the plate plane, smaller toward the front), which pushes the carrier back onto a flat **lip** at the back of the pocket. The lip sets Z and tilt and closes the back. A ball always touches the cone at the same height, whatever the offset. Above the balls the carrier widens back to its full Ø27.6 along a 45° shoulder that keeps 0.3 from them, so the front of the carrier is solid.
- **Skirt:** a front skirt on the carrier (Ø33.8, 0.25 clear of the face) covers the gap to the pocket: 1.9 mm of overlap centered, 0.9 with the carrier at full travel toward a diagonal; at full travel it stays 0.3 from the rods.
- **Adjusting:** each adjuster moves the carrier across the other adjuster's axis, **1.09 mm per turn** with M4 × 0.7 (0.78 with M4 × 0.5 or M3); the axes are not orthogonal, as on a microscope. Each adjuster carries 1.46 × the spring force: keep the spring soft.
- **Bosses:** the adjusters and the plunger sit in bosses on the plate edge (52.9 wide over the adjuster bosses, 30.1 from the axis to the top of the plunger boss, 53.6 high in all): the pusher stroke, its guidance (≥ 3.5) and the captive nut do not fit in the 7 mm between the pocket and the edge.
- **Rods:** V seats with M3 set screws through captive nuts, as on the small plates; the **lower rods are locked from the base face**, so the side faces stay free for the adjuster nuts.
- **Center (`center`):** a plain Ø18 bore (`center_d_set`), or an **RMS thread** (0.8 in × 36 TPI) for a microscope objective, through the whole carrier (10.25 long), the objective shoulder on the skirt face. The thread leaves 1.84 mm of carrier wall at its narrowest point (Ø24.1, where the cone ends) and 3.56 in front of the balls; `thread_clearance` 0.15 radial and `thread_z_clearance` 0.2 axial as the OPM32 RMS preset, 0.5 entry chamfers. RMS is the only standard thread that fits the neck (M25, M27 and C-mount do not); with `travel` above 1.3 it does not fit either.
- **Post:** captive M4 nut 3.5 from the base, the axis 23.5 above the base (the Thorlabs 20.32 does not fit: smallest `post_h_set` 21.8).

The console gives every size and the screw lengths. `part = assembly` shows the plate, the carrier moved by `show_offset`, the pushers, balls, screws and the spring; `section` cuts it through the plunger or the right adjuster axis.

## 50 and 60 mm

![XY plates for the 30, 50 and 60 mm cages, with ghost rods](../../docs/xy_cage_plate_standards.png)

`standard` sets the rods, the plate width, the pocket, the post height and the center bore; the carrier, the skirt and the lip follow from the pocket and `travel` as on 30 mm. The pushers, adjusters, plunger and rod grip are the same parts and screws.

| | 30 mm | 50 mm | 60 mm |
|---|---|---|---|
| Plate (width × height; over the adjuster bosses) | 44 × 53.6; 52.9 | 64 × 73.6; 71.7 | 74 × 83.6; 81.1 |
| Pocket / carrier / skirt | Ø30 / Ø27.6 / Ø33.8 | Ø50 / Ø47.6 / Ø54 | Ø60 / Ø57.6 / Ø64 |
| Center bore (`center_d_set` 0) | Ø18 | Ø32 | Ø40 |
| Center threads that fit (`center`) | RMS | RMS, L39 | RMS, L39, M42 × 1 |
| Post (`post_h_set` 0): axis above the base | 23.5 | 33.5 | 38.5 |

- **Plate width:** the upper rods are locked from the side faces, and the M3 nut needs 5.8 mm beyond the rod axis plus 1.2 of wall: 7 mm between the rod and the edge. That is why the 30 mm plate is 44 and not 41 (Thorlabs), and why these are **64 and 74**, not 63 / 71.1 as the lens plates (a 71.1 plate leaves 5.55 mm between a rod and its edge).
- **Post height:** for the same reason the lower rod nuts need the base at least 31.8 (50) / 36.8 (60) below the axis, more than half the lens plates (31.5 / 35.55): the plates do not share a post height. The defaults are 1.5 below the square plate, as on 30 mm.
- **Pocket:** as large as the post nut allows with the same 3.3 mm wall as on 30 mm (r 25 / 30, `pocket_r_max`). The skirt is not grown up to the rods as on 30 mm: it stays 1 mm over the plate face at full travel, so it does not cover the nut slots.
- **Travel:** ±2 fits on 50 / 60 with `pusher_l` 7 and a longer spring (e.g. `spring_free_l` 10, `spring_preload` 3); the asserts say what to change.
- **L39 and M42 × 1:** enlarger and camera lenses in the carrier, the lens shoulder on the skirt face (wall at the narrowest point: L39 2.5 on 50, 7.5 on 60; M42 × 1 6.0 on 60). Test the thread with [`thread_ring_test`](../test_coupons/README.md) first, as for RMS.

## Hardware

For the defaults (30 mm; the 50 / 60 mm plates use the same screws, nuts, balls and spring):

- 2× **M4 × 12** thumbscrew (or cap screw) + 2× M4 nut (adjusters).
- 1× **M4 × 6** cap screw + M4 nut (plunger), 1× compression spring Ø4 (8 free by default: measure yours and set `spring_free_l`; the plunger boss follows it).
- 3× **Ø3.97 steel ball** (5/32 in, from a 608 bearing).
- 2× **M3 × 4** set screw (upper rods, from the side faces), 2× **M3 × 5** set screw (lower rods, from the base face), 4× M3 nut.
- 1× M4 nut and an M4 stud for the post.

## Printing and assembly

Single material, black (the skirt and the lip are the light seals).

- **Plate** (`part = plate`): back face on the bed. The lip is the first layers; the pocket walls rise straight. The pusher bores and screw holes are horizontal and round; the nut slots open on the front face.
- **Carrier** (`part = carrier`): skirt on the bed. The cone overhangs 22° from vertical, no supports. Its back face, the sliding face, is the top surface: ironing recommended.
- **Pushers** (`part = pusher`): print 3, back face on the bed. Press a ball into each tip (or glue it with cyanoacrylate). The same pusher goes in all three bores: at the plunger the spring sits in the hole in its back; at the adjusters the screw tip pushes the floor of that hole.

Assembly: drop the nuts into their slots from the front (rods, adjusters, plunger, post); start the rod set screws. Put the three pushers in, ball first; put the carrier in from the front onto the lip; then the adjuster screws, the spring and the plunger cap screw. To take the carrier out, back off the plunger screw and lift it out to the front.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, plate, carrier, pusher), `show_offset` (carrier offset in the assembly), `section` (none, plunger, adjuster), `show_dims` |
| Standard | `standard` (30, 50, 60 mm) |
| Travel | `travel` 1 (pocket, carrier, skirt and lip follow from it), `carrier_clear` 0.2 |
| Carrier | `center` (bore, RMS, L39, M42x1), `center_d_set` (0 = from standard: 18, 32, 40), `thread_clearance` 0.15, `thread_z_clearance` 0.2, `thread_chamfer` 0.5, `cone_angle` 22, `lip_t` 1.5, `skirt_t` 1.5, `skirt_gap` 0.25 |
| Adjusters | `adjuster` (M4, M4 × 0.5, M3), `adjuster_angle` 110, `ball`, `pusher_d` 6, `pusher_l` 5, `pusher_fit` 0.2, `ball_fit` 0, `adj_nut_clearance` 0.2 |
| Plunger | `spring_d` 4, `spring_free_l` 8, `spring_preload` 2 (compression with the carrier centered; it varies ±`travel`) |
| Post mount | `post_h_set` (0 = from standard: 23.5, 33.5, 38.5), `post_nut_depth` 3.5, `post_hole_d`, `post_hole_extra`, `post_nut_clearance` |
| Rods | `rod_play` 0.2, `rod_v_angle` 100, `rod_nut_clearance` 0.2 |
| Plate | `corner_r`, `edge_chamfer` |

The asserts check the skirt overlap at full travel (≥ 0.5), the walls between every cut (rod bores, set screws and nuts, pusher bores, adjuster and plunger nuts, post nut: ≥ 1.2), the pocket to the rods and the post nut, the pusher guidance, where the ball touches the cone, the carrier wall around the center bore, the spring length and the stock screw lengths. For the defaults the thinnest wall is 2.13, between the lower rod bore and the adjuster nut.

More travel costs center aperture and pusher length: ±1.5 works with `pusher_l` 5.6 (pocket Ø28.8, carrier Ø25.4); ±2 needs `pusher_l` 6.6 and `center_d_set` ≤ 15.5 (30 mm).

Presets in `xy_cage_plate.json`: 30 mm, ±1 mm; 30 mm, ±1 mm, RMS objective; 50 mm, ±1 mm; 60 mm, ±1 mm; 60 mm, ±1 mm, L39 enlarger lens.

## Limits and to test

- **`cone_angle`** is the first thing to test (15–30°): too steep and the lip friction keeps the carrier from following an adjuster that is backed off; too flat and the carrier is held less firmly on the lip.
- **Spring:** not measured yet. The default is Ø4 × 8; the boss grows or shrinks with `spring_free_l - spring_preload`. Check that it does not go solid at the top of its compression (`spring_preload` + `travel`).
- **Ball press fit:** `ball_fit` 0 relies on printed holes coming out small; glue the balls if they are loose.
- **RMS thread:** pitch 0.706, fine for FDM and not printed yet: print [`thread_ring_test`](../test_coupons/README.md) with its RMS preset first and carry the clearance that works over. The carrier prints skirt down, so the thread axis is vertical and its entry is on the bed (the chamfer absorbs the elephant's foot).
- **Heavy optics:** the carrier is held on the lip only by the cone preload (≈ 1.6 × the spring force). A long objective cantilevered in a horizontal cage may lift it off the lip; vertical, or with small objectives, no problem.
- 30, 50 and 60 mm (16 and 70 mm later). Carriers for an LED, a lens or a pinhole, and a QM42 / BQ42 receptor in the carrier, come later.
- **50 / 60 mm:** checked in CAD only (walls; each part one watertight body; at full travel in 12 directions plate ∩ carrier is only the contact on the lip, plate ∩ pushers and carrier ∩ pushers are empty, and the balls touch the cone).
- Not printed yet.
