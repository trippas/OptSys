# OptSys

A family of parametric, 3D-printable optomechanical parts written in OpenSCAD, organized like a catalog (in the spirit of Thorlabs, Edmund Optics or Standa). Parts share interface standards (rod spacing, rod diameter, threads, posts, fasteners), so they fit together and, where possible, with commercial components.

## In the browser

Nothing to install; English and Spanish.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://trippas.github.io/OptSys/"><img src="docs/viewer.png" alt="Part viewer: exploded view of the kinematic platform with its hardware list" width="100%"></a><br>
      <b><a href="https://trippas.github.io/OptSys/">Part viewer</a></b><br>
      Every part assembled with its hardware: exploded view, section, parameters, hardware list and checks. It also opens the branches not merged yet and your own <code>.scad</code> files. <a href="viewer/README.md">How it works</a>.
    </td>
    <td width="50%" valign="top">
      <a href="https://trippas.github.io/OptSys/workshop/"><img src="docs/workshop.png" alt="Workshop: a spatial filter and a splitter assembled on the bench" width="100%"></a><br>
      <b><a href="https://trippas.github.io/OptSys/workshop/">Workshop</a></b><br>
      Assemble your own setups with the parts on an M6 bench: ray tracing through real enlarger lenses, gratings, filters and LEDs, collision checks and a bill of materials. <a href="workshop/README.md">How it works</a>.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://trippas.github.io/OptSys/diagram/"><img src="docs/diagram.png" alt="Diagram: a spectrometer with its distances and the light of each colour" width="100%"></a><br>
      <b><a href="https://trippas.github.io/OptSys/diagram/">Diagram</a></b><br>
      Draw an optical setup in 2D with exact distances along the beam, take it to the workshop as a guide or with parts, or make the diagram of a setup you have there. <a href="diagram/README.md">How it works</a>.
    </td>
    <td width="50%" valign="top">
      <a href="diagram/README.md#leds"><img src="docs/diagram_led.png" alt="Diagram: four LEDs joined in one beam by three dichroic filters" width="100%"></a><br>
      <b><a href="diagram/README.md#leds">LEDs and dichroic filters</a></b><br>
      LEDs with their spectrum, longpass, shortpass and bandpass filters: the example joins four colours in one beam and says how much of each one arrives.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="diagram/README.md#types-of-lens"><img src="docs/diagram_types.png" alt="Diagram: eight types of simple lens with parallel light" width="100%"></a><br>
      <b><a href="diagram/README.md#types-of-lens">Types of lens</a></b><br>
      Plano-convex, biconvex, concave, meniscus, aspheric or achromatic doublet: each ray goes through the glass, colour by colour.
    </td>
    <td width="50%" valign="top">
      <a href="diagram/README.md#enlarger-lenses"><img src="docs/diagram_lenses.png" alt="Diagram: the ten EL-Nikkor lenses cut along the axis" width="100%"></a><br>
      <b><a href="diagram/README.md#enlarger-lenses">Real enlarger lenses</a></b><br>
      Fourteen lenses with their barrel, principal planes, pupils and aperture; the ten EL-Nikkor are traced through a reconstruction of their glass.
    </td>
  </tr>
</table>

