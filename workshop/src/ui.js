// Gallery, properties, single part view and dialogs.
// Texts: L('english', 'español') in plain strings, {{english|español}} inside HTML given to ht().
const ht = s => s.replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (_, en, es) => L(en, es));
let where = null,
  THUMB = {},
  filt = { fam: '', std: '', q: '' },
  pickV = {},
  saves = {};
const norm = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const inStd = (t, p, std) => {
  const s = typeStd(t, p);
  return !s ? false : s === std || s.split('_').includes(std);
};
const thumbKey = (t, p) => t + (varKey(t) ? '|' + p[varKey(t)] : '');
function cards() {
  const q = norm(filt.q.trim()).split(/\s+/).filter(Boolean),
    o = [];
  for (const [t, y] of Object.entries(TYPES)) {
    if (y.hidden) continue;
    const k = varKey(t);
    let vs = k ? y.v[k] : [[null, '']];
    const P = v => ({ ...y.d, ...(k ? { [k]: v } : {}) });
    if (filt.std) vs = vs.filter(([v]) => inStd(t, P(v), filt.std) || t === 'src' || t === 'det');
    if (where) vs = vs.filter(([v]) => compat({ t, p: P(v), par: null }, where.kind));
    if (!vs.length) continue;
    if (filt.fam && y.fam !== filt.fam && !where) continue;
    const txt = norm(y.n + ' ' + FAMS[y.fam] + ' ' + (y.kw || '') + ' ' + vs.map(v => v[1]).join(' '));
    if (!q.every(w => txt.includes(w))) continue;
    const cur = vs.find(v => v[0] === (pickV[t] ?? y.d[k])) || vs[0];
    o.push({ t, y, k, vs, v: cur[0], p: P(cur[0]) });
  }
  return o;
}
function gallery() {
  const L = cards(),
    G = $('#cards');
  let h = '',
    f = '';
  for (const c of L) {
    if (c.y.fam !== f) {
      f = c.y.fam;
      h += `<h3>${FAMS[f]}</h3>`;
    }
    h += `<div class="card" data-t="${c.t}"><button class="put" aria-label="{{Add|Agregar}} ${esc(c.y.n)}"><img alt="" draggable="false" src="${THUMB[thumbKey(c.t, c.p)] || ''}"><b>${esc(c.y.n)}</b></button>${c.vs.length > 1 ? `<select aria-label="{{Variant of|Variante de}} ${esc(c.y.n)}" id="v-${c.t}">${c.vs.map(v => `<option value="${v[0]}"${v[0] === c.v ? ' selected' : ''}>${esc(v[1])}</option>`).join('')}</select>` : c.vs[0][1] ? `<small>${esc(c.vs[0][1])}</small>` : ''}<button class="see" title="{{See the part on its own|Ver la pieza por separado}}" aria-label="{{See|Ver}} ${esc(c.y.n)}">{{See|Ver}}</button></div>`;
  }
  G.innerHTML = ht(
    h ||
      '<p class="none">{{No part matches. Try another word or remove the filters.|Ninguna pieza coincide. Probá con otra palabra o sacá los filtros.}}</p>',
  );
  $('#where').hidden = !where;
  if (where) $('#whereT').textContent = where.n;
}
const cardOf = e => {
  const c = e.target.closest('.card');
  if (!c) return null;
  const x = cards().find(q => q.t === c.dataset.t);
  return x && { t: x.t, p: { ...x.p } };
};
$('#cards').addEventListener('pointerdown', e => {
  if (!e.target.closest('.put') || e.button) return;
  const c = cardOf(e);
  if (c) {
    gdown = { ...c, x: e.clientX, y: e.clientY, mouse: e.pointerType !== 'touch' };
    if (e.pointerType === 'touch') e.target.releasePointerCapture?.(e.pointerId);
  }
});
$('#cards').addEventListener('click', e => {
  const c = cardOf(e);
  if (!c) return;
  if (e.target.closest('.see')) inspect(mk(c.t, c.p));
  else if (e.target.closest('.put') && e.detail === 0) autoAdd(c.t, c.p, where);
});
$('#cards').addEventListener('change', e => {
  const c = e.target.closest('.card');
  if (c) {
    pickV[c.dataset.t] = e.target.value;
    gallery();
  }
});
$('#q').addEventListener('input', e => {
  filt.q = e.target.value;
  gallery();
});
$('#fam').innerHTML =
  `<option value="">${L('Family', 'Familia')}</option>` +
  Object.entries(FAMS)
    .map(([k, n]) => `<option value="${k}">${n}</option>`)
    .join('');
$('#std').innerHTML =
  `<option value="">${L('Standard', 'Norma')}</option>` +
  SK.map(s => `<option value="${s}">Cage ${STD[s].n}</option>`).join('') +
  `<option value="OPM32">OPM32</option><option value="2020">${L('2020 rail', 'Riel 2020')}</option>`;
$('#fam').onchange = e => {
  filt.fam = e.target.value;
  gallery();
};
$('#std').onchange = e => {
  filt.std = e.target.value;
  gallery();
};
$('#whereX').onclick = () => {
  where = null;
  gallery();
};
$('#galT').onclick = () => {
  document.body.classList.toggle('nogal');
  setTimeout(size, 30);
};

// ---- properties ---------------------------------------------------
const field = (id, f, val, txt) =>
  f.b
    ? `<label class="ck"><input type="checkbox" id="${id}"${val ? ' checked' : ''}> ${f.n}</label>`
    : f.o
      ? `<label><span>${f.n}</span><select id="${id}">${f.o.map(o => `<option value="${o[0]}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`
      : `<label class="rg"><span>${f.n}</span><input type="range" id="${id}" min="${f.r[0]}" max="${f.r[1]}" step="${f.r[2]}" value="${val}"><input type="number" id="${id}-n" min="${f.r[0]}" max="${f.r[1]}" step="any" value="${+(+val).toFixed(3)}" aria-label="${f.n}"><i>${f.u || ''}</i></label>`;
