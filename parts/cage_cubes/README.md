# Cage cube

*Part of [OptSys](../../README.md).*

![30 mm cage cube with ghost rods, QM30 adapters and the beams](../../docs/cage_cube.png)

A six-face cube for the **30 mm** cage (16 and 60 mm later), in the spirit of Newport OC1-CM: four cage faces around a vertical axis, and a **QM39 receptor** through the top and the bottom face where inserts drop in and lock. It prints as **four identical pieces**, each with its cage face on the bed, butt-jointed and screwed together, no glue. First insert: the [rotary insert](cage_cube_insert_rotary.md) with a coverslip beamsplitter. Design notes: [`docs/design/cage_cube.md`](../../docs/design/cage_cube.md), [`docs/design/cage_cube_split.md`](../../docs/design/cage_cube_split.md) (the four pieces; "Butt joints" for the current joint) and [`docs/design/cage_cube_rotary_insert.md`](../../docs/design/cage_cube_rotary_insert.md) (read "Found while implementing" in each for what changed from the first estimates).

Same series as the [right-angle mirror mount](../mirror_mounts/README.md): the same rod grip and the same QM30 ports.

![One of the four pieces as printed, cage face on the bed: the QM30 port and the rod bores vertical, the quarter of the QM39 bore on top; in front, the butt face it gives the next piece, with the cone's socket between the two corner screw holes; at the back, the corner it takes from the other neighbour, its butt face on top with the centering cone](../../docs/cage_cube_piece.png)

![Two neighbouring pieces pulled apart: the corner of the blue piece meets the butt face of the yellow one, with the cone's socket between the two corner screw holes](../../docs/cage_cube_joint.png)

## How it works

- **Four identical pieces:** the body is cut along its diagonals and, near each vertical edge, along a butt face (see Joining); each piece carries one cage face and is **printed with that face on the bed**, so the Ø30.4 port, the Ø6 rod bores and their V seats are vertical and come out round, with no supports (the one-piece body printed them horizontal: supported ports, V roofs, oval rod bores). Every cut lies inside a single piece with `min_wall` to the joints (the thinnest: a rod bore to the diagonal gap, 1.26). Design note: [`docs/design/cage_cube_split.md`](../../docs/design/cage_cube_split.md).
- **Body (56 × 56 × 52):** a **Ø39.2 bore** through the top and bottom faces, made of the four pieces' quarters. The width is computed, not fixed: near each vertical edge the rod bores of the two faces keep `rod_wall` (1.85) from the bore and 2.66 from each other, split by the diagonal joint and its 0.2 gap into 1.23 per piece, which gives **L = 56** (OC1-CM: 55.9; 55.8 until the rod play went from 0.1 to 0.15, 2026-12-16). The bore is as large as the walls allow; the port lock nuts set it, since they reach 6.9 into each face on its center line. The vertical edges have a 0.5 chamfer (a round would start as an overhang on the bed), the top and bottom outlines 0.2 chamfers, the bore and the rod seats 0.5 lead-ins.
- **Rods:** each cage face takes four Ø6 rods at 30 (16 in all), in blind bores 8 deep with 100° V seats. An **M3 set screw** through a captive nut pushes each rod toward the middle of the cube into its V: the upper rods are locked from the top face, the lower rods from the bottom face. The nut sits halfway between the rod hole and the face (2.76 mm of wall each side); its slot opens on the cage face.
- **Top and bottom (QM39):** the Ø39.2 bore is a QM39 receptor (the QM30 profile on a Ø38.8 spigot, `lib/standards.scad`): an insert's spigot drops in and an **M3 set screw** locks it, 3.5 below the face, pressing the cone of its groove so the flange is pulled onto the face. The screw is horizontal, at **17.3° from a face normal**: the face center line is taken by the port lock nut and the diagonals by the rod nuts, and this is the one free path (1.25 or more to every other cut). Its nut stands on edge in a slot open on the top (bottom) face, 24.5 from the axis; the screw comes out of the cage face 8.7 from its center line, above the cage plates and outside the QM30 adapter flange. **Every piece has one, top and bottom** (the pieces are identical): four lock positions per opening, one is enough.
- **Ports:** each cage face is a **QM30 receptor**, a Ø30.4 bore straight through into the cavity, locked by an M3 set screw from the top face, on the center line of the face, 3.5 from it. Adapters come from [`qm_adapter.scad`](../quick_mount/README.md) with `qm = QM30`: an M30 × 1.5 female thread for a printed tube, or a sleeve for a tube. The adapter seats on the cage face and can be turned to any angle; its Ø34 flange clears the rods by 1.2.
- **Joining, no glue (butt joints):** each piece takes the outer corner of the next one, pinwheel fashion, like the walls of a box:
  - the two meet on a **butt face 19.5 from the axis** (`joint_x`), parallel to the cage face of the piece that owns the corner. The diagonal part of the joint, from the bore out to the butt face, keeps a **0.2 gap** (`joint_gap`), so only the butt face bears;
  - **two M3 × 12 countersunk screws** at z = ±7.4 (`corner_screw_z`) enter the owner's cage face 23.05 from its center line, flush, and **cross the butt face at 90°** into **captive nuts in the next piece**, 1.2 inside the butt face. The screws only press the butt face: nothing pushes the pieces to slide along it (the diagonal joint of the second pass did, at 45°, and the pieces slid inward when the screws were tightened). The nut slots open on the next piece's cage face: the nuts drop in from the face before assembly. The nut sits between the port bore and the upper (lower) rod of that face: 1.45 to the rod bore, **1.25 to the port bore** (that wall carries no screw load, so it is allowed under `min_wall`, down to 0.8);
  - a **centering cone** (Ø4, 45°, 1.4 high, flat tip) at z = 0 on the owner's butt face, between the screws, sits in a socket of the next piece (`cone_clearance` 0.1 normal to the flanks, 0.3 deeper): it sets the height and the position along the face;
  - on the cage face, the last 8.4 mm toward each edge belong to the next piece (no rod, port or flange reaches there). The cube can be taken apart.
- **Assembly jig** (`part = jig`, optional): a base with a square fence (L + 0.2) and a **Ø39.1 plug, full height**, that holds the four quarters of the bore round and coaxial top and bottom while the screws are tightened.

## Hardware

The console prints the lengths for the current settings; for the defaults:

- 16× **M3 × 8** set screw (flat or cup point) + 16× M3 nut (rods).
- 4× **M3 × 12** set screw + 4× M3 nut (port locks, from the top face; flush when they bottom).
- 2× **M3 × 12** set screw + 2× M3 nut (QM39 locks, one top and one bottom; no stock length is flush: an M3 × 12 sticks out about 0.7 mm of the cage face when it bottoms in an insert's groove, above the cage plates).
- 8× **M3 × 12 countersunk** screw (ISO 10642) + 8× M3 nut (corner screws).
- QM30 adapters as needed ([`qm_adapter.scad`](../quick_mount/README.md)).

## Printing and assembly

Single material (PLA or PETG). Print **`part = piece` four times**, cage face on the bed, no supports: the diagonal joint faces slope inward (45°); the corner a piece takes from its neighbour has its butt face on top, a flat top surface (iron it), with the cone standing on it; the butt face it gives the other neighbour is a vertical wall, accurate, its bed edge chamfered 0.5 against the elephant's foot (`foot_chamfer`), and the cone's socket in it is a horizontal cone (its upper half a 45° roof); the countersinks are 45° cone roofs; the nut slots on the cage face (rods, port locks and corner screws) have short bridged roofs (2.5 across), the rod bores flat Ø6 bridged ends; the screw holes from the top and bottom edges are horizontal Ø3.4. The **QM39 lock nut slots** open on the top (bottom) edge with the nut at 17.3° to the bed, so their roof would be a 17° overhang: it is raised by up to 1.8 into a **flat bridge on a layer** (`layer_h`, 0.16) with a 45° ramp at its low side, and the screw hole through it starts on **two bridging layers**, as on the nut slots of the kinematic mirror mount: the first bridges across the slot and leaves a strip as wide as the hole, the second leaves a square. Use the slicer's bridge detection; no support is needed anywhere. The quarter of the bore is the top surface. Where the neighbouring port bores reach a joint, near the inner end, the piece ends in a 45° knife edge: the slicer drops its last fraction of a millimetre, nothing functional is there.

Before the four pieces, print the **coupon** once (`part = coupon`): the band |z| ≤ 12 of a piece, which comes out as two blocks (the port cuts the band), one with the corner and its cone, the other with the butt face, the socket and the nut slots. They are a matching pair: join them with the two corner screws and check that the butt face closes flat, the cone seats, nothing slides when the screws are tightened hard, the nut slots and the countersinks. The jig (`part = jig`, base on the bed) is optional.

Assembly:

1. Drop the eight corner screw nuts into their slots, from the cage faces (face up: they rest at the bottom of the slot, on the screw axis).
2. Set the four pieces together on a flat surface (the top and bottom faces come out flush), each cone in the next piece's socket (around the jig's plug, inside its fence, if you use it).
3. Drive the eight corner screws until the joints close, crosswise; lift the cube off the jig.
4. Drop the M3 nuts into the slots on the cage faces (rods and port locks) and into the QM39 lock slots you will use on the top and bottom faces, start the set screws a couple of turns; slide the rods in and tighten.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost rods, QM30 adapters, the lock and corner screws and the beams; piece; coupon; jig), `section` (through the ports, the ±X rods, the QM39 locks, the joints at z = 0 or the upper corner screws), `show_dims` |
| Standard | `standard` (30 mm) |
| Ports (QM30) and inserts (QM39) | no parameter: `qm_bore_clearance()` 0.4 (`lib/quickmount.scad`), for both receptors |
| Rods | `rod_depth` 8, `rod_v_angle` 100, `rod_wall` 1.85 |
| Nuts | no parameter: `nut_fit_bed()` 0.1 (`lib/hardware.scad`), the OptSys fit of slots that open on the bed face (0.2 was loose here) |
| Body | `body_h` 52, `corner_chamfer` 0.5 |
| Joining | `joint_x` 19.5 (the butt faces), `joint_gap` 0.2 (on the diagonals), `corner_screw_y` 23.05, `corner_screw_z` 7.4, `cone_clearance` 0.1 |
| Quality | `layer_h` 0.16 (the QM39 lock nut slot bridges), `$fn`, `chamfer_steps` |

The asserts check every wall between the rod bores, the rod set screws and their nuts, the port locks, the QM39 locks, the corner screws and their nuts, the cone's socket and the raised QM39 lock nut slot roofs (`min_wall` 1.2), to the bore, the side faces and the edge chamfers, **to the joints between the pieces** (the butt faces and the diagonals with their gap), that the walls leave room for the QM39 receptor, where its lock screw comes out, and the corner screw (a stock length that goes through its nut and ends in the nut slot, the countersink to the edge chamfer); the console prints the thinnest ones. For the defaults: rod bore to the diagonal gap 1.26, rod bores to the butt face 1.43, corner screw hole to the diagonal 1.21, corner nut to the butt face 1.2, to the rod bore 1.45, to the diagonal 1.31 and to the port bore 1.25 (allowed down to `port_nut_min_wall` 0.8: no screw load there), and thinner in the first 0.5 mm above the bed, where the entry and foot chamfers meet (about: rod bore to the butt face 0.43, corner nut slot to the port 0.84, to the rod bore 0.95; none of them loaded: the nut sits 2 mm inside the face), countersink to the edge chamfer 1.35, cone socket to the foot chamfer 1.25, to the diagonal 1.64 and to the nut slots 2.09, QM39 lock screw to the rod set screw nut 1.27, QM39 lock nut slot roof to the port lock nut 1.54, port lock nuts to the bore 1.68.

Presets in `cage_cube.json`: 30 mm.

## Limits and to test

- **Inserts:** the [rotary insert](cage_cube_insert_rotary.md) (coverslip beamsplitter). A post insert and a cover with the same QM39 spigot come later; meanwhile, on a post, hold the cube with the [cage post mount](../cage_mounts/README.md) on the rods of an arm.
- **QM39 bore:** made of four quarters; its roundness comes from the joints (the jig helps while tightening). Check the fit and the lock with the ring of the rotary insert.
- **Body height:** 52, not 50 as first estimated: with 50 there is no stock set screw for the port locks (they need 10.8–11.5); 52 takes M3 × 12, flush, as on the mirror mount. The heights that work are 52–52.5 (M3 × 12) and 59–60.5 (M3 × 16).
- **Bore Ø39.2:** a larger one (Ø42, room for a 38 mirror with the full Ø24 beam or a 1 in beamsplitter cube) needs a wider body.
- **QM30 bores:** `qm_bore_clearance` 0.4 was tested on a QM42 bore printed flat, as these now are; check the fit on the coupon.
- **Corner screws:** M3 × 12 just goes through the nut (12.0 needed, 12.1 room; 11.9 needed with L 55.8), so the tip ends 0.1 short of the far side of the nut slot. If a screw bottoms there before its head seats, take 0.3 off its tip.
- **Joints:** the butt joint replaces the V tongue of the second pass, whose pieces slid inward when the corner screws were tightened (2026-12-15). If the butt face does not close flat, check the elephant's foot at its bed edge (`foot_chamfer`); if the cone binds, raise `cone_clearance`; if the height has play, lower it. Printed and working (2026-12-16).
- Printed as four pieces with the V tongue (2026-12-15): better than the one-piece body (which printed badly: only its top and bottom faces came out well), but the pieces slid inward along the joints when the corner screws were tightened. The butt joints ("Butt joints" in [`cage_cube_split.md`](../../docs/design/cage_cube_split.md)) fixed it.
- **Last version reprinted (owner, 2026-12-18): works**, with the fits below.
- **Printed with the butt joints (owner, 2026-12-16): works very well.** The rods went in too tight (`rod_play` 0.1) and the M3 nuts a little loose (`rod_nut_clearance` 0.2): now 0.15 and 0.1, with `rod_wall` 1.85 (L 56) to keep the rod bores 1.2 from the diagonal. Reprinted with these values on 2026-12-18: works. Since 2026-12-27 `rod_play()` is 0.25 for every part (not reprinted): L stays 56 and the rod bores are 1.23 from the diagonal. A new piece mates with the three printed at L 55.8: the butt faces, corner screws and rods are fixed to the axis; its cage face stands 0.1 proud and its cone sits 0.1 further out along the face (0.07 normal to the flanks, inside `cone_clearance` 0.1: it rests on one flank).
