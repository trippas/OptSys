// Real enlarger lenses: their optics and the profile of their barrels. The diagram and the parts of
// the workshop (parts/enlarger.js, parts/enlarger_metal.js) share them. Sources: workshop/README.md.
//
// z = 0 is the flange, +Z the front.
//   H, H1: front and rear principal points; E, E1: entrance and exit pupils, [z, Ø wide open]
//   front, rear: [z of the vertex, radius, sagitta] of the glass
//   rim: [z, radius] of the front edge, fi: inner radius at it; thr: length of the L39 thread
//   tail: [radius, z] of the rear end; waist: [radius, z] where the body is narrower behind z
//   rings: black and chrome rings of the barrel (rings() in src/shapes.js)
//   scale: [z0, z1, r] of the aperture numbers, dot: [z, r] of their index
//   t: name on the lens, without its brand; stops: its apertures

// The EL-Nikkor have their glass, and the numbers above come from it (solveLens): their formulas are
// a reconstruction, see "Formulas" in diagram/README.md. In them:
//   D: Ø of the entrance pupil wide open; clear: radius that the front and the rear mount leave free
//   z: vertex of the front surface; stop: from it to the iris
//   glass: surfaces from the front to the rear, [radius (+ with its centre to the rear), distance to
//     the next, glass after it, radius of its edge]
// Glasses: Sellmeier coefficients of Schott, B1 B2 B3 C1 C2 C3 (µm²)
const GLASS = {
  BAF10: [1.5851495, 0.143559385, 1.08521269, 0.009266813, 0.04244898, 105.613573],
  BK7: [1.03961212, 0.231792344, 1.01046945, 0.006000699, 0.020017914, 103.560653],
  F2: [1.34533359, 0.209073176, 0.937357162, 0.00997743871, 0.0470450767, 111.886764],
  F5: [1.3104463, 0.19603426, 0.96612977, 0.00958633, 0.045762763, 115.011883],
  FK5: [0.844309338, 0.344147824, 0.910790213, 0.00475112, 0.014981485, 97.8600293],
  K10: [1.15687082, 0.064262544, 0.872376139, 0.008094243, 0.038605128, 104.74773],
  KF9: [1.19286778, 0.089334657, 0.920819805, 0.008391547, 0.040401079, 112.572446],
  LAF2: [1.80984227, 0.15729555, 1.0930037, 0.010171162, 0.044243177, 100.687748],
  LAF7: [1.74028764, 0.226710554, 1.32525548, 0.010792558, 0.053862664, 106.268665],
  LAK12: [1.17365704, 0.588992398, 0.978014394, 0.005770318, 0.020040168, 95.4873482],
  LAK21: [1.22718116, 0.420783743, 1.01284843, 0.006020757, 0.019686289, 88.4370099],
  LAK22: [1.14229781, 0.535138441, 1.04088385, 0.005857786, 0.019854615, 100.834017],
  LAK7: [1.23679889, 0.445051837, 1.01745888, 0.006101055, 0.020138833, 90.638038],
  LAK8: [1.33183167, 0.546623206, 1.19084015, 0.006200239, 0.021646544, 82.5827736],
  LF5: [1.28035628, 0.163505973, 0.893930112, 0.009298544, 0.044913577, 110.493685],
  LLF1: [1.21640125, 0.13366454, 0.883399468, 0.008578072, 0.0420143, 107.59306],
  PMMA: [1.1819, 0, 0, 0.011313, 0.02, 100], // acrylic, not from Schott: Sultanova 2009, by refractiveindex.info
  PSK3: [0.88727211, 0.489592425, 1.04865296, 0.004698241, 0.016181846, 104.374975],
  SF1: [1.60865158, 0.237725916, 1.51530653, 0.011965488, 0.059058972, 135.521676],
  SF10: [1.61625977, 0.259229334, 1.07762317, 0.0127534559, 0.0581983954, 116.60768],
  SF5: [1.46141885, 0.247713019, 0.949995832, 0.0111826126, 0.0508594669, 112.041888],
  SF4: [1.67780282, 0.282849893, 1.63539276, 0.012679345, 0.060203842, 145.760496],
  SF8: [1.55075812, 0.209816918, 1.46205491, 0.011433834, 0.058272565, 133.24165],
  SK11: [1.17963631, 0.229817295, 0.935789652, 0.006802821, 0.02197372, 101.513232],
  SK14: [0.936155374, 0.594052018, 1.04374583, 0.004617165, 0.016885927, 103.736265],
  SK16: [1.34317774, 0.241144399, 0.994317969, 0.007046873, 0.0229005, 92.7508526],
  SK2: [1.28189012, 0.257738258, 0.96818604, 0.007271916, 0.024282353, 110.377773],
  SK4: [1.32993741, 0.228542996, 0.988465211, 0.007168741, 0.024645589, 100.886364],
  SK5: [0.991463823, 0.495982121, 0.987393925, 0.005227305, 0.017273365, 98.3594579],
  SSK8: [1.44857867, 0.117965926, 1.06937528, 0.008693101, 0.042156659, 111.300666],
};

// The three EL-Nikkor of the N series share the barrel: Ø51, 27 mm. Its rings have two columns
// more: fluted, and the window over the aperture numbers.
const N_BARREL = {
  rim: [27, 21],
  fi: 20.3,
  thr: 4.6,
  black: [
    [0, 0.5, 21, 21],
    [0.5, 4.9, 24.9, 25.1],
    [4.9, 5.5, 25.1, 25.5],
    [5.5, 6.4, 25.5, 25.45],
    [6.4, 11.3, 25.45, 25.2, 1],
    [11.3, 15.1, 25.2, 25, 1, 1],
    [15.1, 15.8, 25, 24.5, 1, 1],
    [15.8, 16.8, 22.6, 22.6],
    [16.8, 18.3, 24, 24],
    [18.3, 19.2, 24, 24.8],
    [19.2, 19.8, 24.8, 24.8],
    [19.8, 25, 24.8, 24.6, 2],
    [25, 26.3, 24.6, 22.8, 2],
    [26.3, 27, 21, 21],
  ],
};
// Rodagon 135 mm f/5.6. Rodenstock's table: flange focal distance 128, length 45.5, Ø50,
//   14.5 behind the flange. HH' = -2.45 from a list of scan lenses. Pupils taken at the
//   principal points (symmetrical lens). Rings and glass measured on photos.
// Comparon 150 mm f/5.6. Schneider's leaflet of 1983: f 150.1, HH' 0.9, back focus 131.3,
//   flange focal distance 143.1, length 35.5 (12.7 behind the flange), Ø52, thread
//   M32.5x0.5: here with a ring to L39, its flange 3 mm in front (generic).
//   Pupils estimated from the place of the iris in the section of the leaflet.
// Ysaron 210 mm f/4.5. Only length 77 and Ø79 (measured by a shop); rings measured on its
//   photos. Principal points and pupils estimated by scaling other 4-element lenses.
const RODAGON = {
  f: 135,
  stops: [5.6, 8, 11, 16, 22, 32],
  H: 4.55,
  H1: 7,
  E: [4.55, 24.1],
  E1: [7, 24.1],
  iris: 5.8,
  front: [21, 13.5, 3.5],
  rear: [-13, 13.5, 3],
  rim: [31, 22],
  fi: 20.2,
  thr: 5,
  tail: [18.2, -14.5],
  coat: '#6b4226',
};

