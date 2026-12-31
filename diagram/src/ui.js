// The page: palette, view, dragging, panel, distances, files and the way to the workshop.
const $ = s => document.querySelector(s),
  ht = s => s.replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (_, en, es) => L(en, es));
(() => {
  document.documentElement.lang = LANG;
  document.title = L('OptSys diagram', 'Diagrama OptSys');
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === 3) {
      if (n.data.includes('{{') && n.parentNode.nodeName !== 'SCRIPT') n.data = ht(n.data);
    } else for (const a of n.attributes) if (a.value.includes('{{')) a.value = ht(a.value);
  }
})();
const NAMES = {
  src: L('Source', 'Fuente'),
  led: 'LED', // a source with a spectrum
  fiber: L('Optical fibre', 'Fibra óptica'),
  lens: L('Lens', 'Lente'),
  real: L('Enlarger lens', 'Lente de ampliadora'), // a lens with a model
  cond: L('Condenser', 'Condensador'), // and these, with a type
  objective: L('Objective', 'Objetivo'), // of a microscope
  mcond: L('Microscope condenser', 'Condensador de micros\u00adcopio'),
  eyepiece: L('Eyepiece', 'Ocular'),
  tubel: L('Tube lens', 'Lente de tubo'),
  fresnel: L('Fresnel lens', 'Lente de Fresnel'),
  cyl: L('Cylindrical lens', 'Lente cilíndrica'),
  mla: L('Microlens array', 'Matriz de microlentes'),
  mirror: L('Mirror', 'Espejo'),
  cmirror: L('Curved mirror', 'Espejo curvo'), // a mirror with a shape
  split: L('Beam splitter', 'Divisor de haz'),
  pbs: L('Polarizing cube', 'Cubo polarizador'), // a splitter
  xcube: L('X prism (3LCD)', 'Prisma en X (3LCD)'),
  prism: L('Prism', 'Prisma'),
  grating: L('Grating', 'Red de difracción'),
  stop: L('Aperture or slit', 'Diafragma o rendija'),
  filter: L('Filter', 'Filtro'),
  diff: L('Diffuser', 'Difusor'),
  rod: L('Mixing rod', 'Barra homogenei\u00adzadora'), // it is cut there in the palette
  pol: L('Polarizer', 'Polarizador'),
  wave: L('Waveplate λ/2, λ/4', 'Lámina λ/2, λ/4'),
  screen: L('Screen or sensor', 'Pantalla o sensor'),
  text: L('Text', 'Texto'),
};
// the palette, in groups
const GROUPS = [
  [L('Light', 'Luz'), ['src', 'led', 'fiber']],
  [L('Lenses', 'Lentes'), ['lens', 'real', 'cond', 'fresnel', 'cyl', 'mla']],
  [L('Microscope', 'Microscopio'), ['objective', 'mcond', 'eyepiece', 'tubel']],
  [L('Mirrors and prisms', 'Espejos y prismas'), ['mirror', 'cmirror', 'split', 'pbs', 'xcube', 'prism', 'grating']],
  [L('On the beam', 'En el haz'), ['stop', 'filter', 'diff', 'rod', 'pol', 'wave']],
  ['', ['screen', 'text']],
];
// the name of an element: the one of its button
const MICRO_NAME = { obj: 'objective', cond: 'mcond', eye: 'eyepiece' };
const kindName = it => NAMES[it.m ? MICRO_NAME[realLens(it.m).micro] || 'real' : it.fw ? 'led' : it.cyl ? 'cyl' : it.t === 'lens' && it.k === 'co' ? 'cond' : it.t === 'lens' && it.k === 'fr' ? 'fresnel' : it.t === 'mirror' && it.k ? 'cmirror' : it.t === 'split' && it.kind === 'pol' ? 'pbs' : it.t];
const store = {
  get: k => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
      return true;
    } catch {
      return false;
    }
  },
};
let doc = Diagram.clean({ items: [] }),
  sel = null, // id
  undo = [],
  redo = [],
  cur = '',
  view = { x: 0, y: 0, k: 1.6 }, // what is at the centre, and pixels for each mm
  drag = null;
const opts = { rays: true, dims: true, bench: false, carry: true, step: 1, n: 9, only: false };
try {
  const o = JSON.parse(store.get('optsys-diagram-view') || '{}');
  for (const k in opts) if (typeof o[k] === typeof opts[k]) opts[k] = o[k];
} catch {}
const saveOpts = () => store.set('optsys-diagram-view', JSON.stringify(opts));
const item = id => doc.items.find(i => i.id === id),
  nodeAt = (d, id) => Diagram.nodeOf(Diagram.trees(d), id);
// what a person types: with a comma or a point
const parse = s => {
  const v = parseFloat(String(s).trim().replace('−', '-').replace(',', '.'));
  return isFinite(v) ? v : null;
};
const show = (x, d = 3) => num(x, d).replace('−', '-');

// ---- drawing ------------------------------------------------------------------------
const sv = $('#sv'),
  dark = matchMedia('(prefers-color-scheme:dark)');
let asked = 0;
const draw = () => {
  asked ||= requestAnimationFrame(() => {
    asked = 0;
    render();
  });
};
function render() {
  const r = sv.getBoundingClientRect(),
    px = 1 / view.k,
    th = dark.matches ? DARK : LIGHT,
    w = r.width * px,
    h = r.height * px;
  sv.setAttribute('viewBox', `${view.x - w / 2} ${view.y - h / 2} ${w} ${h}`);
  sv.style.setProperty('--hw', 3 * px + 'px');
  const it = sel && item(sel);
  let hd = '';
  if (it && it.t !== 'text' && !drag?.moved) {
    // handle to turn it
    const l = 34 * px,
      handle = (X, Y, a, k) => {
        const [x, y] = Diagram.dir(a);
        return `<g class="hd" data-hd="${k}"><line x1="${X + x * 10 * px}" y1="${Y + y * 10 * px}" x2="${X + x * l}" y2="${Y + y * l}" stroke="${th.sel}" stroke-width="${1.2 * px}"/><circle cx="${X + x * l}" cy="${Y + y * l}" r="${5.5 * px}" fill="${th.bg}" stroke="${th.sel}" stroke-width="${2 * px}"/><circle cx="${X + x * l}" cy="${Y + y * l}" r="${12 * px}" fill="transparent"/></g>`;
      };
    hd = handle(it.x, it.y, it.a, 1) + (it.t === 'fiber' ? handle(it.x2, it.y2, it.a2, 2) : '');
  }
  sv.innerHTML = drawing(doc, { px, th, rays: opts.rays && opts.n, only: opts.only, axis: true, dims: opts.dims, bench: opts.bench, sel, live: true }).svg + hd;
  $('#none').hidden = !!doc.items.length;
}
function fit() {
  const r = sv.getBoundingClientRect();
  // texts keep their size on the screen: the second time they are measured at the new scale
  for (let i = 0; i < 3; i++) {
    const b = drawing(doc, { px: 1 / view.k, th: LIGHT, dims: opts.dims, bench: opts.bench }).box;
    view = {
      x: (b[0] + b[2]) / 2,
      y: (b[1] + b[3]) / 2,
      k: Math.min(12, Math.max(0.05, Math.min((r.width - 40) / (b[2] - b[0]), (r.height - 90) / (b[3] - b[1])))),
    };
  }
  view.y += 20 / view.k; // the bar of below
  draw();
}

// ---- changes and undo ---------------------------------------------------------------
function commit() {
  const s = JSON.stringify(doc);
  if (s === cur) return;
  undo.push(cur);
  if (undo.length > 150) undo.shift();
  redo = [];
  cur = s;
  store.set('optsys-diagram', s);
  btns();
}
const btns = () => {
  $('#undo').disabled = !undo.length;
  $('#redo').disabled = !redo.length;
};
function step(a, b) {
  if (!a.length) return;
  b.push(cur);
  cur = a.pop();
  doc = Diagram.clean(cur);
  store.set('optsys-diagram', cur);
  if (!item(sel)) sel = null;
  btns();
  update();
}
const update = live => {
  draw();
  panel(live);
};
const done = d => {
  doc = d;
  commit();
  update();
};
function open(d) {
  doc = Diagram.clean(d);
  sel = null;
  commit();
  update();
  fit();
}
const pick = id => {
  sel = id;
  update();
};

// ---- adding -------------------------------------------------------------------------
// the beams of a diagram, to put things on them: [{ o, d, L, up, wl }]
const beams = d =>
  Diagram.trees(d).flatMap(all => all.flatMap(n => [...(n.src ? [] : [{ o: n.o, d: n.d, L: n.L, up: n.up }]), ...n.tails.map(t => ({ o: t.o, d: t.d, L: 1200, up: n }))]));
function nearest(d, p, far) {
  let b = null;
  for (const q of beams(d)) {
    const t = Math.max(0, Math.min(q.L, (p[0] - q.o[0]) * q.d[0] + (p[1] - q.o[1]) * q.d[1])),
      e = Math.hypot(q.o[0] + q.d[0] * t - p[0], q.o[1] + q.d[1] * t - p[1]);
    if (e < far && (!b || e < b.e)) b = { ...q, t, e };
  }
  return b;
}
const FACE = { mirror: 135, split: 135, screen: 180, fiber: 180 }; // against the beam it is put on
const grid = (v, s) => Diagram.tidy(Math.round((v - 12.5) / s) * s + 12.5), // the holes of the bench are at 12.5 + 25 n
  round = (v, s) => Diagram.tidy(Math.round(v / s) * s);
// puts an element (already in d) at a point: on the beam that is near, or on the grid
function place(d, it, p, s, was) {
  const rest = { ...d, items: d.items.filter(i => i !== it && !was?.gone.has(i.id)) },
    b = it.t !== 'src' && it.t !== 'text' && nearest(rest, p, 14 / view.k);
  if (!b) {
    it.x = grid(p[0], s);
    it.y = grid(p[1], s);
    return;
  }
  let t = Math.max(Math.min(b.L, s), round(b.t, s));
  const a = Diagram.angOf(b.d);
  it.x = Diagram.tidy(b.o[0] + b.d[0] * t);
  it.y = Diagram.tidy(b.o[1] + b.d[1] * t);
  if (it.t === 'lens' && it.hh) [it.x, it.y] = [it.x + (b.d[0] * it.hh) / 2, it.y + (b.d[1] * it.hh) / 2];
  it.a = Diagram.tidy(Diagram.norm180(was ? was.a + a - was.beam : a + (it.t === 'grating' && it.refl ? 160 : (it.m && realLens(it.m).micro !== 'cond') || (it.t === 'lens' && it.k) ? 180 : it.t === 'mirror' && it.k ? 165 : FACE[it.t] || 0)));
  if (it.t === 'fiber' && !was) {
    // its other end, ahead and aside: from there it is taken to its place
    const [x, y] = b.d;
    Object.assign(it, { x2: round(it.x + 100 * x - 60 * y, s), y2: round(it.y + 100 * y + 60 * x, s), a2: a });
  }
  if (Diagram.prism(it)) {
    // the steps count to the face by which the light comes in
    const h = Diagram.hit(it, b.o, b.d);
    if (!h) return;
    t = Math.max(s, round(h.t + b.t - t, s)) - h.t;
    [it.x, it.y] = [Diagram.tidy(it.x + b.d[0] * t), Diagram.tidy(it.y + b.d[1] * t)];
  }
}
// a new element, from its button of the palette
const KIT = { objective: { t: 'lens', m: 'obj160-10' }, mcond: { t: 'lens', m: 'mcond-abbe125' }, eyepiece: { t: 'lens', m: 'huygens-10' }, tubel: { t: 'lens', k: 'ac', f: 200, d: 32 }, cmirror: { t: 'mirror', k: 'sph', d: 25 }, real: { t: 'lens', m: 'nikkor-50' }, led: { t: 'src', mode: 'pt', wl: 470, fw: 25, ang: 13, oh: 1 }, cond: { t: 'lens', k: 'co', f: 60, d: 50 }, fresnel: { t: 'lens', k: 'fr', f: 100, d: 60 }, cyl: { t: 'lens', k: 'pc', cyl: 'on' }, pbs: { t: 'split', kind: 'pol' }, text: { s: L('Text', 'Texto') } }, // oh: 1 mm, the side of its chip
  kindOf = t => KIT[t]?.t || t,
  fresh = (t, id) => Diagram.make(kindOf(t), { ...KIT[t], id });
// without a place: on the beam, after what is selected or after the last element
function addOne(t) {
  const it = fresh(t, Diagram.freshId(doc)),
    T = Diagram.trees(doc),
    n = (sel && Diagram.nodeOf(T, sel)) || T[0]?.at(-1);
  let p = [view.x, view.y];
  if (it.t !== 'src' && t !== 'text') {
    const k = n?.kids[0],
      q = k ? { o: k.o, d: k.d, t: k.L / 2 } : n?.tails[0] && { ...n.tails[0], t: 50 - (Diagram.prism(it)?.x || 0) };
    // an objective after a source: the source is its specimen
    if (q && n.src && realLens(it.m)?.micro === 'obj') q.t = realLens(it.m).a;
    if (q) p = [q.o[0] + q.d[0] * q.t, q.o[1] + q.d[1] * q.t];
    else if (n) return toast(L('The light ends there. Select another element, or drag it to its place.', 'La luz termina ahí. Elegí otro elemento, o arrastralo a su lugar.'));
  }
  doc.items.push(it);
  place(doc, it, p, opts.step);
  // not on a step: the specimen exactly at its focus
  if (realLens(it.m)?.micro === 'obj' && n?.src) {
    const F = Diagram.focusOf(it);
    [it.x, it.y] = [Diagram.tidy(it.x + n.src.x - F[0]), Diagram.tidy(it.y + n.src.y - F[1])];
  }
  sel = it.id;
  done(doc);
}
$('#pal').innerHTML =
  GROUPS.map(
    ([g, l]) =>
      (g ? `<h4>${g}</h4>` : '<hr>') +
      l.map(t => {
        const small = { real: 0.62, cond: 0.85, rod: 0.8 }[t],
          it = Diagram.make(kindOf(t), { ...KIT[t], a: { mirror: 150, cmirror: 165, split: 45, pbs: 45, screen: 180, fiber: 180 }[t] || 0, d: { split: 15, pbs: 15, xcube: 20, rod: 9 }[t] || 24, len: 34, p: 6, bd: 10, f: { cmirror: 14, mla: 5 }[t] || 40, w: 6, s: 'T' }),
          P = Diagram.prism(it)?.v || [[0, 0]],
          mid = k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2, // a prism is not centred on its axis
          g = t === 'text' ? '<text y="6" text-anchor="middle" font-size="19" fill="currentColor">T</text>' : t === 'fiber' ? `<path d="M-15 -9H-5C9 -9 -9 9 5 9H15" fill="none" stroke="currentColor" stroke-width="2"/><path d="M-16 -9h6M10 9h6" stroke="currentColor" stroke-width="6"/>` : `<g transform="rotate(${-it.a})${small ? ` scale(${small})` : ''} translate(${-mid(0)} ${mid(1)})">${shape(it, dark.matches ? DARK : LIGHT, 0.9)}</g>`;
        return `<button data-t="${t}" title="${esc(NAMES[t])}"><svg viewBox="-17 -17 34 34" aria-hidden="true">${g}</svg><span>${esc(NAMES[t])}</span></button>`;
      }).join(''),
  ).join('') + `<p class="nt">${L('Drag it to the beam, or tap to add it after the selected one.', 'Arrastralo al haz, o tocalo para sumarlo después del elegido.')}</p>`;

