# Design: 30 mm cage cube (`cage_cube`)

Status: **agreed with the owner (2026-11-30), implemented in `parts/cage_cubes/cage_cube.scad` (README `parts/cage_cubes/README.md`), not printed yet.** Numbers marked "≈" were first estimates: read "Found while implementing" at the end, which overrides the numbers below where they differ (height 52, a 1 mm flange recess, clamp bars instead of a back cover, the cube referenced on its top face).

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

Checked in CAD with sections (`section` in the part), numerically (the wall asserts work on z-prisms of every cut in one corner of the top half) and on Manifold renders (every `part` watertight, one body; two for the clamp bars).

- **Final sizes:** L = **55.2** (the formula), H = **52**, cavity **36.2 × 36.2** (r 3, diagonal 51.2), flange 40.8 square + ears, plug 35.8 × 3. Thinnest walls: rod set screw to the flange recess 1.25, rod bores to the cavity and to the insert nuts 1.5, rod bores of two faces at a vertical edge 2.12, flange recess to the side faces 1.36, port bore to the rods 2.91.
- **H = 52, not 50:** with 50 no stock set screw fits the port locks (they need 10.75–11.5 to reach the groove and stay flush). 52 takes M3 × 12, flush, as on the mirror mount (whose end faces are also 26 from the axis); the rod set screw nuts get 2.65 mm each side, also as on the mirror mount, and the rod set screws are M3 × 8. The heights that work are 52–52.5 and 59–60.5 (M3 × 16): the assert says so.
- **Flange recess 1 mm, flange 3 (2 proud), not flush:** the ears around the insert screws pass over the upper rod set screw nut slots (their top is at z 23.35); a recess deeper than ~1.4 leaves less than 1.2 above them. The flange square (40.8) is set by the rod set screws and port locks, 1.25 from the recess. On the bed side the recess floor prints as a 1 mm overhang ledge (2.6 around the cavity, 4 at the ears): `flange_recess` 0 removes it, the plug still locates the inserts.
- **Insert screws at c = 22, not 23:** at 23 the ears (r 4 around an M3 head) come 0.4 from the side faces. The ear recess keeps 1.36 to the faces and 1.29 to the rod set screw holes.
- **Insert nuts lower, between the rod bores:** seen from above, the diagonal channel crosses under the end of the upper rod bores, so the nuts sit `rod_wall` below them: channel z 7.8–10.4 (nut center z ±9.1), with a hex end that stops the nut under the screw. M3 × 20 cap screws, tip flush with the nut.
- **Mirror: two clamp bars instead of a back cover (`mirror_cover` = the two bars).** The transmitted beam (dichroic, plate beamsplitter) crosses the holder at 45°: its footprint, shifted by the thickness, reaches ±21.3 along the diagonal, nearly the whole 42 mirror, so a back cover with a window would fall into two pieces. There is no room for screws at the mirror ends (cavity diagonal), and the frame is 3 thick (no nut fits in it), and a thicker bottom bar would be an overhang (the insert prints flange down). So: a flat bar above and below the beam, each pressing a felt strip (42.4 × 2.9) on an edge of the mirror, right over the pads, with an M3 × 8 from the front of the frame into a nut slot in the bar (open at the back and at the outer edge). The frame bottom clears the plug of a bottom insert by 1.0 (the mirror can be up to ~31 tall).
- **42 mm mirror fits the diagonal:** the frame ends (1.2 walls) keep 0.86 inside the plug outline; up to ~44.4 fits. The default stays 42. Clear aperture Ø24.
- **Cube insert referenced on its top face:** with the flange on the bed the floor is the last layer and prints as a bridge, so pads on it would hang. The top of the cube sits on three pads in a 0.5 rim under the plug (printed face up, flat); two floor bars along X (bridges between the posts) carry foam strips that push the cube up. The rim is open on one side, where the cube slides in: the posts stand outside the cube's corners (25.8 openings), so the cube cannot drop in from below.
- **Printing the body:** port and beam bores with a flat top (12.6 bridge); upper rod bores with a pointed teardrop roof over the V; lower rods with the V as roof (to test with `rod_seat_test` upside down). Port lock and rod nut slots open on the cage faces with flat roofs.
- **lib/:** `optic_holder.scad` (optic size, clear aperture, beam window, front pads, seat cutter), extracted from the mirror mount without changing its CSG (all parts and presets compared); `teardrop_cap2d()` in `geometry.scad`.
