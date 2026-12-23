// Shapes the parts draw by themselves, thick lenses, and the hardware of the
// catalog turned into pieces. Uses the hardware shapes of viewer/src/geo.js.

// ---- lenses -----------------------------------------------------------
const GN = 1.517; // BK7
const LENSF = p => (p.shape === 'pv' || p.shape === 'bv' ? -1 : 1);
// R > 0: convex outward. 1 = back face (-Z), 2 = front face (+Z)
function lensSpec(p, D) {
  const f = p.f || 100,
    ed = p.ed || 3, // edge thickness
    min = (D / 2) * 1.03;
  let R1 = 0,
    R2 = 0;
  if (p.shape === 'pc') R2 = (GN - 1) * f;
  else if (p.shape === 'bc') R1 = R2 = 2 * (GN - 1) * f;
  else if (p.shape === 'pv') R2 = -(GN - 1) * f;
  else R1 = R2 = -2 * (GN - 1) * f;
  const clip = R => (R && Math.abs(R) < min ? Math.sign(R) * min : R),
    bad = (R1 && Math.abs(R1) < min) || (R2 && Math.abs(R2) < min); // that curve does not exist at this diameter
  R1 = clip(R1);
  R2 = clip(R2);
  const sg = (R, r) => (R ? Math.sign(R) * (Math.abs(R) - Math.sqrt(R * R - r * r)) : 0), // sagitta
    s1 = sg(R1, D / 2),
    s2 = sg(R2, D / 2);
  return { D, R1, R2, s1, s2, ed, bad, f, sg };
}
const lensGeo = L =>
  geo(`lens${L.D},${L.ed},${L.R1.toFixed(2)},${L.R2.toFixed(2)}`, () => {
    const p = [],
      n = 16,
      h = L.D / 2;
    for (let i = 0; i <= n; i++) {
      const r = (h * i) / n;
      p.push([r, -(L.s1 - L.sg(L.R1, r))]);
    }
    for (let i = n; i >= 0; i--) {
      const r = (h * i) / n;
      p.push([r, L.ed + L.s2 - L.sg(L.R2, r)]);
    }
    const g = latheY(p, 56);
    g.rotateX(Math.PI / 2);
    return g;
  });
const lensOpt = (it, D) =>
  it.p.model === 'ideal'
    ? [{ kind: 'thin', z: 1.5, r: D / 2 - 0.05, f: it.p.f * LENSF(it.p) }]
    : [{ kind: 'thick', L: lensSpec(it.p, D), r: D / 2 - 0.05 }];

// ---- simple shapes, axis +Z ---------------------------------------------
const latheZ = (k, p, n = 36) =>
  geo(k, () => {
    const g = latheY(p, n);
    g.rotateX(Math.PI / 2);
    return g;
  });
const boxG = (k, x, y, z, c) =>
  geo(k, () => {
    const g = new THREE.BoxGeometry(x, y, z);
    g.translate(...c);
    return g;
  });
const discZ = (k, d, t, z0 = 0) =>
  geo(k, () => {
    const g = cyl(d / 2, t, z0, 48);
    g.rotateX(Math.PI / 2);
    return g;
  });
const waveColor = w => {
  let r = 0,
    g = 0,
    b = 0;
  if (w < 440) {
    r = (440 - w) / 60;
    b = 1;
  } else if (w < 490) {
    g = (w - 440) / 50;
    b = 1;
  } else if (w < 510) {
    g = 1;
    b = (510 - w) / 20;
  } else if (w < 580) {
    r = (w - 510) / 70;
    g = 1;
  } else if (w < 645) {
    r = 1;
    g = (645 - w) / 65;
  } else r = 1;
  r = Math.min(1, r);
  return new THREE.Color(r * 0.95 + 0.05, g * 0.9 + 0.03, b * 0.95 + 0.05);
};

// ---- hardware of a catalog entry -> [{ geo, mat, m, grp, out, name }] -------
// `out`: way out when the part is exploded. `knob`: a printed knob, from the catalog.
const NUT_IN_KNOB = { 3: 2.9, 4: 3.4 }; // nut centre below the head of the screw
function hardware(list) {
  const o = [];
  for (const h of list) {
    const { k, d, l, p, u, e, grp, ref } = h,
      U = v3(...u),
      n = u.map(x => -x),
      N = v3(...n),
      push = (kind, d, l, e, m, out, name) => {
        for (const [g, mt, dy] of HWG[kind](d, l, e)) o.push({ geo: g, mat: mt, m: dy ? mul(m, T(0, dy, 0)) : m, grp, out, name: null });
        o[o.length - 1].name = name || hwName({ k: kind, d, l, e });
      };
    if (k === 'cap' || k === 'csk' || k === 'hexh') push(k, d, l, e, along(p, n), N.clone().multiplyScalar(l + 10));
    else if (k === 'kcap') {
      const M = along(p, n);
      push('cap', d, l, e, M, N.clone().multiplyScalar(l + 12));
      push('nut', d, 0, e, mul(M, T(0, -NUT_IN_KNOB[d], 0)), N.clone().multiplyScalar(l - 6));
      o.push({
        knob: `knob_m${d}_${e}`,
        m: mul(M, RX(-Math.PI / 2)),
        grp,
        out: N.clone().multiplyScalar(l + 4),
        name: L(`Printed knob M${d}, Ø${e}`, `Perilla impresa M${d}, Ø${e}`),
      });
    } else if (k === 'step') {
      // screw of two diameters
      const M = along(p, n),
        out = N.clone().multiplyScalar(l + h.l2 + 10);
      if (h.hh) o.push({ geo: geo(`sh${h.hd},${h.hh}`, () => hexPrism(h.hd, h.hh, 0)), mat: 'steel', m: M, grp, out, name: null });
      o.push(
        { geo: geo(`st${d},${l}`, () => shaft(d, l, -l)), mat: 'steel_r', m: M, grp, out, name: null },
        {
          geo: geo(`st${h.d2},${h.l2}`, () => shaft(h.d2, h.l2, -h.l2)),
          mat: 'steel_r',
          m: mul(M, T(0, -l, 0)),
          grp,
          out,
          name: hwName(h),
        },
      );
    } else if (k === 'nut') push(k, d, 0, e, along(p, u, ref), Math.abs(u[2]) > 0.7 ? U.clone().multiplyScalar(16) : v3(0, 0, 20));
    else {
      const e1 = k === 'ring' && !Array.isArray(e) ? [d * 0.5, 'st'] : e;
      push(
        k,
        d,
        l,
        e1,
        along(p, u, ref),
        k === 'ball' ? v3(0, 0, 14) : U.clone().multiplyScalar(k === 'tube' ? 26 : k === 'grub' ? l + 12 : 16),
      );
    }
  }
  return o;
}

// ---- names -----------------------------------------------------------------
const typeStd = (t, p) => {
  const y = TYPES[t];
  return typeof y.std === 'function' ? y.std(p) : y.std || p.std || p.ab || '';
};
const varKey = t => Object.keys(TYPES[t].v || {})[0];
const itemName = it => {
  const y = TYPES[it.t],
    k = varKey(it.t),
    o = k && y.v[k].find(q => q[0] === it.p[k]);
  let s = y.n;
  if (o) s += ' · ' + o[1];
  if (it.t === 'lens') s += ` · f ${LENSF(it.p) < 0 ? '−' : ''}${it.p.f}`;
  if (it.p.L) s += ` · ${it.p.L}`;
  return s;
};
