# Design: kinematic platform (`kinematic_platform`)

Status: **agreed with the owner in chat (2026-12-18); implemented in `parts/stages/kinematic_platform.scad` (from a claude.ai chat, 2026-12-18), not printed yet.** Print the nut coupon for M4 first. Read "Found while implementing" at the end: it overrides the numbers above where they differ.

A tip/tilt platform on a post, to level something that sits on top of it: first the owner's beamsplitter cubes salvaged from projectors (X-cubes and some PBS, about 20 to 50 mm), later the 30 mm cage cube. It is the [compact kinematic mount](mirror_mount_kinematic.md) ("the small one", printed and working) laid flat and made larger, with everything that mount taught. Reference: Thorlabs KM100B / KM200B kinematic platform mounts (48.8 mm square, ±4°, M4 tapped holes in the platform).

## Agreed decisions (owner, 2026-12-18)

- **Size 56** (`S`, the cage cube's side), parametric.
- **Adjusters selectable, `adjuster` = `M4` (default) or `M3`.** M4 is the owner's usual screw and suits this size; the nut slot fits were tested with M3 only (`nut_z_fit` 0.26, `nut_fit` 0.2), so the nut coupon is printed for M4 before the part.
- **Fixed pivot, two adjusters** (as the small one): each knob levels one axis, so a bubble level converges in one pass per axis. The height is set by the post in its post holder; a third adjuster (piston) was not chosen, since it couples the axes for ±2 mm the post already gives.
- **The cube sits on a separate adapter** screwed onto the platform: one small printed adapter per cube, as the QM lens adapters are one per lens. The platform does not change with the cube.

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
| Adjusters | **in the body, pushing up**, knobs **below** the body at the corners (the load on top never covers them; 30 from the post axis, clear of a Ø25 post holder). A's nuts go in from the +Y face, B's from the −X face | M4 × 25 in M4 [thumbscrews](../../parts/thumbscrews/README.md) |
| Post | M4 nut at the centre of the body, 3.5 above its bottom face, slot from a side face | |
| Spring | vertical, **halfway from P to the centre** on the diagonal: loads A 0.25, B 0.25, P 0.5. Pins in grooves on the plate top (sunk under the face, covered by the adapter) and on the body bottom | at (10.5, −10.5); pin to pin ≈ 25 |
| Gap | 2.3, the most the 3/16 in balls allow at the P cones (`br / √2 − gap / 2` ≥ 0.5) | |
| Depths | body from the double nut stack (13.5 at least with M4, 11.8 with M3) and the screw length; plate ≈ 10 (Kelvin seats below, grid nuts above) | body 16, plate 10: ≈ 28 high |
| Top grid | **4 × M4 captive nuts at (±12.5, 0) and (0, ±12.5)** in the plate, slots from the nearest side face, fully enclosed; the adapters screw on from above (heads in counterbores) | |

Numbers at S 56 (from the stack of the small one; the console gives the real ones): M4 × 0.7 **16.7 mrad per turn** (≈ 0.95°), M3 × 0.5 11.9 mrad (≈ 0.68°); tilt about **+8° / −2.7°** with M4 × 25 under a 4 mm knob (down: the plate edge beyond A / B touches the body across the 2.3 gap). The nuts end up 10 × 0.7 = 7 apart with M4 in a 16 body (16 × 0.5 = 8 with M3).

Load: the platform centre lies on the line A–B, so the weight of a centred cube goes to A and B (half each) and P is held only by the spring (half its pull). That is enough while the centre of gravity does not move far toward the free corner; the console prints the spring share.

### Cube adapter (`part = cube_holder`)

For glass cubes: X-cubes use all four side faces, PBS two or three, so nothing may cover the side faces, and the centre of the top is not pressed (on an X-cube it is where the four prisms meet).

| Feature | Rule | Default |
|---|---|---|
| Base | floor `floor_t` on the platform, square, `max(S, cube_size + 2 * post_w)`: it may overhang the platform for the larger cubes; 4 × M4 counterbored to the grid | floor 4 |
| `cube_size` | the cube side; the cube centre on the post axis | 20 to 50 |
| Location | **three low pads**: two on the −X face (at ±0.3 `cube_size`), one on the −Y face (centre), `pad_h` high, at the bottom edge of the cube, so the faces stay clear | `pad_h` 3 |
| Hold-down | a **bridge along the diagonal** over the top face, on two posts outside the (−X, +Y) and (+X, −Y) corners of the cube (not in front of any face), held by two M4 screws into nuts in the posts. The bridge **bottoms on the posts**: the force on the glass is set by the geometry, a felt strip under the bridge squeezed `felt_squeeze`, not by how hard the screws are turned | felt 1, squeeze 0.3 |
| Console | the cube centre height above the post top (body + gap + plate + floor + `cube_size` / 2), to choose the post for the beam height | |

The cube is placed against the pads by hand and the bridge holds it by friction; changing the cube means another adapter (presets for the owner's cubes once measured).

**Later:** a QM39 adapter on the same grid for the 30 mm cage cube (its bottom receptor, locked by the cube's own QM39 lock screw).

## Implementation notes

- **Shared code goes to a library** (`lib/kinematics.scad`): the corner-first nut slot with its bridging layers, the pin groove, the Kelvin B groove (rod holes, lead-in) and A pocket, the tip-cone ball height, the screw length and resolution echoes. The compact kinematic mount is changed to use it: compare its CSG before and after for every preset (identical).
- The nut coupon (`part = nut_coupon`) takes `adjuster`, so M4 is tested before the platform is printed.
- Print orientation: body on its bottom face (screw holes vertical, nut slots horizontal with bridged roofs, as the small one); plate **on its top face** (the flattest face is the platform; Kelvin seats open upward); cube adapter on its floor, the bridge flat.
- Asserts: seats, nut stacks and spring channel `wall` from each other, from the post nut and from the grid nuts; grid counterbores clear of the pads; posts clear of the cube corners; gap against the cones.

## Customizer groups (by use)

Output (`part`: `assembly`, `body`, `plate`, `cube_holder`, `nut_coupon`; `section`; `show_dims`), Platform (`size`), Adjusters (`adjuster`, `seats`, `ball`, `nut_z_fit`, `nut_fit`, `knob_l`, `flat_w`, `flat_t`), Cube (`cube_size`, `pad_h`, `felt_t`, `felt_squeeze`), Spring (`pin_d`, `pin_l`, `spring_hole_d`, `spring_preload`), Body and plate (`gap`, `corner_r`, `edge_chamfer`), Quality (`layer_h`).

## Found while implementing (2026-12-18)

- **Gap 1.6, not 2.3.** With 3/16 in balls the B rod holes sit 2.39 above the ball centre, so the plate skin between them and the face toward the ball is 1.29 − gap / 2: 2.3 left 0.14, less than two layers; 1.6 leaves 0.49, three layers at 0.16 (the compact mount, gap 1.5, has 0.54). Down tilt −1.9° (up +8.6° with M4 × 25 under a 4 mm knob): enough to level on a post. The P cone limit (2.37) no longer decides.
- **Cube holder floor 6, not 4:** the M4 cap screw heads (4) are counterbored in it with 1.7 under them; the cube sits over the counterbores (from `cube_size` 25 up).
- **Pads at ±0.35 of the cube side** (the single pad on the −Y face at +0.35, not at the centre), so no pad stands on a grid counterbore for cubes from 15 up (assert).
- **Felt bosses at 0.6 of the half diagonal** of the cube top, Ø8, 1 high; the bar clears the cube top by the boss plus the squeezed felt (1.7).
- **Grid nuts** centred 3.5 below the top face (the nut rule; slot 1.92 to 5.28, whole layers), blind holes 8.8 deep (1.2 of plate under them), so an adapter screw can't reach the body: M4 × 10 from the 6 floor. Bridge screws M4 × 14 into nuts 3.5 under the post tops.
- **Shared code** in `lib/kinematics.scad` (the existing kinematics library, not a new file): `kin_layers`, `kin_slot_z0`, `kin_tip_ball_h`, `kin_nut_slot` / `kin_nut_slot2d`, `kin_pin_groove`, `kin_groove` / `kin_groove_cut`. The compact mount uses them: its CSG is identical before and after (every `part` × `optic` × `seats`, plus Ø25.4 / 5/32 in, Ø20 / pin 1.5 / gap 1 and the 40 open variants).
- **Cube holder floor:** `max(S, cube_size + 2 * (pad_t + 1))` square, plus lobes under the two posts (not `cube_size + 2 * post_w`); the bridge is its own part (`part = bridge`), printed on its top face.
- **The nut coupon** uses the body's nut spacing as the slots land on the layers (7.04 with M4 at 0.16).
- Defaults: `cube_size` 30 (20 to 60), `body_t` 16 (13.6 at least with M4, 11.7 with M3), `plate_t` 10 (9.5 at least for the grid nuts). Height 27.6; a 30 cube's centre is 48.6 above the post top.
