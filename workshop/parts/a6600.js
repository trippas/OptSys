// Sony a6600: the body alone, as a detector. Not printed.
// z = 0 is the sensor (the mark on the top plate) and light goes along +Z, so the front of the
// camera looks to -Z and its grip is at +X.
// From Sony: 120 x 66.9 x 69.3, 59 from the grip to the back without the monitor, sensor 23.5 x 15.6,
// flange focal distance 18. The rest is measured on photos of the front, top, bottom and back, to
// 1 mm or so: axis 30.5 over the base and 41.5 from the side of the connectors, tripod thread under
// the axis and 4.5 behind the sensor.
const A66 = {
  w: 23.5,
  h: 15.6,
  ffd: 18, // E-mount
  bq: 50, // from the face of a BQ42 plate to the sensor, with the owner's focus adapter: measured
  t2: 55, // flange focal distance of T2: the ring is 55 - 18 = 37 long
  x0: -41.5,
  x1: 78.5,
  y0: -30.5, // base
  y1: 33.5, // top plate; the dials reach 36.4
  front: -9, // face of the body behind the mount
  back: 16,
  grip: -42,
  tripod: [0, -30.5, 4.5],
};
const a66Post = it => !it.par || onTop(it) || !!it.p.post;

// rounded shape through points [x, y, radius]
const a66Shape = pts => {
  const s = new THREE.Shape(),
    n = pts.length;
  pts.forEach(([x, y, r], i) => {
    const [px, py] = pts[(i + n - 1) % n],
      [qx, qy] = pts[(i + 1) % n],
      a = Math.hypot(px - x, py - y),
      b = Math.hypot(qx - x, qy - y);
    s[i ? 'lineTo' : 'moveTo'](x + ((px - x) * r) / a, y + ((py - y) * r) / a);
    s.quadraticCurveTo(x, y, x + ((qx - x) * r) / b, y + ((qy - y) * r) / b);
  });
  s.closePath();
  return s;
};
// solid from z0 to z1 with its edges rounded by b
const a66Solid = (s, z0, z1, b) => {
  const g = new THREE.ExtrudeGeometry(s, {
    depth: z1 - z0 - 2 * b,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelOffset: -b,
    bevelSegments: 4,
    curveSegments: 16,
  });
  g.translate(0, 0, z0 + b);
  return g;
};
const a66Box = (x0, x1, y0, y1, z0, z1, r, b) =>
  a66Solid(
    a66Shape([
      [x0, y0, r],
      [x1, y0, r],
      [x1, y1, r],
      [x0, y1, r],
    ]),
    z0,
    z1,
    b,
  );
// dial or button: on the top plate, or on the back
const a66Dial = (r, h) =>
  latheY([
    [0, 0],
    [r, 0],
    [r, h - 0.5],
    [r - 0.5, h],
    [0, h],
  ]);
const a66Top = (x, z, r, y0, h) => a66Dial(r, h).translate(x, y0, z);
const a66Back = (x, y, r, h) =>
  a66Dial(r, h)
    .rotateX(Math.PI / 2)
    .translate(x, y, A66.back);
// engraved label, `w` x `h` mm: dir -1 looks to the front, 1 to the back, 0 up
const a66Label = (k, w, h, [x, y, z], dir, draw) => ({
  geo: geo('a66' + k, () => {
    const g = new THREE.PlaneGeometry(w, h);
    if (dir < 0) g.rotateY(Math.PI);
    if (!dir) g.rotateX(-Math.PI / 2);
    return g.translate(x, y, z);
  }),
  mat: '#222325',
  tex: {
    k: 'a66' + k,
    w: Math.round(w * 24),
    h: Math.round(h * 24),
    draw: g => {
      g.fillStyle = '#222325';
      g.fillRect(0, 0, w * 24, h * 24);
      g.scale(24, 24);
      g.fillStyle = g.strokeStyle = '#eeeeea';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      draw(g);
    },
  },
});

