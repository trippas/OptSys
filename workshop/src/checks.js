// ---- checks: posts, holes, supports, collisions ------------------------------------------------
function check() {
  const P = [];
  refresh();
  for (const p of posts()) {
    if (!p.sp)
      P.push({
        t:
          `${itemName(p.it)}: ` +
          L(
            `no post with its holder fits in ${fmt(p.p.y - p.b)} mm of height.`,
            `a ${fmt(p.p.y - p.b)} mm de alto no entra ningún post con portapost.`,
          ),
        ids: [p.it.id],
      });
    else if (!p.hole)
      P.push({
        t: `${itemName(p.it)}: ` + L('its post is not over a hole.', 'el post no cae en un agujero.'),
        ids: [],
        fix: p.it.id,
        slot: !p.it.par && !p.it.base && ['head', 'plat'].includes(rootKind(p.it)),
      });
  }
  for (const it of S.items) {
    const y = TYPES[it.t].floor && it.par ? world(it).elements[13] : 0;
    if (Math.abs(y) > 0.05)
      P.push({
        t: `${itemName(it)}: ` + (y > 0 ? L(`it is ${fmt(y)} mm over the table.`, `queda a ${fmt(y)} mm de la mesa.`) : L(`it is ${fmt(-y)} mm into the table.`, `se mete ${fmt(-y)} mm en la mesa.`)),
        ids: [],
        down: it.id,
      });
  }
  for (const it of S.items) {
    if (it.par) continue;
    const y = TYPES[it.t];
    if (['cage', 'opmbar', 'cube', 'mirror'].includes(it.t)) {
      const all = [it];
      for (let i = 0; i < all.length; i++) all.push(...kids(all[i].id));
      if (!all.some(k => postOf(k) || TYPES[k.t].floor))
        P.push(
          it.t === 'cage' || all.some(k => k.t === 'cage')
            ? {
                t: `${itemName(it)}: ` + L('it has no support. Add a post mount.', 'no tiene apoyo. Agregale un montaje a post.'),
                ids: [],
                sup: it.id,
              }
            : {
                t: `${itemName(it)}: ${it.t === 'opmbar' ? L('it has no support. Add an OPM32 mount with a post.', 'no tiene apoyo. Ponele una montura OPM32 con post.') : L('it has no support. Connect a cage with a post mount.', 'no tiene apoyo. Conectale una cage con montaje a post.')}`,
                ids: [],
                go: it.id,
              },
        );
    }
  }
  for (const it of S.items) {
    const spec = it.t === 'lens' ? lensSpec(it.p, lensD(it)) : TYPES[it.t].spec?.(it);
    if (spec?.bad)
      P.push({
        t:
          `${itemName(it)}: ` +
          L('that curve does not exist at this diameter. Use a longer focal.', 'con ese diámetro la curva no existe. Subí la focal.'),
        ids: [it.id],
      });
  }
  if (opts.chk) {
    const B = blockers(),
      n = B.length,
      seen = new Set(),
      m = new M4();
    for (const b of B) {
      b.box = new THREE.Box3().setFromBufferAttribute(b.geo.attributes.position).applyMatrix4(b.m);
    }
    const rel = (a, b) => {
      if (a.it === b.it) return true;
      const pa = a.it.par,
        pb = b.it.par;
      if (pa === b.it.id || pb === a.it.id) return true;
      const ga = S.map.get(pa),
        gb = S.map.get(pb);
      // the rods go through what they carry, but not through a camera
      if (a.rod && !b.optic && (isDesc(b.it, a.it) || b.it.t === 'adapter' || b.it.t === 'bridge')) return true;
      if (b.rod && !a.optic && (isDesc(a.it, b.it) || a.it.t === 'adapter' || a.it.t === 'bridge')) return true;
      if (a.rod && b.rod) return isDesc(a.it, b.it) || isDesc(b.it, a.it);
      if ((a.post && !a.rod && b.it.sk === 'post') || (b.post && a.it.sk === 'post')) return true;
      return false;
    };
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const a = B[i],
          b = B[j];
        if (rel(a, b)) continue;
        const k = a.it.id < b.it.id ? a.it.id + b.it.id : b.it.id + a.it.id;
        if (seen.has(k)) continue;
        const x = Math.min(a.box.max.x, b.box.max.x) - Math.max(a.box.min.x, b.box.min.x),
          y = Math.min(a.box.max.y, b.box.max.y) - Math.max(a.box.min.y, b.box.min.y),
          z = Math.min(a.box.max.z, b.box.max.z) - Math.max(a.box.min.z, b.box.min.z);
        if (x < 0.25 || y < 0.25 || z < 0.25) continue;
        m.copy(a.inv).multiply(b.m);
        if ((bvh(b.geo), bvh(a.geo).intersectsGeometry(b.geo, m))) {
          seen.add(k);
          P.push({
            t: L(`${itemName(a.it)} collides with ${itemName(b.it)}.`, `Choque: ${itemName(a.it)} con ${itemName(b.it)}.`),
            ids: [a.it.id, b.it.id],
          });
        }
      }
  }
  const ch = JSON.stringify(P.map(p => p.ids)) !== JSON.stringify(lastProb.map(p => p.ids));
  lastProb = P;
  if (ch) build();
  showProb();
}

