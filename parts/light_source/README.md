# Light source

## Lamp carriage

![Lamp carriage](../../docs/lamp_carriage.png)

Holds a Ø29.1 microscope lamp socket upright under the axis of a 50 mm cage, filament on the axis
(31.93 above the socket base). It grips the two lower rods like the cage post mount and snaps on from
below. 26 long along the axis: the cup stays open at the front and back.
Design note: [`docs/design/lamp_carriage.md`](../../docs/design/lamp_carriage.md).

- On the two **lower** rods the lamp stands upright; on the two of **one side** it lies down, and its filament is upright, as the
  slit of the spectrometer.
- Print lying on its front face, ASA or ABS.
- Hardware: 2 x M4 x 8 cap screw (from the sides), 2 x M4 nut (slid in from the front face).

## The whole source

![The lamp source in the workshop, joined to the spectrometer, whose lid is off](../../docs/workshop_lamp_source.png)

On an OptSys 50 cage, with upper rods only from the mirror to the iris:

| | Part |
|---|---|
| Concave mirror, collector, iris | [`lens_cage_plate`](../cage_plates/README.md), presets `50 mm - lamp mirror 36 mm (draft)`, `lamp collector 34 mm`, `lamp iris 42 mm (draft)` |
| Lamp | this carriage, on the two rods of one side |
| Filters | [`filter_cradle`](../spectrometer/README.md#filter-cradle) |
| Enlarger lens that focuses into the slit | `lens_cage_plate`, preset `50 mm - BQ42 bayonet, through rods`, and a [BQ42 to L39 adapter](../quick_mount/README.md) |
| To the spectrometer | [`cage_joiner`](../cage_mounts/README.md#cage-joiner) |
| Height | two [cage post mounts](../cage_mounts/README.md), each on a [`cage_foot`](../cage_mounts/README.md#cage-foot) |

The two drafts wait for measurements: the radius of the mirror and the thickness and pin of the iris. The distances are in the
[design note](../../docs/design/lamp_carriage.md#the-arm-owner-2026-12-30), and the setup is in the [workshop](../../workshop/README.md#the-lamp-source).
