# Design: adjustable slit plate, 30 mm (`slit_cage_plate`)

Status: **flexure variant and design note agreed with the owner (2026-12-23), not implemented, not printed.** The mechanism was modelled and stress tested in 3D Builds before this note; the numbers below come from that model. It is a study, not a source file: the part is written from scratch in OpenSCAD with the `lib/` modules. Values marked "≈" are estimates to confirm with the coupon.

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
