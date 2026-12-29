"""Local web server of the program: only this computer can reach it."""
import csv
import datetime
import io
import json
import math
import re
import subprocess
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import numpy as np

from . import calibrate as cb
from . import demo, frames, lines, measure
from .frames import SpectroError

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
CONFIG = ROOT / "config.json"
DEFAULT_FOLDER = Path.home() / "Pictures" / "Espectrometro"
PORT = 8765


def _read(path, default):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default
    except ValueError:
        raise SpectroError(f"El archivo {Path(path).name} está dañado.")


def _write(path, data):
    tmp = Path(str(path) + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    tmp.replace(path)


def _plain(v):
    """To JSON: arrays to lists, and what is not a number to null."""
    if isinstance(v, np.ndarray):
        v = v.tolist()
    if isinstance(v, dict):
        return {k: _plain(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [_plain(x) for x in v]
    if isinstance(v, (bool, np.bool_)):
        return bool(v)
    if isinstance(v, (float, np.floating)):
        return float(f"{v:.6g}") if math.isfinite(v) else None
    if isinstance(v, np.integer):
        return int(v)
    return v


class App:
    """The state of the program. The photos are in a folder; the calibration and
    the saved measurements, in its subfolder `espectros`."""

    def __init__(self, config=CONFIG):
        self.config = Path(config)
        c = _read(self.config, {})
        self.lock = threading.RLock()
        self.open(c.get("folder") or DEFAULT_FOLDER)

    def open(self, folder):
        folder = Path(folder).expanduser()
        if not folder.is_absolute():
            raise SpectroError("Escribí la ruta completa de la carpeta.")
        try:
            (folder / "espectros").mkdir(parents=True, exist_ok=True)
        except OSError as e:
            raise SpectroError(f"No puedo usar esa carpeta: {e}")
        self.folder = folder
        self.data = folder / "espectros"
        self.settings = {"band": None, "optics": dict(cb.DEFAULT_OPTICS),
                         **_read(self.data / "ajustes.json", {})}
        self.cal = _read(self.data / "calibracion.json", None)
        self.response = _read(self.data / "intensidad.json", None)
        _write(self.config, {"folder": str(folder)})

    # --- files

    def photo(self, name):
        """A photo of the folder, by its name only."""
        if not isinstance(name, str) or name != Path(name).name or Path(name).suffix.lower() not in frames.EXTENSIONS:
            raise SpectroError("Nombre de foto inválido.")
        return self.folder / name

    def photos(self, names):
        return [self.photo(n) for n in names or []]

    def files(self):
        out = []
        for p in self.folder.iterdir():
            if p.suffix.lower() in frames.EXTENSIONS and p.is_file():
                st = p.stat()
                out.append({"name": p.name, "mtime": st.st_mtime, "size": st.st_size})
        return sorted(out, key=lambda f: (-f["mtime"], f["name"]))[:300]

    def save_settings(self):
        _write(self.data / "ajustes.json", self.settings)

    # --- spectra

    def band(self, name):
        if not self.settings["band"]:
            self.settings["band"] = frames.auto_band(frames.load(self.photo(name)))
            self.save_settings()
        return self.settings["band"]

    def reduced(self, names):
        if not names:
            return None
        band = self.band(names[0])
        return frames.reduce_files(self.photos(names), band, self.cal.get("tilt") if self.cal else None)

    def need_cal(self, reduced):
        if not self.cal:
            raise SpectroError("Primero calibrá la longitud de onda (pestaña Calibrar).")
        if self.cal["width"] != len(reduced.total):
            raise SpectroError("La calibración es de fotos de otro tamaño.")
        return self.cal

    def set_cal(self, cal):
        """A new calibration, or None. The response stays: it goes by wavelength."""
        self.cal = cal
        path = self.data / "calibracion.json"
        if cal:
            _write(path, _plain_exact(cal))
        else:
            path.unlink(missing_ok=True)

    # --- requests

    def state(self, _):
        return {"folder": str(self.folder), "files": self.files(), "settings": self.settings,
                "calibration": self.cal, "response": self.response and {
                    k: self.response[k] for k in ("temperature", "date", "files", "nm", "value")},
                "sources": [{"id": k, "name": v["name"]} for k, v in lines.SOURCES.items()],
                "lines": lines.all_lines(), "saved": self.saved()}

    def poll(self, _):
        return {"folder": str(self.folder), "files": self.files()}

    def folder_set(self, q):
        self.open(q["folder"])
        return self.state(q)

    def folder_pick(self, q):
        code = ("import tkinter as t;from tkinter import filedialog as f;r=t.Tk();r.withdraw();"
                "r.attributes('-topmost',1);import sys;"
                "print(f.askdirectory(initialdir=sys.argv[1],title='Carpeta de las fotos'))")
        r = subprocess.run([sys.executable, "-X", "utf8", "-c", code, str(self.folder)],
                           capture_output=True, encoding="utf-8")
        if r.stdout.strip():
            self.open(r.stdout.strip())
        return self.state(q)

    def demo(self, q):
        self.open(demo.write(ROOT / "demo"))
        return self.state(q)

    def settings_set(self, q):
        if "band" in q:
            b = q["band"]
            if b is not None:
                b = [int(b[0]), int(b[1])]
                if b[1] - b[0] < 5 * frames.GROUP or b[0] < 0:
                    raise SpectroError("La franja elegida es demasiado angosta.")
            self.settings["band"] = b
            if b is None and q.get("file"):
                self.band(q["file"])
        if "optics" in q:
            o = {k: float(q["optics"][k]) for k in cb.DEFAULT_OPTICS}
            if not (50 <= o["grooves"] <= 3600 and 0 <= o["arms"] <= 120 and 10 <= o["focal"] <= 1000
                    and 0.0005 < o["pixel"] < 0.05):
                raise SpectroError("Hay un valor de la óptica fuera de rango.")
            self.settings["optics"] = o
        self.save_settings()
        return {"settings": self.settings}

    def info(self, q):
        return {"info": {n: frames.info(self.photo(n)) for n in q["files"][:300]}}

    def raw(self, q):
        s, d = self.reduced(q["files"]), self.reduced(q.get("dark"))
        if s is None:
            raise SpectroError("Elegí al menos una foto.")
        cal = self.cal if self.cal and self.cal["width"] == len(s.total) else None
        return {**measure.raw_view(s, d, cal), "band": self.settings["band"]}

    def calibrate_auto(self, q):
        """Recognize a lamp. With `add`, its lines join those already there."""
        if q["source"] not in lines.SOURCES:
            raise SpectroError("Lámpara desconocida.")
        band = self.band(q["files"][0]) if q.get("files") else None
        paths = self.photos(q.get("files"))
        if not paths:
            raise SpectroError("Elegí la foto de la lámpara.")
        optics = self.settings["optics"]
        keep = bool(q.get("add")) and self.cal
        tilt = self.cal.get("tilt") if keep else None
        if not keep:
            tilt = frames.measure_tilt(frames.load(paths[0]), band)
        s = frames.reduce_files(paths, band, tilt)
        dark = self.photos(q.get("dark"))
        if dark:
            d = frames.reduce_files(dark, band, tilt)
            k = s.gain / d.gain
            s = frames.Reduced(s.r - k * d.r, s.g - k * d.g, s.b - k * d.b, s.total - k * d.total,
                               np.hypot(s.sem, k * d.sem), s.saturated, s.exposure, s.iso, s.n)
        width = len(s.total)
        points, sign, unsure = cb.identify(s, q["source"], optics, width)
        burnt = [p["label"] + f" {p['nm']:.1f}" for p in points if s.saturated[int(round(p["px"]))]]
        old = [p for p in self.cal["points"] if p.get("source") != q["source"]] if keep else []
        cal = cb.fit(old + points, width, optics, sign)
        cal.update(tilt=tilt, date=_now())
        notes = []
        if unsure:
            notes.append("El patrón de líneas es ambiguo: verificá un par de líneas conocidas.")
        if burnt:
            notes.append("Líneas quemadas, con posición menos precisa: " + ", ".join(burnt) + ".")
        if tilt is None:
            notes.append("No pude medir la inclinación de las líneas.")
        if cal["rms"] > 0.4:
            notes.append("El error es grande: revisá las líneas de la tabla.")
        self.set_cal(cal)
        return {"calibration": cal, "notes": notes}

    def calibrate_points(self, q):
        """Lines chosen by hand: the whole table is sent."""
        pts = []
        for p in q["points"]:
            nm, px = float(p["nm"]), float(p["px"])
            if not 200 < nm < 1200:
                raise SpectroError("Longitud de onda fuera de rango.")
            pts.append({"px": px, "nm": nm, "sigma": float(p.get("sigma") or 0.05),
                        "label": str(p.get("label") or "")[:30], "source": str(p.get("source") or "manual")[:20]})
        if not pts:
            self.set_cal(None)
            return {"calibration": None}
        cal = cb.fit(pts, int(q["width"]), self.settings["optics"])
        if self.cal:
            tilt = self.cal.get("tilt")
        else:
            files = self.photos(q.get("files"))
            tilt = frames.measure_tilt(frames.load(files[0]), self.band(q["files"][0])) if files else None
        cal.update(tilt=tilt, date=_now())
        self.set_cal(cal)
        return {"calibration": cal}

    def response_set(self, q):
        if q.get("delete"):
            self.response = None
            (self.data / "intensidad.json").unlink(missing_ok=True)
            return {"response": None}
        t = float(q["temperature"])
        if not 1500 <= t <= 7000:
            raise SpectroError("La temperatura de color tiene que estar entre 1500 y 7000 K.")
        s = self.reduced(q.get("files"))
        if s is None:
            raise SpectroError("Elegí la foto de la lámpara.")
        r, notes = measure.make_response(s, self.reduced(q.get("dark")), self.need_cal(s), t)
        r.update(date=_now(), files=q["files"])
        self.response = r
        _write(self.data / "intensidad.json", r)
        return {"response": r, "notes": notes}

    def source(self, q):
        s = self.reduced(q.get("files"))
        if s is None:
            raise SpectroError("Elegí al menos una foto.")
        cal = self.need_cal(s)
        out = measure.source(s, self.reduced(q.get("dark")), cal, self.response, _smooth(q))
        if self.response and self.response["date"] < cal["date"]:
            out["notes"].append("La calibración de intensidad es anterior a la de longitud de onda: "
                                "si moviste la red o la cámara, repetila.")
        return out

    def filter(self, q):
        s, r = self.reduced(q.get("files")), self.reduced(q.get("ref"))
        if s is None:
            raise SpectroError("Elegí la foto con el filtro puesto.")
        if r is None:
            raise SpectroError("Falta la referencia: la misma luz sin el filtro.")
        d = self.reduced(q.get("dark"))
        return measure.filter_(s, d, r, d, self.need_cal(s), _smooth(q))

    # --- saved measurements

    def _saved_path(self, name):
        if not isinstance(name, str) or not re.fullmatch(r"[^\\/:*?\"<>|]{1,120}", name) or name.startswith("."):
            raise SpectroError("Nombre inválido.")
        return self.data / f"{name}.medida.json"

    def saved(self):
        out = []
        for p in sorted(self.data.glob("*.medida.json"), key=lambda p: -p.stat().st_mtime):
            try:
                head = json.loads(p.read_text(encoding="utf-8"))
                out.append({"name": p.name[:-len(".medida.json")], "kind": head["kind"], "date": head.get("date", "")})
            except (ValueError, KeyError):
                continue
        return out

    def save(self, q):
        """Measure again and store the result, with a CSV beside it."""
        name = re.sub(r"[\\/:*?\"<>|\x00-\x1f]", "-", str(q.get("name") or "")).strip(" .")[:80]
        if not name:
            raise SpectroError("Ponele un nombre a la medición.")
        path = self._saved_path(name)
        if path.exists() and not q.get("overwrite"):
            raise SpectroError(f"Ya hay una medición «{name}».")
        m = {"source": self.source, "filter": self.filter}[q["kind"]](q)
        m.update(name=name, date=_now(), files=q["files"], ref=q.get("ref"), dark=q.get("dark"))
        _write(path, _plain(m))
        with open(self.data / f"{name}.csv", "w", newline="", encoding="utf-8") as f:
            f.write(to_csv(m))
        return {"saved": self.saved(), "file": str(self.data / f"{name}.csv")}

    def saved_get(self, q):
        return _read(self._saved_path(q["name"]), None) or _missing()

    def saved_delete(self, q):
        self._saved_path(q["name"]).unlink(missing_ok=True)
        (self.data / f"{q['name']}.csv").unlink(missing_ok=True)
        return {"saved": self.saved()}


def _missing():
    raise SpectroError("Esa medición ya no existe.")


def _plain_exact(v):
    """Like _plain, with every digit: the calibration is read back."""
    return json.loads(json.dumps(v, default=lambda a: a.tolist()))


def _smooth(q):
    return min(20.0, max(0.0, float(q.get("smooth") or 0)))


def _now():
    return datetime.datetime.now().isoformat(timespec="minutes")


def to_csv(m):
    f = io.StringIO()
    w = csv.writer(f)
    cols = {"source": [("nm", "x"), ("relative_intensity", "y"), ("error", "error")],
            "filter": [("nm", "x"), ("transmittance", "y"), ("error", "error"), ("optical_density", "od")]}[m["kind"]]
    w.writerow([c for c, _ in cols])
    for row in zip(*(m[k] for _, k in cols)):
        if math.isfinite(row[1]):
            w.writerow([f"{row[0]:.3f}"] + [f"{v:.6g}" for v in row[1:]])
    return f.getvalue()


POST = {"/api/state": App.state, "/api/poll": App.poll, "/api/folder": App.folder_set, "/api/folder/pick": App.folder_pick,
        "/api/demo": App.demo, "/api/settings": App.settings_set, "/api/info": App.info, "/api/raw": App.raw,
        "/api/calibrate/auto": App.calibrate_auto, "/api/calibrate/points": App.calibrate_points,
        "/api/response": App.response_set, "/api/source": App.source, "/api/filter": App.filter,
        "/api/save": App.save, "/api/saved/get": App.saved_get, "/api/saved/delete": App.saved_delete}
TYPES = {".html": "text/html", ".js": "text/javascript", ".css": "text/css"}


class Handler(BaseHTTPRequestHandler):
    app = None
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def _send(self, code, body, kind):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def _json(self, code, data):
        self._send(code, json.dumps(_plain(data), ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def _local(self):
        """Refuse requests that another web page makes through the browser."""
        port = self.server.server_address[1]
        ok = self.headers.get("Host") in (f"127.0.0.1:{port}", f"localhost:{port}")
        origin = self.headers.get("Origin")
        if ok and origin and origin not in (f"http://127.0.0.1:{port}", f"http://localhost:{port}"):
            ok = False
        if not ok:
            self._send(403, b"", "text/plain")
        return ok

    def do_GET(self):
        if not self._local():
            return
        u = urlparse(self.path)
        try:
            if u.path == "/api/preview":
                path = self.app.photo(parse_qs(u.query).get("file", [""])[0])
                if not path.exists():
                    raise SpectroError("No encuentro esa foto.")
                return self._send(200, frames.preview(path), "image/png")
            f = WEB / (u.path.strip("/") or "index.html")
            if f.parent == WEB and f.suffix in TYPES and f.is_file():
                return self._send(200, f.read_bytes(), TYPES[f.suffix] + "; charset=utf-8")
            self._send(404, b"", "text/plain")
        except SpectroError as e:
            self._json(400, {"error": str(e)})

    def do_POST(self):
        body = self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 5_000_000))
        if not self._local():
            return
        call = POST.get(urlparse(self.path).path)
        if not call or not (self.headers.get("Content-Type") or "").startswith("application/json"):
            return self._send(404, b"", "text/plain")
        try:
            q = json.loads(body or b"{}")
            with self.app.lock:
                result = call(self.app, q)
            self._json(200, result)
        except SpectroError as e:
            self._json(400, {"error": str(e)})
        except (KeyError, TypeError, ValueError, IndexError) as e:
            self._json(400, {"error": f"Pedido inválido: {type(e).__name__} {e}"})
        except OSError as e:
            self._json(500, {"error": f"No pude leer o escribir un archivo: {e}"})


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False       # on Windows it would let two copies share the port


def main():
    show = "--no-browser" not in sys.argv
    url = f"http://127.0.0.1:{PORT}/"
    try:
        server = Server(("127.0.0.1", PORT), Handler)
    except OSError:
        print(f"El programa ya está abierto en {url}")
        if show:
            webbrowser.open(url)
        return
    Handler.app = App()
    print(f"Espectrómetro en {url}\nCerrá esta ventana para terminar.")
    if show:
        threading.Timer(0.5, webbrowser.open, [url]).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
