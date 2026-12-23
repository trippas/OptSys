# Workshop

A web page to assemble optical setups with the parts of OptSys: https://trippas.github.io/OptSys/workshop/

![A spatial filter and a splitter assembled in the workshop](../docs/workshop.png)

Drag parts from the gallery to an M6 bench: they snap on rods, posts, threads and outputs, and bring their hardware. It traces rays, warns about collisions, posts off a hole and parts without support, and makes the bill of materials. English and Spanish; setups are saved in the browser and move to another computer as text.

To look at one part right after writing it, use the [part viewer](../viewer/README.md). The workshop is for putting many together.

## Where everything comes from

Nothing is exported by hand. `build.mjs` runs each `.scad` through the engine of the viewer (`viewer/src/core.js`, `engine.js`) and takes the bodies **and the hardware** from its assembly. A change to a part reaches the workshop when it is merged. What the viewer shows for a part is what the workshop gets, so missing hardware is fixed in the `.scad` (see *Where the hardware comes from* in the viewer's README).

What the `.scad` cannot say is in one file per part, `parts/<part>.js`: its variants, where it goes, what it offers to other parts and what it does to light.

## Adding a part

Create `parts/<part>.js`. The build picks it up. A part that clamps onto a cage and stands on a post is this much:

```js
part('pm', {
  n: L('Cage post mount', 'Montaje de cage a post'),  // name, in English and Spanish
  fam: 'mounts',                                      // family (FAMS in src/common.js)
  v: { std: stdOpts(SK) },                            // variants of the card: [value, text]
  cat: each(SK, s => ['pm_' + s, {                    // one export per variant
    scad: 'parts/cage_mounts/cage_post_mount.scad',
    defs: { standard: s },                            // Customizer parameters
    zc: 'L/2',                                        // Z of the .scad that goes to 0: the middle of the part
    info: { base_y: 'base_y' },                       // values to read from the .scad
  }]),
  P: [],                                              // parameters of the panel
  d: { std: '30mm' },                                 // defaults
  at: it => ['cage:' + it.p.std],                     // sockets it fits in
  parts: it => ['pm_' + it.p.std],                    // exports it shows
  post: it => [0, info('pm_' + it.p.std).base_y, 0],  // where its post goes in
});
```

`it` is the part on the bench: `it.p` its parameters, `it.par` what it is on.

| Field | What it is |
|---|---|
| `n`, `fam`, `ord`, `kw`, `std` | name, family, order in it, extra search words, standard for the filter |
| `v`, `P`, `d` | variants, parameters (`r` range, `o` options, `b` checkbox, `if` when to show it), defaults |
| `at` | kinds of socket it fits in |
| `sk` | sockets it offers: `{ k, kind, m, n }`, with `m` the place and `lin: [from, to]` if things slide along it |
| `root` | how it stands on the bench by itself: `beam` or `head` at the height of the beam, `plat`, `post`, `rail`, `table` |
| `post` | point where a post enters, or null |
| `parts`, `pose` | exports it shows, and the places of each group (`grp`) |
| `extra` | glass, mirrors and bought items drawn here |
| `opt` | what it does to light: `src`, `thin`, `thick`, `mirror`, `split`, `filter`, `stop`, `screen` |

Kinds of socket: `cage:<std>`, `end:<std>`, `port:<std>`, `pair:<std>`, `opm`, `rail`, `cartop`, `pst` (on a post), `ptop` (top of a post), `m6`, `plat`, `hrod`, `cyl15`, `lens`, `rms`, `l39`, `m39`, `m25`, `cmount`, `qm42`, `qm42l`, `bq42`, `qm39`.

Each export of `cat`:

| Field | What it is |
|---|---|
| `scad`, `defs` | file and parameters |
| `frame` | `z` (default): optical axis along Z. `c`: the part stands on z = 0. `r`: rail along X |
| `zc`, `info` | expressions evaluated at the end of the `.scad` |
| `grp`, `mat` | group and material by module name (`*`: all). Groups move with `pose` |
| `drop` | bodies to leave out |
| `code`, `asm: false` | OpenSCAD added at the end of the file; `asm: false` keeps only what it draws |
| `spin` | group that goes back to angle 0, because `pose` turns it |
| `hwGrp`, `hw` | group of a piece of hardware, and a last change to it (`null` leaves it out). Nuts follow the body they are in |

## Building it

It uses the dependencies of the viewer. After `npm ci` and `npm run build` in `viewer/`:

```
cd viewer
npm run workshop            # exports and tests everything
npm run serve               # http://localhost:8123/workshop/

node ../workshop/build.mjs --page     # only the page: a second
node ../workshop/build.mjs iris       # only some exports
node ../workshop/thumbs.mjs iris      # test some parts and redraw their images
```

The first full build takes some minutes; afterwards only what changed is exported again. `thumbs.mjs` places every variant, checks that it is saved and loaded the same, that no nut has plastic inside, and that the examples have light and no problems. GitHub Actions does all of it on every pull request that touches a part, and publishes it with the viewer.

| File | What it does |
|---|---|
| `src/common.js` | cage standards, families, part registry |
| `src/shapes.js` | lenses and simple shapes, hardware turned into pieces |
| `src/scene.js` | 3D scene, part graph, posts, drawing |
| `src/rays.js` | ray tracing |
| `src/checks.js` | checks, bill of materials, undo, saving |
| `src/fit.js`, `src/drag.js` | which part goes where, dragging |
| `src/ui.js`, `src/page.html` | gallery, properties, dialogs |
| `src/examples.js`, `src/boot.js` | example setups, start |

Texts are written in both languages where they are used: `L('english', 'español')` in code, `{{english|español}}` in HTML. The hardware shapes and their names are the viewer's (`viewer/src/geo.js`, `i18n.js`).

## Limits

- Rays only, no diffraction.
- The meshes have fixed parameters: another value needs another variant in `cat`.
- Posts Ø10, post holders, objectives, enlarger lenses, camera, laser, eyepiece, LED and beamsplitter cube are generic, not OptSys parts.
- The adjusters of the 90° mirror move the beam but not the drawn plate; the joint between a carriage and a crossed rail is drawn without screws.
