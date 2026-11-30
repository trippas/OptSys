# Design: right-angle kinematic mirror mount (`mirror_mount_right_angle`)

Status: **agreed with the owner (2026-11-29), not implemented yet.** Dimensions are a starting layout for the 30 mm standard: check the interferences listed under *To check* in CAD before fixing them.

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
