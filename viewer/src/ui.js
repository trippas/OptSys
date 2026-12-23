// ---- scene ----------------------------------------------------------------
const view = { e: 0, hw: true, xray: false, ctx: true, cut: '', at: 0.5, cutHw: false, flip: false };
let sel = null,
  hover = null;
const cv = $('#cv'),
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, stencil: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.localClippingEnabled = true;
const pm = new THREE.PMREMGenerator(renderer),
  envT = pm.fromScene(new LIB.RoomEnvironment(), 0.03).texture,
  scene = new THREE.Scene();
scene.environment = envT;
scene.environmentIntensity = 0.62;
const cam = new THREE.PerspectiveCamera(30, 1, 1, 6000),
  ctl = new LIB.OrbitControls(cam, cv);
cam.position.set(120, 90, 160);
ctl.enableDamping = false;
ctl.zoomToCursor = true;
const sun = new THREE.DirectionalLight('#fff6ea', 2.5),
  fill = new THREE.DirectionalLight('#dfe9ff', 0.8);
cam.add(sun, fill);
sun.position.set(-60, 90, 70);
fill.position.set(80, -20, 30);
scene.add(cam);
const W = new THREE.Group(),
  LN = new THREE.LineSegments(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: '#c4500c', transparent: true, opacity: 0.55 }),
  );
scene.add(W);
W.matrixAutoUpdate = true;
LN.raycast = () => {};
THREE.Mesh.prototype.raycast = LIB.acceleratedRaycast;
const plane = new THREE.Plane(new V3(0, 0, -1), 0),
  MT = {};
