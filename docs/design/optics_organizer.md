# Design: optics organizer (`parts/storage/optics_organizer.scad`)

Status: **agreed with the owner (2026-12-12), implemented in `parts/storage/optics_organizer.scad`, printed and working (2026-12-15).**

**Print result (owner, 2026-12-15): several bins printed, they work very well.**

The owner uses many **Ø10 posts**, **Ø6 rods** and **Ø25 aluminium post holders** (about 50 mm tall), plus M3 set screws, M4 and M6 screws and set screws. This part is a set of small desk bins to keep them in order: each bin holds one kind of item, standing upright in blind holes (posts, rods, post holders) or loose in compartments (screws). The bins follow the **Gridfinity** grid, so they can be moved, rearranged and set in the owner's Gridfinity baseplates.

## Agreed decisions

- **Gridfinity bins**, one part with a `content` dropdown: `posts` | `rods` | `holders` | `screws`. Size in grid units (`grid_x` × `grid_y`, 42 mm pitch) and height in 7 mm units (`height_u`; 0 = the lowest height that fits the holes).
- **Quantities are set by the size of the bin:** the holes fill the bin at a fixed pitch and the echo prints how many fit.
- **One content per bin** (no mixed bins).
- **For the owner's Gridfinity baseplates:** no baseplate part.
- **No stacking lip:** the items stick out of the top, so bins are not stacked.
- **Magnets off by default** (`magnets`), in blind holes from the bottom.
- **Blind holes, no labels** (nothing engraved, as in every OptSys part).
- **Posts:** 0.4 mm diametral clearance (the fit that worked for the QM bore), 15 mm deep, with a Ø6.5 relief under the hole for a stud or set screw left in the post. Posts from about 20 to 100 mm long.
- **Rods:** 0.4 mm clearance, **25 mm deep** so long rods stand without tipping.
- **Post holders:** Ø25 + 0.8 clearance, 20 mm deep, one per grid unit.
- **Screws:** a grid of open compartments (`cells_x` × `cells_y`) with a rounded floor along the front so screws can be scooped out with a finger.
- **Single material, PLA or PETG, printed upright on its base without supports**, at 0.16 mm layers.

## Gridfinity interface (fixed, from the open Gridfinity spec)

| Feature | Value |
|---|---|
| Grid pitch | 42 |
| Bin outside | 42 × n − 0.5, corner radius 3.75 |
| Height unit | 7 (bin height = 7 × `height_u`, base included) |
| Base foot (per unit, bottom up) | 0.8 at 45°, 1.8 vertical, 2.15 at 45° (4.75 total); foot bottom 35.6, r 0.8 |
| Magnets (`magnets`, off) | Ø6.5 × 2.4 blind holes from the bottom, 4 per unit at ±13 |

These numbers are in `lib/standards.scad` (`gridfinity_*` functions) and the bin base in `lib/gridfinity.scad`, for other storage parts.

## Geometry (defaults)

| Content | Hole | Pitch | Per 1 × 1 unit | In the default 2 × 2 bin | Auto height |
|---|---|---|---|---|---|
| posts | Ø10.4 × 15 + Ø6.5 × 7 relief | 13.5 | 3 × 3 = 9 | 36 | 4 u (28) |
| rods | Ø6.4 × 25 | 10 | 4 × 4 = 16 | 64 | 5 u (35) |
| holders | Ø25.8 × 20 | 42 | 1 | 4 | 4 u (28) |
| screws | compartments, 1.2 walls, front scoop r 6 | | | 3 × 2 cells | 3 u (21) |

Hole pitch is a parameter per content. The holes are centred on the whole bin, not per unit. `assert()`s check walls ≥ `wall_min` (1.2) between holes, to the outside (straight sides and rounded corners) and under the holes, above the base foot (z ≥ 4.75 + 1.2): the foot stays whole, and when the magnets are on, the holes also stay above the magnet holes. The screw compartments have 2.55 corner radii (3.75 − `wall_min`), so the outside corners keep `wall_min` too. 0.6 mm lead-in chamfer on every hole.

## Output and echo

- `part = bin` (the printable part) and `assembly` (the bin with ghost items in the holes, `%`).
- Echo: content, grid size, height, number of holes (or compartments), hole Ø and depth.
- `show_dims`: bin size, hole Ø and depth.

## Customizer

Output → Content (`content`) → Grid (`grid_x`, `grid_y`, `height_u`, `magnets`) → Posts, Rods, Post holders (diameter, depth, pitch; `holder_clearance`) → Screws (`cells_x`, `cells_y`, `scoop_r`) → Holes (`hole_clearance`, `wall_min`, `lead_in`) → Quality.

## To test

The post, rod and holder clearances (a 1 × 1 bin of each first), and the fit of the base in the owner's baseplates.
