// Texts in English and Spanish, and the names of bodies and hardware.
let LANG = (() => {
  try {
    const l = localStorage.getItem('optsys-viewer-lang');
    if (l) return l;
  } catch {}
  return /^es/i.test(navigator.language || '') ? 'es' : 'en';
})();

const TEXT = {
  en: {
    title: 'OptSys viewer',
    parts: 'Parts',
    iso: 'Iso',
    front: 'Front',
    side: 'Side',
    top: 'Top',
    fit: 'Fit view',
    roll: 'Roll',
    rollT: 'Change which axis is vertical',
    hw: 'Hardware',
    xray: 'See inside',
    ctx: 'Rods and post',
    cut: 'Section',
    cutNone: 'No section',
    cutX: 'Side section',
    cutY: 'Horizontal section',
    cutZ: 'Front section',
    cutAt: 'Section position',
    flip: 'Other side',
    cutHw: 'Cut screws',
    openFile: 'Open .scad',
    openDir: 'Open folder',
    workshop: 'Assemble setups in the workshop',
    diagram: 'Draw optical diagrams in 2D',
    help: 'Help',
    close: 'Close',
    search: 'Find a part',
    canvas: 'The part in 3D',
    explode: 'Explode',
    drop: 'Drop the .scad or the OptSys folder',
    errT: 'OpenSCAD could not make this',
    copy: 'Copy list',
    checks: 'Checks',
    bodies: 'Printed parts and optics',
    refs: 'For reference',
    params: 'Parameters',
    reset: 'Back to the file',
    fine: 'Final quality (slower)',
    log: 'What the .scad writes to the console',
    source: 'Source on GitHub',
    loading: 'Loading the parts…',
    opening: 'Opening the part…',
    computing: 'Computing the part in OpenSCAD…',
    starting: 'Starting OpenSCAD…',
    mesh: 'Making mesh {0} of {1}…',
    reading: 'Reading the files…',
    noEngine: 'OpenSCAD did not start',
    piece: 'a part',
    Piece: 'Part',
    glass: 'Glass',
    otherPart: '{0} (another part)',
    ref: 'Reference',
    drawnHw: 'Drawn screw or nut',
    beam: 'Light beam',
    missing: '{0} not found. If the part uses other files, open the whole folder instead of the single file.',
    noRoom: '{0}: its pocket has no room for it, it touches plastic',
    noWay: '{0}: no way found into its pocket',
    noScrew: '{0}: the .scad does not draw its screw',
    touches: '{0}: the shank runs through {1} mm of plastic',
    engages: '{0}: engages {1} of the {2} mm of the M{3} nut',
    yours: 'from your computer',
    noHw: 'This part needs no hardware.',
    warns: 'OpenSCAD warns',
    allFits: 'Everything fits and nothing touches plastic.',
    nothing: 'Nothing to check.',
    noLog: 'The file writes nothing to the console.',
    copied: 'Copied',
    noCopy: 'This browser does not allow copying.',
    fileValues: 'Values in the file',
    modified: 'changed',
    noParams: 'The file has no parameters.',
    new: 'new',
    changed: 'changed',
    noMatch: 'No part with that name.',
    noScad: 'There is no .scad file there.',
    folder: 'Your folder: {0} parts. The view updates when you save a .scad.',
    file: 'Your file. The view updates when you save it.',
    fromMain: 'Parts from main ({0}, {1}).',
    branch: 'Branch',
    brPulls: 'Open pull requests',
    brOther: 'Other branches',
    brGroup: 'Changed in this branch',
    brReading: 'Reading {0} from GitHub…',
    brOpened: '{0}: parts changed: {1}.',
    brLib: '{0} changes no part directly, only files they use.',
    brSame: 'No part in {0} differs from main.',
    brFail: 'The branches could not be read. {0}',
    brDiff: 'Changes on GitHub',
    noBranch: 'There is no branch {0}.',
    ghLimit: 'GitHub allows no more requests for now; try again in an hour.',
    fromBranch: 'Parts from the branch {0}.',
    yourFiles: 'Your files',
    viaLib: 'lib',
    viaLibT: 'Changes only through a file it uses',
    opened: 'Opened {0}.',
    openedLast: 'Opened {0}, the last one you changed ({1} differ from main).',
    sameAsMain: 'Folder loaded. It matches main.',
    noReread: 'This browser cannot read the chosen file again. Drag it into the window to have it update by itself.',
    loadFail: 'The parts could not be loaded: {0}',
  },
  es: {
    title: 'Visor OptSys',
    parts: 'Piezas',
    iso: 'Iso',
    front: 'Frente',
    side: 'Costado',
    top: 'Arriba',
    fit: 'Encuadrar',
    roll: 'Girar',
    rollT: 'Cambia qué eje queda vertical',
    hw: 'Tornillería',
    xray: 'Ver por dentro',
    ctx: 'Varillas y post',
    cut: 'Corte',
    cutNone: 'Sin corte',
    cutX: 'Corte de costado',
    cutY: 'Corte horizontal',
    cutZ: 'Corte de frente',
    cutAt: 'Posición del corte',
    flip: 'Otro lado',
    cutHw: 'Cortar tornillos',
    openFile: 'Abrir .scad',
    openDir: 'Abrir carpeta',
    workshop: 'Armar montajes en el taller',
    diagram: 'Dibujar diagramas ópticos en 2D',
    help: 'Ayuda',
    close: 'Cerrar',
    search: 'Buscar pieza',
    canvas: 'Pieza en 3D',
    explode: 'Despiece',
    drop: 'Soltá el .scad o la carpeta OptSys',
    errT: 'OpenSCAD no pudo generar esto',
    copy: 'Copiar lista',
    checks: 'Revisión',
    bodies: 'Piezas impresas y óptica',
    refs: 'De referencia',
    params: 'Parámetros',
    reset: 'Volver al archivo',
    fine: 'Calidad final (más lento)',
    log: 'Lo que escribe el .scad en la consola',
    source: 'Fuente en GitHub',
    loading: 'Cargando las piezas…',
    opening: 'Abriendo la pieza…',
    computing: 'Calculando la pieza en OpenSCAD…',
    starting: 'Arrancando OpenSCAD…',
    mesh: 'Generando la malla {0} de {1}…',
    reading: 'Leyendo los archivos…',
    noEngine: 'OpenSCAD no arrancó',
    piece: 'una pieza',
    Piece: 'Pieza',
    glass: 'Vidrio',
    otherPart: '{0} (otra pieza)',
    ref: 'Referencia',
    drawnHw: 'Tornillo o tuerca dibujados',
    beam: 'Haz de luz',
    missing: 'No encuentro {0}. Si la pieza usa otros archivos, abrí la carpeta entera en vez del archivo solo.',
    noRoom: '{0}: el alojamiento no le deja lugar, toca plástico',
    noWay: '{0}: no encuentro por dónde entra a su alojamiento',
    noScrew: '{0}: el .scad no dibuja su tornillo',
    touches: '{0}: el vástago pisa plástico en {1} mm',
    engages: '{0}: agarra {1} de los {2} mm de la tuerca M{3}',
    yours: 'de tu compu',
    noHw: 'Esta pieza no lleva tornillería.',
    warns: 'OpenSCAD avisa',
    allFits: 'Todo entra en su lugar y nada pisa plástico.',
    nothing: 'Nada para revisar.',
    noLog: 'El archivo no escribe nada en la consola.',
    copied: 'Copiada',
    noCopy: 'Este navegador no deja copiar.',
    fileValues: 'Valores del archivo',
    modified: 'modificado',
    noParams: 'El archivo no tiene parámetros.',
    new: 'nueva',
    changed: 'cambiada',
    noMatch: 'Ninguna pieza con ese nombre.',
    noScad: 'Ahí no hay ningún archivo .scad.',
    folder: 'Tu carpeta: {0} piezas. Al guardar un .scad se actualiza sola.',
    file: 'Tu archivo. Al guardarlo se actualiza solo.',
    fromMain: 'Piezas de main ({0}, {1}).',
    branch: 'Rama',
    brPulls: 'Pull requests abiertos',
    brOther: 'Otras ramas',
    brGroup: 'Cambian en esta rama',
    brReading: 'Leyendo {0} de GitHub…',
    brOpened: '{0}: piezas que cambian: {1}.',
    brLib: '{0} no cambia ninguna pieza directamente, solo archivos que usan.',
    brSame: 'Ninguna pieza de {0} difiere de main.',
    brFail: 'No pude leer las ramas. {0}',
    brDiff: 'Cambios en GitHub',
    noBranch: 'No existe la rama {0}.',
    ghLimit: 'GitHub no acepta más pedidos por ahora; probá de nuevo en una hora.',
    fromBranch: 'Piezas de la rama {0}.',
    yourFiles: 'Tus archivos',
    viaLib: 'lib',
    viaLibT: 'Cambia solo por un archivo que usa',
    opened: 'Abrí {0}.',
    openedLast: 'Abrí {0}, la última que cambiaste ({1} difieren de main).',
    sameAsMain: 'Carpeta cargada. Está igual que main.',
    noReread: 'Este navegador no deja releer el archivo elegido. Para que se actualice solo, arrastralo a la ventana.',
    loadFail: 'No pude cargar las piezas: {0}',
  },
};
const tr = (k, ...a) => TEXT[LANG][k].replace(/\{(\d)\}/g, (_, i) => a[i]);

