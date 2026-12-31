// The drawing: a diagram turned into SVG, for the page and for the files it exports.
// Coordinates are the millimetres of the bench; `px` is how many mm a pixel of the screen takes.
const LIGHT = { ink: '#191b1d', ink2: '#5d6266', line: '#b9b6af', dot: '#c9c6bf', glass: '#a9d3e6', glassInk: '#2c7089', metal: '#3a3d41', dim: '#0f7683', sel: '#c4500c', bg: '#ffffff', dark: 0 },
  DARK = { ink: '#f0eee9', ink2: '#a5a9ad', line: '#4d5156', dot: '#4a4e53', glass: '#3f6f84', glassInk: '#9fd4ea', metal: '#d4d2cd', dim: '#47bccb', sel: '#ff8a3d', bg: '#1d1e20', dark: 1 };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (x, d = 2) => {
  const s = (+(+x).toFixed(d) + 0).toString().replace('-', '−');
  return LANG === 'es' ? s.replace('.', ',') : s;
};
const PRISMS = {
  tri: L('Dispersive', 'Dispersivo'),
  right: L('90°', 'De 90°'),
  penta: L('Pentaprism', 'Pentaprisma'),
  dove: 'Dove',
  rhomb: L('Rhomboid', 'Romboide'),
  wedge: L('Wedge', 'Cuña'),
  block: L('Block or plate', 'Bloque o lámina'),
};
const MIRRORS = {
    '': L('Flat', 'Plano'),
    sph: L('Spherical, concave', 'Esférico cóncavo'),
    'sph-': L('Spherical, convex', 'Esférico convexo'),
    par: L('Parabolic, concave', 'Parabólico cóncavo'),
    'par-': L('Parabolic, convex', 'Parabólico convexo'),
  },
  mirrorOf = it => (it.k || '') + (it.k && it.f < 0 ? '-' : '');
const WAVES = { half: 'λ/2', quarter: 'λ/4' };
// a polarization, in words
const polWords = S => {
  const { p, a, e } = Diagram.polSays(S),
    at = Math.abs(a) < 0.05 ? L('in the plane', 'en el plano') : Math.abs(a - 90) < 0.05 ? L('vertical', 'vertical') : L(`at ${num(a, 1)}°`, `a ${num(a, 1)}°`);
  if (p < 0.005) return L('not polarized', 'sin polarizar');
  return (p < 0.995 ? L(`${num(100 * p, 0)} % polarized, `, `${num(100 * p, 0)} % polarizada, `) : '') + (e > 0.99 ? 'circular' : (e < 0.01 ? L('linear', 'lineal') : L('elliptical', 'elíptica')) + ' ' + at);
};
const f3 = x => +x.toFixed(3) + 0;
// what goes under the name of an element
const specOf = it =>
  ({
    src: () => (it.fw ? `LED ${num(it.wl, 1)} nm` : it.wl > 1 ? num(it.wl, 1) + ' nm' : L('white', 'blanca')) + (it.pol ? `, ${num(it.pa, 1)}°` : ''),
    lens: () => (it.m ? `${realName(it.m)}${it.N !== realLens(it.m).stops[0] ? L(', at ', ', a ') + stopName(realLens(it.m), it.N) : ''}` : 'f ' + num(it.f) + (it.k ? ', ' + (it.k === 'fr' ? SHAPES.fr : SHAPES[shapeOf(it.k, it.f)].toLowerCase()) : '') + (it.cyl ? L(', cylindrical', ', cilíndrica') + (it.cyl === 'off' ? L(' across', ' a través') : '') : '')),
    mla: () => `f ${num(it.f)}, ${L('every', 'cada')} ${num(it.p)}`,
    rod: () => `${num(it.d)} × ${num(it.len)}${it.g ? ', ' + it.g : ''}`,
    fiber: () => `Ø${num(it.d, 3)}, NA ${num(it.na, 3)}`,
    pol: () => num(it.ax, 1) + '°',
    wave: () => `${WAVES[it.kind]}, ${num(it.ax, 1)}°`,
    xcube: () => `< ${num(it.lo)}, > ${num(it.hi)} nm`,
    mirror: () => (it.k ? `f ${num(it.f)}, ${MIRRORS[mirrorOf(it)].toLowerCase()}${it.off ? L(`, ${num(it.off)}° off axis`, `, ${num(it.off)}° fuera de eje`) : ''}` : ''),
    diff: () => `±${num(it.ang)}°`,
    split: () => (it.kind === 'part' ? `${num(it.R)}:${num(100 - it.R)}` : it.kind === 'pol' ? L('polarizing', 'polarizador') : L('reflects ', 'refleja ') + (it.kind === 'lo' ? '< ' : '> ') + num(it.cut) + ' nm'),
    prism: () => (it.kind === 'tri' ? num(it.apex) + '°' : PRISMS[it.kind] + (it.kind === 'wedge' ? ` ${num(it.ang)}°` : '')) + ', ' + it.g,
    grating: () => num(it.G) + '/mm',
    stop: () => num(it.w, 3) + ' mm',
    filter: () => Diagram.bandOf(it, x => num(x, 1)) || num(it.T) + ' %',
  })[it.t]?.() || '';
// colour of a line of light: the pure colours are too pale for a white page
const lightCol = (c, th) => {
  const top = Math.max(...c, 1e-9),
    q = c.map(x => x / top),
    low = Math.min(...q);
  if (low > 0.55) return th.dark ? '#f4f1e6' : '#7b7f84'; // white light
  const lum = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2],
    k = th.dark ? 1 : Math.min(1, 0.58 / lum),
    lift = th.dark && lum < 0.3 ? 0.28 : 0;
  return `rgb(${q.map(x => Math.round(255 * (x * k * (1 - lift) + lift))).join()})`;
};

