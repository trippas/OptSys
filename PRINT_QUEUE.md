# Print queue

What to print next, in order, and what to report back. The print status of every part is only in the table of [`README.md`](README.md); when a result comes in, record it there and delete the item here.

Report a whole plate in one message: works or not, what was tight or loose, the measured values, a photo if something is off.

## Next: six cage post mounts, 50 mm

Preset `OptSys 50`: four for the spectrometer case, two for the lamp source. Print one first, and report its grip on the rods (only the 30 mm one is tested) and the axis in the case: the middle of a lower rod 19.4 over the table, its top 22.4. Tighten them on the rods before they go into the case: its borders cover part of the heads of the clamp screws.

## Spectrometer: printed (2026-12-31), to report

| Part | Check and report |
|---|---|
| [Spectrometer case](parts/spectrometer/README.md) | Mounts in their borders, lid on the base and around the plates, light |
| [Large slit plate](parts/cage_plates/slit_cage_plate_large.md) | Force at 0.5 mm on one jaw (≈ 77 g expected), return after 8 h |
| [Grating mount](parts/spectrometer/grating_mount.md) | Fit of the stem, height, clamp |
| [Bayonet plate, adapter and spring ring](parts/quick_mount/README.md) | The 45° cones: seating, detent; `rod_play` 0.25 |
| 50 mm [cage baffle](parts/cage_plates/cage_baffle.md) | Snap on the 50 mm rods |

Also measure the flange focal distance of the slit arm lens.

## Lamp source (2026-12-30)

- Lens cage plate preset `50 mm - lamp collector 34 mm` (plate and ring): fit of the lens and ring.
- `lamp_carriage` in ASA or ABS: fit of the socket and rods; temperature after 15 minutes of light.
- Before the mirror plate: measure the mirror radius (the plate serves from 23.6 up) and the socket height.
- Before the iris plate (preset `50 mm - lamp iris 42 mm (draft)`): measure the thickness of the iris (5 is assumed) and how far its pin is from the axis (it has to fit inside Ø40).
- Two `cage_foot`: the post mount in its border, and the axis at 44.4 beside the spectrometer.

## Coupons that unblock other parts

| Print | Unblocks |
|---|---|
| [`thread_ring_test`](parts/test_coupons/README.md), RMS preset | Focus plate, RMS carrier of the XY plate |
| [`iris_test`](parts/test_coupons/README.md) | Iris plate: `pin_clearance`, `leaf_t` |
| [Slit plate](parts/cage_plates/slit_cage_plate.md), the plate alone, if not done | Flexures: ≈ 225 g at 0.5 mm, return after 8 h |

## Backlog (no order)

| Print | Check and report |
|---|---|
| [Cage cover](parts/cage_covers/README.md), one half frame | Snap finger and card groove |
| [Kinematic platform](parts/stages/kinematic_platform.md), then [BS clamp](parts/clamps/bs_clamp.md) | See "To test" in each |
| [Slot filter holder](parts/filter_holders/README.md) | Support comes out, squeeze of the ribs |
| [Cross clamp](parts/clamps/README.md) | Grip, lap, Ø10 post fit |
| [Lens cage plate](parts/cage_plates/README.md), newer options | `rod_mount` through / mixed, V nut slots, bayonet on both faces |
| [Cable clip and V clamp](parts/accessories/README.md) | Snap force on Ø6 / Ø4; V clamp with a laser pointer |
| [OPM32 mount](parts/opm32/README.md) | Rod seat and M4 knob |
| [Rail carriage](parts/rails/README.md) | The OptSys version against the owner's original |
| [Optics organizer](parts/storage/README.md), a 2 × 1 `plates` bin | Plates in their slots |
| QM adapters: [M32.5 and C-mount](parts/quick_mount/README.md) | Threads |

**Revisit before printing:** the [right-angle mirror mount](parts/mirror_mounts/README.md), with what the compact kinematic mount and the four-piece cube taught.

## Filter cradle (2026-12-30)

- `filter_cradle`, plate and base: a 0.5 mm glass slides into both corners; a 100 x 100 filter stays put; the notches fit the rods snugly, without rocking.

## Cage joiner (2026-12-30)

- `cage_joiner`, 50 mm: whether the print ties work (upper jaws not fused), grip on the rods, straightness of the two cages.
