# Design: iris diaphragm cage plate, 30 mm (`iris_cage_plate`)

Status: **agreed with the owner (2026-12-16), not implemented.** Print the coupon (below) first. Numbers marked "≈" are estimates to confirm in CAD. The leaf geometry is checked by [`tools/iris_check.py`](../../tools/iris_check.py); its defaults are this note's numbers.

An adjustable iris in a 30 mm cage plate (Thorlabs CP20S style): clear aperture **Ø18 fully open, Ø1.5 at the closing stop**, **10 printed leaves**, set by a **lever on the top edge**. It belongs to the 30 mm series ([small lens plates](lens_cage_plate_small.md), [XY plate](xy_cage_plate.md), [cage post mount](cage_post_mount.md)) and shares their rod grip and post mount.

This replaces, for the 30 mm cage, the earlier iris of [`iris_diaphragm.md`](iris_diaphragm.md) (a patch that never reached the repository). Large irises (Durst Latico condensers) and the 4-leaf rectangular one stay in that note, for later.

## References

- **Thorlabs CP20S:** 30 mm cage plate iris, Ø1 to Ø20, lever on top. Thin metal leaves; Ø20 needs them.
- **Thorlabs SM1D12:** Ø1 to Ø12 in an SM1 tube.

## Agreed decisions

- **Ø18 maximum** (owner). Ø20 fits the leaves but leaves ~0.3 mm for the stator shoulder and no room for the ring thread inside the rods.
- **Round aperture matters** (owner). With short leaves (70°) the tip of each leaf entered the aperture and made a star (roundness 0.68–0.80, see below). The leaves are long enough (**88°**) that each tip stays under the next leaves: the aperture is then bounded only by the leaves' inner arcs.
- **10 leaves** (owner, from the comparison below): roundness **0.955 or better** over the whole range, against 0.93 with 8 and 0.97 with 12.
- **Printed leaves** (owner): PETG-CF (or black PETG), **`leaf_t` 0.48** (3 layers at 0.16), pins printed on the leaf. Sheet leaves with steel pins are a later option.
- **No lock** (owner): the lever stays where it is left by the friction of the stack.
- **Both pins point back**, into parts behind the leaves (see "Why both pins go back").
- **Lever stops** at both ends of its notch: fully open, and `d_min`.
- Single material, captive nuts, V rod seats, post mount at the bottom, chamfered edges, as on the other plates.

## How it works

Front view, optical axis +Z toward the viewer.

- Each leaf is an annular sector: inner edge an arc of radius `aperture_d`/2 + `edge_margin` (9.3), outer edge r `leaf_outer_r` (14.58), from its pivot over `leaf_span` (88°), plus a boss of radius 2.1 around the pivot.
- **Pivot pin** at r `pivot_r` (12.4) on the leaf, in a hole of the **stator** (a fixed ring). The leaf turns about it by up to 40.3° to close.
- **Drive pin** at r `drive_r` (13.0), `drive_angle` (14.5°) from the pivot, 3.26 from it. It passes through a window in the stator and runs in a **slot of the rotor**, the ring that carries the lever.
- The rotor turns **22°** (`lever_travel`) from open to the `d_min` stop, linearly with the leaf rotation. Each slot is the path of its drive pin in the rotor frame (computed from the kinematics, as `iris_check.py` does): r 10.75 → 13.00, inclined 23–27° to the tangent (the pressure angle: low, the lever should run smoothly).
- Closing turns the rotor **counterclockwise seen from the front**: the lever moves to the left. Mirror it if the owner prefers the other way.

### Why both pins go back

The leaves overlap in a closed spiral staircase. Each leaf's tip lies on top of the roots of the next two leaves, so a root is always the lowest layer where it is. A pin rising from a root toward the front would hit the leaves above it: checked in the simulation, the pivot zone is fully covered by other leaves at some point of the travel. A pin going back from the root meets nothing. So the stator, with the pivot holes, and the rotor, with the slots, are both **behind** the leaves. The rotor is the rearmost; the drive pins reach it through windows in the stator. The rotor slots are blind, open toward the front: no light path through them.

### Aperture and roundness

Roundness = inscribed / circumscribed circle of the aperture about the axis (`iris_check.py`):

