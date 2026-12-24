---
name: catalog
description: Update the illustrated catalogue of the parts (docs/catalog, web page and PDF in Spanish) for the parts that changed. Use ONLY when the owner asks for the catalogue in words or types /catalog; never on your own after changing, adding or printing a part.
argument-hint: "[part ... | all]"
---

# Update the catalogue

Parts asked for: $ARGUMENTS (empty: the ones that changed)

The catalogue is made of saved images and texts: draw only what changed, reuse the rest.
Work in `docs/catalog/`, with `PYTHONIOENCODING=utf-8`. Needs Chrome and internet (the
images are drawn by the published part viewer, fed with the `.scad` files of this folder,
so nothing has to be merged first). No Node.

1. **What changed:** `python render.py --changed` (instant, opens nothing).
   - *changed*: draw them. A part named by the owner is drawn even if it is not listed.
   - *only lib/ changed*: skip, unless that change shows in the part.
   - *not in the catalogue*: a new part. Tell the owner and add it only if they want it.
     Parts they left out are in `SKIP` (`shots.py`).
   - *file not found*: renamed or removed; ask, do not guess.
2. **Texts** (`texts.py`): compare the part's README, its row in the root README and its
   console with its entry: state, what is tested, hardware, sizes. Change only what is
   no longer true. A new print result usually needs only this: skip step 3.
3. **Images:** `python render.py <part> ...` (about 5 to 20 s per image, four at once), or
   `<part>:<view>` for one. `--all` only if the owner asks. The cover (`portada:montaje`)
   shows the small lens plate, XY plate, slit, alignment target and post mount: draw it too
   if one of them looks different. Look at the result:
   `python sheet.py <scratchpad>/sheet.png 3 <part>_<view> ...`.
   `HIDDEN` or `CHECK` in the output: look into it (a component without a number, hardware
   that touches plastic).
4. **Page and PDF:** `python build.py` (10 s). It must say `missing images: []` and
   `overflow: 0`. If the texts got longer or a part is new, check its pages:
   `pages.ps1 <pdf> <scratchpad>/pages`.
5. Say in Spanish what was updated and what was left as it was. Commit only if asked, on a
   branch. `img/` (full quality) is not in git; `web/`, the page, the PDF and `data.json` are.

New part: an entry in `SHOTS` (`shots.py`: assembled, exploded, and a section or variants
if they explain it), one in `P` and its family in `FAMILIES` (`texts.py`). Copy the closest
part. The options of a view are at the top of the functions in `shot.js`.
