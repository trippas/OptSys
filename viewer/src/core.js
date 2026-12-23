// Reads the CSG tree OpenSCAD exports and splits it into printed bodies, drawn
// hardware (% ghosts and coloured primitives) and hexagonal nut pockets.
// Runs the same in the page's worker and in Node.
const Core = (() => {
  const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const mm = (a, b) => {
    const o = new Array(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[i * 4 + k] * b[k * 4 + j];
        o[i * 4 + j] = s;
      }
    return o;
  }; // row-major
  const pt = (m, p) => [0, 1, 2].map(i => m[i * 4] * p[0] + m[i * 4 + 1] * p[1] + m[i * 4 + 2] * p[2] + m[i * 4 + 3]);
  const col = (m, j) => [m[j], m[4 + j], m[8 + j]];
  const len = v => Math.hypot(...v),
    sub = (a, b) => a.map((x, i) => x - b[i]),
    add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    nrm = v => {
      const l = len(v) || 1;
      return v.map(x => x / l);
    },
    neg = v => v.map(x => -x);

  function parse(s) {
    const root = { k: 'root', a: '', ch: [], s: 0, e: s.length, mod: '' },
      st = [root];
    let i = 0,
      last = null;
    const n = s.length;
    while (i < n) {
      const c = s.charCodeAt(i);
      if (c <= 32) {
        i++;
        continue;
      }
      const h = s[i];
      if (h === '{') {
        st.push(last);
        i++;
        continue;
      }
      if (h === '}') {
        const q = st.pop();
        q.e = ++i;
        continue;
      }
      if (h === ';') {
        if (last) last.e = i + 1;
        i++;
        continue;
      }
      let b = i,
        mod = '';
      while ('%#!*'.includes(s[i])) {
        mod += s[i];
        i++;
        while (s.charCodeAt(i) <= 32) i++;
      }
      let j = i;
      while (/[\w$]/.test(s[j])) j++;
      if (j === i) {
        i++;
        continue;
      }
      const k = s.slice(i, j);
      while (s[j] !== '(') j++;
      let d = 1,
        q = ++j;
      while (d) {
        const x = s[q];
        if (x === '"') {
          q++;
          while (s[q] !== '"') {
            if (s[q] === '\\') q++;
            q++;
          }
        } else if (x === '(' || x === '[') d++;
        else if (x === ')' || x === ']') d--;
        q++;
      }
      last = { k, a: s.slice(j, q - 1), ch: [], s: i, b, e: q, mod };
      st[st.length - 1].ch.push(last);
      i = q;
    }
    return root;
  }
  const num = (a, k) => {
    const m = new RegExp('(?:^|[\\s,(])' + k.replace('$', '\\$') + ' = (-?[\\d.e+-]+)').exec(a);
    return m ? +m[1] : null;
  };
  const mat = a => JSON.parse(a).flat();
  const PASS = { root: 1, group: 1, union: 1, color: 1, multmatrix: 1, render: 1 };
  const PRIM = { cylinder: 1, sphere: 1, cube: 1 };
  const GEO = {
    cylinder: 1,
    sphere: 1,
    cube: 1,
    polyhedron: 1,
    linear_extrude: 1,
    rotate_extrude: 1,
    surface: 1,
    import: 1,
    roof: 1,
    projection: 1,
  };
  function marks(n) {
    // mk: a color or % inside; geo: any geometry; all: only loose primitives
    let mk = n.k === 'color' || n.mod.includes('%'),
      geo = !!GEO[n.k],
      pr = !!PRIM[n.k];
    const u = PASS[n.k];
    let all = u ? true : pr;
    if (!GEO[n.k])
      for (const c of n.ch) {
        marks(c);
        mk = mk || c.mk;
        geo = geo || c.geo;
        if (u && c.geo && !c.all) all = false;
      }
    else if (n.k !== 'linear_extrude') all = pr;
    if (n.k === 'difference' && ring(n)) all = true;
    n.mk = mk;
    n.geo = geo;
    n.all = all;
    return n;
  }
  function cylOf(n, M) {
    // cylinder with its absolute axis: base p, axis u, length h
    while (PASS[n.k] && n.ch.filter(c => c.geo !== false).length === 1) {
      if (n.k === 'multmatrix') M = mm(M, mat(n.a));
      n = n.ch.filter(c => c.geo !== false)[0];
    }
    if (n.k !== 'cylinder') return null;
    const h = num(n.a, 'h'),
      r1 = num(n.a, 'r1'),
      r2 = num(n.a, 'r2'),
      c = /center = true/.test(n.a),
      z = col(M, 2),
      k = len(z),
      x = nrm(col(M, 0));
    return {
      t: 'cyl',
      r1: r1 * len(col(M, 0)),
      r2: r2 * len(col(M, 0)),
      h: h * k,
      p: pt(M, [0, 0, c ? -h / 2 : 0]),
      u: nrm(z),
      x,
      fn: num(n.a, '$fn') || 0,
    };
  }
  function ring(n) {
    const c = n.ch.filter(q => q.geo !== false);
    if (c.length < 2) return null;
    const a = cylOf(c[0], I4),
      b = cylOf(c[1], I4);
    if (!a || !b || c.length > 2 || Math.abs(dot(a.u, b.u)) < 0.999 || a.fn === 6) return null;
    const d = sub(b.p, a.p);
    if (len(add(d, a.u, -dot(d, a.u))) > 0.05) return null;
    return { a, b };
  }
  const rgba = a => {
    const m = /\[([^\]]+)\]/.exec(a);
    return m ? m[1].split(',').map(Number) : null;
  };

  function split(root) {
    marks(root);
    const bodies = [],
      prims = [];
    const go = (n, M, color, ghost) => {
      if (!n.geo && n.k !== 'root') return;
      if (n.mod.includes('%')) ghost = true;
      if (n.k === 'color') color = color || rgba(n.a);
      if (n.k === 'multmatrix') M = mm(M, mat(n.a));
      const ch = n.ch.filter(c => c.geo);
      if (PASS[n.k] && (ch.length === 1 || (n.mk && ch.some(c => c.mk)) || (n.all && (color || ghost)) || (ghost && ch.length > 1))) {
        for (const c of ch) go(c, M, color, ghost);
        return;
      }
      const solid =
        color &&
        !ghost &&
        color[3] === 1 &&
        (n.k === 'cube' ||
          (n.k === 'cylinder' && num(n.a, '$fn') !== 6 && 2 * Math.max(num(n.a, 'r1'), num(n.a, 'r2')) * len(col(M, 0)) > 14)); // opaque and large: a printed body, not hardware
      if ((color || ghost) && !solid) {
        if (n.k === 'cylinder') {
          prims.push({ ...cylOf(n, M), color, ghost });
          return;
        }
        if (n.k === 'sphere') {
          prims.push({ t: 'ball', r: num(n.a, 'r') * len(col(M, 0)), p: pt(M, [0, 0, 0]), color, ghost });
          return;
        }
        if (n.k === 'cube') {
          const q = /size = \[([^\]]+)\]/.exec(n.a),
            s = q ? q[1].split(',').map(Number) : Array(3).fill(num(n.a, 'size')),
            c = /center = true/.test(n.a);
          prims.push({
            t: 'box',
            s,
            m: mm(M, [s[0], 0, 0, c ? 0 : s[0] / 2, 0, s[1], 0, c ? 0 : s[1] / 2, 0, 0, s[2], c ? 0 : s[2] / 2, 0, 0, 0, 1]),
            color,
            ghost,
          });
          return;
        }
        if (n.k === 'hull') {
          const S = [];
          const f = (q, m) => {
            if (!q.geo) return;
            if (q.k === 'multmatrix') m = mm(m, mat(q.a));
            if (q.k === 'sphere') S.push({ r: num(q.a, 'r'), p: pt(m, [0, 0, 0]) });
            else if (PASS[q.k]) q.ch.forEach(c => f(c, m));
            else S.push(null);
          };
          n.ch.forEach(c => f(c, M)); // a spring drawn as a capsule
          if (S.length === 2 && S[0] && S[1] && Math.abs(S[0].r - S[1].r) < 1e-6) {
            const d = sub(S[1].p, S[0].p);
            prims.push({ t: 'ring', ro: S[0].r, ri: S[0].r - 0.5, h: len(d), p: S[0].p, u: nrm(d), color, ghost: true });
            return;
          }
        }
        const r = n.k === 'difference' && ring(n);
        if (r) {
          const a = r.a;
          if (r.b.fn === 6) {
            // a head drawn with its hexagon socket
            const u = nrm(sub(pt(M, add(a.p, a.u)), pt(M, a.p)));
            prims.push({ ...a, p: pt(M, a.p), u, x: nrm(col(M, 0)), color, ghost });
            return;
          }
          prims.push({
            t: 'ring',
            ro: a.r1,
            ri: r.b.r1,
            h: a.h,
            p: pt(M, a.p),
            u: nrm(sub(pt(M, add(a.p, a.u)), pt(M, a.p))),
            color,
            ghost,
          });
          return;
        }
      }
      bodies.push({
        n: PASS[n.k] && n.k !== 'multmatrix' ? n : n,
        m: n.k === 'multmatrix' ? M : M,
        color,
        ghost,
        inner: n.k === 'multmatrix',
      });
    };
    go(root, I4, null, false);
    return { bodies, prims };
  }
  // .scad text of a body without its placement, so repeated bodies are computed once
  const bodyText = (s, b) => (b.inner ? 'union(){' + b.n.ch.map(c => s.slice(c.b, c.e)).join('\n') + '}' : s.slice(b.n.s, b.n.e));

  // ---- hexagonal pockets and clearance holes inside a body ----
  function pockets(n, M0) {
    const hex = [],
      holes = [];
    const go = (n, M, ext, first, neg) => {
      const a = n.a;
      if (n.k === 'multmatrix') M = mm(M, mat(a));
      if (n.k === 'linear_extrude') ext = { h: num(a, 'height'), c: /center = true/.test(a) };
      if (n.k === 'circle' || n.k === 'cylinder') {
        const fn = num(a, '$fn');
        let r, h, c;
        if (n.k === 'circle') {
          r = num(a, 'r');
          h = ext ? ext.h : 0;
          c = ext ? ext.c : true;
        } else {
          r = num(a, 'r1');
          const r2 = num(a, 'r2');
          h = num(a, 'h');
          c = /center = true/.test(a);
          if (Math.abs(r - r2) > 1e-6) r = null;
        }
        if (r && neg) {
          const o = pt(M, [0, 0, c ? 0 : h / 2]),
            z = nrm(col(M, 2)),
            x = nrm(col(M, 0));
          (fn === 6 ? hex : holes).push({ o, z, x, r, h, first });
        }
        return;
      }
      if (n.k === 'hull') {
        let k = 0;
        const fl = (c, m) => {
          if (c.k === 'group' || c.k === 'union') {
            for (const q of c.ch) fl(q, m);
            return;
          }
          if (c.k === 'group' && !c.ch.length) return;
          go(c, m, ext, k++ === 0, neg);
        };
        for (const c of n.ch) fl(c, M);
        return;
      }
      if ((n.k === 'group' || n.k === 'multmatrix' || n.k === 'union') && !first) {
        for (const c of n.ch) go(c, M, ext, first, neg);
        return;
      }
      const f = n.k === 'multmatrix' || n.k === 'group' ? first : true;
      if (n.k === 'difference') {
        let k = 0;
        for (const c of n.ch) {
          if (c.k === 'group' && !c.ch.length) continue;
          go(c, M, ext, f, k++ ? !neg : neg);
        }
        return;
      }
      for (const c of n.ch) go(c, M, ext, f, neg);
    };
    go(n, M0, null, true, false);
    const out = [];
    for (const q of hex) {
      if (!q.first) continue;
      if (out.some(p => len(sub(p.o, q.o)) < 0.3 && Math.abs(Math.abs(dot(p.z, q.z)) - 1) < 1e-3)) continue;
      q.af = 2 * q.r * Math.cos(Math.PI / 6);
      out.push(q);
    }
    const hs = [];
    for (const q of holes) {
      if (q.r > 4 || hs.some(p => len(sub(p.o, q.o)) < 0.05 && Math.abs(p.r - q.r) < 0.05)) continue;
      hs.push(q);
    }
    return { hex: out, holes: hs };
  }

  // ---- from loose primitives to named hardware ----
  const NUT = {
      3: { af: 5.5, t: 2.3 },
      4: { af: 7, t: 3.15 },
      5: { af: 8, t: 4 },
      6: { af: 10, t: 5.2 },
      2: { af: 4, t: 1.6 },
      2.5: { af: 5, t: 2 },
    },
    NOM = [2, 2.5, 3, 4, 5, 6];
  const nom = (d, e = 0.06) => NOM.find(x => Math.abs(x - d) < e);
  const onAxis = (p, u, q) => {
    const d = sub(q, p),
      k = dot(d, u);
    return { k, r: len(add(d, u, -k)) };
  };
  const SETL = [3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50, 55, 60],
    stock = l => SETL.find(x => Math.abs(x - l) < 0.06);
  function hardware(prims, pock, given, echo) {
    const hw = [],
      other = [];
    const put = (k, d, l, p, u, o = {}) => {
      hw.push({ k, d, l, p, u, ...o });
      return hw[hw.length - 1];
    };
    const near = (p, k, e = 2.5) => hw.some(h => h.k === k && len(sub(h.p, p)) < e);
    // 1. declared by the part: viewer_hardware([...]) or echo(HW = [...])
    for (const h of given) put(h[0], h[1], h[2], h[3], nrm(h[4] || [0, 0, 1]), { e: h[5], src: 'hw', ref: h[7] });
    const has = (p, u, kinds) =>
      hw.some(h => h.src === 'hw' && kinds.includes(h.k) && Math.abs(dot(h.u, u)) > 0.99 && onAxis(h.p, h.u, p).r < 1);
    const SCR = ['cap', 'csk', 'hexh', 'grub', 'kcap', 'kshank', 'shank'];
    // 2. nuts in their pockets
    const nuts = [];
    for (const q of pock.hex) {
      const d = [3, 4, 6, 5].find(k => Math.abs(NUT[k].af - q.af) < 0.36);
      if (!d) continue;
      const t = NUT[d].t;
      if (!((q.h >= t - 0.05 && q.h <= t + 0.7) || q.h > 7)) continue;
      let p = q.o;
      if (q.h > 7) p = add(p, q.z, -(q.h / 2 - t / 2 - 0.1));
      nuts.push({ k: 'nut', d, l: 0, p, u: q.z, ref: q.x, body: q.body, src: 'pocket' });
    }
    const solid = prims.filter(p => p.t === 'cyl' && p.fn === 6);
    for (const n of nuts) {
      if (near(n.p, 'nut', 1.5)) {
        const h = hw.find(h => h.k === 'nut' && len(sub(h.p, n.p)) < 1.5);
        h.ref = h.ref || n.ref;
        h.body = n.body;
        continue;
      }
      // a nut drawn in the assembly inside this pocket wins
      const s = solid.find(s => {
        const c = add(s.p, s.u, s.h / 2);
        return Math.abs(dot(s.u, n.u)) > 0.99 && len(sub(c, n.p)) < 3;
      });
      if (s) {
        s.body = n.body;
        continue;
      }
      hw.push(n);
    }
    // 3. loose cylinders: shank + head, set screws, rods
    const cy = prims.filter(p => p.t === 'cyl').map(c => ({ ...c, b: add(c.p, c.u, c.h) })),
      used = new Set();
    const colin = (a, b) => Math.abs(dot(a.u, b.u)) > 0.999 && onAxis(a.p, a.u, b.p).r < 0.05;
    const thin = cy.filter(c => c.fn !== 6 && Math.abs(c.r1 - c.r2) < 1e-6 && nom(2 * c.r1));
    const inRing = c =>
      prims.some(p => p.t === 'ring' && Math.abs(dot(p.u, c.u)) > 0.99 && onAxis(p.p, p.u, c.p).r < 0.1 && Math.abs(p.ri - c.r1) < 0.2);
    for (const c of thin) {
      if (used.has(c)) continue;
      const d = nom(2 * c.r1);
      used.add(c);
      // stepped (differential) screw: the thin part follows the thick one
      const step = thin.find(
        o =>
          !used.has(o) &&
          colin(c, o) &&
          [len(sub(c.b, o.p)), len(sub(c.p, o.b)), len(sub(c.p, o.p)), len(sub(c.b, o.b))].some(x => x < 0.05),
      );
      const head0 = cy.find(
        o =>
          !used.has(o) &&
          o !== c &&
          colin(c, o) &&
          o.r1 * 2 > d * 1.3 &&
          o.r1 * 2 < d * 6 &&
          (() => {
            const a = dot(sub(o.p, c.p), c.u),
              b = dot(sub(o.b, c.p), c.u),
              lo = Math.min(a, b),
              hi = Math.max(a, b);
            return (hi >= c.h - 0.05 && lo > -0.05 && lo <= c.h + 0.05) || (lo <= 0.05 && hi < c.h + 0.05 && hi >= -0.05);
          })(),
      );
      if (step) {
        // screw of two diameters
        const [g, f] = c.r1 > step.r1 ? [c, step] : [step, c];
        used.add(step);
        const hx = cy.find(o => !used.has(o) && colin(g, o) && o.r1 > g.r1 * 1.3 && o.h < g.r1 * 3);
        if (hx) used.add(hx);
        if (has(g.p, g.u, SCR)) continue;
        const mid = add(f.p, f.u, f.h / 2),
          dir = dot(sub(mid, g.p), g.u) > 0 ? 1 : -1;
        put('step', nom(2 * g.r1), g.h, dir > 0 ? g.p : g.b, dir > 0 ? g.u : neg(g.u), {
          d2: nom(2 * f.r1),
          l2: f.h,
          hh: hx ? hx.h : 0,
          hd: hx ? (hx.fn === 6 ? 2 * hx.r1 * Math.cos(Math.PI / 6) : 2 * hx.r1) : 0,
          hex: hx?.fn === 6,
        });
        continue;
      }
      let head = head0;
      if (head) {
        const out = dot(sub(add(head.p, head.u, head.h / 2), c.p), c.u) > c.h / 2 ? 1 : -1,
          far = o => Math.max(out * dot(sub(o.p, c.p), c.u), out * dot(sub(o.b, c.p), c.u)),
          nr = o => Math.min(out * dot(sub(o.p, c.p), c.u), out * dot(sub(o.b, c.p), c.u));
        const h2 =
          head.h <= 1.6 &&
          cy.find(o => !used.has(o) && o !== head && o !== c && colin(c, o) && Math.abs(nr(o) - far(head)) < 0.06 && o.r1 > c.r1 * 1.3);
        if (h2) {
          used.add(head);
          put('ring', 2 * head.r1, head.h, head.p, head.u, { e: [+(d + 0.4).toFixed(1), 'st'], src: 'drawn' });
          head = h2;
        }
      }
      if (head) {
        used.add(head);
        const mid = add(head.p, head.u, head.h / 2),
          dir = dot(sub(mid, c.p), c.u) > c.h / 2 ? 1 : -1,
          n = dir > 0 ? c.u : neg(c.u); // n: toward the head
        if (Math.abs(head.r1 - head.r2) > 0.3) {
          const f = Math.abs(dot(sub(head.p, c.p), c.u)) < 0.05 ? c.p : Math.abs(dot(sub(head.b, c.p), c.u)) < 0.05 ? c.p : c.b,
            uu = f === c.p ? c.u : neg(c.u);
          if (!has(c.p, c.u, SCR)) put('csk', d, stock(c.h) || +c.h.toFixed(2), f, uu, { src: 'drawn' });
          continue;
        }
        const a = dot(sub(head.p, c.p), n),
          b = dot(sub(head.b, c.p), n),
          lo = Math.min(a, b),
          tip = dir > 0 ? c.p : c.b,
          seat = add(c.p, n, lo),
          l = Math.abs(dot(sub(seat, tip), n));
        if (has(c.p, c.u, SCR)) continue;
        const knob = 2 * head.r1 > d * 2.45,
          u = neg(n);
        if (knob)
          put('kcap', d, stock(c.h) || +c.h.toFixed(1), add(tip, n, c.h), u, { knob: 2 * head.r1, kh: head.h, kb: c.h - l, src: 'drawn' });
        else
          put(head.fn === 6 ? 'hexh' : 'cap', d, stock(l) || +l.toFixed(2), seat, u, {
            hd: head.fn === 6 ? undefined : 2 * head.r1,
            hh: head.h,
            src: 'drawn',
          });
        continue;
      }
      if (has(c.p, c.u, [...SCR, 'rod', 'ring', 'tube', 'spring'])) continue;
      const nut = [...hw, ...nuts].find(
        h =>
          h.k === 'nut' &&
          h.d === d &&
          Math.abs(dot(h.u, c.u)) > 0.99 &&
          (o => o.r < 0.6 && o.k > -4 && o.k < c.h + 4)(onAxis(c.p, c.u, h.p)),
      );
      if (((nut && c.h <= 30) || (c.ghost && (d === 3 || d === 4) && c.h <= 20 && !inRing(c))) && stock(c.h))
        put('grub', d, c.h, c.p, c.u, { src: 'drawn' });
      else if (isPtfe(c)) put('tube', d, c.h, c.p, c.u, { src: 'drawn' });
      else put('rod', 2 * c.r1, c.h, c.p, c.u, { src: 'drawn', ctx: c.ghost && c.h >= 30 && d >= 4 && !inRing(c) });
    }
    for (const c of cy) {
      if (used.has(c)) continue;
      if (c.fn === 6) {
        const af = 2 * c.r1 * Math.cos(Math.PI / 6),
          d = [2, 2.5, 3, 4, 5, 6].find(k => Math.abs(NUT[k].af - af) < 0.2 && c.h < NUT[k].t + 0.6 && c.h > NUT[k].t - 0.6);
        if (d) {
          const p = add(c.p, c.u, c.h / 2);
          if (!near(p, 'nut', 1.5)) put('nut', d, 0, p, c.u, { ref: c.x, body: solid.find(s => s.p === c.p)?.body, src: 'drawn' });
          continue;
        }
      }
      if (c.r1 === c.r2 && 2 * c.r1 < 2 && c.h > 3 * c.r1) {
        if (!has(c.p, c.u, ['rod', 'spring'])) put('rod', +(2 * c.r1).toFixed(2), c.h, c.p, c.u, { e: 'pin', src: 'drawn' });
        continue;
      }
      if (c.r1 === c.r2 && isPtfe(c)) {
        put('tube', 2 * c.r1, c.h, c.p, c.u, { src: 'drawn' });
        continue;
      }
      if (c.ghost && c.r1 === c.r2 && c.h >= 4 * c.r1 && 2 * c.r1 <= 14 && 2 * c.r1 >= 3) {
        put('rod', 2 * c.r1, c.h, c.p, c.u, { src: 'drawn', ctx: true });
        continue;
      }
      if (
        hw.some(
          h =>
            h.k === 'kcap' &&
            Math.abs(dot(h.u, c.u)) > 0.99 &&
            onAxis(h.p, h.u, c.p).r < 0.3 &&
            Math.abs(onAxis(h.p, h.u, c.p).k) < h.l + c.h,
        )
      )
        continue;
      other.push(c);
    }
    for (const p of prims) {
      if (p.t === 'ball') {
        if (!near(p.p, 'ball', 0.6)) put('ball', 2 * p.r, 0, p.p, [0, 0, 1], { src: 'drawn' });
      } else if (p.t === 'ring') {
        if (
          hw.some(
            h =>
              h.src === 'hw' &&
              ['ring', 'spring', 'tube', 'torus'].includes(h.k) &&
              Math.abs(h.d - 2 * p.ro) < 1 &&
              onAxis(h.p, h.u, p.p).r < 0.5 &&
              Math.abs(onAxis(h.p, h.u, p.p).k) < p.h + h.l,
          )
        )
          continue;
        if (p.ro < 6 && p.h > p.ro && p.ghost)
          put('spring', 2 * p.ro, p.h, p.p, p.u, { e: Math.max(0.3, Math.min(p.ro - p.ri, 0.8)), src: 'drawn' });
        else put('ring', 2 * p.ro, p.h, p.p, p.u, { e: [2 * p.ri, 'st'], src: 'drawn' });
      } else if (p.t === 'box') other.push(p);
    }
    // 4. post stud: the M4 nut whose hole ends at the wall behind it
    const stud = /M4 x (\d+) set screw as the stud/.exec(echo) || (/[Pp]ost[^"]*M4 set screw/.test(echo) ? [0, 10] : null),
      axisHas = n =>
        hw.some(
          h =>
            (h !== n &&
              !h.ctx &&
              (SCR.includes(h.k) || h.k === 'step' || h.k === 'rod') &&
              Math.abs(dot(h.u, n.u)) > 0.99 &&
              (o => o.r < 1 && o.k > -6 && o.k < (h.l || 0) + 8)(onAxis(h.p, h.u, n.p))) ||
            (h !== n && ['cap', 'hexh', 'csk'].includes(h.k) && onAxis(h.p, h.u, n.p).r < 1 && Math.abs(dot(h.u, n.u)) > 0.99),
        );
    for (const n of hw.filter(h => h.k === 'nut')) {
      if (axisHas(n)) continue;
      const t = NUT[n.d].t;
      const ho = pock.holes
        .filter(q => Math.abs(dot(q.z, n.u)) > 0.999 && 2 * q.r >= n.d + 0.1 && 2 * q.r <= n.d + 1 && onAxis(n.p, n.u, q.o).r < 0.3)
        .map(q => {
          const k = onAxis(n.p, n.u, q.o).k;
          return [k - q.h / 2, k + q.h / 2];
        })
        .filter(([a, b]) => a < t && b > -t);
      const a = Math.min(...ho.map(q => q[0])),
        b = Math.max(...ho.map(q => q[1]));
      if (ho.length && stud && n.d === 4 && (b < t + 0.8 || -a < t + 0.8) && Math.max(b, -a) < 10) {
        const s = b < -a ? 1 : -1;
        put(
          'grub',
          4,
          +stud[1],
          add(n.p, n.u, s * (s > 0 ? Math.max(b, t / 2) : Math.max(-a, t / 2))),
          n.u.map(x => -x * s),
          { src: 'inferred', stud: true },
        );
      } else n.alone = true;
    }
    return { hw, other };
  }
  const isPtfe = c => c.color && c.color[0] > 0.93 && c.color[1] > 0.93 && c.color[2] > 0.93;
  const hash = s => {
    let a = 0xdeadbeef,
      b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
  };
  const CSS = {
    steelblue: [70, 130, 180],
    goldenrod: [218, 165, 32],
    orange: [255, 165, 0],
    darkorange: [255, 140, 0],
    slategray: [112, 128, 144],
    gainsboro: [220, 220, 220],
    dimgray: [105, 105, 105],
    silver: [192, 192, 192],
    gray: [128, 128, 128],
    white: [255, 255, 255],
    gold: [255, 215, 0],
    paleturquoise: [175, 238, 238],
    lightcyan: [224, 255, 255],
    red: [255, 0, 0],
    green: [0, 128, 0],
    blue: [0, 0, 255],
    tomato: [255, 99, 71],
    coral: [255, 127, 80],
    teal: [0, 128, 128],
    black: [0, 0, 0],
    yellow: [255, 255, 0],
    whitesmoke: [245, 245, 245],
    lightsteelblue: [176, 196, 222],
    cadetblue: [95, 158, 160],
    seagreen: [46, 139, 87],
    indianred: [205, 92, 92],
    peru: [205, 133, 63],
    tan: [210, 180, 140],
    khaki: [240, 230, 140],
    lightgray: [211, 211, 211],
    darkgray: [169, 169, 169],
    darkslategray: [47, 79, 79],
    royalblue: [65, 105, 225],
    crimson: [220, 20, 60],
    lightblue: [173, 216, 230],
    skyblue: [135, 206, 235],
    firebrick: [178, 34, 34],
    olive: [128, 128, 0],
    purple: [128, 0, 128],
    plum: [221, 160, 221],
    salmon: [250, 128, 114],
    sandybrown: [244, 164, 96],
    chocolate: [210, 105, 30],
    darkcyan: [0, 139, 139],
    turquoise: [64, 224, 208],
    mediumseagreen: [60, 179, 113],
    limegreen: [50, 205, 50],
    navy: [0, 0, 128],
  };
  const SKIP = new Set(
    'translate rotate scale mirror multmatrix color render union difference intersection hull for if let each cut cut_local half_section seat_frame ring_screwed diag_section linear_extrude rotate_extrude resize offset minkowski concat str min max abs sin cos sqrt len norm cylinder cube sphere circle square'.split(
      ' ',
    ),
  );
  // body names: the module each color() calls
  function names(src) {
    const o = [],
      t = src.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of t.matchAll(/\bcolor\(\s*(?:"(\w+)"|\[([\d., ]+)\])[^)]*\)([^;{]*)/g)) {
      const c = m[1] ? CSS[m[1].toLowerCase()]?.map(v => v / 255) : m[2].split(',').map(Number);
      if (!c) continue;
      const f = [...m[3].matchAll(/([a-z_]\w*)\s*\(/gi)].map(q => q[1]).filter(q => !SKIP.has(q));
      if (f.length) o.push({ c, n: f[f.length - 1], own: new RegExp('module\\s+' + f[f.length - 1] + '\\b').test(t) });
    }
    return o;
  }
  function analyse(csg, echo, src = '') {
    const root = parse(csg),
      { bodies, prims } = split(root),
      hex = [],
      holes = [];
    let given = [];
    for (const m of echo.matchAll(/ECHO: HW = (\[.*\])\s*$/gm)) {
      try {
        given.push(...JSON.parse(m[1].replace(/undef/g, 'null')));
      } catch {}
    }
    given = given.flatMap(h => (Array.isArray(h[0]) ? h : [h]));
    const nm = names(src),
      same = (a, b) => a && b && Math.max(...[0, 1, 2].map(i => Math.abs(a[i] - b[i]))) < 0.004,
      cnt = {};
    for (const b of bodies) {
      if (b.ghost) {
        b.ctx = true;
        continue;
      }
      let q = nm.filter(q => same(q.c, b.color));
      if (q.some(z => !/coupon|jig/.test(z.n))) q = q.filter(z => !/coupon|jig/.test(z.n));
      const k = (b.color || []).slice(0, 3).join();
      if (q.length) {
        const i = (cnt[k] = (cnt[k] ?? -1) + 1);
        const p = q[Math.min(i, q.length - 1)];
        b.name = p.n;
        if (!p.own && nm.some(z => z.own)) b.ctx = true;
      }
      if (b.color && b.color[3] < 1) b.glass = true;
    }
    bodies.forEach((b, i) => {
      if (b.ctx || b.glass) return;
      const q = pockets(b.n, b.inner ? b.m : b.m);
      q.hex.forEach(h => (h.body = i));
      q.holes.forEach(h => (h.body = i));
      hex.push(...q.hex);
      holes.push(...q.holes);
    });
    const { hw, other } = hardware(prims, { hex, holes }, given, echo);
    return {
      bodies: bodies.map(b => {
        const t = bodyText(csg, b);
        return { text: t, key: hash(t), m: b.m, color: b.color, ghost: b.ghost, name: b.name, ctx: b.ctx, glass: b.glass };
      }),
      hw,
      other,
      hex,
    };
  }
  return { parse, split, analyse, hash, mm, I4 };
})();
