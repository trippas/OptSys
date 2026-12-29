"""Tests with simulated photos of known truth: `python -m unittest discover -s tests`."""
import json
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from spectro import calibrate as cb  # noqa: E402
from spectro import demo, frames, lines, measure, server  # noqa: E402

O = cb.DEFAULT_OPTICS
W = demo.WIDTH


def frame(light, exposure=0.1, **k):
    return frames.Frame(demo.photo(light, exposure, **k), demo.BLACK, exposure, 100.0)


def calibrated(f, source, truth=demo.TRUTH, sign=1):
    """Calibrate from a photo; largest error over 420-700 nm against the truth."""
    band = frames.auto_band(f)
    tilt = frames.measure_tilt(f, band)
    r = frames.reduce(f, band, tilt)
    pts, sg, _ = cb.identify(r, source, O, W)
    cal = cb.fit(pts, W, O, sg)
    cal["tilt"] = tilt
    true = cb.wavelength(np.arange(W), truth, sign, W, O)
    k = (true > 420) & (true < 700)
    return cal, band, float(np.abs(cb.axis(cal) - true)[k].max())


class Calibration(unittest.TestCase):
    def test_lamps(self):
        """Every lamp, both ways round and with the grating turned."""
        cases = [(s, sign, t) for s in lines.SOURCES for sign, t in
                 [(1, (556, .02, .6, -.15)), (-1, (537, -.03, -1, .2)), (1, (575, .03, 1, .2))]]

        def one(c):
            source, sign, truth = c
            return calibrated(frame(demo.lamp(source), sign=sign, truth=np.array(truth)), source, truth, sign)[2]
        with ThreadPoolExecutor(4) as pool:
            for c, err in zip(cases, pool.map(one, cases)):
                with self.subTest(c):
                    self.assertLess(err, 1.5)      # far from its lines a lamp says little

    def test_real_looking_fluorescent(self):
        """Phosphor bands that are not in the list, a wide slit, little light and an arm angle off by 1 degree."""
        def light(nm):
            y = demo.lamp("fluorescent", slit=0.9)(nm)
            for w, h, s in [(490, .3, 4), (585, .25, 3), (593.5, .25, 1.5), (599.8, .2, 1.5), (650, .15, 2),
                            (707, .25, 1.5), (450, .3, 25)]:
                y = y + h * np.exp(-0.5 * ((nm - w) / s) ** 2)
            return y
        optics = {**O, "arms": 51.0, "focal": 103.0}
        for sign in (1, -1):
            f = frame(light, sign=sign, level=1500, optics=optics)
            band = frames.auto_band(f)
            tilt = frames.measure_tilt(f, band)
            pts, sg, _ = cb.identify(frames.reduce(f, band, tilt), "fluorescent", O, W)
            cal = cb.fit(pts, W, O, sg)
            true = cb.wavelength(np.arange(W), demo.TRUTH, sign, W, optics)
            k = (true > 404) & (true < 615)
            self.assertEqual(sg, sign)
            self.assertLess(np.abs(cb.axis(cal) - true)[k].max(), 0.15)

    def test_two_lamps(self):
        """Fluorescent and neon together: good from violet to red."""
        cal, band, _ = calibrated(frame(demo.lamp("fluorescent")), "fluorescent")
        r = frames.reduce(frame(demo.lamp("neon"), seed=1), band, cal["tilt"])
        pts, sign, _ = cb.identify(r, "neon", O, W)
        both = cb.fit(cal["points"] + pts, W, O, sign)
        true = cb.wavelength(np.arange(W), demo.TRUTH, 1, W, O)
        k = (true > 400) & (true < 725)
        self.assertLess(np.abs(cb.axis(both) - true)[k].max(), 0.05)

    def test_wrong_lamp(self):
        """A LED, a halogen or a neon lamp is not taken for a fluorescent one."""
        lights = {"led": demo.led, "tungsten": demo.tungsten, "dark": None, "neon": demo.lamp("neon")}
        for name, light in lights.items():
            with self.subTest(name), self.assertRaises(frames.SpectroError):
                cb.identify(frames.reduce(frame(light), [270, 930], demo.TILT), "fluorescent", O, W)

    def test_tilt(self):
        t = frames.measure_tilt(frame(demo.lamp("neon"), tilt={"yc": 600.0, "a": -0.03, "b": 2e-5}), [270, 930])
        self.assertAlmostEqual(t["a"], -0.03, delta=0.0005)
        self.assertAlmostEqual(t["b"], 2e-5, delta=2e-6)
        self.assertIsNone(frames.measure_tilt(frame(demo.tungsten), [270, 930]))