| Leaves | Ø16 | Ø12 | Ø8 | Ø5 | Ø2 | Most leaves stacked | Lever travel |
|---|---|---|---|---|---|---|---|
| 8 × 70° (first proposal) | — | — | — | 0.71 | — | 3 | 30° |
| 8 × 90° | 0.965 | 0.943 | 0.956 | 0.944 | 0.933 | 4 | 30° |
| **10 × 88°** | **0.975** | **0.961** | **0.972** | **0.964** | **0.957** | **5** | **22°** |
| 12 × 90° | 0.985 | 0.982 | 0.980 | 0.975 | 0.970 | 6 | ≈ 17° |

No light leak anywhere in the travel. With more leaves the rotor turns less, because the slots of neighbouring leaves must keep a wall between them (3.57 between centre lines with 10, 3.10 needed for Ø2 pins, 0.15 clearance and a 0.8 wall).

The five-leaf stack is only near the centre close to the stop; elsewhere it is 3 to 4. Near the stop the leaf tips have to flex a little to stack: the coupon checks it.

## Geometry (30 mm)

### Radial layout

| Feature | Rule | Default |
|---|---|---|
| Clear aperture | ring bore = rotor and stator inner radius | Ø18 |
| Leaves | reach r 14.58 at most (`iris_check.py`) | 0.42 inside the pocket |
| Rotor pocket | r 15.0; rotor r 9.0–14.75 (slot ends + 0.6 rim) | |
| Stator | r 9.0–16.0, sits on a shoulder r 15.0–16.0 above the rotor | shoulder 1.0 wide |
| Ring thread | ≈ M34 × 1.5 (minor r 16.19 > stator 16.0, so the stator drops in past it) | the largest thread the small plate allows with 0.8 walls to the rod holes: assert |
| Plate | 44 wide (as the small plates), 10 thick | top edge at 22 |
| Post | captive M4 nut, as the small plates; `post_h` from the asserts (nut ≥ 1.2 from the ring thread) | ≈ 24 |

### Z stack (back face at 0)

| Layer | Z | Notes |
|---|---|---|
| Floor | 0 – 1.6 | back face; aperture with a back chamfer |
| Rotor | 1.6 – 4.0 | 2.4 thick, 10 blind slots 1.6 deep from its front face, lever arm |
| Clearance | 4.0 – 4.2 | the rotor turns free between floor and stator |
| Stator | 4.2 – 5.4 | 1.2 thick, on its shoulder; 10 pivot holes (through) and 10 windows; key |
| Leaves | 5.4 – 8.1 | gap 2.7 = 5 × 0.48 + 0.3 (`leaf_gap` from `leaf_t` and the stack) |
| Ring | 5.4 – 9.5 | external thread; bore r 14.8 down to the leaves; front wall 1.4 with the Ø18 aperture |

- **The ring bottoms on the stator rim** (r 14.8–16.0, 1.2 wide), which rests on the plate shoulder: tightening the ring clamps the stator, never the leaves or the rotor. Spanner slots on its front face as `retaining_ring()` in `lib/lens_seat.scad` (shallower than the 1.5 default: the front wall is 1.4).
- **Pins** (Ø2, `pin_d`, both on the back face of the leaf): pivot pin 1.0 long (into the 1.2 stator, short of the rotor); drive pin 2.6 long (stator 1.2 + 0.2 + 1.2 into the slot, 0.4 clear of the slot floor). Small cone at the pin root. `pin_clearance` 0.15 radial in holes, windows and slots until the coupon says otherwise.
- **Stator windows:** the drive pin's path about its pivot (arc r 3.26, 40.3° + margin) widened by the clearance. 0.96 of stator between each window and its pivot hole (`iris_check.py`).
- **Stator key:** a tab on the stator rim into a notch of the shoulder wall, at the bottom (away from the lever notch).
- **Drive pin edge:** 0.58 of leaf between the drive pin and the leaf's outer edge. Thin but enough for a pin root; watch it on the coupon.

### Lever and stops

