# Design: optics organizer (`parts/storage/optics_organizer.scad`)

Status: **agreed with the owner (2026-12-12), implemented in `parts/storage/optics_organizer.scad`.** Cage plates (`content = plates`): asked for by the owner and implemented 2026-12-27, **not printed yet**; the values below are proposals until the first print.

Print result (owner, 2026-12-15): works.

**Print result (owner, 2026-12-15): several bins printed, they work very well.**

The owner uses many **Ø10 posts**, **Ø6 rods** and **Ø25 aluminium post holders** (about 50 mm tall), plus M3 set screws, M4 and M6 screws and set screws. This part is a set of small desk bins to keep them in order: each bin holds one kind of item, standing upright in blind holes (posts, rods, post holders) or loose in compartments (screws). The bins follow the **Gridfinity** grid, so they can be moved, rearranged and set in the owner's Gridfinity baseplates.

## Agreed decisions

- **Gridfinity bins**, one part with a `content` dropdown: `posts` | `rods` | `holders` | `plates` | `screws`. Size in grid units (`grid_x` × `grid_y`, 42 mm pitch) and height in 7 mm units (`height_u`; 0 = the lowest height that fits the holes).
- **Quantities are set by the size of the bin:** the holes fill the bin at a fixed pitch and the echo prints how many fit.
- **One content per bin** (no mixed bins).
- **For the owner's Gridfinity baseplates:** no baseplate part.
- **No stacking lip:** the items stick out of the top, so bins are not stacked.
- **Magnets off by default** (`magnets`), in blind holes from the bottom.
- **Blind holes, no labels** (nothing engraved, as in every OptSys part).
- **Posts:** 0.4 mm diametral clearance (the fit that worked for the QM bore), 15 mm deep, with a Ø6.5 relief under the hole for a stud or set screw left in the post. Posts from about 20 to 100 mm long.
- **Rods:** 0.4 mm clearance, **25 mm deep** so long rods stand without tipping.
- **Post holders:** Ø25 + 0.8 clearance, 20 mm deep, one per grid unit.
- **Cage plates** (2026-12-27): see [below](#cage-plates-content--plates).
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

## Cage plates (`content = plates`)

The owner asked for a Gridfinity way to store the cage plates, mostly the 10 mm thick ones (2026-12-27). It is one more content of this part, not a new part: grid, height, magnets, checks and printing are the same.

- **Standing on edge in slots, across X, one behind the other along Y**, like cards in a file: each plate is seen and taken out alone. Lying flat they would have to be stacked. A 44 plate does not fit in one unit (41.5), so standing them is also what uses the grid best: 12 plates of 30 mm in 3 × 2 units.
- **The slots spread evenly over the bin**, not at a fixed pitch: as many columns (`wall_min` between them) and rows (`plate_gap`, 2, between them) as fit, with equal walls between slots and to the outside. The room left goes to the walls, where the fingers need it.
- **Slot:** `plate_t` 10 + `plate_clearance` 0.5, 15 deep (`plate_depth`). The length is the nominal plate width + `plate_play` 5.5, one rule for every standard. It also takes the wider plates: 46 with the rod screws at 45°, and the adapter plates in the slots of their larger standard (75.1 in 76.6 for the 30 to 60; the 50 to 60 and the 60 to 70 are 16 thick and need `plate_t = 16`).
- **Relief for the post set screw** (`plate_relief_depth` 6, 6.5 wide): the M4 × 10 stays locked in the plate and stands 4.8 out of its base. The relief is `plate_play` longer than wide, so the stud never touches it. In slots wider than 10.5 it widens too (slot − 4), for a 10 mm plate that sits to one side.
- **Knobs up:** the slit plate (its knob stands 1.8 past the back face, `plate_gap` clears it) and the iris plate fit assembled, 30 mm bin with the default values.
- **XY plate with its knobs:** 74.6 wide and 14 thick at the height of the slot, so it does not fit the 30 mm slots. Its bin is `plate_standard = 60mm`, `plate_t = 14`: 4 in 2 × 2 units.
- **Things standing out of a face:** below the top of the slot they go into it, so they count in `plate_t` (13 with a 3 mm adapter flange); above it they only need `plate_gap`.
- **Plates of another thickness** (alignment target 6) take their own bin, `plate_t`: one thickness per bin. The focus plate is left out: its carrier and its screw stand out of both faces.

| Standard | Slot | 2 × 2 units | 3 × 2 units |
|---|---|---|---|
| `16mm` | 33.5 × 10.5 | 12 (2 × 6) | 18 (3 × 6) |
| `30mm` | 49.5 × 10.5 | 6 | **12 (2 × 6)** |
| `50mm` | 68.5 × 10.5 | 6 | 6 |
| `60mm` | 76.6 × 10.5 | 6 | 6 |
| `70mm` | 88.5 × 10.5 | does not fit | 6 |
| `100mm` | 105.5 × 10.5 | does not fit | 6 |

Height 4 u (28) in all of them. A plate leans by the clearance over the depth: 1.5 at the top of a 30 mm plate, 3.3 at 100 mm (echoed).

Checked with the exported plates (2026-12-27): lens, slit and iris plate, assembled and with the stud, pushed to both ends of their play in the slot: no intersection with the bin.

## Output and echo

- `part = bin` (the printable part) and `assembly` (the bin with ghost items in the holes, `%`).
- Echo: content, grid size, height, number of holes (or compartments), hole Ø and depth.
- `show_dims`: bin size, hole Ø and depth.

## Customizer

Output → Content (`content`) → Grid (`grid_x`, `grid_y`, `height_u`, `magnets`) → Posts, Rods, Post holders (diameter, depth, pitch; `holder_clearance`) → Cage plates (`plate_*`) → Screws (`cells_x`, `cells_y`, `scoop_r`) → Holes and slots (`hole_clearance`, `wall_min`, `lead_in`) → Quality.

## To test

The post, rod and holder clearances (a 1 × 1 bin of each first), and the fit of the base in the owner's baseplates. For the cage plates, a 2 × 1 bin (3 slots): `plate_clearance` 0.5, and whether 15 deep holds the plates and leaves enough to grip.
