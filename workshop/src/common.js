// Cage standards, part registry and helpers shared by the page and the build.
// The build loads this file and parts/*.js in Node, with no THREE: anything that
// needs it has to stay inside a function.
// Units: mm. Y is up; the optical axis of every part is its own Z.
// Texts are in both languages: L('english', 'español'). LANG comes from the
// viewer's i18n.js, which shares its choice with this page.
const L = (en, es) => (LANG === 'es' ? es : en);

const STD = {
  // s: rod spacing, rod: diameter, w: plate width
  '16mm': { n: '16 mm', s: 16, rod: 4, w: 28 },
  '30mm': { n: '30 mm', s: 30, rod: 6, w: 44 },
  '50mm': { n: '50 mm', s: 50, rod: 6, w: 63 },
  '60mm': { n: '60 mm', s: 60, rod: 6, w: 73 },
  '70mm': { n: '70 mm', s: 70, rod: 6, w: 83 },
  '100mm': { n: '100 mm', s: 85, rod: 8, w: 100 },
};
const SK = Object.keys(STD),
  stdOpts = a => a.map(k => [k, STD[k].n]);
const quad = s => {
  const h = STD[s].s / 2;
  return [
    [h, h],
    [-h, h],
    [-h, -h],
    [h, -h],
  ];
};
const each = (list, f) => Object.fromEntries(list.map(f));

const FAMS = {
  structure: L('Structure', 'Estructura'),
  mounts: L('Mounts', 'Montajes'),
  plates: L('Cage plates', 'Placas de cage'),
  mirrors: L('Mirrors and splitters', 'Espejos y divisores'),
  optics: L('Optics', 'Óptica'),
  opm32: 'OPM32',
  adapters: L('Adapters', 'Adaptadores'),
};

// ---- registry ----------------------------------------------------
// part(id, {...}): one file per part in parts/. README.md explains every field.
let TYPES = {};
const part = (id, y) => {
  TYPES[id] = y;
};
// gallery order: by family, then by `ord`
const sortParts = () => {
  const f = Object.keys(FAMS);
  TYPES = Object.fromEntries(
    Object.entries(TYPES).sort(([, a], [, b]) => f.indexOf(a.fam) - f.indexOf(b.fam) || (a.ord ?? 99) - (b.ord ?? 99)),
  );
};

// ---- parameters used by more than one part ------------------------
const PF = {
  f: { k: 'f', n: 'Focal', u: 'mm', r: [10, 1000, 1] },
  wl: {
    k: 'wl',
    n: L('Wavelength', 'Longitud de onda'),
    o: [405, 450, 488, 532, 589, 633, 650].map(w => [w, w + ' nm']),
    num: 1,
  },
  // sources that can also be an LED, with its spectrum (LEDS), or give white light: three colours, or fifteen
  // (see Diagram.wavesOf). A part with them has the four: led, wlw, pk and fw
  led: {
    k: 'led',
    n: L('Light', 'Luz'),
    o: [['', L('One wavelength, or white', 'Una longitud de onda, o blanca')], ...LEDS.map(([k, en, es, wl]) => [k, `LED ${L(en, es).toLowerCase()}, ${wl} nm`]), ['own', L('LED, another', 'LED, otro')]],
  },
  pk: { k: 'pk', n: L('Peak', 'Pico'), u: 'nm', r: [300, 1100, 1], if: p => p.led === 'own' },
  fw: { k: 'fw', n: L('Width at half maximum', 'Ancho a media altura'), u: 'nm', r: [1, 200, 1], if: p => p.led === 'own' },
  wlw: {
    k: 'wl',
    if: p => !p.led,
    n: L('Wavelength', 'Longitud de onda'),
    o: [[0, L('White (3 colours)', 'Blanca (3 colores)')], [1, L('White (whole spectrum)', 'Blanca (todo el espectro)')], ...[405, 450, 488, 532, 589, 633, 650].map(w => [w, w + ' nm'])],
    num: 1,
  },
  // points of an object, or directions of a far one
  pts: {
    k: 'pts',
    n: L('Object', 'Objeto'),
    o: [
      ['1', L('On the axis', 'En el eje')],
      ['3v', L('3 points, vertical', '3 puntos, vertical')],
      ['3h', L('3 points, horizontal', '3 puntos, horizontal')],
      ['5', L('5 points, cross', '5 puntos, en cruz')],
    ],
  },
  oh: { k: 'oh', n: L('Size of the object', 'Tamaño del objeto'), u: 'mm', r: [0.1, 200, 0.1] },
  // what a filter lets through (see `passes` in ../diagram/src/optics.js)
  filter: [
    {
      k: 'kind',
      n: L('Filter', 'Filtro'),
      o: [
        ['nd', L('Neutral', 'Neutro')],
        ['lp', L('LP, longpass', 'LP, pasa largas')],
        ['sp', L('SP, shortpass', 'SP, pasa cortas')],
        ['bp', L('BP, bandpass', 'BP, pasa banda')],
      ],
    },
    { k: 'cut', n: L('Cut', 'Corte'), u: 'nm', r: [350, 1100, 1], if: p => p.kind === 'lp' || p.kind === 'sp' },
    { k: 'lo', n: L('From', 'Desde'), u: 'nm', r: [350, 1100, 1], if: p => p.kind === 'bp' },
    { k: 'hi', n: L('To', 'Hasta'), u: 'nm', r: [350, 1100, 1], if: p => p.kind === 'bp' },
    { k: 'ang', n: L('Transmission', 'Transmisión'), u: '%', r: [0, 100, 1] },
    { k: 'mirrors', n: L('Follow the light it reflects', 'Seguir la luz que refleja'), b: 1, if: p => p.kind !== 'nd' },
  ],
  post: { k: 'post', n: L('With post', 'Con post'), b: 1, if: (p, it) => !onTop(it) },
};
const ALL_CAGES = SK.map(s => 'cage:' + s);

