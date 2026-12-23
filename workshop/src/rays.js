// Non-sequential ray tracing. Printed bodies, rods and posts block the beam.
// ---- rays -------------------------------------------------------
let hits = new Map();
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
function thickLens(e, o, d) {
  // in the axes of the lens: back face z = -s1 (R1 curves toward -Z), front face z = ed + s2
  const L = e.L,
    back = { z: -L.s1, R: L.R1 ? L.R1 : 0 },
    front = { z: L.ed + L.s2, R: L.R2 ? -L.R2 : 0 },
    seq = d.z > 0 ? [back, front] : [front, back];
  let n1 = 1,
    n2 = GN,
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
function trace() {
  gRays.clear();
  hits = new Map();
  const src = [];
  for (const it of S.items) for (const e of TYPES[it.t].opt?.(it) || []) if (e.kind === 'src') src.push([it, e]);
  if (!src.length) return;
  const E = elements(),
    B = blockers();
  const segs = {};
  for (const [it, e] of src) {
    const W = world(it),
      O = v3(0, 0, e.z).applyMatrix4(W),
      R = new M4().extractRotation(W),
      col = waveColor(+e.wl),
      key = e.wl;
    const A = segs[key] || (segs[key] = { col, p: [], c: [] });
    const rays = [[0, 0, 1]];
    const rg = 2;
    for (let i = 1; i <= rg; i++)
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        rays.push([(i / rg) * Math.cos(a), (i / rg) * Math.sin(a), 0]);
      }
    for (const [u, v, main] of rays) {
      let o, d;
      if (e.mode === 'col') {
        o = v3((u * e.d) / 2, (v * e.d) / 2, 0)
          .applyMatrix4(R)
          .add(O);
        d = v3(0, 0, 1).applyMatrix4(R);
      } else {
        const t = Math.tan(e.ang * D2R);
        o = O.clone();
        d = v3(u * t, v * t, 1)
          .normalize()
          .applyMatrix4(R);
      }
      const st = [{ o, d, I: 1, n: 0 }];
      let guard = 0;
      while (st.length && guard++ < 60) {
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
          if (q.kind === 'screen' && !q.two && !q.free && _d.z > 0) {
          }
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
        const push = (a, b, I) => {
            A.p.push(a.x, a.y, a.z, b.x, b.y, b.z);
            for (let k = 0; k < 2; k++) A.c.push(col.r * I + (1 - I) * bgc.r, col.g * I + (1 - I) * bgc.g, col.b * I + (1 - I) * bgc.b);
          },
          vis = 0.25 + 0.75 * Math.sqrt(r.I);
        if (blk || !el) {
          push(r.o, r.o.clone().addScaledVector(r.d, Math.min(best, blk || el ? best : 420)), vis);
          continue;
        }
        if (el.kind === 'thick') {
          const q = thickLens(el, lo, ld);
          if (!q) {
            push(r.o, r.o.clone().addScaledVector(r.d, best), vis);
            continue;
          }
          let a = r.o;
          for (const p of q.pts) {
            const w = p.clone().applyMatrix4(el.mt);
            push(a, w, vis);
            a = w;
          }
          st.push({ o: a, d: q.d.transformDirection(el.mt), I: r.I, n: r.n + 1 });
          continue;
        }
        const P = r.o.clone().addScaledVector(r.d, best);
        push(r.o, P, vis);
        const go = (d, I) => st.push({ o: P.clone().addScaledVector(d, 0.002), d, I, n: r.n + 1 });
        if (el.kind === 'screen') {
          const h = hits.get(el.it.id) || [];
          h.push([lo.x, lo.y - (el.free ? 0 : 0), ld.x / ld.z, ld.y / ld.z, r.I, col, main]);
          hits.set(el.it.id, h);
          if (el.two) go(r.d, r.I * 0.999);
          continue;
        }
        if (el.kind === 'stop') {
          if (lo.x * lo.x + lo.y * lo.y <= el.r * el.r && (!el.hw || (Math.abs(lo.x) <= el.hw && Math.abs(lo.y) <= el.hh))) go(r.d, r.I);
          continue;
        }
        if (el.kind === 'thin' && el.pp) {
          // principal planes and pupils at their real places, z from the plane of the element
          const [zi, zo, zp, rp] = ld.z < 0 ? el.pp.front : el.pp.back,
            s = Math.sign(ld.z),
            k = 1 / Math.abs(ld.z),
            at = z => [lo.x + (ld.x / ld.z) * z, lo.y + (ld.y / ld.z) * z],
            [px, py] = at(zp);
          if (px * px + py * py > rp * rp) continue;
          const [hx, hy] = at(zi),
            ux = ld.x * k - hx / el.f,
            uy = ld.y * k - hy / el.f,
            Q = v3(hx - ux * zo * s, hy - uy * zo * s, 0).applyMatrix4(el.mt),
            d = v3(ux, uy, s).normalize().transformDirection(el.mt);
          push(P, Q, vis);
          st.push({ o: Q.addScaledVector(d, 0.002), d, I: r.I, n: r.n + 1 });
          continue;
        }
        if (el.kind === 'thin') {
          const rr = lo.x * lo.x + lo.y * lo.y;
          if (rr > el.r * el.r) continue;
          const s = Math.sign(ld.z),
            k = 1 / Math.abs(ld.z),
            d = v3(ld.x * k - lo.x / el.f, ld.y * k - lo.y / el.f, s)
              .normalize()
              .transformDirection(el.mt);
          go(d, r.I);
          continue;
        }
        const N = v3(0, 0, 1).transformDirection(el.mt),
          rf = r.d.clone().addScaledVector(N, -2 * r.d.dot(N));
        if (el.kind === 'mirror') {
          go(rf, r.I * 0.96);
          continue;
        }
        if (el.kind === 'split') {
          go(rf, r.I * el.R);
          go(r.d.clone(), r.I * (1 - el.R));
          continue;
        }
        if (el.kind === 'filter') {
          go(r.d.clone(), r.I * el.t);
        }
      }
    }
  }
  for (const k in segs) {
    const s = segs[k];
    if (!s.p.length) continue;
    const g = new LIB.LineSegmentsGeometry();
    g.setPositions(s.p);
    g.setColors(s.c);
    if (!LM.r) {
      LM.r = new LIB.LineMaterial({ vertexColors: true, linewidth: 1.7, transparent: true, opacity: 0.92, toneMapped: false });
      const r = cv.parentElement.getBoundingClientRect();
      LM.r.resolution.set(r.width, r.height);
    }
    const l = new LIB.LineSegments2(g, LM.r);
    l.raycast = () => {};
    l.frustumCulled = false;
    l.renderOrder = 2;
    gRays.add(l);
  }
  draw();
}
let bgc = new THREE.Color('#999');
const spot = it => {
  const h = hits.get(it.id);
  if (!h || !h.length) return null;
  let W = 0,
    x = 0,
    y = 0;
  for (const q of h) {
    W += q[4];
    x += q[0] * q[4];
    y += q[1] * q[4];
  }
  x /= W;
  y /= W;
  let r = 0,
    m = 0;
  for (const q of h) {
    const d = (q[0] - x) ** 2 + (q[1] - y) ** 2;
    r += d * q[4];
    m = Math.max(m, Math.sqrt(d));
  }
  return { x, y, rms: Math.sqrt(r / W), max: m, n: h.length, h };
};
function bestFocus(it) {
  const h = hits.get(it.id);
  if (!h || h.length < 3) return null;
  let W = 0,
    mx = 0,
    my = 0,
    mu = 0,
    mv = 0;
  for (const q of h) {
    const w = q[4];
    W += w;
    mx += q[0] * w;
    my += q[1] * w;
    mu += q[2] * w;
    mv += q[3] * w;
  }
  mx /= W;
  my /= W;
  mu /= W;
  mv /= W;
  let a = 0,
    b = 0;
  for (const q of h) {
    const w = q[4];
    a += w * ((q[0] - mx) * (q[2] - mu) + (q[1] - my) * (q[3] - mv));
    b += w * ((q[2] - mu) ** 2 + (q[3] - mv) ** 2);
  }
  return b < 1e-12 ? null : -a / b;
}
