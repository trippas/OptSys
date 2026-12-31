# Diagram

A web page to draw optical setups in two dimensions, with exact distances: https://trippas.github.io/OptSys/diagram/

![A spectrometer in the diagram: the distances along the beam, and the light of each colour](../docs/diagram.png)

Start here when the distances matter more than the parts: sources, lenses, flat and curved mirrors, splitters, prisms, gratings, apertures, filters, diffusers, mixing rods, fibres, polarizers and screens, with their rays. Then take it to the [workshop](../workshop/README.md) to assemble it in 3D, or go the other way: the *Diagram* button of the workshop draws the setup that is on its bench. English and Spanish; diagrams are saved in the browser and move to another computer as text.

## Distances

They go **along the beam**, from each element to the next, also after a mirror or a splitter: 85 mm is 85 mm of light, not of table. Between lenses they are measured from principal plane to principal plane, so the formulas of thin lenses hold.

- Type them in *Along the beam*, in the panel, or click a dimension of the drawing. The table has each branch of a splitter or an order of a grating, the total from the source, and where the image is after each lens, with its size.
- **Carry what follows** (below the drawing): when an element moves or turns, all that the light meets after it goes along, and keeps its distances and angles. Turn a mirror and the whole arm turns with it. Without it, only that element moves. *Shift* while dragging does the opposite of what is set. What comes before never moves, so in an interferometer, where the light comes back through the splitter, each arm is adjusted by itself.
- Dragging goes in the steps chosen below the drawing (0.1, 1, 5 or 25 mm) counted along the beam; *Alt* is 0.1.
- A mirror also has *Turns the beam*: how much the light is deviated, instead of its own angle.
- *Move to focus* takes a screen or an aperture to the image.
- *Bench* draws the holes of an M6 bench, at 25 mm.

## Types of lens

![The types of lens, with parallel light: where each one takes the rays](../docs/diagram_types.png)

*Type*, in the panel of a lens, says what it is. It comes *ideal*: thin, with no aberrations. The others have their glass, and each ray goes through it surface by surface and colour by colour:

| Type | |
|---|---|
| **Plano-convex**, **biconvex**, **plano-concave**, **biconcave** | spherical, of BK7. A concave one is the same with its focal length negative: typing the sign changes it too |
| **Meniscus** | spherical, of BK7, the second radius 2.5 times the first. Positive or negative, by the sign of its focal length |
| **Aspheric** | flat at the back and a conic at the front, without spherical aberration for parallel light that comes in by the front. It still has the colours of BK7 |
| **Achromatic doublet** | BK7 and SF5, cemented: little colour and little spherical aberration, up to some f/4 |
| **Condenser** | two plano-convex ones of BK7 with their curves facing each other, 4 mm apart, as those of enlargers. The focal length is that of the pair |
| **Fresnel** | a sheet of acrylic (PMMA) of 2 mm. Each groove has the slope that takes parallel light to the focus, so it has no spherical aberration, however wide it is; it does have colours. The grooves go to the parallel light. The steps between them, that lose some light and draw rings, are not traced |

- The curves come from the focal length (exact, at 588 nm) and the diameter; the panel says radii, glass and thickness. They are of generic lenses, not of a catalogue: 3 mm at the edge, or 1.5 in the middle of a concave one.
- The **front**, the curved side, goes to where the light is more parallel. It is turned so when the type is chosen; *Turn 180°* (F) turns it around, to see how much worse it is.
- Distances go on being between principal planes, and changing type, focal length or diameter keeps the one to the element before. The panel also says how far the glass itself is from its neighbours.
- **Curved**, in the panel, makes any of them **cylindrical**, with its power in the plane of the diagram or across it. Across it, the lens is seen along its axis: the light goes through as through a window, and the panel says where the line it makes is.
- *Condenser*, *Fresnel lens* and *Cylindrical lens* are also in the palette:

![A condenser, a Fresnel lens and a cylindrical lens in both ways, with parallel white light](../docs/diagram_condensers.png)

- With a focal length too short for its diameter the curves do not exist: the panel says so and the lens is traced as an ideal one.

## Prisms

![The shapes of prism, with the way of the light inside](../docs/diagram_prisms.png)

*Prism*, in the palette, is a body of glass: each ray bends where it comes in, reflects inside and leaves, colour by colour. *Shape*, in its panel:

