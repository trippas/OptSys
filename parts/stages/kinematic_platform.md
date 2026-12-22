# Kinematic platform

*Part of [OptSys](../../README.md).*

![Kinematic platform on a post: body, platform with the M6 centre nut and the three M4 nuts at the edges of the free corner, knobs (ghost) under the body](../../docs/kinematic_platform.png)

A tip/tilt platform on a post, to level what is screwed on it (the owner's projector beamsplitter cubes, held by their own system, later the [cage cube](../cage_cubes/README.md)). It is the [compact kinematic mount](../mirror_mounts/mirror_mount_kinematic.md) laid flat and made larger, 56 × 56 by default, in the spirit of the Thorlabs KM100B / KM200B kinematic platform mounts. Design note: [`docs/design/kinematic_platform.md`](../../docs/design/kinematic_platform.md).

## How it works

- **Kinematics:** as the compact mount. Three **steel balls** (3/16 in) at mid-gap between a square **body** on the post and a square **platform** on top. **P**, the pivot, at the +X / −Y corner between two cones; **A** (+X / +Y, tilt about X) and **B** (−X / −Y, tilt about Y) pushed **up** by cap screws through the body. Kelvin seats (`seats`): B in a V groove of two hard rods slid in from the −X edge of the platform (with the lead-in that catches a ball landing up to about 1 mm off the groove), A on a 7 × 7 square of microscope slide glued in a pocket; the A and B balls in a 140° cone turned in each screw tip (`kelvin_tip`, default), loose in the body (`kelvin_loose`), or glued in platform cones (`cones`). Levers 42: **16.7 mrad (0.95°) per turn** with M4 × 0.7, 11.9 mrad (0.68°) with M3 × 0.5.
- **Knobs below:** the adjusters hang under the body at the corners, 30 from the post axis (clear of a Ø25 post holder), so what sits on top never covers them. Each knob levels one axis: with a bubble level on top, one pass per axis. Tilt about **+5.9° / −1.9°** (up: the travel of an M4 × 20 under a 4 mm thumbscrew knob; down: the platform edge touches the body across the 1.6 gap). Height: the post in its post holder.
- **Adjusters (`adjuster`):** **M4** (default) or M3 cap screws, each through **two captive nuts** (corner first, whole-layer slots, 4 layers of plate between them (2 of them the bridging layers of the hole; `body_t` 14 gives 1.44 if they prove too weak), nut 2 as far down as the body allows: 4.2 apart with M4 in the 13 body). Set the friction at assembly by turning nut 2 by 60° (or flipping it) until the screw turns firm but smooth, as on the compact mount. The slot fit is tested with M3 and M4 (nut coupon, owner, 2026-12-21).
- **Spring:** one Ø4 extension spring, halfway from P to the centre, pulls the platform down on the balls: it loads A 0.25, B 0.25, P 0.5 (under 50 it moves toward −Y, clear of the M6 nut slot, and A gets less: 0.16 at 40; the console prints the shares). The weight of a centred load goes to A and B (the platform centre lies on the line A–B), so P is held by the spring alone; keep the centre of gravity near the middle. Pins along X in open grooves at both ends, on the body bottom and on the platform top (sunk under the face).
- **Post:** M4 nut at the centre of the body, 3.5 above its bottom face, from the +Y face; the M4 set screw bottoms on the wall over the nut and stays locked, the rest goes into the post.
- **Top:** captive nuts in the platform, as on the commercial platforms: an **M6 at the centre** (slid in from the +X face, 1.6 below the top face so it fits the 10 plate) and **three M4 at the free corner** (−X / +Y), **5 from the edges**: the middle of the −X edge, the middle of the +Y edge and the corner between them, slid in from those faces. Blind holes, so a screw can't reach the body: the screw is the thickness of the part screwed on plus 7.2 to 8.8 (M6) or 5.3 to 8.8 (M4) (the console prints it).

![The platform printed on its top face: Kelvin seats up (B groove top left, P cone, spring channel, A glass pocket), the M4 and M6 nut slots on the side faces](../../docs/kinematic_platform_seats.png)

## Printing

Single material, PETG or PETG-CF. No supports.

- **Body** on its bottom face (`part = body`): screw holes vertical, nut slots horizontal with bridged roofs and the two bridging layers of the screw hole, snapped to `layer_h` (0.16).
- **Platform** on its **top face** (`part = plate`): the top is the flattest face; the Kelvin seats open upward. The B rod holes run horizontally under the bottom face (run a Ø2.2 drill through if a rod does not slide in). The top nut slots are horizontal, their bridging layers on the side away from the bed, where the screw hole goes on.
- **Nut coupon** first (`part = nut_coupon`, with the chosen `adjuster`): four double nut stations, slot play 0 / 1 / 2 / 3 layers over the first whole-layer slot (M4: 3.2 / 3.36 / 3.52 / 3.68), 1 to 4 notches, each pair spaced as the body would space it (M4: 4.16, the fourth 4.8), so it also tests the 4-layer web between the nuts. Set `OPTSYS_NUT_Z_FIT` (`lib/hardware.scad`, one value for every part) to the thinnest station where both nuts go in.

## Hardware

For the defaults (`adjuster` M4; the console prints the lengths for the current settings):

| Item | Qty |
|---|---|
| M4 × 20 socket head cap screw in an M4 [thumbscrew](../thumbscrews/README.md) knob (adjusters A, B) | 2 |
| M4 nut (two per adjuster, one for the post, three on top) | 8 |
| M6 nut (top, centre) | 1 |
| Steel ball 3/16 in (Ø4.76) | 3 |
| Ø4 extension spring, cut to 18.2 | 1 |
| Pin Ø2 × 8 for the spring ends (steel wire, nail) | 2 |
| Hard steel rod Ø2 × 8 for the B groove (drill shanks, needle rollers; not with `cones`) | 2 |
| Microscope slide square 7 × 7 (measure its thickness, `flat_t`; not with `cones`) | 1 |
| M4 set screw, 5.1 + the post thread depth long (e.g. M4 × 10) | 1 |
| Glue for the A glass (cyanoacrylate or epoxy, thin); grease for the screw tips | |

## Assembly

1. Platform: slide the M6 nut in from the +X face and the three M4 nuts in from the −X / +Y faces; slide the two B rods in from the −X edge and push them to the end; glue the glass square at A.
2. Body: two nuts into each adjuster stack (A from the +Y face, B from the −X face), screws in from below until the tips show in the ball pockets; `kelvin_tip`: face each tip and turn the 140° cone first. Post nut from the +Y face, set screw from below until it bottoms; screw the body onto the post.
3. Set each adjuster's friction with nut 2 (60° steps).
4. Hook the spring on a pin in the body bottom groove, pass it up through the body; P ball in its cone, A and B balls on the screw tips (a little grease holds them); lay the platform on the balls, pull the spring up and lay the second pin in the top groove.
5. Screw the load on top; level with a bubble level on it: A for one axis, B for the other.

## Customizer

- **Output:** `part` (`assembly`, `body`, `plate`, `nut_coupon`), `section` (through B and P, or through the post axis), `show_dims`.
- **Platform:** `size` (56; 40 to 80).
- **Adjusters:** `adjuster` (`M4`, `M3`), `seats`, `ball`, `knob_l`, `flat_w`, `flat_t`.
- **Spring:** `pin_d`, `pin_l`, `spring_hole_d`, `spring_preload`.
- **Body and plate:** `body_t` (13, the least for M4; 11.4 with M3; the console gives it), `plate_t` (10, the least for the M6 nut on top), `gap` (1.6: three layers of plate under the B rod holes; more thins that skin), `corner_r`, `edge_chamfer`.
- **Quality:** `layer_h` (the nut slots are snapped to it).
