"""From a RAW photo to a one-dimensional spectrum.

The sensor is read as it is: linear counts, no demosaicing, no white balance.
A spectrum has one value per sensor column. The red, green and blue pixels are
kept apart (they tell roughly the colour of a line) and their mean is the
signal: at one column the light has a single wavelength, so the quotient of two
such signals is the transmittance, whatever the filters of the sensor do.
"""
import datetime
import struct
import threading
import zlib
from collections import OrderedDict
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

GROUP = 16            # rows averaged together before the tilt is corrected
SATURATION = 15000    # counts; the a6600 is linear up to 15360
EXTENSIONS = (".arw", ".npz")


class SpectroError(Exception):
    """A problem to show to the user, in Spanish."""


@dataclass
class Frame:
    raw: np.ndarray          # rows x columns, RGGB
    black: float
    exposure: float          # seconds, nominal
    iso: float
    time: str = ""


@dataclass
class Reduced:
    """Mean counts per pixel over the band, black subtracted."""
    r: np.ndarray
    g: np.ndarray
    b: np.ndarray
    total: np.ndarray
    sem: np.ndarray          # standard error of `total`
    saturated: np.ndarray    # columns with clipped pixels
    exposure: float
    iso: float
    n: int = 1
    notes: list = field(default_factory=list)

    @property
    def gain(self):
        return self.exposure * self.iso / 100


def load(path):
    path = Path(path)
    try:
        if path.suffix.lower() == ".npz":      # simulated frame (demo.py)
            with np.load(path) as z:
                return Frame(z["raw"], float(z["black"]), float(z["exposure"]),
                             float(z["iso"]), str(z["time"]))
        import rawpy
        with rawpy.imread(str(path)) as r:
            if r.raw_pattern is None or r.raw_pattern.tolist() != [[0, 1], [3, 2]]:
                raise SpectroError(f"{path.name}: el patrón de color del sensor no es RGGB.")
            other = r.other
            t = other.timestamp
            return Frame(r.raw_image_visible.copy(), float(np.mean(r.black_level_per_channel)),
                         float(other.shutter_speed), float(other.iso_speed),
                         t.isoformat() if isinstance(t, datetime.datetime) else "")
    except SpectroError:
        raise
    except FileNotFoundError:
        raise SpectroError(f"No encuentro {path.name}.")
    except Exception as e:
        raise SpectroError(f"No pude leer {path.name} (¿se está copiando todavía?): {e}")


def groups(frame, band):
    """The band in groups of rows: their middles and, for each of the four
    Bayer positions, an array groups x (columns / 2)."""
    h, w = frame.raw.shape
    y0 = max(0, int(band[0])) // 2 * 2
    k = (min(h, int(band[1])) - y0) // GROUP
    if k < 4:
        raise SpectroError("La franja elegida es demasiado angosta.")
    a = frame.raw[y0:y0 + k * GROUP].reshape(k, GROUP, w).astype(np.float32)
    out = {}
    for r in (0, 1):
        for c in (0, 1):
            s = a[:, r::2, c::2]
            # mean without the extremes: hot pixels and cosmic rays fall out
            s = (s.sum(1) - s.max(1) - s.min(1)) / (s.shape[1] - 2)
            out[r, c] = s - frame.black
    y = y0 + GROUP * (np.arange(k) + 0.5)
    return y, out


def shift_at(tilt, y):
    """Sideways displacement (px) of a slit image at row y."""
    if not tilt:
        return np.zeros_like(np.asarray(y, float))
    d = np.asarray(y, float) - tilt["yc"]
    return tilt["a"] * d + tilt["b"] * d * d


def _straighten(y, sub, w, tilt):
    x = np.arange(w, dtype=float)
    s = shift_at(tilt, y)
    out = {}
    for (r, c), a in sub.items():
        xs = np.arange(c, w, 2, dtype=float)
        out[r, c] = np.array([np.interp(x + s[k], xs, a[k]) for k in range(len(y))])
    return out


