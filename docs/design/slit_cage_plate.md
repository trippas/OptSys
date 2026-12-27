# Design: adjustable slit plate, 30 mm (`slit_cage_plate`)

Status: **agreed with the owner (2026-12-23), implemented in `parts/cage_plates/slit_cage_plate.scad` (README `parts/cage_plates/slit_cage_plate.md`), printed, to improve.** Read "Found while implementing" at the end: it overrides the geometry below where they differ. The mechanism was modelled and stress tested in 3D Builds before this note; the numbers below come from that model. It is a study, not a source file: the part is written from scratch in OpenSCAD with the `lib/` modules. Values marked "≈" are estimates to confirm with the coupon.

Print result (owner, 2026-12-26): the rods go in very tight. The exported STL had the right bores (r 3.075, `rod_play` 0.15). Changed: `rod_play()` 0.15 → 0.2 for every part. The flexures, the slit and the other fits were not reported.

Print result (owner, 2026-12-26), second plate, `rod_play` 0.2: the rods are still tight, also with the nuts taken out, while the plain hole of the `rod_hole_test` coupon is right at 0.15. The STL and the sliced walls were right (r 3.10). What differs from the coupon, none of it confirmed as the cause yet:

- **The nut slot opens into the rod hole**, and its walls end in two fingers beside the rod, 0.6 thick at the tip, which the coupon does not have. They may print into the hole. Against it: `lens_cage_plate_small` had the same fingers and works.
- **The rod holes had no edge chamfer** (owner's question, 2026-12-26), so the elephant's foot of the first layers narrows the hole at the bed face. The coupon has 0.4 at both ends, and the small lens plate 0.2. Only the slit, focus, XY and adapter plates lacked it.
- The rod also rests on the V, so `rod_play` 0.2 was only 0.085 of real play (0.15: 0.063): a few hundredths jam it, and more `rod_play` adds little.

Changed in `lib/rod_seats.scad`, for every plate whose nut slot opens into the hole (`rod_grub_relief`): the hole is stretched **0.2 toward the screw** (`rod_relief()`), fading out at the sides, and the slit is **4.4** wide (was 3.4), so the fingers are about 0.8 thick at the tip and stand back from the rod. (Other rods: Ø4, slit 3.15 and tip 0.6; Ø8, slit 4.4 and tip 0.54, a little thinner than before, so there only the relief helps.) The V and the sides stay as they were; the real play is now the whole 0.2. The rod holes of the four plates above also have the edge chamfer (`edge_chamfer`, 0.2) at both faces (`c_end`, `ends` of `rod_grub_seat_cut`).

Print result (owner, 2026-12-27), third plate, `rod_play` 0.2 with the relief and the 0.2 hole chamfer (checked in the exported STL): **the rods go in well; they could be very slightly looser.** Which of the two changes did it is not known, so both stay. Changed: `rod_play()` 0.2 → 0.25 for every part, not reprinted; `bore_wall` 1.5 → 1.45, so the flexures stay where they were. The flexures and the slit are still not reported.

A 30 mm cage plate with a **vertical slit, 10 mm high, that opens symmetrically from 0 to 1 mm** with one knob. Two jaws hang from printed flexures; a wedge pushes them apart. It is the first OptSys part that moves on flexures, and the trial for a later fine XY plate. It shares the rod grip and post mount of the 30 mm series ([small lens plates](lens_cage_plate_small.md), [XY plate](xy_cage_plate.md)).

## Agreed with the owner

- 30 mm cage, slit 10 high, opening 0 to 1 mm.
- The **wedge prints on its side**, so its ramps are vertical walls without layer steps, and it pushes a **small steel pin** on each jaw, as in the kinematic mounts.
- **Flexure: two straight blades per jaw** (variant A). See "Considered" for the other one.

The rest are defaults from the study, for the owner to change when reading this note.

## How it works

The knob is on the top edge. Its M3 screw turns in the plate and does not advance; a captive nut in the wedge does, so the wedge rises. The wedge is wider at the bottom, so rising pushes the two pins, and the jaws, apart. A spring around the screw pushes the wedge back down, and the blades bring the jaws back.

- Slope 0.2 per side: 1 mm of wedge travel opens the slit 0.4.
- M3 × 0.5: **0.2 mm of opening per turn**, 5 turns and 2.5 mm of wedge travel for 1 mm.
- Both jaws open by the same amount, so the slit stays centred on the axis.
- **The slit is as printed at zero:** the blades are straight when it is closed, so they are only loaded while it is open.

## Geometry

Coordinates of the study, front view: optical axis +Z through the origin, X to the side, Y up. z = 0 is the bed face and the side the light enters. The steel blades and the cover are on the high Z side. The plate is symmetric about x = 0; the values are for the right side.

| Feature | Rule | 30 mm |
|---|---|---|
| Plate | small plate size | 44 × 44 × 10 |
| Rod seats | V 100°, `rod_play()`, M3 set screws from the side faces | Ø6 at ±15 |
| Flexure blades | 2 per jaw, vertical walls, full height of the jaw | t **0.8**, free length **17.8** (y −10.4 to 7.4), at x 9.4 and 17.6 |
| Fixed island | between the two blades, joined to the frame at the bottom | x 10.6 to 16.4 |
| Jaw | pad behind the slit, bridge over the tops of the blades, arm up to the pin | pad x 1.2 to 8.2, y −8.1 to 5.6; bridge y 7.4 to 10 |
| Jaw height in Z | the jaws stop below the plate, the pad is three layers higher so the steel blade clears the flexures | 6.72, pad 7.2 |
| Beam side | the front edge of each jaw is cut back at an angle | from x 3.2 at z 0 to 1.2 at z ≈ 3.6 |
| Pins | Ø2 × 6 steel, along Z, 6 deep in a Ø2.05 bore open toward the wedge | (5.5, 10.3) |
| Wedge | trapezoid, wide end down | half base 5.3, 9.4 high, 7.2 thick, bottom at y 6.2 when closed |
| Knob screw | M3, axis at z 4.2 | hole Ø3.4 in the top edge |
| Spring seat | in the wedge and in the top edge | Ø5.4; spring 7.85 long closed, 5.35 open |
| Steel blades | one per jaw, edge toward the axis | mid plane at z 7.39 |
| Magnets | 2 per jaw under the steel blade | Ø4.1 × 2.1 pockets at x 4.7, y −5.5 and 2.5 |
| Back cover | in a 2 mm recess, hooked under a 45° lip at the top, one M3 countersunk screw at the bottom | 1.92 thick, window 3 × **10** |
| Post | captive M4 nut 3.5 from the base, `post_mount_cut` | 22 from the axis |

The window of the cover sets the 10 mm of height, and the cover blocks the light that would go through the flexure slots.

## Flexures

Parallel-guided blades, δ = 0.5 per jaw at full opening:

- **Strain:** ε ≈ 3·t·δ/L² = **0.38 %**, below the 0.7 % used in [the focus plate](focus_cage_plate.md).
- **Force:** ≈ **2.2 N** per jaw, sideways at the pin.
- The force goes with t³: a wall that prints 0.7 or 0.9 instead of 0.8 gives ≈ 0.67 or 1.42 times the force. **Measure the real thickness before comparing.**
- Printed flat, the blades bend along the filament, never across the layers.

### Stress test (3D Builds, estimated)

PETG-CF, 4 walls, 60 % infill, 0.16 layers, rods held, slit open 1 mm for 8 hours. Required safety factor 2.5, because the blades bend many times.

| Load | Safety factor |
|---|---|
| The force relaxes with time (the wedge fixes the opening, not the force): the saved test | **3.75** |
| The initial force kept constant for 8 h | **2.65** |

Not covered: repeated cycles, heat, the screw, the spring and the grip of the magnets. The material values are the ones of the program for PETG-CF, not measured on the owner's filament.

**Parallelism:** ≈ 0.04 mm between the top and the bottom of the slit at 1 mm, from a separate 2D beam calculation. Not simulated in 3D.

## Considered

- **Rigid arms with short necks** (variant B; neck 0.8 × 3.2, arm 2.2): safety factor 2.8 with the force relaxing and 1.98 with the force constant (fails), ≈ 2.9 N per jaw, practically the same parallelism. More load for no gain.

## Printing

- **Plate:** z = 0 on the bed, no support by the overhang check. 4 walls.
- **Wedge:** on its side, 100 % infill.
- **Cover:** flat, inner face on the bed.
- **Knob:** as the other thumbscrews.
- PETG-CF, single material. The fits of the pins (Ø2.05) and the cover are new and not tested.

## Hardware

| Qty | What |
|---|---|
| 1 | M3 × 20 cap screw + nut (knob; `parts/thumbscrews`, Ø12 × 8.5) |
| 1 | M3 nut (wedge) |
| 1 | ballpoint pen spring, ≈ Ø4.4 × 0.4 wire, cut to 12 |
| 2 | steel pins Ø2 × 6, or Ø2 wire |
| 2 | pieces of 9 mm snap-off blade, 3 segments (15 long) |
| 4 | magnets Ø4 × 2 |
| 1 | M3 × 8 countersunk screw + nut (cover) |
| 4 | M3 × 4 set screws + nuts (rods) |
| 1 | M4 × 10 set screw + nut (post) |

## Assembly and zero

1. Magnets, pins, wedge with its nut, spring and knob.
2. With the wedge down, lay the steel blades on the magnets and slide them until the edges touch along the whole height. That is the zero.
3. Cover on, hook first, then its screw.

The edges sit about 2.5 mm below the outer face of the cover, which is meant to keep fingers away from them. **They are exposed until the cover is on:** handle the blades with pliers or gloves, and take the cover off only to set the zero.

## Coupon first

Print the plate alone (no wedge, cover or hardware) and push one jaw **0.5 mm** outward, sideways at the pin, against a scale.

- Expected: **≈ 225 g** with blades of 0.8.
- Correct for the measured thickness (t³) before judging.
- Leave it open 1 mm for 8 hours and check that the jaw comes back to its place.

If force and return are close to this, the same method can be used for the XY plate. If not, correct the material values first.

## To check in CAD

- **Upper rod bores to the pocket: 1.2 mm of wall**, below the usual 1.5. Lower the top of the pocket or the bridge. Lower rods: 1.5.
- **Slots beside the blades are 0.8, and 0.3 is left at full opening** (inner blade to the island, outer blade to the frame). The XY plate note asked for 1.3 to 1.5. Make the island narrower if strings or a thick wall could make them touch.
- **No preload at zero:** with the slit closed nothing pushes the pins against the wedge except the blades, which are straight there. If the jaws rattle or the zero is not repeatable, print them slightly past closed, so the wedge is always loaded; this adds to the strain.
- **The knob stands 1.8 out of the front face** (Ø12 with its axis at z 4.2). Check it against the neighbouring plate, or use a smaller knob.
- Repo rules the study did not follow: `edge_chamfer` 0.2 (it used 0.4); nut slots with `nut_fit()`, corner first where there is room (the wedge nut is in a flat slot: the wedge has no depth for the corner); `nut_fit_bed()` and `bridge_layers` over the cover nut, which opens on the bed face.
- Light with the slit closed: the ray-traced scene showed a faint square patch on the card with variant B closed. It may be noise. Check with a light behind the printed part.

## Customizer (groups by use)

Output (`part`: assembly, plate, wedge, cover; `opening`, view only; `section`; `show_dims`), Standard (30mm), Slit (`slit_h` 10, `opening_max` 1), Flexures (`blade_t` 0.8, `blade_l` 17.8), Wedge (`slope` 0.2, `pin_d` 2), Steel blades and magnets, Knob, Post mount, Quality.

`echo`: opening per turn, turns to full opening, blade strain at full opening, spring length closed and open, screw lengths. `assert`: strain ≤ 0.7 %, slot left beside the blades at full opening, wall to the rod bores.

## Later

- Slit turned 90° (horizontal).
- A scale on the knob, once the zero is repeatable.
- Fine flexure XY plate with the same blades.

## Found while implementing

2026-12-23. The mechanism, the flexures (0.8 × 17.8 at x 9.4 and 17.6), the wedge, the pins, the screw and the spring lengths are the ones above. What changed, and why:

- **Real cutter blades end in a slant.** Three segments of a 9 mm blade are a parallelogram, cut at 60° (`steel_angle`), not a rectangle. With the slant running up, the spine hits the wedge, so it **runs down** from the edge to the spine: the two blades make an upside-down V. Three consequences:
  - The cut end must still cover the slit where the jaw starts (x 1.2), or light passes through two small triangles at the top corners of the window. The edges go from **y 6.0 to −9.0**.
  - The tips then stand 0.3 above the jaws, inside the reach of the wedge: the wedge has a **notch** over them (0.7 high, from z 6.9 up). Backed off too far, it stops on the jaws, 0.5 below zero, and not on the steel.
  - The spines reach y −14.2: the plate has room for them above z 6.72, and the narrow band of the cover is 21 wide to close it.
- **Slots beside the blades: 1.3** (0.8 left at full opening), instead of 0.8 and 0.3. The island is 4.8 wide (x 11.1 to 15.9) and the jaw pad ends at x 7.7.
- **Rod bores: 1.47 of wall** (1.50 with `rod_play` 0.2), all four. The pocket ends at y ±10.4; the bridge is 2.3 thick (7.4 to 9.7) with 0.7 over it. Only the cover recess, 2 deep, comes closer: 0.97.
- **Jaw pad from y −7.7 to 5.7**, magnets at y −5.1 and 2.5. This makes room for the cover nut, 1.42 from the post nut.
- **Spring seats open toward the front** (U, Ø5.1): the spring goes in sideways, and there is no roof to print. 1.4 deep in the top edge, 3.65 in the wedge.
- **Hard stop at 1.12 of opening** (0.42 % strain): the wedge channel ends 0.3 past full travel.
- **Cover nut** from the bed face with `nut_fit_bed()`, its roof at z 4.32 with the two bridging layers. The wedge nut stays in a flat slot: corner first leaves 0.4 under it.
- **Knob:** it stays Ø12. It stands 1.8 past the back face (z = 0, not the front), but above the top edge, so a 44 mm plate beside it clears it.
- **Fits, still untested:** pin bores Ø2.1 (small vertical holes print undersized; 0.15 of play would let the pins out toward the wedge) and 0.15 on each side of the cover.
- **Fillets of 0.3** at the blade roots.

Beam model of this geometry (2D, PETG-CF at the modulus that gives the 2.2 N above): 2.1 N at the pin for 0.5 mm, 0.39 % peak strain, the slit **0.05 wider at the top** than at the bottom at full opening (0.06 with friction 0.3 on the ramps), and an opening about 5 % smaller than twice the travel of a pin. A thicker bridge would lower it (0.04 with 2.6), at the cost of the wall to the rod bores.

### Pins Ø3 (owner, 2026-12-26)

The owner has Ø3 rod and no Ø2, so `pin_d` is **3** by default (2 to 3). It replaces the Ø2 pins above.

- The pins move outward, from x 5.5 to **6.01**, so their side toward the wedge stays on the same ramp: the wedge, the cover, the travel, the screw and the spring do not change, and with `pin_d = 2` the plate is the same as before.
- Bores Ø3.1. The jaw keeps **1.29** on the outer side of the pin (2.30 with Ø2), so Ø3 is the largest that fits; its arm ends 0.5 higher, at y 13.05.
- The bore opens 2.37 toward the wedge, for a 3 mm pin: it is held better than the Ø2 one (1.85).
- Checked in CAD at 0, 0.5, 1 and 1.12 (hard stop) of opening: nothing runs into anything else, and the wedge touches both pins.

Still open, for the print: the force and the return of the flexures, the zero without preload, the light with the slit closed, and the fits of the pins, the magnets and the cover.
