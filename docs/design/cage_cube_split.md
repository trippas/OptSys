# Design: the cage cube in four printed pieces (`cage_cube`, split)

Status: **agreed with the owner (2026-12-09), implemented in `parts/cage_cubes/cage_cube.scad` (2026-12-09), not printed yet.** Read "Found while implementing" at the end: it overrides the numbers below where they differ (corner screw at 22.9, M3 × 10; jig plug Ø39.1; a QM39 lock on every piece). It replaces the one-piece body of [`cage_cube.md`](cage_cube.md): same interfaces, same size (L 55.6 instead of 55.2), printed as four pieces and glued.

## Why

The one-piece body prints on its bottom face, so the four cage faces stand vertical and every hole that matters is horizontal: the QM30 ports need supports, the 100° V seats of the lower rods are a roof, the Ø6 rod bores come out oval. On the first prints only the top and bottom faces came out well (owner). Printed with each cage face on the bed, the same holes are vertical: round, with the XY accuracy of the printer.

## Agreed decisions

- **The current body cut by its two diagonal planes (x = ±y): four identical pieces**, each with one cage face, printed with that face on the bed. One STL, printed four times.
- **Nothing functional changes:** QM30 ports on the four faces, Ø6 rods in blind 100° V seats with M3 set screws in captive nuts (upper rods from the top face, lower from the bottom), port locks from the top face, QM39 receptors (Ø39.2) top and bottom with their 17.3° locks, H 52. Every one of these cuts falls inside a single piece (checked against the diagonals, below).
- **The cube stays as small as possible (owner):** no top and bottom plates (they would need H 60). The top and bottom faces are the end edges of the four pieces.
- **L 55.6 (option A, owner):** `rod_wall` 1.5 → 1.7. With 55.2 the diagonal splits the 2.12 wall between the rod bores of two faces at each vertical edge into 1.06 per piece; with 55.6 each piece keeps 1.20 (`min_wall`).
- **Assembly: jig + glue + four screws**, permanent (the owner does not need to take it apart).
- **Vertical edges chamfered** instead of rounded (`corner_r` 3): a round on the bed edge of each piece would start as an overhang.
- Captive nuts, single material, as everywhere.

## Pieces

Piece coordinates: the +X piece is the body ∩ {x ≥ |y|}; the others are it turned by 90°. Printed with its cage face on the bed (print Z = −x into the piece).

- **Rods:** the V seat profile lies in the print plane: the V comes out exact, for the upper and the lower rods alike (no V roof any more).
- **QM30 port:** a vertical Ø30.4 bore, round, no supports. Its lock set screw runs from the top edge down (horizontal in print, M3); its nut slot opens on the cage face, so on the bed: a pocket with a bridged roof.
- **Rod set screws:** the same, horizontal M3 holes from the top and bottom edges, nut slots open on the cage face (bed side).
- **QM39 receptor:** each piece carries a quarter of the Ø39.2 bore, a shallow curved top surface in print. The spigot bears on the four arcs near the face center lines. Its roundness depends on the assembly: the jig sets it.
- **QM39 lock** (17.3° from +X): inside the +X piece (nut at r 24.4, the diagonal is at 45°); the hole runs 17.3° off the print vertical.
- **Miter faces:** the diagonal planes, ≈ 19 wide at the top and bottom, narrower at mid-height where the two neighbouring port bores cut the inner end (≈ from r 21.5 at z = 0). Printed with the face down they slope inward: no overhang. Check in CAD the knife edge where a port bore meets the miter, and truncate it if it is thinner than a line.

### Walls to the diagonal (computed with L 55.6)

| Feature | Wall to the miter plane |
|---|---|
| Rod bore end (x = L/2 − 8, y = 18.1) | 1.20 |
| Rod set screw nut slot | 1.97 |
| Rod set screw hole | 4.52 |
| QM30 port bore, port lock, QM39 lock | far (the port bores reach the diagonal only inside the cavity) |

Unchanged walls of the body (from its echo with `rod_wall` 1.7): rod nuts to the hole and face 2.70, port lock nut to the bore 1.48, QM39 lock screw to the rod nut 1.28, adapter flange to the rods 1.21.

## Joining

### Corner screws

One **M3 × 12 countersunk** (ISO 10642) per vertical edge, horizontal, at the beam height (z = 0, where the corner is free: the rods are at z ±15, the rod and port set screws above them):