function panel() {
  const B = $('#prop');
  if (sel) many = [];
  const u = picked();
  $('#side').classList.toggle('on', !!u.length);
  if (!sel) {
    if (!u.length) adding = false;
    B.innerHTML = u.length ? ht(manyPanel(u)) : '';
    panel.id = null;
    where = null;
    gallery();
    return;
  }
  const it = sel,
    y = TYPES[it.t],
    sk = it.par ? sockOf(it) : null;
  let h = `<header><h2>${esc(y.n)}</h2><button id="px" aria-label="{{Close|Cerrar}}">✕</button></header>`;
  if (y.v) {
    const k = varKey(it.t);
    h += field('p-' + k, { n: L('Variant', 'Variante'), o: y.v[k] }, it.p[k]);
  }
  for (const f of y.P) if (!f.if || f.if(it.p, it)) h += field('p-' + f.k, f, it.p[f.k]);
  if (it.t === 'lens') h += `<p class="nt">Ø${fmt(lensD(it))} mm, {{the size of the seat.|la medida del asiento.}}</p>`;
  if (sk) {
    if (sk.lin)
      h += field(
        's',
        {
          n: sk.ax === 'y' ? L('Height on the post', 'Altura en el post') : L('Position', 'Posición'),
          u: 'mm',
          r: [Math.round(sk.lin[0]), Math.round(sk.lin[1]), 0.5],
        },
        it.s,
      );
    if (sk.ax === 'y' || sk.kind === 'plat' || sk.kind === 'm6' || sk.kind === 'ptop')
      h += field('r', { n: L('Turn', 'Giro'), u: '°', r: [-180, 180, 1] }, it.r);
    if (sk.kind === 'm6') h += field('y', { n: L('Height', 'Altura'), u: 'mm', r: [40, 200, 1] }, it.y);
  } else {
    const k = rootKind(it);
    h += `<div class="xy">${['x', 'z'].map(a => `<label><span>${a === 'x' ? 'X' : 'Y'}</span><input type="number" step="any" id="${a}" value="${+(+it[a]).toFixed(2)}"></label>`).join('')}${k !== 'table' && k !== 'rail' ? `<label><span>{{Height|Altura}}</span><input type="number" step="any" id="y" value="${+(+it.y).toFixed(2)}"></label>` : ''}<label><span>{{Turn°|Giro°}}</span><input type="number" step="any" id="r" value="${+(+it.r).toFixed(2)}"></label></div>`;
    if (y.post && y.post(it))
      h += `<label class="ck"><input type="checkbox" id="base"${it.base ? ' checked' : ''}> {{Slotted base, to slide it|Base con ranura, para correrla}}</label>`;
  }
  const can = sk && !sk.ax && !['plat', 'm6', 'ptop'].includes(sk.kind);
  h += `<div class="act">${(can && sk.kind.startsWith('cage') && !held(it)) || (can && sk.kind === 'qm39') ? '<button data-a="rot">{{Turn 90°|Girar 90°}}</button>' : !can ? '<button data-a="rot">{{Turn 90°|Girar 90°}}</button>' : ''}${can && (sk.lin || y.flip) ? '<button data-a="flip">{{Flip|Dar vuelta}}</button>' : ''}<button data-a="more" aria-pressed="${adding}">{{Add more|Sumar más}}</button><button data-a="dup">{{Duplicate|Duplicar}}</button><button data-a="see">{{See part|Ver pieza}}</button><button data-a="del" class="dl">{{Remove|Quitar}}</button></div>`;
  if (it.g)
    h += `<p class="nt">{{In a group of ${members(it).length}: this part moves on its own while it is selected.|Está en un grupo de ${members(it).length}: mientras está elegida, se mueve sola.}}</p><div class="act"><button data-a="all">{{Select the group|Elegir el grupo}}</button><button data-a="out">{{Take out of the group|Sacar del grupo}}</button></div>`;
  const fr = sockets(it).filter(s => s.lin || !occupied(it, s));
  if (fr.length)
    h += `<h3>{{Add here|Agregar acá}}</h3><div class="sk">${fr.map(s => `<button data-k="${s.k}">${esc(s.n)}</button>`).join('')}</div>`;
  const K = kids(it.id);
  if (K.length)
    h += `<h3>{{What it carries|Lo que lleva}}</h3><ul>${K.sort((a, b) => a.s - b.s)
      .map(k => `<li><button data-i="${k.id}">${esc(itemName(k))}</button><i>${sockOf(k)?.lin ? fmt(k.s) + ' mm' : ''}</i></li>`)
      .join('')}</ul>`;
  if (it.par) h += `<p class="nt">{{On: |Sobre: }}<button class="lk" data-i="${it.par}">${esc(itemName(S.map.get(it.par)))}</button></p>`;
  h += guidePanel(it);
  if (y.screen)
    h += `<h3>{{Spot|Mancha}}</h3><canvas id="spot" width="480" height="300"></canvas><p id="spotT" class="nt"></p><button id="pinB" class="wide" aria-pressed="${pinned === it.id}">{{Keep in view|Dejar a la vista}}</button><button id="foc" class="wide">{{Move to focus|Llevar al foco}}</button><div id="curveB"><h3>{{Spot along the axis|Mancha a lo largo del eje}}</h3><canvas id="curve" width="480" height="260" role="img" aria-label="{{RMS radius of the spot when the screen moves|Radio RMS de la mancha al correr la pantalla}}"></canvas><p id="curveT" class="nt"></p></div>`;
  B.innerHTML = ht(h);
  if (panel.id !== it.id) {
    $('#side').scrollTop = 0;
    panel.id = it.id;
  }
  if (y.screen) spotDraw();
  if (where && where.h !== it.id) {
    where = null;
    gallery();
  }
}
const len = x => (x < 0.1 ? fmt(x * 1000, x < 0.01 ? 1 : 0) + ' µm' : fmt(x, 2) + ' mm');
// The screen in the panel. Not `sel`: while another part is dragged, the panel does not change yet.
const shown = () => $('#spot') && S.map.get(panel.id);
let pinned = null; // id of the screen whose spot stays in view while other parts are adjusted
function spotDraw() {
  pinDraw();
  const it = shown();
  if (!it) return;
  const s = spot(it);
  $('#foc').disabled = !s || (!sockOf(it)?.lin && !!it.par);
  $('#curveB').hidden = !s || s.n < 3;
  $('#spotT').textContent = spotPaint($('#spot'), it, s).join(' ');
  if (s) curveDraw();
}
function pinDraw() {
  const it = S.map.get(pinned),
    on = !!it && !!TYPES[it.t].screen;
  $('#pin').hidden = !on;
  $('#pinB')?.setAttribute('aria-pressed', on && pinned === panel.id);
  if (!on) return;
  $('#pinN').textContent = itemName(it);
  // only the size, the place and the light: the rest is in the panel of the screen
  $('#pinT').textContent = spotPaint($('#pinC'), it, spot(it)).slice(0, 3).join(' ');
}
const pin = id => {
  pinned = id;
  pinDraw();
};
$('#pinX').onclick = () => pin(null);
$('#pinN').onclick = () => {
  sel = S.map.get(pinned);
  build();
  panel();
};
// draws the spot `s` of a screen, and gives its numbers as sentences
function spotPaint(c, it, s) {
  const g = c.getContext('2d'),
    W = c.width,
    H = c.height,
    ink = cssv('--ink2');
  g.clearRect(0, 0, W, H);
  if (!s)
    return [opts.rays ? L('No light reaches it.', 'No le llega luz.') : L('Turn the rays on to see it.', 'Prendé los rayos para verla.')];
  // one square for each point of the object, all at the same scale; the rest do not fit
  const G = s.G.slice(0, 6),
    nc = G.length > 4 ? 3 : G.length,
    nr = Math.ceil(G.length / nc),
    cw = W / nc,
    ch = H / nr,
    top = G.length > 1 ? 26 : 0,
    ad = airy(s),
    R = Math.max(s.max * 1.2, 0.005),
    k = Math.min(cw, ch - top) / 2 / R,
    dot = s.n / s.G.length > 250 ? 2 : s.n / s.G.length > 60 ? 3 : 5;
  G.forEach((q, i) => {
    const x0 = (i % nc) * cw,
      y0 = Math.floor(i / nc) * ch,
      x = x0 + cw / 2,
      y = y0 + top + (ch - top) / 2;
    g.save();
    g.beginPath();
    g.rect(x0, y0, cw, ch);
    g.clip();
    g.strokeStyle = ink;
    g.globalAlpha = 0.35;
    g.beginPath();
    g.moveTo(x, y0 + top);
    g.lineTo(x, y0 + ch);
    g.moveTo(x0, y);
    g.lineTo(x0 + cw, y);
    if (i % nc) {
      g.moveTo(x0, y0);
      g.lineTo(x0, y0 + ch);
    }
    g.stroke();
    // rays that land on the same dot: their colours add up
    const at = new Map();
    for (const p of q.h) {
      const X = x + (p[0] - q.x) * k,
        Y = y - (p[1] - q.y) * k,
        i = Math.round(X / dot),
        j = Math.round(Y / dot);
      let e;
      for (let a = -1; a < 2 && !e; a++)
        for (let b = -1; b < 2 && !e; b++) e = at.get(`${i + a},${j + b}`)?.find(e => Math.hypot(e.X - X, e.Y - Y) < dot / 2);
      if (!e) {
        const c = `${i},${j}`;
        at.set(c, [...(at.get(c) || []), (e = { X, Y, w: 0, l: [] })]);
      }
      e.w = Math.max(e.w, p[4] / p[9]);
      e.l.push([p[5], p[4]]);
    }
    g.lineWidth = 1;
    for (const e of [...at.values()].flat()) {
      const c = mixCol(e.l);
      g.fillStyle = '#' + c.getHexString();
      g.globalAlpha = 0.35 + 0.65 * Math.min(1, e.w);
      g.beginPath();
      g.arc(e.X, e.Y, dot, 0, 7);
      g.fill();
      if (Math.min(c.r, c.g, c.b) > 0.5) g.stroke(); // pale: with an edge
    }
    g.globalAlpha = 1;
    if (ad) {
      g.strokeStyle = cssv('--ink');
      g.lineWidth = 2;
      g.setLineDash([7, 5]);
      g.beginPath();
      g.arc(x, y, ad * k, 0, 7);
      g.stroke();
      g.setLineDash([]);
      g.lineWidth = 1;
    }
    if (top) {
      g.fillStyle = ink;
      g.font = '21px Barlow, system-ui, sans-serif';
      g.textBaseline = 'top';
      g.fillText(q.name, x0 + 8, y0 + 4);
    }
    g.restore();
  });
  const im = imaging(it, s),
    pc = light ? (100 * (light.on.get(it.id) || 0)) / light.total : 0,
    t = [
      L(`RMS radius ${len(s.rms)}, largest ${len(s.max)}.`, `Radio RMS ${len(s.rms)}, máximo ${len(s.max)}.`),
      s.G.length > 1
        ? s.G.map(q => `${q.name}: ${len(q.rms)}`).join('; ') + '.'
        : L(`Centre ${fmt(s.x, 2)} ; ${fmt(s.y, 2)} mm off the axis.`, `Centro a ${fmt(s.x, 2)} ; ${fmt(s.y, 2)} mm del eje.`),
      L(`${fmt(pc)} % of the light gets here.`, `Llega el ${fmt(pc)} % de la luz.`),
    ];
  if (im)
    t.push(
      (im.col
        ? L(
            `Image of the field: ${fmt(im.size, 2)} mm, focal length ${fmt(im.f)} mm`,
            `Imagen del campo: ${fmt(im.size, 2)} mm, focal ${fmt(im.f)} mm`,
          )
        : L(`Image: ${fmt(im.size, 2)} mm, ×${fmt(im.size / im.of, 3)}`, `Imagen: ${fmt(im.size, 2)} mm, ×${fmt(im.size / im.of, 3)}`)) +
        (im.inv ? L(', upside down', ', invertida') : '') +
        '.',
    );
  t.push(
    ad
      ? L(
          `Airy disc${ad * k > 4 ? ' (dashed)' : ''}: radius ${len(ad)}.`,
          `Disco de Airy${ad * k > 4 ? ' (punteado)' : ''}: radio ${len(ad)}.`,
        ) + (s.rms < ad * 0.7 ? L(' The spot is smaller: diffraction sets the limit.', ' La mancha es menor: manda la difracción.') : '')
      : L('The beam arrives parallel.', 'El haz llega paralelo.'),
  );
  return t;
}
// RMS radius of the spot when the screen moves: one line for each colour of white light,
// or for each point of the object
const CURVE = ['#257de0', '#00a888', '#ec4647', '#d28e05', '#9887ef'];
function curveDraw(at) {
  const c = $('#curve'),
    it = shown(),
    s = it && spot(it);
  if (!c || !s) return;
  const waves = [...new Set(s.h.map(q => q[8]))].sort((a, b) => a - b),
    // of a whole spectrum, five
    few = waves.length > 5 ? [0, 1, 2, 3, 4].map(i => waves[Math.round((i * (waves.length - 1)) / 4)]) : waves,
    some = s.G.length > 1 && s.G.length < 6,
    list = (
      waves.length > 1
        ? few.map((w, i) => ({ n: Math.round(w) + ' nm', h: s.h.filter(q => q[8] === w), col: CURVE[i % 5] }))
        : some
          ? s.G.map(g => ({ n: g.name, h: g.h, col: FIELD[g.k.slice(-1)][3] }))
          : [{ n: '', h: s.h, col: cssv('--ac2') }]
    )
      .filter(q => q.h.length > 2)
      .map(q => ({ ...q, b: blur(q.h) })),
    foc = list.filter(q => q.b.z != null && Math.abs(q.b.z) < 2000);
  $('#curveB').hidden = !foc.length;
  if (!foc.length) return;
  const far = Math.max(...foc.map(q => Math.abs(q.b.z))),
    half = Math.max(far * 1.25, ...foc.map(q => (3 * Math.max(q.b.min, 0.002)) / Math.sqrt(q.b.c))),
    g = c.getContext('2d'),
    W = c.width,
    H = c.height,
    l = 12,
    r = 12,
    t = foc.length > 1 ? 62 : 34,
    b = 34,
    ym = Math.max(...foc.flatMap(q => [q.b.rms(-half), q.b.rms(half)])) * 1.04,
    X = z => l + ((z + half) / (2 * half)) * (W - l - r),
    Y = v => H - b - (v / ym) * (H - t - b),
    ink = cssv('--ink2');
  g.clearRect(0, 0, W, H);
  g.font = '21px Barlow, system-ui, sans-serif';
  g.fillStyle = g.strokeStyle = ink;
  g.lineWidth = 1;
  g.globalAlpha = 0.35;
  g.beginPath();
  g.moveTo(l, Y(0));
  g.lineTo(W - r, Y(0));
  g.moveTo(X(0), t);
  g.lineTo(X(0), Y(0));
  g.stroke();
  g.globalAlpha = 1;
  g.textBaseline = 'top';
  g.fillText('RMS ' + len(ym), l, 6);
  g.textBaseline = 'alphabetic';
  g.fillText('−' + fmt(half, half < 10 ? 2 : 0), l, H - 8);
  g.textAlign = 'center';
  g.fillText(L('screen', 'pantalla'), X(0), H - 8);
  g.textAlign = 'right';
  g.fillText('+' + fmt(half, half < 10 ? 2 : 0) + ' mm', W - r, H - 8);
  g.textAlign = 'left';
  if (foc.length > 1) {
    // legend: a row of its own, smaller if the names do not fit
    const w = f => {
      g.font = `${f}px Barlow, system-ui, sans-serif`;
      return foc.reduce((n, q) => n + g.measureText(q.n).width + 34, -14);
    };
    w(Math.min(21, Math.floor((21 * (W - l - r)) / w(21))));
    g.textBaseline = 'middle';
    let x = l;
    for (const q of foc) {
      g.fillStyle = q.col;
      g.fillRect(x, 43, 14, 4);
      g.fillStyle = ink;
      g.fillText(q.n, x + 19, 45);
      x += g.measureText(q.n).width + 34;
    }
  }
  g.lineWidth = 4;
  g.lineJoin = 'round';
  for (const q of foc) {
    g.strokeStyle = q.col;
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const z = -half + (2 * half * i) / 120;
      g[i ? 'lineTo' : 'moveTo'](X(z), Y(q.b.rms(z)));
    }
    g.stroke();
  }
  const z = at == null ? null : Math.max(-half, Math.min(half, ((at - l) / (W - l - r)) * 2 * half - half));
  if (z != null) {
    g.strokeStyle = cssv('--ink');
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(X(z), t);
    g.lineTo(X(z), Y(0));
    g.stroke();
  }
  const sg = x => (x < 0 ? '−' : '+') + fmt(Math.abs(x), 2) + ' mm',
    nm = q => (q.n ? q.n + ' ' : '');
  $('#curveT').textContent =
    z == null
      ? L('Focus: ', 'Foco: ') + foc.map(q => `${nm(q)}${sg(q.b.z)} (${len(q.b.min)})`).join('; ')
      : `${sg(z)}: ` + foc.map(q => `${nm(q)}${len(q.b.rms(z))}`).join('; ');
}
$('#prop').addEventListener('pointermove', e => {
  if (e.target.id !== 'curve') return;
  const r = e.target.getBoundingClientRect();
  curveDraw(((e.clientX - r.left) / r.width) * e.target.width);
});
$('#prop').addEventListener('pointerout', e => e.target.id === 'curve' && curveDraw());

