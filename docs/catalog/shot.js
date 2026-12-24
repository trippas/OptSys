// Runs inside the part viewer page: opens a part with its values, places the camera and draws one catalogue image.
window.CAT = (() => {
  const V = VIEWER, ORANGE = '#c4500c', INK = '#191b1d';
  const HIDE = /^(show_|section|\$fn$|chamfer_steps$|thread_(fn|zres)$)/;
  const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  let last = '';
  async function setup(s) {
    const key = JSON.stringify([s.path, s.preset, s.ch, s.fine]);
    if (key === last) return;
    const fresh = V.cur?.path !== s.path || !V.cur.d;
    if (fresh) await V.open(s.path);
    const ch = {};
    if (s.preset) {
      const set = JSON.parse(V.FILES()[s.path.replace(/\.scad$/, '.json')]).parameterSets[s.preset];
      if (!set) throw Error('no preset ' + s.preset);
      for (const p of V.cur.ps) {
        if (HIDE.test(p.k) || p.k === 'part' || !(p.k in set)) continue;
        let v = set[p.k];
        if (typeof p.v === 'number') v = +v;
        else if (typeof p.v === 'boolean') v = String(v) === 'true';
        else if (typeof p.v !== 'string') v = JSON.parse(v);
        if (JSON.stringify(v) !== JSON.stringify(p.v)) ch[p.k] = v;
      }
    }
    Object.assign(ch, s.ch || {});
    for (const k of Object.keys(ch)) if (!V.cur.ps.some(p => p.k === k)) throw Error('no parameter ' + k);
    V.cur.ch = ch;
    V.cur.fine = !!s.fine;
    if (Object.keys(ch).length || s.fine || !fresh) await V.open(s.path, true);
    if (V.cur.err) throw Error(V.cur.err);
    last = key;
  }
  // ---- things that are not in the .scad files -----------------------------------------------
  // the lenses of the workshop (workshop/parts/enlarger*.js), drawn with its own code: texts = its files
  let WS = null;
  const load = t => (WS = new Function('LANG', `${t}\nreturn { TYPES, mat, geo }`)('es'));
  const mats = {};
  // engraved and tinted surfaces, as the workshop draws them
  function special(p) {
    const k = (p.tex?.k || '') + p.mat + (p.tint || '') + (p.op || '');
    if (mats[k]) return mats[k];
    const m = WS.mat(p.mat).clone();
    if (p.tex) {
      const c = document.createElement('canvas');
      [c.width, c.height] = [p.tex.w, p.tex.h];
      p.tex.draw(c.getContext('2d'));
      m.color = new THREE.Color('#ffffff');
      m.map = new THREE.CanvasTexture(c);
      m.map.colorSpace = THREE.SRGBColorSpace;
      m.map.anisotropy = 8;
    } else {
      m.color = new THREE.Color(p.tint);
      m.opacity = p.op || 0.45;
      if (p.op) Object.assign(m, { envMapIntensity: 0.55, clearcoat: 0.2, roughness: 0.12, side: THREE.FrontSide });   // bare lenses: less mirror, more glass
      if (p.op === 1) Object.assign(m, { transparent: false, depthWrite: true, envMapIntensity: 0.3, roughness: 0.9, side: THREE.DoubleSide });
    }
    return (mats[k] = m);
  }
  const thing = (kind, name, parts, M) => {
    const box = new THREE.Box3();
    parts = parts.map(p => ({ ...p, m: M.clone().multiply(p.m || new THREE.Matrix4()) }));
    for (const p of parts) {
      p.geo.computeBoundingBox();
      box.union(p.geo.boundingBox.clone().applyMatrix4(p.m));
    }
    return { kind, name, parts, box, p: box.getCenter(v3()), off: v3() };
  };
  // enlarger lens, its flange at z = 0 and its front toward +Z: ['nikkor' | 'nikold', model]
  function enlarger([type, m], M) {
    const y = WS.TYPES[type], l = y.extra({ t: type, p: { ...y.d, m } });
    return thing('glass', 'Lente ' + l.find(p => p.name).name.replace(', L39', ''), l, M);
  }
  // half profile [r, z] of a bare lens, rim bottom at z = 0: the shapes of lib/lens_seat.scad
  function profile({ D, e, top, bot }) {
    const h = D / 2, sag = (r, s) => { const R = (h * h + s * s) / (2 * s); return s ? Math.sqrt(R * R - r * r) - Math.sqrt(R * R - h * h) : 0; };
    const r = [...Array(41)].map((_, i) => (h * i) / 40);
    return [...r.map(x => [x, -sag(x, bot)]), ...r.reverse().map(x => [x, e + sag(x, top)])];
  }
  const glass = (w, M) => thing('glass', 'Lente', [{ geo: new THREE.LatheGeometry(profile(w).map(p => new THREE.Vector2(...p)), 128).rotateX(Math.PI / 2), mat: 'glass', tint: '#6fbcd0', op: 0.6 }], M);
  // the cut face of a lens, in the plane x = 0
  function slice(w, M) {
    const p = profile(w), s = new THREE.Shape([...p, ...p.slice().reverse().map(([r, z]) => [-r, z])].map(([r, z]) => new THREE.Vector2(r, z)));
    const g = new THREE.ShapeGeometry(s);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(v3(0, 1, 0), v3(0, 0, 1), v3(1, 0, 0)));
    return thing('glass', 'bar', [{ geo: g, mat: 'glass', tint: '#86cbdc', op: 1 }], M);
  }
  // caliper open to d along X, the measuring faces at x = 0 and x = d, the jaws down to y = -40
  function caliper(d, M) {
    const ex = (pts, t) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2);
    const jaw = [[0, 8], [0, -40], [-2.5, -40], [-9, -20], [-18, -9], [-18, 8]], box = (x0, x1, y0, y1, t, z = 0) => new THREE.BoxGeometry(x1 - x0, y1 - y0, t).translate((x0 + x1) / 2, (y0 + y1) / 2, z);
    return thing('hw', 'bar', [
      { geo: ex(jaw, 3.4), mat: 'aluminium' },
      { geo: box(0, 150, -7.5, 7.5, 3), mat: 'aluminium' },
      { geo: ex(jaw.map(([x, y]) => [d - x, y]).reverse(), 3.4), mat: 'aluminium' },
      { geo: box(d + 1, d + 62, -11, 11.5, 7), mat: '#2b2d31' },
      { geo: box(d + 9, d + 40, -5, 7, 0.6, 3.6), mat: '#c3cdb9' },
    ], M);
  }
  // other parts in the same picture: [{ path, preset, ch, pos, rot, move, mat, name, ctx }], in the frame of the main part
  async function extras(l, s) {
    const out = [];
    for (const w of l) {
      const M = new THREE.Matrix4().compose(v3(...(w.pos || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(w.rot || [0, 0, 0]).map(a => (a * Math.PI) / 180))), v3(1, 1, 1));
      const R = M.clone().setPosition(0, 0, 0), own = w.enlarger ? enlarger(w.enlarger, M) : w.glass ? glass(w.glass, M) : w.slice ? slice(w.slice, M) : w.caliper ? caliper(w.caliper, M) : null;
      if (own) {
        out.push(own);
        continue;
      }
      await setup({ fine: s.fine !== false, ...w });
      if (w.top !== undefined) M.multiply(new THREE.Matrix4().makeTranslation(0, 0, w.top - Math.max(...V.items.filter(i => i.kind === 'body').map(i => i.box.max.z)))); // its highest face at this z
      if (w.lens) out.push(enlarger(w.lens, M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, Math.max(...V.items.filter(i => i.kind === 'body').map(i => i.box.max.z))))));
      for (const it of V.items) {
        if (it.kind === 'beam' || (it.kind === 'ctx' && !w.ctx && !w.solid) || (it.kind === 'hw' && w.hw === false) || (w.hide || []).includes(it.name)) continue;
        const c = { ...it, off: v3(...(w.move || [0, 0, 0])).add(w.e ? it.off.clone().applyMatrix4(R).multiplyScalar(w.e) : v3()), box: it.box?.clone().applyMatrix4(M), p: it.p?.clone().applyMatrix4(M), o: null };
        if (it.parts) c.parts = it.parts.map(q => ({ ...q, m: M.clone().multiply(q.m) }));
        else c.m = M.clone().multiply(it.m);
        if (it.kind === 'body' || w.solid) {
          if (w.mat && (it.mat === 'body' || w.solid)) c.mat = w.mat;
          if (w.name) c.name = w.name;
          c.kind = 'body2';
        }
        out.push(c);
      }
      last = '';
    }
    return out;
  }
  // plain rods of the cage or posts: [x, y, z, axis, length, diameter]
  const bar = ([x, y, z, a, l, d]) => {
    const g = new THREE.CylinderGeometry(d / 2, d / 2, l, 48), m = new THREE.Matrix4();
    if (a === 'z') m.makeRotationX(Math.PI / 2);
    if (a === 'x') m.makeRotationZ(Math.PI / 2);
    m.setPosition(x, y, z);
    return { kind: 'hw', name: 'bar', parts: [{ geo: g, mat: 'aluminium', m }], off: v3(), p: v3(x, y, z) };
  };
  // name of a component, with the catalogue's own names on top of the viewer's
  const nameOf = (it, s) => (s.names || {})[it.name] || it.name;
  function camera(s, W, H, side) {
    const cam = V.cam, all = V.items.filter(i => shown(i, s) && (s.ctx !== false ? i.kind !== 'beam' && (s.fitCtx || i.kind !== 'ctx') : i.kind !== 'ctx' && i.kind !== 'beam'));
    const M = V.scene.children.find(c => c.type === 'Group').matrixWorld, pts = [];
    for (const it of all) for (const p of it.parts || [it]) {
      const b = p.geo.boundingBox || (p.geo.computeBoundingBox(), p.geo.boundingBox);
      const m = new THREE.Matrix4().makeTranslation(it.off.x * s.e, it.off.y * s.e, it.off.z * s.e).premultiply(M).multiply(p.m);
      for (let i = 0; i < 8; i++) pts.push(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m));
    }
    if (s.fit) { // frame this box: [[x, y, z], [x, y, z]]
      pts.length = 0;
      for (let i = 0; i < 8; i++) pts.push(v3(s.fit[i & 1][0], s.fit[(i >> 1) & 1][1], s.fit[i >> 2][2]).applyMatrix4(M));
    }
    const c = new THREE.Box3().setFromPoints(pts).getCenter(v3()), d = v3(...(s.dir || V.VW.iso)).normalize();
    cam.aspect = W / H;
    cam.up.set(0, 1, 0);
    const t = Math.tan((cam.fov * Math.PI) / 360), fx = 1 - 2 * side, fy = 0.9;
    // centre the projected points and move back until everything fits
    let D = 1000;
    for (let k = 0; k < 12; k++) {
      cam.position.copy(c).addScaledVector(d, D);
      cam.lookAt(c);
      cam.updateMatrixWorld();
      const q = cam.matrixWorldInverse;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) {
        const r = p.clone().applyMatrix4(q), x = r.x / -r.z / (t * cam.aspect), y = r.y / -r.z / t;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      const R = v3().setFromMatrixColumn(cam.matrixWorld, 0), U = v3().setFromMatrixColumn(cam.matrixWorld, 1);
      c.addScaledVector(R, ((x0 + x1) / 2) * D * t * cam.aspect).addScaledVector(U, ((y0 + y1) / 2) * D * t);
      D *= Math.max((x1 - x0) / 2 / fx, (y1 - y0) / 2 / fy);
    }
    D /= s.zoom || 1;
    cam.position.copy(c).addScaledVector(d, D);
    cam.lookAt(c);
    cam.near = Math.max(0.5, D / 60);
    cam.far = D * 8 + 900;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  // in a part made of equal pieces, each nut and screw belongs to the piece that surrounds it
  function owners() {
    const rc = new THREE.Raycaster(), bodies = V.items.filter(i => i.kind === 'body').map(i => {
      const o = new THREE.Mesh(i.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      i.geo.boundsTree ??= i.geo.bvh || (i.geo.bvh = new LIB.MeshBVH(i.geo));
      o.matrixAutoUpdate = false;
      o.matrixWorld.copy(i.m);
      return { i, o, n: 0 };
    });
    for (const it of V.items) {
      if (it.kind !== 'hw' || !it.h) continue;
      const u = it.u.clone().normalize(), x = Math.abs(u.z) < 0.7 ? v3(0, 0, 1) : v3(1, 0, 0), L = it.h.k === 'nut' ? 0 : it.h.l;
      x.addScaledVector(u, -x.dot(u)).normalize();
      const y = u.clone().cross(x);
      for (const b of bodies) b.n = 0;
      for (const f of it.h.k === 'csk' ? [0.15, 0.3] : [0.2, 0.5, 0.8]) for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6, p = it.p.clone().addScaledVector(u, L * f).addScaledVector(x, (it.h.k === 'nut' ? 4 : 2.6) * Math.cos(a)).addScaledVector(y, (it.h.k === 'nut' ? 4 : 2.6) * Math.sin(a));
        rc.set(p, v3(0.5341, 0.2673, 0.8018).normalize());
        for (const b of bodies) if (rc.intersectObject(b.o, false).length % 2) b.n++;
      }
      const w = bodies.reduce((a, b) => (b.n > a.n ? b : a));
      if (!w.n || w.i === it.o?.it) continue;
      it.off0.sub(it.o ? it.o.it.off0 : v3()).add(w.i.off0);
      it.o = { it: w.i };
    }
  }
  const shown = (it, s) => (it.kind === 'hw' ? s.hw !== false : it.kind === 'ctx' ? s.ctx !== false : it.kind === 'beam' ? !!s.beam : true);
  function labels(s, W, H, num, every) {
    const G = V.scene.children.find(c => c.type === 'Group'), rc = new THREE.Raycaster(), grid = 12, nx = Math.floor(W / grid), ny = Math.floor(H / grid);
    const mesh = G.children.filter(o => o.userData.it && o.userData.it.kind !== 'beam' && o.userData.it.kind !== 'ctx'), map = new Array(nx * ny).fill(null);
    if (num) for (const o of mesh) o.geometry.boundsTree ??= o.geometry.bvh || (o.geometry.bvh = new LIB.MeshBVH(o.geometry));
    rc.firstHitOnly = !s.cut;
    if (num) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      rc.setFromCamera(new THREE.Vector2(((i + 0.5) * grid * 2) / W - 1, 1 - ((j + 0.5) * grid * 2) / H), V.cam);
      map[j * nx + i] = rc.intersectObjects(mesh, false).find(h => !h.object.material.clippingPlanes?.length || h.object.material.clippingPlanes[0].distanceToPoint(h.point) >= 0)?.object.userData.it || null;
    }
    // for each item: the visible cell farthest from its border
    const best = new Map();
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const it = map[j * nx + i];
      if (!it) continue;
      let r = 0;
      grow: while (r < 14) {
        for (let a = -r - 1; a <= r + 1; a++) for (const [x, y] of [[i + a, j - r - 1], [i + a, j + r + 1], [i - r - 1, j + a], [i + r + 1, j + a]])
          if (x < 0 || y < 0 || x >= nx || y >= ny || map[y * nx + x] !== it) break grow;
        r++;
      }
      const b = best.get(it);
      if (!b || r > b.r) best.set(it, { r, x: (i + 0.5) * grid, y: (j + 0.5) * grid });
    }
    const g = new Map();
    for (const it of every) {
      if (it.name === 'bar' || (it.kind === 'hw' && s.hw === false) || it.kind === 'ctx' || it.kind === 'beam') continue;
      const n = nameOf(it, s), o = g.get(n) || { name: n, kind: it.kind === 'hw' ? 'hw' : it.kind === 'glass' ? 'opt' : 'body', n: 0, at: null };
      o.n++;
      let b = best.get(it);
      if (!b && num && (s.force || []).includes(n)) { // too thin for the grid: its centre
        const q = it.box.getCenter(v3()).addScaledVector(it.off, s.e).applyMatrix4(G.matrixWorld).project(V.cam);
        b = { r: 0, x: ((q.x + 1) * W) / 2, y: ((1 - q.y) * H) / 2 };
      }
      if (b && (!o.at || b.r > o.at.r)) o.at = b;
      g.set(n, o);
    }
    const order = { body: 0, opt: 1, hw: 2 }, l = [...g.values()].sort((a, b) => order[a.kind] - order[b.kind] || a.name.localeCompare(b.name, 'es', { numeric: true }));
    l.forEach((o, i) => (o.id = i + 1));
    return l;
  }
  function callouts(g, l, W, H) {
    const R = 27, vis = l.filter(o => o.at).sort((a, b) => a.at.x - b.at.x), half = Math.ceil(vis.length / 2);
    const cols = [vis.slice(0, half), vis.slice(half)];
    cols.forEach((c, k) => {
      c.sort((a, b) => a.at.y - b.at.y);
      const x = k ? W - 62 : 62, gap = Math.max(R * 2 + 14, 0), top = 70, bot = H - 70;
      const ys = c.map(o => o.at.y);
      for (let i = 0; i < ys.length; i++) ys[i] = Math.max(ys[i], i ? ys[i - 1] + gap : top);
      if (ys.length && ys.at(-1) > bot) {
        ys[ys.length - 1] = bot;
        for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gap);
      }
      c.forEach((o, i) => (o.box = [x, ys[i]]));
      // no crossed lines: swap neighbours while it shortens them
      const len = (o, b) => Math.hypot(o.at.x - b[0], o.at.y - b[1]);
      for (let pass = 0; pass < 30; pass++) for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++)
        if (len(c[i], c[i].box) + len(c[j], c[j].box) > len(c[i], c[j].box) + len(c[j], c[i].box) + 0.5) [c[i].box, c[j].box] = [c[j].box, c[i].box];
    });
    g.lineCap = 'round';
    for (const [w, col] of [[6, 'rgba(255,255,255,.85)'], [2.5, ORANGE]]) for (const o of vis) {
      g.strokeStyle = g.fillStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...o.box);
      g.lineTo(o.at.x, o.at.y);
      g.stroke();
      g.beginPath();
      g.arc(o.at.x, o.at.y, w === 6 ? 8.5 : 6, 0, 7);
      g.fill();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '600 32px Barlow, sans-serif';
    for (const o of vis) {
      g.fillStyle = ORANGE;
      g.beginPath();
      g.arc(...o.box, R, 0, 7);
      g.fill();
      g.fillStyle = '#fff';
      g.fillText(o.id, o.box[0], o.box[1] + 2);
    }
  }
  // dimensions, notes and contact marks over the picture, given by points of the part
  function annotate(g, s, W, H) {
    const G = V.scene.children.find(c => c.type === 'Group'), at = p => { const q = v3(...p).applyMatrix4(G.matrixWorld).project(V.cam); return [((q.x + 1) * W) / 2, ((1 - q.y) * H) / 2]; };
    const line = (l, w) => { for (const [k, c] of [[w + 4, 'rgba(255,255,255,.8)'], [w, ORANGE]]) { g.lineWidth = k; g.strokeStyle = c; g.beginPath(); for (const [a, b] of l) { g.moveTo(...a); g.lineTo(...b); } g.stroke(); } };
    const text = (t, x, y, al = 'center') => { g.font = '600 46px Barlow, sans-serif'; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#eceded'; g.strokeText(t, x, y); g.fillStyle = INK; g.fillText(t, x, y); };
    g.lineCap = 'round';
    // { a, b: the measured points, o: how far the line is moved out, t: text, tp: [x, y] of the text from the middle of the line, in pixels }
    for (const { a, b, o = [0, 0, 0], t, tp = [0, -40], al } of s.dims || []) {
      const add = (p, k) => p.map((x, i) => x + o[i] * k), A = at(add(a, 1)), B = at(add(b, 1)), L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], out = L < 110 ? -1 : 1;
      const tip = (P, k) => [[-0.5, 1], [0.5, 1]].map(([n]) => [P, [P[0] + k * u[0] * 24 - u[1] * n * 20, P[1] + k * u[1] * 24 + u[0] * n * 20]]);
      line([[at(a), at(add(a, 1.12))], [at(b), at(add(b, 1.12))]], 2);
      line([...(out < 0 ? [[A, [A[0] - u[0] * 60, A[1] - u[1] * 60]], [B, [B[0] + u[0] * 60, B[1] + u[1] * 60]]] : [[A, B]]), ...tip(A, out), ...tip(B, -out)], 4);
      text(t, (A[0] + B[0]) / 2 + tp[0], (A[1] + B[1]) / 2 + tp[1], al);
    }
    for (const p of s.marks || []) {
      const [x, y] = at(p);
      for (const [w, c] of [[11, '#fff'], [5, ORANGE]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x, y, 21, 0, 7); g.stroke(); }
    }
    // { at: point, to: [x, y] of the text as fractions of the picture, t }
    for (const n of s.notes || []) {
      const p = at(n.at), q = [n.to[0] * W, n.to[1] * H], r = q[0] > p[0];
      line([[[q[0] + (r ? -14 : 14), q[1]], p]], 3);
      g.fillStyle = ORANGE; g.beginPath(); g.arc(...p, 7, 0, 7); g.fill();
      n.t.split('\n').forEach((t, i, l) => text(t, q[0], q[1] + (i - (l.length - 1) / 2) * 50, r ? 'left' : 'right'));
    }
  }
  async function shot(s) {
    s = { e: 0, W: 1600, H: 1200, ...s };
    await document.fonts.load('600 32px Barlow');
    const more = [...(await extras(s.with || [], s)), ...(s.rods || []).map(bar)];
    await setup({ fine: true, ...s });
    const v = V.view, side = s.num ? 0.1 : 0.05;
    if (V.sel) V.choose(null);
    Object.assign(v, { e: s.e, hw: s.hw !== false, xray: !!s.xray, ctx: s.ctx !== false, cut: s.cut || '', at: s.at ?? 0.5, flip: !!s.flip, cutHw: !!s.cutHw });
    // moves given by hand: { name: [x, y, z] } replaces the viewer's way out for that component
    V.items.forEach(it => (it.off0 ??= it.off.clone()));
    // and the hardware of a printed part follows it
    const mv = it => (s.move || {})[nameOf(it, s)];
    if (s.owners) owners();
    V.items.forEach(it => {
      const m = mv(it), o = it.o?.it;
      it.off.copy(m ? v3(...m) : it.off0);
      if (!m && o && mv(o)) it.off.add(v3(...mv(o)).sub(o.off0));
    });
    // what is drawn: V.items is the viewer's own list, put back at the end
    const every = [...V.items], bodies = every.filter(i => i.kind === 'body');
    const keep = every.filter(i => (i.kind !== 'beam' || s.beam) && !(s.hide || []).includes(nameOf(i, s)) && (!s.show || s.show.includes(nameOf(i, s))) &&
      (s.only === undefined || i === bodies[s.only] || i.o?.it === bodies[s.only]));
    if (s.only !== undefined) for (const i of keep) i.off.sub(bodies[s.only].off0);
    V.items.length = 0;
    V.items.push(...keep, ...more);
    V.scene3();
    for (const o of V.scene.children.find(c => c.type === 'Group').children) {
      const p = o.userData.it?.parts?.find(q => q.geo === o.geometry && (q.tex || q.tint));
      if (p) o.material = special(p);
    }
    camera(s, s.W, s.H, side);
    V.renderer.setPixelRatio(1);
    V.renderer.setSize(s.W, s.H, false);
    V.render();
    const c = document.createElement('canvas');
    c.width = s.W;
    c.height = s.H;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, s.H);
    gr.addColorStop(0, '#f1f1ee');
    gr.addColorStop(0.75, '#d3d5d4');
    gr.addColorStop(1, '#d3d5d4');
    g.fillStyle = gr;
    g.fillRect(0, 0, s.W, s.H);
    g.drawImage(V.renderer.domElement, s.dx || 0, 0);
    const l = labels(s, s.W, s.H, !!s.num, [...every, ...more]);
    if (s.num) callouts(g, l, s.W, s.H);
    annotate(g, s, s.W, s.H);
    const b = new THREE.Box3();
    bodies.forEach(i => b.union(i.box));
    const z = b.isEmpty() ? [] : b.getSize(v3()).toArray();
    window.__c = c;
    V.items.length = 0;
    V.items.push(...every);
    if (more.length) last = '';
    return {
      list: l.map(({ id, name, n, kind, at }) => ({ id, name, n, kind, seen: !!at })),
      size: z.map(x => Math.round(x * 10) / 10),
      dump: every.map(i => [i.name, ...(i.p || i.box?.getCenter(v3()) || v3()).toArray().map(Math.round), '>', ...i.off0.toArray().map(Math.round)].join(' ')),
      ctx: [...new Set(every.filter(i => i.kind === 'ctx').map(i => i.name))],
      checks: V.probs.map(p => p.t),
      log: (V.cur.d.log || '').split('\n').filter(x => /^ECHO/.test(x) && !/^ECHO: HW/.test(x)).join('\n'),
    };
  }
  const data = (type, q, w) => {
    let c = window.__c;
    if (w && w < c.width) {
      const d = document.createElement('canvas');
      d.width = w;
      d.height = Math.round((w * c.height) / c.width);
      const g = d.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, 0, 0, d.width, d.height);
      c = d;
    }
    return c.toDataURL(type, q);
  };
  return { shot, data, load };
})();
