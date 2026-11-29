# Design: cage post mount (`cage_post_mount`)

Status: **agreed with the owner (2026-11-29), not implemented yet.** Implement on this branch, then open the PR.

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