const FAMILY = {
  accessories: ['Accessories', 'Accesorios'],
  cage_covers: ['Cage covers', 'Cubiertas de cage'],
  cage_cubes: ['Cage cubes', 'Cubos'],
  cage_mounts: ['Post mounts', 'Montajes a post'],
  cage_plates: ['Cage plates', 'Placas de cage'],
  clamps: ['Clamps', 'Mordazas'],
  filter_holders: ['Filter holders', 'Porta-filtros'],
  mirror_mounts: ['Mirror mounts', 'Espejos'],
  opm32: ['OPM32', 'OPM32'],
  quick_mount: ['Quick mount', 'Montaje rápido'],
  rails: ['Rails', 'Rieles'],
  screens: ['Screens', 'Pantallas'],
  spectrometer: ['Spectrometer', 'Espectrómetro'],
  stages: ['Stages', 'Platinas'],
  storage: ['Storage', 'Organizadores'],
  test_coupons: ['Test coupons', 'Probetas'],
  thumbscrews: ['Thumbscrews', 'Perillas'],
  loose: ['Single files', 'Archivos sueltos'],
};
const fam = f => FAMILY[f]?.[LANG === 'es' ? 1 : 0] || f.replace(/_/g, ' ');

// Spanish for the words in the module names; English uses the module name itself
const WORD = {
  plate: 'placa',
  carrier: 'carro',
  body: 'cuerpo',
  ring: 'aro',
  pusher: 'empujador',
  rotor: 'rotor',
  stator: 'estator',
  leaf: 'hoja',
  leaves: 'hojas',
  knob: 'perilla',
  base: 'base',
  bar: 'barra',
  table: 'mesa giratoria',
  collar: 'collar',
  clip: 'clip',
  mount: 'montaje',
  holder: 'soporte',
  block: 'bloque',
  frame: 'medio marco',
  frames: 'medios marcos',
  card: 'cartulina',
  rack: 'cremallera',
  pinion: 'piñón',
  carriage: 'carro',
  coupon: 'probeta',
  lens: 'lente',
  adapter: 'adaptador',
  receptor: 'receptor',
  marks: 'marcas',
  scale: 'escala',
  index: 'índice',
  coverslip: 'cubreobjetos',
  tube: 'tubo',
  cube: 'cubo',
  spring: 'resorte',
  clamp: 'mordaza',
  arm: 'brazo',
  pad: 'apoyo',
  insert: 'inserto',
  wedge: 'cuña',
  cover: 'tapa',
  steel: 'cuchilla',
};
const NOISE = ['at', 'piece', 'small', 'iris', 'solid', 'inlay', 'opm', 'xy', 'cage', 'post', 'cross'];
function bodyName(b) {
  if (!b.name) return tr('Piece');
  const w = b.name
    .toLowerCase()
    .split('_')
    .filter(x => !NOISE.includes(x));
  const i = w.findLastIndex(x => WORD[x]);
  const s = i < 0 ? b.name.replace(/_/g, ' ') : LANG === 'es' ? WORD[w[i]] : w.join(' ');
  return s[0].toUpperCase() + s.slice(1);
}

