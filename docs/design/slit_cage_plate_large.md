# Design: adjustable slit plate, 50 and 60 mm (`slit_cage_plate_large`)

Status: **agreed with the owner (2026-12-27), implemented in `parts/cage_plates/slit_cage_plate_large.scad` (README `parts/cage_plates/slit_cage_plate_large.md`).**

Print result (owner, 2026-12-31): printed, with the rest of the spectrometer. How it works is not reported yet.

The [30 mm slit plate](slit_cage_plate.md) taken to the 50 and 60 mm cages, for the spectrometer. The owner asked for better performance with the extra room, for the Ø6 × 3 magnets they have, and expects the 50 mm version to suit the enlarger lenses (L39 on a `QM42L` adapter) without a large part. **50 mm is the default.**

It is a separate file: almost every dimension of the mechanism changes, and the 30 mm plate, still under test, must not move.

## Agreed with the owner (2026-12-27)

- 50 mm by default, 60 as an option; magnets Ø6 × 3; the jaws printed 0.3 past closed.
- **0.1 mm of opening per turn.**
- **Window of 10 by default, blades for up to 15.** A taller slit is another cover.

## What a spectrometer slit needs

The slit works at about 0.05 mm, not at 1 mm. What counts there is that the opening is fine to set, repeats, and is the same along the height.

| | 30 mm plate | 50 / 60 mm plate |
|---|---|---|
| Opening per turn | 0.2 (slope 0.2) | **0.1** (slope 0.1), 10 turns for 1 mm |
| Load on the wedge at zero | none | **about 45 g per jaw**: the jaws are printed 0.3 past closed |
| Slit wider at the top, at 1 mm of opening (2D model) | 0.04 over 10 | **0.005 over 10**, 0.007 over 15 |
| Height of the slit | 10 | 10, **up to 15** with another cover |
| Steel blade | 3 segments, 15 | **4 segments, 20** |
| Magnets | Ø4 × 2 | **Ø6 × 3** |

**Why not 15 by default:** in the spectrometer example of the [workshop](../../workshop/README.md) the 17 × 17 grating already cuts the beam of a point 3 mm above or below the middle of the slit to 59 %. More height gives little there, and the ends of the lines curve more. With a larger grating, 15 makes an image 11.4 high with the 105 and 80 mm lenses, inside the 15.6 of an APS-C sensor.

## Same mechanism for both cages

The jaws, wedge, blades and cover are the same in 50 and 60: only the frame grows, and the knob screw is one stock size longer. One wedge and one cover fit both.

| | 50 mm | 60 mm |
|---|---|---|
| Plate | 64 × 63 × 10 | 74 × 73 × 10 |
| Axis above the base | 31.5 | 36.5 |
| Knob screw | M3 × 20 | M3 × 25 |

Widths and heights are those of the [lens plate](lens_cage_plate.md) with closed rod seats, so both sit at the same height on their posts.

## Geometry

Coordinates as in the 30 mm plate: optical axis +Z, light enters at z = 0 (the bed face), knob at the top. Values for the right side, with the slit closed.

| Feature | Value |
|---|---|
| Rod seats | V 100°, `rod_play()`, M3 set screws from the side faces |
| Flexure blades | 2 per jaw, 0.8 × 25, roots at the bottom, 11.4 apart |
| Bridge over the blades | about 6.8 thick (2.3 in the 30 mm plate) |
| Slots beside the blades | 1.5 |
| Jaw pad | one solid piece from below the magnets up to the pin |
| Beam side | pads cut back at an angle, clear of a cone of ±28° (f/1) to the sides. Upward the wedge limits it: about 31° from the top end of a 10 mm slit, 14° from that of a 15 mm one |
| Magnets | 2 per jaw, Ø6.1 bores, 10 apart. Walls of 0.95 toward the inner blade and 1.0 to the cut-back face, below the usual 1.5: Ø6 leaves no more, and they carry only the magnets |
| Pins | Ø3 × 6 steel |
| Wedge | slope 0.1, 5 mm of travel; 0.65 of ramp left under the pins at the hard stop, so the preload cannot snap them in under it |
| Islands between the blades | up to the cover: they hold it and stop light from the flexure slots |
| Tongue of the floor | 0.48 thick, under the wedge down to the pads: it holds the wedge along Z and closes the gap between the jaws. 0.9 to the jaws as printed |

The heights along Z (jaws 6.72, pads 7.2, recess 8, cover 1.92) are those of the 30 mm plate.

## Preload

As printed, each jaw stands 0.3 past closed; the wedge holds it back. So both pins always press on the wedge: no rattle, and the opening is the width of the wedge between the pins, even if the wedge sits a little to one side.

- Total bend of a jaw at 1 mm: 0.3 + 0.5. Strain 0.31 %, below the 0.7 % limit.
- The plastic will lose part of the preload with time. The size of that loss is not known; the zero is set with the preload on, and a jaw that relaxes still follows the wedge.
- The spring must beat the friction of the pins on the ramps, about 0.5 N at 1 mm with friction 0.3. A pen spring about 18 long gives more than that (estimated).

## Flexure model

2D finite elements, plane stress, E 3600 MPa (the value that gives the force of the 30 mm note), clamped at the roots. It gives 2.0 N and 0.04 mm for the 30 mm plate, against 2.1 N and 0.05 in its note.

- **Force:** about 77 g at one pin for 0.5 mm (30 mm plate: 204 g in this model).
- **Blades hung from the top edge, bridge at the bottom:** 0.014 instead of 0.007. Not used.
- Blades stay 0.8 thick, as in the 30 mm plate, so what its coupon says about the printed thickness also holds here.

None of this is measured.

## Checked in CAD

- At 0, 0.5 and 1.08 (hard stop) of opening, both cages: no part or screw runs into another, and the wedge touches both pins.
- The jaws keep at least 0.5 from the frame and the islands, from as printed to the hard stop.
- Along the axis, light passes only through the slit: nothing at 0, 0.05 × 10 at 0.05, 1 × 10 and 1 × 15 at 1.
- The plate is one body.

## To test

- The coupon: the plate alone, 0.5 mm at one pin against a scale, and its return after 8 hours open.
- Whether the zero repeats, and how much of the preload is left after some weeks.
- The new fits: magnets (Ø6.1), pins (Ø3.1), cover (0.15 each side).
- The spring: that it moves the wedge back down against the friction of the pins, and does not go solid at 8.5.
- Light with the slit closed.

## Knob

A [thumbscrew](../../parts/thumbscrews/README.md) in `head` mode, pressed on the head of the cap screw. A nut in the knob does not work here: the screw would have to be longer than 20, and those are threaded only near the tip. The screw head turns on the top edge.

## Magnets

Put the two magnets of a jaw with **opposite poles up**, so the flux closes through the steel blade. On the other jaw, the **same pole at the same height**: the edges then do not attract each other.

## Not done

- A scale on the knob, until the zero has been seen to repeat.
- A curved slit: a straight one gives lines about 0.06 mm curved at the ends of a 15 mm slit (600 l/mm, 105 and 80 mm lenses, estimated). Use a cover with a lower window, or correct it in software.
