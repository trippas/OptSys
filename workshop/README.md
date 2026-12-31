# Workshop

A web page to assemble optical setups with the parts of OptSys: https://trippas.github.io/OptSys/workshop/

![A spatial filter and a splitter assembled in the workshop](../docs/workshop.png)

Drag parts from the gallery to an M6 bench: they snap on rods, posts, threads and outputs, and bring their hardware. It traces rays, warns about collisions, posts off a hole and parts without support, and makes the bill of materials. English and Spanish; setups are saved in the browser and move to another computer as text.

To look at one part right after writing it, use the [part viewer](../viewer/README.md). The workshop is for putting many together.

## Groups and precise positions

*Ctrl* + click, or *Add more* in the panel, selects several parts; *Group* (G) keeps them together, also in saved setups. A click on a grouped part takes the whole group, and a second click takes that part alone, to adjust it.

- **On the bench**, whole assemblies move and turn: a part on a cage stands for all that is connected to it. Dragging goes in steps of 25 mm, so posts stay over their holes (*Alt*: 1 mm). *Turn 90°* (R) turns the group about a hole or the middle of four; the angle in the panel turns it about its centre, and then moves it so that a post is over a hole.
- **On the same rods, or the same post**, the parts slide together, to where all of them fit.

A part that is moved to another place leaves its group.

*Perspective* (P) turns the perspective off: distances look the same near and far, so *Top* and *Front* serve to line things up. Seen from the front, dragging moves things only across the view.

## Diagrams

*Diagram* draws the optics of the setup in two dimensions, seen from above, with its distances along the beam, in [another page](../diagram/README.md). From there *To 3D* brings a diagram back

- **as a guide**, drawn over the bench at the height of the beam. *Take to the guide*, in the panel of a part, moves its optics to the element nearest to it; on rods it only slides. *Guide*, at the bottom, shows and hides it; it is saved with the setup, and *Setups* removes it;
- **or with parts on posts**, one mount for each element.

A new kind of `opt` needs its line in `opticsOf` (`src/diagram.js`) to appear in the diagrams.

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
| `sk` | sockets it offers: `{ k, kind, m, n }`, with `m` the place and `lin: [from, to]` if things slide along it. What goes on it looks along the Z of `m`: turn it over for a back face (`plateb`). Saved setups keep `k`, so do not rename it |
| `root` | how it stands on the bench by itself: `beam` or `head` at the height of the beam, `plat`, `post`, `rail`, `table` |
| `post` | point where a post enters, or null. Its set screw shows only with a post. A cage plate uses `plateBase`, with `PF.post` in `P` and `ptop` in `at`: it goes alone on a post, or on a cage with a post of its own (*With post*) |
| `stays` | true when something other than a post keeps it from turning on the rods |
| `floor` | it stands on the table, and takes the assembly it is on to that height |
| `low` | on a post, it starts at the bottom, on the post holder |
| `parts`, `pose` | exports it shows, and the places of each group (`grp`) |
| `extra` | glass, mirrors and bought items drawn here: `{ geo, mat, m, name, tint, tex, solid, hw, out }`. `tex` is an engraving painted on a canvas: `{ k, w, h, draw }`. `solid` stops light and is checked for collisions, `hw` counts as hardware, `out` is its way out when exploded |
| `opt` | what it does to light: `src`, `thin`, `thick`, `mirror` (with `sph`, its radius, `r` and `sag`, a spherical one that looks to its +Z), `split` (with `band: [from, to]` in nm, a dichroic coating that reflects only those), `grating`, `filter` (with `q: { kind, cut, lo, hi, mirrors }`, see `passes` in `../diagram/src/optics.js`), `stop`, `screen`. A `thin` lens with `pp` has its principal planes and pupils in their real places (`parts/enlarger.js`) |
| `look` | from where it is seen on its own and in the gallery, `[x, y, z]`; by default from the front, +Z |
| `swap` | in a lens seat that is taken, it replaces what is there |
| `spec` | `lensSpec` of a thick lens the part carries, to warn when its curve does not exist |
| `bom` | bars and posts it adds to the bill of materials: `[[name, count]]` |

