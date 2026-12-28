# Cage baffle

*Part of [OptSys](../../README.md). Same snap seats as the [alignment target](alignment_target.md).*

![Two baffles on a 50 mm cage, one of them coming down onto the upper rods](../../docs/cage_baffle.png)

A light baffle that **drops into an assembled cage**: it snaps onto two adjacent rods, anywhere along them, and comes off without taking anything apart. For 30, 50, 60 and 70 mm cages (Ø6 rods). **Not printed yet.** Design note: [`docs/design/cage_baffle.md`](../../docs/design/cage_baffle.md).

## How it works

- **Snap seats:** a V roof over each rod centres it, and a flexing jaw squeezes the rod. Push it down to put it on, pull it up to take it off.
- **Panel:** 2.4 thick, between the rods, down to the level of the bottom of the cage plates.
- **Opening:** on the cage axis, with a sharp edge on the front face and a 45° bevel behind it. Put the **flat front face toward the light**.

It leaves the space outside the rods open.

## Printing

Flat, front face on the bed (as exported), no supports, black PETG or PETG-CF.

## Hardware

None.

## Customizer

- `standard`: the cage.
- `open_w`, `open_h`: the opening. Equal values make a round hole. The default, 9 × 15.5, is for the slit arm of the [spectrometer case](../spectrometer/README.md).
- `panel_h`: bottom of the panel below the axis; 0 = level with the plates.
- `bar_t`, `jaw_w`, `flex_h`, `snap_grip`: the snap. If it is too hard, try `jaw_w` 1.8 or `flex_h` 11 first.