// ---- bill of materials -----------------------------------------
const BOM = {
  print: L('Printed parts', 'Piezas impresas'),
  hw: L('Fasteners and hardware', 'Tornillería y hardware'),
  optics: L('Optics and glass', 'Óptica y vidrio'),
  bars: L('Rods, posts and profiles', 'Barras, posts y perfiles'),
};
function bom() {
  const g = Object.fromEntries(Object.keys(BOM).map(k => [k, new Map()])),
    add = (k, n, c = 1) => g[k].set(n, (g[k].get(n) || 0) + c);
  refresh();
  const RING = L('Retaining ring for ', 'Aro de retención para ');
  for (const it of S.items) {
    const y = TYPES[it.t],
      r = pieces(it);
    if (it.t === 'rail')
      add('print', L('Rail rack, 110.6 mm', 'Cremallera del riel, 110,6 mm'), r.o.filter(p => p.grp === 'rack' && p.printed).length);
    else if (y.parts) {
      add('print', itemName(it));
      if (r.o.some(p => p.grp === 'ring')) add('print', RING + (it.t === 'opm' ? 'OPM32' : STD[it.p.std].n));
    }
    for (const p of r.o) if (p.name && !y.virt) add(p.optic ? 'optics' : p.knob ? 'print' : 'hw', p.name);
    for (const [n, c] of y.bom?.(it) || []) add('bars', n, c);
  }
  const cap = (d, l) => hwName({ k: 'cap', d, l });
  for (const p of posts())
    if (p.sp) {
      add('bars', `Post Ø10 × ${p.sp.L}`);
      add('bars', L('Post holder', 'Portapost') + ` Ø25 × ${p.sp.hh}`);
      add('hw', L('M6 × 12 stud', 'Espárrago M6 × 12'));
      for (const h of postScrew(p.sp.hh)) if (h.name) add(h.knob ? 'print' : 'hw', h.name);
      if (p.it.base && !p.it.par) {
        add('bars', L('Slotted base 58 × 70 × 10', 'Base con ranura 58 × 70 × 10'));
        add('hw', cap(6, 16));
      }
      if (S.collar) {
        add('print', TYPES.collar.n + ' Ø10');
        for (const h of CAT.collar.hw) add('hw', hwName(h));
      }
    }
  return g;
}

// ---- undo and saving ------------------------------------------
const snap = () =>
  JSON.stringify({
    v: 1,
    board: S.board,
    collars: S.collar,
    ...(JSON.stringify(S.rays) === JSON.stringify(RAYS0) ? {} : { rays: S.rays }),
    ...(S.guide ? { guide: S.guide } : {}),
    items: S.items.map(({ _dep, ...i }) => i),
  });
let undo = [],
  redo = [],
  cur = '';
function restore(j) {
  const o = typeof j === 'string' ? JSON.parse(j) : j;
  // setups saved when the 70 mm bayonet plate was a variant of `plateq`
  for (const i of o?.items || []) if (i.t === 'plateq' && i.p?.std === '70bq') Object.assign(i, { t: 'plateb', p: { std: '70mm' } });
  if (!o || !Array.isArray(o.items) || !o.items.every(i => TYPES[i.t] && !TYPES[i.t].hidden && typeof i.id === 'string'))
    throw Error('format');
  const bd = JSON.stringify(S.board);
  S.board = { w: +o.board?.w || 600, d: +o.board?.d || 450 };
  S.collar = o.collars === true; // older setups have `collar`, on without asking: ignored
  S.rays = rayOpts(o.rays);
  S.guide = guideFrom(o.guide);
  S.items = o.items.map(i => {
    const y = TYPES[i.t],
      p = { ...y.d, ...i.p },
      k = varKey(i.t);
    if (k && !y.v[k].some(v => v[0] === p[k])) p[k] = y.d[k]; // a variant that no longer exists
    return { ...i, p };
  });
  seq = Math.max(1, ...S.items.map(i => +i.id.slice(1) + 1 || 1));
  reindex();
  S.items = S.items.filter(i => !i.par || S.map.has(i.par));
  reindex();
  tidyGroups();
  sel = (sel && S.map.get(sel.id)) || null;
  if (!sel) {
    const u = units(picked());
    many = u.length > 1 ? u.map(i => i.id) : [];
    if (u.length === 1) sel = u[0];
  }
  if (bd !== JSON.stringify(S.board) || !gBoard.children.length) board();
  lastProb = [];
  guideDraw();
  update();
  panel();
  rayPanel();
}
function commit() {
  tidyGroups();
  const s = snap();
  if (s === cur) return;
  undo.push(cur);
  if (undo.length > 120) undo.shift();
  redo = [];
  cur = s;
  try {
    localStorage.setItem('optsys-workshop', s);
  } catch {}
  btns();
}
const step = (a, b) => {
  if (!a.length) return;
  b.push(cur);
  cur = a.pop();
  restore(cur);
  try {
    localStorage.setItem('optsys-workshop', cur);
  } catch {}
  btns();
};
const btns = () => {
  $('#undo').disabled = !undo.length || (undo.length === 1 && !undo[0]);
  $('#redo').disabled = !redo.length;
};
const load0 = j => {
  many = [];
  restore(j);
  sel = null;
  cur = snap();
  undo = [];
  redo = [];
  btns();
  panel();
};
