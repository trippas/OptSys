# Design: post collar (`post_collar`)

Status: **implemented in `parts/accessories/post_collar.scad` (2026-12-18), not printed yet.** Asked for by the owner from a list of bench accessories (2026-12-18); the details below were Claude's defaults, to confirm with the first print.

A split ring clamped on a post, like Thorlabs R2 / Newport post collars. It sits on the top of the post holder, so a post taken out goes back in at the same height and the beam height is kept.

## Decisions

- **Split ring with a tangential screw**, not a radial set screw: the ring closes round the post and does not mark it.
- **Stock cap screw + captive nut** (OptSys rule: captive nuts, no inserts). The head side is a flat face, so an OptSys thumbscrew knob on the screw works; a plain cap screw too. M4 by default, M3 selectable.
- **Post diameter as a number**, default **Ø10** (the owner's posts); Ø12.7 for metric optical posts.
- Single material, printed flat on its bottom face, which is the face that rests on the post holder (the flattest face of the print).

## Geometry

Coordinates: post axis +Z, bottom face at z = 0; slit and lug toward +Y, screw along X.

| Feature | Rule | Default |
|---|---|---|
| Bore | `post_d` + `bore_clearance` (diametral), chamfered at both ends by `edge_chamfer` (lead-in) | Ø10.3 |
| Ring | wall `ring_wall`, height `collar_h` | 4, 10 → Ø18.3 × 10 |
| Slit | `slit_w` from the bore out through the lug; when the bore closes on the post the slit keeps slit_w − π · clearance (assert ≥ 0.3) | 1.5 (0.56 left) |
| Screw | along X at mid-height, 1.5 of wall from the bore: y = bore radius + 1.5 + hole/2; round horizontal hole | M4, y 8.9 |
| Nut | flat slot dropped in from the top face, 1.5 from the slit face, 2 of wall outside it (that wall carries the pull) | M4, clearance 0.2 |
| Lug | same half width on both sides of the slit (slit/2 + 1.5 + nut slot + 2) | 15.2 wide, 14.2 from the axis |
| Screw length | longest stock length through the nut that does not stick out of the lug | M4 × 14 |

## To test

- Clamping force and whether 0.3 of bore clearance slides on and off the owner's posts easily.
- Whether the ring cracks at the slit when tightened in PETG-CF (if so: PETG, or a thicker `ring_wall`).
