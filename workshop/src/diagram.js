// ---- diagrams: from the bench to ../diagram/ and back ------------------------------------
// A diagram is the bench seen from above: its x and y are X and Z here, and an angle `a` there is a
// turn r = a + 90 here. S.guide is one drawn over the bench, to assemble parts on it.
const DIA_IN = 'optsys-diagram-in', // what each page leaves for the other
  WS_IN = 'optsys-workshop-in';

// ---- the optics of a part, as elements of a diagram: [{ ...element, h: height, it }]
function opticsOf(it, wl = 550) {
  const y = TYPES[it.t],
    W = world(it),
    E = y.opt?.(it) || [],
    lens = E.some(e => e.kind === 'thin' || e.kind === 'thick'),
    o = [];
  for (const e of E) {
    const m = mul(W, e.m || T(e.x || 0, e.y || 0, e.kind === 'thick' ? 0 : e.z || 0), e.m && e.z ? T(0, 0, e.z) : new M4()),
      ax = k => v3(+(k === 0), +(k === 1), +(k === 2)).transformDirection(m),
      Z = ax(2),
      X = ax(0),
      flat = Math.hypot(Z.x, Z.z);
    if (flat < 0.7) continue; // it looks up or down
    const lying = Math.abs(X.y) > 0.7, // turned a quarter about its axis: its height is across the beam
      wide = (hw, hh) => 2 * (lying ? hh : hw),
      put = (t, p, z = 0) => {
        const c = v3(0, 0, z).applyMatrix4(m);
        o.push({ t, x: Diagram.tidy(c.x), y: Diagram.tidy(c.z), a: Diagram.tidy(Diagram.angOf([Z.x, Z.z])), ...p, h: c.y, it });
      };
    if (e.kind === 'src') {
      const col = e.mode === 'col',
        p = { mode: col ? 'col' : 'pt', wl: e.wl, fw: e.fw, bd: e.d, ang: e.ang, pts: [lying ? '3v' : '3h', '5'].includes(e.pts) ? 3 : 1, [col ? 'fa' : 'oh']: col ? e.size : 2 * e.size };
      const O = v3(0, 0, 0).applyMatrix4(m),
        aim = e.aim && firstLens(O, Z, elements());
      if (aim) {
        const r = aim.X.length();
        if (col) p.bd = 2 * r;
        else p.ang = Math.atan(r / aim.C.distanceTo(O)) / D2R;
      }
      put('src', p);
    } else if (e.kind === 'thin') {
      const [zi, zo, , r] = e.pp?.front || [0, 0, 0, e.r];
      put('lens', REAL[it.t] ? { m: `${it.t}-${it.p.m}`, N: it.p['N' + it.p.m] } : { f: e.f, d: 2 * r, hh: zi - zo }, (zi + zo) / 2);
    } else if (e.kind === 'thick') {
      // its principal planes, for rays near the axis
      // a plain lens keeps its shape there; a concave one, by its negative focal length. Each lens of a condenser is a plano-convex one
      const { R1, R2, s1, s2, ed } = e.L,
        k = e.k && !e.L.bad ? e.k : ['cond', 'latico'].includes(it.t) && !e.L.bad ? 'pc' : it.t === 'lens' && !e.L.bad ? { pc: 'pc', pv: 'pc', bc: 'bc', bv: 'bc' }[it.p.shape] : '',
        n = nBK7(k ? 587.6 : wl),
        p1 = R1 ? (n - 1) / R1 : 0,
        p2 = R2 ? (n - 1) / R2 : 0,
        t = ed + s1 + s2,
        P = p1 + p2 - (p1 * p2 * t) / n,
        H = -s1 + (t * p2) / (P * n),
        H1 = ed + s2 - (t * p1) / (P * n);
      put('lens', { k, f: 1 / P, d: e.d || 2 * e.r, hh: H1 - H }, (H + H1) / 2);
    } else if (e.sph) put('mirror', { d: 2 * e.r, k: 'sph', f: e.sph / 2 });
    else if (e.kind === 'mirror') put('mirror', { d: wide(e.hw, e.round ? e.hw : e.hh) });
    else if (it.t === 'xcube') {
      // one element, with the axis of the part and not of its coatings
      if (e !== E[0]) continue;
      m.copy(W);
      const z = v3(0, 0, 1).transformDirection(W);
      put('xcube', { d: it.p.a, lo: it.p.lo, hi: it.p.hi, a: Diagram.tidy(Diagram.angOf([z.x, z.z])) });
    } else if (e.kind === 'split') {
      const cube = it.t === 'bscube',
        d = cube ? it.p.a : wide(e.hw, e.round ? e.hw : e.hh);
      put('split', { cube, d, R: e.R * 100 });
    } else if (e.kind === 'grating') put('grating', { d: wide(e.hw, e.hh), G: e.G, M: e.M, refl: !!e.refl });
    else if (e.kind === 'filter') {
      const { kind, cut, lo, hi, mirrors } = e.q;
      put('filter', { d: wide(e.hw, e.hh), T: e.t * 100, kind, cut, lo, hi, mirrors: mirrors && Math.abs(Z.y) < 0.05 }); // tilted back, what it reflects leaves the plane
    }
    else if (e.kind === 'screen') put('screen', { d: wide(e.hw, e.hh), thru: !!e.two });
    else if (e.kind === 'stop' && !lens) put('stop', { w: e.hw ? wide(Math.min(e.hw, e.r), Math.min(e.hh, e.r)) : 2 * e.r, d: 2 * (e.R || e.r + 5) }); // the frame of a lens is not drawn
  }
  // the lenses with a name of their own, and the cameras, keep it
  const k = varKey(it.t),
    v = k && y.v[k].find(q => q[0] === it.p[k])?.[1],
    n =
      { obj: L('Objective ', 'Objetivo ') + v, enl: y.n, objm: y.n, latico: 'Latico ' + it.p[k] }[it.t] ||
      (y.screen && !['det', 'screenh'].includes(it.t) ? y.n : '');
  if (n && o.length === 1) o[0].n = n;
  return o;
}
function toDiagram() {
  refresh();
  const wl = S.items.flatMap(i => (TYPES[i.t].opt?.(i) || []).filter(e => e.kind === 'src').map(e => e.wl))[0],
    o = S.items.flatMap(i => opticsOf(i, wl > 1 ? wl : 550)),
    H = (o.some(e => e.t === 'src') ? o.filter(e => e.t === 'src') : o).map(e => e.h).sort((a, b) => a - b),
    d = Diagram.clean({
      name: S.name || '',
      bench: S.board,
      h: H[H.length >> 1],
      items: o.map(({ it, h, ...e }, i) => ({ ...e, id: 'e' + (i + 1) })),
    }),
    goes = new Set(Diagram.trees(d).flatMap(all => all.filter(n => n.kids.length).map(n => n.id)));
  // a virtual screen lets the light through: it only matters when there is something behind
  for (const i of d.items) if (i.thru && !goes.has(i.id)) i.thru = false;
  return Diagram.inOrder(d);
}
$('#diaB').onclick = () => {
  let d = toDiagram();
  if (!d.items.length) {
    if (!S.guide) return toast(L('There are no sources, lenses or mirrors on the bench.', 'No hay fuentes, lentes ni espejos en la mesa.'));
    d = S.guide;
  }
  try {
    localStorage.setItem(DIA_IN, JSON.stringify(d));
  } catch {
    return toast(L('This browser does not allow saving: the setup cannot go to the diagram.', 'Este navegador no deja guardar: el montaje no puede pasar al diagrama.'));
  }
  location.href = '../diagram/';
};

