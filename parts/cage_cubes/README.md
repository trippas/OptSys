# Cage cube

*Part of [OptSys](../../README.md).*

![30 mm cage cube with the mirror insert on top and the post insert at the bottom, ghost rods, QM30 adapters and the beam](../../docs/cage_cube.png)

A six-face cube for the **30 mm** cage (16 and 60 mm later), in the spirit of Newport OC1-CM: four cage faces around a vertical axis, and a round opening in the top and the bottom face where **inserts** drop in. It folds, splits or combines beams, and the optic can be changed without taking the cage apart. Design note: [`docs/design/cage_cube.md`](../../docs/design/cage_cube.md) (read "Found while implementing" for what changed from the first estimates).

Same series as the [right-angle mirror mount](../mirror_mounts/README.md): the same rod grip, the same QM30 ports and the same optic holder.

## How it works

- **Body (55.2 × 55.2 × 52):** a **round through cavity, Ø39.2**, between four cage faces. The width is computed, not fixed: near each vertical edge the rod bores of the two faces must keep `rod_wall` (1.5) from each other, which gives **L = 55.2** (OC1-CM: 55.9). The cavity is as large as the walls allow; the port lock nuts set it, since they reach 6.9 into each face on its center line. The vertical edges are rounded (`corner_r` 3) and the top and bottom outlines have 0.5 chamfers.
- **Rods:** each cage face takes four Ø6 rods at 30 (16 in all), in blind bores 8 deep with 100° V seats. An **M3 set screw** through a captive nut pushes each rod toward the middle of the cube into its V: the upper rods are locked from the top face, the lower rods from the bottom face. The nut sits halfway between the rod hole and the face (2.65 mm of wall each side); its slot opens on the cage face.
- **Ports:** each cage face is a **QM30 receptor** (Ø30.4 bore, then a Ø24 beam bore into the cavity), locked by an M3 set screw from the top face, on the center line of the face, 3.5 from it. Adapters come from [`qm_adapter.scad`](../quick_mount/README.md) with `qm = QM30`: an M30 × 1.5 female thread for a printed tube, or a sleeve for a tube. The adapter can be turned to any angle; its Ø34 flange clears the rods by 1.2.
- **Insert seat:** every insert is a round plug that fills the cavity (0.2 clearance per side) and a 3 mm flange with two ears on a diagonal. The flange sits in a 1 mm recess and is held by two **M3 × 20** cap screws at (±22, ±22). Their nuts lie flat in channels that run along the diagonals from the cavity, at mid height between the upper and lower rods (z ±9.1); the channel ends in the nut's hex, which stops the nut under the screw, and the screw pulls it against the channel roof. The body has four channels per face, so an insert goes into either opening in any of its four positions. The flange leaves the rod set screws and the port locks free.

The inserts are a first version: a rotating insert (as Newport OC1-CM-A) is still to be designed.

### Inserts (`part`)

![Exploded view: body, mirror insert with its two clamp bars, blank cover and post insert](../../docs/cage_cube_inserts.png)

- **`mirror`: 45° mirror or plate.** The optic holder of the mirror mount (`lib/optic_holder.scad`) turned vertical on the diagonal: a frame hanging from the plug, with the reflecting face on the vertical axis whatever the optic's thickness. A cut **first-surface mirror, 35 (horizontal) × 30 (vertical) × 1** by default, the longest that fits the Ø39.2 cavity (square 30 and round Ø25.4 too). The mirror goes in from the back onto three small pads under the front lip (two at the bottom corners, one in the middle of the top edge, all outside the beam). The back is open, so a **dichroic or a plate beamsplitter** works too: the transmitted beam passes between two **clamp bars** (`mirror_cover`) above and below it. Each bar presses a felt strip (35.4 × 4.2 × 1) on an edge of the mirror, right over the pads, with an M3 × 8 screw from the front of the frame into a nut in the bar. Clear aperture Ø21.5.
- **`post`:** a captive M4 nut at the center, 3.5 from the outer face, for an M4 stud into a Ø12.7 post. Bottom by default; the top works too.
- **`cover`:** blank, light-tight.

The mirror takes its 45° from the print: the reflected beam moves twice the insert's error. For an adjustable fold use the [mirror mount](../mirror_mounts/README.md).

## Hardware

The console prints the lengths for the current settings; for the defaults:

