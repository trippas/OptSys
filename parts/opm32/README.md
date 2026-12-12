# OPM32 single-rod optic mounts

*Part of [OptSys](../../README.md).*

![OPM32 mounts on a Ø6 rod: eyepiece bore, RMS thread, L39 thread and QM42 receptor](../../docs/opm32_mount.png)

Optic mounts that ride on **one Ø6 rod**, in the spirit of Newport A-Line: quick optical setups (eyepieces, LEDs, enlarger lenses, objectives) lined up on a single rod, or on a post. Based on the user's earlier OPM32 mounts; same outline and rod position, with a V rod seat and captive nuts instead of heat-set inserts.

## The OPM32 interface

Defined as `OPM32` in `OPTSYS_ROD_MOUNTS` ([`lib/standards.scad`](../../lib/standards.scad)), so other OPM32 parts line up with these:

| | |
|---|---|
| Rod | Ø6, axis 32 mm below the optical axis |
| Base | flat face 44 mm below the optical axis, 14 mm wide |
| Thickness | 10 mm |

## How it works

- The mount is **threaded onto the rod from its end** (closed hole).
- The rod hole is a **100° V** (apex on the side opposite the knob) with 0.05 mm of play on the knob side (`rod_clearance`, radial: the `rod_play` 0.1 chosen on the rod hole test coupon). An **M4 knob screw** from the side ear goes through a captive M4 nut and pushes the rod into the V: the rod touches both flanks along the whole thickness, so the mount cannot rock on it and the hole needs no tight fit.
- The **base** takes a post: a captive M4 nut 3.5 mm above the base face and a hole for an M4 stud that stops at the nut.
- Both nut slots open on the front face (z = 10, the top when printing) and hold the nuts with their **flats facing the faces**, which leaves more material under them. The nut slots are 2.9 mm apart (corner to corner).
- Around the optic: a 2 mm ring (`ring_wall`), with sides tangent to it down to the base.

## Optic (`mount`)

| `mount` | What goes in | Notes |
|---|---|---|
| `thread` | Lens or objective screws in: `L39` (enlarger lenses, 39 mm × 26 TPI), `M39x1`, `RMS`, `M42x1` | Through thread with 45° entry chamfers on both faces. `thread_clearance` (radial) and `thread_z_clearance` (axial): calibrate with [`thread_ring_test`](../test_coupons/README.md) |
| `lens` | A bare lens in a centering bore on a flat ledge, held by a printed retaining ring (`part = ring`) | Thread and ring are sized from the measured lens (next section) |
| `bore` | Plain bore of diameter `bore_d` (eyepiece, LED, tube, ...) | `bore_d` is the final hole: part diameter plus clearance |
| `qm` | QM42 lens adapter ([`parts/quick_mount`](../quick_mount/README.md)) | Seat on the front face, M4 lock screw in an ear on top with its captive nut. Bore clearance 0.4 (tested fit) |
| `bayonet` | BQ42 bayonet adapter with its TPU spring ring | Experimental, as on the cage plates |

## Lens + retaining ring (`mount = lens`)

Give the measured **lens diameter** (`lens_d`) and **edge thickness** (`lens_edge_t`); the rest is derived (shared code in [`lib/lens_seat.scad`](../../lib/lens_seat.scad), `lens_pilot_cut`):

- **Centering**: the lens rim sits in a **centering bore** Ø`lens_d` + `lens_fit` (0.2 diametral), up to 0.5 mm below the lens front face. This bore alone centers the lens; the ring thread only pushes it along Z, so the thread play (needed for a printed thread) does not move the lens off the axis. Calibrate `lens_fit` for your printer: the glass does not give.
- **Axial seat**: a flat ledge `lens_ledge` (1.5) wide on a `seat_floor` (2 mm) floor, aperture = `lens_d` − 2 × `lens_ledge`, with a 45° chamfer on the back face. A flat face rests on the ledge; a convex face rests on its inner edge (the rim then sits a little higher, which the part computes).
- **Ring thread** (from the top of the centering bore to the front face) = `lens_d` + 2 × `thread_margin` (2), rounded up to the next whole mm (Ø25.4 → M30), pitch `ring_thread_pitch` 1.5 (the OptSys pitch; 1 for small lenses). `ring_thread_d_set` overrides the diameter.
- **Lens shape** (optional): `lens_shape` (biconvex, plano-convex, biconcave, plano-concave; bi- lenses with equal radii) and the measured **center thickness** `lens_center_t` give the radius of each face (R = (r² + s²) / 2s, from the sag s of each face). On a convex lens the ring rests on the curved face where its inner edge touches it, higher than the rim: the thread length and the ring position follow from that, and the console lists the radii. `lens_flat_down` turns plano lenses over. Meniscus lenses are not modelled: use `disk` (edge thickness only).
- **Thickness**: floor + lens (edge, or the height under the ring on a convex lens, plus the lift of a convex back face) + `lens_play` (0.5) + `ring_h` (3). Up to about 4.5 mm of edge fits in 10 mm; a thicker lens makes the mount grow (in 0.5 mm steps) and the console says so with a `Note:`.
- **Ring**: `part = ring`, inner diameter `lens_d` − 2 × `ring_overlap` (2), two spanner slots, chamfered thread ends. Clearances 0.2 radial + 0.25 axial, split between mount and ring (the cage plate defaults).
- Largest lens: about Ø49 (the thread then reaches the knob nut and the rod hole; an assert says so).

