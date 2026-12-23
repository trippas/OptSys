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

// ---- barrels of real lenses, axis +Z, looking up at +Y -----------------------------
// Rings [z0, z1, r at z0, r at z1, surface], merged. Surfaces:
//   knurl: fine straight knurl      ribs: wide ribs
//   grip: 9 finger cuts with knurl between them
//   zebra / zebra2: the black part and the white blocks of a two-colour ring
const SURF = {
  knurl: a => (Math.cos(a * 180) - 1) * 0.12,
  ribs: a => (((a * 48) / (2 * Math.PI)) % 1 < 0.55 ? 0 : -0.7),
  grip: a => {
    const p = (2 * Math.PI) / 9,
      u = Math.abs(((((a - Math.PI / 2) % p) + 1.5 * p) % p) - p / 2) / 0.16;
    return u < 1 ? -1.1 * (1 - u * u) : (Math.cos(a * 180) - 1) * 0.12;
  },
  zebra: a => (((a * 24) / (2 * Math.PI)) % 1 < 0.5 ? 0 : -0.6),
  zebra2: a => (((a * 24) / (2 * Math.PI)) % 1 < 0.5 ? -1.2 : 0.1),
};
const rings = (k, list, bore) =>
  geo('rings' + k, () => {
    const pos = [],
      nor = [],
      idx = [],
      quads = (n, a, b) => {
        const q = pos.length / 3;
        for (let i = 0; i <= n; i++)
          for (const [r, z, t, x, y, w] of [a(i), b(i)]) {
            const c = Math.cos(t),
              s = Math.sin(t);
            pos.push(r * c, r * s, z);
            nor.push(x * c - y * s, x * s + y * c, w);
          }
        for (let i = 0; i < n; i++) idx.push(q + i * 2, q + i * 2 + 2, q + i * 2 + 1, q + i * 2 + 1, q + i * 2 + 2, q + i * 2 + 3);
      };
    for (const [z0, z1, r0, r1, surf] of list) {
      const n = surf ? (surf === 'knurl' || surf === 'grip' ? 1080 : 720) : 96,
        f = SURF[surf] || (() => 0),
        t = i => (i * 2 * Math.PI) / n,
        at = (r, z) => i => {
          const R = r + f(t(i)),
            s = (f(t(i + 1)) - f(t(i - 1))) / (2 * t(1)) / R,
            c = (r0 - r1) / (z1 - z0),
            l = Math.hypot(1, s, c);
          return [R, z, t(i), 1 / l, -s / l, c / l];
        },
        inner = Math.min(bore, r0 - 1, r1 - 1),
        flat = (r, z, w, cut) => i => [r + (cut ? f(t(i)) : 0), z, t(i), 0, 0, w];
      quads(n, at(r0, z0), at(r1, z1));
      quads(n, flat(inner, z0, -1), flat(r0, z0, -1, 1));
      quads(n, flat(r1, z1, 1, 1), flat(inner, z1, 1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  });
// front or rear glass: [z of the vertex, radius, sagitta]; dir: +1 front, -1 rear
const glassCap = (k, [z, r, s], dir) =>
  geo(k, () => {
    const R = (r * r + s * s) / (2 * s),
      p = [];
    for (let i = 0; i <= 14; i++) {
      const x = (r * i) / 14;
      p.push([x, z - dir * (R - Math.sqrt(R * R - x * x))]);
    }
    p.push([r, z - dir * (s + 1.5)], [0, z - dir * (s + 1.5)]);
    const g = latheY(p, 64);
    g.rotateX(Math.PI / 2);
    return g;
  });
// n blades at z, out to radius r, closed to an opening of radius R
const irisBlades = (k, z, r, R, n) =>
  geo(k, () => {
    const s = new THREE.Shape(),
      h = new THREE.Path();
    s.absarc(0, 0, r, 0, 2 * Math.PI, false);
    for (let i = 0; i < n; i++) h[i ? 'lineTo' : 'moveTo'](R * Math.cos((-2 * i * Math.PI) / n), R * Math.sin((-2 * i * Math.PI) / n));
    h.closePath();
    s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 40 });
    g.translate(0, 0, z - 0.1);
    return g;
  });
const ENGRAVE = 'Arial, Helvetica, sans-serif';
// Engraved cone or flat ring that looks to the front, from radius r0 at z0 to r1 at z1.
// txt: [text, angle clockwise from the top, height in mm]
const nameCone = (k, r0, z0, r1, z1, txt, o = {}) => ({
  geo: geo('ncone' + k, () => {
    const g = new THREE.RingGeometry(r0, r1, 96, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, z0 + ((Math.hypot(p.getX(i), p.getY(i)) - r0) / (r1 - r0)) * (z1 - z0));
    g.computeVertexNormals();
    return g;
  }),
  mat: o.bg || '#1b1c1e',
  tex: {
    k: 'ncone' + k,
    w: 1024,
    h: 1024,
    draw: g => {
      const u = 512 / r1; // pixels per mm; the uv of a ring cover its outer square
      g.fillStyle = o.bg || '#1b1c1e';
      g.fillRect(0, 0, 1024, 1024);
      g.fillStyle = o.ink || '#f2f2ee';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const [t, a, h, bold = ''] of txt) {
        g.font = `${bold} ${h * u * 1.35}px ${ENGRAVE}`;
        const R = o.R || (r0 + r1) / 2,
          w = [...t].map(c => g.measureText(c).width / u + 0.2 * h);
        let x = -w.reduce((p, q) => p + q, 0) / 2;
        [...t].forEach((c, i) => {
          g.save();
          g.translate(512, 512);
          g.rotate((a * Math.PI) / 180 + (x + w[i] / 2) / R);
          g.fillText(c, 0, -R * u);
          g.restore();
          x += w[i];
        });
      }
    },
  },
});
// Engraved band around a barrel of radius R, from z0 to z1. txt: [text, degrees from
// the top towards +X, height in mm]. down: it reads with the front down.
const wrapText = (k, R, z0, z1, txt, o = {}) => ({
  geo: geo(`wrap${R},${z0},${z1},${!!o.down}`, () => {
    const n = 180,
      pos = [],
      nor = [],
      uv = [],
      idx = [];
    for (let i = 0; i <= n; i++) {
      const t = -Math.PI + (2 * Math.PI * i) / n,
        s = Math.sin(t),
        c = Math.cos(t);
      for (const j of [0, 1]) {
        pos.push((R + 0.04) * s, (R + 0.04) * c, j ? z0 : z1);
        nor.push(s, c, 0);
        uv.push(o.down ? i / n : 1 - i / n, o.down ? j : 1 - j);
      }
      if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }),
  mat: o.bg || '#232427',
  tex: {
    k: 'wrap' + k,
    w: 4096,
    h: Math.max(32, Math.round((4096 * (z1 - z0)) / (2 * Math.PI * R))),
    draw: g => {
      const u = 4096 / (2 * Math.PI * R),
        s = o.down ? 1 : -1;
      g.fillStyle = o.bg || '#232427';
      g.fillRect(0, 0, 4096, g.canvas.height);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const [t, a, h, ink] of txt) {
        g.fillStyle = ink || o.ink || '#f2f2ee';
        g.font = `${h * u * 1.35}px ${ENGRAVE}`;
        for (const q of [-360, 0, 360]) g.fillText(t, 2048 + (s * (a + q) * 4096) / 360, g.canvas.height / 2);
      }
    },
  },
});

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