// ---- the mouse ------------------------------------------------------------------------
const at = e => {
  const r = sv.getBoundingClientRect();
  return [view.x + (e.clientX - r.left - r.width / 2) / view.k, view.y + (e.clientY - r.top - r.height / 2) / view.k];
};
const inView = e => {
  const r = sv.getBoundingClientRect();
  return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
};
const fingers = new Map();
$('#pal').addEventListener('pointerdown', e => {
  const b = e.target.closest('button');
  if (!b || e.button) return;
  drag = { k: 'new', t: b.dataset.t, x: e.clientX, y: e.clientY, before: doc };
  e.preventDefault();
});
$('#pal').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && e.detail === 0) addOne(b.dataset.t); // from the keyboard: the mouse ends in pointerup
});
sv.addEventListener('pointerdown', e => {
  sv.focus({ preventScroll: true });
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2) {
    if (drag?.before) doc = drag.before;
    const [a, b] = [...fingers.values()];
    drag = { k: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: view.k };
    return draw();
  }
  const g = e.button === 0 && e.target.closest('[data-id],[data-lb],[data-hd],[data-dim]'),
    p = at(e),
    base = { x: e.clientX, y: e.clientY, p, before: doc };
  if (!g) drag = { ...base, k: 'pan', v: { ...view } };
  else if (g.dataset.hd) drag = { ...base, k: 'turn', id: sel, end: g.dataset.hd === '2' };
  else if (g.dataset.dim) drag = { ...base, k: 'dim', id: g.dataset.dim };
  else {
    const id = g.dataset.id || g.dataset.lb,
      it = item(id);
    if (g.dataset.lb && it.t !== 'text') {
      const b = g.getBBox(); // it may have been put by itself: its place now, against the element
      drag = { ...base, k: 'label', id, l: it.l || [b.x + b.width / 2 - it.x, +g.querySelector('text').getAttribute('y') - it.y] };
    } else if (g.dataset.end) drag = { ...base, k: 'end', id, off: [it.x2 - p[0], it.y2 - p[1]] };
    else {
      const n = nodeAt(doc, id),
        gone = new Set();
      drag = { ...base, k: 'move', id, off: [it.x - p[0], it.y - p[1]], was: { a: it.a, beam: n && !n.src ? Diagram.angOf(n.d) : it.a, on: n, gone } };
    }
    if (sel !== id) pick(id);
  }
  sv.setPointerCapture(e.pointerId);
});
addEventListener('pointermove', e => {
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (!drag) return;
  if (drag.k === 'pinch') {
    if (fingers.size < 2) return;
    const [a, b] = [...fingers.values()];
    view.k = Math.min(40, Math.max(0.05, (drag.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / drag.d));
    return draw();
  }
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
  drag.moved = true;
  document.body.classList.add('drag');
  const p = at(e),
    s = e.altKey ? 0.1 : opts.step;
  if (drag.k === 'pan' || drag.k === 'dim') {
    drag.v ||= { ...view };
    view.x = drag.v.x - (e.clientX - drag.x) / view.k;
    view.y = drag.v.y - (e.clientY - drag.y) / view.k;
    return draw();
  }
  if (drag.k === 'new') {
    doc = drag.before;
    if (inView(e)) {
      const id = Diagram.freshId(doc),
        it = fresh(drag.t, id);
      doc = { ...doc, items: [...doc.items, it] };
      place(doc, it, p, s);
      sel = id;
    } else sel = null;
  } else if (drag.k === 'label') {
    doc = Diagram.copy(drag.before);
    item(drag.id).l = [drag.l[0] + p[0] - drag.p[0], drag.l[1] + p[1] - drag.p[1]].map(x => +x.toFixed(2));
  } else if (drag.k === 'turn') {
    const it = drag.before.items.find(i => i.id === drag.id),
      a = Diagram.angOf(drag.end ? [p[0] - it.x2, p[1] - it.y2] : [p[0] - it.x, p[1] - it.y]);
    doc = Diagram.change(drag.before, drag.id, i => (i[drag.end ? 'a2' : 'a'] = round(a, e.altKey ? 0.1 : 5)), opts.carry !== e.shiftKey);
  } else if (drag.k === 'end') {
    // the other end of a fibre
    doc = Diagram.change(drag.before, drag.id, i => Object.assign(i, { x2: grid(p[0] + drag.off[0], s), y2: grid(p[1] + drag.off[1], s) }), opts.carry !== e.shiftKey);
  } else if (drag.k === 'move') {
    const q = [p[0] + drag.off[0], p[1] + drag.off[1]],
      { was } = drag,
      carry = opts.carry !== e.shiftKey && was.on,
      moves = i => place({ ...drag.before, items: drag.before.items.map(j => (j.id === i.id ? i : j)) }, i, q, s, was);
    was.gone.clear();
    // what goes with it cannot be what it is measured from
    if (carry) for (const o of below(was.on)) was.gone.add(o);
    doc = Diagram.change(drag.before, drag.id, moves, carry);
  }
  update();
});
// ids of what the light meets after a node
const below = n => {
  const up = new Set(),
    o = new Set();
  for (let q = n; q; q = q.up) up.add(q.id);
  const st = [...n.kids];
  while (st.length) {
    const q = st.pop();
    if (up.has(q.id)) continue;
    o.add(q.id);
    st.push(...q.kids);
  }
  return o;
};
const drop = e => {
  fingers.delete(e.pointerId);
  const d = drag;
  if (!d) return;
  drag = null;
  document.body.classList.remove('drag');
  if (e.type === 'pointercancel') {
    if (d.before) doc = d.before;
    return update();
  }
  if (d.k === 'pinch') return;
  if (!d.moved) {
    if (d.k === 'new') return addOne(d.t);
    if (d.k === 'pan') return pick(null);
    if (d.k === 'dim') {
      pick(d.id);
      const i = $('#g-L');
      i?.focus();
      i?.select();
    }
    return draw();
  }
  commit();
  update();
};
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);
sv.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    const p = at(e),
      k = Math.min(40, Math.max(0.05, view.k * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015))));
    view.x = p[0] - ((p[0] - view.x) * view.k) / k;
    view.y = p[1] - ((p[1] - view.y) * view.k) / k;
    view.k = k;
    draw();
  },
  { passive: false },
);

// ---- panel -----------------------------------------------------------------------------
// Changes a tree of the page into another, keeping what is the same: a field keeps the focus,
// and a button that is being pressed is still there
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || a.id !== b.id) return a.replaceWith(b);
  if (a.nodeType === 3) {
    if (a.data !== b.data) a.data = b.data;
    return;
  }
  const typing = a === document.activeElement && a.dataset.typing; // before its attributes go: b does not have this one
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  const A = [...a.childNodes],
    B = [...b.childNodes];
  B.forEach((q, i) => (A[i] ? morph(A[i], q) : a.append(q)));
  A.slice(B.length).forEach(q => q.remove());
  if (typing) return; // what is half written stays, also if it is not valid yet: the 6 of 600
  if (a.nodeName === 'INPUT') a.type === 'checkbox' ? (a.checked = b.hasAttribute('checked')) : (a.value = b.getAttribute('value') ?? '');
  if (a.nodeName === 'SELECT') a.value = [...b.options].find(o => o.hasAttribute('selected'))?.value ?? a.value;
}
let filling = false;
// live: something is being typed. If what it changes takes its field to another place (the 6 of 60 can put a screen before
// the mirror, and its row in another one of the table), all stays as it was until it is finished
const fill = (el, html, live) => {
  const n = el.cloneNode(false),
    place = (q, top) => (q === top ? '' : place(q.parentNode, top) + ' ' + [...q.parentNode.childNodes].indexOf(q)),
    a = document.activeElement;
  n.innerHTML = html;
  if (live && a.id && el.contains(a)) {
    const b = n.querySelector('#' + a.id);
    if (!b || place(a, el) !== place(b, n)) return;
  }
  filling = true;
  morph(el, n);
  filling = false;
};
const number = (id, n, v, u = 'mm', d = 3) => `<label class="f"><span>${n}</span><input type="text" inputmode="decimal" id="${id}" value="${show(v, d)}"><i>${u}</i></label>`,
  choice = (id, n, v, o, c = '') => `<label class="f ${c}"><span>${n}</span><select id="${id}">${o.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`,
  check = (id, n, v) => `<label class="ck"><input type="checkbox" id="${id}"${v ? ' checked' : ''}> ${n}</label>`;