// ---- the guide -------------------------------------------------------------------------
const guideFrom = g => {
  try {
    return g ? Diagram.clean(g) : null;
  } catch {
    return null;
  }
};
const nameTag = s => {
  const k = 'tag' + s;
  if (MATS[k]) return MATS[k];
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    f = '600 44px Barlow, system-ui, sans-serif';
  g.font = f;
  c.width = Math.ceil(g.measureText(s).width) + 28;
  c.height = 60;
  g.fillStyle = '#0f7683';
  g.beginPath();
  g.roundRect(0, 0, c.width, 60, 14);
  g.fill();
  g.font = f;
  g.fillStyle = '#ffffff';
  g.textBaseline = 'middle';
  g.fillText(s, 14, 32);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (MATS[k] = Object.assign(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false }), { ratio: c.width / 60 }));
};
function guideDraw() {
  for (const m of gGuide.children) if (m.isMesh) m.geometry.dispose();
  gGuide.clear();
  $('#guideB').hidden = !S.guide;
  draw();
  if (!S.guide || !opts.guide) return;
  const d = S.guide,
    h = d.h,
    axis = [],
    marks = [],
    line = (o, a, b, y = h) => o.push(a[0], y, a[1], b[0], y, b[1]);
  for (const all of Diagram.trees(d)) for (const n of all) if (n.o) [n.o, ...(n.v || [n.p])].forEach((p, i, l) => i && line(axis, l[i - 1], p)); // also inside a prism
  for (const it of d.items) {
    if (it.t === 'text') continue;
    const u = Diagram.dir(it.a + 90),
      n = Diagram.dir(it.a),
      c = [it.x, it.y],
      r = it.t === 'src' ? 5 : Diagram.half(it),
      go = (p, k, q, j = 0) => [p[0] + k[0] * q + n[0] * j, p[1] + k[1] * q + n[1] * j];
    const P = Diagram.corners(it),
      C = Diagram.section(it);
    if (C) C.forEach((p, i) => i && line(marks, C[i - 1], p)); // its curve
    else if (P) P.forEach((p, i) => line(marks, p, P[(i + 1) % P.length])); // its outline
    else line(marks, go(c, u, r), go(c, u, -r));
    if (it.t === 'fiber') {
      // its other end, and the light that leaves
      const q = [it.x2, it.y2],
        d = Diagram.dir(it.a2),
        w = Diagram.dir(it.a2 + 90);
      line(marks, [q[0] + w[0] * r, q[1] + w[1] * r], [q[0] - w[0] * r, q[1] - w[1] * r]);
      line(marks, q, [q[0] + d[0] * 14, q[1] + d[1] * 14]);
    }
    marks.push(...[-1, 1].flatMap(s => [it.x, h + s * r, it.y, it.x, h, it.y])); // up and down, as wide as it is
    if (it.t === 'src') line(marks, c, go(c, n, 14));
    // its place on the bench
    for (const k of [u, n]) line(marks, go(c, k, 6), go(c, k, -6), 0.4);
    const s = new THREE.Sprite(nameTag(Diagram.nameOf(d, it)));
    s.scale.set(9 * s.material.ratio, 9, 1);
    s.position.set(it.x, h + r + 11, it.y);
    s.renderOrder = 8;
    s.raycast = () => {};
    gGuide.add(s);
  }
  for (const [k, p, o] of [
    ['ga', axis, { linewidth: 1.6, dashed: true, dashSize: 8, gapSize: 4 }],
    ['gm', marks, { linewidth: 2.4 }],
  ]) {
    if (!p.length) continue;
    if (!LM[k]) {
      LM[k] = new LIB.LineMaterial({ color: '#12a5b5', transparent: true, opacity: 0.95, depthTest: false, toneMapped: false, ...o });
      const r = cv.parentElement.getBoundingClientRect();
      LM[k].resolution.set(r.width, r.height);
    }
    const g = new LIB.LineSegmentsGeometry();
    g.setPositions(p);
    const l = new LIB.LineSegments2(g, LM[k]);
    l.computeLineDistances();
    l.raycast = () => {};
    l.frustumCulled = false;
    l.renderOrder = 7;
    gGuide.add(l);
  }
}
// The element of the guide nearest to the optics of a part, or of what it carries: { e, g, dx, dz, dy, da }
function guideNear(it) {
  if (!S.guide) return null;
  let b = null;
  for (const e of S.items.filter(i => isDesc(i, it)).flatMap(i => opticsOf(i)))
    for (const g of S.guide.items) {
      if (g.t !== e.t) continue;
      const dx = g.x - e.x,
        dz = g.y - e.y,
        d = Math.hypot(dx, dz),
        // the two sides of these are the same
        a = Diagram.norm180(g.a - e.a),
        da = (['lens', 'stop', 'filter', 'split', 'xcube'].includes(e.t) && !(e.m && g.m) && !(e.k && g.k)) || e.thru ? Diagram.norm180(2 * a) / 2 : a;
      if (!b || d < b.d) b = { e, g, d, dx, dz, dy: S.guide.h - e.h, da };
    }
  return b;
}
const guidePanel = it => {
  const n = guideNear(it);
  if (!n) return '';
  const near = n.d < 0.005 && Math.abs(n.dy) < 0.005 && Math.abs(n.da) < 0.005,
    name = `<b>${esc(Diagram.nameOf(S.guide, n.g))}</b>`;
  return (
    `<h3>{{Guide|Guía}}</h3><p class="nt">${near ? `{{On|En}} ${name}.` : `${name}: ${L('at', 'a')} ${fmt(n.d, 2)} mm${Math.abs(n.dy) > 0.005 ? `, ${fmt(Math.abs(n.dy), 2)} mm ${n.dy > 0 ? L('above', 'más arriba') : L('below', 'más abajo')}` : ''}${Math.abs(n.da) > 0.005 ? `, ${fmt(n.da, 2)}°` : ''}.`}</p>` +
    (near ? '' : '<button data-a="guide" class="wide">{{Take to the guide|Llevar a la guía}}</button>')
  );
};
// On rods the part slides; anything else takes its assembly along, turned and at the height of the guide.
function moveToGuide(it) {
  let m = it;
  for (; m.par; m = S.map.get(m.par)) {
    const s = sockOf(m);
    if (s?.lin && !s.ax) break;
  }
  if (m.par) {
    const n = guideNear(it),
      h = S.map.get(m.par),
      s = sockOf(m),
      u = v3(0, 0, 1).transformDirection(mul(world(h), s.m));
    m.s = fit(m, h, s, m.s + n.dx * u.x + n.dz * u.z);
  } else {
    m.r = turned(m.r, guideNear(it).da);
    refresh();
    const n = guideNear(it);
    m.x = Diagram.tidy(m.x + n.dx);
    m.z = Diagram.tidy(m.z + n.dz);
    if (!['table', 'rail'].includes(rootKind(m))) m.y = Diagram.tidy(m.y + n.dy);
  }
  refresh();
  return guideNear(it);
}
function toGuide() {
  if (!sel) return;
  const n = moveToGuide(sel);
  if (n.d > 0.01)
    toast(L(`It stays ${fmt(n.d, 2)} mm from it: on the rods it only slides.`, `Queda a ${fmt(n.d, 2)} mm: en las varillas solo corre por ellas.`));
  update();
  commit();
  panel();
}

