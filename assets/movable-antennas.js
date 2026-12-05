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
  const canvas = $('#ma-offset-plot');
  const gp = prep(canvas);
  const delta = (r) => -10 * Math.log10(1 - r * r);
  const RMAX = 0.99;
  const BG = getComputedStyle(document.body).backgroundColor || '#f7f5ef';
  // The inset (power offset versus correlation) sits in the empty top-left corner.
  const INS = { x0: 140, y0: 118, w: 150, h: 76 };
  let r = 0.9;

  const draw = () => {
    const offset = delta(r);
    const keep = 1 - r * r;
    canvas.setAttribute('aria-valuenow', r.toFixed(2));
    canvas.setAttribute('aria-valuetext', `correlation ${r.toFixed(2)}, power offset ${offset.toFixed(1)} decibels`);

    // Two users at equal SNR (array gain included): sum rates with and without correlation.
    const orth = (db) => 2 * Math.log2(1 + 10 ** (db / 10));
    const zf = (db) => 2 * Math.log2(1 + keep * 10 ** (db / 10));
    gp.clearRect(0, 0, gp.W, gp.H);
    const A = -10; const B = 40;
    const ax = axes(gp, { x0: 74, y0: 342, w: 500, h: 320, xr: [A, B], yr: [0, 30], xt: [-10, 0, 10, 20, 30, 40], yt: [0, 10, 20, 30], fx: minus, xl: 'SNR [dB]', yl: 'Sum rate [bit/s/Hz]' });
    curve(gp, ax, orth, A, B, 200, C.fg, 2.4);
    curve(gp, ax, zf, A, B, 200, C.acc, 2.4);
    text(gp, 'Orthogonal users', ax.X(6), ax.Y(orth(6)) - 20, { size: 14, al: 'right' });

    // Inset: the closed form; its dot is the handle that sets the correlation.
    gp.fillStyle = BG;
    gp.fillRect(INS.x0 - 54, INS.y0 - INS.h - 14, INS.w + 70, INS.h + 62);
    const bx = axes(gp, { ...INS, xr: [0, 1], yr: [0, 20], xt: [0, 0.5, 1], yt: [0, 10, 20], xl: 'Correlation', yl: 'Power offset [dB]' });
    curve(gp, bx, delta, 0, 0.995, 300, C.acc, 2.2);
    const handle = [bx.X(r), bx.Y(offset)];
    line(gp, [handle[0], bx.Y(0)], handle, C.acc, 1, [3, 4]);
    dot(gp, handle, 13, 'rgba(0, 95, 89, 0.12)');
    dot(gp, handle, 7, '#fff', C.acc, 2.4);

    if (offset > 0.05) {
      text(gp, 'Zero-forcing, correlated users', ax.X(24), ax.Y(zf(24)) + 24, { size: 14, col: C.acc, al: 'left' });
      const d1 = 36; const y = ax.Y(zf(d1));
      const x0 = ax.X(d1 - offset); const x1 = ax.X(d1);
      line(gp, [x0, y], [x1, y], C.acc, 1.5);
      if (x1 - x0 > 18) {
        for (const [x, s] of [[x0, 1], [x1, -1]]) {
          path(gp, [[x, y], [x + 8 * s, y - 4.5], [x + 8 * s, y + 4.5]], true);
          gp.fillStyle = C.acc;
          gp.fill();
        }
      }
      text(gp, `${offset.toFixed(1)} dB`, x0 - 12, y, { size: 18, col: C.acc, w: '650', al: 'right' });
    } else {
      text(gp, '0 dB: the users are orthogonal', ax.X(17), ax.Y(4), { size: 16, col: C.acc, w: '650', al: 'left' });
    }

  };

  // Drag (or click) inside the inset to move the handle along the curve.
  const logical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * gp.W / rect.width, (event.clientY - rect.top) * gp.H / rect.height];
  };
  const inInset = ([x, y]) => x > INS.x0 - 20 && x < INS.x0 + INS.w + 20 && y > INS.y0 - INS.h - 18 && y < INS.y0 + 24;
  const setFrom = ([x]) => {
    r = Math.round(clamp((x - INS.x0) / INS.w, 0, RMAX) * 100) / 100;
    draw();
  };
  let dragging = false;
  canvas.addEventListener('pointerdown', (event) => {
    const q = logical(event);
    if (!inInset(q)) return;
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    setFrom(q);
  });
  canvas.addEventListener('pointermove', (event) => {
    const q = logical(event);
    canvas.style.cursor = dragging || inInset(q) ? 'ew-resize' : '';
    if (dragging) setFrom(q);
  });
  const stop = () => { dragging = false; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('keydown', (event) => {
    const steps = { ArrowLeft: -0.01, ArrowDown: -0.01, ArrowRight: 0.01, ArrowUp: 0.01, PageDown: -0.1, PageUp: 0.1 };
    if (event.key in steps) r = clamp(Math.round((r + steps[event.key]) * 100) / 100, 0, RMAX);
    else if (event.key === 'Home') r = 0;
    else if (event.key === 'End') r = RMAX;
    else return;
    event.preventDefault();
    draw();
  });
  return { draw, canvases: [gp] };
}

