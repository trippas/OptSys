# CLAUDE.md

Notes for Claude working in this repository. Read `README.md` first, from **## Parts** on (the sections above it are the public showcase): it has the parts table, the interface standards, the repository layout and the conventions for adding a part. This file adds how the owner works and what has gone wrong before.

## The owner and the setup

- The owner writes in Spanish (Argentina): answer in Spanish. Code, comments, READMEs, commit messages and PRs stay in English.
- The owner works only with **Claude Code**, no longer in VS Code (2026-12-22), so the diff is not in view while working. Before a commit or a PR, say in a few lines what changed, with the values that changed, and which part to look at in OpenSCAD.
- Parts can also be implemented **from a claude.ai chat** (browser, no access to the owner's computer, 2026-12-18): there the session works in a cloud clone, installs OpenSCAD with `apt-get install -y openscad xvfb` (2021.01: `tools/check.sh` runs, renders with `xvfb-run openscad -o x.png`; lesson 14 applies) and opens the PR itself. The hooks in `.claude/settings.json` don't run there, so run `tools/check.sh` by hand before committing.
- Windows clone at `C:\Users\T14S GEN 2\OptSys` (Claude Code); terminal is PowerShell or Git Bash. OpenSCAD **nightly** with the **Manifold** backend, open next to Claude Code with *Automatic Reload and Preview* and the editor hidden: each edit shows there.
- Second computer (2026-12-29): a MacBook Pro 13" (Early 2015, 8 GB) with **Ubuntu** 26.04 LTS. Shell is bash; `tools/check.sh` looks for `openscad-nightly`, then `openscad`. On a computer, work from the clone that is there and `git fetch` before starting: the other computer may have moved `main`, and uncommitted presets don't travel between them.
- One session per working folder: two at once overwrite each other's files and branch. For a second one, use a separate `git worktree`.
- Printer: Snapmaker U1 (toolchanger), sliced in Snapmaker Orca, almost always at **0.16 mm** layers (`layer_h` defaults to it; layer-snapped features must land on it). Lately the owner prints almost everything in **PETG-CF** (2026-12-15). Plates print in a **single material**; TPU 95A only where a part needs it (bayonet spring ring, printed bellows). Filaments on hand: PLA, PETG HS black, PETG-CF, TPU 95A.
- The owner tests parts physically and reports back; tested values become defaults. Tested so far: only fits to reuse in new parts (PETG, 0.16 layers unless noted). Which parts work is in the README parts table only, the history of each value in the design notes and `parts/test_coupons/README.md`.

  | Fit | Value | Notes |
  |---|---|---|
  | Rod in a closed V seat, Ø6 | `rod_play()` **0.25** (`lib/rod_seats.scad`) | 0.2 goes in well but a touch tight (slit cage plate, with `rod_relief()` 0.2 toward the screw and the 0.2 hole chamfer; it jammed without them); 0.25 not printed yet. 0.15 works in the cage cube (enclosed nuts) |
  | Rod in an open round snap seat, Ø6 | `seat_clearance` **0**, `lip_h` **1.5** (snap 0.80) | cage bridge; 16 and 100 mm rods not printed |
  | Captive nut slots, every part | `nut_fit()` **0.2** (`lib/hardware.scad`) | no per-part parameter; `nut_z_fit()` **0.26** when the nut axis is along Z (adjusters) |
  | M3 nut slot opening on the bed face | `nut_fit_bed()` **0.1** (`lib/hardware.scad`) | cage cube; 0.2 was a little loose there |
  | QM receptor bore | `qm_bore_clearance()` **0.4** (`lib/quickmount.scad`) | |
  | BQ42 bayonet | `bq_detent` **0.5**; TPU ring lip 0.9, base 0.7, preload 0.6 | tested with a flat flange and ring base; both are 45° cones since 2026-12-27, not printed yet |
  | 608 bearing | `bore_play` **0.1**, `hub_play` **0.1** | outer ring held without play, inner ring slides on by hand |
  | Two-colour marks and digits | `mark_w` **0.45** | single extrusion lines |
  | Card slot | `card_t` **3**, `rib_interference` **0.3** | screen holder |

## Status and test results: the repo is the source of truth

Design work also happens in claude.ai chats; they read this repository first and keep no copies of the design notes. So everything about a part lives here:

- The agreed design: its note in `docs/design/`.
- Its print status: **only** the **Status** column of the root README parts table (*Works*, *Printed, to improve*, *On hold*, *Not printed yet*, *Not recorded*), with a date and a few words at most. Don't write "printed" or "not printed" in the design note's `Status:` line (agreed / implemented only), in part READMEs or in the roadmap.
- What to print next and what to measure: [`PRINT_QUEUE.md`](PRINT_QUEUE.md).
- **When the owner reports a print result**, record it in the same change: the Status column, a dated `Print result (owner, date): ...` paragraph under the note's `Status:` line (the history and the measured values), remove the item from `PRINT_QUEUE.md` and, when it fixes a value, the new default. Only a fit that other parts will reuse also goes in the "Tested so far" table above (change its row, don't add history); "this part works" does not. Several results can go in one small PR.

