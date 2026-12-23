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
  $('#side').classList.toggle('on', !!sel);
  if (!sel) {
    B.innerHTML = '';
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
  for (const f of y.P) if (!f.if || f.if(it.p)) h += field('p-' + f.k, f, it.p[f.k]);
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
  h += `<div class="act">${(can && sk.kind.startsWith('cage') && it.t !== 'pm') || (can && sk.kind === 'qm39') ? '<button data-a="rot">{{Turn 90°|Girar 90°}}</button>' : !can ? '<button data-a="rot">{{Turn 90°|Girar 90°}}</button>' : ''}${can && (sk.lin || y.flip) ? '<button data-a="flip">{{Flip|Dar vuelta}}</button>' : ''}<button data-a="dup">{{Duplicate|Duplicar}}</button><button data-a="see">{{See part|Ver pieza}}</button><button data-a="del" class="dl">{{Remove|Quitar}}</button></div>`;
  const fr = sockets(it).filter(s => s.lin || !occupied(it, s));
  if (fr.length)
    h += `<h3>{{Add here|Agregar acá}}</h3><div class="sk">${fr.map(s => `<button data-k="${s.k}">${esc(s.n)}</button>`).join('')}</div>`;
  const K = kids(it.id);
  if (K.length)
    h += `<h3>{{What it carries|Lo que lleva}}</h3><ul>${K.sort((a, b) => a.s - b.s)
      .map(k => `<li><button data-i="${k.id}">${esc(itemName(k))}</button><i>${sockOf(k)?.lin ? fmt(k.s) + ' mm' : ''}</i></li>`)
      .join('')}</ul>`;
  if (it.par) h += `<p class="nt">{{On: |Sobre: }}<button class="lk" data-i="${it.par}">${esc(itemName(S.map.get(it.par)))}</button></p>`;
  if (y.screen)
    h += `<h3>{{Spot|Mancha}}</h3><canvas id="spot" width="440" height="300"></canvas><p id="spotT" class="nt"></p><button id="foc" class="wide">{{Move to focus|Llevar al foco}}</button>`;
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
function spotDraw() {
  const c = $('#spot');
  if (!c || !sel) return;
  const g = c.getContext('2d'),
    s = spot(sel),
    W = c.width,
    H = c.height,
    ink = cssv('--ink2');
  g.clearRect(0, 0, W, H);
  g.strokeStyle = ink;
  g.globalAlpha = 0.35;
  g.beginPath();
  g.moveTo(W / 2, 0);
  g.lineTo(W / 2, H);
  g.moveTo(0, H / 2);
  g.lineTo(W, H / 2);
  g.stroke();
  g.globalAlpha = 1;
  $('#foc').disabled = !s || (!sockOf(sel)?.lin && !!sel.par);
  if (!s) {
    $('#spotT').textContent = opts.rays
      ? L('No light reaches it.', 'No le llega luz.')
      : L('Turn the rays on to see it.', 'Prendé los rayos para verla.');
    return;
  }
  const R = Math.max(s.max * 1.25, 0.005),
    k = H / 2 / R;
  for (const q of s.h) {
    g.fillStyle = '#' + q[5].getHexString();
    g.globalAlpha = 0.35 + 0.65 * q[4];
    g.beginPath();
    g.arc(W / 2 + (q[0] - s.x) * k, H / 2 - (q[1] - s.y) * k, 5, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  const u = x => (x < 0.1 ? fmt(x * 1000, x < 0.01 ? 1 : 0) + ' µm' : fmt(x, 2) + ' mm');
  $('#spotT').textContent = L(
    `RMS radius ${u(s.rms)}, largest radius ${u(s.max)}. Centre ${fmt(s.x, 2)} ; ${fmt(s.y, 2)} mm off the axis. Rays only: no diffraction.`,
    `Radio RMS ${u(s.rms)}, radio máximo ${u(s.max)}. Centro a ${fmt(s.x, 2)} ; ${fmt(s.y, 2)} mm del eje. Solo rayos: no incluye difracción.`,
  );
}
const live = () => {
  refresh();
  build();
  if (opts.rays) trace();
  spotDraw();
  clearTimeout(tchk);
  tchk = setTimeout(check, 260);
};
$('#prop').addEventListener('input', e => {
  const id = e.target.id.replace(/-n$/, ''),
    it = sel;
  if (!it || !id) return;
  let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (e.target.type === 'number' || e.target.type === 'range') {
    v = parseFloat(v);
    if (!isFinite(v)) return;
    const o = $('#' + CSS.escape(e.target.id.endsWith('-n') ? id : id + '-n'));
    if (o) o.value = v;
    if (e.target.min !== '') v = Math.min(+e.target.max, Math.max(+e.target.min, v));
  }
  if (id.startsWith('p-')) {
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
$('#prop').addEventListener('change', () => {
  commit();
});
// when the variant changes, what no longer fits is removed
function fixKids(it) {
  refresh();
  const h = S.map.get(it.par);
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
  rot() {
    const s = sel;
    if (!s) return;
    const k = s.par && sockOf(s);
    if (!k || k.ax || ['plat', 'm6', 'ptop'].includes(k.kind)) turn(s, (((s.r || 0) + 90 + 180) % 360) - 180);
    else if (s.t === 'insert') s.p.lado = s.p.lado ? 0 : 90;
    else if (k.kind.startsWith('cage') && s.t !== 'pm') s.a = ((s.a || 0) + 90) % 360;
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
    if (!sel) return;
    const src = sel,
      mp = {},
      cl = (o, par) => {
        const n = mk(
          o.t,
          { ...o.p },
          { s: o.s, r: o.r, a: o.a, f: o.f, x: o.x, y: o.y, z: o.z, base: o.base, _had: 1, par, sk: par ? o.sk : null },
        );
        mp[o.id] = n;
        S.items.push(n);
        return n;
      };
    const n = cl(src, null);
    const st = [src];
    while (st.length) {
      const o = st.pop();
      for (const k of kids(o.id)) {
        if (mp[k.id] || k === n) continue;
        cl(k, mp[o.id].id);
        st.push(k);
      }
    }
    reindex();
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
};
$('#prop').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'px') {
    sel = null;
    build();
    panel();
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
  insp = { it, e: 0.0, cam: cam.position.clone(), tg: ctl.target.clone(), grp: new THREE.Group() };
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
    if (TYPES[it.t].bare) postGeo(50, 50).forEach(([g, mn, q]) => r.o.push({ geo: g, mat: mn, m: mul(T(0, q.top ? -50 : -75, 0), q.m) }));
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
      if (!p.rod || it.t === 'cage' || it.t === 'opmbar') box.union(p.geo.boundingBox.clone().applyMatrix4(m));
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
    const a = Math.min(1, cam.aspect * 0.9);
    cam.position.copy(c).add(
      v3(0.75, 0.55, 1)
        .normalize()
        .multiplyScalar((R / Math.sin((cam.fov * D2R) / 2) / a) * 1.02),
    );
    ctl.update();
    insp.fit = miss;
  }
  draw();
}
function inspEnd() {
  if (!insp) return;
  scene2.remove(insp.grp);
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
  if (!insp) {
    update();
    spotDraw();
  }
};
document.querySelectorAll('[data-o]').forEach(b => {
  b.setAttribute('aria-pressed', opts[b.dataset.o]);
  if (b.id !== 'iXr') b.onclick = () => tog(b.dataset.o);
});
$('#undo').onclick = () => step(undo, redo);
$('#redo').onclick = () => step(redo, undo);
function fitView(dir) {
  const b = new THREE.Box3();
  const add = o => {
    for (const s of o) {
      if (!s.geo.boundingBox) s.geo.computeBoundingBox();
      b.union(s.geo.boundingBox.clone().applyMatrix4(s.m));
    }
  };
  const f = sel ? solids.filter(s => isDesc(s.it, sel)) : solids;
  add(f.length ? f : solids);
  if (b.isEmpty()) b.set(v3(-S.board.w / 2, 0, -S.board.d / 2), v3(S.board.w / 2, 60, S.board.d / 2));
  const c = b.getCenter(v3()),
    z = b.getSize(v3()),
    d = dir || cam.position.clone().sub(ctl.target).normalize();
  cam.position.copy(c).add(d);
  cam.lookAt(c);
  cam.updateMatrixWorld();
  const inv = cam.matrixWorldInverse.clone();
  let hx = 0,
    hy = 0,
    hz = 0;
  const q = new THREE.Quaternion().copy(cam.quaternion).invert();
  for (let i = 0; i < 8; i++) {
    const p = v3(i & 1 ? z.x : -z.x, i & 2 ? z.y : -z.y, i & 4 ? z.z : -z.z)
      .multiplyScalar(0.5)
      .applyQuaternion(q);
    const t = Math.tan((cam.fov * D2R) / 2);
    hx = Math.max(hx, Math.abs(p.x) / (t * cam.aspect) + p.z);
    hy = Math.max(hy, Math.abs(p.y) / t + p.z);
  }
  ctl.target.copy(c);
  cam.position.copy(c).addScaledVector(d, Math.max(hx, hy) * 1.08);
  ctl.update();
  draw();
}
const VW = { iso: [-0.45, 0.62, 0.85], top: [0, 1, 0.0001], front: [0, 0.02, 1], side: [-1, 0.02, 0] };
document.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => fitView(v3(...VW[b.dataset.v]).normalize())));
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
          `<li>${esc(p.t)} ${p.fix ? `<button data-fx="${i}">{{Move to the hole|Llevar al agujero}}</button>${p.slot ? `<button data-sl="${i}">{{Use a slotted base|Poner base con ranura}}</button>` : ''}` : p.sup ? `<button data-sp="${i}">{{Add supports|Agregar apoyos}}</button>` : p.ids.length || p.go ? `<button data-go="${i}">{{See|Ver}}</button>` : ''}</li>`,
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
      )}</select><label class="ck"><input type="checkbox" id="cl"${S.collar ? ' checked' : ''}> {{Collar on each post|Collar en cada post}}</label></div><h3>{{Take to another computer|Llevar a otra compu}}</h3><p class="nt">{{Setups are saved in this browser. To move one, copy this text and paste it there.|Los montajes se guardan en este navegador. Para pasarlos, copiá este texto y pegalo allá.}}</p><textarea id="js" spellcheck="false">${esc(snap())}</textarea><div class="act"><button id="cj">{{Copy|Copiar}}</button><button id="lj">{{Load the pasted text|Cargar lo pegado}}</button></div>`,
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
    sel = null;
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
      <li><b>{{Connect|Conectar}}:</b> {{select a part and use “Add here” to see what goes on each output, thread or seat.|elegí una pieza y usá “Agregar acá” para ver qué va en cada salida, rosca o asiento.}}</li>
      <li><b>{{Look|Mirar}}:</b> {{drag the background to turn, right button to pan, wheel to zoom.|arrastrá el fondo para girar, botón derecho para correr, rueda para acercar.}}</li>
      <li><b>{{See one part|Ver una pieza}}:</b> {{double click opens it on its own, exploded and with its hardware.|doble clic la abre sola, con despiece y su tornillería.}}</li>
    </ul><table>
      <tr><td>R</td><td>{{Turn 90°|Girar 90°}}</td></tr>
      <tr><td>F</td><td>{{Flip|Dar vuelta}}</td></tr>
      <tr><td>D</td><td>{{Duplicate|Duplicar}}</td></tr>
      <tr><td>{{Del|Supr}}</td><td>{{Remove|Quitar}}</td></tr>
      <tr><td>← →</td><td>{{Move 1 mm (Shift, 0.1 mm)|Correr 1 mm (Mayús, 0,1 mm)}}</td></tr>
      <tr><td>Ctrl Z / Ctrl Y</td><td>{{Undo / redo|Deshacer / rehacer}}</td></tr>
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
    } else if (sel) {
      sel = null;
      build();
      panel();
    }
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
  else if (k === 'delete' || k === 'backspace') {
    e.preventDefault();
    ACT.del();
  } else if (k === '0') fitView();
  else if (k.startsWith('arrow') && sel && e.target.closest('#view,body') && !e.target.closest('#gal')) {
    const d = (k === 'arrowleft' || k === 'arrowdown' ? -1 : 1) * (e.shiftKey ? 0.1 : 1),
      s = sel.par && sockOf(sel);
    if (s?.lin) {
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
