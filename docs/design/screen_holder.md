# Design: post-mounted screen holder (`screen_holder`)

Status: **agreed with the owner (2026-12-17), implemented in `parts/screens/screen_holder.scad`, printed and working.**

**Print result (owner, 2026-12-18): works perfectly** (defaults: `card_t` 3, `rib_interference` 0.3).

A small base that holds a flat viewing screen upright on a post, like Thorlabs EDU-VS1 / EDU-VS2/M (the owner's reference drawings, 2026-12-17: a 75 × 75 × 3 screen pressed into a 40 × 15 × 12 base with a round boss in the middle, M4 in the bottom). The screen is the owner's own card (300 g/m² paper glued on a rigid board, ≈ 3 mm), so OptSys makes only the holder: the card is pressed into a slot and held by printed crush ribs, and changing it means pulling one out and pushing another in.

## Agreed decisions (owner, 2026-12-17)

- **Simple, like Thorlabs, fitted by the print:** no clamp, no screw on the card. The card is a press fit in a slot; how tight is set by parameters (`card_t`, `rib_interference`) and a reprint of the small base.
- **Crush ribs on the back wall only.** The front wall is flat and is the reference: the card's front face (the screen) sits in the same plane whatever its real thickness.
- **Post screw like the cage post mount:** one M4 cap screw from above, its head in a Ø8 counterbore, `post_floor` 4 under the head, straight into the post's M4 tapped top. No captive nut.
- **The holder only:** the card is not generated (the owner cuts and glues his own).
- Parametric card thickness, default 3.
- Single material, chamfered edges, as on the other parts.

## Geometry

Coordinates: optical axis +Z through the origin, which is the **centre of the screen face**; the screen faces +Z (toward the light), the card lies in z = −`card_t` … 0. The post is along −Y, under the base.

| Feature | Rule | Default |
|---|---|---|
| Slot | width `card_t` + `slot_clearance`, from the front reference face (z = 0) back; open at both ends along X, so the card can be wider than the base | 3 + 0.3 = 3.3 |
| Slot depth | `slot_depth` above the slot floor | 7 |
| Base | `base_w` × `base_d`, centred on the slot | 40 × 15 (walls 5.85) |
| Boss | round, Ø`boss_d` on the post axis, joined to the base with fillets (`boss_fillet`); 0 = none | Ø18, fillets 3 |
| Crush ribs | 2, on the back wall at x = ±`rib_x`, vertical (along the insertion), round tip r `rib_r`, standing `slot_clearance` + `rib_interference` out of the wall, so the card is squeezed by `rib_interference`; they fade to nothing over `rib_lead` at the top | ±14, r 1, interference 0.3, lead 1.5 |
| Slot lead-in | 45° chamfer `slot_chamfer` on both top edges of the slot | 0.6 |
| Post screw | vertical M4 at x = 0, under the middle of the slot: hole Ø`post_hole_d` through `post_floor`, counterbore Ø`post_cb_d` from there **up through the top** (the head and the hex key go in from above, the slot alone is too narrow) | Ø4.5, Ø8, floor 4 |
| Slot floor | `post_floor` + head (4) + 0.5 above the base face, so the card rests above the screw head | 8.5 |
| Height | slot floor + `slot_depth` | 15.5 |

The base is taller than Thorlabs' (12) because the M4 head sits under the card.

**Using it:** screw the base onto the post first (the card covers the counterbore), then press the card in. To turn the screen on the post, pull the card, loosen, turn, tighten.

**Centre height:** the screen centre is slot floor + `card_h`/2 above the top of the post (46 with a 75 high card); echo it, so the post can be chosen for a given beam height. `card_w` and `card_h` only draw the ghost card and feed the echo; if the card is narrower than the ribs reach, an assert says so.

## Output and echo

- `part` = `holder` (print orientation: base face on the bed, slot up) | `assembly` (holder, ghost card and post), `show_dims`.
- Echo: slot width and depth, squeeze, screen centre above the post top, base size, post screw length (≈ M4 × 10).
- Asserts: ribs inside the base and clear of the counterbore, rib tip within its radius, walls ≥ 1.2 beside the counterbore, card wide enough to reach both ribs.

## Printing

Standing on its base face, slot up, single material (PETG-CF is fine: the screen is the card, not the holder). The ribs are vertical columns, so their size comes from the XY accuracy of the printer, which is what sets the squeeze. No supports: the counterbore and the slot open upward.

## To test

- Press fit with the owner's 3 mm card: measure the card first and set `card_t` to it; if it is loose or too hard to push, reprint the base with another `rib_interference` (0.3 is a first guess; the ribs crush the board's surface, so a soft card takes more).
- Whether two ribs are enough to keep a 75 mm card from rocking, or the card wants a deeper slot.
