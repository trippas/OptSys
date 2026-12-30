// Coloured LEDs, for the diagram and the workshop: their spectrum, and the waves that stand for it in the tracing.
// No page and no texts of its own: it is loaded before everything else.
//
// [key, english, spanish, peak, width at half maximum], nm. Lime (green with phosphor) is the one of the Zeiss
// Colibri, 567/100; the others are round numbers of common power LEDs: each maker and batch has its own.
const LEDS = [
  ['uv', 'Ultraviolet', 'Ultravioleta', 385, 12],
  ['violet', 'Violet', 'Violeta', 405, 15],
  ['royal', 'Royal blue', 'Azul royal', 450, 20],
  ['blue', 'Blue', 'Azul', 470, 25],
  ['cyan', 'Cyan', 'Cian', 505, 30],
  ['green', 'Green', 'Verde', 525, 35],
  ['lime', 'Lime (phosphor)', 'Lima (con fósforo)', 567, 100],
  ['amber', 'Amber', 'Ámbar', 590, 18],
  ['red', 'Red', 'Rojo', 630, 18],
  ['deep', 'Deep red', 'Rojo profundo', 660, 20],
  ['far', 'Far red', 'Rojo lejano', 735, 30],
];
const ledOf = (wl, fw) => LEDS.find(q => q[3] === +wl && q[4] === +fw);
// Its spectrum is a bell (Gaussian), cut in bands of the same light. The cuts of the filters are edges
// of bands too, so what goes through each one is exact, however few the bands are.
// [{ wl: middle of the band, w: its part of the light, a, b: its ends }], from short to long
const ledBands = (() => {
  const S = 2 * Math.sqrt(2 * Math.LN2), // width at half maximum / sigma
    below = x => {
      // light on the short side of x sigmas: Abramowitz and Stegun 7.1.26
      const z = Math.abs(x) / Math.SQRT2,
        t = 1 / (1 + 0.3275911 * z),
        e = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
      return x < 0 ? e / 2 : 1 - e / 2;
    },
    upTo = p => {
      let [a, b] = [-6, 6];
      for (let i = 0; i < 40; i++) below((a + b) / 2) < p ? (a = (a + b) / 2) : (b = (a + b) / 2);
      return (a + b) / 2;
    },
    N = 9,
    EDGES = [...Array(N - 1)].map((_, i) => upTo((i + 1) / N));
  return (peak, fw, cuts = []) => {
    const s = fw / S,
      x = [...EDGES, ...cuts.map(c => (c - peak) / s).filter(x => Math.abs(x) < 3)].sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 1e-9),
      p = [0, ...x.map(below), 1];
    return p.slice(1).map((q, i) => ({ wl: peak + s * upTo((p[i] + q) / 2), w: q - p[i], a: i ? peak + s * x[i - 1] : -Infinity, b: i < x.length ? peak + s * x[i] : Infinity }));
  };
})();
