# Design: small lens cage plate (`lens_cage_plate_small`)

Status: **agreed with the owner (2026-11-29), implemented in `parts/cage_plates/lens_cage_plate_small.scad` (README `lens_cage_plate_small.md`).** Updated to "Nut slot open toward the rod" (end of this note): plates 44 (46 at 45°, computed from the nut corners) / 28, set screws M3 × 4 at 0° and M3 × 8 at 45°, 16 mm post nut 3.0 from the base, 1 mm post nut to thread, so the minimum `post_h` on 30 mm is 21.3; the slot opens into the rod hole through a ~3.4 mm slit (2.7 on 16 mm) where the material under 0.6 mm is cut away. Found while implementing the first version: the flush set screw was M3 × 5 at 0° (M3 × 6 would stand 1 mm out of the face) and M3 × 8 at 45°; with 0.8 mm walls the largest lens is about Ø30 on 30 mm (not ~26); on 16 mm the ring thread entry chamfer (0.6) left 0.5 mm to the rod holes at the front face, so the owner chose a smaller chamfer there (0.3, automatic; `entry_chamfer` argument of `lens_pilot_cut`); `post_h` 20.32 does not fit on 30 mm (the post nut reaches the M30 thread; the owner accepted the 21.1 minimum). Read "Notes after the cage post mount" at the end: they come from implementing `parts/cage_mounts/cage_post_mount.scad` (PR #13) and override this note where they differ.

Print result (owner, 2026-12-15): works.

**Nut slots (owner, 2026-12-21):** corner first with a V floor (`captive_nut_slot_v`) instead of flats toward the faces. The post nut keeps a flat slot in plates thinner than 9.4 mm (preset `30 mm, 1 in lens`, 9 mm), where the corner would leave less than 0.6 of floor. The new slots are not printed yet.

**Print result (owner, 2026-12-15): several 30 mm plates printed in PETG-CF for lenses with the retaining ring; they work.** The 16 mm standard is not printed yet.

A new, simpler part for the small cage standards, **30 mm** (Ø6 rods at 30, Thorlabs / Newport 30 mm compatible) and **16 mm** (Ø4 rods at 16, Thorlabs 16 mm compatible). `lens_cage_plate` stays as it is for 50 / 60 / 70 / 100: the compliant clamp, bellows recess, magnets, QM42 and BQ42 don't fit at these sizes, and carrying them as dead options would only complicate the code.

What it shares with `lens_cage_plate`: the lens mount from `lib/lens_seat.scad` (self-centering bore on a flat ledge, printed retaining ring, lens shape / simulation, section view), the post mount and the conventions.

## Agreed decisions

- **Lens: thread-agnostic for now.** No SM threads (too fine for FDM, and the owner has no SM tubes); the owner has another idea for the faces / tubes, to be discussed later, so the faces stay plain. The lens is held with the `lens_seat` system: the ring thread is derived from the lens.
- **Rods: V seat (100°) + M3 set screw (grub) with a captive nut**, entering from the left / right side faces. No compliant clamp.
- **Plate sizes are OptSys, not Thorlabs:** a captive M3 nut does not fit between the rod and the edge of a Thorlabs-size plate (41 / 25 mm; Thorlabs uses 4-40 setscrews tapped in aluminium). Rod spacing and rod diameter stay compatible.
- **Rod grip is adjustable** (three parameters, below).
- No bellows recess, magnets, QM, bayonet or compliant clamp. Single material.

## Standards

| Standard | Rods | Plate | Thickness | Clamp screw | Default lens | Ring thread |
|---|---|---|---|---|---|---|
| `30mm` | Ø6 at 30 | 44 × 44 (46 at 45°) | 10 | M3 set screw (≈ × 6 at 0°, longer at 45°) | Ø25.4 | M30 × 1.5 (`thread_margin` 2) |
| `16mm` | Ø4 at 16 | 28 × 28 | 10 | M3 set screw (0° only) | Ø12.7 | M16 × 1 (`thread_margin` 1.5) |

Update `OPTSYS_CAGES` plate widths for `16mm` / `30mm` to 28 / 44 (nothing else uses them yet) and keep the Thorlabs sizes (25 / 41) in a comment.

Checked numerically (captive nut with 0.2 slot clearance, ≥ 0.8 mm walls to the faces, the rod hole and the lens thread):
- 30 mm: an M3 nut does not fit at any angle in 41 mm; in 46 mm it fits at 0° (1.2 mm walls each side) and at 45° (~1 mm to the side face).
- 16 mm: M2 needs ≥ 28 mm, M3 needs 30 mm and only fits straight (0°). Chosen: 30 mm + M3, so both standards use the same hardware.
- Ring thread to rod hole wall: ~2.9 mm (30 mm, M30) and ~1.1 mm (16 mm, M16). Lenses larger than ~26 mm (30 mm) or ~13 mm (16 mm) don't fit: `assert` with a message saying so.

## Rod clamp

- V seat 100° (`rod_v_angle`), the rod pushed into it by an M3 set screw through a captive M3 nut (slot open on the front face, flats toward the faces as on the OPM32).
- `rod_screw_angle` = **0** (default): screw horizontal at the rod height, V apex toward the optical axis. **45**: the owner's idea, screw enters the side face away from the corner (for the 30 mm plate, 7 mm from the middle of the face) and pushes the rod diagonally toward the top / bottom face; the V apex points that way. `assert` that 45° is not used with `16mm`.
- `rod_lock` = `all` (4 screws, default, stiff like Thorlabs) | `diagonal` (2 screws on opposite rods; the other two rods sit in their V with `rod_play` and only guide, so a plate never binds on rods that aren't perfectly parallel).
- `rod_play`: diametral play of the rod in its seat (how far the screw travels before locking, and how loosely the unlocked rods guide). Start at 0.2.
- Echo the recommended screw lengths.

## Post mount

Captive M4 nut at the bottom, 3.5 mm from the base face (as on the other plates), for an M4 stud. `post_h` = distance from the optical axis to the base face: default half the plate (23 / 15); a smaller value cuts the bottom of the plate flat at that height (e.g. 20.32 to match Thorlabs 30 mm plates on the same posts). `assert` the cut keeps ≥ 1 mm under the lower rod holes and their nuts.

## Output

`part` = `plate` | `ring` | `assembly` (ghost rods, lens, ring screwed on; `section` like the big plate). `show_dims` with `%` annotations: plate, rods, lens, ring thread, screw lengths.

## Customizer groups (by use)

Output · Standard · Lens and retaining ring (from `lens_seat`) · Rod clamp (`rod_lock`, `rod_screw_angle`, `rod_play`, `rod_v_angle`) · Post mount · Plate (size / thickness overrides, `0` = from standard) · Quality.

## Presets

"30 mm, 1 in lens" and "16 mm, 1/2 in lens".

## Checklist

`parts/cage_plates/lens_cage_plate_small.scad` + `.json` + README section (or its own README), image in `docs/`, root README parts table, `tools/check.sh` green. Then print a 30 mm plate with `rod_lock = all`, and one with 45°, to compare.

## Later

- Face interface for tubes between plates (the owner's idea, to be discussed).
- The cage post mount (`docs/design/cage_post_mount.md`) works with both standards.

## Notes after the cage post mount (2026-11-29)

The cage post mount (PR #13, `parts/cage_mounts/cage_post_mount.scad`) is merged. What it changes or teaches for this plate:

- **`OPTSYS_CAGES` is now shared.** `cage_post_mount` reads `cage_plate_w()` (ghost plate in its assembly) and `cage_optic_d()`, which comes from the table's thread column (`SM05` / `SM1` for 16 / 30 mm) and keeps its concave top out of the optic.
  - Changing the 16 / 30 mm plate widths to 28 / 44 only changes that ghost plate (it then shows the OptSys plate, which is what the owner uses): do it, and check the post mount assembly preview.
  - **Do not remove `SM05` / `SM1` from the table** even though this plate is thread-agnostic: they define the series optic size (Ø13.6 / Ø26.3) that `cage_optic_d()` uses. This plate takes its thread from `lens_thread_d()` (`lib/lens_seat.scad`, `margin` argument: 2 at 30 mm, 1.5 at 16 mm), not from the table.
- **Screw lengths:** `cage_post_mount` has `SCREW_LENGTHS` and `screw_len()` (stock ISO lengths, picks the longest that fits the hole). This plate needs the same for its rod screws: move them to `lib/hardware.scad` (expose as functions, lesson 8) and use them from both parts; check that the post mount's CSG is unchanged.
- **Rod screws: M3 set screws (grub), decided by the owner (2026-11-29).** A counterbore for a cap screw head does not fit (the face-to-rod wall is 5 mm on 30 mm and the captive nut takes most of it), so the screw stays inside the plate, flush like Thorlabs, tightened with a hex key through the side face. Flat or cup point (ISO 4026 / 4029). The part echoes the length: from the face to the rod contact with the nut fully engaged, without standing out of the face (about M3 × 6 at 0° on 30 mm; compute 45° and 16 mm). The hole from the face to the nut is the screw clearance (round, lesson 7) so the key reaches the screw.
- **Nut orientation:** the post mount stands its nuts on a corner (flats toward ±Y) to fit under the seats. Here the rod screws run along X (or at 45°): the nut slots open on the front face, nuts with the flats toward ±Z (the faces) as on the OPM32 (`captive_nut_slot_flat()`), unless a corner orientation gives more wall; compute both.
- **Hardware in 16 mm:** the post mount uses M3 clamp screws there and M4 elsewhere, chosen by standard without an option. Do the same for the rod screws here (M3 on both standards for now), no `screw` option.
- **Lesson 15:** after changing `lib/` (`OPTSYS_CAGES`, `hardware.scad`), tell the owner to *Flush Caches* in OpenSCAD.
- **Post height:** the post mount's axis height is derived (28 at 30 mm, 19 at 16 mm) and does not match the plates; this plate keeps `post_h` (default half the plate: 22 / 14).

## Nut slot open toward the rod (owner, 2026-11-29)

Overrides the plate sizes above (the earlier numbers assumed a 0.8 mm wall between the nut and the rod hole).

- The set screw pushes the rod inward; the reaction pushes the nut **outward**, against the wall between the nut and the side face. Only that **outer wall** carries load: keep it at **1.2 mm** (`nut_wall`, not below 1). On the rod side the nut needs no wall: its slot face sits **0.2 mm outside the rod surface** (so the rod, even with its play, never touches the nut), and if the material left between the slot and the rod hole is thinner than ~0.6 mm, cut it away so the slot opens cleanly into the hole (no unprintable sliver).
- **The nut cannot fall into the rod hole:** the opening between slot and hole is only a narrow slit (the chord of the hole at the slot face, a fraction of a millimetre to ~1 mm), much narrower than the nut (M3: 5.5 across flats). Assert it: opening < nut across flats − 1.
- **Changed (2026-12-26):** the slit is now 4.4 wide (nut − 1; 3.2 on 16 mm), set in `rod_grub_slot`, and the hole has 0.2 of relief toward the screw: the rods jammed in the slit cage plate (see its [note](slit_cage_plate.md)). No assert needed.
- Resulting sizes (checked numerically, M3 nut + 0.2 slot clearance, 1.2 outer wall, ≥ 0.8 to the lens thread):
  - **30 mm: 44 × 44** at 0°. At **45°** the oblique entry needs **46** (the nut corner reaches the side face first): with `rod_screw_angle = 45` the plate grows to 46 with a `Note:`.
  - **16 mm: 28 × 28** with M3 (0° only). M2 would give 26; Thorlabs' 25 would need M2 with a ~0.8 mm outer wall, too weak in PLA: not offered.
- **16 mm post nut:** with the 28 mm plate an M4 nut 3.5 mm from the base leaves only ~0.7 mm to the M16 ring thread. Put it **3.0 mm** from the base on 16 mm (1.2 mm to the thread, 1.3 under the nut) and assert ≥ 1 mm to the ring thread on both standards.
- Assembly order for the README: drop the nut in, start the set screw a couple of turns, then slide the rods in.
