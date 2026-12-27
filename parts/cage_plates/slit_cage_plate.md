# Adjustable slit cage plate (30 mm)

*Part of [OptSys](../../README.md). Same series as the [small lens plates](lens_cage_plate_small.md), the [XY plate](xy_cage_plate.md) and the [iris plate](iris_cage_plate.md). For the 50 and 60 mm cages: [large slit plate](slit_cage_plate_large.md).*

![30 mm slit plate on ghost rods, slit open 1 mm behind the window of the cover, knob on the top edge](../../docs/slit_cage_plate.png)

A 30 mm cage plate with a **vertical slit, 10 mm high, that opens symmetrically from 0 to 1 mm** with one knob: 0.2 mm per turn. The jaws hang from printed flexures, so there is nothing to slide or to wear. Printed three times (2026-12-27): the rods go in well since the rod holes have 0.2 of relief on the screw side and a 0.2 chamfer at both faces; `rod_play()` is now 0.25, a touch looser (not printed yet). The flexures are not tested yet: **print the plate alone first**, it is its own [coupon](#coupon-first). Design note: [`docs/design/slit_cage_plate.md`](../../docs/design/slit_cage_plate.md).

![The plate fully open, its cover beside it: bent flexure blades, wedge between the two pins, steel blades](../../docs/slit_cage_plate_exploded.png)

## How it works

- **Jaws:** each one hangs from **two straight blades** (0.8 × 17.8, 6.72 high) printed with the plate. Both blades bend in an S, so the jaw moves sideways without turning. The slit is as printed at zero: the blades are only loaded while it is open (0.38 % strain at 1 mm).
- **Wedge:** the knob's M3 screw turns in the top edge without advancing; the captive nut in the wedge does, so the wedge rises and its ramps (slope 0.2) push a **Ø3 steel pin** on each jaw. 5 turns and 2.5 mm of wedge travel for 1 mm.
- **Return:** a ballpoint pen spring around the screw pushes the wedge down; the blades bring the jaws back.
- **Stops:** up, the wedge meets the end of its channel at 1.12 mm of opening, before the blades are overloaded. Down, it rests on the jaws 0.5 below zero; a notch keeps it off the steel blades.
- **Edges:** two pieces of **9 mm snap-off cutter blade**, each on two magnets. They slide by hand to set the zero.
- **Cover:** it sits in a 2 mm recess, hooked under a 45° lip at the top and held by one countersunk screw. Its window sets the height of the slit, and it closes the flexure slots to light. The edges are 2.5 mm below its outer face.
- **Rods:** V seats with M3 set screws through captive nuts from the side faces. **Post:** captive M4 nut 3.5 from the base, the axis 22 above it.

The light enters at the back face (the bed face), where the jaws are cut back; the cover is on the front.

The console gives every size, the screw lengths, the strain and the spring lengths. In the assembly, `opening` opens the slit and `section` cuts it through the knob or through the slit.

## Coupon first

Print the plate alone, without hardware, and push one jaw **0.5 mm** outward at its pin bore, against a scale.

- Expected: **≈ 225 g** with blades of 0.8 (an estimate, not a measured value).
- **Measure the blades:** the force goes with the cube of the thickness. 0.7 gives ≈ 150 g and 0.9 ≈ 320 g.
- Leave the jaw open 0.5 mm for 8 hours and check that it comes back.

## Hardware

- 1× **M3 × 20** cap screw + nut, in a [`thumbscrew`](../thumbscrews/README.md) with `screw = M3`, `screw_l = 20`, `d = 12`, **`h = 8.5`**. The thickness sets how deep the screw goes: with another one, set `knob_h` here too.
- 1× M3 nut (wedge).
- 1× ballpoint pen spring, ≈ Ø4.4 × 0.4 wire, cut to **12 mm**. It works between 7.85 and 5.35 long: check that it does not go solid.
- 2× steel pin **Ø3 × 6**, cut from Ø3 rod (up to 7 long fits under the cover; deburr the ends). For Ø2 or Ø2.5 pins set `pin_d` before printing the plate: the wedge and the cover are the same.
- 2× piece of **9 mm snap-off blade**, 3 segments (15 mm).
- 4× magnet **Ø4 × 2**.
- 1× **M3 × 8** countersunk screw + nut (cover).
- 4× **M3 × 4** set screw + nut (rods).
- 1× M4 nut and an M4 × 10 set screw as the post stud (it bottoms on the wall behind the nut).

## Printing

PETG-CF, single material, 0.16 layers, no supports. All the heights inside the plate land on a layer (`layer_h`).

- **Plate** (`part = plate`): back face on the bed, 4 walls. Each blade is a vertical wall two lines thick. The roof over the cover nut has the two bridging layers.
- **Wedge** (`part = wedge`): on its side, 100 % infill. The ramps are vertical walls, without layer steps.
- **Cover** (`part = cover`): inner face on the bed.

## Assembly and zero

**The cutter blades are sharp: hold them with pliers or gloves. The edges are exposed until the cover is on.**

1. With the plate flat on a table, so that it takes the push instead of the flexures, put the magnets and the pins in (a drop of glue if they are loose; a 3 mm drill by hand if a pin bore printed tight). Drop the nuts in: rods, post, wedge. Press the cover nut in from the back face.
2. Still on the table, drop the wedge in from the front, notch toward you. Put the spring in, its top end under the lip first, then its lower end in the wedge. Lift the plate and screw the knob in through the spring.
3. Back the knob off until the wedge is loose, then turn it until the wedge just touches both pins.
4. Lay the steel blades on the magnets, one of them turned over, **the cut ends running down away from the slit** (a V upside down, as in the picture). Slide them until the edges touch along the whole height, with the tips 0.3 above the jaws. That is the zero.
5. Tighten the post screw first, if there is one: it holds the post nut away from the cover. Hook the cover under the lip, tilted about 10°, lower it and fit its screw.

Take the cover off only to set the zero.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, plate, wedge, cover), `opening` (assembly only), `section` (none, knob, slit), `show_dims` |
| Standard | `standard` (30 mm) |
| Slit | `slit_h` 10, `opening_max` 1 |
| Flexures | `blade_t` 0.8, `blade_l` 17.8 |
| Wedge | `slope` 0.2, `pin_d` 3 (2 to 3), `spring_od` 4.4, `spring_wire` 0.4, `spring_free_l` 12 |
| Steel blades and magnets | `steel_w` 9, `steel_l` 15, `steel_t` 0.38, `steel_angle` 60, `magnet_d` 4, `magnet_t` 2 |
| Knob | `knob_d` 12, `knob_h` 8.5 |
| Post mount | `post_h` 22, `post_hole_d` (nut 3.5 from the base face, `lib/post_mount.scad`) |
| Rods | `rod_v_angle` 100 (play: `rod_play()` 0.25) |
| Plate | `corner_r`, `edge_chamfer` |

