# Design: cross clamp (`cross_clamp`)

Status: **redesigned with the owner (2026-12-22) as two halves joined by a half lap, implemented in `parts/clamps/cross_clamp.scad` (README `parts/clamps/README.md`), not printed yet.** It replaces the one-piece block with push screws of 2026-12-18, which was never printed (kept at the end, superseded).

Holds two rods or posts at 90° to each other, their axes crossed without touching, in the shape of the usual aluminium cross clamps: split bores, each closed by a screw beyond it. Typical uses: a Ø6 rod hung from a Ø10 post, two posts crossed.

## Agreed decisions (owner, 2026-12-22)

- **Split clamps instead of push screws:** more grip, and no screw tip marking the post.
- **Two halves, each printed with its bore vertical.** In one piece, one of the two jaws would bend across the layers and break, and its bore would print horizontal and less exact.
- **V seat kept** (`rod_v_angle` 100, `rod_play()`), toward the center: the jaws push the rod into it.
- **Half lap with two screws**, no glue. The flat lap faces, pressed together, set the 90°, not the play of the screws. A single screw along the block was discarded: its head would sit inside a bore, with no way to put it there.
- **As small as two lap screws allow: M3 everywhere** (the first mock-up, with M4 clamp screws, was 48 long and 20 x 20; the owner asked for a smaller one).
- **Replaces the one-piece version**; no option to choose.
- **One square section for both halves** (owner, 2026-12-22, seeing the first version assembled): each half was as wide as its own bore asked, over a fixed 17, so a Ø10 pair was 19 x 17 against 17 x 19 and left a step on every side. Now both take the side of the larger bore. The price: a half depends on both bores, so any half A no longer fits any half B without a step.
- Bore diameters from the same dropdowns: `rod4`, `rod6`, `rod8`, `post10`, `post12_7`; default Ø10 post x Ø6 rod.

## Geometry

- Section: square, 17 x 17 up to Ø8, 19 x 19 for Ø10, 22 x 22 for Ø12.7 (the larger of the two bores).
- Half lap: the whole section, 8 long, M3 screws 8.5 apart, 0.2 of gap at both ends so only the lap faces touch. Heads flush in half B, nuts in hexagonal pockets of half A (a corner up).
- The lap screws are in the same place for every section, so halves of different sections still join, with a step.
- Clamp screw: 1 mm between its hole and the bore, head flush, nut in a V slot (`captive_nut_slot_v`) open on the top face as printed, 0.7 from the bore.
- Default: 42.3 long, axes 20.25 apart, section 19 x 19; clamp screws M3 x 12, lap screws M3 x 14.
- Thin walls accepted for the small size, none of them carries the screw load: lap head pockets 0.8 from the lap end and 1.25 from the sides (at 17 x 17), lap nut pockets 1.0, clamp head pockets 1.2 from the end face.

## Jaw stiffness (3D finite elements, 2026-12-22)

0.5 mm voxels, E = 3500 MPa assumed for PETG-CF, the lap held fixed. "Close" is the screw force that takes up the 0.15 of play; the stress is at 500 N of screw force. An estimate to choose the walls, not a test. The table is for each bore in its own smallest half, 17 long.

| Bore | Half A: close / stress | Half B: close / stress |
|---|---|---|
| Ø4 | 87 N / 57 MPa | 400 N / 45 MPa |
| Ø6 | 43 N / 44 MPa | 216 N / 39 MPa |
| Ø8 | 27 N / 45 MPa | 121 N / 50 MPa |
| Ø10 | 19 N / 52 MPa | 99 N / 54 MPa |
| Ø12.7 | 11 N / 59 MPa | 87 N / 61 MPa |

