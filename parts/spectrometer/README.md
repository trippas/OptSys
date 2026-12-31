# Spectrometer case

*Part of [OptSys](../../README.md).*

![Left: the base with the two cages on their post mounts and the baffles, lenses left out. Middle: the lid coming down over them. Right: the lid from below, with the blocks for its nuts](../../docs/spectrometer_case.png)

A light-tight case that holds the two arms of a lens-and-grating spectrometer, each one a **50 mm cage**, at 50° around a reflection grating. Design note, with the optics and its numbers: [`docs/design/spectrometer_case.md`](../../docs/design/spectrometer_case.md).

The slit and camera arms use 105 mm enlarger lenses.

## How it works

- **Base:** low, a floor with a 4 mm rim. Each cage stands on two [cage post mounts](../cage_mounts/README.md) (preset `OptSys 50`). A mount drops inside a 2.4 mm border, and its own M4 screw goes from above into a nut under the base. The inner mount of the camera arm slides instead, from 42 to 72 from the grating: it has a rail at each side, a through slot with round ends for its screw, and a track under the base for its nut.
- **Lid:** the walls and the roof. It sits around the rim of the base. Its ends wrap the [slit plate](../cage_plates/slit_cage_plate_large.md) and the camera plate, which close the case; a sill of the base closes the space under them. Four M4 screws from under the base go into captive nuts in the lid. A notch in its end, open toward the outside, leaves room for the slit knob and the fingers.
- **Order:** clamp the mounts on the rods first, then put each cage in the base and screw its mounts from above. The borders cover part of the heads of the clamp screws, which hardly loosen in place.
- **Focus:** loosen the set screws of the lens plate and slide it on the rods. The console gives how far each one goes.
- **Baffles:** two [cage baffles](../cage_plates/cage_baffle.md) in the slit arm. They snap onto the upper rods, between 137.5 and 167.5 from the grating.
- **Camera:** it hangs from the camera plate; nothing goes under it.
- **Grating:** the base has a Ø40 seat with a pivot hole and two arc slots, with the screw heads inside the base. Its mount is a separate part: [grating mount](grating_mount.md).

## Printing

Flat, without supports: the base as it is, the lid with its roof on the bed (exported so). Both are 202 × 237 mm. Print them black. Before the base:

1. Print one 50 mm cage post mount and try it on the rods: only the 30 mm one is tested.
2. Measure the flange focal distance of the slit arm lens.
3. Print one bayonet plate, one adapter and its spring ring: their 45° cones are not tested yet.

## Hardware

- 4× cage post mount `OptSys 50`, each with its 2× M4 × 8 clamp screws and nuts.
- 8× **M4 × 10** cap screw + nut: 4 for the mounts, 4 for the lid.
- 4× rod Ø6 × 111 (slit arm) and 4× Ø6 × 65 (camera arm), flush with the outer faces of the case. With the sliding mount nearer the grating the camera rods are longer: the console gives the length.
- 2× [`cage_baffle`](../cage_plates/cage_baffle.md) 50 mm, with its default opening.
- Plates: 1× `slit_cage_plate_large` 50 mm; 3× `lens_cage_plate` 50 mm, `lens_mount = bayonet`, `rod_mount = through`: two for the lenses, one for the camera.
- 1× [grating mount](grating_mount.md), with its 2× M4 × 10 from under the base.
- 2× [`qm_adapter`](../quick_mount/README.md) `BQ42` to L39 for the enlarger lenses, and a TPU spring ring for each adapter, the one of the camera included.

## Assembly

1. Tighten the mounts on the rods with the cages out of the base: the inner clamp screws are hard to reach afterwards.
2. Put the sliding mount at its place (60 by default), with its nut in the track. Once it is settled, cover the slot from below with black tape: it goes through the base and could let light in.
3. Put each cage in its borders and screw it down before mounting the camera lens, whose barrel covers one of the screws.
4. Snap the baffles on.
5. Push the four lid nuts into their slots from inside the lid, a corner first. Pull each one into its V with a screw from below and fix it with a drop of glue: with the lid upright nothing else keeps it from sliding out.
6. Focus without the lid, in the dark; then lower it and screw it from below.

## Customizer

- `Optical layout` moves everything: angle and distances from the grating. `sensor_to_plate` is measured with the adapter and the camera.
- `slit_mounts` and `cam_mounts` place the post mounts. An assert says when a mount runs into a plate.
- `baffle_s` only places the baffles in the view and gives the opening they need in the console.
- The case follows from the rest. The part is not in the [workshop](../../workshop/README.md): it holds a finished setup, it is not one of its pieces.

# Filter cradle

![Filter cradle on the two lower rods](../../docs/filter_cradle.png)

[`filter_cradle.scad`](filter_cradle.scad) holds a filter in the collimated beam, before the lens that focuses into the slit, to measure it at 0 and 45 degrees. The filter just leans on it: any thickness up to 3 mm, sizes from 20 x 20 to 100 x 100. Design note: [`filter_cradle`](../../docs/design/filter_cradle.md).

It rests on the two lower rods of an `OptSys 50` cage, in a stretch with **no upper rods**, with a notch for each one, and takes about 57 mm of them.

## Printing

Black, no supports.

- `part = "plate"`: the 0 deg station, flat on its back face.
- `part = "base"`: the rod rest and 45 deg ramp, standing as used.

## Hardware and use

2x M3 x 8 cap screw and 2x M3 nut. Drop the nuts into the base from above, a corner first, and screw the plate on from the side of the filter.

Set the iris to Ø10 and take the reference with the cradle empty. Put the coated face of the filter toward the lamp. The "0 deg" station leans 5 degrees so that gravity seats the glass.
