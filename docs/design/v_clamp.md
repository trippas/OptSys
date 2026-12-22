# Design: V clamp for cylinders (`v_clamp`)

Status: **implemented in `parts/accessories/v_clamp.scad` (2026-12-18), not printed yet.** Asked for by the owner from a list of bench accessories (2026-12-18); the details below were Claude's defaults, to confirm with the first print.

**Nut slots (owner, 2026-12-21):** corner first with a V floor; the slots are narrower, so the pieces are 35.1 wide instead of 36.2.

Holds a cylinder (laser pointer, laser diode module, a tube, a pen light) on a post, like Thorlabs VC1 or a V-block clamp. Meant for the owner's spatial filter and alignment work, where the source is a cylinder.

## Decisions

- **Two pieces, two V's:** a base with a V and a clamp bar with an inverted V, closed by two screws. The cylinder touches four lines and centres itself in X. Both V's are the OptSys 100°.
- **One print covers a range of diameters** (`cyl_min` … `cyl_max`): the gap between base and bar takes up the difference. The V depth is set from `cyl_min` (base and bar 0.5 apart there); `cyl_max` is limited by the contact lines staying 0.8 below the V edges (an assert gives the largest value), which is about 2 × `cyl_min`. Default Ø10 … Ø20.
- **Clamp:** two stock cap screws (OptSys thumbscrew knobs or plain heads) down through the bar into **captive nuts** in the base, outside the largest cylinder. The holes go through the base, so one screw length covers the whole range (at `cyl_min` it sticks out under the base, beside the post).
- **Post: captive M4 nut at the bottom** with an M4 set screw as the stud, the hole stopping at the nut, as on the cage plates (not a screw from above: the V is in the way).
- **Post only, no cage version:** Ø20 and Ø25 bars in a 30 mm cage are already held by the small lens plate (`optic = cylinder`).
- Both pieces printed standing on an end face, so the V flanks are vertical walls (accurate) and the screw holes are round. The nut slots open on the top end face.

## Geometry

Coordinates: cylinder axis +Z through the origin for a cylinder of `cyl_d` (the axis moves with the diameter), post along −Y.

| Feature | Rule | Default |
|---|---|---|
| V depth below each face | h = `cyl_min` / 2 / sin 50° − 0.25 | 6.28 (V 15 wide) |
| Gap base–bar | `cyl_d` / sin 50° − 2h | 0.5 … 13.6 |
| Clamp screws | at x = ±max(V half width + hole/2 + 1.2, `cyl_max`/2 + 0.5 + screw/2) | ±12.5, M4 × 35 |
| Clamp nuts | flat slots 2 below the base top face (the wall that carries the pull) | M4, clearance 0.2 |
| Pieces | 2 × (xs + nut slot/2 + 1.5) wide, `block_l` long; base under the V apex: post nut 3.5 + slot/2 + 1.5; bar `bar_t` above its apex | 36.2 × 20; base 13, bar 10.3 |
| V apex | truncated 0.8 (relief) | |
| Axis height above the post top | `cyl_d` / 2 / sin 50° + base under the apex | 13.2 … 19.7 |

## To test

- Clamping on the owner's laser pointer and diode modules; whether 20 mm of length holds a long pointer straight (two clamps on two posts for long ones).
- Nut fit (clearance 0.2, as the post nuts of the plates).
