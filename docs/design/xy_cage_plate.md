# Design: XY centering plate, 30 mm (`xy_cage_plate`)

Status: **agreed with the owner (2026-12-01), not implemented.** Numbers marked "≈" are first estimates to confirm in CAD.

A 30 mm cage plate whose center moves **±1 mm in X and Y** to center something on the optical axis: an LED first, other optics later. It belongs to the 30 mm series ([small lens plates](lens_cage_plate_small.md), [right-angle mirror mount](mirror_mount_right_angle.md), [cage cube](cage_cube.md), [cage post mount](cage_post_mount.md)) and shares their rod grip and post mount.

The mechanism is the one used to center microscope condensers: a round **carrier** in a pocket, pushed by **one spring plunger** against **two adjusting screws**, about 120° apart. All three forces are radial on a round carrier, so they pass through its center and do not turn it.

## References

- **Thorlabs CP1XY:** stainless steel flexure plate, **±0.25 mm**, fine-pitch (0.20) adjusters, SM05 (½ in) thread in the center. Nested frames cut through the thickness, adjusters off center (top and left).
- **Thorlabs HPT1:** ±1 mm in a 30 mm cage, Ø1 in optics.
- **Thorlabs CXY2A:** ±2 mm, but on the 60 mm cage.
- Microscope condenser centering: two thumbscrews at the front, a spring plunger at the back.

So ±1 mm is already at the top of what 30 mm commercial parts offer.

## Considered: monolithic flexure (paused)

Analyzed first and paused by the owner in favor of the carrier; kept here because the numbers apply to any printed flexure.

- Strain in a parallel-guided blade: ε ≈ 3·t·δ/L². Steel flexures work at ~0.1–0.2 %; printed PLA / PETG at an estimated ~0.7–1 % under sustained load. For δ = 1: t 0.8 needs L ≥ ~18–20; t 1.2 needs L ≥ ~24; folded blades (δ/2 per leg) halve the strain.
- Printing is good for flexures: everything is 2.5D (slots through the plate printed flat), so the blades are vertical walls bent along the filament, never across layers. Slots must be ≥ ~1.3–1.5 wide (the blade moves sideways δ).
- A push screw needs a bias: printing the stage offset doubles the blade deflection, so the blades would only guide and a spring would provide the preload.
- Drawn in 44 × 44 (nested X frame and Y stage, adjusters off center, tension spring at ~127° because the rods block the diagonals): the blades come out ~13–15 mm long, ~1–1.4 % strain at ±1 mm, and the center is only Ø10. Options were folded blades or ±0.7 mm on 30. A one-blade test coupon (t 0.8 / 1.2 × L 13 / 15 / 18, straight and folded) would settle it if the idea comes back.

## Agreed decisions

- **Condenser layout:** one compression spring plunger and two M4 adjusters. Plunger **at the top** (90°), adjusters at **200° and 340°** (knobs left and right, slightly below center), **post at the bottom**. The owner first wanted the plunger at the bottom (it is the part touched least), but there it takes the place of the post.
- **Adjusters at ±110° from the plunger, not ±120°:** at 120° the captive nut of each adjuster runs into a rod. At 110° the screw axis passes ~9 mm from the rod center and the nut keeps ~2.3 mm of wall. The angles are 110 / 140 / 110.
- **The plunger does not point at a rod:** there is only ~2.5 mm between the pocket and a rod on the diagonal, and a spring seated on a rod would load the rod and fall apart when the rods come out. It sits in the middle of the top edge, between two rods.
- **Contacts: printed pusher + steel ball + V groove** (below). The same pusher is used three times.
- **Removable carrier** located by the three balls in a V groove: no lips, no print-in-place. Interchangeable carriers are how the center mount gets defined.
- **Light skirts** on both faces: a front skirt on the carrier, a back skirt on a ring screwed onto a short external thread at the back of the carrier.
- **Travel is a parameter** (`travel`, ±1 by default); pocket, carrier and skirts follow from it, with asserts.
- **Back thread is a parameter** for now (≈ M28 × 1.5, 3 long). It may become an OptSys interface later, together with the owner's pending idea for tube faces.
- Captive nuts, no inserts; single material (black, for the skirts); V seat for the rods.

