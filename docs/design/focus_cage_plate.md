# Design: focus cage plate, 30 mm (`focus_cage_plate`)

Status: **agreed with the owner (2026-12-09); implemented in `parts/cage_plates/focus_cage_plate.scad` (README `parts/cage_plates/focus_cage_plate.md`), not printed yet.** Read "Found while implementing" at the end. Decisions marked "agreed" come from the owner; numbers marked "≈" are first estimates to confirm in CAD.

**Nut slots (owner, 2026-12-21):** corner first with a V floor for the rod, preload and post nuts. Two stay flat: the M6 nut (the corner would raise the screw and the boss 1 mm) and the M4 nut of the carrier (it floats sideways on its flat floor).

A 30 mm cage plate whose center (a carrier with an RMS thread) moves **±1 mm along the optical axis**, to focus a microscope objective. First use: the objective half of a **spatial filter**, the pinhole being on an [XY centering plate](xy_cage_plate.md) (RMS / retaining ring carrier) further along the same rods. Coarse focus is done by sliding the plate on the rods; this plate does the fine focus.

The guide is two **Ø4 PTFE tubes** pinched between V grooves (crossed-roller style), and the drive is a **differential screw** (M6 × 1 / M4 × 0.7, 0.3 mm per turn) that the owner turns down on the lathe. Owner's sketches, 2026-12-09.

This is not the pending "focus plate driven along the rods by a screw against a fixed plate" (CLAUDE.md): that one moves a whole plate on the rods; here the plate stays clamped and only the carrier moves.

## References

- **Thorlabs SM1Z:** 30 mm cage Z-axis translation mount, SM1 bore, ±1 mm, fine adjuster parallel to the axis. Same job, same travel.
- **Thorlabs KT310 / Newport 900:** spatial filters: objective on a Z (focus) stage, pinhole on an XY stage.
- **Crossed-roller stages:** two rows of rollers in 90° V grooves, one row preloaded against the other. Here the rows are one PTFE tube each, sliding instead of rolling.
- **Differential screw:** two threads of the same hand and different pitch on one screw; the part moves by the pitch difference per turn.

## Agreed decisions (owner, 2026-12-09)

- **30 mm cage plate** (not a loose stage on a post): the base clamps the four rods and has a post mount, the carrier moves along Z.
- **Two PTFE tubes + flexure preload.** Each tube sits between a V in the base and a V in the carrier; one base V is on a printed flexure that pushes its tube toward the other (preload). Four tubes (the first sketch) would be overconstrained with printed tolerances: they would bind or rattle.
- **Travel ±1 mm** (`travel`), like the SM1Z. Coarse focus and objective changes: slide the plate on the rods.
- **RMS thread printed in the carrier** (clearance 0.15 + 0.2 axial, as the OPM32 RMS preset and the XY plate carrier; test with `thread_ring_test` first). The objective shoulder seats on the carrier front face.
- Single material, captive nuts, V rod seats, post at the bottom (as every 30 mm plate).

## How it works

### Differential screw

- A steel **M6 × 1** screw (hex or cap head, the knob on it) runs in a **captive M6 nut in the base**. Its front end is turned down and threaded **M4 × 0.7** (die), and that part runs in a **captive M4 nut in the carrier**. Both threads are right-handed.
- One turn moves the screw 1.0 mm in the base and the carrier 0.7 mm back along the screw: the carrier moves **0.3 mm per turn** (0.83 µm per degree) in the screw's direction. That is fine enough for the focus of a spatial filter (a 10×–40× objective has a depth of focus of a few µm).
- **Stroke:** ±1 mm of carrier is ±3.33 turns. The screw moves ±3.33 mm in the M6 nut and ±2.33 mm in the M4 nut. Lengths to turn on the lathe ≈ M6 thread 5 (nut) + 6.7 (stroke) + margin ≈ 14; M4 thread 3.2 (nut) + 4.7 + margin ≈ 10. The part echoes the exact lengths, the step position and the screw length to start from (≈ M6 × 40).
- **Backlash:** both threads have play, so a **spring pushes the carrier forward** all the time. The carrier pushes the M4 nut, the M4 nut pushes the screw and the screw sits on the M6 nut, always on the same flanks. The spring must beat the tube friction plus the objective's weight when the cage is vertical.
- **Alignment:** if the M6 and the M4 nut axes are not exactly coaxial, the screw binds. The **M4 nut floats sideways** in its slot (≈ 0.3 of play across the flats), while the spring keeps it pressed axially against the back face of its slot, so it has no axial play.
- **Knob at the back** (laser side). An RMS objective has its thread at the back and its body in front, so the knob does not hit the objective; the front stays free for the next plate.