// ---- options of the rays ----------------------------------------------
function rayPanel() {
  const B = $('#ray');
  if (B.hidden) return;
  const Q = S.rays,
    sl = o => Object.entries(o);
  B.innerHTML = ht(
    `<header><h2>{{Ray options|Opciones de rayos}}</h2><button id="rX" aria-label="{{Close|Cerrar}}">✕</button></header>` +
      field('r-n', { n: L('Rays of each beam', 'Rayos de cada haz'), r: [3, RAYMAX, 1] }, Q.n) +
      `<div class="pt"><canvas id="patC" width="152" height="152" role="img" aria-label="{{Rays across the beam|Los rayos en el haz}}"></canvas><div>${field('r-pat', { n: L('Pattern', 'Patrón'), o: sl(RAYPAT) }, Q.pat)}</div></div>` +
      field('r-col', { n: L('Colour by', 'Color según'), o: sl(RAYCOL) }, Q.col) +
      field('r-show', { n: L('Show', 'Mostrar'), o: sl(RAYSHOW) }, Q.show) +
      field('r-w', { n: L('Thickness of the lines', 'Grosor de las líneas'), r: [0.5, 4, 0.1] }, Q.w) +
      `<p class="nt" id="rayN"></p><h3>{{Where the light goes|A dónde va la luz}}</h3><ul id="lit"></ul><button id="r0" class="wide">{{Back to the defaults|Volver a los valores iniciales}}</button>`,
  );
  rayInfo();
}
// what changes with each tracing: here, in the panel of a screen, and in the one left in view
function lightInfo() {
  rayInfo();
  spotDraw();
}
function rayInfo() {
  const B = $('#ray');
  if (!B || B.hidden || !$('#lit')) return;
  const c = $('#patC'),
    g = c.getContext('2d'),
    m = c.width / 2,
    P = beam(S.rays.pat, S.rays.n);
  g.clearRect(0, 0, c.width, c.height);
  g.strokeStyle = cssv('--ink2');
  g.globalAlpha = 0.5;
  g.beginPath();
  g.arc(m, m, m - 12, 0, 7);
  g.stroke();
  g.globalAlpha = 1;
  g.fillStyle = cssv('--ink');
  for (const [u, v] of P) {
    g.beginPath();
    g.arc(m + u * (m - 12), m - v * (m - 12), P.length > 150 ? 1.8 : P.length > 50 ? 2.6 : 4, 0, 7);
    g.fill();
  }
  const li = [],
    row = (n, x) => li.push(`<li><span>${n}</span><i>${fmt(x)} %</i></li>`);
  if (!opts.rays) $('#rayN').textContent = L('The rays are off.', 'Los rayos están apagados.');
  else if (!light) $('#rayN').textContent = L('There is no light source on the bench.', 'No hay ninguna fuente de luz en la mesa.');
  else {
    $('#rayN').textContent =
      L(`${light.n} rays in each beam, ${light.n * light.beams} in all.`, `${light.n} rayos por haz, ${light.n * light.beams} en total.`) +
      (light.less ? L(' There are many beams: fewer rays in each.', ' Hay muchos haces: van menos en cada uno.') : '');
    const pc = x => (100 * x) / light.total;
    for (const [id, x] of light.on) {
      const it = S.map.get(id);
      if (it) row(`<b>${esc(itemName(it))}</b>`, pc(x));
    }
    const lost = [...light.lost].sort((a, b) => b[1] - a[1]);
    for (const [n, x] of lost.slice(0, 5)) if (pc(x) >= 0.05) row(esc(n), pc(x));
    const rest = lost.slice(5).reduce((a, q) => a + q[1], 0),
      abs = light.total - light.in - lost.reduce((a, q) => a + q[1], 0);
    if (pc(rest) >= 0.05) row(L('Other parts', 'Otras piezas'), pc(rest));
    if (pc(abs) >= 0.05) row(L('Absorbed by mirrors and filters', 'Absorbida por espejos y filtros'), pc(abs));
  }
  $('#lit').innerHTML = li.join('');
}
const rayOpen = on => {
  $('#ray').hidden = !on;
  $('#rayB').setAttribute('aria-expanded', on);
  rayPanel();
};
$('#rayB').onclick = () => {
  if (!opts.rays && $('#ray').hidden) tog('rays');
  rayOpen($('#ray').hidden);
};
$('#ray').addEventListener('input', e => {
  const id = e.target.id.replace(/-n$/, '') || '',
    k = (e.target.id === 'r-n' || e.target.id === 'r-n-n' ? 'r-n' : id).slice(2);
  if (!(k in RAYS0)) return;
  let v = e.target.value;
  if (e.target.tagName === 'INPUT') {
    if (!isFinite(parseFloat(v))) return;
    const o = document.getElementById(e.target.type === 'range' ? `r-${k}-n` : `r-${k}`);
    o.value = v = parseFloat(v);
  }
  S.rays = rayOpts({ ...S.rays, [k]: v });
  if (opts.rays) trace(1);
  else rayInfo();
});
$('#ray').addEventListener('change', () => commit());
$('#ray').addEventListener('click', e => {
  const id = e.target.id;
  if (id === 'rX') rayOpen(false);
  if (id === 'r0') {
    S.rays = { ...RAYS0 };
    if (opts.rays) trace();
    commit();
    rayPanel();
  }
});
const live = () => {
  refresh();
  build();
  if (opts.rays) trace(1);
  clearTimeout(tchk);
  tchk = setTimeout(check, 260);
};
$('#prop').addEventListener('input', e => {
  const id = e.target.id.replace(/-n$/, ''),
    it = sel;
  if (!id || !picked().length) return;
  let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (e.target.type === 'number' || e.target.type === 'range') {
    v = parseFloat(v);
    if (!isFinite(v)) return;
    const o = $('#' + CSS.escape(e.target.id.endsWith('-n') ? id : id + '-n'));
    if (o) o.value = v;
    if (e.target.min !== '') v = Math.min(+e.target.max, Math.max(+e.target.min, v));
  }
  if (!it) setMany(id, v);
  else if (id.startsWith('p-')) {
    const k = id.slice(2),
      f = TYPES[it.t].P.find(f => f.k === k);
    if (f?.num) v = +v;
    it.p[k] = v;
    if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') {
      fixKids(it);
      update();
      commit();
      panel();
      return;
    }
  } else if (id === 'base') {
    it.base = v;
    update();
    commit();
    panel();
    return;
  } else if (id === 's') {
    const h = S.map.get(it.par),
      s = sockOf(it);
    it.s = s.ax ? v : fit(it, h, s, v);
  } else if (id === 'r' && !it.par) {
    turn(it, v);
  } else it[id] = v;
  live();
});
$('#prop').addEventListener('change', e => {
  if (e.target.id === 'gr') {
    settleMany();
    update();
    const c = centre(picked());
    if ($('#gx')) [$('#gx').value, $('#gz').value] = [c.x, c.z].map(v => +v.toFixed(2));
  }
  commit();
});
// when the variant changes, what no longer fits is removed
function fixKids(it) {
  const h = S.map.get(it.par);
  if (it.t === 'bar' && h?.t === 'cross') h.p.d = it.p.d; // the clamp follows its rod
  refresh();
  if (h && !sockets(h).some(s => s.k === it.sk && compat(it, s.kind))) {
    const w = world(it).elements;
    it.par = null;
    it.sk = null;
    const rk = rootKind(it);
    if (rk) placeRoot(it, w[12], w[14]);
    else {
      undoOne();
      return;
    }
  }
  for (const k of kids(it.id)) {
    refresh();
    const s = sockets(it).find(s => s.k === k.sk);
    if (!s || !compat(k, s.kind)) {
      if (k.t === 'pm' && it.t === 'cage') {
        k.p.std = it.p.std;
      } else if (k.t === 'plate' && it.t === 'cage') {
        k.p.std = it.p.std;
      } else if (k.t === 'bar') {
        k.p.d = it.p.d;
      } else removeItem(k);
    }
  }
  refresh();
}
const undoOne = () => {
  restore(cur);
  toast(
    L(
      'That variant does not fit where the part is. Put it on another cage.',
      'Esa variante no encaja donde está la pieza. Ponela en otra cage.',
    ),
  );
};
function turn(it, a) {
  if (it.par) {
    it.r = a;
    return;
  }
  const c = it.t === 'cage' || it.t === 'opmbar' || it.t === 'rail' ? v3(0, 0, it.p.L / 2) : null,
    p = TYPES[it.t].post?.(it),
    q = c || (p ? v3(...p) : null),
    w0 = q ? q.clone().applyMatrix4(world(it)) : null;
  it.r = a;
  Wc.clear();
  if (q) {
    const w1 = q.clone().applyMatrix4(world(it));
    it.x += w0.x - w1.x;
    it.z += w0.z - w1.z;
  }
  refresh();
}
const ACT = {
  group: MANY.group,
  // every click adds a part, or takes it out
  more() {
    adding = !adding;
    panel();
    if (adding) toast(L('Click the parts to add.', 'Tocá las piezas que quieras sumar.'));
  },
  all() {
    if (sel) choose(members(sel));
  },
  out() {
    if (!sel) return;
    delete sel.g;
    commit();
    panel();
  },
  rot() {
    if (!sel && many.length) return MANY.rot();
    const s = sel;
    if (!s) return;
    const k = s.par && sockOf(s);
    if (!k || k.ax || ['plat', 'm6', 'ptop'].includes(k.kind)) turn(s, (((s.r || 0) + 90 + 180) % 360) - 180);
    else if (s.t === 'insert') s.p.lado = s.p.lado ? 0 : 90;
    else if (k.kind.startsWith('cage') && !held(s)) s.a = ((s.a || 0) + 90) % 360;
    else return;
    if (!s.par) {
      const m = world(s).elements;
      const o = s.y;
      placeRoot(
        s,
        ...(() => {
          const q = s.p.L ? mul(world(s), T(0, 0, s.p.L / 2)).elements : null;
          return q
            ? [q[12], q[14]]
            : (() => {
                const p = TYPES[s.t].post?.(s);
                return [m[12], m[14]];
              })();
        })(),
      );
      s.y = o;
    }
    update();
    commit();
    panel();
  },
  flip() {
    if (!sel || !sel.par) return;
    const k = sockOf(sel);
    if (!k || k.ax || !(k.lin || TYPES[sel.t].flip)) return;
    sel.f = !sel.f;
    refresh();
    if (k.lin) sel.s = fit(sel, S.map.get(sel.par), k, sel.s);
    update();
    commit();
    panel();
  },
  dup() {
    if (!sel && many.length) return MANY.dup();
    if (!sel) return;
    const src = sel,
      [n] = copies([src]);
    if (src.par) {
      const h = S.map.get(src.par),
        s = sockets(h).find(q => q.k === src.sk);
      if (s && s.lin) {
        n.par = h.id;
        n.sk = s.k;
        refresh();
        n.s = src.s;
        n.s = s.ax ? src.s + 15 : fit(n, h, s, src.s + 15);
        if (TYPES[n.t].post && !s.ax) n.s = fit(n, h, s, snapPost(n, h, s, n.s));
      } else {
        const pl = places(n).filter(q => !q.swap && !isDesc(q.h, n));
        if (pl.length) attach(n, pl[0].h, pl[0].s);
        else {
          removeItem(n);
          toast(L('There is no other free place for that part.', 'No queda otro lugar libre para esa pieza.'));
          update();
          return;
        }
      }
    } else {
      const y0 = n.y;
      placeRoot(
        n,
        n.t === 'cage' || n.t === 'opmbar' ? mul(world(n), T(0, 0, n.p.L / 2)).elements[12] : n.x,
        (n.t === 'cage' || n.t === 'opmbar' ? mul(world(n), T(0, 0, n.p.L / 2)).elements[14] : n.z) +
          (n.z > S.board.d / 2 - 110 ? -75 : 75),
      );
      n.y = y0;
    }
    sel = n;
    update();
    commit();
    panel();
  },
  del() {
    if (!sel && many.length) return MANY.del();
    if (!sel) return;
    const p = S.map.get(sel.par);
    removeItem(sel);
    sel = p || null;
    update();
    commit();
    panel();
  },
  see() {
    if (sel) inspect(sel);
  },
  guide: toGuide,
};
$('#prop').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'px') {
    choose([]);
    return;
  }
  if (b.dataset.a) {
    ACT[b.dataset.a]();
    return;
  }
  if (b.dataset.i) {
    sel = S.map.get(b.dataset.i);
    build();
    panel();
    return;
  }
  if (b.dataset.k) {
    const s = sockets(sel).find(s => s.k === b.dataset.k);
    where = { h: sel.id, k: s.k, kind: s.kind, n: s.n };
    document.body.classList.remove('nogal');
    size();
    gallery();
    $('#cards').scrollTop = 0;
    return;
  }
  if (b.id === 'pinB') {
    pin(pinned === sel.id ? null : sel.id);
    return;
  }
  if (b.id === 'foc') {
    const it = sel;
    for (let i = 0; i < 4; i++) {
      const d = bestFocus(it);
      if (d == null) {
        toast(L('The beam arrives collimated: no focus nearby.', 'El haz llega paralelo: no hay foco cerca.'));
        break;
      }
      const s = sockOf(it);
      if (it.par && s?.lin) {
        const o = it.s,
          dz = (it.f ? -1 : 1) * d;
        it.s = fit(it, S.map.get(it.par), s, it.s + dz);
        if (Math.abs(it.s - o) < 1e-4) {
          toast(L('The focus is beyond the rods.', 'El foco cae fuera de las varillas.'));
          break;
        }
      } else if (!it.par) {
        const v = v3(0, 0, d)
          .transformDirection(world(it))
          .multiplyScalar(d < 0 ? 1 : 1)
          .setLength(Math.abs(d));
        it.x += v.x;
        it.z += v.z;
      } else break;
      refresh();
      trace();
      if (Math.abs(d) < 0.01) break;
    }
    if (!it.par && postOf(it)) {
      const p = postOf(it),
        h = hole(p.x, p.z);
      if (!it.base && (!h.ok || h.d > 0.6)) {
        it.base = true;
        toast(
          L('The focus is not over a hole: it now has a slotted base.', 'El foco no coincide con un agujero: le puse una base con ranura.'),
        );
      }
    }
    update();
    commit();
    panel();
  }
});