class Measurements(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cal, cls.band, _ = calibrated(frame(demo.lamp("fluorescent")), "fluorescent")
        lights = {"dark": None, "tungsten": demo.tungsten, "led": demo.led,
                  "narrow": lambda n: demo.tungsten(n) * demo.bandpass(n),
                  "long": lambda n: demo.tungsten(n) * demo.longpass(n)}
        for i, (k, v) in enumerate(lights.items()):
            setattr(cls, k, cls.red(frame(v, seed=20 + i)))

    @classmethod
    def red(cls, f):
        return frames.reduce(f, cls.band, cls.cal["tilt"])

    def test_filters(self):
        for name, truth in (("narrow", demo.bandpass), ("long", demo.longpass)):
            m = measure.filter_(getattr(self, name), self.dark, self.tungsten, self.dark, self.cal, 1.0)
            k = np.isfinite(m["y"]) & (m["x"] > 430) & (m["x"] < 680)
            self.assertGreater(k.sum(), 3500)
            self.assertLess(np.abs(m["y"] - truth(m["x"]))[k].max(), 0.03)
            self.assertLess(np.sqrt(np.mean((m["y"] - truth(m["x"]))[k] ** 2)), 0.006)
            if name == "narrow":
                self.assertEqual(m["stats"]["kind"], "bandpass")
                self.assertAlmostEqual(m["stats"]["centre"], 550, delta=0.3)
                self.assertAlmostEqual(m["stats"]["fwhm"], 40, delta=0.5)
                self.assertAlmostEqual(m["stats"]["max"], 0.88, delta=0.02)
            else:
                self.assertEqual(m["stats"]["kind"], "longpass")
                self.assertAlmostEqual(m["stats"]["edges"][0][0], 590, delta=0.4)

    def test_filter_error_is_honest(self):
        m = measure.filter_(self.narrow, self.dark, self.tungsten, self.dark, self.cal, 0)
        k = np.isfinite(m["y"]) & (m["x"] > 460) & (m["x"] < 660)
        z = ((m["y"] - demo.bandpass(m["x"])) / m["error"])[k]
        self.assertTrue(0.6 < z.std() < 1.5, z.std())

    def test_colour(self):
        r, _ = measure.make_response(self.tungsten, self.dark, self.cal, 2850)
        m = measure.source(self.tungsten, self.dark, self.cal, r)
        self.assertAlmostEqual(m["colour"]["cct"], 2850, delta=40)
        self.assertEqual(m["peaks"], [])                # the end of the range is not a peak
        m = measure.source(self.led, self.dark, self.cal, r)
        k = np.isfinite(m["y"]) & (m["x"] > 430) & (m["x"] < 680)
        self.assertLess(np.abs(m["y"] - demo.led(m["x"]) / demo.led(m["x"]).max())[k].max(), 0.05)
        grid = np.arange(400, 701.0)
        self.assertAlmostEqual(measure.colour(grid, np.ones(len(grid)))["x"], 1 / 3, delta=0.01)

    def test_saturated(self):
        s = self.red(frame(demo.lamp("fluorescent"), level=60000))
        m = measure.raw_view(s, self.dark, self.cal)
        self.assertTrue(any(a < 546.07 < b for a, b in m["saturated"]))
        self.assertTrue(any("quemadas" in n for n in m["notes"]))

    def test_reversed_camera(self):
        cal, band, _ = calibrated(frame(demo.lamp("fluorescent"), sign=-1), "fluorescent", sign=-1)
        s = frames.reduce(frame(demo.lamp("neon"), sign=-1), band, cal["tilt"])
        m = measure.raw_view(s, None, cal)
        self.assertTrue(np.all(np.diff(m["x"]) > 0))
        i = int(np.argmin(np.abs(m["x"] - 640.225)))
        self.assertGreater(m["y"][i], 0.8 * m["y"][i - 40:i + 40].max())


class Server(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        base = Path(cls.tmp.name)
        (base / "config.json").write_text(json.dumps({"folder": str(base / "fotos")}), encoding="utf-8")
        demo.write(base / "fotos")
        server.Handler.app = server.App(base / "config.json")
        cls.server = server.Server(("127.0.0.1", 0), server.Handler)
        cls.url = f"http://127.0.0.1:{cls.server.server_address[1]}"
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.tmp.cleanup()

    def post(self, path, body=None, headers=None):
        r = urllib.request.Request(self.url + "/api/" + path, json.dumps(body or {}).encode(),
                                   {"Content-Type": "application/json", **(headers or {})})
        with urllib.request.urlopen(r) as f:
            return json.load(f)

    def fails(self, code, path, body=None, headers=None):
        with self.assertRaises(urllib.error.HTTPError) as e:
            self.post(path, body, headers)
        self.assertEqual(e.exception.code, code)
        return e.exception.read().decode()

    def test_whole_session(self):
        dark, cfl, neon, halogen, band = (f"{n}.npz" for n, *_ in demo.PHOTOS[:5])
        self.assertIn("calibrá", self.fails(400, "source", {"files": [halogen]}))
        self.assertEqual(self.post("raw", {"files": [cfl]})["unit"], "px")
        c = self.post("calibrate/auto", {"files": [cfl], "dark": [dark], "source": "fluorescent"})["calibration"]
        c2 = self.post("calibrate/auto", {"files": [neon], "dark": [dark], "source": "neon", "add": True})["calibration"]
        self.assertGreater(len(c2["points"]), len(c["points"]) + 10)
        less = self.post("calibrate/points", {"points": c2["points"][1:], "width": c2["width"]})["calibration"]
        self.assertEqual(len(less["points"]), len(c2["points"]) - 1)
        self.post("response", {"files": [halogen], "dark": [dark], "temperature": 2850})
        self.assertAlmostEqual(self.post("source", {"files": [halogen], "dark": [dark]})["colour"]["cct"], 2850, delta=50)
        q = {"files": [band], "ref": [halogen], "dark": [dark], "smooth": 1, "kind": "filter", "name": "naranja/1"}
        f = self.post("save", q)["file"]
        rows = Path(f).read_text(encoding="utf-8").splitlines()
        self.assertEqual(rows[0], "nm,transmittance,error,optical_density")
        self.assertGreater(len(rows), 3000)
        self.fails(400, "save", q)
        self.assertEqual(self.post("saved/get", {"name": "naranja-1"})["stats"]["kind"], "bandpass")
        self.assertEqual(self.post("saved/delete", {"name": "naranja-1"})["saved"], [])
        # a new start finds everything again
        again = server.App(server.Handler.app.config)
        self.assertEqual(len(again.cal["points"]), len(less["points"]))
        self.assertEqual(again.response["temperature"], 2850)

    def test_by_hand(self):
        """Two lines marked by hand on a new instrument also straighten the lines."""
        app = server.App.__new__(server.App)
        app.__dict__.update(server.Handler.app.__dict__)
        app.cal, app.set_cal = None, lambda cal: setattr(app, "cal", cal)
        cfl = f"{demo.PHOTOS[1][0]}.npz"
        peaks = {round(p["px"]): p for p in app.raw({"files": [cfl]})["peaks"]}
        true = cb.wavelength(np.arange(W), demo.TRUTH, 1, W, O)
        pts = []
        for nm in (435.833, 611.6):
            x = int(np.argmin(np.abs(true - nm)))
            pts.append({"px": peaks[min(peaks, key=lambda k: abs(k - x))]["px"], "nm": nm})
        cal = app.calibrate_points({"points": pts, "width": W, "files": [cfl]})["calibration"]
        self.assertAlmostEqual(cal["tilt"]["a"], demo.TILT["a"], delta=0.0005)
        k = (true > 430) & (true < 620)
        self.assertLess(np.abs(cb.axis(cal) - true)[k].max(), 0.5)

    def test_only_this_computer(self):
        self.fails(403, "state", headers={"Origin": "https://example.com"})
        self.fails(403, "state", headers={"Host": "example.com"})
        self.fails(404, "state", headers={"Content-Type": "text/plain"})
        for name in ("../config.json", "..\\x.npz", "C:\\x.npz", "x.txt", 3):
            self.fails(400, "raw", {"files": [name]})
        self.fails(400, "saved/delete", {"name": "..\\config"})
        for path in ("/../config.json", "/..%5cconfig.json", "/nada.js"):
            with self.assertRaises(urllib.error.HTTPError):
                urllib.request.urlopen(self.url + path)


if __name__ == "__main__":
    unittest.main()