Kinds of socket: `cage:<std>`, `end:<std>`, `port:<std>`, `pair:<std>`, `opm`, `rail`, `cartop`, `pst` (on a post), `pcor` (corner nut of the kinematic platform), `ptop` (top of a post), `foot` (under a 50 mm post mount), `arm:50mm` and `gseat` (cages and grating of the spectrometer case), `m6`, `plat`, `hrod` (cross clamp, Ø6 rod; `hrod4`, `hrod8`... for the others), `cyl15`, `lens`, `rms`, `l39`, `m39`, `m25`, `t2`, `cmount`, `qm42`, `qm42l`, `bq42`, `qm39`.

Each export of `cat`:

| Field | What it is |
|---|---|
| `scad`, `defs` | file and parameters |
| `frame` | `z` (default): optical axis along Z. `c`: the part stands on z = 0. `r`: rail along X |
| `zc`, `info` | expressions evaluated at the end of the `.scad` |
| `grp`, `mat` | group and material by module name (`*`: all). Groups move with `pose`. Printed parts are all drawn black; give their marks and digits `white` |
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

The first full build takes some minutes; afterwards only what changed is exported again. `thumbs.mjs` places every variant, checks that it is saved and loaded the same, that no nut has plastic inside, that lenses rest on the top face of their adapters, that every part with a post nut sits on a post, that groups move as one, that the view without perspective keeps distances, that the examples have light and no problems, and where the colours of the spectrometer land. GitHub Actions does all of it on every pull request that touches a part, and publishes it with the viewer.

| File | What it does |
|---|---|
| `src/common.js` | cage standards, families, part registry |
| `src/shapes.js` | lenses and simple shapes, hardware turned into pieces |
| `src/scene.js` | 3D scene, part graph, posts, drawing |
| `src/rays.js` | ray tracing, its options, spots and focus |
| `src/checks.js` | checks, bill of materials, undo, saving |
| `src/group.js` | several parts at once: choosing, moving, turning, copying |
| `src/fit.js`, `src/drag.js` | which part goes where, dragging |
| `src/diagram.js` | setups to diagrams, the guide, diagrams to parts. The optics are in `../diagram/src/optics.js` |
| `src/ui.js`, `src/page.html` | gallery, properties, dialogs |
| `src/examples.js`, `src/boot.js` | example setups, start |

Texts are written in both languages where they are used: `L('english', 'español')` in code, `{{english|español}}` in HTML. The hardware shapes and their names are the viewer's (`viewer/src/geo.js`, `i18n.js`).

## Light

*Options*, beside *Rays*, sets the tracing. It is saved with the setup.

| Option | What it does |
|---|---|
| Rays of each beam | 3 to 500. The number comes near: each pattern has its own steps. 8000 in all; fewer while a part moves |
| Pattern | rings (each ray stands for about the same area), even disc, grid, vertical or horizontal fan, cross, only the edge |
| Colour by | wavelength, point of the object, distance to the centre of the beam, source |
| Show | all the rays, those that reach a screen, or those that do not |
| Where the light goes | how much reaches each screen, and which parts stop the rest |

