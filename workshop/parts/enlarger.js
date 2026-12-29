// Real enlarger optics: EL-Nikkor lenses and the big condensers. None is printed.

// ---- EL-Nikkor, N series ---------------------------------------------------
// Their numbers are in diagram/src/lenses.js, shared with the diagram.
const NIKKOR = REAL.nikkor;
const BLACK = '#232427',
  WIN = 24, // half angle of the window over the aperture numbers, in degrees
  RSKIRT = 23,
  stopOf = it => it.p['N' + it.p.m],
  dec = n => L(String(n), String(n).replace('.', ','));

// Closed surface around Z from its bands
const barrel = () =>
  geo('nikkor', () => {
    const n = 720,
      pos = [],
      nor = [],
      idx = [],
      r = (b, k, i) => {
        const t = (i * 360) / n,
          off = Math.abs(t - 90); // the window looks up
        if (b[5] && off <= WIN) return RSKIRT;
        let R = b[2] + (b[3] - b[2]) * k;
        if (b[4] && (b[4] === 2 || off > WIN + 4)) {
          const c = Math.abs((((t % 9) + 9) % 9) - 4.5) / 3; // 40 flutes
          if (c < 1) R -= 0.85 * Math.sqrt(1 - c * c);
        }
        return R;
      },
      put = (R, i, z, a, b, c) => {
        const t = (i * 2 * Math.PI) / n;
        pos.push(R * Math.cos(t), R * Math.sin(t), z);
        nor.push(a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t), c);
      },
      strip = (f, g) => {
        const k = pos.length / 3;
        for (let i = 0; i <= n; i++) {
          f(i);
          g(i);
        }
        for (let i = 0; i < n; i++) {
          const q = k + i * 2;
          idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
        }
      };
    const B = NIKKOR[50].black; // [z0, z1, r0, r1, fluted, window]
    B.forEach((b, j) => {
      const side = k => i => {
        const R = r(b, k, i),
          s = (r(b, k, i + 1) - r(b, k, i - 1)) / ((4 * Math.PI) / n) / R,
          c = -(b[3] - b[2]) / (b[1] - b[0]),
          l = Math.hypot(1, s, c);
        put(R, i, b[k], 1 / l, -s / l, c / l);
      };
      strip(side(0), side(1));
      const q = B[j + 1];
      if (q)
        strip(
          i => put(r(b, 1, i), i, b[1], 0, 0, Math.sign(r(b, 1, i) - r(q, 0, i)) || 1),
          i => put(r(q, 0, i), i, b[1], 0, 0, Math.sign(r(b, 1, i) - r(q, 0, i)) || 1),
        );
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  });
// thread, rear tube, bore, ridged cone and front lip
const core = m => {
  const { front, rear, tail } = NIKKOR[m],
    zf = front[0] - front[2],
    zr = rear[0] + rear[2],
    p = [
      [tail[0] - 0.9, tail[1]],
      [tail[0], tail[1]],
      [tail[0], -5.7],
      [18.9, -5.7],
      [18.9, -4.6],
    ];
  if (tail[0] > 18) p.splice(2, 3, [tail[0], -4.9], [18.9, -4.6]);
  for (let z = -4.4; z < -0.5; z += 0.977) p.push([19.5, z], [18.9, z + 0.49]); // 26 TPI
  p.push([18.9, 0], [21, 0], [21, 27], [20.3, 27], [20.3, 24], [16.4, 24]);
  const n = 9,
    dr = (16.4 - front[1] - 0.2) / n,
    dz = (24 - zf) / n;
  for (let i = 1; i <= n; i++) p.push([16.4 - dr * (i - 1), 24 - dz * i], [16.4 - dr * i, 24 - dz * i]);
  p.push([front[1], zf], [front[1], zf - 3], [rear[1], zr + 2], [rear[1], zr], [tail[0] - 0.9, tail[1]]);
  return latheZ('nikcore' + m, p, 96);
};
// the eight blades, closed to the chosen stop
const blades = (m, N) => {
  const k = NIKKOR[m];
  return irisBlades(
    `nikiris${m},${N}`,
    k.iris,
    Math.min(k.front[1], k.rear[1]) + 0.1,
    irisOf(k, N),
    8,
  );
};
// engraved ring around the front glass
const nameRing = m => ({
  geo: geo('nikname', () => new THREE.RingGeometry(16.4, 20.3, 96).translate(0, 0, 24.02)),
  mat: BLACK,
  tex: {
    k: 'nikname' + m,
    w: 1024,
    h: 1024,
    draw: g => {
      const u = 512 / 20.3; // pixels per mm; the uv of a ring cover its outer square
      g.fillStyle = BLACK;
      g.fillRect(0, 0, 1024, 1024);
      g.fillStyle = '#f2f2ee';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const arc = (t, a, h, gap = 0.45, bold = '') => {
        g.font = `${bold} ${h * u * 1.35}px ${ENGRAVE}`;
        const w = [...t].map(c => g.measureText(c).width / u + gap),
          R = 18.35;
        let x = -w.reduce((p, q) => p + q, 0) / 2;
        [...t].forEach((c, i) => {
          g.save();
          g.translate(512, 512);
          g.rotate((a * Math.PI) / 180 + (x + w[i] / 2) / R);
          g.fillText(c, 0, -R * u);
          g.restore();
          x += w[i];
        });
      };
      arc('EL-NIKKOR', -76, 1.9);
      arc(m + 'mm', -27, 1.9);
      arc('1:' + NIKKOR[m].stops[0], 8, 1.9);
      arc('MADE IN JAPAN', 74, 1.9);
      arc('Nikon', 180, 2.1, 0.5, 'bold');
    },
  },
});
// aperture numbers in the window; as on the lens, they read with the front down
const numbers = (m, N) => ({
  geo: geo('niknum', () => {
    const n = 24,
      a = (WIN * Math.PI) / 180,
      pos = [],
      nor = [],
      uv = [],
      idx = [];
    for (let i = 0; i <= n; i++) {
      const t = -a + (2 * a * i) / n,
        s = Math.sin(t),
        c = Math.cos(t);
      for (const k of [0, 1]) {
        pos.push((RSKIRT + 0.04) * s, (RSKIRT + 0.04) * c, k ? 11.35 : 15.8);
        nor.push(s, c, 0);
        uv.push(i / n, k);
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
  mat: BLACK,
  tex: {
    k: `niknum${m},${N}`,
    w: 768,
    h: 176,
    draw: g => {
      const S = NIKKOR[m].stops,
        i = S.indexOf(N),
        step = (768 * 17.5) / (2 * WIN);
      g.fillStyle = '#17181a';
      g.fillRect(0, 0, 768, 176);
      g.fillStyle = '#f2f2ee';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `bold 104px ${ENGRAVE}`;
      for (const j of [-1, 0, 1]) {
        if (S[i + j]) g.fillText(S[i + j], 384 + j * step, 92);
        if (j < 1 && S[i + j] && S[i + j + 1]) {
          g.beginPath();
          g.arc(384 + (j + 0.5) * step, 92, 9, 0, 7);
          g.fill();
        }
      }
    },
  },
});

part('nikkor', {
  n: L('EL-Nikkor lens', 'Lente EL-Nikkor'),
  fam: 'optics',
  ord: 3,
  kw: 'nikon ampliadora enlarger objetivo l39 m39',
  v: {
    m: [
      ['50', '50 mm f/2.8N'],
      ['75', '75 mm f/4N'],
      ['105', '105 mm f/5.6N'],
    ],
  },
  // one aperture per lens: their scales are different
  P: Object.entries(NIKKOR).map(([m, k]) => ({
    k: 'N' + m,
    n: L('Aperture', 'Diafragma'),
    o: k.stops.map(n => [n, 'f/' + dec(n)]),
    num: 1,
    if: p => p.m === m,
  })),
  d: { m: '50', N50: 2.8, N75: 4, N105: 5.6 },
  at: () => ['l39', 'm39'],
  len: 27,
  extra: it => {
    const m = it.p.m,
      N = stopOf(it),
      k = NIKKOR[m];
    return [
      { geo: barrel(), mat: BLACK, name: `EL-Nikkor ${m} mm f/${dec(k.stops[0])}N, L39` },
      { geo: core(m), mat: '#1b1c1e' },
      nameRing(m),
      numbers(m, N),
      { geo: boxG('nikidx', 0.7, 0.3, 4.4, [0, 25.3, 8.7]), mat: 'white' },
      { geo: blades(m, N), mat: '#3a3b3e' },
      { geo: glassCap('nikgf' + m, k.front, 1), mat: 'glass', tint: k.coat },
      { geo: glassCap('nikgr' + m, k.rear, -1), mat: 'glass', tint: k.coat },
    ];
  },
  opt: it => {
    const k = NIKKOR[it.p.m],
      q = k.stops[0] / stopOf(it),
      z = k.iris,
      pupil = ([p, d]) => [p - z, (d / 2) * q];
    return [
      {
        kind: 'thin',
        z,
        R: 25,
        f: k.f,
        lens: k,
        N: stopOf(it),
        // light coming in through the front, and through the thread
        pp: { front: [k.H - z, k.H1 - z, ...pupil(k.E)], back: [k.H1 - z, k.H - z, ...pupil(k.E1)] },
      },
    ];
  },
});

// ---- condensers --------------------------------------------------------------
// Plano-convex lenses, in pairs with the curved faces towards each other.
//   165: 6 1/2" and f = 9", the pair of a US Army 4x5 enlarger (SS0522); Omega D is 6 1/2" too
//   114: 4 1/2" and f = 6 1/2", for 6x9
const COND = { 165: { D: 165.1, f: 228.6 }, 114: { D: 114.3, f: 165.1 } };
const condOf = it => {
  const { D, f } = COND[it.p.m] || it.p,
    S = lensSpec({ shape: 'pc', f, ed: 5 }, D),
    t = S.ed + S.s2, // centre thickness
    pair = it.p.set === '2',
    z = pair ? t + 2 : t / 2; // from the middle to the flat face; 4 mm between the curves
  return {
    D,
    f,
    S,
    z,
    X: Math.ceil((D / 2 + 17) / 25) * 25, // posts on the holes of the bench
    lenses: pair ? [T(0, 0, -z), mul(T(0, 0, z), RY(Math.PI))] : [T(0, 0, -z)],
  };
};
part('cond', {
  n: L('Enlarger condenser', 'Condensador de ampliadora'),
  fam: 'optics',
  ord: 4,
  kw: 'condensadora condenser omega durst beseler ampliadora enlarger',
  v: {
    m: [
      ['165', L('Ø165, 4×5"', 'Ø165, 4×5"')],
      ['114', L('Ø114, 6×9', 'Ø114, 6×9')],
      ['own', L('Own size', 'Medida propia')],
    ],
  },
  P: [
    {
      k: 'set',
      n: L('Lenses', 'Lentes'),
      o: [
        ['2', L('Pair', 'Par')],
        ['1', L('One', 'Una')],
      ],
    },
    { k: 'D', n: L('Diameter', 'Diámetro'), u: 'mm', r: [50, 200, 0.5], if: p => p.m === 'own' },
    { k: 'f', n: L('Focal of each', 'Focal de cada una'), u: 'mm', r: [50, 600, 1], if: p => p.m === 'own' },
  ],
  d: { m: '165', set: '2', D: 150, f: 200 },
  at: () => [],
  root: 'beam',
  spec: it => condOf(it).S,
  extra: it => {
    const { D, f, S, z, X, lenses } = condOf(it),
      R = D / 2,
      H = it.y || 110,
      up = 14,
      k = `cond${D},`,
      len = lenses.length > 1 ? 2 * z + 6 : 20,
      x0 = R + 3,
      x1 = X + 9;
    const ring = latheZ(
      k + 'ring',
      [
        [R - 2.5, -3],
        [R + 7.5, -3],
        [R + 8, -2.5],
        [R + 8, S.ed + 2.5],
        [R + 7.5, S.ed + 3],
        [R - 1, S.ed + 3],
        [R - 1, S.ed + 0.5],
        [R + 0.1, S.ed],
        [R + 0.1, 0],
        [R - 2.5, 0],
        [R - 2.5, -3],
      ],
      96,
    );
    const o = lenses.flatMap((m, i) => [
      {
        geo: lensGeo(S),
        mat: 'glass',
        m,
        name: L(`Plano-convex condenser Ø${fmt(D)}, f ${fmt(f)}`, `Condensador plano-convexo Ø${fmt(D)}, f ${fmt(f)}`),
      },
      { geo: ring, mat: 'dark', m, name: i ? null : L('Condenser frame (generic)', 'Marco del condensador (genérico)') },
    ]);
    for (const s of [-1, 1])
      o.push(
        { geo: boxG(`${k}${len},${s}`, x1 - x0, 18, len, [(s * (x0 + x1)) / 2, 0, 0]), mat: 'dark' },
        { geo: geo('condpost', () => cyl(5, 1, 0, 32)), mat: 'steel', m: mul(T(s * X, -H, 0), new M4().makeScale(1, H + up, 1)) },
      );
    if (lenses.length > 1)
      for (const a of [45, 135, 225, 315])
        o.push({
          geo: discZ(`${k}bar${len}`, 6, 2 * (z - S.ed), -(z - S.ed)),
          mat: 'steel',
          m: T((R + 4.2) * Math.cos(a * D2R), (R + 4.2) * Math.sin(a * D2R), 0),
        });
    return o;
  },
  bom: it => [[`Post Ø10 × ${fmt((it.y || 110) + 14)}`, 2]],
  opt: it => {
    const { D, S, z, lenses } = condOf(it),
      frame = z => ({ kind: 'stop', z, r: D / 2 - 2.5, R: D / 2 + 8 });
    return [
      ...lenses.map(m => ({ kind: 'thick', L: S, r: D / 2 - 1, m })),
      frame(-z - 3),
      ...(lenses.length > 1 ? [frame(z + 3)] : []),
    ];
  },
});