// the families of the lenses of a microscope
const FAMILIES = {
  obj: [
    ['obj160', L('160 mm, achromatic', '160 mm, acromático')],
    ['obj160ph', L('160 mm, phase contrast', '160 mm, contraste de fases')],
    ['objinf', L('Infinity, achromatic', 'Infinito, acromático')],
    ['objinfph', L('Infinity, phase contrast', 'Infinito, contraste de fases')],
    ['objlwd', L('Infinity, long working distance', 'Infinito, gran distancia de trabajo (LWD)')],
  ],
  eye: [
    ['huygens', 'Huygens'],
    ['ramsden', 'Ramsden'],
    ['kellner', 'Kellner'],
    ['plossl', 'Plössl'],
  ],
};
const family = m => m.split('-')[0];
const microFields = i => {
  const R = realLens(i.m),
    fams = FAMILIES[R.micro],
    list = REAL_IDS.filter(m => (fams ? family(m) === family(i.m) : realLens(m).micro === R.micro));
  return [
    fams ? choice('p-fam', L('Type', 'Tipo'), family(i.m), fams, 'tall') : '',
    choice('p-m', fams ? L('Magnification', 'Aumento') : L('Model', 'Modelo'), i.m, list.map(m => [m, fams ? `${realLens(m).M}×${R.na ? ` / ${dec(realLens(m).na)}` : ''}` : realName(m)]), 'tall'),
    R.stops.length > 1 ? choice('p-N', L('Aperture diaphragm', 'Diafragma de apertura'), i.N, R.stops.map(n => [n, stopName(R, n)])) : '',
    `<p class="nt">${microSays(i, R)}</p>`,
  ];
};
const microSays = (i, R) => {
  if (R.micro === 'eye') return `f ${num(i.f)}. ${L('Its field focus is 10 mm inside the tube from its shoulder. Each ray goes through its glass.', 'Su foco de campo está 10 mm adentro del tubo desde el hombro. Cada rayo atraviesa sus vidrios.')}`;
  const at = `f ${num(i.f)}. ${L('The specimen goes', 'La muestra va')} <b>${num(R.a)} mm</b> ${L('from its front principal plane', 'de su plano principal anterior')} (${L('working distance', 'distancia de trabajo')} ${num(R.wd)}).`,
    oil = R.n > 1 ? L(` Oil immersion: on that side the angles drawn are those in the oil (n ${num(R.n)}).`, ` Inmersión en aceite: de ese lado los ángulos dibujados son los del aceite (n ${num(R.n)}).`) : '',
    ph = R.ph ? L(' Its phase ring dims the light that crosses it in the back focal plane.', ' Su anillo de fases atenúa la luz que lo cruza en el plano focal posterior.') : R.ring ? L(' Only the light of its annulus goes through: use many rays.', ' Solo pasa la luz de su anillo: usá muchos rayos.') : '';
  if (R.micro === 'cond') return `${at}${oil}${ph} ${L(`Its aperture diaphragm is in its front focal plane, ${num(R.f)} mm behind it.`, `Su diafragma de apertura está en su plano focal anterior, ${num(R.f)} mm detrás.`)}`;
  return `${at} ${R.inf ? L(`Corrected to infinity: a tube lens of 200 gives ${R.M}×.`, `Corregido al infinito: con una lente de tubo de 200 da ${R.M}×.`) : L('Its image is 150 mm behind its shoulder, for a tube of 160.', 'Su imagen queda 150 mm detrás del hombro, para un tubo de 160.')}${oil}${ph}`;
};
const lensFields = i => [
  choice('p-k', L('Type', 'Tipo'), shapeOf(i.k || '', i.f), Object.entries(SHAPES), 'tall'),
  choice('p-cyl', L('Curved', 'Curva'), i.cyl || '', [
    ['', L('All around: spherical', 'En todas direcciones: esférica')],
    ['on', L('In this plane: cylindrical, with power', 'En este plano: cilíndrica, con potencia')],
    ['off', L('Across it: cylindrical, no power here', 'Fuera del plano: cilíndrica, acá sin potencia')],
  ], 'tall'),
  number('p-f', 'Focal', i.f),
  number('p-d', L('Diameter', 'Diámetro'), i.d),
  i.k ? `<p class="nt">${glassSays(i)}</p>` : number('p-hh', L('Between principal planes', 'Entre planos principales'), i.hh),
];
// curves, glasses and thickness of a lens with a shape
const glassSays = i => {
  const S = Diagram.simple(i);
  if (!S) return `<b>${L('Those curves do not exist', 'Esas curvas no existen')}</b>${L(': use a longer focal length or a smaller diameter. Until then it is traced as an ideal lens.', ': usá una focal más larga o un diámetro menor. Mientras tanto se traza como lente ideal.')}`;
  if (S.flat) return `${L('Glass', 'Vidrio')} ${S.glass.filter(s => s[1] && s[2]).map(s => `${s[2]}, ${num(s[1])} mm`).join(' + ')}${L(': here it is seen along its axis, as a window.', ': acá se ve a lo largo de su eje, como una ventana.')}`;
  if (S.grooves) return L(`A sheet of acrylic (PMMA) of ${num(S.glass[0][1])} mm, with its grooves at the front: they go to the parallel light.`, `Una lámina de acrílico (PMMA) de ${num(S.glass[0][1])} mm, con los surcos en el frente: van hacia la luz paralela.`);
  if (i.k === 'co') return L(`Two plano-convex lenses of BK7, with radius ${num(Math.abs(S.glass[1][0]))} and ${num(S.glass[0][1])} mm thick in the middle. Their curves face each other, ${num(S.glass[1][1])} mm apart.`, `Dos lentes plano-convexas de BK7, de radio ${num(Math.abs(S.glass[1][0]))} y ${num(S.glass[0][1])} mm de espesor en el centro. Las curvas van enfrentadas, a ${num(S.glass[1][1])} mm.`);
  const R = S.glass.map(s => (isFinite(s[0]) ? num(Math.abs(s[0])) : L('flat', 'plana'))),
    t = S.glass.slice(0, -1);
  return [
    `${L('Radii, from its front', 'Radios, desde su frente')}: ${R.join(' / ')}${S.K ? L(`, the first one a conic, K ${num(S.K, 3)}`, `, el primero una cónica, K ${num(S.K, 3)}`) : ''}.`,
    `${L('Glass', 'Vidrio')} ${t.map(s => s[2]).join(' + ')}, ${t.map(s => num(s[1])).join(' + ')} mm ${L('thick in the middle', 'de espesor en el centro')}.`,
  ].join(' ');
};
// what a prism does to the axis, and the light it loses. hits: the light on it
const prismSays = (it, n, hits) => {
  const { len, seen, crit, leak } = n.glass,
    out = n.out[0],
    o = [];
  if (!out) return [L('The light does not get out of it.', 'La luz no sale de él.')];
  const turn = Diagram.norm180(Diagram.angOf(out.d) - Diagram.angOf(n.d)),
    aside = Math.abs((out.p[0] - n.p[0]) * n.d[1] - (out.p[1] - n.p[1]) * n.d[0]),
    straight = Math.abs(turn) < 0.005 || Math.abs(turn) > 179.995;
  o.push(`${L('Turns the beam', 'Desvía el haz')} <b>${num(turn < -179.995 ? 180 : turn)}°</b>${straight && aside > 0.005 ? L(` and moves it ${num(aside)} mm aside`, ` y lo corre ${num(aside)} mm al costado`) : ''}.`);
  const never = it.kind === 'tri' && nGlass(it.g, n.wl) * Math.sin((it.apex / 2) * Diagram.RAD) >= 1;
  if (never) o.push(`<b>${L('With that angle and that glass no light goes through its two faces', 'Con ese ángulo y ese vidrio ninguna luz pasa por sus dos caras')}</b>: ${L('it is reflected inside.', 'se refleja adentro.')}`);
  else if (it.kind === 'tri') o.push(L(`The least it can at ${num(n.wl)} nm: ${num(Diagram.leastTurn(it, n.wl))}°.`, `Lo mínimo posible a ${num(n.wl)} nm: ${num(Diagram.leastTurn(it, n.wl))}°.`));
  o.push(`<b>${num(len)} mm</b> ${L('of glass', 'de vidrio')}` + (Math.abs(out.M[0] - 1) < 1e-3 ? L(`, that for the image count as ${num(out.M[1])} of air.`, `, que para la imagen cuentan como ${num(out.M[1])} de aire.`) : '.'));
  if (seen.length && !Diagram.prism(it).coat) o.push(L(`It reflects inside at ${seen.map(a => num(a, 1) + '°').join(', ')}: all the light, from ${num(crit, 1)}°.`, `Refleja adentro a ${seen.map(a => num(a, 1) + '°').join(', ')}: toda la luz, desde ${num(crit, 1)}°.`));
  const all = hits.reduce((a, h) => a + h.I, 0),
    lost = all && hits.reduce((a, h) => a + (h.leak ? h.I : 0), 0) / all;
  if (leak || lost > 0.001) o.push(`<b>${L(`${num(100 * lost, 0)} % of its light goes out by a face that should reflect it`, `El ${num(100 * lost, 0)} % de su luz se escapa por una cara que tendría que reflejarla`)}</b>: ${L('it gets there too straight.', 'le llega demasiado de frente.')}`);
  return o;
};
// what a mixing rod does to the light: how much it is mixed, and what is lost
const rodSays = (it, n, hits) => {
  const all = hits.reduce((a, h) => a + h.I, 0),
    N = hits.map(h => h.n),
    lost = all && hits.reduce((a, h) => a + (h.leak ? h.I : 0), 0) / all,
    o = [L('After it the light starts again at its end: the images are of that end.', 'Después de ella la luz empieza de nuevo en su salida: las imágenes son de esa salida.')];
  if (!n.out.length) return [L('The light gets to its side.', 'La luz le llega de costado.')];
  if (N.length) o.push(L(`Reflections in its sides: from ${Math.min(...N)} to <b>${Math.max(...N)}</b>.`, `Reflexiones en sus lados: de ${Math.min(...N)} a <b>${Math.max(...N)}</b>.`), Math.max(...N) < 2 ? `<b>${L('It hardly mixes', 'Casi no mezcla')}</b>: ${L('it needs to be longer or thinner, or light more open.', 'tiene que ser más larga o más fina, o la luz más abierta.')}` : '');
  if (lost > 0.001) o.push(`<b>${L(`${num(100 * lost, 0)} % of its light goes out by its sides`, `El ${num(100 * lost, 0)} % de su luz se escapa por los lados`)}.</b>`);
  return o;
};
// what gets into a fibre, and why the rest does not
const fiberSays = (it, n, hits, light) => {
  const part = f => Diagram.arrives({ hits: new Map([[it.id, hits.filter(f)]]), from: light.from }, it.id), // of all the light of each source
    tilted = part(h => Math.abs(h.s) <= it.d / 2 && !h.in),
    max = Math.asin(it.na) / Diagram.RAD,
    o = [L(`It takes light up to ${num(max)}° from its axis, and gives all that cone.`, `Toma luz hasta ${num(max)}° de su eje, y entrega todo ese cono.`)];
  if (!n.out.length) return [L('The light gets to its back.', 'La luz le llega por atrás.')];
  part(h => h.in).forEach(({ src, part: p }, i) => {
    if (!hits.some(h => h.src === src.id)) return;
    const t = tilted[i].part,
      name = esc(Diagram.nameOf(doc, src));
    o.push(`${L('Goes in', 'Entra')}: <b>${num(100 * p, 1)} %</b> ${L(`of the light of ${name}`, `de la luz de ${name}`)}.`);
    if (t > 0.001) o.push(L(`Another ${num(100 * t, 1)} % falls on its core, but too tilted for its NA.`, `Otro ${num(100 * t, 1)} % cae en el núcleo, pero demasiado inclinado para su NA.`));
    if (p + t < 0.995) o.push(L('The rest does not get to its core.', 'El resto no llega al núcleo.'));
  });
  o.push(L('After it the light starts again at its other end, without polarization.', 'Después la luz empieza de nuevo en la otra punta, sin polarización.'));
  return o;
};
// The polarization of the light on an element. On a screen, of all of it together; on the rest, of each time the axis gets
// there: the light that comes back is not as it went
const polarSays = (it, T, hits) => {
  if (it.t !== 'screen') {
    const l = new Set(T.flat().filter(n => n.id === it.id && n.I > 1e-3).map(n => polWords(n.S)));
    return l.size ? `${L('Polarization', 'Polarización')}: <b>${[...l].join(L('</b>, and then <b>', '</b>, y después <b>'))}</b>.` : '';
  }
  const all = hits.reduce((a, h) => a + h.I, 0),
    S = [0, 1, 2].map(k => hits.reduce((a, h) => a + h.I * h.S[k], 0) / all);
  return all ? `${L('Polarization', 'Polarización')}: <b>${polWords(S)}</b>.` : '';
};
// its curve, and how wide it can be
const curveSays = i => {
  const C = Diagram.curve(i),
    o = [i.k === 'sph' ? L(`Radius ${num(2 * Math.abs(i.f))} mm.`, `Radio ${num(2 * Math.abs(i.f))} mm.`) : L(`The whole parabola has a focal length of ${num(Math.abs(C.vertex))} mm.`, `La parábola entera tiene una focal de ${num(Math.abs(C.vertex))} mm.`)];
  if (2 * Diagram.half(i) < i.d - 1e-9) o.push(`<b>${L(`With that focal length it cannot be wider than ${num(2 * Diagram.half(i))} mm`, `Con esa focal no puede tener más de ${num(2 * Diagram.half(i))} mm de ancho`)}</b>${L(': it is drawn and traced so.', ': así se dibuja y se traza.')}`);
  return o.join(' ');
};
// what a curved mirror does to the light of the axis
const mirrorSays = (it, n) => {
  if (!n.foc) return [L('The light gets to its back.', 'La luz le llega por atrás.')];
  const [a, b] = n.foc,
    o = [L(`Incidence ${num(Math.acos(Math.min(1, n.cos)) / Diagram.RAD)}°.`, `Incidencia ${num(Math.acos(Math.min(1, n.cos)) / Diagram.RAD)}°.`)];
  if (Math.abs(a / b - 1) > 0.002) o.push(L(`There its focal length is <b>${num(a)} mm</b> in the plane of the diagram and <b>${num(b)} mm</b> across it: astigmatism.`, `Ahí su focal es de <b>${num(a)} mm</b> en el plano del diagrama y de <b>${num(b)} mm</b> fuera de él: astigmatismo.`));
  if (it.off) {
    const e = Math.abs(Diagram.norm180(it.a - Diagram.ownAngle(it, n)));
    o.push(e < 0.01 ? L('It is at its angle.', 'Está en su ángulo.') : `<b>${L(`It is ${num(e)}° from its angle`, `Está a ${num(e)}° de su ángulo`)}</b>${L(': the image has aberrations.', ': la imagen tiene aberraciones.')}`);
  }
  return o;
};
const glassField = (i, t) => choice('p-g', L('Glass', 'Vidrio'), i.g, Diagram.TYPES[t].p.g.o.map(g => [g, `${g}, n ${num(nGlass(g, 587.6), 3)}`])),
  axisNote = () => `<p class="nt">${L('0° is the plane of the diagram and 90° the vertical, seen facing the light.', '0° es el plano del diagrama y 90° la vertical, visto con la luz de frente.')}</p>`;
