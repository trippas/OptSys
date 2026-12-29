# Spectrometer program

Turns the RAW photos of the [spectrometer](../parts/spectrometer/README.md) into spectra: calibrates the wavelength with a fluorescent, neon or other lamp, and measures light sources and filters. It runs on the computer and opens in the browser; nothing leaves the computer. The interface is in Spanish.

**Tried only with simulated spectra** (2026-12-29): the instrument is not printed yet. Reading RAW files is checked with real photos of the owner's a6600.

## Open it

Double click `spectrometer.bat`. The first time it installs what it needs in `.venv` (Python 3.10 or newer and internet). Closing its window ends it.

*Demo* makes simulated photos (lamps, halogen, two filters, a LED) to learn the program without the instrument.

## Taking the photos

With *Remote*, of Sony's Imaging Edge Desktop. Its save folder and the folder chosen in the program have to be the same: `Pictures\Espectrometro` unless changed. Each new photo opens by itself.

- **RAW**, manual exposure, ISO 100, long exposure noise reduction off. JPEG is of no use: its values are not proportional to the light.
- The long side of the sensor along the spectrum. Red at the right or at the left, it makes no difference.
- The highest peak between 3000 and 13000 counts. What is over 15000 is clipped, is drawn in red and is not measured.
- Lamps on the mains flicker at 100 Hz: use 1/10 s or longer.

## Calibrate the wavelength

1. Photo of a fluorescent lamp (tube or compact). A LED "tube" does not serve: it has no mercury.
2. *Calibrar*, choose the lamp, *Calibrar con esta foto*. It finds the lines, whichever way the camera looks.
3. Better: without touching anything, a photo of a neon lamp (the one of a mains tester or a power strip) and *Sumar esta foto*. The fluorescent lamp has no sharp line past 579 nm; the neon ones go to 724.

*Error esperado* is what the fit can be wrong by at 400, 550 and 700 nm. If a lamp is not recognized, click a peak and say which line it is: two are enough to start.

Calibrate again whenever the grating, a lens or the camera moves. The width of the lines in the table under the chart serves to focus: the narrower, the better, at both ends too.

## Measure a light source

Photo of the source, and one with the slit covered at the same exposure as *Oscuro*. Peaks, widths and wavelengths are right with just this.

The heights are not, because the sensor does not see all the colours alike. *Calibración de intensidad* corrects it with a photo of an incandescent or halogen lamp of known colour temperature, without a dimmer. The program then also gives the colour temperature and the CIE x, y. They are as good as the temperature typed for that lamp.

## Measure a filter

1. *Oscuro*: slit covered.
2. *Referencia*: a halogen lamp without the filter. A fluorescent one leaves gaps between its lines.
3. The same light through the filter, with the same exposure and nothing else moved.

It gives transmittance or optical density, kind of filter, centre, width and 50 % edges. The intensity calibration plays no part. Dense filters are limited by the stray light in the instrument, not by the program: to know that limit, measure something opaque at some colours, as a deep red filter in the blue.

Different exposures for reference and filter also work, but the times of the camera are nominal: the absolute value can be some 5 % off.

## What is saved

In `espectros`, inside the folder of the photos: the calibrations, the settings and, for each saved measurement, a `.csv` for a spreadsheet and a `.medida.json` for the program.

## How it works

- `frames.py`: linear RAW counts, black subtracted, no demosaicing. The rows of the slit image are averaged after undoing the tilt and curvature of the lines, measured on the lamp. The extremes of each group of 8 pixels are dropped, for hot pixels.
- `calibrate.py`: the wavelength comes from the grating equation with the geometry of the design (600 lines/mm, 50° between arms, 105 mm). The fit finds the turn of the grating, the focal length and two small corrections, each one starting from its design value, so the ends of the spectrum stay sane with few lines. If the grating, the lens or the angle change, set them in *Óptica del espectrómetro*.
- `lines.py`: atomic lines of the NIST database. Phosphor bands serve to recognize the lamp and weigh little.
- `measure.py`: signals, response, colour (analytic fit of the CIE 1931 observer, by Wyman and others), filters. A filter is left blank where the reference has too little light.
- `server.py`: answers only to this computer, port 8765. `web/`: the page.
- `demo.py`: the simulated photos, also used by the tests.

Tests: `.venv\Scripts\python tests\test_spectro.py`, some 35 s.

## To test with the instrument

- Whether the lines of a real fluorescent lamp are recognized at the first try, and the residuals of the table: over 0.1 nm in the mercury lines would mean that the model lacks something.
- The width of the lines against the 0.32 nm calculated for a slit of 0.025.
- Stray light, with a deep red filter.
- The second order: light of 380 nm falls on 760, out of the sensor, so it should not show.