/* ---------- 1c. the line-of-sight channel ---------- */

function losWidget() {
  const canvas = $('#ma-los');
  const g = prep(canvas);
  const labR = $('#ma-los-r'); const labX = $('#ma-los-x'); const labP = $('#ma-los-proj');
  const O = [300, 196]; const S = 92;
  // Antenna positions [wavelengths] in the plane of the drawing.
  const ANT = [[-1.9, -0.6], [-1.2, 0.95], [-0.45, -1.1], [-0.3, 0.65], [1.0, -0.9], [1.85, 0.7]];
  const HI = 5;
  let th = 50 * Math.PI / 180;
  let dirty = true;
  const P = (x) => [O[0] + S * x[0], O[1] - S * x[1]];
  const at = (a, u, b, v) => [a * u[0] + b * v[0], a * u[1] + b * v[1]];
  const place = (el, q) => { el.style.left = `${q[0] / g.W * 100}%`; el.style.top = `${q[1] / g.H * 100}%`; };
  const arrow = (a, b, color, width) => {
    line(g, a, b, color, width);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    path(g, [b, [b[0] - 11 * Math.cos(ang - 0.4), b[1] - 11 * Math.sin(ang - 0.4)], [b[0] - 11 * Math.cos(ang + 0.4), b[1] - 11 * Math.sin(ang + 0.4)]], true);
    g.fillStyle = color;
    g.fill();
  };

  const draw = () => {
    dirty = false;
    const r = [Math.cos(th), Math.sin(th)];
    const n = [-Math.sin(th), Math.cos(th)];
    g.clearRect(0, 0, g.W, g.H);

    // Wavefronts: lines of constant phase, one wavelength apart.
    for (let c = -6; c <= 6; c += 1) line(g, P(at(c, r, -8, n)), P(at(c, r, 8, n)), 'rgba(0, 95, 89, 0.2)', 1.2);
    line(g, P(at(-8, r, 0, n)), P(at(8, r, 0, n)), 'rgba(93, 105, 100, 0.45)', 1, [4, 5]);

    // Projection of the highlighted antenna onto the direction of the user.
    const xh = ANT[HI];
    const p = xh[0] * r[0] + xh[1] * r[1];
    line(g, P(xh), P(at(p, r, 0, n)), C.mut, 1, [3, 4]);
    const off = -20 / S;
    const d0 = P(at(0, r, off, n)); const d1 = P(at(p, r, off, n));
    line(g, d0, d1, C.acc, 2.6);
    for (const q of [0, p]) line(g, P(at(q, r, off - 5 / S, n)), P(at(q, r, off + 5 / S, n)), C.acc, 2);

    arrow(P([0, 0]), P(r), C.fg, 2.4);
    dot(g, P([0, 0]), 3.5, C.fg);

    ANT.forEach((x, i) => {
      const q = P(x);
      const phase = TAU * (x[0] * r[0] + x[1] * r[1]);
      dot(g, q, 15, '#fffdfa', i === HI ? C.acc : '#85908a', i === HI ? 2.2 : 1.3);
      line(g, q, [q[0] + 12 * Math.cos(phase), q[1] - 12 * Math.sin(phase)], C.acc, 2.4);
      dot(g, q, 3, C.fg);
    });

    place(labR, P(at(0.95, r, 0.34, n)));
    place(labX, [P(xh)[0], P(xh)[1] + 30]);
    place(labP, P(at(p / 2, r, -0.6, n)));
  };

  const setFrom = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * g.W / rect.width - O[0];
    const y = O[1] - (event.clientY - rect.top) * g.H / rect.height;
    if (Math.hypot(x, y) > 8) { th = Math.atan2(y, x); dirty = true; }
  };
  let dragging = false;
  canvas.addEventListener('pointerdown', (event) => { dragging = true; canvas.setPointerCapture(event.pointerId); setFrom(event); });
  canvas.addEventListener('pointermove', (event) => { if (dragging) setFrom(event); });
  const stop = () => { dragging = false; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('keydown', (event) => {
    const steps = { ArrowLeft: 3, ArrowUp: 3, ArrowRight: -3, ArrowDown: -3 };
    if (!(event.key in steps)) return;
    th += steps[event.key] * Math.PI / 180;
    dirty = true;
    event.preventDefault();
  });
  return { draw, animated: () => dirty, element: canvas.closest('figure'), canvases: [g], reset: () => { dirty = true; } };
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
  let touched = false;
  button.addEventListener('click', () => { anim = Number(slider.value) > 0.5 ? -1 : 1; });
  slider.addEventListener('input', () => { anim = 0; touched = true; });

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
  // The slider must redraw on its own: with reduced motion there is no running animation.
  const animated = () => anim !== 0 || touched || v.dragging || v.changed || !reduceMotion;
  return { draw: (dt) => { v.changed = false; touched = false; draw(dt); }, animated, element: canvas.closest('figure'), canvases: [g, gg], reset: () => { lastValue = -1; } };
}

