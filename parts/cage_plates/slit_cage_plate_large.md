# Adjustable slit cage plate (50 / 60 mm)

*Part of [OptSys](../../README.md). The larger, finer version of the [30 mm slit plate](slit_cage_plate.md). It goes with the 50 and 60 mm [lens plates](README.md).*

![50 mm slit plate on ghost rods, slit open 1 mm behind the window of the cover, knob on the top edge](../../docs/slit_cage_plate_large.png)

A cage plate with a **vertical slit that opens symmetrically from 0 to 1 mm, 0.1 mm per turn** of its knob. The window of the cover makes it 10 mm high; the blades allow up to 15. It is meant for a spectrometer with enlarger lenses: in the 50 mm cage they go on an L39 adapter with the `QM42L` interface. **Not printed yet: print the plate alone first**, it is its own [coupon](#coupon-first). Design note: [`docs/design/slit_cage_plate_large.md`](../../docs/design/slit_cage_plate_large.md).

![The plate fully open, its cover beside it: bent flexure blades, wedge between the two pins, steel blades](../../docs/slit_cage_plate_large_exploded.png)

| | 50 mm (default) | 60 mm |
|---|---|---|
| Plate | 64 × 63 × 10 | 74 × 73 × 10 |
| Axis above the base | 31.5 | 36.5 |
| Knob screw | M3 × 20 | M3 × 25 |

The jaws, the wedge and the cover are the same in both. The axis is at the same height as on the lens plates of the same cage.

## How it works

- **Jaws:** each one hangs from **two straight blades** (0.8 × 25, 6.72 high) printed with the plate. Both blades bend in an S, so the jaw moves sideways without turning.
- **Preload:** the jaws are printed **0.3 past closed**. The wedge holds them back, so both pins always press on it, also at zero.
- **Wedge:** the knob's M3 screw turns on the top edge without advancing; the captive nut in the wedge does, so the wedge rises and its ramps (slope 0.1) push a Ø3 steel pin on each jaw. 10 turns and 5 mm of wedge travel for 1 mm.
- **Return:** a ballpoint pen spring around the screw pushes the wedge down; the blades bring the jaws back.
- **Stops:** up, the wedge meets the end of its channel at 1.08 mm of opening. Down, it rests on the jaws 0.1 mm of opening below zero; before that the edges touch.
- **Edges:** two pieces of 9 mm snap-off cutter blade, each on two Ø6 × 3 magnets. They slide by hand to set the zero.
- **Cover:** hooked under a 45° lip at the top and held by one countersunk screw at the bottom. It rests on its rim and on the two islands between the blades. Its window sets the height of the slit.
- **Rods:** V seats with M3 set screws through captive nuts from the side faces. **Post:** captive M4 nut 3.5 from the base.

The light enters at the back face (the bed face), where the jaws are cut back for a cone of ±28° (f/1) to the sides. The cover is on the front, toward the collimator.

## Coupon first

Print the plate alone, without hardware, and push one jaw **0.5 mm** outward at its pin bore, against a scale.

- Expected: **≈ 77 g** with blades of 0.8 (an estimate, not a measured value).
- **Measure the blades:** the force goes with the cube of the thickness. 0.7 gives ≈ 52 g and 0.9 ≈ 110 g.
- Leave the jaw open 0.8 mm for 8 hours and check that it comes back.

## Hardware

- 1× **M3 × 20** cap screw (60 mm: **M3 × 25**) with a [`thumbscrew`](../thumbscrews/README.md) pressed on its head: preset `M3 head, Ø12`. No nut in the knob.
- 1× M3 nut (wedge).
- 1× ballpoint pen spring, ≈ Ø4.4 × 0.4 wire, **about 18 mm** long. It works between 13.5 and 8.5: check that it does not go solid.
- 2× steel pin **Ø3 × 6**, cut from Ø3 rod (deburr the ends).
- 2× piece of **9 mm snap-off blade, 4 segments** (20 mm).
- 4× magnet **Ø6 × 3**.
- 1× **M3 × 8** countersunk screw + nut (cover).
- 4× **M3 × 4** set screw + nut (rods).
- 1× M4 nut and an M4 × 10 set screw as the post stud.

## Printing

PETG-CF, single material, 0.16 layers, no supports. All the heights inside the plate land on a layer (`layer_h`).

- **Plate** (`part = plate`): back face on the bed, 4 walls. Each blade is a vertical wall two lines thick.
- **Wedge** (`part = wedge`): on its side, 100 % infill.
- **Cover** (`part = cover`): inner face on the bed. For another height of the slit, change `slit_h` and print only this.

## Assembly and zero

**The cutter blades are sharp: hold them with pliers or gloves. The edges are exposed until the cover is on.**

1. With the plate flat on a table, try the pins in their bores (if one printed tight, run a 3 mm drill through by hand) and take them out. Press the magnets in without forcing them: the walls around them are 0.95. On each jaw, the two magnets with **opposite poles up**; on the other jaw, the **same pole at the same height**, so the edges do not attract each other. Drop the nuts in: rods, post, wedge. Press the cover nut in from the back face.
2. Drop the wedge in from the front, notch toward you and toward the slit. **Push each jaw outward with a finger and drop its pin in:** the preload closes the jaw on the wedge.
3. Put the spring in, its top end under the lip first, then its lower end in the wedge. Lift the plate and screw the knob in through the spring.
4. Back the knob off until the wedge rests on the jaws, then turn it **one turn** in. This is where the zero will be.
5. Lay the steel blades on the magnets, one of them turned over, **the cut ends running down away from the slit** (a V upside down, as in the picture). Slide them until the edges touch along the whole height, with the tips 0.3 above the jaws.
6. Tighten the post screw first, if there is one. Hook the cover under the lip, tilted about 10°, lower it and fit its screw.

Come to each opening from the same side, always opening or always closing. Do not force the knob past zero: the edges press on each other.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, plate, wedge, cover), `opening` (assembly only), `section` (none, knob, slit), `show_dims` |
| Standard | `standard` (50 mm, 60 mm) |
| Slit | `slit_h` 10 (up to 15), `opening_max` 1 |
| Flexures | `blade_t` 0.8, `blade_l` 25, `preload` 0.3 |
| Wedge | `slope` 0.1, `pin_d` 3 (2 to 3), `spring_od` 4.4, `spring_wire` 0.4, `spring_free_l` 18 |
| Steel blades and magnets | `steel_w` 9, `steel_l` 20, `steel_t` 0.38, `steel_angle` 60, `magnet_d` 6, `magnet_t` 3 |
| Post mount | `post_hole_d` (nut 3.5 from the base face, `lib/post_mount.scad`) |
| Rods | `rod_v_angle` 100 (play: `rod_play()` 0.25) |
| Plate | `corner_r`, `edge_chamfer` |

## Limits and to test

- **Flexures:** force, return after 8 hours, repeated cycles, and how much of the preload is left after some weeks.
- **Parallelism:** a 2D model gives a slit 0.005 wider at the top than at the bottom over 10 mm, fully open. How well the edges are laid by hand will count more.
- **The scale of the knob is not calibrated:** 0.1 mm per turn is the geometry of the wedge. If the exact width matters, measure it, for example by the diffraction of a laser.
- **New fits:** pins (Ø3.1 bore), magnets (Ø6.1) and the cover (0.15 each side).
- **Cutter blades differ** between brands: measure the thickness and the angle of the snap lines and set `steel_t` and `steel_angle`.
- **Light with the slit closed:** look at the printed part with a lamp behind it.
- The knob stands 1.8 mm past the back face, above the top edge: a plate of the same size beside it clears it.
