# Design: rotation stage (`rotation_stage`)

Status: **agreed with the owner (2026-12-13), implemented in `parts/stages/rotation_stage.scad` (README `parts/stages/README.md`), printed by the owner in white PETG without the scale (`scale_marks` off): works perfectly (2026-12-14); then the table with the two-colour scale (single-line marks and digits, no M4), assembled with a post holder on the breadboard.** Read "Found while implementing" at the end: it overrides the proposals above where they differ (base printed upright, the stack, the spring cut to 8.5). A concept sketch (proportions only) was shown to the owner before agreeing.

**Nut slots (owner, 2026-12-21):** the clutch nut goes in corner first too: 0.77 of floor under the corner instead of 1.2 (flat).

A small manual rotation stage screwed to the breadboard, turning about a vertical axis, to carry a post holder, a post or another part on top: for a prism or a diffraction grating. Size and function modelled on the OptoSigma KSP-406FP (Ø40 brass table on a lapped sliding surface, 360° coarse by hand, a clutch screw, then ±5° fine with a 0.25 pitch screw; 20 µm wobble, M3 holes). Its precision comes from a large flat bearing surface, not from a ball bearing: here a needle thrust bearing plays that role.

## Agreed decisions (owner, 2026-12-13)

- **Bearings: AXK2542 needle thrust cage between two AS2542 washers** (25 × 42 × 2 + 2 × 1) for height and tilt, **608ZZ** (8 × 22 × 7) in the middle for centering. The owner has both.
- **No worm drive:** a printed worm has 0.3–0.6° of backlash at this radius. Fine adjustment with a **tangent arm** against a spring (no backlash by construction), driven through a **clutch** that is also the lock.
- **Breadboard:** **2 M6 counterbored holes** with a little slot travel for the tolerance; the 25 mm grid matters less than a compact base.
- **Top:** **captive M6 nut in the centre** (post, post holder: an M6 stud bottoms on the wall behind the nut), **4 × M4 on a 25 mm square** (captive nuts).
- **Scale in two colours, PETG** (white on black): marks inlaid flush in the table top, an index on the base, both printed against the bed. The owner's first two-material part on the U1.

## How it works

```
         table (rotates)        M6 nut, 4 x M4 nuts, scale inlaid on top
  ───────────────────────────
   AS2542 | AXK2542 | AS2542    thrust: height and tilt
  ─────────┐  608  ┌─────────
   base    │ outer │          608 outer ring pressed in the base,
           │ ring  │          inner ring on the table's Ø8 hub
           └─[spring]┘        preload screw from below into the hub
```

- **Thrust:** the AS2542 washers sit in shallow recesses in the base top and the table bottom; the needle cage runs between them. Steel rolls on steel: nothing printed slides or wears. The 1 mm washers follow their printed seats, so **the flatness of the two seats sets the wobble** (≈ 0.05 mm over Ø35 → ≈ 0.08°).
- **Radial:** the 608 sits **inside the thrust bearing's Ø25 bore**, in the same height (608 OD 22): compact and concentric. Outer ring pressed into the base, inner ring on a printed **Ø8 hub** under the table. The 608 sets only the centre (≈ 10 µm); its own tilt play (0.1–0.3°) is taken by the thrust bearing.
- **Preload:** a screw from below goes up through the hub into a nut in the table. Under its head a **compression spring** pushes the 608's inner ring up, so the closed loop is: table → thrust bearing → base → 608 outer ring (shoulder above it) → inner ring → spring → screw → table. The spring pulls the table onto the thrust bearing with a set force and takes the 608's axial play. Set before the base is screwed down; the head sits in a recess in the base bottom.
- **The stage turns almost freely** (needles): it must be locked to hold a setting.

## Clutch, lock and fine adjustment

- A **split collar** around the table's lower skirt carries the **tangent arm**. It is clamped to the table by a tangential screw (thumbscrew knob) across its slit: a symmetric clamp, it does not push the table sideways.
- **Clutch open:** the table turns 360° by hand; the collar stays where it is.
- **Clutch closed:** the table follows the arm. A spring pulls the arm against the fine screw, held in a tower on the base: that is the **lock**, and the screw then turns the table **±5°**.
- **Contact:** a 3/16 in steel ball glued in a cone in the arm, the flat screw tip on it (every contact metal, as on the mirror mounts). Over ±5° the ball moves 0.11 across the tip.
- **Fine screw:** M3 × 0.5 cap screw in a `thumbscrew` knob (4 mm), **two captive nuts** in the tower (anti-backlash friction set by turning nut 2 by 60°, as on the kinematic mount; `nut_fit` 0.2 corner first, `nut_z_fit` 0.26). At an arm radius R ≈ 30: **0.95° per turn**, 0.06° per 1/16 turn. Travel R · tan 5° = ±2.6, **5.3 total**: with the 4 mm knob and the tower about **M3 × 25** (the console picks it). Alternatives: M4 × 0.5 (0.95°/turn), the M6 × 0.25 bushing kit (0.48°/turn).
- **Return spring:** extension spring Ø4 cut to length, steel pins in open grooves (arm and base), as on the mirror mounts.

