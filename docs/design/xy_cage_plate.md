# Design: XY centering plate, 30 mm (`xy_cage_plate`)

Status: **agreed with the owner (2026-12-01); implemented in `parts/cage_plates/xy_cage_plate.scad` (50 and 60 mm added the same day: last section) (README `parts/cage_plates/xy_cage_plate.md`), not printed yet.** Read "Found while implementing" at the end: it overrides the geometry below where they differ (bosses on the side faces for the adjusters, lower rods locked from the base face, pusher 5 long, plunger boss sized from the spring). Revised the same day after the owner's Standa centering mount: a half V (cone) against a flat lip in the plate replaces the full V groove and the threaded back ring, so the plate and the carrier are the only two printed parts besides the pushers. Numbers marked "≈" are first estimates to confirm in CAD.

A 30 mm cage plate whose center moves **±1 mm in X and Y** to center something on the optical axis: an LED first, other optics later. It belongs to the 30 mm series ([small lens plates](lens_cage_plate_small.md), [right-angle mirror mount](mirror_mount_right_angle.md), [cage cube](cage_cube.md), [cage post mount](cage_post_mount.md)) and shares their rod grip and post mount.

The mechanism is the one used to center microscope condensers: a round **carrier** in a pocket, pushed by **one spring plunger** against **two adjusting screws**, about 120° apart. All three forces are radial on a round carrier, so they pass through its center and do not turn it.

## References