const FIELDS = {
  src: i => [
    choice('p-mode', L('Beam', 'Haz'), i.mode, [
      ['col', L('Collimated', 'Colimado')],
      ['pt', L('Point', 'Puntual')],
    ]),
    i.mode === 'col' ? number('p-bd', L('Diameter', 'Diámetro'), i.bd) : number('p-ang', L('Half angle', 'Semiángulo'), i.ang, '°'),
    choice('w', L('Light', 'Luz'), i.fw ? 'led' : i.wl > 1 ? 'one' : i.wl, [
      ['one', L('One wavelength', 'Una longitud de onda')],
      ['led', L('LED, by its spectrum', 'LED, con su espectro')],
      [0, L('White, 3 colours', 'Blanca, 3 colores')],
      [1, L('White, all the spectrum', 'Blanca, todo el espectro')],
    ]),
    ...(i.fw
      ? [
          choice('led', L('Colour', 'Color'), ledOf(i.wl, i.fw)?.[0] || '', [...(ledOf(i.wl, i.fw) ? [] : [['', L('Another', 'Otro')]]), ...LEDS.map(([k, en, es, wl]) => [k, `${L(en, es)}, ${wl} nm`])], 'tall'),
          number('p-wl', L('Peak', 'Pico'), i.wl, 'nm'),
          number('p-fw', L('Width at half maximum', 'Ancho a media altura'), i.fw, 'nm'),
        ]
      : [i.wl > 1 ? number('p-wl', L('Wavelength', 'Longitud de onda'), i.wl, 'nm') : '']),
    choice('p-pts', L('Object', 'Objeto'), i.pts, [
      [1, L('On the axis', 'En el eje')],
      [3, L('Centre and edges', 'Centro y bordes')],
    ]),
    choice('p-pol', L('Polarization', 'Polarización'), i.pol || '', [
      ['', L('None', 'Ninguna')],
      ['lin', L('Linear', 'Lineal')],
    ]),
    i.pol ? number('p-pa', L('At', 'A'), i.pa, '°') : '',
    i.pts === 3 ? (i.mode === 'pt' ? number('p-oh', L('Size of the object', 'Tamaño del objeto'), i.oh) : number('p-fa', L('Field, to each side', 'Campo, a cada lado'), i.fa, '°')) : '',
  ],
  lens: i => (realLens(i.m)?.micro ? microFields(i) : [
    choice('p-m', L('Model', 'Modelo'), i.m || '', [['', L('Simple lens', 'Lente simple')], ...REAL_IDS.filter(m => !realLens(m).micro).map(m => [m, realName(m)])], 'tall'),
    ...(i.m
      ? [
          choice('p-N', L('Aperture', 'Diafragma'), i.N, realLens(i.m).stops.map(n => [n, fStop(n)])),
          `<p class="nt">f ${num(i.f)}. ${L('Entrance pupil', 'Pupila de entrada')} Ø${num(i.d)}. ${L('Between principal planes', 'Entre planos principales')} ${num(i.hh)}.</p>`,
        ]
      : lensFields(i)),
  ]),
  mla: i => [number('p-p', L('Each lens', 'Cada lente'), i.p), number('p-f', L('Focal of each', 'Focal de cada una'), i.f), number('p-d', L('Width of all', 'Ancho total'), i.d)],
  rod: i => [
    choice('p-kind', L('Type', 'Tipo'), i.kind, [
      ['rod', L('Bar of glass', 'Barra de vidrio')],
      ['tube', L('Tube of mirrors', 'Tubo de espejos')],
    ]),
    number('p-d', L('Width', 'Ancho'), i.d),
    number('p-len', L('Length', 'Largo'), i.len),
    ...(i.g ? [glassField(i, 'rod')] : []),
  ],
  fiber: i => [
    number('p-d', L('Core Ø', 'Núcleo Ø'), i.d),
    number('p-na', L('Numerical aperture', 'Apertura numérica'), i.na, ''),
    `<h3>${L('Its other end', 'La otra punta')}</h3><div class="two">${[['p-x2', 'X', i.x2], ['p-y2', 'Y', i.y2], ['p-a2', L('Angle°', 'Ángulo°'), i.a2]].map(([k, t, v]) => `<label><span>${t}</span><input type="text" inputmode="decimal" id="${k}" value="${show(v)}"></label>`).join('')}</div>`,
  ],
  pol: i => [number('p-ax', L('Axis', 'Eje'), i.ax, '°'), number('p-T', L('Transmission, along it', 'Transmisión, en su eje'), i.T, '%'), number('p-d', L('Width', 'Ancho'), i.d), axisNote()],
  wave: i => [
    choice('p-kind', L('Type', 'Tipo'), i.kind, [
      ['half', L('λ/2, half-wave', 'λ/2, media onda')],
      ['quarter', L('λ/4, quarter-wave', 'λ/4, cuarto de onda')],
    ], 'tall'),
    number('p-ax', L('Fast axis', 'Eje rápido'), i.ax, '°'),
    check('p-all', L('The same for every colour', 'Igual para todos los colores'), i.all),
    ...(i.all ? [] : [number('p-wl', L('Made for', 'Hecha para'), i.wl, 'nm')]),
    number('p-d', L('Width', 'Ancho'), i.d),
    axisNote(),
  ],
  xcube: i => [number('p-d', L('Side', 'Lado'), i.d), number('p-lo', L('To one side, up to', 'A un lado, hasta'), i.lo, 'nm'), number('p-hi', L('To the other, from', 'Al otro, desde'), i.hi, 'nm')],
  mirror: i => [
    choice('p-k', L('Shape', 'Forma'), mirrorOf(i), Object.entries(MIRRORS), 'tall'),
    ...(i.k ? [number('p-f', 'Focal', i.f)] : []),
    number('p-d', L('Width', 'Ancho'), i.d),
    ...(i.k === 'par' ? [number('p-off', L('Off axis', 'Fuera de eje'), i.off, '°')] : []),
    ...(i.off ? [check('p-inv', L('To the other side', 'Hacia el otro lado'), i.inv)] : []),
    ...(i.k ? [`<p class="nt">${curveSays(i)}</p>`] : []),
  ],
  diff: i => [number('p-ang', L('Opens, to each side', 'Abre, a cada lado'), i.ang, '°'), number('p-T', L('Transmission', 'Transmisión'), i.T, '%'), number('p-d', L('Width', 'Ancho'), i.d)],
  split: i => [
    choice('p-cube', L('Shape', 'Forma'), i.cube, [
      ['true', L('Cube', 'Cubo')],
      ['false', L('Plate', 'Lámina')],
    ]),
    number('p-d', L('Side', 'Lado'), i.d),
    choice('p-kind', L('Reflects', 'Refleja'), i.kind, [
      ['part', L('A part of the light', 'Una parte de la luz')],
      ['lo', L('The short wavelengths', 'Las longitudes de onda cortas')],
      ['hi', L('The long wavelengths', 'Las longitudes de onda largas')],
      ['pol', L('The vertical polarization', 'La polarización vertical')],
    ], 'tall'),
    i.kind === 'pol' ? '' : i.kind === 'part' ? number('p-R', L('Reflection', 'Reflexión'), i.R, '%') : number('p-cut', L('Cut', 'Corte'), i.cut, 'nm'),
  ],
  prism: i => [
    choice('p-kind', L('Shape', 'Forma'), i.kind, Object.entries({ ...PRISMS, right: L('90°, right angle', 'De 90°, ángulo recto') }), 'tall'),
    ...(i.kind === 'right'
      ? [
          choice('p-use', L('The light comes in', 'La luz entra'), i.use, [
            ['leg', L('By a short face: it turns 90°', 'Por un cateto: gira 90°')],
            ['hyp', L('By the long face: it goes back', 'Por la hipotenusa: vuelve')],
          ], 'tall'),
        ]
      : []),
    number('p-d', { tri: L('Side', 'Lado'), right: L('Short faces', 'Catetos'), penta: L('Faces of the light', 'Caras de la luz'), rhomb: L('Faces of the light', 'Caras de la luz') }[i.kind] || L('Height', 'Altura'), i.d),
    ...({
      tri: () => [number('p-apex', L('Angle of its apex', 'Ángulo del vértice'), i.apex, '°')],
      rhomb: () => [number('p-off', L('Moves the beam aside', 'Corre el haz al costado'), i.off)],
      wedge: () => [number('p-ang', L('Angle between faces', 'Ángulo entre caras'), i.ang, '°'), number('p-th', L('Thin edge', 'Borde fino'), i.th)],
      block: () => [number('p-th', L('Thickness', 'Espesor'), i.th)],
    }[i.kind]?.() || []),
    glassField(i, 'prism'),
    ...(i.kind === 'block' ? [] : [check('p-inv', L('To the other side', 'Hacia el otro lado'), i.inv)]),
  ],
  grating: i => [
    choice('p-refl', L('Type', 'Tipo'), i.refl, [
      ['false', L('Transmission', 'Transmisión')],
      ['true', L('Reflection', 'Reflexión')],
    ]),
    number('p-G', L('Lines', 'Líneas'), i.G, '/mm'),
    number('p-d', L('Width', 'Ancho'), i.d),
    choice('p-M', L('Orders', 'Órdenes'), i.M, [
      [1, '0, ±1'],
      [2, L('up to ±2', 'hasta ±2')],
      [3, L('up to ±3', 'hasta ±3')],
    ]),
  ],
  stop: i => [number('p-w', L('Opening', 'Apertura'), i.w), number('p-d', L('Outside', 'Exterior'), i.d)],
  filter: i => [
    choice('p-kind', L('Type', 'Tipo'), i.kind, [
      ['nd', L('Neutral', 'Neutro')],
      ['lp', L('LP: long wavelengths pass', 'LP: pasan las ondas largas')],
      ['sp', L('SP: short wavelengths pass', 'SP: pasan las ondas cortas')],
      ['bp', L('BP: a band passes', 'BP: pasa una banda')],
    ], 'tall'),
    ...(i.kind === 'bp' ? [number('p-lo', L('From', 'Desde'), i.lo, 'nm'), number('p-hi', L('To', 'Hasta'), i.hi, 'nm')] : i.kind === 'nd' ? [] : [number('p-cut', L('Cut', 'Corte'), i.cut, 'nm')]),
    number('p-T', L('Transmission', 'Transmisión'), i.T, '%'),
    number('p-d', L('Width', 'Ancho'), i.d),
    ...(i.kind === 'nd' ? [] : [check('p-mirrors', L('Follow the light it reflects', 'Seguir la luz que refleja'), i.mirrors)]),
  ],
  screen: i => [number('p-d', L('Width', 'Ancho'), i.d), check('p-thru', L('The light goes on', 'La luz sigue de largo'), i.thru)],
  text: i => [`<label class="f"><span>${L('Text', 'Texto')}</span><input type="text" class="wide" id="p-s" value="${esc(i.s)}"></label>`],
};
const imageSays = (src, abcd) => {
  const q = Diagram.image(src, abcd),
    of = src.t !== 'src' ? L(' of ', ' de ') + esc(Diagram.nameOf(doc, item(src.id))) : ''; // after a diffuser, a mixing rod or a fibre the image is its own
  if (!q) return L('parallel light', 'luz paralela');
  if (Math.abs(q.z) > 5000) return L('almost parallel light', 'luz casi paralela');
  if (Math.abs(q.z) < 0.005) return L(`image${of} right there`, `imagen${of} ahí mismo`);
  const z = num(Math.abs(q.z)),
    size = q.f ? `, f ${num(q.f)}` : `, ×${num(Math.abs(q.m), 3)}`;
  return q.z > 0 ? L(`image${of} ${z} mm ahead${size}`, `imagen${of} a ${z} mm${size}`) : L(`virtual image${of} ${z} mm behind${size}`, `imagen virtual${of} ${z} mm antes${size}`);
};
// what gets to a screen from each source, with the spectrum of the LEDs
const lightOn = (light, id) => {
  const all = Diagram.arrives(light, id).map(q => ({ ...q, name: Diagram.nameOf(doc, q.src) })),
    leds = all.filter(q => q.src.fw),
    th = dark.matches ? DARK : LIGHT;
  return `<h3>{{Light that arrives|Luz que llega}}</h3>${leds.length ? spectrum(leds, th) : ''}<table class="tb">${all
    .map(q => `<tr><td><i class="sw" style="background:${q.src.wl > 1 ? lightCol(Diagram.rgb(q.src.wl), th) : th.line}"></i>${esc(q.name)}${q.name === specOf(q.src) ? '' : ` <span class="nt">${specOf(q.src)}</span>`}</td><td>${num(100 * q.part, 1)} %</td></tr>`)
    .join('')}</table><p class="nt">${leds.length ? '{{Line: the spectrum of each LED, in nm. Filled: what gets here.|Línea: el espectro de cada LED, en nm. Relleno: lo que llega acá.}} ' : ''}{{The % is of the light its source gives in the diagram.|El % es de la luz que su fuente da en el diagrama.}}</p>`;
};
function panel(live) {
  const it = sel && item(sel),
    T = Diagram.trees(doc);
  let h = '';
  if (it) {
    const n = Diagram.nodeOf(T, it.id),
      on = n && !n.src;
    h += `<header><h2>${kindName(it)}</h2><button id="px" class="x" aria-label="{{Close|Cerrar}}">✕</button></header>`;
    if (it.t !== 'text') h += `<label class="f"><span>{{Name|Nombre}}</span><input type="text" class="wide" id="p-n" value="${esc(it.n || '')}" placeholder="${Diagram.codeOf(doc, it)}"></label>`;
    h += FIELDS[it.t](it).join('');
    h += '<h3>{{Place|Lugar}}</h3>';
    if (on) h += number('g-L', L('Distance from ', 'Distancia desde ') + `<b>${esc(Diagram.nameOf(doc, item(n.up.id)))}</b>`, n.L);
    const turn = on ? Diagram.turnOf(n) : null; // what reflects
    if (turn !== null) h += number('g-turn', L('Turns the beam', 'Desvía el haz'), turn, '°');
    h += `<div class="two">${[
      ['g-x', 'X', it.x],
      ['g-y', 'Y', it.y],
      ...(it.t === 'text' ? [] : [['g-a', L('Angle°', 'Ángulo°'), it.a]]),
    ]
      .map(([k, t, v]) => `<label><span>${t}</span><input type="text" inputmode="decimal" id="${k}" value="${show(v)}"></label>`)
      .join('')}</div>`;
    if (on) {
      const light = Diagram.trace(doc, doc.items.some(i => i.fw) ? 15 : 31), // an LED has many waves
        hits = light.hits.get(it.id) || [],
        s = hits.map(q => q.s),
        w = s.length ? Math.max(...s) - Math.min(...s) : 0,
        list = [];
      if (s.length) list.push(L('Light on it: ', 'Luz que le llega: ') + `<b>${num(w)} mm</b>` + L(' wide.', ' de ancho.'));
      else list.push(L('No light reaches it.', 'No le llega luz.'));
      if (Math.abs(n.s) > 0.005) list.push(L(`The axis is ${num(Math.abs(n.s))} mm off its centre.`, `El eje pasa a ${num(Math.abs(n.s))} mm de su centro.`));
      const im = Diagram.image(n.from, n.at);
      list.push(im && Math.abs(im.z) < 5000 ? (Math.abs(im.z) < 0.005 ? L('It is in focus.', 'Está en foco.') : im.z > 0 ? L(`It converges ${num(im.z)} mm ahead.`, `Converge ${num(im.z)} mm más adelante.`) : L(`It diverges from ${num(-im.z)} mm before.`, `Diverge desde ${num(-im.z)} mm antes.`)) : im ? L('It gets almost parallel light.', 'Le llega luz casi paralela.') : L('It gets parallel light.', 'Le llega luz paralela.'));
      const R = Diagram.real(it),
        S = Diagram.simple(it);
      if (S) {
        // distances to the glass itself: the ones of the table go to its principal planes
        const front = n.d[0] * Diagram.dir(it.a)[0] + n.d[1] * Diagram.dir(it.a)[1] < 0,
          next = n.kids[0],
          [z, z1] = [S.zs[0], S.zs.at(-1)],
          [p, q] = front ? [S.H - z, z1 - S.H1] : [z1 - S.H1, S.H - z]; // from each principal plane out to its vertex, against the light
        if (!['bc', 'co'].includes(it.k) && !S.flat) list.push(front ? L('The light comes in by its front.', 'La luz le entra por el frente.') : L('The light comes in by its back.', 'La luz le entra por atrás.'));
        list.push(
          `<b>${L('Glass', 'Vidrio')}</b>: ${L('at', 'a')} <b>${num(n.L + p)} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(n.up.id)))}` +
            (next ? ` ${L('and', 'y')} <b>${num(next.L + q)} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(next.id)))}` : '') + '.',
        );
      }
      if (R?.micro === 'obj') list.push(L(`Its shoulder is ${num(R.par)} mm from the specimen.`, `Su hombro queda a ${num(R.par)} mm de la muestra.`));
      if (R && !R.micro) {
        // distances to its flange, for its mount. The light comes in by the front (k = -1) or by the thread
        const k = n.d[0] * Diagram.dir(it.a)[0] + n.d[1] * Diagram.dir(it.a)[1] < 0 ? -1 : 1,
          next = n.kids[0];
        list.push(k < 0 ? L('The light comes in by its front.', 'La luz le entra por el frente.') : L('The light comes in by its thread.', 'La luz le entra por la rosca.'));
        list.push(
          `<b>${L('Flange', 'Brida')}</b>: ${L('at', 'a')} <b>${num(n.L - k * (k < 0 ? R.H : R.H1))} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(n.up.id)))}` +
            (next ? ` ${L('and', 'y')} <b>${num(next.L + k * (k < 0 ? R.H1 : R.H))} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(next.id)))}` : '') + '.',
        );
      }
      if (n.glass) list.push(...(it.t === 'rod' ? rodSays : prismSays)(it, n, hits));
      if (it.t === 'fiber') list.push(...fiberSays(it, n, hits, light));
      if (it.t === 'mla') list.push(L('Each small lens makes its own image: the one of the table is that of the lens in the middle.', 'Cada lentecita hace su propia imagen: la de la tabla es la de la lente del medio.'));
      if (it.cyl) list.push(it.cyl === 'on' ? L('It focuses only in this plane: parallel light makes a vertical line.', 'Enfoca solo en este plano: la luz paralela hace una línea vertical.') : L(`Its power is across the diagram: there, parallel light makes a line in this plane, at ${num(Math.abs(it.f))} mm${it.f < 0 ? ' before' : ''}.`, `Su potencia está fuera del diagrama: ahí la luz paralela hace una línea en este plano, a ${num(Math.abs(it.f))} mm${it.f < 0 ? ' antes' : ''}.`));
      if (Diagram.polar(doc) && hits.length) list.push(polarSays(it, T, hits));
      if (it.t === 'mirror' && it.k) list.push(...mirrorSays(it, n));
      if (it.t === 'diff') list.push(L(`After it there is no image of ${esc(Diagram.nameOf(doc, item(n.from.id)))}: the images are of the light on the diffuser.`, `Después de él no hay imagen de ${esc(Diagram.nameOf(doc, item(n.from.id)))}: las imágenes son de la luz sobre el difusor.`));
      if (it.t === 'grating') {
        list.push(L(`Incidence ${num(Math.acos(Math.min(1, n.cos)) / Diagram.RAD)}°.`, `Incidencia ${num(Math.acos(Math.min(1, n.cos)) / Diagram.RAD)}°.`));
        list.push(...n.out.filter(q => q.k !== '0').map(q => L('Order ', 'Orden ') + `${q.k.replace('-', '−')} ${L('at', 'a')} ${num(Diagram.norm180(Diagram.angOf(q.d) - Diagram.angOf(n.d)))}° ${L('from the beam', 'del haz')} (${num(n.wl)} nm).`));
      }
      h += `<p class="nt">${list.join(' ')}</p>`;
      if (it.t === 'screen' && s.length) h += lightOn(light, it.id);
      // its place is always there: if it came and went, the field of the table that is being typed would lose the focus
      if (it.t === 'screen' || it.t === 'stop') h += `<div class="act">${im && im.z + n.L > 0 && Math.abs(im.z) >= 0.005 ? '<button data-a="focus">{{Move to focus|Llevar al foco}}</button>' : ''}</div>`;
    } else if (it.t !== 'src' && it.t !== 'text') h += '<p class="nt">{{It is not on any beam: drag it near one.|No está en ningún haz: arrastralo cerca de uno.}}</p>';
    h += `<div class="act">${on && it.t === 'prism' && it.kind === 'tri' ? '<button data-a="least">{{Least deviation|Desviación mínima}}</button>' : ''}${on && it.off && it.t === 'mirror' ? '<button data-a="own">{{Put at its angle|Poner en su ángulo}}</button>' : ''}${it.t === 'text' ? '' : '<button data-a="flip">{{Turn 180°|Girar 180°}}</button>'}${it.l && it.t !== 'text' ? '<button data-a="lab">{{Name in its place|Nombre en su lugar}}</button>' : ''}<button data-a="dup">{{Duplicate|Duplicar}}</button><button data-a="del" class="dl">{{Remove|Quitar}}</button></div>`;
  } else h += `<header><h2>{{Diagram|Diagrama}}</h2></header><label class="f"><span>{{Title|Título}}</span><input type="text" class="wide" id="d-name" value="${esc(doc.name)}"></label>${choice('d-n', L('Rays of each beam', 'Rayos de cada haz'), opts.n, [3, 5, 9, 15, 31].map(n => [n, n]))}${choice('d-only', L('Show the rays', 'Mostrar los rayos'), opts.only, [
    ['false', L('All', 'Todos')],
    ['true', L('Those that reach a screen', 'Los que llegan a una pantalla')],
  ])}`;
  // the distances
  let any = false;
  for (const all of T) {
    if (all.length < 2) continue;
    any = true;
    const src = all[0].src,
      rows = [],
      seen = new Set([src.id]),
      go = (n, deep) => {
        for (const k of n.kids) {
          const el = item(k.id),
            again = seen.has(k.id),
            br = { r: '↰ ', t: '→ ', lo: '↰ ', hi: '↱ ' }[n.kids.length > 1 ? k.k : ''] || (el && item(n.id).t === 'grating' ? `m ${k.k.replace('-', '−')} → ` : '');
          seen.add(k.id);
          rows.push(
            `<tr${k.id === sel ? ' class="on"' : ''}><td style="padding-left:${4 + deep * 12}px">${br}<button class="lk" data-i="${k.id}">${esc(Diagram.nameOf(doc, el))}</button></td><td>${again ? num(k.L) : `<input type="text" inputmode="decimal" id="t-${k.id}" value="${show(k.L)}" aria-label="{{Distance to|Distancia hasta}} ${esc(Diagram.nameOf(doc, el))}">`}</td><td>${num(k.total)}</td></tr>`,
          );
          if ((el.t === 'lens' && el.cyl !== 'off') || k.out[0]?.M) rows.push(`<tr class="im"><td colspan="3" style="padding-left:${4 + deep * 12}px">${k.out[0]?.g ? `${num(k.out[0].g)} mm ${el.kind === 'tube' ? L('of tube', 'de tubo') : L('of glass', 'de vidrio')}` : ''}${Diagram.anew(el) ? '' : (k.out[0]?.g ? ', ' : '') + imageSays(k.to, k.after)}</td></tr>`);
          go(k, deep + (n.kids.length > 1 ? 1 : 0));
        }
      };
    go(all[0], 0);
    h += `<h3>{{Along the beam|A lo largo del haz}}${T.length > 1 ? ' · ' + esc(Diagram.nameOf(doc, src)) : ''}</h3><table class="tb"><tr><th>{{from|desde}} ${esc(Diagram.nameOf(doc, src))}</th><th>{{distance|distancia}}</th><th>total</th></tr>${rows.join('')}</table>`;
  }
  if (any) h += '<div class="act"><button data-a="table">{{Copy the distances|Copiar las distancias}}</button></div><p class="nt">{{In mm. In a lens, from its principal planes.|En mm. En una lente, desde sus planos principales.}}' + (T.flat().some(n => n.glass) ? ' {{In a prism or a mixing rod, from its faces: the total also counts its inside.|En un prisma o una barra, desde sus caras: el total suma también su interior.}}' : '') + (T.flat().some(n => item(n.id)?.t === 'fiber') ? ' {{In a fibre, from its other end: the total does not count its length.|En una fibra, desde la otra punta: el total no suma su largo.}}' : '') + '</p>';
  fill($('#side'), ht(h), live);
}
// what a field changes, from the diagram there was when it got the focus
let from = null;
function edit(e, final) {
  const id = e.target.id,
    it = sel && item(sel),
    raw = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (!id) return;
  if (id === 'd-n' || id === 'd-only') {
    if (id === 'd-n') opts.n = +raw;
    else opts.only = raw === 'true';
    saveOpts();
    return update();
  }
  from ||= doc;
  const base = from,
    was = it && base.items.find(i => i.id === it.id),
    v = parse(raw);
  let to = null;
  if (id === 'd-name') to = { ...base, name: raw.slice(0, 120) };
  else if (id.startsWith('t-')) to = v !== null && v > 0 ? Diagram.setDistance(base, id.slice(2), v, opts.carry) : null;
  else if (!was) return;
  else if (id === 'g-L') to = v !== null && v > 0 ? Diagram.setDistance(base, was.id, v, opts.carry) : null;
  else if (id === 'g-turn') to = v !== null && Math.abs(v) > 0.01 && Math.abs(v) <= 180 ? Diagram.change(base, was.id, i => Diagram.turnTo(i, nodeAt(base, was.id), v), opts.carry) : null;
  else if (/^g-[xya]$/.test(id)) to = v !== null ? Diagram.change(base, was.id, i => (i[id[2]] = v), opts.carry) : null;
  else if (id === 'w') to = Diagram.change(base, was.id, i => Object.assign(i, raw === 'led' ? { wl: 470, fw: 25 } : { wl: raw === 'one' ? (was.fw ? was.wl : 633) : +raw, fw: 0 }), opts.carry);
  else if (id === 'led') {
    const q = LEDS.find(q => q[0] === raw);
    to = q ? Diagram.change(base, was.id, i => Object.assign(i, { wl: q[3], fw: q[4] }), opts.carry) : null;
  }
  else {
    const k = id.slice(2),
      q = Diagram.TYPES[was.t].p[k],
      text = k === 'n' || k === 's',
      on = k === 'm' || k === 'k' || was.k || (Diagram.prism(was) && !text) ? nodeAt(base, was.id) : null,
      val = text || k === 'k' || k === 'fam' ? raw : typeof q.d === 'boolean' ? raw === true || raw === 'true' : q.o ? raw : v;
    if (val === null || (k === 'f' && !val) || (q?.a !== undefined && (val < q.a || val > q.b))) to = null;
    else
      to = Diagram.change(
        base,
        was.id,
        i => {
          i[k] = val;
          if (k === 'm') {
            delete i.N;
            if (!val) delete i.m;
            else if (!was.m && on && Math.cos((was.a - Diagram.angOf(on.d)) * Diagram.RAD) > 0) i.a += 180; // its front to where the light comes from
          }
          if (k === 'fam') {
            // the same magnification in another family, or the nearest
            const M = realLens(i.m).M,
              to = REAL_IDS.filter(m => family(m) === val).sort((a, b) => Math.abs(Math.log(realLens(a).M / M)) - Math.abs(Math.log(realLens(b).M / M)))[0];
            i.m = to;
            i.N = realLens(to).stops[0];
          }
          if (k === 'k') {
            // 'pc-' is a plano-concave: the same shape with its focal length negative
            i.k = val.replace('-', '');
            if (['pc', 'bc', 'sph', 'par'].includes(i.k)) i.f = Math.abs(i.f || 100) * (val.endsWith('-') ? -1 : 1);
            if (!was.k && on && was.t === 'lens') {
              // its front to where the light is more parallel: before it, or after
              const far = q => (q ? Math.abs(q.z) : Infinity),
                o = Diagram.angOf(on.d) + (far(Diagram.image(on.from, on.at)) >= far(Diagram.image(on.to, on.after)) ? 180 : 0);
              if (Math.cos((i.a - o) * Diagram.RAD) < 0) i.a += 180;
            }
          }
          if (k === 'refl') i.a += 180; // it keeps looking at the light
          if (on && was.t === 'mirror' && (k === 'off' || k === 'inv') && i.off) i.a = Diagram.ownAngle(i, on);
        },
        opts.carry,
      );
    // another lens in its place, or other curves: its first principal plane stays where it was. So does the face of a prism
    // Those of a microscope keep their focus where it was, as on a turret: they are parfocal with their specimen
    const focus = Diagram.focusOf(was),
      now = to?.items.find(i => i.id === was.id),
      then = now && Diagram.focusOf(now);
    if (focus && then) [now.x, now.y] = [Diagram.tidy(now.x + focus[0] - then[0]), Diagram.tidy(now.y + focus[1] - then[1])];
    else if (to && on) to = Diagram.setDistance(to, was.id, on.L, opts.carry);
  }
  if (to) doc = to;
  e.target.dataset.typing = final ? '' : 1;
  if (final) {
    from = null;
    if (!to) doc = base;
    commit();
  }
  update(!final);
}
const side = $('#side');
side.addEventListener('input', e => /INPUT/.test(e.target.nodeName) && e.target.type === 'text' && edit(e));
side.addEventListener('change', e => {
  if (!filling) return edit(e, true);
  // a field with the focus that goes away: what was typed is already in the diagram, and another element may be selected
  from = null;
  commit();
});
side.addEventListener('focusin', () => (from = null));
side.addEventListener('keydown', e => {
  if (e.target.type !== 'text') return;
  if (e.key === 'Enter') {
    edit(e, true);
    e.target.select();
  } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.inputMode === 'decimal') {
    const v = parse(e.target.value);
    if (v === null) return;
    e.preventDefault();
    e.target.value = show(v + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 0.1 : 1));
    edit(e, true);
  }
});
const ACT = {
  del() {
    if (!sel) return;
    doc = { ...doc, items: doc.items.filter(i => i.id !== sel) };
    sel = null;
    done(doc);
  },
  dup() {
    const it = sel && item(sel);
    if (!it) return;
    const n = Diagram.make(it.t, { ...it, id: Diagram.freshId(doc), l: null }),
      b = nodeAt(doc, sel),
      d = b && !b.src ? b.d : [1, 0],
      m = Diagram.shift(n, d[0] * 25, d[1] * 25 + (b && !b.src ? 0 : 25));
    for (const k of ['x', 'y', ...(n.t === 'fiber' ? ['x2', 'y2'] : [])]) n[k] = Diagram.tidy(m[k]);
    doc = { ...doc, items: [...doc.items, n] };
    sel = n.id;
    done(doc);
  },
  flip() {
    if (sel && item(sel).t !== 'text') done(Diagram.change(doc, sel, i => (i.a += 180), false));
  },
  least() {
    // the axis of the prism is that beam for yellow light: for another colour, half of what changes
    const n = nodeAt(doc, sel),
      it = item(sel),
      d = Diagram.change(
        doc,
        sel,
        i => {
          i.a = Diagram.tidy(Diagram.norm180(Diagram.angOf(n.d) + ((it.inv ? -1 : 1) * (Diagram.leastTurn(it, n.wl) - Diagram.leastTurn(it))) / 2));
          const t = (it.x - n.o[0]) * n.d[0] + (it.y - n.o[1]) * n.d[1]; // its middle on the beam
          i.x = Diagram.tidy(n.o[0] + n.d[0] * t);
          i.y = Diagram.tidy(n.o[1] + n.d[1] * t);
        },
        opts.carry,
      );
    done(Diagram.setDistance(d, sel, n.L, opts.carry));
  },
  own() {
    const n = nodeAt(doc, sel);
    done(Diagram.setDistance(Diagram.change(doc, sel, i => (i.a = Diagram.ownAngle(i, n)), opts.carry), sel, n.L, opts.carry));
  },
  lab() {
    done(Diagram.change(doc, sel, i => delete i.l, false));
  },
  focus() {
    const n = nodeAt(doc, sel),
      im = n && Diagram.image(n.from, n.at);
    if (im) done(Diagram.setDistance(doc, sel, n.L + im.z, opts.carry));
  },
  table(b) {
    const o = [];
    for (const all of Diagram.trees(doc)) {
      if (all.length < 2) continue;
      o.push([L('From', 'Desde'), L('To', 'Hasta'), L('Distance (mm)', 'Distancia (mm)'), 'Total'].join('\t'));
      for (const n of all.slice(1)) {
        const to = Diagram.nameOf(doc, item(n.id)),
          g = n.out[0]?.g;
        o.push([Diagram.nameOf(doc, item(n.up.id)), [to, item(n.id).n ? '' : specOf(item(n.id))].filter(Boolean).join(' '), num(n.L, 3), num(n.total, 3)].join('\t'));
        if (g) o.push([to, `${to} (${L('inside', 'por dentro')})`, num(g, 3), num(n.total + g, 3)].join('\t'));
      }
      o.push('');
    }
    copy(o.join('\n'), b);
  },
};
side.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'px') pick(null);
  else if (b.dataset.i) pick(b.dataset.i);
  else if (b.dataset.a) ACT[b.dataset.a](b);
});

