// ---- several parts at once, and groups ---------------------------------------------
// Parts that move as one are all on the bench, or all on the same rods or post: anything else already
// moves with the assembly it is in, and stands for all of it. `g` in a part is the name of its group.
const picked = () => (sel ? [sel] : many.map(id => S.map.get(id)).filter(Boolean));
const members = it => (it.g ? S.items.filter(i => i.g === it.g) : [it]);
const isGroup = u => !!u[0].g && u.every(i => i.g === u[0].g) && members(u[0]).length === u.length;
const upTo = it => {
  const o = [];
  for (; it; it = S.map.get(it.par)) o.push(it);
  return o;
};
const lineOf = it => {
  const s = it.par && sockOf(it);
  return s?.lin ? { h: S.map.get(it.par), s } : null;
};
// the parts to move, so that everything in the list moves together
function units(list) {
  if (list.length < 2) return list;
  const C = list.map(upTo);
  let o = null;
  for (const h of C[0].slice(1)) {
    const u = C.map(c => c[c.findIndex(i => i === h) - 1]);
    if (u.every(i => i && i.sk === u[0].sk && lineOf(i))) {
      o = u;
      break;
    }
  }
  return [...new Set((o || C.map(c => c.at(-1))).flatMap(members))];
}
// a part taken to another place leaves its group, and nobody is a group alone
function tidyGroups() {
  const G = {};
  for (const i of S.items) if (i.g) ((G[i.g] ??= {})[i.par ? (lineOf(i) ? i.par + '|' + i.sk : '-') : ''] ??= []).push(i);
  for (const places of Object.values(G)) {
    const { '-': out = [], ...ok } = places,
      [first = [], ...rest] = Object.values(ok).sort((a, b) => b.length - a.length);
    for (const i of [...out, ...rest.flat(), ...(first.length < 2 ? first : [])]) delete i.g;
  }
}
const newGroup = () => {
  let n = 1;
  while (S.items.some(i => i.g === 'g' + n)) n++;
  return 'g' + n;
};

// ---- choosing
let adding = false; // every click adds, without Ctrl
function choose(l) {
  sel = l.length === 1 ? l[0] : null;
  many = l.length > 1 ? l.map(i => i.id) : [];
  build();
  panel();
}
// what a click on a part takes: its group (the outer one first), and inside a chosen group the part
function levelOf(it) {
  const now = picked(),
    G = upTo(it)
      .reverse()
      .map(members)
      .filter(m => m.length > 1);
  let k = 0;
  G.forEach((m, i) => {
    if (now.length && now.every(p => m.some(q => isDesc(p, q)))) k = i + 1;
  });
  return G[k] || [it];
}
function toggle(it) {
  const now = picked(),
    had = now.find(p => isDesc(it, p));
  if (!now.length) return choose(levelOf(it));
  if (had) return choose(now.filter(p => p !== had && !members(had).includes(p)));
  const u = units([...now, it]);
  choose(u);
  if (u.length === 1) toast(L('Those parts are one assembly: they already move together.', 'Esas piezas ya son un solo armado: se mueven juntas.'));
}
// what the mouse takes when it drags a part: several, or null for that part alone
function grabbed(it) {
  const now = picked();
  if (now.length > 1 && now.some(p => isDesc(it, p))) return now;
  const u = levelOf(it);
  return u.length > 1 ? u : null;
}

// ---- moving and turning
const middle = it =>
  (['cage', 'opmbar', 'rail'].includes(it.t) ? v3(0, 0, it.p.L / 2) : v3(...(TYPES[it.t].post?.(it) || [0, 0, 0]))).applyMatrix4(world(it));
