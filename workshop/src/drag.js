// ---- dragging ---------------------------------------------------------
const rc = new THREE.Raycaster(),
  ptr = new THREE.Vector2();
let drag = null;
const setPtr = e => {
  const r = cv.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
  rc.setFromCamera(ptr, cam);
  return {
    x: e.clientX - r.left,
    y: e.clientY - r.top,
    w: r.width,
    h: r.height,
    in: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom,
  };
};
function pick() {
  rc.firstHitOnly = true;
  scene.updateMatrixWorld(); // it may not have been drawn since the last change
  const h = rc.intersectObjects([...gItems.children, ...gBatch.children, gBoard.children[0]], false).filter(q => q.object.visible);
  for (const q of h) {
    const it = q.object.userData.it || q.object.userData.own?.[q.instanceId];
    if (it) {
      if (opts.xray && 0) continue;
      return { it, p: q.point };
    }
    if (q.object.userData.board) return null;
  }
  return null;
}
const toScr = (p, s) => {
  const q = p.clone().project(cam);
  return [((q.x + 1) / 2) * s.w, ((1 - q.y) / 2) * s.h, q.z];
};
const onPlane = y => {
  // seen from the side, the bench is a line: things move across the view, not away from it
  const n = cam.getWorldDirection(v3());
  if (Math.abs(n.y) < 0.05) {
    n.setY(0).normalize();
    return rc.ray.at(n.dot(ctl.target.clone().sub(rc.ray.origin)) / n.dot(rc.ray.direction), v3());
  }
  const t = (y - rc.ray.origin.y) / rc.ray.direction.y;
  return t > 0 && t < 4000 ? rc.ray.at(t, v3()) : null;
};
function lineAt(h, s) {
  const M = mul(world(h), s.m),
    a = v3(0, 0, 0).applyMatrix4(M),
    u = (s.ax === 'y' ? v3(0, 1, 0) : v3(0, 0, 1)).transformDirection(M),
    r = rc.ray,
    w = a.clone().sub(r.origin),
    b = u.dot(r.direction),
    d = u.dot(w),
    e = r.direction.dot(w),
    D = 1 - b * b;
  let t = D < 1e-4 ? 0 : (b * e - d) / D;
  t = Math.min(s.lin[1], Math.max(s.lin[0], t));
  return { t, p: a.addScaledVector(u, t) };
}
function marks(it, act) {
  for (const m of gMark.children) {
    m.geometry.dispose?.();
  }
  gMark.clear();
  if (!it) return;
  for (const q of places(it)) {
    const M = mul(world(q.h), q.s.m),
      on = act && act.h === q.h && act.s.k === q.s.k,
      col = on ? '#ff7a1a' : '#12a5b5';
    const mt = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: on ? 1 : 0.75, depthTest: false, toneMapped: false });
    const r = { cage: 0 }[q.s.kind.split(':')[0]],
      sz =
        q.s.kind.startsWith('cage') || q.s.kind.startsWith('pair') || q.s.kind.startsWith('end') || q.s.kind.startsWith('port')
          ? STD[q.s.kind.split(':')[1]].s * 0.72
          : q.s.kind === 'lens'
            ? lensDof(q.h) / 2 + 2
            : q.s.kind === 'pst'
              ? 9
              : q.s.kind === 'rms'
                ? 13
                : q.s.kind.startsWith('q') || q.s.kind.startsWith('b')
                  ? 24
                  : 16;
    if (q.s.lin) {
      const L = q.s.lin[1] - q.s.lin[0],
        g = new THREE.CylinderGeometry(on ? 1.3 : 0.8, on ? 1.3 : 0.8, L, 8);
      const e = new THREE.Mesh(g, mt);
      e.matrixAutoUpdate = false;
      e.matrix.copy(
        q.s.ax === 'y' ? mul(M, T(0, (q.s.lin[0] + q.s.lin[1]) / 2, 0)) : mul(M, T(0, 0, (q.s.lin[0] + q.s.lin[1]) / 2), RX(Math.PI / 2)),
      );
      e.renderOrder = 9;
      gMark.add(e);
    } else {
      const e = new THREE.Mesh(new THREE.TorusGeometry(sz, on ? 1.4 : 0.8, 8, 48), mt);
      e.matrixAutoUpdate = false;
      e.matrix.copy(
        ['plat', 'm6', 'ptop', 'qm39', 'cartop'].includes(q.s.kind)
          ? mul(M, q.s.kind === 'qm39' ? T(0, 26, 0) : new M4(), RX(Math.PI / 2))
          : M,
      );
      e.renderOrder = 9;
      gMark.add(e);
    }
  }
  draw();
}
const lensDof = h => TX(h.t, 'lensD')(h) || 25.4;
function dragMove(e) {
  if (drag.many) return moveMany(e);
  const s = setPtr(e),
    it = drag.it;
  if (!s.in && drag.isNew) {
    if (S.items.includes(it)) {
      restoreDrag();
    }
    return;
  }
  if (drag.isNew && !S.items.includes(it)) {
    S.items = JSON.parse(drag.before).items.map(i => ({ ...i }));
    S.items.push(it);
    it.par = null;
    reindex();
    it.y = 0;
  } else if (drag.wrapped) {
    S.items = JSON.parse(drag.before)
      .items.map(i => ({ ...i }))
      .filter(i => i.id !== it.id && !drag.sub.some(k => k.id === i.id));
    S.items.push(it, ...drag.sub);
    reindex();
    drag.wrapped = false;
    it.par = null;
  }
  let best = null;
  const pl = places(it);
  for (const q of pl) {
    let d, t;
    if (q.s.lin) {
      const l = lineAt(q.h, q.s);
      t = l.t;
      const c = toScr(l.p, s);
      d = Math.hypot(c[0] - s.x, c[1] - s.y);
      if (d > (drag.host === q.h.id ? 90 : 62)) continue;
    } else {
      const M = mul(world(q.h), q.s.m, q.s.kind === 'qm39' ? T(0, 24, 0) : new M4()),
        c = toScr(v3().setFromMatrixPosition(M), s);
      d = Math.hypot(c[0] - s.x, c[1] - s.y) * 0.8;
      if (d > 58) continue;
    }
    if (drag.host === q.h.id && q.s.k === drag.hsk) d *= 0.6;
    if (!best || d < best.d) best = { ...q, d, t };
  }
  const rk = rootKind(it),
    key = best && best.h.id + best.s.k;
  if (best && !best.swap) {
    const nw = it.par !== best.h.id || it.sk !== best.s.k;
    if (nw) {
      attach(it, best.h, best.s, best.t);
      drag.off = 0;
    }
    if (best.s.lin) {
      let t = best.t + (drag.host === best.h.id && !nw ? drag.off : 0);
      t = Math.round(t * (e.shiftKey ? 0.2 : 1)) / (e.shiftKey ? 0.2 : 1);
      if (best.s.ax === 'y') it.s = Math.min(best.s.lin[1], Math.max(best.s.lin[0], t));
      else {
        t = fit(it, best.h, best.s, t);
        if (!e.altKey) t = snapPost(it, best.h, best.s, t);
        it.s = fit(it, best.h, best.s, t);
      }
    }
  } else if (best && best.swap) {
    drag.swap = best;
  } else if (rk) {
    const h = rk === 'beam' || rk === 'head' ? (it._had ? it.y : beamH(it)) : rk === 'plat' || rk === 'post' ? 60 : 0,
      p = onPlane(h);
    if (p) {
      if (drag.grab && !drag.isNew) {
        p.x -= drag.grab.x;
        p.z -= drag.grab.z;
      }
      it._had = drag.had;
      const L = it.t === 'cage' || it.t === 'opmbar' || it.t === 'rail';
      p.x = Math.max(-S.board.w / 2, Math.min(S.board.w / 2, p.x));
      p.z = Math.max(-S.board.d / 2, Math.min(S.board.d / 2, p.z));
      if (L && !drag.isNew) {
        const m = mul(RY(it.r * D2R), T(0, 0, it.p.L / 2)).elements;
        p.x += m[12];
        p.z += m[14];
      }
      placeRoot(it, p.x, p.z);
      drag.had = 1;
    }
  } else if (TX(it.t, 'at')(it)[0].startsWith('cage:')) {
    const p = onPlane(beamH(it));
    if (p) {
      wrapCage(
        it,
        Math.max(-S.board.w / 2 + 80, Math.min(S.board.w / 2 - 80, p.x)),
        Math.max(-S.board.d / 2 + 30, Math.min(S.board.d / 2 - 30, p.z)),
      );
      drag.wrapped = true;
    }
  } else {
    it.par = null;
    const p = onPlane(60);
    if (p) {
      it.x = p.x;
      it.y = 60;
      it.z = p.z;
    }
    drag.void = true;
  }
  if (best) drag.void = false;
  if (rk || drag.wrapped) drag.void = false;
  if (!best || !best.swap) drag.swap = null;
  refresh();
  build();
  const now = performance.now();
  if (opts.rays && now - (drag.tr || 0) > 70) {
    drag.tr = now;
    trace(1);
  }
  marks(it, best);
  tip(
    e,
    drag.void
      ? L('Goes on ', 'Va en ') + needs(it)
      : best
        ? best.s.n + (best.s.lin ? L(', at ', ', a ') + fmt(it.s) + ' mm' : '')
        : drag.wrapped
          ? L('New cage with supports', 'Cage nueva con apoyos')
          : '',
  );
}
function restoreDrag() {
  const o = JSON.parse(drag.before);
  S.items = o.items.map(i => ({ ...i }));
  reindex();
  marks(null);
  build();
  if (opts.rays) trace();
}
function dragEnd(ok) {
  if (!drag) return;
  const d = drag;
  drag = null;
  marks(null);
  tip(null);
  document.body.classList.remove('drag');
  if (d.many) {
    if (!ok) {
      S.items = JSON.parse(d.before).items;
      reindex();
      sel = S.map.get(d.selId) || null;
      many = d.was;
    }
    update();
    commit();
    panel();
    return;
  }
  if (!ok || (d.void && !d.swap) || (d.isNew && !S.items.includes(d.it))) {
    const o = JSON.parse(d.before);
    S.items = o.items.map(i => ({ ...i }));
    reindex();
    sel = S.map.get(d.selId) || null;
    if (ok && d.void) toast(`${TYPES[d.it.t].n} ${L('goes on', 'va en')} ${needs(d.it)}.`);
    update();
    panel();
    return;
  }
  if (d.swap) {
    const w = d.swap.swap;
    removeItem(S.map.get(w.id) || w);
    d.it.par = null;
    reindex();
    attach(d.it, S.map.get(d.swap.h.id), d.swap.s);
  }
  if (d.isNew && TYPES[d.it.t].kid === 'lens') {
    const l = mk('lens');
    S.items.push(l);
    reindex();
    attach(l, d.it, sockets(d.it)[0]);
  }
  if (d.isNew && d.it.t === 'cage' && !d.it.par) supports(d.it);
  sel = d.it;
  update();
  commit();
  panel();
}
function startNew(t, p, e) {
  const it = mk(t, p);
  if (['cage', 'opmbar', 'rail'].includes(t)) it.r = 90;
  drag = { it, isNew: true, before: snap(), selId: sel?.id, off: 0, sub: [] };
  sel = it;
  document.body.classList.add('drag');
  dragMove(e);
}