/* ---------- 3a. building a zonotope array, one generator at a time ---------- */

function zonoWidget() {
  const canvas = $('#ma-zono-3d');
  const g = prep(canvas);
  const v = view(canvas, { yaw: 3.12, pitch: 0.3, s: 165, cy: 170 });
  const steps = $$('.ma-step');
  const count = $('#ma-zono-count');
  let M = 3;
  let grow = 1;
  let dirty = true;
  const select = (k) => {
    if (k === M) return;
    M = k;
    grow = reduceMotion ? 1 : 0;
    dirty = true;
  };
  steps.forEach((button, i) => {
    button.style.setProperty('--gen', ZCOL[i]);
    button.addEventListener('click', () => select(i + 1));
  });

  const draw = (dt) => {
    dirty = false;
    if (grow < 1) grow = Math.min(1, grow + dt / 1.1);
    if (!reduceMotion && !v.dragging) v.yaw += dt * 0.12;
    const e = grow * grow * (3 - 2 * grow);
    steps.forEach((button, i) => {
      button.classList.toggle('is-on', i < M);
      button.setAttribute('aria-pressed', String(i + 1 === M));
    });
    count.textContent = `${2 ** M} antennas`;

    // Antenna n has signs ±1/2 per generator; the newest generator opens up as e goes 0 → 1.
    const signs = [];
    for (let n = 0; n < 2 ** M; n += 1) signs.push([...Array(M)].map((_, m) => ((n >> m) & 1 ? 0.5 : -0.5)));
    const X = signs.map((s) => [0, 1, 2].map((r) => s.reduce((acc, c, m) => acc + c * GENERATORS[m][r] * (m === M - 1 ? e : 1), 0)));

    g.clearRect(0, 0, g.W, g.H);
    const items = [];
    signs.forEach((s, i) => signs.forEach((q, j) => {
      if (j <= i) return;
      const differ = s.map((c, m) => (c !== q[m] ? m : -1)).filter((m) => m >= 0);
      if (differ.length !== 1) return;
      const a = v.p(X[i]); const b = v.p(X[j]);
      items.push([(a[2] + b[2]) / 2, () => line(g, a, b, ZCOL[differ[0]], 2.8)]);
    }));
    X.forEach((x) => { const q = v.p(x); items.push([q[2] - 0.01, () => dot(g, q, 7, C.plate, '#fff', 1.6)]); });
    items.sort((a, b) => b[0] - a[0]).forEach((item) => item[1]());
  };
  const animated = () => dirty || grow < 1 || v.dragging || v.changed || !reduceMotion;
  return { draw: (dt) => { v.changed = false; draw(dt); }, animated, element: canvas.closest('figure'), canvases: [g] };
}

/* ---------- 3. generators and graph covering ---------- */

// Generator m nulls pair (k, l) when <e_kl, t_m> is a half-integer.
const nullsPair = (m, e) => Math.abs(Math.cos(Math.PI * zdot(e, GENERATORS[m]))) < 0.02;

// The four points a generator nulls, ordered around their parallelogram (a + c = b + d).
function parallelogram(m) {
  const P = PAIRS.filter(([, , e]) => nullsPair(m, e)).map(([, , e]) => e);
  if (P.length !== 4) return null;
  for (const [a, b, c, d] of [[0, 1, 2, 3], [0, 2, 1, 3], [0, 1, 3, 2]]) {
    const gap = [0, 1, 2].reduce((s, r) => s + Math.abs(P[a][r] + P[c][r] - P[b][r] - P[d][r]), 0);
    if (gap < 1e-3) return [P[a], P[b], P[c], P[d]];
  }
  return null;
}

/* ---------- 3b. covering the difference vectors with null planes ---------- */