// ---- what the parts use in the page ----------------------------------
let CAT = {}; // catalog.json: id -> { info, zc, box, hw }
const info = id => CAT[id].info;
const HOST = it => S.map.get(it.par);
const onTop = it => !!it.par && it.sk === 'punta'; // on the top of a post of the bench
// base of a cage plate with a post nut: on a cage, its own post is an option (PF.post)
const plateBase = (it, id) => (it.p.post || onTop(it) ? [0, info(id).base_y, 0] : null);
const cageEnds = it => [
  { k: 'fin', kind: 'end:' + it.p.std, m: T(0, 0, it.p.L), n: L('End of the rods', 'Punta de las varillas') },
  { k: 'ini', kind: 'end:' + it.p.std, m: RY(Math.PI), n: L('Start of the rods', 'Comienzo de las varillas') },
];
const port = (k, std, m, dep, n) => ({ k, kind: 'port:' + std, m, dep, n }); // rods go `dep` into the part
const seat = (z, kind, n) => ({ k: 'seat', kind, m: T(0, 0, z), n });
const SEAT = {
  lens: L('Lens seat', 'Asiento de lente'),
  rms: L('RMS thread', 'Rosca RMS'),
  l39: L('L39 thread', 'Rosca L39'),
  m39: L('M39×1 thread', 'Rosca M39×1'),
  qm: L('QM receptor', 'Receptor QM'),
  bq: L('BQ42 bayonet', 'Bayoneta BQ42'),
};
// light of a source: { wl, fw }, as in a diagram, and the parameters that give it
const LEDWAVE = { led: '', pk: 470, fw: 25 },
  lightOf = p => {
    if (!p.led) return { wl: p.wl ?? 633, fw: 0 };
    const q = LEDS.find(q => q[0] === p.led);
    return q ? { wl: q[3], fw: q[4] } : { wl: p.pk, fw: p.fw };
  },
  lightParams = ({ wl, fw }) => (!fw ? { wl } : ledOf(wl, fw) ? { led: ledOf(wl, fw)[0] } : { led: 'own', pk: wl, fw });
const RAYSRC = (p, extra) => ({ kind: 'src', ...lightOf(p), ...extra });
const lensD = it => {
  const h = HOST(it);
  return h ? TYPES[h.t].lensD?.(h) || 25.4 : 25.4;
};
const TX = (t, k) => {
  const f = TYPES[t][k];
  return typeof f === 'function' ? f : () => f;
};