// REAL[part of the workshop][its variant `m`]
const REAL = {
  // From Nikon's drawings (redbook-jp.com).
  nikkor: {
    50: {
      t: '50 mm f/2.8N',
      f: 52,
      stops: [2.8, 4, 5.6, 8, 11, 16],
      D: 18.6,
      clear: [14.6, 12.8],
      z: 24.1,
      stop: 18.56,
      glass: [
        [23.3, 4.841, 'LAK7', 15.2],
        [58.099, 0.32, '', 15.2],
        [16.64, 4.851, 'SK14', 12.2],
        [55.749, 0.93, 'LF5', 12.2],
        [11.19, 14.793, '', 8.4],
        [-12.04, 1.17, 'SF1', 7.7],
        [-177.997, 4.801, 'LAK8', 11],
        [-16.8, 0.33, '', 11],
        [-248.995, 3.661, 'LAF7', 13.1],
        [-30.279, 0, '', 13.1],
      ],
      ...N_BARREL,
      tail: [14.75, -12],
      coat: '#3d2a70',
    },
    75: {
      t: '75 mm f/4N',
      f: 74.9,
      stops: [4, 5.6, 8, 11, 16, 22],
      D: 18.9,
      clear: [9.7, 8.6],
      z: 18.1,
      stop: 12.52,
      glass: [
        [22.324, 6.558, 'LAK8', 10.1],
        [494.957, 2.329, '', 10.1],
        [-61.697, 0.96, 'F5', 10.1],
        [18.617, 4.889, '', 7.3],
        [-248.927, 1.43, 'LF5', 8.6],
        [19.576, 5.719, 'BAF10', 8.6],
        [-37.744, 0, '', 8.6],
      ],
      ...N_BARREL,
      tail: [18.2, -6],
      coat: '#5a3d20',
    },
    105: {
      t: '105 mm f/5.6N',
      f: 105.5,
      stops: [5.6, 8, 11, 16, 22, 32],
      D: 18.7,
      clear: [12.6, 12.6],
      z: 22,
      stop: 16.05,
      glass: [
        [21.537, 6.829, 'SK11', 12.9],
        [-120.135, 2.182, 'KF9', 12.9],
        [16.355, 2.283, '', 8.9],
        [24.128, 2.323, 'FK5', 8.4],
        [39.322, 5.626, '', 7.6],
        [-45.133, 3.164, 'LAK8', 7.6],
        [-30.158, 2.212, '', 8.2],
        [-19.035, 3.184, 'LF5', 9.1],
        [101.13, 6.536, 'SSK8', 12.9],
        [-25.797, 0, '', 12.9],
      ],
      ...N_BARREL,
      tail: [14.75, -13],
      coat: '#30295f',
    },
  },
  // From Nikon's leaflet 8230-01 (EL-Nikkor Lenses): every optical number is dimensioned
  // there; heights and diameters of the rings without a dimension are measured on it.
  // Its places of the entrance pupil of the 50 mm f/2.8 and the 63 mm, and of the exit pupil of the
  // 50 mm f/4, are wrong (pupils are at x x' = f^2 from the focal points): they come from the glass.
  nikold: {
    50: {
      t: '50 mm f/2.8',
      f: 52.1,
      stops: [2.8, 4, 5.6, 8, 11, 16],
      D: 18.5,
      clear: [13.5, 10],
      z: 23.3,
      stop: 16.44,
      glass: [
        [29.141, 3.744, 'FK5', 13.5],
        [130.163, 0.591, '', 13.5],
        [17.344, 6.13, 'LAK22', 10.6],
        [-566.737, 1.892, 'F5', 10.6],
        [11.487, 6.43, '', 5.3],
        [-27.222, 5.087, 'LAK8', 6.7],
        [-16.205, 1.421, '', 7.1],
        [-10.997, 2.353, 'LLF1', 6.4],
        [59.573, 6.271, 'LAK21', 10],
        [-16.415, 0, '', 9.9],
      ],
      rim: [27.7, 21],
      fi: 20,
      thr: 4.8,
      tail: [17, -11.8],
      black: [
        [22.2, 26.6, 23.25, 23.25, 'grip'],
        [15.5, 22.1, 22, 22],
        [12.1, 15.5, 23.3, 22.4],
        [6.5, 11.4, 23.75, 23.75, 'knurl'],
        [5.4, 6.5, 22.6, 22.6],
        [0, 5.4, 22.8, 23.1],
      ],
      scale: [16.4, 21.2, 22],
      dot: [13.8, 22.8],
    },
    50.4: {
      t: '50 mm f/4',
      f: 51.6,
      stops: [4, 5.6, 8, 11, 16],
      D: 12.9,
      clear: [7, 6.2],
      z: 14.6,
      stop: 9.08,
      glass: [
        [15.101, 3.822, 'SK16', 6.9],
        [-949.538, 2.241, '', 7.4],
        [-35.741, 0.92, 'LF5', 6.6],
        [13.361, 3.291, '', 5.6],
        [492.219, 0.81, 'SSK8', 6.5],
        [11.801, 5.202, 'LAK12', 6.4],
        [-27.431, 0, '', 6.4],
      ],
      rim: [23.5, 18],
      fi: 17,
      thr: 3.6,
      tail: [18.8, -4.5],
      black: [
        [20, 21.4, 21.3, 18.6],
        [14.6, 19.9, 22.25, 22.25, 'grip'],
        [7.6, 14.4, 21, 21],
        [5, 7.5, 21, 21],
        [1.2, 4.6, 21.5, 21.5, 'knurl'],
        [0, 1.2, 20.7, 20.9],
      ],
      scale: [8.6, 13.4, 21],
      dot: [6.2, 21],
    },
    63: {
      t: '63 mm f/3.5',
      f: 63,
      stops: [3.5, 4, 5.6, 8, 11, 16],
      D: 18.1,
      clear: [15.6, 12.6],
      z: 25.7,
      stop: 20.24,
      glass: [
        [35.692, 4.781, 'BK7', 16],
        [163.059, 0.49, '', 16],
        [21.718, 7.431, 'LAF7', 13.1],
        [-840.105, 2.48, 'SF4', 13.1],
        [14.535, 8.182, '', 7.9],
        [-39.024, 5.191, 'LAK7', 7.9],
        [-19.147, 1.38, '', 8.4],
        [-13.095, 3.48, 'KF9', 7.9],
        [70.046, 6.442, 'SK16', 12.9],
        [-19.617, 0, '', 12.7],
      ],
      rim: [28.6, 21],
      fi: 20,
      thr: 5.7,
      tail: [17, -14.9],
      black: [
        [22, 26.6, 23.25, 23.25, 'grip'],
        [15.6, 21.8, 22.2, 22.2],
        [12.2, 15.6, 23.4, 22.6],
        [6.1, 11.5, 23.75, 23.75, 'knurl'],
        [5, 6.1, 22.7, 22.7],
        [0, 5, 22.9, 23.2],
      ],
      scale: [16.4, 21, 22.2],
      dot: [13.9, 22.9],
    },
    75: {
      t: '75 mm f/4',
      f: 75,
      stops: [4, 5.6, 8, 11, 16, 22, 32, 45],
      D: 18.8,
      clear: [9.75, 8.75],
      z: 21.8,
      stop: 11.89,
      glass: [
        [21.737, 6.092, 'LAF2', 10.3],
        [298.54, 2.547, '', 10.3],
        [-70.165, 1.208, 'SF8', 9.6],
        [18.237, 4.344, '', 8],
        [-243.652, 1.648, 'SK4', 9.2],
        [17.977, 6.99, 'LAK8', 9.2],
        [-36.342, 0, '', 9.2],
      ],
      rim: [28, 18],
      fi: 17,
      thr: 3.2,
      tail: [18.8, -4],
      black: [
        [24.5, 25.9, 21.3, 18.5],
        [19.3, 24.4, 22.25, 22.25, 'grip'],
        [11.8, 19, 21.1, 21.1],
        [9.2, 11.8, 21.1, 21.1],
        [2.2, 8.5, 21.5, 21.5, 'knurl'],
        [0, 2.2, 21, 21.2],
      ],
      scale: [13, 17.8, 21.1],
      dot: [10.5, 21.1],
    },
    80: {
      t: '80 mm f/5.6',
      f: 80,
      stops: [5.6, 8, 11, 16, 22, 32, 45],
      D: 14.3,
      clear: [9.5, 9.9],
      z: 22.7,
      stop: 12.21,
      glass: [
        [17.414, 5.007, 'SK5', 9.8],
        [-73.529, 1.562, 'KF9', 9.8],
        [12.842, 1.441, '', 6.4],
        [18.466, 1.928, 'FK5', 6.5],
        [30.831, 3.957, '', 5.5],
        [-28.066, 2.983, 'LAK8', 5.5],
        [-19.847, 1.318, '', 6.6],
        [-14.874, 3.015, 'KF9', 6.2],
        [56.622, 4.81, 'PSK3', 10.6],
        [-21.363, 0, '', 10.6],
      ],
      rim: [29, 18],
      fi: 17,
      thr: 3.9,
      tail: [15.7, -5.5],
      black: [
        [25.3, 26.5, 21.5, 19],
        [22.7, 25.3, 22.25, 22.25, 'grip'],
        [20.2, 22.6, 21.2, 21.2],
        [13, 20.1, 21.3, 21.3],
      ],
      chrome: [
        [10.1, 13, 21.3, 21.3],
        [6.7, 9.5, 21.8, 21.8, 'knurl'],
        [4, 6.5, 22, 21.7],
        [0.8, 3.6, 22, 22],
        [0, 0.8, 21.4, 22],
      ],
      scale: [14, 18.8, 21.3],
      dot: [11.5, 21.3],
    },
    105: {
      t: '105 mm f/5.6',
      f: 105,
      stops: [5.6, 8, 11, 16, 22, 32, 45],
      D: 18.8,
      clear: [12.5, 13],
      z: 31.6,
      stop: 15.91,
      glass: [
        [22.543, 6.59, 'SK5', 12.8],
        [-143.054, 2.27, 'KF9', 12.8],
        [17.344, 2.179, '', 7.8],
        [27.961, 2.62, 'SK5', 8.2],
        [40.248, 4.6, '', 7.6],
        [-43.066, 3.65, 'K10', 7.9],
        [-25.782, 1.969, '', 8.2],
        [-18.204, 4.121, 'LLF1', 7.7],
        [109.964, 6.051, 'SK2', 13.1],
        [-26.291, 0, '', 13.1],
      ],
      rim: [35.5, 18],
      fi: 17,
      thr: 3.9,
      tail: [15.7, -3.2],
      black: [
        [30.6, 33, 22.4, 19.5],
        [27, 30.6, 22.4, 22.4],
        [25, 26.5, 24, 22.4],
        [19, 24.8, 24, 24, 'grip'],
        [13.9, 18.4, 22.6, 22.6],
      ],
      chrome: [
        [11.6, 13.9, 22.6, 22.6],
        [8, 11.3, 23, 23, 'knurl'],
        [4.6, 7.5, 23.1, 22.8],
        [0.8, 4.2, 23.1, 23.1],
        [0, 0.8, 22.4, 23.1],
      ],
      scale: [14.2, 18.2, 22.6],
      dot: [12.7, 22.6],
    },
    135: {
      t: '135 mm f/5.6',
      f: 135,
      stops: [5.6, 8, 11, 16, 22, 32, 45],
      D: 24.1,
      clear: [16.5, 17],
      z: 33.4,
      stop: 20.15,
      glass: [
        [28.242, 8.383, 'SK11', 17],
        [-97.061, 2.64, 'KF9', 17],
        [21.569, 2.421, '', 10.2],
        [30.72, 4.152, 'FK5', 10.8],
        [48.23, 6.03, '', 9.8],
        [-53.189, 4.539, 'PSK3', 9.9],
        [-32.723, 2.187, '', 11],
        [-23.798, 4.802, 'KF9', 10.4],
        [108.022, 8.24, 'SK5', 17.4],
        [-35.371, 0, '', 17.4],
      ],
      rim: [36.9, 22.5],
      fi: 21.3,
      thr: 6.6,
      tail: [18.8, -10.3],
      black: [
        [32, 34.3, 26.7, 23.6],
        [28.4, 32, 26.7, 26.7],
        [26.4, 28, 28.3, 27],
        [19.5, 26.1, 28.5, 28.5, 'grip'],
        [13.5, 18.6, 27.2, 27.2],
      ],
      chrome: [
        [10.5, 13.5, 27.4, 27.4],
        [7.8, 10.2, 27.7, 27.7, 'knurl'],
        [1.8, 6.8, 27.7, 27.5],
        [1, 1.8, 27, 27.7],
        [0, 1, 23, 23],
      ],
      scale: [13.8, 18.2, 27.2],
      dot: [12, 27.4],
    },
  },
  german: {
    rodagon: {
      ...RODAGON,
      t: 'Rodagon 135 mm f/5.6',
      brand: 'Rodenstock',
      nb: 5,
      black: [
        [0, 1, 23.4, 24],
        [1, 14, 24, 24.3],
        [14.3, 22.6, 25, 25, 'ribs'],
        [22.6, 23.4, 24.6, 23.6],
      ],
      scale: [7.4, 11.4, 24.25],
    },
    zebra: {
      ...RODAGON,
      t: 'Rodagon 135 mm f/5.6',
      v: L('zebra', 'rayada'),
      white: 1,
      brand: 'Rodenstock',
      nb: 16,
      black: [
        [0, 1, 23.4, 24.2],
        [1, 9.4, 24.2, 24.2],
        [9.8, 15.8, 25, 25, 'zebra'],
        [15.8, 17.6, 24, 22.6],
      ],
      chrome: [[10.1, 15.5, 25, 25, 'zebra2']],
      scale: [3.2, 7.2, 24.2],
    },
    comparon: {
      t: 'Comparon 150 mm f/5.6',
      brand: 'Schneider',
      f: 150.1,
      stops: [5.6, 8, 11, 16, 22, 32, 45],
      H: 10.9,
      H1: 10,
      E: [6.3, 26.8],
      E1: [5.5, 26],
      iris: 6,
      front: [15.5, 14.2, 1.8],
      rear: [-8.8, 13.2, 1.8],
      rim: [25.8, 24.8],
      fi: 24,
      waist: [19, 8],
      cone: [
        [18, 19.5],
        [18, 14.4],
      ],
      thr: 4,
      tail: [15.5, -9.7],
      coat: '#5a3d20',
      black: [
        [3.2, 5.2, 21, 25.6],
        [5.2, 14.2, 26, 26],
        [14.4, 19, 25.8, 25.8],
        [19, 25.2, 25.9, 25.9, 'ribs'],
      ],
      chrome: [[0, 3, 21.5, 21.5]],
      scale: [14.8, 18.6, 25.8],
      dot: [13, 26],
    },
    ysaron: {
      t: 'Ysaron 210 mm f/4.5',
      white: 1,
      brand: 'Rodenstock',
      f: 210,
      stops: [4.5, 5.6, 8, 11, 16, 22, 32],
      H: 52,
      H1: 48.5,
      E: [42.1, 46.7],
      E1: [39, 44.6],
      iris: 40,
      nb: 16,
      front: [62, 23.6, 3.4],
      rear: [21, 22, 2],
      rim: [73, 28.4],
      fi: 27.3,
      tail: [31, -4],
      coat: '#4b3b78',
      black: [
        [-4, 0, 39.5, 39.5],
        [0, 25, 31, 31],
        [25, 26, 35.4, 36],
        [26, 28.8, 36, 36],
        [28.8, 42.6, 35, 35],
        [43, 50, 35.4, 35.4, 'zebra'],
        [50, 52, 32, 29.4],
        [52, 58, 29.2, 29.2],
      ],
      chrome: [[43.4, 49.6, 35.4, 35.4, 'zebra2']],
      scale: [30.5, 37, 35],
    },
  },
};
// ---- rays through the glass of a real lens -------------------------------------------
const nGlass = (g, wl) => {
  if (!g) return 1;
  const [a, b, c, p, q, r] = GLASS[g],
    x = (wl / 1000) ** 2;
  return Math.sqrt(1 + (a * x) / (x - p) + (b * x) / (x - q) + (c * x) / (x - r));
};
// How far behind its vertex a surface [radius, , , , conic constant] is, at a height r from the axis
const sag = ([R, , , , K = 0], r) => (r * r) / (R * (1 + Math.sqrt(1 - (1 + K) * (r / R) ** 2)));
// A ray through a lens with its aperture at f/N, in the axes of its flange: o a point of it, d its
// direction. { ok, pts: where it bends, and where it ends if something stops it, d: how it leaves }
function lensRay(k, N, o, d, wl) {
  if (k.grooves) return grooveRay(k, o, d, wl);
  const fwd = d[2] < 0, // it comes in by the front
    S = k.glass,
    pts = [],
    n = S.length;
  let [x, y, z] = o,
    [u, v, w] = d;
  const to = zp => {
    const t = (zp - z) / w;
    x += u * t;
    y += v * t;
    z = zp;
  };
  for (let j = 0; j < n; j++) {
    const i = fwd ? j : n - 1 - j,
      [R, , g, , K = 0] = S[i];
    if (i === k.si + (fwd ? 1 : 0)) {
      to(k.iris);
      if (N && Math.hypot(x, y) > (k.ri * k.stops[0]) / N) return { ok: false, pts: [...pts, [x, y, z]] };
    }
    to(k.zs[i]);
    const c = -1 / R,
      F = c * (x * x + y * y),
      G = w - c * (x * u + y * v),
      D = G * G - c * (1 + K * w * w) * F;
    const t = F / (G + Math.sign(w) * Math.sqrt(D));
    if (D < 0 || Math.hypot(x + u * t, y + v * t) > k.h[i]) {
      // past its edge: it ends in the plane of it, or before the lens
      to(k.zs[i] - sag(S[i], k.h[i]));
      return { ok: false, pts: j ? [...pts, [x, y, z]] : pts };
    }
    x += u * t;
    y += v * t;
    z += w * t;
    pts.push([x, y, z]);
    const before = i ? S[i - 1][2] : '',
      m = fwd ? nGlass(before, wl) / nGlass(g, wl) : nGlass(g, wl) / nGlass(before, wl),
      e0 = 1 - c * (1 + K) * (z - k.zs[i]),
      l = K ? Math.hypot(c * x, c * y, e0) : 1, // in a sphere it is 1 already
      a = (-c * x) / l,
      b = (-c * y) / l,
      e = e0 / l,
      q = u * a + v * b + w * e,
      r = 1 - m * m * (1 - q * q);
    if (r < 0) return { ok: false, pts }; // it is reflected inside
    const s = Math.sign(q) * Math.sqrt(r) - m * q;
    [u, v, w] = [m * u + s * a, m * v + s * b, m * w + s * e];
  }
  return { ok: true, pts, d: [u, v, w] };
}
// Principal points, pupils, iris and end glasses, from the formula and for the d line
function solveLens(k) {
  const S = k.glass,
    n = S.length,
    wl = 587.6;
  k.zs = S.map((_, i) => k.z - S.slice(0, i).reduce((a, s) => a + s[1], 0));
  k.iris = k.z - k.stop;
  k.si = k.zs.findLastIndex(z => z > k.iris); // the last surface before the iris
  const go = (list, y, m, z, fwd) => {
      // height y and slope m per mm of way, from the plane z
      for (const i of list) {
        y += m * Math.abs(k.zs[i] - z);
        z = k.zs[i];
        const a = nGlass(i ? S[i - 1][2] : '', wl),
          b = nGlass(S[i][2], wl),
          [n1, n2, R] = fwd ? [a, b, S[i][0]] : [b, a, -S[i][0]];
        m = (n1 * m - (y * (n2 - n1)) / R) / n2;
      }
      return [y, m, z];
    },
    up = S.map((_, i) => i),
    down = [...up].reverse(),
    [y1, m1, zr] = go(up, 1, 0, k.z, 1),
    [y2, m2, zf] = go(down, 1, 0, k.zs[n - 1], 0),
    // the images of the iris: the crossing of a ray from its centre, and the size by a parallel one
    pupil = fwd => {
      const l = fwd ? up.slice(k.si + 1) : down.slice(n - 1 - k.si),
        [y, m, z] = go(l, 0, 0.01, k.iris, fwd),
        t = -y / m,
        [Y, M] = go(l, 1, 0, k.iris, fwd);
      return [z - (fwd ? t : -t), Y + M * t];
    };
  k.efl = -1 / m1;
  k.H1 = zr - (1 - y1) / m1; // where the ray that comes in at height 1 would bend
  k.H = zf + (1 - y2) / m2;
  const [e, a] = pupil(0),
    [e1, b] = pupil(1);
  k.E = [e, k.D];
  k.E1 = [e1, (k.D * b) / a];
  // its radius wide open: where the edge of a beam as wide as the entrance pupil goes through it. A lens
  // lets that beam through, even where the bevels of the drawing would not
  const edge = lensRay({ ...k, h: S.map(() => 1e3) }, 0, [0, k.D / 2, k.z + 1], [0, 0, -1], wl).pts,
    [[, ya, za], [, yb, zb]] = [edge[k.si], edge[k.si + 1]];
  k.ri = (ya + ((yb - ya) * (k.iris - za)) / (zb - za)) * 1.001;
  k.h = S.map((s, i) => Math.max(i ? (i === n - 1 ? k.clear[1] : s[3]) : k.clear[0], edge[i][1] * 1.03));
  const end = (i, r) => [k.zs[i], r, Math.abs(S[i][0]) - Math.sqrt(S[i][0] ** 2 - r * r)];
  k.front = end(0, k.clear[0]);
  k.rear = end(n - 1, k.clear[1]);
}
for (const t of Object.values(REAL)) for (const k of Object.values(t)) if (k.glass) solveLens(k);