- 16× **M3 × 8** set screw (flat or cup point) + 16× M3 nut (rods).
- 4× **M3 × 12** set screw + 4× M3 nut (port locks, from the top face; flush when they bottom).
- Per insert: 2× **M3 × 20** cap screw + 2× M3 nut in the body channels (8 channels in the body, 4 per face).
- Mirror insert: 2× **M3 × 8** cap screw + 2× M3 nut (clamp bars), 2 felt strips 35 × 4 × 1, the mirror.
- Post insert: 1× M4 nut, M4 stud.
- QM30 adapters as needed ([`qm_adapter.scad`](../quick_mount/README.md)).

## Printing and assembly

Single material (PLA or PETG). The `part` selector gives each part in its print orientation:

- **Body** on its bottom face. The cavity is vertical; everything else is a round horizontal hole. **Use supports** in the Ø30.4 port bores (the Ø6 rod bores and the Ø3.4 screw holes print without); the nut slots have flat roofs (bridges). The **lower rods have the V as their roof** (flanks 40° from horizontal): see "to test".
- **Inserts** with the flange on the bed.
- **Clamp bars** flat, front face on the bed.

Assembly: drop the M3 nuts into the slots on the cage faces (rods and port locks) and start the set screws a couple of turns from the top and bottom faces. Slide the insert nuts into their channels from the cavity until they stop at the hex end. Mirror insert: lay the mirror face down in the frame on the pads, the felt strips on its top and bottom edges, the two bars over them; push the nuts into the bars from the back and drive the two screws from the front. Put the inserts in (mirror at the top, post at the bottom, or any other combination) and tighten their two screws.

When cutting first-surface glass, score from the glass side so the coating isn't damaged.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost rods, optics, QM30 adapters and the beam; body, mirror, mirror_cover, post, cover), `section` (through the ports, the ±X rods, the diagonal or the top insert nuts), `show_dims` |
| Standard | `standard` (30 mm) |
| Inserts | `top_insert` (assembly view: mirror, cover, post), `insert_fit` 0.4, `flange_t` 3, `flange_recess` 1, `plug_h` 3, `insert_screw_c` 22, `insert_nut_clearance` 0.2 |
| Ports (QM30) | `qm_bore_clearance` 0.4 (the value that fitted the owner's QM42 adapters) |
| Optic | `optic_shape`, `optic_w_set`, `optic_l_set` 35, `optic_d_set`, `optic_t` 1, `optic_fit` 0.4, `pad_t` 1, `pad_compression` 0.3, `front_pad_h` 0.3 |
| Rods | `rod_depth` 8, `rod_play` 0.2, `rod_v_angle` 100, `rod_wall` 1.5, `rod_nut_clearance` 0.2 |
| Body | `body_h` 52, `beam_d` 24, `corner_r` 3 |

The asserts check every wall between the rod bores, the rod set screws and their nuts, the port locks, the insert screws, the insert nut channels and the flange recess (`min_wall` 1.2), and to the cavity, the port bores, the side faces and the rounded edges; the console prints the thinnest ones. For the defaults: port lock nuts to the cavity 1.22, rod set screw to the flange recess 1.25, rod bores to the insert nuts 1.5, flange recess to the side faces 1.36. They also check that the mirror fits the cavity (0.42 to spare with the 35 mirror) and clears the bottom insert (1.0; the mirror can be up to about 31 tall).

Presets in `cage_cube.json`: rectangular mirror 35 × 30.

## Limits and to test

- **Body height:** 52, not 50 as first estimated: with 50 there is no stock set screw for the port locks (they need 10.8–11.5); 52 takes M3 × 12, flush, as on the mirror mount. The heights that work are 52–52.5 (M3 × 12) and 59–60.5 (M3 × 16).
- **Cavity Ø39.2:** a larger round opening (Ø42, a 38 mirror with the full Ø24 beam, room for a 1 in beamsplitter cube) needs a wider body, L 58. Not done for now.
- **Lower rod seats:** the V is the roof of the hole when printed (flanks 40° from horizontal). Fine at Ø6 on paper; check it with [`rod_seat_test`](../test_coupons/README.md) printed upside down, and check the grip of a lower rod on the first body.
- **Bottom flange recess:** printed on the bed side, its floor is a 1 mm high overhang (a 1 mm ledge around the cavity, the ears 4 mm). If it sags and the bottom insert does not sit flat, set `flange_recess` 0 (the plug still locates the inserts).
- **Fixed 45°:** the mirror takes its angle from the print (and from a 3 mm frame hanging from the plug). Measure the fold on the first print; the error doubles on the reflected beam.
- **QM30 bores:** `qm_bore_clearance` 0.4 was tested on a QM42 bore printed flat; here the bores are horizontal and printed on supports. Check the fit on the first print.
- Not printed yet.
