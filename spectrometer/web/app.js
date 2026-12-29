// The page: photos at the left, spectrum in the middle, what to do with it at the right.
'use strict';

const $ = id => document.getElementById(id);
const S = {                     // everything the page knows
  tab: 'raw', files: [], selected: [], dark: [], ref: [], folder: '', settings: {}, calibration: null, response: null,
  sources: [], lines: [], saved: [], shown: {}, info: {}, result: null, picked: null,
  source: 'fluorescent', smooth: { source: 0, filter: 1 }, od: false, temperature: 2800, messages: [],
};

/** Element with properties and children. Text always goes in as text. */
function el(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...children.flat(3).filter(c => c != null && c !== false));
  return e;
}

async function api(path, body = {}) {
  let r;
  try {
    r = await fetch('/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch { throw new Error('El programa está cerrado: abrí de nuevo spectrometer.bat.'); }
  const data = await r.json().catch(() => ({ error: 'Respuesta inválida del programa.' }));
  if (!r.ok) throw new Error(data.error);
  return data;
}

const nm = (v, d = 1) => `${v.toFixed(d)} nm`;
const pct = v => `${(v * 100).toFixed(v < 0.1 ? 2 : 1)} %`;
const seconds = t => t >= 0.3 ? `${+t.toFixed(1)} s` : `1/${Math.round(1 / t)} s`;
const names = list => !list.length ? 'ninguna' : list.length === 1 ? list[0] : `${list[0]} y ${list.length - 1} más`;

// --- messages

function say(list = [], kind = '') { S.messages = list.map(text => ({ text, kind })); showNotes(); }
function showNotes() {
  const all = [...S.messages, ...(S.result?.notes || []).map(text => ({ text, kind: '' }))];
  $('notes').replaceChildren(...all.map(m => el('div', { className: m.kind },
    (m.kind === 'error' ? '✖ ' : m.kind === 'ok' ? '✔ ' : '⚠ ') + m.text)));
}
/** Run something that a button started, and show what goes wrong. */
async function run(f) {
  $('plotBox').classList.add('busy');
  try { await f(); } catch (e) { say([e.message], 'error'); } finally { $('plotBox').classList.remove('busy'); }
}

// --- state

const roles = () => 'espectro:' + S.folder;
function keepRoles() { localStorage.setItem(roles(), JSON.stringify({ dark: S.dark, ref: S.ref })); }

function take(state) {
  const moved = state.folder !== S.folder;
  Object.assign(S, state);
  if (moved) {
    S.selected = []; S.info = {}; S.result = null; S.picked = null; S.shown = {}; S.messages = [];
    let r = {};
    try { r = JSON.parse(localStorage.getItem(roles())) || {}; } catch { /* nothing stored */ }
    S.dark = r.dark || []; S.ref = r.ref || [];
  }
  prune();
  showAll();
}

function prune() {              // photos deleted from the folder
  const have = new Set(S.files.map(f => f.name));
  for (const k of ['selected', 'dark', 'ref']) S[k] = S[k].filter(n => have.has(n));
}

let ticket = 0;
/** Measure again what is chosen. */
async function measure(keepView = true) {
  const mine = ++ticket;
  if (!S.selected.length) { S.result = null; return showAll(); }
  $('plotBox').classList.add('busy');
  try {
    const q = { files: S.selected, dark: S.dark, ref: S.ref, smooth: S.smooth[S.tab] };
    const r = await api(S.tab, q);
    if (mine !== ticket) return;
    S.result = r;
    if (r.band) S.settings.band = r.band;
    S.messages = S.messages.filter(m => m.kind !== 'error');
  } catch (e) {
    if (mine !== ticket) return;
    S.result = null; say([e.message], 'error');
  } finally { if (mine === ticket) $('plotBox').classList.remove('busy'); }
  showAll(keepView);
}

function choose(list) { S.selected = list; S.picked = null; S.messages = []; showList(); measure(); }

// --- left column

let anchor = null;
function showList() {
  $('folder').textContent = S.folder;
  const box = $('list'), top = box.scrollTop;
  box.replaceChildren(...S.files.map(f => {
    const i = S.info[f.name];
    const tags = [S.dark.includes(f.name) && 'oscuro', S.ref.includes(f.name) && 'referencia'].filter(Boolean);
    return el('li', { role: 'option', ariaSelected: String(S.selected.includes(f.name)), onclick: e => clickFile(f.name, e) },
      f.name.replace(/\.(arw|npz)$/i, ''),
      el('small', {}, [i && `${seconds(i.exposure)} · ISO ${i.iso}`, ...tags].filter(Boolean).join(' · ') || ' '));
  }));
  box.scrollTop = top;
  $('darkName').textContent = names(S.dark); $('refName').textContent = names(S.ref);
  $('setDark').disabled = $('setRef').disabled = !S.selected.length;
  $('noDark').disabled = !S.dark.length; $('noRef').disabled = !S.ref.length;
}

function clickFile(name, e) {
  const all = S.files.map(f => f.name);
  if (e.shiftKey && anchor && all.includes(anchor)) {
    const [a, b] = [all.indexOf(anchor), all.indexOf(name)].sort((p, q) => p - q);
    return choose(all.slice(a, b + 1).slice(0, 50));
  }
  anchor = name;
  if (e.ctrlKey || e.metaKey) {
    const next = S.selected.includes(name) ? S.selected.filter(n => n !== name) : [...S.selected, name];
    return choose(next);
  }
  choose([name]);
}

$('list').addEventListener('keydown', e => {
  const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (!step || !S.files.length) return;
  e.preventDefault();
  const i = S.files.findIndex(f => f.name === S.selected[0]);
  const f = S.files[Math.min(S.files.length - 1, Math.max(0, i + step))];
  anchor = f.name; choose([f.name]);
  $('list').children[S.files.indexOf(f)].scrollIntoView({ block: 'nearest' });
});

for (const [button, key, on] of [['setDark', 'dark', 1], ['noDark', 'dark', 0], ['setRef', 'ref', 1], ['noRef', 'ref', 0]])
  $(button).onclick = () => { S[key] = on ? [...S.selected] : []; keepRoles(); S.messages = []; showList(); measure(); };

$('pick').onclick = () => run(async () => take(await api('folder/pick')));
$('demo').onclick = () => run(async () => { say(['Preparando las fotos simuladas…']); const s = await api('demo'); take(s); say([]); });
$('follow').checked = localStorage.getItem('espectro:follow') !== '0';
$('follow').onchange = e => localStorage.setItem('espectro:follow', e.target.checked ? '1' : '0');

let busy = false;
async function poll() {
  if (busy || document.hidden) return;
  busy = true;
  try {
    const r = await api('poll');
    if (r.folder !== S.folder) return take(await api('state'));
    const old = new Map(S.files.map(f => [f.name, f]));
    const changed = r.files.length !== S.files.length || r.files.some(f => old.get(f.name)?.size !== f.size);
    // a photo still being written changes size between two looks: open it when it stays the same
    const fresh = r.files.find(f => !old.has(f.name) || waiting.has(f.name));
    if (fresh) {
      if (old.get(fresh.name)?.size === fresh.size) {
        waiting.delete(fresh.name);
        if ($('follow').checked) { S.files = r.files; anchor = fresh.name; choose([fresh.name]); }
      } else waiting.add(fresh.name);
    }
    if (changed) { S.files = r.files; prune(); showList(); }
    const ask = S.files.filter(f => !S.info[f.name] && !waiting.has(f.name)).slice(0, 8).map(f => f.name);
    if (ask.length) {
      try { Object.assign(S.info, (await api('info', { files: ask })).info); } catch { ask.forEach(n => { S.info[n] = { exposure: 0, iso: 0 }; }); }
      showList();
    }
  } catch (e) { say([e.message], 'error'); } finally { busy = false; }
}
const waiting = new Set();

// --- chart

const plot = new Plot($('plot'), $('tip'), (x, reach) => {
  if (S.tab !== 'raw' || !S.result) return;
  const key = S.result.unit === 'nm' ? 'nm' : 'px';
  const near = S.result.peaks.filter(p => Math.abs(p[key] - x) < reach).sort((a, b) => Math.abs(a[key] - x) - Math.abs(b[key] - x))[0];
  S.picked = near || null; showPanel(); showTable();
});

function showPlot(keepView) {
  const r = S.result, over = Object.values(S.shown).filter(m => m.kind === S.tab);
  $('channelsBox').hidden = S.tab !== 'raw';
  $('empty').hidden = !!r || over.length > 0;
  $('empty').textContent = S.selected.length ? '' : 'Elegí una foto de la lista.';
  if (!r && !over.length) { $('legend').replaceChildren(); return plot.set(null); }
  const series = [], y = S.tab === 'filter' && S.od ? 'od' : 'y';
  if (r) {
    if (S.tab === 'raw' && $('channels').checked)
      series.push({ name: 'Rojo', color: '--red', x: r.x, y: r.r }, { name: 'Verde', color: '--green', x: r.x, y: r.g }, { name: 'Azul', color: '--blue', x: r.x, y: r.b });
    else series.push({ name: names(S.selected).replace(/\.(arw|npz)/i, ''), color: '--s1', x: r.x, y: r[y] });
  }
  over.forEach(m => series.push({ name: m.name, color: m.color, x: m.x, y: m[y] }));
  const filter = S.tab === 'filter';
  plot.set({
    series, unit: r?.unit || 'nm', saturated: r?.saturated,
    percent: filter && !S.od, digits: S.tab === 'raw' ? 0 : 3,
    yName: filter ? (S.od ? 'Densidad óptica' : 'Transmitancia') : S.tab === 'raw' ? 'Cuentas (hasta 14 800)' : 'Intensidad relativa',
    yMin: 0, yMax: filter && !S.od ? 1.05 : undefined,
    marks: filter ? [] : (r?.peaks || []).slice(0, 25).map(p => ({
      x: r.unit === 'nm' ? p.nm : p.px, y: p.height, text: r.unit === 'nm' ? p.nm.toFixed(1) : p.px.toFixed(0) })),
    lines: S.tab === 'raw' && r?.unit === 'nm' ? S.calibration.points.map(p => p.nm) : filter && r?.stats ? r.stats.edges.map(e => e[0]) : [],
  }, keepView);
  $('legend').replaceChildren(...(series.length > 1 ? series.map(s => {
    const e = el('span', {}, s.name); e.style.setProperty('--c', `var(${s.color})`); return e;
  }) : []));
}

$('channels').onchange = () => showPlot(true);
$('png').onclick = () => $('plot').toBlob(b => {
  const a = el('a', { href: URL.createObjectURL(b), download: `${(S.selected[0] || 'espectro').replace(/\.\w+$/, '')}_${S.tab}.png` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

// --- band of rows

let rows = 0;
function showBand() {
  const name = S.selected[0], img = $('photo');
  $('strip').hidden = $('bandbar').hidden = !name || S.tab !== 'raw';
  if (!name) return;
  if (img.dataset.name !== name) { img.dataset.name = name; img.src = '/api/preview?file=' + encodeURIComponent(name); }
  placeBand();
}
function placeBand() {
  const b = S.settings.band;
  $('band').hidden = !b || !rows;
  if (!b || !rows) return;
  $('band').style.top = `${b[0] / rows * 100}%`; $('band').style.height = `${(b[1] - b[0]) / rows * 100}%`;
  $('bandText').textContent = `Franja que se mide: filas ${b[0]} a ${b[1]}. Arrastrá los bordes para cambiarla.`;
}
$('photo').onload = e => { rows = e.target.naturalHeight * 8; placeBand(); };
for (const h of $('band').children) {
  h.onpointerdown = e => { h.setPointerCapture(e.pointerId); e.preventDefault(); };
  h.onpointermove = e => {
    if (!h.hasPointerCapture(e.pointerId)) return;
    const r = $('photo').getBoundingClientRect(), k = +h.dataset.edge, b = [...S.settings.band];
    const y = Math.round(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * rows / 2) * 2;
    b[k] = k ? Math.max(y, b[0] + 96) : Math.min(y, b[1] - 96);
    S.settings.band = b; placeBand();
  };
  h.onpointerup = () => run(async () => { await api('settings', { band: S.settings.band }); await measure(); });
}
$('bandAuto').onclick = () => run(async () => {
  S.settings = (await api('settings', { band: null, file: S.selected[0] })).settings; await measure();
});

// --- table under the chart

function showTable() {
  const r = S.result, box = $('table');
  if (!r || S.tab === 'filter' || !r.peaks.length) return box.replaceChildren();
  const cal = r.unit === 'nm', raw = S.tab === 'raw';
  const list = [...r.peaks].slice(0, 25).sort((a, b) => cal ? a.nm - b.nm : a.px - b.px);
  box.replaceChildren(el('table', {},
    el('thead', {}, el('tr', {}, el('th', {}, cal ? 'Pico (nm)' : 'Pico (columna)'), el('th', {}, raw ? 'Cuentas' : 'Altura'),
      el('th', {}, cal ? 'Ancho a media altura (nm)' : 'Ancho a media altura (columnas)'))),
    el('tbody', {}, list.map(p => el('tr', {
      className: raw ? 'pick' + (S.picked && S.picked.px === p.px ? ' on' : '') : '',
      onclick: () => { if (raw) { S.picked = p; showPanel(); showTable(); } } },
    el('td', {}, cal ? p.nm.toFixed(2) : p.px.toFixed(1)), el('td', {}, raw ? p.height.toFixed(0) : p.height.toFixed(3)),
    el('td', {}, cal ? p.fwhm_nm.toFixed(2) : p.fwhm.toFixed(1)))))));
}

// --- right column

const facts = pairs => el('dl', {}, pairs.filter(p => p && p[1] != null).map(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
const smoothing = () => el('div', { className: 'form' }, el('label', { htmlFor: 'smooth' }, 'Suavizado'),
  el('select', { id: 'smooth', onchange: e => { S.smooth[S.tab] = +e.target.value; measure(); } },
    [0, 0.5, 1, 2, 5].map(v => el('option', { value: v, selected: v === S.smooth[S.tab] }, v ? `${v} nm` : 'sin suavizar'))));

function showPanel() {
  $('panel').replaceChildren(...{ raw: panelCalibrate, source: panelSource, filter: panelFilter }[S.tab]().flat().filter(Boolean));
}

function setCalibration(r, text) {
  S.calibration = r.calibration; S.picked = null;
  return measure().then(() => { say(r.notes || []); S.messages.unshift({ text, kind: 'ok' }); showNotes(); });
}

async function savePoints(points, text) {
  await setCalibration(await api('calibrate/points', { points, width: S.result.x.length, files: S.selected }), text);
}

function panelCalibrate() {
  const c = S.calibration, p = S.picked, out = [];
  const auto = add => run(async () => {
    const r = await api('calibrate/auto', { files: S.selected, dark: S.dark, source: S.source, add });
    await setCalibration(r, `Reconocí ${r.calibration.points.filter(q => q.source === S.source).length} líneas.`);
  });
  out.push(el('h2', {}, 'Calibrar con una lámpara'),
    el('p', { className: 'muted' }, 'Elegí la foto de la lámpara en la lista y decí cuál es.'),
    el('select', { ariaLabel: 'Lámpara', onchange: e => { S.source = e.target.value; } },
      S.sources.map(s => el('option', { value: s.id, selected: s.id === S.source }, s.name))),
    el('p', { className: 'row' },
      el('button', { className: 'main', disabled: !S.result, onclick: () => auto(false) }, 'Calibrar con esta foto'),
      c && el('button', { disabled: !S.result, onclick: () => auto(true), title: 'Sin mover la red ni la cámara: suma las líneas de otra lámpara' }, 'Sumar esta foto')));

  if (p) {
    const list = S.lines.map(([w, sigma, name]) => ({ w, sigma, name }));
    if (p.nm) list.sort((a, b) => Math.abs(a.w - p.nm) - Math.abs(b.w - p.nm));
    const pick = el('select', { ariaLabel: 'Línea conocida' }, list.map((q, i) => el('option', { value: i }, `${q.w} · ${q.name}`)));
    const free = el('input', { type: 'number', step: 'any', placeholder: 'otra, nm', ariaLabel: 'Otra longitud de onda en nm' });
    out.push(el('h2', {}, `Pico elegido: ${p.nm ? nm(p.nm, 2) : 'columna ' + p.px.toFixed(1)}`),
      el('p', { className: 'muted' }, 'Si sabés qué línea es, agregala a mano:'), el('div', { className: 'row' }, pick, free),
      el('p', {}, el('button', { onclick: () => run(async () => {
        const q = free.value ? { w: +free.value, sigma: 0.05, name: 'a mano' } : list[+pick.value];
        const point = { px: p.px, nm: q.w, sigma: q.sigma, label: q.name, source: 'manual' };
        const old = (c ? c.points : S.pending || []).filter(o => Math.abs(o.px - p.px) > 3 && o.nm !== q.w);
        const all = [...old, point];
        if (all.length < 2) { S.pending = all; S.picked = null; showPanel(); return say(['Primera línea anotada: falta otra más.'], 'ok'); }
        S.pending = null; await savePoints(all, 'Línea agregada.');
      }) }, 'Agregar esta línea')));
  } else out.push(el('p', { className: 'muted' }, 'Para marcar una línea a mano, hacé clic en su pico.'));

  if (c) {
    const u = c.uncertainty;
    out.push(el('h2', {}, 'Calibración actual'),
      facts([['Fecha', c.date.replace('T', ' ')], ['Rango', `${c.range[0].toFixed(0)} a ${c.range[1].toFixed(0)} nm`],
        ['Por columna', nm(c.dispersion, 3)], ['Error en las líneas', nm(c.rms, 3)],
        ['Error esperado a 400', '± ' + nm(u[400], 2)], ['a 550', '± ' + nm(u[550], 2)], ['a 700', '± ' + nm(u[700], 2)],
        c.tilt && ['Inclinación de las líneas', `${(Math.atan(c.tilt.a) * 180 / Math.PI).toFixed(2)}°`]]),
      u[700] > 0.5 && u[400] < 0.5 && el('p', { className: 'muted' }, 'Lejos de las líneas usadas el error crece. En el rojo mejora si sumás una lámpara de neón.'),
      el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, 'Línea'), el('th', {}, 'nm'), el('th', {}, 'Error'), el('th', {}, ''))),
        el('tbody', {}, c.points.map((q, i) => el('tr', {}, el('td', {}, q.label), el('td', {}, q.nm.toFixed(2)), el('td', {}, q.residual.toFixed(2).replace(/^-(0\.00)$/, '$1')),
          el('td', {}, el('button', { className: 'link', title: 'Quitar esta línea', ariaLabel: `Quitar ${q.nm}`, disabled: !S.result || c.points.length < 3,
            onclick: () => run(() => savePoints(c.points.filter((_, j) => j !== i), 'Línea quitada.')) }, '✕')))))));
  }
  out.push(optics());
  return out;
}

function optics() {
  const o = S.settings.optics || {}, f = {};
  const field = (k, text) => { f[k] = el('input', { type: 'number', step: 'any', value: o[k], id: 'o_' + k }); return [el('label', { htmlFor: 'o_' + k }, text), f[k]]; };
  return el('details', {}, el('summary', {}, 'Óptica del espectrómetro'),
    el('p', { className: 'muted' }, 'La del diseño. Cambiala si usás otra red, otro lente u otro ángulo, y volvé a calibrar.'),
    el('div', { className: 'form' }, field('grooves', 'Red (líneas/mm)'), field('arms', 'Ángulo entre brazos (°)'),
      field('focal', 'Lente de cámara (mm)'), field('pixel', 'Píxel (mm)')),
    el('button', { onclick: () => run(async () => {
      const q = Object.fromEntries(Object.entries(f).map(([k, e]) => [k, +e.value]));
      S.settings = (await api('settings', { optics: q })).settings; say(['Óptica guardada: volvé a calibrar.'], 'ok');
    }) }, 'Guardar'));
}

function savePanel(kind) {
  const name = el('input', { placeholder: 'nombre', ariaLabel: 'Nombre de la medición', value: (S.selected[0] || '').replace(/\.\w+$/, '') });
  const mine = S.saved.filter(m => m.kind === kind);
  const save = overwrite => run(async () => {
    const r = await api('save', { kind, name: name.value, files: S.selected, dark: S.dark, ref: S.ref, smooth: S.smooth[kind], overwrite });
    S.saved = r.saved; showPanel(); say([`Guardada. Datos en ${r.file}`], 'ok');
  });
  const colors = ['--s2', '--s3', '--s4'];
  return [el('h2', {}, 'Guardar'),
    el('div', { className: 'row' }, name, el('button', { disabled: !S.result, onclick: () => {
      const twin = S.saved.some(m => m.name === name.value.trim());
      if (!twin || confirm(`¿Reemplazar «${name.value.trim()}»?`)) save(twin);
    } }, 'Guardar')),
    mine.length > 0 && el('h2', {}, 'Comparar con guardadas'),
    mine.length > 0 && el('ul', { className: 'saved' }, mine.map(m => el('li', {},
      el('label', { className: 'check' }, el('input', { type: 'checkbox', checked: !!S.shown[m.name],
        disabled: !S.shown[m.name] && Object.values(S.shown).filter(q => q.kind === kind).length >= 3,
        onchange: e => run(async () => {
          if (e.target.checked) {
            const used = Object.values(S.shown).filter(q => q.kind === kind).map(q => q.color);
            S.shown[m.name] = { ...await api('saved/get', { name: m.name }), color: colors.find(c => !used.includes(c)) };
          } else delete S.shown[m.name];
          showPlot(true); showPanel();
        }) }), m.name),
      el('button', { className: 'link', title: 'Borrar', ariaLabel: `Borrar ${m.name}`, onclick: () => {
        if (confirm(`¿Borrar la medición «${m.name}» y su CSV? No se puede deshacer.`)) run(async () => {
          S.saved = (await api('saved/delete', { name: m.name })).saved; delete S.shown[m.name]; showPlot(true); showPanel();
        });
      } }, '✕'))))];
}

function panelSource() {
  const r = S.result, out = [el('h2', {}, 'Fuente de luz')];
  if (r) {
    const p = [...r.peaks].sort((a, b) => b.height - a.height)[0], c = r.colour;
    out.push(p && el('div', { className: 'big' }, nm(p.nm, 1)), p && el('div', { className: 'muted' }, 'pico más alto'),
      facts([p && ['Ancho a media altura', nm(p.fwhm_nm, 2)], ['Centro de la luz', nm(r.centroid)],
        c && ['Temperatura de color', c.cct ? `${Math.round(c.cct / 10) * 10} K` : 'no es luz blanca'],
        c?.cct && ['Distancia al blanco (Duv)', c.duv.toFixed(4)], c && ['Color CIE x, y', `${c.x.toFixed(3)}, ${c.y.toFixed(3)}`]]));
  } else out.push(el('p', { className: 'muted' }, 'Elegí la foto de la fuente. Sumá una foto oscura con la misma exposición.'));
  out.push(smoothing(), savePanel('source'), el('h2', {}, 'Calibración de intensidad'));
  if (S.response) out.push(facts([['Lámpara', `${S.response.temperature} K`], ['Fecha', S.response.date.replace('T', ' ')],
    ['Vale de', `${S.response.nm[0].toFixed(0)} a ${S.response.nm.at(-1).toFixed(0)} nm`]]));
  else out.push(el('p', { className: 'muted' }, 'Corrige que la cámara no ve igual todos los colores. Hace falta para la temperatura de color y para comparar alturas.'));
  const t = el('input', { type: 'number', min: 1500, max: 7000, step: 50, value: S.temperature, id: 'temp', onchange: e => { S.temperature = +e.target.value; } });
  out.push(el('p', { className: 'muted' }, 'Elegí la foto de una lámpara incandescente o halógena (sin dimmer) y poné su temperatura de color, la que dice la caja.'),
    el('div', { className: 'form' }, el('label', { htmlFor: 'temp' }, 'Temperatura (K)'), t),
    el('div', { className: 'row' }, el('button', { disabled: !S.selected.length || !S.calibration, onclick: () => run(async () => {
      const q = await api('response', { files: S.selected, dark: S.dark, temperature: +t.value });
      S.response = q.response; await measure(); say(q.notes); S.messages.unshift({ text: 'Intensidad calibrada.', kind: 'ok' }); showNotes();
    }) }, 'Usar esta foto como patrón'),
    S.response && el('button', { onclick: () => run(async () => { await api('response', { delete: true }); S.response = null; await measure(); }) }, 'Quitar')));
  return out;
}

const KINDS = { bandpass: 'Pasabanda', longpass: 'Pasaaltos (deja pasar el rojo)', shortpass: 'Pasabajos (deja pasar el azul)', notch: 'Rechazo de banda', multiband: 'Varias bandas', flat: 'Parejo, sin corte' };

function panelFilter() {
  const r = S.result, s = r?.stats, out = [el('h2', {}, 'Filtro')];
  if (s) {
    out.push(el('div', { className: 'big' }, pct(s.max)), el('div', { className: 'muted' }, `transmitancia máxima, a ${nm(s.max_nm, 0)}`),
      facts([['Tipo', KINDS[s.kind]], s.centre && ['Centro', nm(s.centre)], s.fwhm && ['Ancho a media altura', nm(s.fwhm)],
        ...(s.centre ? [] : s.edges.map(e => [e[1] > 0 ? 'Empieza a pasar (50 %)' : 'Deja de pasar (50 %)', nm(e[0])])),
        ['Transmitancia media', pct(s.mean)], ['Mínima', s.min < 0.001 ? 'menos de 0,1 %' : pct(s.min)],
        ['Medido de', `${s.from.toFixed(0)} a ${s.to.toFixed(0)} nm`]]));
  } else out.push(el('ol', { className: 'muted' }, el('li', {}, 'Foto con la rendija tapada: «Oscuro».'),
    el('li', {}, 'Foto de una halógena sin el filtro: «Referencia».'), el('li', {}, 'Foto con el filtro, sin tocar nada más: elegila en la lista.')));
  out.push(el('label', { className: 'check' }, el('input', { type: 'checkbox', checked: S.od, onchange: e => { S.od = e.target.checked; showPlot(true); } }), 'Ver como densidad óptica'),
    smoothing(), savePanel('filter'));
  return out;
}

// --- everything

function showAll(keepView = true) {
  for (const b of $('tabs').children) b.ariaSelected = String(b.dataset.tab === S.tab);
  const c = S.calibration;
  $('calState').textContent = c ? `Calibrado: ${c.points.length} líneas, error ${c.rms.toFixed(2)} nm` : 'Sin calibrar';
  showList(); showBand(); showNotes(); showPlot(keepView); showTable(); showPanel();
}

$('tabs').onclick = e => {
  if (!e.target.dataset.tab) return;
  S.tab = e.target.dataset.tab; S.result = null; S.messages = []; S.picked = null; measure(false);
};

run(async () => { take(await api('state')); poll(); });
setInterval(poll, 1500);
