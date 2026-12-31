// Non-sequential ray tracing. Printed bodies, rods and posts block the beam.
// ---- options of the tracing ---------------------------------------
const RAYS0 = { n: 19, pat: 'rings', col: 'wl', show: 'all', w: 1.7 },
  RAYMAX = 500, // rays of one beam
  TOTAL = 8000, // of the whole setup
  QUICK = 800; // while something moves
const RAYPAT = {
  rings: L('Rings', 'Anillos'),
  disc: L('Even disc', 'Disco parejo'),
  grid: L('Grid', 'Grilla'),
  fanv: L('Vertical fan', 'Abanico vertical'),
  fanh: L('Horizontal fan', 'Abanico horizontal'),
  cross: L('Cross', 'Cruz'),
  edge: L('Only the edge', 'Solo el borde'),
};
const RAYCOL = {
  wl: L('Wavelength', 'Longitud de onda'),
  pt: L('Point of the object', 'Punto del objeto'),
  r: L('Centre to edge of the beam', 'Del centro al borde del haz'),
  src: L('Source', 'Fuente'),
};
const RAYSHOW = {
  all: L('All', 'Todos'),
  hit: L('Those that reach a screen', 'Los que llegan a una pantalla'),
  lost: L('Those that do not', 'Los que no llegan'),
};
// whatever comes in a saved setup, made valid
const rayOpts = o => {
  const q = { ...RAYS0, ...(o && typeof o === 'object' ? o : {}) },
    num = (x, a, b, d) => (isFinite(+x) ? Math.min(b, Math.max(a, +x)) : d);
  return {
    n: Math.round(num(q.n, 3, RAYMAX, RAYS0.n)),
    pat: RAYPAT[q.pat] ? q.pat : RAYS0.pat,
    col: RAYCOL[q.col] ? q.col : RAYS0.col,
    show: RAYSHOW[q.show] ? q.show : RAYS0.show,
    w: num(q.w, 0.5, 4, RAYS0.w),
  };
};
S.rays = { ...RAYS0 };
// Rays across a beam of radius 1: [u, v, weight, is it the chief ray]. The first one is
// the centre. The number comes near n: each pattern has its own steps.
// The weight is the area of the beam each ray stands for (its length, in a fan).
function beam(pat, n) {
  const o = [[0, 0, 1, 1]];
  if (pat === 'rings') {
    // 6, 12, 18... rays: every ray stands for about the same area
    const k = Math.max(1, Math.round((Math.sqrt(9 + 12 * (n - 1)) - 3) / 6));
    o[0][2] = 0.75;
    for (let i = 1; i <= k; i++)
      for (let j = 0; j < 6 * i; j++) {
        const a = (j * Math.PI) / (3 * i) + Math.PI / 2;
        o.push([(i / k) * Math.cos(a), (i / k) * Math.sin(a), i === k ? (k - 0.25) / (2 * k) : 1, 0]);
      }
  } else if (pat === 'disc') {
    for (let i = 1; i < n; i++) {
      const r = Math.sqrt(i / (n - 1)),
        a = i * Math.PI * (3 - Math.sqrt(5));
      o.push([r * Math.cos(a), r * Math.sin(a), 1, 0]);
    }
  } else if (pat === 'grid') {
    const h = Math.max(1, Math.round((Math.sqrt((4 * n) / Math.PI) - 1) / 2));
    for (let i = -h; i <= h; i++)
      for (let j = -h; j <= h; j++) if ((i || j) && i * i + j * j <= h * h * 1.0001) o.push([i / h, j / h, 1, 0]);
  } else if (pat === 'edge') {
    for (let i = 0; i < n - 1; i++) {
      const a = (i * 2 * Math.PI) / (n - 1) + Math.PI / 2;
      o.push([Math.cos(a), Math.sin(a), 1, 0]);
    }
  } else {
    const h = Math.max(1, Math.round((n - 1) / (pat === 'cross' ? 4 : 2)));
    for (let i = 1; i <= h; i++)
      for (const s of [-1, 1]) {
        const x = (s * i) / h,
          w = i === h ? 0.5 : 1;
        if (pat !== 'fanh') o.push([0, x, w, 0]);
        if (pat !== 'fanv') o.push([x, 0, w, 0]);
      }
  }
  return o;
}
// [{ wl, w: its part of the light }], as in the diagram: an LED has several, cut where the filters of E do
const wavesOf = (e, E) => Diagram.wavesOf({ wl: +e.wl, fw: +e.fw || 0 }, cutsOf(E)),
  cutsOf = E => [...Diagram.cutsOf(E.filter(q => q.kind === 'filter').map(q => q.q)), ...E.flatMap(q => q.band || [])];
