"""Emission lines to calibrate with: wavelength in air (nm), how strong it is in
a usual lamp (0 to 1) and its uncertainty.

Atomic lines: NIST Atomic Spectra Database, read 2026-12-29. The strengths are
rough, for what this camera sees. The bands of the phosphors of a fluorescent
lamp (terbium, europium) move some tenths of nm between lamps: they help to
recognize the pattern and weigh little in the fit.
"""

ATOMIC = 0.05
PHOSPHOR = 0.7

MERCURY = [
    (404.656, 0.35, ATOMIC, "Hg"),
    (435.833, 1.0, ATOMIC, "Hg"),
    (546.075, 1.0, ATOMIC, "Hg"),
    (576.961, 0.4, ATOMIC, "Hg"),
    (579.067, 0.4, ATOMIC, "Hg"),
]

SOURCES = {
    "fluorescent": {
        "name": "Fluorescente (tubo o bajo consumo)",
        "lines": MERCURY + [
            (487.7, 0.4, PHOSPHOR, "Tb"),
            (542.4, 0.8, PHOSPHOR, "Tb"),
            (587.6, 0.3, PHOSPHOR, "Eu/Tb"),
            (611.6, 1.0, PHOSPHOR, "Eu"),
            (631.1, 0.3, PHOSPHOR, "Eu"),
        ],
    },
    "mercury": {"name": "Mercurio (sin fósforo, germicida)", "lines": MERCURY},
    "neon": {
        "name": "Neón (lámpara testigo, buscapolos)",
        "lines": [(w, s, ATOMIC, "Ne") for w, s in [
            (540.056, 0.2), (585.249, 0.8), (588.189, 0.3), (594.483, 0.5), (597.553, 0.2),
            (603.000, 0.3), (607.434, 0.5), (609.616, 0.6), (614.306, 0.9), (616.359, 0.4),
            (621.728, 0.4), (626.650, 0.6), (630.479, 0.3), (633.443, 0.7), (638.299, 0.8),
            (640.225, 1.0), (650.653, 0.8), (653.288, 0.4), (659.895, 0.5), (667.828, 0.5),
            (671.704, 0.4), (692.947, 0.4), (703.241, 0.6), (717.394, 0.2), (724.517, 0.3),
        ]],
    },
    "helium": {
        "name": "Helio",
        "lines": [(w, s, ATOMIC, "He") for w, s in [
            (388.865, 0.2), (447.148, 0.5), (471.315, 0.2), (492.193, 0.3), (501.568, 0.6),
            (587.562, 1.0), (667.815, 0.7), (706.519, 0.4),
        ]],
    },
    "hydrogen": {
        "name": "Hidrógeno",
        "lines": [(410.174, 0.2, ATOMIC, "H"), (434.047, 0.4, ATOMIC, "H"),
                  (486.135, 0.8, ATOMIC, "H"), (656.28, 1.0, ATOMIC, "H")],
    },
}

# Only for choosing by hand
OTHERS = [
    (589.0, 1.0, ATOMIC, "Na D2"), (589.592, 1.0, ATOMIC, "Na D1"),
    (632.816, 1.0, ATOMIC, "láser HeNe"), (532.0, 1.0, 0.3, "láser verde (Nd:YAG)"),
    (696.543, 1.0, ATOMIC, "Ar"), (706.722, 1.0, ATOMIC, "Ar"),
]


def all_lines():
    """Every line, for the list of the interface."""
    out = {}
    for s in SOURCES.values():
        for w, _, sigma, el in s["lines"]:
            out[w] = (w, sigma, el)
    for w, _, sigma, el in OTHERS:
        out[w] = (w, sigma, el)
    return [out[w] for w in sorted(out)]