function coverWidget() {
  const canvas = $('#ma-cover-3d');
  const g = prep(canvas);
  const v = view(canvas, { yaw: 0.6, pitch: 0.32, s: 132, cy: 200 });
  const gx = prep($('#ma-cover-array'));
  const toggles = $$('.ma-toggle');
  const count = $('#ma-cover-count');
  const antennas = $('#ma-cover-antennas');
  // Half-extents of the box, fitted to the difference vectors with some margin.
  const BOX = [1.05, 1.8, 0.75];
  // Clip a convex 3D polygon to the box (Sutherland-Hodgman, one face at a time).
  const clip = (poly) => {
    for (let r = 0; r < 3; r += 1) {
      for (const sg of [1, -1]) {
        const inside = (q) => sg * q[r] <= BOX[r];
        const out = [];
        poly.forEach((a, i) => {
          const b = poly[(i + 1) % poly.length];
          if (inside(a)) out.push(a);
          if (inside(a) !== inside(b)) {
            const u = (sg * BOX[r] - a[r]) / (b[r] - a[r]);
            out.push(a.map((x, k) => x + u * (b[k] - x)));
          }
        });
        poly = out;
        if (!poly.length) return poly;
      }
    }
    return poly;
  };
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
    for (let m = 0; m < 3; m += 1) if (on[m] && nullsPair(m, e)) return ZCOL[m];
    return null;
  };

  function cube() {
    const corners = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x * BOX[0], y * BOX[1], z * BOX[2]]);
    for (let i = 0; i < 8; i += 1) {
      for (let j = i + 1; j < 8; j += 1) {
        let d = 0;
        for (let k = 0; k < 3; k += 1) if (corners[i][k] !== corners[j][k]) d += 1;
        if (d === 1) line(g, v.p(corners[i]), v.p(corners[j]), 'rgba(32, 40, 37, 0.12)', 1);
      }
    }
  }

  function arrayView() {
    const active = [0, 1, 2].filter((m) => on[m]);
    const X = [];
    for (let s = 0; s < (1 << active.length); s += 1) {
      const x = [0, 0, 0];
      active.forEach((m, i) => { const sg = (s >> i & 1) ? 0.5 : -0.5; for (let r = 0; r < 3; r += 1) x[r] += sg * GENERATORS[m][r]; });
      X.push(x);
    }
    const ca = Math.cos(3.12); const sa = Math.sin(3.12); const cp = Math.cos(0.3); const sp = Math.sin(0.3);
    const project = (q) => {
      const x1 = q[0] * ca - q[1] * sa; const y1 = q[0] * sa + q[1] * ca;
      return [gx.W / 2 + 56 * x1, gx.H / 2 - 56 * (q[2] * cp + y1 * sp)];
    };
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
    if (changed) {
      changed = false;
      toggles.forEach((button, m) => button.classList.toggle('is-on', on[m]));
      count.textContent = `${PAIRS.filter(([, , e]) => nulledBy(e)).length} of 10 points on a null plane`;
      arrayView();
    }
    g.clearRect(0, 0, g.W, g.H);
    cube();
    const shapes = [];
    GENERATORS.forEach((t, m) => {
      if (!on[m]) return;
      const nt = Math.hypot(...t); const n = t.map((c) => c / nt);
      const a0 = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      const a = [n[1] * a0[2] - n[2] * a0[1], n[2] * a0[0] - n[0] * a0[2], n[0] * a0[1] - n[1] * a0[0]];
      const na = Math.hypot(...a); const A = a.map((c) => c / na);
      const B = [n[1] * A[2] - n[2] * A[1], n[2] * A[0] - n[0] * A[2], n[0] * A[1] - n[1] * A[0]];
      // Draw only the null planes that carry nulled points, each centered on its points.
      const levels = new Map();
      PAIRS.forEach(([, , e]) => {
        if (!nullsPair(m, e)) return;
        const key = Math.round(zdot(e, t) * 2);
        if (!levels.has(key)) levels.set(key, []);
        levels.get(key).push(e);
      });
      levels.forEach((pts, key) => {
        const ctr = [0, 1, 2].map((r) => pts.reduce((s, e) => s + e[r], 0) / pts.length);
        const off = key / 2 / nt - zdot(ctr, n);
        const c = ctr.map((x, r) => x + off * n[r]);
        const S = 0.95;
        const quad = clip([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => c.map((x, r) => x + S * (i * A[r] + j * B[r])))).map((q) => v.p(q));
        if (quad.length < 3) return;
        shapes.push([v.p(c)[2], () => {
          path(g, quad, true);
          g.fillStyle = ZCOL[m]; g.globalAlpha = 0.07; g.fill();
          g.globalAlpha = 0.35; g.strokeStyle = ZCOL[m]; g.lineWidth = 1; g.stroke();
          g.globalAlpha = 1;
        }]);
      });
      // The four nulled points form a parallelogram.
      const par = parallelogram(m);
      if (par) {
        const q = par.map((e) => v.p(e));
        shapes.push([q.reduce((s, x) => s + x[2], 0) / 4 - 0.5, () => {
          path(g, q, true);
          g.fillStyle = ZCOL[m]; g.globalAlpha = 0.16; g.fill();
          g.globalAlpha = 1; g.strokeStyle = ZCOL[m]; g.lineWidth = 2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
        }]);
      }
    });
    shapes.sort((x, y) => y[0] - x[0]).forEach(([, paint]) => paint());
    dot(g, v.p([0, 0, 0]), 2.5, C.mut);
    PAIRS.map(([k, l, e]) => [v.p(e), k, l, nulledBy(e)]).sort((x, y) => y[0][2] - x[0][2]).forEach(([q, k, l, color]) => {
      dot(g, q, color ? 7 : 5, color ? '#fff' : C.fg, color || C.fg, color ? 2.6 : 1);
      text(g, `${k + 1}${l + 1}`, q[0] + 12, q[1] - 10, { size: 12, w: '650', col: color || C.mut });
    });
  };
  const animated = () => v.dragging || v.changed || !reduceMotion || changed;
  return { draw: (dt) => { v.changed = false; draw(dt); }, animated, element: canvas.closest('figure'), canvases: [g, gx], redrawAll: () => { changed = true; } };
}

