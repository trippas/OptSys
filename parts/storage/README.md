# Optics organizer

*Part of [OptSys](../../README.md).*

![Optics organizer: bins for posts, rods, post holders and screws side by side on the Gridfinity grid](../../docs/optics_organizer.png)

Desk bins to keep the hardware of an optics bench in order: **Ø10 posts**, **Ø6 rods** and **Ø25 post holders** stand upright in blind holes, and screws go in compartments. The bins follow the open **[Gridfinity](https://gridfinity.xyz/)** standard (42 mm grid, heights in 7 mm units), so they drop into Gridfinity baseplates and can be rearranged freely. Design note: [`docs/design/optics_organizer.md`](../../docs/design/optics_organizer.md).

## How it works

- **One content per bin** (`content`): `posts`, `rods`, `holders` or `screws`.
- **The size of the bin sets the quantity.** Choose `grid_x` × `grid_y` in grid units: the holes fill the bin at their pitch, keeping `wall_min` to the outside, and are centred on the bin. The console prints how many fit.
- **The height is automatic** (`height_u` = 0): it is the lowest multiple of 7 mm that keeps the holes above the base foot, which stays whole. Set `height_u` for a taller bin.
- **Posts:** the holes are 15 deep, with a Ø6.5 × 7 relief under each one for a stud or a set screw left in the post.
- **Rods:** the holes are 25 deep, so long rods stand without tipping.
- **Post holders:** one 20 deep hole per grid unit.
- **Screws:** `cells_x` × `cells_y` compartments with 1.2 walls. The floor rises in a round scoop along the front (−Y) wall of each compartment, so screws slide out under a finger.
- **Holes:** every hole has a 0.6 lead-in chamfer at the top.
- **No stacking lip**, because the items stick out of the top. **Magnet holes** are optional (`magnets`, off by default): Ø6.5 × 2.4, blind from the bottom, 4 per unit.

| Content | Hole | Pitch | Per grid unit | Default 2 × 2 bin | Auto height |
|---|---|---|---|---|---|
| `posts` | Ø10.4 × 15 + Ø6.5 × 7 relief | 13.5 | 3 × 3 | 36 posts | 28 (4 u) |
| `rods` | Ø6.4 × 25 | 10 | 4 × 4 | 64 rods | 35 (5 u) |
| `holders` | Ø25.8 × 20 | 42 | 1 | 4 holders | 28 (4 u) |
| `screws` | compartments | | | 3 × 2 compartments, 26 × 40 × 15 | 21 (3 u) |

## Printing

- **Material:** a single material, PLA or PETG.
- **Orientation:** printed as modelled, on its feet, without supports. The magnet holes, when on, are bridged at 2.4 mm.
- **Infill:** the bins with holes are solid blocks, so the slicer infill sets the weight. 15 % is plenty.
- **Test print:** print a 1 × 1 bin of each content first to check the fits. The clearance on the post and rod holes is 0.4 on the diameter (`hole_clearance`), the fit that works for the QM receptor bore. Post holders have 0.8 (`holder_clearance`).

## Hardware

None. Optional: 6 × 2 mm disc magnets, pressed or glued into the magnet holes.

## Customizer

Groups by use: **Output** (`part`: assembly with ghost items, or the bin), **Content**, **Grid**, then the hole sizes per content (**Posts**, **Rods**, **Post holders**), **Screws**, and **Holes** (clearances, `wall_min`, `lead_in`).

- The diameters are parameters (`post_d`, `rod_d`, `holder_d`), for other posts or rods.
- If a pitch leaves less than `wall_min` between holes, an assert asks for a larger pitch.
- If the holes reach into the foot, an assert asks for a taller bin.