## Geometry (30 mm, front view, optical axis +Z)

| Feature | Rule | 30 mm default |
|---|---|---|
| Plate | 44 wide, 10 thick; bottom edge at `post_h` | 44 × 45.5 (22 top, 23.5 bottom) |
| Pocket | through, round, radius `pocket_r`; assert the skirt overlap (below) and the wall to the rod bores on the diagonal | r **15** (rod surface on the diagonal at r 18.21) |
| Carrier | round, radius `pocket_r − travel − carrier_clear` | Ø**27.6** (`carrier_clear` 0.2) |
| V groove | 90°, around the carrier rim, centered in the plate thickness; depth so the Ø4 ball sits with its center just outside the rim | depth ≈ 2 |
| Center | plain bore in the first carrier (`center_d`); other carriers later | up to ≈ Ø18 |
| Adjusters | M4 (`adjuster`), radial at 90° ± 110°, captive nut open to the front face; flat screw tip on the pusher | exit the side faces at y ≈ −8 |
| Plunger | radial at 90°, in a boss on the top edge (only 7 mm between pocket and edge) | boss ≈ 8.5 high, ≈ 10 wide |
| Post | captive M4 nut 3.5 from the bottom face, as the small plates | `post_h` **23.5**: 1.8 mm from the nut to the pocket |

**Why `post_h` 23.5:** with the bottom edge at 22 (square plate) the post nut (3.5 from the edge, 3.2 thick) would reach 15.3 from the axis, inside a 15.5 pocket. 23.5 leaves 1.8 mm of wall with `pocket_r` 15. The Thorlabs 20.32 cut cannot be done on this plate (assert). Assert also that the post stud cannot reach the carrier.

## Contacts

Section through the plunger axis, from the outside in:

- **Plunger:** M4 cap screw (sets the preload; captive nut in the boss, slot open to the front face) → **compression spring** Ø`spring_d` (owner has Ø3 or Ø4, to be measured: OD, free length, wire), guided inside a **blind hole in the back of the pusher** → **pusher** → ball → carrier groove. The pusher bore (Ø6.2) runs ≈ 1.5 mm into the boss to leave stroke, then narrows to the spring bore.
- **Pusher:** printed cylinder Ø6 (≈ 6 long, `pusher_d`, `pusher_l`) sliding in a Ø6.2 bore, with a **Ø3.97 (5/32 in) ball from a 608 bearing** pressed into a socket in its tip (or glued with cyanoacrylate). The pusher makes the stroke; the ball only rolls / slides in the groove. It must stay guided ≥ 3.5 mm over the whole stroke: set the nut positions for that.
- **Adjusters:** the same pusher without spring. The flat tip of the M4 pushes its back face, so the screw rotation does not reach the ball.
- **V groove:** the three balls locate the carrier in X / Y, **in Z and in tilt**. A sideways movement of the carrier relative to a ball runs along the groove, so nothing binds. To remove the carrier, back off the plunger screw.

Rejected: a loose ball without a pusher (needs Ø5–6 to stay in its bore over a 2.2 mm stroke, no guidance, could slip out of the groove); a MR84 roller on a fork (plunger only, bulky, no Z location); a commercial ball plunger (small ones usually have too little stroke).

Forces: with the adjusters at ±110° from the plunger, each adjuster carries ≈ 1.5 × the spring force (1 × at 120°). Each adjuster moves the carrier perpendicular to the other adjuster's axis, ≈ 1.1 mm per turn with M4 × 0.7; the axes are not orthogonal, as on a microscope. Keep the spring soft (a few N): with no flexure it only has to overcome friction, and the ball on PLA is a near point contact that could dent under a high sustained load.