function mt(name, st) {
  const k = name + '|' + st;
  if (MT[k]) return MT[k];
  let m;
  if (name === 'ctx')
    m = new THREE.MeshStandardMaterial({
      color: '#8d979c',
      transparent: true,
      opacity: st.includes('s') ? 0.5 : 0.2,
      depthWrite: false,
      roughness: 0.6,
    });
  else if (name === 'rod')
    m = new THREE.MeshStandardMaterial({
      color: '#c3c7cb',
      metalness: 0.9,
      roughness: 0.3,
      transparent: true,
      opacity: st.includes('s') ? 0.9 : 0.42,
      depthWrite: false,
    });
  else if (name === 'beam') m = new THREE.MeshBasicMaterial({ color: '#e3122a', transparent: true, opacity: 0.13, depthWrite: false });
  else if (name === 'knob') {
    m = mat('dark', st).clone();
  } else m = mat(name, st).clone();
  if (st.includes('s') && !['ctx', 'rod', 'glass'].includes(name)) {
    m.color.set('#ff7a1a');
    m.metalness = Math.min(m.metalness, 0.3);
    if (m.emissive) {
      m.emissive.set('#a83c00');
      m.emissiveIntensity = 0.35;
    }
  }
  if (st.includes('f')) {
    m.transparent = true;
    m.opacity = 0.16;
    m.depthWrite = false;
  }
  if (st.includes('c')) {
    m.clippingPlanes = [plane];
    m.side = ['glass', 'ctx', 'beam', 'rod'].includes(name) ? THREE.DoubleSide : THREE.FrontSide;
  }
  return (MT[k] = m);
}
// section caps: for each body the stencil counts back faces minus front faces; where any are left, the plane is inside the material
const stMat = back => {
  const k = 'st' + back;
  if (MT[k]) return MT[k];
  const m = new THREE.MeshBasicMaterial({
    side: back ? THREE.BackSide : THREE.FrontSide,
    colorWrite: false,
    depthWrite: false,
    depthTest: false,
    clippingPlanes: [plane],
  });
  m.stencilWrite = true;
  m.stencilFunc = THREE.AlwaysStencilFunc;
  m.stencilFail = m.stencilZFail = m.stencilZPass = back ? THREE.IncrementWrapStencilOp : THREE.DecrementWrapStencilOp;
  return (MT[k] = m);
};
const capMat = name => {
  const k = 'cap' + name;
  if (MT[k]) return MT[k];
  const c = new THREE.Color(COL[name] || '#777');
  c.lerp(new THREE.Color('#ffffff'), name === 'white' || name === 'ptfe' ? 0 : 0.42);
  const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false });
  m.stencilWrite = true;
  m.stencilRef = 0;
  m.stencilFunc = THREE.NotEqualStencilFunc;
  m.stencilFail = m.stencilZFail = m.stencilZPass = THREE.ReplaceStencilOp;
  return (MT[k] = m);
};
const quad = new THREE.PlaneGeometry(900, 900);
let capN = 0;
function caps(e, name) {
  const o = 1 + ++capN * 0.01;
  for (const back of [true, false]) {
    const q = new THREE.Mesh(e.geometry, stMat(back));
    q.matrixAutoUpdate = false;
    q.matrix.copy(e.matrix);
    q.renderOrder = o;
    q.raycast = () => {};
    W.add(q);
  }
  const q = new THREE.Mesh(quad, capMat(name));
  q.matrixAutoUpdate = false;
  const p = plane.coplanarPoint(v3()),
    M = new M4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), plane.normal)).setPosition(p);
  q.matrix.copy(W.matrixWorld.clone().invert().multiply(M));
  q.renderOrder = o + 0.005;
  q.raycast = () => {};
  q.frustumCulled = false;
  W.add(q);
}
const clearScene = () => {
  for (const c of [...W.children]) W.remove(c);
  draw();
};
const shown = it => (it.kind === 'hw' ? view.hw : it.kind === 'ctx' || it.kind === 'beam' ? view.ctx : true);
function scene3() {
  if (!cur?.d) return;
  for (const c of [...W.children]) W.remove(c);
  W.quaternion.setFromUnitVectors(cur.up, v3(0, 1, 0));
  if (cur.up.y === 1) W.quaternion.identity();
  W.updateMatrixWorld();
  const cut = !!view.cut;
  if (cut) setPlane();
  capN = 0;
  const lines = [],
    any = sel && sel.size;
  for (const it of items) {
    if (!shown(it) && !(any && sel.has(it))) continue;
    if (cut && it.kind === 'hw' && gone(it)) continue;
    const s = any && sel.has(it),
      bodyLike = it.kind === 'body',
      faded = bodyLike && !s && (view.xray || any),
      E = T(it.off.x * view.e, it.off.y * view.e, it.off.z * view.e),
      clip = cut && (it.kind !== 'hw' || view.cutHw),
      st = (s ? 's' : '') + (faded ? 'f' : '') + (clip ? 'c' : '');
    for (const p of it.parts || [it]) {
      const e = new THREE.Mesh(p.geo, mt(p.mat, st));
      e.matrixAutoUpdate = false;
      e.matrix.copy(mul(E, p.m));
      e.userData.it = it;
      if (it.kind === 'beam') e.raycast = () => {};
      if (faded || it.kind === 'ctx') e.renderOrder = 2;
      W.add(e);
      if (clip && !faded && !['glass', 'ctx', 'beam', 'rod'].includes(p.mat)) caps(e, p.mat.replace('_r', ''));
    }
    if (view.e > 0.02 && it.off.lengthSq() > 1 && it.kind !== 'ctx') {
      const c = it.p ? it.p.clone() : it.box ? it.box.getCenter(v3()) : v3().setFromMatrixPosition(it.m);
      lines.push(...c.toArray(), ...c.addScaledVector(it.off, view.e).toArray());
    }
  }
  LN.geometry.dispose();
  LN.geometry = new THREE.BufferGeometry();
  LN.geometry.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  if (lines.length) W.add(LN);
  W.updateMatrixWorld(true);
  draw();
}
// with a section on, hardware entirely on the removed side is not drawn
function gone(it) {
  const b = new THREE.Box3();
  for (const p of it.parts || [it]) {
    if (!p.geo.boundingBox) p.geo.computeBoundingBox();
    b.union(p.geo.boundingBox.clone().applyMatrix4(mul(W.matrixWorld, T(it.off.x * view.e, it.off.y * view.e, it.off.z * view.e), p.m)));
  }
  const n = plane.normal,
    q = v3(n.x > 0 ? b.max.x : b.min.x, n.y > 0 ? b.max.y : b.min.y, n.z > 0 ? b.max.z : b.min.z);
  return plane.distanceToPoint(q) < 0.2;
}
function bounds(all) {
  const b = new THREE.Box3();
  for (const it of items) {
    if (!all && (it.kind === 'ctx' || it.kind === 'beam')) continue;
    if (it.kind === 'hw' && !view.hw) continue;
    for (const p of it.parts || [it]) {
      if (!p.geo.boundingBox) p.geo.computeBoundingBox();
      b.union(p.geo.boundingBox.clone().applyMatrix4(mul(W.matrixWorld, T(it.off.x * view.e, it.off.y * view.e, it.off.z * view.e), p.m)));
    }
  }
  return b;
}
function partBox() {
  const b = new THREE.Box3();
  for (const it of items) if (it.kind === 'body') b.union(it.box);
  return b;
}
function setPlane() {
  const b = new THREE.Box3();
  for (const it of items) if (it.kind === 'body') b.union(it.box.clone().applyMatrix4(W.matrixWorld));
  const k = { x: 0, y: 1, z: 2 }[view.cut],
    lo = b.min.getComponent(k),
    hi = b.max.getComponent(k),
    at = lo + (hi - lo) * view.at,
    n = v3();
  n.setComponent(k, view.flip ? 1 : -1);
  plane.set(n, view.flip ? -at : at);
  const o = (lo + hi) / 2;
  $('#cutV').textContent = fmt(at - o) + ' mm';
}
const VW = { iso: [-0.6, 0.5, 0.85], front: [0, 0.001, 1], side: [1, 0.001, 0], top: [0, 1, 0.0001], back: [0, 0.001, -1] };
function fit(dir) {
  const b = bounds();
  if (b.isEmpty()) return;
  const c = b.getCenter(v3()),
    z = b.getSize(v3()),
    d = dir ? v3(...dir).normalize() : cam.position.clone().sub(ctl.target).normalize();
  cam.position.copy(c).add(d);
  cam.up.set(0, 1, 0);
  cam.lookAt(c);
  const q = cam.quaternion.clone().invert(),
    t = Math.tan((cam.fov * D2R) / 2);
  let h = 0;
  for (let i = 0; i < 8; i++) {
    const p = v3(i & 1 ? z.x : -z.x, i & 2 ? z.y : -z.y, i & 4 ? z.z : -z.z)
      .multiplyScalar(0.5)
      .applyQuaternion(q);
    h = Math.max(h, Math.abs(p.x) / (t * cam.aspect) + p.z, Math.abs(p.y) / t + p.z);
  }
  ctl.target.copy(c);
  cam.position.copy(c).addScaledVector(d, h * 1.12);
  ctl.update();
  draw();
}
let raf = 0;
function draw() {
  if (!raf)
    raf = requestAnimationFrame(() => {
      raf = 0;
      const D = cam.position.distanceTo(ctl.target);
      cam.near = Math.max(0.5, D / 60);
      cam.far = D * 8 + 900;
      cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    });
}
ctl.addEventListener('change', draw);
function size() {
  const r = $('#view').getBoundingClientRect();
  if (!r.width || !r.height) return;
  renderer.setSize(r.width, r.height, false);
  const a = cam.aspect;
  cam.aspect = r.width / r.height;
  cam.updateProjectionMatrix();
  if (items.length && Math.abs(a - cam.aspect) > 0.25) fit();
  else draw();
}
const ro = new ResizeObserver(size);
ro.observe($('#view'));