// ---- microscope: objectives, condensers and eyepieces ----------------------------------
// Typical values, not the ones of a maker, but for the long working distance objectives: those are of the
// Mitutoyo M Plan Apo series (parfocal 95, tube lens of 200).
//
// Objectives and condensers have no formula: they are ideal and aplanatic (sine condition), so they are right
// up to their NA. na: aperture; n: medium on the side of the specimen (1.515, oil); w: 1 / magnification of the
// pair it is corrected for, 0 to infinity; a: from the front principal plane to the specimen; wd: from the front
// tip to it. Their front, +Z, looks at the specimen. z = 0: the shoulder of an objective.
//   ph: [from, to, transmission] of the phase ring in the back focal plane; ring: [from, to] of the annulus
//   of a phase contrast condenser. Both in NA.
const PH_RINGS = { 1: [0.1, 0.14], 2: [0.24, 0.3], 3: [0.4, 0.48] };
const MAG_BAND = { 4: '#d5382f', 5: '#d5382f', 10: '#e8c51d', 20: '#2f9e4f', 40: '#3b9ddd', 50: '#3b9ddd', 60: '#2c5fc9', 100: '#e8e8e8' };
const dec = x => L(String(x), String(x).replace('.', ','));
// the barrel and the two end glasses, from where the tip and the rear end are and how wide they are
function microMount(k, { tip, rear, r, tipR, glassR, body = 0, thread = 0 }) {
  const t = Math.max(2.5, Math.min(tip - rear, 40) * 0.4),
    g = Math.min(glassR, tipR - 0.5);
  return Object.assign(k, {
    black: body ? [[rear, rear + 2, r - 1, r], [rear + 2, tip - t, r, r], [tip - t, tip - 0.1, r, tipR]] : [[0, 1.5, r, r], [1.5, tip - t, r - 0.8, r - 0.8], [tip - t, tip - 0.1, r - 0.8, tipR]],
    tail: [thread || r - 1, rear],
    rim: [tip, tipR],
    fi: g + 0.2,
    front: [tip - 0.3, g, Math.min(g * 0.45, 2)],
    rear: [rear + 1.5, Math.min(r - 3, glassR * 2 + 2), 1.2],
  });
}
function microObjective({ M, na, wd, inf, ph, oil, lwd }) {
  const n = oil ? 1.515 : 1,
    par = lwd ? 95 : 45, // from the shoulder to the specimen
    // corrected to infinity: the tube lens of 200. Finite: 160 mm of tube, the image 150 behind the shoulder
    f = inf ? 200 / M : Math.round((195 * M * 100) / (M + 1) ** 2) / 100,
    w = inf ? 0 : 1 / M,
    a = n * f * (1 + w),
    H = par - a,
    b = inf ? 0 : f * (1 + M),
    H1 = inf ? H : b - 150,
    spec = `${M}×/${dec(na.toFixed(2))}`,
    kind = [inf ? '∞' : '160', lwd ? 'LWD' : '', ph ? `Ph${ph}` : '', oil ? L('oil', 'aceite') : ''].filter(Boolean).join(' '),
    tipR = Math.max(2.5, Math.min(lwd ? 14 : 8.5, wd * Math.tan(Math.asin(na / n)) + 1.2)),
    k = {
      micro: 'obj',
      name: `${L('Objective', 'Objetivo')} ${spec} ${kind}`,
      M, na, n, w, a, wd, f, H, H1, par, inf,
      stops: [na],
      E: [H, 2 * f * na],
      E1: [H1, 2 * f * na],
      iris: H1 - f,
      band: MAG_BAND[M],
    };
  if (ph) k.ph = [...PH_RINGS[ph], 0.25];
  return microMount(k, { tip: par - wd, rear: -4.5, r: lwd ? 17 : 12, tipR, glassR: Math.max(1.5, tipR - 1.5), thread: lwd ? 13 : 10.1 });
}
function microCondenser({ name, na, f, wd, n = 1, ring }) {
  const a = n * f,
    k = { micro: 'cond', name, na, n, w: 0, a, wd, f, H: 0, H1: 0, stops: ring ? [na] : [na, 0.9, 0.65, 0.4, 0.25, 0.15, 0.1].filter((v, i) => !i || v < na), E: [0, 2 * f * na], E1: [0, 2 * f * na], iris: -f };
  if (ring) k.ring = PH_RINGS[ring];
  const tipR = Math.max(6, Math.min(16, wd * Math.tan(Math.asin(na / n)) + 5));
  return microMount(k, { tip: a - wd, rear: -f - 4, r: Math.max(20, f * na + 6), tipR, glassR: tipR - 1.5, body: 1 });
}
const objectives = (o, l) => Object.fromEntries(l.map(([M, na, wd, more]) => [M, microObjective({ M, na, wd, ...o, ...more })]));
const MICRO = {
  obj160: objectives({}, [[4, 0.1, 17], [10, 0.25, 7.4], [20, 0.4, 1.8], [40, 0.65, 0.6], [60, 0.85, 0.2], [100, 1.25, 0.13, { oil: true }]]),
  obj160ph: objectives({}, [[10, 0.25, 7.4, { ph: 1 }], [20, 0.4, 1.8, { ph: 1 }], [40, 0.65, 0.6, { ph: 2 }], [100, 1.25, 0.13, { ph: 3, oil: true }]]),
  objinf: objectives({ inf: true }, [[4, 0.1, 18.5], [10, 0.25, 10.6], [20, 0.4, 2.5], [40, 0.65, 0.6], [60, 0.85, 0.25], [100, 1.25, 0.2, { oil: true }]]),
  objinfph: objectives({ inf: true }, [[10, 0.25, 10.6, { ph: 1 }], [20, 0.4, 2.5, { ph: 1 }], [40, 0.65, 0.6, { ph: 2 }], [100, 1.25, 0.2, { ph: 3, oil: true }]]),
  objlwd: objectives({ inf: true, lwd: true }, [[5, 0.14, 34], [10, 0.28, 34], [20, 0.42, 20], [50, 0.55, 13], [100, 0.7, 6]]),
  mcond: {
    abbe125: microCondenser({ name: L('Abbe condenser 1.25, oil', 'Condensador Abbe 1,25, aceite'), na: 1.25, n: 1.515, f: 10, wd: 1.6 }),
    abbe09: microCondenser({ name: L('Abbe condenser 0.90, dry', 'Condensador Abbe 0,90, seco'), na: 0.9, f: 12, wd: 2 }),
    low: microCondenser({ name: L('Low NA condenser 0.30', 'Condensador de baja NA 0,30'), na: 0.3, f: 30, wd: 20 }),
    lwd: microCondenser({ name: L('LWD condenser 0.55', 'Condensador LWD 0,55'), na: 0.55, f: 35, wd: 26 }),
    ph1: microCondenser({ name: L('Phase condenser, Ph1 annulus', 'Condensador de fases, anillo Ph1'), na: 0.9, f: 12, wd: 2, ring: 1 }),
    ph2: microCondenser({ name: L('Phase condenser, Ph2 annulus', 'Condensador de fases, anillo Ph2'), na: 0.9, f: 12, wd: 2, ring: 2 }),
    ph3: microCondenser({ name: L('Phase condenser, Ph3 annulus', 'Condensador de fases, anillo Ph3'), na: 0.9, f: 12, wd: 2, ring: 3 }),
  },
};
// Eyepieces, of real glass: each ray goes through every surface. Shapes for a focal length of about 1, then
// scaled to 250 / magnification. The front, +Z, is the field lens. The shoulder, z = 0, is 10 mm behind the
// field focus: with the objectives of 160, the two shoulders are 160 apart.
//   lenses: from the field to the eye, [air before it, ...[radius, thickness, glass], radius of the last face]
const PLANE_R = 1e6,
  // cemented doublet of focal length f, its crown first; flintFirst: the flint first
  crownFirst = f => [[0.628 * f, 0.24 * f, 'BK7'], [-0.449 * f, 0.09 * f, 'SF5'], -1.282 * f],
  flintFirst = f => [[1.282 * f, 0.09 * f, 'SF5'], [0.449 * f, 0.24 * f, 'BK7'], -0.628 * f],
  EYE_SHAPES = {
    // two plano-convex ones with their curves to the objective, (f1 + f2) / 2 apart
    huygens: ['Huygens', [[0, [0.776, 0.2, 'BK7'], PLANE_R], [0.87, [0.388, 0.24, 'BK7'], PLANE_R]], 0.42],
    // two equal plano-convex ones with their curves facing each other
    ramsden: ['Ramsden', [[0, [PLANE_R, 0.22, 'BK7'], -0.69], [0.73, [0.69, 0.22, 'BK7'], PLANE_R]], 0.42],
    // a plano-convex field lens and an achromatic eye lens
    kellner: ['Kellner', [[0, [PLANE_R, 0.24, 'BK7'], -0.83], [0.6, ...crownFirst(1.05)]], 0.42],
    // two doublets with their crowns facing each other
    plossl: ['Plössl', [[0, ...flintFirst(1.85)], [0.05, ...crownFirst(1.85)]], 0.45],
  };