## Layout (proposal)

| Feature | Value |
|---|---|
| Table | Ø50 (the thrust bearing is Ø42), ≈ 10 thick |
| Thrust stack | 4 (washer 1 + cage 2 + washer 1), washers in recesses 0.8 deep |
| Base | Ø50 under the table, **2 ears on a diagonal** with the M6 holes, the fine screw tower and the spring post on the free sides |
| M6 holes | counterbored, **slot ±2** along the line between them; centres ≥ 31 from the axis (head Ø10 clears the table) |
| Height | ≈ 25 (base ≈ 11 for the 608 and the spring, thrust 4, table 10) |
| Top | M6 nut at the centre, 4 × M4 nuts at (±12.5, ±12.5), nuts from below |
| Scale | ring on the table top r ≈ 21–25: marks every **5°**, longer every 10°, numbers every 30° (1° would be 0.4 apart at r 24: one nozzle width); 2–3 layers deep (0.32–0.48); index on the base top at r > 25 |

The fine screw gives the precision; the scale is for coarse setting and for reading back.

## Printing

- **Table: top face on the bed.** The scale inlay is the first 2–3 layers, with the bed finish, flush. The thrust washer seat becomes a top surface: use ironing for it. The hub points up.
- **Base: top face on the bed** (upside down): the thrust washer seat and the index on the bed, the flattest face; the breadboard face is the top surface. The counterbores and the 608 shoulder need bridging layers (`bridge_layers`).
- Collar: flat on the bed.
- PETG black with white for the scale; check zero-volume intersection between the two materials' STLs.

## Hardware

- AXK2542 + 2 × AS2542; 608ZZ.
- Preload: M3 (or M4) cap screw + nut + compression spring (size to be agreed).
- Table: M6 nut, 4 × M4 nuts.
- Clutch: M3 cap screw in a thumbscrew knob + nut.
- Fine: M3 × 25 cap screw in a thumbscrew knob, 2 × M3 nuts, 3/16 in ball, extension spring Ø4, 2 pins.
- Breadboard: 2 × M6 cap screws.

## Answers (owner, 2026-12-13)

- **Table Ø50:** agreed.
- **Fine screw: M3 × 0.5, double captive nut** (as the kinematic mount), M3 cap screw in a `thumbscrew` knob; the console picks the length (≈ M3 × 25).
- **Scale every 5°** (longer every 10°, numbers every 30°): to be tried on the first two-colour print.
- **Coupon first:** the 608 seat in the base (outer ring bore and the shoulder) and the printed Ø8 hub in the inner ring, a few stations of each (`part = coupon`). Report which bore holds the 608 without play and which hub goes in by hand without play.

## Preload spring (open)

- **Force:** ≈ **20–40 N** at the working length. The preload keeps the table on the thrust bearing against a tipping moment: a 0.5 kg load 40 mm off axis is 0.2 N·m, ≈ 12 N at the needles' mean radius (16.5). Much more only adds drag and loads the printed hub.
- **Space:** around the preload screw, below the 608, inside the base bottom recess; the spring pushes the inner ring through a **washer of OD ≤ 12** (an M5 washer, OD 10: an M8 washer, OD 16, would rub on the outer ring and the seal). The base height follows the spring's working length.
- **Candidates the owner looks for** (rate k = G d⁴ / (8 D³ n), G 79 GPa, D mean diameter, n active coils):
  - Around the M3 screw: ID ≥ 3.4, OD 5–8, wire 0.8–1.0, free length 8–15, compressed 3–5: e.g. wire 0.8, OD 6, 5 coils ≈ 5.8 N/mm → 23 N at 4.
  - **3D printer bed-levelling springs** (OD ≈ 8, wire ≈ 0.8–1, 20–25 long, ≈ 2–5 N/mm): common, the right force at 6–10 of compression; loose on the M3 (ID ≈ 6), centred by the washer and the recess. Cut shorter if the base would get too tall (a shorter spring is stiffer).
  - Not: pen springs (wire 0.3–0.4, ≈ 0.3 N/mm: too weak); disc springs and wave washers (a few tenths of stroke: creep of the printed parts would lose the preload).
