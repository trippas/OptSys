# Spectrometer case

*Part of [OptSys](../../README.md).*

![Left: the base with the two cages on their post mounts, lenses left out. Right: the lid coming down over them](../../docs/spectrometer_case.png)

A light-tight case that holds the two arms of a lens-and-grating spectrometer, each one a **50 mm cage**, at 50° around a reflection grating. **Not printed yet.** Design note, with the optics and its numbers: [`docs/design/spectrometer_case.md`](../../docs/design/spectrometer_case.md).

## How it works

- **Base:** low, a floor with a 4 mm rim. Each cage stands on two [cage post mounts](../cage_mounts/README.md) (preset `OptSys 50`). A mount drops inside a 2.4 mm border, and its own M4 screw goes from above into a nut under the base.
- **Lid:** the walls and the roof. It sits around the rim of the base. Its ends wrap the [slit plate](../cage_plates/slit_cage_plate_large.md) and the camera plate, which close the case; a sill of the base closes the space under them. A dish in the roof leaves room for the slit knob.
- **Focus:** loosen the set screws of the lens plate and slide it on the rods. The console gives how far each one goes.
- **Baffles:** two in the slit arm, between the rods, standing in grooves of the base and held by ribs of the lid.
- **Camera:** it hangs from the camera plate; nothing goes under it.
- **Grating:** the base has a Ø40 seat with a pivot hole and two arc slots, with the screw heads inside the base. Its mount is not designed yet.

## Printing

Flat, without supports: the base as it is, the lid with its roof on the bed (exported so). Both are 202 × 237 mm. Print them black. Before the base:

1. Print one 50 mm cage post mount and try it on the rods: only the 30 mm one is tested.
2. Measure the flange focal distance of the slit arm lens.

## Hardware

- 4× cage post mount `OptSys 50`, each with its 2× M4 × 8 clamp screws and nuts.
- 4× **M4 × 10** cap screw + nut (mounts to the base).
- 4× rod Ø6 × 113 (slit arm) and 4× Ø6 × 58 (camera arm), flush with the outer faces of the case.
- Plates: 1× `slit_cage_plate_large` 50 mm; 2× `lens_cage_plate` 50 mm `QM42L` with `rod_mount = through`, for the L39 adapters; 1× `lens_cage_plate` 50 mm `BQ42`, `rod_mount = through`, for the camera.

## Assembly

1. Tighten the mounts on the rods with the cages out of the base: the inner clamp screws are hard to reach afterwards.
2. Put each cage in its borders and screw it down before mounting the camera lens, whose barrel covers one of the screws.
3. Focus without the lid, in the dark; then close.

## Customizer

- `Optical layout` moves everything: angle and distances from the grating. `sensor_to_plate` is measured with the adapter and the camera.
- `slit_mounts` and `cam_mounts` place the post mounts. An assert says when a mount runs into a plate.
- The case follows from the rest. The part is not in the [workshop](../../workshop/README.md): it holds a finished setup, it is not one of its pieces.
