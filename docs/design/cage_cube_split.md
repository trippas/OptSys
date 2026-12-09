# Design: the cage cube in four printed pieces (`cage_cube`, split)

Status: **agreed with the owner (2026-12-09), not implemented.** It replaces the one-piece body of [`cage_cube.md`](cage_cube.md): same interfaces, same size (L 55.6 instead of 55.2), printed as four pieces and glued.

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
