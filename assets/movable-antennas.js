'use strict';

// Explainer widgets for "Channel orthogonalization via movable antennas".
// Each canvas is drawn in a fixed logical coordinate system (data-w × data-h)
// and scaled to its displayed width.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const C = { fg: '#202825', mut: '#5d6964', line: '#d7dcd3', acc: '#005f59', plate: '#202825' };
const ZCOL = ['#b5492b', '#2f5f86', '#9c7410'];
const TAU = 2 * Math.PI;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const FONT = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fig. 1 of the paper: antenna positions [wavelengths] and the CDF of the zero-forcing
// power offset for K = 5 users and N = 8 antennas, angles uniform within ±45° (1e5 draws).
const FIXED_ARRAYS = {"pos":{"ula":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5],"sparse":[0.0,2.857142857142857,5.714285714285714,8.571428571428571,11.428571428571429,14.285714285714286,17.142857142857142,20.0],"mra":[0.0,4.0,9.0,9.5,11.0,12.0,15.5,19.5]},"mean":{"ula":11.34,"sparse":8.0,"mra":4.31},"grid":[0.0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.0,1.1,1.2,1.3,1.4,1.5,1.6,1.7,1.8,1.9,2.0,2.1,2.2,2.3,2.4,2.5,2.6,2.7,2.8,2.9,3.0,3.1,3.2,3.3,3.4,3.5,3.6,3.7,3.8,3.9,4.0,4.1,4.2,4.3,4.4,4.5,4.6,4.7,4.8,4.9,5.0,5.1,5.2,5.3,5.4,5.5,5.6,5.7,5.8,5.9,6.0,6.1,6.2,6.3,6.4,6.5,6.6,6.7,6.8,6.9,7.0,7.1,7.2,7.3,7.4,7.5,7.6,7.7,7.8,7.9,8.0,8.1,8.2,8.3,8.4,8.5,8.6,8.7,8.8,8.9,9.0,9.1,9.2,9.3,9.4,9.5,9.6,9.7,9.8,9.9,10.0,10.1,10.2,10.3,10.4,10.5,10.6,10.7,10.8,10.9,11.0,11.1,11.2,11.3,11.4,11.5,11.6,11.7,11.8,11.9,12.0,12.1,12.2,12.3,12.4,12.5,12.6,12.7,12.8,12.9,13.0,13.1,13.2,13.3,13.4,13.5,13.6,13.7,13.8,13.9,14.0,14.1,14.2,14.3,14.4,14.5,14.6,14.7,14.8,14.9,15.0],"cdf":{"ula":[0.0,0.0008,0.0036,0.0097,0.0168,0.0233,0.0295,0.0365,0.0424,0.0486,0.0546,0.0607,0.0669,0.0731,0.079,0.0851,0.0916,0.0977,0.1038,0.1103,0.1165,0.1224,0.1285,0.1354,0.1419,0.1482,0.1547,0.1609,0.1672,0.1733,0.1794,0.1854,0.1914,0.1978,0.2038,0.2106,0.217,0.2234,0.2295,0.2355,0.2416,0.2481,0.254,0.2597,0.2662,0.2722,0.2779,0.2841,0.2902,0.2965,0.3026,0.3083,0.3145,0.32,0.3261,0.332,0.3378,0.3438,0.3493,0.3553,0.3607,0.3663,0.3722,0.3771,0.3826,0.3879,0.3932,0.399,0.4043,0.4095,0.4153,0.4208,0.4266,0.4319,0.4375,0.4422,0.4471,0.452,0.4568,0.4616,0.4669,0.4715,0.4767,0.482,0.4867,0.4914,0.4961,0.5006,0.5051,0.5099,0.5144,0.5192,0.524,0.5287,0.5335,0.5377,0.5423,0.5469,0.5508,0.5554,0.5597,0.5641,0.5685,0.5728,0.5768,0.5804,0.5845,0.5884,0.5926,0.5968,0.6009,0.6049,0.6091,0.6132,0.6173,0.6208,0.6248,0.6283,0.6319,0.6355,0.6389,0.6426,0.6461,0.6494,0.653,0.6564,0.66,0.6637,0.6668,0.6701,0.6733,0.6767,0.6801,0.6833,0.6865,0.6895,0.6925,0.6956,0.6985,0.7018,0.7049,0.7078,0.7108,0.7139,0.7168,0.7198,0.7227,0.7257,0.7284,0.7312,0.7337],"sparse":[0.0,0.0017,0.0101,0.0334,0.0604,0.0781,0.0922,0.1053,0.1179,0.1299,0.1418,0.1528,0.1634,0.174,0.1845,0.1948,0.2043,0.214,0.2237,0.2334,0.2426,0.2514,0.2607,0.2697,0.2784,0.2869,0.2952,0.3038,0.3125,0.3207,0.3288,0.3365,0.3445,0.3522,0.36,0.3671,0.3747,0.3823,0.3894,0.3967,0.4039,0.4109,0.4177,0.4247,0.4317,0.4385,0.4448,0.4516,0.4585,0.465,0.4712,0.4775,0.4839,0.49,0.496,0.5018,0.5078,0.514,0.52,0.5258,0.5316,0.5377,0.5435,0.5489,0.5546,0.56,0.5653,0.5705,0.5758,0.5808,0.5859,0.5911,0.596,0.6005,0.6055,0.6102,0.615,0.6195,0.6241,0.6287,0.6334,0.638,0.6424,0.6471,0.6513,0.6553,0.6595,0.6639,0.6677,0.6715,0.6754,0.6792,0.6832,0.6872,0.6911,0.6946,0.6983,0.702,0.7054,0.7086,0.712,0.7154,0.7184,0.7218,0.7251,0.7283,0.7314,0.7345,0.7375,0.7406,0.7439,0.7469,0.7499,0.7529,0.7562,0.7591,0.7621,0.7649,0.7677,0.7703,0.7729,0.7759,0.7783,0.7808,0.7833,0.786,0.7887,0.7911,0.7937,0.7961,0.7986,0.8012,0.8035,0.8057,0.8085,0.811,0.8137,0.8162,0.8184,0.8206,0.8227,0.8249,0.827,0.8291,0.8309,0.8331,0.8354,0.8373,0.8394,0.8412,0.8429],"mra":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0001,0.0003,0.001,0.0025,0.0049,0.0092,0.0159,0.0254,0.0386,0.0555,0.0759,0.1005,0.1289,0.1604,0.1928,0.2269,0.2626,0.2979,0.3337,0.368,0.4012,0.4313,0.4611,0.4896,0.5155,0.5401,0.5628,0.5832,0.6028,0.6213,0.6384,0.6534,0.6682,0.6812,0.6942,0.7055,0.7163,0.7264,0.7365,0.7452,0.7534,0.761,0.7687,0.7757,0.7827,0.7892,0.7956,0.8013,0.807,0.8122,0.8173,0.8222,0.8268,0.8315,0.8359,0.8403,0.8441,0.8482,0.852,0.8559,0.8594,0.863,0.8664,0.8694,0.8728,0.8757,0.8789,0.8812,0.884,0.8868,0.8892,0.892,0.8946,0.8975,0.8996,0.9019,0.904,0.906,0.9083,0.9104,0.9126,0.9148,0.9171,0.919,0.9208,0.9227,0.9243,0.9261,0.928,0.9295,0.9312,0.9324,0.9341,0.9358,0.9372,0.9386,0.9403,0.9417,0.9431,0.9442,0.9454,0.9465,0.9477,0.9487,0.9499,0.951,0.9521,0.9532,0.9544,0.9555,0.9563,0.9573,0.9582,0.9593,0.9602,0.961,0.9619,0.9626,0.9634,0.964,0.9648,0.9656,0.9662,0.9668,0.9676,0.9683,0.969,0.9696,0.9703,0.9709,0.9716,0.9722,0.9728,0.9733,0.9739,0.9745,0.975,0.9754,0.9759,0.9764,0.9771,0.9775,0.978]}};

