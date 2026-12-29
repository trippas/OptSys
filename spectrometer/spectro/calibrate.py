"""Wavelength calibration.

The wavelength of a column comes from the grating equation, not from a free
polynomial: lambda = d (sin i - sin(K - i + atan(x / f))), with x from the
middle of the sensor. The groove density and the angle K between the arms are
those of the design. The fit finds the turn of the grating and the focal length,
and a small quadratic and cubic term for what the model leaves out (tilt of the
sensor, distortion, K). Each parameter starts from what is known about it, so
few lines are enough and the ends of the spectrum, without lines, stay sane.
"""
import numpy as np

from . import peaks as pk
from .frames import SpectroError
from .lines import ATOMIC, SOURCES

DEFAULT_OPTICS = {"grooves": 600.0, "arms": 50.0, "focal": 105.0, "pixel": 0.00392}

HALF = 11.8                      # mm, half of the sensor
SIGMA = np.array([300.0, 0.05, 2.0, 0.6])     # prior of centre (nm), ln f, square, cube (nm at the edge)
START = np.array([550.0, 0.0, 0.0, 0.0])
FLOOR = 0.08                     # nm, what a centroid is good for


def wavelength(px, p, sign, width, optics):
    """Wavelength (nm) of the columns px."""
    d = 1e6 / optics["grooves"]
    k = np.radians(optics["arms"])
    x = sign * (np.asarray(px, float) - (width - 1) / 2) * optics["pixel"]
    s = p[0] / (2 * d * np.cos(k / 2))
    i = k / 2 + np.arcsin(np.clip(s, -1, 1))
    u = x / HALF
    return (d * (np.sin(i) - np.sin(k - i - np.arctan(x / (optics["focal"] * np.exp(p[1])))))
            + p[2] * u ** 2 + p[3] * u ** 3)


def _fit(px, lam, sigma, sign, width, optics, start=None):
    """Least squares with priors. Returns parameters, covariance, cost."""
    p = np.array(START if start is None else start, float)
    if start is None:
        p[0] = np.mean(lam) - np.mean(wavelength(px, START, sign, width, optics)) + START[0]
        p[0] = np.clip(p[0], 250, 1000)
    step = np.array([0.01, 1e-5, 1e-3, 1e-3])
    for _ in range(25):
        f = wavelength(px, p, sign, width, optics)
        J = np.stack([(wavelength(px, p + step * e, sign, width, optics) - f) / step[i]
                      for i, e in enumerate(np.eye(4))], 1)
        A = np.vstack([J / sigma[:, None], np.diag(1 / SIGMA)])
        b = np.concatenate([(lam - f) / sigma, (START - p) / SIGMA])
        dp = np.linalg.lstsq(A, b, rcond=None)[0]
        p = p + dp
        if np.all(np.abs(dp) < 1e-7 * SIGMA):
            break
    r = (lam - wavelength(px, p, sign, width, optics)) / sigma
    prior = (p - START) / SIGMA
    return p, np.linalg.inv(A.T @ A), float(r @ r + prior @ prior)


def fit(points, width, optics, sign=None):
    """Calibration from points [{px, nm, sigma, label}]."""
    if len(points) < 2:
        raise SpectroError("Hacen falta al menos dos líneas conocidas.")
    px = np.array([q["px"] for q in points], float)
    lam = np.array([q["nm"] for q in points], float)
    if np.ptp(px) < 50 or np.ptp(lam) < 1:
        raise SpectroError("Las líneas elegidas están demasiado juntas.")
    sigma = np.hypot([q.get("sigma", ATOMIC) for q in points], FLOOR)
    signs = [sign] if sign else [1, -1]
    p, cov, cost, sg = min(((*_fit(px, lam, sigma, s, width, optics), s) for s in signs),
                           key=lambda t: t[2])
    res = lam - wavelength(px, p, sg, width, optics)
    exact = np.array([q.get("sigma", ATOMIC) < 0.2 for q in points])
    use = exact if exact.sum() >= 2 else np.ones(len(points), bool)
    cal = {"p": p.tolist(), "cov": cov.tolist(), "sign": sg, "width": width, "optics": dict(optics),
           "points": [{**q, "residual": float(r)} for q, r in sorted(zip(points, res), key=lambda t: t[0]["nm"])],
           "rms": float(np.sqrt(np.mean(res[use] ** 2)))}
    cal["uncertainty"] = {str(n): error_at(cal, n) for n in (400, 550, 700)}
    e = axis(cal)[[0, -1]]
    cal["range"] = [float(e.min()), float(e.max())]
    mid = width / 2 + np.array([-0.5, 0.5])
    cal["dispersion"] = float(abs(np.diff(wavelength(mid, p, sg, width, optics))[0]))
    return cal


def axis(cal):
    """Wavelength of every column."""
    return wavelength(np.arange(cal["width"]), cal["p"], cal["sign"], cal["width"], cal["optics"])