// The colours of the waves of a source. Those of a white one add up to white, and the
// weakest is still bright enough to be seen on its own. Those of an LED go as they are: each is
// drawn as faint as its part of the light.
const waveCols = W => {
  const c = W.map(q => waveColor(q.wl));
  if (c.length < 2 || W[0].w < 1) return c;
  const [r, g, b] = ['r', 'g', 'b'].map(k => c.reduce((s, q) => s + q[k], 0));
  for (const q of c) q.setRGB(q.r / r, q.g / g, q.b / b);
  const k = 1 / Math.min(...c.map(q => Math.max(q.r, q.g, q.b)));
  return c.map(q => q.multiplyScalar(k));
};
// light of several colours in one place: [colour, amount]
const mixCol = l => {
  const c = new THREE.Color(0, 0, 0);
  for (const [q, w] of l) c.setRGB(c.r + q.r * w, c.g + q.g * w, c.b + q.b * w);
  return c.multiplyScalar(1 / Math.max(c.r, c.g, c.b, 1e-9));
};
// points of the object, in units of its half size: [x, y, name, colour]
const FIELD = {
  c: [0, 0, L('Centre', 'Centro'), '#257de0'],
  u: [0, 1, L('Top', 'Arriba'), '#ec4647'],
  d: [0, -1, L('Bottom', 'Abajo'), '#00a888'],
  l: [1, 0, L('Left', 'Izquierda'), '#d28e05'], // seen from behind the source
  r: [-1, 0, L('Right', 'Derecha'), '#9887ef'],
};
const FIELDS = { 1: ['c'], '3v': ['c', 'u', 'd'], '3h': ['c', 'l', 'r'], 5: ['c', 'u', 'd', 'l', 'r'] };
const fieldsOf = e => FIELDS[e.pts] || FIELDS[1];
const lerpCol = t => {
  const a = ['#3f51c9', '#1f9e8c', '#f2b705'].map(c => new THREE.Color(c)),
    x = Math.min(0.9999, Math.max(0, t)) * 2,
    i = Math.floor(x);
  return a[i].clone().lerp(a[i + 1], x - i);
};
// BK7 (Schott), wavelength in nm
const nBK7 = w => {
  const x = (w / 1000) ** 2;
  return Math.sqrt(
    1 + (1.03961212 * x) / (x - 0.00600069867) + (0.231792344 * x) / (x - 0.0200179144) + (1.01046945 * x) / (x - 103.560653),
  );
};

// A spherical mirror touches z = 0 at its middle and curves toward its centre, at z = R
function hitBowl(o, d, R, r) {
  const z = o.z - R,
    b = o.x * d.x + o.y * d.y + z * d.z,
    q = b * b - (o.x * o.x + o.y * o.y + z * z - R * R);
  if (q < 0) return null;
  for (const t of [-b - Math.sqrt(q), -b + Math.sqrt(q)])
    if (t > 1e-3 && (z + d.z * t) * R < 0 && Math.hypot(o.x + d.x * t, o.y + d.y * t) <= r) return t;
  return null;
}

