# Part viewer

A web page that shows an OptSys part **assembled with its hardware**: https://trippas.github.io/OptSys/

![Exploded view of the kinematic platform in the viewer](../docs/viewer.png)

OpenSCAD runs inside the browser (WebAssembly), so nothing is installed and no file leaves the computer. English and Spanish.

- **Parts of the repository**, ready to open. `https://trippas.github.io/OptSys/#xy_cage_plate` opens one directly.
- **Branches:** the menu above the gallery lists the branches that are not in `main` yet, read from GitHub when the page opens. The parts a branch changes come first, and `#xy_cage_plate@my-branch` links to one. They are computed in the browser, so they take longer to open; the gallery image is still the one of `main`. GitHub allows 60 requests an hour without an account: opening the page takes two or three, each branch two more.
- **Your own files:** drag a `.scad`, or the whole OptSys folder, into the window. The view updates each time the file is saved. A part that uses `lib/` can be dropped alone: the page has its own copy of `lib/`.
- Hardware list, exploded view, section, Customizer parameters and presets.
- **Checks:** a nut without room or without a way in, a screw through plastic, a screw that does not reach its nut, and OpenSCAD's own warnings and errors. They look at the drawn geometry: they do not replace a test print.

## Where the hardware comes from

1. **Nuts:** the hexagonal pockets (`$fn = 6`) cut in each body. A pocket made with a `cube` (`captive_nut_slot_flat`) is not found: draw the nut in the assembly.
2. **Screws, set screws, rods, balls, springs:** what `part = "assembly"` draws with `%` or with a metal `color()`. A thin cylinder is a shank; a wider one touching its end is its head. Draw screws at their real length.
3. **Post stud:** the M4 post nut, with the length `post_txt()` echoes.
4. **The rest:** `viewer_hardware([...])` (`lib/hardware.scad`) at the end of the part, under `if (part == "assembly")`. It prints nothing in OpenSCAD.

```openscad
if (part == "assembly") viewer_hardware([
    for (x = [-1, 1]) ["cap", 3, 12, [x * hx, 0, T], [0, 0, -1]]
]);
```

Each item is `[kind, d, l, point, direction, extra]`, in assembly coordinates:

| Kind | What | `point` | `direction` | `extra` |
|---|---|---|---|---|
| `cap`, `csk`, `hexh` | cap, countersunk, hex head screw | under the head (`csk`: the flush face) | to the tip | |
| `kcap` | cap screw in a printed knob | under the head | to the tip | knob diameter |
| `grub` | set screw | one end | to the other end | |
| `nut` | nut (`l` = 0) | its centre | its axis | |
| `ball` | steel ball (`l` = 0) | its centre | any | |
| `rod` | pin or rod | one end | to the other end | `"pin"`: wire or a nail |
| `spring`, `tube`, `mag` | spring, PTFE tube, magnet | one end | to the other end | spring: wire diameter |
| `ring` | washer or bearing (`l` = height) | one face | to the other face | `[bore, "st"]` |
| `torus` | PTFE tube bent in a ring (`l` = its radius) | its centre | its axis | |

An item listed here wins over one drawn on the same axis. Any `.scad` can use `echo(HW = [...])` instead.

The names of the bodies are the modules that each `color()` calls in the assembly.

## Building it

Needs Node 22 and Chrome.

```
cd viewer
npm ci
npm run build      # about two minutes; the result is in _site/
npm run serve      # http://localhost:8123
```

`node build.mjs clamp` rebuilds only the parts whose path contains `clamp`. `.github/workflows/viewer.yml` builds it on every pull request that touches a part and publishes it on GitHub Pages when `main` changes.

| File | What it does |
|---|---|
| `src/core.js` | reads the CSG tree: bodies, drawn hardware, nut pockets |
| `src/engine.js`, `src/worker.js` | run OpenSCAD in a worker and weld the meshes |
| `src/params.js` | Customizer parameters and the files a part uses |
| `src/geo.js` | hardware shapes and materials |
| `src/app.js` | opens a part, places everything, runs the checks |
| `src/branches.js` | reads the branches from GitHub, links |
| `src/ui.js`, `src/page.html` | scene, panels, dropped files |
| `src/i18n.js` | texts in both languages, names of bodies and hardware |
| `build.mjs` | makes `_site/`, with every assembly already computed |
| `thumbs.mjs` | opens every part in Chrome, prints the checks and makes the gallery images |

The page includes [openscad-wasm](https://www.npmjs.com/package/openscad-wasm) (OpenSCAD, GPL-2), [three.js](https://threejs.org) and [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) (MIT).
