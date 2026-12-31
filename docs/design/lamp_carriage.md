# Design: lamp source for the spectrometer (`lamp_carriage`)

Status: **started on the owner's go-ahead (2026-12-30); carriage and two plate presets implemented.**

Light source on the OptSys 50 cage: concave mirror, 6 V halogen lamp, plano-convex collector,
iris. Filters are measured in the collimated beam; a second lens then focuses into the slit.

## Parts (owner's, measured)

- Lamp: 6 V, 1.5 A at 5 V. Socket Ø29.1; base to filament 31.93.
- Collector: plano-convex, Ø34, edge 3.08, center 14.2. Flat face to the lamp. Focal length about 36 (calculated).
- Mirror: Ø35.95, rim 3.76, total 14. **Radius of curvature not measured.**
- Iris: Ø42.04 with an axial pin as lever. **Thickness, pin travel and apertures not measured.**

## What is implemented

- [`lamp_carriage`](../../parts/light_source/lamp_carriage.scad): the socket stands in a cup; round split seats grip the two lower rods.
- Owner's review (2026-12-30): plates with through rod seats; the carriage in the style of the cage
  post mount, shorter along the axis than the socket is wide, so it does not close around it.
- Collector: preset `50 mm - lamp collector 34 mm` of the lens cage plate (through rods).
- Mirror: preset `50 mm - lamp mirror 36 mm (draft)` of the same plate.

- Grip: the post mount's `OptSys 50` preset values, `lip_h` 2 and `hinge_t` 2.3 (owner, 2026-12-30:
  with the last print the lips needed to wrap more to grip well).

- Iris: preset `50 mm - lamp iris 42 mm (draft)` of the same plate, with a **thickness of 5 assumed**. The pin comes out
  through the ring (inside Ø40) or through the back (inside Ø39).
- Height: the [cage foot](cage_foot.md) takes the axis of the post mounts to 44.4.

## The arm (owner, 2026-12-30)

In the workshop (*Setups*) and in the diagram (*Diagrams*), as *Spectrometer with its lamp source*. Four rods from the mirror to the iris; from there only the two lower ones, for the filter cradle, the bayonet plate
(through rods) and the joiner.

**The carriage goes on the two rods of one side**, not on the lower ones: the lamp lies down, and its filament stands upright as
the slit. So the socket is held only by the ribs of its cup.

Place of the middle of each part along the lower rods, from their end behind the mirror:

| | |
|---|---|
| Mirror plate | 5.1, its ring to the outside |
| Filament and carriage | 25.5 |
| Collector plate | 55.2: flat face 26.7 from the filament |
| Post mount on its foot | 67.2 |
| Iris plate, end of the upper rods | 79.2, 84.2 |
| Filter cradle | 117.2 |
| Post mount on its foot | 157.2 |
| Bayonet plate, EL-Nikkor 80 mm with its thread to the slit | 192.2 |
| Joiner, end of the lower rods | 230 |
| Slit | 252.5 |

The lens is one of 80 mm because it is the shortest EL-Nikkor with comfortable room for its plate and the joiner before the slit, and
because Ø10 of beam gives the f/8 of the spectrometer. The image of the filament is 2.2 times larger.

**Mirror:** its centre of curvature has to be on the filament. Between it and its plate stands the carriage (13 to each side), so
that is possible only with a **radius of 23.6 or more**. With the measured rim and total height the least it can be is about 21, a
mirror as thin in the middle as at its rim. The workshop assumes 25.

## Open

- The collector clears the carriage. If the mirror's radius is under 23.6, its plate needs another shape: the carriage is in the way.
- Measure: radius of the mirror; thickness of the iris, travel and radius of its pin; length of the filament; top of the socket.
- Whether the ribs hold the socket lying down, with its cable.
- Heat: test the carriage with the lamp on for 15 minutes.