// microscope lenses, cut as in the makers' drawings: a thin shell, a cell for each lens and the lenses.
// Points are [z, r], r from the axis. The glasses of objectives and condensers only show how such a lens is
// built (they are ideal ones); those of an eyepiece are the ones the rays go through
const MICRO_GROUPS = {
  // [kind, where from the front to the rear end (0 to 1)]
  low: [['pair', 0.2], ['pair', 0.66]],
  mid: [['half', 0], ['pair', 0.34], ['pair', 0.72]],
  high: [['half', 0], ['bowl', 0.2], ['pair', 0.46], ['pair', 0.76]],
  oil: [['half', 0], ['bowl', 0.17], ['bowl', 0.32], ['pair', 0.54], ['pair', 0.78]],
  lwd: [['bowl', 0.1], ['pair', 0.3], ['pair', 0.53], ['pair', 0.77]],
  abbe: [['half', 0], ['lens', 0.55]],
  cond1: [['pair', 0.4]],
  cond2: [['bowl', 0.18], ['pair', 0.58]],
};
function microShape(real, th, px, z0) {
  const x = z => f3(z - z0),
    both = (p, fill, more = '') => [1, -1].map(q => `<path d="M${p.map(([z, r]) => `${x(z)} ${f3(q * r)}`).join('L')}Z" fill="${fill}"${more}/>`).join(''),
    edged = (c, w = 1) => ` stroke="${c}" stroke-width="${f3(w * px)}" stroke-linejoin="round"`,
    metal = p => both(p, th.metal, edged(th.metal, 0.6)),
    cell = p => both(p, th.metal, ' fill-opacity=".42"' + edged(th.metal, 0.9)),
    // a face of a lens: from one side to the other through its vertex
    face = (e, v, h, q) => `Q${x(2 * v - e)} 0 ${x(e)} ${f3(q * h)}`,
    glass = (z1, v1, z2, v2, h, op = 0.6) =>
      `<path d="M${x(z1)} ${f3(-h)}${face(z1, v1, h, 1)}L${x(z2)} ${f3(h)}${face(z2, v2, h, -1)}Z" fill="${th.glass}" fill-opacity="${op}"${edged(th.glassInk)}/>`;
  if (real.micro === 'eye') {
    const G = real.glass,
      sagAt = i => (isFinite(G[i][0]) && Math.abs(G[i][0]) < 1e5 ? Math.sign(G[i][0]) * (Math.abs(G[i][0]) - Math.sqrt(G[i][0] ** 2 - G[i][3] ** 2)) : 0),
      vertex = i => real.zs[i],
      edge = i => real.zs[i] - sagAt(i),
      clear = G[0][3],
      R = Math.max(11.6, clear + 1.8),
      top = real.rim[0] - 0.5,
      low = real.tail[1] + 1,
      wall = 1,
      cells = [];
    let lenses = '';
    G.forEach(([, , g], i) => {
      if (!g) return;
      lenses += glass(edge(i), vertex(i), edge(i + 1), vertex(i + 1), clear, G[i - 1]?.[2] ? 0.8 : 0.6);
      const span = [Math.min(edge(i), edge(i + 1)) - 0.5, Math.max(edge(i), edge(i + 1)) + 0.5];
      // the lenses of a doublet share their cell
      if (G[i - 1]?.[2]) cells.at(-1)[0] = span[0];
      else cells.push(span);
    });
    const inside = z => (z > 0 ? 11.6 - wall : R + 0.6),
      held = cells.map(([a, b]) => cell([[a, clear], [b, clear], [b, inside(b)], ...(a < 0 && b > 0 ? [[0, inside(b)], [0, inside(a)]] : []), [a, inside(a)]])).join(''),
      field = 10 < top - 1 ? cell([[9.6, clear * 0.8], [10.4, clear * 0.8 + 0.8], [10.4, inside(10)], [9.6, inside(10)]]) : '';
    return (
      lenses +
      held +
      field +
      // the tube that goes in the microscope, its flange, the body and the eye cup
      metal([[0, 11.6], [top - 0.8, 11.6], [top, 10.8], [top, 11.6 - wall], [0, 11.6 - wall]]) +
      metal([[0, 11.6 - wall], [0, R + 3], [-1.6, R + 3], [-2.4, R + 1.8], [low + 2.5, R + 1.8], [low, R + 3.4], [low - 1, R + 3], [low + 2.5, R + 0.6], [-1.6, R + 0.6], [-1.6, 11.6 - wall]])
    );
  }
  const obj = real.micro === 'obj',
    tip = real.rim[0],
    end = real.rear[0] - 1.5,
    L = tip - end,
    tipR = real.rim[1],
    big = obj ? (real.par > 45 ? 16 : 11.5) : real.black[1][2],
    // the outside of the shell, from the rear to the front
    out = obj
      ? [[0, big], [3, big], [3.6, big - 0.9], [Math.max(5, tip * 0.45), big - 0.9], [Math.max(6, tip * 0.45 + 1), big - 2.2], [Math.max(8, tip * 0.64), big - 2.2], [tip - 2.4, tipR + 1.4], [tip - 2, tipR + 0.7], [tip, tipR + 0.3]]
      : [[end, big - 1], [end + 1.5, big], [real.black[2][0], big], [tip, tipR + 0.8]],
    wall = obj ? 1.3 : 1.8,
    outer = z => {
      const i = out.findIndex(p => p[0] >= z);
      if (i < 1) return out.at(i)[1];
      const [a, b] = [out[i - 1], out[i]];
      return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0] || 1);
    },
    bore = z => (z < 0 && obj ? 8.6 : Math.max(outer(z) - wall, 1.8)),
    // the marginal ray, so that no glass or cell is in its way
    h0 = Math.min(tipR, real.wd * Math.tan(Math.asin(Math.min(0.99, real.na / real.n)))),
    h1 = real.f * real.na * (1 + real.w),
    ray = z => h0 + (h1 - h0) * Math.min(1, Math.max(0, (tip - z) / L)),
    kind = obj ? (real.par > 45 ? 'lwd' : real.n > 1 ? 'oil' : real.M <= 10 ? 'low' : real.M <= 20 ? 'mid' : 'high') : real.ring || real.na >= 0.9 ? 'abbe' : real.na < 0.4 ? 'cond1' : 'cond2',
    groups = MICRO_GROUPS[kind];
  let lenses = '',
    held = '';
  groups.forEach(([what, at], n) => {
    const next = groups[n + 1]?.[1] ?? 1,
      room = (next - at) * L,
      zc = tip - 0.4 - at * L,
      fit = z => Math.max(1.4, Math.min(bore(z) - 0.9, Math.max(ray(z) + 0.8, bore(z) * (obj ? 0.6 : 0.78))));
    let h, z1, z2;
    if (what === 'half') {
      // flat to the specimen, round behind
      h = Math.max(1.4, Math.min(bore(zc - 1) - 0.6, ray(zc) + (obj ? 0.7 : 2)));
      const t = Math.min(h * 0.35, room * 0.3);
      z1 = zc;
      z2 = zc - t;
      lenses += glass(z1, z1, z2, z2 - Math.min(h * 0.75, room * 0.5), h);
    } else {
      h = fit(zc - Math.min(room, L * 0.2) / 2);
      const t = Math.min(h * (what === 'pair' ? 0.9 : 0.5), room * 0.62, L * 0.2),
        c = Math.min(h * 0.22, room * 0.1);
      z1 = zc;
      z2 = zc - t;
      h = Math.min(h, bore(z1) - 0.9);
      if (what === 'bowl') lenses += glass(z1, z1 - c * 1.3, z2, z2 - c * 1.8, h);
      else if (what === 'lens') lenses += glass(z1, z1 + c * 0.3, z2, z2 - c * 2, h);
      else {
        const zm = z1 - t * 0.5;
        lenses += glass(z1, z1 + c * 0.8, zm, zm - c, h) + glass(zm, zm - c, z2, z2 - c * 0.8, h, 0.85);
      }
    }
    // its cell, with a lip over the edge of the glass
    const a = z2 - 0.5,
      b = z1 + 0.5;
    if (bore(a) > h + 0.3) held += cell([[a, h], [b, h], [b, Math.max(h + 0.3, bore(b) - 0.15)], [a, Math.max(h + 0.3, bore(a) - 0.15)]]);
  });
  const shell = metal([...out, [tip, Math.max(h0 + 0.3, 1.2)], [tip - 0.8, Math.max(h0 + 0.6, 1.5)], ...out.slice(0, -1).reverse().map(([z]) => [z, bore(z)])]);
  if (!obj) return lenses + held + shell;
  // the thread that screws into the nosepiece, and the knurls of the flange
  const teeth = [];
  for (let z = -4.5; z < -0.5; z += 0.9) teeth.push([z, 9.4], [z + 0.45, 10.2]);
  const thread = metal([...teeth, [0, 9.4], [0, 8.6], [-4.5, 8.6]]) + metal([[0, 8.6], [1.4, 8.6], [1.4, big - 0.5], [0, big - 0.5]]),
    knurl = [0.6, 1.2, 1.8, 2.4].map(z => [1, -1].map(q => `<path d="M${x(z)} ${f3(q * (big - 0.8))}V${f3(q * big)}" stroke="${th.glass}" stroke-width="${f3(0.7 * px)}"/>`).join('')).join(''),
    band = real.band ? both([[4.4, big - 0.9], [6, big - 0.9], [6, big - 0.1], [4.4, big - 0.1]], real.band) : '';
  return lenses + held + shell + thread + knurl + band;
}