The asserts check the strain (≤ 0.7 %), the slots left beside the blades at full opening, the walls to the rod bores (1.47), the jaw beside the pins (1.29 with Ø3), the wedge around its nut and spring, the spring, the screw lengths, and that the steel blades cover the slit.

Checked in CAD, at 0 and at 1 mm: no part or screw runs into another, the wedge touches both pins, and along the axis light passes only through the slit (nothing at 0, 1 × 10 at 1).

## Limits and to test

- **Flexures:** force, return after 8 hours, and repeated cycles. The model gives a slit about 0.05 wider at the top than at the bottom at full opening, and an opening about 5 % smaller than the travel of the pins: use a gauge if the exact width matters.
- **No preload at zero:** nothing presses the pins on the wedge with the slit closed. If the jaws rattle or the zero does not repeat, they have to be printed slightly past closed.
- **New fits:** pins (Ø3.1 bore), magnets (Ø4.1) and the cover (0.15 each side).
- **Cutter blades differ** between brands: measure the thickness and the angle of the snap lines and set `steel_t` and `steel_angle`.
- **Light with the slit closed:** look at the printed part with a lamp behind it.
- The knob stands 1.8 mm past the back face, above the top edge of the plate: a neighbouring 44 mm plate clears it, a lever or a boss on top may not.
