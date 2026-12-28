# Design: spectrometer case (`spectrometer_case`)

Status: **shape and supports agreed with the owner (2026-12-27), implemented in `parts/spectrometer/spectrometer_case.scad` (README `parts/spectrometer/README.md`), not printed yet.**

## Agreed decisions (owner, 2026-12-27)

- Slit arm at the left, camera arm at the right, **50° apart**, both on the 50 mm cage.
- **Two 105 mm lenses:** Schneider Componar f/4.5 (triplet) in the slit arm, metal-barrel EL-Nikkor f/5.6 (double Gauss) in the camera arm, where the field is larger.
- **The cages stand on the existing `cage_post_mount`**, 50 mm: a low border of the base locates each one, screw from above, nut below. Rejected: a new support under each plate.
- **Low base**; the walls belong to the lid.
- **Straight sides with rounded corners.** Rejected: a curved outline, too styled.
- The slit and camera plates are fixed and are the outside interfaces of the case. The camera (Sony a6600) hangs, with no support.
- Slots for baffles.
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
| Lens plate, middle | 102 | 86 |
| Post mounts, middle | 128 and 177 | 67.5 and 101 |
| Outer face of the fixed plate | 197.4 | 118 |
| Slit / sensor | 190 | 168 |

- The EL-Nikkor numbers (flange focal distance 90, 35.5 from the flange to the front) are those of `workshop/parts/enlarger_metal.js`. Its plate slides from 79 to 89.5.
- The Componar is not measured. With its plate at 102 the flange is about 96 from the slit; the plate goes up to 116.5 toward the slit, and about 12 toward the grating.
- Optical axis 44.4 over the table: 38 of the post mount + 6.4 of floor. Case 86.7 high.
- M4 × 10 through the 4 mm floor of the mount and 2.9 mm of base: it fills the nut and does not come out under the base.
- The rounded upper edge of the lid ends at 52° from vertical, so it prints upside down without supports.

## Checked in CAD

With the meshes of the 50 mm plates, slit plate and post mount, and cylinders for the lenses and rods:

- No collisions with the lens plates within 1 mm of the ends of their travel (12 toward the grating for the Componar), nor while the lid is lifted.
- Straight light paths: the few rays found start inside the pockets of the slit plate or at a camera plate without its camera.
- The centre of mass with the camera hanging falls about 28 inside the footprint (estimated weights).

## To test

- The 50 mm cage post mount on the rods (only 30 mm is tested), and whether two of them hold the camera without sagging.
- Fits: mount in its border (`mount_fit` 0.2), lid on the base (`lid_fit` 0.25), lid around the plates (0.2).
- The focus adapter of the camera against the lid, which stands 3 past the camera plate. The opening is 58.8 wide and flares outward.
- Light with the slit closed.

## Not done

- The grating mount and the ring for the camera lens.
- Anything that holds the lid down: it rests on the base.
