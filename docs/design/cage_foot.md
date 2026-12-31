# Design: cage foot (`cage_foot`)

Status: **made on the owner's request (2026-12-30: "a part to raise the lamp arm to the right height"), implemented in `parts/cage_mounts/cage_foot.scad`; the design below is still to be reviewed by the owner.**

Stands an OptSys 50 cage on the table without posts, with its axis at the height of the [spectrometer case](spectrometer_case.md). First use: the [lamp source](lamp_carriage.md), joined to the slit by the [cage joiner](cage_joiner.md).

## Decisions

- **Under the existing cage post mount**, not a new clamp: the axis of the 50 mm mount is 38 over its base and the one of the spectrometer 44.4 over the table, so the foot is 6.4 thick.
- **The same fixing as the base of the case:** a low border (1.6 high, under the heads of the clamp screws; 0.2 of clearance at each side) locates the mount, and its own M4 x 10 goes from above into a captive nut under the foot.
- **One foot for each mount**, 66.4 x 36: each goes where the arm leaves room, and prints on its own. Rejected: one long base for the whole arm, which fixes the distances before the optics are measured.
- It only stands on the table: the joiner keeps the arm in line. No holes for the M6 bench.
- 50 mm only.

## Geometry

- The nut goes in from below, its lower face 0.53 inside the bed face. 2.72 of material over it, with two bridging layers (`bridge_layers`); the screw reaches the whole nut and stops before the bed face.
- `axis_h` raises it for another height; the nut goes up with it and the screw stays the same.
- The joiner and the lamp carriage are 38.5 under the axis, 0.5 lower than the mount: a foot does not fit under them.

## To test

- The height against the spectrometer: both cages on the table, with the joiner loose.
- Whether two feet are enough with the lamp to one side: the socket and its carriage hang 38 mm off the axis.
