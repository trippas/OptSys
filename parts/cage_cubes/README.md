# Cage cube

*Part of [OptSys](../../README.md).*

![30 mm cage cube with ghost rods, QM30 adapters and the beams](../../docs/cage_cube.png)

A six-face cube for the **30 mm** cage (16 and 60 mm later), in the spirit of Newport OC1-CM: four cage faces around a vertical axis, and a round bore through the top and the bottom face where inserts will drop in (a mirror, a beamsplitter, a post: not designed yet). Design note: [`docs/design/cage_cube.md`](../../docs/design/cage_cube.md) (read "Found while implementing" for what changed from the first estimates).

Same series as the [right-angle mirror mount](../mirror_mounts/README.md): the same rod grip and the same QM30 ports.

![The body, as printed: ports bored through, the round bore, the rod and port lock set screw holes on the top face](../../docs/cage_cube_body.png)

## How it works

- **Body (55.2 × 55.2 × 52):** a **Ø39.2 bore** through the top and bottom faces. The width is computed, not fixed: near each vertical edge the rod bores of the two faces must keep `rod_wall` (1.5) from each other, which gives **L = 55.2** (OC1-CM: 55.9). The bore is as large as the walls allow; the port lock nuts set it, since they reach 6.9 into each face on its center line. The vertical edges are rounded (`corner_r` 3), the top and bottom outlines and the bore have 0.5 chamfers.
- **Rods:** each cage face takes four Ø6 rods at 30 (16 in all), in blind bores 8 deep with 100° V seats. An **M3 set screw** through a captive nut pushes each rod toward the middle of the cube into its V: the upper rods are locked from the top face, the lower rods from the bottom face. The nut sits halfway between the rod hole and the face (2.65 mm of wall each side); its slot opens on the cage face.
- **Ports:** each cage face is a **QM30 receptor**, a Ø30.4 bore straight through into the cavity, locked by an M3 set screw from the top face, on the center line of the face, 3.5 from it. Adapters come from [`qm_adapter.scad`](../quick_mount/README.md) with `qm = QM30`: an M30 × 1.5 female thread for a printed tube, or a sleeve for a tube. The adapter seats on the cage face and can be turned to any angle; its Ø34 flange clears the rods by 1.2.

## Hardware

The console prints the lengths for the current settings; for the defaults:

- 16× **M3 × 8** set screw (flat or cup point) + 16× M3 nut (rods).
- 4× **M3 × 12** set screw + 4× M3 nut (port locks, from the top face; flush when they bottom).
- QM30 adapters as needed ([`qm_adapter.scad`](../quick_mount/README.md)).

## Printing and assembly

Single material (PLA or PETG), on the bottom face (`part = body`). All horizontal holes are round: **use supports** in the Ø30.4 port bores (the Ø6 rod bores and the Ø3.4 screw holes print without). The nut slots have flat roofs (bridges). The **lower rods have the V as their roof** (flanks 40° from horizontal): see "to test".

Assembly: drop the M3 nuts into the slots on the cage faces (rods and port locks) and start the set screws a couple of turns from the top and bottom faces; slide the rods in and tighten.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost rods, QM30 adapters and the beams; body), `section` (through the ports or the ±X rods), `show_dims` |
| Standard | `standard` (30 mm) |
| Ports (QM30) | `qm_bore_clearance` 0.4 (the value that fitted the owner's QM42 adapters) |
| Rods | `rod_depth` 8, `rod_play` 0.2, `rod_v_angle` 100, `rod_wall` 1.5, `rod_nut_clearance` 0.2 |
| Body | `body_h` 52, `corner_r` 3 |

The asserts check every wall between the rod bores, the rod set screws and their nuts and the port locks (`min_wall` 1.2), and to the bore, the side faces and the rounded edges; the console prints the thinnest ones. For the defaults: port lock nuts to the bore 1.22, rod bores of two faces at a vertical edge 2.12, port bore to the rods 2.91.

Presets in `cage_cube.json`: 30 mm.

## Limits and to test

- **Inserts:** none yet; the top and bottom are a plain bore. On a post, hold the cube with the [cage post mount](../cage_mounts/README.md) on the rods of an arm.
- **Body height:** 52, not 50 as first estimated: with 50 there is no stock set screw for the port locks (they need 10.8–11.5); 52 takes M3 × 12, flush, as on the mirror mount. The heights that work are 52–52.5 (M3 × 12) and 59–60.5 (M3 × 16).
- **Bore Ø39.2:** a larger one (Ø42, room for a 38 mirror with the full Ø24 beam or a 1 in beamsplitter cube) needs a wider body, L 58.
- **Lower rod seats:** the V is the roof of the hole when printed (flanks 40° from horizontal). Fine at Ø6 on paper; check it with [`rod_seat_test`](../test_coupons/README.md) printed upside down, and check the grip of a lower rod on the first body.
- **QM30 bores:** `qm_bore_clearance` 0.4 was tested on a QM42 bore printed flat; here the bores are horizontal and printed on supports. Check the fit on the first print.
- Not printed yet.
