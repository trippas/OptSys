# Right-angle kinematic mirror mount

*Part of [OptSys](../../README.md).*

![Right-angle mirror mount in a 30 mm cage: body, mirror plate, backing block and knobs, with ghost rods and the beam](../../docs/mirror_mount_right_angle.png)

A 90° fold mirror for the **30, 50 and 60 mm** cages (16 mm later). Modelled on Newport OC1-MM: a triangular prism with the two cage faces at right angles, the mirror on a plate outside the hypotenuse and the knobs at the back. Design note: [`docs/design/mirror_mount_right_angle.md`](../../docs/design/mirror_mount_right_angle.md).

The text below describes the 30 mm mount; the [50 and 60 mm mounts](#50-and-60-mm) follow the same rules.

## How it works

- **Body:** each cage face takes four Ø6 rods at 30, in blind bores 8 deep with 100° V seats. An **M3 set screw** (grub) through a captive nut pushes each rod into its V, entering from the triangular end faces, flush. The nut sits halfway between the rod hole and the end face (2.65 mm of wall each side), so the rod hole stays closed; the outer wall is the one that carries the screw load. Ø24 beam bores run from both faces to the mirror. As on the plates, the three long edges of the prism are rounded (`corner_r` 3, shared with the plate outline) and every outline edge has a 0.5 chamfer; the rod and beam bores have 0.5 entry chamfers.
- **Kinematics:** three **steel balls** (3/16 in from a bicycle shop, or 5/32 in) glued into 90° cones in the body bottom. **P** (−24, +21) is the pivot: the plate rides on it with a second cone. **A** (+24, +21) and **B** (−24, −21): an adjuster screw through a captive nut in the plate pushes its flat tip on the ball. A tilts the mirror about Y (in the plane of incidence), B about X. Every contact is metal (balls, screw tips, pins).
- **Springs:** two Ø4 extension springs at (−10, ±22), cut to length, pull the plate onto the balls and take the backlash out of the threads. No hooks: a pin (steel wire, nail or paper clip, Ø1.5) crosses the last coil; on the body it goes in from the end face, on the plate it lies in a groove across the back.
- **Mirror:** a cut **first-surface** mirror, rectangle 30 × 42 by default (the 45° footprint of a Ø24 beam is 24 × 34), also square or round. It is referenced on its **reflecting face** by three small pads outside the beam, two at the corners of one long side and one in the middle of the other, so it sits on the 45° plane whatever its thickness; the mirror center is well inside their triangle. Behind it go a felt pad (barely compressed, 0.3) and a loose **backing block**: a flat printed slab the size of the mirror. Two M3 screws with **Ø12 washers** (DIN 9021 M4 / fender washers) at the ends of the pocket press the block flush with the plate back, and the block spreads the pressure over the whole mirror. The mirror comes out from the back without touching the kinematics.
- **Ports:** each cage face is a **QM30 receptor** (the [quick mount](../quick_mount/README.md) interface scaled to the 30 mm cage): a plain Ø30 bore, which prints well at 45°, and an M3 lock set screw from the +Y end face through a captive nut centered between the bore and the end face. The precise part, a thread or a tube sleeve, is on a separate adapter printed flat with `qm_adapter.scad` (`qm = QM30`): M30 × 1.5 female for a printed OptSys tube (the same thread as the retaining ring of the [small lens plate](../cage_plates/lens_cage_plate_small.md) for a 1 in lens), or a plain sleeve for a tube. The adapter can be turned to any angle, and its Ø34 flange clears the rods by 1.2 mm. Without an adapter the port is just a Ø30 hole.
- **Post:** captive M4 nut in the −Y end face: the beam is horizontal with the post vertical. The [cage post mount](../cage_mounts/README.md) also works on the rods.

The face distance `d` (origin to each cage face) is computed, not fixed: the rod bores of the two faces must keep `rod_wall` (1.5) from each other near the apex **and** from the bottom face near the hypotenuse. The second condition sets it: **d = 32.2**, so the body is 85.5 long at its bottom face (91 at the mirror plane), 52 wide, with the apex 45.5 above the mirror.

| Adjuster | Pitch | A (lever 48) | B (lever 42) |
|---|---|---|---|
| `M4` (default) | 0.7 | 14.6 mrad/turn | 16.7 mrad/turn |
| `M4x0.5` (fine, uses the M4 nut) | 0.5 | 10.4 | 11.9 |
| `M3` | 0.5 | 10.4 | 11.9 |
| `M6x0.25` (fine-adjust kit, brass bushing pressed in) | 0.25 | 5.2 | 6.0 |

Values for the mirror; the reflected beam turns twice as much. The console prints them for the chosen adjuster.

| Mirror (`optic_shape`) | Default size | Clear aperture |
|---|---|---|
| `rect` | 30 (Y) × 42 (X) | Ø24 (the full bore) |
| `square` | 30 × 30 | Ø18 |
| `round` | Ø25.4 | Ø14.7 |

## 50 and 60 mm

![Right-angle mirror mounts for the 30, 50 and 60 mm cages, with ghost rods](../../docs/mirror_mount_standards.png)

`standard` sets the rods and the ports; `d` and the screw lengths follow from the same rules as on 30 mm. The sizes that were tuned on 30 mm (body length, beam, mirror, balls, springs, post) are parameters ending in `_set`: 0 takes the value of the standard, any number overrides it. The ports are the receptor of the plates of each standard, so the lens and tube adapters fit the mount and the [lens plates](../cage_plates/README.md): **QM42-EPI** on 50, **QM42** on 60, both locked by an **M4** set screw from the +Y end face. The mirror is the 30 mm one scaled by 1.5 for a Ø36 beam (the QM42 adapters clear Ø35.4).

| | 30 mm | 50 mm | 60 mm |
|---|---|---|---|
| `d`; body (bottom × length × height) | 32.2; 85.5 × 52 × 42.7 | 42.2; 113.8 × 72 × 56.9 | 47.2; 127.9 × 80 × 64.0 |
| Plate | 59 × 52 × 9 | 80 × 72 × 9 | 80 × 80 × 9 |
| Beam bores | Ø24 | Ø36 | Ø36 |
| Mirror `rect` / `square` / `round` (clear aperture) | 30 × 42 (Ø24) / 30 (Ø18) / Ø25.4 (Ø14.7) | 45 × 63 (Ø36) / 45 (Ø28.6) / Ø50.8 (Ø32.7) | as 50 |
| Balls P / A / B at | ±24, ±21 | ±34, ±30 | ±34, ±34 |
| M4 adjusters: A / B per turn | 14.6 / 16.7 mrad (M4 × 18) | 10.3 / 11.7 mrad (M4 × 20) | 10.3 / 10.3 mrad (M4 × 20) |
| Springs at; cut to | (−10, ±22); 20.9 | (−14, ±31); 28.9 | (−14, ±35); 28.9 |
| Ports, locks | QM30, 2× M3 × 12 | QM42-EPI, 2× M4 × 16 | QM42, 2× M4 × 20 |
| Rods (8× set screw + nut) | M3 × 8 | M3 × 8 | M3 × 6 |
| Post nut above the mirror plane | 16 | 22 | 22 |

The larger plate tilts less toward the body before it touches it (1.2° with `gap` 1.5, against 1.6 on 30 mm); away from it the range is the same ±4°.

## In a cage

The mount folds a 30 mm cage by 90°. Here each arm has two [small lens plates](../cage_plates/lens_cage_plate_small.md) and a [cage post mount](../cage_mounts/README.md); the mount stands on its own post. One port holds a QM30 sleeve adapter with a Ø25 tube (a light-tight path up to the first plate), the other an M30 × 1.5 adapter for a printed tube:

![Right-angle mirror mount between two 30 mm cages with small lens plates, cage post mounts and posts; a Ø25 tube in a sleeve adapter on one port, an M30 x 1.5 adapter on the other](../../docs/mirror_mount_cages.png)

The ports up close: the adapters seat on the cage faces between the rods, and the lock set screws and rod set screws are all reached from the top end face (the post is at the bottom):

![Close-up of the QM30 ports: sleeve adapter with a tube on one face, M30 x 1.5 adapter on the other](../../docs/mirror_mount_ports.png)

The tube is a plain commercial tube (cardboard, PVC, aluminium). There is no printed OptSys tube part yet; the M30 × 1.5 adapter is ready for one.

## Hardware

The console prints the lengths for the current settings; for the defaults (30 mm; 50 / 60 in the table above):

- 3× steel ball 3/16 in (Ø4.76), glued into the body cones.
- 2× **M4 × 18 hex head** screw (ISO 4017) + 2× M4 nut (adjusters); the heads are pressed and glued into the knobs.
- 2× Ø4 extension spring, **cut to 20.9 mm** (pin-to-pin 28.9 minus 8 of preload), and 4 pins Ø1.5 (2 × 8 mm in the body, 2 × 11 mm on the plate).
- 8× M3 × 8 set screw (flat or cup point) + 8× M3 nut (rods).
- 2× M3 × 12 set screw + 2× M3 nut (port locks, from the +Y end face).
- 2× M3 × 8 cap screw + 2× M3 nut + 2× **Ø12 washer** (DIN 9021 M4 or a fender washer; each one bears 1.3 mm on the backing block).
- 1× M4 nut (post), M4 stud.
- The mirror and a foam / felt pad cut to the mirror size, 1 mm thick.

## Printing and assembly

Single material, **PETG** preferred (the springs load the plastic all the time). The `part` selector gives each part in its print orientation:

- **Body** on its bottom (hypotenuse) face: the cage faces become 45° roofs, no supports. The ball cones, spring channels and the post nut slot open on the bed face.
- **Plate** on its front face (the lip with the three pads on the bed); the mirror pocket opens upward.
- **Backing block** flat on either face (a plain slab, no overhangs); **knobs** on the face with the hex pocket.

Assembly: drop the M3 nuts into the slots on the cage faces and start the set screws a couple of turns; drop the post nut in from the bottom face. Glue the balls into the three body cones. Put the adjuster nuts and the two block screw nuts into the plate from its front. Press the screw heads into the knobs. Lay the mirror face down in the plate on the pads, then the felt pad and the backing block, then the two screws with their washers. Hook the springs on the body pins, pass them through the plate and put the plate pins through the last coils into the back grooves. Turn A and B in until the plate sits on the balls with the springs stretched.

When cutting first-surface glass, score from the glass side so the coating isn't damaged.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost rods, mirror, balls, screws, springs and the beam; body, plate, backing block, knob), `section` (cuts through the rods, ball B, a spring or the optical plane), `show_dims` |
| Standard | `standard` (30, 50, 60 mm; it also picks the ports: QM30, QM42-EPI, QM42) |
| Ports | `qm_bore_clearance` 0.4 (the value that fitted the owner's QM42 adapters; the port bore prints at 45°: check it) |
| Optic | `optic_shape`, `optic_w_set`, `optic_l_set`, `optic_d_set` (0 = from standard), `optic_t` 1, `optic_fit` 0.4, `pad_t` 1, `pad_compression` 0.3, `front_pad_h` 0.3 |
| Adjusters | `adjuster` M4, `ball`, `kin_x_set`, `kin_y_set` (0 = from standard: 24 / 21 on 30), `tilt_range` 4, `adj_nut_clearance` 0.2, `bushing_d` / `bushing_l` (M6 kit, not measured), `knob_d` 14, `knob_h` 8, `knob_ridges` 18 |
| Springs | `spring_x_set`, `spring_y_set` (0 = from standard: −10 / 22 on 30), `spring_channel_d` 5, `spring_pin_d` 1.5, `spring_pin_z_set` (0 = from standard: 22 on 30), `spring_preload` 8 |
| Rods | `rod_depth` 8, `rod_play` 0.2, `rod_v_angle` 100, `rod_wall` 1.5, `rod_nut_clearance` 0.2 |
| Post mount | `post_mount`, `post_z_set` (0 = from standard: 16 on 30), `post_nut_depth` 3.5, `post_hole_d` 4.5, `post_hole_extra` 1.5, `post_nut_clearance` 0.2 |
| Body / Plate | `body_w_set` (0 = from standard: 52, 72, 80), `gap` 1.5, `lip_t` 1, `beam_d_set` (0 = from standard: 24, 36, 36), `adj_floor` 2, `plate_wall` 1.2, `corner_r` 3 (body edges and plate; above ~3.5 the bottom rounds reach the lower rod nut slots, an assert stops it), `block_fit` 0.2, `washer_d` 12, `washer_t` 1 |

The asserts check every wall between the rod bores and set screws, the ball cones, the spring channels and pins, the post nut and the port lock screws (`min_wall` 1.2), and print the thinnest ones on the console.

Presets in `mirror_mount_right_angle.json`: 30 mm with a rectangular, square and round mirror; 50 mm and 60 mm with a rectangular mirror; 60 mm with a round 2 in mirror (M4 adjusters).

## Limits and to test

- **Tilt toward the body:** with `gap` 1.5 the plate touches the body after about 1.6° (A) / 1.8° (B) toward it; away from it the range is free (±4° of screw travel). Set the mirror near the middle of that range, or raise `gap` (the body grows: `d` follows).
- **M6 × 0.25 kit:** the bushing is not measured yet; with the placeholder Ø8 it does not fit at y = 21 (the assert says so). Measure it and set `bushing_d` / `bushing_l`.
- **50 / 60 mm:** checked in CAD only (walls, each part one watertight body, body ∩ plate and plate ∩ block empty).
- Not printed yet: check the rod grip, the ball cones, the spring preload and the stability of the plate rotation (held by friction; if it drifts, the upgrade is a two-pin V for A with a ball-tip screw).