### Guide

Front view (optical axis +Z, out of the page), first estimate:

| Feature | Rule | Default |
|---|---|---|
| Base | 44 square like the small 30 mm plates, `plate_t` thick along Z (the guide length) | 44 × 44 × **20** |
| Carrier | round around the RMS thread, length `plate_t − 2·travel − clearance` | ≈ Ø26 × 17.5 |
| Tubes | Ø4 PTFE (Bowden Ø4 × 2), parallel to Z at (±`tube_x`, 0), between the rods | `tube_x` ≈ 16 |
| V grooves | 90°, in the base (opening inward) and in the carrier (opening outward); V apex 2.83 from the tube axis | carrier wall to the RMS thread ≈ 3 |
| Flexure | the right base V on a printed blade along Z (a vertical wall when printed), slot behind it; the plate side bulges to ≈ x 24 there | blade ≈ 2 thick |
| Preload | superseded: an M3 set screw behind the flexure block (see "Decided after the first draft") | — |
| Screw | parallel to Z at (0, `screw_y`), in a boss on the top edge (between the upper rods), M6 nut in the base back wall, M4 nut in a tongue of the carrier | `screw_y` ≈ 20, boss to ≈ y 28 |
| Post | M4 captive nut at the bottom, as the small 30 mm plates | `post_h` ≈ 22 |

- The two tubes locate the carrier in X, Y and all three rotations; the screw only drives Z. The tubes run the full carrier length, so the line contacts are long and resist tilt from a cantilevered objective.
- **Tubes retained in the base:** loaded from the front face after the carrier is in; a smaller hole at the back face stops them, and the preload holds them at the front (to confirm in CAD; else a small printed cap).
- **Flexure strain:** for a cantilever blade ε ≈ 1.5·t·δ/L². With t 2, δ 0.3 it needs L ≥ ≈ 10 for ≈ 0.9 %; a blade fixed at both ends (V in the middle) is stiffer and safer. Choose in CAD, keep the strain ≤ ≈ 0.7 %.
- **Friction:** PTFE on PLA / PETG, μ ≈ 0.1–0.2. PTFE also has little stick-slip, which is what matters at µm steps. PTFE creeps under sustained load: keep the preload light (that is why a flexure and not a rigid interference).
- **Light:** not sealed (a spatial filter works with a laser). The carrier gap could be covered later with a skirt like the XY plate if needed.

## Print orientation

- **Base back face down:** V grooves, flexure blade and tube channels are vertical walls along Z (accurate, no overhangs); the M6 nut slot opens to the top of the boss.
- **Carrier back face down** (superseded: front face down, see "Found while implementing"): V grooves vertical, the RMS thread printed vertical (as the XY plate carrier).

## Hardware (estimate)

- 1× M6 screw ≈ × 40 (hex or cap head), turned down to M4 at the front; 1× M6 nut, 1× M4 nut.
- 2× Ø4 PTFE tube ≈ 20 long.
- Spring (see open questions).
- Rods: M3 set screws + nuts as the small 30 mm plate; post: M4 nut.
- Optional: a knob on the M6 head with the `thumbscrew` part (hex head mode).

## Decided after the first draft (owner, 2026-12-09)

- **Spring around the screw**, coaxial (no moment on the carrier): a compression spring between the front face of the base back wall (M6 nut) and the back face of the carrier tongue, in counterbores in both. Its ID must clear the M6 thread (the M6 part enters the gap): `spring_od` / `spring_free_l` parameters, default ≈ Ø8 × 10, not measured yet; the part echoes the compression range over the travel.
- **Adjustable preload:** an **M3 set screw in a captive nut** behind the flexure pushes the flexure V toward the tube. The flexure is drawn just clear of the tube (`flexure_gap`), the screw closes the gap and loads it; this takes up the print tolerances and the PTFE creep without reprinting.
- Name `focus_cage_plate` in `parts/cage_plates/`.

## Customizer (groups by use)

First estimate, superseded by the part (see its README).


