# Design: rotary insert for the cage cube, coverslip beamsplitter (`cage_cube_insert_rotary`)

Status: **agreed with the owner (2026-12-02), implemented in `parts/cage_cubes/cage_cube_insert_rotary.scad` (README `parts/cage_cubes/cage_cube_insert_rotary.md`) and in the cube body. First print (2026-12-03): the rotor would not snap past the tube and broke; the tube now goes in after the rotor, through a tangential loading hole (agreed with the owner 2026-12-03). Second print (2026-12-04): the tube loaded but dragged in the last 30 mm; `tube_play` is now 0.3. Third print (2026-12-15): works; on hold. Carrier redesigned to print on its side (agreed with the owner 2026-12-18, not printed yet): see "Carrier v2" at the end, which replaces the carrier section below.** Read "Found while implementing" and "First print: the tube is loaded after the rotor" at the end: they override the numbers below where they differ (lock at 17.3°, no register boss on the carrier, no snap-in, a few "≈" values).

**Print result (owner, 2026-12-15): the last version works. The insert is on hold for now.** Changed since, not printed: bridging layers on the carrier nut roofs, slots 2.56 thick instead of 2.5 (2026-12-21).

The first insert for the [cage cube](cage_cube.md): it drops into the top bore, turns about the vertical axis to set the angle of the optic and locks. The optic hangs from it on an interchangeable **carrier** (the "third part"); the first carrier holds a **round microscope coverslip as a plate beamsplitter**. Later carriers (a cube, a mirror, a filter) use the same interface without changing the other two parts.

## Agreed decisions