// Where the first lens after a source lets light in: centre and two half axes, seen from
// the source (flat mirrors on the way are unfolded). A curved mirror counts as a lens. null: nothing to aim at.
function firstLens(O, dir, E) {
  let o = O.clone(),
    d = dir.clone();
  const flips = [];
  for (let k = 0; k < 8; k++) {
    let best = 1e9,
      el = null,
      side = 1;
    for (const q of E) {
      if (!['thin', 'thick', 'mirror', 'split'].includes(q.kind)) continue;
      const a = o.clone().applyMatrix4(q.inv),
        b = d.clone().transformDirection(q.inv),
        z = q.kind === 'thick' ? q.L.ed / 2 : q.sag || 0,
        t = (z - a.z) / b.z,
        x = a.x + b.x * t,
        y = a.y + b.y * t;
      if (!(t > 0.01 && t < best)) continue;
      if (
        q.sph
          ? b.z > 0 || Math.hypot(x, y) > q.r
          : q.kind === 'mirror' || q.kind === 'split'
          ? Math.abs(x) > q.hw || Math.abs(y) > (q.round ? q.hw : q.hh)
          : Math.hypot(x, y) > (q.R || q.r)
      )
        continue;
      best = t;
      el = q;
      side = Math.sign(b.z);
    }
    if (!el) return null;
    if (el.kind === 'split') {
      o.addScaledVector(d, best + 0.05);
      continue;
    }
    if (el.kind === 'mirror' && !el.sph) {
      const N = v3(0, 0, 1).transformDirection(el.mt),
        P = v3(0, 0, 0).applyMatrix4(el.mt);
      flips.push([N, P]);
      o.addScaledVector(d, best);
      d.addScaledVector(N, -2 * d.dot(N));
      o.addScaledVector(d, 0.05);
      continue;
    }
    let z = el.sag || 0,
      r = el.r;
    if (el.pp) {
      [, , z, r] = side < 0 ? el.pp.front : el.pp.back;
      if (el.lens.glass) r *= 0.99; // the pupil has its aberrations too: its very edge does not go through
    } else if (el.kind === 'thick') {
      z = side > 0 ? 0 : el.L.ed;
      r *= 0.985;
    }
    const at = (x, y) => {
        const p = v3(x, y, z).applyMatrix4(el.mt);
        for (const [N, P] of flips.slice().reverse()) p.addScaledVector(N, -2 * p.clone().sub(P).dot(N));
        return p;
      },
      C = at(0, 0);
    return { C, X: at(r * 0.999, 0).sub(C), Y: at(0, r * 0.999).sub(C) };
  }
  return null;
}

// ---- rays -------------------------------------------------------
let hits = new Map(), // screen -> rays: [x, y, slope x, slope y, light, colour, chief, beam, wavelength, part of its source]
  light = null, // where the light ends: { n: rays, total, in: on some screen, on: Map screen -> light, lost: Map name -> light }
  tfull = 0;
function elements() {
  const o = [];
  for (const it of S.items) {
    const W = world(it);
    for (const e of TYPES[it.t].opt?.(it) || []) {
      if (e.kind === 'src') continue;
      const m = mul(W, e.m || T(e.x || 0, e.y || 0, e.kind === 'thick' ? 0 : e.z || 0), e.m && e.z ? T(0, 0, e.z) : new M4());
      o.push({ ...e, it, mt: m, inv: m.clone().invert() });
    }
  }
  return o;
}
const _o = new V3(),
  _d = new V3(),
  _ray = new THREE.Ray();
