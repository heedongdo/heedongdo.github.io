'use strict';

// Data: spectral efficiency with the lens phases and the capacity upper bound versus transmit
// power [dBm], 300 GHz, 10 m hops, for the access point at 45 and 15 degrees (exact spherical
// wavefronts; postech/jobtalk-html/sim/ris_rate.py, the setup of Fig. 10 of the paper).
const RISRATE = {"Pt":[-10.0,-9.5,-9.0,-8.5,-8.0,-7.5,-7.0,-6.5,-6.0,-5.5,-5.0,-4.5,-4.0,-3.5,-3.0,-2.5,-2.0,-1.5,-1.0,-0.5,0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,9.5,10.0],"45":{"proposed":[1.262,1.371,1.488,1.614,1.75,1.898,2.058,2.23,2.416,2.616,2.829,3.056,3.298,3.554,3.824,4.109,4.407,4.72,5.049,5.398,5.765,6.152,6.556,6.979,7.419,7.876,8.349,8.838,9.34,9.857,10.386,10.928,11.489,12.071,12.673,13.293,13.93,14.585,15.254,15.938,16.636],"upper":[1.329,1.448,1.576,1.714,1.86,2.019,2.19,2.375,2.573,2.785,3.011,3.251,3.506,3.775,4.058,4.356,4.673,5.009,5.364,5.738,6.13,6.541,6.969,7.415,7.877,8.355,8.849,9.356,9.877,10.41,10.957,11.523,12.111,12.717,13.342,13.984,14.642,15.316,16.003,16.708,17.436]},"15":{"proposed":[2.019,2.181,2.353,2.534,2.724,2.924,3.133,3.35,3.576,3.81,4.052,4.302,4.558,4.821,5.09,5.364,5.644,5.929,6.218,6.515,6.826,7.152,7.497,7.861,8.244,8.645,9.064,9.501,9.954,10.427,10.922,11.441,11.981,12.543,13.125,13.727,14.347,14.985,15.64,16.31,16.994],"upper":[2.136,2.316,2.51,2.717,2.939,3.175,3.425,3.69,3.968,4.261,4.568,4.888,5.22,5.566,5.923,6.292,6.671,7.06,7.459,7.867,8.283,8.707,9.144,9.599,10.07,10.556,11.056,11.571,12.098,12.638,13.188,13.75,14.32,14.9,15.488,16.083,16.685,17.294,17.908,18.527,19.158]}};

// Explainer widgets for "Line-of-sight MIMO via intelligent reflecting surface". Each canvas is
// drawn in a fixed logical coordinate system (data-w × data-h, or data-nw × data-nh on narrow
// screens) and scaled to its displayed width. Math labels are HTML spans over the canvas.

const $ = (selector, root = document) => root.querySelector(selector);
const C = { fg: '#202825', mut: '#5d6964', line: '#d7dcd3', acc: '#005f59' };
const TAU = 2 * Math.PI;
const DEG = Math.PI / 180;
const FONT = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
const tex = String.raw;

/* ---------- canvas helpers ---------- */

