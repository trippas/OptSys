# BS clamp

*Part of [OptSys](../../README.md).*

![BS clamp on the kinematic platform, pressing a 25.4 mm cube](../../docs/bs_clamp.png)

An arm clamped on a post, with a screw at its end that presses a beamsplitter cube down on its base. It complements the [kinematic platform](../stages/kinematic_platform.md), which has no cube holder. Design note: [`docs/design/bs_clamp.md`](../../docs/design/bs_clamp.md).

## How it works

![Section through the post and the press screw: the nut in the arm, the pad on its nut, the felt](../../docs/bs_clamp_section.png)

- **On the platform:** the post screws into the M4 nut of the free corner with an M4 set screw. That nut is **32.5** from the centre, the default `arm_l`, and there the post is out of the beams that cross the cube. One arm serves cubes of 20 to 50: up to about 35 they sit centred; larger ones move away from the post and the pad presses them off centre, still well inside.
- **Post clamp:** the one of the [cross clamp](README.md). An M3 screw beyond the bore closes the slit and the jaws push the post into a closed 100° V seat. A relief slit behind the bore lets them close. The post's diameter comes from a dropdown (`post_bore`).
- **Press screw:** an M4 thumbscrew through a captive nut near the bottom of the arm; the reaction pushes the nut up against the thick side. Slide the arm on the post to about 12 above the cube and tighten its M3; the thumbscrew only does the last millimetres (travel 4.4 with M4 × 25).
- **Swivelling pad:** an M4 nut locked on the screw tip turns inside the pad, so the pad does not turn the cube while tightening. The nut goes in from the top, through a hexagonal mouth into a round chamber: turned a little, its corners catch under the mouth and the pad hangs from it.

Tighten the thumbscrew **gently, with two fingers**: the force goes back through the arm and the post to one M4 nut of the platform.

The weight of the post and the arm (about 50 g with a 60 mm steel post) hangs on the free corner and takes some load off the platform's pivot, which only the spring holds down. Use the shortest post that serves; if the pivot lifts, raise the `spring_preload` of the platform.

## Hardware

For the defaults (the console gives the lengths for other settings):

| Item | Qty |
|---|---|
| M3 × 12 cap screw (post clamp; M3 × 14 with a Ø12.7 post) | 1 |
| M3 nut | 1 |
| M4 × 25 cap screw in a Ø16 × 9 [thumbscrew](../thumbscrews/README.md) knob (`cap`; preset *M4 cap, Ø16* with `screw_l` 25) | 1 |
| M4 nut (knob, arm, pad) | 3 |
| Felt disc Ø14, about 2 thick | 1 |
| Ø10 post, 50 or longer for a 25.4 cube (the console gives it for `cube_size`), | 1 |
| M4 set screw for the platform: 5.3 to 8.8 in it, plus the thread of the post (e.g. M4 × 12) | 1 |

For more travel (8.8), or an arm higher than 11, use an M4 × 30 with `press_screw_l` 30. M4 cap screws over 25 usually have no thread under the head, where the nut of the `cap` knob goes, so it takes a knob of mode `head` (`h` 7); for the same reason a longer screw gives no more travel.

To loosen the arm without a key, an M3 × 20 thumbscrew with a Ø12 × 7 knob goes in the same hole instead of the M3 × 12 (Ø10 post).

## Printing

`part` = `plate` gives the arm and the pad as they print: the arm on its bottom face, the pad on its felt side. No supports, single material (PETG-CF).

Assembly:

1. Slide an M4 nut into the slot at the round end of the arm and screw the thumbscrew through it from above.
2. Thread the last M4 nut on the tip with threadlocker until the tip stands out one turn (0.7; 1.0 at most), and let it dry.
3. Glue the felt under the pad. Drop the nut into the pad with the two hexagons lined up and turn it a little: the pad stays on.
4. Drop the M3 nut into its slot in the top face and start its screw.

To take the pad off, turn it until the hexagons line up again.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, plate, arm, pad), `section`, `show_dims` |
| Arm | `arm_l` 32.5 (post to press screw), `post_bore`, `arm_h` 10 |
| Press screw | `press_screw_l` 25, `pad_d` 14 |
| View | `cube_size` 25.4 (ghost cube and post length in the console) |
| Clamp | `rod_v_angle` 100, `slit_w` 1.5, `jaw_t` 4.4 |
| Edges | `edge_chamfer` 0.2, `bore_chamfer` 0.5 |
| Quality | `layer_h` 0.16, `$fn`, `chamfer_steps` |

## To test

Not printed yet. Check that the arm stays level on the post while pressing, that the pad nut drops in, turns free and holds the pad, that the cube does not turn when tightening, and that the platform still rests on its pivot ball with the post in the corner.
