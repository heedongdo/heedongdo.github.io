'use strict';

// Data: the largest eigenvalues of the band-averaged channel B, entries sinc(alpha (n - n') / N),
// divided by N, for a 128-element ULA and alpha = 0.5, 0.6, ..., 8 (scratchpad sqeig.py).
const SQ_EIG = {"0.5":[0.9356,0.0637,0.0007,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.6":[0.9097,0.0888,0.0015,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.7":[0.8808,0.1163,0.0028,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.8":[0.8497,0.1455,0.0048,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.9":[0.817,0.1753,0.0076,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.0":[0.7834,0.205,0.0114,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.1":[0.7495,0.2338,0.0163,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.2":[0.7158,0.2609,0.0226,0.0006,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.3":[0.6829,0.2857,0.0304,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.4":[0.6509,0.3079,0.0396,0.0016,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.5":[0.6203,0.327,0.0503,0.0024,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.6":[0.5911,0.3429,0.0625,0.0035,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.7":[0.5635,0.3555,0.0759,0.0049,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.8":[0.5376,0.3649,0.0905,0.0068,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.9":[0.5133,0.3713,0.1058,0.0093,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.0":[0.4905,0.3748,0.1218,0.0123,0.0005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.1":[0.4693,0.3758,0.1379,0.0161,0.0008,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.2":[0.4496,0.3747,0.154,0.0207,0.0011,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.3":[0.4312,0.3716,0.1695,0.0261,0.0016,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.4":[0.4141,0.367,0.1842,0.0324,0.0022,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.5":[0.3981,0.3612,0.1979,0.0396,0.003,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.6":[0.3833,0.3545,0.2103,0.0477,0.0041,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.7":[0.3694,0.3471,0.2212,0.0567,0.0054,0.0003,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.8":[0.3564,0.3392,0.2305,0.0664,0.007,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.9":[0.3443,0.3311,0.2382,0.0767,0.0091,0.0005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.0":[0.333,0.3229,0.2442,0.0875,0.0116,0.0007,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.1":[0.3223,0.3146,0.2487,0.0986,0.0146,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.2":[0.3123,0.3065,0.2517,0.1098,0.0182,0.0014,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.3":[0.3029,0.2985,0.2534,0.1209,0.0224,0.0018,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.4":[0.294,0.2907,0.2539,0.1316,0.0272,0.0025,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.5":[0.2856,0.2831,0.2533,0.1419,0.0327,0.0032,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.6":[0.2777,0.2758,0.2518,0.1514,0.0388,0.0042,0.0003,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.7":[0.2702,0.2688,0.2496,0.1601,0.0455,0.0054,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.8":[0.2631,0.2621,0.2468,0.1679,0.0528,0.0068,0.0005,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.9":[0.2564,0.2556,0.2435,0.1747,0.0605,0.0086,0.0006,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"4.0":[0.25,0.2494,0.2399,0.1805,0.0687,0.0107,0.0009,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"4.1":[0.2439,0.2434,0.236,0.1852,0.077,0.0133,0.0011,0.0001,0.0,0.0,0.0,0.0,0.0,0.0],"4.2":[0.2381,0.2378,0.2319,0.1888,0.0856,0.0162,0.0015,0.0001,0.0,0.0,0.0,0.0,0.0,0.0],"4.3":[0.2326,0.2323,0.2278,0.1916,0.0941,0.0196,0.002,0.0001,0.0,0.0,0.0,0.0,0.0,0.0],"4.4":[0.2273,0.2271,0.2236,0.1934,0.1025,0.0235,0.0025,0.0002,0.0,0.0,0.0,0.0,0.0,0.0],"4.5":[0.2222,0.2221,0.2194,0.1944,0.1105,0.0279,0.0033,0.0002,0.0,0.0,0.0,0.0,0.0,0.0],"4.6":[0.2174,0.2173,0.2152,0.1947,0.1182,0.0328,0.0041,0.0003,0.0,0.0,0.0,0.0,0.0,0.0],"4.7":[0.2128,0.2127,0.2111,0.1943,0.1253,0.0382,0.0052,0.0004,0.0,0.0,0.0,0.0,0.0,0.0],"4.8":[0.2083,0.2083,0.207,0.1934,0.1319,0.044,0.0065,0.0005,0.0,0.0,0.0,0.0,0.0,0.0],"4.9":[0.2041,0.204,0.2031,0.1921,0.1377,0.0501,0.0081,0.0007,0.0,0.0,0.0,0.0,0.0,0.0],"5.0":[0.2,0.2,0.1992,0.1904,0.1428,0.0566,0.0099,0.0009,0.0001,0.0,0.0,0.0,0.0,0.0],"5.1":[0.1961,0.1961,0.1955,0.1885,0.1472,0.0634,0.0121,0.0012,0.0001,0.0,0.0,0.0,0.0,0.0],"5.2":[0.1923,0.1923,0.1919,0.1863,0.1508,0.0702,0.0146,0.0016,0.0001,0.0,0.0,0.0,0.0,0.0],"5.3":[0.1887,0.1887,0.1883,0.1839,0.1536,0.0771,0.0175,0.002,0.0002,0.0,0.0,0.0,0.0,0.0],"5.4":[0.1852,0.1852,0.1849,0.1814,0.1558,0.0839,0.0208,0.0025,0.0002,0.0,0.0,0.0,0.0,0.0],"5.5":[0.1818,0.1818,0.1816,0.1789,0.1574,0.0905,0.0244,0.0032,0.0003,0.0,0.0,0.0,0.0,0.0],"5.6":[0.1786,0.1786,0.1784,0.1763,0.1584,0.0969,0.0285,0.004,0.0003,0.0,0.0,0.0,0.0,0.0],"5.7":[0.1754,0.1754,0.1753,0.1736,0.1588,0.1029,0.033,0.005,0.0005,0.0,0.0,0.0,0.0,0.0],"5.8":[0.1724,0.1724,0.1723,0.171,0.1588,0.1084,0.0378,0.0062,0.0006,0.0,0.0,0.0,0.0,0.0],"5.9":[0.1695,0.1695,0.1694,0.1684,0.1584,0.1135,0.0429,0.0076,0.0008,0.0001,0.0,0.0,0.0,0.0],"6.0":[0.1667,0.1667,0.1666,0.1658,0.1577,0.118,0.0483,0.0092,0.001,0.0001,0.0,0.0,0.0,0.0],"6.1":[0.1639,0.1639,0.1639,0.1633,0.1567,0.1219,0.0539,0.0111,0.0013,0.0001,0.0,0.0,0.0,0.0],"6.2":[0.1613,0.1613,0.1613,0.1608,0.1555,0.1253,0.0596,0.0133,0.0016,0.0001,0.0,0.0,0.0,0.0],"6.3":[0.1587,0.1587,0.1587,0.1583,0.1541,0.1281,0.0653,0.0158,0.002,0.0002,0.0,0.0,0.0,0.0],"6.4":[0.1562,0.1562,0.1562,0.156,0.1525,0.1303,0.0711,0.0186,0.0025,0.0002,0.0,0.0,0.0,0.0],"6.5":[0.1538,0.1538,0.1538,0.1536,0.1509,0.1321,0.0767,0.0218,0.0031,0.0003,0.0,0.0,0.0,0.0],"6.6":[0.1515,0.1515,0.1515,0.1513,0.1492,0.1333,0.0821,0.0253,0.0039,0.0004,0.0,0.0,0.0,0.0],"6.7":[0.1493,0.1493,0.1492,0.1491,0.1474,0.1341,0.0872,0.0291,0.0048,0.0005,0.0,0.0,0.0,0.0],"6.8":[0.1471,0.1471,0.1471,0.147,0.1456,0.1346,0.092,0.0332,0.0058,0.0006,0.0,0.0,0.0,0.0],"6.9":[0.1449,0.1449,0.1449,0.1448,0.1438,0.1347,0.0964,0.0375,0.0071,0.0008,0.0001,0.0,0.0,0.0],"7.0":[0.1429,0.1429,0.1429,0.1428,0.142,0.1345,0.1004,0.0421,0.0086,0.001,0.0001,0.0,0.0,0.0],"7.1":[0.1408,0.1408,0.1408,0.1408,0.1401,0.134,0.104,0.0469,0.0102,0.0013,0.0001,0.0,0.0,0.0],"7.2":[0.1389,0.1389,0.1389,0.1389,0.1383,0.1333,0.1071,0.0518,0.0122,0.0016,0.0001,0.0,0.0,0.0],"7.3":[0.137,0.137,0.137,0.137,0.1366,0.1325,0.1097,0.0567,0.0144,0.002,0.0002,0.0,0.0,0.0],"7.4":[0.1351,0.1351,0.1351,0.1351,0.1348,0.1315,0.1119,0.0616,0.0169,0.0025,0.0002,0.0,0.0,0.0],"7.5":[0.1333,0.1333,0.1333,0.1333,0.1331,0.1304,0.1137,0.0665,0.0197,0.003,0.0003,0.0,0.0,0.0],"7.6":[0.1316,0.1316,0.1316,0.1316,0.1314,0.1293,0.115,0.0712,0.0227,0.0037,0.0004,0.0,0.0,0.0],"7.7":[0.1299,0.1299,0.1299,0.1299,0.1297,0.128,0.116,0.0757,0.026,0.0046,0.0005,0.0,0.0,0.0],"7.8":[0.1282,0.1282,0.1282,0.1282,0.1281,0.1267,0.1167,0.0799,0.0296,0.0055,0.0006,0.0001,0.0,0.0],"7.9":[0.1266,0.1266,0.1266,0.1266,0.1265,0.1254,0.117,0.0838,0.0334,0.0067,0.0008,0.0001,0.0,0.0],"8.0":[0.125,0.125,0.125,0.125,0.1249,0.1241,0.1171,0.0874,0.0374,0.008,0.001,0.0001,0.0,0.0]};

/* The figures of the beam squint page. Lengths are in wavelengths, and the antennas are half a wavelength
   apart. Numbers in the text and handles in the figures move the same quantities. */

(() => {
  const { DEG, $, show, percent, clamp, range, tween, quantity, number, line, path, dots, text, apart, math, sub, arrow, span, beam, halfDisc, plot, drawing, grip } = Book;

  // The Euler font has its Greek letters among the mathematical characters only.
  const THETA = '\u{1D703}', ALPHA = '\u{1D6FC}';
  const fc = after => 'f' + sub('c', after);

  /* ---------- 4.1 the beam at the center and at the edges of the band ---------- */

  const N = 16;
  const theta = quantity(40, { min: -75, max: 75 });
  const band = quantity(25, { min: 0, max: 40 }); // W in percent of the carrier
  const angle = { label: 'Direction in degrees from broadside', text: v => String(v).replace('-', '−') + '°', px: 4, stops: [-60, -40, -20, 0, 20, 40, 60] };
  const width = { label: 'Bandwidth in percent of the carrier', text: v => v + '%', px: 7, stops: [0, 10, 25, 40] };
  for (const i of [1, 2]) { number('theta-' + i, theta, angle); number('band-' + i, band, width); }

  // Gain of N antennas, set at the carrier toward u0 = sin(theta), in direction u at the frequency (1 + fr) fc:
  // the phase of the channel grows with the frequency, the phase shifters stay as they are.
  function gain(u, fr, u0) {
    const x = Math.PI * ((1 + fr) * u - u0) / 2, s = Math.sin(x);
    return Math.abs(s) < 1e-9 ? 1 : (Math.sin(N * x) / (N * s)) ** 2;
  }

  const disc = {}, chart = {};
  const beams = drawing('fig-beams', 'The beams of 16 antennas at the center and at both edges of the band, and the gain at the receiver across the band', w => {
    const wide = w >= 620, R = Math.min(146, w / 2 - 72), cx = wide ? 222 : w / 2, cy = R + 48;
    const u0 = Math.sin(theta.value * DEG), b = band.value / 100;
    const at = (deg, r) => [cx + r * Math.sin(deg * DEG), cy - r * Math.cos(deg * DEG)];
    const beamAt = fr => beam(cx, cy, R, a => gain(Math.sin(a), fr, u0));
    const peak = fr => Math.asin(clamp(u0 / (1 + fr), -1, 1)) / DEG;
    Object.assign(disc, { cx, cy });

    // The receiver's name is above it near broadside, and slides to its side farther out. The labels of the
    // blue beams start at their beams and move along the rim, away from the receiver, until they are clear.
    const way = theta.value < 0 ? -1 : 1, off = Math.abs(theta.value), receiver = at(theta.value, R + 15);
    const name = [receiver[0] + way * 42 * clamp((off - 24) / 8, 0, 1), receiver[1] - 20 + 19 * clamp((off - 32) / 7, 0, 1), 58, 12];
    const label = (deg, step, inner) => {
      for (;; deg += step) {
        const [x, y] = at(deg, R + 24), mid = clamp(x + 39 * clamp(3 * Math.sin(deg * DEG), -1, 1), 29, (wide ? w - 214 : w) - 29), box = [mid, y, 78, 12];
        if (apart(box, name) > 5 && apart(box, receiver) > 22) return text(mid, y + 6, inner, 'middle');
      }
    };
    let inner = halfDisc(cx, cy, R) + dots(range(N).map(i => [cx + (i - 7.5) * 5.6, cy + 10]), 2);
    if (Math.abs(theta.value) >= 20) {
      const [x, y] = at(theta.value, 50), [tx, ty] = at(theta.value / 2, 64);
      inner += path(`M${cx} ${cy}V${cy - 62}`, 'dash') + path(`M${cx} ${cy - 50}A50 50 0 0 ${way > 0 ? 1 : 0} ${x} ${y}`, 'thin') + text(tx, ty + 6, THETA, 'middle');
    }
    inner += path(beamAt(0), 'bold') + text(name[0], name[1] + 6, 'receiver', 'middle', 't')
      + (b ? label(peak(-b / 2), way / 4, fc(' − W/2')) + label(peak(b / 2), -way / 4, fc(' + W/2')) : '');
    edges[0].line(beamAt(-b / 2));
    edges[1].line(beamAt(b / 2));
    // The area that takes up the receiver leans outward, off the tips of the beams.
    aim.at(...receiver, [26 * Math.sin(theta.value * DEG), -26 * Math.cos(theta.value * DEG)]);

    // The gain at the receiver across the band.
    const o = wide ? { x0: w - 170, x1: w - 20, y0: cy, y1: cy - 128 } : { x0: 34, x1: w - 20, y0: cy + 220, y1: cy + 92 };
    const { X, Y, axes } = plot({ ...o, from: -.2, to: .2 });
    const curve = (from, to) => line(range(161).map(i => { const fr = from + (to - from) * i / 160; return [X(fr), Y(gain(u0, fr, u0))]; }));
    inner += axes + path(curve(-.2, .2), 'thin') + path(curve(-b / 2, b / 2), 'bold')
      + text((o.x0 + o.x1) / 2, o.y1 - 20, 'gain at the receiver', 'middle', 't')
      + [[-.2, '.8'], [0, ''], [.2, '1.2']].map(([v, n]) => path(`M${X(v)} ${o.y0}v5`) + text(X(v), o.y0 + 22, n + fc(), 'middle')).join('');
    [-b / 2, b / 2].forEach((fr, i) => {
      const y = Y(gain(u0, fr, u0));
      inner += path(`M${X(fr)} ${y}V${o.y0}`, 'dash');
      ends[i].at(X(fr), y);
    });
    Object.assign(chart, { middle: X(0), unit: X(1) - X(0) });
    return [o.y0 + 32, inner];
  });
  const bandText = () => [band.value, band.value + '% of the carrier'], angleText = () => [theta.value, theta.value + '°'];
  const widen = (dx, dy) => band.set(band.value + dx + dy);
  const edges = [-1, 1].map(side => grip(beams.svg, {
    label: side < 0 ? 'Beam at the low edge of the band' : 'Beam at the high edge of the band', shape: 'path', value: bandText, keys: widen,
    move(x, y) {
      const u = Math.sin(Math.atan2(x - disc.cx, disc.cy - y)), u0 = Math.sin(theta.value * DEG);
      if (u * u0 > 0) band.set(200 * clamp(side * (u0 / u - 1), 0, .2));
    }
  }));
  const ends = [-1, 1].map(side => grip(beams.svg, {
    label: side < 0 ? 'Low edge of the band' : 'High edge of the band', value: bandText, keys: widen,
    move: x => band.set(200 * clamp(side * (x - chart.middle) / chart.unit, 0, .2))
  }));
  const aim = grip(beams.svg, {
    label: 'Receiver', value: angleText, keys: dx => theta.set(theta.value + dx),
    move: (x, y) => theta.set(Math.atan2(x - disc.cx, Math.max(1, disc.cy - y)) / DEG)
  });

  /* ---------- 4.2 symbols on the array ---------- */

  const WORD = 'SQUINT', half = (N - 1) / 4; // half the length of the array
  let arrived = 2.3, reach = null; // how far the wave has come in, and where its handle is, as a radius
  const wave = drawing('fig-wave', 'A wave whose symbols are the letters of the word squint crosses an array of 16 antennas; each antenna receives the letter that is on it', w => {
    const R = Math.min(200, w / 2 - 22), k = R / 5, cx = w / 2, cy = R + (w < 520 ? 64 : 44), rim = R + 17;
    const a = theta.value * DEG, s = [Math.sin(a), -Math.cos(a)], q = [Math.cos(a), Math.sin(a)];
    const at = (p, r) => [cx + k * (p * s[0] + r * q[0]), cy + k * (p * s[1] + r * q[1])];
    const long = band.value ? 100 / band.value : 1e4, symbol = p => Math.floor((p + arrived) / long);
    const letter = j => WORD[(j % 6 + 6) % 6];
    if (reach === null || !pulling) reach = rim;
    Object.assign(front, { cx, cy, k, rim, low: .35 * R });

    let strips = '', letters = '';
    for (let j = symbol(-5); j <= symbol(5); j++) {
      const p0 = Math.max(-6, j * long - arrived), p1 = Math.min(6, (j + 1) * long - arrived);
      if (j % 2) strips += `<path fill="var(--shade)" stroke="none" d="${line([at(p0, -6), at(p0, 6), at(p1, 6), at(p1, -6)])}Z"/>`;
      if (p1 < 6) strips += path(line([at(p1, -6), at(p1, 6)]), 'thin');
      // The letter sits in the part of its strip that shows, above the path of the handle.
      const lo = Math.max(p0, half * Math.abs(s[0]) * .3), hi = Math.min(p1, 4.6);
      if (hi - lo > .6) { const [x, y] = at((lo + hi) / 2, a < 0 ? 1.15 : -1.15); letters += `<text class="halo" x="${x}" y="${y + 9}" text-anchor="middle" style="font: 700 26px var(--head); stroke: ${j % 2 ? 'var(--shade)' : '#fff'}">${letter(j)}</text>`; }
    }
    const projected = half * Math.abs(s[0]);
    const antennas = range(N).map(i => (i - (N - 1) / 2) / 2);
    let inner = `<clipPath id="half-disc"><path d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}Z"/></clipPath><g clip-path="url(#half-disc)">${strips}`
      + (projected > .3 ? [-projected, projected].map(p => path(line([at(p, -6), at(p, 6)]), 'dash')).join('') : '') + letters + '</g>'
      + halfDisc(cx, cy, R);
    for (const x of antennas) {
      const j = symbol(x * s[0]);
      inner += `<circle cx="${(cx + k * x).toFixed(1)}" cy="${cy}" r="4" fill="${j % 2 ? 'var(--ink)' : '#fff'}"/>` + text(cx + k * x, cy + 25, letter(j), 'middle', 't');
    }
    // The projected length: from the end antenna that is reached last to the wavefront through the other end.
    if (projected > .55) {
      const side = a > 0 ? -1 : 1, foot = [cx + side * k * half, cy], out = side * 10;
      const away = side * (26 * Math.abs(q[0]) + 8 * Math.abs(q[1]) + 5); // clears the arrow by 5 at any angle
      const from = [foot[0] + out * q[0], foot[1] + out * q[1]], to = [from[0] + 2 * projected * k * s[0], from[1] + 2 * projected * k * s[1]];
      inner += span(from, to) + text((from[0] + to[0]) / 2 + away * q[0], (from[1] + to[1]) / 2 + away * q[1] + 5, `L sin ${THETA}`, 'middle', 'halo');
    }
    // One symbol, to scale. A symbol longer than the figure runs off its edge.
    const bar = Math.min(long * k, w).toFixed(1);
    inner += `<path fill="var(--shade)" d="M${bar} 1H1V12H${bar}${bar < w ? 'z' : ''}"/>` + text(1, 32, `one symbol, ${math('c/W')}`, 'start', 't');
    const tail = at((reach - 6) / k, 0), tip = at((reach - 62) / k, 0);
    inner += `<g stroke="var(--pen)" stroke-width="1.7">${path(arrow(tail, tip, 10))}</g>`;
    hold.at(...at(reach / k, 0));
    return [cy + 36, inner];
  });
  const front = {};
  let pulling = false;
  const hold = grip(wave.svg, {
    label: 'The wave. Left and right turn it, up and down move it', value: angleText,
    keys(dx, dy) { theta.set(theta.value + dx); arrived += dy / 4; wave.redraw(); },
    move(x, y) {
      const dx = x - front.cx, dy = front.cy - y, r = clamp(Math.hypot(dx, dy), front.low, front.rim + 14);
      pulling = true;
      arrived += (reach - r) / front.k;
      reach = r;
      theta.set(Math.atan2(dx, Math.max(1, dy)) / DEG);
      wave.redraw();
    },
    // Let go, and the handle slides back to the rim while the wave stays, ready for the next pull.
    drop() {
      const from = reach;
      tween(260, t => { reach = from + (front.rim - from) * t; pulling = t < 1; wave.redraw(); });
    }
  });

  const refresh = () => {
    const u = Math.abs(Math.sin(theta.value * DEG)), b = band.value / 100;
    show('edge', percent(Math.min(gain(u, b / 2, u), gain(u, -b / 2, u))));
    show('alpha-2', (b * N / 2 * u).toFixed(2));
    beams.redraw();
    wave.redraw();
  };
  theta.watch(refresh);
  band.watch(refresh);

  /* ---------- 4.3 a guess, and the answer ---------- */

  const shares = alpha => SQ_EIG[alpha.toFixed(1)];
  const total = (alpha, chains) => Math.min(1, shares(alpha).slice(0, chains).reduce((a, b) => a + b, 0));
  const dotAt = { x: .5, y: .5 };
  let revealed = 0;
  const guess = drawing('fig-guess', 'The gain of a hybrid array against the number of RF chains: zero with none, full with 128, and your guess in between', w => {
    const o = { x0: 26, x1: w - 14, y0: 208, y1: 34, from: 0, to: 128, ticks: w < 480 ? [0, 64, 128] : [0, 32, 64, 96, 128] };
    const { X, Y, axes } = plot(o);
    // The power law through the dot joins both ends.
    const power = Math.log(dotAt.y) / Math.log(dotAt.x), law = x => x ** power;
    const curve = line(range(257).map(i => { const x = (i / 256) ** 3; return [X(128 * x), Y(law(x))]; }));
    let inner = axes + `<g stroke="var(--pen)">${path(curve)}</g>` + dots([[X(0), Y(0)], [X(128), Y(1)]], 4)
      + text(X(128), Y(1) - 14, 'fully digital', 'end', 't') + text(X(128), o.y0 + 44, 'RF chains', 'end', 't') + text(o.x0 + 8, o.y1 - 14, 'gain', 'start', 't');
    if (revealed) {
      const last = 128 * revealed;
      inner += path(line(range(129).filter(n => n <= last).map(n => [X(n), Y(total(3.3, n))])), 'bold');
    }
    chart.guess = { X, Y, o };
    you.at(X(128 * dotAt.x), Y(dotAt.y));
    return [o.y0 + 52, inner];
  });
  function place(x, y) {
    dotAt.x = clamp(x, .015, .985);
    dotAt.y = clamp(y, .015, .985);
    show('guessed', percent((5 / 128) ** (Math.log(dotAt.y) / Math.log(dotAt.x))));
    guess.redraw();
  }
  const you = grip(guess.svg, {
    label: 'Your guess', value: () => [Math.round(100 * dotAt.y), `${percent(dotAt.y)} of the gain with ${Math.round(128 * dotAt.x)} RF chains`],
    keys: (dx, dy) => place(dotAt.x + .02 * dx, dotAt.y + .02 * dy),
    move(x, y) { const { o } = chart.guess; place((x - o.x0) / (o.x1 - o.x0), (o.y0 - y) / (o.y0 - o.y1)); }
  });
  $('after').hidden = true;
  $('answer').addEventListener('click', () => {
    $('ask').hidden = true;
    $('after').hidden = false;
    $('after').focus({ preventScroll: true });
    tween(900, t => { revealed = t; guess.redraw(); });
  });
  // On paper the answer is always shown.
  addEventListener('beforeprint', () => {
    const before = revealed;
    revealed = 1;
    guess.paint();
    addEventListener('afterprint', () => { revealed = before; guess.paint(); }, { once: true });
  });
  place(.5, .5);

  /* ---------- 4.3 the shares of the directions, and the gain they add up to ---------- */

  const alpha = quantity(3.3, { min: .5, max: 8, step: .1 });
  const chains = quantity(2, { min: 1, max: 12 });
  const symbols = { label: 'Symbols on the array', text: v => v.toFixed(1), px: 5, stops: [.5, 1, 2, 3.3, 5, 8] };
  number('alpha-3', alpha, symbols);
  number('alpha-4', alpha, symbols);
  number('chains-3', chains, { label: 'RF chains' });

  const staircase = drawing('fig-shares', 'Left, the share of the gain in each direction, strongest first. Right, the gain of the best hybrid array against the number of RF chains', w => {
    const wide = w >= 560, H = 150, a = alpha.value, n = chains.value, part = shares(a);
    const left = { x0: 26, x1: wide ? w * .43 : w - 40, y0: 34 + H, y1: 34, from: .3, to: 12.7 };
    const right = wide ? { x0: w * .57, x1: w - 14, y0: 34 + H, y1: 34, from: 0, to: 12, ticks: [0, 4, 8, 12] } : { x0: 26, x1: w - 40, y0: 2 * H + 116, y1: H + 116, from: 0, to: 12, ticks: [0, 4, 8, 12] };
    const L = plot(left), G = plot(right), bar = (left.x1 - left.x0) / 12.4 * .62;
    let inner = L.axes + range(12).map(i => { const h = part[i] * H; return h < .4 ? '' : `<path d="M${(L.X(i + 1) - bar / 2).toFixed(1)} ${left.y0}v${(-h).toFixed(1)}h${bar.toFixed(1)}v${h.toFixed(1)}z" fill="${i < n ? 'var(--ink)' : '#fff'}"/>`; }).join('')
      + (a < 1 ? '' : path(`M${left.x0} ${L.Y(1 / a)}H${L.X(a + .5)}V${left.y0}`, 'dash') + text(L.X(a + .5) + 7, L.Y(1 / a) + 5, `1/${ALPHA}`))
      + text((left.x0 + left.x1) / 2, left.y0 + 24, 'directions', 'middle', 't') + text(left.x0 + 8, left.y1 - 14, 'share of the gain', 'start', 't');
    const sums = range(13).map(m => [G.X(m), G.Y(total(a, m))]);
    inner += G.axes + path(line([[G.X(0), G.Y(0)], [G.X(a), G.Y(1)], [G.X(12), G.Y(1)]]), 'dash') + path(line(sums)) + dots(sums, 2.6)
      + text(right.x1, right.y0 + (wide ? 44 : 44), 'RF chains', 'end', 't') + text(right.x0 + 8, right.y1 - 14, 'gain', 'start', 't');
    pick.at(...sums[n]);
    chart.shares = G;
    return [right.y0 + 52, inner];
  });
  const pick = grip(staircase.svg, {
    label: 'RF chains', value: () => [chains.value, chains.value + ' RF chains'], keys: (dx, dy) => chains.set(chains.value + dx + dy),
    move(x) { const G = chart.shares; chains.set(12 * (x - G.X(0)) / (G.X(12) - G.X(0))); }
  });
  const count = () => { const kept = total(alpha.value, chains.value); show('kept', kept > .985 && kept < .9995 ? (100 * kept).toFixed(1) + '%' : percent(kept)); staircase.redraw(); };
  alpha.watch(count);
  chains.watch(count);

  /* ---------- 4.4 a bank of beams ---------- */

  const bank = quantity(1, { min: 1, max: 10 });
  number('beams-4', bank, { label: 'Beams in the bank' });
  // Gain at the receiver of a beam x beamwidths off it, for 128 antennas.
  const offBeam = x => { const s = Math.sin(Math.PI * x / 128); return Math.abs(s) < 1e-12 ? 1 : (Math.sin(Math.PI * x) / (128 * s)) ** 2; };
  // Beam l of the bank is right at the frequency (l - (n - 1)/2) / alpha, in bandwidths from the carrier.
  const bankAt = f => range(bank.value).map(l => offBeam(l - (bank.value - 1) / 2 - alpha.value * f));
  const slices = drawing('fig-bank', 'The gain across the band with a bank of beams, each covering a slice of the band', w => {
    const o = { x0: 26, x1: w - 14, y0: 180, y1: 34, from: -.7, to: .7 }, { X, Y, axes } = plot(o), n = bank.value, a = alpha.value;
    const fs = range(401).map(i => i / 400 - .5), values = fs.map(bankAt);
    const mean = values.reduce((sum, v, i) => sum + v.reduce((x, y) => x + y, 0) * (i % 400 ? 1 : .5), 0) / 400;
    show('mean', percent(Math.min(1, mean)));
    show('beams', n > 1 ? 'beams' : 'beam');
    let inner = axes + range(n).map(l => path(line(fs.map((f, i) => [X(f), Y(values[i][l])])), 'thin')).join('')
      + path(line(fs.map((f, i) => [X(f), Y(Math.min(1, values[i].reduce((x, y) => x + y, 0)))])), 'bold')
      + path(`M${X(-.5)} ${Y(mean)}H${X(.5)}`, 'dash') + text(X(.5) + 8, Y(mean) + 5, 'average', 'start', 't')
      + text(o.x0 + 8, o.y1 - 14, 'gain', 'start', 't')
      + [[-.5, fc(' − W/2')], [0, fc()], [.5, fc(' + W/2')]].map(([f, t]) => path(`M${X(f)} ${o.y0}v5`) + text(X(f), o.y0 + 22, t, 'middle')).join('');
    // The ruler: one slice per beam.
    const y = o.y0 + 50, border = i => X(clamp((i - n / 2) / a, -.7, .7));
    inner += path(`M${border(0)} ${y}H${border(n)}`) + range(n + 1).map(i => path(`M${border(i)} ${y - 5}v10`)).join('')
      + text(X(0), y + 26, n > 1 ? `${math(n)} slices, ${math('W/' + ALPHA)} each` : `one slice, ${math('W/' + ALPHA)}`, 'middle', 't halo');
    tips[0].at(border(0), y);
    tips[1].at(border(n), y);
    chart.bank = { X };
    return [y + 34, inner];
  });
  const tips = [-1, 1].map(side => grip(slices.svg, {
    label: 'End of the bank of beams', value: () => [bank.value, bank.value + (bank.value > 1 ? ' beams' : ' beam')], keys: (dx, dy) => bank.set(bank.value + dx + dy),
    move(x) { const { X } = chart.bank; bank.set(2 * alpha.value * Math.max(0, side * (x - X(0)) / (X(1) - X(0)))); }
  }));
  alpha.watch(slices.redraw);
  bank.watch(slices.redraw);

  /* ---------- 4.5 the shadow of a planar array ---------- */

  const azimuth = quantity(20, { min: 0, max: 359 });
  number('azimuth', azimuth, { label: 'Azimuth', text: v => v + '°', px: 3, stops: [0, 20, 45, 90, 135, 180, 225, 270, 315] });
  const center = {};
  const shadow = drawing('fig-planar', 'A square array of 16 by 16 antennas from above, crossed by a wave, and its shadow along the wave', w => {
    const R = Math.min(130, w / 2 - 70), k = R / 6.8, cx = w / 2, cy = R + 40, a = azimuth.value * DEG, long = 5;
    const s = [Math.cos(a), -Math.sin(a)], q = [Math.sin(a), Math.cos(a)];
    const at = (p, r) => [cx + k * (p * s[0] + r * q[0]), cy + k * (p * s[1] + r * q[1])];
    const reachOut = 4 * (Math.abs(s[0]) + Math.abs(s[1]));
    Object.assign(center, { cx, cy });
    let strips = '';
    for (let j = -2; j < 2; j++) {
      if (j % 2) strips += `<path fill="var(--shade)" stroke="none" d="${line([at(j * long, -8), at(j * long, 8), at((j + 1) * long, 8), at((j + 1) * long, -8)])}Z"/>`;
      strips += path(line([at(j * long, -8), at(j * long, 8)]), 'thin');
    }
    const side = -(R + 20) / k;
    let inner = `<clipPath id="disc"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><g clip-path="url(#disc)">${strips}</g><circle class="thin" cx="${cx}" cy="${cy}" r="${R}"/>`
      + dots(range(256).map(i => [cx + k * ((i % 16) - 7.5) / 2, cy + k * (Math.floor(i / 16) - 7.5) / 2]), 1.7)
      + [-reachOut, reachOut].map(p => path(line([at(p, side - .4), at(p, 5)]), 'dash')).join('') + span(at(-reachOut, side), at(reachOut, side));
    const [x, y] = at(0, side - (8 + 26 * Math.abs(q[0]) + 6 * Math.abs(q[1])) / k); // 8 pixels off the arrow at any angle
    inner += text(x, y + 6, 'shadow', 'middle', 't')
      + `<g stroke="var(--pen)" stroke-width="1.7">${path(arrow(at((R + 11) / k, 0), at((R - 38) / k, 0), 10))}</g>`;
    around.at(...at((R + 17) / k, 0));
    show('alpha-5', (8 * .2 * (Math.abs(s[0]) + Math.abs(s[1]))).toFixed(2));
    return [2 * R + 80, inner];
  });
  const around = grip(shadow.svg, {
    label: 'Direction of the wave', value: () => [azimuth.value, azimuth.value + '°'], keys: (dx, dy) => azimuth.set((azimuth.value + dx + dy + 360) % 360),
    move: (x, y) => azimuth.set((Math.round(Math.atan2(center.cy - y, x - center.cx) / DEG) + 360) % 360)
  });
  azimuth.watch(shadow.redraw);
})();
