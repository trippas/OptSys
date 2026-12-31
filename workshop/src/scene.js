// The bench: 3D scene, part graph, sockets, and the drawing of each part.
let S = { board: { w: 600, d: 450 }, collar: false, items: [], map: new Map(), rays: null, guide: null }, // rays: options, in rays.js; guide: a diagram, in diagram.js
  sel = null, // the selected part
  many = [], // or the ids of several (group.js)
  seq = 1;
// the page itself: {{english|español}} in its HTML
(() => {
  const pick = s => s.replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (_, en, es) => L(en, es)),
    walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  document.documentElement.lang = LANG;
  document.title = L('OptSys workshop', 'Taller OptSys');
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeName === 'SCRIPT') continue;
    if (n.nodeType === 3) {
      if (n.data.includes('{{') && n.parentNode.nodeName !== 'SCRIPT') n.data = pick(n.data);
    } else for (const a of n.attributes) if (a.value.includes('{{')) a.value = pick(a.value);
  }
})();
const $ = s => document.querySelector(s),
  esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const opts = { rays: true, hw: true, xray: false, chk: true, guide: true };
// A colour of the page as rgb(...): canvas and three.js do not read light-dark()
const probe = document.body.appendChild(document.createElement('i'));
probe.hidden = true;
const cssv = n => {
  probe.style.color = `var(${n})`;
  return getComputedStyle(probe).color;
};
let dirty = true;
const draw = () => {
  dirty = true;
};

// ---- engine -----------------------------------------------------
const cv = $('#cv'),
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.86;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
THREE.Mesh.prototype.raycast = LIB.acceleratedRaycast;
const pm = new THREE.PMREMGenerator(renderer),
  envT = pm.fromScene(new LIB.RoomEnvironment(), 0.03).texture;
const scene = new THREE.Scene(),
  scene2 = new THREE.Scene();
for (const s of [scene, scene2]) {
  s.environment = envT;
  s.environmentIntensity = 0.5;
}
// two cameras: with perspective, and flat, where sizes and distances look the same near and far
const eye = new THREE.PerspectiveCamera(32, 1, 5, 8000),
  FLAT = { half: 200, far: 2500 }, // half the height it sees at zoom 1, and its distance to the target
  flat = new THREE.OrthographicCamera(-1, 1, FLAT.half, -FLAT.half, 1, 8000);
let cam = eye;
cam.position.set(-420, 420, 620);
const ctl = new LIB.OrbitControls(cam, cv);
ctl.enableDamping = false;
ctl.maxPolarAngle = Math.PI * 0.55;
ctl.minDistance = 40;
ctl.maxDistance = 3500;
ctl.target.set(0, 70, 0);
ctl.zoomToCursor = true;
ctl.minZoom = 0.2;
ctl.maxZoom = 40;
ctl.addEventListener('change', draw);
const sun = new THREE.DirectionalLight('#fff6ea', 2.9);
sun.position.set(-320, 720, 380);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.6;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#dfe9ff', 0.55);
fill.position.set(500, 260, -420);
scene.add(fill);
const sun2 = new THREE.DirectionalLight('#fff6ea', 2.4);
sun2.position.set(-60, 120, 90);
scene2.add(sun2);
const gBoard = new THREE.Group(),
  gItems = new THREE.Group(),
  gBatch = new THREE.Group(),
  gRays = new THREE.Group(),
  gMark = new THREE.Group(),
  gGuide = new THREE.Group();
scene.add(gBoard, gItems, gBatch, gRays, gMark, gGuide);
const size = () => {
  const r = cv.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  eye.aspect = r.width / Math.max(1, r.height);
  flat.right = FLAT.half * eye.aspect;
  flat.left = -flat.right;
  if (document.body.classList.contains('insp')) {
    r.width > 620
      ? eye.setViewOffset(r.width, r.height, -135, 0, r.width, r.height)
      : eye.setViewOffset(r.width, r.height, 0, r.height * 0.22, r.width, r.height);
  } else eye.clearViewOffset();
  eye.updateProjectionMatrix();
  flat.updateProjectionMatrix();
  for (const m of Object.values(LM)) m.resolution.set(r.width, r.height);
  draw();
};
const LM = {};
// the camera at `d` (a unit vector) from the target, seeing `half` mm up and down from it
function aim(d, half) {
  const far = cam === flat ? FLAT.far : half / Math.tan((eye.fov * D2R) / 2);
  cam.position.copy(ctl.target).addScaledVector(d, far);
  if (cam === flat) {
    flat.zoom = Math.min(ctl.maxZoom, Math.max(ctl.minZoom, FLAT.half / half));
    flat.updateProjectionMatrix();
  }
  ctl.update();
  cam.updateMatrixWorld();
  draw();
}
// the other camera, looking at the same place from the same side
function perspective(on) {
  if (on === (cam === eye)) return;
  const d = cam.position.clone().sub(ctl.target),
    half = cam === flat ? FLAT.half / flat.zoom : d.length() * Math.tan((eye.fov * D2R) / 2);
  cam = ctl.object = on ? eye : flat;
  aim(d.normalize(), half);
}

