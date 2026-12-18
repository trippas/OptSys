# Design: cross clamp (`cross_clamp`)

Status: **agreed with the owner (2026-12-18), not implemented yet.**

A one-piece block that holds two rods or posts at 90° to each other, like Newport [M-MCA-1](https://www.newport.com/p/M-MCA-1) (right-angle post clamp for Ø8 posts, M4 clamping screws, tightened by hand). OptSys makes it with its own rod grip instead of split bores: each bore is a closed V seat and a screw through a captive nut pushes the rod or post into it. Typical uses: a Ø6 rod hung from a Ø10 post, two posts crossed, a rod crossing a rod. New family `parts/clamps/`.

## Agreed decisions (owner, 2026-12-18)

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

## Layout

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

## Print

Bore A vertical (its V lies in the print plane and comes out exact): put the larger diameter or the more critical seat in A. Bore B horizontal with its V apex sideways: the upper flank is 40° from vertical and prints without supports, the clearance arc above it bridges. Screw holes horizontal and round (lesson 7). No supports. PETG-CF.

## Output

- `part` = `assembly` (block, ghost rod / post in each bore, ghost screws and knobs) | `body`.
- `section` through both screws, to see the seats, the web and the nuts.
- Echo: both diameters, axis offset, block size, thumbscrew and flush set screw lengths (M4), nut walls.

## Open

- Nothing blocking. `rod_play` 0.15 was tested on Ø6 rods; check it on the Ø10 post in the first print.