**[Illustrated catalogue, in Spanish](https://trippas.github.io/OptSys/catalogo/)** ([PDF](docs/catalog/catalogo.pdf)): exploded view, hardware, assembly and use of each part. How it is made: [`docs/catalog/`](docs/catalog/README.md).

## Spectrometer

A lens-and-grating spectrometer on two 50 mm cages, with enlarger lenses and a camera as the detector. The case, the grating mount and the large slit plate are printed (2026-12-31) and not reported on yet; its lamp source is **not printed yet**.

**[Spectrometer program](spectrometer/README.md)** (in Spanish, runs on your computer): calibrates the wavelength with a fluorescent or neon lamp and measures light sources and filters from the RAW photos of the camera. Tried only with simulated spectra.

<table>
  <tr>
    <td colspan="2" valign="top">
      <a href="workshop/README.md#the-spectrometer"><img src="docs/workshop_spectrometer.png" alt="A spectrometer assembled in the workshop, with the spectrum on the sensor" width="100%"></a><br>
      <b><a href="workshop/README.md#the-spectrometer">Spectrometer in the workshop</a></b><br>
      One of the example setups, on posts: slit, collimator, reflection grating, camera lens and APS-C sensor, with the rays that reach it.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="workshop/README.md#the-lamp-source"><img src="docs/workshop_lamp_source.png" alt="The spectrometer without its lid, with its lamp source and the camera" width="100%"></a><br>
      <b><a href="workshop/README.md#the-lamp-source">Spectrometer with its lamp source</a></b><br>
      The whole design in the workshop: lamp, collector, iris, filter, slit, grating and camera, with the light traced.
    </td>
    <td width="50%" valign="top">
      <a href="workshop/README.md#the-lamp-source"><img src="docs/workshop_spectrometer_case.png" alt="The same spectrometer with the lid on" width="100%"></a><br>
      <b><a href="workshop/README.md#the-lamp-source">The same, closed</a></b><br>
      The lid of the case can be put on and taken off.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/spectrometer/README.md"><img src="docs/spectrometer_case.png" alt="Spectrometer case: base with the two cages, lid coming down, lid from below" width="100%"></a><br>
      <b><a href="parts/spectrometer/README.md">Spectrometer case</a></b><br>
      Light-tight base and lid for the two arms, at 50° around the grating; its ends wrap the slit plate and the camera plate.
    </td>
    <td width="50%" valign="top">
      <a href="parts/spectrometer/grating_mount.md"><img src="docs/grating_mount.png" alt="Grating mount with the grating on it, and its printed disc and column" width="100%"></a><br>
      <b><a href="parts/spectrometer/grating_mount.md">Grating mount</a></b><br>
      Holds the grating by its stem on the seat of the case: turned by hand, locked by one screw.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/slit_cage_plate.md"><img src="docs/slit_cage_plate.png" alt="30 mm slit plate on ghost rods, slit open" width="100%"></a><br>
      <b><a href="parts/cage_plates/slit_cage_plate.md">Adjustable slit (30 mm)</a></b><br>
      Opens symmetrically from 0 to 1 mm with one knob, 0.2 mm per turn: jaws of cutter blade on printed flexures.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/slit_cage_plate_large.md"><img src="docs/slit_cage_plate_large_exploded.png" alt="50 mm slit plate with its cover off: jaws, wedge and flexure blades" width="100%"></a><br>
      <b><a href="parts/cage_plates/slit_cage_plate_large.md">Adjustable slit (50 / 60 mm)</a></b><br>
      The larger, finer version, 0.1 mm per turn: a wedge on the screw pushes both jaws apart.
    </td>
  </tr>
</table>

## Gallery

What is printed and tested is in the **Status** column of the [table](#parts) below.

### Cage plates

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/README.md"><img src="docs/cage_plate_standards.png" alt="Cage plates in four standards" width="100%"></a><br>
      <b><a href="parts/cage_plates/README.md">Cage plates in four standards</a></b><br>
      50, 60 (Thorlabs compatible), 70 and 100 mm, on Ø6 / Ø8 rods with V rod seats; a magnetic bellows recess on the 100 mm plate.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/README.md"><img src="docs/cage_plate_mounts.png" alt="Three ways to hold the optic" width="100%"></a><br>
      <b><a href="parts/cage_plates/README.md">Three ways to hold the optic</a></b><br>
      Lens + printed retaining ring, QM42 quick mount (lock screw) or BQ42 bayonet (push and turn, TPU spring ring).
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <a href="parts/cage_plates/README.md"><img src="docs/lens_cage_plate_rods.png" alt="Rod mounts of the cage plates: compliant, through and mixed" width="100%"></a><br>
      <b><a href="parts/cage_plates/README.md">Three ways to hold the rods</a></b><br>
      Compliant clamps that snap onto the rods, closed seats with flush set screws, or two of each: with the upper rods out, a section goes on and off the cage from above.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/README.md"><img src="docs/lens_cage_plate_section.png" alt="Lens simulation and section view" width="100%"></a><br>
      <b><a href="parts/cage_plates/README.md">Lens simulation and section view</a></b><br>
      Set the lens diameter, edge and center thickness: the seat, thread and ring follow, and the section shows the fit before printing.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/lens_cage_plate_small.md"><img src="docs/lens_cage_plate_small.png" alt="Small lens cage plates" width="100%"></a><br>
      <b><a href="parts/cage_plates/lens_cage_plate_small.md">Small lens plates (16 / 30 mm)</a></b><br>
      Thorlabs-compatible rods, 1 in and 1/2 in lenses with a printed ring; flush M3 set screws push the rods into V seats.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/xy_cage_plate.md"><img src="docs/xy_cage_plate.png" alt="30 mm XY centering plate" width="100%"></a><br>
      <b><a href="parts/cage_plates/xy_cage_plate.md">XY centering plate (30 mm)</a></b><br>
      The center moves ±1 mm: a round carrier pushed by a spring plunger against two M4 adjusters, as a microscope condenser.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/xy_cage_plate.md"><img src="docs/xy_cage_plate_section.png" alt="XY plate section through an adjuster" width="100%"></a><br>
      <b><a href="parts/cage_plates/xy_cage_plate.md">Half V on a lip</a></b><br>
      Steel balls in printed pushers press a cone on the carrier rim, which holds it on a flat lip: two printed parts and three pushers.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/iris_cage_plate.md"><img src="docs/iris_cage_plate.png" alt="30 mm iris cage plate, leaves half closed" width="100%"></a><br>
      <b><a href="parts/cage_plates/iris_cage_plate.md">Iris diaphragm (30 mm)</a></b><br>
      Ø18 to Ø1.5 with ten printed leaves, set by a lever on the top edge with stops at both ends.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/iris_cage_plate.md"><img src="docs/iris_cage_plate_exploded.png" alt="Iris exploded: plate, rotor, stator, leaves, ring" width="100%"></a><br>
      <b><a href="parts/cage_plates/iris_cage_plate.md">Pins going back</a></b><br>
      Each leaf pivots in the stator and is driven by a rotor slot behind it; the ring clamps only the stator.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/focus_cage_plate.md"><img src="docs/focus_cage_plate.png" alt="30 mm focus plate on ghost rods, with its differential screw" width="100%"></a><br>
      <b><a href="parts/cage_plates/focus_cage_plate.md">Focus plate (30 mm)</a></b><br>
      An RMS thread moving ±1 mm along the axis, for the objective of a spatial filter: differential screw, 0.3 mm per turn.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/alignment_target.md"><img src="docs/alignment_target.png" alt="Alignment target hanging on the two upper rods of a 30 mm cage" width="100%"></a><br>
      <b><a href="parts/cage_plates/alignment_target.md">Alignment target (30 mm)</a></b><br>
      Snaps onto two rods of an assembled cage: Ø1 hole on the axis, white crosshair and rings inlaid in a black body.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/cage_adapter_plate.md"><img src="docs/cage_adapter_plate.png" alt="Cage adapter plate joining a 30 mm and a 60 mm cage" width="100%"></a><br>
      <b><a href="parts/cage_plates/cage_adapter_plate.md">Cage adapter plate</a></b><br>
      Joins two cages of different standards on one axis: an X-shaped plate, each arm carrying one rod of each cage.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/cage_baffle.md"><img src="docs/cage_baffle.png" alt="Two baffles on a 50 mm cage, one coming down onto the rods" width="100%"></a><br>
      <b><a href="parts/cage_plates/cage_baffle.md">Cage baffle</a></b><br>
      Drops into an assembled cage of 30 to 70 mm: snaps onto two rods, opening with a sharp edge.
    </td>
  </tr>
</table>

### Cages: cubes, mounts and covers

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_cubes/README.md"><img src="docs/cage_cube.png" alt="30 mm cage cube with rods, QM30 ports and the beams" width="100%"></a><br>
      <b><a href="parts/cage_cubes/README.md">Cage cube (30 mm)</a></b><br>
      Six-face cube for beam splitting and folding: QM30 ports on the four cage faces, a QM39 receptor top and bottom for inserts; four identical pieces, butt-jointed with screws.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_cubes/cage_cube_insert_rotary.md"><img src="docs/cage_cube_insert_rotary.png" alt="Rotary insert in the top of the cage cube" width="100%"></a><br>
      <b><a href="parts/cage_cubes/cage_cube_insert_rotary.md">Rotary insert for the cube</a></b><br>
      Turns in the top opening of the cube and locks; its carrier holds a round coverslip as a plate beamsplitter.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_mounts/README.md"><img src="docs/cage_post_mount.png" alt="Cage post mount" width="100%"></a><br>
      <b><a href="parts/cage_mounts/README.md">Cage post mount</a></b><br>
      Snaps onto the two lower rods anywhere along an assembled cage; two pull screws close the seats, one screw goes into the post.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_mounts/cage_bridge.md"><img src="docs/cage_bridge.png" alt="Cage bridge between two cages" width="100%"></a><br>
      <b><a href="parts/cage_mounts/cage_bridge.md">Cage bridge</a></b><br>
      Joins two cages side by side with parallel axes: a rigid bar that snaps onto two rods of each one, no hardware.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/cage_covers/README.md"><img src="docs/cage_cover.png" alt="Cage cover: a card lid coming down onto a cage" width="100%"></a><br>
      <b><a href="parts/cage_covers/README.md">Cage cover</a></b><br>
      Closes a cage with black card: each lid is one card bent in a U between two small printed frames that snap onto the rods.
    </td>
    <td width="50%" valign="top">
      <a href="parts/filter_holders/README.md"><img src="docs/filter_holder_slot.png" alt="Slot filter holder on two rods with a filter" width="100%"></a><br>
      <b><a href="parts/filter_holders/README.md">Slot filter holder</a></b><br>
      Holds a dichroic filter by its lower edge, between the two lower rods of the cage.
    </td>
  </tr>
</table>

### Mirror mounts and stages

<table>
  <tr>
    <td colspan="2" valign="top">
      <a href="parts/mirror_mounts/mirror_mount_kinematic.md"><img src="docs/mirror_mount_kinematic_family.png" alt="Compact kinematic mount: round optic, flat mirror and L plate with a beamsplitter, on posts" width="100%"></a><br>
      <b><a href="parts/mirror_mounts/mirror_mount_kinematic.md">Compact kinematic mount</a></b><br>
      Tip/tilt on a post with three plates: a round optic held by a set screw, a flat face for a cut mirror, or an L plate like the body for a beamsplitter. Two M3 adjusters with printed thumbscrews, each held by two captive nuts.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/mirror_mounts/README.md"><img src="docs/mirror_mount_cages.png" alt="Right-angle kinematic mirror mount in a 30 mm cage" width="100%"></a><br>
      <b><a href="parts/mirror_mounts/README.md">Right-angle kinematic mirror mount</a></b><br>
      90° fold for the 30 mm cage: cut first-surface mirror on a tip/tilt plate with steel balls, two adjusters against a pivot, springs on pins.
    </td>
    <td width="50%" valign="top">
      <a href="parts/mirror_mounts/mirror_mount_kinematic.md"><img src="docs/mirror_mount_kinematic_kelvin.png" alt="Kelvin seats on the back of the kinematic plate" width="100%"></a><br>
      <b><a href="parts/mirror_mounts/mirror_mount_kinematic.md">Kelvin seats</a></b><br>
      Back of the plate: a cone, a groove of two steel rods slid in from the edge (shown half way) and a glass flat, against balls held in cones in the screw tips.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/stages/kinematic_platform.md"><img src="docs/kinematic_platform.png" alt="Kinematic platform on a post" width="100%"></a><br>
      <b><a href="parts/stages/kinematic_platform.md">Kinematic platform</a></b><br>
      Tip/tilt platform on a post to level what is screwed on it: M6 and M4 captive nuts on top, two adjusters from below.
    </td>
    <td width="50%" valign="top">
      <a href="parts/stages/README.md"><img src="docs/rotation_stage.png" alt="Rotation stage with its scale in white" width="100%"></a><br>
      <b><a href="parts/stages/README.md">Rotation stage</a></b><br>
      For a prism or a grating: 360° by hand, then locked and ±5° fine with a screw. Scale inlaid in a second colour.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/clamps/bs_clamp.md"><img src="docs/bs_clamp.png" alt="BS clamp pressing a cube on the kinematic platform" width="100%"></a><br>
      <b><a href="parts/clamps/bs_clamp.md">BS clamp</a></b><br>
      An arm on a post that presses a beamsplitter cube on the kinematic platform, with a swivelling pad.
    </td>
    <td width="50%" valign="top">
      <a href="parts/clamps/README.md"><img src="docs/cross_clamp.png" alt="Cross clamp holding two crossed rods" width="100%"></a><br>
      <b><a href="parts/clamps/README.md">Cross clamp</a></b><br>
      Two rods or posts crossed at 90°, of different diameters: two split clamps joined by a half lap.
    </td>
  </tr>
</table>

### Quick mounts and single rod

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/quick_mount/README.md"><img src="docs/qm_adapters.png" alt="Quick-mount lens and tube adapters" width="100%"></a><br>
      <b><a href="parts/quick_mount/README.md">Quick-mount lens and tube adapters</a></b><br>
      One adapter per lens or tube, swapped in seconds: L39 enlarger lenses, RMS objectives, M42 bellows on QM42 or the BQ42 bayonet (TPU spring ring), and QM30 adapters for M30 tubes or a tube sleeve.
    </td>
    <td width="50%" valign="top">
      <a href="parts/cage_plates/README.md"><img src="docs/bayonet_both_faces.png" alt="60 mm bayonet plate cut in half with an adapter on each face" width="100%"></a><br>
      <b><a href="parts/cage_plates/README.md">Bayonet on both faces</a></b><br>
      A cage plate without recesses takes a BQ42 adapter on each side.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/quick_mount/README.md"><img src="docs/qm_adapter_m32_5.png" alt="M32.5 x 0.5 female thread on the BQ42 bayonet adapter" width="100%"></a><br>
      <b><a href="parts/quick_mount/README.md">M32.5 × 0.5 adapter</a></b><br>
      For enlarger lenses whose L39 ring unscrews, as the metal EL-Nikkor 80 and 105 mm, on the BQ42 bayonet.
    </td>
    <td width="50%" valign="top">
      <a href="parts/quick_mount/README.md"><img src="docs/qm_adapter_cmount.png" alt="C-mount male thread on the BQ42 bayonet adapter" width="100%"></a><br>
      <b><a href="parts/quick_mount/README.md">C-mount adapter</a></b><br>
      A C-mount camera on the BQ42 bayonet, with a knurled grip.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/opm32/README.md"><img src="docs/opm32_mount.png" alt="OPM32 single-rod mounts" width="100%"></a><br>
      <b><a href="parts/opm32/README.md">OPM32 single-rod mounts</a></b><br>
      Optics on one Ø6 rod: eyepiece and LED bores, RMS and L39 threads, QM42 receptor, or a lens with its retaining ring.
    </td>
    <td width="50%" valign="top">
      <a href="parts/opm32/README.md"><img src="docs/opm32_section_3d.png" alt="Centered lens seat" width="100%"></a><br>
      <b><a href="parts/opm32/README.md">Centered lens seat</a></b><br>
      The lens is centered by a close bore on a flat ledge; the ring only pushes it. Knob and post nuts are captive.
    </td>
  </tr>
</table>

### Bench, storage and tests

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/screens/README.md"><img src="docs/screen_holder.png" alt="Screen holder on a post" width="100%"></a><br>
      <b><a href="parts/screens/README.md">Screen holder</a></b><br>
      Holds your own flat card on a post: pressed into a slot by two crush ribs against a flat reference wall, one M4 screw into the post.
    </td>
    <td width="50%" valign="top">
      <a href="parts/accessories/README.md"><img src="docs/v_clamp.png" alt="V clamp holding a tube on a post" width="100%"></a><br>
      <b><a href="parts/accessories/README.md">V clamp</a></b><br>
      A laser pointer, diode module or tube on a post; one print covers a range of diameters.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/accessories/README.md"><img src="docs/post_collar.png" alt="Post collar" width="100%"></a><br>
      <b><a href="parts/accessories/README.md">Post collar</a></b><br>
      Clamped on a post, it rests on the post holder: the post goes back in at the same height.
    </td>
    <td width="50%" valign="top">
      <a href="parts/accessories/README.md"><img src="docs/cable_clip.png" alt="Cable clip on a post" width="100%"></a><br>
      <b><a href="parts/accessories/README.md">Cable clip</a></b><br>
      Snaps onto a rod or a post and holds up to six cables.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/thumbscrews/README.md"><img src="docs/thumbscrew.png" alt="Thumbscrew knurls" width="100%"></a><br>
      <b><a href="parts/thumbscrews/README.md">Thumbscrews</a></b><br>
      Knurled knob on a stock M2 to M6 screw (held by a nut, or pressed onto a cap screw head), or a thumb nut: straight, diamond, grooves, lobes or smooth.
    </td>
    <td width="50%" valign="top">
      <a href="parts/thumbscrews/README.md"><img src="docs/thumbscrew_section.png" alt="Thumbscrew section" width="100%"></a><br>
      <b><a href="parts/thumbscrews/README.md">Cap screw held by a nut</a></b><br>
      The round head sits flush in the outer face; a nut in the shank face clamps the web, holds the screw and turns it.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/storage/README.md"><img src="docs/optics_organizer.png" alt="Optics organizer: Gridfinity bins for posts, rods, post holders and screws" width="100%"></a><br>
      <b><a href="parts/storage/README.md">Optics organizer</a></b><br>
      Gridfinity bins that keep posts, rods and post holders standing in blind holes, cage plates in slots, and screws in compartments with a scoop; the size of the bin sets how many fit.
    </td>
    <td width="50%" valign="top">
      <a href="parts/storage/README.md"><img src="docs/optics_organizer_plates.png" alt="A bin with cage plates standing in its slots" width="100%"></a><br>
      <b><a href="parts/storage/README.md">Slots for cage plates</a></b><br>
      The same bins with the plates on edge, one behind the other.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="parts/rails/README.md"><img src="docs/rail_carriage.png" alt="Rail carriages" width="100%"></a><br>
      <b><a href="parts/rails/README.md">Rail carriages</a></b><br>
      Rack-and-pinion carriages on 2020 V-slot, XY (stackable) and Z.
    </td>
    <td width="50%" valign="top">
      <a href="parts/test_coupons/README.md"><img src="docs/test_coupons.png" alt="Test coupons" width="100%"></a><br>
      <b><a href="parts/test_coupons/README.md">Test coupons</a></b><br>
      Quick prints to tune rod seats, lens threads and the bayonet to your printer before printing real parts.
    </td>
  </tr>
</table>

The images of the parts are rendered from the `.scad` files in this repository; the ones of the viewer, the workshop and the diagram are taken from those pages.

## Parts

**Status** is the result of the owner's print tests: *Works*, *Printed, to improve*, *On hold*, *Not printed yet*, or *Not recorded* (printed or not, no result written down yet). The design note of each part (`docs/design/`) has the details and the date.

This table is the **only place that says whether a part is printed**. Details of each part are in the README of its folder, print results in its design note, and what to print next in [`PRINT_QUEUE.md`](PRINT_QUEUE.md).

| Part | Status | Folder | Standards | Description |
|---|---|---|---|---|
| Lens cage plate | Works (60 mm QM receptor, 2026-12); newer options not printed | [`parts/cage_plates`](parts/cage_plates/README.md) | OptSys 50, 60 mm, OptSys 70, OptSys 100 | Lens mount for 50 to 100 mm cages: thread, QM or bayonet receptor, V rod seats, optional bellows and post mount |
| QM lens adapter | Works (M39, 60 mm); BQ42 45° flange not printed | [`parts/quick_mount`](parts/quick_mount/README.md) | QM42, QM42L, BQ42, QM30 | Quick-change adapters for enlarger lenses, objectives and cameras |
| OPM32 optic mount | Not printed yet | [`parts/opm32`](parts/opm32/README.md) | OPM32 (Ø6 single rod), L39, M39x1, RMS, M42x1, QM42, BQ42 | Single-rod optic mount (Newport A-Line style) |
| Small lens cage plate | Works (30 mm, 2026-12-15) | [`parts/cage_plates`](parts/cage_plates/lens_cage_plate_small.md) | 16 mm, 30 mm | Lens plate for the 16 / 30 mm standards, with snap-in rod and cylinder variants |
| Cage post mount | Works (30 mm, 2026-12-15) | [`parts/cage_mounts`](parts/cage_mounts/README.md) | 16 mm, 30 mm, OptSys 50, 60 mm, OptSys 70, OptSys 100 | Holds an assembled cage on a post by its two lower rods |
| Cage cover | Not printed yet | [`parts/cage_covers`](parts/cage_covers/README.md) | 16 mm, 30 mm, OptSys 50, 60 mm, OptSys 70, OptSys 100 | Black card lids that snap onto the rods, between two plates |
| Cage bridge | Works (30 + 30 mm, 2026-12-20) | [`parts/cage_mounts`](parts/cage_mounts/cage_bridge.md) | any two of 16 mm, 30 mm, OptSys 50, 60 mm, OptSys 70, OptSys 100 | Joins two cages side by side, any two standards |
| Cage foot | Not printed yet | [`parts/cage_mounts`](parts/cage_mounts/README.md#cage-foot) | OptSys 50 | Goes under a cage post mount: the cage stands on the table, at the height of the spectrometer |
| Cage joiner | Not printed yet | [`parts/cage_mounts`](parts/cage_mounts/README.md#cage-joiner) | 16 mm, 30 mm, OptSys 50, 60 mm, OptSys 70, OptSys 100 | Joins two cages end to end by their lower rods |
| Spectrometer case | Not recorded (printed, 2026-12-31) | [`parts/spectrometer`](parts/spectrometer/README.md) | OptSys 50 | Light-tight case for a slit arm and a camera arm around a reflection grating |
| Filter cradle | Not printed yet | [`parts/spectrometer`](parts/spectrometer/README.md#filter-cradle) | OptSys 50 | Rests filters at 0 and 45 deg in the beam, to measure them |
| Lamp carriage | Not printed yet | [`parts/light_source`](parts/light_source/README.md) | OptSys 50 | Halogen lamp socket clamped to the lower rods of a cage |
| Grating mount | Not recorded (printed, 2026-12-31) | [`parts/spectrometer`](parts/spectrometer/grating_mount.md) | spectrometer case | Holds the grating on the seat of the spectrometer case |
| Slot filter holder | Not printed yet | [`parts/filter_holders`](parts/filter_holders/README.md) | 30 mm, OptSys 50, 60 mm, OptSys 70, OptSys 100 | Holds a flat dichroic filter between the lower rods |
| Cross clamp | Not printed yet | [`parts/clamps`](parts/clamps/README.md) | rods Ø4 / Ø6 / Ø8, posts Ø10 / Ø12.7 | Holds two rods or posts crossed at 90° |
| BS clamp | Not printed yet | [`parts/clamps`](parts/clamps/bs_clamp.md) | posts Ø10 / Ø12.7, rods Ø4 / Ø6 / Ø8 | Presses a beamsplitter cube on the kinematic platform from a post |
| Right-angle kinematic mirror mount | Not printed yet | [`parts/mirror_mounts`](parts/mirror_mounts/README.md) | 30 mm | 90° kinematic fold mirror for the cage |
| Compact kinematic mount | Works (2026-12-15) | [`parts/mirror_mounts`](parts/mirror_mounts/mirror_mount_kinematic.md) | post (M4), any optic Ø | Small tip/tilt mount on a post |
| Cage cube | Works (2026-12-18) | [`parts/cage_cubes`](parts/cage_cubes/README.md) | 30 mm, QM30 | Six-face cage cube printed as four identical pieces |
| Cage cube rotary insert | Works, on hold (2026-12-15); v2 carrier not printed | [`parts/cage_cubes`](parts/cage_cubes/cage_cube_insert_rotary.md) | 30 mm, QM39 | Rotating insert for the cube, with a coverslip beamsplitter |
| XY centering cage plate | Works (2026-12-15) | [`parts/cage_plates`](parts/cage_plates/xy_cage_plate.md) | 30 mm | Centers an optic ±1 mm on the axis |
| Focus cage plate | Not printed yet | [`parts/cage_plates`](parts/cage_plates/focus_cage_plate.md) | 30 mm, RMS | Fine focus of an RMS objective along the axis |
| Iris diaphragm cage plate | Not printed yet | [`parts/cage_plates`](parts/cage_plates/iris_cage_plate.md) | 30 mm | Adjustable iris, Ø18 to Ø1.5 |
| Slit cage plate | Printed, to improve (2026-12-27) | [`parts/cage_plates`](parts/cage_plates/slit_cage_plate.md) | 30 mm | Adjustable slit, 0 to 1 mm, on flexures |
| Slit cage plate, large | Not recorded (printed, 2026-12-31) | [`parts/cage_plates`](parts/cage_plates/slit_cage_plate_large.md) | OptSys 50, 60 mm | The adjustable slit for 50 / 60 mm cages |
| Alignment target | Works (2026-12-18) | [`parts/cage_plates`](parts/cage_plates/alignment_target.md) | 30 mm | Drop-in beam target for a cage |
| Cage baffle | Not recorded (printed, 2026-12-31) | [`parts/cage_plates`](parts/cage_plates/cage_baffle.md) | 30 mm, OptSys 50, 60 mm, OptSys 70 | Drop-in light baffle for a cage |
| Cage adapter plate | Works (2026-12-18) | [`parts/cage_plates`](parts/cage_plates/cage_adapter_plate.md) | any two of 16, 30, 50, 60, 70, 100 mm | Joins two cages of different standards on one axis |
| Screen holder | Works (2026-12-18) | [`parts/screens`](parts/screens/README.md) | post (M4) | Holds a viewing screen card on a post |
| Kinematic platform | Not printed yet (M4 nut coupon works) | [`parts/stages`](parts/stages/kinematic_platform.md) | post (M4), M6 + 3 × M4 on top | Tip/tilt platform on a post, to level what is on top |
| Rotation stage | Works (2026-12-14) | [`parts/stages`](parts/stages/README.md) | breadboard M6, post (M6) | Manual rotation stage with fine adjustment |
| Post collar | Works (2026-12-21) | [`parts/accessories`](parts/accessories/README.md) | posts Ø10, Ø12.7, any Ø | Height stop ring for a post |
| Cable clip | Not printed yet | [`parts/accessories`](parts/accessories/README.md) | rods Ø4, Ø6, posts | Holds cables on a rod or post |
| V clamp | Not printed yet | [`parts/accessories`](parts/accessories/README.md) | post (M4), cylinders Ø10 … Ø20 (any range about 1 : 2) | Holds a cylinder (laser pointer, tube) on a post |
| Thumbscrew | Works (2026-12-15) | [`parts/thumbscrews`](parts/thumbscrews/README.md) | M2 … M6 | Knurled knobs for stock screws and nuts |
| Rail carriage | Not printed yet (the owner's original design works) | [`parts/rails`](parts/rails/README.md) | 2020 V-slot | Rack-and-pinion carriage for 2020 V-slot |
| Optics organizer | Works (2026-12-15); `plates` not printed | [`parts/storage`](parts/storage/README.md) | Gridfinity (42 mm grid) | Gridfinity bins for posts, rods, plates and screws |
| Test coupons | Used for the fits in `CLAUDE.md` | [`parts/test_coupons`](parts/test_coupons/README.md) | Ø6 / Ø8 rods, lens threads, QM42 | Fit tests: rods, threads, bayonet, iris |

## Interface standards

Defined once in [`lib/standards.scad`](lib/standards.scad) and used by every part.

| Cage system | Rod spacing | Rods | Series thread | Typical plate |
|---|---|---|---|---|
| `16mm` | 16 mm | Ø4 | SM05 (0.535"-40) | 25 mm |
| `30mm` | 30 mm | Ø6 | SM1 (1.035"-40) | 41 mm |
| `50mm` (OptSys) | 50 mm | Ø6 | QM42L quick mount (BQ42 with closed rod seats) | 63 mm |
| `60mm` | 60 mm | Ø6 | SM2 (2.035"-40) | 71.1 mm |
| `70mm` (OptSys) | 70 mm | Ø6 | QM42 / BQ42 quick mounts | 83 mm |
| `100mm` (OptSys) | 85 mm | Ø8 | M64×1.5 | 100 mm |

The 16/30/60 mm rows match the Thorlabs cage standards. Extrusions (`OPTSYS_EXTRUSIONS`, currently `2020V` = 2020 V-slot) and ball bearings (`OPTSYS_BEARINGS`, MR84ZZ to 608ZZ) are defined there too. Metric posts are Ø12.7 mm with M4 on top and M6 at the bottom; post diameters a part can grip (`OPTSYS_POSTS`, `post_d()`) are the owner's Ø10 posts and the metric Ø12.7; metric breadboards use M6 holes on a 25 mm grid. Storage bins follow the open Gridfinity standard (42 mm grid, 7 mm height units; `gridfinity_*`).

Note: the SM thread series are 40 TPI (0.635 mm pitch), at the limit of FDM printing. OptSys parts use coarser threads (1.5 mm pitch) for their own interfaces; test before relying on printed SM threads with commercial lens tubes.

## Repository layout

```
lib/                     shared code, no output of its own
  optsys.scad            entry point: use <../../lib/optsys.scad>
  standards.scad         cage, single-rod mount, thread, post, extrusion and Gridfinity standards
  hardware.scad          metric nuts / clearance holes, cap screw heads, captive nut slots, bearings,
                         steel balls, adjuster screws, stock screw lengths
  geometry.scad          2D/3D helpers (sectors, closing, mirror4, chamfered boxes, wall
                         distances between prisms, ...)
  chamfers.scad          chamfered extrusions, drafted pockets
  threads.scad           printable internal/external threads
  lens_seat.scad         lens seat with retaining-ring thread, retaining ring
  multimaterial.scad     dovetails for rigid + TPU parts (not used at the moment)
  gears.scad             involute spur gears and racks
  extrusions.scad        slotted profile outlines (ghost previews)
  annotations.scad       preview-only dimension lines and notes (use with %)
  gridfinity.scad        Gridfinity bin base (feet, magnet holes), rounded rectangles
  rod_seats.scad         V rod seats (no-play plate-to-rod contact), open and closed,
                         a seat locked by a set screw in a captive nut, the snap seat,
                         and the split seat clamp of the cage post mount
  post_mount.scad        post mount: captive M4 nut, stud hole and set screw length
  kinematics.scad        kinematic mounts: ball cones, adjuster resolution, knurled knob
  knobs.scad             knurled knob rims (straight, diamond, grooves, lobes), bridging
                         layers over a pocket printed on the bed
  quickmount.scad        QM quick mount: adapter spigot/flange, receptor cutter
  bayonet.scad           BQ bayonet quick mount: adapter lugs, receptor cutter, TPU spring ring
  optic_holder.scad      cut flat optic at 45 deg on three front pads: size, clear aperture,
                         beam window, pads, seat cutter (mirror mount)
  iris.scad              iris diaphragm leaves: outline, pins, aperture, drive pin paths
                         (rotor slots, stator windows)
parts/<family>/          one folder per part family
  <part>.scad            the part, with Customizer parameters
  <part>.json            Customizer presets (same base name)
  README.md              what it is, how to print, hardware
docs/                    images
  scenes/                gallery scenes that combine parts or variants (render.sh)
docs/catalog/            illustrated catalogue in Spanish (page and PDF), updated on request
viewer/                  web viewer: a part assembled with its hardware (GitHub Pages)
workshop/                web page to assemble setups with the parts (GitHub Pages)
  parts/<part>.js        what each part fits in, offers and does to light
diagram/                 web page to draw optical setups in 2D, to and from the workshop (GitHub Pages)
spectrometer/            program for the spectrometer: calibrates it and measures light sources and
                         filters from the RAW photos of the camera (Python, runs on the computer)
ROADMAP.md               ideas not implemented yet
PRINT_QUEUE.md           what to print next and what to measure
tools/check.sh           compiles every part and preset, fails on errors
tools/iris_check.py      checks the iris leaf geometry (Python + shapely): light leaks, roundness, stack
```

## Requirements

A recent **OpenSCAD development snapshot** ([openscad.org/downloads](https://openscad.org/downloads.html)) with the **Manifold** backend enabled in *Preferences → Advanced*. OpenSCAD 2021.01 also works but renders very slowly.

Open parts from their folder inside the repository: they load the library through a relative path.

## Adding a part

1. Create `parts/<family>/<part>.scad` and start it with `use <../../lib/optsys.scad>`.
2. Pick the interface from `lib/standards.scad` (e.g. `cage_rod_d("30mm")`, `cage_rod_spacing("30mm")`); never hard-code interface dimensions in the part. Anything another part could reuse goes into `lib/`.
3. Follow the conventions:
   - Optical axis is +Z, centered on the origin; the front face is the highest Z.
   - English names, `family_function` (e.g. `cage_plate_lens`, `mirror_mount_kinematic`).
   - A `standard` selector when the part comes in several sizes, using non-numeric keys (`"30mm"`) compared with `str()`.
   - Every numeric Customizer parameter has an explicit range and step: `x = 0; // [0:0.05:200]` (otherwise the Customizer may round decimals).
   - Presets in `<part>.json` with numeric (not quoted) values.
   - A `part` selector (`assembly` for the view, then each printable part).
   - One `echo` summary line (standard, key dimensions, hardware) and `assert()` checks with messages that say which parameter to change.
   - Wrap heavy subtrees in `render()` so the F5 preview keeps working.
   - The assembly draws its hardware at real length (`%` ghosts or a metal `color()`), so the [part viewer](viewer/README.md) shows and checks it; what it does not draw goes in `viewer_hardware([...])` at the end of the part.
4. Add a `README.md` and an image, list the part in the table above (Status *Not printed yet*), add it to `PRINT_QUEUE.md`, and run `tools/check.sh`.

## Editing the parts

The suggested workflow uses two windows:

- **[Claude Code](https://claude.com/claude-code)** in the repository folder, for the `.scad` files and Git. `CLAUDE.md` has the rules of the project and `.claude/` its tools: every part that is edited gets compiled with its presets, and a commit with a part that fails is blocked.
- **OpenSCAD** for the preview and the Customizer. Open the part, then enable *Design → Automatic Reload and Preview* and *View → Hide Editor*: every saved change refreshes the preview.

Any other editor works too. For VS Code there is a `.vscode/` folder: it recommends the OpenSCAD extension, and `Ctrl+Shift+B` runs `tools/check.sh`.

Presets (`<part>.json`) are written by the OpenSCAD Customizer. Edit them from one program at a time, and close old OpenSCAD windows before saving presets: OpenSCAD reads the `.json` only when it opens the file.

On Windows, `tools/check.sh` and the hooks run in Git Bash (installed with Git for Windows). Line endings are LF everywhere (`.gitattributes`), so diffs only show real changes on Windows too.

## Working without a local copy

The parts can also be built from a claude.ai chat (browser or phone), with no local clone: the session installs OpenSCAD in its cloud workspace (`apt-get install openscad xvfb`: OpenSCAD 2021.01), clones the repository, runs `tools/check.sh` and renders PNGs with `xvfb-run openscad`, then opens the PR. Check renders and timings with the nightly afterwards if something looks off: 2021.01 has no Manifold backend.

## Checking

```
tools/check.sh            # finds OpenSCAD (nightly first) in PATH or in C:\Program Files\OpenSCAD*
tools/check.sh parts/cage_plates/lens_cage_plate.scad   # only the parts named
OPENSCAD=openscad-nightly tools/check.sh
OPENSCAD="/c/Program Files/OpenSCAD (Nightly)/openscad.com" tools/check.sh
```

GitHub Actions runs it on every pull request that touches `parts/`, `lib/` or `tools/`.

It compiles every part with its defaults and with each preset of its `.json`, and fails on any error or warning. It needs Python (`python3`, `python` or `py`) to read the presets.

Exported meshes (`*.stl`, `*.3mf`) are not tracked; regenerate them from the `.scad` files.

## License

OptSys is licensed under the [CERN Open Hardware Licence Version 2 – Permissive](LICENSE) (CERN-OHL-P-2.0). You may use, modify, make and distribute the designs and products made from them, including in closed or commercial work, as long as you keep the licence notices, mark any changes you make to the source, and give recipients of the source a copy of the licence. The designs come with no warranty.

SPDX-License-Identifier: CERN-OHL-P-2.0
