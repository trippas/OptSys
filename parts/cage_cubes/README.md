# Cage cube

*Part of [OptSys](../../README.md).*

![30 mm cage cube with ghost rods, QM30 adapters and the beams](../../docs/cage_cube.png)

A six-face cube for the **30 mm** cage (16 and 60 mm later), in the spirit of Newport OC1-CM: four cage faces around a vertical axis, and a **QM39 receptor** through the top and the bottom face where inserts drop in and lock. It prints as **four identical pieces**, each with its cage face on the bed, keyed and screwed together, no glue. First insert: the [rotary insert](cage_cube_insert_rotary.md) with a coverslip beamsplitter. Design notes: [`docs/design/cage_cube.md`](../../docs/design/cage_cube.md), [`docs/design/cage_cube_split.md`](../../docs/design/cage_cube_split.md) (the four pieces) and [`docs/design/cage_cube_rotary_insert.md`](../../docs/design/cage_cube_rotary_insert.md) (read "Found while implementing" in each for what changed from the first estimates).

Same series as the [right-angle mirror mount](../mirror_mounts/README.md): the same rod grip and the same QM30 ports.

![One of the four pieces as printed, cage face on the bed: the QM30 port and the rod bores vertical, the quarter of the QM39 bore on top, on the joint face the two corner screw nut slots, the screw holes and the key's groove; the key, a tongue along the joint, on the other joint face](../../docs/cage_cube_piece.png)

## How it works

- **Four identical pieces:** the body is cut by its two diagonal planes; each piece carries one cage face and is **printed with that face on the bed**, so the Ø30.4 port, the Ø6 rod bores and their V seats are vertical and come out round, with no supports (the one-piece body printed them horizontal: supported ports, V roofs, oval rod bores). Every cut lies inside a single piece with `min_wall` to the joints (the thinnest: a rod bore end, 1.20). Design note: [`docs/design/cage_cube_split.md`](../../docs/design/cage_cube_split.md).
- **Body (55.6 × 55.6 × 52):** a **Ø39.2 bore** through the top and bottom faces, made of the four pieces' quarters. The width is computed, not fixed: near each vertical edge the rod bores of the two faces keep `rod_wall` (1.7) from the bore and 2.4 from each other, split by the joint into 1.2 per piece, which gives **L = 55.6** (OC1-CM: 55.9). The bore is as large as the walls allow; the port lock nuts set it, since they reach 6.9 into each face on its center line. The vertical edges have a 0.5 chamfer (a round would start as an overhang on the bed), the top and bottom outlines and the bore have 0.5 chamfers.
- **Rods:** each cage face takes four Ø6 rods at 30 (16 in all), in blind bores 8 deep with 100° V seats. An **M3 set screw** through a captive nut pushes each rod toward the middle of the cube into its V: the upper rods are locked from the top face, the lower rods from the bottom face. The nut sits halfway between the rod hole and the face (2.70 mm of wall each side); its slot opens on the cage face.
- **Top and bottom (QM39):** the Ø39.2 bore is a QM39 receptor (the QM30 profile on a Ø38.8 spigot, `lib/standards.scad`): an insert's spigot drops in and an **M3 set screw** locks it, 3.5 below the face, pressing the cone of its groove so the flange is pulled onto the face. The screw is horizontal, at **17.3° from a face normal**: the face center line is taken by the port lock nut and the diagonals by the rod nuts, and this is the one free path (1.28 or more to every other cut). Its nut stands on edge in a slot open on the top (bottom) face, 24.4 from the axis; the screw comes out of the cage face 8.7 from its center line, above the cage plates and outside the QM30 adapter flange. **Every piece has one, top and bottom** (the pieces are identical): four lock positions per opening, one is enough.
- **Ports:** each cage face is a **QM30 receptor**, a Ø30.4 bore straight through into the cavity, locked by an M3 set screw from the top face, on the center line of the face, 3.5 from it. Adapters come from [`qm_adapter.scad`](../quick_mount/README.md) with `qm = QM30`: an M30 × 1.5 female thread for a printed tube, or a sleeve for a tube. The adapter seats on the cage face and can be turned to any angle; its Ø34 flange clears the rods by 1.2.
- **Joining, no glue:** at each vertical edge, in the band around the beam plane where the corner is free of rods and set screws:
  - a **key** on one piece's joint face fits a **groove** in the next: a tongue **10 long along the joint**, at z = 0, with a **V section** (4.6 high, 1.6 deep, 45° flanks, flat tip). The corner screws run along the cage face normal, at 45° to the joint, so they do two things: they close the joint, and they slide each piece toward the axis along it, onto the **inner end of the tongue, the radial stop** that sets where the quarters of the bore sit. As the joint closes, the V flanks centre the height. `key_clearance` (0.1) is the play on the flanks and at the inner end; the groove is 0.3 deeper at the tip and 0.5 longer at the outer end, so only the flanks and the inner end touch. It is as long as the room between the port bore and the face allows (1.2 to each), and 10 long it also keeps the joint from turning about its normal;
  - **two M3 × 10 countersunk screws** at z = ±7 (`corner_screw_z`) enter a cage face 22.9 from its center line, flush, cross the joint and take **captive nuts in the next piece**, beside its port bore (2.88 of wall). The nut slots open on the joint face, so the nuts go in before assembly; their bearing face lies entirely in the next piece, so the screws pull the two pieces together. Two per edge keep the joint from opening or turning.
  - Each piece has the key and its screws at one side edge, the groove and the nut slots at the other. The cube can be taken apart.
- **Assembly jig** (`part = jig`, optional): a base with a square fence (L + 0.2) and a **Ø39.1 plug, full height**, that holds the four quarters of the bore round and coaxial top and bottom while the screws are tightened.

## Hardware

The console prints the lengths for the current settings; for the defaults:

- 16× **M3 × 8** set screw (flat or cup point) + 16× M3 nut (rods).
- 4× **M3 × 12** set screw + 4× M3 nut (port locks, from the top face; flush when they bottom).
- 2× **M3 × 12** set screw + 2× M3 nut (QM39 locks, one top and one bottom; no stock length is flush: an M3 × 12 sticks out about 0.8 mm of the cage face when it bottoms in an insert's groove, above the cage plates).
- 8× **M3 × 10 countersunk** screw (ISO 10642) + 8× M3 nut (corner screws).
- QM30 adapters as needed ([`qm_adapter.scad`](../quick_mount/README.md)).

## Printing and assembly

Single material (PLA or PETG). Print **`part = piece` four times**, cage face on the bed, no supports: the joint faces slope inward (45°); the key's flanks face up at 60° on both pieces (its outer end and the groove's inner end are 45° overhangs); the countersinks are 45° cone roofs; the nut slots on the cage face have short bridged roofs (2.5 across), the rod bores flat Ø6 bridged ends; the screw holes from the top and bottom edges are horizontal Ø3.4. The **QM39 lock nut slots** open on the top (bottom) edge with the nut at 17.3° to the bed, so their roof would be a 17° overhang: it is raised by up to 1.8 into a **flat bridge on a layer** (`layer_h`, 0.16) with a 45° ramp at its low side, and the screw hole through it starts on **two bridging layers**, as on the nut slots of the kinematic mirror mount: the first bridges across the slot and leaves a strip as wide as the hole, the second leaves a square. Use the slicer's bridge detection; no support is needed anywhere. The quarter of the bore is the top surface. Where the neighbouring port bores reach a joint, near the inner end, the piece ends in a 45° knife edge: the slicer drops its last fraction of a millimetre, nothing functional is there.

Before the four pieces, print the **coupon** twice (`part = coupon`, the upper half of a piece) and join the two with the key and the upper corner screw: it checks the joint, the key's fit (`key_clearance`), the countersink, the nut slot and the upper rod seats. The jig (`part = jig`, base on the bed) is optional.

Assembly:

1. Drop the eight corner screw nuts into their slots on the joint faces.
2. Set the four pieces together on a flat surface (the top and bottom faces come out flush), each key in the next piece's groove (around the jig's plug, inside its fence, if you use it).
3. Drive the eight corner screws until the joints close, crosswise; lift the cube off the jig.
4. Drop the M3 nuts into the slots on the cage faces (rods and port locks) and into the QM39 lock slots you will use on the top and bottom faces, start the set screws a couple of turns; slide the rods in and tighten.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost rods, QM30 adapters, the lock and corner screws and the beams; piece; coupon; jig), `section` (through the ports, the ±X rods, the QM39 locks or the corner screws), `show_dims` |
| Standard | `standard` (30 mm) |
| Ports (QM30) and inserts (QM39) | `qm_bore_clearance` 0.4 (the value that fitted the owner's QM42 adapters), for both receptors |
| Rods | `rod_depth` 8, `rod_play` 0.1, `rod_v_angle` 100, `rod_wall` 1.7, `rod_nut_clearance` 0.2 |
| Body | `body_h` 52, `corner_chamfer` 0.5 |
| Joining | `corner_screw_y` 22.9, `corner_screw_z` 7, `key_clearance` 0.1 (on the key's flanks and at its inner end) |
| Quality | `layer_h` 0.16 (the QM39 lock nut slot bridges), `$fn`, `chamfer_steps` |

The asserts check every wall between the rod bores, the rod set screws and their nuts, the port locks, the QM39 locks, the corner screws, the key's groove and the raised QM39 lock nut slot roofs (`min_wall` 1.2), to the bore, the side faces and the edge chamfers, **to the joints between the pieces**, that the walls leave room for the QM39 receptor, where its lock screw comes out, and the corner screw (a stock length that goes through its nut and stays off the port bore, the countersink to the joint and to the edge chamfer); the console prints the thinnest ones. For the defaults: rod bore end to a joint 1.20, countersink to the joint 1.27 and to the edge chamfer 1.30, QM39 lock screw to the rod set screw nut 1.28, key groove to the port bore and to the cage face 1.20 (the tongue is as long as they allow), key groove to the corner nut slots 1.34, QM39 lock nut slot roof to the port lock nut 1.40, port lock nuts to the bore 1.48, corner nut to the port bore 2.88, port bore to the rods 2.91.

Presets in `cage_cube.json`: 30 mm.

## Limits and to test

- **Inserts:** the [rotary insert](cage_cube_insert_rotary.md) (coverslip beamsplitter). A post insert and a cover with the same QM39 spigot come later; meanwhile, on a post, hold the cube with the [cage post mount](../cage_mounts/README.md) on the rods of an arm.
- **QM39 bore:** made of four quarters; its roundness comes from the joints (the jig helps while tightening). Check the fit and the lock with the ring of the rotary insert.
- **Body height:** 52, not 50 as first estimated: with 50 there is no stock set screw for the port locks (they need 10.8–11.5); 52 takes M3 × 12, flush, as on the mirror mount. The heights that work are 52–52.5 (M3 × 12) and 59–60.5 (M3 × 16).
- **Bore Ø39.2:** a larger one (Ø42, room for a 38 mirror with the full Ø24 beam or a 1 in beamsplitter cube) needs a wider body.
- **QM30 bores:** `qm_bore_clearance` 0.4 was tested on a QM42 bore printed flat, as these now are; check the fit on the coupon.
- **Joints:** printed 45° faces are stepped by the layers; if they keep the joint open or the key binds, sand lightly or raise `key_clearance`; if the height has play, lower it. The coupon tells.
- Printed as four pieces (2026-12-15): better than the one-piece body (which printed badly: only its top and bottom faces came out well), but the pieces slide inward along the joints when the corner screws are tightened. Fix under discussion: see the print result in [`cage_cube_split.md`](../../docs/design/cage_cube_split.md).