let down = null;
cv.addEventListener(
  'pointerdown',
  e => {
    if (insp) return;
    cv.focus({ preventScroll: true });
    if (e.button !== 0 || down) return;
    setPtr(e);
    const h = pick();
    down = { x: e.clientX, y: e.clientY, h, id: e.pointerId };
    if (h) {
      ctl.enabled = false;
    }
  },
  true,
);
addEventListener('pointermove', e => {
  if (gdown) {
    gmove(e);
    return;
  }
  if (drag) {
    dragMove(e);
    return;
  }
  if (down && down.h && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
    let it = down.h.it;
    const y = TYPES[it.t];
    const hostK = it.par && sockOf(it);
    setPtr({ clientX: down.x, clientY: down.y });
    const u = grabbed(it);
    if (u) {
      startMany(u, it, down.h.p);
      document.body.classList.add('drag');
      moveMany(e);
      return;
    }
    drag = { it, before: snap(), selId: sel?.id, host: it.par, hsk: it.sk, off: 0, had: 1, sub: [] };
    const sub = [];
    for (const k of kids(it.id)) {
      sub.push(k);
    }
    for (let i = 0; i < sub.length; i++) sub.push(...kids(sub[i].id));
    drag.sub = sub;
    if (hostK?.lin) {
      drag.off = it.s - lineAt(S.map.get(it.par), hostK).t;
    }
    const w = world(it).elements,
      p = onPlane(
        !it.par ? (['beam', 'head'].includes(rootKind(it)) ? it.y : rootKind(it) === 'plat' || rootKind(it) === 'post' ? 60 : 0) : w[13],
      );
    drag.grab = p ? { x: p.x - w[12], z: p.z - w[14] } : { x: 0, z: 0 };
    it._had = 1;
    sel = it;
    document.body.classList.add('drag');
    dragMove(e);
  }
});
addEventListener('pointerup', e => {
  if (gdown) {
    gup(e);
    return;
  }
  ctl.enabled = true;
  if (drag) {
    dragEnd(true);
    down = null;
    return;
  }
  if (down) {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5 && e.target === cv) {
      const n = down.h?.it || null;
      if (e.ctrlKey || e.metaKey || e.shiftKey || adding) n && toggle(n);
      else {
        const u = n ? levelOf(n) : [],
          now = picked();
        if (u.length !== now.length || u.some(i => !now.includes(i))) choose(u);
      }
    }
    down = null;
  }
});
addEventListener('pointercancel', () => {
  ctl.enabled = true;
  down = null;
  gdown = null;
  if (drag) dragEnd(false);
});
cv.addEventListener('dblclick', () => {
  if (sel) inspect(sel);
});
let gdown = null;
const gmove = e => {
  const dx = e.clientX - gdown.x,
    dy = e.clientY - gdown.y;
  if (drag) {
    dragMove(e);
    return;
  }
  if (Math.hypot(dx, dy) > 7 && (gdown.mouse || Math.abs(dx) > Math.abs(dy) * 1.3)) {
    startNew(gdown.t, gdown.p, e);
  } else if (!gdown.mouse && Math.abs(dy) > 12) gdown = null;
};
const gup = e => {
  const g = gdown;
  gdown = null;
  if (drag) {
    dragEnd(setPtr(e).in && !(e.target.closest && e.target.closest('#gal')));
  } else autoAdd(g.t, g.p, where);
};