const a66Body = () => {
  const K = A66,
    out = v3(0, 0, 0),
    hole = new THREE.Path().absarc(0, 0, 25.5, 0, 2 * Math.PI, true),
    P = (k, mat, f, o) => ({ geo: geo('a66' + k, f), mat, ...o });
  return [
    // open behind the mount: light gets to the sensor only through it
    P(
      'body',
      'body',
      () => {
        const s = a66Shape([
          [K.x0, K.y0, 3],
          [K.x1, K.y0, 3],
          [K.x1, K.y1, 3],
          [K.x0, K.y1, 3],
        ]);
        s.holes.push(hole);
        return a66Solid(s, K.front, K.back, 2.5);
      },
      { solid: 1, name: L('Sony a6600 camera', 'Cámara Sony a6600') },
    ),
    P('plug', 'body', () => discZ('a66plug0', 57, K.back - 0.45, 0.5).clone(), { solid: 1 }),
    P(
      'grip',
      'rubber',
      () => {
        const g = a66Solid(
          a66Shape(
            [
              [42, 4, 2.5],
              [40, -9, 2.5],
              [48, -18, 6],
              [51, K.grip, 10],
              [72, K.grip, 10],
              [K.x1 + 0.1, -28, 5],
              [K.x1 + 0.1, 4, 2.5],
            ].map(([x, z, r]) => [x, -z, r]).reverse(),
          ),
          K.y0,
          31,
          2,
        );
        return g.rotateX(-Math.PI / 2);
      },
      { solid: 1 },
    ),
    P(
      'mountb',
      'dark',
      () =>
        latheZ(
          'a66mountb0',
          [
            [23.6, -17.4],
            [29.8, -17.4],
            [30.4, -16.6],
            [30.4, -6],
            [23.6, -6],
            [23.6, -17.4],
          ],
          96,
        ),
      { solid: 1 },
    ),
    P('mount', 'steel', () =>
      latheZ(
        'a66mount0',
        [
          [23.05, -K.ffd],
          [29.4, -K.ffd],
          [29.6, -17.8],
          [29.6, -17],
          [23.05, -17],
          [23.05, -K.ffd],
        ],
        96,
      ),
    ),
    P('dot', '#f4f4f0', () => discZ('a66dot0', 2.2, 0.1, -K.ffd - 0.05).clone().translate(-15.6, 21.4, 0)),
    P('screws', 'steel', () =>
      merge(
        [45, 135, 225, 315].map(a => discZ('a66scr0', 3, 0.15, -K.ffd - 0.08).clone().translate(26.3 * Math.cos(a * D2R), 26.3 * Math.sin(a * D2R), 0)),
      ),
    ),
    P('release', 'dark', () => latheY([[0, 0], [4.6, 0], [4.6, 3.6], [4, 4.2], [0, 4.2]]).rotateX(-Math.PI / 2).translate(29.5, -17, K.front)),
    // dark frame around the sensor
    P('frame', '#101113', () => {
      const s = new THREE.Shape().absarc(0, 0, 25.6, 0, 2 * Math.PI, false),
        w = K.w / 2 + 0.6,
        h = K.h / 2 + 0.6,
        q = new THREE.Path();
      q.moveTo(-w, -h);
      q.lineTo(-w, h);
      q.lineTo(w, h);
      q.lineTo(w, -h);
      q.closePath();
      s.holes.push(q);
      return new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -0.8);
    }),
    P('sensor', '#12403f', () => boxG('a66sens0', K.w, K.h, 0.4, [0, 0, 0.2])),
    // top: hot shoe, shutter button and dials
    P('top', 'dark', () => merge([a66Top(46, 8, 9.6, K.y1 - 0.5, 3.4), a66Top(66, 7.4, 8.4, K.y1 - 0.5, 2.6), a66Top(54.5, -24, 8.6, 30.5, 3), a66Top(51, -4, 3.3, K.y1 - 0.2, 0.9), a66Top(63, -4, 3.3, K.y1 - 0.2, 0.9)])),
    P('shutter', 'blackox', () => a66Top(54.5, -24, 6, 33.5, 2.4)),
    P('shoe', 'blackox', () =>
      merge([boxG('a66sh1', 20, 0.8, 19, [0, 33.9, 4.5]), boxG('a66sh2', 3.4, 2.4, 19, [-8.6, 34.9, 4.5]), boxG('a66sh3', 3.4, 2.4, 19, [8.6, 34.9, 4.5])]),
    ),
    // back: eyepiece, monitor, wheel and buttons
    P('eye', 'rubber', () => a66Box(-40, -14.5, 16.7, 33.3, K.back - 3, 27.3, 3, 1), { solid: 1 }),
    P('eyeg', 'mirror', () => boxG('a66eg', 12, 8.5, 0.2, [-29, 25, 27.35]), { tint: '#1f4a3c' }),
    P('monitor', 'body', () => a66Box(K.x0, 43.5, K.y0 + 0.3, 15.6, K.back - 1, 23.4, 2, 0.8), { solid: 1 }),
    P('lcd', '#07080a', () => boxG('a66lcd', 74, 42, 0.2, [1, -7.2, 23.4])),
    P('wheel', 'blackox', () => merge([a66Back(57.7, -8.6, 8.7, 2.2), a66Back(50, 21, 3.8, 2)])),
    P('buttons', 'dark', () => merge([a66Back(50.5, 7, 3, 1), a66Back(50.4, -24, 3.2, 1), a66Back(62.3, -24, 3.2, 1), a66Back(31.7, 22.3, 3, 1), a66Back(19, 22.3, 3, 1)])),
    a66Label('sony', 22, 5, [28.3, 29, K.front - 0.03], -1, g => {
      g.font = 'bold 4.6px Georgia, "Times New Roman", serif';
      g.fillText('SONY', 11, 2.7, 20);
    }),
    a66Label('alpha', 7, 6, [-31.5, 28.4, K.front - 0.03], -1, g => {
      g.font = 'italic 7.5px Georgia, "Times New Roman", serif';
      g.fillText('α', 3.5, 2.7);
    }),
    a66Label('name', 26, 12, [-25.5, K.y1 + 0.03, 4.8], 0, g => {
      g.font = `bold 3.4px ${ENGRAVE}`;
      g.fillText('α6600', 8, 8);
      // the mark of the sensor plane, at z = 0
      const y = 6 - 4.8;
      g.lineWidth = 0.35;
      g.beginPath();
      g.arc(23, y, 0.95, 0, 2 * Math.PI);
      g.moveTo(20.8, y);
      g.lineTo(25.2, y);
      g.stroke();
    }),
  ].map(p => ({ ...p, out }));
};