// ---- light ------------------------------------------
// The rays go on a layer of their own, where their light adds up: blue, green and red in one
// place are white, whatever is drawn first. Then the layer goes over the picture: the colour
// of the sum, as solid as that many rays drawn one over the other. Pale light gets a dark
// edge, or it would be lost on a light background.
const rayL = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }),
  onlyDepth = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }),
  rayQ = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { t: { value: rayL.texture }, a: { value: 1 }, px: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 p; void main() { p = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform sampler2D t; uniform float a; uniform vec2 px; varying vec2 p;
        float top(vec3 c) { return max(c.r, max(c.g, c.b)); }
        float solid(vec3 c) { return 1.0 - pow(1.0 - a, top(c) / a); }
        void main() {
          vec3 c = texture2D(t, p).rgb;
          float k = solid(c), e = 0.0;
          for (int i = 0; i < 8; i++) {
            float w = float(i) * 0.7853982;
            vec3 q = texture2D(t, p + px * vec2(cos(w), sin(w))).rgb;
            e = max(e, solid(q) * smoothstep(0.5, 0.85, min(q.r, min(q.g, q.b)) / max(top(q), 1e-5)));
          }
          e *= 0.55 * (1.0 - k);
          if (k + e < 0.002) discard;
          gl_FragColor = vec4((c / max(top(c), 1e-5) * k + 0.02 * e) / (k + e), k + e);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  ),
  rayCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  rayS = new THREE.Vector2();
rayQ.frustumCulled = false;
function paint() {
  gRays.visible = false;
  renderer.render(insp ? scene2 : scene, cam);
  gRays.visible = true;
  if (insp || !gRays.children.length) return;
  renderer.getDrawingBufferSize(rayS);
  if (rayL.width !== rayS.x || rayL.height !== rayS.y) rayL.setSize(rayS.x, rayS.y);
  // what hides the rays: everything but glass and what is seen through
  const off = [gRays, gMark, gGuide];
  scene.traverse(o => o.isMesh && [].concat(o.material)[0].transparent && off.push(o));
  const was = off.map(o => o.visible);
  for (const o of off) o.visible = false;
  scene.overrideMaterial = onlyDepth;
  renderer.setRenderTarget(rayL);
  renderer.render(scene, cam);
  scene.overrideMaterial = null;
  off.forEach((o, i) => (o.visible = was[i]));
  renderer.autoClear = false;
  renderer.render(gRays, cam);
  renderer.setRenderTarget(null);
  const u = rayQ.material.uniforms;
  u.a.value = LM.r.opacity;
  u.px.value.set(1, 1).multiplyScalar(1.5 * renderer.getPixelRatio()).divide(rayS);
  renderer.render(rayQ, rayCam);
  renderer.autoClear = true;
}

// ---- meshes ------------------------------------------
// Printed parts are black here, as the owner prints them, whatever their `mat`; marks and digits stay
// 'white'. The viewer keeps its colours (COL, viewer/src/geo.js), which tell the pieces apart.
for (const k of ['body', 'second', 'third', 'dark']) COL[k] = '#222325';
const PARTS = {},
  wait = {};
const b64 = (s, A) => {
  const b = atob(s),
    u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new A(u.buffer);
};
function loadPart(id) {
  if (PARTS[id]) return PARTS[id];
  if (!wait[id])
    wait[id] = fetch('parts/' + id + '.json')
      .then(r => {
        if (!r.ok) throw Error(r.status);
        return r.json();
      })
      .then(f => {
        const geos = f.m.map(m => {
          const g = new THREE.BufferGeometry(),
            q = b64(m.p, Uint16Array),
            p = new Float32Array(q.length);
          for (let i = 0; i < q.length; i++) p[i] = q[i] * m.sc[i % 3] + m.lo[i % 3];
          g.setAttribute('position', new THREE.BufferAttribute(p, 3));
          g.setAttribute('normal', new THREE.BufferAttribute(b64(m.n, Int8Array), 3, true));
          g.setIndex(new THREE.BufferAttribute(b64(m.i, m.w === 2 ? Uint16Array : Uint32Array), 1));
          return g;
        });
        PARTS[id] = f.b.map(b => ({ geo: geos[b.i], m: new M4().set(...b.m), mat: b.mat, grp: b.grp }));
      })
      .catch(e => {
        delete wait[id];
        toast(
          L(
            `Part ${id} did not load. Check the connection and try again.`,
            `No se pudo cargar la pieza ${id}. Revisá la conexión y volvé a intentar.`,
          ),
        );
        throw e;
      });
  return null;
}
const bvh = g => {
  if (!g.boundsTree) g.boundsTree = new LIB.MeshBVH(g);
  return g.boundsTree;
};

// ---- part graph -----------------------------------------------------
const kids = id => S.items.filter(i => i.par === id);
const sockCache = new Map();
function sockets(it) {
  let s = sockCache.get(it.id);
  if (s) return s;
  s = (TYPES[it.t].sk?.(it) || []).slice();
  const P = postOf(it);
  if (P) {
    const base = baseOf(it),
      top = P.y,
      sp = solvePost(top - base);
    if (sp) {
      const lo = world(it).clone().invert();
      const m = mul(lo, T(P.x, base, P.z));
      s.push({
        k: 'post',
        kind: 'pst',
        m: T(m.elements[12], m.elements[13], m.elements[14]),
        ax: 'y',
        lin: [sp.hh + (S.collar ? 10 : 0), Math.max(sp.hh + 12, top - base - 2)],
        n: L('On the post', 'Sobre el post'),
      });
    }
  }
  sockCache.set(it.id, s);
  return s;
}
const sockOf = it => {
  const h = S.map.get(it.par);
  return h && sockets(h).find(s => s.k === it.sk);
};
const slideM = (sk, it) => (sk.lin ? (sk.ax === 'y' ? T(0, it.s || 0, 0) : T(0, 0, it.s || 0)) : new M4());
// on the rods, it cannot turn: its post, its foot or its case holds it
const held = it => !!TYPES[it.t].post?.(it) || !!TYPES[it.t].stays?.(it);
function localM(it, sk) {
  const y = TYPES[it.t],
    off = y.off ? y.off(it, sk) : new M4(),
    yaw = RY((it.r || 0) * D2R);
  if (sk.kind === 'm6' || sk.kind === 'ptop') {
    const p = y.post?.(it) || [0, 0, 0];
    return mul(sk.kind === 'm6' ? T(0, it.y || 60, 0) : new M4(), yaw, T(-p[0], sk.kind === 'm6' ? 0 : -p[1], -p[2]));
  }
  if (sk.ax === 'y' || sk.kind === 'plat') return mul(slideM(sk, it), yaw, off);
  // with a post, its base stays down
  return mul(slideM(sk, it), RZ(held(it) ? 0 : (it.a || 0) * D2R), it.f ? RY(Math.PI) : new M4(), it.f && it.t === 'lens' ? T(0, 0, -3) : new M4(), off);
}
const Wc = new Map();
function world(it) {
  let w = Wc.get(it.id);
  if (w) return w;
  const h = S.map.get(it.par);
  if (!h) w = mul(T(it.x || 0, it.y ?? 0, it.z || 0), RY((it.r || 0) * D2R));
  else {
    const sk = (TYPES[h.t].sk?.(h) || []).find(s => s.k === it.sk) || (it.sk === 'post' ? sockets(h).find(s => s.k === 'post') : null);
    w = sk ? mul(world(h), sk.m, localM(it, sk)) : world(h).clone();
    it._dep = sk?.dep || 0;
  }
  Wc.set(it.id, w);
  return w;
}
const rootOf = it => {
  while (it.par) it = S.map.get(it.par);
  return it;
};
const isDesc = (a, b) => {
  for (let i = a; i; i = S.map.get(i.par)) if (i.id === b.id) return true;
  return false;
};
function baseOf(it) {
  for (let i = it; i; i = S.map.get(i.par)) {
    const sk = i.par && S.map.get(i.par);
    if (sk && i.sk === 'm6') {
      const e = mul(world(sk), TYPES[sk.t].sk(sk).find(s => s.k === 'm6').m).elements;
      return e[13];
    }
  }
  return !it.par && it.base ? 10 : 0;
}
function postOf(it) {
  const y = TYPES[it.t];
  if (!y.post) return null;
  if (onTop(it)) return null;
  const p = y.post(it);
  if (!p) return null;
  return v3(...p).applyMatrix4(world(it));
}
const PL = [30, 40, 50, 60, 75, 100, 125, 150, 200, 250],
  PH = [75, 50, 40, 30];
function solvePost(H) {
  for (const hh of PH) {
    if (hh > H - 12) continue;
    for (let i = PL.length; i--;) {
      const L = PL[i];
      if (L <= H - 8 && hh - (H - L) >= 15) return { L, hh };
    }
  }
  return null;
}
const hole = (x, z) => {
  const { w, d } = S.board,
    ox = -w / 2 + 12.5,
    oz = -d / 2 + 12.5,
    ix = Math.round((x - ox) / 25),
    iz = Math.round((z - oz) / 25),
    X = ox + ix * 25,
    Z = oz + iz * 25;
  return { x: X, z: Z, ok: X > -w / 2 && X < w / 2 && Z > -d / 2 && Z < d / 2, d: Math.hypot(X - x, Z - z) };
};
// base con ranura: el post se corre a lo largo del eje de la pieza y el tornillo M6 queda en un agujero
function slotHole(it, p) {
  const R = RY(it.r * D2R);
  for (const sx of [1, -1])
    for (let t = -24; t <= 24; t += 0.5) {
      const q = v3(sx * 25, 0, t).applyMatrix4(R),
        h = hole(p.x + q.x, p.z + q.z);
      if (h.ok && h.d < 0.8) return { x: h.x, z: h.z, sx };
    }
  return null;
}
const slotGeo = () =>
  geo('slotbase', () => {
    const s = new THREE.Shape(),
      r = 5;
    s.moveTo(-18 + r, -35);
    s.lineTo(40 - r, -35);
    s.quadraticCurveTo(40, -35, 40, -35 + r);
    s.lineTo(40, 35 - r);
    s.quadraticCurveTo(40, 35, 40 - r, 35);
    s.lineTo(-18 + r, 35);
    s.quadraticCurveTo(-18, 35, -18, 35 - r);
    s.lineTo(-18, -35 + r);
    s.quadraticCurveTo(-18, -35, -18 + r, -35);
    const h = new THREE.Path();
    h.absarc(25, 24, 3.4, 0, Math.PI, false);
    h.absarc(25, -24, 3.4, Math.PI, 2 * Math.PI, false);
    s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 9,
      bevelEnabled: true,
      bevelSize: 0.5,
      bevelThickness: 0.5,
      bevelOffset: -0.5,
      bevelSegments: 1,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0.5, 0);
    return g;
  });
function posts() {
  const o = [];
  for (const it of S.items) {
    const p = postOf(it);
    if (!p) continue;
    const b = baseOf(it),
      h = hole(p.x, p.z);
    const sl = !it.par && it.base ? slotHole(it, p) : null;
    o.push({ it, p, b, sl, sp: solvePost(p.y - b), hole: it.base && !it.par ? !!sl : b > 0 || (h.ok && h.d < 0.6) });
  }
  return o;
}
const reindex = () => {
  S.map = new Map(S.items.map(i => [i.id, i]));
  Wc.clear();
  sockCache.clear();
};
const refresh = () => {
  Wc.clear();
  sockCache.clear();
};
const mk = (t, p = {}, o = {}) => ({
  id: 'p' + seq++,
  t,
  p: { ...TYPES[t].d, ...p },
  par: null,
  sk: null,
  s: 0,
  r: 0,
  a: 0,
  f: false,
  ...o,
});
function removeItem(it) {
  const del = [it];
  for (let i = 0; i < del.length; i++) del.push(...kids(del[i].id));
  S.items = S.items.filter(i => !del.includes(i));
  reindex();
}
const ext = it => {
  const y = TYPES[it.t];
  let a = 0,
    b = 0;
  if (y.parts)
    for (const id of y.parts(it)) {
      a = Math.min(a, CAT[id].box[0][2]);
      b = Math.max(b, CAT[id].box[1][2]);
    }
  if (y.len) b = y.len;
  if (it.t === 'adapter' && y.rev(it)) [a, b] = [-b, -a];
  return it.f ? [-b, -a] : [a, b];
};
// where a part can be along a socket; `gone` are the parts that move with it
function room(it, host, sk, gone = [it]) {
  const y = TYPES[it.t],
    [a, b] = ext(it),
    [lo, hi] = sk.lin;
  if (y.thin || y.over || sk.ax === 'y') return { lo, hi, free: () => true, edges: [] };
  const iv = kids(host.id)
    .filter(k => !gone.includes(k) && k.sk === sk.k && !TYPES[k.t].thin && !TYPES[k.t].over)
    .map(k => {
      const e = ext(k);
      return [k.s + e[0], k.s + e[1]];
    });
  for (const k of kids(host.id)) {
    if (k.sk === 'fin') iv.push([sk.lin[1] - 8, 1e5]);
    if (k.sk === 'ini') iv.push([-1e5, 8]);
  }
  const under = HOST(host);
  if (under?.t === 'pm') iv.push(ext(under).map(z => z + host.p.L / 2)); // the mount this cage lies on
  return {
    lo,
    hi,
    free: x => x >= lo - 1e-6 && x <= hi + 1e-6 && iv.every(([p, q]) => x + b <= p + 1e-6 || x + a >= q - 1e-6),
    edges: iv.flatMap(([p, q]) => [p - b, q - a]),
  };
}
// free place nearest to s along a socket
function fit(it, host, sk, s) {
  const { lo, hi, free, edges } = room(it, host, sk);
  s = Math.min(hi, Math.max(lo, s));
  if (free(s)) return s;
  const c = edges
    .filter(free)
    .sort((p, q) => Math.abs(p - s) - Math.abs(q - s));
  return c.length ? c[0] : s;
}
// soporte de cage: preferir posiciones donde el post cae en un agujero
function snapPost(it, host, sk, s, win = 7) {
  if (!TYPES[it.t].post?.(it)) return s;
  let best = s,
    bd = win;
  for (let q = Math.round((s - win) * 2) / 2; q <= s + win; q += 0.5) {
    const o = it.s;
    it.s = q;
    Wc.delete(it.id);
    const p = v3(...(TYPES[it.t].post(it) || [0, 0, 0])).applyMatrix4(world(it));
    it.s = o;
    Wc.delete(it.id);
    const h = hole(p.x, p.z);
    if (h.ok && h.d < 0.3 && Math.abs(q - s) < bd) {
      bd = Math.abs(q - s);
      best = q;
    }
  }
  return best;
}

// ---- what a part is made of ---------------------------
// bodies of the same part move away from its centre when exploded
const apart = (P, g, d) => {
  const c = b => {
    if (!b.geo.boundingBox) b.geo.computeBoundingBox();
    return b.geo.boundingBox.getCenter(v3()).applyMatrix4(b.m);
  };
  const o = P.reduce((s, b) => s.add(c(b)), v3()).divideScalar(P.length);
  return c(g).sub(o).setLength(d);
};
function pieces(it) {
  // { o: [{ geo, mat, m, solid, name, out, tint, glow, grp }] in the axes of the part, miss: something still loading }
  const y = TYPES[it.t],
    o = [];
  let miss = false;
  for (const id of y.parts?.(it) || []) {
    const P = loadPart(id);
    if (!P) {
      miss = true;
      continue;
    }
    const pose = g => {
      let r = y.pose ? y.pose(it, g) : [new M4()];
      if (g === 'ring') {
        const L = kids(it.id).find(k => k.t === 'lens');
        if (L) {
          const D = TX(it.t, 'lensD')(it),
            sp = lensSpec(L.p, D),
            rid = D - 4,
            front = L.f ? -sp.s1 + sp.sg(sp.R1, rid / 2) + sp.s1 + sp.s1 - sp.sg(sp.R1, rid / 2) - sp.s1 : 0,
            R = L.f ? sp.R1 : sp.R2,
            s = L.f ? sp.s1 : sp.s2,
            rest = 3 + (R > 0 ? s - sp.sg(R, rid / 2) : 0),
            I = info(TX(it.t, 'ring')(it) || id);
          r = r.map(m => mul(m, T(0, 0, rest - ((I.ring_z || 5) - (I.z_rim || 2)))));
        }
      }
      return r;
    };
    for (const g of P)
      for (const m of pose(g.grp))
        o.push({
          geo: g.geo,
          mat: g.mat,
          m: mul(m, g.m),
          solid: g.grp !== 'leaf',
          grp: g.grp,
          out:
            g.grp === 'ring'
              ? v3(0, 0, 22)
              : g.grp === 'mov' || g.grp === 'tilt'
                ? v3(0, 0, 32)
                : g.grp === 'rotor' || g.grp === 'table'
                  ? id === 'iris_30mm'
                    ? v3(0, 0, -24)
                    : v3(0, 34, 0)
                  : g.grp === 'leaf'
                    ? v3(0, 0, 16)
                    : y.apart
                      ? apart(P, g, y.apart)
                      : null,
          printed: id,
        });
    for (const h of hardware(CAT[id].hw.filter(h => !h.stud || onTop(it) || y.post?.(it))))
      for (const m of y.pose ? y.pose(it, h.grp) : [new M4()]) {
        let g = h.geo,
          mt = h.mat,
          M = mul(m, h.m);
        if (h.knob) {
          const K = loadPart(h.knob);
          if (!K) {
            miss = true;
            continue;
          }
          g = K[0].geo;
          M = mul(M, K[0].m);
          mt = 'second';
        }
        o.push({
          geo: g,
          mat: mt,
          m: M,
          hw: !h.knob,
          knob: h.knob,
          name: h.name,
          out: h.out.clone().transformDirection(m).multiplyScalar(h.out.length()),
        });
      }
  }
  for (const e of y.extra?.(it) || [])
    o.push({
      geo: e.geo,
      mat: e.mat,
      m: e.m || new M4(),
      name: e.name,
      tint: e.tint,
      glow: e.glow,
      tex: e.tex,
      optic: !e.hw,
      hw: e.hw,
      solid: e.solid,
      out: e.out || v3(0, 0, it.t === 'mirror' || it.t === 'kmirror' ? 44 : 12),
    });
  for (const r of y.rods?.(it) || []) {
    const L = r.z1 - r.z0;
    o.push({ geo: HWG.rod(r.d, L)[0][0], mat: 'steel', m: mul(T(r.x, r.y, r.z0), RX(Math.PI / 2)), solid: 1, rod: 1 });
  }
  return { o, miss };
}
const tintMat = (p, st) => {
  if (p.tex) {
    // engraving: { k, w, h, draw(ctx) } on a canvas of w x h pixels
    const k = 'x' + p.tex.k + st;
    if (MATS[k]) return MATS[k];
    const c = document.createElement('canvas');
    c.width = p.tex.w;
    c.height = p.tex.h;
    p.tex.draw(c.getContext('2d'));
    const m = mat(p.mat, st).clone();
    m.color = new THREE.Color('#ffffff');
    m.map = new THREE.CanvasTexture(c);
    m.map.colorSpace = THREE.SRGBColorSpace;
    m.map.anisotropy = 8;
    return (MATS[k] = m);
  }
  if (!p.tint && !p.glow) return mat(p.mat, st);
  const k = 't' + p.mat + p.tint + p.glow + st;
  if (MATS[k]) return MATS[k];
  if (p.glow) return (MATS[k] = new THREE.MeshBasicMaterial({ color: p.mat, toneMapped: false }));
  const m = mat(p.mat, st).clone();
  m.color = new THREE.Color(p.tint);
  m.opacity = 0.45;
  return (MATS[k] = m);
};

// The screw of a post holder: M4 x 16 in the printed Ø16 thumbscrew, its tip on the Ø10 post
const postScrew = hh =>
  hardware([{ k: 'kcap', d: 4, l: 16, e: 16, p: [0, hh - 12, 21], u: [0, 0, -1] }]).map(h => {
    if (!h.knob) return h;
    const K = loadPart(h.knob)?.[0]; // its own matrix puts the head of the screw and the nut in their pockets
    return { ...h, geo: K?.geo, mat: 'second', m: K ? mul(h.m, K.m) : h.m };
  });
// [geometry (none while it loads), material, { m, name, top }, hardware]
const postGeo = (L, hh) => [
  [
    geo('post' + L, () =>
      latheY(
        [
          [0, 0],
          [4.4, 0],
          [5, 0.6],
          [5, L - 0.6],
          [4.4, L],
          [0, L],
        ],
        32,
      ),
    ),
    'steel',
    { top: 1, m: new M4() },
  ],
  [
    geo('ph' + hh, () =>
      latheY(
        [
          [5.15, 7],
          [5.15, hh],
          [11.7, hh],
          [12.5, hh - 0.8],
          [12.5, 0.8],
          [11.7, 0],
          [0, 0],
          [0, 7],
        ],
        40,
      ),
    ),
    'aluminium',
    { m: new M4() },
  ],
  ...postScrew(hh).map(h => [h.geo, h.mat, h, 1]),
];

// ---- drawing ----------------------------------------
let solids = [],
  owners = new Map(),
  lastProb = [];
function build() {
  // everything again: the geometries are shared
  gItems.clear();
  for (const c of gBatch.children) c.dispose?.();
  gBatch.clear();
  solids = [];
  const batch = new Map();
  let miss = false;
  const bad = new Set(lastProb.flatMap(p => p.ids || [])),
    all = sel ? [] : picked(), // several: with all they carry, as that is what moves
    lit = it => it === sel || all.some(i => isDesc(it, i));
  const emit = (geo, mt, m, own, p) => {
    const k = geo.uuid + mt.uuid;
    let b = batch.get(k);
    if (!b) batch.set(k, (b = { geo, mt, l: [], p }));
    b.l.push([m, own]);
  };
  for (const it of S.items) {
    const W = world(it),
      st = (lit(it) ? 's' : '') + (bad.has(it.id) ? 'b' : '') + (opts.xray ? 'x' : ''),
      r = pieces(it);
    miss = miss || r.miss;
    for (const p of r.o) {
      if (p.hw && !opts.hw) continue;
      const m = mul(W, p.m),
        mt = tintMat(p, st);
      if (p.solid) solids.push({ geo: p.geo, m, it, rod: p.rod, optic: p.optic });
      if (p.hw || p.rod) emit(p.geo, mt, m, it, p);
      else {
        const e = new THREE.Mesh(p.geo, mt);
        e.matrixAutoUpdate = false;
        e.matrix.copy(m);
        e.userData.it = it;
        e.castShadow = ((!p.optic || p.solid) && !opts.xray) || p.mat === 'card';
        e.receiveShadow = p.mat !== 'glass';
        if (p.mat === 'glass') e.renderOrder = 3;
        gItems.add(e);
      }
    }
  }
  for (const P of posts()) {
    if (!P.sp) continue;
    const { L, hh } = P.sp,
      x = P.p.x,
      z = P.p.z,
      b = P.b,
      own = P.it,
      st = (lit(own) ? 's' : '') + (bad.has(own.id) ? 'b' : '');
    const put = (g, mn, m, sol) => {
      emit(g, mat(mn, st), m, own, {});
      if (sol) solids.push({ geo: g, m, it: own, post: 1 });
    };
    postGeo(L, hh).forEach(([g, mn, m, h]) => {
      if (!g) return void (miss = true);
      if (!h || opts.hw) put(g, mn, mul(T(x, m.top ? P.p.y - L : b, z), m.m), !h);
    });
    if (!own.par && own.base) {
      put(slotGeo(), 'aluminium', mul(T(x, 0, z), RY(own.r * D2R), RY(P.sl?.sx === -1 ? Math.PI : 0)), 1);
      if (P.sl && opts.hw) for (const [g, mn] of HWG.cap(6, 16)) put(g, mn, T(P.sl.x, 10, P.sl.z));
    }
    if (S.collar) {
      const K = loadPart('collar');
      if (!K) miss = true;
      else if (P.p.y - b - hh > 11.5 && !kids(own.id).some(k => k.sk === 'post' && k.s < hh + 18)) {
        const m = T(x, b + hh, z);
        put(K[0].geo, 'third', mul(m, K[0].m), 1);
        if (opts.hw) for (const h of hardware(CAT.collar.hw)) put(h.geo, h.mat, mul(m, h.m));
      }
    }
  }
  for (const b of batch.values()) {
    const n = new THREE.InstancedMesh(b.geo, b.mt, b.l.length);
    b.l.forEach(([m], i) => n.setMatrixAt(i, m));
    n.userData.own = b.l.map(q => q[1]);
    n.castShadow = true;
    n.receiveShadow = true;
    n.computeBoundingSphere();
    gBatch.add(n);
  }
  if (miss) Promise.allSettled(Object.values(wait)).then(() => later());
  renderer.shadowMap.needsUpdate = true;
  draw();
  return !miss;
}
let tm = 0,
  tchk = 0;
const later = () => {
  cancelAnimationFrame(tm);
  tm = requestAnimationFrame(() => {
    update();
  });
};
function update(full = true) {
  refresh();
  build();
  if (opts.rays) trace();
  else {
    gRays.clear();
    hits = new Map();
    light = null;
    lightInfo();
  }
  clearTimeout(tchk);
  if (full) tchk = setTimeout(check, 260);
  status();
}

function board() {
  gBoard.clear();
  const { w, d } = S.board,
    sh = new THREE.Shape(),
    r = 6;
  sh.moveTo(-w / 2 + r, -d / 2);
  sh.lineTo(w / 2 - r, -d / 2);
  sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  sh.lineTo(w / 2, d / 2 - r);
  sh.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  sh.lineTo(-w / 2 + r, d / 2);
  sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  sh.lineTo(-w / 2, -d / 2 + r);
  sh.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const g = new THREE.ExtrudeGeometry(sh, {
    depth: 7,
    bevelEnabled: true,
    bevelSize: 0.6,
    bevelThickness: 0.5,
    bevelOffset: -0.6,
    bevelSegments: 2,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -7.5, 0);
  const pl = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#8f9499', metalness: 0.75, roughness: 0.52 }));
  pl.receiveShadow = pl.castShadow = true;
  pl.userData.board = 1;
  gBoard.add(pl);
  const nx = Math.floor((w - 25) / 25) + 1,
    nz = Math.floor((d - 25) / 25) + 1,
    n = nx * nz,
    h = new THREE.CircleGeometry(2.55, 18),
    c = new THREE.RingGeometry(2.5, 3.25, 20),
    c2 = new THREE.RingGeometry(2.05, 2.5, 18);
  h.rotateX(-Math.PI / 2);
  c.rotateX(-Math.PI / 2);
  c2.rotateX(-Math.PI / 2);
  const A = new THREE.InstancedMesh(h, new THREE.MeshBasicMaterial({ color: '#15171a' }), n),
    B = new THREE.InstancedMesh(c, new THREE.MeshStandardMaterial({ color: '#8b9196', metalness: 0.9, roughness: 0.35 }), n),
    D = new THREE.InstancedMesh(c2, new THREE.MeshStandardMaterial({ color: '#5a5f64', metalness: 0.9, roughness: 0.5 }), n);
  let i = 0;
  for (let a = 0; a < nx; a++)
    for (let b = 0; b < nz; b++) {
      const x = -w / 2 + 12.5 + a * 25,
        z = -d / 2 + 12.5 + b * 25;
      A.setMatrixAt(i, T(x, 0.05, z));
      B.setMatrixAt(i, T(x, 0.07, z));
      D.setMatrixAt(i++, T(x, 0.08, z));
    }
  B.receiveShadow = true;
  for (const q of [A, B, D]) {
    q.raycast = () => {};
    gBoard.add(q);
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const f = new THREE.Mesh(
        geo('foot', () =>
          latheY(
            [
              [0, -26],
              [16, -26],
              [19, -8],
              [0, -8],
            ],
            30,
          ),
        ),
        mat('rubber'),
      );
      f.position.set(x * (w / 2 - 25), 0.5, z * (d / 2 - 25));
      f.castShadow = true;
      f.raycast = () => {};
      gBoard.add(f);
    }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.ShadowMaterial({ opacity: 0.28 }));
  fl.rotation.x = -Math.PI / 2;
  fl.position.y = -26;
  fl.receiveShadow = true;
  fl.raycast = () => {};
  gBoard.add(fl);
  const R = Math.hypot(w, d) / 2 + 60;
  Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 50, far: 2600 });
  sun.position.set(-R * 0.9, R * 2, R * 1.05);
  sun.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
  draw();
}