// ---- a diagram made with parts, each on its own post ----------------------------------------
const BENCHES = [
  [300, 300],
  [450, 300],
  [600, 450],
  [900, 600],
  [1200, 600],
];
// On a bench where it fits: moved whole steps of the holes, only if it has to
function onBench(d) {
  const x = d.items.flatMap(i => (i.t === 'fiber' ? [i.x, i.x2] : i.x)),
    y = d.items.flatMap(i => (i.t === 'fiber' ? [i.y, i.y2] : i.y)),
    b = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)],
    M = 40, // for the bases
    inside = (w, h, dx, dy) => b[0] + dx > -w / 2 + M && b[1] + dx < w / 2 - M && b[2] + dy > -h / 2 + M && b[3] + dy < h / 2 - M;
  if (inside(d.bench.w, d.bench.d, 0, 0)) return d;
  const dx = -Math.round((b[0] + b[1]) / 50) * 25,
    dy = -Math.round((b[2] + b[3]) / 50) * 25,
    [w, h] = [[d.bench.w, d.bench.d], ...BENCHES].find(([w, h]) => inside(w, h, dx, dy)) || BENCHES.at(-1);
  return { ...d, bench: { w, d: h }, items: d.items.map(i => Diagram.shift(i, dx, dy)) };
}
// what has no part here, and stays in the guide
const HOLDER = [' The slot filter holder takes one, printed for its thickness.', ' Entra en el porta-filtro de ranura, impreso con su espesor.'],
  stays = (en, es, more = ['', '']) => [`${en} has no part here: it stays in the guide.${more[0]}`, `${es} no tiene una pieza acá: queda en la guía.${more[1]}`],
  NO_PART = {
    prism: stays('a prism', 'un prisma'),
    diff: stays('a diffuser', 'un difusor', HOLDER),
    mla: stays('a microlens array', 'una matriz de microlentes'),
    rod: stays('a mixing rod', 'una barra homogeneizadora'),
    fiber: stays('an optical fibre', 'una fibra óptica'),
    pol: stays('a polarizer', 'un polarizador', HOLDER),
    wave: stays('a waveplate', 'una lámina de onda', HOLDER),
  };
