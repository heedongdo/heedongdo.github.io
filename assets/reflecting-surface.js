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

/* ---------- shared: two transmit antennas, as the receiver sees them ---------- */

const LAM = 1e-3; // wavelength at 300 GHz [m]
const sinc = (x) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
const BLUE = [47, 95, 134];
const RED = [181, 73, 43];
const rgb = (c, a = 1) => `rgba(${c.join(', ')}, ${a})`;
const ANT = [-0.01, 0.01]; // the two transmit antennas, 2 cm apart [m]
const count = (n) => (n < 1.05 ? '≈ 1 spot' : `≈ ${n >= 10 ? Math.round(n).toLocaleString('en-US') : n.toFixed(1)} spots`);
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// One grid cell per resolvable spot, if the cells are large enough to see.
function spots(g, x, y, S, cell) {
  if (cell < 5) return;
  const n = Math.floor(S / cell / 2);
  for (let k = -n; k <= n; k += 1) {
    const p = S / 2 + k * cell;
    if (p <= 0 || p >= S) continue;
    line(g, [x + p, y], [x + p, y + S], 'rgba(0, 95, 89, 0.35)', 0.8);
    line(g, [x, y + p], [x + S, y + p], 'rgba(0, 95, 89, 0.35)', 0.8);
  }
}

// The transmit aperture of side L, drawn as a square of side S at (x, y), as the receiver sees
// it: each antenna smeared over a spot of width del, with one grid cell per spot.
const NB = 120;
const tile = document.createElement('canvas');
tile.width = NB;
tile.height = NB;
function aperture(g, x, y, S, L, del) {
  const tg = tile.getContext('2d');
  const img = tg.createImageData(NB, NB);
  const cut = (a) => Array.from({ length: NB }, (_, i) => sinc((-L / 2 + (L * (i + 0.5)) / NB - a) / del) ** 2);
  const fy = cut(0);
  const f1 = cut(ANT[0]);
  const f2 = cut(ANT[1]);
  for (let j = 0; j < NB; j += 1) {
    for (let i = 0; i < NB; i += 1) {
      const a = 0.85 * f1[i] * fy[j];
      const b = 0.85 * f2[i] * fy[j];
      const o = 4 * (j * NB + i);
      for (let c = 0; c < 3; c += 1) img.data[o + c] = 255 * (1 - a * (1 - BLUE[c] / 255)) * (1 - b * (1 - RED[c] / 255));
      img.data[o + 3] = 255;
    }
  }
  tg.putImageData(img, 0, 0);
  g.save();
  g.imageSmoothingEnabled = true;
  g.drawImage(tile, x, y, S, S);
  g.restore();
  spots(g, x, y, S, (del / L) * S);
  g.strokeStyle = C.mut;
  g.lineWidth = 1;
  g.strokeRect(x, y, S, S);
  ANT.forEach((a, n) => {
    const p = [x + S / 2 + (a / L) * S, y + S / 2];
    dot(g, p, 4.5, null, '#fff', 2.6);
    dot(g, p, 4.5, null, rgb(n ? RED : BLUE), 1.3);
  });
}

// The surface, edge on: a thin band.
function band(g, x, y0, y1) {
  g.fillStyle = 'rgba(0, 95, 89, 0.16)';
  g.fillRect(x - 4, y0, 8, y1 - y0);
  g.strokeStyle = C.acc;
  g.lineWidth = 1.4;
  g.strokeRect(x - 4, y0, 8, y1 - y0);
}

/* ---------- 1. line of sight: the receiver resolves spots of width lambda D / L ---------- */

