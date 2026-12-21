# CLAUDE.md

Notes for Claude working in this repository. Read `README.md` first: it has the parts table, the interface standards, the repository layout and the conventions for adding a part. This file adds how the owner works and what has gone wrong before.

## The owner and the setup

- The owner writes in Spanish (Argentina): answer in Spanish. Code, comments, READMEs, commit messages and PRs stay in English.
- Parts can be implemented in VS Code or **from a claude.ai chat** (browser, no access to the owner's computer, 2026-12-18): there the session works in a cloud clone, installs OpenSCAD with `apt-get install -y openscad xvfb` (2021.01: `tools/check.sh` runs, renders with `xvfb-run openscad -o x.png`; lesson 14 applies) and opens the PR itself. Not needed: the owner's VS Code. The hooks in `.claude/settings.json` don't run there, so run `tools/check.sh` by hand before committing.
- Windows clone at `C:\Users\T14S GEN 2\OptSys`, edited in VS Code; terminal is PowerShell or Git Bash. OpenSCAD **nightly** with the **Manifold** backend, open next to VS Code with *Automatic Reload and Preview* and the editor hidden.
- Printer: Snapmaker U1 (toolchanger), sliced in Snapmaker Orca, almost always at **0.16 mm** layers (`layer_h` defaults to it; layer-snapped features must land on it). Lately the owner prints almost everything in **PETG-CF** (2026-12-15). Plates print in a **single material**; TPU 95A only where a part needs it (bayonet spring ring, printed bellows). Filaments on hand: PLA, PETG HS black, PETG-CF, TPU 95A.
- The owner tests parts physically and reports back; tested values become defaults. Tested so far:
  - QM receptor bore: `qm_bore_clearance` **0.4** fits perfectly (60 mm plate + M39 adapter). The plate default is still 0.3: ask before changing it.
  - BQ42 bayonet: `bq_detent` 0.5; TPU spring ring lip 0.9, base 0.7, preload 0.6 (PR #6, now the defaults).
  - Kinematic mount adjuster nut slots (M3, PETG, 0.16 layers): `nut_z_fit` **0.26**, corner first with `nut_fit` **0.2** (coupon, 2026-12-10; now the defaults).
  - Rotation stage 608 seat (PETG, 0.16 layers): `bore_play` **0.1** holds the outer ring without play, `hub_play` **0.1** slides the inner ring onto the printed Ø8 hub by hand without play (coupon, 2026-12-13; now the defaults).
  - Rotation stage, whole stage (PETG white, 0.16 layers, `scale_marks` off, the owner's preset: preload spring 8.5 long at 18 N/mm, extension spring Ø5): works perfectly (2026-12-14; now the defaults). Then the table again with the two-colour scale (white inlay on black PETG, single-line marks and digits `mark_w` 0.45, no M4): printed and assembled with a post holder on the breadboard (photo, 2026-12-14).
  - Whole parts reported working (2026-12-15): XY centering cage plate (several, with LED, pinhole and objective carriers), compact kinematic mount, optics organizer bins, thumbscrews (several), cage post mount on 30 mm (several in use), small lens cage plate on 30 mm (several, PETG-CF: lens + retaining ring, `cylinder` for Ø20 and Ø25, `snap` lower rods), cage cube rotary insert (last version; on hold). OPM32: not printed yet.
  - Cage cube, four pieces with the V tongue (2026-12-15): better than the one-piece body, but the pieces slid inward along the joints when the corner screws were tightened (screws at 45° to the joint, only the key's inner end held the slide). Replaced by butt joints: printed, the cube works very well (2026-12-16), but the rods went in too tight with `rod_play` 0.1 and the M3 nuts were a little loose with `rod_nut_clearance` 0.2 (slots opening on the bed face): now 0.15 and 0.1 in the cube; reprinted with them, works (2026-12-18).
  - Whole parts reported working (2026-12-18): screen holder (perfect, `card_t` 3, `rib_interference` 0.3), cage adapter plate, alignment target, the last cage cube.
  - Cage bridge (owner, 2026-12-20): works, printed from the owner's preset `30mm cage ` (`lip_h` 1.5, `lip_round` 0, `arc_drop` 4, `seat_clearance` 0: snap 0.80 on Ø6); now the defaults, with `lip_h` given for Ø6 rods and scaled with the rod (16 and 100 mm not printed).
  - Rod holes (closed V seats, Ø6, PETG, 0.16 layers): `rod_play` **0.15** (owner, 2026-12-18: 0.1 jams in printed parts, 0.15 works better; it was 0.1 from the `rod_hole_test` coupon, 2026-12-12, and the cage cube moved first, see above). Now the default of every closed V rod seat (small, XY, focus, iris and adapter plates, alignment target, right-angle mirror mount, cage cube) and of the owner's presets. OPM32 `rod_clearance` 0.05, radial (= 0.1 diametral), not changed: not printed yet. 0.2–0.3 print true to size on the U1 and are loose.

## Status and test results: the repo is the source of truth

Design work also happens in claude.ai chats outside VS Code; they read this repository first and keep no copies of the design notes. So everything about a part lives here:

- The agreed design: its note in `docs/design/`.
- Its print status: the **Status** column of the root README parts table (*Works*, *Printed, to improve*, *On hold*, *Not printed yet*, *Not recorded*) and the `Status:` line of its design note.
- **When the owner reports a print result**, record it in the same change: the Status column, a dated `Print result (owner, date): ...` paragraph under the note's `Status:` line (and the part README if it says "not printed"), and, when it fixes a value, a line in "Tested so far" above and the new default. Several results can go in one small PR.

## Owner preferences (apply to every part)

- Keep the software simple: don't add options the owner doesn't use, and remove ones they dropped.
- Rod seats: **V seat only** (`rod_v_angle` 100), never a round seat. Exception approved by the owner: the cage post mount (`docs/design/cage_post_mount.md`) uses round split seats, because it only holds the cage and the plates do the alignment; the slot filter holder (`docs/design/filter_holder_slot.md`) shares that clamp (`split_clamp` in `lib/rod_seats.scad`, 2026-12-19). The cage bridge (`docs/design/cage_bridge.md`) uses open round snap seats, as the owner's EPI separator it copies (owner, 2026-12-19).
- Design notes agreed with the owner before implementation live in `docs/design/`: read the one for the part you are building.
- **Captive nuts, not heat-set inserts** (nut 3.5 mm from the edge). No dowel-pin centering.
- **Captive nuts dropped in from a face: corner first** (owner, 2026-12-19). The slot is as wide as the flats + fit (`nut_fit` 0.2, tested on the kinematic mount) and ends in a V where the nut wedges and cannot turn: a smaller pocket than the flat slot (across-corners wide) and a tighter hold. Use `kin_nut_slot2d` (`lib/kinematics.scad`). Exception: where it makes the part noticeably bigger (the corner needs ac / 2 instead of af / 2 below the nut centre): then the flat slot (`captive_nut_slot_flat`), and say why. In the post collar the cost was negligible.
- **Captive nuts beside a rod or bore: fully enclosed when there is room.** Keep a solid wall between the nut slot and the hole, the nut set back from the rod: the nut works its way out less (owner, 2026-12-18). With `rod_grub_slot` / `rod_grub_seat_cut` that means `rod_gap` ≥ `sliver` + `rod_play` / 2, so the wall is not cut away. Open the slot into the hole (the slit narrower than the nut, `rod_gap` 0.2) only where there is no room, as in the rod clamps of the 30 mm plates.
- Post mount at the bottom by default. Magnets in blind holes by default.
- **Post mount nuts: the screw hole stops at the captive nut.** No hole beyond the nut: an M4 set screw threaded through the nut bottoms on the wall behind it and stays locked in the part (tested by the owner, 2026-12-09); the rest of it goes into the post. Echo the set screw length (bottom face to that wall + the post thread depth).
- **Edge chamfers 0.2 by default** (`edge_chamfer`, owner, 2026-12-19; was 0.5). Functional chamfers keep their own values: lead-ins of bores, rod seats and threads (`entry_chamfer`, `ring_chamfer`, `thread_chamfer`, `bore_chamfer`), the elephant's foot chamfer and the knobs.
- Dimensions for the user go to the console (`echo`) and to **preview-only annotations called with `%`** (`show_dims`); never engraved or exported in the part.
- Customizer groups ordered by use: Output, Standard and the main interface first; fine geometry and Quality last.
- The presets in the repo are the owner's: don't rename, reorder or "fix" their values without asking. If a preset fails `check.sh`, say so instead of changing it silently.

## Interfaces that are easy to get wrong

- Enlarger lenses (El-Nikkor etc.) are **L39** (39 mm × 26 TPI, pitch ≈ 0.977), not M39×1: over 4 turns the pitch error binds the thread before the shoulder seats. Use `thread = L39` for them. The owner's own `m39x1` preset (0.7 clearance) works for their lenses: keep it.
- `QM42` (spigot 7, lock screw at 3.5 below the seat, Ø46 flange; for 10 mm plates with 1.5 mm bellows recesses on both faces) and `QM42-EPI` (the original EPI interface: spigot 10, Ø50 flange, screw at 5) are **not interchangeable**. `BQ42` (bayonet) is a third, separate interface.
- SM threads (40 TPI = 0.635 mm pitch) are at the limit of FDM; OptSys's own threads use 1.5 mm pitch. Test before relying on a printed SM thread.

## Presets (`<part>.json`)

- The OpenSCAD Customizer writes them, and saves numbers as strings (`"0.35000000000000003"`). In the repo, numbers are numeric (`0.35`); booleans, text and vectors stay strings (`"true"`, `"qm"`, `"[0.5, 0.7]"`).
- **Before any git operation that touches a `.json` (checkout, pull, merge, stash), check for uncommitted preset changes** (`git diff -- '*.json'`) and copy them to `.presets_backup/<file>.<date>` (ignored by git). Then merge them back by key, not by text.
- After normalizing or merging presets, render the CSG of every preset from the new file and from the owner's file and compare them (see Checking): they must be identical except for changes the owner asked for.
- OpenSCAD reads the `.json` only when it opens the `.scad`; an old OpenSCAD window can overwrite it when the owner saves presets. Ask the owner to reopen the part after you change its presets.

## Lessons learned (don't repeat)

1. Customizer rounds fields with an integer default: every numeric parameter needs `// [min:step:max]`.
2. Dropdowns with numeric values arrive as numbers: use non-numeric keys (`"30mm"`) compared with `str()`.
3. Blank preview ("Normalized tree has 0 elements"): wrap heavy subtrees in `render()`.
4. Don't share one `render()` node between parts of different `color()`: the cache keeps the first color.
5. `minkowski` in Manifold leaves zero-volume slivers: use stepped chamfers (0.1 mm) or `hull()` of convex pieces.
6. Avoid exactly coincident faces between solids that are unioned: shrink by 0.02 mm.
7. Horizontal screw holes: round.
8. With `use`, library variables are not exported: expose data through functions.
9. Printed FDM threads (printed flat): radial clearance alone isn't enough; add axial play with `z_clearance` and end chamfers. Too much radial clearance makes the lens start a turn early and sit tilted.
10. Any radial screw in a plate with bellows recesses: check that its channel doesn't break a recess floor; center it in the thickness.
11. Before diagnosing a fit problem from a printed part, **measure the owner's STL**: OpenSCAD exports the last F6 render, which may be stale.
12. Non-fatal messages start with `Note:`; never print the word WARNING (`check.sh` treats it as a failure).
13. Line endings are LF (`.gitattributes`); diffs that only change CRLF are noise, not edits.
14. With OpenSCAD 2021, `-p file.json -P preset` ignores some `-D` overrides: for scripts, write a temporary `.json` with the preset plus the changes.
15. An open OpenSCAD window keeps the old `lib/` in its cache: a change to a file that `lib/optsys.scad` includes is not seen ("Ignoring unknown function"). After changing `lib/`, tell the owner to use *Design → Flush Caches* (or reopen OpenSCAD).
16. A snap fit needs a part that flexes. Two closed rings (or a ring over a tube held in a tight seat) do not snap: the cage cube rotor broke trying to pass its PTFE tube with 0.72 of interference all around. Load such retainers afterwards (a tangential hole) or give one part fingers or a slit.
17. The Customizer splits a dropdown at every comma, labels included: write `\,` inside a label (`[assembly:Assembly (view\, with ghost post)]`), or a stray option appears whose value matches nothing.

## Checking

- `tools/check.sh` (or Ctrl+Shift+B in VS Code) compiles every part with its defaults and every preset; it must pass before a commit.
- Refactors, reordering or text-only changes: export `.csg` before and after (`show_dims = false`), drop the lines that are only `group() {`, `}` or `group();`, and compare: they must be identical.
- Threads: check the profile numerically (axial play, radial overlap) and that plate ∩ ring is empty.
- Multimaterial parts: zero-volume intersection between the STLs of each material.
- New or changed part: README, image in `docs/`, row in the root README parts table.

## Claude Code tooling (`.claude/`, `tools/claude/`)

- Hooks (`.claude/settings.json`): before a `git checkout / switch / pull / merge / stash / rebase / reset / restore / cherry-pick`, presets with uncommitted changes are copied to `.presets_backup/` automatically; `git commit` is blocked if meshes or `.presets_backup/` are staged or if `tools/check.sh` fails on the staged parts; after editing a part (`.scad` or `.json`) it is compiled with its presets, after editing `lib/` every part is. The backup does not replace merging presets back by key.
- `/new-part <part>` (`.claude/skills/new-part/`): the workflow from design note to PR.
- `optsys-reviewer` agent (`.claude/agents/`): read-only review of a branch against these rules; run it before handing a part to the owner.
- When a rule here changes, update the agent's checklist too.

## Git workflow

- Never commit to `main`: every change goes on a branch and a PR; the owner reviews and merges.
- Commit only what the task changed; never commit `.presets_backup/`, STL, 3MF or G-code.
- **Before pushing to a PR branch, check that the PR is still open** (`gh pr view <branch> --json state`). Commits pushed to a branch after its PR was merged never reach `main`: that happened with PR #40 (the mid-depth post nut and the post screw rule were lost until PR #44). Work after a merge goes on a new branch from `origin/main` (fetch first: the local `main` may be stale). When the owner merges, check that `git log origin/main..<branch>` is empty.
- Ask before deleting branches, force-pushing, or discarding local changes (`git checkout -- .`, `git reset --hard`, `git stash drop`); restore single files after checking them instead.
- Open branch not yet merged: `printed-bellows` (printed TPU bellows with PLA spacers and PETG frames, `lib/bellows.scad`); untested on the printer. It predates the 70 mm standard: its `OPTSYS_BELLOWS_RECESS` has only 50/60/100, so when merging add `70mm` (recess floor 57, magnets Ø5 at ±23.3, as in the 70 mm plate) to the table and to the bellows presets.
- An iris diaphragm branch exists only as a patch from an earlier session; what it did is in `docs/design/iris_diaphragm.md`. For the 30 mm cage it is superseded by `docs/design/iris_cage_plate.md` (agreed 2026-12-16, built from scratch); the old note remains for the large and rectangular irises.

## Pending ideas

Roughly by priority (the owner decides what comes next):

- **Alignment and adjustment:** XY centering plate (30 mm version printed and working: `docs/design/xy_cage_plate.md`; a 60 / 70 version with a QM42 / BQ42 receptor later); focus plate driven along the rods by a screw against a fixed plate; 30 mm focus plate with an RMS carrier on PTFE tubes and a differential screw (implemented, not printed: `parts/cage_plates/focus_cage_plate.scad`, `docs/design/focus_cage_plate.md`; test the preload and the RMS thread first, the owner turns the M6 / M4 screw on the lathe); kinematic mirror mount (right-angle cage version implemented, not printed: `docs/design/mirror_mount_right_angle.md`; before printing, revisit it with what the compact kinematic mount and the four-piece cage cube taught (owner, 2026-12-15)); compact kinematic mount on a post (printed and working, 2026-12-15: `parts/mirror_mounts/mirror_mount_kinematic.scad`, `docs/design/mirror_mount_kinematic.md`; the double nut friction is set by turning nut 2 by 60°); kinematic platform on a post for the owner's projector beamsplitter cubes (20 to 50) and later the cage cube (implemented, not printed: `parts/stages/kinematic_platform.scad`, `docs/design/kinematic_platform.md`; the compact mount laid flat at S 56, M4 / M3 adjusters below, top threads as on the commercial platforms: M6 at the centre, three M4 at the edges of the free corner; the cube holder was dropped, the owner holds the cubes with another system (2026-12-18); the Kelvin seat, nut slot and pin groove code now shared in `lib/kinematics.scad`; print the M4 nut coupon first); 30 mm drop-in alignment target (printed and working, 2026-12-18: `parts/cage_plates/alignment_target.scad`, `docs/design/alignment_target.md`; snaps onto two adjacent rods with the snap seat of the small lens plate, now `rod_seat_snap2d` in `lib/rod_seats.scad`; Ø1 hole, two-colour crosshair and rings, `target_t` to test); alignment discs (crosshair, pinhole) that fit the QM / BQ42 receptor or the lens thread.
- **Beam path:** the 30 mm cage cube (printed with the butt joints and working, 2026-12-16; reprinted with the new rod and nut fits, works, 2026-12-18: `parts/cage_cubes/cage_cube.scad`, `docs/design/cage_cube_split.md`); then its inserts (the rotary insert with a coverslip beamsplitter carrier works, on hold: `parts/cage_cubes/cage_cube_insert_rotary.scad`, `docs/design/cage_cube_rotary_insert.md`; still to design: a beamsplitter cube, a mirror carrier, the post and a cover; see "Learned from the first versions" in `docs/design/cage_cube.md`), later a filter / dichroic slider for it (port of the owner's EPI design); filter holders (round and square; slot holder for square dichroic filters agreed: `docs/design/filter_holder_slot.md`); rigid light-tight tubes between plates and fixed baffles, for where a bellows isn't needed.
- **Ends of the optical train:** post-mounted screen holder for the owner's own cards (printed and working, 2026-12-18: `parts/screens/screen_holder.scad`, `docs/design/screen_holder.md`); LED source plate with heatsink and diffuser; microscope slide holder (76 × 26); negative carrier for the enlarger; camera end plate (M42 / T2 / C-mount).
- **Cage basics:** 30 mm small lens plate with a compliant bore for cylinders such as the owner's LED heatsink bars (printed and working for Ø20 and Ø25: `optic = cylinder`, `docs/design/lens_cage_plate_cylinder.md`); 30 mm small lens plate with snap-in lower rods for quick lens trains (printed and working: `lower_rods = snap` in `parts/cage_plates/lens_cage_plate_small.scad`, `docs/design/lens_cage_plate_snap.md`); blind / end plates; cage adapter plate between any two standards (printed and working, 2026-12-18: `parts/cage_plates/cage_adapter_plate.scad`, `docs/design/cage_adapter_plate.md`; X shape like Thorlabs LCP33, rods through or blind for 50 / 60 and 60 / 70, presets 30 to 50 / 60 / 70); cage bridge joining two cages side by side, parallel axes, any two standards (printed and working with the owner's `30mm cage ` preset, 2026-12-20: `parts/cage_mounts/cage_bridge.scad`, `docs/design/cage_bridge.md`; plates 1 mm apart (axes 45 on 30 + 30): a rigid bar with four open round snap seats, no hardware, as the owner's EPI separator; two earlier versions were rejected: the cage post mount clamp twice, axes 57 apart, and V seats with snap jaws and set screws); rod couplers to extend rods; retaining rings and lens tubes; C-mount adapter.
- **Mounting:** rotation stage for the breadboard (printed and working, with the two-colour scale: `parts/stages/rotation_stage.scad`, `docs/design/rotation_stage.md`); cross clamp holding two rods or posts at 90° like Newport M-MCA-1 (implemented, not printed: `parts/clamps/cross_clamp.scad`, `docs/design/cross_clamp.md`; V seats on both bores, M4 thumbscrews, diameters Ø4 to Ø12.7 from a dropdown); post holders and breadboard (M6) adapters; rail accessories (carriage-to-cage adapter, end stops, breadboard feet); better Z-on-XY carriage stacking (4 fixings with nuts instead of 2 self-tapping screws).
- **Bench accessories** (`parts/accessories/`, implemented 2026-12-18, not printed): post collar (split ring, tangential M4 + captive nut, `docs/design/post_collar.md`), cable clip for rods and posts (`docs/design/cable_clip.md`), V clamp for cylinders on a post (`docs/design/v_clamp.md`). Other accessories offered to the owner, not asked for yet: clamping fork for the breadboard, beam height gauge, beam dump, retaining ring spanner, rod end caps and spacers, BPW34 detector plate, polarizer rotation mount.
- **Storage:** optics organizer, Gridfinity bins for the owner's Ø10 posts, Ø6 rods, Ø25 aluminium post holders and M3 / M4 / M6 screws (printed and working, 2026-12-15: `parts/storage/optics_organizer.scad`, `docs/design/optics_organizer.md`).
- **Bellows and irises:** magnetic frame for the paper bellows; printed bellows for the owner's lathe and mill (open profile with `lib/bellows.scad`); 30 mm iris cage plate (implemented, not printed: `parts/cage_plates/iris_cage_plate.scad`, `docs/design/iris_cage_plate.md`, 10 printed leaves Ø18 → Ø1.5, leaf geometry in `lib/iris.scad` and checked by `tools/iris_check.py`; print its coupon `parts/test_coupons/iris_test.scad` first, it sets `pin_clearance` and `leaf_t`); later larger and 4-blade rectangular irises, including large ones for Durst Laborator Latico condensers.
- Standa compatibility: verify their system before designing for it.
- Candidate for `lib/clamps.scad`: the compliant rod clamp with V seat, once a second part needs it.
