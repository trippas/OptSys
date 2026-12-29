"""What is measured with a spectrum: light sources and filters."""
import numpy as np

from . import calibrate as cb
from . import peaks as pk
from .frames import SpectroError

C2 = 1.438777e7        # nm K
MIN_SNR = 8            # a filter is not measured where the reference is weaker


def signal(sample, dark):
    """Counts minus dark. Returns signal, its error and notes for the user."""
    notes = list(sample.notes)
    y, e = sample.total.copy(), sample.sem.copy()
    if dark is None:
        notes.append("Sin foto oscura: la luz parásita queda sumada a la medición.")
    else:
        if len(dark.total) != len(y):
            raise SpectroError("La foto oscura no tiene el mismo tamaño.")
        k = sample.gain / dark.gain
        if abs(k - 1) > 0.02:
            notes.append("La foto oscura tiene otra exposición: la escalé. Mejor sacarla con la misma.")
        y -= k * dark.total
        e = np.hypot(e, k * dark.sem)
    if sample.saturated.any():
        notes.append("Hay zonas quemadas (en rojo): bajá la exposición.")
    elif y.max() < 300:
        notes.append("Señal muy baja: subí la exposición.")
    return y, e, notes


def smooth_nm(y, cal, nm):
    return pk.gauss(y, nm / cal["dispersion"]) if nm else y


def planck(nm, t):
    """Radiance per nm of a black body, 1 at 560 nm."""
    f = lambda w: w ** -5.0 / np.expm1(C2 / (w * t))
    return f(np.asarray(nm, float)) / f(560.0)


def make_response(sample, dark, cal, temperature):
    """Response of the instrument from a lamp of known colour temperature."""
    y, e, notes = signal(sample, dark)
    if sample.saturated.any():
        raise SpectroError("La foto de la lámpara tiene zonas quemadas: repetila con menos exposición.")
    ax = cb.axis(cal)
    y = smooth_nm(y, cal, 3)
    r = y / planck(ax, temperature)
    r /= r.max()
    good = (r > 0.02) & (y > MIN_SNR * e)
    order = np.argsort(ax)
    grid = np.arange(np.ceil(ax.min()), np.floor(ax.max()) + 0.1, 1.0)
    value = np.interp(grid, ax[order], r[order])
    ok = np.interp(grid, ax[order], good[order].astype(float)) > 0.99
    if ok.sum() < 50:
        raise SpectroError("La lámpara da muy poca señal para calibrar la intensidad.")
    # the longest stretch with signal
    edges = np.flatnonzero(np.diff(np.concatenate([[0], ok.astype(int), [0]])))
    a, b = max(zip(edges[::2], edges[1::2]), key=lambda t: t[1] - t[0])
    return {"temperature": temperature, "nm": grid[a:b].tolist(), "value": value[a:b].tolist()}, notes


# --- colour ----------------------------------------------------------------

def _cie(nm):
    """CIE 1931 2 degree observer, analytic fit (Wyman, Sloan and Shirley, 2013)."""
    def g(m, a, b):
        return np.exp(-0.5 * ((nm - m) * np.where(nm < m, a, b)) ** 2)
    x = 0.362 * g(442.0, 0.0624, 0.0374) + 1.056 * g(599.8, 0.0264, 0.0323) - 0.065 * g(501.1, 0.0490, 0.0382)
    y = 0.821 * g(568.8, 0.0213, 0.0247) + 0.286 * g(530.9, 0.0613, 0.0322)
    z = 1.217 * g(437.0, 0.0845, 0.0278) + 0.681 * g(459.0, 0.0385, 0.0725)
    return x, y, z


def _uv(nm, power):
    X, Y, Z = (float(np.trapezoid(power * c, nm)) for c in _cie(nm))
    s = X + 15 * Y + 3 * Z
    return 4 * X / s, 6 * Y / s, X / (X + Y + Z), Y / (X + Y + Z)


def colour(nm, power):
    """Chromaticity and correlated colour temperature of a spectrum."""
    grid = np.arange(np.ceil(nm[0]), np.floor(nm[-1]) + 0.1)
    # mean over 1 nm, so that narrow lines keep their energy
    c = np.concatenate([[0], np.cumsum((power[1:] + power[:-1]) / 2 * np.diff(nm))])
    p = np.interp(grid + 0.5, nm, c) - np.interp(grid - 0.5, nm, c)
    if grid[0] > 420 or grid[-1] < 680 or p.sum() <= 0:
        return None
    u, v, x, y = _uv(grid, p)
    t = np.geomspace(1500, 20000, 400)
    locus = np.array([_uv(grid, planck(grid, k))[:2] for k in t])
    d = np.hypot(locus[:, 0] - u, locus[:, 1] - v)
    i = int(np.argmin(d))
    out = {"x": x, "y": y, "cct": None, "duv": None}
    if 0 < i < len(t) - 1 and d[i] < 0.05:
        a, b, c3 = d[i - 1] ** 2, d[i] ** 2, d[i + 1] ** 2
        k = np.clip(0.5 * (a - c3) / (a - 2 * b + c3), -1, 1)
        out["cct"] = float(t[i] * (t[1] / t[0]) ** k)
        out["duv"] = float(np.copysign(d[i], v - locus[i, 1]))
    return out