function dofWidget() {
  const canvas = $('#irs-dof');
  const g = prep(canvas);
  const L = 0.2;
  const widget = register(canvas, draw);
  const dist = (v) => 40 ** (v / 1000);
  const dIn = slider('irs-dof-d', (v) => `${dist(v) < 10 ? dist(v).toFixed(1) : Math.round(dist(v))} m`, () => { widget.dirty = true; });
  const lab = labels(canvas, { spot: [tex`spot \(\lambda D/L_{\mathrm r}={}\)<span class="irs-num"></span>`] });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const D = dist(dIn());
    const del = (LAM * D) / L;
    const P = g.narrow ? { x: 120, y: 50, S: 220 } : { x: 46, y: 50, S: 200 };
    aperture(g, P.x, P.y, P.S, L, del);
    text(g, count((L / del) ** 2), P.x + P.S / 2, P.y - 22, { size: 15, col: C.acc, w: 650 });
    text(g, 'transmit aperture, as the receiver sees it', P.x + P.S / 2, P.y + P.S + 22, { size: 14 });

    // How strongly each antenna is picked up, focusing along the line through them.
    const F = g.narrow ? { x0: 50, x1: 430, y0: 490, y1: 372 } : { x0: 360, x1: 690, y0: 212, y1: 72 };
    const X = (cm) => F.x0 + ((cm + 5) / 10) * (F.x1 - F.x0);
    const Y = (v) => F.y0 - v * (F.y0 - F.y1);
    ANT.forEach((a, n) => {
      const pts = [];
      for (let k = 0; k <= 400; k += 1) {
        const cm = -5 + k / 40;
        pts.push([X(cm), Y(sinc((cm / 100 - a) / del) ** 2)]);
      }
      path(g, [[X(-5), F.y0], ...pts, [X(5), F.y0]], true);
      g.fillStyle = rgb(n ? RED : BLUE, 0.1);
      g.fill();
      stroke(g, pts, rgb(n ? RED : BLUE), 2.2);
    });
    line(g, [F.x0, F.y0], [F.x1, F.y0], C.fg, 1);
    line(g, [F.x0, F.y0], [F.x0, F.y1], C.fg, 1);
    for (const cm of [-4, -2, 0, 2, 4]) {
      line(g, [X(cm), F.y0], [X(cm), F.y0 + 5], C.fg, 1);
      text(g, String(cm), X(cm), F.y0 + 17, { size: 13, col: C.mut });
    }
    text(g, 'position on the transmit aperture [cm]', (F.x0 + F.x1) / 2, F.y0 + 40, { size: 14 });
    text(g, 'picked up', F.x0 - 16, (F.y0 + F.y1) / 2, { size: 14, rot: -Math.PI / 2 });
    const cm = 100 * del;
    lab.spot.num.textContent = `${cm < 1 ? cm.toFixed(2) : cm.toFixed(1)} cm`;
    lab.spot.at(g, (F.x0 + F.x1) / 2, F.y1 - 30);
  }
}

/* ---------- 2. the geometry, lined up on one axis ---------- */

const TX_FILL = '#d5d8dd';
const TX_EDGE = '#6a707a';
const RX_FILL = 'rgba(0, 95, 89, 0.3)';
const PSI = 30; // the receiver's angle off the surface's normal [deg]

