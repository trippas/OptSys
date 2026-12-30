# Design: compact kinematic mount (`mirror_mount_kinematic`)

Status: **agreed with the owner (2026-12-09); implemented.** The answers to the open questions are at the end; they override the proposals where they differ.

Print result (owner, 2026-12-15): works.

**Print result (owner, 2026-12-15): works very well.**

A small tip/tilt mount on a post, for a ½" round optic or a cut mirror. Modelled on the Edmund Optics TechSpec "SM kinematic mount 2-screw" (#34720 for a 12.5 mm optic, #34722 flat): an L-shaped fixed body, a square moving plate in front of it, two adjusters and a pivot at the corners of the L, springs between body and plate; the beam passes through the open corner of the L. Reference: 23 × 23 body, 23.5 plate, 19.3 deep, M3 × 0.2 fine adjusters with M3 lock set screws, 2 × M4 mounting holes.

## Agreed decisions (owner, 2026-12-09)

- **Standalone block on a post**, not a cage plate. Captive M4 nut in the bottom face (post Ø12.7, M4 on top). The [cage post mount](../../parts/cage_mounts/README.md) and the post height set the alignment with the cage.
- **Optic, kept simple as the reference** (`optic`):
  - `round`: a bore for a round optic (Ø12.7 by default, `optic_d`), held by one **M3 set screw in the plate corner**, through a captive nut, as in the photo of #34720.
  - `flat`: a plain flat front face to tape a cut mirror on (#34722).
- **Adjusters: stock M3 × 0.5 screws, each held by two captive nuts** in the body, for a longer engagement (the screw stays parallel to its axis and wobbles less) and an **axial phase offset**: the nuts are `n · P + δ` apart, in slots without axial play, so the screw loads them in opposite directions and the thread backlash is taken out, with a friction set by δ.
- **Spring pins in open grooves** (as on the right-angle mount plate), not through holes: the pin (steel wire, nail, paper clip) lies in a groove shaped like it across the spring channel.
- From the right-angle mount: **every contact is metal** (steel balls in 90° cones, flat screw tips, steel pins), extension springs Ø4 cut to length, captive nuts, single material (PETG preferred for the constant spring load).

## Design

### Layout

Coordinates: optical axis +Z, plate front face at the highest Z, the L elbow at +X / −Y (front view as the Edmund drawing: elbow bottom right).

| Feature | Proposal | Ø12.7 default |
|---|---|---|
| Size `S` (body and plate, square) | computed from the optic: the open corner of the L must clear the optic bore plus a wall; the leg width `w` from the nut slots and ball cones | S ≈ 30, w ≈ 10 (Edmund 23: we need room for two printed nut slots and cones) |
| Pivot **P** | ball between a cone in the body and a cone in the plate, at the elbow corner | (S − c, c), c = w / 2 |
| Adjuster **A** | top of the vertical leg: tilt about X | lever S − 2c = 20 |
| Adjuster **B** | end of the horizontal leg: tilt about Y | lever 20, axes orthogonal |
| Contacts | flat screw tip on a steel ball glued in a cone in the plate back (as the right-angle mount, mirrored: here the screws are in the body) | 3/16" balls |
| Plate-to-body gap | 1.5 | |
| Depth | plate ≈ 6 (optic seat, cones) + gap 1.5 + body ≈ 12 (two nut slots) | ≈ 20 (Edmund 19.3) |

Resolution with M3 × 0.5 and lever 20: **25 mrad (1.4°) per turn** (the beam turns twice). Edmund's M3 × 0.2 on a ~15 lever: ~13 mrad. Coarser, but a quarter turn is still 6 mrad; fine for alignment. The lever grows with `S` for larger optics.

### Double nut (anti-backlash)

- M3 nut: 5.4 across flats, 2.3 thick (`lib/hardware.scad`). Two nuts on the screw axis with a printed wall between them, centre distance `n · 0.5 + δ` (about 4.5 + δ), slots entering from a side face (the slot axis across the screw).
- The slot width along the screw is the nut thickness plus `nut_z_fit`. **The preload is δ minus that fit:** if the slot has more axial play than δ, the nuts just float and nothing happens. So the slots must be tight, and δ chosen by test.
- Note: the spring already pushes the screw tip one way, which removes the backlash in normal use (as on the right-angle mount). The double nut adds **parallelism** (two supports ~7 mm apart instead of one 2.3 nut) and **friction** that holds the setting against vibration, and replaces the reference's lock set screws. Proposal: **no lock screws**.
- **Test coupon** (`part = nut_coupon`): a bar with five double-nut stations, δ = 0 / 0.05 / 0.10 / 0.15 / 0.20, marked by notches (1 to 5) on an edge. Print it in the mount material, thread an M3 through each, and choose the δ that turns firm but smooth. Its value becomes the default (expected 0.1–0.15).

### Springs and pins

- Two springs, one in each leg midway between its screw and the pivot: resultant inside the P-A-B triangle.
- Spring channels Ø5 through the body; pins Ø`pin_d` (2 by default) in **open grooves**: on the body back face and on the plate front face (on `flat` the groove is outside the mirror area; on `round` outside the bore).
- Preload ~4 mm (smaller mount than the right-angle one): the part prints the pin-to-pin distance and the cut length.

### Optic

- `round`: bore `optic_d + optic_fit` (0.3), a front lip (0.8) so the optic can't go through, seat depth `optic_t`. The M3 set screw comes radially from the free corner of the plate (diagonally opposite the elbow), nut 3.5 from the bore; a **nylon-tip** set screw or a small disc of felt / tape under a plain one, so the glass edge doesn't chip.
- `flat`: front face flat over S × S; the mirror is taped (double-sided foam tape) and may cover the whole face. A recess is not needed.

### Post

- Captive M4 nut in the bottom face (−Y), centred under the optic axis if the leg allows it, otherwise under the horizontal leg.

### Knobs

- Socket head cap screws turned with a hex key from the back (as the reference), or the M3 knob from [`thumbscrew`](../../parts/thumbscrews/README.md) on top (no new knob code).

### Customizer groups (by use)

Output (`part`: `assembly`, `body`, `plate`, `nut_coupon`), Optic (`optic`, `optic_d`, `optic_t`, `optic_fit`), Adjusters (`delta`, `nut_z_fit`, ball), Springs (`pin_d`, `spring_d`, preload), Post, Body / Plate (gap, chamfers), Quality.

## Answers (owner, 2026-12-09)

1. **Size 30 for Ø12.7, keeping the proportions of the reference** (the owner likes how it looks): everything scales with `S`. Front view: legs `w` = 0.34 S, inner fillet 0.28 S, optic centre 0.4 S from the left and top edges (on the diagonal through the elbow, so A and B are symmetric); plate 0.217 S thick; body at least 0.6 S deep (more if the nut stacks need it).
2. **No lock screws.**
3. **`optic_d` adjustable:** `S` = max(30, the size the optic needs at these proportions); Ø25.4 gives S = 49.5 (the aperture must clear the legs and the inner fillet).
4. **Print orientation as proposed:** body and plate on their back faces.

## Found while laying it out (2026-12-09)

- **Post under the optic axis** (x = 0): the M4 nut sits 3.5 above the bottom face, flats facing ±Z, slot open on the back face. It shares the X range of B's nut slots (0.05 apart), so it sits **behind** them: the body depth comes from that stack (≈ 18.8 at S = 30, 0.63 S).
- **One spring at the elbow, on the diagonal** (as the reference), instead of two springs in the legs: a spring in the bottom leg would have to sit between the post nut and the pivot cone, where there is no room at S = 30. On the diagonal it is symmetric: load shares A 0.23, B 0.23, P 0.54 (two springs moved clear of the post gave only 0.14 at B). Its pins lie across the diagonal, in open grooves on the plate front and the body back.
- Balls at mid-gap (as the right-angle mount): A / B glued in plate cones, pushed by the flat screw tips through Ø(ball + 1) pockets in the body front; P between a plate cone and a body cone.

## Review (owner, 2026-12-09)

- **The printed offset δ can't set the double nut preload.** A nut held in a hex slot can't turn, so where it sits on the screw depends on where its thread starts relative to its flats: random over ± half a pitch. The δ stations (0.05 steps) were also below the layer resolution. Decided: slots exactly `n · pitch` apart with little play, and the **friction is set at assembly by turning nut 2 by 60° (or flipping it)**: 12 phases ~0.04 apart. `nut_preload` dropped. The slot thickness is the nut plus `nut_z_fit`, rounded up to whole layers (`layer_h`, Quality group), and the slots are snapped to the layers of the body printed on its back. The coupon now tests the slot play: 2.4 / 2.6 / 2.8 / 3.0.
- **Post nut turned** (flats facing ±X, a corner toward the front): 1.67 to screw B's hole instead of 1.13, and the slot roof is a 60° peak instead of a 4 mm bridge. The body is 1 deeper: 30 × 30 × 27.7 (0.92 S).
- Added checks: spring channel to the optic bore (it sets `S` for Ø16 and up), ball contact inside the cones (limits `gap`), lip vs aperture, adjuster slots to the leg edges; `size_min` starts at 30. The pin grooves are 0.6 deeper so the spring wire over the pin stays below the face (a taped mirror lies flat).
- **Post nut moved to mid-depth, from the front (owner, 2026-12-09).** Behind B's nuts it sat 4 from the back face, off-centre in the depth, and its slot showed on the back. Now its axis is halfway through the whole mount (z −13 of 26) and the nut drops in from the body front, hidden by the plate (on the print, the slot opens on top: no bridge). At that depth it shares B's nut depths, so it moves `post_x` = 0.6 toward +X to keep `wall` to B's nut slots (0 from S ≈ 38). The body no longer needs extra depth for it: 18 (0.6 S), the mount 30 × 30 × 26 (0.87 S, the reference 0.84 S). The adjusters become M3 × 18, the spring 19.6.

## After the coupon (owner, 2026-12-10)

- **`nut_z_fit` 0.26 tested:** coupon station 2 (slot 2.56), PETG at 0.16 layers. `layer_h` defaults to 0.16, the owner's layer height. The slot ceilings get the thumbscrews' two bridging layers around the screw hole.
- **Adjuster nuts go in corner first:** the slot opening is as wide as the flats (5.6 instead of 6.4), so the slot shows less on the side face and its ceiling bridge is shorter; the nut centres itself in the V at the closed end, its flats between parallel walls. Those walls get `nut_fit` 0.2, as the other captive nut slots in OptSys (0.15 had never held a nut across its flats). Tested (2026-12-10): a reprinted station 2 with corner-first slots and the nuts 10 apart takes the nuts perfectly. The V end of B's slots reaches 0.45 further toward the post nut than the old flat end, so `post_x` grows from 0.6 to 1.1.
- **Nut 2 as far back as the body allows** (owner): with the post nut at mid-depth the body is 18 deep from the 0.6 S proportion, not from the nut stack, so nut 2 moves back to 1.2 (+ one layer) from the back face. The nuts go from 8 to **20 × 0.5 = 10 apart** at S = 30 (30 at 38.5, 43 at 49.5): the span from the outer face of one nut to the other doubles (6.3 → 12.3), and the screw tilts half as much in the thread play. Same depth and screws. B's nut 2 now sits behind the post nut, so only nut 1 sets `post_x`. The coupon keeps the body's spacing.
- **Plate printed on its front face** (owner, replaces item 4 for the plate): the optic seat on the back of the lip becomes a flat top surface instead of a 1 mm overhang over the bore that could sag and tilt the optic; the taped-mirror face is the bed face. The ball cones and the bore open upward; the pin groove and the set screw nut slot open on the bed with short roofs. The body stays on its back face.
- **Body 14 deep** (owner, 2026-12-10): the owner drives the adjusters with M3 × 20 screws in thumbscrew knobs that take up 4 mm, and that travel is right with a 14 body. `body_k` 0.466 (14 at S = 30, 18 at 38.5, 23.1 at 49.5); the mount is 30 × 30 × 22. `knob_l` (4) enters the screw length, with at least 3.5 of forward travel: M3 × 20, +10.4°. The nuts are 12 × 0.5 = 6 apart; the post nut sits at the body front limit (4.1 behind it), where it still shares nut 1's depth (`post_x` 1.08) and clears nut 2.
- **Post screw 2 further back** (owner, 2026-12-10): the post axis is at least `ac4 / 2 + 2` (6.1) behind the body front, so the washer the owner puts between the post and the body does not stand out in front of it. At S = 30 the post nut now also shares nut 2's depth; `post_x` (1.08) already clears B's slots at any depth. 3.8 remains behind it.

## Kelvin seats (owner, 2026-12-10)

- **Problem found on the printed mount:** turning an adjuster moves the plate in a small circle. The balls of A and B were glued in plate cones and pushed by the flat tips of cap screws, which are neither flat nor square: the off-axis contact drags the ball sideways in a turning direction. With P a cone and A and B two flats on the screws, nothing but friction stops the plate turning about P, so it follows.
- **Decided: Kelvin layout, with the A and B balls on the screw axes.** P stays cone / cone. **B pushes a V groove** of two rods along the line to P (axes `(r_ball + r_rod) / √2` from the groove line: 45° contacts, the same contact height as the old cones, so the screw numbers barely change). **A pushes a flat:** a square of microscope slide (`flat_w` 7, `flat_t` 1, measured) glued in a pocket in the plate back, its face 1.63 inside the plate back face.
- **The balls must be fixed to the screws**, not loose: a loose B ball dragged across the groove still turns the plate about P (by its pocket play, ±0.3 mm), and over about +3.5° of tilt it leaves the screw tip flat. So each screw tip gets a **140° cone, Ø2 at the face**, turned on the lathe after facing it (held by the thread in a split tapped bush): the 3/16 in ball touches it at Ø1.6, inside the M3 thread root (a 118° drill point would put the contact at Ø2.45, on the thread). With grease the screw turns under the ball. The ball centre is then 2.17 above the tip face instead of 2.38: 3.4 of forward travel with M3 × 20 under a 4 mm knob (+9.8°); `adj_travel` drops to 3 so the console still picks M3 × 20.
- **Rods held by the plate, no glue:** each rod slides in from the left edge of the plate into a horizontal hole (Ø rod + 0.2), pushed to the closed end, centred on B. The hole opens toward the ball only where the 0.15 clearance around the ball cuts it: 1.2 wide for Ø2 rods, so the rod cannot come out sideways. Rods of at least 1.2 with the 3/16 in balls (an assert checks the opening). Hard rods (drill shanks, needle rollers): a ball on soft wire dents it and the groove turns into a detent.
- **Groove lead-in (owner, after printing the Kelvin plate, 2026-12-11):** it worked well, but the ball only entered the groove within ±0.16 of its line (the clearance around it), and the mouth had to be opened with a scalpel. The plate over the rods is now cut away down to the level where the rod hole opening, from its edge on the ball side, reaches `pin_d` − 0.4 (1.6 for Ø2 rods, 285° from the rod axis; about 1.8 as sliced at 0.16, since the lip is one layer: raise `rod_keep` if the rods slip out): the rod tops are exposed, a ball landing off the groove rolls into it on a rod, and the rods are still held. A 45° chamfer takes the mouth to 6.5 wide at the back face (the ball is 4.5 wide there): about ±1 mm of capture. The mouth keeps the pocket length along the groove; an assert keeps `wall` to the plate edge.
- **Options kept (`seats`):** `kelvin_tip` (default, needs a lathe), `kelvin_loose` (the same plate, balls loose in Ø ball + 0.4 pockets in the body: no lathe, for small adjustments), `cones` (the first printed version, balls glued in plate cones: basic).
- Glue for the glass: thin cyanoacrylate or epoxy, not foam tape (it would make the contact springy). 7 × 7 by default: it fits both plate shapes with 1.4 of wall (the L plate leg is 10.2 wide; with the square plate 8.5 still keeps the wall to the optic bore, 9 does not); cut it with a carbide or diamond scribe.
- **L-shaped plate (`optic = open`, owner):** the plate takes the body outline, so a beamsplitter or window glued on its front face (up to S × S, resting on both legs) lets the transmitted beam through the open corner of both parts: clear Ø15.2 at S = 30. All three seats are on the legs. The glass square at A drops to 7 × 7 by default so its pocket keeps `wall` to the inner edge of the vertical leg; asserts check that and the rod holes against the inner edge of the horizontal leg. The front spring pin groove ends up under the beamsplitter: hook the spring first.
