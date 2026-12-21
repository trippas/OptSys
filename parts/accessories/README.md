# Bench accessories

*Part of [OptSys](../../README.md).*

Small utility parts for the bench: a post collar, a cable clip and a V clamp for cylinders. All three are single-material prints with stock screws and captive nuts (or no hardware at all).

## Post collar

![Post collar on a Ø10 post](../../docs/post_collar.png)

A split ring clamped on a post (Thorlabs R2 style). It rests on the top of the post holder, so the post goes back in at the same height every time. Design note: [`docs/design/post_collar.md`](../../docs/design/post_collar.md).

- **Clamp:** one tangential socket head cap screw across a 1.5 mm slit, its head flush in a seat, a captive nut on the other side; the ring closes round the post without marking it. Tighten it with a hex key.
- **Post:** `post_d` 10 (the owner's posts) or any other diameter (12.7 for metric optical posts), `bore_clearance` 0.3.
- **Hardware:** 1× M4 × 10 socket head cap screw (or M3 × 10 with `clamp_screw = M3`), 1× M4 nut. The console prints the length for other sizes.
- **Printing:** flat on its bottom face (the face that rests on the holder), no supports. Drop the nut into its slot from the top, corner down (it wedges in the V at the bottom and does not turn), before putting the screw in; the slot keeps 3.5 mm of wall to the outer faces and 2.5 to the bore. The head seat (Ø8 × 4 for M4) is a horizontal hole and prints without supports.

## Cable clip

![Cable clip on a Ø6 rod with two cables](../../docs/cable_clip.png)

Snaps onto a cage rod or a post from the side and holds one or more cables in open seats. No hardware. Design note: [`docs/design/cable_clip.md`](../../docs/design/cable_clip.md).

- **Rod:** `rod_d` 6 (cage rods Ø6 and Ø4, posts Ø10 / Ø12.7), `rod_grip` 0.1 so it stays put, `rod_snap` 0.6 per side.
- **Cables:** `cable_d` 4, `cables` 1 … 6 seats side by side, `cable_snap` 0.4 per side.
- **Printing:** flat, profile on the bed, no supports. PETG flexes better than PETG-CF; if the arms crack, use PETG or lower the snap.

## V clamp for cylinders

![V clamp with a Ø15 cylinder on a post](../../docs/v_clamp.png)

Holds a laser pointer, a laser diode module or any cylinder on a post (Thorlabs VC1 style): a base with a V and a clamp bar with an inverted V, closed by two screws. The cylinder touches four lines and centres itself. Design note: [`docs/design/v_clamp.md`](../../docs/design/v_clamp.md).

- **Range:** one print holds `cyl_min` … `cyl_max` (default Ø10 … Ø20; the largest is about twice the smallest, an assert says the limit). The gap between base and bar takes up the difference.
- **Clamp:** two cap screws down through the bar into captive nuts in the base. The holes go through the base, so one length covers the range; at the smallest cylinder the screws stick out under the base, beside the post.
- **Post:** captive M4 nut at the bottom, M4 set screw as the stud (the hole stops at the nut, as on the cage plates).
- **Hardware (defaults):** 2× M4 × 35 cap screws (OptSys thumbscrew knobs or plain heads), 2× M4 nuts, 1× M4 nut + M4 × 10 set screw for the post.
- **Axis height:** 13.2 (Ø10) … 19.7 (Ø20) above the post top; the console prints it for `cyl_d`.
- **Printing:** both pieces standing on an end face (`part = both`), so the V flanks are vertical walls; no supports. The nuts drop into slots on the top end face.
- For Ø20 / Ø25 bars in a 30 mm cage, use the small lens plate with `optic = cylinder` instead.

## Parameters

| Part | Groups |
|---|---|
| Post collar | Output (`part`, `show_dims`) → Post (`post_d`, `bore_clearance`) → Clamp (`clamp_screw`, `slit_w`, `nut_clearance`) → Shape (`collar_h`, `ring_wall`, `edge_chamfer`) |
| Cable clip | Output → Rod (`rod_d`, `rod_grip`, `rod_snap`) → Cables (`cable_d`, `cables`, `cable_clearance`, `cable_snap`) → Shape (`clip_w`, `snap_wall`, `neck`, `mouth_chamfer`, `edge_chamfer`) |
| V clamp | Output (`part`: assembly, base, bar, both) → Cylinder (`cyl_min`, `cyl_max`, `cyl_d`) → Clamp (`clamp_screw`, `nut_clearance`) → Shape (`block_l`, `bar_t`, `edge_chamfer`) → Post (`post_mount`, `post_hole_d`) |

## To test

The post collar is printed and works (owner, 2026-12-21, preset `M3, collar 10 high (Ø10 post)`). The other two are not printed yet. First prints: a cable clip on a Ø6 and a Ø4 rod (snap force, does it stay put?), the V clamp with a laser pointer.