// ---- one part on its own ------------------------------------------------
let insp = null;
function inspect(src) {
  const it = { ...src, p: { ...src.p } };
  insp = { it, e: 0.0, was: cam, cam: cam.position.clone(), tg: ctl.target.clone(), grp: new THREE.Group() };
  cam = ctl.object = eye; // a part on its own is seen with perspective
  scene2.add(insp.grp);
  document.body.classList.add('insp');
  $('#iT').textContent = itemName(it);
  $('#ex').value = 0;
  ctl.maxPolarAngle = Math.PI;
  renderer.toneMappingExposure = 0.95;
  inspBuild(true);
  setTimeout(size, 30);
}
function inspBuild(first) {
  const g = insp.grp;
  g.clear();
  const st = opts.xray ? 'x' : '',
    list = new Map(),
    box = new THREE.Box3();
  let miss = false;
  const all = [[insp.it, new M4(), v3(0, 0, 0)]];
  if (S.map.get(insp.it.id) === undefined) {
    if (TYPES[insp.it.t].kid === 'lens') {
    }
  } else
    for (const k of kids(insp.it.id))
      if (k.sk === 'seat' || k.sk === 'laser' || k.sk === 'tapa')
        all.push([k, mul(world(insp.it).clone().invert(), world(k)), v3(0, k.sk === 'tapa' ? 60 : 0, k.sk === 'tapa' ? 0 : 48)]);
  for (const [it, M, off] of all) {
    const r = pieces(it);
    miss = miss || r.miss;
    if (TYPES[it.t].bare)
      postGeo(50, 50).forEach(([g, mn, q]) => {
        if (g) r.o.push({ geo: g, mat: mn, m: mul(T(0, q.top ? -50 : -75, 0), q.m), name: q.name, out: q.out });
        else miss = true;
      });
    for (const p of r.o) {
      const m = mul(
        T(off.x * insp.e, off.y * insp.e, off.z * insp.e),
        M,
        p.out ? T(p.out.x * insp.e, p.out.y * insp.e, p.out.z * insp.e) : new M4(),
        p.m,
      );
      const e = new THREE.Mesh(p.geo, tintMat(p, st));
      e.matrixAutoUpdate = false;
      e.matrix.copy(m);
      g.add(e);
      if (!p.geo.boundingBox) p.geo.computeBoundingBox();
      if (!p.rod || ['cage', 'opmbar', 'bar'].includes(it.t)) box.union(p.geo.boundingBox.clone().applyMatrix4(m));
      if (p.name) list.set(p.name, (list.get(p.name) || 0) + 1);
    }
  }
  $('#iL').innerHTML = list.size
    ? [...list].map(([n, c]) => `<li><b>${c}</b> ${esc(n)}</li>`).join('')
    : `<li>${L('No hardware.', 'Sin tornillería.')}</li>`;
  if (miss) {
    Promise.allSettled(Object.values(wait)).then(() => insp && inspBuild(first));
  }
  if ((first || insp.fit) && !box.isEmpty()) {
    const c = box.getCenter(v3()),
      R = box.getSize(v3()).length() / 2;
    ctl.target.copy(c);
    const a = Math.min(1, eye.aspect * 0.9);
    cam.position.copy(c).add(
      v3(...(TYPES[insp.it.t].look || [0.75, 0.55, 1]))
        .normalize()
        .multiplyScalar((R / Math.sin((eye.fov * D2R) / 2) / a) * 1.02),
    );
    ctl.update();
    insp.fit = miss;
  }
  draw();
}
function inspEnd() {
  if (!insp) return;
  scene2.remove(insp.grp);
  cam = ctl.object = insp.was;
  cam.position.copy(insp.cam);
  ctl.target.copy(insp.tg);
  insp = null;
  ctl.maxPolarAngle = Math.PI * 0.55;
  renderer.toneMappingExposure = 0.86;
  ctl.update();
  document.body.classList.remove('insp');
  setTimeout(size, 30);
  draw();
}
$('#ex').oninput = e => {
  insp.e = +e.target.value;
  inspBuild();
};
$('#iX').onclick = inspEnd;
$('#iXr').onclick = () => {
  tog('xray');
  inspBuild();
};