/* ---------- canvas helpers ---------- */

function prep(canvas) {
  const g = canvas.getContext('2d');
  g.W = Number(canvas.dataset.w);
  g.H = Number(canvas.dataset.h);
  canvas.style.aspectRatio = `${g.W} / ${g.H}`;
  g.fit = () => {
    const width = canvas.clientWidth || g.W;
    const density = window.devicePixelRatio || 1;
    const scale = width / g.W;
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(width * g.H / g.W * density);
    g.setTransform(density * scale, 0, 0, density * scale, 0, 0);
    g.lineJoin = 'round';
    g.lineCap = 'round';
  };
  g.fit();
  return g;
}

function view(canvas, options) {
  const v = Object.assign({ yaw: 0, pitch: 0.4, s: 50, cx: Number(canvas.dataset.w) / 2, cy: Number(canvas.dataset.h) / 2 }, options);
  let last = null;
  v.dragging = false;
  canvas.addEventListener('pointerdown', (event) => {
    last = [event.clientX, event.clientY];
    v.dragging = true;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!last) return;
    const scale = Number(canvas.dataset.w) / canvas.clientWidth;
    v.yaw += (event.clientX - last[0]) * 0.008 * scale;
    v.pitch = clamp(v.pitch + (event.clientY - last[1]) * 0.008 * scale, -0.3, 1.5);
    last = [event.clientX, event.clientY];
    v.changed = true;
  });
  const up = () => { last = null; v.dragging = false; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  v.p = (point) => {
    const ca = Math.cos(v.yaw); const sa = Math.sin(v.yaw);
    const cp = Math.cos(v.pitch); const sp = Math.sin(v.pitch);
    const x1 = point[0] * ca - point[1] * sa;
    const y1 = point[0] * sa + point[1] * ca;
    return [v.cx + v.s * x1, v.cy - v.s * (point[2] * cp + y1 * sp), y1 * cp - point[2] * sp];
  };
  return v;
}