- **`jaw_t` 4.4:** a Ø10 half A only 17 wide (3.4 beside the bore) reaches 83 MPa, over the strength of the material. So the side is 19 for Ø10 and 22 for Ø12.7; up to Ø8 the lap screws set it (17).
- **Half A** closes easily: its lap is behind one jaw only and the other one hinges on the web.
- **Half B** has the lap behind both jaws, over half of their height. A **relief slit** 4 deep runs into it between the two screws, only at the height of the lap. Over the whole height it would cut the jaws apart above the lap, and they would close three times more at one end of the bore than at the other (found in review); as it is, 1.2 to 1.7 times.
- **A small bore in a larger section has thicker, stiffer jaws.** A second model (same assumptions; it gives 202, 92 and 17 N where the table has 216, 99 and 19) of the square section:

  | Half, bore | Section | Close |
  |---|---|---|
  | B, Ø6 | 17 → 19 → 22 | 202 → 277 → 409 N |
  | B, Ø4 | 19 | 477 N |
  | B, Ø10 | 19 | 98 N |
  | B, Ø12.7 | 22 | 91 N |
  | A, Ø10 | 19 | 19 N |
  | A, Ø6 | 22 | 60 N |

  The default (Ø6 in B, 19 x 19) stays acceptable. With a Ø12.7 post, a Ø6 rod goes better in half A.
- **A Ø4 rod goes in half A**: in half B most of the screw force would go into closing the jaws (the console says so).

## To check in the first print

- That the jaws close on the rod, evenly along it in half B, and hold it with an M3 tightened by hand with a short key; tighten gradually, the Ø10 and Ø12.7 jaws are the most loaded.
- That the lap does not slip or turn under load.
- `rod_play()` 0.25 on the Ø10 post (0.15 until 2026-12-26, 0.2 until 2026-12-27, when `jaw_t` went from 4.4 to 4.3 to keep the section at 19; chosen on Ø6 rods).

## Superseded: one-piece block (2026-12-18)

