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

## Open

- The carriage is 26 long, but the socket itself reaches 14.55 from the filament plane. The collector's
  back face sits about 25 away: fine. The mirror plate may need a notch or a new mount: it depends on
  the mirror radius and on the socket height.
- Iris plate.
- The cage axis on the 50 mm post mount is 38 over the table, the spectrometer's is 44.4: a 6.4 base.
- Heat: test the carriage with the lamp on for 15 minutes.
- Viewer and workshop entries of the carriage.
