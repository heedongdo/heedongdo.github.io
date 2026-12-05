'use strict';

// Data: the largest eigenvalues of the band-averaged channel B, entries sinc(alpha (n - n') / N),
// divided by N, for a 128-element ULA and alpha = 0.5, 0.6, ..., 8 (scratchpad sqeig.py).
const SQ_EIG = {"0.5":[0.9356,0.0637,0.0007,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.6":[0.9097,0.0888,0.0015,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.7":[0.8808,0.1163,0.0028,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.8":[0.8497,0.1455,0.0048,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"0.9":[0.817,0.1753,0.0076,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.0":[0.7834,0.205,0.0114,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.1":[0.7495,0.2338,0.0163,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.2":[0.7158,0.2609,0.0226,0.0006,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.3":[0.6829,0.2857,0.0304,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.4":[0.6509,0.3079,0.0396,0.0016,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.5":[0.6203,0.327,0.0503,0.0024,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.6":[0.5911,0.3429,0.0625,0.0035,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.7":[0.5635,0.3555,0.0759,0.0049,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.8":[0.5376,0.3649,0.0905,0.0068,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"1.9":[0.5133,0.3713,0.1058,0.0093,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.0":[0.4905,0.3748,0.1218,0.0123,0.0005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.1":[0.4693,0.3758,0.1379,0.0161,0.0008,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.2":[0.4496,0.3747,0.154,0.0207,0.0011,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.3":[0.4312,0.3716,0.1695,0.0261,0.0016,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.4":[0.4141,0.367,0.1842,0.0324,0.0022,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.5":[0.3981,0.3612,0.1979,0.0396,0.003,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.6":[0.3833,0.3545,0.2103,0.0477,0.0041,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.7":[0.3694,0.3471,0.2212,0.0567,0.0054,0.0003,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.8":[0.3564,0.3392,0.2305,0.0664,0.007,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"2.9":[0.3443,0.3311,0.2382,0.0767,0.0091,0.0005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.0":[0.333,0.3229,0.2442,0.0875,0.0116,0.0007,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.1":[0.3223,0.3146,0.2487,0.0986,0.0146,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.2":[0.3123,0.3065,0.2517,0.1098,0.0182,0.0014,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.3":[0.3029,0.2985,0.2534,0.1209,0.0224,0.0018,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.4":[0.294,0.2907,0.2539,0.1316,0.0272,0.0025,0.0001,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.5":[0.2856,0.2831,0.2533,0.1419,0.0327,0.0032,0.0002,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.6":[0.2777,0.2758,0.2518,0.1514,0.0388,0.0042,0.0003,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.7":[0.2702,0.2688,0.2496,0.1601,0.0455,0.0054,0.0004,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.8":[0.2631,0.2621,0.2468,0.1679,0.0528,0.0068,0.0005,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"3.9":[0.2564,0.2556,0.2435,0.1747,0.0605,0.0086,0.0006,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"4.0":[0.25,0.2494,0.2399,0.1805,0.0687,0.0107,0.0009,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"4.1":[0.2439,0.2434,0.236,0.1852,0.077,0.0133,0.0011,0.0001,0.0,0.0,0.0,0.0,0.0,0.0],"4.2":[0.2381,0.2378,0.2319,0.1888,0.0856,0.0162,0.0015,0.0001,0.0,0.0,0.0,0.0,0.0,0.0],"4.3":[0.2326,0.2323,0.2278,0.1916,0.0941,0.0196,0.002,0.0001,0.0,0.0,0.0,0.0,0.0,0.0],"4.4":[0.2273,0.2271,0.2236,0.1934,0.1025,0.0235,0.0025,0.0002,0.0,0.0,0.0,0.0,0.0,0.0],"4.5":[0.2222,0.2221,0.2194,0.1944,0.1105,0.0279,0.0033,0.0002,0.0,0.0,0.0,0.0,0.0,0.0],"4.6":[0.2174,0.2173,0.2152,0.1947,0.1182,0.0328,0.0041,0.0003,0.0,0.0,0.0,0.0,0.0,0.0],"4.7":[0.2128,0.2127,0.2111,0.1943,0.1253,0.0382,0.0052,0.0004,0.0,0.0,0.0,0.0,0.0,0.0],"4.8":[0.2083,0.2083,0.207,0.1934,0.1319,0.044,0.0065,0.0005,0.0,0.0,0.0,0.0,0.0,0.0],"4.9":[0.2041,0.204,0.2031,0.1921,0.1377,0.0501,0.0081,0.0007,0.0,0.0,0.0,0.0,0.0,0.0],"5.0":[0.2,0.2,0.1992,0.1904,0.1428,0.0566,0.0099,0.0009,0.0001,0.0,0.0,0.0,0.0,0.0],"5.1":[0.1961,0.1961,0.1955,0.1885,0.1472,0.0634,0.0121,0.0012,0.0001,0.0,0.0,0.0,0.0,0.0],"5.2":[0.1923,0.1923,0.1919,0.1863,0.1508,0.0702,0.0146,0.0016,0.0001,0.0,0.0,0.0,0.0,0.0],"5.3":[0.1887,0.1887,0.1883,0.1839,0.1536,0.0771,0.0175,0.002,0.0002,0.0,0.0,0.0,0.0,0.0],"5.4":[0.1852,0.1852,0.1849,0.1814,0.1558,0.0839,0.0208,0.0025,0.0002,0.0,0.0,0.0,0.0,0.0],"5.5":[0.1818,0.1818,0.1816,0.1789,0.1574,0.0905,0.0244,0.0032,0.0003,0.0,0.0,0.0,0.0,0.0],"5.6":[0.1786,0.1786,0.1784,0.1763,0.1584,0.0969,0.0285,0.004,0.0003,0.0,0.0,0.0,0.0,0.0],"5.7":[0.1754,0.1754,0.1753,0.1736,0.1588,0.1029,0.033,0.005,0.0005,0.0,0.0,0.0,0.0,0.0],"5.8":[0.1724,0.1724,0.1723,0.171,0.1588,0.1084,0.0378,0.0062,0.0006,0.0,0.0,0.0,0.0,0.0],"5.9":[0.1695,0.1695,0.1694,0.1684,0.1584,0.1135,0.0429,0.0076,0.0008,0.0001,0.0,0.0,0.0,0.0],"6.0":[0.1667,0.1667,0.1666,0.1658,0.1577,0.118,0.0483,0.0092,0.001,0.0001,0.0,0.0,0.0,0.0],"6.1":[0.1639,0.1639,0.1639,0.1633,0.1567,0.1219,0.0539,0.0111,0.0013,0.0001,0.0,0.0,0.0,0.0],"6.2":[0.1613,0.1613,0.1613,0.1608,0.1555,0.1253,0.0596,0.0133,0.0016,0.0001,0.0,0.0,0.0,0.0],"6.3":[0.1587,0.1587,0.1587,0.1583,0.1541,0.1281,0.0653,0.0158,0.002,0.0002,0.0,0.0,0.0,0.0],"6.4":[0.1562,0.1562,0.1562,0.156,0.1525,0.1303,0.0711,0.0186,0.0025,0.0002,0.0,0.0,0.0,0.0],"6.5":[0.1538,0.1538,0.1538,0.1536,0.1509,0.1321,0.0767,0.0218,0.0031,0.0003,0.0,0.0,0.0,0.0],"6.6":[0.1515,0.1515,0.1515,0.1513,0.1492,0.1333,0.0821,0.0253,0.0039,0.0004,0.0,0.0,0.0,0.0],"6.7":[0.1493,0.1493,0.1492,0.1491,0.1474,0.1341,0.0872,0.0291,0.0048,0.0005,0.0,0.0,0.0,0.0],"6.8":[0.1471,0.1471,0.1471,0.147,0.1456,0.1346,0.092,0.0332,0.0058,0.0006,0.0,0.0,0.0,0.0],"6.9":[0.1449,0.1449,0.1449,0.1448,0.1438,0.1347,0.0964,0.0375,0.0071,0.0008,0.0001,0.0,0.0,0.0],"7.0":[0.1429,0.1429,0.1429,0.1428,0.142,0.1345,0.1004,0.0421,0.0086,0.001,0.0001,0.0,0.0,0.0],"7.1":[0.1408,0.1408,0.1408,0.1408,0.1401,0.134,0.104,0.0469,0.0102,0.0013,0.0001,0.0,0.0,0.0],"7.2":[0.1389,0.1389,0.1389,0.1389,0.1383,0.1333,0.1071,0.0518,0.0122,0.0016,0.0001,0.0,0.0,0.0],"7.3":[0.137,0.137,0.137,0.137,0.1366,0.1325,0.1097,0.0567,0.0144,0.002,0.0002,0.0,0.0,0.0],"7.4":[0.1351,0.1351,0.1351,0.1351,0.1348,0.1315,0.1119,0.0616,0.0169,0.0025,0.0002,0.0,0.0,0.0],"7.5":[0.1333,0.1333,0.1333,0.1333,0.1331,0.1304,0.1137,0.0665,0.0197,0.003,0.0003,0.0,0.0,0.0],"7.6":[0.1316,0.1316,0.1316,0.1316,0.1314,0.1293,0.115,0.0712,0.0227,0.0037,0.0004,0.0,0.0,0.0],"7.7":[0.1299,0.1299,0.1299,0.1299,0.1297,0.128,0.116,0.0757,0.026,0.0046,0.0005,0.0,0.0,0.0],"7.8":[0.1282,0.1282,0.1282,0.1282,0.1281,0.1267,0.1167,0.0799,0.0296,0.0055,0.0006,0.0001,0.0,0.0],"7.9":[0.1266,0.1266,0.1266,0.1266,0.1265,0.1254,0.117,0.0838,0.0334,0.0067,0.0008,0.0001,0.0,0.0],"8.0":[0.125,0.125,0.125,0.125,0.1249,0.1241,0.1171,0.0874,0.0374,0.008,0.001,0.0001,0.0,0.0]};

// Explainer widgets for "How many RF chains prevent beam squint?". Each canvas is drawn in a
// fixed logical coordinate system (data-w × data-h, or data-nw × data-nh on narrow screens)
// and scaled to its displayed width. Math labels are HTML spans over the canvas.

const $ = (selector, root = document) => root.querySelector(selector);
const C = { fg: '#202825', mut: '#5d6964', line: '#d7dcd3', acc: '#005f59', red: '#b5492b', blu: '#2f5f86', bar: '#c3c9c4' };
const TAU = 2 * Math.PI;
const DEG = Math.PI / 180;
const FONT = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const tex = String.raw;

/* ---------- canvas helpers ---------- */

function prep(canvas) {
  const g = canvas.getContext('2d');
  const holder = canvas.closest('.sq-overlay');
  let width = -1;
  g.fit = () => {
    const now = canvas.clientWidth;
    if (now === width) return;
    width = now;
    g.narrow = Boolean(canvas.dataset.nw) && now > 0 && now < 560;
    g.W = Number(g.narrow ? canvas.dataset.nw : canvas.dataset.w);
    g.H = Number(g.narrow ? canvas.dataset.nh : canvas.dataset.h);
    canvas.style.aspectRatio = `${g.W} / ${g.H}`;
    const shown = now || g.W;
    const density = window.devicePixelRatio || 1;
    const scale = shown / g.W;
    canvas.width = Math.round(shown * density);
    canvas.height = Math.round(shown * g.H / g.W * density);
    g.setTransform(density * scale, 0, 0, density * scale, 0, 0);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (holder) holder.style.setProperty('--sq-scale', scale);
  };
  g.fit();
  return g;
}
function path(g, points, close) {
  g.beginPath();
  points.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  if (close) g.closePath();
}
function line(g, a, b, color, width, dash) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width || 1;
  if (dash) g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.restore();
}
function stroke(g, points, color, width, dash) {
  g.save();
  path(g, points);
  g.strokeStyle = color;
  g.lineWidth = width || 1;
  if (dash) g.setLineDash(dash);
  g.stroke();
  g.restore();
}
function dot(g, p, radius, fill, edge, width) {
  g.beginPath();
  g.arc(p[0], p[1], radius, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (edge) { g.strokeStyle = edge; g.lineWidth = width || 1; g.stroke(); }
}
function text(g, value, x, y, o = {}) {
  g.save();
  g.font = `${o.w || ''} ${o.size || 14}px ${FONT}`;
  g.fillStyle = o.col || C.fg;
  g.textAlign = o.al || 'center';
  g.textBaseline = o.bl || 'middle';
  if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.fillText(value, 0, 0); } else g.fillText(value, x, y);
  g.restore();
}
function arrowHead(g, tip, from, color, size = 10) {
  const t = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
  path(g, [tip, [tip[0] - size * Math.cos(t - 0.42), tip[1] - size * Math.sin(t - 0.42)], [tip[0] - size * Math.cos(t + 0.42), tip[1] - size * Math.sin(t + 0.42)]], true);
  g.fillStyle = color;
  g.fill();
}
// A dimension line with arrowheads at both ends.
function span(g, a, b, color) {
  line(g, a, b, color, 1.4);
  arrowHead(g, a, b, color, 8);
  arrowHead(g, b, a, color, 8);
}
// Axes: frame ticks and grid. o = { x0, x1, y0, y1, xr, yr, xt, yt, yl }
function axes(g, o) {
  const X = (v) => o.x0 + (v - o.xr[0]) / (o.xr[1] - o.xr[0]) * (o.x1 - o.x0);
  const Y = (v) => o.y0 - (v - o.yr[0]) / (o.yr[1] - o.yr[0]) * (o.y0 - o.y1);
  for (const v of o.yt || []) {
    line(g, [o.x0, Y(v)], [o.x1, Y(v)], v === o.yr[0] ? C.fg : C.line, 1);
    text(g, String(v), o.x0 - 8, Y(v), { size: 13, al: 'right', col: C.mut });
  }
  line(g, [o.x0, o.y0], [o.x0, o.y1], C.fg, 1);
  for (const v of o.xt || []) {
    line(g, [X(v), o.y0], [X(v), o.y0 + 5], C.fg, 1);
    text(g, String(v), X(v), o.y0 + 17, { size: 13, col: C.mut });
  }
  if (o.yl) text(g, o.yl, o.x0 - 40, (o.y0 + o.y1) / 2, { size: 14, rot: -Math.PI / 2 });
  return { X, Y };
}

// Math labels over a canvas. defs: { key: [tex, class] }. Each label gets .at(x, y) in logical units.
function labels(canvas, defs) {
  const holder = canvas.closest('.sq-overlay');
  const out = {};
  for (const [key, [content, cls]] of Object.entries(defs)) {
    const el = document.createElement('span');
    el.className = `sq-label ${cls || ''}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = content;
    holder.append(el);
    el.at = (g, x, y, show = true) => {
      el.hidden = !show;
      el.style.left = `${(100 * x) / g.W}%`;
      el.style.top = `${(100 * y) / g.H}%`;
    };
    el.num = el.querySelector('.sq-num');
    out[key] = el;
  }
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([holder]);
  return out;
}

// A slider with its <output>; format turns the value into the shown text.
function slider(id, format, onInput) {
  const input = $(`#${id}`);
  const output = $(`#${id}-value`);
  const sync = () => {
    output.textContent = format(Number(input.value));
    input.setAttribute('aria-valuetext', output.textContent);
  };
  sync();
  input.addEventListener('input', () => { sync(); onInput(); });
  return () => Number(input.value);
}

/* ---------- drawing loop, only for widgets on screen ---------- */

const widgets = [];
function register(element, draw, animated = () => false) {
  const widget = { element, draw, animated, visible: false, dirty: true };
  widgets.push(widget);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { widget.visible = entry.isIntersecting; if (widget.visible) widget.dirty = true; }).observe(element);
  } else widget.visible = true;
  return widget;
}
let lastTime = performance.now();
let clock = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  clock += dt;
  for (const widget of widgets) {
    if (!widget.visible) continue;
    if (widget.animated() || widget.dirty) {
      widget.dirty = false;
      widget.draw();
    }
  }
  requestAnimationFrame(frame);
}
window.addEventListener('resize', () => { for (const widget of widgets) widget.dirty = true; });

/* ---------- 1. the beam at the center and the edges of the band ---------- */

// Gain of an N-element half-wavelength ULA, set at f_c toward u0 = sin(theta), in direction u
// at relative frequency fr = (f - f_c) / f_c: the channel phase grows with (1 + fr), the phase
// shifters do not.
function arrayGain(N, u, fr, u0) {
  const x = Math.PI * ((1 + fr) * u - u0);
  const s = Math.sin(x / 2);
  if (Math.abs(s) < 1e-9) return 1;
  const v = Math.sin((N * x) / 2) / (N * s);
  return v * v;
}

function patternWidget() {
  const canvas = $('#sq-pattern');
  const g = prep(canvas);
  const N = 16;
  const widget = register(canvas, draw);
  const bw = slider('sq-pattern-bw', (v) => `${v}%`, () => { widget.dirty = true; });
  const dir = slider('sq-pattern-dir', (v) => `${v}°`, () => { widget.dirty = true; });
  const L = labels(canvas, {
    lo: [tex`\(f_c-\tfrac{W}{2}\)`, 'sq-left sq-lo'],
    mid: [tex`\(f_c\)`, 'sq-left'],
    hi: [tex`\(f_c+\tfrac{W}{2}\)`, 'sq-left sq-hi'],
    t0: [tex`\(0.8f_c\)`],
    t1: [tex`\(f_c\)`],
    t2: [tex`\(1.2f_c\)`],
  });
  const BANDS = [[-0.5, C.blu, 'lo'], [0, C.fg, 'mid'], [0.5, C.red, 'hi']];

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const b = bw() / 100;
    const th = dir() * DEG;
    const u0 = Math.sin(th);
    const P = g.narrow ? { cx: 230, cy: 262, R: 190 } : { cx: 222, cy: 262, R: 190 };
    const at = (a, r) => [P.cx + r * Math.sin(a), P.cy - r * Math.cos(a)];

    // Polar grid, the array, and the receiver.
    for (const r of [0.5, 1]) {
      g.beginPath();
      g.arc(P.cx, P.cy, P.R * r, Math.PI, TAU);
      g.strokeStyle = C.line;
      g.lineWidth = 1;
      g.stroke();
    }
    for (const d of [-60, -30, 0, 30, 60]) {
      line(g, [P.cx, P.cy], at(d * DEG, P.R), C.line, 1);
      const q = at(d * DEG, P.R + 17);
      text(g, `${d}°`, q[0], q[1], { size: 12, col: C.mut });
    }
    for (let n = 0; n < N; n += 1) dot(g, [P.cx - 45 + (90 * n) / (N - 1), P.cy + 12], 2.6, C.fg);
    text(g, 'array', P.cx, P.cy + 30, { size: 13, col: C.mut });

    // The beam at the low edge, the center, and the high edge of the band.
    const peaks = {};
    for (const [k, col, key] of BANDS) {
      const fr = k * b;
      if (key !== 'mid' && b === 0) { peaks[key] = null; continue; }
      const pts = [];
      for (let i = 0; i <= 900; i += 1) {
        const a = -Math.PI / 2 + (Math.PI * i) / 900;
        pts.push(at(a, P.R * arrayGain(N, Math.sin(a), fr, u0)));
      }
      path(g, pts, true);
      g.fillStyle = col === C.fg ? 'rgba(32, 40, 37, 0.06)' : col === C.blu ? 'rgba(47, 95, 134, 0.08)' : 'rgba(181, 73, 43, 0.08)';
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = key === 'mid' ? 2.4 : 2;
      g.stroke();
      peaks[key] = Math.asin(Math.max(-1, Math.min(1, u0 / (1 + fr))));
    }
    const rx = at(th, P.R + 12);
    line(g, [P.cx, P.cy], at(th, P.R + 2), C.mut, 1, [4, 4]);
    path(g, [[rx[0], rx[1] + 9], [rx[0] - 9, rx[1] - 8], [rx[0] + 9, rx[1] - 8]], true);
    g.fillStyle = '#fff';
    g.fill();
    g.strokeStyle = C.fg;
    g.lineWidth = 1.8;
    g.stroke();

    // Key, top left, outside the half disc.
    BANDS.forEach(([, col, key], i) => {
      const y = 16 + 24 * i;
      line(g, [14, y], [38, y], col, key === 'mid' ? 2.4 : 2);
      L[key].at(g, 46, y, key === 'mid' || b > 0);
    });

    // Gain toward the receiver across the band.
    const F = g.narrow ? { x0: 80, x1: 430, y0: 500, y1: 345 } : { x0: 510, x1: 705, y0: 230, y1: 72 };
    const ax = axes(g, { ...F, xr: [-0.2, 0.2], yr: [0, 1.05], yt: [0, 0.5, 1], yl: 'gain toward receiver' });
    g.fillStyle = 'rgba(32, 40, 37, 0.07)';
    g.fillRect(ax.X(-b / 2), F.y1, ax.X(b / 2) - ax.X(-b / 2), F.y0 - F.y1);
    const curve = [];
    for (let i = 0; i <= 400; i += 1) {
      const fr = -0.2 + (0.4 * i) / 400;
      curve.push([ax.X(fr), ax.Y(arrayGain(N, u0, fr, u0))]);
    }
    stroke(g, curve, C.fg, 2);
    for (const [k, col] of BANDS) dot(g, [ax.X(k * b), ax.Y(arrayGain(N, u0, k * b, u0))], 5, col, '#fff', 1.5);
    [-0.2, 0, 0.2].forEach((v, i) => {
      line(g, [ax.X(v), F.y0], [ax.X(v), F.y0 + 5], C.fg, 1);
      L[`t${i}`].at(g, ax.X(v), F.y0 + 19);
    });
    text(g, 'frequency', (F.x0 + F.x1) / 2, F.y0 + 44, { size: 14 });
  }
}

/* ---------- 2. symbols on the array ---------- */

function symbolsWidget() {
  const canvas = $('#sq-symbols');
  const g = prep(canvas);
  const N = 16;
  const widget = register(canvas, draw, () => !reduceMotion);
  const bw = slider('sq-symbols-bw', (v) => `${v}%`, () => { widget.dirty = true; });
  const dir = slider('sq-symbols-dir', (v) => `${v}°`, () => { widget.dirty = true; });
  const L = labels(canvas, {
    sym: [tex`one symbol, \(c/W\)`, 'sq-left'],
    alpha: [tex`\(\alpha={}\)<span class="sq-num"></span> symbols on the array`, 'sq-right'],
    proj: [tex`\(L\sin\theta\)`],
  });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const b = bw() / 100;
    const th = dir() * DEG;
    const len = 1 / b; // one symbol, c/W, in wavelengths
    const A = g.narrow ? { cx: 230, cy: 345, k: 30, top: 64 } : { cx: 360, cy: 245, k: 37.5, top: 64 };
    const s = [Math.sin(th), -Math.cos(th)]; // toward the transmitter
    const q = [Math.cos(th), Math.sin(th)]; // along the wavefronts
    const pt = (p, r) => [A.cx + A.k * (p * s[0] + r * q[0]), A.cy + A.k * (p * s[1] + r * q[1])];
    const offset = reduceMotion ? len * 0.35 : (clock * 2.2) % len;

    // Symbols: bands between the wavefronts p = j len - offset, clipped to the half plane above the array.
    g.save();
    g.beginPath();
    g.rect(0, A.top, g.W, A.cy - A.top);
    g.clip();
    const far = Math.hypot(g.W, g.H) / A.k;
    for (let j = Math.floor(-far / len) - 1; j <= Math.ceil(far / len) + 1; j += 1) {
      const p0 = j * len - offset;
      path(g, [pt(p0, -far), pt(p0, far), pt(p0 + len, far), pt(p0 + len, -far)], true);
      g.fillStyle = j % 2 ? 'rgba(0, 95, 89, 0.06)' : 'rgba(0, 95, 89, 0.2)';
      g.fill();
      line(g, pt(p0, -far), pt(p0, far), 'rgba(0, 95, 89, 0.35)', 1);
    }
    // Wavefronts through the two end antennas.
    const xs = Array.from({ length: N }, (_, n) => (n - (N - 1) / 2) * 0.5);
    for (const x of [xs[0], xs[N - 1]]) {
      const p = x * Math.sin(th);
      line(g, pt(p, -far), pt(p, far), C.fg, 1.2, [5, 5]);
    }
    g.restore();

    // The array: each antenna takes the shade of the symbol it is receiving.
    line(g, [A.cx - A.k * 4.2, A.cy], [A.cx + A.k * 4.2, A.cy], C.line, 1);
    for (const x of xs) {
      const j = Math.floor((x * Math.sin(th) + offset) / len);
      dot(g, [A.cx + A.k * x, A.cy], 6, j % 2 ? '#e3eeeb' : '#5f9690', C.fg, 1.3);
    }
    text(g, 'array', A.cx, A.cy + 24, { size: 13, col: C.mut });

    // Direction of travel, along the line through the middle of the array.
    const reach = Math.min((A.cy - A.top - 16) / (A.k * Math.max(Math.cos(th), 0.05)), (g.W / 2 - 24) / (A.k * Math.max(Math.abs(Math.sin(th)), 0.05)));
    const tail = pt(reach, 0);
    const tip = pt(reach - 2.4, 0);
    line(g, tail, tip, C.fg, 2);
    arrowHead(g, tip, tail, C.fg, 11);

    // Projected length: from the far end antenna, along the wave, to the wavefront of the near end.
    const proj = (N - 1) * 0.5 * Math.abs(Math.sin(th));
    const far0 = th >= 0 ? xs[0] : xs[N - 1];
    const start = [A.cx + A.k * far0, A.cy];
    const end = [start[0] + A.k * proj * s[0], start[1] + A.k * proj * s[1]];
    if (proj * A.k > 22) {
      const off = (th >= 0 ? -1 : 1) * 16;
      const a = [start[0] + off * q[0], start[1] + off * q[1]];
      const e = [end[0] + off * q[0], end[1] + off * q[1]];
      span(g, a, e, C.fg);
      const m = [(a[0] + e[0]) / 2 + 2.2 * off * q[0], (a[1] + e[1]) / 2 + 2.2 * off * q[1]];
      L.proj.at(g, m[0], m[1]);
    } else L.proj.at(g, 0, 0, false);

    // Scale bar of one symbol, and the count.
    const bar = Math.min(len * A.k, g.W * 0.5);
    g.fillStyle = 'rgba(0, 95, 89, 0.2)';
    g.fillRect(16, 16, bar, 12);
    g.strokeStyle = 'rgba(0, 95, 89, 0.6)';
    g.lineWidth = 1;
    g.strokeRect(16, 16, bar, 12);
    L.sym.at(g, 16, 44);
    const alpha = (N / 2) * b * Math.abs(Math.sin(th));
    L.alpha.num.textContent = alpha.toFixed(2);
    L.alpha.at(g, g.W - 14, g.narrow ? 44 : 22);
  }
}

/* ---------- 3a. from no RF chain to one per antenna ---------- */

function questionWidget() {
  const canvas = $('#sq-question');
  const g = prep(canvas);
  const N = 128;
  const ALPHA = 3.3;
  const widget = register(canvas, draw);
  const button = $('#sq-question-show');
  const status = $('#sq-question-status');
  const L = labels(canvas, {
    xr: [tex`RF chains \(N_{\mathrm{RF}}\)`],
    full: [tex`fully digital, \(N_{\mathrm{RF}}=N\)`, 'sq-right'],
    knee: [tex`\(N_{\mathrm{RF}}\approx\alpha\)`, 'sq-left'],
  });
  // The answer, and the paragraph that tells it, wait for the reader.
  const after = $('#sq-question-after');
  after.hidden = true;
  let shown = false;
  button.addEventListener('click', () => {
    shown = true;
    button.hidden = true;
    button.closest('.sq-controls').classList.add('is-done');
    after.hidden = false;
    status.textContent = 'The gain rises steeply over the first few RF chains and is flat beyond about 3.3.';
    widget.dirty = true;
  });
  // Gain with n chains: the n largest shares, which add up to 1 well before the 14 stored.
  const ev = eigOf(ALPHA);
  const gainAt = (n) => Math.min(1, ev.slice(0, Math.min(n, ev.length)).reduce((x, y) => x + y, 0) + (n > ev.length ? 1 : 0));

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const F = g.narrow ? { x0: 80, x1: 430, y0: 270, y1: 40 } : { x0: 90, x1: 690, y0: 235, y1: 40 };
    const ax = axes(g, { ...F, xr: [0, N], yr: [0, 1.05], xt: [0, 32, 64, 96, 128], yt: [0, 0.5, 1], yl: 'gain relative to digital' });
    L.xr.at(g, (F.x0 + F.x1) / 2, F.y0 + 42);
    if (shown) {
      const pts = [];
      for (let n = 0; n <= N; n += 1) pts.push([ax.X(n), ax.Y(gainAt(n))]);
      stroke(g, pts, C.acc, 2.6);
      const k = [ax.X(ALPHA), ax.Y(1)];
      line(g, [k[0] + 4, k[1] + 4], [k[0] + 40, k[1] + 40], C.mut, 1);
      L.knee.at(g, k[0] + 44, k[1] + 46);
    } else {
      L.knee.at(g, 0, 0, false);
      text(g, '?', ax.X(N / 2), ax.Y(0.5), { size: 72, col: C.acc, w: 600 });
    }
    dot(g, [ax.X(0), ax.Y(0)], 6.5, C.acc, '#fff', 1.6);
    dot(g, [ax.X(N), ax.Y(1)], 6.5, C.acc, '#fff', 1.6);
    L.full.at(g, ax.X(N) - 4, ax.Y(1) - 20);
  }
}

/* ---------- 3. the strongest directions, and the gain of the best hybrid array ---------- */

const eigOf = (alpha) => SQ_EIG[(Math.round(alpha * 10) / 10).toFixed(1)];

function eigenWidget() {
  const canvas = $('#sq-eigen');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const alphaIn = slider('sq-eigen-alpha', (v) => v.toFixed(1), () => { widget.dirty = true; });
  const nrfIn = slider('sq-eigen-nrf', String, () => { widget.dirty = true; });
  const L = labels(canvas, {
    inv: [tex`\(1/\alpha\)`, 'sq-left'],
    lim: [tex`\(\min(N_{\mathrm{RF}}/\alpha,1)\)`, 'sq-left'],
    xr: [tex`RF chains \(N_{\mathrm{RF}}\)`],
  });
  const K = 12;

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const alpha = alphaIn();
    const nrf = nrfIn();
    const ev = eigOf(alpha);
    const A = g.narrow ? { x0: 80, x1: 420, y0: 230, y1: 30 } : { x0: 80, x1: 330, y0: 240, y1: 40 };
    const B = g.narrow ? { x0: 80, x1: 420, y0: 500, y1: 320 } : { x0: 450, x1: 690, y0: 240, y1: 40 };

    // Left: shares, strongest first.
    const a = axes(g, { ...A, xr: [0.4, K + 0.6], yr: [0, 1], yt: [0, 0.5, 1], yl: 'share of gain' });
    const w = ((A.x1 - A.x0) / K) * 0.66;
    for (let k = 1; k <= K; k += 1) {
      const h = Math.max(0, a.Y(0) - a.Y(ev[k - 1]));
      g.fillStyle = k <= nrf ? C.acc : C.bar;
      g.fillRect(a.X(k) - w / 2, A.y0 - h, w, h);
    }
    line(g, [A.x0, a.Y(1 / alpha)], [A.x1, a.Y(1 / alpha)], C.fg, 1.2, [5, 4]);
    L.inv.at(g, A.x1 + 6, a.Y(1 / alpha));
    text(g, 'directions, strongest first', (A.x0 + A.x1) / 2, A.y0 + 22, { size: 14 });

    // Right: gain versus RF chains.
    const xt = [0, 2, 4, 6, 8, 10, 12];
    const b = axes(g, { ...B, xr: [0, 12], yr: [0, 1.05], xt, yt: [0, 0.5, 1], yl: 'gain relative to digital' });
    const lim = [];
    for (let i = 0; i <= 240; i += 1) {
      const x = (12 * i) / 240;
      lim.push([b.X(x), b.Y(Math.min(x / alpha, 1))]);
    }
    stroke(g, lim, C.fg, 1.4, [5, 4]);
    const cum = [[b.X(0), b.Y(0)]];
    let sum = 0;
    for (let k = 1; k <= 12; k += 1) { sum += ev[k - 1]; cum.push([b.X(k), b.Y(Math.min(sum, 1))]); }
    stroke(g, cum, C.acc, 2);
    cum.slice(1).forEach((p, i) => dot(g, p, i + 1 === nrf ? 6.5 : 2.8, C.acc, i + 1 === nrf ? '#fff' : null, 1.6));
    const now = cum[nrf];
    const kept = Math.min(ev.slice(0, nrf).reduce((x, y) => x + y, 0), 1);
    if (kept > 0.93) text(g, `${Math.round(100 * kept)}%`, now[0], now[1] + 20, { size: 13, col: C.acc, w: 650 });
    else text(g, `${Math.round(100 * kept)}%`, now[0] + 12, now[1] + 4, { size: 13, al: 'left', col: C.acc, w: 650 });
    const kx = Math.min(b.X(alpha) + 6, B.x1 - 100);
    L.lim.at(g, kx, b.Y(1) - 16);
    L.xr.at(g, (B.x0 + B.x1) / 2, B.y0 + 40);
  }
}

/* ---------- 4. a bank of beams ---------- */

// Gain at relative frequency f/W of the beam steered x beamwidths off, for a 128-element ULA.
function beamGain(x, N = 128) {
  const s = Math.sin((Math.PI * x) / N);
  if (Math.abs(s) < 1e-12) return 1;
  const v = Math.sin(Math.PI * x) / (N * s);
  return v * v;
}

function bankWidget() {
  const canvas = $('#sq-bank');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const alphaIn = slider('sq-bank-alpha', (v) => v.toFixed(1), () => { widget.dirty = true; });
  const nrfIn = slider('sq-bank-nrf', String, () => { widget.dirty = true; });
  const L = labels(canvas, {
    t0: [tex`\(f_c-\tfrac{W}{2}\)`],
    t1: [tex`\(f_c\)`],
    t2: [tex`\(f_c+\tfrac{W}{2}\)`],
  });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const alpha = alphaIn();
    const nrf = nrfIn();
    const F = g.narrow ? { x0: 80, x1: 392, y0: 270, y1: 30 } : { x0: 90, x1: 645, y0: 235, y1: 30 };
    const ax = axes(g, { ...F, xr: [-0.5, 0.5], yr: [0, 1.05], yt: [0, 0.5, 1], yl: 'gain relative to digital' });
    const M = 480;
    const fs = Array.from({ length: M + 1 }, (_, i) => -0.5 + i / M);
    const total = fs.map(() => 0);
    // Beam l is right at f_l = (l - (N_RF - 1)/2) W / alpha: slices of width W / alpha.
    for (let l = 0; l < nrf; l += 1) {
      const c = l - (nrf - 1) / 2;
      const one = fs.map((f, i) => { const v = beamGain(c - alpha * f); total[i] += v; return [ax.X(f), ax.Y(v)]; });
      stroke(g, one, 'rgba(93, 105, 100, 0.55)', 1.2);
    }
    stroke(g, fs.map((f, i) => [ax.X(f), ax.Y(Math.min(total[i], 1))]), C.acc, 2.6);
    const mean = total.reduce((x, y, i) => x + y * (i === 0 || i === M ? 0.5 : 1), 0) / M;
    line(g, [F.x0, ax.Y(mean)], [F.x1, ax.Y(mean)], C.fg, 1.3, [2, 4]);
    text(g, 'average', F.x1 + 8, ax.Y(mean) - 9, { size: 13, al: 'left', col: C.mut });
    text(g, `${Math.round(100 * mean)}%`, F.x1 + 8, ax.Y(mean) + 9, { size: 13, al: 'left', w: 650 });
    [-0.5, 0, 0.5].forEach((v, i) => {
      line(g, [ax.X(v), F.y0], [ax.X(v), F.y0 + 5], C.fg, 1);
      L[`t${i}`].at(g, ax.X(v), F.y0 + 20);
    });
    text(g, 'frequency', (F.x0 + F.x1) / 2, F.y0 + 46, { size: 14 });
  }
}

/* ---------- 5. the shadow of a planar array ---------- */

function planarWidget() {
  const canvas = $('#sq-planar');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const az = slider('sq-planar-az', (v) => `${v}°`, () => { widget.dirty = true; });
  const L = labels(canvas, {
    alpha: [tex`\(\alpha={}\)<span class="sq-num"></span>`, 'sq-left'],
  });
  const N = 16;
  const b = 0.2;
  const len = 1 / b;

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const psi = az() * DEG;
    const A = g.narrow ? { cx: 200, cy: 200, k: 19 } : { cx: 300, cy: 165, k: 19 };
    const s = [Math.cos(psi), -Math.sin(psi)]; // toward the transmitter
    const q = [Math.sin(psi), Math.cos(psi)]; // along the wavefronts
    const pt = (p, r) => [A.cx + A.k * (p * s[0] + r * q[0]), A.cy + A.k * (p * s[1] + r * q[1])];
    const half = (N * 0.5) / 2;

    // Symbols, still, centered so that a boundary crosses the middle of the array.
    const far = Math.hypot(g.W, g.H) / A.k;
    for (let j = Math.floor(-far / len) - 1; j <= Math.ceil(far / len) + 1; j += 1) {
      const p0 = j * len;
      path(g, [pt(p0, -far), pt(p0, far), pt(p0 + len, far), pt(p0 + len, -far)], true);
      g.fillStyle = j % 2 ? 'rgba(0, 95, 89, 0.05)' : 'rgba(0, 95, 89, 0.16)';
      g.fill();
    }

    // The array, 16 by 16 elements half a wavelength apart.
    g.fillStyle = 'rgba(255, 255, 255, 0.55)';
    g.fillRect(A.cx - A.k * half, A.cy - A.k * half, 2 * A.k * half, 2 * A.k * half);
    g.strokeStyle = C.mut;
    g.lineWidth = 1;
    g.strokeRect(A.cx - A.k * half, A.cy - A.k * half, 2 * A.k * half, 2 * A.k * half);
    for (let i = 0; i < N; i += 1) {
      for (let j = 0; j < N; j += 1) {
        dot(g, [A.cx + A.k * (i - (N - 1) / 2) * 0.5, A.cy + A.k * (j - (N - 1) / 2) * 0.5], 1.9, C.fg);
      }
    }

    // Wavefronts through the outermost corners, and the shadow between them.
    const shadow = half * (Math.abs(Math.cos(psi)) + Math.abs(Math.sin(psi)));
    for (const p of [-shadow, shadow]) line(g, pt(p, -far), pt(p, far), C.fg, 1.2, [5, 5]);
    const r = -(shadow + 1.6);
    const a = pt(-shadow, r);
    const e = pt(shadow, r);
    span(g, a, e, C.fg);
    const m = pt(0, r - 1.3);
    L.alpha.num.textContent = ((N / 2) * b * (Math.abs(Math.cos(psi)) + Math.abs(Math.sin(psi)))).toFixed(2);
    L.alpha.at(g, m[0] - 22, m[1]);

    // Direction of arrival.
    const tail = pt(shadow + 3.2, 0);
    const tip = pt(shadow + 1, 0);
    line(g, tail, tip, C.fg, 2);
    arrowHead(g, tip, tail, C.fg, 11);
  }
}

/* ---------- start ---------- */

patternWidget();
symbolsWidget();
questionWidget();
eigenWidget();
bankWidget();
planarWidget();
requestAnimationFrame(frame);