// ---- top bar -----------------------------------------------------
const tog = k => {
  opts[k] = !opts[k];
  document.querySelectorAll(`[data-o="${k}"]`).forEach(b => b.setAttribute('aria-pressed', opts[k]));
  if (k === 'guide') return guideDraw();
  if (!insp) update();
};
document.querySelectorAll('[data-o]').forEach(b => {
  b.setAttribute('aria-pressed', opts[b.dataset.o]);
  if (b.id !== 'iXr') b.onclick = () => tog(b.dataset.o);
});
$('#undo').onclick = () => step(undo, redo);
$('#redo').onclick = () => step(redo, undo);
const boxOf = o => {
  const b = new THREE.Box3();
  for (const s of o) {
    if (!s.geo.boundingBox) s.geo.computeBoundingBox();
    b.union(s.geo.boundingBox.clone().applyMatrix4(s.m));
  }
  return b;
};
function fitView(dir) {
  const u = picked(),
    f = solids.filter(s => u.some(i => isDesc(s.it, i))),
    b = boxOf(f.length ? f : solids);
  if (b.isEmpty()) b.set(v3(-S.board.w / 2, 0, -S.board.d / 2), v3(S.board.w / 2, 60, S.board.d / 2));
  const c = b.getCenter(v3()),
    z = b.getSize(v3()),
    d = dir || cam.position.clone().sub(ctl.target).normalize();
  cam.position.copy(c).add(d);
  cam.lookAt(c);
  cam.updateMatrixWorld();
  let hx = 0,
    hy = 0,
    hz = 0;
  const q = new THREE.Quaternion().copy(cam.quaternion).invert();
  for (let i = 0; i < 8; i++) {
    const p = v3(i & 1 ? z.x : -z.x, i & 2 ? z.y : -z.y, i & 4 ? z.z : -z.z)
      .multiplyScalar(0.5)
      .applyQuaternion(q);
    const t = Math.tan((eye.fov * D2R) / 2),
      near = cam === flat ? 0 : p.z * t; // what is nearer looks larger
    hx = Math.max(hx, Math.abs(p.x) / eye.aspect + near);
    hy = Math.max(hy, Math.abs(p.y) + near);
  }
  ctl.target.copy(c);
  aim(d, Math.max(hx, hy) * 1.08);
}
const VW = { iso: [-0.45, 0.62, 0.85], top: [0, 1, 0.0001], front: [0, 0.02, 1], side: [-1, 0.02, 0] };
document.querySelectorAll('[data-v]').forEach(
  b =>
    (b.onclick = () => {
      const [x, y, z] = VW[b.dataset.v];
      fitView(v3(x, cam === flat && b.dataset.v === 'front' ? 0 : y, z).normalize()); // flat, the front is exact
    }),
);
$('#persp').onclick = () => {
  perspective(cam !== eye);
  $('#persp').setAttribute('aria-pressed', cam === eye);
};
$('#fit').onclick = () => fitView();
const status = () => {};
function showProb() {
  const n = lastProb.length,
    b = $('#probB');
  b.textContent = n ? (n === 1 ? L('1 problem', '1 problema') : n + L(' problems', ' problemas')) : L('No problems', 'Sin problemas');
  b.classList.toggle('bad', !!n);
  $('#probL').innerHTML = ht(
    lastProb
      .map(
        (p, i) =>
          `<li>${esc(p.t)} ${p.fix ? `<button data-fx="${i}">{{Move to the hole|Llevar al agujero}}</button>${p.slot ? `<button data-sl="${i}">{{Use a slotted base|Poner base con ranura}}</button>` : ''}` : p.down ? `<button data-dn="${i}">{{Rest it on the table|Apoyarlo en la mesa}}</button>` : p.sup ? `<button data-sp="${i}">{{Add supports|Agregar apoyos}}</button>` : p.ids.length || p.go ? `<button data-go="${i}">{{See|Ver}}</button>` : ''}</li>`,
      )
      .join('') ||
      '<li>{{No collisions, posts off a hole or parts without support.|No hay choques, posts fuera de agujero ni piezas sin apoyo.}}</li>',
  );
}
$('#probB').onclick = () => {
  $('#prob').hidden = !$('#prob').hidden;
};
$('#probX').onclick = () => {
  $('#prob').hidden = true;
};
$('#probL').addEventListener('click', e => {
  const b = e.target;
  if (b.dataset.go) {
    sel = S.map.get(lastProb[b.dataset.go].ids[0] || lastProb[b.dataset.go].go);
    build();
    panel();
    fitView();
  }
  if (b.dataset.fx) {
    const it = S.map.get(lastProb[b.dataset.fx].fix);
    const h = it.par && S.map.get(it.par),
      s = it.par && sockOf(it);
    if (s?.lin) {
      it.s = fit(it, h, s, snapPost(it, h, s, it.s));
      Wc.clear();
      const p = postOf(it),
        k = hole(p.x, p.z);
      if (k.d > 0.6) {
        const r = rootOf(it);
        r.x += k.x - p.x;
        r.z += k.z - p.z;
      }
    } else {
      const p = postOf(it),
        k = hole(p.x, p.z),
        r = rootOf(it);
      r.x += k.x - p.x;
      r.z += k.z - p.z;
    }
    update();
    commit();
    panel();
  }
  if (b.dataset.sl) {
    const it = S.map.get(lastProb[b.dataset.sl].fix);
    it.base = true;
    sel = it;
    update();
    commit();
    panel();
  }
  if (b.dataset.dn) {
    ground(S.map.get(lastProb[b.dataset.dn].down));
    update();
    commit();
    panel();
  }
  if (b.dataset.sp) {
    const c = S.map.get(lastProb[b.dataset.sp].sup);
    const g = c.t === 'cage' ? c : S.items.find(i => i.t === 'cage' && isDesc(i, c));
    if (g) supports(g);
    else toast(L('Connect a cage to it and add a post mount.', 'Conectale una cage y ponele un montaje a post.'));
    update();
    commit();
    panel();
  }
});