// ---- bars ---------------------------------------------------------------------------------
document.querySelectorAll('[data-o]').forEach(b => {
  const k = b.dataset.o;
  b.setAttribute('aria-pressed', opts[k]);
  b.onclick = () => {
    opts[k] = !opts[k];
    b.setAttribute('aria-pressed', opts[k]);
    saveOpts();
    draw();
  };
});
$('#carry').checked = opts.carry;
$('#carry').onchange = e => {
  opts.carry = e.target.checked;
  saveOpts();
};
$('#stepS').value = String(opts.step);
if (!$('#stepS').value) $('#stepS').value = opts.step = 1;
$('#stepS').onchange = e => {
  opts.step = +e.target.value;
  saveOpts();
};
$('#undo').onclick = () => step(undo, redo);
$('#redo').onclick = () => step(redo, undo);
$('#fit').onclick = fit;
$('#lang').onclick = () => {
  store.set('optsys-viewer-lang', LANG === 'es' ? 'en' : 'es');
  location.reload();
};
let tt = 0;
function toast(t) {
  const b = $('#toast');
  b.textContent = t;
  b.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => b.classList.remove('on'), 4200);
}
addEventListener('keydown', e => {
  if ($('#dlg').open) return;
  const typing = /INPUT|SELECT|TEXTAREA/.test(e.target.nodeName) && e.target.type !== 'checkbox',
    k = e.key.toLowerCase(),
    c = e.ctrlKey || e.metaKey;
  if (e.key === 'Escape') {
    if (drag?.before) {
      doc = drag.before;
      if (!item(sel)) sel = null;
      drag = null;
      document.body.classList.remove('drag');
      return update();
    }
    return typing ? e.target.blur() : pick(null);
  }
  if (typing) return;
  if (c && (k === 'z' || k === 'y')) {
    e.preventDefault();
    return k === 'y' || e.shiftKey ? step(redo, undo) : step(undo, redo);
  }
  if (c) return;
  if (k === 'delete' || k === 'backspace') ACT.del();
  else if (k === 'd') ACT.dup();
  else if (k === 'f') ACT.flip();
  else if (k === '0') fit();
  else if (k.startsWith('arrow') && sel) {
    e.preventDefault();
    const s = e.shiftKey ? 0.1 : opts.step,
      n = nodeAt(doc, sel),
      ahead = k === 'arrowright' || k === 'arrowup' ? 1 : -1;
    if (n && !n.src) {
      if (n.L + ahead * s > 0) done(Diagram.setDistance(doc, sel, Diagram.tidy(n.L + ahead * s), opts.carry));
    } else
      done(
        Diagram.change(
          doc,
          sel,
          i => {
            if (k === 'arrowleft' || k === 'arrowright') i.x = Diagram.tidy(i.x + ahead * s);
            else i.y = Diagram.tidy(i.y - ahead * s);
          },
          opts.carry,
        ),
      );
  }
});