const centre = u => u.reduce((c, i) => c.add(middle(i)), v3()).divideScalar(u.length);
const shift = (u, dx, dz) => {
  for (const i of u) {
    i.x = +((i.x || 0) + dx).toFixed(6);
    i.z = +((i.z || 0) + dz).toFixed(6);
  }
  refresh();
};
// A move that leaves the posts over holes. If one is over a hole now, whole steps of the bench keep them
// all; if none is, the post of `lead` goes to the nearest hole. Slotted bases adjust by themselves.
function toHoles(u, lead) {
  const P = posts().filter(p => !p.b && u.some(i => isDesc(p.it, i))),
    p = P.some(p => hole(p.p.x, p.p.z).d < 0.6) ? null : (P.find(p => isDesc(p.it, lead)) || P[0])?.p;
  return (dx, dz) => {
    if (!p) return [Math.round(dx / 25) * 25, Math.round(dz / 25) * 25];
    const h = hole(p.x + dx, p.z + dz);
    return [h.x - p.x, h.z - p.z];
  };
}
function turnAbout(u, c, a) {
  const R = RY(a * D2R);
  for (const i of u) {
    const p = v3((i.x || 0) - c.x, 0, (i.z || 0) - c.z).applyMatrix4(R);
    i.x = +(c.x + p.x).toFixed(6);
    i.z = +(c.z + p.z).toFixed(6);
    i.r = turned(i.r, a);
  }
  refresh();
}
const turned = (r, a) => ((((r || 0) + a + 180) % 360) + 360) % 360 - 180;
// How far the parts can slide, as near to d as possible; null if there is no room
function slideBy(u, { h, s }, d) {
  const R = u.map(i => room(i, h, s, u)),
    lo = Math.max(...R.map((r, k) => r.lo - u[k].s)),
    hi = Math.min(...R.map((r, k) => r.hi - u[k].s)),
    free = x => x >= lo - 1e-6 && x <= hi + 1e-6 && R.every((r, k) => r.free(u[k].s + x));
  d = Math.min(hi, Math.max(lo, d));
  if (free(d)) return d;
  const c = R.flatMap((r, k) => r.edges.map(x => x - u[k].s))
    .filter(free)
    .sort((p, q) => Math.abs(p - d) - Math.abs(q - d));
  return c.length ? c[0] : null;
}
function slide(u, line, d, holes) {
  d = slideBy(u, line, d);
  if (d === null) return null;
  const p = holes && line.s.ax !== 'y' && u.find(i => TYPES[i.t].post?.(i));
  if (p) d = slideBy(u, line, snapPost(p, line.h, line.s, p.s + d) - p.s) ?? d;
  for (const i of u) i.s = +(i.s + d).toFixed(6);
  refresh();
  return d;
}

// ---- dragging: called from drag.js
function startMany(u, it, p) {
  const line = lineOf(u[0]),
    lead = u.find(i => isDesc(it, i)),
    m = u.map(middle),
    side = (k, w) => [-w / 2 - Math.min(...m.map(q => q[k])), w / 2 - Math.max(...m.map(q => q[k]))].sort((a, b) => a - b);
  drag = {
    many: u,
    lead,
    line,
    before: snap(),
    selId: sel?.id,
    was: many,
    from: u.map(({ x, z, s }) => ({ x, z, s })),
    p,
    t0: line && lineAt(line.h, line.s).t,
    holes: !line && toHoles(u, lead),
    x: side('x', S.board.w),
    z: side('z', S.board.d),
  };
  sel = null;
  many = u.map(i => i.id);
}
function moveMany(e) {
  setPtr(e);
  const { many: u, lead, line, from } = drag,
    sign = v => (v < 0 ? '−' : '+') + fmt(Math.abs(v));
  let said = '';
  u.forEach((i, k) => Object.assign(i, from[k]));
  refresh();
  if (line) {
    const step = e.shiftKey ? 5 : 1,
      d = Math.round((lead.s + lineAt(line.h, line.s).t - drag.t0) / step) * step - lead.s;
    said = sign(slide(u, line, d, !e.altKey) ?? 0) + ' mm';
  } else {
    const p = onPlane(drag.p.y);
    if (p) {
      const to = k => Math.min(drag[k][1], Math.max(drag[k][0], p[k] - drag.p[k])),
        [dx, dz] = e.altKey ? [Math.round(to('x')), Math.round(to('z'))] : drag.holes(to('x'), to('z'));
      shift(u, dx, dz);
      said = `X ${sign(dx)}, Y ${sign(dz)} mm`;
    }
  }
  build();
  const now = performance.now();
  if (opts.rays && now - (drag.tr || 0) > 70) {
    drag.tr = now;
    trace(1);
  }
  tip(e, said);
}

