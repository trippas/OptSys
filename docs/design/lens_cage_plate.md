# Design: lens cage plate update (`lens_cage_plate`)

Status: **requested by the owner (2026-12-21), implemented in `parts/cage_plates/lens_cage_plate.scad`; the changes below are not printed yet.** The plate itself works (60 mm QM receptor, compliant clamps). README: `parts/cage_plates/README.md`.

## Agreed (owner, 2026-12-21)

- **Magnetic bellows by default only on the 100 mm standard.** The parameters already did this (`recess_front` / `recess_back` = `auto`), but the two 70 mm presets forced `true`: they are `auto` now.
- **Captive nuts corner first, V floor**, as on the newer parts: clamp, post and QM lock screw nuts.
- **Choice of rod mount** (`rod_mount`): rods through closed seats, or two through and two with the plate's own compliant clamps, so a section can be put in and taken out of a cage.
- **Lens and retaining ring as on the small plate**, with the lens simulation and its seat. Already there since `lib/lens_seat.scad` (both plates call the same modules): checked, nothing changed.
- **Fewer options** (owner, later the same day): nut positions and sizes are settled, so they left the Customizer, and with them the overrides nobody used (rod spacing and diameter, plate width, thread and ring diameters, recess and notch geometry, clamp screw, through magnets). About 40 parameters remain, the settled values are constants in `[Hidden]`. The clamp geometry the owner's presets change (`hinge_y_set`, `notch_w`, `tip_ang`) stays.
- **Preset names say what they make**, `<standard> - <mount>`. The "QM42 receptor" presets of 60 and 70 mm had been saved with the bayonet: renamed, values kept.
- **Rounded corners** (r 4, `corner_r`) around the closed seats: the largest whole radius that keeps the set screw nut 1.28 from the corner.
- **One nut fit for OptSys:** `nut_fit()` in `lib/hardware.scad` (0.2). This plate was the first to use it; the other parts followed (2026-12-21).

## Bayonet on both faces (owner, 2026-12-23)

The owner asked for the BQ42 on both faces of the 10 mm plate, and agreed to have it always on plates without recesses, with no option for it. Not printed yet.

- **It fits because the grooves join.** Each receptor is 4.8 deep, 9.6 of the 10 mm; the 0.4 skin left between them would not print well and is not needed: the spring ring under the flange limits the push, not the groove floor (the 45° flange of 2026-12-27 stops at 2.5 without a ring; turning needs 0.65).
- **The back receptor is turned by the lock angle (45°).** Seen from the front it turns the other way, so with that offset both grooves cover the same arcs and share the end stops. Each receptor keeps to its own 4.8, so both ledges are the tested one.
- **Prints without supports:** the roof of the lower groove is the 45° ledge of the upper one. The back notches open on the bed, where the lugs have only 0.3 of clearance: they get a 0.3 relief at 45° against the elephant's foot.
- **Two adapters at once:** 2.2 between the spigots, locked; 0.9 with both pushed in to turn.
- **Not with recesses:** in the 7 mm web of the 100 mm plate two adapters overlap, and even one alone would find the ledges cut to less than half their contact. The front receptor stays as it was there, and in plates thinner than 9.6.
- Same adapters and spring rings; groove Ø46.2 as before, so the walls to the clamps and to the post nut do not change.
- Library: `bayonet_receptor_cut_double` and `bayonet_double_min` (`lib/bayonet.scad`). The OPM32 mount keeps its single receptor.

## Bayonet on the 50 mm plate (owner, 2026-12-27)

The owner asked for the bayonet on the 50 mm plate when the rods go through closed seats. Not printed yet.

- **Only with `rod_mount = through`.** The limit was never the plate but the compliant clamps: the inner ends of their M3 screw holes come within 1.12 mm of the groove (Ø46.2), 0.78 with `mixed`; the minimum is 1.5. With four closed seats there are 9.1 mm to the rod holes and 3.2 to the post nut slot.
- **No geometry changed:** the plate already came out right with that choice, but nothing said so. The error with compliant clamps now says to use `rod_mount = through`, and there is a preset, `50 mm - BQ42 bayonet, through rods`.
- Same receptor as on the 60 and 70 mm plates: both faces, same adapters and spring rings. Plate 64 x 63 x 10.

## Decisions while implementing

- **`compliant` stays, as the default**: it is the printed and working version and what every preset uses, except the 50 mm bayonet one (`through`).
- **`mixed`: the lower rods are the compliant ones**, as `lower_rods = snap` on the small plate. Their clamps open at the bottom, so the plate goes down onto the two lower rods with the upper ones out.
- **Closed seats** as on the small plate: V 100° with its apex toward the axis, `rod_play` 0.15, M3 set screw at the rod height from the side face, flush (M3 × 4).
- **The nut slot opens into the rod hole** through a slit narrower than the nut (`rod_gap` 0.2): there is no room for a wall. From the rod to the side face there are 3.5 mm; the slot (2.5), the gap and the outer wall (`nut_wall` 1.2) take 3.9.
- **The plate grows 1 mm in width only** for that wall (64 / 74 / 84 / 101). The height stays, so every version puts the axis at the same height on a post at the bottom. The clamp screw heads of `mixed` sit 0.5 deeper, so the screw is the same as on the compliant plate.
- **Nut fit 0.2 in every slot:** the clamp slots had 0 before, the post nut of the 50 mm presets 0.1 (and its nut 3.6 from the edge in one of them, now 3.5).
- **Library:** `captive_nut_slot_v` (`lib/hardware.scad`), and `nut_v` in `qm_receptor_cut`, off by default so the other parts that use the receptor do not change.

## To test

- Bayonet on both faces: the adapter goes in on the bed side without trimming; click, play and centering on the bed side against the top side, and two adapters at once.
- 50 mm bayonet plate: turning an adapter by hand between the four rods.
- The set screw nut in its slot, and whether the 1.3 mm outer wall holds when tightened.
- `mixed`: putting the plate on and off the two lower rods with the clamp screws loose.