function prep(canvas) {
  const g = canvas.getContext('2d');
  const holder = canvas.closest('.irs-overlay');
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
    if (holder) holder.style.setProperty('--irs-scale', scale);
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
  const holder = canvas.closest('.irs-overlay');
  const out = {};
  for (const [key, [content, cls]] of Object.entries(defs)) {
    const el = document.createElement('span');
    el.className = `irs-label ${cls || ''}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = content;
    holder.append(el);
    el.at = (g, x, y, show = true) => {
      el.hidden = !show;
      el.style.left = `${(100 * x) / g.W}%`;
      el.style.top = `${(100 * y) / g.H}%`;
    };
    el.num = el.querySelector('.irs-num');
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
    if (!output) return;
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

/* ---------- shared: the test pattern and its blur ---------- */

const NP = 96; // pattern samples per side
const LAM = 1e-3; // wavelength at 300 GHz [m]
const sinc = (x) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
const grid = (L, n = NP) => Array.from({ length: n }, (_, m) => -L / 2 + (L * (m + 0.5)) / n);

// A bold letter F, row-major from the top: asymmetric both ways, so a flip would show.
const PATTERN = (() => {
  const X = new Float64Array(NP * NP);
  const u = NP / 12;
  const rects = [[3, 2, 2.1, 8], [3, 2, 6.2, 1.7], [3, 5.3, 4.7, 1.6]];
  for (let j = 0; j < NP; j += 1) {
    for (let i = 0; i < NP; i += 1) {
      const x = (i + 0.5) / u;
      const y = (j + 0.5) / u;
      if (rects.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)) X[j * NP + i] = 1;
    }
  }
  return X;
})();

// B X B for a symmetric NP x NP kernel B: what matched filtering recovers of the pattern X,
// one dimension at a time.
function blur(X, B) {
  const n = NP;
  const T = new Float64Array(n * n);
  const O = new Float64Array(n * n);
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      const x = X[i * n + k];
      if (!x) continue;
      for (let j = 0; j < n; j += 1) T[i * n + j] += x * B[k * n + j];
    }
  }
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      const b = B[i * n + k];
      for (let j = 0; j < n; j += 1) O[i * n + j] += b * T[k * n + j];
    }
  }
  return O;
}
const kernel = (f) => {
  const B = new Float64Array(NP * NP);
  for (let m = 0; m < NP; m += 1) for (let k = 0; k < NP; k += 1) B[m * NP + k] = f(m, k);
  return B;
};

// Paint an NP x NP field, dark where large, into a square of side S at (x, y).
const tile = document.createElement('canvas');
tile.width = NP;
tile.height = NP;
function paint(g, X, x, y, S) {
  const tg = tile.getContext('2d');
  const img = tg.createImageData(NP, NP);
  let top = 0;
  for (const v of X) top = Math.max(top, v);
  for (let k = 0; k < NP * NP; k += 1) {
    const v = Math.max(0, Math.min(1, X[k] / (top || 1)));
    img.data[4 * k] = 255 - v * (255 - 32);
    img.data[4 * k + 1] = 255 - v * (255 - 40);
    img.data[4 * k + 2] = 255 - v * (255 - 37);
    img.data[4 * k + 3] = 255;
  }
  tg.putImageData(img, 0, 0);
  g.save();
  g.imageSmoothingEnabled = true;
  g.drawImage(tile, x, y, S, S);
  g.restore();
  g.strokeStyle = C.mut;
  g.lineWidth = 1;
  g.strokeRect(x, y, S, S);
}
// One grid cell per resolvable spot, if the cells are large enough to see.
function spots(g, x, y, S, cell) {
  if (cell < 5) return;
  g.save();
  g.strokeStyle = 'rgba(0, 95, 89, 0.35)';
  g.lineWidth = 0.8;
  const n = Math.floor(S / cell / 2);
  for (let k = -n; k <= n; k += 1) {
    const p = S / 2 + k * cell;
    if (p <= 0 || p >= S) continue;
    line(g, [x + p, y], [x + p, y + S], 'rgba(0, 95, 89, 0.35)', 0.8);
    line(g, [x, y + p], [x + S, y + p], 'rgba(0, 95, 89, 0.35)', 0.8);
  }
  g.restore();
}
const count = (n) => (n >= 10 ? Math.round(n).toLocaleString('en-US') : Math.max(1, n).toFixed(1));

/* ---------- 1. line of sight: the receiver resolves spots of width lambda D / L ---------- */

function dofWidget() {
  const canvas = $('#irs-dof');
  const g = prep(canvas);
  const L = 0.2;
  const xs = grid(L);
  const widget = register(canvas, draw);
  const dist = (v) => 40 ** (v / 1000);
  const dIn = slider('irs-dof-d', (v) => `${dist(v) < 10 ? dist(v).toFixed(1) : Math.round(dist(v))} m`, () => { widget.dirty = true; });
  const lab = labels(canvas, { spot: [tex`spot \(\lambda D/L_{\mathrm r}={}\)<span class="irs-num"></span>`] });
  let cache = { D: -1, out: null };

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const D = dist(dIn());
    if (cache.D !== D) {
      const del = (LAM * D) / L;
      cache = { D, out: blur(PATTERN, kernel((m, k) => sinc((xs[m] - xs[k]) / del))) };
    }
    const del = (LAM * D) / L;
    const P = g.narrow ? { S: 190, a: 25, b: 245, y: 56 } : { S: 200, a: 110, b: 410, y: 44 };
    paint(g, PATTERN, P.a, P.y, P.S);
    paint(g, cache.out, P.b, P.y, P.S);
    spots(g, P.b, P.y, P.S, (del / L) * P.S);
    if (!g.narrow) {
      line(g, [P.a + P.S + 26, P.y + P.S / 2], [P.b - 30, P.y + P.S / 2], C.mut, 1.6);
      arrowHead(g, [P.b - 22, P.y + P.S / 2], [P.a + P.S, P.y + P.S / 2], C.mut, 10);
    }
    text(g, 'transmitted pattern', P.a + P.S / 2, P.y + P.S + 22, { size: 14 });
    text(g, 'what the receiver resolves', P.b + P.S / 2, P.y + P.S + 22, { size: 14 });
    text(g, `≈ ${count((L / del) ** 2)} spots`, P.b + P.S / 2, P.y - 18, { size: 15, col: C.acc, w: 650 });
    lab.spot.num.textContent = `${(100 * del).toFixed(del < 0.1 ? 2 : 1)} cm`;
    lab.spot.at(g, P.b + P.S / 2, P.y + P.S + 46);
  }
}

/* ---------- 2. the phase of each element, set by the length of its path ---------- */

function phaseWidget() {
  const canvas = $('#irs-phase');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const rxIn = slider('irs-phase-rx', String, () => { widget.dirty = true; });
  // Units of the drawing: surface on the plane x = 0, y across, z up; wavelength exaggerated.
  const Y = 1.3;
  const Z = 0.8;
  const lam = 0.2;
  const t = [2.3, -1.7, -0.6];
  const PW = 260;
  const PH = 160;
  const off = document.createElement('canvas');
  off.width = PW;
  off.height = PH;
  let shown = -1;

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const u = rxIn() / 100;
    const r = [2.0, -0.5 + 2.1 * u, -0.6];
    if (shown !== u) {
      shown = u;
      const og = off.getContext('2d');
      const img = og.createImageData(PW, PH);
      for (let j = 0; j < PH; j += 1) {
        for (let i = 0; i < PW; i += 1) {
          const y = -Y + (2 * Y * (i + 0.5)) / PW;
          const z = Z - (2 * Z * (j + 0.5)) / PH;
          const len = Math.hypot(t[0], y - t[1], z - t[2]) + Math.hypot(r[0], y - r[1], z - r[2]);
          const c = (1 + Math.cos((TAU * len) / lam)) / 2;
          const o = 4 * (j * PW + i);
          img.data[o] = 255 - c * (255 - 0);
          img.data[o + 1] = 255 - c * (255 - 95);
          img.data[o + 2] = 255 - c * (255 - 89);
          img.data[o + 3] = 255;
        }
      }
      og.putImageData(img, 0, 0);
    }

    // Top view: the surface along the top edge, the two ends below it.
    const T = g.narrow ? { x0: 20, w: 420, y0: 46 } : { x0: 20, w: 320, y0: 46 };
    const s = T.w / 3.8;
    const top = (p) => [T.x0 + T.w / 2 + p[1] * s, T.y0 + p[0] * s];
    line(g, top([0, -Y]), top([0, Y]), C.acc, 5);
    text(g, 'surface', top([0, Y])[0] + 8, T.y0, { size: 13, col: C.mut, al: 'left' });
    for (const y of [-0.75, 0.2, 0.95]) {
      line(g, top(t), top([0, y]), C.mut, 1.2, [5, 4]);
      line(g, top([0, y]), top(r), C.mut, 1.2, [5, 4]);
      dot(g, top([0, y]), 3.5, '#fff', C.fg, 1.2);
    }
    for (const [p, name] of [[t, 'Tx'], [r, 'Rx']]) {
      const q = top(p);
      g.fillStyle = C.fg;
      g.fillRect(q[0] - 7, q[1] - 7, 14, 14);
      text(g, name, q[0], q[1] + 22, { size: 14 });
    }

    // The surface face on, shaded by phase.
    const F = g.narrow ? { x: 40, y: 380, w: 380 } : { x: 380, y: 52, w: 320 };
    const h = (F.w * Z) / Y;
    g.drawImage(off, F.x, F.y, F.w, h);
    g.strokeStyle = C.acc;
    g.lineWidth = 2;
    g.strokeRect(F.x, F.y, F.w, h);
    text(g, 'surface, face on', F.x + F.w / 2, F.y - 16, { size: 13, col: C.mut });
  }
}

/* ---------- 3. mirror or lens: what the receiver resolves ---------- */

function setPicker(selector, options) {
  const el = $(selector);
  el.value = el.dataset.value;
  el.innerHTML = options.map(([value, label, svg]) => `<button type="button" role="radio" data-value="${value}">${svg}<span>${label}</span></button>`).join('');
  const buttons = [...el.querySelectorAll('button')];
  const mark = () => buttons.forEach((b) => {
    const on = b.dataset.value === el.value;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  const choose = (b, focus) => {
    if (focus) b.focus();
    if (b.dataset.value === el.value) return;
    el.value = b.dataset.value;
    mark();
    el.dispatchEvent(new Event('change'));
  };
  mark();
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([el]);
  el.addEventListener('click', (event) => { const b = event.target.closest('button'); if (b) choose(b); });
  el.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const i = buttons.findIndex((b) => b.dataset.value === el.value);
    choose(buttons[(i + step + buttons.length) % buttons.length], true);
  });
  return el;
}

const MIRROR_SVG = `<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true"><line x1="40" y1="4" x2="40" y2="36" stroke="${C.acc}" stroke-width="3"/><path d="M6 8L40 20L6 32" fill="none" stroke="${C.fg}" stroke-width="1.6"/></svg>`;
const LENS_SVG = `<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true"><path d="M28 3Q35 20 28 37Q21 20 28 3Z" fill="rgba(0,95,89,.25)" stroke="${C.acc}" stroke-width="1.6"/><path d="M4 9L28 12L52 31M4 31L28 28L52 9" fill="none" stroke="${C.fg}" stroke-width="1.6"/></svg>`;

function lensWidget() {
  const canvas = $('#irs-lens');
  const g = prep(canvas);
  const D1 = 4;
  const D2 = 6;
  const Lt = 0.2;
  const Lr = 0.3;
  const xt = grid(Lt);
  const xr = grid(Lr);
  const widget = register(canvas, draw);
  const mode = setPicker('#irs-lens-mode', [['mirror', 'mirror', MIRROR_SVG], ['lens', 'lens', LENS_SVG]]);
  mode.addEventListener('change', () => { widget.dirty = true; });
  const sideIn = slider('irs-lens-side', (v) => `${v} cm`, () => { widget.dirty = true; });
  const lab = labels(canvas, { d1: [tex`\(D_1\)`], d2: [tex`\(D_2\)`] });
  const cache = new Map();

  // What the receiver resolves, on the transmit aperture: the pattern seen through B = A^T A.
  function resolved(key, Li) {
    if (cache.has(key)) return cache.get(key);
    let B;
    if (key === 'mirror') {
      // A plain mirror: the link to the mirror image of the receiver, D1 + D2 away.
      B = kernel((m, k) => sinc((Lr * (xt[m] - xt[k])) / (LAM * (D1 + D2))));
    } else {
      // The lens phases: the surface integral leaves sinc(L_i (x_r / D2 + x_t / D1) / lambda).
      const A = xr.map((a) => xt.map((b) => sinc((Li * (a / D2 + b / D1)) / LAM)));
      B = kernel((m, k) => A.reduce((sum, row) => sum + row[m] * row[k], 0));
    }
    const out = blur(PATTERN, B);
    if (cache.size > 40) cache.clear();
    cache.set(key, out);
    return out;
  }

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const Li = sideIn() / 100;
    const lens = mode.value === 'lens';

    // Ray diagram, unfolded: transmitter, surface, receiver.
    const R = g.narrow ? { x0: 40, x1: 420, yc: 150 } : { x0: 40, x1: 380, yc: 150 };
    const k = 290; // pixels per meter, across the link
    const xs = R.x0 + ((R.x1 - R.x0) * D1) / (D1 + D2);
    const tip = [R.x0, R.yc - (k * Lt) / 2];
    const hs = (k * Li) / 2;
    const yb = g.narrow ? 262 : 268;
    line(g, [R.x0 - 14, R.yc], [R.x1 + 14, R.yc], C.line, 1);
    g.save();
    g.beginPath();
    g.rect(R.x0 - 14, 8, R.x1 - R.x0 + 28, yb - 24);
    g.clip();
    for (const f of [-0.75, 0, 0.75]) {
      const p = [xs, R.yc + f * hs];
      const end = lens ? [R.x1, R.yc + (k * Lr) / 2] : [R.x1, tip[1] + ((p[1] - tip[1]) * (R.x1 - R.x0)) / (xs - R.x0)];
      line(g, tip, p, 'rgba(0, 95, 89, 0.55)', 1.3);
      line(g, p, end, 'rgba(0, 95, 89, 0.55)', 1.3);
    }
    g.restore();
    if (lens) {
      g.beginPath();
      g.ellipse(xs, R.yc, 8, hs, 0, 0, TAU);
      g.fillStyle = 'rgba(0, 95, 89, 0.18)';
      g.fill();
      g.strokeStyle = C.acc;
      g.lineWidth = 1.6;
      g.stroke();
    } else line(g, [xs, R.yc - hs], [xs, R.yc + hs], C.acc, 3);
    // Transmit aperture as an upright arrow; with the lens, its image on the receive aperture.
    line(g, [R.x0, R.yc + (k * Lt) / 2], tip, C.fg, 2.6);
    arrowHead(g, tip, [R.x0, R.yc], C.fg, 10);
    line(g, [R.x1, R.yc - (k * Lr) / 2], [R.x1, R.yc + (k * Lr) / 2], lens ? C.line : C.mut, 6);
    if (lens) {
      const im = [R.x1, R.yc + (k * Lr) / 2];
      line(g, [R.x1, R.yc - (k * Lr) / 2], im, C.fg, 2.6);
      arrowHead(g, im, [R.x1, R.yc], C.fg, 10);
    }
    text(g, 'transmitter', R.x0, R.yc + (k * Lr) / 2 + 30, { size: 13, col: C.mut });
    text(g, 'surface', xs, R.yc + hs + 18, { size: 13, col: C.mut });
    text(g, 'receiver', R.x1, R.yc + (k * Lr) / 2 + 30, { size: 13, col: C.mut });
    if (!g.narrow) {
      text(g, lens ? 'inverted' : 'no', R.x1 + 12, R.yc - 9, { size: 13, al: 'left', col: lens ? C.fg : C.mut });
      text(g, 'image', R.x1 + 12, R.yc + 9, { size: 13, al: 'left', col: lens ? C.fg : C.mut });
    } else if (lens) text(g, 'inverted image', R.x1, R.yc - (k * Lr) / 2 - 16, { size: 13, al: 'right' });
    else text(g, 'no image', R.x1, R.yc + (k * Lr) / 2 + 48, { size: 13, al: 'right', col: C.mut });
    line(g, [R.x0, yb], [R.x1, yb], C.mut, 1);
    for (const x of [R.x0, xs, R.x1]) line(g, [x, yb - 5], [x, yb + 5], C.mut, 1);
    lab.d1.at(g, (R.x0 + xs) / 2, yb + 16);
    lab.d2.at(g, (xs + R.x1) / 2, yb + 16);

    // What the receiver resolves.
    const O = g.narrow ? { x: 100, y: 330, S: 260 } : { x: 470, y: 46, S: 220 };
    const key = lens ? `lens${Li.toFixed(2)}` : 'mirror';
    paint(g, resolved(key, Li), O.x, O.y, O.S);
    const del = lens ? (LAM * D1) / Li : (LAM * (D1 + D2)) / Lr;
    spots(g, O.x, O.y, O.S, (del / Lt) * O.S);
    text(g, `≈ ${count((Lt / del) ** 2)} spots`, O.x + O.S / 2, O.y - 18, { size: 15, col: C.acc, w: 650 });
    text(g, 'what the receiver resolves', O.x + O.S / 2, O.y + O.S + 22, { size: 14 });
  }
}

/* ---------- 4. the lens phases against the upper bound ---------- */

function apertureSvg(theta) {
  const k = 60;
  const c = 32;
  const T = [0.4 * Math.sin(theta * DEG) * k, 0.4 * k];
  const Rr = [0.2 * Math.cos(30 * DEG) * k, 0.2 * k];
  const rect = ([hx, hy], fill, edge) => `<rect x="${(c - hx).toFixed(1)}" y="${(c - hy).toFixed(1)}" width="${(2 * hx).toFixed(1)}" height="${(2 * hy).toFixed(1)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/>`;
  return `<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">${rect(T, '#d5d8dd', '#6a707a')}${rect(Rr, 'rgba(0,95,89,.3)', C.acc)}</svg>`;
}

function rateWidget() {
  const canvas = $('#irs-rate');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const pick = setPicker('#irs-rate-angle', [
    ['45', tex`\(\theta=45^\circ\)<small>covered</small>`, apertureSvg(45)],
    ['15', tex`\(\theta=15^\circ\)<small>not covered</small>`, apertureSvg(15)],
  ]);
  pick.addEventListener('change', () => { widget.dirty = true; });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const d = RISRATE[pick.value];
    const P = RISRATE.Pt;
    const F = g.narrow ? { x0: 70, x1: 340, y0: 290, y1: 30 } : { x0: 90, x1: 590, y0: 262, y1: 24 };
    const ax = axes(g, { ...F, xr: [-10, 10], yr: [0, 20], xt: [-10, -5, 0, 5, 10], yt: [0, 5, 10, 15, 20], yl: 'spectral efficiency [bit/s/Hz]' });
    text(g, 'transmit power [dBm]', (F.x0 + F.x1) / 2, F.y0 + 42, { size: 14 });
    path(g, [...P.map((x, i) => [ax.X(x), ax.Y(d.upper[i])]), ...P.map((x, i) => [ax.X(x), ax.Y(d.proposed[i])]).reverse()], true);
    g.fillStyle = 'rgba(0, 95, 89, 0.1)';
    g.fill();
    stroke(g, P.map((x, i) => [ax.X(x), ax.Y(d.upper[i])]), C.fg, 2.4);
    stroke(g, P.map((x, i) => [ax.X(x), ax.Y(d.proposed[i])]), C.acc, 2.6, [9, 6]);
    const n = P.length - 1;
    let yu = ax.Y(d.upper[n]);
    let yp = ax.Y(d.proposed[n]);
    if (yp - yu < 18) { const m = (yu + yp) / 2; yu = m - 9; yp = m + 9; }
    text(g, 'upper bound', F.x1 + 8, yu, { size: 13, al: 'left' });
    text(g, 'lens phases', F.x1 + 8, yp, { size: 13, al: 'left', col: C.acc, w: 600 });
  }
}

/* ---------- start ---------- */

dofWidget();
phaseWidget();
lensWidget();
rateWidget();
requestAnimationFrame(frame);