function eyepiece(id, M) {
  const [name, lenses, open] = EYE_SHAPES[id],
    f = 250 / M,
    clear = Math.min(10, +(open * f).toFixed(2)),
    make = q => {
      const glass = [];
      let t = 0;
      for (const [gap, ...s] of lenses) {
        if (glass.length) glass.at(-1)[1] = gap * q;
        const last = s.pop();
        for (const [R, th, g] of s) glass.push([R === PLANE_R ? R : R * q, th * q, g, clear]);
        glass.push([last === PLANE_R || last === -PLANE_R ? last : last * q, 0, '', clear]);
      }
      for (const [, th] of glass) t += th;
      return { glass, t };
    };
  let q = f;
  for (let i = 0; i < 4; i++) {
    const { glass } = make(q),
      k = { glass, D: clear, clear: [clear, clear], z: 0, stop: 0.01 };
    solveLens(k);
    q *= f / k.efl;
  }
  const { glass, t } = make(q),
    k = { micro: 'eye', name: `${L('Eyepiece', 'Ocular')} ${name} ${M}×`, M, glass, D: clear, clear: [clear, clear], z: 0, stop: 0.01, f, stops: [0] };
  solveLens(k);
  k.z = 10 - f - k.H; // the field focus at +10
  solveLens(k);
  const top = Math.max(k.z + 1.5, 3),
    bottom = Math.min(k.z - t - 1.5, -3),
    R = clear + 1.2;
  return Object.assign(k, {
    black: [[bottom, 0, Math.max(15, R + 2), Math.max(15, R + 2)], [0, top, 11.6, 11.6]],
    tail: [Math.max(13, R + 1), bottom - 1],
    rim: [top + 0.5, Math.max(11.6, R + 0.4)],
    fi: R,
  });
}
for (const id of Object.keys(EYE_SHAPES)) MICRO[id] = Object.fromEntries([5, 10, 15, 20].map(M => [M, eyepiece(id, M)]));
Object.assign(REAL, MICRO);

