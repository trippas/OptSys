"""The .scad files of the working copy: what the images are drawn from, and which parts changed since they were drawn."""
import hashlib, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def text(rel):
    return (ROOT / rel).read_text(encoding="utf-8").replace("\r\n", "\n")


def local():
    """Every file the viewer reads, as it is in this folder: {path: text}."""
    return {p.relative_to(ROOT).as_posix(): text(p) for d in ("parts", "lib") for p in (ROOT / d).rglob("*")
            if p.suffix == ".scad" or (p.suffix == ".json" and d == "parts")}


def deps(rel, seen=None):
    seen = {} if seen is None else seen
    for m in re.findall(r"^\s*(?:use|include)\s*<([^>]+)>", text(rel), re.M):
        d = (ROOT / rel).parent.joinpath(m).resolve().relative_to(ROOT).as_posix()
        if d not in seen:
            seen[d] = 1
            deps(d, seen)
    return sorted(seen)


def digest(rel):
    """[hash of the part, hash of the lib/ files it uses]"""
    h = lambda t: hashlib.sha1(t.encode()).hexdigest()[:12]
    return [h(text(rel)), h("".join(map(text, deps(rel))))]


def report(shots, drawn, skip):
    """Prints what changed since the images were drawn. Opens no browser."""
    out = {"changed": [], "only lib/ changed": [], "file not found": []}
    for k, s in shots.items():
        if k == "portada":
            continue
        if not (ROOT / s["path"]).exists():
            out["file not found"].append(f'{k} ({s["path"]})')
            continue
        now, was = digest(s["path"]), drawn.get(k)
        if not was or was[0] != now[0]:
            out["changed"].append(k)
        elif was[1] != now[1]:
            out["only lib/ changed"].append(k)
    known = {s["path"] for s in shots.values()}
    out["not in the catalogue"] = sorted(p for p in local() if p.startswith("parts/") and p.endswith(".scad") and p not in known and not any(x in p for x in skip))
    for k, v in out.items():
        print(f"{k}: {', '.join(v) or '-'}")