- **Thorlabs CP1XY:** stainless steel flexure plate, **±0.25 mm**, fine-pitch (0.20) adjusters, SM05 (½ in) thread in the center. Nested frames cut through the thickness, adjusters off center (top and left).
- **Thorlabs HPT1:** ±1 mm in a 30 mm cage, Ø1 in optics.
- **Thorlabs CXY2A:** ±2 mm, but on the 60 mm cage.
- Microscope condenser centering: two thumbscrews at the front, a spring plunger at the back.
- **Standa centering mount (the owner's, photographed 2026-12-01):** round body with two knurled adjusters and one spring plunger at ~120°, ball / pointed tips. The carrier ring has a **conical (chamfered) outer edge on one side**: the tips press on the cone, which centers the ring and pushes it axially against a flat seat in the body. That "half V" is the model for this plate.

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
- **Contacts: printed pusher + steel ball on a half V** (below). The same pusher is used three times.
- **Two printed parts:** the plate, with a **back lip** that is both the flat seat of the carrier and the back light seal, and the **carrier**, with the front skirt and a conical rim. The balls press the cone, which pushes the carrier back against the lip (Standa). Removable carrier, no print-in-place, no back ring. Interchangeable carriers are how the center mount gets defined.
- **Light:** front skirt on the carrier; at the back the carrier slides in contact with the plate lip.
- **Travel is a parameter** (`travel`, ±1 by default); pocket, carrier and skirts follow from it, with asserts.
- No back thread any more (it was only there to close the back). An interface for accessories on the carrier can come later, together with the owner's pending idea for tube faces.
- Captive nuts, no inserts; single material (black, for the skirts); V seat for the rods.

## Geometry (30 mm, front view, optical axis +Z)

| Feature | Rule | 30 mm default |
|---|---|---|
| Plate | 44 wide, 10 thick; bottom edge at `post_h` | 44 × 45.5 (22 top, 23.5 bottom) |
| Pocket | round, radius `pocket_r`, open to the front; assert the skirt overlap (below) and the wall to the rod bores on the diagonal | r **15** (rod surface on the diagonal at r 18.21) |
| Back lip | flat ring at the back face, `lip_t` thick, inner radius `lip_r` ≤ carrier radius − travel − `lip_overlap` (0.5); the carrier slides on it | `lip_t` ≈ 1.5–2, `lip_r` ≤ 12.3 |
| Carrier | round, radius `pocket_r − travel − carrier_clear` | Ø**27.6** (`carrier_clear` 0.2) |
| Cone (half V) | on the carrier rim, radius decreasing toward the front, so the ball pushes the carrier back onto the lip; contact normal at `cone_angle` from the plate plane | `cone_angle` **22°** (see Friction) |
| Center | plain bore in the first carrier (`center_d`); other carriers later | up to ≈ Ø18 |
| Adjusters | M4 (`adjuster`), radial at 90° ± 110°, captive nut open to the front face; flat screw tip on the pusher | exit the side faces at y ≈ −8 |
| Plunger | radial at 90°, in a boss on the top edge (only 7 mm between pocket and edge) | boss ≈ 8.5 high, ≈ 10 wide |
| Post | captive M4 nut 3.5 from the bottom face, as the small plates | `post_h` **23.5**: 1.8 mm from the nut to the pocket |

**Why `post_h` 23.5:** with the bottom edge at 22 (square plate) the post nut (3.5 from the edge, 3.2 thick) would reach 15.3 from the axis, inside a 15.5 pocket. 23.5 leaves 1.8 mm of wall with `pocket_r` 15. The Thorlabs 20.32 cut cannot be done on this plate (assert). Assert also that the post stud cannot reach the carrier.

## Contacts

Section through the plunger axis, from the outside in:

- **Plunger:** M4 cap screw (sets the preload; captive nut in the boss, slot open to the front face) → **compression spring** Ø`spring_d` (owner has Ø3 or Ø4, to be measured: OD, free length, wire), guided inside a **blind hole in the back of the pusher** → **pusher** → ball → carrier cone. The pusher bore (Ø6.2) runs ≈ 1.5 mm into the boss to leave stroke, then narrows to the spring bore.
- **Pusher:** printed cylinder Ø6 (≈ 6 long, `pusher_d`, `pusher_l`) sliding in a Ø6.2 bore, with a **Ø3.97 (5/32 in) ball from a 608 bearing** pressed into a socket in its tip (or glued with cyanoacrylate). The pusher makes the stroke; the ball only rolls / slides on the cone. It must stay guided ≥ 3.5 mm over the whole stroke: set the nut positions for that.
- **Adjusters:** the same pusher without spring. The flat tip of the M4 pushes its back face, so the screw rotation does not reach the ball.
- **Half V + lip:** the three balls locate the carrier in X / Y and preload it against the lip; **the lip sets Z and tilt** (a printed flat, so the carrier is as square to the axis as the lip is flat). A sideways movement of the carrier relative to a ball runs around the cone, so nothing binds. To remove the carrier, back off the plunger screw and lift it out to the front.
- First design (superseded the same day): a full 90° V groove around the carrier, located by the balls in X / Y / Z / tilt; it needed a back skirt on a threaded ring to close the back, so three printed parts.

Rejected: a loose ball without a pusher (needs Ø5–6 to stay in its bore over a 2.2 mm stroke, no guidance); a MR84 roller on a fork (plunger only, bulky, no Z location); a commercial ball plunger (small ones usually have too little stroke).

### Friction: why the cone is steep

Each contact pushes the carrier back by its radial force × tan(`cone_angle`). With each adjuster carrying ≈ 1.5 × the spring force S, the total push onto the lip is ≈ 4·S·tan θ, and the lip friction μ·4·S·tan θ must stay well below S, or the carrier stays put when an adjuster is backed off (the spring cannot drag it). With printed PLA on PLA, μ ≈ 0.3: at 45° the friction is ≈ 1.2 S (sticks); at **22°** ≈ 0.5 S. Standa's metal parts can use a flatter cone; ours cannot. `cone_angle` is the first thing to test (range ≈ 15–30°); a lower angle also lowers the axial hold, which only needs to keep the carrier on the lip.

Forces: with the adjusters at ±110° from the plunger, each adjuster carries ≈ 1.5 × the spring force (1 × at 120°). Each adjuster moves the carrier perpendicular to the other adjuster's axis, ≈ 1.1 mm per turn with M4 × 0.7; the axes are not orthogonal, as on a microscope. Keep the spring soft (a few N): with no flexure it only has to overcome friction, and the ball on PLA is a near point contact that could dent under a high sustained load.

## Front skirt and back lip

- The annular gap between carrier and pocket (0.2–2.2 mm) lets light through. At the back the carrier slides in contact with the lip, which closes it. At the front, a skirt on the carrier covers it, `skirt_gap` (0.25) clear of the plate face (the lip sets Z; the skirt never touches).
- **The rods set the skirt size:** nothing stops the carrier turning about Z, so the skirts must be round. On the diagonal a rod is at r 18.21, so `skirt_r ≤ 18.21 − travel − skirt_clear` (0.3) = **16.9 (Ø33.8)**.
- Overlap of the skirt on the plate face, worst case (carrier at full travel toward a diagonal): `skirt_r − travel − pocket_r` = 0.9 with the defaults (1.9 centered). Assert ≥ `skirt_overlap_min` (0.5).
- **Printing:** the plate prints **back face down**, so the lip is the first layers and the pocket walls rise straight (no overhang). The carrier prints **skirt down**: the cone then widens upward at 22° from vertical, no supports; its back face (the sliding face) is a top surface: ironing recommended.
- Assembly: pushers and balls in, carrier in from the front onto the lip, plunger spring and cap screw.
- The skirt stands ≈ 1.8 proud of the front face and does not touch the captive nuts (r ≥ 18.5) or the post nut. The lip does not reduce the center aperture (≈ Ø18 < 2 × `lip_r`).

### What the travel costs

Every mm of travel grows the pocket by 1 and shrinks the front skirt by 1, so the worst-case skirt overlap drops by 2 per mm. Keeping ≥ 0.5 overlap:

| `travel` | `pocket_r` | Carrier | Center | Skirt |
|---|---|---|---|---|
| ±1 | 15 | Ø27.6 | ≈ Ø18 | Ø33.8 |
| ±1.5 | 14.4 | Ø25.4 | ≈ Ø16 | Ø32.8 |
| ±2 | 13.4 | Ø22.4 | ≈ Ø13 | Ø31.8 |

More travel also needs a longer plunger stroke (2 × `travel`: longer spring, taller boss) and longer pushers. Bigger travel with Ø1 in optics belongs to a 60 / 70 version.

## Customizer (groups by use)

Output (`part`: assembly with ghost rods, balls and springs; plate, carrier, pusher; `section`; `show_dims`), Standard (30mm), Travel (`travel`, `carrier_clear`), Carrier (`center_d`, `cone_angle`, skirt, `lip_t`, `lip_r`), Adjusters (`adjuster` M4, `adjuster_angle` 110, `pusher_d`, `pusher_l`, `ball_d` 3.97), Plunger (`spring_d`, `spring_free_l`, boss), Post mount (`post_h` 23.5), Rods (as the small plates), Quality.

`echo`: carrier and pocket sizes, skirt overlap (centered / worst), travel per turn, spring compression range and the recommended screw lengths.

## Hardware (estimate)

- 2× M4 thumbscrew + 2× M4 nut (adjusters), 1× M4 screw + nut (plunger cap), 1× M4 nut (post).
- 3× Ø3.97 balls (from a 608), 1× compression spring Ø3–4.
- Rod grip as the small 30 mm plate (M3 set screws + nuts).

## To check in CAD

- The adjuster nut slots against the rod set screw nut slots on the side faces (≈ 1 mm apart at first estimate: adjusters exit at y ≈ −8, the lower rod set screw at y = −15).
- Pusher guidance ≥ 3.5 mm at both ends of the stroke, at the adjusters and at the plunger.
- Cone and ball: contact on the cone over the whole travel, the pusher axis height in the plate set so the contact sits mid-cone; lip flatness (top surface of the first layers).
- Wall from the pocket to the rod bores on the diagonal (≈ 3.2 with `pocket_r` 15).
- Skirt overlap and clearances to the rods at full travel in every direction.

## Later

- Carriers with other center mounts: LED holder, `lens_seat` lens, pinhole; an accessory interface on the carrier (an RMS thread is done).
- 16 mm and 60 / 70 mm versions (more travel, Ø1 in optics).

## Found while implementing (2026-12-01)

Checked in CAD with sections (`section`: plunger, adjuster), numerically (the wall asserts work on XY polygons of every cut), with Manifold intersections at full travel in 12 directions (plate ∩ carrier, plate ∩ pushers, carrier ∩ pushers all empty; the balls touch the cone: they intersect it 0.03 mm larger and not 0.02 mm smaller) and on Manifold renders (each part watertight, one body).

### Changes agreed with the owner during implementation

- **Adjuster bosses (the channel did not fit):** along the 340° axis there are only 8.4 mm from the pocket (r 15) to the side face (r 23.4). The adjuster needs 3.5 of guidance + 2 of stroke + 3.4 of nut + 1.2–1.5 of wall ≈ 10.1–10.4: without bosses the guidance would be 0.4 mm. Each adjuster now sits in a boss along its axis, 11 wide, ending 26.1 from the center (52.9 over both bosses), like the plunger boss.
- **Lower rods locked from the base face:** with the bosses, the adjuster nut moves out and came ~0.4 mm from the nut slot of the lower rod set screw (at y = −15; without bosses the wall was ~1.3, close to the estimated ~1). The lower rods are now pushed up into a V with its apex toward the center by M3 set screws from the base face (M3 × 5; nut 2.7 from the base). All four rods stay locked; the side faces are free for the adjusters. Thinnest wall now: lower rod bore to the adjuster nut, 2.13.
- **`post_h`:** the note's 1.8 mm at 23.5 measured the post nut as starting 3.5 from the base; centered there (as on the small plates), 23.5 leaves 3.3 to the pocket and 22 leaves 1.8. Default kept at 23.5; the assert is computed from the walls (post nut ≥ 1.2 from the pocket, lower rod set screw nuts ≥ 1 from the base): smallest `post_h` **21.8**. The Thorlabs 20.32 does not fit (0.12 to the pocket).

### Geometry as built (defaults)

- **Pocket, carrier, skirt, lip:** as the table above: pocket Ø30, carrier Ø27.6, skirt Ø33.8 (overlap 1.9 centered, 0.9 worst; 0.31 from the rods at full travel), lip Ø24.6 × 1.5. `pocket_r = min(15, skirt_r − travel − 0.5)`, so ±1.5 and ±2 give the table's sizes.
- **Pusher axes** at mid-thickness (z 5). The ball touches the cone at z 4.26 whatever the offset (the carrier is on the lip, the cone is round), so "contact over the whole travel" holds by construction. The cone runs from the back face (z 1.5) to z 5.78; there a 45° shoulder that keeps `ball_clear` (0.3) from the balls takes the carrier back to its full Ø27.6 at z 7.5, up to the skirt (owner, after the first version: the first carrier went on as a Ø23.1 neck up to the skirt, the cone symmetric about the contact). The narrowest point is where the cone ends, Ø24.1: the carrier wall around Ø18 is 3.07 (center bore up to Ø21.7). In print orientation (skirt down) the shoulder narrows upward, no overhang.
- **Pusher Ø6 × 5** (not 6): guided 3.93 at the innermost position, 5 at the outermost (the minimum is 4.6 for 3.5 of guidance; 5 keeps a margin and shortens the bosses). Ball socket 2.39 deep (ball center 0.4 inside the tip face). The tip face clears the cone by 1.33.
- **One pusher for all three bores,** with the spring hole (Ø4.4 × 1.8) in its back: at the adjusters the M4 tip enters that hole and pushes its floor (it pushes the back face instead when the screw is wider than the hole, e.g. a Ø3 spring). `part = pusher` is one pusher: print 3.
- **Adjusters:** M4 nut right behind the pusher bore (bore to r 21.2, nut 21.2–24.6, end wall 1.5). M4 × 12 thumbscrew or cap screw (head 3–5 mm off the boss over the travel). 1.09 mm per turn, 1.46 × the spring force each.
- **Plunger boss sized from the spring:** the nut is placed so that, with an M4 × 6 cap screw seated, the spring is `spring_free_l − spring_preload` long with the carrier centered (Ø4 × 8, preload 2: 5 to 7 long, compression 1 to 3; the screw can back out 1.1 with the nut fully engaged). Boss 8.1 above the plate (the note estimated 8.5). The spring is not measured yet.
- **RMS thread in the carrier (owner, after the first version):** `center = RMS` cuts an RMS thread (Ø20.32 × 0.706, clearance 0.15 + 0.2 axial as the OPM32 RMS preset, 0.5 chamfers) through the whole carrier; the objective shoulder seats on the skirt face. 1.84 mm of wall at the narrowest point (Ø24.1, where the cone ends), 3.56 in front of the balls; it fits up to `travel` 1.3; M25 / M27 / C-mount do not fit the 30 mm carrier. Risk: a heavy objective in a horizontal cage may lift the carrier off the lip (axial hold ≈ 1.6 × the spring force).
- **Library:** `lib/hardware.scad` gained the nominal screw diameter (`screw_d`), a new column in the metric table; the CSG of every other part is unchanged.

## 50 and 60 mm (2026-12-01, to review with the owner)

Made while the owner was away; the 30 mm plate is unchanged (CSG of every part and preset compared identical). The mechanism, pushers, screws and spring are the same; the standard sets the plate (`XY_STD` table in the part).

- **Plate width 64 / 74, not the 63 / 71.1 of the lens plates:** the upper rods are locked from the side faces and the M3 nut needs 5.8 beyond the rod axis plus 1.2 of wall, the same rule that makes the 30 mm plate 44 instead of 41. A 71.1 plate leaves only 5.55 between a rod and its edge.
- **Post height (`post_h_set`, 0 = from standard) 33.5 / 38.5,** 1.5 below the square plate as on 30 mm. Half the lens plate (31.5 / 35.55) does not fit: the lower rod set screw nuts need 31.8 / 36.8.
- **Pocket r 25 / 30** (`pocket_r_max`, as large as the post nut allows with the 3.3 wall of the 30 mm plate): carrier Ø47.6 / Ø57.6. **Skirt:** on 30 mm it is as large as the rods allow; on the larger plates that would reach past the plate edges and over the nut slots, so it is now `min(rods, pocket + travel + 1)` (the same Ø33.8 on 30 mm): Ø54 / Ø64, 1 mm over the face at full travel.
- **Center:** `center_d_set` (0 = from standard: 18 / 32 / 40, about 3 mm of wall at the neck as on 30 mm; 0 no longer means "no bore"). `center` gained **L39** (enlarger lenses, 50 / 60) and **M42 × 1** (60 only; on 50 it leaves 1.0 of wall). The QM42 / BQ42 receptor in the carrier agreed for a larger version is **not** done: its lock screw has nowhere to go in a carrier that moves, to design with the owner.
- ±2 mm fits on 50 / 60 with `pusher_l` 7 and a longer spring (`spring_free_l` 10, `spring_preload` 3).
- Checked: asserts for bore / RMS / L39 / M42 × 1 and travel 1 and 2; each part one watertight body; at full travel in 12 directions plate ∩ carrier is only the zero-volume contact on the lip, plate ∩ pushers and carrier ∩ pushers are empty, and the balls touch the cone (they intersect it 0.06 larger, not 0.04 smaller).