// ---- pointing ----------------------------------------------------
const rc = new THREE.Raycaster(),
  pt2 = new THREE.Vector2();
let dn = null;
function pick(e) {
  const r = cv.getBoundingClientRect();
  pt2.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
  rc.setFromCamera(pt2, cam);
  const h = rc
    .intersectObjects(W.children, false)
    .filter(h => h.object.userData.it && (!h.object.material.clippingPlanes?.length || plane.distanceToPoint(h.point) >= 0));
  return (
    h.find(q => q.object.userData.it.kind === 'hw' && (view.xray || sel?.size)) ||
    h.find(q => q.object.userData.it.kind !== 'ctx') ||
    h[0]
  )?.object.userData.it;
}
cv.addEventListener('pointerdown', e => (dn = [e.clientX, e.clientY]));
cv.addEventListener('pointermove', e => {
  if (e.buttons) {
    tip();
    return;
  }
  const it = pick(e);
  tip(e, it && it.name);
});
cv.addEventListener('pointerleave', () => tip());
cv.addEventListener('click', e => {
  if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 4) return;
  const it = pick(e);
  choose(it && it.kind !== 'ctx' ? items.filter(o => o.name === it.name && o.kind === it.kind) : null);
});
function tip(e, t) {
  const b = $('#tip');
  b.hidden = !t;
  if (t) {
    b.textContent = t;
    b.style.left = Math.min(e.clientX + 14, innerWidth - 260) + 'px';
    b.style.top = e.clientY + 14 + 'px';
  }
}
function choose(l) {
  const n = l && l.length ? new Set(l) : null;
  sel = n && sel && n.size === sel.size && [...n].every(x => sel.has(x)) ? null : n;
  scene3();
  rows();
}