const seg = (x1, y1, x2, y2, col, w = 2.4, op = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
const bandSvg = (x) => `<rect x="${x - 2}" y="6" width="4" height="28" fill="rgba(0,95,89,.2)" stroke="${C.acc}" stroke-width="1.2"/>`;
const raySvg = (d) => `<path d="${d}" fill="none" stroke="${C.mut}" stroke-width="1" stroke-dasharray="2 2"/>`;
const svg56 = (body) => `<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true">${body}</svg>`;
const GEO_SVG = [
  svg56(`${raySvg('M9 20L42 20L18 6')}${bandSvg(42)}${seg(4.8, 24.2, 13.2, 15.8, C.fg)}${seg(16, 9.5, 20, 2.5, C.fg)}`),
  svg56(`${raySvg('M9 20L42 20L18 6')}${bandSvg(42)}${seg(4.8, 24.2, 13.2, 15.8, C.fg, 2.4, 0.25)}${seg(16, 9.5, 20, 2.5, C.fg, 2.4, 0.25)}${seg(9, 15.8, 9, 24.2, TX_EDGE, 3)}${seg(18, 2.5, 18, 9.5, C.acc, 3)}`),
  svg56(`${raySvg('M6 20L50 20')}${bandSvg(28)}${seg(6, 15.8, 6, 24.2, TX_EDGE, 3)}${seg(50, 16.5, 50, 23.5, C.acc, 3)}`),
];

function geoWidget() {
  const canvas = $('#irs-geo');
  const g = prep(canvas);
  const steps = ['placed', 'projected', 'axis'];
  const pick = setPicker('#irs-geo-step', [['placed', 'as placed', GEO_SVG[0]], ['projected', 'projected', GEO_SVG[1]], ['axis', 'on one axis', GEO_SVG[2]]]);
  let s = steps.indexOf(pick.value);
  let goal = s;
  let last = 0;
  const widget = register(canvas, draw, () => s !== goal);
  pick.addEventListener('change', () => {
    goal = steps.indexOf(pick.value);
    if (REDUCED) s = goal;
    last = performance.now();
    widget.dirty = true;
  });
  const thIn = slider('irs-geo-theta', (v) => `${v}°`, () => { widget.dirty = true; });
  const lab = labels(canvas, { th: [tex`\(\theta\)`], d1: [tex`\(D_1\)`], d2: [tex`\(D_2\)`] });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const now = performance.now();
    if (s !== goal) {
      const v = Math.min(0.05, (now - last) / 1000);
      s = goal > s ? Math.min(goal, s + v) : Math.max(goal, s - v);
    }
    last = now;
    const th = thIn() * DEG;
    const psi = PSI * DEG;
    const G = g.narrow
      ? { xs: 230, yc: 180, hop: 170, hs: 65, ha: 30, hr: 15, ix: 230, iy: 360, k: 8, dx: 32 }
      : { xs: 255, yc: 180, hop: 195, hs: 75, ha: 36, hr: 18, ix: 610, iy: 165, k: 11, dx: 42 };
    const proj = ease(clamp01(s));
    const swing = clamp01(s - 1);
    const flip = ease(clamp01(2 * swing)); // unfold the reflection
    const turn = ease(clamp01(2 * swing - 1)); // then steer onto the axis
    const A = [G.xs - G.hop, G.yc];
    const S0 = [G.xs, G.yc];
    const R0 = [G.xs - G.hop * Math.cos(psi), G.yc - G.hop * Math.sin(psi)];
    const phi = -psi * (1 - turn);
    const Rc = turn > 0 ? [G.xs + G.hop * Math.cos(phi), G.yc + G.hop * Math.sin(phi)] : [R0[0] + 2 * G.hop * Math.cos(psi) * flip, R0[1]];

    // The path through the center of the surface, and the surface edge on.
    stroke(g, [A, S0, Rc], C.mut, 1.2, [5, 4]);
    band(g, G.xs, G.yc - G.hs, G.yc + G.hs);
    text(g, 'surface', G.xs, G.yc + G.hs + 16, { size: 13, col: C.mut });

    // The arrays as placed, fading once projected. The receiver faces the surface.
    const ends = (c, d, h) => [[c[0] - h * d[0], c[1] - h * d[1]], [c[0] + h * d[0], c[1] + h * d[1]]];
    const ea = ends(A, [Math.cos(th), -Math.sin(th)], G.ha);
    const er = ends(R0, [-Math.sin(psi), Math.cos(psi)], G.hr);
    g.save();
    g.globalAlpha = 1 - 0.75 * proj;
    stroke(g, ea, C.fg, 5);
    g.globalAlpha = (1 - 0.75 * proj) * (1 - flip);
    stroke(g, er, C.fg, 5);
    g.restore();
    // The angle theta, between the line toward the surface and the transmitter's line.
    const arcR = G.ha + 14;
    line(g, ea[1], [A[0] + (arcR + 8) * Math.cos(th), A[1] - (arcR + 8) * Math.sin(th)], C.mut, 1, [3, 3]);
    g.save();
    g.strokeStyle = C.mut;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(A[0], A[1], arcR, -th, 0);
    g.stroke();
    g.restore();
    const la = Math.max(th / 2, 11 * DEG);
    lab.th.at(g, A[0] + (arcR + 14) * Math.cos(la), A[1] - (arcR + 14) * Math.sin(la));

    // Projections onto planes parallel to the surface, along its normal.
    const pa = G.ha * Math.sin(th);
    const pr = G.hr * Math.cos(psi);
    g.save();
    g.globalAlpha = proj;
    for (const p of ea) line(g, p, [A[0], p[1]], C.mut, 1, [3, 3]);
    g.globalAlpha = proj * (1 - flip);
    for (const p of er) line(g, p, [R0[0], p[1]], C.mut, 1, [3, 3]);
    g.globalAlpha = proj;
    stroke(g, [[A[0], A[1] - pa], [A[0], A[1] + pa]], TX_EDGE, 5);
    stroke(g, [[Rc[0], Rc[1] - pr], [Rc[0], Rc[1] + pr]], C.acc, 5);
    g.restore();

    text(g, 'Tx', A[0], G.yc + G.ha + 20, { size: 14 });
    const lx = Rc[0] - S0[0];
    const ly = Rc[1] - S0[1];
    const ln = Math.hypot(lx, ly);
    text(g, 'Rx', Rc[0] + (30 * lx) / ln, Rc[1] + (30 * ly) / ln, { size: 14 });
    lab.d1.at(g, (A[0] + S0[0]) / 2, G.yc + 16);
    lab.d2.at(g, (S0[0] + Rc[0]) / 2 - (16 * ly) / ln, (S0[1] + Rc[1]) / 2 + (16 * lx) / ln);

    // The same apertures face on: side by side, then overlaid along the axis.
    const k = G.k;
    const tw = 4 * k * (1 - proj + proj * Math.sin(th));
    const rw = 2 * k * (1 - proj + proj * Math.cos(psi));
    const tx = G.ix - G.dx * (1 - turn);
    const rx = G.ix + G.dx * (1 - turn);
    g.fillStyle = TX_FILL;
    g.fillRect(tx - tw, G.iy - 4 * k, 2 * tw, 8 * k);
    g.strokeStyle = TX_EDGE;
    g.lineWidth = 1.5;
    g.strokeRect(tx - tw, G.iy - 4 * k, 2 * tw, 8 * k);
    g.fillStyle = RX_FILL;
    g.fillRect(rx - rw, G.iy - 2 * k, 2 * rw, 4 * k);
    g.strokeStyle = C.acc;
    g.strokeRect(rx - rw, G.iy - 2 * k, 2 * rw, 4 * k);
    text(g, 'Tx', tx, G.iy - 4 * k - 12, { size: 12, col: TX_EDGE });
    text(g, 'Rx', rx, G.iy + 2 * k + 12, { size: 12, col: C.acc });
    const title = s < 0.5 ? 'arrays, face on' : s < 1.5 ? 'projections, face on' : 'seen along the axis';
    text(g, title, G.ix, G.iy - 4 * k - 32, { size: 13, col: C.mut });
    if (turn > 0) {
      const covers = 4 * Math.sin(th) >= 2 * Math.cos(psi);
      g.save();
      g.globalAlpha = turn;
      text(g, covers ? 'Tx covers Rx' : 'neither covers the other', G.ix, G.iy + 4 * k + 22, { size: 13, col: covers ? C.fg : C.mut, w: covers ? 600 : '' });
      g.restore();
    }
  }
}

