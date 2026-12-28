# Lens cage plate

*Part of [OptSys](../../README.md). For the 16 / 30 mm standards see the [small lens cage plate](lens_cage_plate_small.md); for an XY centering plate, the [30 mm XY plate](xy_cage_plate.md); for fine focus of an objective along the axis, the [30 mm focus plate](focus_cage_plate.md); for an adjustable iris, the [30 mm iris plate](iris_cage_plate.md); for an adjustable slit, the [30 mm slit plate](slit_cage_plate.md) or its [50 / 60 mm version](slit_cage_plate_large.md); for a drop-in beam target, the [30 mm alignment target](alignment_target.md); for a drop-in light baffle, the [cage baffle](cage_baffle.md); to join two cages of different standards, the [cage adapter plate](cage_adapter_plate.md).*

An OpenSCAD lens mount plate for a rod-based optical cage system. Each plate holds a lens with a threaded retaining ring (or works as a receptor for [QM quick-mount lens adapters](../quick_mount/README.md)), can carry a magnetic bellows on either face, and holds four steel rods with compliant clamps, closed seats with set screws, or two of each. Printed in a single material (PLA / PETG).

![Cage plates in the four standards: 50, 60, 70 and 100 mm](../../docs/cage_plate_standards.png)

![70 mm plates, exploded: lens + retaining ring, QM42 receptor with an L39 adapter, BQ42 bayonet receptor with its TPU spring ring and adapter](../../docs/cage_plate_mounts.png)

*Top: the four standards; only the 100 mm plate has the magnetic bellows recess by default. Bottom: the three lens mounts on the 70 mm plate.*

## Features