// ---- simple lenses, with thickness ------------------------------------------------------
// By shape: curvature of each surface against that of the first one, from the front to the rear, and
// their glasses. The front goes to the side where the light is more parallel. A negative focal length
// turns every curve around: `pc` is then plano-concave and `bc` biconcave.
//   edge, mid: the least thickness of each glass at its edge and at its middle, for Ø25 or more
//   (3 at the edge, as the lenses of the workshop). In the doublet they grow with the diameter
//   A glass '' is the air between two lenses. The condenser: two plano-convex ones, with their curves facing each other
//   asph: the front is a conic without spherical aberration for parallel light that comes in by it
// The doublet: the curves that leave least colour and spherical aberration at f/4.
const SIMPLE = {
    pc: { q: [1, 0], glass: ['BK7'], edge: [3], mid: [1.5] },
    bc: { q: [1, -1], glass: ['BK7'], edge: [3], mid: [1.5] },
    me: { q: [1, 0.4], glass: ['BK7'], edge: [3], mid: [1.5] },
    as: { q: [1, 0], glass: ['BK7'], edge: [3], mid: [1.5], asph: 1 },
    ac: { q: [1, -1.4, -0.49], glass: ['BK7', 'SF5'], edge: [0.9, 0.9], mid: [2.5, 2.5], grows: 1 },
    co: { q: [0, -1, 1, 0], glass: ['BK7', '', 'BK7'], edge: [3, 0, 3], mid: [1.5, 4, 1.5] },
    fr: {}, // a Fresnel lens: grooves, not curves
  },
  solved = new Map();