def reduce(frame, band, tilt=None):
    h, w = frame.raw.shape
    y, sub = groups(frame, band)
    full = _straighten(y, sub, w, tilt)
    r, b = full[0, 0], full[1, 1]
    g = (full[0, 1] + full[1, 0]) / 2
    t = (r + 2 * g + b) / 4
    mean = t.mean(0)
    # what each group has beyond its share of the light is noise
    share = t @ mean / max(float(mean @ mean), 1e-9)
    sem = (t - share[:, None] * mean).std(0, ddof=1) / np.sqrt(len(y))
    sem = np.convolve(np.pad(sem, 7, mode="edge"), np.ones(15) / 15, "valid")

    y0, y1 = int(y[0] - GROUP / 2), int(y[-1] + GROUP / 2)
    clipped = (frame.raw[y0:y1] >= SATURATION).sum(0) > 0.01 * (y1 - y0)
    reach = 2 + int(np.ceil(np.abs(shift_at(tilt, y)).max()))
    saturated = np.convolve(clipped, np.ones(2 * reach + 1), "same") > 0
    return Reduced(r.mean(0), g.mean(0), b.mean(0), mean, sem, saturated,
                   frame.exposure, frame.iso)


def auto_band(frame):
    """Rows where the light of the slit falls, without its edges."""
    h, w = frame.raw.shape
    k = h // GROUP
    p = frame.raw[:k * GROUP, ::4].reshape(k, -1).astype(np.float32).mean(1) - frame.black
    p = np.array([np.median(p[max(0, i - 2):i + 3]) for i in range(k)])
    lo, hi = np.percentile(p, 2), np.percentile(p, 98)
    if hi - lo < max(1.0, 0.2 * abs(lo)):        # the slit fills the height, or there is no light
        return [int(h * 0.2), int(h * 0.8)]
    on = p > lo + 0.6 * (hi - lo)
    best = (0, 0)
    start = None
    for i, v in enumerate(list(on) + [False]):
        if v and start is None:
            start = i
        elif not v and start is not None:
            if i - start > best[1] - best[0]:
                best = (start, i)
            start = None
    a, b = best[0] * GROUP, best[1] * GROUP
    trim = int((b - a) * 0.08)
    if b - a - 2 * trim < 6 * GROUP:
        return [int(h * 0.2), int(h * 0.8)]
    return [a + trim, b - trim]


