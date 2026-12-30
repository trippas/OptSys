# Design: Ø25 cylinder mount for the small lens plate (`lens_cage_plate_small`, `optic = cylinder`)

Status: **agreed with the owner (2026-12-12), implemented in `parts/cage_plates/lens_cage_plate_small.scad` (`optic = cylinder`).** A variant of [`lens_cage_plate_small`](lens_cage_plate_small.md), not a new part.

Print result (owner, 2026-12-15): works.

**Print result (owner, 2026-12-15): printed in PETG-CF for Ø20 and Ø25 cylinders; works.**

The owner has several LEDs mounted on the ends of **Ø25 aluminium bars** used as heatsinks. This option replaces the lens seat and retaining ring of the 30 mm plate with a **through bore for the bar, with compliant pads** that let it slide in by hand and hold it by friction. It works with both `lower_rods` options (with `snap`, an LED drops into a cage that has only its two lower rods).

## Agreed decisions

- **New option `optic` = `lens` (default, the plate as it is) | `cylinder`.** With `lens` the CSG of every existing preset must not change.
- **30 mm only** (a Ø25 bore does not fit the 28 mm plate): assert.
- **Through bore, no stop:** the bar slides to any depth (LED position along the axis) and is held by friction. 45° lead-in chamfers on both faces.
- **Grip: 3 flexure pads at 120°**, not crush ribs (those deform plastically and loosen after a few insertions). Pads centred at 90°, 210° and 330°: the bottom (post nut) stays solid.
- **Each pad is a curved cantilever:** an arc relief slot behind it, round at the pad's root and **open into the bore at its free tip** (a J slot). A short **contact land** near the tip stands `cyl_grip` inside the bar's surface.
  - Found in review, before printing: a pad fixed at both ends is an arch. It has to stretch to open, so it is about 7× stiffer than the straight-beam estimate (2D frame FE: ~560 N/mm and 110 N per pad at 70° × 1.0, 2.2 % strain). It would have been a press fit, not a hand fit, and its fall-back grip (0.025 mm) is below what FDM can hold.
- **Diameter is a parameter, `cyl_d` = 25.0;** the owner measures the bars later.
- **PETG or PETG-CF, not PLA:** the heatsink gets warm, and PLA softens around 60 °C and would lose the grip.

## Geometry (defaults)

| Feature | Rule | Default |
|---|---|---|
| Bore | Ø `cyl_d` + `cyl_clearance` (away from the lands) | Ø25.4 |
| Pad | curved cantilever `pad_t` thick behind the bore, `pad_arc` from root to free tip | 2.0, 60° |
| Relief slot | 1.0 wide arc behind the pad, round at the root, open into the bore at the tip | r 14.7 … 15.7 |
| Contact land | 3 mm long, 0.5 from the pad's free tip, at r = `cyl_d`/2 − `cyl_grip` | r 12.0 (0.5 radial grip) |
| Lead-in | 45° cone on both faces, from r bore + 0.5 at the face down past the lands | 1.2 deep |
| Plate | thickness 10 (`plate_t_set` for a longer guide: the bar can tilt ~2° in a 10 mm bore) | |

Estimate (2D frame FE of the curved cantilever, axial stiffness included, E ≈ 2 GPa, b = 10, radial load at the land's centre): **~25 N/mm per pad → ~12 N at 0.5 grip, ~1.0 % strain**; axial hold μ·3·12 ≈ **~11 N** (μ ≈ 0.3). A ±0.1 mm print error changes the force by about ±2.5 N. Other combinations from the same model: 50° × 1.8 → 34 N/mm; 60° × 1.5 → 11 N/mm; 70° × 2.0 → 16 N/mm.

Walls (30 mm, 0°): the generic wall checks of the plate use the relief slot radius (15.7) at every angle, in place of the ring thread: 2.4 to the rod holes, 6.0 to the upper nut slots (2.6 at 45°), 1.1 to the post nut (conservative: no pad at the bottom).

## Output and echo

- `part = ring` is meaningless with `cylinder`: assert. Assembly: plate + ghost bar (`%`).
- Echo: bore, pads, contact diameter and grip; walls. `show_dims`: Ø bore and a note line.

## Customizer

New group **Optic** after Standard: `optic`. New group **Cylinder (optic = cylinder)** after "Lens and retaining ring": `cyl_d` 25, `cyl_clearance` 0.4, `cyl_grip` 0.5, `pad_t` 2.0, `pad_arc` 60.

## To test

Insertion and hold with the owner's bars (measure their diameter first and set `cyl_d`), the grip after the heatsink has run warm for a while, the pads after several insertions. Too tight: `cyl_grip` 0.4 or `pad_t` 1.8; too loose: `cyl_grip` 0.6.