// A lens of that shape, focal length and diameter, as lensRay and the drawing want it, with z = 0 at the
// vertex of its front. null: with that diameter its curves do not exist. flat: the section of a cylindrical one
// along its axis, where it has no power
function simpleLens(shape, f, D, flat) {
  const key = [shape, f, D, !!flat].join();
  if (!solved.has(key)) {
    if (solved.size > 500) solved.clear();
    const k = shape === 'fr' ? fresnel(f, D) : solveSimple(SIMPLE[shape], f, D);
    solved.set(key, flat && k ? slab(k) : k);
  }
  return solved.get(key);
}
// The same thickness of glass, flat: it only moves the image, as a window. As its principal planes, the two with the same
// height for each ray, one glass less its air equivalent apart, in the middle
function slab(k) {
  const glass = k.glass.map(([, t, g, h]) => [Infinity, t, g, h, 0]),
    less = glass.reduce((a, [, t, g]) => a + t * (1 - 1 / nGlass(g, 587.6)), 0),
    z = k.zs.at(-1),
    h = k.rim[1];
  return { glass, zs: k.zs, h: k.h, K: 0, flat: true, H: (z + less) / 2, H1: (z - less) / 2, rim: [0, h], tail: [h, z] };
}
// ---- Fresnel lenses: a sheet of acrylic, with its grooves at the front. Each one has the slope that takes the parallel light
// that comes in there to the focus, so it has no spherical aberration that way; it has its colours. The steps between the
// grooves, that lose some light, are not traced
const SHEET = 2;
function fresnel(f, D) {
  const n = nGlass('PMMA', 587.6),
    h = D / 2,
    back = f - SHEET / n; // focus, from its flat side
  if (Math.abs(back) < 0.5 || back * f < 0) return null;
  return { grooves: true, f, back, glass: [[Infinity, SHEET, 'PMMA', h, 0], [Infinity, 0, '', h, 0]], zs: [0, -SHEET], h: [h + 1e-6, h + 1e-6], K: 0, H: 0, H1: SHEET / n - SHEET, rim: [0, h], tail: [h, -SHEET] };
}
// how much its groove is tilted at a height r, in radians: positive as the front of a convex lens
function groove(k, r) {
  const n = nGlass('PMMA', 587.6),
    s = Math.sign(k.f);
  let a = 0,
    b = Math.asin(1 / n); // of the ray inside
  for (let i = 0; i < 45; i++) {
    const m = (a + b) / 2;
    if (r - s * SHEET * Math.tan(m) > Math.abs(k.back) * Math.tan(Math.asin(n * Math.sin(m)))) a = m;
    else b = m;
  }
  return s * Math.atan2(n * Math.sin(a), n * Math.cos(a) - 1);
}
function grooveRay(k, [x, y, z], d, wl) {
  const fwd = d[2] < 0,
    n = nGlass('PMMA', wl),
    pts = [];
  for (const i of fwd ? [0, 1] : [1, 0]) {
    const t = (k.zs[i] - z) / d[2];
    x += d[0] * t;
    y += d[1] * t;
    z = k.zs[i];
    const r = Math.hypot(x, y);
    if (r > k.h[i]) return { ok: false, pts: pts.length ? [...pts, [x, y, z]] : pts };
    pts.push([x, y, z]);
    const a = i || !r ? 0 : groove(k, r),
      side = fwd ? 1 : -1, // its normal, against the light
      N = [(side * Math.sin(a) * x) / (r || 1), (side * Math.sin(a) * y) / (r || 1), side * Math.cos(a)],
      c = -(d[0] * N[0] + d[1] * N[1] + d[2] * N[2]),
      m = pts.length === 1 ? 1 / n : n,
      q = 1 - m * m * (1 - c * c);
    if (c <= 0 || q < 0) return { ok: false, pts }; // it does not see that groove, or it is reflected inside
    d = d.map((v, j) => m * v + (m * c - Math.sqrt(q)) * N[j]);
  }
  return { ok: true, pts, d };
}
function solveSimple({ q, glass, edge, mid, grows, asph }, f, D) {
  const h = D / 2,
    wl = 587.6,
    scale = grows ? D / 25 : Math.min(1, D / 25),
    N = [...glass.map(g => nGlass(g, wl)), 1],
    // the surfaces, with c the curvature of the first one and K its conic constant
    build = (c, K) => {
      const S = q.map((x, i) => [1 / (x * c), 0, glass[i] || '', h, i ? 0 : K]);
      glass.forEach((_, i) => (S[i][1] = Math.max(mid[i] * scale, edge[i] * scale + sag(S[i], h) - sag(S[i + 1], h))));
      return S;
    },
    // a parallel ray near the axis: its height and slope at the end, for a height of 1. rev: from the rear
    near = (S, rev) => {
      let y = 1,
        m = 0;
      const n = [1, ...N];
      for (let j = 0; j < S.length; j++) {
        const i = rev ? S.length - 1 - j : j,
          [a, b, R] = rev ? [n[i + 1], n[i], -S[i][0]] : [n[i], n[i + 1], S[i][0]];
        m = (a * m - (y * (b - a)) / R) / b;
        if (j < S.length - 1) y += m * S[rev ? i - 1 : i][1];
      }
      return [y, m];
    },
    lens = S => ({ glass: S, zs: S.map((_, i) => -S.slice(0, i).reduce((a, s) => a + s[1], 0)), h: S.map(() => h + 1e-6) }),
    curve = K => {
      let c = 1 / (f * q.reduce((a, x, i) => a + x * (N[i] - (i ? N[i - 1] : 1)), 0));
      for (let i = 0; i < 40; i++) c *= -1 / (f * near(build(c, K))[1]);
      return c;
    };
  let K = 0;
  if (asph) {
    // the parabola bends the edge too little and the sphere, if there is one, too much
    let lo = -1,
      hi = 0;
    for (let i = 0; i < 40; i++) {
      K = (lo + hi) / 2;
      const S = build(curve(K), K),
        k = { ...lens(S), h: S.map(() => 1e3) }, // the light of its edge, also where a concave lens opens it
        r = lensRay(k, 0, [h, 0, 1], [0, 0, -1], wl),
        [y, m] = near(S),
        [x, , z] = r.pts.at(-1) || [];
      if (r.ok && x - (r.d[0] / r.d[2]) * (z - (k.zs.at(-1) + y / m)) > 0) lo = K;
      else hi = K;
    }
    if (lo === -1) return null; // its edge reflects the light inside
    K = lo;
  }
  const S = build(curve(K), K),
    k = lens(S);
  // no curve reaches its edge almost upright
  if (!S.every(s => 1 - (1 + (s[4] || 0)) * ((1.03 * h) / s[0]) ** 2 > 0 && isFinite(s[1]))) return null;
  const [y1, m1] = near(S),
    [y2, m2] = near(S, 1),
    r = [0, S.length - 1].map(i => k.zs[i] - sag(S[i], h));
  return Object.assign(k, { K, H: (1 - y2) / m2, H1: k.zs.at(-1) - (1 - y1) / m1, rim: [r[0], h], tail: [h, r[1]] });
}
// 'pc-': plano-concave, for a list or a name
const shapeOf = (k, f) => k + (f < 0 && (k === 'pc' || k === 'bc') ? '-' : ''),
  SHAPES = {
    '': L('Ideal, thin', 'Ideal, delgada'),
    pc: L('Plano-convex', 'Plano-convexa'),
    bc: L('Biconvex', 'Biconvexa'),
    'pc-': L('Plano-concave', 'Plano-cóncava'),
    'bc-': L('Biconcave', 'Bicóncava'),
    me: L('Meniscus', 'Menisco'),
    as: L('Aspheric', 'Asférica'),
    ac: L('Achromatic doublet', 'Doblete acromático'),
    co: L('Condenser, a pair', 'Condensador, un par'),
    fr: 'Fresnel',
  };