// elements in their own axes: x along the axis, y across it (up is +u, that is -y here)
function shape(it, th, px) {
  const h = Diagram.half(it),
    ln = (x1, y1, x2, y2, c, w, more = '') => `<line x1="${f3(x1)}" y1="${f3(y1)}" x2="${f3(x2)}" y2="${f3(y2)}" stroke="${c}" stroke-width="${w * px}"${more}/>`,
    dash = (a, b) => ` stroke-dasharray="${f3(a * px)} ${f3(b * px)}"`;
  if (it.t === 'src') {
    const r = Math.max(3, 6 * px),
      b = it.mode === 'col' ? Math.max(it.bd / 2, r * 0.8) : it.pts === 3 ? it.oh / 2 : 0,
      arrow = `<path d="M${f3(r * 0.4)} 0H${f3(r * 2.4)}M${f3(r * 1.7)} ${f3(-r * 0.5)}L${f3(r * 2.4)} 0L${f3(r * 1.7)} ${f3(r * 0.5)}" fill="none" stroke="${th.ink}" stroke-width="${1.4 * px}"/>`;
    if (it.fw) {
      // an LED: its body, with a dome of its colour if it is not collimated
      const c = lightCol(Diagram.rgb(it.wl), th),
        h = Math.max(b, r * 1.1),
        body = `<rect x="${f3(-r * 2.6)}" y="${f3(-h)}" width="${f3(r * 2)}" height="${f3(2 * h)}" rx="${1.5 * px}" fill="${th.metal}"/>`;
      return it.mode === 'col'
        ? body + `<rect x="${f3(-r * 0.6)}" y="${f3(-h)}" width="${f3(r * 0.6)}" height="${f3(2 * h)}" fill="${c}"/>` + arrow
        : body + `<path d="M${f3(-r * 0.6)} ${f3(-r * 0.9)}A${f3(r * 0.9)} ${f3(r * 0.9)} 0 0 1 ${f3(-r * 0.6)} ${f3(r * 0.9)}Z" fill="${c}"/>` + ln(0, -b, 0, b, th.ink, 2);
    }
    return it.mode === 'col'
      ? `<rect x="${f3(-r * 2.6)}" y="${f3(-b)}" width="${f3(r * 2.6)}" height="${f3(2 * b)}" rx="${1.5 * px}" fill="${th.metal}"/>` + arrow
      : (b ? ln(0, -b, 0, b, th.ink, 2) : '') + `<circle r="${f3(r * 0.6)}" fill="${th.ink}"/>`;
  }
  const real = Diagram.real(it);
  if (real) {
    // cut along its axis: barrel, its glasses (the end ones, without a formula), blades and principal planes
    const z0 = Diagram.mid(real),
      { front: a, rear: b } = real,
      path = p => 'M' + p.map(([z, r]) => `${f3(z - z0)} ${f3(r)}`).join('L') + 'Z',
      wall = [...Diagram.barrel(real), [real.rim[0], real.fi], [a[0] - a[2], a[1]], [b[0] + b[2], b[1]]],
      cap = ([z, r, s], k) => {
        const e = z - k * s - z0, // its edge
          R = (r * r + s * s) / (2 * s);
        return `<path d="M${f3(e - k * 1.5)} ${f3(-r)}H${f3(e)}A${f3(R)} ${f3(R)} 0 0 ${k > 0 ? 1 : 0} ${f3(e)} ${f3(r)}H${f3(e - k * 1.5)}Z" fill="${th.glass}" fill-opacity=".75" stroke="${th.glassInk}" stroke-width="${f3(px)}" stroke-linejoin="round"/>`;
      },
      arc = (i, q) => {
        // the surface i, up (q = 1) or down
        const [R, , , h] = real.glass[i];
        return `A${f3(Math.abs(R))} ${f3(Math.abs(R))} 0 0 ${R * q > 0 ? 1 : 0} ${edge(i)} ${f3(q * h)}`;
      },
      edge = i => {
        const [R, , , h] = real.glass[i];
        return f3(real.zs[i] - z0 - Math.sign(R) * (Math.abs(R) - Math.sqrt(R * R - h * h)));
      },
      element = ([, , g, h], i) => {
        if (!g) return '';
        const H = real.glass[i + 1][3],
          m = f3(Math.max(h, H)); // the narrower face has a flat ring around it
        return `<path d="M${edge(i)} ${f3(-h)}${arc(i, 1)}V${m}H${edge(i + 1)}V${f3(H)}${arc(i + 1, -1)}V${-m}H${edge(i)}Z" fill="${th.glass}" fill-opacity=".75" stroke="${th.glassInk}" stroke-width="${f3(px)}" stroke-linejoin="round"/>`;
      },
      o = irisOf(real, it.N),
      top = Math.min(a[1], b[1]) + 0.1,
      zi = real.iris - z0,
      // the iris; in an objective it is fixed, and only its phase ring is drawn. An eyepiece has none here
      marks = (from, to, c, w) => [-1, 1].map(q => ln(zi, q * from, zi, q * to, c, w)).join(''),
      inside = real.iris > real.tail[1] && real.iris < real.rim[0],
      blades = real.ring
        ? ln(zi, -real.f * real.ring[0], zi, real.f * real.ring[0], th.ink, 2.5) + marks(real.f * real.ring[1], Math.max(real.f * real.ring[1] + 2, b[1]), th.ink, 2.5)
        : real.ph && inside
          ? marks(real.f * real.ph[0], real.f * real.ph[1], '#c2571a', 3)
          : real.micro === 'cond' || !real.micro
            ? marks(o, Math.max(o + 1, top), th.ink, 2)
            : '';
    const planes = [-1, 1].map(q => ln((q * it.hh) / 2, -top, (q * it.hh) / 2, top, th.glassInk, 1, dash(4, 3))).join('');
    if (real.micro) return microShape(real, th, px, z0) + blades + planes;
    return (
      (real.glass ? real.glass.map(element).join('') : cap(a, 1) + cap(b, -1)) +
      blades +
      `<path d="${path(wall)}${path(wall.map(([z, r]) => [z, -r]))}" fill="${th.metal}" stroke="${th.metal}" stroke-width="${f3(px)}" stroke-linejoin="round"/>` +
      planes
    );
  }
  const cut = Diagram.simple(it);
  if (cut?.grooves) {
    // a sheet with the teeth of its grooves: fewer and larger than they are
    const x0 = -Diagram.mid(cut),
      x1 = cut.zs[1] + x0,
      n = Math.max(3, Math.min(40, Math.round(h / (4 * px)))),
      t = Math.max(1.2, 3 * px) * Math.sign(it.f),
      tooth = i => {
        const [a, b] = [(h * i) / n, (h * (i + 1)) / n];
        return t > 0 ? [[t, a], [0, b]] : [[0, a], [-t, b]];
      },
      half = [...Array(n)].flatMap((_, i) => tooth(i)),
      way = [...half.map(([x, y]) => [x, -y]).reverse(), ...half].map(([x, y]) => `${f3(x + x0)} ${f3(y)}`).join('L'),
      m = (x0 + x1) / 2;
    return `<path d="M${f3(x1)} ${f3(-h)}L${way}L${f3(x1)} ${f3(h)}Z" fill="${th.glass}" fill-opacity=".55" stroke="${th.glassInk}" stroke-width="${f3(1.2 * px)}" stroke-linejoin="round"/>` + [-1, 1].map(q => ln(m, q * h, m, q * (h + Diagram.rim(it)), th.metal, 3)).join('');
  }
  if (cut) {
    // its section, with its real curves; the mount holds its edge
    const z0 = Diagram.mid(cut),
      side = (i, q) => {
        const n = isFinite(cut.glass[i][0]) ? 12 : 1,
          p = [];
        for (let j = -n; j <= n; j++) p.push(`${f3(cut.zs[i] - sag(cut.glass[i], (h * j) / n) - z0)} ${f3((q * h * j) / n)}`);
        return p.join('L');
      },
      x = (cut.rim[0] + cut.tail[1]) / 2 - z0;
    return (
      cut.glass
        .slice(1)
        .map((_, i) => !cut.glass[i][2] ? '' : `<path d="M${side(i, 1)}L${side(i + 1, -1)}Z" fill="${th.glass}" fill-opacity="${i ? 0.9 : 0.55}" stroke="${th.glassInk}" stroke-width="${f3(1.3 * px)}" stroke-linejoin="round"/>`)
        .join('') + [-1, 1].map(q => ln(x, q * h, x, q * (h + Diagram.rim(it)), th.metal, 3)).join('')
    );
  }
  if (it.t === 'lens' && it.cyl === 'off') return `<rect x="${f3(-Math.max(1.2, h * 0.07))}" y="${f3(-h)}" width="${f3(2 * Math.max(1.2, h * 0.07))}" height="${f3(2 * h)}" fill="${th.glass}" fill-opacity=".55" stroke="${th.glassInk}" stroke-width="${1.3 * px}"/>` + [-1, 1].map(q => ln(0, q * h, 0, q * (h + Diagram.rim(it)), th.metal, 3)).join('');
  if (it.t === 'mla') {
    // its small lenses, or fewer if they would not be seen
    const every = it.p * Math.max(1, Math.ceil((5 * px) / it.p)),
      n = Math.max(1, Math.ceil(h / every - 0.5)),
      w = Math.max(1, 2.5 * px),
      s = Math.min(every * 0.4, w) * Math.sign(it.f),
      y = i => f3(Math.max(-h, Math.min(h, every * (i - 0.5))));
    let o = `M${f3(-w)} ${f3(-h)}H0`;
    for (let i = -n; i <= n; i++) if (+y(i + 1) > +y(i)) o += `Q${f3(2 * s)} ${f3((+y(i) + +y(i + 1)) / 2)} 0 ${y(i + 1)}`;
    return `<path d="${o}H${f3(-w)}Z" fill="${th.glass}" fill-opacity=".6" stroke="${th.glassInk}" stroke-width="${f3(1.2 * px)}" stroke-linejoin="round"/>`;
  }
  if (it.t === 'fiber') {
    // the end where the light comes in; the rest of it, in `drawing`
    const w = Math.max(7, 12 * px);
    return `<rect x="${f3(-w)}" y="${f3(-h)}" width="${f3(w)}" height="${f3(2 * h)}" rx="${f3(px)}" fill="${th.metal}"/>` + ln(0, -it.d / 2, 0, it.d / 2, th.glass, 3);
  }
  if (it.t === 'pol' || it.t === 'wave') {
    // a plate, with its axis: a line across the beam for what is in the plane, a dot for the vertical
    const w = 3 * px,
      wave = it.t === 'wave',
      c = wave ? th.glassInk : th.ink,
      f = Math.abs(Math.cos(it.ax * Diagram.RAD));
    return (
      `<rect x="${f3(-w)}" y="${f3(-h)}" width="${f3(2 * w)}" height="${f3(2 * h)}" fill="${wave ? th.glass : th.ink2}" fill-opacity="${wave ? 0.7 : 0.35}" stroke="${c}" stroke-width="${f3(1.2 * px)}"/>` +
      (f > 0.02 ? ln(0, -h * 0.8 * f, 0, h * 0.8 * f, c, 1.8) : '') +
      (f < 0.98 ? `<circle r="${f3(2.4 * px)}" fill="${c}"/>` : '')
    );
  }
  if (it.t === 'xcube') return `<rect x="${f3(-h)}" y="${f3(-h)}" width="${f3(2 * h)}" height="${f3(2 * h)}" fill="${th.glass}" fill-opacity=".4" stroke="${th.glassInk}" stroke-width="${1.3 * px}"/>` + ln(-h, -h, h, h, '#4a78ff', 1.6) + ln(-h, h, h, -h, '#e0552f', 1.6);
  if (it.t === 'lens') {
    const e = Math.max(1.2, h * 0.07),
      s = Math.min(h * 0.32, Math.max(1.6, (h * h) / Math.max(30, Math.abs(it.f)) + 1)), // the stronger, the rounder
      m = Diagram.rim(it),
      R = (h * h + s * s) / (2 * s),
      k = it.f > 0 ? 1 : 0,
      x = k ? e / 2 : e / 2 + s;
    return (
      `<path d="M${f3(-x)} ${f3(-h)}H${f3(x)}A${f3(R)} ${f3(R)} 0 0 ${k} ${f3(x)} ${f3(h)}H${f3(-x)}A${f3(R)} ${f3(R)} 0 0 ${k} ${f3(-x)} ${f3(-h)}Z" fill="${th.glass}" fill-opacity=".55" stroke="${th.glassInk}" stroke-width="${1.3 * px}" stroke-linejoin="round"/>` +
      [-1, 1].map(q => ln(0, q * h, 0, q * (h + m), th.metal, 3)).join('') +
      (it.hh ? [-1, 1].map(q => ln((q * it.hh) / 2, -h, (q * it.hh) / 2, h, th.glassInk, 1, dash(4, 3))).join('') : '')
    );
  }
  if (it.t === 'mirror') {
    const C = Diagram.section({ ...it, x: 0, y: 0, a: 0 });
    if (C) {
      // its glass is behind the curve, flat at the back
      const b = Math.min(...C.map(p => p[0])) - Math.max(5 * px, h * 0.12),
        way = C.map(p => `${f3(p[0])} ${f3(p[1])}`).join('L');
      return `<path d="M${way}H${f3(b)}V${f3(C[0][1])}Z" fill="${th.ink2}" fill-opacity=".3" stroke="${th.ink2}" stroke-width="${f3(px)}" stroke-linejoin="round"/><path d="M${way}" fill="none" stroke="${th.ink}" stroke-width="${f3(3 * px)}"/>`;
    }
    const n = Math.max(3, Math.min(40, Math.round(h / (3.5 * px)))),
      t = 5 * px;
    let o = '';
    for (let i = 0; i < n; i++) {
      const y = -h + ((i + 0.5) * 2 * h) / n;
      o += `M0 ${f3(y)}L${f3(-t)} ${f3(y + t * 0.8)}`;
    }
    return `<path d="${o}" stroke="${th.ink2}" stroke-width="${px}" fill="none"/>` + ln(0, -h, 0, h, th.ink, 3);
  }
  if (it.t === 'diff') {
    // a sheet, rough on one side
    const w = 4 * px,
      n = Math.max(4, Math.min(60, Math.round((2 * h) / (4 * px)))),
      y = i => f3(-h + (2 * h * i) / n);
    return `<path d="M0 ${f3(-h)}${[...Array(n)].map((_, i) => `L${f3(i % 2 ? 0 : w * 0.8)} ${f3(-h + (2 * h * (i + 0.5)) / n)}`).join('')}L0 ${y(n)}H${f3(-w)}V${y(0)}Z" fill="${th.glass}" fill-opacity=".7" stroke="${th.glassInk}" stroke-width="${f3(1.2 * px)}" stroke-linejoin="round"/>`;
  }
  if (it.t === 'split') {
    const a = it.d / 2;
    return (
      (it.cube ? `<rect x="${f3(-a)}" y="${f3(-a)}" width="${f3(it.d)}" height="${f3(it.d)}" transform="rotate(45)" fill="${th.glass}" fill-opacity=".4" stroke="${th.glassInk}" stroke-width="${1.3 * px}"/>` : '') +
      ln(0, -h, 0, h, it.kind === 'part' ? th.glassInk : it.kind === 'pol' ? th.ink : it.kind === 'lo' ? '#4a78ff' : '#e0552f', it.cube ? 1.6 : 2.6)
    );
  }
  const P = Diagram.prism(it);
  if (P) {
    const at = i => {
      const [x, y] = P.v[i % P.v.length];
      return `${f3(x)} ${f3(-y)}`;
    };
    if (P.open) return `<path d="${P.r.map(i => `M${at(i)}L${at(i + 1)}`).join('')}" fill="none" stroke="${th.ink}" stroke-width="${f3(3 * px)}"/>`; // only its walls
    return (
      `<path d="M${P.v.map((_, i) => at(i)).join('L')}Z" fill="${th.glass}" fill-opacity=".5" stroke="${th.glassInk}" stroke-width="${f3(1.3 * px)}" stroke-linejoin="round"/>` +
      (P.coat ? `<path d="${P.r.map(i => `M${at(i)}L${at(i + 1)}`).join('')}" fill="none" stroke="${th.ink}" stroke-width="${f3(3 * px)}"/>` : '') // its mirrors
    );
  }
  if (it.t === 'grating') {
    const w = Math.max(2, 5 * px),
      n = Math.max(5, Math.min(60, Math.round((2 * h) / (3 * px))));
    let o = '';
    for (let i = 0; i <= n; i++) o += `M0 ${f3(-h + (2 * h * i) / n)}H${f3(-w * 0.6)}`;
    return `<rect x="${f3(-w)}" y="${f3(-h)}" width="${f3(w)}" height="${f3(2 * h)}" fill="${it.refl ? th.line : th.glass}" fill-opacity=".7"/><path d="${o}" stroke="${th.ink}" stroke-width="${px}"/>` + ln(0, -h, 0, h, th.ink, 1.4);
  }
  if (it.t === 'stop') {
    const w = it.w / 2,
      out = Math.max(h, w + 4 * px);
    return [-1, 1].map(q => ln(0, q * w, 0, q * out, th.ink, 4) + ln(-3 * px, q * w, 3 * px, q * w, th.ink, 1.4)).join('');
  }
  if (it.t === 'filter') {
    const c = it.kind === 'nd' ? th.dim : lightCol(Diagram.tintOf(it), th); // a dichroic one, of the colour it lets through
    return `<rect x="${f3(-2.5 * px)}" y="${f3(-h)}" width="${f3(5 * px)}" height="${f3(2 * h)}" fill="${c}" fill-opacity=".45" stroke="${c}" stroke-width="${1.2 * px}"/>`;
  }
  if (it.t === 'screen') {
    const t = 7 * px;
    return (it.thru ? '' : `<path d="M0 ${f3(-h)}H${f3(-t)}V${f3(h)}H0Z" fill="${th.metal}" fill-opacity=".35"/>`) + ln(0, -h, 0, h, th.ink, 3, it.thru ? dash(6, 4) : '');
  }
  return '';
}
// The spectrum of the LEDs on a screen: the line is what each one gives, filled what gets there.
// Each one against its own peak. list: from Diagram.arrives, with the name of each source
function spectrum(list, th) {
  const W = 288,
    H = 84,
    ends = list.flatMap(({ src: s }) => [s.wl - 1.3 * s.fw, s.wl + 1.3 * s.fw]),
    a = Math.floor(Math.min(...ends) / 50) * 50,
    b = Math.ceil(Math.max(...ends) / 50) * 50,
    X = w => 2 + ((w - a) / (b - a)) * (W - 4),
    Y = v => H - 4 - v * (H - 12),
    every = b - a > 250 ? 100 : 50;
  let o = '';
  for (let w = a; w <= b; w += 50) o += `<path d="M${f3(X(w))} ${H - 4}v${w % every ? 3 : 5}" stroke="${th.ink2}"/>` + (w % every ? '' : `<text x="${f3(Math.min(W - 12, Math.max(12, X(w))))}" y="${H + 14}" text-anchor="middle" font-size="12" fill="${th.ink2}">${w}</text>`);
  for (const { src: s, waves, name, part } of list) {
    const c = lightCol(Diagram.rgb(s.wl), th),
      at = w => Math.exp(-4 * Math.LN2 * ((w - s.wl) / s.fw) ** 2),
      line = (p, q, k = 1) => {
        const n = Math.max(2, Math.ceil(((q - p) / s.fw) * 16));
        return [...Array(n + 1)].map((_, i) => p + ((q - p) * i) / n).map(w => `${f3(X(w))} ${f3(Y(k * at(w)))}`).join('L');
      },
      [from, to] = [Math.max(a, s.wl - 1.6 * s.fw), Math.min(b, s.wl + 1.6 * s.fw)],
      full = waves
        .map(q => [Math.max(from, q.a), Math.min(to, q.b), q.t])
        .filter(([p, q, t]) => q > p && t > 1e-4)
        .reduce((l, q) => (l.length && l.at(-1)[1] === q[0] && Math.abs(l.at(-1)[2] - q[2]) < 0.002 ? (l.at(-1)[1] = q[1]) : l.push([...q]), l), []); // in one piece where the same part gets there
    o +=
      `<g><title>${esc(name)}: ${num(100 * part, 1)} %</title>` +
      full.map(([p, q, t]) => `<path d="M${f3(X(p))} ${H - 4}L${line(p, q, Math.min(1, t))}L${f3(X(q))} ${H - 4}Z" fill="${c}" fill-opacity=".45"/>`).join('') +
      `<path d="M${line(from, to)}" fill="none" stroke="${c}" stroke-width="1.6"/></g>`;
  }
  return `<svg viewBox="0 0 ${W} ${H + 18}" width="100%" role="img" aria-label="${L('Spectrum, in nm', 'Espectro, en nm')}"><path d="M0 ${H - 4}H${W}" stroke="${th.line}"/>${o}</svg>`;
}
const textWidth = (s, h) => [...s].reduce((a, c) => a + (/[ .,:;'il|/]/.test(c) ? 0.3 : /[mwMW%Ø]/.test(c) ? 0.85 : 0.56), 0) * h;

// { svg, box } of a diagram. o: { px, th, rays: how many of each beam, only: those that reach a
// screen, axis, dims, bench, sel, live: to work on it, not for a file }
function drawing(doc, o) {
  const { px, th } = o,
    T = Diagram.trees(doc),
    out = [],
    box = [1e9, 1e9, -1e9, -1e9],
    see = (x, y, r = 0) => {
      box[0] = Math.min(box[0], x - r);
      box[1] = Math.min(box[1], y - r);
      box[2] = Math.max(box[2], x + r);
      box[3] = Math.max(box[3], y + r);
    },
    F = o.font || 13 * px, // height of the texts
    text = (x, y, s, more = '') => `<text x="${f3(x)}" y="${f3(y)}" ${more}>${esc(s)}</text>`;
  if (o.bench) {
    const { w, d } = doc.bench;
    out.push(
      `<defs><pattern id="holes" x="-12.5" y="-12.5" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="${f3(Math.min(2.5, 1.4 * px + 0.4))}" transform="translate(12.5 12.5)" fill="${th.dot}"/></pattern></defs>` +
        `<rect x="${-w / 2}" y="${-d / 2}" width="${w}" height="${d}" rx="6" fill="url(#holes)" stroke="${th.line}" stroke-width="${px}"/>`,
    );
    see(-w / 2, -d / 2);
    see(w / 2, d / 2);
  }
  // the light
  if (o.rays) {
    const segs = Diagram.trace(doc, o.rays).segs.filter(s => s.ok || !o.only),
      by = new Map(),
      many = segs.length > 400 ? 0.55 : 0.85;
    for (const s of segs) {
      const k = `${lightCol(s.c, th)}|${(many * (0.3 + 0.7 * Math.sqrt(s.I))).toFixed(1)}`;
      by.set(k, (by.get(k) || '') + `M${f3(s.a[0])} ${f3(s.a[1])}L${f3(s.b[0])} ${f3(s.b[1])}`);
    }
    out.push('<g class="rays">');
    for (const [k, d] of by) {
      const [c, a] = k.split('|');
      out.push(`<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${a}" stroke-width="${f3(1.1 * px)}"/>`);
    }
    out.push('</g>');
  }
  // the axis
  const of = id => doc.items.find(i => i.id === id);
  // the fibres, from one end to the other
  for (const it of doc.items.filter(i => i.t === 'fiber')) {
    const h = Diagram.half(it),
      w = Math.max(7, 12 * px),
      end = [it.x2, it.y2],
      a = Diagram.dir(it.a),
      b = Diagram.dir(it.a2),
      far = 25 + 0.45 * Math.hypot(it.x - it.x2, it.y - it.y2),
      at = (p, d, k) => `${f3(p[0] - d[0] * k)} ${f3(p[1] - d[1] * k)}`;
    out.push(
      `<g class="el" data-id="${it.id}"><path d="M${at([it.x, it.y], a, w)}C${at([it.x, it.y], a, far)} ${at(end, b, far)} ${at(end, b, w)}" fill="none" stroke="${o.sel === it.id ? th.sel : th.ink2}" stroke-width="${f3(2.6 * px)}"/></g>` +
        `<g class="el" data-id="${it.id}" data-end="2" transform="translate(${f3(it.x2)} ${f3(it.y2)}) rotate(${f3(-it.a2)})">` +
        (o.live ? `<rect x="${f3(-w - 3 * px)}" y="${f3(-h - 6 * px)}" width="${f3(w + 9 * px)}" height="${f3(2 * h + 12 * px)}" fill="${o.sel === it.id ? th.sel : 'transparent'}" fill-opacity=".16" rx="${f3(3 * px)}"/>` : '') +
        shape(it, th, px) +
        '</g>',
    );
    see(it.x2, it.y2, h + w);
    // its bends, where the curve is
    const P = [[it.x, it.y], ...[[[it.x, it.y], a], [end, b]].map(([p, d]) => [p[0] - d[0] * far, p[1] - d[1] * far]), end];
    for (let t = 0.2; t < 0.9; t += 0.2) see(...[0, 1].map(k => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]));
  }
  if (o.axis) {
    let d = '';
    for (const all of T)
      for (const n of all) {
        if (n.o) d += `M${[n.o, ...(n.v || [n.p])].map(p => `${f3(p[0])} ${f3(p[1])}`).join('L')}`; // also inside a prism
        for (const t of n.tails) if (n.src || (n.out.length === 1 && !['grating', 'split', 'xcube'].includes(of(n.id).t))) d += `M${f3(t.o[0])} ${f3(t.o[1])}l${f3(t.d[0] * 30)} ${f3(t.d[1] * 30)}`;
      }
    if (d) out.push(`<path d="${d}" fill="none" stroke="${th.ink}" stroke-width="${f3(px)}" stroke-dasharray="${[12, 4, 2, 4].map(x => f3(x * px)).join(' ')}" stroke-opacity=".75"/>`);
  }
  // distances: each pair of elements once, on the side away from the names
  const busy = [], // boxes of the texts there are
    labels = doc.items.map(it => ({ it, n: it.t === 'text' ? null : T.flat().find(n => n.id === it.id) }));
  if (o.dims) {
    const seen = new Set(),
      lines = [], // the ones there are: one over another goes farther out
      over = (A, B, d) =>
        lines.some(l => {
          const at = P => [(P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1], (P[1] - A[1]) * d[0] - (P[0] - A[0]) * d[1]],
            p = at(l[0]),
            q = at(l[1]),
            len = Math.hypot(B[0] - A[0], B[1] - A[1]);
          return Math.max(Math.abs(p[1]), Math.abs(q[1])) < F && Math.min(len, Math.max(p[0], q[0])) - Math.max(0, Math.min(p[0], q[0])) > F * 0.5;
        }),
      // a source drawn on an aperture is a point of what is there, a negative or a mask: its distances are those of the aperture
      onStop = s => doc.items.some(i => i.t === 'stop' && Math.abs((s.x - i.x) * Diagram.dir(i.a)[0] + (s.y - i.y) * Diagram.dir(i.a)[1]) < 0.01 && Math.hypot(s.x - i.x, s.y - i.y) <= i.d / 2);
    for (const all of T.filter(t => !onStop(t[0].src)))
      for (const n of all) {
        if (n.src || n.L < 1e-6) continue;
        const k = [n.up.id, n.id].sort().join() + n.L.toFixed(3);
        if (seen.has(k)) continue;
        seen.add(k);
        const a = of(n.up.id),
          b = of(n.id),
          u = Math.abs(n.d[0]) > 0.35 ? [-n.d[1] * Math.sign(n.d[0]), Math.abs(n.d[0])] : [Math.abs(n.d[1]), -n.d[0] * Math.sign(n.d[1])], // below, or to the right
          reach = q => (Diagram.corners(q) ? Math.max(...Diagram.corners(q).map(p => (p[0] - q.x) * u[0] + (p[1] - q.y) * u[1])) : q.t === 'src' ? (q.mode === 'col' ? q.bd / 2 : 3) : q.m ? Diagram.half(q) : Diagram.half(q) * Math.max(0.5, Math.abs(Math.sin((q.a - Diagram.angOf(u)) * Diagram.RAD + Math.PI / 2)))),
          out0 = Math.min(70, Math.max(reach(a), reach(b)) + 5) + 16 * px,
          end = (P, k) => [P[0] + u[0] * (out0 + k * F * 1.7), P[1] + u[1] * (out0 + k * F * 1.7)],
          row = [0, 1, 2, 3].find(k => !over(end(n.o, k), end(n.p, k), n.d)) ?? 0,
          off = out0 + row * F * 1.7,
          A = end(n.o, row),
          B = end(n.p, row),
          t = num(n.L),
          tw = textWidth(t, F) + 6 * px,
          s = 5 * px,
          e = 4 * px,
          C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
          x = n.d[0],
          y = n.d[1],
          tip = (P, k) => `M${f3(P[0] + k * (x * s) + u[0] * s * 0.4)} ${f3(P[1] + k * (y * s) + u[1] * s * 0.4)}L${f3(P[0])} ${f3(P[1])}L${f3(P[0] + k * (x * s) - u[0] * s * 0.4)} ${f3(P[1] + k * (y * s) - u[1] * s * 0.4)}`,
          room = n.L > tw + 2 * s; // the number goes in the line, or beside it
        const N = room ? C : [C[0] + u[0] * (F * 0.8), C[1] + u[1] * (F * 0.8)];
        out.push(
          `<g class="dim${o.sel === n.id ? ' on' : ''}" data-dim="${n.id}"><path d="M${f3(n.o[0] + u[0] * (off - 12 * px))} ${f3(n.o[1] + u[1] * (off - 12 * px))}L${f3(A[0] + u[0] * e)} ${f3(A[1] + u[1] * e)}M${f3(n.p[0] + u[0] * (off - 12 * px))} ${f3(n.p[1] + u[1] * (off - 12 * px))}L${f3(B[0] + u[0] * e)} ${f3(B[1] + u[1] * e)}M${f3(A[0])} ${f3(A[1])}L${f3(B[0])} ${f3(B[1])}${tip(A, 1)}${tip(B, -1)}" fill="none" stroke="${th.dim}" stroke-width="${f3(px)}"/>` +
            `<rect x="${f3(N[0] - tw / 2)}" y="${f3(N[1] - F * 0.62)}" width="${f3(tw)}" height="${f3(F * 1.24)}" fill="${room ? th.bg : 'none'}"${room ? '' : ' pointer-events="all"'}/>` +
            text(N[0], N[1] + F * 0.35, t, `text-anchor="middle" font-size="${f3(F)}" fill="${th.dim}"`) +
            '</g>',
        );
        see(N[0], N[1], Math.max(tw / 2, F));
        busy.push([N[0] - tw / 2, N[1] - F * 0.6, N[0] + tw / 2, N[1] + F * 0.6]);
        see(...A, e);
        see(...B, e);
        lines.push([A, B]);
      }
  }
  // the polarization, on the beam: a line across it is in the plane, a dot is vertical and a ring is circular. Not at the
  // middle, so that those of the light that goes and of the one that comes back are apart
  if (o.axis && Diagram.polar(doc)) {
    const seen = new Set();
    for (const all of T)
      for (const n of all) {
        const { p, a, e } = Diagram.polSays(n.S),
          x = n.L * 0.36,
          c = [n.o?.[0] + n.d?.[0] * x, n.o?.[1] + n.d?.[1] * x],
          k = c.map(v => v.toFixed(1)).join();
        if (n.src || n.I < 1e-3 || n.L < 26 * px || seen.has(k)) continue;
        seen.add(k);
        const none = p < 0.005,
          r = 9 * px,
          w = none ? 1 : Math.abs(Math.cos(a * Diagram.RAD)),
          z = none ? 1 : Math.abs(Math.sin(a * Diagram.RAD)),
          line = `stroke="${th.ink}" stroke-width="${f3(1.6 * px)}" fill="none"`,
          tip = q => `M${f3(-2.6 * px)} ${f3(q * (r * w - 3.4 * px))}L0 ${f3(q * r * w)}L${f3(2.6 * px)} ${f3(q * (r * w - 3.4 * px))}`;
        out.push(
          `<g class="pl" transform="translate(${c.map(f3).join(' ')}) rotate(${f3(-Diagram.angOf(n.d))})"><title>${esc(polWords(n.S))}</title><circle r="${f3(r + 2.5 * px)}" fill="${th.bg}" fill-opacity=".75"/>` +
            (e > 0.05
              ? `<ellipse rx="${f3(r * 0.8 * (e > 0.99 ? 1 : 0.45))}" ry="${f3(r * 0.8)}" ${line}/>`
              : (w > 0.05 ? `<path d="M0 ${f3(-r * w)}V${f3(r * w)}${r * w > 5 * px ? tip(1) + tip(-1) : ''}" ${line}/>` : '') + (z > 0.05 ? `<circle r="${f3(2.8 * px)}" fill="${th.ink}"/>` : '')) +
            '</g>',
        );
        if (!none && e <= 0.05 && w > 0.05 && z > 0.05) out.push(text(c[0] + n.d[1] * (r + F * 0.9), c[1] - n.d[0] * (r + F * 0.9) + F * 0.35, `${num(a, 0)}°`, `class="pl halo" text-anchor="middle" font-size="${f3(F * 0.92)}" fill="${th.ink}"`));
      }
  }
  for (const it of doc.items) {
    if (it.t === 'text') continue;
    const h = it.t === 'src' ? Math.max(8, it.mode === 'col' ? it.bd / 2 : 6) : Diagram.half(it) + Diagram.rim(it),
      real = Diagram.glassOf(it),
      P = Diagram.outline(it),
      C = Diagram.section({ ...it, x: 0, y: 0, a: 0 })?.map(p => p[0]),
      [x0, x1] = C ? [Math.min(...C), Math.max(...C)] : P ? [Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0]))] : real ? [Math.min(real.tail[1], real.zs?.at(-1) ?? 0), Math.max(real.rim[0], real.zs?.[0] ?? 0)].map(z => z - Diagram.mid(real)) : [0, 0]; // a barrel is long
    if (P) for (const p of Diagram.corners(it)) see(...p);
    else see(it.x, it.y, h);
    for (const x of real ? [x0, x1] : []) see(it.x + x * Math.cos(it.a * Diagram.RAD), it.y - x * Math.sin(it.a * Diagram.RAD));
    out.push(`<g class="el" data-id="${it.id}" transform="translate(${f3(it.x)} ${f3(it.y)}) rotate(${f3(-it.a)})">`);
    if (o.live)
      out.push(
        P
          ? `<path d="M${P.map(([x, y]) => `${f3(x)} ${f3(-y)}`).join('L')}Z" fill="${o.sel === it.id ? th.sel : 'transparent'}" stroke="${o.sel === it.id ? th.sel : 'transparent'}" stroke-width="${f3(8 * px)}" stroke-linejoin="round" opacity=".16"/>`
          : `<rect x="${f3(Math.min(x0 - 3 * px, -9 * px))}" y="${f3(-h - 3 * px)}" width="${f3(Math.max(x1 + 3 * px, 9 * px) - Math.min(x0 - 3 * px, -9 * px))}" height="${f3(2 * h + 6 * px)}" fill="${o.sel === it.id ? th.sel : 'transparent'}" fill-opacity=".16" rx="${f3(3 * px)}"/>`,
      );
    out.push(shape(it, th, px), '</g>');
  }
  for (const { it, n } of labels) {
    const own = it.t === 'text',
      a = own ? it.s || L('Text', 'Texto') : Diagram.nameOf(doc, it),
      b = own ? '' : specOf(it);
    let x = it.x,
      y = it.y;
    if (it.l) [x, y] = [x + it.l[0], y + it.l[1]];
    else if (!own) {
      // above a beam that goes to the sides; beside one that goes up or down
      const d = n?.d || Diagram.dir(it.a),
        turn = (it.a - (Math.abs(d[0]) > 0.7 ? 0 : 90)) * Diagram.RAD,
        R = Diagram.glassOf(it),
        long = R ? (R.rim[0] - R.tail[1]) / 2 : 0,
        P = Diagram.corners(it),
        r = P ? (Math.abs(d[0]) > 0.7 ? it.y - Math.min(...P.map(p => p[1])) : it.x - Math.min(...P.map(p => p[0]))) : it.t === 'src' ? Math.max(5, it.mode === 'col' ? it.bd / 2 : 5) : it.t === 'split' && it.cube ? it.d / 2 : Diagram.half(it) * Math.abs(Math.cos(turn)) + long * Math.abs(Math.sin(turn)) + Diagram.rim(it);
      if (Math.abs(d[0]) > 0.7 || it.t === 'src') y -= r + 8 * px + (b ? F * 1.15 : 0);
      else {
        x -= r + 10 * px + Math.max(textWidth(a, F), textWidth(b, F)) / 2;
        y += b ? -F * 0.2 : F * 0.35;
      }
      // a mirror or splitter that sends the light up: its name goes to the other side
      if (Math.abs(d[0]) > 0.7 && n?.out.some(q => (q.k === 'r' || P) && q.d[1] < -0.5)) {
        x -= Math.sign(d[0]) * (Math.max(textWidth(a, F), textWidth(b, F)) / 2 + 10 * px) * (it.t === 'mirror' ? -1 : 1);
        y += it.t === 'mirror' ? r * 0.5 : 0;
      }
    }
    const w = Math.max(textWidth(a, F), textWidth(b, F)),
      area = () => [x - w / 2, y - F * 0.85, x + w / 2, y + (b ? F * 1.4 : F * 0.25)];
    if (!it.l && !own)
      for (let i = 0; i < 6; i++) {
        const q = area(),
          o = busy.find(k => k[0] < q[2] && k[2] > q[0] && k[1] < q[3] && k[3] > q[1]);
        if (!o) break;
        y -= q[3] - o[1] + 2 * px; // over the text that is there
      }
    busy.push(area());
    out.push(
      `<g class="lb" data-lb="${it.id}">` +
        (o.live && own && o.sel === it.id ? `<rect x="${f3(x - w / 2 - 4 * px)}" y="${f3(y - F * 1.1)}" width="${f3(w + 8 * px)}" height="${f3(F * 1.6)}" rx="${f3(3 * px)}" fill="${th.sel}" fill-opacity=".16"/>` : '') +
        text(x, y, a, `text-anchor="middle" font-size="${f3(F)}" font-weight="${own ? 400 : 600}" fill="${o.sel === it.id ? th.sel : th.ink}" class="halo"`) +
        (b ? text(x, y + F * 1.15, b, `text-anchor="middle" font-size="${f3(F * 0.92)}" fill="${th.ink2}" class="halo"`) : '') +
        '</g>',
    );
    see(x - w / 2, y - F);
    see(x + w / 2, y + (b ? F * 1.5 : F * 0.4));
  }
  return { svg: out.join(''), box: box[0] > box[2] ? [-200, -120, 200, 120] : box };
}
// a file of its own, at its real size: printed at 100 % it is 1:1
function svgFile(doc, o) {
  const first = drawing(doc, { ...o, px: 0.4, th: LIGHT }).box,
    w0 = Math.max(first[2] - first[0], first[3] - first[1]),
    px = Math.max(0.12, w0 / 1100),
    { svg, box } = drawing(doc, { ...o, px, th: LIGHT, sel: null, live: false }),
    m = 14 * px,
    top = doc.name ? 34 * px : 0,
    [x, y, w, h] = [box[0] - m, box[1] - m - top, box[2] - box[0] + 2 * m, box[3] - box[1] + 2 * m + top];
  return {
    w,
    h,
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" width="${f3(w)}mm" height="${f3(h)}mm" viewBox="${[x, y, w, h].map(f3).join(' ')}" font-family="Barlow, Arial, sans-serif"><rect x="${f3(x)}" y="${f3(y)}" width="${f3(w)}" height="${f3(h)}" fill="#fff"/>` +
      (doc.name ? `<text x="${f3(x + m)}" y="${f3(y + m + 16 * px)}" font-size="${f3(20 * px)}" font-weight="600" fill="${LIGHT.ink}">${esc(doc.name)}</text>` : '') +
      svg.replaceAll('class="halo"', `paint-order="stroke" stroke="#fff" stroke-width="${f3(3 * px)}" stroke-linejoin="round"`) +
      '</svg>',
  };
}
