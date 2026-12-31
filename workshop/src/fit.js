// ---- sockets: what goes where -------------------------------------------------------
const compat = (it, kind) => {
  const a = TX(it.t, 'at')(it);
  return !!a && a.includes(kind);
};
const occupied = (h, s) =>
  !s.lin &&
  kids(h.id).some(k => k.sk === s.k || ((TYPES[h.t].ex || '').split(',').includes(s.k) && (TYPES[h.t].ex || '').split(',').includes(k.sk)));
function places(it) {
  const o = [];
  for (const h of S.items) {
    if (isDesc(h, it)) continue;
    for (const s of sockets(h)) {
      if (!compat(it, s.kind)) continue;
      if (occupied(h, s) && !kids(h.id).some(k => k === it && k.sk === s.k)) {
        if (TYPES[it.t].swap && s.kind === 'lens') o.push({ h, s, swap: kids(h.id).find(k => k.sk === s.k) });
        continue;
      }
      o.push({ h, s });
    }
  }
  return o;
}
const rootKind = it => TX(it.t, 'root')(it);
function attach(it, h, s, pos) {
  it.par = h.id;
  it.sk = s.k;
  it.s = 0;
  it.r = it.par && (s.ax === 'y' || s.kind === 'plat' || s.kind === 'm6' || s.kind === 'ptop') ? it.r || 0 : 0;
  if (s.kind === 'm6' && (!it.y || it.y > 200)) it.y = 70;
  if (s.lin) {
    it.s = pos ?? (s.lin[0] + s.lin[1]) / 2;
  }
  refresh();
  if (s.lin && s.ax !== 'y') it.s = fit(it, h, s, it.s);
  refresh();
  if (s.k === 'fin' || s.k === 'ini') {
    const e = sockets(h).find(q => q.k === 'eje');
    for (const k of kids(h.id)) if (k.sk === 'eje' && !TYPES[k.t].thin) k.s = fit(k, h, e, k.s);
    refresh();
  }
  if (TYPES[it.t].floor) ground(it);
}
// the whole assembly up or down, until this part stands on the table
function ground(it) {
  const r = rootOf(it);
  r.y = Diagram.tidy(r.y - world(it).elements[13]);
  refresh();
}
const beamH = it => {
  const c = S.items.find(i => i !== it && !i.par && i.y > 40 && ['beam', 'head'].includes(rootKind(i)));
  return c ? c.y : 110;
};
function placeRoot(it, x, z) {
  it.par = null;
  it.sk = null;
  const k = rootKind(it);
  if (k === 'beam' || k === 'head') {
    if (!(it.y > 40 && it.y < 400 && it._had)) it.y = beamH(it);
    it._had = 1;
  } else if (k === 'rail') it.y = 10;
  else if (k === 'table') it.y = 0;
  else if (k === 'plat') it.y = Math.max(45, beamH(it) - info('kplat').top - 12.5);
  else if (k === 'post') it.y = 80;
  it.x = x;
  it.z = z;
  refresh();
  if (it.t === 'cage' || it.t === 'opmbar') {
    const m = mul(RY(it.r * D2R), T(0, 0, it.p.L / 2)).elements;
    const h = hole(x - m[12], z - m[14]);
    it.x = h.x;
    it.z = h.z;
  } else {
    const y = TYPES[it.t],
      p = y.post?.(it);
    if (p) {
      const q = v3(...p).applyMatrix4(RY(it.r * D2R)),
        h = hole(x + q.x, z + q.z);
      it.x = h.x - q.x;
      it.z = h.z - q.z;
    } else {
      const h = hole(x, z);
      it.x = h.x;
      it.z = h.z;
    }
  }
  refresh();
}
// a cage with two supports around a part dropped on the empty bench
function wrapCage(it, x, z) {
  const std = TX(it.t, 'at')(it)[0].split(':')[1];
  const c = mk('cage', { std, L: 150 }, { r: 90 });
  S.items.push(c);
  reindex();
  placeRoot(c, x, z);
  it.par = c.id;
  it.sk = 'eje';
  if (!S.items.includes(it)) S.items.push(it);
  reindex();
  it.s = 75;
  for (const s of [25, 125]) {
    const m = mk('pm', { std });
    S.items.push(m);
    reindex();
    m.par = c.id;
    m.sk = 'eje';
    refresh();
    m.s = snapPost(m, c, sockets(c)[0], s, 13);
    refresh();
  }
  const s = sockets(c)[0];
  it.s = fit(it, c, s, 75);
  refresh();
  return c;
}
// a part that needs another one brings it along
const hostFor = it => {
  const k = it.p;
  return {
    lens: ['plate', { std: '30mm' }],
    obj: ['focus', {}],
    laser: ['vclamp', {}],
    bscube: ['kplat', {}],
    xcube: ['kplat', {}],
    grating: ['kplat', {}],
    gmount: ['speccase', {}],
    carriage: ['rail', {}],
    collar: ['poste', {}],
    bsclamp: ['kplat', {}],
    cross: ['poste', {}],
    bar: ['cross', { d: k.d }],
    insert: ['cube', {}],
    objm: ['qma', { v: 'qma_m25' }],
    cam: ['qma', { v: 'bqa_cmount' }],
    enl: ['opm', { v: k.th }],
    nikkor: ['opm', { v: 'l39' }],
    nikold: ['opm', { v: 'l39' }],
    german: ['opm', { v: 'l39' }],
    qma: { qma: ['plateq', { std: '60mm' }], qml: ['plateq', { std: '50mm' }], bqa: ['plateb', {}] }[(k.v || '').slice(0, 3)],
    qm3: ['cube', {}],
  }[it.t];
};
function autoAdd(t, p, where, quiet) {
  const it = mk(t, p);
  S.items.push(it);
  reindex();
  let ok = false;
  let pl = places(it).filter(q => !q.swap || TYPES[t].swap);
  const low = TYPES[t].low;
  if (low && !where) {
    const free = pl.filter(q => !kids(q.h.id).some(k => k.t === t)); // first the posts without one
    if (free.length) pl = free;
  }
  let q = where && pl.find(q => q.h.id === where.h && q.s.k === where.k);
  if (!q && sel) {
    q = pl.find(q => q.h === sel && !q.swap) || pl.find(q => rootOf(q.h) === rootOf(sel) && !q.swap);
  }
  const rk = rootKind(it);
  if (!q && (!rk || it.t === 'src' || it.t === 'det')) q = pl.find(q => !q.swap && q.s.kind !== 'ptop') || pl.find(q => !q.swap) || null;
  if (!q && TYPES[t].swap && sel) q = pl.find(q => q.h === sel);
  if (q) {
    if (q.swap) removeItem(q.swap);
    attach(it, q.h, q.s, low ? q.s.lin[0] : undefined);
    if (q.s.lin && TYPES[t].post) it.s = fit(it, q.h, q.s, snapPost(it, q.h, q.s, it.s));
    ok = true;
  } else if (rk) {
    const { x, z } = freeSpot(it);
    it.r = ['cage', 'opmbar', 'rail'].includes(t) ? 90 : 0;
    placeRoot(it, x, z);
    if (t === 'cage' || t === 'opmbar') supports(it);
    ok = true;
  } else if (TX(t, 'at')(it)[0].startsWith('cage:')) {
    const c = freeSpot(it);
    wrapCage(it, c.x, c.z);
    ok = true;
  }
  if (!ok) {
    removeItem(it);
    const H = hostFor(it),
      hs = H && autoAdd(H[0], H[1], null, 1);
    if (hs) {
      sel = hs;
      const g = kids(hs.id).find(k => k.t === t);
      if (g) removeItem(g);
      refresh();
      const r = autoAdd(t, p, null, quiet);
      if (r) return r;
    }
    const n = needs(it);
    toast(L(`${TYPES[t].n} goes on ${n}. Add that part first.`, `${TYPES[t].n} va en ${n}. Poné esa pieza primero.`));
    update();
    return null;
  }
  if (TYPES[t].kid === 'lens') {
    const l = mk('lens');
    S.items.push(l);
    reindex();
    attach(l, it, sockets(it)[0]);
  }
  sel = it;
  if (quiet) {
    refresh();
    return it;
  }
  update();
  commit();
  panel();
  return it;
}
const KN = {
  lens: L('a lens plate', 'una placa de lente'),
  rms: L('an RMS thread', 'una rosca RMS'),
  l39: L('an L39 thread', 'una rosca L39'),
  m39: L('an M39×1 thread', 'una rosca M39×1'),
  m25: L('an M25 adapter', 'un adaptador M25'),
  cmount: L('a BQ42 to C-mount adapter', 'un adaptador BQ42 a C-mount'),
  t2: L('a QM42 to T2 adapter', 'un adaptador QM42 a T2'),
  qm42: L('a QM42 receptor', 'un receptor QM42'),
  qm42l: L('the QM42L receptor of the 50 mm plate', 'el receptor QM42L de la placa de 50 mm'),
  bq42: L('a BQ42 bayonet', 'una bayoneta BQ42'),
  qm39: L('the cover of the cage cube', 'la tapa del cubo de cage'),
  plat: L('the platform or the rotation stage', 'la plataforma o la platina'),
  cyl15: L('the V clamp', 'el V clamp'),
  pst: L('a post', 'un post'),
  pcor: L('the corner of the platform', 'la esquina de la plataforma'),
  hrod: L('a cross clamp for Ø6 rods', 'un cross clamp para barra de Ø6'),
  cartop: L('an XY carriage', 'un carro XY'),
  opm: L('an OPM32 rod', 'una barra OPM32'),
  rail: L('a 2020 rail', 'un riel 2020'),
  ptop: L('a post', 'un post'),
  gseat: L('the spectrometer case', 'el gabinete del espectrómetro'),
  foot: L('a 50 mm post mount', 'un montaje a post de 50 mm'),
};
const needs = it => {
  const a = TX(it.t, 'at')(it) || [];
  return a
    .map(
      k =>
        KN[k] ||
        (k.startsWith('hrod')
          ? L(`a cross clamp for Ø${k.slice(4)} rods`, `un cross clamp para barra de Ø${k.slice(4)}`)
          : k.startsWith('end')
            ? L('the end of a 30 mm cage', 'la punta de una cage de 30 mm')
            : k.startsWith('port')
              ? L('the output of a cube, a 90° mirror or an adapter plate', 'la salida de un cubo, un espejo 90° o una adaptadora')
              : k.startsWith('pair')
                ? L('a bridge', 'un puente')
                : L('a cage', 'una cage')),
    )
    .slice(0, 2)
    .join(L(' or ', ' o '));
};
function supports(c) {
  const s = sockets(c)[0];
  if (c.t === 'opmbar') return;
  for (const q of [Math.max(12, c.p.L * 0.15), Math.min(c.p.L - 12, c.p.L * 0.85)]) {
    const m = mk('pm', { std: c.p.std });
    S.items.push(m);
    reindex();
    m.par = c.id;
    m.sk = 'eje';
    refresh();
    m.s = fit(m, c, s, snapPost(m, c, s, q, 14));
    refresh();
  }
}
function freeSpot(it) {
  const pts = S.items.map(i => world(i).elements),
    occ = pts.map(e => [e[12], e[14]]);
  for (const i of S.items)
    if (i.p.L && !i.par) {
      const m = mul(world(i), T(0, 0, i.p.L)).elements,
        a = world(i).elements;
      for (let k = 0; k <= 1; k += 0.1) occ.push([a[12] + (m[12] - a[12]) * k, a[14] + (m[14] - a[14]) * k]);
    }
  let b = { x: 0, z: 0, s: -1 };
  for (let z = -S.board.d / 2 + 75; z <= S.board.d / 2 - 70; z += 25)
    for (let x = -S.board.w / 2 + 100; x <= S.board.w / 2 - 90; x += 25) {
      const L = it.p.L ? it.p.L / 2 : 0;
      const d = Math.min(200, ...occ.flatMap(o => [-1, 0, 1].map(k => Math.hypot(o[0] - x - k * L, o[1] - z))));
      const s = d - Math.abs(x) * 0.04 - Math.abs(z) * 0.02;
      if (s > b.s) b = { x, z, s };
    }
  return b;
}
