# Design: the cage cube in four printed pieces (`cage_cube`, split)

Status: **current joint: butt joints, third pass (agreed with the owner and implemented 2026-12-15; printed 2026-12-16, works; reprinted with the new fits 2026-12-18, works): see "Butt joints" and "Fits after the first print" at the end, which override the joining sections above (L 56 since the fit change of 2026-12-16, corner screws M3 × 12 at z ±7.4, a cone instead of the key).** History: the four-piece split was agreed and implemented on 2026-12-09, joined without glue by a key and two screws per edge; the key became a tongue with a V section on 2026-12-12 ("The key and the overhangs, second pass"); printed by the owner on 2026-12-15, the pieces slid along the joints (print result below). It replaces the one-piece body of [`cage_cube.md`](cage_cube.md): same interfaces, printed as four pieces.

**Nut slots (owner, 2026-12-21):** the rod, port lock and QM39 lock nuts have a V floor. The corner screw nuts keep the flat slot: corner first would leave 1.0 to the diagonal joint (needs 1.2), and moving the screw would not match the printed pieces. The new slots are not printed yet.

**Print result (owner, 2026-12-18): the last version (`rod_play` 0.15, `rod_nut_clearance` 0.1, L 56) works.**

Changed since, not reprinted (2026-12-27): `rod_play()` 0.15 → 0.25 for every part, after the slit cage plate. L stays 56; rod bores 1.23 from the diagonal gap (1.26).

**Print result (owner, 2026-12-16), butt joints: the cube works very well. Two fits to improve: the rods go in too tight, and the M3 captive nuts a little loose.** Changed: `rod_play` 0.1 → 0.15, `rod_nut_clearance` 0.2 → 0.1 (every M3 nut slot of the cube), `rod_wall` 1.8 → 1.85 (L 55.8 → 56); see "Fits after the first print" at the end. Not reprinted yet.

**Print result (owner, 2026-12-15): works better than the one-piece body, but when the corner screws are tightened the pieces slide inward along the joints; they need something that keeps them from moving.** Probable cause: the corner screws run along the cage face normal, at 45° to the joint, so half of their pull slides each piece toward the axis along the joint, and only the inner end of the key holds it (see "What the key has to do" below): a 4.6 × 1.6 face with 0.1 of play. Both screws of an edge enter from the same piece, so their sliding pulls add up. Fix: the butt joints ("Butt joints, third pass" at the end).

## Why

The one-piece body prints on its bottom face, so the four cage faces stand vertical and every hole that matters is horizontal: the QM30 ports need supports, the 100° V seats of the lower rods are a roof, the Ø6 rod bores come out oval. On the first prints only the top and bottom faces came out well (owner). Printed with each cage face on the bed, the same holes are vertical: round, with the XY accuracy of the printer.

## Agreed decisions

- **The current body cut by its two diagonal planes (x = ±y): four identical pieces**, each with one cage face, printed with that face on the bed. One STL, printed four times.
- **Nothing functional changes:** QM30 ports on the four faces, Ø6 rods in blind 100° V seats with M3 set screws in captive nuts (upper rods from the top face, lower from the bottom), port locks from the top face, QM39 receptors (Ø39.2) top and bottom with their 17.3° locks, H 52. Every one of these cuts falls inside a single piece (checked against the diagonals, below).
- **The cube stays as small as possible (owner):** no top and bottom plates (they would need H 60). The top and bottom faces are the end edges of the four pieces.
- **L 55.6 (option A, owner):** `rod_wall` 1.5 → 1.7. With 55.2 the diagonal splits the 2.12 wall between the rod bores of two faces at each vertical edge into 1.06 per piece; with 55.6 each piece keeps 1.20 (`min_wall`).
- **Assembly: a key and two screws per edge, no glue** (owner, 2026-12-09; first agreed as jig + epoxy + one screw per edge). The jig is optional.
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

## Joining (no glue)

*Superseded by "Butt joints, third pass" at the end (2026-12-15): kept as history.*

