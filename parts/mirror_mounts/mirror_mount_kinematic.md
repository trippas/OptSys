# Compact kinematic mount

*Part of [OptSys](../../README.md).*

![Front of the compact kinematic mount: plate with the optic bore, the spring pin groove and the set screw nut in the cut corner](../../docs/mirror_mount_kinematic.png)

The three plates on posts in post holders, with M3 [thumbscrews](../thumbscrews/README.md) on the adjusters: round optic, flat face with a cut mirror, L plate with a beamsplitter.

![The three versions of the compact kinematic mount on posts: round optic, flat mirror and L plate with a beamsplitter](../../docs/mirror_mount_kinematic_family.png)

A small tip/tilt mount on a post, for a round optic (Ø12.7 by default, any diameter) or a cut mirror. Modelled on the Edmund Optics TechSpec SM kinematic mounts (2-screw, #34720 / #34722): an L-shaped fixed body and a square plate in front of it; the beam passes through the open corner of the L. Design note: [`docs/design/mirror_mount_kinematic.md`](../../docs/design/mirror_mount_kinematic.md).

From the open corner of the L: the inner fillet and the adjuster nut slots on the side faces.

![The mount seen from the open corner of the L body](../../docs/mirror_mount_kinematic_back.png)

It follows the style of the Edmund SM kinematic mount.

## How it works

- **Kinematics:** three **steel balls** (3/16 in from a bicycle shop, or 5/32 in) at mid-gap. **P**, the pivot, sits at the elbow of the L between a cone in the plate and a cone in the body. **A** (top of the vertical leg, tilt about X) and **B** (end of the horizontal leg, tilt about Y) are pushed by M3 cap screws through the body. Their seats (`seats`):
  - **`kelvin_tip`** (default, needs a lathe): **Kelvin** layout. P in a cone, **B in a V groove** of two hard steel rods along the line to P (contacts at 45°; the plate over the rods is cut away so their tops are exposed and a ball landing up to about 1 mm off the groove rolls in on a rod, with a 45° chamfer to a 6.5 wide mouth), **A on a flat** (a 7 × 7 square of microscope slide glued in a pocket in the plate back). The A and B balls sit in a **140° cone turned in each screw tip** (Ø2 at the face, after facing it; the ball touches it at Ø1.6, inside the thread root), so they stay on the screw axes. The groove stops the plate turning about P and the screw turns under its ball without dragging it: no wobble. 3.4 of forward travel on the M3 × 20 (+9.8°).
  - **`kelvin_loose`** (no lathe): the same plate, the A and B balls loose in pockets in the body front, on the flat screw tips. The plate can still turn about P by the play of B's ball in its pocket (about ±0.3 mm, ±16 mrad), and above about +3.5° of tilt the ball can leave the screw tip flat: use it for small adjustments.
  - **`cones`** (basic): A and B glued in plate cones, as first printed. A screw tip that is not flat and square drags its ball, so the plate follows it in a small circle; face and grease the tips to reduce it.
![Back of the plate with the Kelvin seats: the glass flat in its pocket (A), the two rods slid half way into their holes from the left edge (B), the pivot cone (P), with the three balls](../../docs/mirror_mount_kinematic_kelvin.png)

- **Range:** Levers 19.8 at the 30 size: **25 mrad (1.4°) per turn** of an M3 × 0.5 (the beam turns twice as much); about +9.8° / −3.4° of tilt (forward: 3.4 of travel on the M3 × 20 screws under a 4 mm [thumbscrew](../thumbscrews/README.md) knob, `knob_l`, with the balls in the tip cones; 3.6 and +10.4° on flat tips; back: the plate edge touches the body).
- **Double nut adjusters:** each screw runs through **two captive nuts** exactly 12 × 0.5 = 6 apart (at the 30 size: nut 1 just behind the ball pocket, nut 2 as far back as the body allows), in side slots with little axial play (`nut_z_fit`, rounded up to whole layers of `layer_h`). The long span between the nuts keeps the screw parallel to its axis. A's nuts go in from the top face, B's from the left face, **corner first**: the slot opening is only as wide as the nut flats plus `nut_fit` (5.6), and the nut centres itself in the V at the closed end.
  - **Friction (no lock screws):** where a nut sits on the screw depends on where its thread starts relative to its flats, which is random. So the offset between the two nuts can't be printed; it is set at assembly. Take nut 2 (the one nearer the back) out and put it back **turned by 60°**, and try the other face too: 12 positions, each moving the thread phase by about 0.04 mm. Keep the one where the screw turns **firm but smooth**. The two nuts then press against opposite walls of their slots, which takes the backlash out of the thread and holds the setting.
- **Spring:** one Ø4 extension spring at the elbow, on the diagonal (the same place as the reference), pulls the plate onto the balls: A and B each carry 0.23 of the load, P the rest. **No hooks:** a pin (steel wire, nail or paper clip, Ø2 × 8) crosses the last coil at each end and lies in an **open groove shaped like the pin**, across the spring channel, on the plate front and on the body back. The console prints the pin-to-pin distance and the length to cut the spring to (`spring_preload` 3 shorter).
- **Optic** (`optic`):
  - `round`: bore `optic_d` + 0.3 with a 1 mm front lip; one **M3 set screw** (nylon tip, or a felt dot under a plain one) comes from the cut corner of the plate along the diagonal, through a captive nut dropped in from the front.
  - `flat`: a plain front face to tape a cut mirror on (double-sided foam tape).
  - `open`: the plate has the **L shape of the body**, so the beam passes through the open corner of both parts (clear Ø15.2 at the 30 size, against Ø11 for `round`): glue or tape a **beamsplitter** (or a window, up to S × S) on the front face, resting on both legs. The front pin groove of the spring is under it: hook the spring before gluing the glass, or use tape.

![The open version: L-shaped plate with a beamsplitter (ghost) on its front face](../../docs/mirror_mount_kinematic_open.png)
- **Post:** captive M4 nut in the bottom face, **toward mid-depth, at least 6.1 behind the body front** (2 more than the nut needs, so a washer between the post and the body does not stand out in front of the body); an **M4 set screw** goes through the nut and **bottoms on the wall behind it** (the hole stops at the nut), which locks it; the rest goes into the post. The nut drops in from the **body front**, so the plate hides its slot. It sits at the same depth as B's nuts, so it is shifted **1.1 toward +X** from the optic axis to keep 1.2 of wall to the V end of their slots (0 from Ø20 up, where the legs are wider).
- **Size:** everything scales with the side `S` in the proportions of the reference: legs 0.34 S, inner fillet 0.28 S, optic centre 0.4 S from the left and top edges, plate 0.217 S thick. `S` is 30 for Ø12.7 and grows with the optic: 38.5 for Ø20, 49.5 for Ø25.4 (the aperture must clear the legs and the fillet). The body is 0.466 S deep or more, as the nut stacks need (14 at 30, so an M3 × 20 under a 4 mm thumbscrew knob has 3.4 of travel (3.6 on flat tips): the mount is 30 × 30 × 22).

## Printing

Single material, **PETG** preferred (constant spring load). No supports.

- **Body** on its back face: the screw holes are vertical, the adjuster nut slots are horizontal with flat bridged ceilings (5.6 span) snapped to the layers of `layer_h` (0.16: set it to your layer height). The screw hole starts on two bridging layers, as in the [thumbscrews](../thumbscrews/README.md): layer 1 spans the slot from side wall to side wall and leaves a strip as wide as the hole, layer 2 bridges the strip and leaves a square, so the hole never hangs in the air and the ceiling sags less. The pin groove opens on the bed and the post nut slot on top (the nut drops in, corner down).
- **Plate** on its **front face**: the lip prints first, so the optic seat (the back of the lip) is a flat top surface instead of an overhang that could sag and tilt the optic, and the front face, where a cut mirror is taped, is the flattest face of the part. The bore, the cones and the A glass pocket open upward, the B rod holes run horizontally 0.54 under the back face (their roof may droop a little: run a Ø2.2 drill through if a rod does not slide in; the rod bears on the lower side, which prints clean), the pin groove and the set screw nut slot open on the bed (round roof of about 1, flat roof of about 3).
- **Print the nut coupon first** (`part = nut_coupon`, below) in the same material and settings.

### Nut slot coupon

![Nut slot coupon: four stations with 1 to 4 notches](../../docs/mirror_mount_kinematic_coupon.png)

Four stations with the body's double nut stack, slots **2.4 / 2.56 / 2.72 / 2.88** thick (`nut_z_fit` 0.1 / 0.26 / 0.42 / 0.58 over the 2.3 nut, whole layers at 0.16; the console prints them for your `layer_h`), marked by 1 to 4 notches on the top edge. The slot roofs have the same bridging layers as the body; a bridged roof can still sag a little, so the thinnest slot may not take a nut. Find the thinnest station where both nuts go in, set `OPTSYS_NUT_Z_FIT` (`lib/hardware.scad`, one value for every part) to it, and try the 60° trick on it: an M3 screw through both nuts should reach a position that turns firm but smooth. **Tested:** station 2 (`nut_z_fit` 0.26, PETG at 0.16 layers), now the default. That coupon had the nuts flats first (6.4 slot opening); the corner-first slots now in the body and the coupon have a shorter bridge, which sags less, so the value should still hold. The corner-first slot is also the first to hold the nut between parallel walls across its flats (`nut_fit` 0.2, as the other captive nut slots): **tested** on a reprinted station 2 (corner-first slots, nuts 10 apart): the nuts slide in perfectly.

## Hardware

For the defaults (the console prints the lengths for the current settings):

| Item | Qty |
|---|---|
| M3 × 20 socket head cap screw in an M3 [thumbscrew](../thumbscrews/README.md) knob (adjusters A, B; the console gives the length for `knob_l`) | 2 |
| M3 nut (two per adjuster) | 4 |
| Steel ball 3/16 in (Ø4.76) | 3 |
| Ø4 extension spring, cut to 15.6 | 1 |
| Pin Ø2 × 8 for the spring ends (steel wire, nail, paper clip) | 2 |
| Hard steel rod Ø2 × 8 for the B groove (drill bit shanks, needle rollers: soft wire dents and the groove turns into a detent; not with `cones`) | 2 |
| Microscope slide square 7 × 7 (`flat_w`; measure its thickness, `flat_t`; not with `cones`) | 1 |
| M3 × 4 set screw, nylon tip, + M3 nut (`round`) | 1 |
| M4 nut + M4 set screw, 5.2 + the post thread depth long (e.g. M4 × 10) | 1 |
| Glue for the A glass (cyanoacrylate or epoxy, thin; not foam tape) or, with `cones`, for the A and B balls | |
| Grease for the screw tips | |

## Assembly

1. Kelvin: slide the two B rods into their holes from the left edge of the plate and push them to the end with a wire (they are held by the holes; a drop of glue at the mouth if they slide); glue the glass square into its pocket at A (a thin, even layer: the glass face sets the A contact height). `kelvin_tip`: face each screw tip on the lathe and turn a 140° cone Ø2 in it (held by the thread in a split tapped bush). `cones`: glue the A and B balls into their plate cones.
2. Put two nuts into each adjuster stack (A from the top face, B from the left face) and thread the screws in from the back until the tips just show in the ball pockets.
3. Drop the M4 nut into the post slot from the body front and turn the M4 set screw in from the bottom until it bottoms on the wall behind the nut; screw the mount onto the post with the rest.
4. Turn each adjuster's nut 2 to the position that gives the friction you want (see *Double nut adjusters*).
5. Hook one end of the spring on a pin and lay the pin in the body back groove; pass the spring through the body.
6. With the body front up, put the P ball in its cone and the A and B balls on the screw tips (a little grease holds them in the tip cones), place the plate on the three balls, pull the spring through the plate with a hook and lay the second pin in the front groove.
7. `round`: put the set screw nut in its slot from the front, insert the optic from the back, tighten the set screw gently. `open`: glue or tape the beamsplitter on the plate front last.

## Customizer

- **Output:** `part` (`assembly`, `body`, `plate`, `nut_coupon`), `section` (cut through B and P, or through the post), `show_dims`.
- **Optic:** `optic` (`round`, `flat`, `open`), `optic_d`, `optic_t` (sets the height of the set screw), `optic_fit`, `lip_w`, `lip_t`.
- **Adjusters:** `seats` (`kelvin_tip`, `kelvin_loose`, `cones`), `ball`, `knob_l` 4 (screw length taken up by the thumbscrew knob), `flat_w` 7 and `flat_t` 1 (the glass square at A).
- **Spring:** `pin_d`, `pin_l` (both also size the B groove rods with Kelvin seats: `pin_d` about 1.2 to 2.4 and `pin_l` 6 or more at the 30 size with 3/16 in balls), `spring_hole_d`, `spring_preload`.
- **Body and plate:** `size_min` (30), `gap` (1.5), `corner_r`, `edge_chamfer`.
- **Quality:** `layer_h` (the adjuster nut slots are snapped to it).