// returns what could not be made as it is in the diagram: [text]
function toParts(d) {
  const said = [],
    clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  d = onBench(d);
  sel = null;
  many = [];
  S.items = [];
  S.board = { ...d.bench };
  seq = 1;
  const put = (t, p, h, sk, o = {}) => {
    const it = mk(t, p, { _had: 1, ...o });
    if (h) Object.assign(it, { par: h.id, sk });
    S.items.push(it);
    reindex();
    return it;
  };
  const stands = []; // its posts
  for (const g of d.items) {
    if (g.t === 'text') continue;
    const no = (en, es) => said.push(`${Diagram.nameOf(d, g)}: ${L(en, es)}`),
      r = g.a + 90,
      at = { x: g.x, y: d.h, z: g.y },
      post = () => put('poste', {}, null, null, { ...at, y: d.h - 25 }),
      on = (t, p, o) => put(t, p, post(), 'punta', o);
    let it;
    const pts = g.pts === 3 ? '3h' : '1';
    if (g.pol) no('without its polarization: the workshop does not follow it.', 'sin su polarización: el taller no la sigue.');
    if (g.fw && g.mode === 'pt') it = on('opm', { v: 'led', ...lightParams(g), ang: clamp(g.ang, 1, 40), pts, oh: g.oh, post: false }, { r });
    else if (g.t === 'src') it = put('src', { mode: g.mode, ...lightParams(g), bd: clamp(g.bd, 0.5, 60), ang: clamp(g.ang, 0.5, 40), pts, oh: g.oh, fa: g.fa }, null, null, { ...at, r });
    else if (g.m && !/^(nikkor|nikold|german)-/.test(g.m)) {
      no('a lens of a microscope has no part here: it stays in the guide.', 'una lente de microscopio no tiene una pieza acá: queda en la guía.');
      continue;
    } else if (g.m) {
      // the real lens, on an L39 mount; the Ysaron brings its board and its posts
      const [t, m] = g.m.split('-'),
        p = { m, ['N' + m]: g.N };
      it = m === 'ysaron' ? put(t, p, null, null, { ...at, r }) : put(t, p, on('opm', { v: 'l39', post: false }, { r }), 'seat');
    } else if (g.t === 'lens' && g.cyl) {
      no('a cylindrical lens has no part here: it stays in the guide.', 'una lente cilíndrica no tiene una pieza acá: queda en la guía.');
      continue;
    } else if (g.t === 'lens' && (g.k === 'co' || (g.k === 'pc' && g.f > 0 && g.d > 101)) && Diagram.simple(g)) {
      // the frame of the condensers of enlargers, with the same curves
      const pair = g.k === 'co',
        S = Diagram.simple(g),
        p = { m: 'own', set: pair ? '2' : '1', D: clamp(g.d, 50, 200), f: Math.round(clamp(Math.abs(S.glass[pair ? 1 : 0][0]) / (GN - 1), 50, 600)) };
      it = put('cond', p, null, null, { ...at, r });
      if (p.D !== g.d) no(`Ø${fmt(p.D)} instead of Ø${fmt(g.d)}.`, `Ø${fmt(p.D)} en lugar de Ø${fmt(g.d)}.`);
    } else if (g.t === 'lens') {
      const D = s => info(`plate_${s}_thread`).lens_d,
        std = ['30mm', '50mm', '60mm', '70mm', '100mm'].find(s => D(s) >= g.d - 1) || '100mm',
        plate = on('plate', { std, post: false }, { r }),
        glass = Diagram.simple(g),
        // the focal length that gives the same curve there
        p = { shape: (g.k ? g.k === 'bc' : Math.abs(g.f) < 30) ? 'b' : 'p', f: Math.abs(g.f), model: 'ideal' };
      p.shape += g.f > 0 ? 'c' : 'v';
      if (glass && ['pc', 'bc'].includes(g.k)) {
        const q = { ...p, f: +(Math.abs(glass.glass[0][0]) / (GN - 1) / (g.k === 'bc' ? 2 : 1)).toFixed(2), model: 'real' };
        const s = lensSpec(q, D(std));
        if (!s.bad && s.ed + s.s1 + s.s2 > 0.5) Object.assign(p, q); // a wide concave one has nothing left in its middle there
      }
      it = put('lens', p, plate, 'seat');
      if (Math.abs(D(std) - g.d) > 1) no(`Ø${fmt(D(std))} instead of Ø${fmt(g.d)}, the lens of its plate.`, `Ø${fmt(D(std))} en lugar de Ø${fmt(g.d)}, la lente de su placa.`);
      if (g.k && p.model === 'ideal') {
        const s = SHAPES[shapeOf(g.k, g.f)].toLowerCase();
        no(`an ideal lens instead of the real one (${s}).`, `una lente ideal en lugar de la real (${s}).`);
      } else if (!g.k && Math.abs(g.hh) > 0.05) no('a thin lens between its two principal planes.', 'una lente delgada, en el medio de sus dos planos principales.');
    } else if (NO_PART[g.t]) {
      no(...NO_PART[g.t]);
      continue;
    } else if (g.t === 'mirror' && g.k === 'sph' && g.f >= TYPES.lampmir.P[0].r[0] / 2 && g.f <= 100 && Math.abs(g.d - 2 * info('lampmir').free) <= 3) {
      it = on('lampmir', { R: 2 * g.f, post: false }, { r: r + 180 }); // it looks to the back of its plate
    } else if (g.t === 'mirror' && g.k) {
      no('a curved mirror has no part here: it stays in the guide.', 'un espejo curvo no tiene una pieza acá: queda en la guía.');
      continue;
    } else if (g.t === 'mirror') {
      it = on('kmirror', { v: 'flat' }, { r });
      if (Math.abs(g.d - 28) > 1) no(`mirror of 28 × 28 instead of ${fmt(g.d)}.`, `espejo de 28 × 28 en lugar de ${fmt(g.d)}.`);
    } else if (g.t === 'split') {
      if (g.kind === 'pol') no('a 50:50 cube: the workshop does not follow the polarization.', 'un cubo 50:50: el taller no sigue la polarización.');
      else if (g.kind !== 'part') {
        no('it has no part here. A dichroic filter that follows what it reflects does the same, in its holder.', 'no tiene una pieza acá. Un filtro dicroico que sigue la luz que refleja hace lo mismo, en su porta-filtro.');
        continue;
      }
      const a = clamp(g.cube ? g.d : g.d * Math.SQRT1_2, 10, 50);
      it = put('bscube', { a, R: g.kind === 'pol' ? 50 : g.R, ang: 45 }, on('kplat', {}, { r: r - 45 }), 'tapa');
      if (!g.cube) no('a cube instead of a plate.', 'un cubo en lugar de una lámina.');
    } else if (g.t === 'xcube') {
      const a = clamp(g.d, 10, 60);
      it = put('xcube', { a, h: a, lo: g.lo, hi: g.hi }, on('kplat', {}, { r }), 'tapa');
      if (a !== g.d) no(`a prism of ${fmt(a)} mm.`, `un prisma de ${fmt(a)} mm.`);
    } else if (g.t === 'grating') {
      const a = clamp(g.d, 5, 50);
      it = put('grating', { v: g.refl ? 'r' : 't', G: g.G, a, M: g.M }, on('kplat', {}, { r: r - 45 }), 'tapa', { r: 45 });
      if (a !== g.d) no(`grating of ${fmt(a)} mm.`, `red de ${fmt(a)} mm.`);
    } else if (g.t === 'stop') {
      if (g.w <= 1) it = on('slit', { std: '30mm', w: g.w, post: false }, { r });
      else {
        it = on('iris', { d: clamp(g.w, 1.5, 18), post: false }, { r });
        if (it.p.d !== g.w) no(`the iris opens from 1.5 to 18 mm, not ${fmt(g.w)}.`, `el iris abre de 1,5 a 18 mm, no ${fmt(g.w)}.`);
      }
    } else if (g.t === 'filter') {
      // the holder whose filter is as wide, or nearly
      const W = s => info('filter_' + s).w,
        std = ['30mm', '50mm', '60mm', '70mm', '100mm'].find(s => W(s) >= g.d - 3) || '100mm';
      it = on('filter', { std, ang: g.T, kind: g.kind, cut: g.cut, lo: g.lo, hi: g.hi, mirrors: g.mirrors }, { r });
      if (Math.abs(W(std) - g.d) > 3) no(`filter ${fmt(W(std))} wide instead of ${fmt(g.d)}.`, `filtro de ${fmt(W(std))} de ancho en lugar de ${fmt(g.d)}.`);
    }
    else if (g.d >= 50 && !g.thru) {
      const w = [50, 75, 100].find(w => w >= g.d - 1) || 100;
      it = on('screenh', { w }, { r });
    } else it = put('det', { fmt: 'sq', w: clamp(g.d, 5, 120) }, null, null, { ...at, r });
    // its optics to the exact place, whatever the mount
    const root = rootOf(it);
    refresh();
    const E = opticsOf(it),
      mean = k => E.reduce((a, e) => a + e[k], 0) / E.length, // of the two lenses of a condenser
      e = { x: mean('x'), y: mean('y'), h: mean('h') };
    root.x += g.x - e.x;
    root.z += g.y - e.y;
    root.y += d.h - e.h;
    refresh();
    if (root.t === 'poste') stands.push(root);
  }
  // Posts over a hole, or on a slotted base that reaches one: it cannot from the middle of four holes.
  // If one does not, the whole diagram moves the least that helps.
  const near = (x, z) => {
      const h = hole(x, z);
      return h.ok && h.d < 0.05;
    },
    // the turns of the base that take its screw to a hole: [turn, middle of the base]
    turns = (x, z) => {
      const o = [];
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          const q = hole(x + i * 25, z + j * 25),
            D = Math.hypot(q.x - x, q.z - z);
          if (!q.ok || D < 25 || D > 34.5) continue;
          for (const s of [1, -1]) {
            const a = Math.atan2(s * Math.sqrt(D * D - 625), 25) - Math.atan2(q.z - z, q.x - x);
            o.push([a, x + 11 * Math.cos(a), z - 11 * Math.sin(a)]);
          }
        }
      return o;
    },
    lost = (dx, dz) => stands.filter(p => !near(p.x + dx, p.z + dz) && !turns(p.x + dx, p.z + dz).length).length,
    inside = (dx, dz) => d.items.every(i => Math.abs(i.x + dx) < S.board.w / 2 - 20 && Math.abs(i.y + dz) < S.board.d / 2 - 20);
  let by = { n: lost(0, 0), dx: 0, dz: 0 };
  for (let r = 1; r <= 13 && by.n; r++)
    for (let i = -r; i <= r; i++)
      for (const [dx, dz] of [[i, r], [i, -r], [r, i], [-r, i]]) {
        const n = inside(dx, dz) ? lost(dx, dz) : 1e9;
        if (n < by.n) by = { n, dx, dz };
      }
  if (by.dx || by.dz) {
    d = { ...d, items: d.items.map(i => Diagram.shift(i, by.dx, by.dz)) };
    for (const i of S.items)
      if (!i.par) {
        i.x += by.dx;
        i.z += by.dz;
      }
    said.push(L(`All of it moved ${by.dx} ; ${by.dz} mm on the bench, so that the posts reach the holes.`, `Todo corrido ${by.dx} ; ${by.dz} mm en la mesa, para que los posts lleguen a los agujeros.`));
  }
  const bases = stands.filter(p => near(p.x, p.z)).map(p => [p.x, p.z]);
  for (const p of stands) {
    if (near(p.x, p.z)) continue;
    // the turn that leaves the base farthest from the others
    const others = [...bases, ...stands.filter(q => q !== p).map(q => [q.x, q.z])],
      best = turns(p.x, p.z)
        .map(([a, x, z]) => ({ a, x, z, free: Math.min(1e3, ...others.map(q => Math.hypot(q[0] - x, q[1] - z))) }))
        .sort((a, b) => b.free - a.free)[0];
    if (!best) continue;
    p.base = true;
    p.r = turned(0, best.a / D2R);
    for (const k of kids(p.id)) k.r = turned(k.r, -p.r);
    bases.push([best.x, best.z]);
  }
  refresh();
  S.guide = d;
  board();
  lastProb = [];
  guideDraw();
  return said;
}
// what ../diagram/ left for this page, if there is something. Returns what to tell, in HTML.
function fromDiagram() {
  let o = null;
  try {
    o = JSON.parse(localStorage.getItem(WS_IN));
    localStorage.removeItem(WS_IN);
    if (!o) return '';
    o.doc = Diagram.clean(o.doc);
  } catch {
    return '';
  }
  opts.guide = true;
  $('#guideB').setAttribute('aria-pressed', true);
  if (!o.parts) {
    S.guide = o.doc;
    guideDraw();
    commit();
    return '';
  }
  const said = toParts(o.doc);
  commit();
  return said.length ? `<p>{{Made as in the diagram, except:|Quedó como en el diagrama, salvo:}}</p><ul class="hp">${said.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
}