// radius of its opening at f/N; without a formula, about 0.8 of the pupils
const irisOf = (k, N) => (k.na ? k.f * N : ((k.ri || Math.min(k.E[1], k.E1[1]) * 0.4) * k.stops[0]) / N);

// a lens in a diagram: 'nikold-105', the part and its variant
const realLens = id => {
    const [, t, m] = /^(\w+)-([\w.]+)$/.exec(id || '') || [];
    return t && Object.hasOwn(REAL, t) && Object.hasOwn(REAL[t], m) ? REAL[t][m] : null;
  },
  fStop = n => 'f/' + L(String(n), String(n).replace('.', ',')),
  // the aperture of a lens: f-number of an enlarger one, NA of one of a microscope
  stopName = (k, n) => (k.na ? 'NA ' + dec(n) : fStop(n)),
  realName = id => {
    const k = realLens(id);
    if (k.micro) return k.name;
    return (k.brand ? '' : 'EL-Nikkor ') + k.t.replace(/f\/([\d.]+)/, (_, n) => fStop(n)) + (k.v ? `, ${k.v}` : '');
  },
  // in the order of a list: by family, and by focal length in each (those of a microscope, by magnification)
  REAL_IDS = Object.keys(REAL).flatMap(t =>
    Object.entries(REAL[t])
      .sort(([, a], [, b]) => (a.micro ? 0 : parseFloat(a.t.replace(/^\D+/, '')) - parseFloat(b.t.replace(/^\D+/, ''))))
      .map(([m]) => `${t}-${m}`),
  );
