"""Peaks of a spectrum: position, height and width, in columns."""
import numpy as np


def gauss(y, fwhm):
    """Gaussian smoothing; fwhm in samples."""
    s = fwhm / 2.3548
    if s < 0.3:
        return np.asarray(y, float)
    n = int(np.ceil(4 * s))
    k = np.exp(-0.5 * (np.arange(-n, n + 1) / s) ** 2)
    return np.convolve(np.pad(y, n, mode="edge"), k / k.sum(), "valid")


def _cross(y, i, level, step):
    """Where y falls to `level` going from i in the direction of step."""
    j = i
    while 0 < j < len(y) - 1 and y[j] > level:
        j += step
    a, b = y[j], y[j - step]
    return float(j) if b == a else j - step * (level - a) / (b - a)


def find(y, sem=None, smooth=3.0, min_rel=0.01, limit=40):
    """Peaks that stand out from what is around them, the highest first.

    The position is the centroid of the part above half height, which also
    serves for the flat top that a wide slit gives.
    """
    y = np.asarray(y, float)
    s = gauss(y, smooth)
    top = s.max()
    if not top > 0:
        return []
    noise = float(np.median(sem)) if sem is not None else 0.0
    m = np.nonzero((s[1:-1] > s[:-2]) & (s[1:-1] >= s[2:]))[0] + 1
    m = m[(m > 8) & (m < len(y) - 9)]
    m = m[s[m] > max(min_rel * top, 5 * noise)]
    m = m[np.argsort(-s[m])][:600]
    out = []
    for i in m:
        left = np.nonzero(s[:i] > s[i])[0]
        right = np.nonzero(s[i + 1:] > s[i])[0]
        l = left[-1] if len(left) else 0
        r = i + 1 + right[0] if len(right) else len(s) - 1
        base = max(s[l:i + 1].min(), s[i:r + 1].min())
        prom = s[i] - base
        local = float(sem[i]) if sem is not None else 0.0
        if prom < max(min_rel * top, 0.04 * s[i], 6 * local):
            continue
        half = s[i] - prom / 2
        a, b = _cross(s, i, half, -1), _cross(s, i, half, 1)
        j = np.arange(max(0, int(np.ceil(a))), min(len(y), int(np.floor(b)) + 1))
        if len(j) < 2:
            continue
        w = np.clip(s[j] - half, 0, None)
        c = float((w * j).sum() / w.sum()) if w.sum() > 0 else float(i)
        out.append({"px": c, "height": float(s[i]), "prominence": float(prom), "fwhm": float(b - a)})
        if len(out) >= limit:
            break
    return out