## Skirts and back ring

- The annular gap between carrier and pocket (0.2–2.2 mm) lets light through. A skirt on each face covers it, `skirt_gap` (0.25) clear of the plate face: the groove sets Z, the skirts never touch.
- **The rods set the skirt size:** nothing stops the carrier turning about Z, so the skirts must be round. On the diagonal a rod is at r 18.21, so `skirt_r ≤ 18.21 − travel − skirt_clear` (0.3) = **16.9 (Ø33.8)**.
- Overlap of the skirt on the plate face, worst case (carrier at full travel toward a diagonal): `skirt_r − travel − pocket_r` = 0.9 with the defaults (1.9 centered). Assert ≥ `skirt_overlap_min` (0.5).
- **Front skirt** is part of the carrier, which prints skirt down on the bed (the V groove is then a 45° overhang, no supports). **Back skirt** is a ring with an internal thread that screws onto a short external thread at the back of the carrier (`back_thread`, `z_clearance` from `lib/threads.scad`). Assembly: carrier in from the front, ring on from the back, then the pushers and the plunger.
- Each skirt stands ≈ 1.8 proud of its plate face. Neither touches the captive nuts (r ≥ 18.5) or the post nut.

### What the travel costs

Every mm of travel grows the pocket by 1 and shrinks the skirt by 1, so the worst-case skirt overlap drops by 2 per mm. Keeping ≥ 0.5 overlap:

| `travel` | `pocket_r` | Carrier | Center | Skirt |
|---|---|---|---|---|
| ±1 | 15 | Ø27.6 | ≈ Ø18 | Ø33.8 |
| ±1.5 | 14.4 | Ø25.4 | ≈ Ø16 | Ø32.8 |
| ±2 | 13.4 | Ø22.4 | ≈ Ø13 | Ø31.8 |

More travel also needs a longer plunger stroke (2 × `travel`: longer spring, taller boss) and longer pushers. Bigger travel with Ø1 in optics belongs to a 60 / 70 version.

## Customizer (groups by use)

Output (`part`: assembly with ghost rods, balls and springs; plate, carrier, back_ring, pusher; `section`; `show_dims`), Standard (30mm), Travel (`travel`, `carrier_clear`), Carrier (`center_d`, skirts, `back_thread`), Adjusters (`adjuster` M4, `adjuster_angle` 110, `pusher_d`, `pusher_l`, `ball_d` 3.97), Plunger (`spring_d`, `spring_free_l`, boss), Post mount (`post_h` 23.5), Rods (as the small plates), Quality.

`echo`: carrier and pocket sizes, skirt overlap (centered / worst), travel per turn, spring compression range and the recommended screw lengths.

## Hardware (estimate)

- 2× M4 thumbscrew + 2× M4 nut (adjusters), 1× M4 screw + nut (plunger cap), 1× M4 nut (post).
- 3× Ø3.97 balls (from a 608), 1× compression spring Ø3–4.
- Rod grip as the small 30 mm plate (M3 set screws + nuts).

## To check in CAD

- The adjuster nut slots against the rod set screw nut slots on the side faces (≈ 1 mm apart at first estimate: adjusters exit at y ≈ −8, the lower rod set screw at y = −15).
- Pusher guidance ≥ 3.5 mm at both ends of the stroke, at the adjusters and at the plunger.
- V groove depth and ball position: ball center inside the pusher bore direction, contacts on both flanks over the whole travel.
- Wall from the pocket to the rod bores on the diagonal (≈ 3.2 with `pocket_r` 15).
- Skirt overlap and clearances to the rods at full travel in every direction.

## Later

- Carriers with other center mounts: LED holder, `lens_seat` lens, pinhole; accessories on the back thread.
- 16 mm and 60 / 70 mm versions (more travel, Ø1 in optics).
