# Design: cage post mount (`cage_post_mount`)

Status: **agreed with the owner (2026-11-29), implemented in `parts/cage_mounts/cage_post_mount.scad`.** Differences from this note: on 16 mm the M3 clamp nuts and the Ø8 post counterbore overlap between the rods, so the post screw moves near the back face and the clamp screws above it along the rods (the mount grows to 17.5 mm, slot travel ±0.75); the clamp screw is M3 on 16 mm and M4 otherwise, without a `clamp_screw` option; the clamp nuts stand on a corner (flats toward ±Y) so they fit under the seats; after the owner saw it (2026-11-29): the split ends in a semicircle (as on the cage plate clamps) and the clamp screw heads sit flush in counterbores in the outer faces (Ø8 × 4 for M4), so the clamp screw goes lower to keep the counterbore 1.2 mm from the seat and the axis rises 1 mm (28 at 30 mm); the lips have no knife edges: a 0.4 mm lead-in chamfer above the mouth (the lips grow, the snap stays) and a 1 mm flat land on the inner lip before the concave top, and the split-to-seat corners are rounded (r 0.5); the post screw counterbore goes down to `post_floor` above the base, so the floor stays 4 mm after the base is rounded down to 0.5 mm. The clamp geometry and profile moved to `lib/rod_seats.scad` (`split_clamp`, 2026-12-19), CSG unchanged. The bottom outer edges are rounded, r 1, here and on the slot filter holder (owner, 2026-12-22).

Print result (owner, 2026-12-15): works on 30 mm.

**Nut slots (owner, 2026-12-21):** the clamp nut slots end in a V (they had a flat floor under the corner). Same outline; not printed yet.

**50 mm axis (2026-12-31):** the printed [spectrometer case](spectrometer_case.md) needs the axis 38 over the base. The preset `OptSys 50` (`hinge_t` 2.3, `lip_h` 2) gave 38.5, so with M4 clamp screws the split now goes at least 0.7 below the clamp hole, not 1: with the same hinge and lips it is 38 again. Its higher lips would also touch the lid over the outer mount of the camera arm, so on 50 mm the outer top corner of the jaws has a chamfer of `lip_h` + 0.5: 0.9 clear. The other standards and presets do not change.

**Print result (owner, 2026-12-15): the 30 mm version works very well; several are in use.** The other standards are not printed yet.

A printed clamp that holds a cage on a post by its **two lower rods**, anywhere along the cage, without taking anything apart. Modelled on Thorlabs **CPMA3 / CPMA4** (cage post mounts); the owner prefers them to Newport OC1-PM because their screws *close* the clamp (a normally-closed printed flexure would lose its grip to creep).

Works for every standard in `OPTSYS_CAGES` (16, 30, 50, 60, 70, 100 mm): rod spacing and rod diameter come from the library.

## Agreed decisions

- **Round split seats, not V seats.** Exception to the "V seat only" rule, approved by the owner: the plates locate the optics; this part only holds the cage, and a precise V here could fight the plates. The seat closes around the rod like a split collar.
- **Snap + screw that closes.** Each seat's lips rise above the rod center so the rod snaps in from above and the mount hangs on the rods while it is positioned; the screw then clamps. Loosening lets the jaw spring back open.
- **Pull screws, captive nuts in the body.** One screw per rod, entering from the outer end face, passing free through the jaw, crossing the split and threading into a captive nut in the central body (like the CPMA "LOCK" screw).
- **Post: one M4 cap screw from above, no captive nut**, through an oval counterbored slot in the center, straight into the M4 tapped top of the post. The slot lets the mount slide a few mm across before tightening.
- **Concave curved top** between the rods (as on the CPMA): looks better and keeps clear of the optical path.
- Single material (PLA / PETG).

## Geometry

Same coordinates as the plates: optical axis = Z through the origin, front view in XY. Lower rods at `(±s/2, -s/2)`, `s` = `cage_rod_spacing(standard)`, `d` = `cage_rod_d(standard)`. The profile is extruded along Z by `length`.