The virtual source and the LED of the OPM32 mount can be an **LED**, with its spectrum: a colour of the list, or *LED, another* with its peak and its width at half maximum. It is the same as [in the diagram](../diagram/README.md#leds), and a filter or a dichroic coating cuts it exactly.

The virtual source can also give white light (450, 550 and 650 nm, or the whole spectrum: 15 colours from 420 to 700 nm), be an object of 3 or 5 points (or a far one, by its angle), and fill the first lens it finds, through flat mirrors: then no ray is wasted. The panel of a screen shows

- the spot of each point of the object, with the Airy disc of the central beam when it is large enough to see;
- the size of the image and its magnification, or the focal length if the object is far;
- the RMS radius along the axis, for each colour or point: the best focus, the chromatic shift and the curvature of field.

*Keep in view*, in the panel of a screen or a camera, leaves its spot in a window of its own: it stays open, and follows, while other parts are selected, adjusted or dragged. One screen at a time. The drawing always fills the window, so read the size of the spot in its numbers.

The numbers count light, not rays: each ray weighs what it stands for. In a fan or a cross that is a length, so its RMS radius is not that of the full beam.

The light of all the rays adds up (`paint` in `src/scene.js`, `mixCol` for the dots of a spot): where the colours of a white source go together they look white, and where a lens, a grating or the X prism separates them each shows its own.

The **X prism (3LCD)** has two crossed dichroic coatings: with white light coming in, green goes on, and red (from 595 nm) and blue (up to 505 nm, both set in its panel) go out one to each side; the other way round it joins three sources in one beam. The **diffraction grating**, of transmission or reflection, sends order *m* to sin *a* = sin *i* + *m* λ *G*; its lines are vertical, so the colours open to the sides. How the light is shared among the orders is nominal: a real one depends on its profile. The transmission one also goes in a lens seat, as large as the lens; elsewhere its side is set in the panel (25 mm by default).

The filter of the **slot filter holder** is neutral or **dichroic**: LP (longpass), SP (shortpass) or BP (bandpass), with its edges in nm, and takes the colour it lets through. The rest ends at the filter or, with *Follow the light it reflects*, goes on from it: turn the holder 45° on a post and it separates two beams. [How to tell them apart](../diagram/README.md#filters), and why to measure them at the angle of use.

The **virtual screen** is a square, or the size of an APS-C sensor (23.5 × 15.6).

## The spectrometer

![The spectrometer of the examples](../docs/workshop_spectrometer.png)

One of the examples (*Setups*), drawn with only the rays that reach the sensor: slit of 0.05, EL-Nikkor 105 mm at f/8 as collimator, reflection grating of 600/mm and 17 × 17, EL-Nikkor 80 mm and an APS-C sensor. The arms are 40.24° apart, along (5, 2) and (3, −1) of the holes, so each has two posts on holes; 550 nm comes in at 30.24° and leaves at 10.00° on the other side of the normal, to the middle of the sensor. Traced:

| | |
|---|---|
| 400, 550, 700 nm | −7.41, 0, +7.29 mm: 20.5 nm per mm; the sensor sees up to 791 nm |
| Image of the slit | 0.053 mm = 1.1 nm at 550 nm, 0.03 at 400 and 700. The geometry gives 0.033; the rest are the aberrations of the two lenses, by their reconstructed formulas. No diffraction and no focusing error |
| Light that passes the 80 mm lens | with the collimator at f/8, 99 % at 550 nm, 55 % at 400 and 60 % at 700; at f/11, 100, 62 and 69 %. All of it falls on the grating |
| Other orders | order 0 does not reach the sensor. Order 2 does below 395 nm, where order 1 has twice its wavelength (390 nm on 780) |

Those are for the middle of the slit: from a point 3 mm above or below it, 60 % passes at 550 nm.

The source is a point 0.4 behind the slit, as a lamp focused there: its cone covers the slit and the lens. Move it past the slit and its light no longer goes through it. *Fill the first lens* does not go around the slit.

`src/rays.js` has the patterns (`beam`), the points of the object (`FIELD`) and the analysis (`spot`, `blur`, `airy`, `imaging`). `thumbs.mjs` checks them against a lens with known numbers.

## The lamp source

![The spectrometer in its case, without the lid, with its lamp source](../docs/workshop_lamp_source.png)

Another example, *Spectrometer with its lamp source*: the whole instrument, with the parts of its design notes ([case](../docs/design/spectrometer_case.md), [lamp source](../docs/design/lamp_carriage.md)). *Lid*, in the panel of the case, closes it:

![The same with the lid on](../docs/workshop_spectrometer_case.png)

- **Spectrometer case** (`parts/spectrometer_case.js`): stands on the table and takes a 50 mm cage in each arm; the post mounts inside it have no post. The lower rods of the slit arm come out 15 past its plate, for the joiner.
- **Grating mount**, with the grating: it turns by hand. At 10.5° 550 nm goes to the middle of the sensor.
- **Sony a6600** on a bayonet plate, with its sensor 50 from the plate, as measured. The shape of its focus adapter is not measured.
- **Lamp carriage**, with its lamp: white light from a point, or from the middle and the two ends of its filament, **to both sides**. *Turn 90°* puts it on the rods of one side, with the filament upright.
- **Concave mirror plate**: a spherical mirror, traced on its curve. It makes the image of the filament on itself when its centre is there. Its radius is **not measured**: set yours in the panel.
- **Collector plate**, with the owner's plano-convex lens, and **iris plate**. The thickness, the pin and the largest aperture of the iris are assumed.
- **Filter cradle**, with a filter of your size at 45° or in the station of "0°" (5°), or empty for the reference. With *Follow the light it reflects*, at 45° it goes up.
- **Cage rods**: *Upper rods* makes the two upper ones shorter, or takes them away.
- **Cage foot**: takes the lamp source to the height of the case, 44.4.

Both arms have the EL-Nikkor 105 mm: the Componar of the slit arm is not measured. Traced, 500 to 700 nm fall from 3.3 to −9.7 mm on the sensor, 0.065 mm per nm. The iris at 10 mm stops half of the light of the lamp and the plate of the collector 39 %.

## Real lenses

`parts/enlarger.js`, `parts/enlarger_metal.js` and `parts/latico.js` have lenses that copy real ones, in looks and in tracing. The numbers of the first two are in `../diagram/src/lenses.js`: a lens added there appears in the workshop and in the [diagram](../diagram/README.md#enlarger-lenses).

| Part | Where its numbers come from |
|---|---|
| EL-Nikkor 50 mm f/2.8N, 75 mm f/4N and 105 mm f/5.6N | Nikon's drawings, in the Red Book Nikkor ([50](https://redbook-jp.com/redbook-e/en/058n/k1.html), [75](https://redbook-jp.com/redbook-e/en/075n/j1.html), [105](https://redbook-jp.com/redbook-e/en/105n/n1.html)): barrel, thread, flange focal distance, and the glass. The front ring of the 75 is the one of the other two |
| EL-Nikkor with metal barrel: 50 mm f/2.8 and f/4, 63 mm f/3.5, 75 mm f/4, 80, 105 and 135 mm f/5.6 | Nikon's [leaflet 8230-01](https://www.savazzi.net/download/manuals/El-Nikkor-2.pdf): focal length, flange focal distance, principal points, pupils and length of the glass are dimensioned there; rings without a dimension are measured on it. The curves come from the same sections in the Red Book, larger. Three of its dimensions do not agree with the rest (entrance pupil of the 50 mm f/2.8 and the 63 mm, exit pupil of the 50 mm f/4) and are not used |
| Rodenstock Rodagon 135 mm f/5.6, modern and zebra | [Rodenstock's table](https://www.photocornucopia.com/archive/37/rodenstock_enlargering_lenses_manual_eng.pdf): flange focal distance 128, length 45.5, Ø50, 14.5 behind the flange. HH' −2.45 from a [list of scan lenses](https://www.sukhamburg.com/products/linescancamera/equipment/lenses/scan.html). Pupils taken at the principal points. The zebra has the same numbers and its rings from [a 1977 leaflet](https://www.photocornucopia.com/archive/80/Rodenstock_EL_1977.pdf), not to scale |
| Schneider Comparon 150 mm f/5.6 | [Schneider's leaflet of 1983](https://www.photocornucopia.com/archive/79/cpr.pdf): f 150.1, HH' 0.9, flange focal distance 143.1, Ø52 × 35.5. Pupils estimated. Its thread is M32.5×0.5: drawn with a ring to L39 that moves it 3 mm forward |
| Rodenstock Ysaron 210 mm f/4.5 | **estimated**: only [Ø79 × 77](https://kamerastore.com/en-us/products/rodenstock-210mm-f4-5-ysaron-enlarger) is published. Rings measured on photos; principal points and pupils scaled from other 4-element lenses (some 5 mm of error). It does not fit an L39 thread: it comes on a generic board with two posts |
| Durst Latico 85, 130, 200, 240 | the number is the [diameter of the glass](https://www.photrio.com/forum/threads/condenser-lenses-for-durst-138s.144079/), and agrees with [photos of a set](https://www.proantic.com/en/1857896-five-condenser-lenses-for-durst-enlargers.html), where the opening and the drawer are measured. Focal lengths **estimated** from the pairs in [Durst's table](https://www.trippingthroughthedark.com/files/durst138/Durst%20Laborator%20138%20Instructions.pdf) (`parts/latico.js` says how): set the measured one in the panel |
| Condenser Ø165 | pair of 6 1/2" plano-convex lenses, f 9" each, of a [US Army enlarger](https://armycommunications.tpub.com/SS0522/SS05220169.htm). Thickness from the curve, with a 5 mm edge |
| Condenser Ø114 | 4 1/2", f 6 1/2": a catalog size, not from a given enlarger |
| Condenser, own size | diameter and focal length of a condenser measured by hand |

Latico drawers work in pairs with the curves facing each other (turn one 180°). Durst's pairs, upper / lower: 240/240 for a 210 mm lens, 240/200 for 150, 240/130 for 105, 200/130 for 80, 130/85 for 50.

The frame and the posts of the condensers are generic: a Ø165 lens does not fit in any OptSys plate.

## Sony a6600

`parts/a6600.js` is the body of the camera as a detector: its APS-C sensor sees the spot like a virtual screen, and light gets to it only through the mount. The origin is the sensor, so its height on the bench is the height of the axis. It goes

- on the bench, on a Ø10 post in its tripod thread (a 1/4"-20 set screw), or on the top of a post;
- on the *QM42 to T2 male* adapter, with a T2 ring for Sony E of 37 mm: the sensor is 55 mm from the shoulder of the thread. *With post* also holds it from below.

| Number | From |
|---|---|
| 120 × 66.9 × 69.3, 59 from the grip to the back without the monitor, sensor 23.5 × 15.6 | [Sony's help guide](https://helpguide.sony.net/ilc/1940/v1/en/print.pdf) |
| Flange focal distances: E 18, T2 55, so a ring of 37 | [Bresser's T2 ring](https://www.astroshop.eu/system-camera/bresser-camera-adaptor-t2-ring-for-sony-e/p,93458) |
| Axis 30.5 over the base and 41.5 from the side of the connectors; tripod thread under the axis, 4.5 behind the sensor | **measured on [photos](https://www.photographyblog.com/reviews/sony_a6600_review)**, to 1 mm or so |

A lens on its own E mount is not in the workshop, nor is the turn of the camera where the thread of the ring stops.

## Limits

- Rays only: the Airy disc is a circle to compare with, diffraction is not traced. The Rodenstock and Schneider lenses have no aberrations and no dispersion; the EL-Nikkor do, by [formulas reconstructed](../diagram/README.md#formulas) from Nikon's drawings, and plain lenses and condensers too, as BK7.
- Collisions are not checked against bought items (lenses, condensers), except the Sony a6600.
- The meshes have fixed parameters: another value needs another variant in `cat`.
- Posts Ø10, post holders, objectives, the frame of the condensers, the plain enlarger lens, camera, laser, eyepiece, LED and beamsplitter cube are generic, not OptSys parts.
- The adjusters of the 90° mirror move the beam but not the drawn plate; the joint between a carriage and a crossed rail is drawn without screws.
