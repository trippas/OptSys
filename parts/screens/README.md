# Screen holder

*Part of [OptSys](../../README.md).*

![Screen holder with a 75 x 75 x 3 card on a post](../../docs/screen_holder.png)

A small base that holds a flat viewing screen upright on a post, like Thorlabs EDU-VS1 / EDU-VS2/M. The screen is **your own card**: paper glued on a rigid board, a plastic sheet, a fluorescent card... OptSys prints only the holder. The card is pressed into a slot and stays there; to change it, pull it out and press another in. Design note: [`docs/design/screen_holder.md`](../../docs/design/screen_holder.md).

## How it works

- **Slot with crush ribs:** the slot is `card_t` + `slot_clearance` wide (3 + 0.3) and `slot_depth` (7) deep, open at both ends, so the card can be wider than the base. Two vertical ribs with a round tip (r 1) on the **back wall**, at x = ±14, stand out far enough to squeeze the card by `rib_interference` (0.3). They fade out toward the top, under a 0.6 lead-in chamfer, so the card starts easily.
- **Flat front wall = reference:** the ribs push the card against it, so the **screen face** is always in the same plane, whatever the real thickness of the card.
- **Post:** one **M4 cap screw** from above, its head in a Ø8 counterbore that opens on the top, straight into the M4 tapped top of the post (no nut), as on the cage post mount. The head sits under the card, so **screw the base onto the post first**, then press the card in. To turn the screen on the post, pull the card, loosen, turn and tighten.
- **Screen centre height:** slot floor (8.5) + half the card height above the top of the post: **46 mm** with a 75 mm card. The console prints it, so you can pick the post for a given beam height.

## Hardware

- 1× M4 × 10 cap screw (ISO 4762): `post_floor` 4 + about 6 mm into the post.

## Printing

Standing on its base face, slot up, single material (PETG-CF is fine: the screen is the card). No supports. The ribs print as vertical columns, so their size comes from the XY accuracy of the printer, which is what sets the squeeze.

## Fitting your card

1. Measure the card and set `card_t` to it.
2. Print the base and press the card in. Too loose: raise `rib_interference`; too hard to push: lower it. The base is small and quick to reprint.
3. A soft card (paper on cardboard) lets the ribs sink into it, so it may want more squeeze than a hard plastic one.

## Parameters

| Group | Parameters |
|---|---|
| Output | `part` (assembly with ghost card and post, holder in print orientation), `show_dims` |
| Card | `card_t` 3, `card_w` 75, `card_h` 75 (width and height only draw the ghost card and give the centre height; an assert checks that the card reaches both ribs) |
| Grip | `slot_depth` 7, `slot_clearance` 0.3, `rib_interference` 0.3, `rib_x` 14, `rib_r` 1, `rib_lead` 1.5, `slot_chamfer` 0.6 |
| Post screw | `post_hole_d` 4.5, `post_cb_d` 8, `post_floor` 4 |
| Shape | `base_w` 40, `base_d` 15, `boss_d` 18 (0 = none), `boss_fillet` 3, `edge_chamfer` 0.5 |

## To test

Not printed yet. Check the press fit with your card (and the `rib_interference` that suits it), and whether two ribs keep a 75 mm card from rocking or it wants a deeper slot.
