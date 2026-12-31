# Design: spectrometer case (`spectrometer_case`)

Status: **shape and supports agreed with the owner (2026-12-27), implemented in `parts/spectrometer/spectrometer_case.scad` (README `parts/spectrometer/README.md`).**

Print result (owner, 2026-12-31): printed, with the rest of the spectrometer. How it works is not reported yet.

## Agreed decisions (owner, 2026-12-27)

- **Every lens and the camera go on the BQ42 bayonet**, the enlarger lenses with L39 adapters. Rejected: the QM42L receptor of the first version.
- Slit arm at the left, camera arm at the right, **50° apart**, both on the 50 mm cage.
- **Two 105 mm lenses:** Schneider Componar f/4.5 (triplet) in the slit arm, metal-barrel EL-Nikkor f/5.6 (double Gauss) in the camera arm, where the field is larger.
- **The cages stand on the existing `cage_post_mount`**, 50 mm: a low border of the base locates each one, screw from above, nut below. Rejected: a new support under each plate.
- **The inner mount of the camera arm slides**, in case a distance does not come out as calculated: no border in front of or behind it, and its nut in a track under the base.
- **Low base**; the walls belong to the lid.
- **Straight sides with rounded vertical corners, and a chamfer between the walls and the roof.** Rejected: a curved outline, too styled; a rounded upper edge.
- The slit and camera plates are fixed and are the outside interfaces of the case. The camera (Sony a6600) hangs, with no support.
- **Baffles: drop-in parts of the cage** ([`cage_baffle`](cage_baffle.md)), not of the case. Rejected: the first version, loose sheets in grooves of the base held by ribs of the lid.
- **The ends of the lid are one solid with its walls.** Rejected: the first version left a 2 mm gap between the wall and the frame around each plate.
- **The lid is screwed from under the base**, into captive nuts in the lid; it must print without supports.
- Sensor to the outer face of the camera plate: **50**, measured by the owner.

## Optics

Reflection grating of 600 lines/mm, 17 × 17, first order, 550 nm at the middle of the sensor. Incidence 35.5°, diffraction 14.5° on the other side of the normal. Calculated, nothing measured:

| | |
|---|---|
| Dispersion on the sensor | 0.065 mm/nm: about 380 to 730 nm on 23.5 mm |
| Slit of 0.025 | about 0.32 nm |
| Light at 400 and 700 nm, against the middle | about 72 % with the Componar at f/8, 84 % at f/11, EL-Nikkor wide open |
| Zero order | 21° outside the axis of the camera arm |

The camera lens stands close to the grating because the colours at the ends reach it off centre and its aperture cuts them. Closer than about 165 from grating to sensor, the zero order starts to reach its glass. A black ring with a Ø25 opening on its front is meant to stop the rest; it is not designed yet.

## Geometry

Distances from the grating, along each arm:

| | Slit arm | Camera arm |
|---|---|---|
| Lens plate, middle | 103.8 | 87.8 |
| Flange of the lens | 94 | 78 |
| Front of the lens | not measured | 42.5 |
| Post mounts, middle | 128 and 177 | 60 (slides from 42 to 72) and 101 |
| Outer face of the fixed plate | 197.4 | 118 |
| Slit / sensor | 190 | 168 |

- The EL-Nikkor numbers (flange focal distance 90, 35.5 from the flange to the front) are those of `workshop/parts/enlarger_metal.js`. Its plate slides from 71.5 to 89.5, so from 87.8 it can go 16.3 toward the grating and 1.7 toward the sensor. The inner mount was moved from 67.5 to 60 for that (owner, 2026-12-27). Closer than 60 does not help: with the plate at 71.5 the barrel is already 8.5 from the axis of the slit arm, where the light that fills the grating is 6.9 to each side, and its front 26 from the pivot. Moving the lens more than about 3 toward the grating already lets the zero order reach its glass (see Optics).
- The bayonet adapter holds the flange 4.8 over the plate (QM42L: 3), so the lens plates stand 1.8 farther from the grating than in the first version, with the lenses in the same place.
- The Componar is not measured. With its plate at 103.8 the flange is about 96 from the slit; the plate goes up to 116.5 toward the slit, and about 12 toward the grating.
- Optical axis 44.4 over the table: 38 of the post mount + 6.4 of floor. Case 86.7 high.
- M4 × 10 through the 4 mm floor of the mount and 2.9 mm of base: it fills the nut and does not come out under the base.
- **Sliding mount:** two rails, 0.2 clear at each side, keep it square to the arm. The track is 7.4 wide, 0.4 more than the flats of the nut (twice the fit of a fixed nut, because it has to run), with a 0.5 chamfer at the bed: the nut slides and still cannot turn. Not tested. The slot of the screw is 4.5 wide and goes through, and slot and track have round ends (owner, 2026-12-27). The track narrows to the slot at 45°: flat edges, 1.3 wide and the whole slide long, would hang in print. The nut pulls against the two slopes. The slot can let light in from below: black tape under it.
- **Lid screws:** 4 × M4 × 10, heads inside the base, 2.1 of base over each head. The nuts are in blocks on the walls of the lid, 3.7 above the base, and go in corner first from inside. The blocks end in a 45° slope against the wall and the ceiling of each nut slot has two bridging layers, so the lid still prints roof down without supports.
- The screws are where the plates leave room: outer wall of each arm (80 and 140 from the grating), behind the grating, and between the arms.
- Baffles go between 137.5 and 167.5 in the slit arm. At f/8 the beam needs 8.9 × 15.4 at most there.
- **Knob of the slit:** a notch 13.2 wide around the Ø12 knob, open toward the outside. It widens upward at 45° to Ø26. A closed Ø14 hole left a bridge of 0.2 at the end of the lid (owner, 2026-12-27) and a flat floor to print in the air.
- The upper edge of the lid is a 45° chamfer of 5, inside too, so it prints upside down without supports.

## Checked in CAD

With the meshes of the 50 mm plates, slit plate and post mount, and cylinders for the lenses and rods:

- No collisions with the lens plates within 1 mm of the ends of their travel (12 toward the grating for the Componar), nor while the lid is lifted.
- The inner mount of the camera arm at 42, 60 and 72, with the lens plate against it.
- The lid also comes down past the baffles, anywhere in their range, and its screws and nuts touch no plastic outside their holes. Same at 45° and 60° between the arms.
- Within ±38° sideways of the slit, all its light lands on the outer baffle (at 160).
- Straight light paths: the few rays found start inside the pockets of the slit plate or at a camera plate without its camera.
- The centre of mass with the camera hanging falls about 28 inside the footprint (estimated weights).

## To test

- The 50 mm cage post mount on the rods (only 30 mm is tested), and whether two of them hold the camera without sagging.
- Fits: mount in its border (`mount_fit` 0.2), lid on the base (`lid_fit` 0.25), lid around the plates (0.2).
- The ends of the lid far from a screw, the slit end above all (about 60 from the nearest one): whether they stay down on the base.
- The focus adapter of the camera against the lid, which stands 3 past the camera plate. The opening is 58.8 wide and flares outward.
- Light with the slit closed, above all beside the knob: the knob reaches 0.2 past the inner face of its plate, so the lid, which comes down over it, has to leave a gap there of about 0.7 × 6. If light gets in, a strip of black felt on the top edge of the plate closes it.

## Not done

- The ring for the camera lens. The grating mount has its own note: [`grating_mount.md`](grating_mount.md).
