# Kinematic platform

*Part of [OptSys](../../README.md).*

![Kinematic platform on a post with the cube holder: body, platform, floor with three pads, two posts and the bridge over a 30 mm cube (ghost)](../../docs/kinematic_platform.png)

A tip/tilt platform on a post, to level what sits on it: first a **beamsplitter cube** (X-cubes and PBS cubes from projectors, about 20 to 50 mm) on a cube holder, later other adapters on the same grid (a QM39 adapter for the [cage cube](../cage_cubes/README.md)). It is the [compact kinematic mount](../mirror_mounts/mirror_mount_kinematic.md) laid flat and made larger, 56 × 56 by default, in the spirit of the Thorlabs KM100B / KM200B kinematic platform mounts. Design note: [`docs/design/kinematic_platform.md`](../../docs/design/kinematic_platform.md).

## How it works

- **Kinematics:** as the compact mount. Three **steel balls** (3/16 in) at mid-gap between a square **body** on the post and a square **platform** on top. **P**, the pivot, at the +X / −Y corner between two cones; **A** (+X / +Y, tilt about X) and **B** (−X / −Y, tilt about Y) pushed **up** by cap screws through the body. Kelvin seats (`seats`): B in a V groove of two hard rods slid in from the −X edge of the platform (with the lead-in that catches a ball landing up to about 1 mm off the groove), A on a 7 × 7 square of microscope slide glued in a pocket; the A and B balls in a 140° cone turned in each screw tip (`kelvin_tip`, default), loose in the body (`kelvin_loose`), or glued in platform cones (`cones`). Levers 42: **16.7 mrad (0.95°) per turn** with M4 × 0.7, 11.9 mrad (0.68°) with M3 × 0.5.
- **Knobs below:** the adjusters hang under the body at the corners, 30 from the post axis (clear of a Ø25 post holder), so the cube never covers them. Each knob levels one axis: with a bubble level on the cube, one pass per axis. Tilt about **+8.6° / −1.9°** (up: the screw travel under a 4 mm thumbscrew knob; down: the platform edge touches the body across the 1.6 gap). Height: the post in its post holder.
- **Adjusters (`adjuster`):** **M4** (default) or M3 cap screws, each through **two captive nuts** (corner first, whole-layer slots, nut 2 as far down as the body allows: 7 apart with M4). Set the friction at assembly by turning nut 2 by 60° (or flipping it) until the screw turns firm but smooth, as on the compact mount. The slot fit was tested with M3; **print the nut coupon for M4 first**.
- **Spring:** one Ø4 extension spring, halfway from P to the centre, pulls the platform down on the balls: it loads A 0.25, B 0.25, P 0.5. The weight of a centred cube goes to A and B (the platform centre lies on the line A–B), so P is held by the spring alone; keep the centre of gravity near the middle. Pins in open grooves at both ends, on the body bottom and on the platform top (sunk, under the adapter).
- **Post:** M4 nut at the centre of the body, 3.5 above its bottom face, from the −Y face; the M4 set screw bottoms on the wall over the nut and stays locked, the rest goes into the post.
- **Grid:** four **M4 captive nuts** in the platform at (±12.5, 0) and (0, ±12.5), 3.5 below the top face, slid in from the side faces, with blind holes (a screw can't reach the body). Adapters screw on with M4 × 10 cap screws, their heads counterbored.

### Cube holder

![The platform printed on its top face: Kelvin seats up (B groove top left, P cone, spring channel, A glass pocket), grid nut slot on the side](../../docs/kinematic_platform_seats.png)

- **Floor** (6 thick) on the grid, **three low pads** (`pad_h` 3) that locate the cube: two against its −X face at ±0.35 of its side, one against its −Y face. Its centre then lands on the post axis. The pads are under the clear aperture: X-cubes use all four side faces.
- **Bridge** along the diagonal over the top face, on **two posts** outside the (−X, +Y) and (+X, −Y) corners of the cube (in front of no face), held by two M4 screws into captive nuts in the posts. The bridge **bottoms on the posts**, so the force on the glass comes from the felt squeeze (`felt_squeeze` 0.3 of 1 mm felt on two Ø8 bosses), not from how hard the screws are turned. The bosses press near two corners of the top face; its centre, where the four prisms of an X-cube meet, is left free.
- One holder per cube: set `cube_size` and print it. The console prints the cube centre height above the post top, to choose the post for the beam height (48.6 for a 30 cube).

## Printing

Single material, PETG or PETG-CF. No supports.

- **Body** on its bottom face (`part = body`): screw holes vertical, nut slots horizontal with bridged roofs and the two bridging layers of the screw hole, snapped to `layer_h` (0.16).
- **Platform** on its **top face** (`part = plate`): the top is the flattest face; the Kelvin seats open upward. The B rod holes run horizontally under the bottom face (run a Ø2.2 drill through if a rod does not slide in). The grid nut slots are horizontal, their bridging layers on the side away from the bed, where the screw hole goes on.
- **Cube holder** on its floor (`part = cube_holder`); **bridge** on its top face (`part = bridge`), bosses up.
- **Nut coupon** first (`part = nut_coupon`, with the chosen `adjuster`): four double nut stations, slot play 0 / 1 / 2 / 3 layers over the first whole-layer slot (M4: 3.2 / 3.36 / 3.52 / 3.68), 1 to 4 notches. Set `nut_z_fit` to the thinnest station where both nuts go in.

## Hardware

For the defaults (`adjuster` M4, `cube_size` 30; the console prints the lengths for the current settings):

| Item | Qty |
|---|---|
| M4 × 25 socket head cap screw in an M4 [thumbscrew](../thumbscrews/README.md) knob (adjusters A, B) | 2 |
| M4 nut (two per adjuster, one for the post, four for the grid, two for the bridge) | 11 |
| Steel ball 3/16 in (Ø4.76) | 3 |
| Ø4 extension spring, cut to 21.5 | 1 |
| Pin Ø2 × 8 for the spring ends (steel wire, nail) | 2 |
| Hard steel rod Ø2 × 8 for the B groove (drill shanks, needle rollers; not with `cones`) | 2 |
| Microscope slide square 7 × 7 (measure its thickness, `flat_t`; not with `cones`) | 1 |
| M4 set screw, 5.1 + the post thread depth long (e.g. M4 × 10) | 1 |
| M4 × 10 cap screw (cube holder on the grid) | 4 |
| M4 × 14 cap screw (bridge) | 2 |
| Felt, 1 mm, two Ø8 discs (bridge bosses) | |
| Glue for the A glass (cyanoacrylate or epoxy, thin); grease for the screw tips | |

## Assembly

1. Platform: slide the four grid nuts into their side slots; slide the two B rods in from the −X edge and push them to the end; glue the glass square at A.
2. Body: two nuts into each adjuster stack (A from the +Y face, B from the −X face), screws in from below until the tips show in the ball pockets; `kelvin_tip`: face each tip and turn the 140° cone first. Post nut from the −Y face, set screw from below until it bottoms; screw the body onto the post.
3. Set each adjuster's friction with nut 2 (60° steps).
4. Hook the spring on a pin in the body bottom groove, pass it up through the body; P ball in its cone, A and B balls on the screw tips (a little grease holds them); lay the platform on the balls, pull the spring up and lay the second pin in the top groove.
5. Screw the cube holder onto the grid, put the bridge post nuts in, glue the felt on the bosses. Place the cube against the three pads and screw the bridge down until it bottoms on the posts.
6. Level with a bubble level on the cube: A for one axis, B for the other.

## Customizer

- **Output:** `part` (`assembly`, `body`, `plate`, `cube_holder`, `bridge`, `nut_coupon`), `section` (through B and P, or through the post axis), `show_dims`.
- **Platform:** `size` (56).
- **Adjusters:** `adjuster` (`M4`, `M3`), `seats`, `ball`, `nut_z_fit`, `nut_fit`, `knob_l`, `flat_w`, `flat_t`.
- **Cube:** `cube_size`, `pad_h`, `felt_t`, `felt_squeeze`.
- **Spring:** `pin_d`, `pin_l`, `spring_hole_d`, `spring_preload`.
- **Body and plate:** `body_t` (16; the console gives the least the nut stacks need), `plate_t` (10), `gap` (1.6: three layers of plate under the B rod holes; more thins that skin), `corner_r`, `edge_chamfer`.
- **Quality:** `layer_h` (the nut slots are snapped to it).