// ---- part panel ---------------------------------------------------------
const size3 = () => {
  const b = partBox();
  if (b.isEmpty()) return '';
  const s = b.getSize(v3());
  return [s.x, s.y, s.z].map(x => fmt(x)).join(' × ') + ' mm';
};
function groups(kind) {
  const g = new Map();
  for (const it of items) {
    if (it.kind !== kind && !(kind === 'hw' && it.list)) continue;
    (g.get(it.name) || g.set(it.name, []).get(it.name)).push(it);
  }
  return [...g].sort((a, b) => a[0].localeCompare(b[0], 'es', { numeric: true }));
}
let LST = [];
function rows() {
  document.querySelectorAll('[data-r]').forEach(b => {
    const l = LST[b.dataset.r];
    b.setAttribute('aria-pressed', !!(sel && l && l.length === sel.size && l.every(x => sel.has(x))));
  });
}
function panel() {
  const c = cur;
  $('#pT').textContent = title(c.path);
  const d = c.d;
  $('#pS').textContent = d ? size3() : '';
  $('#pO').textContent = c.path + (LIVE.has(c.path) ? ' · ' + tr('yours') : '');
  $('#gh').hidden = LIVE.has(c.path) && MAIN[c.path] !== FILES[c.path];
  $('#gh').href = `https://github.com/${REPO.repo}/blob/${BRANCH ? brUrl(BRANCH.name) : 'main'}/${c.path}`;
  $('#err').hidden = !c.err;
  $('#errT').textContent = c.err || '';
  LST = [];
  const li = (n, l, cls = '') => {
    LST.push(l);
    return `<li><button data-r="${LST.length - 1}" class="${cls}" aria-pressed="false"><b>${l.length}</b><span>${esc(n)}</span></button></li>`;
  };
  if (d) {
    const pr = groups('body'),
      h = groups('hw'),
      g = groups('glass').filter(q => !q[1][0].list),
      x = groups('ctx').filter(q => q[0] !== tr('ref'));
    $('#lP').innerHTML = pr.map(q => li(...q)).join('') + g.map(q => li(...q)).join('');
    $('#lH').innerHTML = h.map(q => li(...q)).join('') || `<li class="nt">${tr('noHw')}</li>`;
    $('#lX').innerHTML = x.map(q => li(...q)).join('');
    $('#xW').hidden = !x.length;
    $('#lC').innerHTML =
      (d.warn || []).map(w => `<li class="wn">${tr('warns')}: ${esc(w)}</li>`).join('') +
        probs.map(p => li(p.t, p.its, 'bad')).join('') +
        notes.map(p => li(p.t, p.its, 'warn')).join('') || `<li class="nt">${tr(h.length ? 'allFits' : 'nothing')}</li>`;
    $('#cN').textContent = probs.length + (d.warn || []).length || '';
    $('#cp').hidden = !h.length;
    $('#log').textContent =
      (d.log || '')
        .split('\n')
        .filter(s => /^ECHO/.test(s) && !/^ECHO: HW/.test(s))
        .map(s => s.replace(/^ECHO: "?|"$/g, ''))
        .join('\n\n') || tr('noLog');
  }
  form();
}
const title = p => {
  const n = base(p).replace(/_/g, ' ');
  return (n[0].toUpperCase() + n.slice(1)).replace(/\b(xy|qm|opm32)\b/i, w => w.toUpperCase());
};
$('#side').addEventListener('click', e => {
  const b = e.target.closest('[data-r]');
  if (b) choose(LST[b.dataset.r]);
});
$('#cp').onclick = () => {
  const tx =
      `${title(cur.path)}\n` +
      groups('hw')
        .map(([n, l]) => l.length + '\t' + n)
        .join('\n'),
    b = $('#cp'),
    o = b.textContent,
    ok = () => {
      b.textContent = tr('copied');
      setTimeout(() => (b.textContent = o), 1400);
    };
  (navigator.clipboard?.writeText(tx) || Promise.reject()).then(ok).catch(() => toast(tr('noCopy')));
};

