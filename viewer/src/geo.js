const { Vector3: V3, Matrix4: M4, Quaternion: Q4 } = THREE;
const v3 = (x, y, z) => new V3(x, y, z),
  T = (x, y, z) => new M4().makeTranslation(x, y, z),
  RX = a => new M4().makeRotationX(a),
  RY = a => new M4().makeRotationY(a),
  RZ = a => new M4().makeRotationZ(a);
const mul = (...m) => m.reduce((a, b) => a.clone().multiply(b)),
  D2R = Math.PI / 180,
  fmt = (x, n = 1) => (+x.toFixed(n)).toString().replace('.', LANG === 'es' ? ',' : '.');
const YZ = v3(0, 1, 0),
  ZZ = v3(0, 0, 1);
// matrix that takes local +Y to the direction u, at p
const along = (p, u, ref) => {
  const y = v3(...u).normalize();
  let x = ref ? v3(...ref) : Math.abs(y.z) < 0.7 ? v3(0, 0, 1) : v3(1, 0, 0);
  x.addScaledVector(y, -x.dot(y)).normalize();
  return new M4().makeBasis(x, y, v3().crossVectors(x, y)).setPosition(p[0], p[1], p[2]);
};
const v3z = new V3();

// ---- materials ------------------------------------------------
const COL = {
  body: '#3b3f45',
  second: '#d8500f',
  third: '#0f7482',
  dark: '#26282b',
  white: '#f1efe8',
  aluminium: '#a3a8ad',
  steel: '#c3c7cb',
  blackox: '#303236',
  brass: '#b98a35',
  ptfe: '#f3f2ec',
  glass: '#a9d9e6',
  mirror: '#e8eef2',
  card: '#f4f2ea',
  rubber: '#3b3b3b',
  magnet: '#d7d9da',
};
const MATS = {};
let threadTex = null;
function bumpTex() {
  if (threadTex) return threadTex;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 32;
  const g = c.getContext('2d');
  for (let y = 0; y < 32; y++) {
    const k = (Math.abs(y / 16 - 1) * 255) | 0;
    g.fillStyle = `rgb(${k},${k},${k})`;
    g.fillRect(0, y, 4, 1);
  }
  threadTex = new THREE.CanvasTexture(c);
  threadTex.wrapS = threadTex.wrapT = THREE.RepeatWrapping;
  return threadTex;
}
function mat(name, state = '') {
  const k = name + '|' + state;
  if (MATS[k]) return MATS[k];
  const metal = { steel: [1, 0.28], blackox: [0.85, 0.42], brass: [1, 0.32], aluminium: [1, 0.42], magnet: [1, 0.15] }[name],
    threaded = name.endsWith('_r'),
    base = threaded ? name.slice(0, -2) : name;
  const mm = metal || { steel: [1, 0.32], blackox: [0.85, 0.45] }[base];
  let m;
  if (base === 'glass')
    m = new THREE.MeshPhysicalMaterial({
      color: COL.vidrio,
      roughness: 0.03,
      metalness: 0,
      transparent: true,
      opacity: 0.42,
      envMapIntensity: 1.8,
      clearcoat: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  else if (base === 'mirror') m = new THREE.MeshStandardMaterial({ color: COL.espejo, metalness: 1, roughness: 0.04 });
  else
    m = new THREE.MeshStandardMaterial({
      color: COL[base] || base,
      metalness: mm ? mm[0] : 0,
      roughness: mm ? mm[1] : base === 'ptfe' ? 0.35 : base === 'rubber' ? 0.9 : 0.62,
    });
  if (threaded) {
    m.bumpMap = bumpTex();
    m.bumpScale = 1.6;
  }
  if (state.includes('s')) {
    m.emissive = new THREE.Color('#ff7a1a');
    m.emissiveIntensity = mm ? 0.09 : 0.16;
  }
  if (state.includes('b')) {
    m.emissive = new THREE.Color('#e3122a');
    m.emissiveIntensity = 0.55;
  }
  if (state.includes('x') && !mm && !['glass', 'mirror', 'ptfe', 'card'].includes(base)) {
    m.transparent = true;
    m.opacity = 0.26;
    m.depthWrite = false;
  }
  return (MATS[k] = m);
}

// ---- hardware geometry (axis +Y) ---------------------------
const GEO = {},
  geo = (k, f) => GEO[k] || (GEO[k] = f());
const NUTAF = { 2: 4, 2.5: 5, 3: 5.5, 4: 7, 5: 8, 6: 10 },
  NUTT = { 2: 1.6, 2.5: 2, 3: 2.3, 4: 3.15, 5: 4, 6: 5.2 },
  CAPD = { 2: 3.8, 2.5: 4.5, 3: 5.5, 4: 7, 5: 8.5, 6: 10 },
  PIT = { 2: 0.4, 2.5: 0.45, 3: 0.5, 4: 0.7, 5: 0.8, 6: 1 };
const cyl = (r, h, y0, n = 20, r2 = r) => {
  const g = new THREE.CylinderGeometry(r2, r, h, n);
  g.translate(0, y0 + h / 2, 0);
  return g;
};
const shaft = (d, l, y0) => {
  const g = cyl(d / 2, l, y0, 18),
    u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setY(i, (u.getY(i) * l) / PIT[Math.round(d)] || 0);
  return g;
};
const merge = a => LIB.mergeGeometries(a.map(g => (g.index ? g.toNonIndexed() : g)));
// the profile may run either way: corrected so the faces look outward
const latheY = (p, n = 28) => {
  let A = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    A += a[0] * b[1] - b[0] * a[1];
  }
  const q = A < 0 ? p.slice().reverse() : p;
  const g = [];
  for (let i = 0; i < q.length - 1; i++) {
    if (Math.hypot(q[i][0] - q[i + 1][0], q[i][1] - q[i + 1][1]) < 1e-6) continue;
    g.push([q[i], q[i + 1]]);
  }
  // flat normals across a kink, smooth when the angle is small
  const pos = [],
    nor = [],
    idx = [];
  const nn = g.map(([a, b]) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy);
    return [dy / l, -dx / l];
  });
  const uv = [];
  g.forEach(([a, b], i) => {
    const pr = nn[i - 1],
      nx = nn[i + 1],
      me = nn[i],
      sm = o => (o && o[0] * me[0] + o[1] * me[1] > 0.9 ? [(o[0] + me[0]) / 2, (o[1] + me[1]) / 2] : me),
      na = sm(pr),
      nb = sm(nx),
      k = pos.length / 3;
    for (let j = 0; j <= n; j++) {
      const t = (j / n) * 2 * Math.PI,
        c = Math.cos(t),
        s = Math.sin(t);
      pos.push(a[0] * c, a[1], a[0] * s, b[0] * c, b[1], b[0] * s);
      nor.push(na[0] * c, na[1], na[0] * s, nb[0] * c, nb[1], nb[0] * s);
      uv.push(j / n, 0, j / n, 1);
    }
    for (let j = 0; j < n; j++) {
      const q = k + j * 2;
      idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
    }
  });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  G.setIndex(idx);
  return G;
};
const hexPrism = (af, h, y0, hole) => {
  const s = new THREE.Shape(),
    r = af / Math.sqrt(3);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a));
  }
  s.closePath();
  if (hole) {
    const p = new THREE.Path();
    p.absarc(0, 0, hole / 2, 0, Math.PI * 2, true);
    s.holes.push(p);
  }
  const b = Math.min(0.25, h / 6),
    g = new THREE.ExtrudeGeometry(s, {
      depth: h - 2 * b,
      bevelEnabled: !hole || true,
      bevelSize: b,
      bevelThickness: b,
      bevelOffset: -b,
      bevelSegments: 1,
      curveSegments: 14,
    });
  g.translate(0, 0, b);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  return g;
};
const ringY = (od, id, h, y0 = 0, n = 36) =>
  latheY(
    [
      [id / 2, y0],
      [od / 2 - 0.15, y0],
      [od / 2, y0 + 0.15],
      [od / 2, y0 + h - 0.15],
      [od / 2 - 0.15, y0 + h],
      [id / 2, y0 + h],
      [id / 2, y0],
    ],
    n,
  );
