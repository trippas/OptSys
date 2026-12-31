# Design: drop-in cage baffle (`cage_baffle`)

Status: **asked for by the owner (2026-12-27), implemented in `parts/cage_plates/cage_baffle.scad` (README `parts/cage_plates/cage_baffle.md`).**

Print result (owner, 2026-12-31): printed, with the rest of the spectrometer. How it works is not reported yet.

The first baffles of the [spectrometer case](spectrometer_case.md) were loose sheets standing in grooves of its base, held by ribs of the lid. The owner asked for baffles made for the cage itself, as a drop-in. So this is a part of the cage system, useful in any cage, and the case has no grooves.

## Design

- **The seat of the [alignment target](alignment_target.md)**, printed and working: V roofs over two adjacent rods, lips under them, an outer jaw behind a relief slot. Same values and same 6 mm of thickness, so the same snap. It goes on and off an assembled cage, anywhere along the rods.
- **Bar 6 thick, panel 2.4:** only the seats need the thickness. The panel is thin and hangs between the rods, 0.5 clear of them, down to the level of the bottom of the cage plates.
- **Opening:** round ends, `open_w` × `open_h`. A sharp edge of 4 layers on the front face, then a 45° bevel, so the wall of the hole does not send light along the axis. The front face goes toward the light.
- **30, 50, 60 and 70 mm:** the seat is only proven on Ø6 rods. 16 mm (Ø4) and 100 mm (Ø8) stop with a message.
- **Width: rod spacing + 14**, as the plates with closed rod seats (64 on 50 mm). At 63 the wall between the seat and the relief slot is only 0.4.

| | 30 mm | 50 mm | 60 mm | 70 mm |
|---|---|---|---|---|
| Outline | 44 × 48.5 | 64 × 68.5 | 74 × 78.5 | 84 × 88.5 |
| Panel | 23 wide | 43 | 53 | 63 |
| Above the axis | 27 | 37 | 42 | 47 |

The default opening, 9 × 15.5, is that of the slit arm of the spectrometer: 10 mm slit, f/8.

## Checked in CAD

- On 30 mm, the seats are the same solid as those of the alignment target.
- It clears the four rods, apart from the grip of the jaws.

## To test

- The snap on 50 mm: the seat is the tested one, but the bar between the rods is longer.
- Whether the thin panel prints flat.

## Limits

It covers the space between the rods, not the outside of them: light can still go around it, between the rods and a cover or a case.
