# QM quick-mount lens adapters

*Part of [OptSys](../../README.md).*

![70 mm QM42 receptor plate with an L39 adapter above it; in front: RMS objective and M42 x 1 male adapters (QM42), an L39 adapter on the BQ42 bayonet, and the QM30 M30 x 1.5 and tube sleeve adapters](../../docs/qm_adapters.png)

One small adapter per lens, one receptor per cage position. The adapter carries the lens (enlarger lens, microscope objective) or screws into a bellows / helicoid, and drops into a **QM receptor**: a cage plate with `lens_mount = "qm"` ([`parts/cage_plates`](../cage_plates/README.md)). Print the adapters small and fine (0.08 mm layers work well for the L39 thread).

## How the QM interface works

Taken from the user's tested quick mount (50 mm cage, Pentax bellows):

- The adapter has a **Ø42 spigot** and a **Ø46 × 3 flange** (Ø50 on QM42L). The spigot goes into a Ø42 bore in the receptor; the flange underside rests on the receptor seat face.
- Around the spigot runs a **groove** with a flat step on top and a **conical flank** below.
- A radial **M4 lock screw** in the receptor (captive nut) presses on the conical flank. Part of its force pulls the flange onto the seat face (about 1.4 × the screw force with the 55° flank): the seat face sets the axial position and the tilt. The rest pushes the spigot against the opposite bore wall: that sets the centering.
- The groove runs all around, so the lens can be clocked freely (aperture scale where you want it).

All dimensions live in `OPTSYS_QUICKMOUNTS` (`lib/standards.scad`); the geometry in `lib/quickmount.scad` (`qm_spigot_flange`, `qm_receptor_cut`).

Three interfaces with the same groove profile, **not interchangeable**:

| | `QM42` (OptSys) | `QM42L` (long spigot) | `QM30` (OptSys, 30 mm cage) |
|---|---|---|---|
| Receptor | 10 mm plate with 1.5 mm bellows recesses on both faces: flange on the front recess floor, spigot fills the 7 mm web | 10 mm plate without recesses | ports of the [right-angle mirror mount](../mirror_mounts/README.md) |
| Spigot | Ø42 × 7 mm | Ø42 × 10 mm | Ø30 × 7 mm |
| Flange | Ø46 × 3 mm (fits on the 47 mm recess floor of the 60 mm plate, inside its magnets) | Ø50 × 3 mm | Ø34 × 3 mm (clears Ø6 rods at 30 by 1.2 mm) |
| Lock screw | M4, 3.5 mm below the seat face (plate center) | M4, 5 mm below the seat face (plate center) | M3 set screw, 3.5 mm below the seat face |
| Groove | flat step 1.9 mm below the seat, bottom Ø38.6, conical flank from 3.7 to 4.9 mm | step 3.4, flank from 5.2 to 6.4 mm | as QM42, 1.5 deep (bottom Ø27) |

## Adapter (`qm_adapter.scad`)