function blockers() {
  return solids.map(s => {
    if (!s.geo.boundingSphere) s.geo.computeBoundingSphere();
    const c = s.geo.boundingSphere.center.clone().applyMatrix4(s.m);
    return { ...s, inv: s.m.clone().invert(), c, r: s.geo.boundingSphere.radius * s.m.getMaxScaleOnAxis() };
  });
}
function hitSphere(o, d, zc, R, sgn) {
  // sphere with its vertex at z = zc and its centre at zc + R (R signed); returns t
  const cz = zc + R,
    ox = o.x,
    oy = o.y,
    oz = o.z - cz,
    b = ox * d.x + oy * d.y + oz * d.z,
    c = ox * ox + oy * oy + oz * oz - R * R,
    q = b * b - c;
  if (q < 0) return null;
  const s = Math.sqrt(q);
  const t = [-b - s, -b + s].filter(t => t > -1e-6 && (o.z + d.z * t - cz) * Math.sign(-R) > 0);
  return t.length ? Math.min(...t) : null;
}
function refr(d, n, n1, n2) {
  let c = -(d.x * n.x + d.y * n.y + d.z * n.z);
  if (c < 0) {
    n = n.clone().negate();
    c = -c;
  }
  const r = n1 / n2,
    k = 1 - r * r * (1 - c * c);
  if (k < 0) return null;
  return d
    .clone()
    .multiplyScalar(r)
    .addScaledVector(n, r * c - Math.sqrt(k))
    .normalize();
}
function thickLens(e, o, d, ng) {
  // in the axes of the lens: back face z = -s1 (R1 curves toward -Z), front face z = ed + s2
  const L = e.L,
    back = { z: -L.s1, R: L.R1 ? L.R1 : 0 },
    front = { z: L.ed + L.s2, R: L.R2 ? -L.R2 : 0 },
    seq = d.z > 0 ? [back, front] : [front, back];
  let n1 = 1,
    n2 = ng,
    pts = [];
  for (const s of seq) {
    let t, n;
    if (!s.R) {
      t = (s.z - o.z) / d.z;
      if (t < -1e-6) return null;
      n = v3(0, 0, 1);
    } else {
      t = hitSphere(o, d, s.z, s.R);
      if (t == null) return null;
    }
    o = o.clone().addScaledVector(d, t);
    if (o.x * o.x + o.y * o.y > e.r * e.r) return null;
    if (s.R) n = v3(o.x, o.y, o.z - (s.z + s.R)).normalize();
    d = refr(d, n, n1, n2);
    if (!d) return null;
    pts.push(o);
    [n1, n2] = [n2, n1];
  }
  return { pts, d };
}
// quick: fewer rays, while something moves; the rest come when it stops
function trace(quick) {
  gRays.clear();
  hits = new Map();
  light = null;
  clearTimeout(tfull);
  const src = [];
  for (const it of S.items) for (const e of TYPES[it.t].opt?.(it) || []) if (e.kind === 'src') src.push([it, e]);
  if (!src.length) return lightInfo();
  const E = elements(),
    B = blockers(),
    Q = S.rays,
    waves = src.map(([, e]) => wavesOf(e, E)),
    beams = src.reduce((n, [, e], i) => n + waves[i].length * fieldsOf(e).length, 0),
    glow = src.reduce((n, [, e], i) => n + waves[i].reduce((a, q) => a + q.w, 0) * fieldsOf(e).length, 0), // an LED shines as one beam
    most = Math.floor((quick ? QUICK : TOTAL) / beams),
    rays = beam(Q.pat, Math.max(3, Math.min(Q.n, most)));
  if (quick && Q.n > most)
    tfull = setTimeout(() => {
      if (!opts.rays || drag) return;
      trace();
    }, 220);
  light = { n: rays.length, beams, less: !quick && Q.n > most, total: 0, in: 0, on: new Map(), lost: new Map() };
  const A = { p: [], c: [] },
    lose = (name, I) => light.lost.set(name, (light.lost.get(name) || 0) + I);
  src.forEach(([it, e], si) => {
    const W = e.m ? mul(world(it), e.m) : world(it),
      O = v3(0, 0, e.z).applyMatrix4(W),
      R = new M4().extractRotation(W),
      Z = v3(0, 0, 1).applyMatrix4(R),
      aim = e.aim ? firstLens(O, Z, E) : null,
      F = fieldsOf(e),
      cols = waveCols(waves[si]);
    for (const f of F)
      for (const [wi, { wl, w }] of waves[si].entries())
        for (const [u, v, wt, main] of rays) {
          const [fx, fy, , fc] = FIELD[f],
            s = F.length > 1 ? e.size : 0;
          let o, d;
          const to = aim && aim.C.clone().addScaledVector(aim.X, u).addScaledVector(aim.Y, v);
          if (e.mode === 'col') {
            d = v3(Math.tan(fx * s * D2R), Math.tan(fy * s * D2R), 1)
              .normalize()
              .applyMatrix4(R);
            o = to
              ? to.addScaledVector(d, -to.clone().sub(O).dot(Z) / d.dot(Z)) // back to the plane of the source
              : v3((u * e.d) / 2, (v * e.d) / 2, 0)
                  .applyMatrix4(R)
                  .add(O);
          } else {
            const t = Math.tan(e.ang * D2R);
            o = v3(fx * s, fy * s, 0)
              .applyMatrix4(R)
              .add(O);
            d = to
              ? to.sub(o).normalize()
              : v3(u * t, v * t, 1)
                  .normalize()
                  .applyMatrix4(R);
          }
          const col =
              Q.col === 'wl'
                ? cols[wi]
                : Q.col === 'pt'
                  ? new THREE.Color(fc)
                  : Q.col === 'r'
                    ? lerpCol(Math.hypot(u, v))
                    : new THREE.Color(Object.values(FIELD)[si % 5][3]),
            key = si + f,
            ng = nBK7(wl),
            tree = []; // the pieces of this ray: { a, b, vis, up, ok }
          light.total += wt * w;
          follow({ it, o, d, wt: wt * w, w, main, col, key, wl, ng, tree, E, B, lose });
          for (const g of tree) {
            if (Q.show !== 'all' && (Q.show === 'hit') !== !!g.ok) continue;
            A.p.push(g.a.x, g.a.y, g.a.z, g.b.x, g.b.y, g.b.z);
            for (let k = 0; k < 2; k++) A.c.push(col.r * g.vis * w, col.g * g.vis * w, col.b * g.vis * w);
          }
        }
  });
  if (A.p.length) {
    const g = new LIB.LineSegmentsGeometry();
    g.setPositions(A.p);
    g.setColors(A.c);
    if (!LM.r) {
      // the light of all the rays is added up: see paint() in scene.js
      LM.r = new LIB.LineMaterial({
        vertexColors: true,
        linewidth: 1.7,
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.SrcAlphaFactor,
        blendDst: THREE.OneFactor,
      });
      const r = cv.parentElement.getBoundingClientRect();
      LM.r.resolution.set(r.width, r.height);
    }
    LM.r.linewidth = Q.w;
    // many rays: each one fainter, so the shape of the beam still shows
    LM.r.opacity = Math.max(0.16, 0.92 * Math.min(1, (90 / (rays.length * glow)) ** 0.45));
    const l = new LIB.LineSegments2(g, LM.r);
    l.raycast = () => {};
    l.frustumCulled = false;
    l.renderOrder = 2;
    gRays.add(l);
  }
  lightInfo();
  draw();
}
// light of each order of a grating against order 0: nominal, a real one depends on its profile
const ORDER = [1, 0.8, 0.3, 0.15];
// one ray through the whole setup, with what the splitters divide
function follow({ it, o, d, wt, w, main, col, key, wl, ng, tree, E, B, lose }) {
  const st = [{ o, d, I: 1, n: 0, up: null, seen: 0 }];
  let guard = 0;
  while (st.length && guard++ < 200) {
    const r = st.pop();
    if (r.n > 24 || r.I < 0.02) continue;
    let best = 1400,
      el = null,
      lo,
      ld,
      lt;
    for (const q of E) {
      _o.copy(r.o).applyMatrix4(q.inv);
      _d.copy(r.d).transformDirection(q.inv);
      if (q.kind === 'thick') {
        const zz = _d.z > 0 ? -Math.abs(q.L.s1) - 0.01 : q.L.ed + Math.abs(q.L.s2) + 0.01;
        const t = (zz - _o.z) / _d.z;
        if (!(t > 1e-4 && t < best)) continue;
        const x = _o.x + _d.x * t,
          y = _o.y + _d.y * t;
        if (x * x + y * y > q.r * q.r) continue;
        best = t;
        el = q;
        lo = _o.clone();
        ld = _d.clone();
        lt = t;
        continue;
      }
      if (q.sph) {
        const t = hitBowl(_o, _d, q.sph, q.r);
        if (t === null || t >= best) continue;
        best = t;
        el = q;
        lo = _o.clone().addScaledVector(_d, t);
        ld = _d.clone();
        lt = t;
        continue;
      }
      if (Math.abs(_d.z) < 1e-7) continue;
      const t = -_o.z / _d.z;
      if (!(t > 1e-3 && t < best)) continue;
      const x = _o.x + _d.x * t,
        y = _o.y + _d.y * t,
        rr = x * x + y * y;
      let inside;
      if (q.kind === 'thin' || q.kind === 'stop') {
        const Rm = q.R || q.r;
        inside = rr <= Rm * Rm;
      } else
        inside = q.round
          ? rr <= q.hw * q.hw
          : Math.abs(x) <= q.hw && Math.abs(y - (q.cy || 0)) <= q.hh && !(q.hole && rr < q.hole * q.hole);
      if (!inside) continue;
      best = t;
      el = q;
      lo = v3(x, y, 0);
      ld = _d.clone();
      lt = t;
    }
    let blk = null;
    for (const b of B) {
      if (r.skip === b.it && r.n === 0) continue;
      const cx = b.c.x - r.o.x,
        cy = b.c.y - r.o.y,
        cz = b.c.z - r.o.z,
        tc = cx * r.d.x + cy * r.d.y + cz * r.d.z;
      if (tc < -b.r || tc - b.r > best) continue;
      if (cx * cx + cy * cy + cz * cz - tc * tc > b.r * b.r) continue;
      _ray.origin.copy(r.o).applyMatrix4(b.inv);
      const sc = v3(r.d.x, r.d.y, r.d.z).transformDirection(b.inv);
      _ray.direction.copy(sc);
      const h = bvh(b.geo).raycastFirst(_ray, THREE.DoubleSide);
      if (h) {
        const w = h.point.clone().applyMatrix4(b.m).distanceTo(r.o);
        if (w > 1e-3 && w < best - 1e-3) {
          best = w;
          blk = b;
        }
      }
    }
    if (!blk && !el && _d && r.d.y < -1e-6) {
      const t = -r.o.y / r.d.y;
      if (t < best && t > 0) best = t;
    }
    const vis = 0.25 + 0.75 * Math.sqrt(r.I);
    let up = r.up;
    const push = (a, b) => tree.push((up = { a, b, vis, up, ok: 0 })),
      next = (o, d, I = r.I, seen = r.seen) => st.push({ o, d, I, n: r.n + 1, up, seen }),
      end = who => r.seen || lose(who, r.I * wt); // what already reached a screen is not lost
    if (blk || !el) {
      push(r.o, r.o.clone().addScaledVector(r.d, Math.min(best, blk ? best : 420)));
      end(blk ? itemName(blk.it) : L('Leaves the setup', 'Sale del montaje'));
      continue;
    }
    if (el.kind === 'thick') {
      const q = thickLens(el, lo, ld, ng);
      if (!q) {
        push(r.o, r.o.clone().addScaledVector(r.d, best));
        end(itemName(el.it));
        continue;
      }
      let a = r.o;
      for (const p of q.pts) {
        const w = p.clone().applyMatrix4(el.mt);
        push(a, w);
        a = w;
      }
      next(a, q.d.transformDirection(el.mt));
      continue;
    }
    if (el.lens?.glass) {
      // a real lens with its formula: surface by surface, in the axes of its flange
      const q = lensRay(el.lens, el.N, [lo.x, lo.y, el.z], [ld.x, ld.y, ld.z], wl);
      let a = r.o;
      for (const [x, y, z] of q.pts) {
        const w = v3(x, y, z - el.z).applyMatrix4(el.mt);
        push(a, w);
        a = w;
      }
      if (!q.pts.length) push(a, a.clone().addScaledVector(r.d, best)); // it misses the glass
      if (q.ok) next(a, v3(...q.d).transformDirection(el.mt));
      else end(itemName(el.it));
      continue;
    }
    const P = r.o.clone().addScaledVector(r.d, best);
    push(r.o, P);
    const go = (d, I, seen) => next(P.clone().addScaledVector(d, 0.002), d, I, seen);
    if (el.kind === 'screen') {
      const h = hits.get(el.it.id) || [];
      h.push([lo.x, lo.y, ld.x / ld.z, ld.y / ld.z, r.I * wt, col, main, key, wl, w]);
      hits.set(el.it.id, h);
      light.on.set(el.it.id, (light.on.get(el.it.id) || 0) + r.I * wt);
      for (let g = up; g && !g.ok; g = g.up) g.ok = 1;
      if (!r.seen) light.in += r.I * wt;
      if (el.two) go(r.d, r.I * 0.999, 1);
      continue;
    }
    if (el.kind === 'stop') {
      if (lo.x * lo.x + lo.y * lo.y <= el.r * el.r && (!el.hw || (Math.abs(lo.x) <= el.hw && Math.abs(lo.y) <= el.hh))) go(r.d, r.I);
      else end(itemName(el.it));
      continue;
    }
    if (el.kind === 'thin' && el.pp) {
      // principal planes and pupils at their real places, z from the plane of the element
      const [zi, zo, zp, rp] = ld.z < 0 ? el.pp.front : el.pp.back,
        s = Math.sign(ld.z),
        k = 1 / Math.abs(ld.z),
        at = z => [lo.x + (ld.x / ld.z) * z, lo.y + (ld.y / ld.z) * z],
        [px, py] = at(zp);
      if (px * px + py * py > rp * rp) {
        end(itemName(el.it));
        continue;
      }
      const [hx, hy] = at(zi),
        ux = ld.x * k - hx / el.f,
        uy = ld.y * k - hy / el.f,
        Q = v3(hx - ux * zo * s, hy - uy * zo * s, 0).applyMatrix4(el.mt),
        d = v3(ux, uy, s).normalize().transformDirection(el.mt);
      push(P, Q);
      next(Q.addScaledVector(d, 0.002), d);
      continue;
    }
    if (el.kind === 'thin') {
      const rr = lo.x * lo.x + lo.y * lo.y;
      if (rr > el.r * el.r) {
        end(itemName(el.it));
        continue;
      }
      const s = Math.sign(ld.z),
        k = 1 / Math.abs(ld.z),
        d = v3(ld.x * k - lo.x / el.f, ld.y * k - lo.y / el.f, s)
          .normalize()
          .transformDirection(el.mt);
      go(d, r.I);
      continue;
    }
    const n = el.sph ? v3(-lo.x, -lo.y, el.sph - lo.z).divideScalar(el.sph) : v3(0, 0, 1),
      back = el.sph && ld.dot(n) > 0,
      N = n.transformDirection(el.mt),
      rf = r.d.clone().addScaledVector(N, -2 * r.d.dot(N));
    if (back) {
      end(itemName(el.it)); // the back of a curved mirror
      continue;
    }
    if (el.kind === 'mirror') {
      go(rf, r.I * 0.96);
      continue;
    }
    if (el.kind === 'split') {
      // a dichroic coating reflects the wavelengths of its band, and lets the rest through
      const R = el.band ? +(wl >= el.band[0] && wl < el.band[1]) : el.R;
      if (R > 0) go(rf, r.I * R);
      if (R < 1) go(r.d.clone(), r.I * (1 - R));
      continue;
    }
    if (el.kind === 'grating') {
      if (el.refl && ld.z > 0) {
        end(itemName(el.it)); // its back
        continue;
      }
      // Lines along Y, G for each mm: order m adds m λ G to the direction along X. The
      // orders that do not exist at this angle leave their light to the others.
      const o = [];
      for (let m = -el.M; m <= el.M; m++) {
        const x = ld.x + m * wl * 1e-6 * el.G,
          q = 1 - x * x - ld.y * ld.y;
        if (q > 0) o.push([v3(x, ld.y, Math.sqrt(q) * Math.sign(ld.z) * (el.refl ? -1 : 1)), ORDER[Math.abs(m)]]);
      }
      const sum = o.reduce((s, q) => s + q[1], 0);
      for (const [d, w] of o) go(d.transformDirection(el.mt), (r.I * w) / sum);
      continue;
    }
    if (el.kind === 'filter') {
      if (Diagram.passes(el.q, wl)) go(r.d.clone(), r.I * el.t);
      else if (el.q.mirrors) go(rf, r.I); // dichroic: it reflects what it does not let through
      else end(itemName(el.it));
    }
  }
}
// The rays on a screen, one group for each beam: a point of the object, or a source.
// Radii are measured from the centre of each group.
const groups = h => {
  const G = new Map();
  for (const q of h) {
    const g = G.get(q[7]) || { k: q[7], h: [], W: 0, x: 0, y: 0, r: 0, max: 0 };
    G.set(q[7], g);
    g.h.push(q);
    g.W += q[4];
    g.x += q[0] * q[4];
    g.y += q[1] * q[4];
  }
  const o = [...G.values()].filter(g => g.W > 0);
  for (const g of o) {
    g.x /= g.W;
    g.y /= g.W;
    for (const q of g.h) {
      const d = (q[0] - g.x) ** 2 + (q[1] - g.y) ** 2;
      g.r += d * q[4];
      g.max = Math.max(g.max, Math.sqrt(d));
    }
    g.rms = Math.sqrt(g.r / g.W);
    g.name = (o.some(q => q.k.slice(0, -1) !== g.k.slice(0, -1)) ? `${+g.k.slice(0, -1) + 1}. ` : '') + FIELD[g.k.slice(-1)][2];
  }
  return o;
};
const spot = it => {
  const h = hits.get(it.id);
  if (!h || !h.length) return null;
  const G = groups(h),
    sum = f => G.reduce((a, g) => a + f(g), 0),
    W = sum(g => g.W);
  if (!W) return null;
  return {
    x: sum(g => g.x * g.W) / W,
    y: sum(g => g.y * g.W) / W,
    rms: Math.sqrt(sum(g => g.r) / W),
    max: Math.max(...G.map(g => g.max)),
    n: h.length,
    h,
    G,
  };
};
// The mean square radius of some rays, moved a distance z after the screen, is
// a + 2 b z + c z^2: from here come the best focus and the curve of the panel.
function blur(h) {
  let a = 0,
    b = 0,
    c = 0,
    W = 0;
  for (const g of groups(h)) {
    let mu = 0,
      mv = 0;
    for (const q of g.h) {
      mu += q[2] * q[4];
      mv += q[3] * q[4];
    }
    mu /= g.W;
    mv /= g.W;
    for (const q of g.h) {
      const x = q[0] - g.x,
        y = q[1] - g.y,
        u = q[2] - mu,
        v = q[3] - mv;
      a += q[4] * (x * x + y * y);
      b += q[4] * (x * u + y * v);
      c += q[4] * (u * u + v * v);
    }
    W += g.W;
  }
  a /= W;
  b /= W;
  c /= W;
  const flat = !(c > 1e-12);
  return {
    rms: z => Math.sqrt(Math.max(0, a + 2 * b * z + c * z * z)),
    z: flat ? null : -b / c,
    c,
    min: flat ? Math.sqrt(a) : Math.sqrt(Math.max(0, a - (b * b) / c)),
  };
}
function bestFocus(it) {
  const h = hits.get(it.id);
  return !h || h.length < 3 ? null : blur(h).z;
}
// Radius of the Airy disc of the central beam: what diffraction would give with no aberrations
function airy(s) {
  const g = s.G.find(g => g.k.endsWith('c')) || s.G[0];
  let W = 0,
    mu = 0,
    mv = 0,
    m = 0,
    w = 0;
  for (const q of g.h) {
    W += q[4];
    mu += q[2] * q[4];
    mv += q[3] * q[4];
    w += q[8] * q[4];
  }
  for (const q of g.h) m = Math.max(m, Math.hypot(q[2] - mu / W, q[3] - mv / W));
  const NA = Math.sin(Math.atan(m));
  return NA > 1e-4 ? (0.61 * (w / W) * 1e-6) / NA : null;
}
// Size of the image against the object, from two opposite points
function imaging(it, s) {
  const M = world(it);
  for (const g of s.G) {
    const i = +g.k.slice(0, -1),
      f = g.k.slice(-1),
      p = { u: 'd', l: 'r' }[f],
      o = p && s.G.find(q => q.k === i + p);
    if (!o) continue;
    const src = S.items.flatMap(q => (TYPES[q.t].opt?.(q) || []).filter(e => e.kind === 'src').map(e => [q, e]))[i];
    if (!src) continue;
    const [q, e] = src,
      im = v3(g.x - o.x, g.y - o.y, 0).transformDirection(M),
      size = Math.hypot(g.x - o.x, g.y - o.y),
      ob = v3(FIELD[f][0], FIELD[f][1], 0).transformDirection(world(q));
    // left and right change with the mirrors: only the vertical says if it is upside down
    return {
      size,
      col: e.mode === 'col',
      of: e.size * 2,
      inv: f === 'u' ? im.dot(ob) < 0 : null,
      f: e.mode === 'col' ? size / (2 * Math.tan(e.size * D2R)) : null,
    };
  }
  return null;
}