def measure_tilt(frame, band, blocks=24):
    """Tilt and curvature of the lines along the slit, or None if the light has
    no lines. A feature at column x in the middle of the band is at
    x + a d + b d^2 in the row d from the middle."""
    w = frame.raw.shape[1]
    y, sub = groups(frame, band)
    full = _straighten(y, sub, w, None)
    t = sum(full.values()) / 4
    n = min(blocks, len(y))
    parts = np.array_split(np.arange(len(y)), n)
    yb = np.array([y[p].mean() for p in parts])
    c = np.array([t[p].mean(0) for p in parts])
    kernel = np.ones(121) / 121
    c = np.array([np.convolve(v, np.ones(5) / 5, "same") - np.convolve(v, kernel, "same") for v in c])
    c[:, :80] = c[:, -80:] = 0
    yc = float((band[0] + band[1]) / 2)
    tilt = {"yc": yc, "a": 0.0, "b": 0.0}
    x = np.arange(w, dtype=float)
    reach = 80
    quality = 0.0
    for _ in range(4):
        s0 = shift_at(tilt, yb)
        moved = np.array([np.interp(x + s0[i], x, c[i]) for i in range(n)])
        ref = moved.mean(0) if _ else moved[n // 2]
        fr = np.conj(np.fft.rfft(ref, 2 * w))
        ds, q = np.zeros(n), np.zeros(n)
        for i in range(n):
            cc = np.fft.irfft(np.fft.rfft(moved[i], 2 * w) * fr, 2 * w)
            cc = np.concatenate([cc[-reach:], cc[:reach + 1]])
            j = int(np.argmax(cc))
            if 0 < j < 2 * reach:
                l, m, u = cc[j - 1], cc[j], cc[j + 1]
                ds[i] = j - reach + 0.5 * (l - u) / (l - 2 * m + u)
                q[i] = m / max(1e-9, np.linalg.norm(moved[i]) * np.linalg.norm(ref))
        ok = q > 0.5
        quality = float(np.median(q))
        if ok.sum() < max(5, n // 2):
            return None
        d = (yb - yc)[ok]
        A = np.stack([d, d * d, np.ones_like(d)], 1)
        coef = np.linalg.lstsq(A, (ds + s0)[ok], rcond=None)[0]
        res = (ds + s0)[ok] - A @ coef
        keep = np.abs(res) < max(0.5, 3 * np.median(np.abs(res)))
        if keep.sum() >= 5:
            coef = np.linalg.lstsq(A[keep], (ds + s0)[ok][keep], rcond=None)[0]
        tilt["a"], tilt["b"] = float(coef[0]), float(coef[1])
    if quality < 0.8:
        return None
    return tilt


_cache = OrderedDict()
_lock = threading.Lock()


def _cached(key, make, size=60):
    with _lock:
        if key in _cache:
            _cache.move_to_end(key)
            return _cache[key]
    value = make()
    with _lock:
        _cache[key] = value
        while len(_cache) > size:
            _cache.popitem(last=False)
    return value


def reduce_files(paths, band, tilt=None):
    """Mean of several photos, each one per unit of exposure."""
    if not paths:
        raise SpectroError("Elegí al menos una foto.")
    tkey = tuple(tilt.values()) if tilt else None
    parts = []
    for p in map(Path, paths):
        if not p.exists():
            raise SpectroError(f"No encuentro {p.name}.")
        key = (str(p), p.stat().st_mtime_ns, tuple(band), tkey)
        parts.append(_cached(key, lambda p=p: reduce(load(p), band, tilt)))
    if len({len(q.total) for q in parts}) > 1:
        raise SpectroError("Las fotos elegidas no tienen el mismo tamaño.")
    if len(parts) == 1:
        return parts[0]
    gain = np.mean([q.gain for q in parts])
    mean = lambda name: np.mean([getattr(q, name) * (gain / q.gain) for q in parts], 0)
    sem = np.sqrt(np.sum([(q.sem * gain / q.gain) ** 2 for q in parts], 0)) / len(parts)
    iso = parts[0].iso
    out = Reduced(mean("r"), mean("g"), mean("b"), mean("total"), sem,
                  np.any([q.saturated for q in parts], 0), gain * 100 / iso, iso, len(parts))
    if len({(round(q.exposure, 6), q.iso) for q in parts}) > 1:
        out.notes.append("Las fotos promediadas tienen distinta exposición o ISO.")
    return out


def info(path):
    """Exposure, ISO and time of a photo."""
    path = Path(path)
    key = ("info", str(path), path.stat().st_mtime_ns)

    def make():
        if path.suffix.lower() == ".npz":
            with np.load(path) as z:
                return {"exposure": float(z["exposure"]), "iso": float(z["iso"]), "time": str(z["time"])}
        import rawpy
        with rawpy.imread(str(path)) as r:
            o = r.other
            return {"exposure": float(o.shutter_speed), "iso": float(o.iso_speed),
                    "time": o.timestamp.isoformat() if o.timestamp else ""}
    return _cached(key, make, 2000)


def png(rgb):
    """PNG bytes of a rows x columns x 3 uint8 array."""
    h, w, _ = rgb.shape
    lines = np.concatenate([np.zeros((h, 1), np.uint8), rgb.reshape(h, -1)], 1).tobytes()
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(lines, 3)) + chunk(b"IEND", b""))


def preview(path, step=8):
    """Small colour picture of a photo, stretched to its brightest part."""
    f = load(path)
    h, w = (n // step * step for n in f.raw.shape)
    a = f.raw[:h, :w].astype(np.float32) - f.black
    cell = lambda r, c: a[r::2, c::2].reshape(h // step, step // 2, w // step, step // 2).mean((1, 3))
    rgb = np.stack([cell(0, 0) * 1.6, (cell(0, 1) + cell(1, 0)) / 2, cell(1, 1) * 1.4], 2)
    top = max(np.percentile(rgb, 99.8), 20)
    return png((np.clip(rgb / top, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
