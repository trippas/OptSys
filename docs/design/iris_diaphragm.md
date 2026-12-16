# Design: adjustable iris diaphragm (`iris_diaphragm`)

**For the 30 mm cage this is superseded by [`iris_cage_plate.md`](iris_cage_plate.md)** (agreed 2026-12-16: 10 printed leaves, Ø18 → Ø1.5, lever, checked by `tools/iris_check.py`). What follows stays for the large and rectangular irises.

Status: **designed and implemented in an earlier session (2026-11-19) on a local branch `iris-diaphragm` that was never pushed: it was handed over as a patch + zip and is not in this repository.** Not printed. This note keeps what was decided, so the part can be rebuilt (or the patch applied) later. When it is picked up, apply the owner's preferences that came after it: captive nuts, not heat-set inserts; dimensions as `%` preview annotations; Customizer groups by use.

## What it was

- **Shapes:** `round` (N leaves) or `square` (two V leaves, like an enlarger's square iris). The owner also wants a **4-leaf rectangular** version (X and Y set independently, like a masking frame), not designed yet.
- **Mounts:** `cage` (30 / 60 / 100 mm standards), `round` and `flange`; post mount with a captive M4 nut.
- **`split`:** a large body printed in segments joined by dovetails, for irises bigger than the bed.
- Preset: "Durst Latico 240: Ø190, flange, 6 segments".
- Checked with `tools/iris_check.py` (coverage of the aperture by the leaves, pins, stacking) for every preset.

## To test on the printer

- Pin clearances.
- Light-tightness of printed 0.6 mm leaves against leaves cut from sheet.

## Durst Laborator 138 Latico condensers (for the large iris)

From a forum, **not measured by hand**: pairs 240/200 and 240/240 for 4 × 5; the lower glass of the 240 is 194 × 158 mm, the housing 212 × 190 × 52 mm. Still to design: how the iris clamps to the condenser housing.