/* ---------- 3. the phase of each element, set by the length of its path ---------- */

function phaseWidget() {
  const canvas = $('#irs-phase');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  // Units of the drawing: depth u from the surface, v across it, z up; wavelength exaggerated.
  const Y = 1.3;
  const Z = 0.8;
  const lam = 0.2;
  const ends = { t: [2.2, -0.9], r: [1.5, 0.75] };
  const lim = { u: [0.3, 3], v: [-1.4, 1.4] };
  const PV = 200;
  const PZ = 124;
  const off = document.createElement('canvas');
  off.width = PZ;
  off.height = PV;
  let key = '';
  let drag = null;
  let moved = false;
  const view = () => (g.narrow ? { hx: 290, yc: 140, s: 80 } : { hx: 450, yc: 180, s: 110 });
  const scr = (p, V) => [V.hx - p[0] * V.s, V.yc + p[1] * V.s];
  const clampTo = (x, [a, b]) => Math.max(a, Math.min(b, x));

  // Drag either end; on touch screens the page scrolls unless the touch starts on one.
  const logical = (e) => {
    const box = canvas.getBoundingClientRect();
    return [((e.clientX - box.left) * g.W) / box.width, ((e.clientY - box.top) * g.H) / box.height];
  };
  const handleAt = (p) => {
    const V = view();
    let best = null;
    let bd = g.narrow ? 40 : 30;
    for (const name of ['t', 'r']) {
      const q = scr(ends[name], V);
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < bd) { bd = d; best = name; }
    }
    return best;
  };
  const moveTo = (p) => {
    const V = view();
    ends[drag.name] = [clampTo((V.hx - p[0]) / V.s, lim.u), clampTo((p[1] - V.yc) / V.s, lim.v)];
    moved = true;
    widget.dirty = true;
  };
  canvas.addEventListener('pointerdown', (e) => {
    const name = handleAt(logical(e));
    if (!name) return;
    drag = { name, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    e.preventDefault();
    widget.dirty = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag.id) moveTo(logical(e));
    else if (e.pointerType === 'mouse') canvas.style.cursor = handleAt(logical(e)) ? 'grab' : '';
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    canvas.style.cursor = '';
    widget.dirty = true;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('touchstart', (e) => { if (handleAt(logical(e.touches[0]))) e.preventDefault(); }, { passive: false });
  // Keys: arrows move the receiver; with Shift, the transmitter.
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
    if (!step) return;
    e.preventDefault();
    const name = e.shiftKey ? 't' : 'r';
    ends[name] = [clampTo(ends[name][0] + step[0], lim.u), clampTo(ends[name][1] + step[1], lim.v)];
    moved = true;
    widget.dirty = true;
  });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const V = view();
    const t = ends.t;
    const r = ends.r;
    if (key !== `${t}|${r}`) {
      key = `${t}|${r}`;
      const og = off.getContext('2d');
      const img = og.createImageData(PZ, PV);
      for (let j = 0; j < PV; j += 1) {
        const v = -Y + (2 * Y * (j + 0.5)) / PV;
        for (let i = 0; i < PZ; i += 1) {
          const z = Z - (2 * Z * (i + 0.5)) / PZ;
          const len = Math.hypot(t[0], v - t[1], z) + Math.hypot(r[0], v - r[1], z);
          const c = (1 + Math.cos((TAU * len) / lam)) / 2;
          const o = 4 * (j * PZ + i);
          img.data[o] = 255 - c * 255;
          img.data[o + 1] = 255 - c * (255 - 95);
          img.data[o + 2] = 255 - c * (255 - 89);
          img.data[o + 3] = 255;
        }
      }
      og.putImageData(img, 0, 0);
    }

    // Top view: the surface edge on, with three of the paths.
    const marks = [-0.85, 0.05, 0.9];
    for (const v of marks) {
      const q = scr([0, v], V);
      line(g, scr(t, V), q, C.mut, 1.2, [5, 4]);
      line(g, q, scr(r, V), C.mut, 1.2, [5, 4]);
    }
    band(g, V.hx, V.yc - Y * V.s, V.yc + Y * V.s);
    for (const v of marks) dot(g, scr([0, v], V), 3.5, '#fff', C.fg, 1.2);

    // The surface face on, swung open about its edge, shaded by phase.
    const px = V.hx + 10;
    const pw = 2 * Z * V.s;
    const py = V.yc - Y * V.s;
    const ph = 2 * Y * V.s;
    g.drawImage(off, px, py, pw, ph);
    g.strokeStyle = C.acc;
    g.lineWidth = 2;
    g.strokeRect(px, py, pw, ph);
    text(g, 'surface, face on', px + pw / 2, py - 15, { size: 13, col: C.mut });

    // The two ends, with a ring that marks them as draggable.
    for (const [name, label] of [['t', 'Tx'], ['r', 'Rx']]) {
      const q = scr(ends[name], V);
      g.save();
      g.setLineDash([3, 3]);
      dot(g, q, 17, null, drag && drag.name === name ? C.acc : C.mut, 1.2);
      g.restore();
      g.fillStyle = C.fg;
      g.fillRect(q[0] - 7, q[1] - 7, 14, 14);
      text(g, label, q[0] - 24, q[1], { size: 14, al: 'right' });
    }
    if (!moved) text(g, 'drag Tx or Rx', 18, 18, { size: 13, col: C.mut, al: 'left' });
  }
}

