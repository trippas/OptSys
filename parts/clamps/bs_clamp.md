# BS clamp

*Part of [OptSys](../../README.md).*

![BS clamp on the kinematic platform, pressing a 25.4 mm cube](../../docs/bs_clamp.png)

An arm clamped on a post, with a screw at its end that presses a beamsplitter cube down on its base. It complements the [kinematic platform](../stages/kinematic_platform.md), which has no cube holder. Design note: [`docs/design/bs_clamp.md`](../../docs/design/bs_clamp.md).

## How it works

![Section through the post and the press screw: the nut in the arm, the pad on its nut, the felt](../../docs/bs_clamp_section.png)

- **On the platform:** the post screws into the M4 nut of the free corner with an M4 set screw. That nut is **32.5** from the centre, the default `arm_l`, and there the post is out of the beams that cross the cube. One arm serves cubes of 20 to 50: up to about 35 they sit centred; larger ones move away from the post and the pad presses them off centre, still well inside.
- **Post clamp:** the one of the [cross clamp](README.md). An M3 screw beyond the bore closes the slit and the jaws push the post into a closed 100° V seat. A relief slit behind the bore lets them close. The post's diameter comes from a dropdown (`post_bore`).
- **Press screw:** an M4 thumbscrew through a captive nut near the bottom of the arm; the reaction pushes the nut up against the thick side. Slide the arm on the post to about 13 above the cube and tighten its M3; the thumbscrew only does the last millimetres (travel 4.8 with M4 × 25, 8.2 with M4 × 30).
- **Swivelling pad:** an M4 nut locked on the screw tip turns inside the pad, so the pad does not turn the cube while tightening. When it hangs, the nut sits in a recess and the pad cannot slide off.

Tighten the thumbscrew **gently, with two fingers**: the force goes back through the arm and the post to one M4 nut of the platform.

The weight of the post and the arm (about 50 g with a 60 mm steel post) hangs on the free corner and takes some load off the platform's pivot, which only the spring holds down. Use the shortest post that serves; if the pivot lifts, raise the `spring_preload` of the platform.

## Hardware

For the defaults (the console gives the lengths for other settings):

| Item | Qty |
|---|---|
| M3 × 12 cap screw (post clamp; M3 × 14 with a Ø12.7 post) | 1 |
| M3 nut | 1 |
| M4 × 25 cap screw in a Ø16 × 7 [thumbscrew](../thumbscrews/README.md) knob (`screw_type` = `head`, `h` 7) | 1 |
| M4 nut (arm, pad) | 2 |
| Felt disc Ø14, about 2 thick | 1 |
| Ø10 post, 55 or longer for a 25.4 cube (the console gives it for `cube_size`), | 1 |
| M4 set screw for the platform: 5.3 to 8.8 in it, plus the thread of the post (e.g. M4 × 12) | 1 |

The knob is the `head` one because M4 cap screws longer than 25 usually have no thread under the head, where the nut of a `cap` knob goes; for the same reason a screw longer than 30 gives no more travel.

To loosen the arm without a key, an M3 × 20 thumbscrew with a Ø12 × 7 knob goes in the same hole instead of the M3 × 12 (Ø10 post).

## Printing

`part` = `plate` gives the arm and the pad as they print: the arm on its bottom face, the pad with its felt side up. No supports, single material (PETG-CF).

Assembly:

1. Slide an M4 nut into the slot at the round end of the arm and screw the thumbscrew through it from above.
2. Thread the last M4 nut on the tip with threadlocker until the tip stands out one turn (0.7; 1.0 at most), and let it dry.
3. Slide the pad onto that nut from the side. Glue the felt under it.
4. Drop the M3 nut into its slot in the top face and start its screw.

To take the pad off, lift it against the screw tip and slide it out.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly, plate, arm, pad), `section`, `show_dims` |
| Arm | `arm_l` 32.5 (post to press screw), `post_bore`, `arm_h` 14 |
| Press screw | `press_screw_l` 25, `pad_d` 14 |
| View | `cube_size` 25.4 (ghost cube and post length in the console) |
| Clamp | `rod_v_angle` 100, `slit_w` 1.5, `jaw_t` 4.4 |
| Edges | `edge_chamfer` 0.2, `bore_chamfer` 0.5 |
| Quality | `layer_h` 0.16, `$fn`, `chamfer_steps` |

## To test

Not printed yet. Check that the arm stays level on the post while pressing, that the pad nut slides in, turns free and stays in its recess, that the cube does not turn when tightening, and that the platform still rests on its pivot ball with the post in the corner.
