# Design: right-angle kinematic mirror mount (`mirror_mount_right_angle`)

Status: **agreed with the owner (2026-11-29), implemented in `parts/mirror_mounts/mirror_mount_right_angle.scad` (README `parts/mirror_mounts/README.md`), not printed yet.** Read "Found while implementing" at the end: the CAD check moved `d` to 32.2 and P / A / B to x = ±24 (owner, 2026-11-29); it overrides the numbers below where they differ.

A 90° fold mirror for the cage: two cage faces at right angles, the mirror on the 45° face, tip/tilt with two screws against a fixed pivot. Modelled on Newport **OC1-MM** (the owner's STEP: triangular prism body, the mirror plate outside the hypotenuse, knobs at the back; 77 × 53 × 62 mm with the knobs, three knobs on the corners of a 38 mm square) and Thorlabs **KCB1C/M** (drawing: two 3/16-100 actuators, ±4°, 7.6 / 10 mrad per turn, 1" optic held by a nylon-tip set screw, Ø6 × 6.4 rod bores, 16 mm nominal clear aperture; its ±3 mm Z translation is not copied).

## Agreed decisions

- **OC1 shape:** triangular prism with the two cage faces at 90° and the moving plate outside the hypotenuse, knobs at the back. Simpler than the KCB block.
- **Adjuster screws: M4 by default, selectable** (`adjuster`).
- **Optics: cut mirrors, not round ones.** The owner cuts square or rectangular **first-surface** mirrors, **~1 mm thick** (some thinner, some thicker). The optic pocket type is chosen in the Customizer. Second-surface mirrors are not offered.
- **Springs:** extension springs, Ø4 outside, **cut to length** by the owner.
- **Every contact point is metal** (steel balls, screw tips, steel pins): printed plastic creeps under the constant spring load.
- Captive nuts, V rod seats, single material (PLA / PETG; PETG preferred for the spring load).

## Geometry (30 mm standard)

Coordinates: the mirror's reflecting surface is the plane z = 0, parallel to the hypotenuse; the two optical axes lie in the XZ plane at ±45° and cross at the origin; body at z > 0, plate at z < 0; the prism length runs along Y.

| Feature | Rule | 30 mm |
|---|---|---|
| Face distance `d` | origin to each cage face; the rod bores of the two faces meet near the apex unless `d − rod_depth ≥ s/2 + rod_d/2 + wall` (wall 1.5): compute it, don't fix it | ≈ 27.5 → hypotenuse 2·d·√2 ≈ 78, apex at z 38.9, faces 55 along the slope (OC1: 77) |
| Prism length `W` | room for the rod set screws from the end faces and the springs at y ±22 | ≈ 52 (OC1: 53) |
| Rods | blind bores Ø`rod_d`, `rod_depth` deep, V seat 100° + M3 grub screw with captive nut from the triangular end faces, slot open toward the rod (as on `lens_cage_plate_small`) | depth 8 |
| Beam bores | Ø24 from each face to the mirror; footprint on the mirror 24 × 34 (×√2 along X, the plane of incidence) | Ø24 |
| Post | captive M4 nut in one triangular end face (beam horizontal with the post vertical), 3.5 from the face; the cage post mount also works on the rods | M4 |
| Print orientation | body on the hypotenuse (the cage faces become identical 45° roofs, no supports, rod bores at 45°); plate flat | |

## Kinematics

- Steel balls from a bicycle shop (3/16" = 4.76 or 5/32"), glued into printed cones.
- **P (pivot)** at (−30, +21): one ball between a cone in the body and a cone in the plate.
- **A** at (+30, +21) and **B** at (−30, −21): captive nut in the plate, the flat screw tip pushes on a ball glued into the body. A tilts the mirror about an axis parallel to Y (in the plane of incidence: the beam moves 2θ), lever 60 mm; B about an axis parallel to X, lever 42 mm. The axes are orthogonal.
- The screw load pushes the nut toward the knob: the nut pocket opens toward the body face and the nut goes in from there. The spring preload removes the thread backlash.
- Rotation in the plane of the plate is held by friction. If it drifts, the upgrade is a two-pin V for A with a ball-tip screw.
- Plate-to-body gap about 1.5–2 mm.
- Knobs: printed, knurled, screw head captured inside (`part = knob`).

| Adjuster | Pitch | A (60 mm) | B (42 mm) |
|---|---|---|---|
| `M4` (default) | 0.7 | 11.7 mrad/turn | 16.7 mrad/turn |
| `M3` | 0.5 | 8.3 | 11.9 |
| `M6x0.25` (fine-adjust kit, brass bushing pressed in; bushing not measured yet) | 0.25 | 4.2 | 6.0 |
| Thorlabs 3/16-100 (reference) | 0.254 | 7.6 / 10 | |

An M4 × 0.5 fine screw uses the M4 nut; the pitch only changes the resolution `echo`. ±4° needs ±4.2 mm of travel at A and ±2.9 at B.

## Springs (cut to length)

- Two springs at (−10, ±22), outside the mirror. Their resultant (−10, 0) is inside the P-A-B triangle, ~5.7 mm from the A-B side. Ø5 channels up to z ≈ 22 (the body is 29 deep there).
- **No hooks:** a pin (steel wire, nail or paper clip, Ø1.5–2) crosses the last coil. Body side: a hole from the triangular end face; plate side: a cross groove at the back.
- Pin-to-pin distance ≈ 40 mm (`echo`). Preload about **8 mm**: cut the spring to that distance minus 8. Over ±4° the stretch changes by up to ±3 mm on the spring at y −22 (limit the range to ±3° for less variation).

## Optic (`optic_shape`)

| `optic_shape` | Default size | Useful beam |
|---|---|---|
| `rect` (default) | **a × a·√2**, 30 (Y) × 42 (X): the 45° footprint is long along X | Ø24, the full bore |
| `square` | 30 × 30 | ~Ø19 |
| `round` | Ø25.4 | ~Ø16, as Thorlabs |

- **Referenced on the reflecting face**, so it sits on the 45° plane whatever its thickness.
- **Thin glass (~1 mm):** any point force bends it and distorts the wavefront.
  - Front: **three small pads** near the corners (define the plane without forcing it), outside the clear aperture; they touch the coating only at the edge. Cut the mirror a bit larger than the footprint.
  - Back: **foam or felt pad over the whole face**, barely compressed (~0.3 mm), instead of point tabs. It also takes up the thickness spread between mirrors.
  - Alternative without pressure: three dots of silicone / RTV against the cover.
  - Parameters `optic_t` (default 1) and `pad_t`; pocket depth = `optic_t + pad_t − compression`.
  - When cutting first-surface glass, score from the glass side so the coating isn't damaged.
- **Retention:** back cover with 2 M3 screws into captive nuts in the plate. The mirror comes out from the back without touching the kinematics. One plate per optic type: reprint the plate.

## Customizer groups (by use)

Output (`part`: `assembly`, `body`, `plate`, `cover`, `knob`), Standard (`30mm`; 16 / 60 later), Optic, Adjusters, Springs, Rods, Post mount, Body / Plate, Quality.

## To check in CAD

- Rod bores near the apex (the two faces) and near the hypotenuse against pivot P and the spring channels; the rod grub screws' path from the end faces.
- Knob A overhangs the plate edge (Ø14 at x 23–37): fine, but check it clears the cage rods.
- Measure the M6 × 0.25 bushing if the owner buys the kit.
- Later: 16 mm (½") and 60 mm (2") standards.

## Found while implementing (owner, 2026-11-29)

Checked in CAD with sections (`section` in the part) and numerically:

- **`d`: the hypotenuse side sets it, not the apex.** By the 90° symmetry, the rod bores near the hypotenuse come as close to the mirror plane as the apex bores come to each other: with the apex formula (`d` 27.6) their far corner is at z 1.06, while the body bottom is at z_b = 2.8 (front pads 0.3 + lip 1.0 + gap 1.5). The rods would cross the bottom face and reach the plate. The part computes both conditions and keeps the larger: `d = rod_depth + s/2 + r + √2·(z_b + rod_wall)` = **32.2** (body 85.5 at its bottom face, 91 at the mirror plane, apex at 45.5, faces 64.4). The owner chose this over shallower rod bores (6 deep: `d` 30.2).
- **P / A / B moved in to x = ±24** (levers A 48, B 42; M4: 14.6 / 16.7 mrad per turn). At ±30 the set screws of the lower rods run along Y right over the balls: their nut slots cut the ball cones and the rod bores came 0.4 mm from the balls in Y. At ±24 the thinnest wall is 1.57 (rods to ball P). The owner kept all eight set screws rather than locking only the upper rods.
- **Body bottom stack:** three front pads 0.3 high on a 1.0 lip, then the 1.5 gap; balls at mid-gap in 90° cones, the A / B screw tips on the balls. The adjuster nut tops stay 0.5 below the deepest ball position (plate against the body), so the plate is 9 thick.
- **Tilt toward the body is limited by the gap:** with 1.5 the plate touches the body after ~1.6° (A) / 1.8° (B) toward it; away from it the ±4° range is free. The part prints a `Note:`. To be decided after the first print (larger gap, or relief on the plate front outside the lip).
- **Springs:** with the plate 9 thick and the body pin at z 22, pin-to-pin is 28.9 (not ~40): cut the springs to 20.9 for 8 of preload. The stretch still changes up to ±3 over ±4°.
- **Knob A** clears the cage rods: the rods are above z ≈ 12, the knobs behind the plate.
- **Knobs:** hex head screws (ISO 4017) pressed into a hex pocket, which carries the torque; the head is glued.
- **Round mirror:** clear aperture Ø14.7; pads at 90 / 230 / 310° (outside the beam window).
- **M6 × 0.25:** the bushing bore is a placeholder (Ø8 × 6) and does not fit at y = 21 with the 52 plate; measure the kit.
- **lib/:** `rod_grub_seat_cut()` (`rod_seats.scad`, the set screw seat of `lens_cage_plate_small`, not yet used by that part), `kinematics.scad` (ball cones, knurled knob, resolution), ball and adjuster tables and hex head heights (`hardware.scad`), `prism_dist()` for the wall asserts (`geometry.scad`).
- **Finish (owner, 2026-11-30):** the body follows the plates' style: long edges rounded with `corner_r` 3 (same as the plate), 0.5 stepped chamfer on every outline edge (body, plate, cover bar), 0.5 entry chamfers on the rod and beam bores. `corner_r` is limited by the lower rod nut slots (2.7 mm of wall at 3, 0.3 at 4): asserted.
- **Rod set screw nuts (owner, 2026-11-30):** not open toward the rod as on `lens_cage_plate_small` (there it was for lack of room). Here there are 7.9 mm between the rod hole and the end face, so the nut is centered between them: 2.65 mm of wall each side, the rod hole stays closed. Computed from `body_w`; asserted ≥ 1.2.
- **Ports: QM30 receptors instead of a thread (owner, 2026-11-30).** The Newport mount has a threaded port; a thread at 45° prints poorly (and SM1 not at all). Each face is a plain Ø30 receptor bore (it prints fine at 45°) with the QM radial lock: the precise part is a separate adapter printed flat (`qm_adapter.scad`, `qm = QM30`). Decided:
  - Retention: the QM principle (radial M3 set screw on the conical flank of the adapter groove: seats the flange, centers the spigot, any clocking). Lock screw from the +Y end face (the post is at −Y), nut centered between the bore and the end face (4.1 mm walls), slot open on the cage face; M3 × 12 is flush when it bottoms.
  - **QM30 is a shared standard** in `OPTSYS_QUICKMOUNTS`: Ø30 × 7 spigot, Ø34 × 3 flange (1.2 mm from the rods), the QM42 groove profile 1.5 deep, M3 screw 3.5 below the seat. The small 30 mm plates can take it later with the same adapters.
  - First adapters: **M30 × 1.5 female** for printed OptSys tubes (new `M30x1.5` thread, the same as the small plate's ring thread for a 1 in lens, so one tube end fits both; clear bore Ø23.8, limited by the spigot wall under the groove), and a **plain sleeve** for a tube (`mode = sleeve`, Ø25 by default).
  - `qm_bore_clearance` 0.4 (the value that fitted the owner's QM42); the bore prints at 45°: check it on the first print.
- **Backing block instead of the back cover (owner, 2026-11-30).** The cover (a plug on a narrow bar) needed supports: the 42 × 30 plug overhung the ~10 mm bar. Two screws alone cannot reach the mirror: the plate is 9 thick (for the A / B nuts), so the pad back is 6 mm inside the pocket, and the screws sit 4 mm outside it. Chosen: a **loose flat block** (prints flat, no overhangs) on the felt, pressed flush with the plate back by the two M3 screws through **Ø12 washers** (DIN 9021 M4) that reach 1.3 mm over its ends (after its 0.5 chamfer; asserted ≥ 1). The rigid block spreads the load over the whole mirror. `part = block`; `cover_t` dropped, `block_fit`, `washer_d`, `washer_t` added.
- **Front pads moved (owner, 2026-11-30).** With pads at three corners, the mirror center (where the backing pushes) lay on the diagonal between two pads, so the third one carried nothing and the mirror could rock. Now two pads sit at the corners of the −Y long side and one in the middle of the +Y side, 1.5 from the edges and outside the beam window (rect and square; the round layout already enclosed the center).

## 50 and 60 mm (2026-12-01, to review with the owner)

Made while the owner was away; the 30 mm mount is unchanged (CSG of every part and preset compared identical).

- **Parameters:** the sizes tuned for 30 mm became `*_set` parameters with "0 = from standard" (the `lens_cage_plate` convention), values in the `MM_STD` table of the part: `body_w_set`, `beam_d_set`, `optic_w_set` / `optic_l_set` / `optic_d_set`, `kin_x_set`, `kin_y_set`, `spring_x_set`, `spring_y_set`, `spring_pin_z_set`, `post_z_set`. `d` was already computed.
- **Ports:** as the cage cube, `cage_port_qm()`: QM42-EPI on 50, QM42 on 60, M4 lock. **Body length `W`** as the cube height, for a flush stock lock screw: **72** (M4 × 16) and **80** (M4 × 20).
- **Beam and mirror:** Ø36 beam (the QM42 adapters clear Ø35.4) and the 30 mm mirror scaled by 1.5: rect **45 × 63** (full Ø36), square 45 (Ø28.6), round **Ø50.8** (2 in, Ø32.7).
- **Kinematics and springs:** 50: balls at ±34 / ±30 (levers 68 / 60: 10.3 / 11.7 mrad per turn with M4), springs at (−14, ±31), pin at z 30. 60: the plate is 80 wide, so the balls go to ±34 / ±34 (equal levers, 10.3 mrad per turn) and the springs to (−14, ±35). Springs cut to 28.9 on both. Post nut 22 above the mirror plane.
- `d` = 42.2 / 47.2 (the hypotenuse rule); bodies 113.8 × 72 × 56.9 and 127.9 × 80 × 64. With `gap` 1.5 the larger plates touch the body after 1.2° toward it (the `Note:` says so).
- Checked: asserts for the three mirror shapes and the M4, M4 × 0.5 and M3 adjusters; each part one watertight body; body ∩ plate, body ∩ block and plate ∩ block empty in the assembly.
