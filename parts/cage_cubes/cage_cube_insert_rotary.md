# Rotary insert for the cage cube (coverslip beamsplitter)

*Part of [OptSys](../../README.md). An insert for the [30 mm cage cube](README.md).*

![The rotary insert in the top of the cage cube: knurled knob, the ring with its lock boss on a diagonal, the carrier seen through a port](../../docs/cage_cube_insert_rotary.png)

The first insert for the cage cube. It drops into the cube's top opening (a **QM39** receptor) and turns about the vertical axis to set the angle of the optic, then locks. The optic hangs from it on an interchangeable **carrier**; the first carrier holds a **round microscope coverslip as a plate beamsplitter**, its reflecting face on the rotation axis, so the reflection point does not move when it turns. Design note: [`docs/design/cage_cube_rotary_insert.md`](../../docs/design/cage_cube_rotary_insert.md) (read "Found while implementing" for what changed from the first estimates).

![Section through the rotor lock: ring with the PTFE tube in its seat and the lock set screw, rotor with its V on the tube and the two carrier nuts, carrier with the coverslip](../../docs/cage_cube_insert_rotary_section.png)

## How it works

- **Ring (fixed):** a QM39 spigot (Ø38.8 × 7) in the cube's top opening, locked by the cube's M3 set screw like a QM adapter. Above the cube face it is Ø43 × 8, with a **boss** on one side for the rotor lock. A **Ø4 PTFE tube**, bent into a ring (108.7 mm, ends butted), snaps into a round seat in its bore (Ø4.1, it wraps more than half the tube) and stands 1.2 into the bore. Turn the ring so the boss sits on a **cube diagonal**: there it clears the rod set screws (1.0 to their holes, 1.9 to the hex key) and the cube's own lock.
- **Rotor:** one piece. A **Ø43 knob** with 48 straight ribs, closed on top, hollow from below; a body that runs on the PTFE ring; a stem down to 3 above the beam with **two captive M3 nuts** for the carrier. Two seats, to test both (`rotor_seat`):
  - **`v`** (default): a **90° V groove** takes the tube above and below, pressing 0.05 into it. The tube alone sets the rotor's height and tilt; the knob stays 0.5 above the ring. To get past the tube, the V's lower flank reaches beyond the contact point: the rotor snaps in with **0.72 of interference** (wider V, less: 0.61 at 100°, 0.41 at 120°; the console prints the table).
  - **`groove`**: a groove whose bottom rides on the tube (centering, 0.05 into it) with ±0.9 of axial play; a lower lip snaps past the tube (0.45) and holds the rotor in. The **knob sits flat on the ring's top face**, which sets height and tilt like a QM flange.
- **Rotor lock:** an M3 set screw in the boss, radial, at the tube's height, pushes the tube into the V (or onto the groove bottom). The tube is the pad: the rotor is not marked. With the V the push is symmetric above and below and does not lift the rotor.
- **Carrier:** a plate under the rotor (Ø30 × 2.5) and a frame hanging from it, in the vertical plane through the axis. The coverslip (`cs_d` 25 × 0.17) slides in from the top through a slot in the plate, rests on the bottom of its pocket (centered on the beam axis) and on **three pads** on the front (30°, 150°, 270°), pressed by **three printed leaf springs** in the back wall, directly opposite the pads (the glass is not bent). Screwing the carrier to the rotor closes the slot. Two M3 screws from below, on the line perpendicular to the glass, beside the frame. Clear aperture Ø22.6; both walls are flared at 45° where the beams cross them, so a beam at 45° gets Ø16.
- The carrier fits under the stem (r 15) and passes the PTFE tube: the rotor comes out of the ring with its carrier on.

The console gives the sizes, the screw lengths, the snap-in interference by V angle, the PTFE length and the clearances to the cube. `part = assembly` shows the cube body, the insert, the tube, the coverslip, the screws and the beams; `section` cuts it through the rotor lock and the carrier screws, or through the cube's lock.

## Hardware

For the defaults:

- 1× **M3 × 5** set screw + M3 nut (rotor lock, in the ring).
- 2× **M3 × 8** cap screw (carrier, into the rotor nuts).
- 109 mm of **Ø4 × 2 PTFE tube** (Bowden tube).
- In the cube: the **M3 × 12** set screw + nut of the top QM39 lock (see the [cube](README.md)).
- A round coverslip, Ø25 × 0.17 (#1.5).

## Printing and assembly

Single material (PLA or PETG).

- **Ring** (`part = ring`): top face on the bed, spigot up. The PTFE seat is a horizontal groove in the bore wall: check its overhang on the first print. The rotor lock nut slot opens on the bed side.
- **Rotor** (`part = rotor`): knob on the bed. The V's lower flank is the only 45° overhang (in `groove`, the lip's upper face).
- **Carrier** (`part = carrier`): plate on the bed (its top face), the frame up. The springs and pads print in the vertical walls.

Assembly: drop the M3 nut into the ring's boss from its top face and start the set screw. Bend the PTFE tube into a ring (a 1.75 filament inside keeps it from kinking) and press it into its seat from inside the bore. Put the ring into the cube's top opening and lock it with the cube's set screw, the boss on a diagonal. Slide the coverslip into the carrier from the top, put the two M3 nuts into the rotor stem, screw the carrier on. Push the rotor into the ring until it snaps past the tube; turn it, then tighten the rotor lock.

## Test coupon

`part = coupon`: two short rings (the 8 mm above the face, with the boss, no spigot) and the two rotors (`v` and `groove`) cut just below their seat, in print orientation. Measure the force to snap the rotor in, the play left (radial and tilt), the drag when turning and the grip of the lock on the PTFE (PTFE creeps: check that the lock still holds after a few days). Then choose `rotor_seat` and `v_angle`.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with the cube body, ring, rotor, carrier, coupon), `section` (none, boss, lock), `show_dims` |
| Standard | `standard` (30 mm) |
| Rotor seat | `rotor_seat` (v, groove), `v_angle` 90, `tube_preload` 0.05, `lip_interference` 0.45 (groove) |
| PTFE tube | `tube_d` 4, `seat_d` 4.1 |
| Coverslip | `cs_d` 25 (12 to 27), `cs_t` 0.17, `pad_h` 0.4, `spring_preload` 0.2 |
| Ring and lock | `boss_r` 25, `boss_w` 9.2, `nut_clearance` 0.2 |
| Knob | `knob_ribs` 48, `knob_h` 5.5 |

The asserts check the PTFE seat (larger than the tube, opening smaller), the walls around the rotor lock nut (1.32 each side, 1.45 of floor above the cube face), the boss and the ring against the cube's rod and port lock set screws and its QM39 lock nut, the V against the knob, the stock screw lengths, and that the coverslip and its frame stay under the rotor stem.

## Limits and to test

- **The seat:** 0.72 of snap-in interference at 90° may be too much on PTFE; then a wider V (`v_angle`). Print the coupon first.
- **The lock on PTFE:** PTFE is slippery and creeps; check the grip after a few days.
- **The springs:** 1.2 × 1.0 tongues, 0.2 of preload: enough to hold a 0.17 glass without bending it? To test.
- **Carrier screw heads:** they hang 1.25 into the Ø24 beam outline (at the diagonal, 9.5 to 12.5 above the axis), outside the Ø16 beam the coverslip passes.
- **Angle by hand:** the knob turns freely; for fine adjustment a tangent arm may come later.
- Only the coverslip carrier for now; a mirror, a filter or a dichroic on the same interface later. A 1 in beamsplitter cube does not fit the Ø39.2 opening.
- Not printed yet.
