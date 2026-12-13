# Design: rotation stage (`rotation_stage`)

Status: **agreed with the owner (2026-12-13), except the preload spring** (open question 1). A concept sketch (proportions only) was shown to the owner before agreeing.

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
