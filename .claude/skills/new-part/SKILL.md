---
name: new-part
description: Build a new OptSys part (or a new variant of a part family) from its agreed design note, following the repository conventions end to end - skeleton, Customizer groups, presets, dimensions, checks, README, image, parts table, review and PR. Use when the owner asks to implement, build or start a new part.
argument-hint: "<part name or design note>"
---

# New OptSys part

Part to build: $ARGUMENTS

Talk to the owner in Spanish; everything in the repository stays in English.

## 1. Design first

1. Find the design note in `docs/design/` for this part. If there is none, **stop and
   write one with the owner first**: purpose, standards and interfaces, how it works,
   hardware, print orientation, open questions. Implement only what the note agrees.
2. Read `README.md` ("Adding a part", "Interface standards", "Repository layout") and
   the `lib/` modules the part needs (`rod_seats`, `hardware`, `quickmount`,
   `annotations`, ...). Reuse them; anything another part could reuse goes into `lib/`.
3. Read the closest existing part as a model (same family or same interface).
4. Open questions the note leaves (a dimension, a fit, a choice between two options):
   ask the owner before writing code; do not invent options.

## 2. Branch

Work on a new branch from `origin/main` named after the part (never on `main`).
If the owner has uncommitted preset changes, the PreToolUse hook backs them up; still
check `git status` before switching.

## 3. Skeleton

`parts/<family>/<part>.scad`:

```openscad
// =====================================================================
//  OptSys - <what it is> (<standards>)
//
//  <How it works, in a few lines: interfaces, mechanism, hardware.>
//  Design note: docs/design/<note>.md.
//
//  Printed <orientation, material>.
//  Coordinates: optical axis +Z through the origin, front face at the highest Z.
// =====================================================================

use <../../lib/optsys.scad>

/* [Output] */
// What to generate (printable parts are placed in their print orientation)
part = "assembly"; // [assembly:Assembly (view), body:Body]
// Show dimensions and key data in the preview (F5) only: never rendered or exported
show_dims = true;

/* [Standard] */
// Cage standard (lib/standards.scad)
standard = "30mm"; // [30mm:30 mm - Ø6 rods at 30]

/* [<Main interface>] */
// ...

/* [<Fine geometry groups>] */
// ...

/* [Quality] */
$fn = 96;
// Steps of the edge chamfer (5 -> 0.1 mm)
chamfer_steps = 5;

/* [Hidden] */
eps = 0.01;
```

Rules while writing it (see CLAUDE.md for the reasons):
- V rod seats (`rod_v_angle` 100); captive nuts 3.5 mm from the edge; post mount at
  the bottom, its hole stopping at the captive nut (the set screw bottoms on the wall
  behind it); magnets in blind holes.
- Every numeric parameter has `// [min:step:max]`; dropdown keys are non-numeric strings.
- Interface dimensions only from `lib/standards.scad` functions.
- One `echo` summary line (standard, key dimensions, hardware with lengths) and
  `assert()`s whose messages name the parameter to change; non-fatal messages start
  with `Note:`.
- `if (show_dims) %dims();` with `lib/annotations.scad` helpers; nothing engraved.
- `render()` around heavy subtrees; 0.02 overlaps instead of coincident faces; no
  `minkowski`; round horizontal screw holes.

`parts/<family>/<part>.json`: presets only if the owner asked for them; numbers numeric.

## 4. Verify while building

- The PostToolUse hook compiles the part after each edit; fix what it reports.
- Check the critical numbers numerically (walls around nuts and rod bores, thread
  play, clearances against the tested values in CLAUDE.md), not by eye.
- Render PNGs from a few angles (and a section if useful) to the scratchpad with the
  OpenSCAD CLI (`--render --imgsize=1200,900 --camera=... --colorscheme=Tomorrow`,
  `-D 'part="assembly"'`) and **look at them** with Read before showing the owner.
- Part viewer: in `viewer/`, `npm ci`, then `node build.mjs <part> && node thumbs.mjs`
  prints what it finds (nuts without room, screws through plastic or short of their
  nut). Hardware the assembly does not draw goes in `viewer_hardware` at the end of
  the part (`viewer/README.md`).
- Workshop: add `workshop/parts/<part>.js` (what it fits in, what it offers, what it does
  to light: `workshop/README.md`, *Adding a part*), then in `viewer/`
  `node ../workshop/build.mjs <part> && node ../workshop/thumbs.mjs <part>`. Not for test
  coupons or storage.
- Multimaterial parts: zero-volume intersection between the STLs of each material.

## 5. Document

- `parts/<family>/README.md` (or `<part>.md` if the family README covers another
  part): what it is, how it works, how to print (orientation, material, supports),
  hardware list with lengths, Customizer notes. Follow the style of the existing
  READMEs (e.g. `parts/mirror_mounts/README.md`).
- Image in `docs/<part>.png` rendered from the assembly.
- Row in the root `README.md` parts table: Status *Not printed yet*, description of one short line.
- `PRINT_QUEUE.md`: what to print first and what to measure.
- `ROADMAP.md`: remove what is now implemented.

## 6. Review and hand over

1. `tools/check.sh` (all parts) must pass.
2. Run the `optsys-reviewer` agent on the branch; fix the blocking findings and
   decide the rest with the owner.
3. Commit only the files of the task; push and open a PR (body: summary, what was
   checked, what needs a test print). The owner reviews and merges. Before every
   later push, check that the PR is still open (`gh pr view --json state`): after a
   merge, new commits go on a new branch from `origin/main`.
4. Tell the owner, in Spanish: what to print first (test coupons if a fit is new),
   which values to measure and report back, and to reopen the part in OpenSCAD
   (or Design → Flush Caches if `lib/` changed).
