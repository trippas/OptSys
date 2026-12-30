# OptSys roadmap

What is **not implemented yet**. Agreed designs are in `docs/design/`, the parts that exist and their print status in the table of [`README.md`](README.md), and what to print next in [`PRINT_QUEUE.md`](PRINT_QUEUE.md).

Roughly by priority (the owner decides what comes next):

- **Spectrometer:** a black ring with a Ø25 opening for the front of the camera lens, against the zero order.
- **Alignment and adjustment:** a 60 / 70 XY centering plate with a QM42 / BQ42 receptor; a focus plate driven along the rods by a screw against a fixed plate; alignment discs (crosshair, pinhole) that fit the QM / BQ42 receptor or the lens thread.
- **Beam path:** a fine flexure XY plate (the slit plate is its trial); inserts for the cage cube (beamsplitter cube, mirror carrier, post, cover: "Learned from the first versions" in `docs/design/cage_cube.md`); a filter / dichroic slider for the cube (port of the owner's own design); round and square filter holders; rigid light-tight tubes between plates and fixed baffles, for where a bellows isn't needed.
- **Ends of the optical train:** LED source plate with heatsink and diffuser; microscope slide holder (76 × 26); negative carrier for the enlarger; camera end plate (M42 / T2 / C-mount).
- **Cage basics:** blind / end plates; rod couplers; retaining rings and lens tubes; a C-mount lens adapter (female thread, not asked for yet).
- **Mounting:** post holders and breadboard (M6) adapters; rail accessories (carriage-to-cage adapter, end stops, breadboard feet); better Z-on-XY carriage stacking (4 fixings with nuts instead of 2 self-tapping screws).
- **Bench accessories** offered to the owner, not asked for yet: clamping fork for the breadboard, beam height gauge, beam dump, retaining ring spanner, rod end caps and spacers, BPW34 detector plate, polarizer rotation mount.
- **Bellows and irises:** magnetic frame for the paper bellows; printed bellows for the owner's lathe and mill (open profile with `lib/bellows.scad`, branch `printed-bellows`); larger and 4-blade rectangular irises, including large ones for Durst Laborator Latico condensers.
- Standa compatibility: verify their system before designing for it.
- Candidate for `lib/clamps.scad`: the compliant rod clamp with V seat, once a second part needs it.
