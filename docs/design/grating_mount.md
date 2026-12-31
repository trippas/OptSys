# Design: grating mount (`grating_mount`)

Status: **agreed with the owner in chat and implemented in `parts/spectrometer/grating_mount.scad` (README `parts/spectrometer/grating_mount.md`) (2026-12-28).** Its dimensions come from photos: measure the grating before printing.

Print result (owner, 2026-12-31): printed, with the rest of the spectrometer. How it works is not reported yet.

Holds the owner's reflection grating on the seat of the [spectrometer case](spectrometer_case.md), which stays as it was.

## The grating

It is glued on a black metal L: the grating on the upright, and a round stem under the foot. The owner gives the stem as 4.2. The rest is measured on two photos over a cutting mat, ± 0.5:

| | |
|---|---|
| Stem, halfway | about 3.9; its free end looks flared to about 4.2 |
| Stem length, from the underside of the foot | 23.5 |
| Underside of the foot to the middle of the grating | 13.5 |
| Foot | 17.6 wide, 2.65 thick, 19.6 in front of the stem and 7.7 behind it |
| Face of the grating | 0.7 behind the stem axis |
| Upright | 27.4 high from the underside of the foot |

## Agreed decisions (owner, 2026-12-28)

- **On the Ø40 seat of the case**, without changing the base: two M4 screws from below in its arc slots.
- **The foot rests on the column:** its height sets that of the grating. No height adjustment.
- **The grating is turned by hand and locked.** Rejected: a fine screw as on the rotation stage. With the arms fixed, 1° of the grating moves the spectrum 52 nm, 3.4 mm on the sensor, which sees about 350 nm: being 0.3° off does no harm.
- **The clamp of the cross clamp** (`jaw_clamp_cut`): V seat, M3 cap screw, captive nut.

## Geometry

Heights over the underside of the disc, which is 7.84 over the table:

| Feature | Rule | Default |
|---|---|---|
| Column | axis of the case (44.4) - seat - `grating_h`, down to a whole layer | 23.04 high, 14.5 x 21.75; middle of the grating 44.38 over the table |
| Bore | `stem_d` with `rod_play()`, open at the bottom | the stem goes 0.5 into the pivot hole of the base, so **no screw there**. It has 0.15 of room around it and the disc 0.2 in its seat: tighten the M4 screws with the grating already down |
| Clamp screw | behind the grating, halfway up the column, head at the camera side | M3 x 10 |
| Disc | `disc_d` x `disc_h`, 0.2 clear in the seat | Ø40 x 8 |
| M4 nuts | corner first from the edge of the disc, on a floor of 3.04; blind roof 0.4 over the tips of the screws | M4 x 10: 3.52 of base, the tip 0.29 past the nut |

- **One free jaw.** With both jaws in one body with the disc, they could not close in its 8 mm. So the jaw at the slit side is separated from the disc by a gap of 1, and the other one is part of it.
- **Relief slit** 8 long in front of the bore, which leaves a web of 2.4 (`web_t`) between the jaws. The disc does not touch the web.
- `stem_d` is the thickest part of the stem, because it has to go in. The clamp also closes on 3.9.

2D finite elements (plane stress, 0.4 mm, E = 2000 MPa assumed, no contact with the stem). An estimate, not a test:

| Web | Force to close 0.25 (stem of 4.2) | To close 0.55 (stem of 3.9) | Stress, 3.9 |
|---|---|---|---|
| 2.4 | 17 N | 37 N | 26 MPa |
| 3.2 | 30 N | 67 N | 31 MPa |
| 4.0 | 46 N | 101 N | 34 MPa |

## Print

As it stands, disc on the bed, bore vertical, no supports: the jaw bends within the layers. The roofs of the nut slots are blind, so they need no bridging layers.

## Checked in CAD

With the base and the lid of `spectrometer_case.scad`, the mount turned -10, 0 and 10° in its seat: no overlap between mount, grating, base, lid, screws and M4 nuts, and a straight hex key reaches the clamp screw over the rim. The same check with the mount moved on purpose does find the overlaps.

## To test

- Measure the stem (halfway and at its end), its length and `grating_h`. If only the end is thick, file it and set `stem_d` to the rest.
- That the clamp holds the grating without turning it while the screw is tightened.
- That the foot rests flat on the column: a bead of glue or solder around the stem would lift it.