## Owner preferences (apply to every part)

- Keep the software simple: don't add options the owner doesn't use, and remove ones they dropped.
- Rod seats: **V seat only** (`rod_v_angle` 100), never a round seat. Exception approved by the owner: the cage post mount (`docs/design/cage_post_mount.md`) uses round split seats, because it only holds the cage and the plates do the alignment; the slot filter holder (`docs/design/filter_holder_slot.md`) shares that clamp (`split_clamp` in `lib/rod_seats.scad`, 2026-12-19). The cage bridge (`docs/design/cage_bridge.md`) uses open round snap seats, as the owner's separator it copies (owner, 2026-12-19). The cage cover (`docs/design/cage_cover.md`) uses round seats with a flexing finger: it carries almost no load (2026-12-23).
- Design notes agreed with the owner before implementation live in `docs/design/`: read the one for the part you are building.
- **Captive nuts, not heat-set inserts** (nut 3.5 mm from the edge). No dowel-pin centering.
- **Captive nuts dropped in from a face: corner first** (owner, 2026-12-19). The slot is as wide as the flats + fit (`nut_fit()` 0.2, tested on the kinematic mount) and ends in a V where the nut wedges and cannot turn: a smaller pocket than the flat slot (across-corners wide) and a tighter hold. Use `kin_nut_slot2d` (`lib/kinematics.scad`), or `captive_nut_slot_v` (`lib/hardware.scad`) for a horizontal screw. Exception: where it makes the part noticeably bigger (the corner needs ac / 2 instead of af / 2 below the nut centre): then the flat slot (`captive_nut_slot_flat`), and say why. Every part uses the V since 2026-12-21, except the corner screw nuts of the cage cube (1.0 to the diagonal joint), the M6 and floating M4 nuts of the focus plate, and the post nut of small lens plates thinner than 9.4 mm (chosen automatically).
- **One nut fit for every part** (owner, 2026-12-21): `nut_fit()`, or `nut_fit_bed()` for slots that open on the bed face, both in `lib/hardware.scad`; never a clearance parameter per part. Exception: the thumbscrew pocket (0 = press fit).
- **Tested fits live in `lib/`, once** (owner, 2026-12-21): `rod_play()`, `qm_bore_clearance()` and `nut_z_fit()`, like `nut_fit()`. A part reads them in `[Hidden]`; a new test result changes the value there and every part follows.
- **Captive nuts beside a rod or bore: fully enclosed when there is room.** Keep a solid wall between the nut slot and the hole, the nut set back from the rod: the nut works its way out less (owner, 2026-12-18). With `rod_grub_slot` / `rod_grub_seat_cut` that means `rod_gap` ≥ `sliver` + `rod_play` / 2, so the wall is not cut away. Open the slot into the hole (the slit narrower than the nut, `rod_gap` 0.2) only where there is no room, as in the rod clamps of the 30 mm plates: the walls then end in thin fingers beside the rod that may print into the hole, so pass `rod_grub_relief(g)` to `rod_seat_v_closed2d` (`rod_grub_seat_cut` does it; owner, 2026-12-26).
- Post mount at the bottom by default. Magnets in blind holes by default.
- **Roofs over a nut, head or bearing pocket with a hole going on through them: two bridging layers** (owner, 2026-12-21). `bridge_layers` (`lib/knobs.scad`), or `kin_nut_slot` (`lib/kinematics.scad`) for a side slot: the first layer leaves a strip as wide as the hole, the second a square, so the hole starts on solid layers. The roof lands on a layer (`layer_h`, in Quality, measured from the bed), at least 2 layers + 0.5 of material over it. Judge it in print orientation: parts printed upside down need it on the other face. Not needed where the pocket opens upward in print, or where the roof is blind (no hole).
- **Post mount nuts: the screw hole stops at the captive nut.** No hole beyond the nut: an M4 set screw threaded through the nut bottoms on the wall behind it and stays locked in the part (tested by the owner, 2026-12-09); the rest of it goes into the post. Echo the set screw length (bottom face to that wall + the post thread depth). Use `post_mount_cut`, `post_stop` and `post_txt` (`lib/post_mount.scad`, 2026-12-21), which do all this; the nut 3.5 from the face is not an option (3 on the 16 mm small plate, no room).
- **Edge chamfers 0.2 by default** (`edge_chamfer`, owner, 2026-12-19; was 0.5). Functional chamfers keep their own values: lead-ins of bores, rod seats and threads (`entry_chamfer`, `ring_chamfer`, `thread_chamfer`, `bore_chamfer`), the elephant's foot chamfer and the knobs.
- Dimensions for the user go to the console (`echo`) and to **preview-only annotations called with `%`** (`show_dims`); never engraved or exported in the part.
- Customizer groups ordered by use: Output, Standard and the main interface first; fine geometry and Quality last.
- The presets in the repo are the owner's: don't rename, reorder or "fix" their values without asking. If a preset fails `check.sh`, say so instead of changing it silently.

