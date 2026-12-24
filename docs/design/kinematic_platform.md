# Design: kinematic platform (`kinematic_platform`)

Status: **agreed with the owner in chat (2026-12-18); implemented in `parts/stages/kinematic_platform.scad` (from a claude.ai chat, 2026-12-18), not printed yet.** The M4 nut coupon is printed and works. Read "Found while implementing" at the end: it overrides the numbers above where they differ.

Print result (owner, 2026-12-21): the M4 nut coupon works well (which station was not reported); `nut_z_fit` 0.26 and `nut_fit` 0.2 stay as the defaults.

A tip/tilt platform on a post, to level something screwed on top of it: first the owner's beamsplitter cubes salvaged from projectors (X-cubes and some PBS, about 20 to 50 mm), held by a system of the owner's, later the 30 mm cage cube. It is the [compact kinematic mount](mirror_mount_kinematic.md) ("the small one", printed and working) laid flat and made larger, with everything that mount taught. Reference: Thorlabs KM100B / KM200B kinematic platform mounts (48.8 mm square, ±4°, M4 tapped holes in the platform).

## Agreed decisions (owner, 2026-12-18)

- **Size 56** (`S`, the cage cube's side), parametric.
- **Adjusters selectable, `adjuster` = `M4` (default) or `M3`.** M4 is the owner's usual screw and suits this size; the nut slot fits were tested with M3 only (`nut_z_fit` 0.26, `nut_fit` 0.2), so the nut coupon is printed for M4 before the part.
- **Fixed pivot, two adjusters** (as the small one): each knob levels one axis, so a bubble level converges in one pass per axis. The height is set by the post in its post holder; a third adjuster (piston) was not chosen, since it couples the axes for ±2 mm the post already gives.
- **Top: the hole pattern of the commercial platforms** (owner, 2026-12-18, from photos of a KM100B-style platform): a larger thread at the centre and three at the edges of one corner, "right at the edge", in the middle of two sides and at the corner between them. Captive nuts, as everywhere in OptSys.
- **No cube holder** (owner, 2026-12-18: "for now I'll go with another system"). The first version had one (floor with three pads, a bridge on two posts pressing felt pads on the cube top); it was removed before printing, with the four M4 at (±12.5, 0), (0, ±12.5) it screwed onto. Since 2026-12-24 the [BS clamp](bs_clamp.md) does it, on a post in the corner nut.

## What carries over from the compact kinematic mount

- **Kelvin seats** (`seats`: `kelvin_tip` default, `kelvin_loose`, `cones`): P between a cone in the plate and a cone in the body; B in a V groove of two hard rods slid in from the plate edge, along the line to P, with the lead-in (rods exposed, 45° mouth); A on a square of microscope slide glued in a pocket. The A and B balls (3/16 in) sit in the 140° cone turned in each screw tip.
- **Double captive nuts** per adjuster, corner first, slots of whole layers (`layer_h` 0.16), nut 2 as far back as the body allows; the friction is set at assembly by turning nut 2 by 60°. No lock screws.
- **One Ø4 extension spring on pins** lying in open grooves (no hooks); the console gives the cut length.
- **Post nut captive, the screw hole stops at the nut** (the M4 set screw bottoms on the wall behind it). Single material (PETG / PETG-CF), chamfered edges, dimensions to the console and `%` annotations only.

## What changes

### Layout

Coordinates: post axis Z through the origin, the platform top face at z = 0, the body below it. Seen from above: P at +X / −Y.

| Feature | Rule | Default (S 56) |
|---|---|---|
| Body and plate | **full squares** S × S (no L: nothing passes through, and the top needs the area) | 56 × 56 |
| Seats | P, A, B at three corners, `c` from the edges: P (S/2 − c, −(S/2 − c)), A at +Y of P, B at −X of P; the fourth corner is free | c 7: P (21, −21), A (21, 21), B (−21, −21) |
| Levers | S − 2c, the two axes orthogonal | 42 |
| Adjusters | **in the body, pushing up**, knobs **below** the body at the corners (the load on top never covers them; 30 from the post axis, clear of a Ø25 post holder). A's nuts go in from the +Y face, B's from the −X face | M4 × 20 in M4 [thumbscrews](../../parts/thumbscrews/README.md) |
| Post | M4 nut at the centre of the body, 3.5 above its bottom face, slot from the +Y face (the spring is on the −Y side) | |
| Spring | vertical, **halfway from P to the centre** on the diagonal: loads A 0.25, B 0.25, P 0.5; under S 50 it moves toward −Y to stay `wall` from the M6 nut slot (and toward −X if it comes too close to the P cone), A getting less. Pins along X in grooves on the plate top (sunk under the face) and on the body bottom | at (10.5, −10.5); pin to pin 21.2 |
| Gap | 2.3, the most the 3/16 in balls allow at the P cones (`br / √2 − gap / 2` ≥ 0.5) | |
| Depths | body from the double nut stack (13 at least with M4, 11.4 with M3, with the 4-layer web below) and the screw length; plate 10 (Kelvin seats below, top nuts above) | body 13, plate 10: 24.6 high |
| Top | **M6 captive nut at the centre**, slot to the +X face (between the spring and the edge nuts); **3 × M4 at the free corner (−X / +Y), `grid_edge` 5 from the side faces**: (−23, 0), (0, 23), (−23, 23), slots to the −X / +Y faces. Fully enclosed, blind holes; nothing of the seats under them | |

Numbers at S 56 (the console gives the real ones): M4 × 0.7 **16.7 mrad per turn** (≈ 0.95°), M3 × 0.5 11.9 mrad (≈ 0.68°); tilt **+5.9° / −1.9°** with M4 × 20 under a 4 mm knob (down: the plate edge beyond A / B touches the body across the 1.6 gap). The nuts end up 6 × 0.7 = 4.2 apart with M4 in the 13 body.

Load: the platform centre lies on the line A–B, so the weight of a centred load goes to A and B (half each) and P is held only by the spring (half its pull). That is enough while the centre of gravity does not move far toward the free corner; the console prints the spring share.

## Implementation notes

- **Shared code goes to a library** (`lib/kinematics.scad`): the corner-first nut slot with its bridging layers, the pin groove, the Kelvin B groove (rod holes, lead-in) and A pocket, the tip-cone ball height, the screw length and resolution echoes. The compact kinematic mount is changed to use it: compare its CSG before and after for every preset (identical).
- The nut coupon (`part = nut_coupon`) takes `adjuster`, so M4 is tested before the platform is printed.
- Print orientation: body on its bottom face (screw holes vertical, nut slots horizontal with bridged roofs, as the small one); plate **on its top face** (the flattest face is the platform; Kelvin seats open upward).
- Asserts: seats, nut stacks and spring channel `wall` from each other, from the post nut and from the top nuts; top nut slots from each other and from the spring channel and its pin groove; gap against the cones.

## Customizer groups (by use)

Output (`part`: `assembly`, `body`, `plate`, `nut_coupon`; `section`; `show_dims`), Platform (`size`), Adjusters (`adjuster`, `seats`, `ball`, `nut_z_fit`, `nut_fit`, `knob_l`, `flat_w`, `flat_t`), Spring (`pin_d`, `pin_l`, `spring_hole_d`, `spring_preload`), Body and plate (`gap`, `corner_r`, `edge_chamfer`), Quality (`layer_h`).

## Found while implementing (2026-12-18)

- **Gap 1.6, not 2.3.** With 3/16 in balls the B rod holes sit 2.39 above the ball centre, so the plate skin between them and the face toward the ball is 1.29 − gap / 2: 2.3 left 0.14, less than two layers; 1.6 leaves 0.49, three layers at 0.16 (the compact mount, gap 1.5, has 0.54). Down tilt −1.9° (up +8.6° with M4 × 25 under a 4 mm knob): enough to level on a post. The P cone limit (2.37) no longer decides.
- **Top nuts:** slots of `nut_z_fit` axial play in whole layers, as the adjuster nuts (same orientation, bridged far face: the plate prints on its top face). The M4 centred 3.5 below the top face (the nut rule; slot 1.76 to 5.28); the M6 (5.6 slot) would leave 0.7 over it at 3.5, so it sits under a 1.6 skin (slot 1.6 to 7.2). Blind holes 8.8 deep (1.2 of plate under them, then the 1.6 gap), so a hand-tight screw cannot reach the body: the thread below the top face is 5.28 to 8.8 (M4) and 7.2 to 8.8 (M6), plus the thickness of the part screwed on. `plate_t` 10 is the least for the M6. The post nut slot uses `nut_z_fit` too.
- **Shared code** in `lib/kinematics.scad` (the existing kinematics library, not a new file): `kin_layers`, `kin_slot_z0`, `kin_tip_ball_h`, `kin_nut_slot` / `kin_nut_slot2d`, `kin_pin_groove`, `kin_groove` / `kin_groove_cut`. The compact mount uses them: its CSG is identical before and after (every `part` × `optic` × `seats`, plus Ø25.4 / 5/32 in, Ø20 / pin 1.5 / gap 1 and the 40 open variants).
- **The nut coupon** spaces each station as the body would with that slot (as the slots land on the layers): 4.16 with M4 at 0.16 in the 13 body, so the webs are 0.96 / 0.8 / 0.64 for the first three stations; the fourth slot (3.68) needs 7 pitches (4.8), a thicker body. (The first version put the second slot of each station below the first, out through the bed face: one nut per station.)
- **Thinner body (owner, 2026-12-18: "make the lower plate thinner, bring the double nuts closer if needed"):** 4 layers (`nut_web` 0.64) between the two nuts of an adjuster instead of `wall` 1.2: the nuts only press on it. Two of the four are the bridging layers of the screw hole over the lower slot, so nut 1 bears on 2 to 4 layers; untested, the coupon checks it. With `body_t` 14 the web is 1.44 (7 pitches) for 1 more mm. With M4 they are 6 × 0.7 = 4.2 apart and the body is 13 (11.4 at least with M3); M4 × 20 adjusters, tilt +5.9° / −1.9°. The nut coupon has the same spacing.
- **Sizes 40 to 80 work** (owner, 2026-12-18: it broke under 56): the spring moves as above, the pins lie along X (at 45° their ends came to the M6 slot), and the post nut goes in from +Y (from −Y it met the spring under 44).
- Defaults: `body_t` 13, `plate_t` 10. Height 24.6 (the platform top above the post top).