// ---- dialogs --------------------------------------------------------------
const dlg = (t, h) => {
  $('#dT').textContent = t;
  $('#dB').innerHTML = ht(h);
  $('#dlg').showModal();
};
$('#dX').onclick = () => $('#dlg').close();
$('#bomB').onclick = () => {
  const g = bom();
  let tx = '',
    h = '';
  for (const [k, m] of Object.entries(g)) {
    if (!m.size) continue;
    const r = [...m].sort((a, b) => a[0].localeCompare(b[0], LANG, { numeric: true }));
    tx += BOM[k] + '\n' + r.map(([n, c]) => `${c}\t${n}`).join('\n') + '\n\n';
    h += `<h3>${BOM[k]}</h3><table>${r.map(([n, c]) => `<tr><td>${c}</td><td>${esc(n)}</td></tr>`).join('')}</table>`;
  }
  dlg(
    L('Bill of materials', 'Lista de materiales'),
    (h || '<p>{{The bench is empty.|La mesa está vacía.}}</p>') +
      '<div class="act"><button id="cpB">{{Copy the list|Copiar la lista}}</button></div>',
  );
  $('#cpB').onclick = () => copy(tx, $('#cpB'));
};
const copy = (t, b) => {
  const o = b.textContent,
    ok = () => {
      b.textContent = L('Copied', 'Copiado');
      setTimeout(() => (b.textContent = o), 1500);
    };
  (navigator.clipboard?.writeText(t) || Promise.reject()).then(ok).catch(() => {
    const a = $('#js') || document.createElement('textarea');
    if (!a.isConnected) {
      a.value = t;
      $('#dB').append(a);
    }
    a.select();
    b.textContent = L('Copy it with Ctrl+C', 'Copialo con Ctrl+C');
  });
};
const readSaves = () => {
  try {
    saves = JSON.parse(localStorage.getItem('optsys-workshop-setups') || '{}');
  } catch {
    saves = {};
  }
};
function saveDlg() {
  readSaves();
  dlg(
    L('Setups', 'Montajes'),
    `<div class="row"><input id="sn" placeholder="{{Name of the setup|Nombre del montaje}}" value="${esc(S.name || '')}" aria-label="{{Name of the setup|Nombre del montaje}}"><button id="sv">{{Save|Guardar}}</button></div><ul class="sv">${
      Object.keys(saves)
        .sort()
        .map(n => `<li><button data-l="${esc(n)}">${esc(n)}</button><button data-d="${esc(n)}" class="dl">{{Delete|Borrar}}</button></li>`)
        .join('') || '<li class="nt">{{None saved yet.|Todavía no guardaste ninguno.}}</li>'
    }</ul><h3>{{Examples|Ejemplos}}</h3><div class="act">${EX.map((e, i) => `<button data-e="${i}">${e[0]}</button>`).join('')}</div><h3>{{Bench|Mesa}}</h3><div class="row"><select id="bs" aria-label="{{Size of the bench|Tamaño de la mesa}}">${[
      [300, 300],
      [450, 300],
      [600, 450],
      [900, 600],
      [1200, 600],
    ]
      .map(b => `<option value="${b}"${b[0] === S.board.w && b[1] === S.board.d ? ' selected' : ''}>${b[0]} × ${b[1]} mm</option>`)
      .join(
        '',
      )}</select><label class="ck"><input type="checkbox" id="cl"${S.collar ? ' checked' : ''}> {{Collar on each post|Collar en cada post}}</label>${S.guide ? '<button id="gd">{{Remove the guide|Sacar la guía}}</button>' : ''}</div><h3>{{Take to another computer|Llevar a otra compu}}</h3><p class="nt">{{Setups are saved in this browser. To move one, copy this text and paste it there.|Los montajes se guardan en este navegador. Para pasarlos, copiá este texto y pegalo allá.}}</p><textarea id="js" spellcheck="false">${esc(snap())}</textarea><div class="act"><button id="cj">{{Copy|Copiar}}</button><button id="lj">{{Load the pasted text|Cargar lo pegado}}</button></div>`,
  );
  $('#sv').onclick = () => {
    const n = $('#sn').value.trim();
    if (!n) {
      $('#sn').focus();
      return;
    }
    saves[n] = snap();
    S.name = n;
    try {
      localStorage.setItem('optsys-workshop-setups', JSON.stringify(saves));
      saveDlg();
    } catch {
      toast(L('This browser does not allow saving. Copy the text below.', 'Este navegador no deja guardar. Copiá el texto de abajo.'));
    }
  };
  $('#cj').onclick = () => copy($('#js').value, $('#cj'));
  $('#lj').onclick = () => {
    try {
      const v = $('#js').value;
      restore(v);
      pin(null);
      commit();
      $('#dlg').close();
      fitView(v3(...VW.iso).normalize());
    } catch {
      toast(L('That text is not a setup of this bench.', 'Ese texto no es un montaje de esta mesa.'));
    }
  };
  $('#bs').onchange = e => {
    const [w, d] = e.target.value.split(',').map(Number);
    S.board = { w, d };
    board();
    update();
    commit();
  };
  if ($('#gd'))
    $('#gd').onclick = () => {
      S.guide = null;
      guideDraw();
      commit();
      panel();
      saveDlg();
    };
  $('#cl').onchange = e => {
    S.collar = e.target.checked;
    update();
    commit();
  };
}
$('#dB').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.l) {
    pinned = null;
    restore(saves[b.dataset.l]);
    S.name = b.dataset.l;
    commit();
    $('#dlg').close();
    fitView(v3(...VW.iso).normalize());
  }
  if (b.dataset.d) {
    delete saves[b.dataset.d];
    try {
      localStorage.setItem('optsys-workshop-setups', JSON.stringify(saves));
    } catch {}
    saveDlg();
  }
  if (b.dataset.e) {
    sel = pinned = null;
    many = [];
    EX[b.dataset.e][1]();
    commit();
    panel();
    $('#dlg').close();
    fitView(v3(...VW.iso).normalize());
  }
});
$('#saveB').onclick = saveDlg;
$('#lang').onclick = () => {
  // the setup is already saved: the page opens again in the other language
  try {
    localStorage.setItem('optsys-viewer-lang', LANG === 'es' ? 'en' : 'es');
  } catch {}
  location.reload();
};
$('#helpB').onclick = () =>
  dlg(
    L('How to use it', 'Cómo se usa'),
    `<ul class="hp">
      <li><b>{{Add|Agregar}}:</b> {{drag a part from the gallery to the bench. The places where it fits show in light blue. You can also tap it: it goes to the first free place.|arrastrá una pieza de la galería a la mesa. Se marcan en celeste los lugares donde encaja. También podés tocarla y va al primer lugar libre.}}</li>
      <li><b>{{Move|Mover}}:</b> {{drag it on the bench. It slides along the rods, and moves to another place if you pull it away. Alt ignores the holes, Shift goes in steps of 5 mm.|arrastrala en la mesa. Corre por las varillas, y si la alejás pasa a otro lugar. Con Alt no busca los agujeros y con Mayús va de a 5 mm.}}</li>
      <li><b>{{Group|Agrupar}}:</b> {{Ctrl + click (or “Add more”) selects several parts, and “Group” keeps them together: drag one and all move, “Turn 90°” or the angle turns them around their centre. Click a part of the group again to adjust it on its own. On the same rods, the group slides along them.|Ctrl + clic (o “Sumar más”) elige varias piezas y “Agrupar” las deja unidas: arrastrás una y se mueven todas, y “Girar 90°” o el ángulo las gira alrededor de su centro. Otro clic en una pieza del grupo la elige sola, para ajustarla. Si están en las mismas varillas, el grupo corre por ellas.}}</li>
      <li><b>{{Connect|Conectar}}:</b> {{select a part and use “Add here” to see what goes on each output, thread or seat.|elegí una pieza y usá “Agregar acá” para ver qué va en cada salida, rosca o asiento.}}</li>
      <li><b>{{Look|Mirar}}:</b> {{drag the background to turn, right button to pan, wheel to zoom.|arrastrá el fondo para girar, botón derecho para correr, rueda para acercar.}} {{Without “Perspective”, sizes and distances look the same near and far: with “Top” or “Front” it is the way to line things up.|Sin “Perspectiva”, los tamaños y las distancias se ven iguales de cerca y de lejos: con “Arriba” o “Frente” sirve para alinear con precisión.}}</li>
      <li><b>{{Light|Luz}}:</b> {{“Ray options” sets how many rays there are, their pattern and colour, and says where the light goes. In the virtual source you can give the object some size and fill the first lens.|“Opciones de rayos” define cuántos hay, su patrón y su color, y dice a dónde va la luz. En la fuente virtual podés darle tamaño al objeto y llenar la primera lente.}}</li>
      <li><b>{{Keep a screen in view|Dejar una pantalla a la vista}}:</b> {{“Keep in view”, in the panel of a screen or a camera, leaves its spot open while you adjust other parts.|“Dejar a la vista”, en el panel de una pantalla o cámara, deja abierta su mancha mientras ajustás otras piezas.}}</li>
      <li><b>{{Diagram|Diagrama}}:</b> {{the “Diagram” button draws the optics of the setup in two dimensions, with its distances. From there, “To 3D” brings a diagram as a guide over the bench, or with parts on posts.|el botón “Diagrama” dibuja la óptica del montaje en dos dimensiones, con sus distancias. Desde ahí, “Pasar a 3D” trae un diagrama como guía sobre la mesa, o con piezas en posts.}}</li>
      <li><b>{{See one part|Ver una pieza}}:</b> {{double click opens it on its own, exploded and with its hardware.|doble clic la abre sola, con despiece y su tornillería.}}</li>
    </ul><table>
      <tr><td>R</td><td>{{Turn 90°|Girar 90°}}</td></tr>
      <tr><td>F</td><td>{{Flip|Dar vuelta}}</td></tr>
      <tr><td>D</td><td>{{Duplicate|Duplicar}}</td></tr>
      <tr><td>Ctrl + {{click|clic}}</td><td>{{Select several|Elegir varias}}</td></tr>
      <tr><td>G</td><td>{{Group / ungroup|Agrupar / desagrupar}}</td></tr>
      <tr><td>{{Del|Supr}}</td><td>{{Remove|Quitar}}</td></tr>
      <tr><td>← →</td><td>{{Move 1 mm (Shift, 0.1 mm)|Correr 1 mm (Mayús, 0,1 mm)}}</td></tr>
      <tr><td>Ctrl Z / Ctrl Y</td><td>{{Undo / redo|Deshacer / rehacer}}</td></tr>
      <tr><td>P</td><td>{{With or without perspective|Con o sin perspectiva}}</td></tr>
      <tr><td>0</td><td>{{Fit view|Encuadrar}}</td></tr>
    </table>`,
  );