// ---- dialogs ---------------------------------------------------------------------------------
const dlg = (t, h) => {
  $('#dT').textContent = t;
  $('#dB').innerHTML = ht(h);
  if (!$('#dlg').open) $('#dlg').showModal();
};
$('#dX').onclick = () => $('#dlg').close();
const copy = (t, b) => {
  const o = b.textContent,
    say = s => {
      b.textContent = s;
      setTimeout(() => (b.textContent = o), 1500);
    };
  (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => say(L('Copied', 'Copiado'))).catch(() => {
    const a = document.createElement('textarea');
    a.value = t;
    b.after(a);
    a.select();
    say(L('Copy it with Ctrl+C', 'Copialo con Ctrl+C'));
  });
};
const fileName = () => (doc.name || L('diagram', 'diagrama')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '_').slice(0, 60);
const download = (blob, name) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
const asFile = () => svgFile(doc, { rays: opts.rays && opts.n, only: opts.only, axis: true, dims: opts.dims, bench: opts.bench });
$('#exB').onclick = () => {
  if (!doc.items.length) return toast(L('The diagram is empty.', 'El diagrama está vacío.'));
  dlg(
    L('Export', 'Exportar'),
    `<p class="nt">{{As it is seen now: with or without rays, distances and bench. The SVG has its real size: printed at 100 %, it is 1:1.|Tal como se ve ahora: con o sin rayos, cotas y mesa. El SVG sale en tamaño real: impreso al 100 % queda 1:1.}}</p><div class="act"><button id="xs">SVG</button><button id="xp">PNG</button></div>`,
  );
  $('#xs').onclick = () => download(new Blob([asFile().svg], { type: 'image/svg+xml' }), fileName() + '.svg');
  $('#xp').onclick = () => {
    const f = asFile(),
      k = 2400 / Math.max(f.w, f.h),
      i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas');
      c.width = Math.round(f.w * k);
      c.height = Math.round(f.h * k);
      c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      c.toBlob(b => download(b, fileName() + '.png'));
    };
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(f.svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${f.w * k}" height="${f.h * k}"`));
  };
};
const SAVES = 'optsys-diagram-saves';
function saveDlg() {
  let saves = {};
  try {
    saves = JSON.parse(store.get(SAVES) || '{}') || {};
  } catch {}
  dlg(
    L('Diagrams', 'Diagramas'),
    `<div class="row"><input type="text" id="sn" placeholder="{{Name|Nombre}}" value="${esc(doc.name)}" aria-label="{{Name|Nombre}}"><button id="sb">{{Save|Guardar}}</button></div><ul class="sv">${
      Object.keys(saves)
        .sort()
        .map(n => `<li><button class="lk" data-l="${esc(n)}">${esc(n)}</button><button data-d="${esc(n)}" class="dl">{{Delete|Borrar}}</button></li>`)
        .join('') || '<li class="nt">{{None saved yet.|Todavía no guardaste ninguno.}}</li>'
    }</ul><h3>{{Start from|Empezar de}}</h3><div class="act">${EX.map((e, i) => `<button data-e="${i}">${e[0]}</button>`).join('')}</div><h3>{{Take to another computer|Llevar a otra compu}}</h3><p class="nt">{{Diagrams are saved in this browser. To move one, copy this text and paste it there.|Los diagramas se guardan en este navegador. Para pasarlos, copiá este texto y pegalo allá.}}</p><textarea id="js" spellcheck="false">${esc(JSON.stringify(doc))}</textarea><div class="act"><button id="cj">{{Copy|Copiar}}</button><button id="lj">{{Open the pasted text|Abrir lo pegado}}</button></div>`,
  );
  $('#sb').onclick = () => {
    const n = $('#sn').value.trim();
    if (!n) return $('#sn').focus();
    done({ ...doc, name: n });
    saves[n] = doc;
    if (store.set(SAVES, JSON.stringify(saves))) saveDlg();
    else toast(L('This browser does not allow saving. Copy the text below.', 'Este navegador no deja guardar. Copiá el texto de abajo.'));
  };
  $('#cj').onclick = () => copy($('#js').value, $('#cj'));
  $('#lj').onclick = () => {
    try {
      open($('#js').value);
      $('#dlg').close();
    } catch {
      $('#dlg').close();
      toast(L('That text is not a diagram.', 'Ese texto no es un diagrama.'));
    }
  };
  $('#dB').onclick = e => {
    const { l, d, e: x } = e.target.dataset;
    if (l) open(saves[l]);
    else if (x) open(EX[x][1]());
    else if (d) {
      delete saves[d];
      store.set(SAVES, JSON.stringify(saves));
      return saveDlg();
    } else return;
    $('#dlg').close();
  };
}
$('#saveB').onclick = saveDlg;
$('#to3d').onclick = () => {
  if (!doc.items.some(i => i.t !== 'text')) return toast(L('The diagram is empty.', 'El diagrama está vacío.'));
  dlg(
    L('To 3D, in the workshop', 'Pasar a 3D, en el taller'),
    `${number('hb', L('Height of the beam over the bench', 'Altura del haz sobre la mesa'), doc.h)}<button class="big" data-go="guide"><b>{{As a guide|Como guía}}</b><span>{{Your setup in the workshop stays, with the diagram drawn at the height of the beam: assemble cages and mounts over it, and “Take to the guide” puts each part at its exact place.|Queda tu montaje del taller, con el diagrama dibujado a la altura del haz: armás las cages y los montajes encima, y “Llevar a la guía” pone cada pieza en su lugar exacto.}}</span></button><button class="big" data-go="parts"><b>{{With parts on posts|Con piezas en posts}}</b><span>{{A new setup, each element in an OptSys mount on its own post, over the guide. “Undo” in the workshop brings the old one back.|Un montaje nuevo, con cada elemento en un montaje OptSys sobre su post, encima de la guía. “Deshacer” en el taller recupera el anterior.}}</span></button>`,
  );
  $('#dB').onclick = e => {
    const go = e.target.closest('[data-go]')?.dataset.go;
    if (!go) return;
    const h = parse($('#hb').value);
    done(Diagram.clean({ ...doc, h: h ?? doc.h }));
    if (store.set('optsys-workshop-in', JSON.stringify({ doc, parts: go === 'parts' }))) location.href = '../workshop/';
    else toast(L('This browser does not allow saving: the diagram cannot go to the workshop.', 'Este navegador no deja guardar: el diagrama no puede pasar al taller.'));
  };
};
$('#helpB').onclick = () =>
  dlg(
    L('How to use it', 'Cómo se usa'),
    `<ul class="hp">
      <li><b>{{Add|Agregar}}:</b> {{drag an element to a beam: it stays centred on it. Or tap it, and it goes after the selected one.|arrastrá un elemento hasta un haz: queda centrado. O tocalo, y va después del elegido.}}</li>
      <li><b>{{Distances|Distancias}}:</b> {{type them in “Along the beam”, or click one in the drawing. They go along the beam, also after a mirror.|escribilas en “A lo largo del haz”, o tocá una cota en el dibujo. Van por el haz, también después de un espejo.}}</li>
      <li><b>{{Carry what follows|Llevar lo que sigue}}:</b> {{when an element moves or turns, all that the light meets after it goes along, with its distances. Without it, only that element moves. Shift while dragging does the opposite.|cuando un elemento se mueve o gira, todo lo que la luz encuentra después va con él, con sus distancias. Sin eso, se mueve solo. Con Mayús al arrastrar hace lo contrario.}}</li>
      <li><b>{{Turn|Girar}}:</b> {{drag the circle of the selected element (5° steps), or type the angle. In a mirror, “Turns the beam” is what the light is deviated.|arrastrá el circulito del elegido (de a 5°), o escribí el ángulo. En un espejo, “Desvía el haz” es cuánto cambia de dirección la luz.}}</li>
      <li><b>{{Image|Imagen}}:</b> {{under each lens, where the image is and its size. “Move to focus” takes a screen or an aperture there.|debajo de cada lente dice dónde está la imagen y su tamaño. “Llevar al foco” lleva ahí una pantalla o un diafragma.}}</li>
      <li><b>{{Type of lens|Tipo de lente}}:</b> {{in the panel of a lens: ideal, plano-convex, biconvex, plano-concave, biconcave, meniscus, aspheric or achromatic doublet. All but the ideal one have thickness and the aberrations and colours of their glass. Their front goes to the side where the light is more parallel; F turns them around.|en el panel de una lente: ideal, plano-convexa, biconvexa, plano-cóncava, bicóncava, menisco, asférica o doblete acromático. Todas menos la ideal tienen espesor, y las aberraciones y los colores de su vidrio. El frente va del lado donde la luz es más paralela; F las da vuelta.}}</li>
      <li><b>{{Enlarger lenses|Lentes de ampliadora}}:</b> {{choose the model and its aperture in the panel. It has its real barrel, principal planes and pupils, and the rays go through the glass of the EL-Nikkor; the panel says where the flange goes. F turns it around.|elegí el modelo y el diafragma en el panel. Tiene su barril, sus planos principales y sus pupilas reales, y los rayos atraviesan los vidrios de los EL-Nikkor; el panel dice dónde va la brida. F la da vuelta.}}</li>
      <li><b>{{Microscope|Microscopio}}:</b> {{objectives (160 mm or infinity, with phase contrast or long working distance), condensers and eyepieces. Put an objective after a point source and that is its specimen; changing it keeps the focus. Objectives and condensers are ideal up to their aperture; eyepieces have their glass. See the examples in “Diagrams”.|objetivos (de 160 mm o infinito, de contraste de fases o de gran distancia de trabajo), condensadores y oculares. Un objetivo puesto después de una fuente puntual la toma como muestra; al cambiarlo se conserva el foco. Objetivos y condensadores son ideales hasta su apertura; los oculares tienen sus vidrios. Mirá los ejemplos en “Diagramas”.}}</li>
      <li><b>LED:</b> {{a source with the spectrum of an LED: choose its colour, or type its peak and width. Dichroic filters that follow what they reflect join several in one beam, and the panel of a screen says how much of each one arrives. See “LED light source” in “Diagrams”.|una fuente con el espectro de un LED: elegí el color, o escribí su pico y su ancho. Los filtros dicroicos que siguen lo que reflejan juntan varios en un haz, y el panel de una pantalla dice cuánto llega de cada uno. Mirá “Fuente de luz LED” en “Diagramas”.}}</li>
      <li><b>{{Prisms|Prismas}}:</b> {{choose the shape and the glass in the panel. The light bends, parts its colours and reflects inside; what gets to a face too straight goes out by it, and the panel says how much. Distances go to its faces, and the glass is told apart.|elegí la forma y el vidrio en el panel. La luz se quiebra, separa sus colores y se refleja adentro; lo que llega a una cara demasiado de frente se escapa, y el panel dice cuánto. Las distancias van hasta sus caras, y el vidrio se dice aparte.}}</li>
      <li><b>{{From projectors|De proyectores}}:</b> {{the X prism joins or parts three colours. A mixing rod, or two arrays of microlenses, make the light even: see “Homogenizers” in “Diagrams”.|el prisma en X junta o separa tres colores. Una barra homogeneizadora, o dos matrices de microlentes, emparejan la luz: mirá “Homogeneizadores” en “Diagramas”.}}</li>
      <li><b>{{Optical fibre|Fibra óptica}}:</b> {{put its entrance on the beam, facing it, and drag the other end to its place. What follows goes with that end.|poné la entrada en el haz, de frente, y arrastrá la otra punta a su lugar. Lo que sigue va con esa punta.}}</li>
      <li><b>{{Polarization|Polarización}}:</b> {{with a polarizer, a waveplate, a polarizing cube or a polarized source, marks on the beam say how the light is: a line, in the plane of the diagram; a dot, vertical; a ring, circular.|con un polarizador, una lámina, un cubo polarizador o una fuente polarizada, unas marcas en el haz dicen cómo está la luz: una raya, en el plano del diagrama; un punto, vertical; un anillo, circular.}}</li>
      <li><b>{{Workshop|Taller}}:</b> {{“To 3D” takes the diagram there, and its “Diagram” button makes one from a setup.|“Pasar a 3D” lleva el diagrama, y el botón “Diagrama” del taller hace uno a partir de un montaje.}}</li>
    </ul><table>
      <tr><td>← →</td><td>{{Move one step along the beam (Shift, 0.1 mm)|Correr un paso por el haz (Mayús, 0,1 mm)}}</td></tr>
      <tr><td>Alt</td><td>{{While dragging: steps of 0.1 mm or 0.1°|Al arrastrar: pasos de 0,1 mm o 0,1°}}</td></tr>
      <tr><td>D / F</td><td>{{Duplicate / turn 180°|Duplicar / girar 180°}}</td></tr>
      <tr><td>{{Del|Supr}}</td><td>{{Remove|Quitar}}</td></tr>
      <tr><td>Ctrl Z / Ctrl Y</td><td>{{Undo / redo|Deshacer / rehacer}}</td></tr>
      <tr><td>0</td><td>{{Fit view|Encuadrar}}</td></tr>
    </table>`,
  );