| Shape | |
|---|---|
| **Dispersive** | a triangle, of 60° or the angle you type: it opens the colours. It comes turned for the least deviation of yellow light; *Least deviation* does it for the colour of the beam, or for 550 nm if it is white |
| **90°** | the light comes in by a short face and turns 90°, or by the long one and goes back beside itself, also if the prism is a little turned |
| **Pentaprism** | turns 90° whatever its own angle is. Its two mirrors are coated: they reflect 96 % |
| **Dove** | the light goes on straight, with the image turned over. Its length comes from its height and its glass |
| **Rhomboid** | moves the beam aside without turning it |
| **Wedge** | turns it some degrees |
| **Block or plate** | a window, a slide or a thick block. Turned, it moves the beam aside |

- The **glass** is BK7, F2, SF5 or SF10. *To the other side* is the same prism the other way up.
- **Total reflection** is traced, not supposed: what gets to a face too straight goes out by it. In BK7 all the light is reflected from 41.2°, so a 90° prism starts to lose the light that comes 5.7° from its axis, to one side. The panel says at what angle it reflects and how much of the light is lost.
- **Distances** go to the face by which the light comes in, and start again from the one by which it leaves. The glass between them is told apart, in real millimetres, and the total has it.
- For the **image** the glass counts as less: a block of 30 mm of BK7 as 19.8 of air, so the focus goes 10.2 mm farther. The images of the table have it, and *Move to focus* too. With tilted faces (dispersive, Dove, wedge) that is for the plane of the diagram: across it the image is at another distance.
- The faces have no losses: the 4 % that each one without a coating reflects is not traced.

*Diagrams* → *Prism spectrometer* has one of SF10 between two doublets, to compare with the one with a grating.

## Curved mirrors

![Curved mirrors and a diffuser, each with its rays](../docs/diagram_mirrors.png)

*Curved mirror*, in the palette, or *Shape* in the panel of any mirror: **spherical** or **parabolic**, concave or convex. Each ray is reflected by the curve itself, so they have their aberrations, but no colour. The back stops the light.

- From the palette it comes turned 15°, so that the light goes back beside itself: the smaller the angle, the better the image.
- The curve comes from the **focal length**: a sphere has a radius twice as long. A convex one is the same with its focal length negative: typing the sign changes it too.
- **Distances** go to the surface. *Turns the beam* is the angle of the light, as in a flat one.
- **Tilted, a mirror has two focal lengths.** A sphere of focal length f with the light at an angle i from its axis focuses at f cos i in the plane of the diagram, and at f / cos i across it: a point becomes two short lines. The images of the table and *Move to focus* go by the first; the panel says both.
- **Off axis**, in a parabolic one, is the angle between the parallel beam and the one that goes to the focus, as in catalogues: 90° is the usual one. Its focal length is the reflected one, from the middle of the mirror to the focus; the panel also has that of the whole parabola. At its angle all the parallel light goes to one point, without astigmatism. It is put at it when the number is typed, and by *Put at its angle*: for parallel light, or the other way round if the light comes from near its focus. *To the other side* sends the beam there.
- With *Off axis* at 0 it is a parabola seen along its axis: perfect if the light goes back on itself, and with nearly as much coma as a sphere when it is turned to take the beam out.
- The width is along its face, as in a flat mirror. One too wide for its curve is drawn and traced as wide as it can be, and the panel says it.

### A lamp with its mirror

*Diagrams* → *Spectrometer with its lamp source*: a halogen lamp, a collector, the iris, a filter to measure, a lens that focuses into the slit, and the spectrometer of [`docs/design/spectrometer_case.md`](../docs/design/spectrometer_case.md), with its distances. The lamp shines to both sides, so it is **two sources in one place**: the light of the second one comes back from a sphere with its centre on the filament, and goes on through it as if it came from there. The radius of that mirror, 25, is assumed. Change the cut of the filter and see what is left on the sensor.

### Czerny-Turner

![The Czerny-Turner spectrometer of the examples, with the light of the first order](../docs/diagram_czerny.png)

*Diagrams* → *Czerny-Turner spectrometer*: a slit, two spheres of f 100, a grating of 600 lines/mm and a sensor of 23.5 mm, where 420 to 700 nm take 18 mm. The slit and the sensor are at f cos i from their mirrors. The first mirror folds the beam 24° and the second 28°: with the grating between them, the coma of one cancels that of the other, and each colour lands in less than 0.02 mm (in the plane of the diagram: across it the slit is a little out of focus, for the astigmatism). With 24° in both the points are twice as wide.