A one-piece block that holds two rods or posts at 90° to each other, like Newport [M-MCA-1](https://www.newport.com/p/M-MCA-1) (right-angle post clamp for Ø8 posts, M4 clamping screws, tightened by hand). OptSys makes it with its own rod grip instead of split bores: each bore is a closed V seat and a screw through a captive nut pushes the rod or post into it. Typical uses: a Ø6 rod hung from a Ø10 post, two posts crossed, a rod crossing a rod. New family `parts/clamps/`.

### Agreed decisions (owner, 2026-12-18)

- **Two through bores at 90°, crossed without touching** (axes offset along their common perpendicular, as on the Newport part).
- **Diameter of each bore chosen from a dropdown**, as the standards of the cage adapter plate: `bore_a` and `bore_b`, keys non-numeric:

  | Key | Diameter | What |
  |---|---|---|
  | `rod4` | 4 | rods of the 16 mm cage |
  | `rod6` | 6 | rods of the 30 / 50 / 60 / 70 mm cages |
  | `rod8` | 8 | rods of the 100 mm cage |
  | `post10` | 10 | the owner's posts |
  | `post12_7` | 12.7 | metric posts (`OPTSYS_POST_D`) |

  Default `bore_a` = `post10`, `bore_b` = `rod6` (a rod hung from a post). Diameters come from `lib/standards.scad` (rods from `OPTSYS_CAGES`, posts from `OPTSYS_POST_D`); the Ø10 post is added there if it is not yet a constant.
- **V seat only** (`rod_v_angle` 100), closed (`rod_seat_v_closed2d`), on both bores, posts included.
- **`rod_play` 0.15** (owner, 2026-12-18: 0.1 jams, 0.15 works better; the value the cage cube moved to). The same value for every bore diameter.
- **M4 thumbscrew + captive M4 nut** on both bores (the owner's preferred size, as on the OPM32), with the printed knob of `parts/thumbscrews`. A flush M4 set screw fits the same hole for whoever prefers a hex key: the part echoes both lengths, no option.

### Layout

- Bore A along Z, bore B along X, their axes offset along Y.
- **Both screws along Y, from opposite faces, pushing toward a common central web:** screw A enters from the −Y face and pushes rod A toward +Y; screw B enters from the +Y face and pushes rod B toward −Y. Both V apexes point into the web, so both seats are cut in the same solid wall and the 90° is set by one piece of material, and both knobs stand clear of both rods.
- Axis offset = V depth A + `web` (2) + V depth B, V depth = r / sin(50°) + play / 2. Outer side of each bore: rod + play / 2 + `rod_gap` + nut + clearance + `nut_wall` (1.2).
- **Nuts fully enclosed** (owner rule, 2026-12-18): `rod_gap` ≥ `sliver` + `rod_play` / 2 (0.6 + 0.075), so a solid wall stays between each nut and its bore. Nut slots open on the top face (as printed), the nut dropped in from there.
- Grip length (bore A along Z = block height, bore B along X = block length): `clamp_len`, 0 = automatic, at least 16 and enough for the larger bore and the nut slot with `min_wall` (2) around them.
- Chamfered edges and bore ends (`edge_chamfer`, the bores 0.5 at 45°).

Rough block sizes with these values (Y across × 16 × 16 when automatic):

| A × B | Axis offset | Y |
|---|---|---|
| post10 × rod6 | 12.6 | 31.3 |
| post10 × post10 | 15.2 | 35.9 |
| rod6 × rod6 | 10.0 | 26.7 |
| post12_7 × rod6 | 14.4 | 34.4 |
| rod8 × rod6 | 11.3 | 29.0 |

### Print

Bore A vertical (its V lies in the print plane and comes out exact): put the larger diameter or the more critical seat in A. Bore B horizontal with its V apex sideways: the upper flank is 40° from vertical and prints without supports, the clearance arc above it bridges. Screw holes horizontal and round (lesson 7). No supports. PETG-CF.

### Output

- `part` = `assembly` (block, ghost rod / post in each bore, ghost screws and knobs) | `body`.
- `section` through both screws, to see the seats, the web and the nuts.
- Echo: both diameters, axis offset, block size, thumbscrew and flush set screw lengths (M4), nut walls.

### Open

- Nothing blocking. `rod_play` 0.15 was tested on Ø6 rods; check it on the Ø10 post in the first print.

### Found while implementing (2026-12-18)

- **The web lies between the two hole circles, not between the V apexes.** The closed V seat is the V inside the hole circle (`rod_seat_v_closed2d`): toward the apex it reaches only the hole radius (d / 2 + `rod_play` / 2), since the apex itself is outside the circle. So the axis offset is hole radius A + `web` + hole radius B, smaller than in the table above: **10.15** for post10 × rod6 (block 16 × 28.6 × 16), 12.15 for post10 × post10 (32.6), 8.15 for rod6 × rod6 (24.6), 11.5 for post12_7 × rod6 (17 × 31.3 × 17: the Ø12.7 bore needs 17), 9.15 for rod8 × rod6 (26.6). All 25 pairs compile. (Block widths below with `nut_wall` 2, see the next points: 30.2 for post10 × rod6.)
- `lib/standards.scad` has a new `OPTSYS_POSTS` table with `post_d("post10")` = 10 and `post_d("post12_7")` = `OPTSYS_POST_D`.
- Nuts: M4 slots open on the top face, flats toward ±Z (`captive_nut_slot_flat`), `rod_gap` = 0.6 + `rod_play` / 2, so 0.6 of wall to the bore; `rod_nut_clearance` 0.2 (the plates' value for slots open on the top face).
- **`nut_wall` 2, not 1.2** (review): the wall between each nut and the face carries the thumbscrew load, a Ø16 knob on M4 rather than an M3 set screw turned with a key (the plates' 1.2); the OPM32 M4 knob nut has 3.5. The block grows 1.6 across (30.2 for post10 × rod6). It stays a parameter.
- **Bore B: 0.2 more clearance above and below the rod** (hidden `b_z_play` 0.4 diametral; review). With the closed V circle alone (`rod_play` / 2 = 0.075 radial), the horizontal hole sliced at 0.16 leaves ~0.04 at the floor and the bridged roof, and any droop of the arc would jam the rod. The circle is stretched along Z and clipped by the same V: the rod is located by the two flanks and the screw, so its position does not change. Bore A (vertical) keeps the tested 0.15.
- Bore A's top chamfer is limited to keep 0.4 of the wall to nut slot A (0.2 instead of 0.5).
- Screws: flush **M4 × 6** set screws for every pair; thumbscrew shank at least **6.6** past the face (to the rod + 0.5).
