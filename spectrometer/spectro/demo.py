"""Simulated photos of the spectrometer, to try the program and to test it.

Not measurements: a grating of 600 lines/mm, a slit of 25 um, a tilted slit
image, noise and a sensor with roughly the colours of the a6600.
"""
from pathlib import Path

import numpy as np

from .calibrate import DEFAULT_OPTICS, wavelength
from .lines import SOURCES
from .measure import planck

WIDTH, HEIGHT = 6024, 1200
BLACK = 512.0
ELECTRONS = 3.0                         # per count, about ISO 100
TRUTH = np.array([556.0, 0.02, 0.6, -0.15])
TILT = {"yc": 600.0, "a": 0.012, "b": 6e-6}
BAND = (200, 1000)


def _g(nm, m, w):
    return np.exp(-0.5 * ((nm - m) / w) ** 2)


def sensor(nm):
    """Rough R, G, B sensitivity, with the infrared filter and the lenses."""
    cut = 1 / (1 + np.exp((nm - 690) / 9)) / (1 + np.exp((400 - nm) / 6))
    r = 0.75 * _g(nm, 605, 38) + 0.06 * _g(nm, 440, 40) + 0.02
    g = 1.00 * _g(nm, 530, 42) + 0.03
    b = 0.85 * _g(nm, 460, 34) + 0.02
    return np.array([r, g, b]) * cut


def tungsten(nm, t=2850):
    return planck(nm, t)


def lamp(source, slit=0.4):
    """Line lamp: nm -> brightness. slit: width of a line in nm."""
    def f(nm):
        y = np.full_like(nm, 0.002)
        for w, s, sigma, _ in SOURCES[source]["lines"]:
            y += 1.5 * s * _g(nm, w, slit / 2.355 if sigma < 0.2 else 1.3)
        return y
    return f


def led(nm):
    return 1.0 * _g(nm, 452, 9) + 0.55 * _g(nm, 565, 55)


def bandpass(nm):
    """A made up filter: 550 nm, 40 wide, 88 %."""
    return 0.0005 + 0.88 / (1 + ((nm - 550) / 20) ** 12)


def longpass(nm):
    return 0.0005 + 0.91 / (1 + np.exp(-(nm - 590) / 2.5))


def photo(light, exposure=0.1, iso=100, level=9000, sign=1, truth=TRUTH, tilt=TILT, seed=0,
          stray=6.0, optics=DEFAULT_OPTICS):
    """RAW of a light: a function of nm, 1 at its maximum, or None for the dark."""
    rng = np.random.default_rng(seed)
    y = np.arange(HEIGHT, dtype=float)
    d = y - tilt["yc"]
    shift = tilt["a"] * d + tilt["b"] * d * d
    edge = 1 / (1 + np.exp(-(y - BAND[0]) / 4)) / (1 + np.exp((y - BAND[1]) / 4))
    edge = edge * (1 - 0.15 * (d / 400) ** 2)
    px = np.arange(-60, WIDTH + 60, dtype=float)
    nm = wavelength(px, truth, sign, WIDTH, optics)
    rgb = sensor(nm) * (light(nm) if light else 0)
    k = exposure * iso / 100 / 0.1 * level
    col = np.arange(WIDTH, dtype=float)
    out = np.empty((HEIGHT, WIDTH), np.float32)
    for r in range(HEIGHT):
        for c in (0, 1):
            ch = r % 2 + c
            out[r, c::2] = np.interp(col[c::2] - shift[r], px, rgb[ch]) * edge[r] * k
    out += stray * exposure * iso / 100 / 0.1
    out = rng.normal(out, np.sqrt(np.maximum(out, 0) / ELECTRONS + 1.5 ** 2)).astype(np.float32)
    hot = rng.integers(0, out.size, 300)
    out.flat[hot] += 4000
    return np.clip(np.round(out + BLACK), 0, 16372).astype(np.uint16)


PHOTOS = [
    ("DEMO01_oscuro", None, 0.1),
    ("DEMO02_fluorescente", lamp("fluorescent"), 0.1),
    ("DEMO03_neon", lamp("neon"), 0.1),
    ("DEMO04_halogena_2850K", tungsten, 0.1),
    ("DEMO05_filtro_pasabanda", lambda nm: tungsten(nm) * bandpass(nm), 0.1),
    ("DEMO06_filtro_pasaaltos", lambda nm: tungsten(nm) * longpass(nm), 0.1),
    ("DEMO07_led_blanco", led, 0.1),
]


def write(folder):
    """Write the simulated photos in a folder."""
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    for i, (name, light, t) in enumerate(PHOTOS):
        path = folder / f"{name}.npz"
        if not path.exists():
            tmp = folder / f"{name}.tmp"
            with open(tmp, "wb") as f:
                np.savez(f, raw=photo(light, t, seed=i), black=BLACK, exposure=t, iso=100, time="simulada")
            tmp.replace(path)
    return folder
