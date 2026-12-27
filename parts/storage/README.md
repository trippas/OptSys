# Optics organizer

*Part of [OptSys](../../README.md).*

![Optics organizer: bins for posts, rods, post holders and screws side by side on the Gridfinity grid](../../docs/optics_organizer.png)

Desk bins to keep the hardware of an optics bench in order: **Ø10 posts**, **Ø6 rods** and **Ø25 post holders** stand upright in blind holes, **cage plates** stand on edge in slots, and screws go in compartments. The bins follow the open **[Gridfinity](https://gridfinity.xyz/)** standard (42 mm grid, heights in 7 mm units), so they drop into Gridfinity baseplates and can be rearranged freely. Design note: [`docs/design/optics_organizer.md`](../../docs/design/optics_organizer.md).

## How it works

- **One content per bin** (`content`): `posts`, `rods`, `holders`, `plates` or `screws`.
- **The size of the bin sets the quantity.** Choose `grid_x` × `grid_y` in grid units: the holes fill the bin at their pitch, keeping `wall_min` to the outside, and are centred on the bin. The console prints how many fit.
- **The height is automatic** (`height_u` = 0): it is the lowest multiple of 7 mm that keeps the holes above the base foot, which stays whole. Set `height_u` for a taller bin.
- **Posts:** the holes are 15 deep, with a Ø6.5 × 7 relief under each one for a stud or a set screw left in the post.
- **Rods:** the holes are 25 deep, so long rods stand without tipping.
- **Post holders:** one 20 deep hole per grid unit.
- **Cage plates:** slots for 10 mm plates (`plate_t`), see [below](#cage-plates).
- **Screws:** `cells_x` × `cells_y` compartments with 1.2 walls. The floor rises in a round scoop along the front (−Y) wall of each compartment, so screws slide out under a finger.
- **Holes and slots:** they have a 0.6 lead-in chamfer at the top (less between slots with thin walls).
- **No stacking lip**, because the items stick out of the top. **Magnet holes** are optional (`magnets`, off by default): Ø6.5 × 2.4, blind from the bottom, 4 per unit.

| Content | Hole | Pitch | Per grid unit | Default 2 × 2 bin | Auto height |
|---|---|---|---|---|---|
| `posts` | Ø10.4 × 15 + Ø6.5 × 7 relief | 13.5 | 3 × 3 | 36 posts | 28 (4 u) |
| `rods` | Ø6.4 × 25 | 10 | 4 × 4 | 64 rods | 35 (5 u) |
| `holders` | Ø25.8 × 20 | 42 | 1 | 4 holders | 28 (4 u) |
| `screws` | compartments | | | 3 × 2 compartments, 26 × 40 × 15 | 21 (3 u) |

## Cage plates

![A 3 x 2 bin with lens, slit and iris plates of the 30 mm cage standing in its slots](../../docs/optics_organizer_plates.png)

`content = plates` (not printed yet): the plates stand on edge in 15 deep slots, one behind the other, and are taken out one at a time by their sides or top.

- Choose the cage standard (`plate_standard`) and the size of the bin. The slots spread evenly over it, in as many columns and rows as fit:

  | Standard | Slot | 2 × 2 units | 3 × 2 units |
  |---|---|---|---|
  | `16mm` | 33.5 × 10.5 | 12 | 18 |
  | `30mm` | 49.5 × 10.5 | 6 | 12 |
  | `50mm` | 68.5 × 10.5 | 6 | 6 |
  | `60mm` | 76.6 × 10.5 | 6 | 6 |
  | `70mm` | 88.5 × 10.5 | does not fit | 6 |
  | `100mm` | 105.5 × 10.5 | does not fit | 6 |

- **The post set screw can stay in the plate:** a relief under each slot takes the 4.8 mm that stand out.
- **Knobs go up:** the slit and iris plates fit assembled. Adapter plates go in the slots of their larger standard (50 to 60 and 60 to 70 are 16 thick: `plate_t = 16`).
- **XY plate with its knobs:** it is wider and thicker at the bottom. Its bin is `plate_standard = 60mm`, `plate_t = 14`.
- **Plates with an adapter or a lens standing out of a face:** what is lower than the slot (15) has to go into it, so add it to `plate_t` (13 for a 3 mm flange). What is higher only needs room to the next plate: raise `plate_gap` (2).
- **Other thicknesses** (alignment target 6): one bin per thickness, `plate_t`. The focus plate does not fit: its carrier and its screw stand out of both faces.

## Printing

- **Material:** a single material, PLA or PETG.
- **Orientation:** printed as modelled, on its feet, without supports. The magnet holes, when on, are bridged at 2.4 mm.
- **Infill:** the bins with holes are solid blocks, so the slicer infill sets the weight. 15 % is plenty.
- **Test print:** print a 1 × 1 bin of each content first to check the fits. The clearance on the post and rod holes is 0.4 on the diameter (`hole_clearance`), the fit that works for the QM receptor bore. Post holders have 0.8 (`holder_clearance`). For cage plates a 2 × 1 bin (3 slots) is enough; the slots have 0.5 on the thickness (`plate_clearance`).

## Hardware

None. Optional: 6 × 2 mm disc magnets, pressed or glued into the magnet holes.

## Customizer

Groups by use: **Output** (`part`: assembly with ghost items, or the bin), **Content**, **Grid**, then the hole sizes per content (**Posts**, **Rods**, **Post holders**), **Cage plates**, **Screws**, and **Holes and slots** (clearances, `wall_min`, `lead_in`).

- The diameters are parameters (`post_d`, `rod_d`, `holder_d`), for other posts or rods.
- If a pitch leaves less than `wall_min` between holes, an assert asks for a larger pitch.
- If the holes reach into the foot, an assert asks for a taller bin.