- **Three printed parts** (the owner's sketches, 2026-12-02):
  - **Ring** (fixed): a QM spigot in the cube bore, locked like a QM adapter, with a **PTFE tube ring pressed into its bore** (as the owner's rail carriages hold their tubes: the seat wraps more than half the tube, it snaps in and stays).
  - **Rotor** (one piece): knurled knob on top, a body that runs inside the PTFE ring, and a stem down into the cube with **two captive M3 nuts** for the carrier.
  - **Carrier:** screwed under the rotor from below; holds the optic.
- **Everything locks "like the QM":** the ring in the cube with a set screw on a QM groove; the rotor in the ring with a set screw that **presses the PTFE tube** against the rotor (the tube is the pad: the rotor is not marked, no flexure needed).
- **Low:** the rotor lock is at the same height as the tube (the owner's idea), so the ring stands only 8 above the cube face.
- **Two rotor seats, to test both on the printer** (`rotor_seat`):
  - `v` (the owner's preference): a V groove in the rotor takes the tube above and below, so the **tube fixes the rotor in Z and tilt**; the knob clears the ring by 0.5.
  - `groove`: a groove with axial play whose bottom rides on the tube (radial centering only) and a lower lip that snaps past the tube (retention); the **knob seats flat on the ring's top face**, which sets Z and tilt like a QM flange on its seat.
- Chamfers on all edges; straight knurl on the knob; knob top closed (blind).
- Captive nuts, single material, set screws as elsewhere.

## Cube change: QM39 receptor in the top and bottom bores

- **`QM39` in `OPTSYS_QUICKMOUNTS`:** the QM30 profile on a **Ø38.8 spigot**: spigot length 7, screw 3.5 below the seat, groove top 1.9, cone top 3.7, cone bottom 4.9, groove depth 1.5, M3 set screw. Flange Ø43 (the insert body above the face). With `qm_bore_clearance` 0.4 (the tested value) the receptor bore is **Ø39.2: the cube's bore does not change.**
- **Lock screw position:** horizontal, at **z = ±(H/2 − 3.5) = ±22.5**, at **17.5° from a face normal** (between that face's port lock nut and its upper rod set screw nut). The face center line is taken by the port lock nut, the diagonals by the rod nuts; the 17.5° line is the one free path. Captive nut corner first (`captive_nut_slot_v`, as `qm_receptor_cut` does) **24.2 from the axis**, slot open to the top (bottom) face.
  - Walls checked numerically (plan view, cuts that overlap in z): screw hole / nut slot to the port lock nut 1.84 / 1.32, to the rod set screw nut 1.40 / 1.34, to the upper rod bore 1.58 / 1.51 (`min_wall` 1.2). Add the lock to the body's wall checks (`FEATURES`) so the asserts cover it.
  - The screw comes out of the cage face 8.7 from its center line, 3.5 below the top face: above the cage plates (41 square, up to z 20.5) and outside the QM30 adapter flange (r 17). The hex key enters at 17.5° to the face normal.
  - `edge_d` = 27.6 / cos 17.5° = 28.94 → set screw `qm_screw_len` ≈ 12: **M3 × 12**, like the port locks.
  - One lock per opening, same azimuth top and bottom (mirrored).
- Implementation: replace the plain bore and its chamfers with `qm_receptor_cut("QM39", ±H/2, 28.94, screw_a = 17.5, ...)` on both faces (`z_bottom` through, as the ports).
- Later inserts (post, cover, other carriers) use the same QM39 spigot.

## Ring (fixed)

Section geometry (cube top face at z = 26; r from the axis):

| Feature | Value |
|---|---|
| Spigot | QM39, Ø38.8 × 7 (z 19–26), groove for the cube lock |
| Bore | r 16.5 (Ø33); spigot wall at the QM groove 1.4 |
| Body above the face | r ≤ **21.5** (keeps the port lock set screws, r 24.1, reachable), 8 tall (z 26–34), 0.5 chamfers |
| PTFE seat | round, **Ø4.1** (`seat_d`, as the rail carriage), center r **17.3** (bore + 0.8), z ≈ 30.3; opening 3.8 → the Ø4 tube snaps in and protrudes **1.2** into the bore |
| Rotor lock | **boss** to r ≈ 25, tangential width ≈ 9.2, full body height; **M3 set screw radial at the tube height**, its tip on the tube; nut flat (flats ±Z) at r ≈ 20.6–23.2, slot open to the top face, ≈ 1.2 of floor above the cube face |

- **Clock the ring so the boss sits on a cube diagonal** (the QM groove lets it turn freely): there it clears the rod set screws (≈ 1 mm to their holes, 1.9 to the hex key) and the cube's own lock nut (at 17.5°), and the lock screw is reached from the corner. On a face center line it would cover a port lock screw.
- **PTFE tube:** Ø4 × 2 (Bowden tube), centerline Ø34.6 → **≈ 109 mm**, ends butted. Bend it into a ring and press it into the seat from inside the bore. A 1.75 filament inside the tube keeps it from kinking at R 17.
- Print with the top face on the bed (the nut slot then opens on the bed side; insert the nut before the rotor). The seat is a horizontal torus in the bore wall: check its overhang on the first print.

## Rotor (one piece)

- **Knob:** Ø43 (r 21.5, same limit as the ring), ≈ 5.5 tall, **48 straight ribs** ≈ 0.7 deep (a diamond knurl does not print well on a vertical side), 1.0 chamfer on top, 0.5 below. **Top closed**; hollow from below (Ø12, to ≈ 2 under the top) to save material; the hollow is also the carrier's register. Knob top ≈ 14 above the cube face.
- **Body in the ring bore:** r 16.3 above the tube (bore 16.5).
- **Seat on the tube, `rotor_seat`:**
  - **`v` (default):** V groove, `v_angle` **90°** by default, contacts on both flanks; `tube_preload` 0.05 (the V pinches the tube against its seat, no play). The knob clears the ring by 0.5, so the tube alone sets Z and tilt. To get past the tube on assembly, the **lower flank must reach beyond the contact point**: interference with the tube's inner edge ≈ **0.7** at 90°. **A wider V needs less**: the contacts move toward the tube's inner edge (≈ 0.4 at 120°), with less axial hold. A narrower V needs *more*. Lead-in chamfer 45° under the lower flank.
  - **`groove`:** groove bottom r ≈ 15.25 (rides on the tube's inner edge at 15.3, centers the rotor), axial play ≈ ±0.9; lower lip r ≈ 15.75 (**0.45** interference, snaps past the tube once, holds the rotor in), lead-in chamfer. The knob **seats flat on the ring's top face** (axial and tilt, like the QM flange). Turns with PLA-on-PLA drag at the face.
- **Rotor lock:** the ring's set screw pushes the tube sideways into the V (or against the groove bottom). With the V the force is symmetric above and below: it does not lift the rotor. (A seat on one sloped flank was rejected: pushing the tube there lifts that side and tilts the optic.)
- **Stem:** r 15, down to **z 15** (3 above the Ø24 beam). **Carrier interface:** the stem's bottom face + the Ø12 hollow as register + **2 captive M3 nuts at r 11**, 180° apart, 3.5 above the bottom face, slots open on the stem side (nut corners at r 14.2).
- Print with the knob on the bed (flat top, the V's lower flank is the only 45° overhang).

## Carrier: coverslip beamsplitter

*Superseded by "Carrier v2: printed on its side" at the end (2026-12-18). Kept for the history.*

- **Coverslip:** round, diameter **`cs_d` variable** (default 25, assert against the frame and the rotor: the top edge sits in the plate slot, the frame stays inside the bore), thickness **0.17** fixed (`cs_t`).
- **Plate** under the rotor (r ≤ 16), 2.5 thick, Ø11.6 × 1.5 register boss into the rotor hollow, 2 M3 screws from below at r 11, **on the line perpendicular to the coverslip**, so their heads sit beside the frame, off the beams.
- **Frame** in the vertical plane through the axis; **the reflecting face on the rotation axis** (the reflection point does not move when turning). Pocket `cs_d` + 0.4; clear aperture `cs_d` − 2.4.
  - Reference: **3 pads** on the front (reflecting) face at 30°, 150°, 270°, outside the clear aperture.
  - Behind: **3 printed leaf springs** opposite the pads (tongues cut in the back wall, a bump toward the glass), small preload (parameter).
  - The coverslip **slides in from the top through a slot in the plate**; screwing the carrier to the rotor closes the slot.
- Print with the plate on the bed, the frame vertical.
- Aperture: at 45° a Ø25 coverslip passes a beam of ≈ Ø16–17.

## Test coupon

A short ring and rotor at full diameter, only the seat zone (≈ 8 tall) with the boss, in both `rotor_seat` variants (`part = coupon`). Measures: the force to snap the rotor in, the play left (radial and tilt), the drag when turning, and the grip of the lock on the PTFE (PTFE is slippery and creeps: check that the lock holds after a few days).

## Customizer (groups by use)

Output (`part`: assembly with the cube body, ghost beams and coverslip; ring; rotor; carrier; coupon; `section`; `show_dims`), Standard (30mm), Rotor seat (`rotor_seat`, `v_angle`, `tube_preload`, lip interference), PTFE (`tube_d` 4, `seat_d` 4.1), Coverslip (`cs_d`, `cs_t`, pads, spring preload), Ring and lock (`qm_bore_clearance` 0.4, boss), Knob (ribs, height), Quality.

## Hardware

- Cube: 2× **M3 × 12** set screw + nut (top and bottom QM39 locks).
- Ring: 1× **M3 set screw** (≈ 6) + nut (rotor lock); ≈ 109 mm of **Ø4 × 2 PTFE tube**.
- Carrier: 2× **M3** cap screw (≈ 6–8) into the rotor nuts.

## To check in CAD / on the printer

- The cube lock walls with the real cuts (the asserts), and that the 17.5° screw clears the QM30 adapter.
- The ring's boss against the rod set screws on the diagonal, the nut floor above the face.
- Coupon: snap-in force (0.7 at 90° may be too much; then a wider V), play, drag, lock grip.
- The coverslip springs: enough to hold a 0.17 glass without bending it.

## Later

- Other carriers on the same interface: Ø1 in / 25 mm beamsplitter cube needs a larger bore (a 25.4 cube does not fit Ø39.2: corners at r 18.2), a mirror (the mirror mount's optic holder), a dichroic.
- Post insert and cover with the QM39 spigot.
- Fine angle adjustment (tangent arm) if turning the knob by hand is too coarse.

## Found while implementing (2026-12-02)

Checked with the asserts (wall prisms of every cut, as on the cube body), with 2D sections through the rotor lock and through the cube lock, and on a Manifold render: every part is one closed body (the coupon four), and the only volumes shared between parts in the assembly are the intended ones (below).

### Cube

- **Lock at 17.3°, not 17.5° (owner):** the rod set screw nut is a flat nut whose slot is 6.55 wide, not 5.7, so at 17.5° the screw hole comes **1.18** from it (on the cage face, where both open), under `min_wall` 1.2. The two walls move in opposite directions with the angle; at 17.3°: screw / nut to the port lock nut 1.77 / 1.25, to the rod set screw nut 1.29 / 1.40, to the upper rod bore 3.07 / 1.94. The screw comes out of the +X face 8.6 from its center line, 5.4 outside the QM30 adapter flange.
- `edge_d` 28.91; the nut is centered between the bore and the face (r 24.25), slot open on the top (bottom) face. The lock prisms are in the body's wall checks (`FEATURES`); they are left out of the bore check, since they open into it.
- **Lock screw M3 × 12 (owner):** the port lock rule (reach half the groove when flush, flush when it bottoms) asks for 10.27–11.02: no stock length. An M3 × 12 sticks out ≈ 1 mm of the face when it bottoms in the groove (more if it stops on the cone), 3.5 below the top face: above the cage plates, which reach z 20.5 (the hole starts at 20.8). The console prints it.
- The QM39 receptor replaces the plain bore with the same Ø39.2 (`qm_bore_clearance` 0.4, now for both receptors); an assert checks that the walls still leave room for it. `section = lock` cuts the body through the locks.
- For the insert's assembly the cube exports `cage_cube_body()` and `cage_cube_info(key)` (`use <cage_cube.scad>`); the assembly shows the cube with its defaults.

### Ring

- PTFE seat center 4.3 above the cube face (z 30.3) as in the table; the rotor lock nut, centered between the seat and the boss face, is at r 20.88–23.48 (walls 1.53 / 1.52, 1.32 each side in the boss), its slot floor **1.45** above the cube face (≈ 1.2 in the note).
- **Rotor lock set screw M3 × 5** (≈ 6 in the note): through the nut onto the tube and flush with the boss face needs 4.1–5.6; an M3 × 6 would stick out 0.35.
- On the diagonal: the boss comes **1.03** from the rod set screw holes and 1.86 from the hex key; the ring body 0.90 from the port lock screw holes, 1.63 from the cube's QM39 lock nut (asserts, ≥ 0.5).
- `qm_bore_clearance` is not in the insert's Customizer: the spigot is the nominal Ø38.8; the clearance belongs to the receptor (the cube).

### Rotor

- The rotor presses the tube onto the outside of its seat, so the tube centerline is at r 17.35 (seat 17.3), its inner edge at 15.35. Tube length on the seat centerline: **108.7**.
- **V:** apex r 14.59, contacts at r 15.97, 1.38 above and below the tube center; lower flank to r 16.07: **0.72** of snap-in interference at 90° (100°: 0.61, 110°: 0.50, 120°: 0.41; printed by the console). The upper flank meets the body (r 16.3) 1.7 above the tube center, well under the knob.
- **Groove:** bottom r **15.40**, not ≈ 15.25: the tube's inner edge plus `tube_preload`, the same no-play rule as the V. Lip r 15.80 (0.45), ±0.9 of axial play, 45° upper lip face (the print overhang).
- Knob top 14.0 above the cube face (V), 13.5 (groove). Carrier nuts: slot inner corner r 7.71 (1.71 to the Ø12 hollow).

### Carrier

- **No register boss (owner):** a boss on the plate's top face cannot print with the plate on the bed (the frame hangs from the other face). The two M3 screws locate the carrier, in Ø3.2 holes (±0.1). The plate is r 15, the stem's radius: the carrier passes the PTFE tube (0.35), so the rotor comes out of the ring with its carrier on.
- **Screws M3 × 8** (2.5 plate + 3.5 + the nut). Their heads (ISO 4762, Ø5.5 × 3) hang **1.25 into the Ø24 beam outline** at the diagonal, outside the Ø16 beam the coverslip passes.
- Frame: pocket Ø25.4 centered 0.2 above the axis (the coverslip rests on its bottom, centered on the beam), 1.2 walls around it, front wall 1.2 behind 0.4 pads, back wall 1.0 behind a 0.4 gap. Pads Ø1 at r 11.9 (on the coverslip rim between the aperture and the edge).
- **Springs:** tongues in the back wall between the aperture (r 11.3) and the coverslip rim (12.5), 1.2 wide, 1.0 thick, 34° long (free 6° before the pad); a Ø1 rounded bump reaches 0.2 (`spring_preload`) past the coverslip's back face. The 150° spring mirrors the 30° one, so none sits at the sides.
- **Aperture at 45°:** a 1.6 front wall cuts a beam at 45° from Ø16.0 to 14.9; the front aperture is flared at 45° all around and the back one at the sides only (±15°, between the springs, where the plane of incidence crosses it): Ø16.0 reflected and transmitted.
- Max `cs_d` 27.2 (the frame must stay under the stem); the asserts say so.

### Interferences in the assembly (Manifold, both seats)

Empty or zero volume: cube with ring, rotor, carrier and tube; ring with rotor (`groove`: the knob on the ring, zero volume) and carrier; rotor with carrier (contact). Intended: rotor and tube 4.3 mm³ (`v`, 0.05 on two flanks) / 2.4 mm³ (`groove`), spring bumps and coverslip 0.15 mm³ (three 0.2 caps), ring and tube 0.04 mm³ (faceting of the tangent tube).

## First print: the tube is loaded after the rotor (2026-12-03)

**What happened:** the owner printed the ring and the rotor (`v`, 90°, the defaults) and pressed the PTFE tube into the ring's seat: that went well. The rotor went in with some force until its lead-in met the tube, then never reached the V; pressed and tapped, **the rotor broke** (the ring survived).

**Why:** the V's lower flank had to pass the tube with **0.72 of radial interference all around at once**. Nothing could give: the tube sits in a Ø4.1 seat (0.1 of room), so it would have had to flatten 18 % of its diameter along all 109 mm together, and the ring and the rotor are closed rings of PLA. A snap fit needs one part that flexes; here none did. The 45° lead-in turned the push into radial force until the rotor broke. The `groove` lip (0.45) and a wider V (0.41 at 120°) have the same problem, smaller.

**Change (agreed with the owner):** load the tube **after** the rotor, through a **tangential loading hole** in the ring, the way a full-complement bearing is loaded through a slot or a hydraulic fitting is locked with a spline wire.

- **No snap-in:** the V's lower flank reaches the rotor body radius (r 16.3, the bore is 16.5), symmetric with the upper one; the `groove` lip too. The rotor drops into the empty ring. `lip_interference` is gone.
- **Loading hole:** horizontal, Ø4.2 (`tube_d` + 0.2), at the tube height, **tangent to the tube's centerline 6° ahead of the rotor lock screw**, running back past the screw to the ring's outer face (12.5 from the tangent point). The tube is pushed in there and turns counterclockwise (seen from above) around the channel between the ring's seat and the rotor's V; a pusher (a short piece of the same tube, a Ø3 rod) takes its last end 12.5 in, so the two ends butt at the tangent point. Cut it 108.7, as before.
- **The lock screw is the gate:** if the tube creeps with the rotor clockwise, its end at the tangent point would go straight out the hole. The rotor lock screw crosses the hole there: backed off less than **0.55** from locked (half a turn) it stops a tube end. For loading it is backed off 2 turns. (Counterclockwise the ends pass the hole's mouth: it opens backward.)
- **The lock nut moves out** to `min_wall` from the boss face (centre r 22.5, was 22.18), to keep `min_wall` between the hole and the nut; the tangent angle is the largest (in 0.5° steps) that keeps it, computed (6° with the defaults). The set screw is still an M3 × 5.
- **Loading:** ring locked in the cube, lock screw backed off 2 turns, rotor in; lift the knob ≈ 0.5 (it rests on the ring until the tube is in) and push the tube in, its leading end cut at a bevel. To take it out: back the screw off, hook the tube end at the tangent point through the hole and pull it out (or turn the rotor clockwise: if the tube moves with it, its end comes out the hole).
- Checked: rotor ∩ ring empty (Manifold); the rotor's widest point below the knob is r 16.30; the coupon rings have the hole too.

- **Play instead of preload (owner, 2026-12-04):** with the V pressing the tube 0.05 into a seat that wraps it, 109 mm of tube would not slide in (the owner's first ring already took the tube with force). Zero play and a sliding tube exclude each other, so the channel has play and the lock takes it out:
  - `seat_d` **4.4** (0.2 radial play; the seat no longer has to hold the tube by itself, the rotor does), the tube 1.0 into the bore.
  - `tube_preload` 0.05 → **`tube_play` 0.1**: the V (or the groove bottom) clears the tube against its seat by 0.1.
  - Locked, the set screw pushes the tube 0.34 into the rotor; the rotor moves over and seats on the tube and the seat on the far side, which sets its height, tilt and centre like a QM lock. Loose, ≈ 0.3 of radial play; the axis may sit up to that far off centre, harmless for a beamsplitter set by hand.
  - The gate counts from the locked position: 0.21 beyond the tube's circle plus the 0.34 of travel, 0.55 (half a turn).
- **Fillet between the boss and the ring** r 1.5 (owner, for the print); checked: it does not come nearer the cube's rod or port lock set screws.

## Second print: more play (2026-12-04)

The owner printed the ring and the rotor and loaded the tube: it went in, but the last 30 mm took force and the tube sat tight.

- **The printed ring was stale:** exported before `seat_d` went to 4.4, it still had the Ø4.1 seat. With the rotor, its channel takes a Ø4.09 tube at most (largest circle in the section of the two STLs, assembled concentric).
- **Even the current geometry was tight:** the seat holds the tube against its outer wall and the V clears it by `tube_play`, so `tube_play` alone sets the room; `seat_d` adds room only on the inner side, where the rotor is. With 0.1 the channel took Ø4.11: 0.11 over a nominal Ø4 tube, along 109 mm of curve with an overhanging seat top. The friction grows along the wrap (capstan), hence the last 30 mm.
- **Change:** `tube_play` 0.1 → **0.3**: the channel takes Ø4.35. The ring does not change (only the rotor's V and groove do), but the printed ring must be reprinted from the current file. Locked, the set screw pushes the tube 0.62 into the rotor; the gate is 0.84 from locked; loose, ≈ 0.6 of radial play.
- **Loading tip:** if the last part drags, turn the knob counterclockwise while pushing: the V carries the tube along.

**To test (coupon first):** the force to push 109 mm of tube around the channel (if it drags, more `tube_play` or `seat_d`: the printed seat comes out small, its top is an overhang), the play left when locked, the drag, and whether the tube creeps with the rotor when the lock is loose.

## Carrier v2: printed on its side (2026-12-18)

**Why (owner, 2026-12-18):** the first carrier printed with the plate on the bed and the coverslip frame standing on it. Looked at as printed:

- The tilt that matters is the coverslip's tilt about the horizontal axis in its plane (the reflected beam goes up or down): the rotor corrects the turn about the vertical axis, not this one. Printed upright, it depended on a 1–1.2 wall 28 tall coming out exactly vertical and not wobbling: the Z axis and a thin wall set it.
- The pocket bottom, where the coverslip rests, and the 270° pad were the top of the print, over the arc of the Ø22.6 window: an unsupported overhang in 1 mm walls.
- The pads (Ø1 × 0.4 on a vertical wall) were one extrusion line wide and 6 layers tall, and they set the coverslip's plane.
- The 30° and 150° tongues ran diagonally across the layers: bending them pulls the layers apart, worse in PETG-CF.

**Agreed:** print the carrier **on its side**, the coverslip's horizontal axis (local Y) vertical on the printer, on a flat foot cut at `foot_y`. The rotor, the interface (plate Ø30 × 2.5, two M3 × 8 on the line perpendicular to the coverslip), the reflecting face on the axis and loading the coverslip from the top through the plate slot do not change.

- **The critical tilt lies in the layers:** it is set by X–Z geometry within each layer. What the Z axis still sets is a turn about the vertical axis, which the rotor corrects.
- **Reference: two ridges** (Ø1, `ridge_h` 0.4 proud of the front wall) along Z at the coverslip's sides, `ridge_y` = ±(`cs_d` / 2 − 0.5), 5.4 long, outside the window. Printed on the side they lie flat in the layers. Two parallel lines define the plane without bending the glass.
- **Two side springs** behind the coverslip, opposite the ridges: bars along Z, `leaf_t` 0.6 (along X) × 1.2 (along Y), held at both ends, by the plate above and by a block on the back of the frame below (z −7.2 to −4.4), with a rounded bump at z = 0 that reaches `spring_preload` 0.25 past the coverslip's back face. Printed on the side they are short bridges (16.9 mm) and bend within the layers. About 3.8 N/mm in PETG, 0.9 N each (stiffer in PETG-CF), echoed by the console.
- **No back wall:** the frame stops 0.15 behind the coverslip; the springs are 0.35 clear of it.
- **Window:** the footprint of a Ø16 beam at 45°, an ellipse 22.6 (along the coverslip) × 16 (vertical), instead of a Ø22.6 circle. Toward +Y (the top of the print) it ends in a 45° point cut flat at `pocket_d` / 2 − 0.5, so it needs no bridge. Flared at 45° toward ±Y in the front wall (1.6 thick, was 1.2).
- **Pocket bottom:** a vertical wall on the printer, so the coverslip rests on a clean surface.
- **The glass slot in the plate** is now only as wide as the pocket (0.72), so the springs' tops are held by the plate.

**Considered and dropped:**

- Leaves above and below the window, rooted in hairpins (the upper one rising into the rotor's Ø12 hollow): printed on the side they hang in the air, and the hollow leaves no room to give them a 45° underside.
- A flat-printed cell on a separate hanger: a perfect coverslip seat, but the right angle to the plate would come from a screwed joint with a short base, worse than the upright wall.

**Costs:** one side spring shades the edge of the transmitted beam (Ø15.3 instead of Ø16; the reflected one keeps Ø16). Small foot (use a brim). The carrier screw holes are horizontal on the printer (round, as lesson 7).

**To test:** whether the coverslip slides in past the bumps without chipping, the spring force (`leaf_t`, `spring_preload`), how the 16.9 mm spring bridges print, and the coverslip's tilt about Y (the beam reflected up or down) against the first carrier.