let tt = 0;
function toast(t) {
  const b = $('#toast');
  b.textContent = t;
  b.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => b.classList.remove('on'), 4200);
}
function tip(e, t) {
  const b = $('#tip');
  b.hidden = !t;
  if (t) {
    b.textContent = t;
    b.style.left = e.clientX + 16 + 'px';
    b.style.top = e.clientY + 14 + 'px';
  }
}
addEventListener('keydown', e => {
  if ($('#dlg').open) return;
  if (e.key === 'Escape') {
    if (insp) inspEnd();
    else if (drag) {
      dragEnd(false);
      down = null;
      gdown = null;
      ctl.enabled = true;
    } else if (where) {
      where = null;
      gallery();
    } else if (sel || many.length) choose([]);
    return;
  }
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
  const c = e.ctrlKey || e.metaKey,
    k = e.key.toLowerCase();
  if (c && k === 'z') {
    e.preventDefault();
    e.shiftKey ? step(redo, undo) : step(undo, redo);
    return;
  }
  if (c && k === 'y') {
    e.preventDefault();
    step(redo, undo);
    return;
  }
  if (c || insp) return;
  if (k === 'r') ACT.rot();
  else if (k === 'f') ACT.flip();
  else if (k === 'd') ACT.dup();
  else if (k === 'g') ACT.group();
  else if (k === 'p') $('#persp').click();
  else if (k === 'delete' || k === 'backspace') {
    e.preventDefault();
    ACT.del();
  } else if (k === '0') fitView();
  else if (k.startsWith('arrow') && picked().length && e.target.closest('#view,body') && !e.target.closest('#gal')) {
    const d = (k === 'arrowleft' || k === 'arrowdown' ? -1 : 1) * (e.shiftKey ? 0.1 : 1),
      s = sel?.par && sockOf(sel);
    if (!sel) {
      e.preventDefault();
      keyMany(k, d, e.shiftKey);
    } else if (s?.lin) {
      e.preventDefault();
      sel.s = s.ax ? sel.s + d : Math.min(s.lin[1], Math.max(s.lin[0], +(sel.s + d).toFixed(3)));
    } else if (!sel.par) {
      e.preventDefault();
      if (k === 'arrowup' || k === 'arrowdown') sel.z -= d * (e.shiftKey ? 1 : 25);
      else sel.x += d * (e.shiftKey ? 1 : 25);
    }
    live();
    clearTimeout(kc);
    kc = setTimeout(() => {
      commit();
      panel();
    }, 350);
  }
});
let kc = 0;