// ---- examples ----------------------------------------------------------------------------------
// a chain along the beam: [type, distance from the one before, parameters, turn of a mirror]
function chain(name, src, list) {
  let d = Diagram.clean({ name, items: [{ id: 'e1', t: 'src', ...src }] });
  for (const [t, dist, p = {}, turn] of list) {
    const n = Diagram.trees(d)[0].at(-1),
      b = n.tails.find(q => q.k === (p.by ?? n.tails[0].k)),
      id = Diagram.freshId(d),
      it = Diagram.make(t, { ...p, id, x: b.o[0] + b.d[0] * dist, y: b.o[1] + b.d[1] * dist, a: Diagram.angOf(b.d) + (t === 'screen' ? 180 : 0) + (p.da || 0) });
    if (turn) it.a = Diagram.angleFor({ d: b.d }, turn);
    const more = it.hh / 2 || -(Diagram.prism(it)?.x || 0); // from its principal plane, or its face
    [it.x, it.y] = [it.x + b.d[0] * more, it.y + b.d[1] * more];
    d.items.push(it);
  }
  return d;
}
// Four LEDs in one beam, as the Zeiss Colibri RGB-UV: each with its collimator, and a longpass dichroic
// at 45 degrees that lets the longer ones go on and turns the next one into the beam. The lens at the end makes
// the images of the four chips in one place, the port of the microscope. All on the holes of the bench.
function ledSource() {
  const Y = -37.5, // of the beam
    led = (n, wl, fw, x, y, a) => ({ t: 'src', n, x, y, a, mode: 'pt', wl, fw, ang: 13, pts: 3, oh: 1 }),
    lens = (x, y, a, f = 25, d = 25) => ({ t: 'lens', x, y, a, f, d }),
    joins = (x, cut) => ({ t: 'filter', x, y: Y, a: -45, d: 40, T: 95, kind: 'lp', cut, mirrors: true }),
    from = (n, wl, fw, x) => [{ ...led(n, wl, fw, x, Y + 100, 90), l: [0, 16] }, { ...lens(x, Y + 75, 90), l: [-21, 8] }];
  return Diagram.inOrder(
    Diagram.clean({
      name: L('LED light source, 4 colours', 'Fuente de luz LED, 4 colores'),
      items: [
        led(L('Red', 'Rojo'), 630, 18, -162.5, Y, 0),
        lens(-137.5, Y, 0),
        joins(-87.5, 590),
        joins(-37.5, 505),
        joins(12.5, 425),
        lens(62.5, Y, 0, 50, 30),
        { t: 'screen', n: L('Microscope port', 'Entrada del microscopio'), x: 112.5, y: Y, a: 180, d: 20 },
        ...from(L('Green', 'Verde'), 567, 100, -87.5),
        { t: 'filter', x: -87.5, y: Y + 50, a: 90, d: 25, T: 95, kind: 'bp', lo: 540, hi: 570 },
        ...from(L('Blue', 'Azul'), 470, 25, -37.5),
        ...from('UV', 385, 12, 12.5),
      ],
    }),
  );
}
// The lamp house of the Zeiss Colibri, folded as it is: red goes straight on, the neutral white LED joins it at the
// first dichroic, and 365 and 470, already together, at the second. The lens makes the images of the chips at the
// mouth of the mixing tube, and the last one takes its end to the port.
function colibri() {
  const X = -62.5, // of the red beam, that goes down
    Y = -37.5, // of the first dichroic
    B = Y + 75, // of the second and the third
    M = B + 75, // of the tube
    U = X + 125, // of the UV, past the end of the tube: its axis also goes on through the third dichroic
    led = (n, wl, fw, x, y, a) => ({ t: 'src', n, x, y, a, mode: 'pt', wl, fw, ang: 13, pts: 3, oh: 1 }),
    lens = (x, y, a, f = 25, d = 25) => ({ t: 'lens', x, y, a, f, d }),
    joins = (x, y, a, cut, l) => ({ t: 'filter', x, y, a, d: 40, T: 95, kind: 'lp', cut, mirrors: true, l });
  return Diagram.inOrder(
    Diagram.clean({
      name: 'Zeiss Colibri',
      items: [
        led(L('Red', 'Rojo'), 625, 18, X, Y - 75, -90),
        lens(X, Y - 50, -90),
        joins(X, Y, -135, 600, [44, -4]),
        joins(X, B, -45, 535),
        lens(X, B + 50, -90, 50, 30),
        { t: 'mirror', x: X, y: M, a: 45, d: 30 },
        { t: 'rod', kind: 'tube', n: L('Mixing tube', 'Tubo mezclador'), x: X + 62.5, y: M, a: 0, d: 4, len: 75 },
        lens(X + 150, M, 0),
        { t: 'screen', n: L('Microscope port', 'Entrada del microscopio'), x: X + 200, y: M, a: 180, d: 20 },
        led(L('Neutral white', 'Blanco neutro'), 567, 100, X - 75, Y, 0),
        lens(X - 50, Y, 0),
        { t: 'filter', x: X - 25, y: Y, a: 0, d: 25, T: 95, kind: 'bp', lo: 540, hi: 580 },
        led('UV', 365, 12, U, B - 75, -90),
        lens(U, B - 50, -90),
        joins(U, B, 135, 425, [-34, -17]),
        led(L('Blue', 'Azul'), 470, 25, U + 75, B, 180),
        lens(U + 50, B, 180),
      ],
    }),
  );
}
// Three LEDs in one beam by the X prism of a 3LCD projector: green goes through it, and blue and red come in by its sides
function threeLcd() {
  const Y = -12.5,
    X = -37.5, // of the prism
    from = (n, wl, fw, dx, dy, a, l) => [
      { t: 'src', n, x: X + 100 * dx, y: Y + 100 * dy, a, mode: 'pt', wl, fw, ang: 13, pts: 3, oh: 1, l },
      { t: 'lens', x: X + 75 * dx, y: Y + 75 * dy, a, f: 25, d: 25 },
    ];
  return Diagram.inOrder(
    Diagram.clean({
      name: L('X prism of a 3LCD projector', 'Prisma en X de proyector 3LCD'),
      items: [
        ...from(L('Green', 'Verde'), 525, 35, -1, 0, 0),
        { t: 'xcube', x: X, y: Y, a: 0, d: 25, l: [-32, -20] },
        { t: 'lens', x: X + 75, y: Y, a: 0, f: 50, d: 30 },
        { t: 'screen', x: X + 125, y: Y, a: 180, d: 20 },
        ...from(L('Blue', 'Azul'), 450, 20, 0, -1, -90, [-22, 0]),
        ...from(L('Red', 'Rojo'), 630, 18, 0, 1, 90, [-22, 0]),
      ],
    }),
  );
}
// The two ways of a projector to light its panel evenly: a bar, whose end a lens takes to it, and two arrays of microlenses,
// where the second one and the lens make the images of all the small lenses of the first in the same place
function homogenizers() {
  const src = { t: 'src', wl: 550 },
    row = (y, list) => {
      let x = -150;
      return list.map(([q, L]) => ({ a: 0, y, ...q, x: (x += L) }));
    };
  return Diagram.clean({
    name: L('Homogenizers', 'Homogeneizadores'),
    items: [
      ...row(-50, [
        [{ ...src, mode: 'pt', ang: 20 }, 0],
        [{ t: 'rod', d: 5, len: 75 }, 40],
        [{ t: 'lens', f: 30, d: 60 }, 97.5],
        [{ t: 'screen', a: 180, d: 20 }, 60],
      ]),
      ...row(50, [
        [{ ...src, mode: 'col', bd: 21 }, 0],
        [{ t: 'mla', d: 24, p: 3, f: 30 }, 50],
        [{ t: 'mla', d: 24, p: 3, f: 30 }, 30],
        [{ t: 'lens', f: 100, d: 40 }, 30],
        [{ t: 'screen', a: 180, d: 20 }, 100],
      ]),
    ],
  });
}
// A polarizing cube shares out light without polarization, one half to each side. What goes through comes back vertical, for
// the plate and the mirror, and the cube sends it to the other screen instead of to the source
const isolator = () =>
  Diagram.clean({
    name: L('Polarizing cube and λ/4', 'Cubo polarizador y λ/4'),
    items: [
      { t: 'src', x: -125, y: 0, bd: 6 },
      { t: 'split', x: 0, y: 0, a: 135, kind: 'pol' },
      { t: 'wave', x: 50, y: 0, kind: 'quarter', ax: 45 },
      { t: 'mirror', x: 100, y: 0, a: 180 },
      { t: 'screen', n: L('Vertical half', 'Mitad vertical'), x: 0, y: -75, a: -90, d: 20 },
      { t: 'screen', n: L('What comes back', 'Lo que vuelve'), x: 0, y: 75, a: 90, d: 20 },
    ],
  });
// A microscope: the specimen, the objective, its image (with a tube lens, corrected to infinity) and an eyepiece,
// that sends the light of each point out parallel. The image of the objective is in the field focus of the eyepiece
function microscope(inf) {
  const R = realLens(inf ? 'objinf-10' : 'obj160-10'),
    E = realLens('plossl-10'),
    image = inf ? 200 : R.H1 + 150, // from its rear principal plane
    name = inf ? L('Microscope, infinity corrected', 'Microscopio corregido al infinito') : L('Microscope, 160 mm', 'Microscopio de 160 mm');
  return chain(name, { x: -250, y: 0, mode: 'pt', ang: 12, pts: 3, oh: 0.8, wl: 550, n: L('Specimen', 'Muestra') }, [
    ['lens', R.a, { m: inf ? 'objinf-10' : 'obj160-10', da: 180 }],
    ...(inf
      ? [
          ['lens', 120, { f: 200, d: 32, k: 'ac', da: 180, n: L('Tube lens', 'Lente de tubo') }],
          ['stop', image, { w: 18, d: 30, n: L('Image', 'Imagen') }],
        ]
      : [['stop', image, { w: 18, d: 30, n: L('Image', 'Imagen') }]]),
    ['lens', E.f, { m: 'plossl-10', da: 180 }],
    ['screen', 25, { d: 20, n: L('Eye', 'Ojo') }],
  ]);
}
// Köhler: the collector makes the image of the source on the aperture diaphragm, in the front focal plane of the condenser,
// and the condenser the image of the field diaphragm on the specimen
function kohler() {
  const C = realLens('mcond-abbe09'),
    O = realLens('obj160-10'),
    f = 40,
    field = 200, // from the field diaphragm to the condenser
    u = 80; // from the source to the collector
  return chain(L('Köhler illumination', 'Iluminación de Köhler'), { x: -450, y: 0, mode: 'pt', ang: 9, pts: 3, oh: 3, wl: 550, n: L('Lamp', 'Lámpara') }, [
    ['lens', u, { f: 1 / (1 / u + 1 / (field - C.f + 30)), d: 32 }],
    ['stop', 30, { w: 8, d: 40, n: L('Field diaphragm', 'Diafragma de campo') }],
    ['lens', field, { m: 'mcond-abbe09', N: 0.25 }],
    ['stop', 1 / (1 / C.f - 1 / field), { w: 4, d: 12, n: L('Specimen', 'Muestra') }],
    ['lens', O.a, { m: 'obj160-10', da: 180 }],
    ['screen', O.H1 + 150, { d: 30, n: L('Image', 'Imagen') }],
  ]);
}
// Several chains in one diagram, as the two sides of binoculars
const together = (name, ...docs) => Diagram.clean({ name, items: docs.flatMap(d => d.items.map(({ id, ...it }) => it)) });
// An eyepiece of that model, f after the focus at x, y, the light going to `to` degrees, and the eye behind it
function ocular(m, x, y, to) {
  const R = realLens(m),
    d = Diagram.dir(to),
    at = k => ({ x: x + d[0] * k, y: y + d[1] * k }),
    z = R.f + Diagram.make('lens', { m }).hh / 2;
  return [
    { t: 'lens', m, ...at(z), a: to + 180 },
    { t: 'screen', n: L('Eye', 'Ojo'), ...at(z + 30), a: to + 180, d: 20 },
  ];
}
// Three points across a film or a mask, each with its cone aimed at the lens, so that all of them get through
function points(d, at, so, half, ang, wl) {
  for (const k of [-1, 0, 1])
    d.items.push({ t: 'src', x: at.x, y: at.y + k * half, a: Math.atan((k * half) / so) / Diagram.RAD, mode: 'pt', ang, wl: wl[k + 1], l: [-12, 14 * k] });
  return Diagram.clean(d);
}
// An enlarger: the condenser makes the image of the lamp in the lens, so all the light through the negative gets to the paper.
// The other sources are three points of the negative, to see its image form
function enlarger(name, { lamp, mask, lens, da = 0, M, cond, gap, u, ang, wl, paper, oh, pang, names }) {
  const f = realLens(lens).f,
    so = f * (1 + 1 / M),
    d = chain(name, { x: -u, y: 0, mode: 'pt', ang, wl: wl[0], n: lamp }, [
      ['lens', u, { f: 1 / (1 / u + 1 / (gap + so)), d: cond, k: 'co', n: L('Condenser', 'Condensador') }],
      ['stop', gap, { w: mask, d: cond, n: names[0] }],
      ['lens', so, { m: lens, da }],
      ['screen', f * (1 + M), { d: paper, n: names[1] }],
    ]),
    neg = d.items[2];
  return points(d, neg, so, oh, pang, wl[1]);
}
const enlargerEx = () =>
  enlarger(L('Condenser enlarger, 6×', 'Ampliadora de condensador, 6×'), {
    lamp: L('Lamp', 'Lámpara'), lens: 'nikold-50', M: 6, mask: 36, cond: 70, gap: 20, u: 150, ang: 9, wl: [550, [650, 600, 470]], paper: 260, oh: 12, pang: 5,
    names: [L('Negative, 36 mm', 'Negativo, 36 mm'), L('Paper', 'Papel')],
  });
// The same the other way round, as in photolithography: the mask is at the long side and the lens looks at it with its front
const reducerEx = () =>
  enlarger(L('Reducer for photolithography, 1:5', 'Reductor para fotolitografía, 1:5'), {
    lamp: 'UV LED', lens: 'nikold-50', da: 180, M: 1 / 5, mask: 40, cond: 70, gap: 40, u: 120, ang: 11, wl: [405, [470, 450, 430]], paper: 16, oh: 15, pang: 1.2,
    names: [L('Mask', 'Máscara'), L('Wafer or plate', 'Oblea o placa')],
  });
// A microfilm reader: a condenser, the film, a short lens that enlarges it 12 times and two mirrors that fold the way to the screen
function microfilm() {
  const f = realLens('nikold-50').f,
    M = 12,
    so = f * (1 + 1 / M),
    d = chain(L('Microfilm reader, 12×', 'Lector de microfilm, 12×'), { x: -120, y: 0, mode: 'pt', ang: 11, wl: 550, n: L('Lamp', 'Lámpara') }, [
      ['lens', 90, { f: 1 / (1 / 90 + 1 / (30 + so)), d: 44, k: 'co', n: L('Condenser', 'Condensador') }],
      ['stop', 30, { w: 24, d: 60, n: L('Film, 35 mm', 'Película de 35 mm') }],
      ['lens', so, { m: 'nikold-50' }],
      ['mirror', 200, { d: 150 }, 90],
      ['mirror', 270, { d: 290 }, 90],
      ['screen', f * (1 + M) - 470, { d: 320, n: L('Screen', 'Pantalla') }],
    ]),
    film = d.items[2];
  return points(d, film, so, 9, 4, [650, 600, 470]);
}
// Telescopes, looking at three stars: one on the axis and one to each side
const stars = (x, bd, fa) => ({ x, y: 0, bd, fa, pts: 3, wl: 550, n: L('Stars', 'Estrellas') });
function kepler() {
  const E = realLens('plossl-20');
  return chain(L('Keplerian telescope, 20×', 'Telescopio de Kepler, 20×'), stars(-100, 40, 1), [
    ['lens', 100, { f: 250, d: 50, k: 'ac', da: 180, n: L('Objective', 'Objetivo') }],
    ['stop', 250, { w: 12, d: 30, n: L('Field stop', 'Diafragma de campo') }],
    ['lens', E.f, { m: 'plossl-20', da: 180 }],
    ['screen', 15, { d: 20, n: L('Eye', 'Ojo') }],
  ]);
}
const galileo = () =>
  chain(L('Galilean telescope, 4×', 'Telescopio de Galileo, 4×'), stars(-80, 30, 2), [
    ['lens', 80, { f: 200, d: 40, k: 'ac', da: 180, n: L('Objective', 'Objetivo') }],
    ['lens', 150, { f: -50, d: 24, k: 'pc', n: L('Negative eyepiece', 'Ocular negativo') }],
    ['screen', 30, { d: 30, n: L('Eye', 'Ojo') }],
  ]);