# --- measurements ----------------------------------------------------------

def _runs(mask, x):
    """Stretches where mask is true, as pairs of x."""
    e = np.flatnonzero(np.diff(np.concatenate([[0], np.asarray(mask, int), [0]])))
    return [[float(x[a]), float(x[b - 1])] for a, b in zip(e[::2], e[1::2])]


def peak_table(y, e, ax, smooth, valid):
    """Peaks inside the stretch with data: its ends are not peaks."""
    k = np.flatnonzero(valid)
    out = []
    for p in pk.find(y[k[0]:k[-1] + 1], e[k[0]:k[-1] + 1], smooth=max(3.0, smooth)):
        i = p["px"] = p["px"] + k[0]
        f = lambda q: float(np.interp(q, np.arange(len(ax)), ax))
        out.append({**p, "nm": f(i), "fwhm_nm": abs(f(i + p["fwhm"] / 2) - f(i - p["fwhm"] / 2))})
    return out


def raw_view(sample, dark, cal):
    """The spectrum in counts, to choose the exposure, focus and calibrate."""
    y, e, notes = signal(sample, dark)
    out = {"kind": "raw", "notes": notes, "y": y, "exposure": sample.exposure, "iso": sample.iso,
           "n": sample.n, "max": float(y.max())}
    px = np.arange(len(y), dtype=float)
    ax = cb.axis(cal) if cal else px
    for name, c in (("r", sample.r), ("g", sample.g), ("b", sample.b)):
        out[name] = c - (sample.gain / dark.gain * getattr(dark, name) if dark else 0)
    found = pk.find(y, e)
    for p in found:
        if cal:
            p["nm"] = float(np.interp(p["px"], px, ax))
            p["fwhm_nm"] = p["fwhm"] * cal["dispersion"]
    out.update(x=ax, unit="nm" if cal else "px", px=px, peaks=found, saturated=_runs(sample.saturated, ax))
    return _ascending(out)


def source(sample, dark, cal, response=None, smooth=0.0):
    """Spectrum of a light source, 1 at its maximum."""
    y, e, notes = signal(sample, dark)
    ax = cb.axis(cal)
    valid = np.ones(len(y), bool)
    if response:
        nm = np.array(response["nm"])
        r = np.interp(ax, nm, response["value"])
        valid = (ax >= nm[0]) & (ax <= nm[-1])
        y, e = np.where(valid, y / r, 0.0), np.where(valid, e / r, 0.0)
    else:
        notes.append("Sin calibración de intensidad: las longitudes de onda valen, "
                     "las alturas relativas dependen de la cámara.")
    y = smooth_nm(y, cal, smooth)
    top = y[valid].max()
    if top <= 0:
        raise SpectroError("La foto no tiene señal.")
    y, e = y / top, e / top
    out = {"kind": "source", "notes": notes, "x": ax, "unit": "nm", "y": np.where(valid, y, np.nan),
           "error": np.where(valid, e, np.nan), "corrected": bool(response), "smooth": smooth,
           "peaks": peak_table(y, e, ax, smooth / cal["dispersion"], valid), "saturated": _runs(sample.saturated, ax)}
    out = _ascending(out)
    k = np.isfinite(out["y"])
    x, v = out["x"][k], np.clip(out["y"][k], 0, None)
    out["centroid"] = float(np.trapezoid(x * v, x) / np.trapezoid(v, x))
    out["colour"] = colour(x, v) if response else None
    return out


def crossings(x, y, level):
    """Where y crosses a level: [nm, +1 rising / -1 falling]."""
    ok = np.isfinite(y[:-1]) & np.isfinite(y[1:])
    s = y > level
    i = np.flatnonzero(ok & (s[:-1] != s[1:]))
    return [[float(x[k] + (level - y[k]) / (y[k + 1] - y[k]) * (x[k + 1] - x[k])), 1 if s[k + 1] else -1]
            for k in i]


