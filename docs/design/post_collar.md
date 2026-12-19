# Design: post collar (`post_collar`)

Status: **implemented in `parts/accessories/post_collar.scad` (2026-12-18; revised 2026-12-19: head seat, smaller lug), not printed yet.** Asked for by the owner from a list of bench accessories (2026-12-18); the details below were Claude's defaults, to confirm with the first print.

A split ring clamped on a post, like Thorlabs R2 / Newport post collars. It sits on the top of the post holder, so a post taken out goes back in at the same height and the beam height is kept.

## Decisions

- **Split ring with a tangential screw**, not a radial set screw: the ring closes round the post and does not mark it.
- **Stock socket head cap screw + captive nut** (OptSys rule: captive nuts, no inserts). The head sits flush in a seat on the head side (owner, 2026-12-19), tightened with a hex key. M4 by default, M3 selectable.
- **Post diameter as a number**, default **Ø10** (the owner's posts); Ø12.7 for metric optical posts.
- Single material, printed flat on its bottom face, which is the face that rests on the post holder (the flattest face of the print).

## Geometry

Coordinates: post axis +Z, bottom face at z = 0; slit and lug toward +Y, screw along X.

| Feature | Rule | Default |
|---|---|---|
| Bore | `post_d` + `bore_clearance` (diametral), chamfered at both ends by `edge_chamfer` (lead-in) | Ø10.3 |
| Ring | wall `ring_wall`, height `collar_h` (the nut slot needs its across-flats + `nut_clearance` + 2 × 2) | 4, 12 → Ø18.3 × 12 |
| Slit | `slit_w` from the bore out through the lug; when the bore closes on the post the slit keeps slit_w − π · clearance (assert ≥ 0.3) | 1.5 (0.56 left) |
| Screw | along X at mid-height; y set so the hole keeps 1.5 to the bore and the nut slot corner nearest the axis keeps 2.5 to it; round horizontal hole | M4, y 11.2 |
| Head seat | counterbore head diameter + 1, as deep as the head (head flush), 2 from the slit face (the head bears on it); carried out past the ring so the key gets in | M4: Ø8 × 4, 2 to the faces |
| Nut | flat slot dropped in from the top face, 2 from the slit face (the nut is pulled against it); 3.5 of wall to the outer face and to the lug end (the OptSys nut rule), 2.5 to the bore; floor 2.45 | M4, clearance 0.2 |
| Lug | head side slit/2 + 2 + head height; nut side slit/2 + 2 + nut slot + 3.5; outer corners rounded r 2 | 16.4 wide (6.8 + 9.6), 18.8 from the axis |
| Screw length | longest stock length from the head seat through the nut that does not stick out of the lug once the slit has closed on the post | M4 × 10 (M3 × 10) |

The first version (collar 10 high, 1.5 / 2 / 1.2 of wall round the nut) left the nut slot 0.17 from the bore and 1.2 from the lug end: the owner found the nut too close to the edges (2026-12-19), so the walls above. The second (lug 19.2, symmetric, the head on the flat face) was a bit large: the owner asked for a seat for the cap screw head and a clamp lug no bigger than needed (2026-12-19). The 8.9 mm of solid behind the head became a Ø8 × 4 seat behind a 2 mm wall (the nut side keeps its walls), so the lug is 16.4 and the screw M4 × 10.

## To test

- Clamping force and whether 0.3 of bore clearance slides on and off the owner's posts easily.
- Whether the ring cracks at the slit when tightened in PETG-CF (if so: PETG, or a thicker `ring_wall`).
- Whether the 2 mm walls behind the head and the nut bow or crack when tightened (if so: `head_wall` / `nut_in` 3, lug + 1 on each side), and how flush the head sits in the printed horizontal seat.