const socketHead = (D, h, k) =>
  merge([
    latheY(
      [
        [k / 1.73, h],
        [D / 2 - 0.35, h],
        [D / 2, h - 0.35],
        [D / 2, 0],
        [0, 0],
      ],
      26,
    ),
    (() => {
      const g = new THREE.CircleGeometry(k / 1.73, 6);
      g.rotateX(-Math.PI / 2);
      g.translate(0, h * 0.45, 0);
      return g;
    })(),
    (() => {
      const g = new THREE.CylinderGeometry(k / 1.73, k / 1.73, h * 0.55, 6, 1, true);
      g.scale(-1, 1, 1);
      g.translate(0, h * 0.725, 0);
      return g;
    })(),
  ]);
const HWG = {
  // each one: parts [geometry, material]; origin and axis are explained in place()
  cap: (d, l) => [
    [geo(`caph${d}`, () => socketHead(CAPD[d], d, 0.8 * d)), 'blackox'],
    [geo(`caps${d},${l}`, () => shaft(d, l, -l)), 'blackox_r'],
  ],
  csk: (d, l) => [
    [
      geo(`cskh${d}`, () =>
        merge([
          latheY(
            [
              [d * 0.4, 0],
              [d, 0],
              [d / 2, -d / 2],
              [0, -d / 2],
            ],
            26,
          ),
          (() => {
            const g = new THREE.CircleGeometry(d * 0.4, 6);
            g.rotateX(-Math.PI / 2);
            g.translate(0, -d * 0.25, 0);
            return g;
          })(),
        ]),
      ),
      'blackox',
    ],
    [geo(`csks${d},${l}`, () => shaft(d, l - d / 2, -l)), 'blackox_r'],
  ],
  hexh: (d, l) => [
    [geo(`hxh${d}`, () => hexPrism(NUTAF[d], d * 0.7, 0)), 'steel'],
    [geo(`hxs${d},${l}`, () => shaft(d, l, -l)), 'steel_r'],
  ],
  grub: (d, l) => [
    [geo(`gr${d},${l}`, () => shaft(d, l - 0.4, 0)), 'blackox_r'],
    [
      geo(`grt${d}`, () => {
        const a = latheY(
            [
              [d * 0.29, 0.4],
              [d * 0.4, 0.4],
              [d / 2, 0],
            ],
            18,
          ),
          b = new THREE.CircleGeometry(d * 0.29, 6);
        b.rotateX(-Math.PI / 2);
        b.translate(0, -d * 0.35, 0);
        return merge([a, b]);
      }),
      'blackox',
      l - 0.4,
    ],
  ],
  nut: d => [[geo(`nut${d}`, () => hexPrism(NUTAF[d], NUTT[d], -NUTT[d] / 2, d * 0.86)), 'steel']],
  ball: d => [[geo(`ball${d}`, () => new THREE.SphereGeometry(d / 2, 22, 16)), 'steel']],
  rod: (d, l) => [
    [
      geo(`rod${d},${l}`, () =>
        latheY(
          [
            [0, 0],
            [d / 2 - 0.3, 0],
            [d / 2, 0.3],
            [d / 2, l - 0.3],
            [d / 2 - 0.3, l],
            [0, l],
          ],
          d > 5 ? 28 : 16,
        ),
      ),
      'steel',
    ],
  ],
  tube: (d, l) => [[geo(`tube${d},${l}`, () => ringY(d, d / 2, l, 0, 20)), 'ptfe']],
  mag: (d, l) => [
    [
      geo(`mag${d},${l}`, () =>
        latheY(
          [
            [0, 0],
            [d / 2, 0],
            [d / 2, l - 0.2],
            [d / 2 - 0.2, l],
            [0, l],
          ],
          22,
        ),
      ),
      'magnet',
    ],
  ],
  torus: (d, r) => [
    [
      geo(`tor${d},${r}`, () => {
        const g = new THREE.TorusGeometry(r, d / 2, 14, 60);
        g.rotateX(Math.PI / 2);
        return g;
      }),
      'ptfe',
    ],
  ],
  slide: (a, t) => [
    [
      geo(`sl${a},${t}`, () => {
        const g = new THREE.BoxGeometry(a, t, a);
        g.translate(0, t / 2, 0);
        return g;
      }),
      'glass',
    ],
  ],
  ring: (d, h, e) => [[geo(`ring${d},${h},${e[0]}`, () => ringY(d, e[0], h)), e[1] === 'br' ? 'brass' : 'steel']],
  spring: (d, l, e) => [
    [
      geo(`spr${d},${l},${e}`, () => {
        const w = e || 0.5,
          r = d / 2 - w / 2,
          n = Math.max(4, Math.round(l / (w * 2.6))),
          pts = [];
        for (let i = 0; i <= n * 14; i++) {
          const a = (i / 14) * 2 * Math.PI;
          pts.push(v3(r * Math.cos(a), w / 2 + ((l - w) * i) / (n * 14), r * Math.sin(a)));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 14, w / 2, 6);
      }),
      'steel',
    ],
  ],
};
