# Design: cage adapter plate (`cage_adapter_plate`)

Status: **agreed with the owner (2026-12-17), implemented in `parts/cage_plates/cage_adapter_plate.scad` (README `parts/cage_plates/cage_adapter_plate.md`), printed and working.** Read "Found while implementing" at the end.

**Nut slots (owner, 2026-12-21):** corner first with a V floor; the arms follow the narrower slots, so the plate is 0.4 smaller across. The new slots are not printed yet.

**Print result (owner, 2026-12-18): works.**

A plate that joins two cages of different standards on one optical axis, like Thorlabs LCP33/M (30 ↔ 60 mm) or SP05/M (16 ↔ 30 mm). It carries both rod patterns in one printed part, so the two cages are coaxial by construction. It fills the "adapter plates between the OptSys standards (50 / 60 / 70 / 100) and to Thorlabs 30 mm" entry of the pending ideas.

## References

- Thorlabs [LCP33/M](https://www.thorlabs.com/catalogpages/Obsolete/2021/LCP02.pdf) (formerly LCP02): 30 ↔ 60 mm, 0.5 in thick, X-shaped, SM1 thread in the centre, M4 tapped at the bottom for a post. The 30 mm ER rods are fixed by screws into their tapped ends through counterbored holes; the 60 mm rods go through. Thin versions **LCP4S** (4 mm) and **LCP6X** (6 mm).
- Thorlabs [SP05/M](https://www.thorlabs.com/catalogpages/Obsolete/2022/SP05_M.pdf): 30 ↔ 16 mm, Ø6 and Ø4 rods.
- OptoSigma [C30-RPCP-P30-P60](https://optosigma.com/uk_en/cage-rod-pitch-conversion-plate-C30-RPCP-P30-P60.html): rod pitch conversion plate, P30 ↔ P60.
- Edmund Optics [cage system adapter plate](https://www.edmundoptics.com/f/cage-system-adapter-plate/14655/): 30 mm rods to the 38 mm bolt circle of the TECHSPEC cage.

## Agreed decisions (owner, 2026-12-17)

- **Any pair of standards** in `OPTSYS_CAGES` (16, 30, 50, 60, 70, 100 mm): one part with `standard_a` (back face) and `standard_b` (front face). An `assert` stops a pair that cannot be made (the same standard twice).
- **Rods go through when they fit, blind when they don't.** Through holes let the adapter sit anywhere along a cage, as on the Thorlabs plates. Where the two rod holes come too close (wall < `min_wall`, 2 mm), each set of rods instead enters blind from its own face and stops at the middle of the plate. Computed for every pair (holes Ø d + 0.1):

  | Pair | Rods on the diagonal (r) | Wall between holes | Rods |
  |---|---|---|---|
  | 16 ↔ 30 | 11.3 / 21.2 | 4.8 | through |
  | 30 ↔ 50 / 60 / 70 / 100 | 21.2 / 35.4 … 60.1 | 8.0 … 31.8 | through |
  | 50 ↔ 70, 50 ↔ 100, 60 ↔ 100 | | 8.0 / 17.7 / 10.6 | through |
  | 70 ↔ 100 | 49.5 / 60.1 | 3.5 | through |
  | **50 ↔ 60, 60 ↔ 70** | 35.4 / 42.4, 42.4 / 49.5 | **0.97** | **blind** |
  | 16 ↔ 50 … 100 | | 18.9 … 42.7 | through |

- **Clear bore in the centre**, no optic seat: Ø of the smaller optic of the two standards (`cage_optic_d`), `bore_d` to override, 0.5 mm 45° chamfers on both ends. Lenses and QM receptors stay in the plates of each cage.
- **X shape like the LCP33, rounder.** All eight rods lie on the two diagonals, so the plate is a hub ring around the bore plus four arms along the diagonals; each arm carries one rod of each cage. The arm ends are semicircles concentric with the outer rod, and the arms join the hub with large fillets (`closing2d`). First outline sketch (2026-12-17): 30 ↔ 60 is about 76 × 76 mm across the arm ends.

## Rod clamp

The rule for every part: **V seat** (`rod_v_angle` 100) and an **M3 set screw** in a captive nut, as on the small lens plate (`rod_grub_seat_cut` in `lib/rod_seats.scad`, used unchanged).

- The screw lies in the plate plane, **across the arm** (perpendicular to the diagonal), entering from the arm's flank; the V apex points to the other flank. The V centres the rod along the diagonal; the screw pushes it into the V.
- **The inner and the outer rod of an arm are pushed from opposite flanks.** Their nuts are then on opposite sides of the arm and never meet, whatever the pair: only the rod holes limit the pair (the table above).
- The arm width follows from the seat: on the screw side, nut + 1.2 mm wall and the tip circle keeps that wall around the nut's corners (R2 = 7.75 for Ø6 rods, 8.65 for Ø8); on the V side, the V apex + wall. 15.5 mm across at the tip (17.3 at the Ø8 rods of the 100 mm standard), wider toward the hub.
- `rod_play` 0.1 (tested on the closed V seats of the plates), `rod_nut_clearance` 0.2 (the small plate's value, slots open on the top face). M3 on every standard, Ø8 rods included (no `screw` option).
- Through: all screws in the mid plane, nut slots open on the front face (top as printed). Blind: each set's screws in the middle of its own half, the slots open on that set's face; the back set's slots then open on the bed face, where the cage cube found 0.2 loose (now 0.1 there, not reprinted).
- Echo the set screw lengths (flush with the flank, as on the small plate).

## Post mount

**None by default (owner, 2026-12-17)**: the adapter hangs on the rods of the two cages and the X stays clean. `post_mount` = `none` | `bottom`. The hub ring is too thin for an M4 nut, so a rounded **tab** hangs from the hub between the two lower arms, filleted into them like the arms. Captive M4 nut 3.5 mm from the base face, slot open on the front face, the hole stopping at the nut (the set screw bottoms on the wall behind it). Axis height `post_h`: 0 = the smallest that fits the nut under the bore. Echo the set screw length.

## Thickness

`plate_t_set`, 0 = automatic (owner, 2026-12-17): **10 when the rods go through** (the plates' thickness, the V seats tested at it; Thorlabs uses 12.7) and **16 when blind** (8 mm of seat per cage).

## Print

Flat, back face on the bed, no supports (the round horizontal screw holes print as the plates' do; with blind rods the back rod holes and nut slots end in short bridges at mid thickness, which print without supports). PETG-CF.

## Output

- `part` = `assembly` (plate, ghost rods of both cages and a ghost plate of each standard at a short distance; the beam) | `plate`.
- `section` through a diagonal, to see the seats and the nuts.
- Echo: both standards, rods through or blind and the wall between them, bore, outline size, thickness, set screws (count and length), post nut and set screw length.
- `show_dims`: both rod spacings, bore Ø, outline, axis height.

## Customizer groups

Output · Standards (`standard_a`, `standard_b`) · Bore · Rod clamp (`rod_play`, `rod_v_angle`, `rod_nut_clearance`) · Post mount · Outline (`plate_t_set`, `hub_wall`, `arm_taper`, `fillet_r`, `edge_chamfer`) · Quality.

## Presets (owner, 2026-12-17)

`30 mm to 50 mm`, `30 mm to 60 mm (LCP33)`, `30 mm to 70 mm`: 30 mm on the back face.

## To test

The fit of both rod patterns (rods slide in by hand and lock without play), and that a 30 mm and a 60 / 70 mm cage on the same adapter are coaxial (an alignment target at each end).

## Found while implementing (2026-12-17)

- **Which flank each screw uses.** The rule "inner and outer rod from opposite flanks" is applied so the plate is symmetric about X and Y: the inner rods' screws enter from the sides (±X), the outer rods' from the top and bottom. Every screw line then runs parallel to the next arm, clear of it, and no nut points at the post tab.
- **Outline:** arms as the hull of a circle R1 on the axis and R2 around the outer rod; R2 keeps `nut_wall` (1.2) around the corners of the outer nut slot (7.75 for Ø6 rods, more for the Ø8 rods of 100 mm); R1 = R2 + `arm_taper`. After comparing renders, `fillet_r` 10 and `arm_taper` 3 by default (6 / 2 looked angular, 14 / 4 heavy). Hub ring around the bore: `hub_wall` **6** (owner, 2026-12-17: at 3 the edges beside the through bore were too thin).
- **Screw holes through the fillets.** Where a screw leaves the arm into a fillet (the inner screws of small pairs such as 16 ↔ 30, the outer screws beside the post tab), the hole goes on through the fillet (`fillet_r` longer), so the hex key reaches the screw. The set screw lengths are taken from the flank without the fillet, so they never stand out; there they sit recessed.
- **Post tab:** as wide as the post (Ø12.7 + 1). The automatic `post_h` puts its base face 0.5 below the inner flanks of the lower arms, so the post meets only the tab (on 16 ↔ 30 the fillets between the arms would otherwise cover the stud hole): 23 on 30 ↔ 60 and 16 ↔ 30.
- **Post walls (review, 2026-12-17):** the wall checks of the post nut and stud hole include the set screw holes of the lower arms (on 16 ↔ 30 the outer screw holes run down toward the tab: a typed `post_h` of 25 … 35 cut the tab apart; now the assert stops it and the automatic value stays 23). The nut keeps 1.5 to the bore (`post_bore_wall`; the stud locks against that wall), 1 to the rod cuts: the automatic `post_h` is 30.5 on the Ø46 … Ø51.7 bores.
- **Checks:** all 30 ordered pairs, with and without the post tab, compile without warnings. Walls: nut to flank ≥ 1.93, bore to the inner rod cuts ≥ 1.10 (16 mm, Ø13.6 bore), nut slot to the other set's rod hole ≥ 3.99 (16 ↔ 30) when through.
