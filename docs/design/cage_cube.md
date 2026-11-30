# Design: 30 mm cage cube (`cage_cube`)

Status: **agreed with the owner (2026-11-30), not implemented.** Numbers marked "≈" are first estimates: the code computes them and the asserts decide.

A six-face cube for the 30 mm cage: four cage faces around a vertical axis, and an opening on the top and the bottom where inserts drop in (an optic from the top, the post from the bottom). It reflects, splits or combines beams, and the optic can be changed without taking the cage apart. It belongs to the same series as the [right-angle mirror mount](mirror_mount_right_angle.md), the [small lens plates](lens_cage_plate_small.md) and the [cage post mount](cage_post_mount.md), and shares their rod grip, ports and optic holder.

## References

**Newport OC1-CM** (the owner's STEP) with its inserts: OC1-CM-B base (8-32 post hole) carrying the OC1-CM-P prism, OC1-CM-F Ø25.4 beamsplitter or OC1-CM-D dichroic (up to 46 × 38 × 3) mounts; OC1-CMC cover plate; OC1-CM-A adjustable cube mount (pitch / yaw / roll from above). From the STEP:

- Aluminium body **55.9 × 55.9 × 50.8** (2.2 × 2.2 × 2.0 in); the 50.8 is between the two insert faces.
- **OpticsCage+ rods are Ø6 at 40 mm**, not 30 (also in the OC1-MM STEP). Our cube is the same idea scaled to the OptSys 30 mm standard, not a compatible part.
- Four cage faces with 1.035-40 (SM1) ports (Ø26.3 minor); clear aperture 23.9.
- Rods in Ø6 bores 22.5 deep that cross each other near the vertical edges. Rod clamp: a 2 mm slit parallel to each cage face, 15.7 from the center, with an 8-32 tapped hole centered on the slit; the screw spreads the slit and the thin wall presses the rod. **Not copied**: OptSys uses the V seat with a set screw.
- Top and bottom: Ø47.2 opening with a stepped seat for the base or the cover, fixed by 4-40 screws at the four diagonal corners (±20, ±20).

**Thorlabs C4W**: 2.00 in cube, 4-40 tapped holes for the rods (the rods screw in, which is why it is smaller than ours), SM1 on four faces.

## Agreed decisions

- **Not a copy:** the OC1-CM features, adapted to FDM and in harmony with the 30 mm OptSys series.
- **Six faces as OC1-CM:** four cage faces (±X, ±Y) and two insert faces (±Z). The body is symmetric top / bottom: every insert fits either opening.
- **Inserts:** optic from the top: **45° mirror** (or plate) and **beamsplitter cube**; **post insert** at the bottom; blank cover.
- **Rods: the mirror mount grip**, `rod_depth` **8**: blind bores, 100° V seat, M3 set screw through a captive nut, nut centered between the rod hole and the face it enters, slot closed toward the rod (`rod_grub_seat_cut`, `lib/rod_seats.scad`).
- **Ports: QM30 receptors** on the four cage faces, as on the mirror mount; adapters from `qm_adapter.scad` (`qm = QM30`: M30 × 1.5 female, tube sleeve).
- Captive nuts, no inserts; single material.

## Geometry (30 mm standard)

Coordinates: cube center at the origin, beams horizontal in the XY plane (like the mirror mount, an exception to the "optical axis = +Z" convention), Z vertical = insert axis, top face at +Z.

| Feature | Rule | 30 mm |
|---|---|---|
| Width `L` | near each vertical edge the rod bores of the two adjacent faces keep `rod_wall`: `L/2 − rod_depth ≥ s/2 + hole_r + rod_wall`. Compute it, don't fix it | 55.2 (OC1-CM 55.9) |
| Height `H` | rod set screw nuts between the rod hole and the top / bottom face with `min_wall` each side; `body_h` with an assert, as `body_w` on the mirror mount | ≈ 50 (nut walls 2.15; OC1-CM 50.8) |
| Cavity | through, top to bottom, **square**, half width `L/2 − rod_depth − rod_wall` (stops at the rod bores), corner radius | ≈ 36 × 36, diagonal ≈ 51 |
| Ports | QM30 receptor: Ø30 + `qm_bore_clearance` (0.4), `qm_l` + 0.5 deep; then Ø`beam_d` (24, as the mirror mount) into the cavity | clear aperture Ø24 |
| Port lock | M3 set screw from the **top face**, on the face's center line, `qm_screw_depth` (3.5) in from the cage face; nut centered between the port bore and the top face | 3.2 from the nut to the cavity |
| Rods | four Ø6 at 30 per cage face (16 rods). **Upper rods locked from the top face, lower rods from the bottom face**; the screws push toward z = 0 into the V, at `L/2 − rod_depth/2` from the center | 16× M3 set screw + nut |
| Insert seat | recess in the top and bottom faces for the insert flange; **four M3 nut slots per face on the diagonals** at (±c, ±c), c ≈ 23 (as the 4-40 holes of OC1-CM); the nut slides in from the cavity along the diagonal and the screw pulls it against the slot roof. An insert uses two (one diagonal), so it fits in any of its four positions | check the walls to the rod nut slots (≈ 1.4 at the same height): the nut can sit lower, between the rod bores |
| Edges | rounded body edges `corner_r` 3 and 0.5 chamfers, as the mirror mount; check the diagonal nuts against the vertical edge rounds | |

Why a **square** cavity and not round (Newport's is Ø47 on a 40 mm cage): our rods at ±15 are closer to the center. The square stops just short of the rod bores. A 45° optic lies along its **diagonal** (≈ 51 long), an aligned cube along its sides, and the insert can only go in at 90° steps, which sets the folding direction.

### Printing

Body on its bottom face, no supports: the cavity is vertical, everything else is a horizontal hole.

- Port bores: flat or teardrop top. The lock screw pushes the adapter onto the lower half of the bore, so the top does not need to be round.
- Upper rods: the V is the floor of the hole, teardrop top.
- Lower rods: the V is the roof (flanks 40° from horizontal). Fine at Ø6, but check it with `rod_seat_test` turned upside down.
- Inserts print with the flange on the bed.

## Inserts (`part`)

All share the plug (cavity minus `insert_fit`) and the flange with two ears on a diagonal for the 2 M3 screws. The flange must leave the rod set screws (at `L/2 − 4`, ±15) and the port lock screws reachable.

- **`mirror`, 45° mirror or plate:** the mirror mount optic holder turned vertical. `optic_shape` `rect` 30 (Z) × 42 (along the diagonal) by default, **the same cut mirrors as the mirror mount**; `square`, `round` too. Referenced on the reflecting face by three small pads near the corners, outside the beam; foam / felt pad behind; back cover with 2 M3 in captive nuts. The reflecting surface passes through the vertical axis whatever the thickness. The back has a Ø`beam_d` window, so a dichroic or a plate beamsplitter also works (transmitted beam). Four positions: which pair of ports is folded and which side reflects. CAD check: 42 + frame ends must fit the ≈ 51 diagonal (minus the corner radius); if not, the default length drops to 40.
- **`cube`, beamsplitter cube (or a 1 in right-angle prism):** basket of four corner posts from the flange down to a floor below the optic, open on the four sides (≥ `beam_d`). `cube_size` 25.4 by default. Three small pads on the floor; a foam pad on top, pressed by a boss under the flange.
- **`post`:** plug with a captive M4 nut at the center, 3.5 from the outer face, for Ø12.7 posts with an M4 stud. Bottom by default; the top works too.
- **`cover`:** blank plug, light-tight.

The fixed inserts take their 45° from the print: the reflected beam moves twice the insert error. For an adjustable fold use the mirror mount.

## Customizer (groups by use)

Output (`part`: assembly with ghost rods, optics, adapters and the beam; body, mirror, mirror_cover, cube, post, cover; `section`; `show_dims`), Standard (30mm; 16 / 60 later), Inserts (`insert_fit`, flange, screws), Ports (QM30), Optic (as the mirror mount), Rods, Body (`body_h`, `beam_d`, `corner_r`), Quality.

## Hardware (estimate)

- 16× M3 set screw + nut (rods), 4× M3 set screw + nut (port locks).
- 2× M3 cap screw per insert into the body nuts (8 nut slots in the body).
- Mirror insert: 2× M3 + nuts for the back cover, foam pad, the mirror.
- Post insert: 1× M4 nut, M4 stud.

## To check in CAD

- `L` and `H` from the formulas; the walls between the diagonal insert nuts, the rod set screw nut slots, the rod bores and the rounded vertical edges.
- The 42 mm mirror in the diagonal with its frame.
- The lower rods' V roof (print test).

## Later

- Adjustable optic insert, like OC1-CM-A: tilt with screws from the top, reusing `lib/kinematics.scad`.
- QM30 port insert, for a vertical beam (periscope).
- Filter / dichroic slider through the cube, from the owner's EPI design.
- 16 and 60 mm standards.
