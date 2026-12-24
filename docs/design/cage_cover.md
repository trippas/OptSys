# Design: cage cover for black card (`cage_cover`)

Status: **agreed with the owner (2026-12-23, on the drawings), implemented in `parts/cage_covers/cage_cover.scad`. Not printed yet.**

Covers a cage between two plates with black pulp card, so that large flat panels don't have to be printed. Only the frames that hold the card are printed.

## Agreed decisions (owner, 2026-12-23)

- **Frames + a card bent in a U.** A lid is one card with its two ends in the groove of two printed half frames. It snaps onto two rods, a frame against each plate, and comes off in one piece. The card goes around the corners, so they are closed. Rejected: corner clips with flat strips, which leave a slit at every corner.
- **Two equal lids.** The half frame reaches from the top of the cage down to the axis. One lid covers the top and half of each side; a second one, turned 180° about the axis, closes the cage. With posts under the cage, use only the top lid or notch the lower card.
- **Card of 0.3 mm** (180 to 240 g/m²). `card_t` is a parameter.
- **Rounded corners** (asked for on seeing the drawing): the groove has a small radius, `corner_r` 1, and the outer edge of the frame follows it.
- **Round seats with a flexure**: an exception to the V seat rule. The cover locates nothing and carries almost no load. The owner asked for the flexure instead of the rigid snap of the cage bridge.

## Geometry

Coordinates: optical axis = Z through the origin; the frame's rods at (±s/2, +s/2); z = 0 is the face against the plate and the print bed.

| Feature | Rule | 30 mm |
|---|---|---|
| Fixed seat | outer upper quarter of a circle Ø rod + `seat_clearance` 0.1; the outer wall goes straight down from it, without a lip | r 3.05 |
| Finger | inner side: an arm under the bar (`arm_l` 5, `arm_t` 1.2, 0.6 below the bar) bent down around the rod | lip `lip_h` 1.2 below the rod center |
| Grip | the finger's seat stands `grip` 0.1 inside the rod, so it stays bent | opens 0.30 while the rod passes |
| Groove | outside the rods: `wall_in` 1.2 from the seat, card + `card_fit` 0.2 wide, open toward the card | 19.25 to 19.75 from the axis, 2.92 deep |
| Corners | `corner_r` on the inner face of the groove; the card, the outer face and the edge of the frame are concentric with it, so the walls keep their thickness. At most seat radius + `wall_in`, where the groove would come closer to the rod seat (assert) | r 1, 1.5 and 2.7 |
| Frame | `wall_out` 1.2 outside the groove; `frame_t` 5; floor 2.08 (2 rounded to layers of 0.16) | 41.9 × 20.85 × 5, inside the 44 plate |
| Legs | down to the axis, 0.2 between the two lids | |
| Free radius | closest point of the fingers to the axis | 17.29 (a QM30 flange is 17) |

`lip_h` is given for Ø6 rods and scales with the rod. On 60 mm the frame is 71.9 wide, 0.4 past each side of the 71.1 plate.

Rough upper estimate for the finger as a cantilever on a rigid frame (PETG, E 2 GPa), at its largest opening: 0.9 % strain and about 7 N sideways per rod on 30 mm. The bar flexes too: a beam model of the whole frame gives about 3 N. PETG-CF is stiffer and takes less strain. On 16 mm the arm is shorter (1.6 % and 23 N, about 7 N with the bar flexing), and pushing the lid on also lifts the arm, which tends to close the mouth: it may jam, and a thinner `arm_t` does not clearly help. Print one frame there and try it first.

## Card

The console gives the sizes from `gap`, the free length between the plate faces. For 60 mm on the 30 mm cage: 55.3 along the rods × 76.7, with the middle of the bends at 19.1 and 57.6 (a bend takes less card than a square corner).

- One of the two cards has a **flap** (`flap` 5) on each side, set back from the frames. It tucks inside the other card and closes the side joint.
- The card is fixed in the grooves with a drop of glue; the groove alone does not hold it when the lid is pulled off.
- The frames don't depend on the length: another gap only needs another card.

## Light

The joint between the legs of the two lids is a 0.2 slit at each end of each side, 6 mm long (the frame and 1 mm of card); the flap does not reach it. Enough for stray room light, not for a dark room: there, cover it with black tape. `lid_play` (0.5) leaves up to 0.5 between a frame and its plate.

## Printing

Flat, plate face on the bed, groove up; single material, no supports. The finger flexes in the plane of the layers.

## To test

- Snap and grip of the finger on Ø6 rods (`lip_h`, `grip`, `arm_t`), with the material noted (PETG or PETG-CF). One half frame is enough: it is its own coupon.
- Groove width with the owner's card (`card_fit`).
- Whether a U of 0.3 card stays flat over a long gap.