## Interfaces that are easy to get wrong

- Enlarger lenses (El-Nikkor etc.) are **L39** (39 mm × 26 TPI, pitch ≈ 0.977), not M39×1: over 4 turns the pitch error binds the thread before the shoulder seats. Use `thread = L39` for them. The owner's own `m39x1` preset (0.7 clearance) works for their lenses: keep it.
- `QM42` (spigot 7, lock screw at 3.5 below the seat, Ø46 flange; for 10 mm plates with 1.5 mm bellows recesses on both faces) and `QM42L` (long spigot, for 10 mm plates without recesses: spigot 10, Ø50 flange, screw at 5) are **not interchangeable** (`QM42L` is the old `QM42-EPI`, renamed 2026-12-21: the owner wants no references to the EPI system in OptSys). `BQ42` (bayonet) is a third, separate interface.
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
18. Turn a part over for printing with `rotate([180, 0, 0])`, never `mirror([0, 0, 1])`: the right-angle mount's plate was exported as its mirror image, with its kinematic seats on the wrong corners (found before printing, 2026-12-21).

## Checking

- `tools/check.sh` compiles every part with its defaults and every preset; it must pass before a commit.
- Refactors, reordering or text-only changes: export `.csg` before and after (`show_dims = false`), drop the lines that are only `group() {`, `}` or `group();`, and compare: they must be identical.
- Threads: check the profile numerically (axial play, radial overlap) and that plate ∩ ring is empty.
- Multimaterial parts: zero-volume intersection between the STLs of each material.
- New or changed part: README, image in `docs/`, row in the root README parts table (one short line), entry in `PRINT_QUEUE.md` if it needs a print.
- GitHub Actions (`.github/workflows/check.yml`) runs `tools/check.sh` on every pull request that touches `parts/`, `lib/` or `tools/` (OpenSCAD 2021.01).
- New or changed part: open it in the part viewer (`viewer/README.md`; `node build.mjs <part> && node thumbs.mjs` in `viewer/` prints its checks). Its hardware must all show: draw it in the assembly at real length, or list it with `viewer_hardware` (`lib/hardware.scad`). A pull request builds the viewer; merging to `main` publishes it.
- New part, or a change to where a part mounts (name of a parameter, a module or a derived value, position of a seat): update `workshop/parts/<part>.js` and run `node ../workshop/build.mjs <part> && node ../workshop/thumbs.mjs <part>` in `viewer/` (`workshop/README.md`). It reads modules and variables of the `.scad` by name, so renaming one breaks its build.
- Change to the workshop's light, sockets or saved setups, or to the 2D diagram (`diagram/README.md`): run `npm run diagram` in `viewer/`; both pages share `diagram/src/optics.js` and the real lenses, `diagram/src/lenses.js`.

## Claude Code tooling (`.claude/`, `tools/claude/`)

- Hooks (`.claude/settings.json`): before a `git checkout / switch / pull / merge / stash / rebase / reset / restore / cherry-pick`, presets with uncommitted changes are copied to `.presets_backup/` automatically; `git commit` is blocked if meshes or `.presets_backup/` are staged or if `tools/check.sh` fails on the staged parts; after editing a part (`.scad` or `.json`) it is compiled with its presets, after editing `lib/` every part is. The backup does not replace merging presets back by key.
- `/new-part <part>` (`.claude/skills/new-part/`): the workflow from design note to PR.
- `/catalog [part ...]` (`.claude/skills/catalog/`): updates the illustrated catalogue (`docs/catalog/`, Spanish) for the parts that changed. **Only when the owner asks** (2026-12-24): changing, adding or printing a part does not touch the catalogue, and don't offer it each time.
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

They live in [`ROADMAP.md`](ROADMAP.md), not here: read it when choosing what to design next or when starting or changing a part it lists. It holds what is **not implemented yet**: remove an entry in the PR that implements it (its print then goes in [`PRINT_QUEUE.md`](PRINT_QUEUE.md)). Before designing something new, look at the queue and tell the owner if related parts are still waiting for a print.