- It enters the +X face at **y = +22.5**, along −x, crosses the miter at x = y = 22.5 and takes a **nut in the +Y piece**, x 16.4–19.0, beside the +Y port bore (wall 1.2 to it; the screw tip at x 15.8 stays out of it).
- **Countersunk flush:** cage plates and QM30 adapters can sit against the face (the head clears the adapter flange, r 17, by ≈ 2.4). Walls: to the miter 1.56 at the face and 1.2 at the bottom of the cone, 1.2 to the edge chamfer. Printed on the bed the countersink is a 45° cone roof.
- **The nut slot opens on the miter face:** the nut drops in from the miter before gluing and the neighbour closes it. Its bearing face (x = 19.0, the side the screw pulls it to) lies entirely in the +Y piece, so the screw pulls the two pieces together across the joint. In print the slot is a vertical pocket open upward.
- Each piece has a screw at one side edge and a nut slot at the other: turned by 90° the pieces stay identical.
- The screws press the miters together while the glue cures and stay as the permanent fixing.

### Glue

Epoxy on the miters (slow, it leaves time to set the jig; CA is fine for PLA, it bonds PETG poorly). Wax or tape on the jig so it does not get glued in.

### Assembly jig (`part = jig`)

Printed flat, not part of the cube:

- A base with a **Ø38.8 plug full height** (the QM39 spigot diameter, the receptor is Ø39.2), so the four arcs are pressed round and coaxial top and bottom.
- A **square fence** of L + 0.2 along the base, a few mm high, against the cage faces.
- Order: nuts in their slots, glue on the miters, the four pieces around the plug and inside the fence, the four screws, cure, pull the plug.

## Customizer

As the current part, plus in Output: `part` adds `piece` (one piece in its print orientation) and `jig`; the assembly shows the four pieces in alternating colors. `corner_r` becomes `edge_chamfer` for the vertical edges. Joining group: corner screw position (22.5), screw length. `rod_wall` default 1.7.

## Hardware

As the current body (16× M3 × 8 set screw + nut for the rods, 4× M3 × 12 set screw + nut for the port locks, 2× M3 × 12 set screw + nut for the QM39 locks), plus **4× M3 × 12 countersunk screw + 4× M3 nut** and epoxy.

## To check in CAD / on the printer

- Every cut inside a single piece (an assert on each feature's distance to the diagonals, `min_wall`).
- The knife edges where the port bores meet the miters.
- Manifold: the four pieces together equal the body, pairwise intersections empty.
- **Coupon first** (`part = coupon`): two pieces of one corner, the upper half (z −4 to 26: the upper rods, the corner screw and the QM39 arc), to check the miter, the countersink and the nut slot before printing the four.
- The rotary insert reads L from the cube (`cage_cube_info`): check its asserts with L 55.6.

## Later

- A press fit or a flexure instead of the set screw for the QM receptors (owner, to think about).

## Found while implementing (2026-12-09)

Checked with the asserts (the wall prisms of the body plus the corner screw, its countersink and its nut slot, and every cut's distance to the joint planes), and on a Manifold render: each piece is one closed body; two neighbouring pieces meet with zero volume, opposite ones do not touch; the four together are the body minus the joint cuts and the extra QM39 locks.

- **Corner screw at 22.9, M3 × 10 countersunk** (22.5 and M3 × 12 in the note). With the owner's nut (5.4 × 2.3, slot 5.6 × 2.5) the nut's bearing face must lie entirely in the next piece: `cy` − 2.8 ≥ the face's distance from the axis. That puts the nut at 17.6–20.1 (2.4 from the port bore). Through the nut with the head flush needs 10.0, an M3 × 12 would end 0.6 from the port bore: **M3 × 10**, its tip 2.6 from the bore. At 23 the countersink (Ø6.2) leaves exactly 1.2 to the joint and to the edge chamfer, which fails on rounding; at **22.9**: 1.27 to the joint, 1.30 to the 0.5 edge chamfer, 2.8 off the QM30 adapter flange. The assert picks the longest stock length between "through the nut" and "min_wall from the port bore".
- **Nut slot:** a vertical pocket in print (the piece's X), from the nut to 1 mm past the joint, where it opens as a parallelogram above the screw hole on the joint face.
- **Jig plug Ø39.1, not Ø38.8:** the pieces are pressed onto the plug, so the plug sets the bore diameter; it is the receptor bore (Ø39.2) minus 0.1 to pull it out. Full height less 1 mm, top chamfered, a tube (2 mm wall). The fence is 6 high, L + 0.2.
- **Four QM39 locks per opening:** the body had one lock at 17.3° from +X; the pieces are the +X piece turned by 90°, so each carries its own, top and bottom. Kept (one STL; the insert can be locked from any side; one set screw per opening is enough). The rotary insert's ring, clocked on a diagonal, sees the checked lock 27.7° to one side and the next one 62.3° to the other.
- **Vertical edge chamfer 0.5** (`corner_chamfer`, was `corner_r` 3), as the other edges.
- **Knife edges:** where the two neighbouring port bores reach a joint, |z| < 6.2 near the inner end, the piece ends in a 45° wedge between its port bore and the joint face: under one extrusion line only within its last ≈ 0.45 mm. Not truncated; the slicer drops it.
- The rotary insert reads L from the cube (`cage_cube_info`): its asserts pass with L 55.6 (`check.sh`).
