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
  lens: L('Lens', 'Lente'),
  real: L('Enlarger lens', 'Lente de ampliadora'), // a lens with a model
  mirror: L('Mirror', 'Espejo'),
  cmirror: L('Curved mirror', 'Espejo curvo'), // a mirror with a shape
  split: L('Beam splitter', 'Divisor de haz'),
  prism: L('Prism', 'Prisma'),
  grating: L('Grating', 'Red de difracción'),
  stop: L('Aperture or slit', 'Diafragma o rendija'),
  filter: L('Filter', 'Filtro'),
  diff: L('Diffuser', 'Difusor'),
  screen: L('Screen or sensor', 'Pantalla o sensor'),
  text: L('Text', 'Texto'),
};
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
    const [x, y] = Diagram.dir(it.a),
      l = 34 * px;
    hd = `<g class="hd" data-hd="1"><line x1="${it.x + x * 10 * px}" y1="${it.y + y * 10 * px}" x2="${it.x + x * l}" y2="${it.y + y * l}" stroke="${th.sel}" stroke-width="${1.2 * px}"/><circle cx="${it.x + x * l}" cy="${it.y + y * l}" r="${5.5 * px}" fill="${th.bg}" stroke="${th.sel}" stroke-width="${2 * px}"/><circle cx="${it.x + x * l}" cy="${it.y + y * l}" r="${12 * px}" fill="transparent"/></g>`;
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
const FACE = { mirror: 135, split: 135, screen: 180 }; // against the beam it is put on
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
  it.a = Diagram.tidy(Diagram.norm180(was ? was.a + a - was.beam : a + (it.t === 'grating' && it.refl ? 160 : it.m ? 180 : it.t === 'mirror' && it.k ? 165 : FACE[it.t] || 0)));
  if (it.t === 'prism') {
    // the steps count to the face by which the light comes in
    const h = Diagram.hit(it, b.o, b.d);
    if (!h) return;
    t = Math.max(s, round(h.t + b.t - t, s)) - h.t;
    [it.x, it.y] = [Diagram.tidy(it.x + b.d[0] * t), Diagram.tidy(it.y + b.d[1] * t)];
  }
}
// a new element, from its button of the palette
const KIT = { cmirror: { t: 'mirror', k: 'sph', d: 25 }, real: { t: 'lens', m: 'nikkor-50' }, led: { t: 'src', mode: 'pt', wl: 470, fw: 25, ang: 13, oh: 1 }, text: { s: L('Text', 'Texto') } }, // oh: 1 mm, the side of its chip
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
    if (q) p = [q.o[0] + q.d[0] * q.t, q.o[1] + q.d[1] * q.t];
    else if (n) return toast(L('The light ends there. Select another element, or drag it to its place.', 'La luz termina ahí. Elegí otro elemento, o arrastralo a su lugar.'));
  }
  doc.items.push(it);
  place(doc, it, p, opts.step);
  sel = it.id;
  done(doc);
}
$('#pal').innerHTML =
  Object.keys(NAMES)
    .map(t => {
      const real = t === 'real',
        it = Diagram.make(kindOf(t), { ...KIT[t], a: { mirror: 150, cmirror: 165, split: 45, screen: 180 }[t] || 0, d: t === 'split' ? 15 : 24, bd: 10, f: t === 'cmirror' ? 14 : 40, w: 6, s: 'T' }),
        P = Diagram.prism(it)?.v || [[0, 0]],
        mid = k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2, // a prism is not centred on its axis
        g = t === 'text' ? '<text y="6" text-anchor="middle" font-size="19" fill="currentColor">T</text>' : `<g transform="rotate(${-it.a})${real ? ' scale(.62)' : ''} translate(${-mid(0)} ${mid(1)})">${shape(it, dark.matches ? DARK : LIGHT, 0.9)}</g>`;
      return `<button data-t="${t}" title="${esc(NAMES[t])}"><svg viewBox="-17 -17 34 34" aria-hidden="true">${g}</svg><span>${esc(NAMES[t])}</span></button>`;
    })
    .join('') + `<p class="nt">${L('Drag it to the beam, or tap to add it after the selected one.', 'Arrastralo al haz, o tocalo para sumarlo después del elegido.')}</p>`;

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
  else if (g.dataset.hd) drag = { ...base, k: 'turn', id: sel };
  else if (g.dataset.dim) drag = { ...base, k: 'dim', id: g.dataset.dim };
  else {
    const id = g.dataset.id || g.dataset.lb,
      it = item(id);
    if (g.dataset.lb && it.t !== 'text') {
      const b = g.getBBox(); // it may have been put by itself: its place now, against the element
      drag = { ...base, k: 'label', id, l: it.l || [b.x + b.width / 2 - it.x, +g.querySelector('text').getAttribute('y') - it.y] };
    } else {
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
      a = Diagram.angOf([p[0] - it.x, p[1] - it.y]);
    doc = Diagram.change(drag.before, drag.id, i => (i.a = round(a, e.altKey ? 0.1 : 5)), opts.carry !== e.shiftKey);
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
const lensFields = i => [
  choice('p-k', L('Type', 'Tipo'), shapeOf(i.k || '', i.f), Object.entries(SHAPES), 'tall'),
  number('p-f', 'Focal', i.f),
  number('p-d', L('Diameter', 'Diámetro'), i.d),
  i.k ? `<p class="nt">${glassSays(i)}</p>` : number('p-hh', L('Between principal planes', 'Entre planos principales'), i.hh),
];
// curves, glasses and thickness of a lens with a shape
const glassSays = i => {
  const S = Diagram.simple(i);
  if (!S) return `<b>${L('Those curves do not exist', 'Esas curvas no existen')}</b>${L(': use a longer focal length or a smaller diameter. Until then it is traced as an ideal lens.', ': usá una focal más larga o un diámetro menor. Mientras tanto se traza como lente ideal.')}`;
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
    i.pts === 3 ? (i.mode === 'pt' ? number('p-oh', L('Size of the object', 'Tamaño del objeto'), i.oh) : number('p-fa', L('Field, to each side', 'Campo, a cada lado'), i.fa, '°')) : '',
  ],
  lens: i => [
    choice('p-m', L('Model', 'Modelo'), i.m || '', [['', L('Simple lens', 'Lente simple')], ...REAL_IDS.map(m => [m, realName(m)])], 'tall'),
    ...(i.m
      ? [
          choice('p-N', L('Aperture', 'Diafragma'), i.N, realLens(i.m).stops.map(n => [n, fStop(n)])),
          `<p class="nt">f ${num(i.f)}. ${L('Entrance pupil', 'Pupila de entrada')} Ø${num(i.d)}. ${L('Between principal planes', 'Entre planos principales')} ${num(i.hh)}.</p>`,
        ]
      : lensFields(i)),
  ],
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
    ]),
    i.kind === 'part' ? number('p-R', L('Reflection', 'Reflexión'), i.R, '%') : number('p-cut', L('Cut', 'Corte'), i.cut, 'nm'),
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
    choice('p-g', L('Glass', 'Vidrio'), i.g, Diagram.TYPES.prism.p.g.o.map(g => [g, `${g}, n ${num(nGlass(g, 587.6), 3)}`])),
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
    of = src.t === 'diff' ? L(' of ', ' de ') + esc(Diagram.nameOf(doc, item(src.id))) : ''; // after a diffuser the image is its own
  if (!q) return L('parallel light', 'luz paralela');
  if (Math.abs(q.z) > 5000) return L('almost parallel light', 'luz casi paralela');
  const z = num(Math.abs(q.z)),
    size = q.f ? `, f ${num(q.f)}` : `, ×${num(Math.abs(q.m), 3)}`;
  return q.z > 0 ? L(`image${of} ${z} mm ahead${size}`, `imagen${of} a ${z} mm${size}`) : L(`virtual image${of} ${z} mm behind${size}`, `imagen virtual${of} ${z} mm antes${size}`);
};
// what gets to a screen from each source, if there is an LED
const lightOn = (light, id) => {
  const all = Diagram.arrives(light, id).map(q => ({ ...q, name: Diagram.nameOf(doc, q.src) })),
    leds = all.filter(q => q.src.fw),
    th = dark.matches ? DARK : LIGHT;
  if (!leds.length) return '';
  return `<h3>{{Light that arrives|Luz que llega}}</h3>${spectrum(leds, th)}<table class="tb">${all
    .map(q => `<tr><td><i class="sw" style="background:${q.src.wl > 1 ? lightCol(Diagram.rgb(q.src.wl), th) : th.line}"></i>${esc(q.name)}${q.name === specOf(q.src) ? '' : ` <span class="nt">${specOf(q.src)}</span>`}</td><td>${num(100 * q.part, 1)} %</td></tr>`)
    .join('')}</table><p class="nt">{{Line: the spectrum of each LED, in nm. Filled: what gets here. The % is of the light in the cone of its source.|Línea: el espectro de cada LED, en nm. Relleno: lo que llega acá. El % es de la luz del cono de su fuente.}}</p>`;
};
function panel(live) {
  const it = sel && item(sel),
    T = Diagram.trees(doc);
  let h = '';
  if (it) {
    const n = Diagram.nodeOf(T, it.id),
      on = n && !n.src;
    h += `<header><h2>${NAMES[it.m ? 'real' : it.fw ? 'led' : it.t === 'mirror' && it.k ? 'cmirror' : it.t]}</h2><button id="px" class="x" aria-label="{{Close|Cerrar}}">✕</button></header>`;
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
        if (it.k !== 'bc') list.push(front ? L('The light comes in by its front.', 'La luz le entra por el frente.') : L('The light comes in by its back.', 'La luz le entra por atrás.'));
        list.push(
          `<b>${L('Glass', 'Vidrio')}</b>: ${L('at', 'a')} <b>${num(n.L + p)} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(n.up.id)))}` +
            (next ? ` ${L('and', 'y')} <b>${num(next.L + q)} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(next.id)))}` : '') + '.',
        );
      }
      if (R) {
        // distances to its flange, for its mount. The light comes in by the front (k = -1) or by the thread
        const k = n.d[0] * Diagram.dir(it.a)[0] + n.d[1] * Diagram.dir(it.a)[1] < 0 ? -1 : 1,
          next = n.kids[0];
        list.push(k < 0 ? L('The light comes in by its front.', 'La luz le entra por el frente.') : L('The light comes in by its thread.', 'La luz le entra por la rosca.'));
        list.push(
          `<b>${L('Flange', 'Brida')}</b>: ${L('at', 'a')} <b>${num(n.L - k * (k < 0 ? R.H : R.H1))} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(n.up.id)))}` +
            (next ? ` ${L('and', 'y')} <b>${num(next.L + k * (k < 0 ? R.H1 : R.H))} mm</b> ${L('from', 'de')} ${esc(Diagram.nameOf(doc, item(next.id)))}` : '') + '.',
        );
      }
      if (n.glass) list.push(...prismSays(it, n, hits));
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
            br = { r: '↰ ', t: '→ ' }[n.kids.length > 1 ? k.k : ''] || (el && item(n.id).t === 'grating' ? `m ${k.k.replace('-', '−')} → ` : '');
          seen.add(k.id);
          rows.push(
            `<tr${k.id === sel ? ' class="on"' : ''}><td style="padding-left:${4 + deep * 12}px">${br}<button class="lk" data-i="${k.id}">${esc(Diagram.nameOf(doc, el))}</button></td><td>${again ? num(k.L) : `<input type="text" inputmode="decimal" id="t-${k.id}" value="${show(k.L)}" aria-label="{{Distance to|Distancia hasta}} ${esc(Diagram.nameOf(doc, el))}">`}</td><td>${num(k.total)}</td></tr>`,
          );
          if (el.t === 'lens' || k.out[0]?.M) rows.push(`<tr class="im"><td colspan="3" style="padding-left:${4 + deep * 12}px">${k.out[0]?.g ? `${num(k.out[0].g)} mm ${L('of glass', 'de vidrio')}, ` : ''}${imageSays(k.to, k.after)}</td></tr>`);
          go(k, deep + (n.kids.length > 1 ? 1 : 0));
        }
      };
    go(all[0], 0);
    h += `<h3>{{Along the beam|A lo largo del haz}}${T.length > 1 ? ' · ' + esc(Diagram.nameOf(doc, src)) : ''}</h3><table class="tb"><tr><th>{{from|desde}} ${esc(Diagram.nameOf(doc, src))}</th><th>{{distance|distancia}}</th><th>total</th></tr>${rows.join('')}</table>`;
  }
  if (any) h += '<div class="act"><button data-a="table">{{Copy the distances|Copiar las distancias}}</button></div><p class="nt">{{In mm. In a lens, from its principal planes.|En mm. En una lente, desde sus planos principales.}}' + (T.flat().some(n => n.glass) ? ' {{In a prism, from its faces: the total also counts its glass.|En un prisma, desde sus caras: el total suma también su vidrio.}}' : '') + '</p>';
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
      on = k === 'm' || k === 'k' || was.k || (was.t === 'prism' && !text) ? nodeAt(base, was.id) : null,
      val = text || k === 'k' ? raw : typeof q.d === 'boolean' ? raw === true || raw === 'true' : q.o ? raw : v;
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
    if (to && on) to = Diagram.setDistance(to, was.id, on.L, opts.carry);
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
      d = b && !b.src ? b.d : [1, 0];
    n.x = Diagram.tidy(n.x + d[0] * 25);
    n.y = Diagram.tidy(n.y + d[1] * 25 + (b && !b.src ? 0 : 25));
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
        if (g) o.push([to, `${to} (${L('glass', 'vidrio')})`, num(g, 3), num(n.total + g, 3)].join('\t'));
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
      <li><b>LED:</b> {{a source with the spectrum of an LED: choose its colour, or type its peak and width. Dichroic filters that follow what they reflect join several in one beam, and the panel of a screen says how much of each one arrives. See “LED light source” in “Diagrams”.|una fuente con el espectro de un LED: elegí el color, o escribí su pico y su ancho. Los filtros dicroicos que siguen lo que reflejan juntan varios en un haz, y el panel de una pantalla dice cuánto llega de cada uno. Mirá “Fuente de luz LED” en “Diagramas”.}}</li>
      <li><b>{{Prisms|Prismas}}:</b> {{choose the shape and the glass in the panel. The light bends, parts its colours and reflects inside; what gets to a face too straight goes out by it, and the panel says how much. Distances go to its faces, and the glass is told apart.|elegí la forma y el vidrio en el panel. La luz se quiebra, separa sus colores y se refleja adentro; lo que llega a una cara demasiado de frente se escapa, y el panel dice cuánto. Las distancias van hasta sus caras, y el vidrio se dice aparte.}}</li>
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
// mouth of the mixing tube, two mirrors that face each other here, and the last one takes its end to the port.
function colibri() {
  const X = -62.5, // of the red beam, that goes down
    Y = -37.5, // of the first dichroic
    B = Y + 75, // of the second and the third
    M = B + 75, // of the tube
    U = X + 125, // of the UV, past the end of the tube: its axis also goes on through the third dichroic
    led = (n, wl, fw, x, y, a) => ({ t: 'src', n, x, y, a, mode: 'pt', wl, fw, ang: 13, pts: 3, oh: 1 }),
    lens = (x, y, a, f = 25, d = 25) => ({ t: 'lens', x, y, a, f, d }),
    joins = (x, y, a, cut, l) => ({ t: 'filter', x, y, a, d: 40, T: 95, kind: 'lp', cut, mirrors: true, l }),
    wall = (n, y, a, l) => ({ t: 'mirror', n, x: X + 62.5, y, a, d: 75, l });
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
        wall(L('Mixing tube, one side', 'Tubo mezclador, un lado'), M - 2, -90, [0, -9]),
        wall(L('Mixing tube, the other', 'Tubo mezclador, el otro'), M + 2, 90, [0, 13]),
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
const EX = [
  [L('Empty', 'Vacío'), () => Diagram.clean({ items: [] })],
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
