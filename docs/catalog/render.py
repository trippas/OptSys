"""Draws the catalogue images with the published part viewer, from the .scad files of this folder:
    python render.py part | part:view ...   these images      --all       every part (minutes)
    python render.py --changed              only lists the parts that changed since they were drawn; draws nothing
--draft: coarse curves, much faster. PORT: another first port, to run two at once.
Each image goes to img/<part>_<view>.png; the components it numbers, to data.json."""
import base64, json, os, re, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from chrome import Chrome
from shots import SHOTS, SKIP
from sources import digest, local, report, text

here = Path(__file__).parent
SITE = os.environ.get("VIEWER", "https://trippas.github.io/OptSys/")
only = {}
for a in sys.argv[1:]:
    if not a.startswith("-"):
        only.setdefault(a.split(":")[0], set()).update(a.split(":")[1:])
DATA = here / "data.json"
data = json.loads(DATA.read_text(encoding="utf-8")) if DATA.exists() else {}
if "--changed" in sys.argv:
    sys.exit(report(SHOTS, data.get("drawn", {}), SKIP))
bad = [k for k in only if k not in SHOTS] + [f"{k}:{v}" for k, vs in only.items() if k in SHOTS for v in vs if v not in SHOTS[k]["views"]]
if bad or not (only or "--all" in sys.argv):
    sys.exit(f"Not in shots.py: {', '.join(bad)}" if bad else __doc__)
FILES = json.dumps(local())
# the enlarger lenses of the workshop, with the code that draws them
LENSES = "\n".join([text("viewer/src/geo.js"), text("workshop/src/common.js"), text("workshop/src/shapes.js")]
                   + [f"(() => {{\n{text(f'workshop/parts/{f}.js')}\n}})();" for f in ("enlarger", "enlarger_metal")])
(here / "img").mkdir(exist_ok=True)
PORT = int(os.environ.get("PORT", 9340))


def job(k, parts):
    out = {}
    c = Chrome(os.path.join(tempfile.gettempdir(), f"optsys_catalog_{PORT + k}"), port=PORT + k)
    try:
        c.cmd("Page.navigate", url=SITE)
        c.wait("!!window.VIEWER?.cur?.d")
        c.js("VIEWER.setLang('es')")
        c.js(f"Object.assign(VIEWER.FILES(), {FILES});0")
        c.js((here / "shot.js").read_text(encoding="utf-8") + "\n;0")
        c.js(f"CAT.load({json.dumps(LENSES)});0")
        for part in parts:
            p = SHOTS[part]
            out[part] = {}
            for view, s in p["views"].items():
                if only.get(part) and view not in only[part]:
                    continue
                t = time.time()
                s = {"path": p["path"], "names": p.get("names", {}), **p.get("all", {}), **({"fine": False} if "--draft" in sys.argv else {}), **s}
                try:
                    r = c.js(f"CAT.shot({json.dumps(s)})")
                except Exception as e:
                    print("FAIL", part, view, str(e)[:600], flush=True)
                    continue
                for ext, a in (("png", "'image/png'"),):
                    d = c.js(f"CAT.data({a})")
                    (here / "img" / f"{part}_{view}.{ext}").write_bytes(base64.b64decode(d.split(",", 1)[1]))
                dump = r.pop("dump")
                if "--dump" in sys.argv:
                    print(part, view, " | ".join(dump))
                r["caption"] = s.get("caption", "")
                out[part][view] = r
                hid = [o["name"] for o in r["list"] if not o["seen"]] if s.get("num") else []
                print(f"ok {part}_{view} {time.time() - t:.1f}s", "HIDDEN " + ", ".join(hid) if hid else "",
                      "CHECK " + "; ".join(r["checks"]) if r["checks"] else "", flush=True)
    finally:
        c.close()
    return out


todo = [p for p in SHOTS if not only or p in only]
N = min(4, len(todo))
with ThreadPoolExecutor(N) as ex:
    done = list(ex.map(lambda k: job(k, todo[k::N]), range(N)))
for r in done:
    for part, views in r.items():
        data.setdefault(part, {}).update(views)
        if len(views) == len(SHOTS[part]["views"]) and "--draft" not in sys.argv:   # every view, final quality
            data.setdefault("drawn", {})[part] = digest(SHOTS[part]["path"])
DATA.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
