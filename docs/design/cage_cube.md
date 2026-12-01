# Design: 30 mm cage cube (`cage_cube`)

Status: **agreed with the owner (2026-11-30); the body is implemented in `parts/cage_cubes/cage_cube.scad` (README `parts/cage_cubes/README.md`), not printed yet. The inserts and their fixing are not: to be designed (a rotating insert, as OC1-CM-A).** Read "Found while implementing" at the end: it overrides the geometry below where they differ (height 52, a plain round Ø39.2 bore through the top and bottom faces, QM30 ports bored through, no insert seat yet).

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

## Found while implementing (2026-11-30)

Checked in CAD with sections (`section` in the part), numerically (the wall asserts work on z-prisms of every cut in one corner of the top half) and on a Manifold render (watertight, one body).

### The body (current)

- **Sizes:** L = **55.2** (the formula), H = **52**, a round **Ø39.2 bore** through the top and bottom faces, the four QM30 ports (Ø30.4) bored straight through into it. Thinnest walls: port lock nuts to the bore 1.22, rod bores of two faces at a vertical edge 2.12, rod set screw nuts 2.65 each side, port bore to the rods 2.91.
- **H = 52, not 50:** with 50 no stock set screw fits the port locks (they need 10.75–11.5 to reach the groove and stay flush). 52 takes M3 × 12, flush, as on the mirror mount (whose end faces are also 26 from the axis); the rod set screws are M3 × 8. The heights that work are 52–52.5 and 59–60.5 (M3 × 16): the assert says so.
- **Round bore, as on OC1-CM, not a square cavity (owner, after the first version).** As large as the walls allow: the port lock nuts set it (they reach 6.9 into each face on its center line, 20.7 from the axis), Ø39.2 with L 55.2. The owner kept L 55.2 rather than L 58 for Ø42.
- **Ports bored through (owner):** the first version stepped down to a Ø24 beam bore behind the QM30 seat; seen from outside the openings looked half closed. The adapter still seats on the cage face and locks 3.5 below it.
- **No insert seat for now (owner):** the top and bottom are a plain bore with 0.5 entry chamfers, no recess, no screws or nuts. The inserts come later.
- **Printing:** on the bottom face, all horizontal holes round (owner: the first version had flat and teardrop tops to print without supports; supports in the port bores are fine). Lower rods with the V as roof (to test with `rod_seat_test` upside down). Port lock and rod nut slots open on the cage faces with flat roofs.

### Learned from the first versions (inserts, removed for now)

For when the inserts are designed:

- **Insert screws and nuts:** M3 screws at (±22, ±22), nuts sliding flat into channels along the diagonals from the cavity, at z ±9.1 (`rod_wall` below the upper rod bores, which the channels cross under in plan view), with a hex end that stops the nut under the screw. A flange recess deeper than ~1.4 comes within 1.2 of the upper rod set screw nuts (their top is at z 23.35); at c = 23 the ears (r 4 around an M3 head) come 0.4 from the side faces.
- **Mirror insert:** the mirror mount's optic holder (`lib/optic_holder.scad`) vertical on the diagonal. A back cover with a window does not work: the transmitted beam's footprint covers nearly the whole mirror length. Two clamp bars above and below the beam, each with an M3 from the front of the frame into a nut slot in the bar, pressing felt strips over the pads, worked. In the Ø39.2 bore the longest rect mirror is 35 × 30 (clear aperture Ø21.5); a 42 mirror needs a square cavity or Ø42+.
- **Cube insert:** a 25.4 cube does not fit Ø39.2 (its corners are at r 18.2). With the flange on the bed a basket floor prints as a bridge, so reference the cube on its top face (pads under the plug) and push it up with foam.
- **lib/:** `optic_holder.scad` (optic size, clear aperture, beam window, front pads, seat cutter) was extracted from the mirror mount without changing its CSG (all parts and presets compared); it stays for the future mirror insert.

## 50 and 60 mm (2026-12-01, to review with the owner)

Made while the owner was away; the 30 mm cube is unchanged (its CSG and the owner's presets compared identical).

- **Ports:** the receptor of the plates of each standard, so one set of adapters fits the plates, the cube and the mirror mount: **QM42-EPI on 50** (the series interface of the 50 mm standard, as on the 50 mm plates), **QM42 on 60** (as the 60 / 70 mm plates). Shared with the mirror mount through `cage_port_qm()` in `lib/standards.scad`. Both lock with M4.
- **Height `body_h`** (0 = from standard): as on 30 mm, the height at which a stock set screw for the port lock is flush when it bottoms in the groove, above the minimum for the rod nut walls: **72** on 50 (M4 × 16; rods M3 × 8) and **80** on 60 (M4 × 20; rods M3 × 6, nut walls 2.15).
- **Width and bore:** the 30 mm formulas unchanged: L **75.2** / **85.2**, bore **Ø54.5** / **Ø67.5** (set by the port lock nuts, 1.21 from the bore).
- On 60 the QM42 lock screw hole (3.5 below the seat, Ø4.5) passes 1.23 under the cage face, as on the QM42 plates.
- Checked: asserts, one watertight body each (Manifold), `check.sh` with the new presets "50 mm" and "60 mm".