## Diffuser

*Diffuser*, in the palette, opens each ray in a cone, *to each side* as many degrees as you type, with the light even in it, and lets through its *Transmission*.

- Each ray comes out as five. After a second diffuser each of those is three, then two, then one, so that there are not too many; the light adds up the same.
- After it there is no image of the source: the light starts again there. The images of the table are those of the light on the diffuser, and say so.
- Real ones do not have an edge: the light falls little by little with the angle. Makers give the full width at half maximum: type half of it.

## Light of projectors

![The X prism of a 3LCD projector joining three LEDs; a mixing rod and two microlens arrays that light a screen evenly](../docs/diagram_projector.png)

*Diagrams* has these two.

**X prism (3LCD)**: a cube with two crossed dichroic coatings. Green goes through, and each of the other two goes out by one side: *up to* 505 nm and *from* 595 nm, or the cuts you type. The other way round it joins three sources in one beam. For a source of one colour only the way of that colour is followed; for an LED, those with more than a tenth of its light.

**Mixing rod**: the light is reflected in its sides again and again, and leaves evenly by its other end. It is a **bar of glass** (total reflection, without losses: in BK7 no light that comes in by its end gets out by its sides) or a **tube of mirrors** (96 % each time).

- The panel says how many times the light is reflected in it. With less than two it hardly mixes: it needs to be longer or thinner, or the light more open.
- After it the light starts again at its end, as after a diffuser: a lens makes the image of that end, and that is what lights evenly.

**Microlens array**: small ideal lenses side by side, one of them always in the middle. Two arrays, one focal length apart, and a lens after them are the other way of lighting evenly: each small lens of the first array lights the whole screen, at the focus of the lens, and they all add up there. The lit part is as wide as *each lens* × the focal length of the last one / that of the small ones: 3 × 100 / 30 = 10 mm in the example. With 31 rays, *Rays of each beam*, it is seen better.

## Optical fibre

![Light focused into a fibre, that leaves by its other end to a collimator](../docs/diagram_fiber.png)

One element with two ends: the entrance, that looks at the light, and the exit, that shines from another place. Drag each one, or type them; what follows goes with the exit, and what comes before does not move it.

- Light goes in if it falls on the **core** and inside the cone of its **numerical aperture**: 12.7° to each side for NA 0.22. The panel says how much of the light of the source goes in, and how much falls on the core but too tilted.
- It leaves from all the core and in all that cone, whatever the one it came in: it is what the collimator has to take. A real one that is short, straight and lit with a narrower cone gives a narrower one.
- After it there is no image of the source and no polarization. Distances start again at the exit; the total does not count the length of the fibre.
- It is for multimode fibres. In a single-mode one what matters is the size of the spot by diffraction, that is not here.

## Polarization

![A polarizing cube, a quarter-wave plate and a mirror, with the polarization of the light marked on the beam](../docs/diagram_polarization.png)

Each ray carries its polarization, and with one of these elements the diagram marks it on the beam: a **line** across it is in the plane of the diagram, a **dot** is vertical, and a **ring** is circular. Both the line and the dot are light without polarization or, with its angle beside, linear at that angle. The panel of each element says it in words, and that of a screen how much light is left.

| Element | |
|---|---|
| **Polarizer** | lets through what goes along its axis, with its *Transmission*: 85 % for a film, that is 42 % of light without polarization |
| **Waveplate** | λ/2 turns a linear polarization to the other side of its axis; λ/4, at 45°, makes it circular. *The same for every colour*, or made for one: for the others it gives more or less delay |
| **Polarizing cube** | lets through what is in the plane of the diagram and reflects what is vertical. It is a type of splitter, also as a plate |
| **Source** | without polarization, or linear, as many lasers |

- **Angles**: 0° is the plane of the diagram and 90° the vertical, counterclockwise as seen facing the light. Light that comes by the other side sees the axis at the opposite angle.
- Mirrors, splitters and dichroic coatings keep a polarization that is in the plane or vertical, and mirror one at an angle. The total reflection inside a prism delays the vertical part, as Fresnel's formulas say: linear light at 45° leaves a 90° prism elliptical.
- Everything is ideal: a crossed polarizer lets nothing through, and a real polarizing cube lets some light go by the wrong side. Gratings and dichroic filters treat the two polarizations differently (at 45° their edges are some nm apart), and that is not here.