function path(g, points, close) {
  g.beginPath();
  points.forEach((point, index) => (index ? g.lineTo(point[0], point[1]) : g.moveTo(point[0], point[1])));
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
function dot(g, point, radius, fill, stroke, width) {
  g.beginPath();
  g.arc(point[0], point[1], radius, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width || 1; g.stroke(); }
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
function mix(a, b, u) {
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = hex(a); const B = hex(b);
  return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * u)).join(',')})`;
}
function axes(g, o) {
  const { x0, y0, w, h, xr, yr } = o;
  const X = (x) => x0 + (x - xr[0]) / (xr[1] - xr[0]) * w;
  const Y = (y) => y0 - (y - yr[0]) / (yr[1] - yr[0]) * h;
  (o.yt || []).forEach((t) => line(g, [x0, Y(t)], [x0 + w, Y(t)], C.line, 1));
  line(g, [x0, y0], [x0 + w, y0], C.mut, 1.2);
  (o.xt || []).forEach((t) => text(g, o.fx ? o.fx(t) : String(t), X(t), y0 + 16, { size: 13, col: C.mut }));
  (o.yt || []).forEach((t) => text(g, String(t), x0 - 9, Y(t), { size: 13, col: C.mut, al: 'right' }));
  if (o.xl) text(g, o.xl, x0 + w / 2, y0 + 40, { size: 14, col: C.mut });
  if (o.yl) text(g, o.yl, x0 - 42, y0 - h / 2, { size: 14, col: C.mut, rot: -Math.PI / 2 });
  return { X, Y };
}
function curve(g, ax, f, a, b, n, color, width) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width || 2;
  g.beginPath();
  for (let i = 0; i <= n; i += 1) {
    const x = a + (b - a) * i / n;
    if (i) g.lineTo(ax.X(x), ax.Y(f(x))); else g.moveTo(ax.X(x), ax.Y(f(x)));
  }
  g.stroke();
  g.restore();
}
const minus = (value) => String(value).replace('-', '−');

// Real diagonal of the inverse of a complex Hermitian matrix (Gauss–Jordan).
function invDiag(Gr, Gi) {
  const n = Gr.length;
  const a = Gr.map((row, i) => [...row, ...row.map((_, j) => Number(i === j))]);
  const b = Gi.map((row) => [...row, ...row.map(() => 0)]);
  for (let c = 0; c < n; c += 1) {
    let p = c;
    for (let r = c + 1; r < n; r += 1) if (Math.hypot(a[r][c], b[r][c]) > Math.hypot(a[p][c], b[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    [b[c], b[p]] = [b[p], b[c]];
    const pr = a[c][c]; const pi = b[c][c]; const d = pr * pr + pi * pi || 1e-300;
    for (let j = 0; j < 2 * n; j += 1) {
      const x = a[c][j]; const y = b[c][j];
      a[c][j] = (x * pr + y * pi) / d;
      b[c][j] = (y * pr - x * pi) / d;
    }
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const fr = a[r][c]; const fi = b[r][c];
      for (let j = 0; j < 2 * n; j += 1) {
        a[r][j] -= fr * a[c][j] - fi * b[c][j];
        b[r][j] -= fr * b[c][j] + fi * a[c][j];
      }
    }
  }
  return a.map((row, i) => row[n + i]);
}

function powerOffset(Gr, Gi) {
  const dI = invDiag(Gr, Gi);
  let offset = 0;
  for (let i = 0; i < Gr.length; i += 1) offset += 10 * Math.log10(Math.max(Gr[i][i] * dI[i], 1));
  return { offset: offset / Gr.length, dI };
}

function drawGram(g, Gr, Gi) {
  const K = Gr.length;
  const cell = g.W / K;
  g.clearRect(0, 0, g.W, g.H);
  for (let i = 0; i < K; i += 1) {
    for (let j = 0; j < K; j += 1) {
      const a = Math.min(1, Math.hypot(Gr[i][j], Gi[i][j]));
      g.fillStyle = mix('#fffdfa', C.acc, a);
      g.fillRect(j * cell + 1.5, i * cell + 1.5, cell - 3, cell - 3);
      text(g, a < 0.005 ? '0' : a.toFixed(2), j * cell + cell / 2, i * cell + cell / 2, { size: cell * 0.24, col: a > 0.55 ? '#fff' : C.mut });
    }
  }
}

/* ---------- the five users and the three generators of the example ---------- */

const USERS = [[-0.1408, -0.4274, 0.8930], [-0.1367, -0.8528, 0.5040], [-0.1202, 0.7710, 0.6254], [-0.5418, -0.5210, 0.6596], [0.4009, 0.7135, 0.5746]];
const GENERATORS = [[-0.0013, -0.3353, 0.3666], [-1.0278, -0.4438, -0.1982], [-0.5144, 0.5721, 0.6541]];
const PAIRS = [];
for (let k = 0; k < 5; k += 1) for (let l = k + 1; l < 5; l += 1) PAIRS.push([k, l, [0, 1, 2].map((i) => USERS[l][i] - USERS[k][i])]);
const zdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function gramFor(positions) {
  const K = USERS.length;
  const Gr = []; const Gi = [];
  for (let i = 0; i < K; i += 1) {
    Gr.push([]); Gi.push([]);
    for (let j = 0; j < K; j += 1) {
      let re = 0; let im = 0;
      const e = [0, 1, 2].map((r) => USERS[j][r] - USERS[i][r]);
      for (const x of positions) {
        const phase = TAU * zdot(e, x);
        re += Math.cos(phase);
        im += Math.sin(phase);
      }
      Gr[i].push(re / positions.length);
      Gi[i].push(im / positions.length);
    }
  }
  return { Gr, Gi };
}

/* ---------- animation loop, only for widgets on screen ---------- */

const widgets = [];
function register(element, draw, animated) {
  const widget = { element, draw, animated, visible: false, dirty: true };
  widgets.push(widget);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { widget.visible = entry.isIntersecting; if (widget.visible) widget.dirty = true; }).observe(element);
  } else widget.visible = true;
  return widget;
}
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  for (const widget of widgets) {
    if (!widget.visible) continue;
    if (widget.animated() || widget.dirty) {
      widget.dirty = false;
      widget.draw(dt);
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- 1. power offset ---------- */

function offsetWidget() {
  const gramCanvas = $('#ma-offset-gram');
  const plotCanvas = $('#ma-offset-plot');
  const slider = $('#ma-offset-slider');
  const gg = prep(gramCanvas); const gp = prep(plotCanvas);
  const K = 5;
  const G0r = [[1.0, 0.1235, 0.0624, 0.1365, -0.0006], [0.1235, 1.0, -0.0758, -0.1253, 0.1287], [0.0624, -0.0758, 1.0, 0.7815, -0.1127], [0.1365, -0.1253, 0.7815, 1.0, -0.0981], [-0.0006, 0.1287, -0.1127, -0.0981, 1.0]];
  const G0i = [[0.0, 0.1876, -0.0278, 0.0213, 0.0015], [-0.1876, 0.0, 0.4614, 0.1381, 0.1855], [0.0278, -0.4614, 0.0, 0.5056, 0.1091], [-0.0213, -0.1381, -0.5056, 0.0, 0.4243], [-0.0015, -0.1855, -0.1091, -0.4243, 0.0]];

  const draw = () => {
    const u = Number(slider.value);
    const fade = 1 - u * u * (3 - 2 * u);
    const Gr = G0r.map((row, i) => row.map((v, j) => (i === j ? v : v * fade)));
    const Gi = G0i.map((row, i) => row.map((v, j) => (i === j ? v : v * fade)));
    drawGram(gg, Gr, Gi);
    const { offset, dI } = powerOffset(Gr, Gi);
    slider.setAttribute('aria-valuetext', `power offset ${offset.toFixed(1)} decibels`);

    const orth = (db) => { const x = 10 ** (db / 10); let r = 0; for (let i = 0; i < K; i += 1) r += Math.log2(1 + Gr[i][i] * x); return r; };
    const zf = (db) => { const x = 10 ** (db / 10); let r = 0; for (let i = 0; i < K; i += 1) r += Math.log2(1 + x / Math.max(dI[i], 1 / Gr[i][i])); return r; };
    gp.clearRect(0, 0, gp.W, gp.H);
    const A = -10; const B = 40;
    const ax = axes(gp, { x0: 74, y0: 342, w: 500, h: 320, xr: [A, B], yr: [0, 70], xt: [-10, 0, 10, 20, 30, 40], yt: [0, 20, 40, 60], fx: minus, xl: 'SNR [dB]', yl: 'Sum rate [bit/s/Hz]' });
    curve(gp, ax, orth, A, B, 200, C.fg, 2.4);
    curve(gp, ax, zf, A, B, 200, C.acc, 2.4);
    text(gp, 'Orthogonal users', ax.X(13), ax.Y(orth(13)) - 22, { size: 14, al: 'right' });
    text(gp, 'Zero-forcing, correlated users', ax.X(23), ax.Y(zf(23)) + 22, { size: 14, col: C.acc, al: 'left' });
    if (offset > 0.05) {
      const d1 = 35; const R = zf(d1);
      let lo = A; let hi = d1;
      for (let k = 0; k < 60; k += 1) { const m = (lo + hi) / 2; if (orth(m) < R) lo = m; else hi = m; }
      const y = ax.Y(R); const x0 = ax.X(lo); const x1 = ax.X(d1);
      line(gp, [x0, y], [x1, y], C.acc, 1.5);
      for (const [x, s] of [[x0, 1], [x1, -1]]) {
        path(gp, [[x, y], [x + 8 * s, y - 4.5], [x + 8 * s, y + 4.5]], true);
        gp.fillStyle = C.acc;
        gp.fill();
      }
      text(gp, `${offset.toFixed(1)} dB`, x0 - 12, y, { size: 18, col: C.acc, w: '650', al: 'right' });
    } else {
      text(gp, '0 dB: the users are orthogonal', ax.X(-8), ax.Y(63), { size: 16, col: C.acc, w: '650', al: 'left' });
    }
  };
  slider.addEventListener('input', draw);
  return { draw, canvases: [gg, gp] };
}

/* ---------- 1b. fixed arrays (Fig. 1 of the paper) ---------- */

function fixedWidget() {
  const ga = prep($('#ma-fixed-layout'));
  const gc = prep($('#ma-fixed-cdf'));
  const Z = FIXED_ARRAYS;
  const rows = [['ula', 'Half-wavelength ULA', '#2f5f86'], ['sparse', 'Sparse ULA', '#b5492b'], ['mra', 'Minimum-redundancy array', '#9c7410']];
  const draw = () => {
    ga.clearRect(0, 0, ga.W, ga.H);
    const X = (x) => 40 + x * 24;
    rows.forEach(([key, label, color], i) => {
      const y = 50 + 66 * i;
      text(ga, label, 40, y - 24, { size: 14, al: 'left', col: color, w: '650' });
      line(ga, [X(0), y], [X(20), y], C.line, 1);
      Z.pos[key].forEach((x) => { ga.fillStyle = color; ga.fillRect(X(x) - 4.5, y - 4.5, 9, 9); });
    });
    const y0 = 238;
    line(ga, [X(0), y0], [X(20), y0], C.mut, 1.2);
    [0, 5, 10, 15, 20].forEach((v) => { line(ga, [X(v), y0], [X(v), y0 + 5], C.mut, 1); text(ga, String(v), X(v), y0 + 17, { size: 13, col: C.mut }); });
    text(ga, 'Position [wavelengths]', X(10), y0 + 42, { size: 14, col: C.mut });

    gc.clearRect(0, 0, gc.W, gc.H);
    const ax = axes(gc, { x0: 70, y0: 258, w: 460, h: 220, xr: [0, 15], yr: [0, 1], xt: [0, 5, 10, 15], yt: [0, 0.5, 1], xl: 'Zero-forcing power offset [dB]', yl: 'CDF' });
    rows.forEach(([key, , color]) => {
      const m = Z.mean[key];
      line(gc, [ax.X(m), ax.Y(0)], [ax.X(m), ax.Y(1)], color, 1.3, [3, 4]);
      gc.save();
      gc.strokeStyle = color;
      gc.lineWidth = 2.4;
      gc.beginPath();
      Z.grid.forEach((x, i) => { const P = [ax.X(x), ax.Y(Z.cdf[key][i])]; if (i) gc.lineTo(...P); else gc.moveTo(...P); });
      gc.stroke();
      gc.restore();
      text(gc, `${m.toFixed(1)} dB`, ax.X(m), ax.Y(1) - 12, { size: 13, col: color, w: '650' });
    });
  };
  return { draw, canvases: [ga, gc] };
}

/* ---------- 2. moving eight antennas ---------- */

function moveWidget() {
  const canvas = $('#ma-move-3d');
  const g = prep(canvas);
  const v = view(canvas, { yaw: 2.5, pitch: 0.36, s: 74, cy: 300 });
  const gg = prep($('#ma-move-gram'));
  const slider = $('#ma-move-slider');
  const button = $('#ma-move-button');
  const readout = $('#ma-move-offset');
  const R = 3.4;
  const signs = [];
  for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const c of [-0.5, 0.5]) signs.push([a, b, c]);
  const box = signs.map((s) => [0, 1, 2].map((i) => s[0] * GENERATORS[0][i] + s[1] * GENERATORS[1][i] + s[2] * GENERATORS[2][i]));
  const order = box.map((_, i) => i).sort((a, b) => box[a][0] - box[b][0]);
  const planar = [];
  order.forEach((zi, n) => { planar[zi] = [((n >> 1) - 1.5) * 0.5, ((n & 1) - 0.5) * 0.5, 0]; });
  const edges = [];
  signs.forEach((s, i) => signs.forEach((q, j) => {
    if (j <= i) return;
    const differ = [0, 1, 2].filter((k) => s[k] !== q[k]);
    if (differ.length === 1) edges.push([i, j, differ[0]]);
  }));
  let anim = 0;
  let lastValue = -1;
  button.addEventListener('click', () => { anim = Number(slider.value) > 0.5 ? -1 : 1; });
  slider.addEventListener('input', () => { anim = 0; });

  const draw = (dt) => {
    if (anim) {
      slider.value = clamp(Number(slider.value) + anim * dt / 2.5, 0, 1);
      if (Number(slider.value) <= 0 || Number(slider.value) >= 1) anim = 0;
    }
    if (!reduceMotion && !v.dragging) v.yaw += dt * 0.12;
    const u = Number(slider.value);
    const e = u * u * (3 - 2 * u);
    const X = box.map((z, i) => z.map((c, k) => planar[i][k] + (c - planar[i][k]) * e));
    button.textContent = u > 0.5 ? 'Back to the planar array' : 'Move the antennas';

    g.clearRect(0, 0, g.W, g.H);
    const ring = [];
    for (let i = 0; i <= 72; i += 1) { const a = TAU * i / 72; ring.push(v.p([R * Math.cos(a), R * Math.sin(a), 0])); }
    path(g, ring, true);
    g.fillStyle = 'rgba(32, 40, 37, 0.05)';
    g.fill();
    g.strokeStyle = C.line;
    g.lineWidth = 1;
    g.stroke();
    for (let m = 0; m < 4; m += 1) {
      const a0 = m * Math.PI / 4 + 0.2;
      const arc = [];
      for (let i = 0; i <= 36; i += 1) { const b = Math.PI * i / 36; arc.push(v.p([R * Math.cos(b) * Math.cos(a0), R * Math.cos(b) * Math.sin(a0), R * Math.sin(b)])); }
      path(g, arc);
      g.strokeStyle = 'rgba(93, 105, 100, 0.2)';
      g.stroke();
    }
    const items = [];
    USERS.forEach((d, i) => {
      const q = v.p(d.map((c) => c * R));
      items.push([q[2], () => {
        line(g, v.p([0, 0, 0]), q, 'rgba(93, 105, 100, 0.5)', 1.1);
        dot(g, q, 12, '#fff', C.fg, 1.4);
        text(g, String(i + 1), q[0], q[1] + 1, { size: 13, w: '650' });
      }]);
    });
    if (e > 0.02) {
      edges.forEach(([i, j, k]) => {
        const a = v.p(X[i]); const b = v.p(X[j]);
        items.push([(a[2] + b[2]) / 2, () => { g.globalAlpha = e; line(g, a, b, ZCOL[k], 2.6); g.globalAlpha = 1; }]);
      });
    }
    X.forEach((x) => { const q = v.p(x); items.push([q[2] - 0.01, () => dot(g, q, 5.5, C.plate, '#fff', 1.2)]); });
    items.sort((a, b) => b[0] - a[0]).forEach((item) => item[1]());
    text(g, 'Five users, eight antennas', g.W / 2, 16, { size: 14, col: C.mut });

    if (u !== lastValue) {
      lastValue = u;
      const { Gr, Gi } = gramFor(X);
      drawGram(gg, Gr, Gi);
      const { offset } = powerOffset(Gr, Gi);
      readout.textContent = `${offset < 0.05 ? '0.0' : offset > 60 ? '> 60' : offset.toFixed(1)} dB`;
      slider.setAttribute('aria-valuetext', `power offset ${offset.toFixed(1)} decibels`);
    }
  };
  const animated = () => anim !== 0 || v.dragging || v.changed || !reduceMotion;
  return { draw: (dt) => { v.changed = false; draw(dt); }, animated, element: canvas, canvases: [g, gg], reset: () => { lastValue = -1; } };
}

/* ---------- 3. generators and graph covering ---------- */

function coverWidget() {
  const canvas = $('#ma-cover-3d');
  const g = prep(canvas);
  const v = view(canvas, { yaw: 0.6, pitch: 0.32, s: 90, cy: 236 });
  const gk = prep($('#ma-cover-graph'));
  const gx = prep($('#ma-cover-array'));
  const toggles = $$('.ma-toggle');
  const count = $('#ma-cover-count');
  const antennas = $('#ma-cover-antennas');
  const L = 1.6;
  const on = [true, false, false];
  let changed = true;
  toggles.forEach((button, m) => {
    button.style.setProperty('--gen', ZCOL[m]);
    button.addEventListener('click', () => {
      on[m] = !on[m];
      button.setAttribute('aria-pressed', String(on[m]));
      changed = true;
    });
  });
  const nulledBy = (e) => {
    for (let m = 0; m < 3; m += 1) if (on[m] && Math.abs(Math.cos(Math.PI * zdot(e, GENERATORS[m]))) < 0.02) return ZCOL[m];
    return null;
  };

  function cube() {
    const corners = [];
    for (const x of [-L, L]) for (const y of [-L, L]) for (const z of [-L, L]) corners.push([x, y, z]);
    for (let i = 0; i < 8; i += 1) {
      for (let j = i + 1; j < 8; j += 1) {
        let d = 0;
        for (let k = 0; k < 3; k += 1) if (corners[i][k] !== corners[j][k]) d += 1;
        if (d === 1) line(g, v.p(corners[i]), v.p(corners[j]), 'rgba(32, 40, 37, 0.13)', 1);
      }
    }
  }

  function graph() {
    gk.clearRect(0, 0, gk.W, gk.H);
    const cx = gk.W / 2; const cy = gk.H / 2 + 4; const r = Math.min(gk.W, gk.H) * 0.38;
    const V = [0, 1, 2, 3, 4].map((i) => [cx - r * Math.sin(TAU * i / 5), cy - r * Math.cos(TAU * i / 5)]);
    let nulled = 0;
    PAIRS.forEach(([k, l, e]) => {
      // Draw every generator that nulls this edge, side by side.
      const colors = [0, 1, 2].filter((m) => on[m] && Math.abs(Math.cos(Math.PI * zdot(e, GENERATORS[m]))) < 0.02).map((m) => ZCOL[m]);
      if (colors.length) nulled += 1;
      if (!colors.length) { line(gk, V[k], V[l], 'rgba(32, 40, 37, 0.15)', 1.3); return; }
      const dx = V[l][0] - V[k][0]; const dy = V[l][1] - V[k][1]; const len = Math.hypot(dx, dy);
      const nx = -dy / len; const ny = dx / len;
      colors.forEach((color, index) => {
        const o = (index - (colors.length - 1) / 2) * 4.5;
        line(gk, [V[k][0] + nx * o, V[k][1] + ny * o], [V[l][0] + nx * o, V[l][1] + ny * o], color, 3.4);
      });
    });
    V.forEach((q, i) => { dot(gk, q, 12, '#fff', C.fg, 1.6); text(gk, String(i + 1), q[0], q[1] + 1, { size: 13, w: '650' }); });
    count.textContent = `${nulled} of 10 pairs nulled`;
  }

  function arrayView() {
    const active = [0, 1, 2].filter((m) => on[m]);
    const X = [];
    for (let s = 0; s < (1 << active.length); s += 1) {
      const x = [0, 0, 0];
      active.forEach((m, i) => { const sg = (s >> i & 1) ? 0.5 : -0.5; for (let r = 0; r < 3; r += 1) x[r] += sg * GENERATORS[m][r]; });
      X.push(x);
    }
    const project = (q) => { const p = v.p(q); return [gx.W / 2 + (p[0] - v.cx) * 0.62, gx.H / 2 + (p[1] - v.cy) * 0.62]; };
    gx.clearRect(0, 0, gx.W, gx.H);
    for (let a = 0; a < X.length; a += 1) {
      for (let i = 0; i < active.length; i += 1) {
        const b = a ^ (1 << i);
        if (b > a) line(gx, project(X[a]), project(X[b]), ZCOL[active[i]], 2.2);
      }
    }
    X.forEach((x) => dot(gx, project(x), 4.5, C.plate, '#fff', 1.1));
    antennas.textContent = `${X.length} ${X.length > 1 ? 'antennas' : 'antenna'}`;
  }

  const draw = (dt) => {
    if (!reduceMotion && !v.dragging) v.yaw += dt * 0.1;
    toggles.forEach((button, m) => button.classList.toggle('is-on', on[m]));
    g.clearRect(0, 0, g.W, g.H);
    cube();
    const planes = [];
    GENERATORS.forEach((t, m) => {
      if (!on[m]) return;
      const nt = Math.hypot(...t); const n = t.map((c) => c / nt);
      const a0 = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      const a = [n[1] * a0[2] - n[2] * a0[1], n[2] * a0[0] - n[0] * a0[2], n[0] * a0[1] - n[1] * a0[0]];
      const na = Math.hypot(...a); const A = a.map((c) => c / na);
      const B = [n[1] * A[2] - n[2] * A[1], n[2] * A[0] - n[0] * A[2], n[0] * A[1] - n[1] * A[0]];
      const S = 1.4;
      for (let k = -4; k < 4; k += 1) {
        const d = (k + 0.5) / nt;
        if (Math.abs(d) > L) continue;
        const c = n.map((x) => x * d);
        planes.push([v.p(c)[2], [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => v.p(c.map((x, r) => x + S * (i * A[r] + j * B[r])))), ZCOL[m]]);
      }
    });
    planes.sort((x, y) => y[0] - x[0]).forEach(([, quad, color]) => {
      path(g, quad, true);
      g.fillStyle = color; g.globalAlpha = 0.08; g.fill();
      g.globalAlpha = 0.4; g.strokeStyle = color; g.lineWidth = 1; g.stroke();
      g.globalAlpha = 1;
    });
    dot(g, v.p([0, 0, 0]), 2.5, C.mut);
    PAIRS.map(([k, l, e]) => [v.p(e), k, l, nulledBy(e)]).sort((x, y) => y[0][2] - x[0][2]).forEach(([q, k, l, color]) => {
      dot(g, q, color ? 7 : 5, color ? '#fff' : C.fg, color || C.fg, color ? 2.6 : 1);
      text(g, `${k + 1}${l + 1}`, q[0] + 12, q[1] - 10, { size: 12, w: '650', col: color || C.mut });
    });
    arrayView();
    if (changed) { changed = false; graph(); }
  };
  const animated = () => v.dragging || v.changed || !reduceMotion || changed;
  return { draw: (dt) => { v.changed = false; draw(dt); }, animated, element: canvas, canvases: [g, gk, gx], redrawAll: () => { changed = true; } };
}

/* ---------- start ---------- */

const offset = offsetWidget();
const fixed = fixedWidget();
const move = moveWidget();
const cover = coverWidget();
register($('#ma-offset-plot'), offset.draw, () => false);
register($('#ma-fixed-cdf'), fixed.draw, () => false);
register(move.element, move.draw, move.animated);
register(cover.element, cover.draw, cover.animated);

const allCanvases = [...offset.canvases, ...fixed.canvases, ...move.canvases, ...cover.canvases];
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    allCanvases.forEach((g) => g.fit());
    cover.redrawAll();
    move.reset();
    widgets.forEach((widget) => { widget.dirty = true; });
    offset.draw();
    fixed.draw();
  }, 100);
});
offset.draw();
fixed.draw();
requestAnimationFrame(frame);