def filter_(sample, dark, ref, ref_dark, cal, smooth=1.0):
    """Transmittance: sample over reference (the same light without the filter)."""
    s, es, notes = signal(sample, dark)
    r, er, more = signal(ref, ref_dark)
    notes = [n for n in notes if not n.startswith("Señal muy baja")]      # normal in a dark filter
    notes += ["Referencia: " + n[0].lower() + n[1:] for n in more]
    if len(s) != len(r):
        raise SpectroError("La muestra y la referencia no tienen el mismo tamaño.")
    if abs(sample.exposure / ref.exposure - 1) > 0.01 or sample.iso != ref.iso:
        notes.append("La muestra y la referencia tienen distinta exposición o ISO: los tiempos de la cámara "
                     "son nominales y el valor absoluto puede errar un 5 % o más.")
    s, es = s / sample.gain, es / sample.gain
    r, er = r / ref.gain, er / ref.gain
    n = max(1.0, smooth / cal["dispersion"])
    s, r = smooth_nm(s, cal, smooth), smooth_nm(r, cal, smooth)
    es, er = es / np.sqrt(n), er / np.sqrt(n)
    valid = (r > MIN_SNR * er) & (r > 0.004 * r.max()) & ~sample.saturated & ~ref.saturated
    if valid.sum() < 50:
        raise SpectroError("La referencia no tiene luz suficiente. Usá una fuente continua (halógena).")
    ax = cb.axis(cal)
    with np.errstate(divide="ignore", invalid="ignore"):
        t = np.where(valid, s / r, np.nan)
        e = np.where(valid, np.hypot(es / r, s * er / r ** 2), np.nan)
        floor = np.maximum(t, np.maximum(2 * e, 1e-5))       # below 2 sigma only a limit is known
        od = -np.log10(floor)
    if valid.mean() < 0.4:
        notes.append("La referencia deja huecos: para filtros conviene una fuente continua (halógena), no fluorescente.")
    out = _ascending({"kind": "filter", "notes": notes, "x": ax, "unit": "nm", "y": t, "error": e, "od": od,
                      "smooth": smooth, "saturated": _runs(sample.saturated | ref.saturated, ax)})
    out["stats"] = filter_stats(out["x"], out["y"], out["error"])
    return out


def filter_stats(x, y, e):
    k = np.isfinite(y) & (e < 0.05)
    if k.sum() < 50:
        return None
    x, y = x[k], y[k]
    s = pk.gauss(y, 9)
    i = int(np.argmax(s))
    top = float(s[i])
    out = {"max": top, "max_nm": float(x[i]), "min": float(s.min()), "mean": float(np.trapezoid(y, x) / (x[-1] - x[0])),
           "from": float(x[0]), "to": float(x[-1]), "kind": "flat", "edges": []}
    if s.min() > 0.6 * top or top <= 0:
        return out
    # a real crossing goes from under 40 % to over 60 % of the maximum
    edges, state, last = [], None, None
    cross = crossings(x, s, top / 2)
    for nm, way in cross:
        a, b = np.searchsorted(x, nm - 0.01), np.searchsorted(x, nm + 0.01)
        last = (nm, way)
        after = s[b:]
        hi, lo = np.flatnonzero(after > 0.6 * top), np.flatnonzero(after < 0.4 * top)
        settles = 1 if len(hi) and (not len(lo) or hi[0] < lo[0]) else -1
        before = s[:a + 1][::-1]
        hi, lo = np.flatnonzero(before > 0.6 * top), np.flatnonzero(before < 0.4 * top)
        came = 1 if len(hi) and (not len(lo) or hi[0] < lo[0]) else -1
        if settles == way and came == -way and way != state:
            edges.append([nm, way])
            state = way
    out["edges"] = edges
    ways = [w for _, w in edges]
    if ways == [1]:
        out["kind"] = "longpass"
    elif ways == [-1]:
        out["kind"] = "shortpass"
    elif ways == [1, -1]:
        out.update(kind="bandpass", centre=(edges[0][0] + edges[1][0]) / 2, fwhm=edges[1][0] - edges[0][0])
    elif ways == [-1, 1]:
        out.update(kind="notch", centre=(edges[0][0] + edges[1][0]) / 2, fwhm=edges[1][0] - edges[0][0])
    elif edges:
        out["kind"] = "multiband"
    return out


def _ascending(out):
    """Wavelengths from low to high, whichever way the camera looks."""
    if out["x"][0] > out["x"][-1]:
        n = len(out["x"])
        for k, v in out.items():
            if isinstance(v, np.ndarray) and len(v) == n:
                out[k] = v[::-1]
        out["saturated"] = [[b, a] for a, b in out["saturated"]][::-1]
    return out