// a parabola of f 300, and a flat mirror at 45 degrees that takes the focus out of the tube. It hides the middle of the light
const newton = () =>
  Diagram.clean({
    name: L('Newtonian telescope', 'Telescopio newtoniano'),
    items: [
      { t: 'src', ...stars(-200, 76, 0.5) },
      { t: 'mirror', n: L('Parabolic primary', 'Primario parabólico'), x: 200, y: 0, a: 180, d: 80, k: 'par', f: 300 },
      { t: 'mirror', n: L('Diagonal', 'Diagonal'), x: -50, y: 0, a: 45, d: 22 },
      ...ocular('plossl-10', -50, -50, 90),
    ],
  });
// The primary has a hole: here it is two pieces of one parabola of f 200, off its axis. The secondary, convex, puts the focus
// behind it and makes the focal length 4 times longer
function cassegrain() {
  const F = 200,
    h = 30,
    off = (2 * Math.atan(h / (2 * F))) / Diagram.RAD,
    part = s => ({ t: 'mirror', n: L('Primary', 'Primario'), x: -(h * h) / (4 * F), y: -s * h, a: 180 + (s * off) / 2, d: 22, k: 'par', f: F + (h * h) / (4 * F), off, inv: s < 0 });
  return Diagram.clean({
    name: L('Cassegrain telescope', 'Telescopio Cassegrain'),
    items: [
      { t: 'src', ...stars(-260, 80, 0.25) },
      part(1),
      part(-1),
      { t: 'mirror', n: L('Convex secondary', 'Secundario convexo'), x: -150, y: 0, a: 0, d: 22, k: 'sph', f: -200 / 3 },
      ...ocular('plossl-10', 50, 0, 0),
    ],
  });
}
// Binoculars: each side has two 90° prisms used by their long face, that fold the way and bring the eyepieces closer. In the real
// ones the second prism is turned 90°, out of this plane, and so the image is upright
function binoculars() {
  const side = s =>
    chain('', { x: -80, y: s * 77, bd: 26, fa: 0.8, pts: 3, wl: 550, n: s < 0 ? L('Left', 'Izquierda') : L('Right', 'Derecha') }, [
      ['lens', 80, { f: 220, d: 32, k: 'ac', da: 180, n: L('Objective', 'Objetivo') }],
      ['prism', 110, { kind: 'right', use: 'hyp', d: 32, inv: s < 0, n: L('Porro 1', 'Porro 1') }],
      ['prism', 30, { kind: 'right', use: 'hyp', d: 32, inv: s > 0, n: L('Porro 2', 'Porro 2') }],
      ['lens', 220 - 110 - 30 - 2 * ((32 * Math.SQRT2) / 1.5168) + 25, { m: 'plossl-10', da: 180 }],
      ['screen', 25, { d: 20, n: L('Eye', 'Ojo') }],
    ]);
  return together(L('Porro binoculars', 'Binoculares de Porro'), side(-1), side(1));
}
// A theodolite: its telescope focuses with a negative lens that slides inside, and the optical plummet looks down, with a prism,
// at the point of the ground under it (drawn apart, on its side)
function theodolite() {
  const u = 600,
    f = 200,
    at = 220, // of the focusing lens
    fl = -150,
    o = 1 / (1 / f - 1 / u) - at, // the image of the objective, behind the focusing lens
    scope = chain('', { x: -u, y: 0, mode: 'pt', ang: 1.5, pts: 3, oh: 6, wl: 550, n: L('Target', 'Mira') }, [
      ['lens', u, { f, d: 40, k: 'ac', da: 180, n: L('Objective', 'Objetivo') }],
      ['lens', at, { f: fl, d: 24, n: L('Focusing lens', 'Lente de enfoque') }],
      ['screen', 1 / (1 / fl + 1 / o), { d: 16, thru: true, n: L('Reticle', 'Retículo') }],
      ['lens', 25, { m: 'plossl-10', da: 180 }],
      ['screen', 25, { d: 20, n: L('Eye', 'Ojo') }],
    ]),
    plummet = chain('', { x: -200, y: 240, mode: 'pt', ang: 3, pts: 3, oh: 10, wl: 600, n: L('Ground point', 'Punto del suelo') }, [
      ['lens', 250, { f: 60, d: 20, k: 'ac', da: 180, n: L('Plummet objective', 'Objetivo de la plomada') }],
      ['prism', 30, { kind: 'right', d: 15 }],
      ['screen', 1 / (1 / 60 - 1 / 250) - 30 - 15 / 1.5168, { d: 14, thru: true, n: L('Plummet reticle', 'Retículo de la plomada') }],
      ['lens', 25, { m: 'plossl-10', da: 180 }],
      ['screen', 25, { d: 20, n: L('Eye', 'Ojo') }],
    ]);
  return together(L('Theodolite: telescope and optical plummet', 'Teodolito: anteojo y plomada óptica'), scope, plummet);
}
// An automatic level. The second mirror hangs as a pendulum, half the focal length before the reticle: when the instrument is
// `tilt` degrees off, it stays as it was, and the horizontal line of sight still falls on the cross
const PEND = -1; // the way the pendulum turns against the instrument
function level(tilt) {
  const name = tilt ? L('Automatic level, tilted 1°', 'Nivel óptico automático, inclinado 1°') : L('Automatic level', 'Nivel óptico automático'),
    M1 = { x: 60, y: 0 },
    pend = { x: 60, y: 40 },
    d = Diagram.clean({
      name,
      items: [
        { t: 'src', x: -100, y: 0, a: tilt, bd: 30, wl: 550, n: L('Horizontal line of sight', 'Visual horizontal') },
        { t: 'lens', x: 0, y: 0, a: 180, f: 200, d: 40, k: 'ac', n: L('Objective', 'Objetivo') },
        { t: 'mirror', ...M1, a: -135, d: 36, n: L('Fixed mirror', 'Espejo fijo') },
        { t: 'mirror', ...pend, a: 45 + PEND * tilt, d: 36, n: L('Pendulum', 'Péndulo') },
        { t: 'screen', x: 160, y: 40, a: 180, d: 16, thru: true, n: L('Reticle', 'Retículo') },
        ...ocular('plossl-10', 160, 40, 0),
      ],
    });
  return d;
}
// The owner's spectrometer with its lamp source, with the distances of the parts (docs/design/lamp_carriage.md and
// spectrometer_case.md). The lamp shines to both sides: it is two sources in one place, and the mirror, with its centre on the
// filament, sends the second one back through it. The radius of the mirror is not measured: 25 is assumed.
function lampSource() {
  const X = -257, // of the filament
    slit = X + 227.03,
    grating = slit + 183.82,
    cam = 130, // where the camera arm goes: 50 degrees from the slit arm
    on = (q, p) => ({ ...p, x: grating + q * Diagram.dir(cam)[0], y: q * Diagram.dir(cam)[1], a: cam + 180 }),
    lamp = { t: 'src', x: X, y: 0, mode: 'pt', wl: 1 };
  return Diagram.clean({
    name: L('Spectrometer with its lamp source', 'Espectrómetro con su fuente de luz'),
    bench: { w: 900, d: 450 },
    h: 44.4,
    items: [
      { ...lamp, n: L('Lamp', 'Lámpara'), a: 0, ang: 29.7, l: [0, -62] },
      { t: 'lens', n: L('Collector', 'Colector'), x: X + 38.411, y: 0, a: 0, k: 'pc', f: 36.014, d: 34 },
      { t: 'stop', n: L('Iris', 'Diafragma'), x: X + 53.2, y: 0, a: 0, w: 10, d: 39, l: [8, -52] },
      { t: 'filter', n: L('Filter', 'Filtro'), x: X + 86.95, y: 0, a: 0, d: 50, kind: 'lp', cut: 500 },
      { t: 'lens', x: slit - 80.756, y: 0, a: 180, m: 'nikold-80', N: 5.6 },
      { t: 'stop', n: L('Slit', 'Rendija'), x: slit, y: 0, a: 0, w: 0.1, d: 52 },
      { t: 'lens', x: slit + 105.677, y: 0, a: 0, m: 'nikold-105', N: 5.6, l: [-20, -37] },
      { t: 'grating', x: grating, y: 0, a: cam + 14.5, d: 17, G: 600, M: 1, refl: true },
      on(62.143, { t: 'lens', m: 'nikold-105', N: 5.6, l: [16, -66] }),
      on(168, { t: 'screen', n: 'Sensor', d: 23.5 }),
      { ...lamp, n: L('Lamp, to the back', 'Lámpara, hacia atrás'), a: 180, ang: 41, l: [0, 46] },
      { t: 'mirror', n: L('Mirror', 'Espejo'), x: X - 25, y: 0, a: 0, d: 33, k: 'sph', f: 12.5 },
    ],
  });
}
const EX = [
  [L('Empty', 'Vacío'), () => Diagram.clean({ items: [] })],
  [L('Microscope, 160 mm', 'Microscopio de 160 mm'), () => microscope(false)],
  [L('Microscope, infinity corrected', 'Microscopio corregido al infinito'), () => microscope(true)],
  [L('Köhler illumination', 'Iluminación de Köhler'), kohler],
  [
    L('4f relay', 'Relé 4f'),
    () =>
      chain(L('4f relay', 'Relé 4f'), { x: -200, y: 0, mode: 'pt', ang: 5, pts: 3, oh: 8, wl: 532 }, [
        ['lens', 100, { f: 100, d: 30 }],
        ['stop', 100, { w: 12, d: 30 }],
        ['lens', 100, { f: 100, d: 30 }],
        ['screen', 100, { d: 20 }],
      ]),
  ],
  [
    L('LED light source, 4 colours', 'Fuente de luz LED, 4 colores'),
    ledSource,
  ],
  [L('Zeiss Colibri light source', 'Fuente de luz Zeiss Colibri'), colibri],
  [L('X prism of a 3LCD projector', 'Prisma en X de proyector 3LCD'), threeLcd],
  [L('Homogenizers: bar and microlenses', 'Homogeneizadores: barra y microlentes'), homogenizers],
  [
    L('Optical fibre', 'Fibra óptica'),
    () =>
      chain(L('Optical fibre', 'Fibra óptica'), { x: -150, y: 40, bd: 10, wl: 532 }, [
        ['lens', 50, { f: 25, d: 12.5, k: 'ac', da: 180 }],
        ['fiber', 25, { d: 0.4, na: 0.22, da: 180, x2: 0, y2: -40, a2: 0 }],
        ['lens', 40, { f: 40, d: 25, k: 'ac' }],
        ['screen', 60, { d: 25 }],
      ]),
  ],
  [L('Polarizing cube and λ/4', 'Cubo polarizador y λ/4'), isolator],
  [
    L('Michelson interferometer', 'Interferómetro de Michelson'),
    () =>
      Diagram.clean({
        name: L('Michelson interferometer', 'Interferómetro de Michelson'),
        items: [
          { id: 'e1', t: 'src', x: -150, y: 0, bd: 6 },
          { id: 'e2', t: 'split', x: 0, y: 0, a: 135 },
          { id: 'e3', t: 'mirror', x: 0, y: -100, a: -90 },
          { id: 'e4', t: 'mirror', x: 100, y: 0, a: 180 },
          { id: 'e5', t: 'screen', x: 0, y: 100, a: 90 },
        ],
      }),
  ],
  [
    L('Spectrometer', 'Espectrómetro'),
    () =>
      chain(L('Spectrometer', 'Espectrómetro'), { x: -200, y: 60, mode: 'pt', ang: 3.2, wl: 1 }, [
        ['lens', 105, { m: 'nikold-105', N: 8 }],
        ['grating', 90, { G: 600, d: 25, refl: true, da: 180 - 30.24 }],
        ['lens', 95, { m: 'nikold-80', da: 180, by: '1' }],
        ['screen', 80, { d: 23.5 }],
      ]),
  ],
  [
    L('Prism spectrometer', 'Espectrómetro de prisma'),
    () =>
      chain(L('Prism spectrometer', 'Espectrómetro de prisma'), { x: -200, y: 60, mode: 'pt', ang: 4, wl: 1 }, [
        ['lens', 100, { f: 100, d: 25, k: 'ac', da: 180 }],
        ['prism', 50, { d: 30, g: 'SF10' }],
        ['lens', 50, { f: 150, d: 30, k: 'ac' }],
        ['screen', 150, { d: 24 }],
      ]),
  ],
  [
    // The mirrors are f cos i from the slit and the sensor, where a tilted sphere focuses in this plane. The second one is turned
    // more than the first, as the grating narrows the beam: so the coma of one cancels that of the other, from 420 to 700 nm
    L('Czerny-Turner spectrometer', 'Espectrómetro Czerny-Turner'),
    () =>
      chain(L('Czerny-Turner spectrometer', 'Espectrómetro Czerny-Turner'), { x: -50, y: 40, mode: 'pt', ang: 3, wl: 1 }, [
        ['mirror', 97.815, { k: 'sph', f: 100, d: 25 }, 180 - 24],
        ['grating', 100, { G: 600, d: 25, refl: true, da: 180 + 5.16 }],
        ['mirror', 100, { k: 'sph', f: 100, d: 40, by: '1' }, 180 - 28],
        ['screen', 97.03, { d: 23.5, da: 8 }],
      ]),
  ],
  [L('Spectrometer with its lamp source', 'Espectrómetro con su fuente de luz'), lampSource],
  [L('Condenser enlarger', 'Ampliadora de condensador'), enlargerEx],
  [L('Reducer for photolithography', 'Reductor para fotolitografía'), reducerEx],
  [L('Microfilm reader', 'Lector de microfilm'), microfilm],
  [L('Keplerian telescope', 'Telescopio de Kepler'), kepler],
  [L('Galilean telescope', 'Telescopio de Galileo'), galileo],
  [L('Newtonian telescope', 'Telescopio newtoniano'), newton],
  [L('Cassegrain telescope', 'Telescopio Cassegrain'), cassegrain],
  [L('Porro binoculars', 'Binoculares de Porro'), binoculars],
  [L('Theodolite', 'Teodolito'), theodolite],
  [L('Automatic level', 'Nivel óptico automático'), () => level(0)],
  [L('Automatic level, tilted 1°', 'Nivel óptico inclinado 1°'), () => level(1)],
];
$('#ex0').innerHTML = EX.slice(1)
  .map((e, i) => `<button data-e="${i + 1}">${e[0]}</button>`)
  .join('');
$('#ex0').onclick = e => e.target.dataset.e && open(EX[e.target.dataset.e][1]());

// ---- start -----------------------------------------------------------------------------------------
new ResizeObserver(draw).observe(sv);
dark.addEventListener('change', draw);
window.DIA = {
  Diagram,
  EX,
  get doc() {
    return doc;
  },
  open,
  pick,
  view: () => view,
  file: asFile,
  opts,
};
{
  try {
    doc = Diagram.clean(store.get('optsys-diagram') || '{"items":[]}');
  } catch {}
  cur = JSON.stringify(doc);
  // from the workshop: what was here is one “undo” away
  const come = store.get('optsys-diagram-in');
  if (come) {
    store.set('optsys-diagram-in', null);
    try {
      open(come);
    } catch {
      toast(L('That setup could not be opened.', 'No se pudo abrir ese montaje.'));
    }
  }
  btns();
  update();
  fit();
  window.READY = 1;
}