/* ---------- 3c. three 4-cycles cover the complete graph ---------- */

function sumWidget() {
  const canvas = $('#ma-cover-sum');
  const g = prep(canvas);
  const labels = [0, 1, 2].map((m) => $(`#ma-sum-t${m + 1}`));
  const CX = [72, 224, 376, 528]; const CY = 104; const R = 44;
  const draw = () => {
    g.clearRect(0, 0, g.W, g.H);
    CX.forEach((cx, slot) => {
      const V = [0, 1, 2, 3, 4].map((i) => [cx - R * Math.sin(TAU * i / 5), CY - R * Math.cos(TAU * i / 5)]);
      PAIRS.forEach(([k, l, e]) => {
        const gens = (slot < 3 ? [slot] : [0, 1, 2]).filter((m) => nullsPair(m, e));
        if (!gens.length) { line(g, V[k], V[l], 'rgba(32, 40, 37, 0.13)', 1.2); return; }
        const dx = V[l][0] - V[k][0]; const dy = V[l][1] - V[k][1]; const len = Math.hypot(dx, dy);
        const nx = -dy / len; const ny = dx / len;
        gens.forEach((m, index) => {
          const o = (index - (gens.length - 1) / 2) * 3.6;
          line(g, [V[k][0] + nx * o, V[k][1] + ny * o], [V[l][0] + nx * o, V[l][1] + ny * o], ZCOL[m], 2.8);
        });
      });
      V.forEach((q, i) => { dot(g, q, 9, '#fff', C.fg, 1.3); text(g, String(i + 1), q[0], q[1] + 1, { size: 10.5, w: '650' }); });
      if (slot < 3) {
        labels[slot].style.left = `${cx / g.W * 100}%`;
        labels[slot].style.top = `${20 / g.H * 100}%`;
      } else text(g, 'all ten pairs', cx, 20, { size: 13, col: C.mut });
    });
    [[148, '+'], [300, '+'], [452, '=']].forEach(([x, s]) => text(g, s, x, CY, { size: 26, col: C.mut }));
  };
  return { draw, canvases: [g] };
}

/* ---------- start ---------- */

const offset = offsetWidget();
const los = losWidget();
const move = moveWidget();
const zono = zonoWidget();
const cover = coverWidget();
const sum = sumWidget();
register($('#ma-offset-plot'), offset.draw, () => false);
register(los.element, los.draw, los.animated);
register(move.element, move.draw, move.animated);
register(zono.element, zono.draw, zono.animated);
register(cover.element, cover.draw, cover.animated);
register($('#ma-cover-sum'), sum.draw, () => false);

const allCanvases = [...offset.canvases, ...los.canvases, ...move.canvases, ...zono.canvases, ...cover.canvases, ...sum.canvases];
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    allCanvases.forEach((g) => g.fit());
    cover.redrawAll();
    move.reset();
    los.reset();
    widgets.forEach((widget) => { widget.dirty = true; });
    offset.draw();
  }, 100);
});
offset.draw();
requestAnimationFrame(frame);