def error_at(cal, nm):
    """Expected error of the fit (nm) at a wavelength."""
    ax = axis(cal)
    x = float(np.argmin(np.abs(ax - nm)))
    p = np.array(cal["p"])
    step = np.array([0.01, 1e-5, 1e-3, 1e-3])
    f = lambda q: float(wavelength(x, q, cal["sign"], cal["width"], cal["optics"]))
    g = np.array([(f(p + step * e) - f(p)) / step[i] for i, e in enumerate(np.eye(4))])
    return float(np.sqrt(g @ np.array(cal["cov"]) @ g))


def _colour_range(p):
    """Wavelengths that a peak can have, from the colour of its pixels."""
    r, g, b = p["rgb"]
    t = max(r + g + b, 1e-9)
    if b / t > 0.5:
        return 370, 505
    if g / t > 0.5:
        return 480, 595
    if r / t > 0.5:
        return 565, 800
    return 370, 800


def _match(lam_peaks, lines, tol):
    """Pairs (peak, line), each the nearest of the other."""
    lam = np.array([l[0] for l in lines])
    d = np.abs(lam_peaks[:, None] - lam[None, :])
    t = np.array([tol if l[2] < 0.2 else max(tol, 1.5) for l in lines])
    out = []
    for j in range(len(lam)):
        i = int(np.argmin(d[:, j]))
        if d[i, j] < t[j] and int(np.argmin(d[i])) == j:
            out.append((i, j))
    return out


def identify(reduced, source, optics, width):
    """Recognize the lines of a known lamp. Returns points for `fit`."""
    lines = SOURCES[source]["lines"]
    found = pk.find(reduced.total, reduced.sem, limit=30)
    if len(found) < 3:
        raise SpectroError("Encontré menos de tres líneas en la foto. Probá con más exposición, "
                           "o con la rendija más cerrada si las líneas salen anchas.")
    for p in found:
        i = int(round(p["px"]))
        p["rgb"] = [max(0.0, float(c[i])) for c in (reduced.r, reduced.g, reduced.b)]
    px = np.array([p["px"] for p in found])
    weight = np.array([p["prominence"] for p in found])
    weight = (weight / weight.max()) ** 0.4
    lo, hi = np.array([_colour_range(p) for p in found]).T
    lam = np.array([l[0] for l in lines])
    strong = np.array([l[1] for l in lines])
    tol = np.array([0.8 if l[2] < 0.2 else 1.5 for l in lines])

    # every place of the pattern on the sensor, coarse
    trials = []
    centres = np.arange(420, 700, 0.75)
    for sign in (1, -1):
        for lnf in np.linspace(-0.1, 0.1, 21):
            w = wavelength(px, (centres[:, None], lnf, 0, 0), sign, width, optics)
            near = np.exp(-0.5 * ((w[:, :, None] - lam) / tol) ** 2) * weight[None, :, None]
            wrong = ((w < lo - 5) | (w > hi + 5)) @ weight
            score = near.max(1) @ strong - wrong
            trials += [(float(q), sign, float(lnf), float(c)) for q, c in zip(score, centres)]
    trials.sort(reverse=True)

    # the best ones, fitted
    best, seen = [], []
    for _, sign, lnf, centre in trials:
        if any(s == sign and abs(c - centre) < 1.6 and abs(l - lnf) < 0.021 for s, l, c in seen):
            continue
        seen.append((sign, lnf, centre))
        p = np.array([centre, lnf, 0.0, 0.0])
        pairs = []
        for t in (2.0, 1.2, 0.7, 0.5):
            pairs = _match(wavelength(px, p, sign, width, optics), lines, t)
            if len(pairs) < 2:
                break
            i, j = np.array(pairs).T
            sigma = np.hypot([lines[k][2] for k in j], FLOOR)
            p, _, cost = _fit(px[i], lam[j], sigma, sign, width, optics, p)
        if len(pairs) >= 3:
            i, j = np.array(pairs).T
            w = wavelength(px, p, sign, width, optics)
            wrong = float(((w < lo - 5) | (w > hi + 5)) @ weight)
            missing = sum(l[1] for k, l in enumerate(lines)
                          if k not in j and w.min() < l[0] < w.max() and l[2] < 0.2)
            score = float((strong[j] * weight[i]).sum() - 0.5 * missing - wrong - 0.01 * cost)
            best.append((score, sign, p, pairs))
        if len(seen) >= 40:
            break
    if not best:
        raise SpectroError("No reconozco las líneas de esa lámpara en la foto. Fijate que la lámpara "
                           "elegida sea la correcta, o marcá las líneas a mano.")
    best.sort(key=lambda t: -t[0])
    score, sign, p, pairs = best[0]
    exact = sum(lines[j][2] < 0.2 for _, j in pairs)
    if score < 0.3 * strong.sum() or exact < 2:
        raise SpectroError("No reconozco las líneas de esa lámpara en la foto. Un «tubo» o una lámpara de "
                           "LED no sirve: no tiene mercurio. Si la lámpara es la correcta, marcá las líneas a mano.")
    rival = [b for b in best[1:] if b[1] != sign or abs(b[2][0] - p[0]) > 3]
    unsure = bool(rival) and rival[0][0] > 0.85 * score
    points = [{"px": float(px[i]), "nm": lines[j][0], "sigma": lines[j][2], "label": lines[j][3],
               "source": source} for i, j in pairs]
    return points, sign, unsure
