# Design: BS clamp (`bs_clamp`)

Status: **agreed with the owner in chat and implemented in `parts/clamps/bs_clamp.scad` (2026-12-24), not printed yet.** README: `parts/clamps/bs_clamp.md`.

An arm clamped on a post, with a screw at its end that presses a beamsplitter cube down on its base. It complements the [kinematic platform](kinematic_platform.md), which has no cube holder. Reference: the Edmund Optics clamp in the owner's photo (post on the platform, arm, knob and round pad on the cube). New part in `parts/clamps/`.

## Asked for by the owner (2026-12-24)

- Clamps on a post and presses the BS against the base.
- Reuses the clamp of the [cross clamp](cross_clamp.md).
- The arm length, from the post to the screw that presses the BS, can be chosen.

## How it mounts on the platform

- The post screws into the **M4 nut of the free corner** of the platform, at (-23, 23), with an M4 set screw. A Ø10 post is flush with both edges there, and beams along X and Y pass through the cube without meeting it; on either of the two edge nuts it would stand in a beam.
- That nut is **32.5** from the centre of the platform: the default `arm_l`.
- With a Ø10 post, cubes up to about 35 sit centred. A 50 cube moves 7.5 along each axis, away from the post, and overhangs the platform by 4.5; the 32.5 arm then presses 10.6 from its centre, still well inside. One arm covers cubes of 20 to 50; one of 43 would press a 50 cube at its centre.
- The post and the cube both stand on the platform, so the clamping force closes inside it: it loads neither the balls nor the adjusters.
- The set screw is the weak point: 20 N on the cube gives 0.65 N·m at the foot of the post, about 130 N on the M4 nut. Tighten by hand, gently.

## Agreed decisions (owner, 2026-12-24)

- **Arm length as a parameter** (`arm_l`), one print per length; no slot in the arm.
- **Swivelling pad** with felt, so tightening does not turn the cube; not a TPU cap on the screw tip.
- **Second round, after seeing it in OpenSCAD:** the pad's nut goes in from the top, not from the side; the pad is conical; the arm is lower (it looked coarse at 14).
- **M3 clamp screw with a hex key**, the clamp of the cross clamp; no M4 knob.

## Geometry

Coordinates: post axis Z through the origin, the arm toward +X, its bottom face at z = 0.

| Feature | Rule | Default (Ø10) |
|---|---|---|
| Post bore | `post_bore`: the keys of the cross clamp (`rod4` ... `post12_7`); closed 100° V seat toward the arm, `rod_play()` | `post10` |
| Clamp | the clamp of the cross clamp (`jaw_clamp_cut`, `lib/rod_seats.scad`): slit out to the end face, M3 cap screw (head flush) and captive nut beyond the bore; plus a relief slit behind the bore, 1 wide and 6 long | end face 12 from the post axis, M3 x 12 |
| Arm | `arm_l`, post axis to press screw; `arm_h` 10 high, as the post collar that works; the clamp end as wide as the bore asks (16 at least), narrowing to a round end 13 wide | 32.5; 51 x 19 x 10 overall |
| Press screw | M4 cap screw in a Ø16 x 9 [thumbscrew](../../parts/thumbscrews/README.md) knob (mode `cap`), vertical, through one captive nut in a side slot from the round end (`kin_nut_slot`, `nut_z_fit()`), 2.08 above the bottom face: the reaction pushes the nut up against 4.4 of arm | M4 x 25, travel 4.4 |
| Pad | Ø14 at the felt, Ø11 at the top, 7.7 high; an M4 nut, locked on the screw tip with the tip one turn out, drops through a hexagonal mouth (`nut_fit()`) into a round chamber where it turns free; the tip bears on a solid floor, 2.08 | cube top 9.7 to 14.1 below the arm |
| Pad retention | the corners of the nut catch 0.43 under the flats of the mouth, unless the two hexagons line up within 3°: one angle in ten | |

The coarse height is set by sliding the arm on the post; the press screw only does the last millimetres.

## Print

- Arm flat on its bottom face, bore vertical: the jaws and the arm bend within the layers. The press nut slot is roofed with the two bridging layers.
- Pad on its felt side: solid floor on the bed, and the chamber closes to the mouth at 45°, no overhang.
- No supports, PETG-CF, single material.

## Found while implementing (2026-12-24)

- **The clamp is shared code now:** `jaw_clamp_cut`, `jaw_clamp_check` and the `jaw_*` functions in `lib/rod_seats.scad`. The cross clamp's CSG is identical before and after for its 25 pairs of bores.
- **Relief slit.** The arm lies behind both jaws, as the lap in half B of the cross clamp, and stiffens them. Here it is as high as the jaws, so the slit goes through the whole height. 2D finite elements (plane stress, 0.25 mm, E = 3500 MPa assumed, half model): the screw force that takes up the 0.15 of play, and the highest stress at 500 N of screw force with the rod in contact. An estimate, not a test.

  | Bore | Arm width | Close | Stress |
  |---|---|---|---|
  | Ø4 | 16 | 78 N | 29 MPa |
  | Ø6 | 16 | 57 N | 37 MPa |
  | Ø8 | 17 | 46 N | 40 MPa |
  | Ø10 | 19 | 42 N | 51 MPa |
  | Ø12.7 | 22 | 37 N | 46 MPa |

  With `arm_h` 10 and the relief 6 long (4 long takes about 30 % more force to close). The cross clamp was accepted with up to 61 MPa at the same force.
- **M4 x 25, not M4 x 30** (found in review): stock M4 cap screws are threaded up to the head only to 25 long; an M4 x 30 has about 10 of plain shank there, where the nut of the `cap` knob goes. With `press_screw_l` over 25 the part takes the Ø16 x 7 knob of mode `head`, which needs no nut, and counts 20 of thread: M4 x 30 gives 8.8 of travel, more gives nothing. An arm over 11 high needs it too.
- **Nut in the pad from the top** (owner, 2026-12-24). The first pad had a slot open to one side. A pocket open at the bottom would leave the tip nothing to push on; from the top the floor stays solid. A round pocket would not hold the pad when the screw goes up, hence the hexagonal mouth over the round chamber: the nut goes in with the hexagons lined up and any turn locks it. If the screw happens to stop lined up, the pad stays on the cube: turn the knob a little and lift again.
- **The post weighs on the platform's free corner.** The clamping force closes inside the platform, the weight does not: a 60 mm steel post and the arm (about 50 g) take about 0.5 N off the pivot P, which only half of the spring's pull holds. A 100 mm post, about 0.75 N. The spring's force is not recorded.

## To check in the first print

- That the clamp holds the arm level on a Ø10 post while pressing, with the M3 tightened by hand with a short key.
- That the pad nut drops through the mouth, turns free under load and holds the pad when the screw goes up.
- That the threadlocker holds the pad nut: it is what keeps the tip one turn out.
- How hard the knob can be tightened before the platform's corner nut or the post give.
- That the platform still rests on its pivot ball with the post in the corner; if not, a shorter post or more `spring_preload`.