const BEARING = {
  // od, height -> [English, Spanish]
  '42,1': ['AS2542 thrust washer', 'Arandela axial AS2542'],
  '41.4,2': ['AXK2542 thrust bearing', 'Rodamiento axial AXK2542'],
  '22,7': ['608ZZ bearing', 'Rodamiento 608ZZ'],
  '12,4': ['604ZZ bearing', 'Rodamiento 604ZZ'],
  '7,0.5': ['M3 washer', 'Arandela M3'],
  '10,1': ['M5 washer', 'Arandela M5'],
  '12,1': ['Ø12 fender washer', 'Arandela ala ancha Ø12'],
};
function hwName(h) {
  const es = LANG === 'es',
    d = fmt(h.d, 2),
    l = fmt(+h.l || 0, 2),
    o = (en, sp) => (es ? sp : en);
  switch (h.k) {
    case 'cap':
      return o(`M${d} × ${l} cap screw`, `Tornillo Allen M${d} × ${l}`);
    case 'csk':
      return o(`M${d} × ${l} countersunk screw`, `Tornillo fresado M${d} × ${l}`);
    case 'hexh':
      return o(`M${d} × ${l} hex head screw`, `Tornillo hexagonal M${d} × ${l}`);
    case 'grub':
      return o(`M${d} × ${l} set screw`, `Prisionero M${d} × ${l}`);
    case 'kcap':
      return o(`M${d} × ${l} screw with Ø${fmt(h.knob)} knob`, `Tornillo M${d} × ${l} con perilla Ø${fmt(h.knob)}`);
    case 'step':
      return o(`M${d} screw, ${l} mm, then M${h.d2}, ${fmt(h.l2)} mm`, `Tornillo M${d}, ${l} mm y después M${h.d2}, ${fmt(h.l2)} mm`);
    case 'nut':
      return o(`M${d} nut`, `Tuerca M${d}`);
    case 'ball':
      return o(`Ø${d} steel ball`, `Bola de acero Ø${d}`);
    case 'rod':
      if (h.ctx) return h.d >= 10 ? `Post Ø${fmt(h.d)}` : o(`Ø${fmt(h.d)} rod`, `Varilla Ø${fmt(h.d)}`);
      return h.e === 'pin'
        ? o(`Ø${fmt(h.d)} × ${fmt(h.l)} pin (wire or nail)`, `Perno Ø${fmt(h.d)} × ${fmt(h.l)} (alambre o clavo)`)
        : o(`Ø${fmt(h.d)} × ${fmt(h.l)} steel pin`, `Perno de acero Ø${fmt(h.d)} × ${fmt(h.l)}`);
    case 'tube':
      return o(`Ø${d} × ${fmt(h.l)} PTFE tube`, `Tubo de PTFE Ø${d} × ${fmt(h.l)}`);
    case 'torus':
      return o(`Ø${d} × ${Math.round(2 * Math.PI * h.l)} PTFE tube`, `Tubo de PTFE Ø${d} × ${Math.round(2 * Math.PI * h.l)}`);
    case 'mag':
      return o(`Ø${d} × ${l} magnet`, `Imán Ø${d} × ${l}`);
    case 'slide':
      return o(`Glass ${d} × ${d} × ${l}`, `Vidrio ${d} × ${d} × ${l}`);
    case 'spring':
      return o(
        `Ø${d} spring, ${fmt(h.e || 0.5)} wire, ${fmt(h.l)} long in place`,
        `Resorte Ø${d}, alambre ${fmt(h.e || 0.5)}, montado ${fmt(h.l)}`,
      );
    case 'ring':
      return BEARING[+h.d.toFixed(2) + ',' + +(+h.l).toFixed(2)]?.[es ? 1 : 0] || o(`Ø${d} × ${l} washer`, `Arandela Ø${d} × ${l}`);
  }
  return `${h.k} ${d} × ${l}`;
}