// ---- what the panel and the keys do with several parts
const done = () => {
  update();
  commit();
  panel();
};
// copies of some parts with all they carry, not placed yet
function copies(list) {
  const mp = {},
    G = {},
    cl = (o, par) => {
      const n = mk(
        o.t,
        { ...o.p },
        { s: o.s, r: o.r, a: o.a, f: o.f, x: o.x, y: o.y, z: o.z, base: o.base, _had: 1, par, sk: par ? o.sk : null },
      );
      if (o.g) n.g = G[o.g] ??= newGroup();
      mp[o.id] = n;
      S.items.push(n);
    };
  for (const o of list) cl(o, null);
  const st = [...list];
  while (st.length) {
    const o = st.pop();
    for (const k of kids(o.id)) {
      cl(k, mp[o.id].id);
      st.push(k);
    }
  }
  reindex();
  return list.map(o => mp[o.id]);
}
const MANY = {
  rot() {
    const u = picked(),
      s = lineOf(u[0])?.s;
    if (!s) {
      // about a hole or the middle of four: the posts stay over holes
      const c = centre(u),
        a = hole(c.x, c.z),
        b = hole(c.x + 12.5, c.z + 12.5);
      turnAbout(u, a.d <= b.d ? a : { x: b.x - 12.5, z: b.z - 12.5 }, 90);
    } else if (s.ax === 'y') for (const i of u) i.r = turned(i.r, 90);
    else if (s.kind.startsWith('cage') && !u.some(postOf)) for (const i of u) i.a = ((i.a || 0) + 90) % 360;
    else return toast(L('On the rods, parts with a post do not turn.', 'Sobre las varillas, las piezas con post no se giran.'));
    done();
  },
  dup() {
    const u = picked(),
      line = lineOf(u[0]),
      n = copies(u);
    if (line) {
      n.forEach((i, k) => Object.assign(i, { par: u[k].par, sk: u[k].sk }));
      refresh();
      if (slide(n, line, 15, true) === null) {
        for (const i of n) removeItem(i);
        update();
        return toast(L('There is no room for the copy.', 'No hay lugar para la copia.'));
      }
    } else {
      const z = boxOf(solids.filter(s => u.some(i => isDesc(s.it, i)))).getSize(v3()),
        by = q => Math.ceil((q + 10) / 25) * 25,
        m = u.map(middle),
        on = ([x, y]) => m.every(q => Math.abs(q.x + x) < S.board.w / 2 && Math.abs(q.z + y) < S.board.d / 2);
      shift(n, ...([[0, by(z.z)], [0, -by(z.z)], [by(z.x), 0], [-by(z.x), 0]].find(on) || [0, 75]));
    }
    choose(n);
    done();
  },
  del() {
    const p = S.map.get(picked()[0].par);
    for (const i of picked()) removeItem(i);
    many = [];
    sel = p || null;
    done();
  },
  group() {
    const u = picked();
    if (u.length < 2) return;
    const g = isGroup(u) ? null : newGroup();
    for (const i of u) g ? (i.g = g) : delete i.g;
    commit();
    panel();
  },
};
const low = u => Math.min(...u.map(i => i.s));
// a field of the panel: gx, gz and gr on the bench, gs and gr on rods or a post
function setMany(id, v) {
  const u = picked(),
    line = lineOf(u[0]);
  if (id === 'gs') slide(u, line, v - low(u));
  else if (id === 'gr') {
    const a = v - (u[0].r || 0);
    if (line) for (const i of u) i.r = turned(i.r, a);
    else turnAbout(u, centre(u), a);
  } else {
    const c = centre(u);
    shift(u, id === 'gx' ? v - c.x : 0, id === 'gz' ? v - c.z : 0);
  }
}
// after turning by any angle, a post goes back over a hole
const settleMany = () => {
  const u = picked();
  if (u.length > 1 && !u[0].par) shift(u, ...toHoles(u, u[0])(0, 0));
};
function keyMany(k, d, fine) {
  const u = picked(),
    line = lineOf(u[0]);
  if (line) return slide(u, line, d);
  d *= fine ? 1 : 25;
  k === 'arrowup' || k === 'arrowdown' ? shift(u, 0, -d) : shift(u, d, 0);
}
function manyPanel(u) {
  const line = lineOf(u[0]),
    is = isGroup(u),
    c = centre(u),
    num = (id, n, v) => `<label><span>${n}</span><input type="number" step="any" id="${id}" value="${+(+v || 0).toFixed(2)}"></label>`,
    turn = num('gr', '{{Turn°|Giro°}}', u[0].r);
  let h = `<header><h2>${is ? `{{Group of ${u.length}|Grupo de ${u.length}}}` : `{{${u.length} selected|${u.length} elegidas}}`}</h2><button id="px" aria-label="{{Close|Cerrar}}">✕</button></header>`;
  if (line) {
    const [a, b] = line.s.lin,
      n = line.s.ax === 'y' ? L('Height on the post', 'Altura en el post') : L('Position', 'Posición');
    h += field('gs', { n, u: 'mm', r: [Math.round(a), Math.round(b), 0.5] }, low(u));
    if (line.s.ax === 'y') h += `<div class="xy">${turn}</div>`;
  } else h += `<div class="xy">${num('gx', 'X', c.x)}${num('gz', 'Y', c.z)}${turn}</div>`;
  h += `<div class="act"><button data-a="group">${is ? '{{Ungroup|Desagrupar}}' : '{{Group|Agrupar}}'}</button><button data-a="rot">{{Turn 90°|Girar 90°}}</button><button data-a="more" aria-pressed="${adding}">{{Add more|Sumar más}}</button><button data-a="dup">{{Duplicate|Duplicar}}</button><button data-a="del" class="dl">{{Remove|Quitar}}</button></div>`;
  h += `<p class="nt">${is ? '{{Drag any of them and the whole group moves. Click one again to adjust it on its own.|Arrastrá cualquiera y se mueve todo el grupo. Otro clic en una la elige sola, para ajustarla.}}' : '{{They move and turn together while they are selected. Group them to keep them together.|Se mueven y giran juntas mientras están elegidas. Agrupalas para que queden unidas.}}'}</p>`;
  h += `<h3>{{Parts|Piezas}}</h3><ul>${u.map(i => `<li><button data-i="${i.id}">${esc(itemName(i))}</button></li>`).join('')}</ul>`;
  return h;
}