*Diagrams* → *Polarizing cube and λ/4*: half of the light goes up, vertical. The rest goes through the plate, the mirror and the plate again, and comes back turned 90°, so the cube sends it down instead of to the source.

### Is that cube a polarizing one?

**Many cubes from LCD and LCoS projectors are.** Their 50 % is true only for light without polarization: for a laser it can be anything from 0 to 100 %, and two of them in a row do not give 25 %. To know which ones are, look through the cube at a white LCD monitor, whose light is polarized, and turn the cube around the line of sight. If it goes dark and bright again every 90°, it is a polarizing cube: choose *Reflects → The vertical polarization*. If it hardly changes, it is an ordinary one, *A part of the light*.

## LEDs

![Four LEDs joined in one beam by three dichroic filters, with the spectrum that arrives](../docs/diagram_led.png)

*LED*, in the palette or as the *Light* of any source, is a source with a spectrum instead of one wavelength: choose its colour from the list, or type the peak and the width at half maximum of its data sheet. In the panel of a screen, *Light that arrives* draws the spectrum of each LED with the part that gets there, and says how much of each one it is.

- The spectrum is a bell (Gaussian) around the peak. Real ones are a little lopsided, and those with phosphor more so.
- Its light is cut in nine bands, and also at each edge of the filters and splitters of the diagram: what a filter lets through is exact for that bell.
- The lime LED is that of the Zeiss Colibri, [567 nm and 100 wide](https://jain.engr.tamu.edu/wp-content/uploads/sites/187/2021/04/EN_product-info_Colibri-7_rel1-0.pdf). The others are **typical round numbers**, not from a data sheet: type those of yours.
- From the palette it is a point with a cone of 13° to each side, what a lens of f 25 turns into a beam of 12 mm. An LED gives light to almost all sides: the rest is not drawn, and the percentages are of the light in that cone, in the plane of the diagram. *Centre and edges* shows the size of its chip, 1 mm, which is what opens the beam after the collimator.

### A light source of several colours

*Diagrams* → *LED light source, 4 colours* is a source in the style of the Zeiss Colibri RGB-UV (630, 555, 475 and 385 nm), for fluorescence microscopy: red, green, blue and ultraviolet, each LED with its collimator. The red one goes straight on; each **longpass dichroic** at 45° lets what comes from behind go on, and turns the next LED, of a shorter wavelength, into the beam. The green is the lime LED with a 540–570 bandpass, as there (555/30). The last lens makes the images of the four chips in one place.

It is a use for dichroic filters from projectors: change the cuts to those of yours, measured **at 45°**, and the panel of the screen says what each LED loses. The order matters: from the end to the port, always from long to short wavelength. The cuts of the example (590, 505 and 425 nm) are made up, as the layout is: neither comes from Zeiss. Projector filters are made for visible light: check that one reflects at 385 nm before counting on it.

*Zeiss Colibri light source* is the lamp house itself, folded as in its drawings: 625, neutral white (540–580), 365 and 470 nm, with longpass dichroics of 600, 535 and 425 nm. Red goes straight on and the neutral white LED joins it at the 600; 365 and 470 join at the 425, and both turn into the beam at the 535. Then come the lens, the mirror and the **mixing tube** (*scrambler*), a [tube of mirrors](#light-of-projectors): the light bounces in it, and the four colours leave by the same opening, which the last lens takes to the port. The wavelengths and the order are those of the lamp; the focal lengths, the distances and the widths of the LEDs are not from Zeiss. The neutral white LED is drawn as the lime one, 567/100, behind a 540–580 bandpass.

The elements of both are 25 mm apart, for cages: taken to the workshop *with parts on posts*, the optics and the mounts have room but the bases of the posts do not. Take it *as a guide* and assemble the cages over it. The mixing tube of the Colibri has no OptSys part: it stays in the guide.

## Filters

*Type*, in the panel of a filter: **neutral**, the same for every colour, or one of the three of a **dichroic** filter, as those salvaged from LCD and 3LCD projectors. The drawing shows it in the colour it lets through.

| Type | Lets through | Looking through it at a white light |
|---|---|---|
| **LP**, longpass | from its cut up | yellow, orange or red, as the cut goes up |
| **SP**, shortpass | below its cut | blue or cyan |
| **BP**, bandpass | between *From* and *To* | the colour of its band: green, blue... |

LP and SP are in **wavelength**, as makers of filters write them; *low pass* and *high pass* in frequency are the other way round. *Transmission* is that of the colours it lets through.

A dichroic filter does not absorb the rest: it reflects it. With *Follow the light it reflects* the drawing has both beams, each with its distances, for a filter at 45°; without it, that light ends at the filter. A beam splitter that reflects the short or the long wavelengths is the same as an LP or an SP.

The edges are vertical, and they are the ones the filter has **at the angle where it is used**: when it is tilted they move to the blue, some tens of nm from 0 to 45°. The projector's mirrors were made for 45° and its trim filters for 0°, so measure each as it will be used.

## Enlarger lenses

*Enlarger lens*, or *Model* in the panel of any lens, puts a real one: the EL-Nikkor (N series and metal barrel), Rodagon, Comparon and Ysaron of the workshop, 14 in all. Each has

- its barrel, cut along the axis, in true size, with its glasses, the principal planes and the blades;
- its focal length, principal planes and pupils, with the aperture chosen in the panel. The rays that do not go through end at the blades, a glass or the barrel;
- a front and a thread: *Turn 180°* (F) turns it around. From the palette it comes with its front to the light;
- *Flange*, in the panel: how far it is from the elements before and after, to place its mount.

Changing the model keeps the distance to the element before it. In the ten EL-Nikkor each ray goes through the glass, surface by surface and colour by colour, so they have aberrations, dispersion and vignetting. The Rodenstock and the Schneider have no formula: they are ideal lenses with the principal planes and pupils of the real ones, and the path inside is only a drawing. Where the numbers come from, and which ones are estimated, is in the [README of the workshop](../workshop/README.md#real-lenses).

### Formulas

![The ten EL-Nikkor, cut along the axis](../docs/diagram_lenses.png)

Nikon did not publish the formulas of these lenses: no patent and no table with their radii and glasses was found. What there is are its sections, to scale and with dimensions, in the [Red Book Nikkor](https://redbook-jp.com/redbook-e/index.html). The ones here (`src/lenses.js`) are a **reconstruction** from them:

1. **From the drawing**: number of glasses and which are cemented, and radius, thickness and edge of each surface, by fitting a circle to each line. Error of some 1–2 % in the radii.
2. **Inferred**: the glasses. From the Schott catalogue, those that with those curves give the focal length, the front and back focus and the pupils of Nikon's dimensions, and an image corrected for colour and aberrations at the magnification the lens is made for (8× the 50 and 63 mm, 5× the rest). Radii and thicknesses were free to move about the error of the drawing, except two radii (below). Nikon's own glasses may be others with similar indices.

| EL-Nikkor | Glasses, from the front (`+` cemented) | Radii against the drawing |
|---|---|---|
| 50 mm f/2.8N | LAK7, SK14+LF5, SF1+LAK8, LAF7 | 3 % |
| 75 mm f/4N | LAK8, F5, LF5+BAF10 | 14 % in the third surface, the rest 5 % |
| 105 mm f/5.6N | SK11+KF9, FK5, LAK8, LF5+SSK8 | 4 % |
| 50 mm f/2.8 | FK5, LAK22+F5, LAK8, LLF1+LAK21 | 4 % |
| 50 mm f/4 | SK16, LF5, SSK8+LAK12 | 2 % |
| 63 mm f/3.5 | BK7, LAF7+SF4, LAK7, KF9+SK16 | 4 % |
| 75 mm f/4 | LAF2, SF8, SK4+LAK8 | 7 % |
| 80 mm f/5.6 | SK5+KF9, FK5, LAK8, KF9+PSK3 | 9 %, except **the fifth** (31 instead of 14.3) and the sixth (15 %) |
| 105 mm f/5.6 | SK5+KF9, SK5, K10, LLF1+SK2 | 9 % |
| 135 mm f/5.6 | SK11+KF9, FK5, PSK3, KF9+SK5 | 10 %, except **the sixth** (−53 instead of −35) |

(Almost flat surfaces are left out: there the drawing does not tell.) The focal length is exact, the front and back focus are within 0.2 mm of Nikon's and the pupils within 0.7: `test.mjs` checks them. The aberrations are of the right size and kind for each lens, not a measurement of it: do not use them to choose between two lenses.

In the 80 and the 135 mm one radius does not follow the drawing. With it, no set of glasses was found that gives the focal length and a corrected image. Left free, it goes to the value of the 105 mm f/5.6N, of the same design, at their size (30 and −56), and the glasses come out nearly the same: the line is probably badly drawn.

## Microscope

![A microscope of 160 mm: the specimen, a 10× objective, its image and an eyepiece](../docs/diagram_microscope.png)

*Objective*, *Microscope condenser*, *Eyepiece* and *Tube lens*, in the palette. *Type* and *Magnification*, in the panel, choose the lens.

| Objectives | |
|---|---|
| **160 mm**, achromatic | 4, 10, 20, 40, 60 and 100× (oil), shoulder 45 mm from the specimen, image 150 mm behind the shoulder |
| **160 mm**, phase contrast | 10 and 20× (Ph1), 40× (Ph2), 100× (Ph3, oil) |
| **Infinity**, achromatic and phase contrast | the same, for a tube lens of 200 mm |
| **Infinity**, long working distance | 5, 10, 20, 50 and 100×: numbers of the Mitutoyo M Plan Apo series (parfocal 95) |

- **Condensers**: Abbe 1.25 (oil) and 0.90 (dry), one of low NA (0.30), one of long working distance (0.55), and the annuli Ph1, Ph2 and Ph3 of phase contrast. *Aperture diaphragm* closes it.
- **Eyepieces**: Huygens, Ramsden, Kellner and Plössl, of 5, 10, 15 and 20×. They have their glass and each ray goes through it. The field focus is 10 mm inside the tube from the shoulder.
- They are drawn cut along their axis. The lenses inside an objective or a condenser only show how such a lens is built; the light does not go through each of them.
- Objectives and condensers are **ideal and aplanatic**: right up to their aperture, without aberrations. Other numbers than those of Mitutoyo are typical ones, not of a maker, and so are the barrels.
- With **oil**, the angles drawn on the side of the specimen are those in the oil.
- **Phase contrast**: the ring of the objective dims the light that crosses it in the back focal plane, and the annulus of the condenser lets only its light through (use many rays). The delay of the wave is not traced.
- An objective added after a point source takes it as its specimen. Changing it keeps the focus there.
- See *Microscope, 160 mm*, *Microscope, infinity corrected* and *Köhler illumination* in *Diagrams*. In the workshop these lenses stay in the guide.

## Instruments

*Diagrams* also has whole instruments. They show how each one works, with round numbers: they are not the design of a real model.

| Example | |
|---|---|
| **Condenser enlarger**, **reducer for photolithography** | the condenser makes the image of the lamp in the enlarger lens. Three point sources on the negative or the mask show its image: 6 times larger, or 5 times smaller with the lens turned around |
| **Microfilm reader** | the same with two mirrors on the way to a screen, at 12× |
| **Telescopes**: Keplerian, Galilean, Newtonian, Cassegrain | three stars, one on the axis: 20×, 4×, 12× and 32×. The primary of the Cassegrain is two off-axis pieces of one parabola, to leave its hole. In the two with mirrors the central ray is stopped by the small one, so the table of distances ends there |
| **Porro binoculars** | two 90° prisms used by their long face. In real ones the second is turned 90°, out of the plane, and so the image is upright |
| **Theodolite** | the telescope, focused by a negative lens, and the optical plummet with its prism, drawn apart |
| **Automatic level**, also tilted 1° | the second mirror is a pendulum, half a focal length before the reticle: tilted, the horizontal line of sight stays on the cross. Real compensators use prisms |

A source drawn on an aperture has no dimensions in the drawing: they are those of the aperture. The table has them.

## Export

*Export* gives an SVG in real millimetres (printed at 100 %, 1 mm is 1 mm) or a PNG, as it is seen: with or without rays, dimensions and bench.

## To the workshop and back

**From the workshop**, *Diagram* takes the optics of the setup: each source, lens, mirror, splitter, X prism, grating, aperture, filter and screen, in its place seen from above. Only what is in a horizontal plane: a beam that goes up or down is left out. Mounts, rods and posts are not drawn.

**To the workshop**, *To 3D* offers two ways:

| | |
|---|---|
| **As a guide** | the diagram drawn over the bench, at the height of the beam, and the parts that are there stay. Put a part near an element and *Take to the guide*, in its panel, moves its optics exactly there; on the rods of a cage it only slides, and the panel says how far it stays. The guide is saved with the setup; the *Guide* button hides it |
| **With parts on posts** | each element in an OptSys mount, on its own post. A post that is not over a hole gets a slotted base, turned to reach one. If one cannot, the whole diagram moves some millimetres on the bench. A list says what is not as in the diagram: a lens of the diameter of its plate, a cube instead of a plate splitter, an ideal lens instead of a meniscus, an aspheric, a doublet or a Fresnel, which the workshop does not have, a 50:50 cube instead of a polarizing one. A condenser, or a plano-convex lens of more than 100 mm, goes in the frame of the enlarger condensers, and the X prism on a kinematic platform. A concave sphere of the diameter of the mirror of the [lamp source](../workshop/README.md#the-lamp-source) goes in its plate. A prism, any other curved mirror, a cylindrical lens, a microlens array, a mixing rod, a fibre, a diffuser, a polarizer and a waveplate have no part yet: they stay in the guide, over the bench. The last three fit the slot filter holder, printed for their thickness. An LED goes in the OPM32 mount for LEDs of Ø25, and a filter in the slot holder whose filter is nearest in width. An enlarger lens goes as it is, on an OPM32 mount with L39 thread (the Ysaron, on its own board) |

What was in the other page is one *Undo* away.

## Limits

- The horizontal plane only, and ideal elements: the ideal lenses, the Rodenstock and the Schneider have no aberrations and no dispersion. Distances, images and *Move to focus* always go by the principal planes and focal length, for rays near the axis and yellow light (588 nm). A plain lens of the workshop traced as real comes with its shape, and the condensers as their plano-convex lenses.
- Geometry only: no diffraction, no interference.
- A cube splitter and the X prism are drawn as cubes, but their glass is not traced: one of 25 mm takes the focus 8.5 mm farther. Prisms that work out of the plane (roof prisms, corner cubes) are not here.
- Mounts, holders and bores do not stop light here, and do not collide. The workshop checks that.
- A dichroic splitter has no part of its own in the workshop: it goes in the guide, not among the parts. A dichroic filter does the same and has one, the [slot filter holder](../parts/filter_holders/README.md), on a post.

## Building it

It uses the dependencies of the viewer (`npm ci` in `viewer/`):

```
cd viewer
npm run diagram                         # builds and tests it; needs the workshop built
npm run serve                           # http://localhost:8123/diagram/

node ../diagram/build.mjs               # only the page: under a second
node ../diagram/test.mjs --optics       # only the optics, without a browser
node ../diagram/test.mjs drawing        # only the page; also `from` and `to`, the workshop
```

`test.mjs` checks the optics against known numbers (images, principal planes, prisms, curved mirrors, mixing rods, fibres, polarization, orders of a grating, distances after moving and turning), the page, that the examples of the workshop become diagrams with their distances, and that a diagram with folded beams, off the holes, gives parts in their exact places with every post on a hole. GitHub Actions runs it with the workshop.

| File | What it does |
|---|---|
| `src/leds.js` | the list of LEDs, and their spectrum cut in bands, also for the workshop |
| `src/lenses.js` | the real lenses: optics and barrels, that the workshop draws and traces too. The simple ones, from their type, focal length and diameter |
| `src/optics.js` | elements, rays, distances along the beam, images. No page: the workshop and the tests use it too |
| `src/draw.js` | the drawing, as SVG: the same on the screen and in the export |
| `src/ui.js`, `src/page.html` | dragging, panel, dialogs, examples |
| `../workshop/src/diagram.js` | the workshop's side: setup to diagram, guide, diagram to parts |

`x` and `y` of a diagram are the X and Z of the bench seen from above (`y` down); angles are in degrees, counterclockwise from +x, and the angle of an element is its axis. A turn in the workshop is that angle + 90.

A new element is a line in `TYPES` (`src/optics.js`), what it does to light in `meet`, its shape in `src/draw.js` and its fields in `src/ui.js`. A new kind of `opt` in the workshop needs its line in `opticsOf`.
