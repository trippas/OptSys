# Rotary insert for the cage cube (coverslip beamsplitter)

*Part of [OptSys](../../README.md). An insert for the [30 mm cage cube](README.md).*

![The rotary insert in the top of the cage cube: knurled knob, the ring with its lock boss on a diagonal, the carrier seen through a port](../../docs/cage_cube_insert_rotary.png)

The first insert for the cage cube. It drops into the cube's top opening (a **QM39** receptor) and turns about the vertical axis to set the angle of the optic, then locks. The optic hangs from it on an interchangeable **carrier**; the first carrier holds a **round microscope coverslip as a plate beamsplitter**, its reflecting face on the rotation axis, so the reflection point does not move when it turns. Design note: [`docs/design/cage_cube_rotary_insert.md`](../../docs/design/cage_cube_rotary_insert.md) (read "Found while implementing" for what changed from the first estimates).

![Section through the rotor lock: ring with the PTFE tube in its seat and the lock set screw, rotor with its V on the tube and the two carrier nuts, carrier with the coverslip (the first carrier; the v2 carrier is shown below)](../../docs/cage_cube_insert_rotary_section.png)

It follows the OC1-CM-A insert, without tilt.

## How it works

- **Ring (fixed):** a QM39 spigot (Ø38.8 × 7) in the cube's top opening, locked by the cube's M3 set screw like a QM adapter. Above the cube face it is Ø43 × 8, with a **boss** on one side for the rotor lock. A **Ø4 PTFE tube** runs with play in a round seat in its bore (Ø4.4) and stands 1.0 into the bore. The tube goes in **after the rotor**, through a **tangential loading hole** in the ring (108.7 mm, its ends butt at the hole), and closes the channel between the seat and the rotor: nothing snaps in. Turn the ring so the boss sits on a **cube diagonal**: there it clears the rod set screws (1.0 to their holes, 1.9 to the hex key) and the cube's own lock.
- **Rotor:** one piece. A **Ø43 knob** with 48 straight ribs, closed on top, hollow from below; a body that runs on the PTFE ring; a stem down to 3 above the beam with **two captive M3 nuts** for the carrier. Two seats, to test both (`rotor_seat`):
  - **`v`** (default): a **90° V groove** takes the tube above and below, with 0.3 of play (`tube_play`). Locked, the tube alone sets the rotor's height and tilt; the knob stays 0.5 above the ring.
  - **`groove`**: a groove whose bottom rides on the tube (centering, 0.3 of play) with ±0.9 of axial play; the tube under its lower lip holds the rotor in. The **knob sits flat on the ring's top face**, which sets height and tilt like a QM flange.
  - Both flanks (or lips) reach the rotor body (r 16.3, the ring bore is 16.5): the rotor drops into the empty ring.
- **Rotor lock:** an M3 set screw in the boss, radial, at the tube's height, pushes the tube into the V (or onto the groove bottom). The tube is the pad: the rotor is not marked. With the V the push is symmetric above and below and does not lift the rotor.
- **Loading hole:** Ø4.2, horizontal, tangent to the tube's centerline 6° ahead of the lock screw and running back under the screw to the ring's outer face (12.5). The screw is its gate: while it is backed off less than 0.84 from locked (half a turn) a tube end cannot leave through the hole, even if the tube creeps with the rotor.
- **Play:** the seat and the rotor leave the tube room to slide in (0.2 in the seat, 0.3 at the V). The rotor lock takes it out: the set screw pushes the tube 0.62 into the rotor, the rotor moves over and seats on the tube on the far side, like a QM lock. Loose, the rotor has ≈ 0.6 of radial play.

![Plan section of the ring at the tube height: the tube (red) in its seat, the loading hole leaving tangentially under the lock set screw (grey) to the outer face](../../docs/cage_cube_insert_rotary_ring.png)
- **Carrier (v2, 2026-12-18):** a plate under the rotor (Ø30 × 2.5) and a frame hanging from it, in the vertical plane through the axis. The coverslip (`cs_d` 25 × 0.17) slides in from the top through a slot in the plate and rests on the bottom of its pocket (centered on the beam axis). Its reflecting face lies on **two ridges** along the vertical at its sides, outside the window, and **two side springs** behind it press it there: thin bars held at both ends (the plate above, a block on the frame below), each with a rounded bump opposite its ridge. No back wall. The window is the footprint of a Ø16 beam at 45° (an ellipse 22.6 × 16), flared at 45° to the sides. Two M3 screws from below, on the line perpendicular to the glass, beside the frame. The carrier **prints on its side**, so the coverslip's tilt about the horizontal axis (the one the rotor cannot correct) is set within the layers. Why and what changed: "Carrier v2" in the design note.

![The v2 carrier: front (reflecting face, elliptical window, the ridges at the sides), back (the two side springs, no back wall) and as printed, on its side on the flat foot](../../docs/cage_cube_insert_rotary_carrier.png)

- The carrier fits under the stem (r 15) and passes the PTFE tube: the rotor comes out of the ring with its carrier on.