part('a6600', {
  n: L('Sony a6600 camera', 'Cámara Sony a6600'),
  fam: 'optics',
  ord: 6.5,
  kw: 'sony alpha ilce-6600 apsc aps-c e-mount t2 sensor detector camera camara mirrorless',
  P: [{ ...PF.post, if: (p, it) => it.sk === 'seat' }],
  d: { post: false },
  at: () => ['t2', 'bq42', 'ptop'],
  root: 'head',
  look: [-0.55, 0.45, -1],
  off: (it, sk) => (sk.kind === 't2' ? T(0, 0, A66.t2) : sk.kind === 'bq42' ? T(0, 0, A66.bq) : new M4()),
  post: it => (a66Post(it) ? A66.tripod : null),
  extra: it => {
    const [x, y, z] = A66.tripod,
      o = a66Body();
    if (a66Post(it))
      o.push({
        geo: geo('a66stud', () => shaft(6.35, 11.5, -6.5)),
        mat: 'steel_r',
        m: T(x, y, z),
        hw: 1,
        name: L('1/4"-20 × 12 set screw, camera to post', 'Prisionero 1/4"-20 × 12, de la cámara al post'),
        out: v3(0, -22, 0),
      });
    if (sockOf(it)?.kind === 't2')
      o.push({
        geo: latheZ(
          'a66t2',
          [
            [21.2, -A66.t2],
            [23.6, -A66.t2],
            [24, -A66.t2 + 0.4],
            [24, -36],
            [30, -28],
            [30, -A66.ffd - 0.02],
            [21.2, -A66.ffd - 0.02],
            [21.2, -A66.t2],
          ],
          72,
        ),
        mat: 'blackox',
        solid: 1,
        name: L('T2 ring for Sony E, 37 mm', 'Aro T2 para Sony E, 37 mm'),
        out: v3(0, 0, -24),
      });
    if (sockOf(it)?.kind === 'bq42') // its shape is not measured: the first 6 mm are as wide as the end of the spectrometer case lets them
      o.push({
        geo: latheZ('a66bq', [[21.2, 0.3 - A66.bq], [26.4, 0.3 - A66.bq], [26.4, -A66.bq + 6], [30, -A66.bq + 12], [30, -A66.ffd - 0.02], [21.2, -A66.ffd - 0.02], [21.2, 0.3 - A66.bq]], 72),
        mat: 'blackox',
        solid: 1,
        name: L('Focus adapter, BQ42 to Sony E', 'Adaptador con enfoque, de BQ42 a Sony E'),
        out: v3(0, 0, -24),
      });
    return o;
  },
  opt: () => [{ kind: 'screen', z: 0, hw: A66.w / 2, hh: A66.h / 2 }],
  screen: 1,
});