/* ---------- 4. mirror or lens: what the receiver resolves ---------- */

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
  const widget = register(canvas, draw);
  const mode = setPicker('#irs-lens-mode', [['mirror', 'mirror', MIRROR_SVG], ['lens', 'lens', LENS_SVG]]);
  mode.addEventListener('change', () => { widget.dirty = true; });
  const sideIn = slider('irs-lens-side', (v) => `${v} cm`, () => { widget.dirty = true; });
  const lab = labels(canvas, { d1: [tex`\(D_1\)`], d2: [tex`\(D_2\)`] });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const Li = sideIn() / 100;
    const lens = mode.value === 'lens';

    // Ray diagram on one axis: transmitter, surface, receiver.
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

    // The two antennas of the first figure, as the receiver sees them.
    const O = g.narrow ? { x: 100, y: 330, S: 260 } : { x: 470, y: 46, S: 220 };
    const del = lens ? (LAM * D1) / Li : (LAM * (D1 + D2)) / Lr;
    aperture(g, O.x, O.y, O.S, Lt, del);
    text(g, count((Lt / del) ** 2), O.x + O.S / 2, O.y - 20, { size: 15, col: C.acc, w: 650 });
    text(g, 'transmit aperture, as the receiver sees it', O.x + O.S / 2, O.y + O.S + 22, { size: 14 });
  }
}

/* ---------- 5. the lens phases against the upper bound ---------- */

function apertureSvg(theta) {
  const k = 60;
  const c = 32;
  const T = [0.4 * Math.sin(theta * DEG) * k, 0.4 * k];
  const Rr = [0.2 * Math.cos(PSI * DEG) * k, 0.2 * k];
  const rect = ([hx, hy], fill, edge) => `<rect x="${(c - hx).toFixed(1)}" y="${(c - hy).toFixed(1)}" width="${(2 * hx).toFixed(1)}" height="${(2 * hy).toFixed(1)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/>`;
  return `<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">${rect(T, TX_FILL, TX_EDGE)}${rect(Rr, 'rgba(0,95,89,.3)', C.acc)}</svg>`;
}

function rateWidget() {
  const canvas = $('#irs-rate');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const pick = setPicker('#irs-rate-angle', [
    ['45', tex`\(\theta=45^\circ\)<small>Tx covers Rx</small>`, apertureSvg(45)],
    ['15', tex`\(\theta=15^\circ\)<small>neither covers</small>`, apertureSvg(15)],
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
geoWidget();
phaseWidget();
lensWidget();
rateWidget();
requestAnimationFrame(frame);