- **Four standards** from one file:
  - **100 mm**: 100 × 100 mm plate, Ø8 rods at 85 mm spacing, Ø60 lens (M64×1.5 thread).
  - **60 mm**: 73 × 73 mm plate, Ø6 rods at 60 mm spacing (same rod size and spacing as the Thorlabs 60 mm cage system), Ø38.1 (1.5") lens (M43×1.5 thread). Without the bellows recess it takes a Ø50.8 (2") lens.
  - **70 mm** (OptSys): 83 × 83 mm plate, Ø6 rods at 70 mm spacing: the 60 mm layout grown 5 mm in radius (57 mm recess floor, Ø5 magnets at ±23.3). Ø48 lens (M52×1.5 thread), or a QM42 / BQ42 bayonet receptor, with room for the bayonet spring ring inside the bellows recess when it is enabled.
  - **50 mm**: 63 × 63 mm plate, Ø6 rods at 50 mm spacing, Ø25.4 (1") lens (M30×1.5 thread), a QM42L receptor, or a BQ42 bayonet receptor with `rod_mount = through`.
- **Lens mount** (`lens_mount`): `thread` (lens + retaining ring), `bayonet` (BQ42, experimental: push-and-turn receptor, on both faces when the plate has no recesses, see below) or `qm`, a receptor for QM quick-mount adapters: Ø42 bore with `qm_bore_clearance()` (diametral, 0.4), M4 lock screw with a captive nut on the side you choose. The seat face is placed so the lock screw is centered in the plate thickness: with `QM42` (Ø46 flange) on a 10 mm plate it is the front recess floor (1.5 mm) of the 100 mm plate (and of the 60 / 70 mm plates with `recess_front = true`), or a Ø46.6 × 1.5 flange pocket when the front face has no recess.
- **V rod seats**: the clamp arm pushes the rod into a V on the body side, so it touches two lines along the whole thickness and the plate cannot tilt on the rod. `rod_v_angle` (default 100°) trades centering stiffness for snap-in effort; the console prints the snap interference. (The earlier round seat with clearance was dropped: the rod touched it on a single line and the plate could rock around it.)
- **Thread clearances**: `thread_clearance` (diametral, 0.2) plus `thread_z_clearance` (axial, 0.25), both split between plate and ring: about 0.48 mm of axial play while keeping the full radial engagement. Printed flat, the 60° thread flanks are only 30° from the bed, so layer steps and sag land on them: radial clearance alone opens the flanks by half its value and loosens the thread. The ring has 45° chamfers on both ends (`ring_chamfer`) against the elephant foot.
- **Lens-driven geometry**: set the measured lens diameter (`lens_d_set`) and edge thickness (`lens_edge_t`); the aperture, a flat ledge to rest on (`seat_floor`, `lens_ledge`), a **centering bore** Ø`lens_d` + `lens_fit` (0.2 diametral; it alone centers the lens, the ring thread only pushes along Z), the internal thread above it and the retaining ring follow automatically (`lib/lens_seat.scad`, shared with the OPM32 mounts). Calibrate `lens_fit` for your printer. With 1.5 mm bellows recesses on both faces a 3 mm lens edge plus a 3 mm ring leaves the ring 1 mm proud of the front recess floor: the console says so.
- **Magnetic bellows recess** on the front, back, both or neither face (`recess_front`, `recess_back`): 45° walls for self-centering, pry notches for removal, and magnet pockets. `auto` (the default) gives both recesses on the 100 mm plate and none on the 70, 60 and 50 mm plates; `true` / `false` force them.
- **Rod mount** (`rod_mount`), always on V seats:
  - `compliant` (default): four slotted arms with a flexure hinge that snap onto the rods from outside, each locked with an M3 screw into a captive nut.
  - `through`: the rods slide through four closed seats, each locked by a flush M3 × 4 set screw through a captive nut from the side face, as on the [small plate](lens_cage_plate_small.md) (`rod_play` 0.25).
  - `mixed`: closed seats for the two upper rods, compliant clamps (open at the bottom) for the two lower ones. With the upper rods out, a section goes on and off the cage from above; then the upper rods slide through and their set screws lock them.

  The set screw nuts need a slightly wider plate: with `through` and `mixed` it is 64 / 74 / 84 / 101 mm wide (50 / 60 / 70 / 100 mm standard) instead of 63 / 73 / 83 / 100. The height, and so the axis above a post at the bottom, does not change. Two such plates face to face on a [cage bridge](../cage_mounts/cage_bridge.md) lose its 1 mm gap: raise its `plate_gap`.
- **Captive nuts corner first**: every nut slot (clamps, set screws, post, QM lock screw) is as wide as the flats + `nut_fit()` (0.2, one value in `lib/hardware.scad`) and ends in a V where the nut wedges and cannot turn.
- **Lens and section view**: `lens_shape` (biconvex, plano-convex, biconcave, plano-concave, or `disk`) with the measured center thickness `lens_center_t` sets the faces of the lens: on a convex lens the ring rests on the curved face inside the rim, which moves the thread start and the ring, and the console lists the face radii. `part = assembly` shows the lens on its seat and the retaining ring screwed down onto it (turned to match the thread); `section = true` cuts the assembly in half through the optical axis, to check the centering bore, the thread play and the nuts before printing. Measuring the lens: see [the OPM32 README](../opm32/README.md#measuring-the-lens-with-a-caliper).
- **Dimensions in the preview** (`show_dims`): the F5 preview shows the bore or thread diameter, the plate width and the key data (QM bore Ø and clearance, lock screw, or thread, length, clearances, lens, aperture and ring). They use OpenSCAD's `%` modifier, so they never appear in the render (F6) or in the exported STL.
- **Post mount**: captive M4 nut in the middle of one side (bottom by default, or none), to fix the plate on a post with an M4 set screw as the stud. The stud hole stops at the nut, so the set screw bottoms on the wall behind it and stays locked in the plate.
- **Retaining ring** generated to match the thread.
- **Interference checks**: when a parameter change makes features collide, OpenSCAD stops with a message saying what to adjust.

![Section view (section = true) of a 60 mm plate with a biconvex lens: the lens in its centering bore on the flat ledge, the retaining ring screwed down onto it, and the post nut](../../docs/lens_cage_plate_section.png)

![60 mm plates with rod_mount = compliant, through and mixed](../../docs/lens_cage_plate_rods.png)

*`rod_mount` on the 60 mm plate: `compliant`, `through` and `mixed`.*

### Bayonet receptor (`lens_mount = bayonet`, experimental)

Ø42.4 bore with 3 notches, a groove under a 45° ledge and a detent pocket at the end of a 45° clockwise turn ([`lib/bayonet.scad`](../../lib/bayonet.scad), interface `BQ42` in `lib/standards.scad`, the same values as the [bayonet test coupon](../test_coupons/README.md)). The seat face is the front recess floor (or the front face); the adapter flange stays 1.8 mm above it on a printed TPU spring ring ([`parts/quick_mount`](../quick_mount/README.md), `part = spring`). `bq_detent` sets the pocket depth (0.5 by default, the tested value). No screw or nut.

**Both faces:** a plate without bellows recesses (the 50, 60 and 70 mm default) has the receptor on both faces, so the same adapter goes in from either side, or one from each side at once. Each adapter needs its own TPU spring ring. It turns clockwise seen from the face it goes in. Not printed yet.

![60 mm bayonet plate cut in half with an L39 adapter locked on each face](../../docs/bayonet_both_faces.png)

- The back receptor is turned 45°, so its grooves fall on the front ones and join them: it prints flat without supports. Its notches, on the bed, have a 0.3 relief against the elephant's foot.
- It needs `plate_t` ≥ 9.6 (twice the 4.8 groove depth with `bq_detent` 0.5). In a thinner plate, or with a recess on either face, only the front has the receptor; the console says which.
- With two adapters locked in a 10 mm plate there are **2.2 mm between their spigots**: a lens that sticks out behind its adapter by more than that can touch the other one.

Fits the 70 and 100 mm plates with or without recesses, and the 60 mm plate only without them (the default). With recesses on the 60 mm plate the groove (Ø46.2) needs Ø4 magnets and the spring ring (Ø47.9) does not fit on the 47 mm recess floor: keep `recess_front = false` there. The 50 mm plate takes it **only with `rod_mount = through`** and without recesses (not printed yet): the closed seats leave 9.1 mm between the groove and the rod holes, while the screw holes of the compliant clamps come within 1.1 mm of the groove (0.8 with `mixed`) (OpenSCAD stops and says so).

## Usage

1. Open `lens_cage_plate.scad` from this folder. It loads the shared library from `../../lib`, so keep the repository structure intact; `lens_cage_plate.json` must stay next to it.
2. In the Customizer, pick a preset from the drop-down at the top:
   - `50 mm - lens + retaining ring`: M30 thread for a 1 in lens
   - `50 mm - QM42L receptor` (long spigot, plate without recess)
   - `50 mm - BQ42 bayonet, through rods`: closed rod seats, the only ones that leave room for the bayonet at this size
   - `60 mm - BQ42 bayonet`
   - `70 mm - BQ42 bayonet`, and `70 mm - BQ42 bayonet, wide hinge notch` (`notch_w` 2.6 instead of 2)
   - `100 mm - QM42 receptor`: recess on both faces

   All with the post mount on the bottom side. For a threaded 60 or 100 mm plate, pick the standard and set `lens_mount = thread`.
3. Adjust any parameter (the Customizer groups go from the most used, *Output*, *Standard*, *Lens mount*, to the fine geometry at the end). Fields marked **"0 = from standard"** take the preset value; any number you enter overrides it.
4. Check the console: it reports the resulting thread, plate size, recommended screw lengths and any interference errors.

### Parts (`part`)

| Value | Output |
|---|---|
| `assembly` | Preview of the plate with ghost rods (and the QM adapter outline) |
| `plate` | Plate (older presets with `single` or `rigid` give the same) |
| `ring` | Retaining ring |

### Hardware

- Compliant clamps: one M3 screw + M3 nut each (length printed in the console, M3 × 10 or 12).
- Closed seats: one M3 × 4 set screw + M3 nut each. Drop the nut in and start the screw before sliding the rod in.
- Post mount: 1 × M4 nut + M4 × 10 set screw as the stud (it bottoms on the wall behind the nut; length printed in the console).
- QM receptor: 1 × M4 nut + M4 setscrew (length printed in the console).
- Magnets: Ø6 (100 mm standard) or Ø5 (60 and 70 mm standards), when the recess is enabled.

## Files

| File | Content |
|---|---|
| `lens_cage_plate.scad` | Parametric model |
| `lens_cage_plate.json` | Customizer presets for each standard |
