# Design: filter cradle (`filter_cradle`)

Status: **agreed with the owner (2026-12-30), implemented in `parts/spectrometer/filter_cradle.scad` (README `parts/spectrometer/README.md`).**

Holds a filter in the collimated beam of the [lamp source](lamp_carriage.md), before the lens that
focuses into the slit, to measure it at 0 and 45 degrees. Many filters are measured in a row, cut
to many sizes, so it must be repeatable and need no adjustment. It does not replace the
[slot filter holder](filter_holder_slot.md), which mounts a filter for good.

## Agreed decisions (owner, 2026-12-30)

- **The filter rests by its own weight**, no screws, springs or ribs. Glass 0.5 to 2.5 mm (up to 3
  fits): the reference face is always at the same place.
- **Filters from 20 x 20 to 100 x 100.** So this stretch of the cage has **no upper rods**.
- **Two printed pieces, screwed together:** the plate square to the axis prints flat with its back
  face on the bed, so the face the filter rests on is flat.

## Geometry

- **"0 deg" station, really 5 deg** (`lean0`): vertical glass has no weight on its face. At 614 nm
  it moves an edge about 0.6 nm, under the line width of the spectrometer (0.8 to 1.1 nm).
- **Ledge floor sloping down to the face**, so the lower edge slides into the corner.
- **45 deg station:** a ramp with a ledge square to it. The reflection leaves upward. The ramp
  reaches past the centre of a 100 mm filter, or it would tip over its end.
- **Rest on the rods** (owner, 2026-12-31): a notch over each lower rod, no hardware. Two 45 deg
  flanks rest on the rod (no supports needed in print) and two vertical sides hold it, with
  `rod_play()`: a snug fit, not a press. It lifts off from above and can slide along the rods; the
  position along a collimated beam does not matter. The foot with the notches is 60 wide, the body 48.
- **Under the cage** (owner, 2026-12-31): the top is at 30, below the 31.5 of a cage plate. A
  100 x 100 filter then has its centre 3.7 inside the end of the 45 deg ramp.
- **Beam Ø10** (iris). Windows 14 wide, round bottom around the axis (owner,
  2026-12-31, a better finish), open on top: fingers reach a small filter and nothing bridges in print. To fill the spectrometer at f/8 the focusing lens is about 80 mm.
- **Joint:** 2x M3 x 8 from the filter side, heads sunk below the ledge; nuts dropped into the base
  from above, corner first. The joint face of the base sets the lean.

## Use

- Take the reference with the cradle in place and empty.
- Coated face toward the lamp: it then touches the plastic only at its lower edge.
- On a large filter the beam crosses about 10 mm above its lower edge. Turn the glass to measure
  another side.
- It takes about 57 mm of the lower rods.

## To test

- A 0.5 mm glass slides down into the corner of both stations.
- A 100 x 100 filter stays put at both stations.
- The notches slide onto the rods snugly and the cradle does not rock.
- Repeatability: the same filter measured, removed and measured again.