| Preset | Mode | Thread | Use |
|---|---|---|---|
| `L39 enlarger lens (QM42)` | female | 39 mm × 26 TPI | El-Nikkor, Componon, Rodagon ... (sold as "M39") |
| `RMS objective (QM42)` | female | 0.8" × 36 TPI | Most finite microscope objectives |
| `M25 x 0.75 objective (QM42)` | female | M25 × 0.75 | Leica / Nikon objectives |
| `M42 x 1 male - Pentax bellows / helicoid (QM42)` | male | M42 × 1 | Screws into an M42 bellows, helicoid or extension tube |
| `T2 male - M42 x 0.75 (QM42)` | male | M42 × 0.75 | T2 accessories |
| `M32.5 x 0.5 enlarger lens without its L39 ring (BQ42 bayonet)` | female | M32.5 × 0.5 | Metal-barrel EL-Nikkor 80 and 105 mm with the L39 ring taken off, see [below](#enlarger-lens-without-its-l39-ring-m325--05) |
| `C-mount camera (BQ42 bayonet)` | male | 1" × 32 TPI | A C-mount camera on the bayonet, see [below](#c-mount-camera-on-the-bayonet) |
| `M30 x 1.5 OptSys tube (QM30)` | female | M30 × 1.5 | Printed tube between the mirror mount and other cage parts; the same thread as the 1 in retaining ring of the small lens plate. Clear bore Ø23.8 |
| `Tube sleeve Ø25 (QM30)` | sleeve | – | A Ø25 tube pushed in 10 mm onto a 45° shoulder (`tube_d`, `tube_fit` 0.2, `sleeve_l`) |

![QM30 adapters: M30 x 1.5 female for a printed tube (left) and a plain Ø25 tube sleeve (right)](../../docs/qm30_adapters.png)

Parameters:

- `thread_clearance`: diametral clearance of the lens thread. Default 0.15 mm, which reproduces the tested M39 adapter. Keep it small: at 0.6 the L39 thread engages only 0.23 of its 0.53 mm depth, and the lens can start one turn ahead on one side and seat tilted (one pitch across Ø39 ≈ 1.4°).
- `thread_z_clearance`: axial play between the flanks (default 0.2 mm), without loosening the radial engagement. Printed flat, the flanks are only 30° from the bed (layer steps, sag): if the lens is hard to screw in, raise this one. Calibrate both with the [thread test rings](../test_coupons/README.md).
- `hub_wall = 0`: no hub; the lens rests on the flange top (the thread is shortened to fit in the spigot + flange: 4.1 mm for L39).
- `hub_h`: raises the lens register above the receptor seat face (e.g. to set an objective's parfocal distance). The console prints where the lens flange / objective shoulder sits.
- `bore_d_set`: clear bore under the thread (automatic = as large as the spigot walls allow, Ø35.4 for QM42).
- `mode = sleeve` (section *Tube sleeve*): a plain bore of `tube_d` + `tube_fit` instead of a thread, `sleeve_l` deep, for a tube (cardboard, PVC, aluminium) held by friction.
- `orientation`: `spigot_down` (as the tested adapter; the flange underside overhangs on QM, not on [BQ42](#bayonet-adapters-qm--bq42-experimental)) or `lens_down` (lens face on the bed: the flange underside, the seat reference on QM, prints as a top surface).

## Receptor

Use `parts/cage_plates/lens_cage_plate.scad` with one of the QM presets:

- `50 mm - QM42L receptor` (set `qm = QM42` for the adapters with the 7 mm spigot: the flange then sits in a Ø46.6 × 1.5 pocket)
- For QM42 on the 60 / 70 mm plates: their preset with `lens_mount = qm` (the flange sits in a Ø46.6 × 1.5 pocket)
- `100 mm - QM42 receptor` (flange seats on the front recess floor)

The bore is the spigot + `qm_bore_clearance()` (0.4 diametral, tested; one value for every receptor in `lib/quickmount.scad`). Receptor options (section *Lens mount*): `qm_screw_side`, `qm_screw_hole_d` (lock screw hole, default 4.5 = M4 clearance). The captive M4 nut sits 3.5 mm from the edge, slot open on the front face, like the post mount. The console prints the lock screw length (M4 setscrew).

## Hardware

- Receptor: one M4 nut and one M4 setscrew (length printed in the console: M4 × 14 on the 50 mm plate, M4 × 20 on the 60 mm).
- Adapter: none.

## Bayonet adapters (`qm = BQ42`, experimental)

Same Ø42 spigot and Ø46 × 3 flange, with 3 lugs at the end of the spigot (45° faces) instead of the lock-screw groove. Push the adapter into a bayonet receptor (`lens_cage_plate` with `lens_mount = bayonet`), turn it 45° clockwise (seen from the side it goes in) until it clicks; push in and turn back to release. The 60 and 70 mm plates without recesses, and the 50 mm one with `rod_mount = through`, take it on [either face, or one on each](../cage_plates/README.md#bayonet-receptor-lens_mount--bayonet-experimental). It rides 1.8 mm above the seat face on a TPU spring ring: print one per adapter with `part = spring` (defaults = the tested ring: lip `spring_t` 0.9, base `spring_base_h` 0.7, `spring_preload` 0.6), lip down as exported, and slip it onto the spigot against the flange.

**45° flange (2026-12-27).** The underside of the flange was flat and sagged when printed spigot down (owner, M42 × 1 male adapter). It is now a 45° cone from the Ø42 spigot to the Ø46 rim (rim 1 mm high), so `spigot_down` needs no supports, and the base of the spring ring has the same cone. Not printed yet. The heights, the lugs and the receptor did not change, so printed plates still fit. Print a new ring for each new adapter: a flat ring goes on, but rests only on its inner edge; a new ring does not fit an adapter with a flat flange.

Without the groove, female threads can go down into the spigot: an L39 lens rests on the flange top (register 4.8 mm above the receptor seat face). Clocking: 3 positions (one per lug). Presets: `L39 enlarger lens (BQ42 bayonet)`, `M32.5 x 0.5 enlarger lens without its L39 ring (BQ42 bayonet)`, `BQ42 spring ring (TPU)`.

### Enlarger lens without its L39 ring (M32.5 × 0.5)

![M32.5 x 0.5 female thread on the BQ42 bayonet adapter](../../docs/qm_adapter_m32_5.png)

Preset `M32.5 x 0.5 enlarger lens without its L39 ring (BQ42 bayonet)`. This adapter is not printed yet; the owner has printed this thread before at 0.08 mm layers and it worked (2026-12-28, clearances not recorded). The metal-barrel EL-Nikkor 80 and 105 mm f/5.6 carry their L39 thread on a ring that unscrews; under it is the front thread of a size 0 shutter, M32.5 × 0.5. That size comes from users of the 80 mm, not from a Nikon document: measure the lens first (about Ø32.4 outside, 10 threads in 5 mm).

- **Seat:** the shoulder of the lens rests on the flange top, 4.8 mm above the receptor seat face, as with the L39 adapter. Without its ring the lens sits closer to the plate, by the thickness of the ring: refocus.
- **Thread depth:** 7.5 mm, about all that fits without raising the seat. If the thread of the lens is longer, it bottoms out before the shoulder seats: raise `thread_l`, and the seat rises with it. Clear bore Ø31.1.
- **Clearances:** `thread_clearance` 0.15 and `thread_z_clearance` 0.12. The thread is only 0.27 mm deep and 0.2 of it engages: if it is hard to screw in, raise `thread_z_clearance` first (maximum 0.25). The [thread test rings](../test_coupons/README.md) have this thread too.
- **Print:** `spigot_down`, 0.08 mm layers (6 per turn; at 0.16 only 3). It needs the TPU spring ring above.

### C-mount camera on the bayonet

![C-mount male thread on the BQ42 bayonet adapter](../../docs/qm_adapter_cmount.png)

Preset `C-mount camera (BQ42 bayonet)`. Not printed yet. The male 1" × 32 TPI thread (pitch 0.794) screws into the camera, whose front face seats on a Ø30 shoulder; a 0.8 relief under the thread lets it seat fully. The rim is a **knurled grip** (the straight knurl of the [thumbscrews](../thumbscrews/README.md)) to turn the bayonet, and a **cone** carries the camera away from the plate. It needs the TPU spring ring above.

- **Stand-off:** `hub_h` 10 raises the camera over the flange: 14.8 mm from the receptor seat face, grip 6 mm high (its lower 2 mm taper at 45° to the spigot), 45° cone. More `hub_h` makes the grip taller; under 7 the cone gets flatter, 0 leaves the camera on the knurled flange.
- **Sensor position:** 32.3 mm above the receptor seat face (3 flange + 1.8 bayonet gap + `hub_h` 10 + 17.526 flange focal distance of C-mount). For a CS-mount camera (12.526) it is 27.3. Clear bore Ø21.4 at the thread, opening at 45° to Ø38.8 at the spigot.
- **Thread depth:** the thread enters the camera 4 mm. Check that the camera has that much free in front of its filter or sensor before screwing it in; shorten `thread_l` if not.
- **Print:** `spigot_down`, 0.08 mm layers (the pitch is only 5 layers at 0.16). If it does not screw in, raise `thread_z_clearance` (up to 0.35) before `thread_clearance`.
- **Use:** screw the adapter into the camera by hand, then lock the bayonet clockwise, which also tightens the thread. To take it out, turn it by the knurled grip, not by the camera: turning the camera back could unscrew it instead.
- **Camera rotation:** where the thread stops sets the angle of the image; the bayonet locks in 3 positions, 120° apart. To correct it, put a thin shim between the camera and its shoulder: 0.1 mm turns the camera about 45°.