- The owner measures the candidates (OD, wire Ø, free length, number of coils) and the spring is chosen from the computed force.

## Coupon result (owner, 2026-12-13)

- **`bore_play` 0.1 and `hub_play` 0.1** (PETG, 0.16): the 608 is held without play in the Ø22.1 bore and slides onto the Ø7.9 hub by hand without play. Now the defaults.
- Spring: the owner's 20 mm spring (OD 7.5, wire 1), **cut to ≈ 8.5**.

## Found while implementing (2026-12-13)

- **Base printed upright, not on its top face:** the fine screw tower, its spring post and the index post stand above the top face. The 608 bore opens on the bed; the shoulder over it starts with two bridging layers (`bridge_layers`, as the thumbscrews). The washer seat is a top surface: ironing.
- **Stack (defaults):** the base's inner collar around the 608 rises inside the thrust bearing's bore (r 12.3, 1.25 of wall around the bore), centres the lower washer and the cage, and carries the shoulder on top: the 608 sits 1 below the lower washer seat instead of under the whole thrust stack. A boss of the table (same radius) centres the upper washer. Table bottom 0.6 above the collar; base top 2.4 under the table.
- **The spring sets the height:** the cavity under the 608 holds the screw head (3), the spring at its working length (`spring_free_l − preload / spring_k`: 6.83 for 8.5 mm, 18 N/mm, 30 N) and the washer (1). The M3 preload nut sits in the table at the height that makes a stock screw end within 0.8 under the nut top (**M3 × 20**); the hole goes 1.5 above the nut for tightening, then 1.2 of wall under the M6 nut. Height **34.6** (base top 18.1, table 14.1). A stiffer, shorter spring lowers it.
- **Nuts from the side:** the M6 nut (slot toward 0°), the M3 preload nut (toward 180°) and the 4 M4 nuts (radially out) all go into the table from its side face: the hub covers the centre from below and the washer covers the M4 nuts. Nut slots with the nut axis along Z use `nut_z_fit` 0.26 (layers); the ones with a horizontal axis (fine screw, clutch) `nut_fit` 0.2 both ways.
- **Fine drive:** lever 34 → ±2.97 for ±5°, **0.84° per turn**. Nuts 12 pitches (6) apart. Screw **M3 × 25** in a 4 mm knob. The extension spring lies above the tower, from a pin in the arm (which rises beside the table) to a pin in a post at the back of the tower, 19.5 apart.
- **Collar:** rests on the base top; when clamped it slides on it with the table over the ±5° (only its weight). The clutch screw is 5.5 outside the collar so its Ø12 knob clears the collar ring and the base: **M3 × 18**.
- **Breadboard ears** 6 thick with M6 × 12 screws; the heads sit in pockets cut through the base rim, under the collar's outer edge (hex key from above, clear of the collar).
- **Index post** Ø5 at 90°, up to the table top, 7.6 outside the scale; its triangle is inlaid like the scale.
- Checked: base, table and collar do not intersect (Manifold, empty); scale and index inlays have zero volume in their bodies; the drawn hardware only touches its seats (thrust washers, 608 shoulder, M6 heads).

## Review fixes (2026-12-13)

