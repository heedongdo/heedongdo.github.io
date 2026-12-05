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
  const plotCanvas = $('#ma-offset-plot');
  const curveCanvas = $('#ma-offset-curve');
  const gp = prep(plotCanvas); const gc = prep(curveCanvas);
  const delta = (r) => -10 * Math.log10(1 - r * r);
  const RMAX = 0.99;
  const B0 = { x0: 74, y0: 236, w: 500, h: 196 };
  let r = 0.9;

  const draw = () => {
    const offset = delta(r);
    const keep = 1 - r * r;
    curveCanvas.setAttribute('aria-valuenow', r.toFixed(2));
    curveCanvas.setAttribute('aria-valuetext', `correlation ${r.toFixed(2)}, power offset ${offset.toFixed(1)} decibels`);

    // Two users at equal SNR (array gain included): sum rates with and without correlation.
    const orth = (db) => 2 * Math.log2(1 + 10 ** (db / 10));
    const zf = (db) => 2 * Math.log2(1 + keep * 10 ** (db / 10));
    gp.clearRect(0, 0, gp.W, gp.H);
    const A = -10; const B = 40;
    const ax = axes(gp, { x0: 74, y0: 342, w: 500, h: 320, xr: [A, B], yr: [0, 30], xt: [-10, 0, 10, 20, 30, 40], yt: [0, 10, 20, 30], fx: minus, xl: 'SNR [dB]', yl: 'Sum rate [bit/s/Hz]' });
    curve(gp, ax, orth, A, B, 200, C.fg, 2.4);
    curve(gp, ax, zf, A, B, 200, C.acc, 2.4);
    text(gp, 'Orthogonal users', ax.X(6), ax.Y(orth(6)) - 20, { size: 14, al: 'right' });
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
      text(gp, '0 dB: the users are orthogonal', ax.X(-8), ax.Y(27), { size: 16, col: C.acc, w: '650', al: 'left' });
    }

    // The closed form; the dot is the handle that sets the correlation.
    gc.clearRect(0, 0, gc.W, gc.H);
    const bx = axes(gc, { ...B0, xr: [0, 1], yr: [0, 20], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 10, 20], xl: 'Correlation', yl: 'Power offset [dB]' });
    curve(gc, bx, delta, 0, 0.995, 300, C.acc, 2.4);
    const handle = [bx.X(r), bx.Y(offset)];
    line(gc, [handle[0], bx.Y(0)], handle, C.acc, 1, [3, 4]);
    dot(gc, handle, 15, 'rgba(0, 95, 89, 0.12)');
    dot(gc, handle, 8, '#fff', C.acc, 2.6);
  };

  // Drag (or click) anywhere on the lower plot to move the handle along the curve.
  const setFromPointer = (event) => {
    const rect = curveCanvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * gc.W / rect.width;
    r = Math.round(clamp((x - B0.x0) / B0.w, 0, RMAX) * 100) / 100;
    draw();
  };
  let dragging = false;
  curveCanvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    curveCanvas.setPointerCapture(event.pointerId);
    setFromPointer(event);
  });
  curveCanvas.addEventListener('pointermove', (event) => { if (dragging) setFromPointer(event); });
  const stop = () => { dragging = false; };
  curveCanvas.addEventListener('pointerup', stop);
  curveCanvas.addEventListener('pointercancel', stop);
  curveCanvas.addEventListener('keydown', (event) => {
    const steps = { ArrowLeft: -0.01, ArrowDown: -0.01, ArrowRight: 0.01, ArrowUp: 0.01, PageDown: -0.1, PageUp: 0.1 };
    if (event.key in steps) r = clamp(Math.round((r + steps[event.key]) * 100) / 100, 0, RMAX);
    else if (event.key === 'Home') r = 0;
    else if (event.key === 'End') r = RMAX;
    else return;
    event.preventDefault();
    draw();
  });
  return { draw, canvases: [gp, gc] };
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
  return { draw: (dt) => { v.changed = false; draw(dt); }, animated, element: canvas.closest('figure'), canvases: [g, gk, gx], redrawAll: () => { changed = true; } };
}

/* ---------- start ---------- */

const offset = offsetWidget();
const move = moveWidget();
const zono = zonoWidget();
const cover = coverWidget();
register($('#ma-offset-plot'), offset.draw, () => false);
register(move.element, move.draw, move.animated);
register(zono.element, zono.draw, zono.animated);
register(cover.element, cover.draw, cover.animated);

const allCanvases = [...offset.canvases, ...move.canvases, ...zono.canvases, ...cover.canvases];
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    allCanvases.forEach((g) => g.fit());
    cover.redrawAll();
    move.reset();
    widgets.forEach((widget) => { widget.dirty = true; });
    offset.draw();
  }, 100);
});
offset.draw();
requestAnimationFrame(frame);