- An arm of the rotor (≈ 3 wide, rotor thickness) runs out through a **notch in the top wall**, between the two upper rods, to a **knob** above the top face at r ≈ 26: a Ø6 cylinder along Z, from the rotor's back face to the plate's front face, so it is easy to hold and stays inside the plate's thickness (it cannot touch the next plate on the rods).
- The notch is **open to the front face** so the rotor drops in with its arm; it interrupts the ring thread over its width (≈ 45°), which is fine. Its two side faces are the **stops**: the arm touches one fully open and the other at `d_min`. 22° at r 22 is about 8.4 mm; the notch is ≈ 12 wide at the top face, clear of the rod holes and their set screws (on the side faces).
- Light: the notch opens the pocket wall at the rotor; the only way from it to the beam is the 0.2 gap between rotor and stator, about 6 mm long and black. Accepted; a lip can close it later if it shows.

### Rods and post

As the 30 mm small lens plate (`lens_cage_plate_small`): closed 100° V seats with `rod_play` 0.1, M3 set screws through captive nuts from the side faces, nuts 3.5 from the edge. Post nut at the bottom, the screw hole stopping at the nut.

## Parts and hardware

Printed (single material, black or PETG-CF): plate, rotor, stator, 10 leaves, ring.

Hardware: 4 M3 set screws (length from the echo, as the small plate) and nuts for the rods; one M4 nut and set screw for the post. No other hardware.

## Printing

- **Plate:** back face on the bed.
- **Rotor:** back face on the bed, slots and knob up.
- **Stator** and **ring:** flat (ring front face on the bed, thread up).
- **Leaves:** front face on the bed, pins up; 0.16 layers, first layer slow. All ten in one print.

## Assembly

1. Rotor into its pocket, arm through the notch, at the open stop.
2. Stator on its shoulder, key in its notch.
3. Leaves one by one, each with its pivot pin in its hole and its drive pin through its window into its slot, each new leaf's tip over the roots already placed. The last two go under the tips of the first two (as in any iris): lift those tips with a pick.
4. Ring screwed down onto the stator.

## Coupon (`parts/test_coupons/iris_test.scad`)

One small print, before the plate:

- **Stator strip** 1.2 thick with **4 pivot holes**, `pin_clearance` 0.10 / 0.15 / 0.20 / 0.25 (engraved below each, as the rod hole test).
- **Rotor strip** 2.4 thick with **4 blind slots** 1.6 deep, the real slot shape (centre line ≈ 5.2 long), same four clearances.
- **4 complete leaves:** two at `leaf_t` 0.48 and two at 0.64, with both pins.

To test and report:

1. The Ø2 pins print straight and survive taking the leaves off the bed and some bending.
2. Pivot pin in each hole: the clearance that turns freely without visible play.
3. Drive pin in each slot: the clearance that slides without play.
4. Stack the leaves and press the tips down: they flex and spring back flat; the 0.48 leaf is flat and opaque (hold it against a light).

The chosen `pin_clearance` and `leaf_t` become the defaults ("Tested so far" in `CLAUDE.md`). With 0.64 leaves the gap grows to 3.5 and the plate to ≈ 11.

## Checks

- `python tools/iris_check.py` (needs `shapely`, `numpy`; `--plot file.png` draws open, half way and the stop) for the defaults and for any change of leaves, span, pivot, drive pin, travel or `d_min`; it fails on a light leak, leaves out of the pocket, rotor slots too close, the rotor inside the aperture or a thin stator wall. The part should echo the same numbers (stop angle, roundness is the script's).
- In CAD: plate ∩ ring empty and the thread profile (as the small plate); the post nut and set screw nuts against the ring thread; the notch against the rod holes.

## Customizer (groups by use)

Output (`part`: assembly with ghost rods, plate, rotor, stator, leaf, leaves (all ten, print layout), ring; `aperture` slider 0–1 to preview the leaves closing; `section`; `show_dims`), Standard (30mm), Iris (`d_min` 1.5, `leaf_t` 0.48), Pins (`pin_d` 2.0, `pin_clearance`), Rods (as the small plates), Post mount (`post_h`), Leaf geometry (`leaves` 10, `leaf_span` 88, `pivot_r`, `drive_r`, `drive_angle`, `lever_travel`, `edge_margin`: only with `iris_check.py`), Quality.

## Later

- Other standards (60 / 70 mm) by scaling the leaf geometry with the aperture; check with `iris_check.py`.
- Sheet leaves (black shim or film) with steel pins, cut from a printed template.
- The large and rectangular irises of `iris_diaphragm.md`.