- **Table nuts corner first:** the side slots now hold the nut with its flats along the channel and a corner toward the closed end, so the nut stops centred on its hole (a hex turned 30° would stop 0.6–1.4 off axis).
- **Fine screw nut 2 is reachable:** the spring post stands between the two nut slots (both open on top); its pin and the arm's are blind holes from the top, clear of the screw. Pins 16.5 apart, Ø1.5 × 8.
- **Preload stack:** the spring's bore (5.5) is the M3 head's diameter, so a **washer under the head** (M3 DIN 125, OD 7 × 0.5); to keep an **M3 × 20** the spring is cut to **8** (30 N at 6.4 with 19 N/mm: measure the cut spring and set `spring_k`). The hub stops **1** above the inner ring bottom (it was 0.3: the 608's axial play and the print could let the spring washer touch the hub and short the preload). Height **34.7**.
- **Preload nut roof** gets two bridging layers (it carries the preload, as on the focus plate); the hub's lead-in is at its free end; `top_skin` on the layers (2.08).
- **Scale:** 0 at the index post; marks shorter (2.4 / 1.4), numbers 2.4 high at r 19.9, everything clear of the M4 and M6 holes by 0.6.
- **Clutch:** slit **2** (it must close by π · `collar_play` = 0.94 to grip; assert), clamp nut with flats on the floor (1.2 of floor instead of 0.67) and 2 of wall to the slit, lugs 1.5 beyond the nut slot; screw **M3 × 20**.
- **Index post** 0.6 from the collar, fused with the base disc.
- **M6 post stud:** 7.7 from the top face to the wall under the nut, plus the post's thread depth (console).

## Owner's changes after the first render (2026-12-13)

- **No sharp inside angles in plan:** the base outline (ears, tower) and the collar outline (arm, clutch lugs) are closed with r 3 (`closing2d`), so the ears and lugs blend into the disc and the ring.
- **Index on the tower, not on a post:** the Ø5 × 35 post was too tall and thin to print. The fine screw **tower rises to the table top** (10 × 10.9) and carries the index triangle on its top, 2.5 from its inner corner, pointing at the axis (−21°). The scale's 0 and the table's holes and nut slots turn with it (`tab_a`), so the numbers stay 15° from the M4 holes.
- **Spring anchor in the tower:** the thin post between the nut slots is gone; the spring enters a tunnel in the tower's front face and hooks a pin between the two nuts (blind hole from the top, 1.5 under the tunnel, clear of the screw). The **fine nuts slide in from the tower's outer face**, corner first, flats on top and bottom. Pins 8.6 (arm) and 9.2 (tower).
- **Scale optional** (`scale_marks`, on by default): off, the table top is plain, without marks or numbers, and the table prints in one colour. The index inlay on the tower stays.

## Printed by the owner (2026-12-14)

- White PETG, 0.16 layers, `scale_marks` off, with the owner's preset: **works perfectly**. The two-colour scale waits until the owner has calibrated the second PETG.
- Then the table with the two-colour scale (white on black PETG, single-line marks and digits, no M4): printed and assembled with a post holder on the breadboard (owner's photo).
- The preset's springs are now the defaults: preload spring **8.5** long, **18 N/mm**; extension spring **Ø5**. Height **38.95**, preload screw **M3 × 25**, pins 9.6 (arm) and 13.0 (tower).
- **Scale marks for the print** (owner: at 0.8 wide the slicer made them closed loops, not lines): marks **0.45** wide (`mark_w`, one extrusion line of a 0.4 nozzle) and longer, **2.8 / 1.8** (were 2.4 / 1.4), from 0.3 inside the edge chamfer. The numbers go to **2.0** high at r 20.0: at 2.4 the 0.6 clearance around the M4 holes trimmed the numbers next to them by up to 1.1 (checked numerically: numbers ∩ hole clearances and marks ∩ numbers grown by 0.3 are now empty). Smaller numbers would print too thin.
- **No M4 on the table, single-line digits** (owner, after slicing: the 2.0 numbers broke into blobs, their strokes were about 0.3): the 4 × M4 nuts are removed, the M6 nut stays. The numbers are seven-segment digits drawn with `mark_w` strokes and 0.6 of body between strokes (digit 1.5 × 2.55), 0.6 inside the long marks, so every stroke is one extrusion line. Height unchanged (38.95).

## Square base (owner, 2026-12-14)

After using it (clutch tight: perfect; loose: the table turns freely; the table very firm) the owner found the 6 mm breadboard ears fragile and asked for a squarer base with more material, in the style of the square commercial stages. Agreed:

- **Square plinth** 67.9 × 67.9 (rounded corners r 5), **15.04 high**: its top stays 1.5 under the Ø12 knobs of the fine and clutch screws, which hang 2 below the base top. The round part of the base stays above it, up to the base top, as before; the fine screw tower stands on one side and sticks out by about 5.
- **2 counterbored M6 slots on the diagonal** (45° / 225°, `hole_r` 35: 50 apart on the 25 mm grid), **±1** of travel (`hole_slot`, was ±2), **8 of floor** under the heads (`floor_t`), **M6 × 16** (8 of thread in the breadboard). The fourth corner would cut into the fine screw tower, so 2 holes, as before.
- The ear parameters (`ear_r`, `ear_slot`, `ear_t`) are replaced by `hole_r`, `hole_slot`, `floor_t`; the owner's preset still carries the old keys, now unused.
- Checked: base ∩ collar and base ∩ table empty, base ∩ drawn hardware (heads, knobs, washers) zero volume.
- **Thicker arm around the spring:** the arm wall beside the spring channel was 0.7 (outside) and 1.3 (on top), with a 0.2 skin closing the channel. Now `spring_wall` 2.5 all around and the channel runs through the arm (open at both faces).
