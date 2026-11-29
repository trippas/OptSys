# Design: small lens cage plate (`lens_cage_plate_small`)

Status: **agreed with the owner (2026-11-29), not implemented yet.**

A new, simpler part for the small cage standards, **30 mm** (Ø6 rods at 30, Thorlabs / Newport 30 mm compatible) and **16 mm** (Ø4 rods at 16, Thorlabs 16 mm compatible). `lens_cage_plate` stays as it is for 50 / 60 / 70 / 100: the compliant clamp, bellows recess, magnets, QM42 and BQ42 don't fit at these sizes, and carrying them as dead options would only complicate the code.

What it shares with `lens_cage_plate`: the lens mount from `lib/lens_seat.scad` (self-centering bore on a flat ledge, printed retaining ring, lens shape / simulation, section view), the post mount and the conventions.

## Agreed decisions

- **Lens: thread-agnostic for now.** No SM threads (too fine for FDM, and the owner has no SM tubes); the owner has another idea for the faces / tubes, to be discussed later, so the faces stay plain. The lens is held with the `lens_seat` system: the ring thread is derived from the lens.
- **Rods: V seat (100°) + M3 screw with a captive nut**, entering from the left / right side faces. No compliant clamp.
- **Plate sizes are OptSys, not Thorlabs:** a captive M3 nut does not fit between the rod and the edge of a Thorlabs-size plate (41 / 25 mm; Thorlabs uses 4-40 setscrews tapped in aluminium). Rod spacing and rod diameter stay compatible.
- **Rod grip is adjustable** (three parameters, below).
- No bellows recess, magnets, QM, bayonet or compliant clamp. Single material.

## Standards

| Standard | Rods | Plate | Thickness | Clamp screw | Default lens | Ring thread |
|---|---|---|---|---|---|---|
| `30mm` | Ø6 at 30 | 46 × 46 | 10 | M3 (× 8 at 0°, × 12 at 45°) | Ø25.4 | M30 × 1.5 (`thread_margin` 2) |
| `16mm` | Ø4 at 16 | 30 × 30 | 10 | M3 (0° only) | Ø12.7 | M16 × 1 (`thread_margin` 1.5) |

Update `OPTSYS_CAGES` plate widths for `16mm` / `30mm` to 30 / 46 (nothing else uses them yet) and keep the Thorlabs sizes (25 / 41) in a comment.

Checked numerically (captive nut with 0.2 slot clearance, ≥ 0.8 mm walls to the faces, the rod hole and the lens thread):
- 30 mm: an M3 nut does not fit at any angle in 41 mm; in 46 mm it fits at 0° (1.2 mm walls each side) and at 45° (~1 mm to the side face).
- 16 mm: M2 needs ≥ 28 mm, M3 needs 30 mm and only fits straight (0°). Chosen: 30 mm + M3, so both standards use the same hardware.
- Ring thread to rod hole wall: ~2.9 mm (30 mm, M30) and ~1.1 mm (16 mm, M16). Lenses larger than ~26 mm (30 mm) or ~13 mm (16 mm) don't fit: `assert` with a message saying so.

## Rod clamp

- V seat 100° (`rod_v_angle`), the rod pushed into it by an M3 screw through a captive M3 nut (slot open on the front face, flats toward the faces as on the OPM32).
- `rod_screw_angle` = **0** (default): screw horizontal at the rod height, V apex toward the optical axis. **45**: the owner's idea, screw enters the side face away from the corner (for the 30 mm plate, 7 mm from the middle of the face, so the two knobs on one side are 14 mm apart) and pushes the rod diagonally toward the top / bottom face; the V apex points that way. `assert` that 45° is not used with `16mm`.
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