**Owner (2026-12-09): no glue.** One screw per edge, as first agreed with epoxy, would only be a hinge without it. Each vertical edge has **two clamping points and a key**, in the band |z| < 10 where the corner is free (the rods of both faces are at z ±15, their set screws and the port locks above them). The cube can be taken apart.

### Corner screws

Two **M3 × 10 countersunk** (ISO 10642) per vertical edge, horizontal, at **z = ±7** (`corner_screw_z`):

- Each enters the +X face at **y = +22.9**, along −x, crosses the joint at x = y = 22.9 and takes a **nut in the +Y piece**, x 17.6–20.1, beside the +Y port bore (2.88 to it at the nut's lowest point; the tip 2.6 from it), 1.68 below the +Y face's upper rod bore.
- **Countersunk flush:** cage plates and QM30 adapters can sit against the face (3.85 off the adapter flange). Walls: 1.27 to the joint, 1.30 to the 0.5 edge chamfer. Printed on the bed the countersink is a 45° cone roof.
- **The nut slot opens on the joint face:** the nut drops in before assembly and the neighbour closes it. Its bearing face (x = 20.1, toward the head) lies entirely in the +Y piece, so the screw pulls the two pieces together across the joint. In print the slot is a vertical pocket open upward.
- Each piece has its screws at one side edge and the nut slots at the other: turned by 90° the pieces stay identical. Two screws per edge keep the joint from opening or turning about either one.

### Key

*Replaced by a tongue with a V section: see "The key and the overhangs, second pass" at the end.* A **5 × 3 × 4.6** key at **z = 0** on each joint (`key_size`, hidden): it stands on the +X piece's joint face, perpendicular to it, and fits a **mortise** in the +Y piece with **0.1 of play each side** (`key_clearance`). It sets the height (its z faces come from the print plane, the most accurate) and the place along the joint; the screws close the joint across it.

- Centered along the joint between `min_wall` to the +Y port bore and `min_wall` to the +Y face (30.4 from the axis): the mortise is 2.46 from the port bore and 1.38 (in z) from the corner nut slots.
- **Prints without supports:** on the key, the face toward the outer edge is a 45° overhang, the others face up or are vertical; in the mortise the face toward the axis is a 45° roof.
- Like the screws, each piece has the key at one edge and the mortise at the other.

### Assembly jig (`part = jig`, optional)

Printed flat, not part of the cube: a base with a **Ø39.1 plug, full height** (the receptor bore Ø39.2 less 0.1, so it comes out) and a **square fence** of L + 0.2. It holds the four quarters of the bore round and coaxial top and bottom while the eight screws are tightened, then the cube is lifted off.

Order: nuts in their slots, the four pieces around the plug inside the fence with the keys in their mortises, the eight screws, lift the cube off.

## Customizer

*Second pass; the joining parameters are now `joint_x`, `joint_gap`, `corner_screw_y` 23.05, `corner_screw_z` 7.4 and `cone_clearance` ("Butt joints").*

As the current part, plus in Output: `part` adds `piece` (one piece in its print orientation) and `jig`; the assembly shows the four pieces in alternating colors. `corner_r` becomes `edge_chamfer` for the vertical edges. Joining group: `corner_screw_y` 22.9, `corner_screw_z` 7, `key_clearance` 0.1. `part` also has `coupon`. `rod_wall` default 1.7.

## Hardware

*Second pass; the corner screws are now M3 × 12 ("Butt joints").*

As the current body (16× M3 × 8 set screw + nut for the rods, 4× M3 × 12 set screw + nut for the port locks, 2× M3 × 12 set screw + nut for the QM39 locks), plus **8× M3 × 10 countersunk screw + 8× M3 nut**.

## To check in CAD / on the printer

*Second pass; for the butt joints see "Coupon" and "Checked" at the end.*

- Every cut inside a single piece (an assert on each feature's distance to the diagonals, `min_wall`).
- The knife edges where the port bores meet the miters.
- Manifold: the four pieces together equal the body, pairwise intersections empty.
- **Coupon first** (`part = coupon`): two pieces of one corner, the upper half (z −4 to 26: the key, the upper corner screw, the upper rods and the QM39 arc), to check the joint, the key's fit, the countersink and the nut slot before printing the four.
- The rotary insert reads L from the cube (`cage_cube_info`): check its asserts with L 55.6.

## Later

- A press fit or a flexure instead of the set screw for the QM receptors (owner, to think about).

## Found while implementing (2026-12-09)

Checked with the asserts (the wall prisms of the body plus the corner screw, its countersink, its nut slot and the key's mortise, and every cut's distance to the joint planes), and on a Manifold render: each piece is one closed body; two neighbouring pieces meet with zero volume (the key inside its mortise included), opposite ones do not touch; the four together are the body minus the joint cuts and the extra QM39 locks.

- **Corner screw at 22.9, M3 × 10 countersunk** (22.5 and M3 × 12 in the note). With the owner's nut (5.4 × 2.3, slot 5.6 × 2.5) the nut's bearing face must lie entirely in the next piece: `cy` − 2.8 ≥ the face's distance from the axis. That puts the nut at 17.6–20.1 (2.4 from the port bore at z = 0; 2.88 at z ±7, where the screws are now). Through the nut with the head flush needs 10.0, an M3 × 12 would end 0.6 from the port bore: **M3 × 10**, its tip 2.6 from the bore. At 23 the countersink (Ø6.2) leaves exactly 1.2 to the joint and to the edge chamfer, which fails on rounding; at **22.9**: 1.27 to the joint, 1.30 to the 0.5 edge chamfer, 2.8 off the QM30 adapter flange. The assert picks the longest stock length between "through the nut" and "min_wall from the port bore".
- **Two screws at z ±7 and a key at z 0** replace the single screw at z 0 (owner: no glue); the numbers are in "Joining" above.
- **Nut slot:** a vertical pocket in print (the piece's X), from the nut to 1 mm past the joint, where it opens as a parallelogram above the screw hole on the joint face.
- **Jig plug Ø39.1, not Ø38.8:** the pieces are pressed onto the plug, so the plug sets the bore diameter; it is the receptor bore (Ø39.2) minus 0.1 to pull it out. Full height less 1 mm, top chamfered, a tube (2 mm wall). The fence is 6 high, L + 0.2. Optional now that there is no glue.
- **Four QM39 locks per opening:** the body had one lock at 17.3° from +X; the pieces are the +X piece turned by 90°, so each carries its own, top and bottom. Kept (one STL; the insert can be locked from any side; one set screw per opening is enough). The rotary insert's ring, clocked on a diagonal, sees the checked lock 27.7° to one side and the next one 62.3° to the other.
- **Vertical edge chamfer 0.5** (`corner_chamfer`, was `corner_r` 3), as the other edges.
- **Knife edges:** where the two neighbouring port bores reach a joint, |z| < 6.2 near the inner end, the piece ends in a 45° wedge between its port bore and the joint face: under one extrusion line only within its last ≈ 0.45 mm. Not truncated; the slicer drops it.
- The rotary insert reads L from the cube (`cage_cube_info`): its asserts pass with L 55.6 (`check.sh`).

## The key and the overhangs, second pass (2026-12-12)

The owner asked, before printing, to rethink the small square key and to make the overhangs print without supports with bridging steps, as on the nut slots of the kinematic mirror mount.

### What the key has to do

- The corner screws run along the cage face normal (x for the +X / +Y edge), at **45° to the joint**: tightening them closes the joint (b) and **slides the +X piece toward the axis along the joint** (−a), in equal parts. The joint face takes the first; the key's inner face has to take the second. So the key's inner end is the **radial stop** of each quarter of the bore: the only face of the key that is always loaded. The old key did this already, without saying so; its outer face never touched.
- The height (z) and the turn about the joint normal were only held by the 0.1 play of a 5 mm key, and the faces that locate printed as 45° stairs on both pieces.
- In this joint, at the beam plane, the room is set by the neighbouring port bore (inside), the cage face (outside) and the corner screw nut slots (above and below, z from ±3.7): a band 4.8 high and about 10 long. Above and below the rods the rod set screw nut slots take the joint, so a second key there does not fit; a dovetail along z would need an undercut, which on these 45° joint faces is a 60° overhang on one of the two pieces.

### The new key: a tongue with a V section

- **10 long along the joint** (25.2 to 35.2 from the axis, as long as `min_wall` to the port bore and to the cage face allows), **4.6 high, 1.6 deep, 45° flanks**, flat tip 1.4.
- Only two things touch: the **flanks**, which centre the height as the screws close the joint (with `key_clearance` 0.1 normal to them: up to ±0.14 of height before the print's own growth takes it), and the **inner end**, the radial stop (`key_clearance` there too, so the jig's plug decides the bore when it is used). The groove is 0.3 deeper at the tip and 0.5 longer at the outer end.
- Prints without overhang on both pieces: on the bed the flanks face up at 60° on the key and in the groove; the key's outer end and the groove's inner end are 45°.
- 10 long it holds the turn about the joint normal over twice the length; the assembly on a flat surface sets the top and bottom faces flush.
- Walls (asserts): groove 1.20 to the port bore and 1.21 to the cage face (the limits), 1.34 to the corner screw nut slots. The four pieces still meet with zero volume, opposite ones do not touch.

### Overhangs on the bed

From the downward faces of the piece's STL in print orientation (the cage face on the bed):

- **QM39 lock nut slots** (two per piece): the only real overhang. The slot opens on the top (bottom) edge, a side face in print, and its inner face, perpendicular to the screw at 17.3°, was a roof 17° from horizontal, 5.6 across. **Now:** raised to a **flat bridge on a layer** at the height of its upper corner, with a 45° ramp from its lower corner; the slot's sides stay (a flat roof by moving the low side up would leave 0.88 to the port lock nut). The bridge is 3.5 across, held by the ramp and the slot's upper side. The lock screw hole goes on through it toward the bore, so it starts on the **two bridging layers** (`bridge_layers` as in `lib/knobs.scad`, built here in world axes because the hole is tilted): layer 1 bridges across the slot and leaves a strip along it as wide as the hole, layer 2 leaves a square. The roof rises at most 1.82; it stays 1.40 from the port lock nut (as the nut did) and 2.24 from the rod set screw nut. `layer_h` (0.16) puts the bridge on a layer.
- Left as they are, bridges and small holes: the nut slots on the cage face (rods and port locks: flat roofs 2.5 across), the rod bore ends (Ø6 flat bridges), the horizontal Ø3.4 screw holes, the 45° countersink cones and the 0.1 steps of the edge chamfers.

## Butt joints, third pass (agreed with the owner, 2026-12-15)

The four-piece cube printed with the V tongue: the pieces slide inward along the joints when the corner screws are tightened (see the print result at the top). Assembling on the jig was not tried, but the owner could already see with two QM39 inserts that it would not hold. Agreed: **replace the diagonal joint at the outer corner with a butt joint perpendicular to the corner screws.**

### Why the diagonal joint slides

Each corner screw pulls along the cage face normal, at 45° to the joint: of its tension F, F/√2 closes the joint and F/√2 slides the piece along it. Both screws of an edge enter from the same piece, so 1.4·F of slide rests on the inner end of the tongue, about 4.6 × 1.6 = 7 mm². With an M3 tightened by hand in plastic (F ≈ 300–400 N) that is 60–80 MPa, past the yield of PETG: the stop gives. And since the four pieces are identical, each one slides inward along one joint and outward along the other, so the whole ring turns like a pinwheel.

Considered and dropped: alternating the two screws of an edge (the slides cancel, but a couple about the joint normal is left on the tongue's flanks, ~0.6·F); screws normal to the joint (the joint normal is parallel to the edge chamfer, so the screw would come out of a cage face at 45°, where plates and QM30 flanges sit).

### The joint

- **Each piece takes the outer corner of the next one, pinwheel fashion** (like a box): seen from the +X piece, it owns the triangle `x ≥ joint_x, y ≥ x` of the +Y corner, and gives the −Y piece the triangle `y ≤ −joint_x, x ≥ −y`. The four pieces stay identical (one STL).
- **Butt face** at `joint_x` **19.5** from the axis, parallel to the +X face: the plane the corner screws cross at 90°. They only press it; nothing pushes the pieces to slide. Each screw closes its own butt face and loads no other joint. The face is 8.4 wide × the full height (52), in compression.
- `joint_x` 19.5 (20 in the first sketch): the +Y face's rods end at x 18.05 (1.45 of wall). It is as far out as the corner screw hole allows: where the hole enters the next piece, at the butt face, it must keep `min_wall` to that piece's diagonal face (1.21).
- **The diagonal part of the joint** (from the bore out to the butt face) gets **`joint_gap` 0.2** (0.1 per side), so only the butt face bears: if the diagonal touched, it would take part of the screw pull at 45° again.
- **`rod_wall` 1.7 → 1.8 (L 55.6 → 55.8).** With the 0.1 gap per side, the rod bore ends keep 1.21 to the diagonal (1.11 with L 55.6, under `min_wall`). The inserts read L from the cube.
- On the cage face, the last 8.4 mm toward each edge belong to the next piece: that strip of face is made by two pieces. No rod, port or adapter flange reaches it (rods at 15, QM30 flange inside it).

### Corner screws

- Two **M3 countersunk** per edge at **z ±7.4** (`corner_screw_z`, was 7), entering the owner's cage face at `corner_screw_y` **23.05** (the countersink keeps 1.25 to the edge chamfer) and crossing the butt face at 90°.
- **Nut** in the next piece, **1.2 from the butt face** (`nut_wall`: the wall the screw pulls the nut against), flats facing ±y. **Its slot opens on that piece's cage face** (on the bed in print, a pocket with a bridged roof, like the rod and port lock nuts): the nut goes in from the face before assembly.
- The nut sits between the next face's **port bore** and its **upper (lower) rod**; z ±7.4 shares the room: **1.40 to the rod bore, 1.14 to the port bore**. An M3 nut cannot keep `min_wall` to both (an M2.5 would; the owner prefers M3). The port side carries no screw load (the screw pulls the nut outward, against `nut_wall`), so that wall is allowed down to `port_nut_min_wall` 0.8 (owner, 2026-12-15). The rod's V seat is cut by the round bore (r 3.05), so the rod side is measured to that circle.
- Length from the head flush to through the nut: **M3 × 12** (was × 10); the tip ends in the nut slot, 0.1 short of its far side (11.9 needed, 12.1 room). With real ISO 10642 heads (Ø6.72 nominal in the Ø6.2 countersink) it sits about 0.26 shorter; a screw at the long end of its tolerance could touch the far side of the slot before the head seats: then take 0.3 off its tip.

### Locating: a cone instead of the tongue

The butt face only fixes the direction of the screws. Height (z) and position along the face (y) come from **one printed cone at z = 0** on the owner's butt face, between the two screws, in a conical socket of the next piece: base **Ø4**, 45° flanks, flat tip Ø1.2, **1.4 high**, as high on the face as `min_wall` to the foot chamfer of the next piece's butt face allows (center 24.01 from the axis: 1.25 to the foot chamfer, 1.57 to the diagonal, 2.04 to the nut slots); the socket has `cone_clearance` 0.1 normal to the flanks and is 0.3 deeper, so the flanks seat, not the tip. The tongue and groove of the second pass go away.

### Printing

- The owner piece: the butt face faces up (print Z = −x), a flat top surface (iron it), and the cone stands on it, tip up, no support.
- The next piece: the butt face is a vertical wall, accurate; the socket is a horizontal cone, its upper half a 45° roof.
- **Elephant's foot:** the next piece's butt face meets the bed at the cage face, so its bed edge gets a 0.5 × 45° chamfer (otherwise the first layers' bulge would hold the butt joint open).
- **The first 0.5 mm above the bed** (3 layers): the foot chamfer and the entry chamfers of the rod bores (0.5) and of the QM30 port (0.4) thin some walls there, none of them loaded: rod bore to the butt face 0.45 (1.45 above), corner nut slot to the butt face 0.49 and to the port 0.73 (the nut sits at the bottom of its slot, 2 mm from the face: there the walls are 1.2 and 1.14), corner nut slot to the rod bore 0.90 (1.40 above).

### Coupon

`part = coupon`: **the band `|z| ≤ 12` of a piece** (both corner screws and the cone of each edge). The port bore cuts it in two blocks: one with the corner and its cone, the other with the butt face, the socket and the nut slots. By the 90° symmetry they are a matching pair, so **one print** is enough: join them with the two corner screws and check that the butt face closes flat, the cone seats, nothing slides when the screws are tightened hard, the nut slots and the countersinks.

### Checked (2026-12-15)

- Asserts on every wall to the joint (the butt face and the diagonal with its gap) and between the joint cuts and the rest: the thinnest are the rod bore end to the diagonal gap (1.21), the corner screw hole to the diagonal at the butt face (1.21) and, as allowed, the corner nut to the port bore (1.14). An independent review (2026-12-15) measured the same walls and the thinner ones in the first 0.5 mm above the bed (see "Printing").
- Rendered (CGAL) and checked with Manifold: the piece is one closed body; the four placed by rotation intersect pairwise in 0.0000 mm³ (the cones in their sockets included); their union adds nothing outside the body.
- The coupon is two closed bodies (the matching pair). `check.sh` passes for the cube and the rotary insert (L 55.8).

## Fits after the first print (2026-12-16)

The owner printed the four pieces with the butt joints (the STL matched the code of `main`: same volume and bounding box) and the cube works very well. Two fits change:

- **Rods too tight: `rod_play` 0.1 → 0.15.** 0.1 slides by hand on the `rod_hole_test` coupon and on the plates, but in the cube the rods went in with force. The cube's rod bores are printed vertical, 8 deep, like the plates'; the difference is not known (the cube is a larger, denser print). One step of 0.05, as the owner asked for "a little more play".
- **M3 nuts a little loose: `rod_nut_clearance` 0.2 → 0.1.** It is the clearance of every M3 nut slot of the cube (rods, port locks, QM39 locks, corner screws), added to the nut's across-flats, its thickness and, for the corner nuts, its across-corners. The slots of the rods, the port locks and the corner screws open on the cage face, on the bed: the nut goes in vertically and both of its section's dimensions are in the plane of the layers, where the U1 prints true to size (as the rod holes: 0.2–0.3 print loose).
- **`rod_wall` 1.8 → 1.85 (L 55.8 → 56).** With the larger rod bore (r 3.075) a rod bore came 1.19 from the diagonal gap (under `min_wall`); L is rounded up to 0.1 per half, so 1.85 gives L 56 and 1.26 to the diagonal. Walls (console, defaults): a few shrink, all well above `min_wall`: rod bores to the butt face 1.43 (was 1.45), port bore to the rods 2.94 (2.96), QM39 lock screw to the upper rod bore 3.05 (3.09), and the QM39 lock nut slot roof bridge narrows to 3.47 (3.55); the rest grow: corner nut to the port bore 1.25 (1.14), to the rod bore 1.45 (1.40), countersink to the edge chamfer 1.35 (1.25). The corner screw needs 12.0 to go through its nut (11.9): M3 × 12 still fits, 0.1 short of the far side of the slot. Rod spacing (30), the ports and the QM39 bore do not change.
- **The rotary insert:** it reads L from the cube, but its printed parts (ring, rotor, carrier, coupon) come out identical (CSG compared); only the ghost cube of its assembly view grows. Its walls to the cube's screws grow by 0.1.
- **Reprinting one piece:** it mates with the three printed at L 55.8 (the butt faces, the corner screws and the rods are fixed to the axis): its cage face stands 0.1 proud, and its cone and socket sit 0.1 further out along the face (24.11 from the axis, was 24.01), 0.07 normal to the flanks, inside `cone_clearance` 0.1, so it rests on one flank. The coupon (|z| ≤ 12) has neither the rods (z ±15) nor their nuts: it cannot test these fits.
