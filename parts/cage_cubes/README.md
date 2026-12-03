# Cage cube

*Part of [OptSys](../../README.md).*

![30 mm cage cube with ghost rods, QM30 adapters and the beams](../../docs/cage_cube.png)

A six-face cube for the **30 mm** cage (16 and 60 mm later), in the spirit of Newport OC1-CM: four cage faces around a vertical axis, and a **QM39 receptor** through the top and the bottom face where inserts drop in and lock. First insert: the [rotary insert](cage_cube_insert_rotary.md) with a coverslip beamsplitter. Design notes: [`docs/design/cage_cube.md`](../../docs/design/cage_cube.md) and [`docs/design/cage_cube_rotary_insert.md`](../../docs/design/cage_cube_rotary_insert.md) (read "Found while implementing" in each for what changed from the first estimates).

Same series as the [right-angle mirror mount](../mirror_mounts/README.md): the same rod grip and the same QM30 ports.

![The body, as printed: ports bored through, the QM39 opening, the rod and port lock set screw holes and the QM39 lock nut slot on the top face](../../docs/cage_cube_body.png)

## How it works

- **Body (55.2 × 55.2 × 52):** a **Ø39.2 bore** through the top and bottom faces. The width is computed, not fixed: near each vertical edge the rod bores of the two faces must keep `rod_wall` (1.5) from each other, which gives **L = 55.2** (OC1-CM: 55.9). The bore is as large as the walls allow; the port lock nuts set it, since they reach 6.9 into each face on its center line. The vertical edges are rounded (`corner_r` 3), the top and bottom outlines and the bore have 0.5 chamfers.
- **Rods:** each cage face takes four Ø6 rods at 30 (16 in all), in blind bores 8 deep with 100° V seats. An **M3 set screw** through a captive nut pushes each rod toward the middle of the cube into its V: the upper rods are locked from the top face, the lower rods from the bottom face. The nut sits halfway between the rod hole and the face (2.65 mm of wall each side); its slot opens on the cage face.
- **Top and bottom (QM39):** the Ø39.2 bore is a QM39 receptor (the QM30 profile on a Ø38.8 spigot, `lib/standards.scad`): an insert's spigot drops in and an **M3 set screw** locks it, 3.5 below the face, pressing the cone of its groove so the flange is pulled onto the face. The screw is horizontal, at **17.3° from the +X face normal**: the face center line is taken by the port lock nut and the diagonals by the rod nuts, and this is the one free path (1.25 or more to every other cut). Its nut stands on edge in a slot open on the top (bottom) face, 24.3 from the axis; the screw comes out of the +X face 8.6 from its center line, above the cage plates and outside the QM30 adapter flange. One lock per opening, the same azimuth top and bottom.
- **Ports:** each cage face is a **QM30 receptor**, a Ø30.4 bore straight through into the cavity, locked by an M3 set screw from the top face, on the center line of the face, 3.5 from it. Adapters come from [`qm_adapter.scad`](../quick_mount/README.md) with `qm = QM30`: an M30 × 1.5 female thread for a printed tube, or a sleeve for a tube. The adapter seats on the cage face and can be turned to any angle; its Ø34 flange clears the rods by 1.2.

## Hardware

The console prints the lengths for the current settings; for the defaults:

- 16× **M3 × 8** set screw (flat or cup point) + 16× M3 nut (rods).
- 4× **M3 × 12** set screw + 4× M3 nut (port locks, from the top face; flush when they bottom).
- 2× **M3 × 12** set screw + 2× M3 nut (QM39 locks, top and bottom; no stock length is flush: an M3 × 12 sticks out about 1 mm of the +X face when it bottoms in an insert's groove, above the cage plates).
- QM30 adapters as needed ([`qm_adapter.scad`](../quick_mount/README.md)).

## Printing and assembly

Single material (PLA or PETG), on the bottom face (`part = body`). All horizontal holes are round: **use supports** in the Ø30.4 port bores (the Ø6 rod bores and the Ø3.4 screw holes print without). The nut slots have flat roofs (bridges). The **lower rods have the V as their roof** (flanks 40° from horizontal): see "to test".

Assembly: drop the M3 nuts into the slots on the cage faces (rods and port locks) and into the two QM39 lock slots on the top and bottom faces, and start the set screws a couple of turns; slide the rods in and tighten.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost rods, QM30 adapters, the QM39 lock screws and the beams; body), `section` (through the ports, the ±X rods or the QM39 locks), `show_dims` |
| Standard | `standard` (30 mm) |
| Ports (QM30) and inserts (QM39) | `qm_bore_clearance` 0.4 (the value that fitted the owner's QM42 adapters), for both receptors |
| Rods | `rod_depth` 8, `rod_play` 0.2, `rod_v_angle` 100, `rod_wall` 1.5, `rod_nut_clearance` 0.2 |
| Body | `body_h` 52, `corner_r` 3 |

The asserts check every wall between the rod bores, the rod set screws and their nuts, the port locks and the QM39 locks (`min_wall` 1.2), and to the bore, the side faces and the rounded edges, that the walls leave room for the QM39 receptor, and where its lock screw comes out; the console prints the thinnest ones. For the defaults: port lock nuts to the bore 1.22, QM39 lock nut to the port lock nut 1.25, QM39 lock screw to the rod set screw nut 1.29, rod bores of two faces at a vertical edge 2.12, port bore to the rods 2.91.

Presets in `cage_cube.json`: 30 mm.

## Limits and to test

- **Inserts:** the [rotary insert](cage_cube_insert_rotary.md) (coverslip beamsplitter). A post insert and a cover with the same QM39 spigot come later; meanwhile, on a post, hold the cube with the [cage post mount](../cage_mounts/README.md) on the rods of an arm.
- **QM39 bore:** printed vertical (the cube prints on its bottom face), so the 0.4 tested on the QM42 plates should carry over; check the fit and the lock with the ring of the rotary insert.
- **Body height:** 52, not 50 as first estimated: with 50 there is no stock set screw for the port locks (they need 10.8–11.5); 52 takes M3 × 12, flush, as on the mirror mount. The heights that work are 52–52.5 (M3 × 12) and 59–60.5 (M3 × 16).
- **Bore Ø39.2:** a larger one (Ø42, room for a 38 mirror with the full Ø24 beam or a 1 in beamsplitter cube) needs a wider body, L 58.
- **Lower rod seats:** the V is the roof of the hole when printed (flanks 40° from horizontal). Fine at Ø6 on paper; check it with [`rod_seat_test`](../test_coupons/README.md) printed upside down, and check the grip of a lower rod on the first body.
- **QM30 bores:** `qm_bore_clearance` 0.4 was tested on a QM42 bore printed flat; here the bores are horizontal and printed on supports. Check the fit on the first print.
- Not printed yet.