Reference values are for the 30 mm standard (Ø6 rods at 30), as drawn with the owner:

| Feature | Rule | 30 mm |
|---|---|---|
| Seat | circle Ø `d + seat_clearance` around each rod | Ø6.1 |
| Lips (snap) | both lips end `lip_h` above the rod center; mouth = 2·√(r² − lip_h²) | lip_h 1.0, mouth 5.76 (0.24 snap) |
| Split | `split_w` wide, vertical through the rod center, from the seat bottom down to `hinge_t` above the base | 1.0 wide, hinge 2 |
| Jaw | outer part of the seat; outer face at `s/2 + d/2 + jaw_w`, top outer edge rounded / chamfered | jaw_w 3 → outer face x = ±21 |
| Top curve | concave arc through both inner lip tops, lowest point at `y = -(s/2 + arc_drop)` | arc_drop 2 → lowest at y = -17, R ≈ 26 |
| Clamp screw | horizontal (X), below the seat with ≥ 1 mm wall, centered in `length`; clearance hole in the jaw, captive nut in the body just inboard of the split (slot open on the top face z = `length`) | M4, axis y ≈ -21.5, nut at x ≈ 9.5–12.9 |
| Post screw | vertical M4 at x = 0, z = `length`/2: oval through slot (`post_slot_travel` ±2 along X), oval counterbore for the head (Ø8, head ≥ 0.5 below the arc), floor `post_floor` | floor 4 |
| Base | flat face at the lowest of: counterbore + floor, clamp nut + 1 mm wall, split bottom + `hinge_t` (split must reach ≥ 1 mm below the clamp screw hole) | y = -27 → **axis height 27** |
| Length along the rods | `length` | 12 |

Lever: hinge at the bottom, clamp screw ~5 mm above it, rod center ~11 mm above it, so the seat closes ~2× the screw travel.

Nothing may come inside the optical clear radius: the lips stay outside the rods and the arc's lowest point is `s/2 + arc_drop` from the axis (17 vs 12.7 for 1" optics at 30 mm). `assert` it against the standard's optic size.

### Per standard

- 16 mm (Ø4 rods at 16): use **M3** clamp screws and nuts (`clamp_screw` defaults by standard: M3 for 16 mm, M4 otherwise). Check the post counterbore still fits between the nuts.
- 60 / 70 / 100 mm: same design, the arc widens and the central body grows between the rods.
- Axis height is derived, not matched to the plates (27 vs 20.5 for 30 mm); `echo` it.

## Parameters (Customizer groups, by use)

- **Output:** `part` = `mount` | `assembly` (ghost rods, plate outline, post), `show_dims`.
- **Standard:** `standard` (all keys of `OPTSYS_CAGES`).
- **Clamp:** `seat_clearance` 0.1, `lip_h` 1.0, `split_w` 1.0, `hinge_t` 2, `jaw_w` 3, `clamp_screw` (M3 / M4), clamp hole 4.5, nut clearance.
- **Post screw:** `post_slot_travel` 2, counterbore Ø 8, `post_floor` 4.
- **Shape:** `length` 12, `arc_drop` 2, edge chamfers.
- **Quality.**

Echo: axis height, recommended clamp screw length (outer face to beyond the nut, ≈ M4 × 12 at 30 mm), post screw length (floor + ~6 mm into the post, ≈ M4 × 10), snap interference.

## Printing

Lying on its front face (XY profile on the bed, Z up): seats, split and hinge are printed in-plane, so the hinge is strong and the seat round. Nut slots open on the top face, as on the other parts.

## To test

Print the 30 mm version: snap force when pressing it onto the rods, clamping with the screws, hinge durability after several cycles, post screw slot. Tested values become defaults.

## Checklist

`parts/cage_mounts/cage_post_mount.scad` + `.json` presets (one per standard the owner uses) + `README.md`, image in `docs/`, row in the root README parts table, `tools/check.sh` green. Update the V-seat rule in `CLAUDE.md` with this exception.