Output (`part`: assembly with ghost rods, tubes, screw, spring and objective; base, carrier; `section`; `show_offset` along Z; `show_dims`), Standard (30mm), Travel and drive (`travel`, screw pitches), Objective (RMS thread clearances), Guide (`tube_d`, `tube_x`, `tube_preload`, `v_angle` 90, flexure), Spring, Post mount, Rods, Quality.

`echo`: travel per turn, turns over the travel, M6 / M4 lengths to turn and the step position, spring compression range, tube length, screw lengths.

## Found while implementing (2026-12-09)

Implemented in `parts/cage_plates/focus_cage_plate.scad` (README `parts/cage_plates/focus_cage_plate.md`), not printed yet. Where these differ from the estimates above, these win.

- **Carrier Ø23.5** (RMS thread + 1.5), lobes to x ±14.5 carrying the V's; 1 mm clearance to the plate everywhere (0.5 each side of the tube axis). Tubes at x ±15: 1.94 of carrier wall between a V apex and the thread.
- **Screw at y 19.5** (the M6 nut, flats toward ±Y, keeps 1.67 from the carrier pocket), in a boss 18 wide up to y 28 (plate 50 high with `post_h` 22). The tongue is 12 wide; its slot keeps ≈ 5 mm from the upper rod seats.
- **Lengths along Z:** M6 wall 1.64 + nut 5.4 + 2; spring 6 to 8 long (Ø8 × 10, compression 2 to 4); tongue = counterbore 4 + 1.2 + M4 nut 3.35 + 1.61. The carrier is 21.2 long, its back flush with the plate back face at −1 and its front 2.2 in front of the plate (centered). The screw step is placed in the middle of its allowed range (1.17 of margin each way). Screw M6 × 30: 16 of M6 + 12 turned to M4.
- **Carrier prints front face down**, not back face down: the tongue only exists in front of the spring gap, so back face down it would be a 13 mm overhang. Front face down everything stands on the bed; the tube grooves close with a 45° roof at the back end.
- **Tubes ride in the carrier** (grooves closed at both ends, tubes 16.5 long) and slide on the plate V's: the carrier, tubes and all go in from the front, no retaining caps.
- **Flexure:** block (V apex + 1.5) on two blades 0.8 × 7.2 between the tube and the rod seats (1.28 left to them), slot 0.6 behind, M3 × 4 set screw through a nut in a bulge that sticks out 2.1 from the right face. The screw sets the block position, so the blade strain (≈ 1.2 % at 0.25 mm) is static and creep only relaxes the blade, not the preload: PETG preferred.
- **After the review (2026-12-09):** the M4 nut sits on its slot floor with no play downward (the floor stops it turning: a real nut reaches 0.27 below it; sideways and upward float 0.4); the M6 screw runs in Ø6.2 guide holes so both nut floors work; the preload screw hole stops at the block face (it was cut 1 mm into the 1.5 mm behind the V); slot behind the block 0.8 (elephant foot); `knob_front` lengthens the M6 part for a knob reaching in front of the head (thumbscrew hex mode ≈ 6.4); spring compression asserted ≤ 40 % of free length; the carrier front face must stay ≥ 0.5 outside the plate (`plate_t` ≤ 20). The flexure strain stays at 1.17 % (static, the screw holds the block): to confirm with the owner.
- **Nut slot roofs bridged (2026-12-13):** the M6 slot roof in the plate and the M4 slot roof in the carrier (in print, the faces the nuts bear on under the spring load) are flat bridges across X, on a layer (`layer_h`, 0.16: the M6 back wall and the tongue front wall grow to 1.64 / 1.61), with the two bridging layers of the screw hole (`bridge_layers()`, as the kinematic mount and the thumbscrew). Both nuts bear on the bands of layer 1 either side of the strip, at the snapped roof. The carrier is 0.25 longer (21.2): the tubes are cut 16.5.
- Checked with Manifold: plate ∩ carrier empty at −1 / 0 / +1; a tube 0.04 larger intersects both carrier V's and the fixed plate V, not the flexure V; 0.04 smaller intersects nothing.

## To check in CAD

- Walls: carrier V to the RMS thread; M6 boss to the upper rod V seats and their set screw nuts; flexure slot to the side face.
- Flexure strain at the preload; preload force estimate against the spring.
- Screw: the M6 part always fully in its nut and never reaching the carrier tongue over the travel; the M4 part always fully in its nut.
- Plate ∩ carrier empty at both ends of the travel; tubes touch both V's (preload) and nothing else.
