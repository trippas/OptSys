# Cage cover

*Part of [OptSys](../../README.md).*

![Two lids of black card on a 30 mm cage, the top one lifted off](../../docs/cage_cover.png)

Covers a cage between two plates with **black pulp card**, so that large flat panels don't have to be printed. Only the frames that hold the card are printed: about 1.4 g each on 30 mm. Design note: [`docs/design/cage_cover.md`](../../docs/design/cage_cover.md).

Standards: 16, 30 and 60 mm (Thorlabs), OptSys 50, 70 and 100.

## How it works

- **A lid** is one card bent in a U, with its two ends in the grooves of two half frames. It snaps onto two rods, a frame against each plate, and comes off in one piece.
- **Two equal lids** close the cage: the second one is the first turned 180°. Each covers one face and half of the two sides. With posts under the cage, use only the top lid, or notch the lower card.
- **Snap:** each rod sits against a fixed round seat on the outer side, squeezed by a flexing finger on the inner side.
- **Another length** only needs another card: the frames are the same.

| Standard | Half frame | Plate |
|---|---|---|
| 16 mm | 25.9 × 12.85 × 5 | 28 |
| 30 mm | 41.9 × 20.85 × 5 | 44 |
| OptSys 50 | 61.9 × 30.85 × 5 | 63 |
| 60 mm | 71.9 × 35.85 × 5 | 71.1 |
| OptSys 70 | 81.9 × 40.85 × 5 | 83 |
| OptSys 100 | 98.9 × 49.35 × 5 | 100 |

## Making a lid

1. Measure the free length between the faces of the two plates and set it as `gap`. Set `card_t` to the measured thickness of the card.
2. Cut the card to the size in the console (the preview draws it flat). For a gap of 60 on 30 mm: 55.3 along the rods × 76.7, with the middle of the bends at 19.1 and 57.6. Give one of the two cards the side flaps: they tuck inside the other card and close the side joint.
3. Bend it round, about r 1 (`corner_r`), over a rod or a ruler. No sharp fold.
4. Glue the ends into the grooves with a few drops. Hold the frames, not the card, to pull a lid off.

**Light:** good against stray room light. At each end of each side a 0.2 slit is left between the legs of the two lids; cover it with black tape for a dark setup.

## Hardware

None. Black card of about 0.3 mm (180 to 240 g/m²) and glue.

## Printing

`part = frame`: flat, plate face on the bed, groove up, no supports, single material. Two frames per lid, four to close the cage. Black, if light matters.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with two lids on a ghost cage, half frame), `show_dims` |
| Standard | `standard` |
| Card | `gap` 60, `card_t` 0.3, `card_fit` 0.2, `flap` 5, `lid_play` 0.5, `corner_r` 1 (inner radius of the groove; the outer edge of the frame is concentric with it) |
| Rod seats | `lip_h` 1.2 (for Ø6 rods, scaled with the rod), `grip` 0.1, `arm_t` 1.2, `arm_l` 5, `seat_clearance` 0.1 |
| Frame | `frame_t` 5, `floor_t` 2, `wall_in` 1.2, `wall_out` 1.2, `edge_chamfer` 0.2 |
| Quality | `layer_h` 0.16 |

## Status

Not printed yet. One half frame is enough to test the snap and the groove. Too stiff: lower `arm_t` or `lip_h`; too loose: raise `grip`. PETG-CF is stiffer than PETG and bends less before it breaks: note the material with the result. On 16 mm the finger is short and may jam on the rods: print one frame and try it before the rest.