The console gives the sizes, the screw lengths, the PTFE length and how to load it, and the clearances to the cube. `part = assembly` shows the cube body, the insert, the tube, the coverslip, the screws and the beams; `section` cuts it through the rotor lock and the carrier screws, or through the cube's lock.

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
- **Rotor** (`part = rotor`): knob on the bed. The V's lower flank is the only 45° overhang (in `groove`, the lip's upper face). The faces the carrier nuts bear on print as roofs: they are on a layer (`layer_h`) with two bridging layers around the screw hole (2026-12-21, after the printed version).
- **Carrier** (`part = carrier`): **on its side**, on the flat foot cut through the frame and the plate (the console says so); use a brim, the foot is small. Plain PETG suits the 0.6 springs better than PETG-CF. The springs print as short bridges (16.9 mm); the ridges, the window and the pocket bottom are vertical walls.

Assembly:

1. Drop the M3 nut into the ring's boss from its top face and start the set screw, then **back it off 2 turns** (its tip must clear the loading hole).
2. Put the ring into the cube's top opening and lock it with the cube's set screw, the boss on a diagonal.
3. Slide the coverslip into the carrier from the top, put the two M3 nuts into the rotor stem, screw the carrier on.
4. Drop the rotor into the ring (no force: the tube is not in yet). Lift the knob about 0.5 while you start the tube.
5. Cut 108.7 mm of PTFE tube, its leading end at a bevel. Push it into the loading hole: it turns counterclockwise (seen from above) around the channel. Push its last end 12.5 in with a pusher (a short piece of the same tube or a Ø3 rod), so the ends butt. If the last part drags, turn the knob counterclockwise while you push: the V carries the tube along.
6. Set the angle, then tighten the rotor lock. To turn the rotor later, back the screw off **half a turn at most**: it also keeps the tube in.

To take the tube out: back the screw off 2 turns and hook the tube end through the hole (or turn the rotor clockwise: if the tube moves with it, its end comes out the hole).

## Test coupon

`part = coupon`: two short rings (the 8 mm above the face, with the boss, no spigot) and the two rotors (`v` and `groove`) cut just below their seat, in print orientation. Load the tube through the hole as above and measure the force to push it around, the play left (radial and tilt), the drag when turning, whether the tube creeps with the rotor when the lock is loose, and the grip of the lock on the PTFE (PTFE creeps: check that the lock still holds after a few days). Then choose `rotor_seat`, `v_angle` and `tube_play`.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with the cube body, ring, rotor, carrier, coupon), `section` (none, boss, lock), `show_dims` |
| Standard | `standard` (30 mm) |
| Rotor seat | `rotor_seat` (v, groove), `v_angle` 90, `tube_play` 0.3 |
| PTFE tube | `tube_d` 4, `seat_d` 4.4 |
| Coverslip | `cs_d` 25 (12 to 27), `cs_t` 0.17, `ridge_h` 0.4, `spring_preload` 0.25, `leaf_t` 0.6 |
| Ring and lock | `boss_r` 25, `boss_w` 9.2 |
| Knob | `knob_ribs` 48, `knob_h` 5.5 |

The asserts check the PTFE seat (larger than the tube, opening smaller), the walls around the rotor lock nut (1.32 each side, 1.45 of floor above the cube face, 1.2 to the loading hole), the boss and the ring against the cube's rod and port lock set screws and its QM39 lock nut, the V against the knob, the stock screw lengths, that the coverslip and its frame stay under the rotor stem, and that the coverslip leaves room for the side ridges and springs.

## Limits and to test

- **First print (2026-12-03):** the earlier version snapped the rotor past the tube with 0.72 of interference all around; it could not go in and the rotor broke. Hence the loading hole.
- **Second print (2026-12-04):** the tube went in, but the last 30 mm only with force, and it sat tight. That ring was exported before the seat went to Ø4.4: its Ø4.1 seat and the V left room for a Ø4.09 tube at most, and the current ring with `tube_play` 0.1 only Ø4.11. Now `tube_play` 0.3: the channel takes a Ø4.35 tube (measured on the section of the exported ring and rotor). Reprint both.
- **Loading and play:** 109 mm of tube pushed around a channel with play; if it still drags, more `tube_play` or `seat_d` (the printed seat comes out smaller: its top is an overhang). Check what play is left when locked. Print the coupon first.
- **The lock on PTFE:** PTFE is slippery and creeps; check the grip after a few days.
- **The v2 carrier (not printed yet):** whether the coverslip slides in past the bumps without chipping, the spring force (about 0.9 N each in PETG at 0.25 of preload, console), how the spring bridges print, and the tilt of the reflected beam against the first carrier. The side spring shades the transmitted beam's edge: Ø15.3 transmitted, Ø16 reflected.
- **Carrier screw heads:** they hang 1.25 into the Ø24 beam outline (at the diagonal, 9.5 to 12.5 above the axis), outside the Ø16 beam the coverslip passes.
- **Angle by hand:** the knob turns freely; for fine adjustment a tangent arm may come later.
- Only the coverslip carrier for now; a mirror, a filter or a dichroic on the same interface later. A 1 in beamsplitter cube does not fit the Ø39.2 opening.
