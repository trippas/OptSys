# Catalogue

Illustrated manual of the parts, in Spanish: [web page](https://trippas.github.io/OptSys/catalogo/) (`catalogo.html`, published when it reaches `main`) or [`catalogo.pdf`](catalogo.pdf). Each part has its exploded view with a numbered list of hardware, how it works, how it is assembled and its sizes.

It is **not** updated with every change of a part: only when the owner asks (`/catalog` in Claude Code, [`.claude/skills/catalog`](../../.claude/skills/catalog/SKILL.md)). Between updates the part READMEs and the OpenSCAD console rule.

| File | What |
|---|---|
| `shots.py` | the parts and the views of each one |
| `texts.py` | the texts |
| `render.py` | draws the images of the parts given with the published part viewer; `--changed` lists the parts that changed since |
| `build.py` | makes `web/`, `catalogo.html` and `catalogo.pdf` |
| `data.json` | hardware lists and the state of each `.scad` when it was drawn (made by `render.py`) |
| `shot.js`, `chrome.py`, `sources.py` | used by the above. `shot.js` also draws what is not in the `.scad` files: bare lenses, a caliper, dimensions, and the EL-Nikkor lenses of the workshop (`workshop/parts/enlarger*.js`) |
| `sheet.py`, `pages.ps1` | contact sheet of images and pages of the PDF, to review them |

Needs Python (no packages) and Chrome. `img/` (full quality PNG) stays out of git.
