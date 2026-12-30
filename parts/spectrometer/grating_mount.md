# Grating mount

*Part of [OptSys](../../README.md).*

![The grating on its mount, and the mount alone from behind, with the slit of the clamp and the gap around the free jaw](../../docs/grating_mount.png)

Holds the reflection grating of the [spectrometer case](README.md) on the seat of its base. Design note: [`docs/design/grating_mount.md`](../../docs/design/grating_mount.md).

It is made for the owner's grating, glued on a metal L with a round stem under its foot.

The stem of the owner's grating mount is Ø4.2.

## How it works

- **Disc:** drops in the Ø40 seat of the base. Two M4 screws from below hold it, through the arc slots.
- **Column:** the stem goes down its bore until the foot rests on top. That sets the height of the grating, so there is nothing to adjust.
- **Clamp:** an M3 screw behind the grating closes the column on the stem. Only one jaw moves; the gap in the disc leaves it free.
- **Turning it:** by hand, with the screw loose. 1° moves the spectrum about 52 nm, 3.4 mm on the sensor.

## Before printing

Measure the grating; the defaults come from photos, ± 0.5 mm:

- `stem_d`: the thickest part of the stem, since all of it has to go in. If only its end is thick, file it.
- `stem_l`: the console says how far it goes into the pivot hole of the base.
- `grating_h`: from the underside of the foot to the middle of the grating.

## Printing

As it stands, disc on the bed, without supports. Print it black.

## Hardware

- 1× **M3 × 10** cap screw + nut: the clamp.
- 2× **M4 × 10** cap screw + nut: from under the base.

## Assembly

1. Push the M4 nuts into the edge of the disc and the M3 nut into the top of the column, a corner first.
2. Drop the disc in the seat and put its two screws from below, loose. The hole in the middle of the seat gets no screw: the stem ends there.
3. Lower the grating until its foot rests on the column, the foot toward the lenses. If it stops about 0.5 above, the stem is on the edge of that hole: move the disc a little.
4. Tighten the two screws from below.
5. With the lid off, turn it until the spectrum is centred and tighten the M3 screw from the side of the camera arm.

Like the case, it is not in the [workshop](../../workshop/README.md): it only fits there.