Print the ring flat, slots up, in the same material as the mount.

To check the fit before printing, set `part = assembly` and `section = true`: the assembly is cut in half through the optical axis and the rod (plane x = 0), with the ring screwed down onto the lens (turned to match the thread), so the preview shows the real play between both threads, the lens (with its shape) on its seat, the V seat and the nuts.

![Section view of an OPM32 mount with a biconvex lens: centering bore, flat ledge, retaining ring on the lens, rod V seat, knob nut and post nut](../../docs/opm32_section.png)

![The same assembly cut in half, in 3D](../../docs/opm32_section_3d.png)

### Measuring the lens with a caliper

- **Diameter**: measure across the rim with the outside jaws at three or four angles and take the largest value. Use the jaw faces close to the beam (most accurate) and close them gently: the glass must not tilt between them. Lenses are usually round within 0.05 mm; a coated or ground rim may be slightly smaller than the nominal size, which is fine (the thread has 2 mm of margin).
- **Edge thickness**: the thickness of the glass **at the rim**, which is what the seat and the ring hold. Close the outside jaws on the very edge of the lens, **only the tips of the jaws** touching the outer 1 mm of the glass, closing along the optical axis (the caliper beam parallel to it, not tilted across the lens). On a lens with a ground cylindrical edge (a flat band around it) measure that band. On a lens that comes to a sharp edge (meniscus or strongly curved), measure as close to the rim as the jaws allow; the value will be a bit larger than the true edge, which only adds play.
- **Center thickness** (only for `lens_shape`): on the optical axis, with the jaw faces flat on both faces of the lens and the caliper square to it; rock it slightly and keep the smallest reading. On a concave face the jaws cannot reach the center: rest the end of the beam on the rim and measure how deep the center lies with the depth rod (the sag of that face), then center thickness = edge thickness − the sags of the concave faces. Or leave the shape as `disk`.
- Never put the center thickness in `lens_edge_t`: on a convex lens it is larger and would make the mount thicker than needed. The focal length is not needed: neither thickness follows from it.
- Put a soft cloth or paper between jaws and glass if the caliper is steel, and do not slide the jaws on the coated faces.

## Presets (`opm32_mount.json`)

| Preset | Optic |
|---|---|
| `Eyepiece Ø23.15 (bore 23.3)` | Plain bore Ø23.3 |
| `LED Ø25 (bore 25.2)` | Plain bore Ø25.2 |
| `Enlarger lens M39x1 (0.7 clearance, as the original OPM32)` | M39 × 1, 0.7 clearance: what the original enlarger mount (and the user's `m39x1` adapter preset) used |
| `Enlarger lens L39 (39 mm x 26 TPI)` | The real enlarger lens thread, 0.15 + 0.2 axial clearance |
| `RMS objective` | RMS, 0.15 + 0.2 axial clearance |
| `QM42 receptor` | QM42 quick-mount receptor |
| `Lens Ø25.4 (3 mm edge) + retaining ring` | Example of `mount = lens`: M30 × 1.5 ring thread, 10 mm mount; print the ring with `part = ring` |

## Hardware

- Knob: M4 screw (in a printed knob, or a thumb screw) with at least 9.3 mm of thread past the ear face, and one M4 nut.
- Post (optional, `post_mount`): one M4 nut and an M4 × 10 set screw as the stud: it bottoms on the wall behind the nut, 5.1 mm from the base face, and leaves 4.9 mm for the post.
- Lens + retaining ring: no hardware; the printed ring holds the lens.
- QM42 receptor only: M4 × 10 setscrew and one M4 nut for the lock screw.

The console (`echo`) lists the hardware and the wall thicknesses for the current settings; with `show_dims` the preview shows the main dimensions (preview only, never exported).

## Printing

Flat, z = 0 face on the bed (nut slots open upward), single material (PLA, PETG). No supports. Drop the nuts in from the top face before fitting the screws.

## Parameters

The Customizer groups go from what you change most to fine geometry: Output, Standard, Optic, Lens and retaining ring, Rod and knob, Post mount, Body, Nut slots, Quality. The asserts say which parameter to change when walls get too thin (nut slots, rod hole, ring, ear).