// ---- parameters ------------------------------------------------------------------
const HIDE = /^(show_|section|\$fn$|chamfer_steps$|thread_(fn|zres)$)/;
const presets = () => {
  try {
    return JSON.parse(FILES[cur.path.replace(/\.scad$/, '.json')] || '{}').parameterSets || {};
  } catch {
    return {};
  }
};
let openG = new Set();
function form() {
  const c = cur,
    val = p => {
      const v = c.ch[p.k];
      return v !== undefined ? v : p.k === 'part' && p.opts?.some(o => o[0] === 'assembly') ? 'assembly' : p.v;
    },
    G = new Map();
  for (const p of c.ps) if (!HIDE.test(p.k)) (G.get(p.group) || G.set(p.group, []).get(p.group)).push(p);
  const pn = Object.keys(presets());
  $('#prW').hidden = !pn.length;
  $('#pre').innerHTML =
    `<option value="">${tr('fileValues')}</option>` +
    pn.map(n => `<option${n === c.preset ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const n = Object.keys(c.ch).length;
  $('#rst').hidden = !n;
  $('#fine').checked = c.fine;
  if (![...G.keys()].some(k => openG.has(k))) [...G.keys()].slice(0, 2).forEach(k => openG.add(k));
  const inp = (p, v) => {
    const a = `data-k="${esc(p.k)}" id="f-${esc(p.k).replace('$', 'S')}"`;
    if (typeof p.v === 'boolean') return `<input type="checkbox" ${a}${v ? ' checked' : ''}>`;
    if (p.opts)
      return `<select ${a}>${p.opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(v) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
    if (typeof p.v === 'number')
      return `<input type="number" ${a} value="${v}"${p.min !== undefined ? ` min="${p.min}" max="${p.max}"` : ''} step="${p.step || 'any'}">`;
    return `<input type="text" ${a} value="${esc(typeof v === 'string' ? v : JSON.stringify(v))}">`;
  };
  $('#frm').innerHTML =
    [...G]
      .map(
        ([g, l]) =>
          `<details data-g="${esc(g)}"${openG.has(g) ? ' open' : ''}><summary>${esc(g)}${l.some(p => p.k in c.ch) ? ` <i>${tr('modified')}</i>` : ''}</summary>${l.map(p => `<label class="${typeof p.v === 'boolean' ? 'ck' : ''}${p.k in c.ch ? ' mod' : ''}"><span title="${esc(p.k)}">${esc(p.desc || p.k)}</span>${inp(p, val(p))}</label>`).join('')}</details>`,
      )
      .join('') || `<p class="nt">${tr('noParams')}</p>`;
}
$('#frm').addEventListener(
  'toggle',
  e => {
    const g = e.target.dataset?.g;
    if (g) e.target.open ? openG.add(g) : openG.delete(g);
  },
  true,
);
let deb = 0;
const again = () => {
  clearTimeout(deb);
  deb = setTimeout(() => {
    sel = null;
    build();
  }, 350);
};
$('#frm').addEventListener('change', e => {
  const k = e.target.dataset.k,
    p = cur.ps.find(p => p.k === k);
  if (!p) return;
  let v;
  if (typeof p.v === 'boolean') v = e.target.checked;
  else if (typeof p.v === 'number') {
    v = parseFloat(e.target.value);
    if (!isFinite(v)) {
      form();
      return;
    }
  } else if (typeof p.v === 'string') v = e.target.value;
  else {
    try {
      v = JSON.parse(e.target.value);
    } catch {
      form();
      return;
    }
  }
  if (JSON.stringify(v) === JSON.stringify(p.v) && k !== 'part') delete cur.ch[k];
  else if (k === 'part' && v === 'assembly') delete cur.ch[k];
  else cur.ch[k] = v;
  form();
  again();
});
$('#pre').onchange = e => {
  const s = presets()[e.target.value];
  cur.preset = e.target.value;
  cur.ch = {};
  cur.only = s?.part;
  if (s)
    for (const p of cur.ps) {
      if (HIDE.test(p.k) || p.k === 'part' || !(p.k in s)) continue;
      let v = s[p.k];
      if (typeof p.v === 'number') v = +v;
      else if (typeof p.v === 'boolean') v = String(v) === 'true';
      else if (typeof p.v !== 'string' && typeof v === 'string') {
        try {
          v = JSON.parse(v);
        } catch {
          continue;
        }
      }
      if (JSON.stringify(v) !== JSON.stringify(p.v)) cur.ch[p.k] = v;
    }
  form();
  again();
};
$('#rst').onclick = () => {
  cur.ch = {};
  cur.preset = '';
  form();
  again();
};
$('#fine').onchange = e => {
  cur.fine = e.target.checked;
  again();
};

// ---- gallery -----------------------------------------------------------------------
const mark = p => {
  const m = BRANCH ? BRANCH.marks.get(p) : LIVE.has(p) && MAIN[p] !== FILES[p] && (MAIN[p] === undefined ? 'new' : 'changed');
  return m ? `<small${m === 'viaLib' ? ` class="lib" title="${esc(tr('viaLibT'))}"` : ''}>${tr(m)}</small>` : '';
};
function cards() {
  const q = $('#q').value.trim().toLowerCase(),
    own = brOwn(),
    G = new Map();
  for (const p of Object.keys(FILES)) {
    if (!/^parts\/.*\.scad$/.test(p)) continue;
    const f = p.split('/')[1];
    if (q && !(title(p) + ' ' + fam(f)).toLowerCase().includes(q)) continue;
    const g = own.includes(p) ? '*' : f;
    (G.get(g) || G.set(g, []).get(g)).push(p);
  }
  const L = [...G].sort(
    (a, b) =>
      (b[0] === '*') - (a[0] === '*') ||
      (b[0] === 'loose') - (a[0] === 'loose') ||
      (a[0] === 'test_coupons') - (b[0] === 'test_coupons') ||
      fam(a[0]).localeCompare(fam(b[0])),
  );
  $('#cards').innerHTML =
    L.map(
      ([f, l]) =>
        `<h3>${esc(f === '*' ? tr('brGroup') : fam(f))}</h3>` +
        l
          .sort((a, b) => own.indexOf(a) - own.indexOf(b) || (a < b ? -1 : 1))
          .map(
            p =>
              `<button class="card" data-p="${esc(p)}" aria-pressed="${cur?.path === p}">${THUMBS[base(p)] ? `<img alt="" src="${THUMBS[base(p)]}">` : '<span class="noimg">.scad</span>'}<b>${esc(title(p))}</b>${mark(p)}</button>`,
          )
          .join(''),
    ).join('') || `<p class="nt">${tr('noMatch')}</p>`;
}
$('#q').oninput = cards;
$('#cards').onclick = e => {
  const b = e.target.closest('[data-p]');
  if (b) open(b.dataset.p);
};

// ---- files from the computer: dropped or picked -------------------------------------------
let watch = [],
  mine = 0; // mine: parts opened from the computer (0: none, 1: a single file)
const srcText = () =>
  mine > 1
    ? tr('folder', mine)
    : mine
      ? tr('file')
      : BRANCH
        ? tr('fromBranch', BRANCH.name)
        : tr('fromMain', REPO.commit, LANG === 'es' ? REPO.date.split('-').reverse().join('/') : REPO.date);
const place1 = rel => {
  const s = rel.replace(/\\/g, '/').split('/').filter(Boolean),
    i = s.findIndex((x, k) => (x === 'parts' || x === 'lib') && k < s.length - 1);
  if (i >= 0 && !s.slice(0, i + 1).some(x => x.startsWith('.'))) return s.slice(i).join('/');
  if (i >= 0) return null;
  const n = s[s.length - 1],
    hit = Object.keys(FILES).filter(p => p.endsWith('/' + n));
  return hit.length === 1 ? hit[0] : s.length > 1 && s.some(x => x.startsWith('.') || x === 'docs') ? null : 'parts/loose/' + n;
};
async function take(list) {
  // [{rel, get:()=>File}]
  const got = [];
  for (const f of list) {
    if (!/\.(scad|json)$/i.test(f.rel)) continue;
    const p = place1(f.rel);
    if (!p || (/\.json$/.test(p) && !/^parts\//.test(p))) continue;
    try {
      const x = await f.get();
      got.push({ p, get: f.get, t: x.lastModified, text: await x.text() });
    } catch {}
  }
  const sc = got.filter(g => /\.scad$/.test(g.p));
  if (!sc.length) {
    toast(tr('noScad'));
    return;
  }
  brJob++;
  if (BRANCH) {
    BRANCH = null;
    FILES = { ...MAIN };
  }
  for (const g of got) {
    FILES[g.p] = g.text;
    LIVE.add(g.p);
  }
  const m = new Map(watch.map(w => [w.p, w]));
  for (const g of got) m.set(g.p, g);
  watch = [...m.values()];
  const parts = sc.filter(g => /^parts\//.test(g.p)),
    nw = parts.filter(g => MAIN[g.p] !== g.text).sort((a, b) => b.t - a.t),
    to = parts.length === 1 ? parts[0] : nw[0];
  mine = got.length > 1 ? parts.length : 1;
  brMenu();
  cards();
  if (to) await open(to.p);
  else if (cur) await open(cur.path, true);
  toast(to ? tr(nw.length > 1 ? 'openedLast' : 'opened', title(to.p), nw.length) : tr('sameAsMain'));
}
let polling = false,
  warned = false;
setInterval(async () => {
  if (polling || !watch.length || document.hidden) return;
  polling = true;
  let hit = false;
  const list = watch;
  const dp = cur && Params.deps(FILES, cur.path);
  try {
    for (const w of list) {
      try {
        const f = await w.get();
        if (f.lastModified !== w.t) {
          const t = await f.text();
          if (watch !== list) return;
          w.t = f.lastModified;
          if (t && t !== FILES[w.p]) {
            FILES[w.p] = t;
            if (dp?.has(w.p) || w.p === cur?.path.replace(/\.scad$/, '.json')) hit = true;
          }
        }
      } catch (x) {
        if (w.once && !warned) {
          warned = true;
          toast(tr('noReread'));
        }
      }
    }
  } finally {
    polling = false;
  }
  if (hit) {
    cards();
    open(cur.path, true);
  }
}, 1200);
const walkEntry = async (en, pre = '') => {
  const rel = pre + en.name;
  if (en.isFile) return [{ rel, get: () => new Promise((a, b) => en.file(a, b)) }];
  if (/^\.|^(node_modules|docs|tools)$/.test(en.name)) return [];
  const r = en.createReader(),
    o = [];
  for (;;) {
    const l = await new Promise((a, b) => r.readEntries(a, b));
    if (!l.length) break;
    for (const x of l) o.push(...(await walkEntry(x, rel + '/')));
  }
  return o;
};
const walkH = async (h, pre = '') => {
  const rel = pre + h.name;
  if (h.kind === 'file') return [{ rel, get: () => h.getFile() }];
  if (/^\.|^(node_modules|docs|tools)$/.test(h.name)) return [];
  const o = [];
  for await (const x of h.values()) o.push(...(await walkH(x, rel + '/')));
  return o;
};
let dragN = 0;
addEventListener('dragenter', e => {
  e.preventDefault();
  dragN++;
  document.body.classList.add('dropping');
});
addEventListener('dragleave', () => {
  if (--dragN <= 0) {
    dragN = 0;
    document.body.classList.remove('dropping');
  }
});
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', async e => {
  e.preventDefault();
  dragN = 0;
  document.body.classList.remove('dropping');
  const it = [...e.dataTransfer.items].filter(i => i.kind === 'file'),
    ent = it.map(i => i.webkitGetAsEntry?.()),
    hs = it.map(i => i.getAsFileSystemHandle?.()?.catch?.(() => null)),
    fl = [...e.dataTransfer.files];
  load(tr('reading'));
  let l = [];
  try {
    const H = await Promise.all(hs);
    for (let i = 0; i < it.length; i++) {
      try {
        if (H[i]) {
          l.push(...(await walkH(H[i])));
          continue;
        }
      } catch {}
      if (ent[i]) l.push(...(await walkEntry(ent[i])));
    }
  } catch {}
  if (!l.length) l = fl.map(f => ({ rel: f.name, get: async () => f, once: true }));
  load('');
  take(l);
});
// Chrome and Edge give a handle that can be read again after each save; elsewhere, or inside a frame, a plain file input
const pick2 = async (fn, input, opt) => {
  if (window[fn] && window.top === window.self) {
    try {
      const r = await window[fn](opt),
        l = [];
      for (const h of [].concat(r)) l.push(...(await walkH(h)));
      if (l.length) take(l);
    } catch (x) {
      if (x.name !== 'AbortError') $(input).click();
    }
  } else $(input).click();
};
$('#oF').onclick = () =>
  pick2('showOpenFilePicker', '#iF', {
    multiple: true,
    types: [{ description: 'OpenSCAD', accept: { 'text/plain': ['.scad', '.json'] } }],
  });
$('#oD').onclick = () => pick2('showDirectoryPicker', '#iD');
for (const i of ['#iF', '#iD'])
  $(i).onchange = e => {
    const l = [...e.target.files].map(f => ({ rel: f.webkitRelativePath || f.name, get: async () => f, once: true }));
    e.target.value = '';
    if (l.length) take(l);
  };

// ---- toolbar and keyboard ----------------------------------------------------------------------
const tog = k => {
    view[k] = !view[k];
    bar();
    scene3();
  },
  bar = () => {
    document.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', view[b.dataset.o]));
    $('#cutW').hidden = !view.cut;
  };
document.querySelectorAll('[data-o]').forEach(b => (b.onclick = () => tog(b.dataset.o)));
document.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => fit(VW[b.dataset.v])));
$('#fit').onclick = () => fit();
$('#ex').oninput = e => {
  view.e = +e.target.value;
  scene3();
};
$('#ex').onchange = () => fit();
$('#cut').onchange = e => {
  view.cut = e.target.value;
  bar();
  scene3();
};
$('#cutA').oninput = e => {
  view.at = +e.target.value;
  scene3();
};
$('#roll').onclick = () => {
  const u = cur?.up;
  if (!u) return;
  const o = [
      [0, 1, 0],
      [0, 0, 1],
      [0, -1, 0],
      [0, 0, -1],
    ],
    i = o.findIndex(q => q[0] === u.x && q[1] === u.y && q[2] === u.z);
  cur.up = v3(...o[(i + 1) % 4]);
  scene3();
  fit();
};
$('#galT').onclick = () => {
  document.body.classList.toggle('nogal');
  setTimeout(size, 30);
};
$('#helpB').onclick = () => $('#dlg').showModal();
$('#dX').onclick = () => $('#dlg').close();
let tt = 0;
function toast(t) {
  const b = $('#toast');
  b.textContent = t;
  b.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => b.classList.remove('on'), 5200);
}
addEventListener('keydown', e => {
  if ($('#dlg').open || (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range'))
    return;
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) return;
  if (k === 'escape') {
    choose(null);
  } else if (k === '0') fit();
  else if (k === '1') fit(VW.iso);
  else if (k === 't') tog('hw');
  else if (k === 'x') tog('xray');
  else if (k === 'v') tog('ctx');
  else if (k === 'e') {
    view.e = view.e ? 0 : 1;
    $('#ex').value = view.e;
    scene3();
    fit();
  }
});

// ---- language and links ----
function setLang(l) {
  LANG = l;
  try {
    localStorage.setItem('optsys-viewer-lang', l);
  } catch {}
  texts();
  if (REPO.commit) {
    brMenu();
    cards();
  }
  if (cur) {
    if (cur.d) {
      sel = null;
      place();
      scene3();
    }
    panel();
  }
  bar();
}
function texts() {
  document.documentElement.lang = LANG;
  document.title = tr('title');
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = tr(e.dataset.t);
  for (const e of document.querySelectorAll('[data-tt]')) {
    e.title = tr(e.dataset.tt);
    e.setAttribute('aria-label', tr(e.dataset.tt));
  }
  for (const e of document.querySelectorAll('[data-tl]')) e.setAttribute('aria-label', tr(e.dataset.tl));
  $('#q').placeholder = tr('search');
  $('#lang').textContent = LANG === 'es' ? 'EN' : 'ES';
}
$('#lang').onclick = () => setLang(LANG === 'es' ? 'en' : 'es');
addEventListener('hashchange', () => {
  const { id, br } = byHash();
  if (br !== (BRANCH?.name || '')) return useBranch(br, id);
  const p = Object.keys(FILES).find(p => isPart(p) && base(p) === id);
  if (p && p !== cur?.path) open(p);
});

// ---- start ---------------------------------------------------------------------------------
(async () => {
  texts();
  bar();
  load(tr('loading'));
  try {
    for (const r of await jget('repo.json')) {
      if (r.path) FILES[r.path] = r.text;
      else Object.assign(REPO, r);
    }
    MAIN = { ...FILES };
    brMenu();
  } catch (x) {
    load('');
    toast(tr('loadFail', x.message));
  }
  try {
    THUMBS = await jget('thumbs.json');
  } catch {}
  const { id, br } = byHash(),
    list = REPO.repo && brList();
  if (br && REPO.repo) {
    await list;
    if (await useBranch(br, id)) return;
  }
  let l = null;
  try {
    l = localStorage.getItem('optsys-viewer-last');
  } catch {}
  const p = Object.keys(FILES).find(p => isPart(p) && base(p) === id) || (FILES[l] ? l : 'parts/mirror_mounts/mirror_mount_kinematic.scad');
  if (FILES[p]) open(p);
  else cards();
})();
