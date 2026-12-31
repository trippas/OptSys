# Design: cage joiner (`cage_joiner`)

Status: **agreed with the owner (2026-12-30), implemented in `parts/cage_mounts/cage_joiner.scad`.**

Joins two cages of the same standard end to end, on one axis. First use: the lamp source in front of the slit of the spectrometer.

## Agreed decisions (owner, 2026-12-30)

- It takes the **two lower rods** of each cage, about 10 mm of each, sticking out of its last plate.
- In the style of the cage post mount clamp, **two screws per cage**, each cage tightened or released on its own.
- All the cage standards.

## Geometry

- One body, `split_clamp` (`lib/rod_seats.scad`) over its whole length: the inner side of each seat is one surface for both cages.
- A cut of `gap` 1 mm across the jaws, from the split outward and down to the bottom of the split: the two jaws of a side move separately. The hinge below stays whole.
- `grip` 10.5 per clamp (the least that leaves 1 mm beside the screw head), 22 long.
- Seats as on the lamp carriage: `lip_h` 2 on Ø6 (scaled with the rod), `hinge_t` 2.3.
- No post mount: each cage keeps its own supports.
- Nut slots: corner first, open on the end face of their own clamp (`nut_fit_bed()` on the face that prints on the bed).

## Printing

Lying on an end face, single material. The cut leaves the upper jaws over 1 mm of air: two ties of `tie` 0.6 on each jaw hold them while printing, to be cut with a blade through the cut. Not tried.

## On the spectrometer

The lid stands 3 mm past the outer face of the slit plate and its opening (58.8) is narrower than the joiner (62): leave about 4 mm between the plate and the joiner. The lower rods then stick out 15 from the slit plate (two rods of about 126 instead of 111).

## To test

- The ties: whether the upper jaws print without fusing to the lower ones, and how they break.
- Grip with `lip_h` 2 on 30 mm (the post mount works there with 1) and on the other standards.
- Straightness of the two cages, and the sag of a second cage held only by 10 mm of rod.
