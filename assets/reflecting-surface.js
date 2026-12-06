'use strict';

// Data: spectral efficiency with the lens phases and the capacity upper bound versus transmit
// power [dBm], for transmitter angles of 15 to 90 degrees in steps of 5. Setup of Fig. 10 of the
// paper: 300 GHz, 10 m hops, an 80 x 80 surface, 4 x 4 arrays at both ends, the receiver
// 30 degrees off the surface's normal; exact spherical wavefronts.
const RISRATE = {"Pt":[-10.0,-9.5,-9.0,-8.5,-8.0,-7.5,-7.0,-6.5,-6.0,-5.5,-5.0,-4.5,-4.0,-3.5,-3.0,-2.5,-2.0,-1.5,-1.0,-0.5,0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,9.5,10.0],"15":{"proposed":[2.02,2.18,2.35,2.53,2.72,2.92,3.13,3.35,3.58,3.81,4.05,4.3,4.56,4.82,5.09,5.36,5.64,5.93,6.22,6.52,6.83,7.15,7.5,7.86,8.24,8.64,9.06,9.5,9.95,10.43,10.92,11.44,11.98,12.54,13.13,13.73,14.35,14.99,15.64,16.31,16.99],"upper":[2.14,2.32,2.51,2.72,2.94,3.17,3.43,3.69,3.97,4.26,4.57,4.89,5.22,5.57,5.92,6.29,6.67,7.06,7.46,7.87,8.28,8.71,9.14,9.6,10.07,10.56,11.06,11.57,12.1,12.64,13.19,13.75,14.32,14.9,15.49,16.08,16.69,17.29,17.91,18.53,19.16]},"20":{"proposed":[1.89,2.04,2.2,2.38,2.56,2.75,2.95,3.16,3.38,3.61,3.84,4.08,4.34,4.59,4.86,5.14,5.43,5.73,6.05,6.39,6.73,7.09,7.46,7.84,8.24,8.66,9.11,9.58,10.08,10.6,11.14,11.7,12.28,12.88,13.5,14.14,14.8,15.47,16.15,16.85,17.56],"upper":[1.98,2.14,2.33,2.52,2.73,2.95,3.19,3.44,3.7,3.98,4.28,4.58,4.9,5.24,5.58,5.94,6.31,6.69,7.08,7.48,7.89,8.3,8.73,9.17,9.62,10.09,10.58,11.08,11.6,12.13,12.67,13.22,13.78,14.35,14.93,15.52,16.12,16.75,17.39,18.04,18.72]},"25":{"proposed":[1.74,1.89,2.04,2.2,2.38,2.56,2.75,2.95,3.16,3.38,3.61,3.84,4.1,4.36,4.65,4.94,5.25,5.57,5.91,6.26,6.61,6.99,7.38,7.79,8.22,8.67,9.14,9.62,10.14,10.67,11.22,11.8,12.4,13.01,13.64,14.29,14.96,15.64,16.33,17.04,17.76],"upper":[1.82,1.97,2.14,2.32,2.51,2.72,2.94,3.18,3.43,3.69,3.97,4.26,4.57,4.89,5.22,5.57,5.93,6.3,6.68,7.06,7.47,7.89,8.32,8.78,9.25,9.73,10.23,10.75,11.27,11.81,12.36,12.92,13.49,14.08,14.68,15.3,15.94,16.59,17.26,17.94,18.64]},"30":{"proposed":[1.6,1.73,1.88,2.03,2.19,2.36,2.55,2.74,2.94,3.15,3.38,3.63,3.88,4.16,4.44,4.74,5.06,5.38,5.72,6.08,6.45,6.84,7.25,7.68,8.13,8.59,9.06,9.56,10.07,10.6,11.15,11.73,12.33,12.94,13.57,14.22,14.89,15.57,16.26,16.96,17.68],"upper":[1.67,1.81,1.96,2.13,2.31,2.5,2.71,2.93,3.17,3.42,3.68,3.96,4.25,4.56,4.88,5.21,5.55,5.91,6.28,6.67,7.08,7.51,7.95,8.41,8.89,9.38,9.88,10.4,10.93,11.48,12.03,12.59,13.18,13.78,14.4,15.04,15.69,16.36,17.05,17.75,18.46]},"35":{"proposed":[1.47,1.59,1.73,1.87,2.02,2.18,2.36,2.54,2.74,2.95,3.18,3.42,3.68,3.95,4.23,4.53,4.84,5.17,5.51,5.87,6.25,6.64,7.06,7.49,7.94,8.4,8.89,9.38,9.89,10.42,10.96,11.53,12.12,12.72,13.35,13.99,14.65,15.32,16.01,16.71,17.42],"upper":[1.53,1.67,1.81,1.97,2.13,2.31,2.51,2.71,2.94,3.17,3.42,3.69,3.96,4.26,4.56,4.88,5.22,5.57,5.94,6.32,6.73,7.15,7.6,8.06,8.53,9.02,9.52,10.04,10.57,11.11,11.67,12.24,12.83,13.44,14.07,14.71,15.37,16.05,16.74,17.44,18.17]},"40":{"proposed":[1.35,1.47,1.6,1.73,1.87,2.03,2.19,2.37,2.57,2.77,3.0,3.23,3.48,3.75,4.02,4.32,4.62,4.94,5.28,5.63,6.01,6.4,6.82,7.25,7.69,8.16,8.63,9.13,9.64,10.16,10.69,11.25,11.82,12.42,13.03,13.66,14.31,14.98,15.66,16.35,17.05],"upper":[1.42,1.55,1.68,1.83,1.98,2.15,2.33,2.53,2.74,2.96,3.2,3.45,3.72,4.0,4.29,4.6,4.92,5.27,5.63,6.01,6.41,6.83,7.27,7.72,8.19,8.67,9.17,9.69,10.21,10.75,11.3,11.87,12.47,13.08,13.7,14.35,15.01,15.69,16.38,17.09,17.82]},"45":{"proposed":[1.26,1.37,1.49,1.61,1.75,1.9,2.06,2.23,2.42,2.62,2.83,3.06,3.3,3.55,3.82,4.11,4.41,4.72,5.05,5.4,5.77,6.15,6.56,6.98,7.42,7.88,8.35,8.84,9.34,9.86,10.39,10.93,11.49,12.07,12.67,13.29,13.93,14.58,15.25,15.94,16.64],"upper":[1.33,1.45,1.58,1.71,1.86,2.02,2.19,2.37,2.57,2.79,3.01,3.25,3.51,3.78,4.06,4.36,4.67,5.01,5.36,5.74,6.13,6.54,6.97,7.42,7.88,8.36,8.85,9.36,9.88,10.41,10.96,11.52,12.11,12.72,13.34,13.98,14.64,15.32,16.0,16.71,17.44]},"50":{"proposed":[1.19,1.29,1.4,1.52,1.65,1.79,1.95,2.11,2.29,2.48,2.68,2.9,3.14,3.38,3.65,3.92,4.21,4.52,4.84,5.17,5.53,5.91,6.3,6.72,7.15,7.6,8.06,8.54,9.04,9.55,10.07,10.6,11.15,11.72,12.31,12.92,13.55,14.19,14.85,15.52,16.21],"upper":[1.25,1.37,1.49,1.62,1.76,1.91,2.08,2.26,2.45,2.65,2.87,3.11,3.35,3.61,3.89,4.18,4.49,4.82,5.17,5.53,5.92,6.32,6.75,7.18,7.64,8.11,8.6,9.1,9.62,10.15,10.69,11.24,11.82,12.42,13.03,13.67,14.32,14.98,15.66,16.36,17.08]},"55":{"proposed":[1.13,1.23,1.34,1.45,1.58,1.71,1.86,2.01,2.18,2.37,2.56,2.78,3.0,3.24,3.49,3.76,4.04,4.34,4.65,4.98,5.32,5.69,6.08,6.48,6.9,7.34,7.79,8.27,8.75,9.25,9.77,10.3,10.84,11.39,11.97,12.57,13.19,13.82,14.47,15.14,15.82],"upper":[1.19,1.3,1.42,1.54,1.68,1.83,1.99,2.16,2.34,2.54,2.75,2.98,3.22,3.48,3.75,4.03,4.33,4.66,5.0,5.36,5.73,6.13,6.55,6.98,7.43,7.89,8.38,8.87,9.38,9.91,10.44,10.99,11.56,12.15,12.75,13.38,14.02,14.68,15.35,16.04,16.75]},"60":{"proposed":[1.09,1.18,1.29,1.4,1.52,1.65,1.79,1.94,2.1,2.28,2.47,2.67,2.89,3.12,3.37,3.63,3.9,4.19,4.5,4.81,5.15,5.51,5.88,6.27,6.69,7.11,7.56,8.02,8.5,9.0,9.5,10.03,10.56,11.11,11.67,12.26,12.87,13.49,14.14,14.8,15.47],"upper":[1.14,1.25,1.36,1.48,1.61,1.76,1.91,2.08,2.26,2.45,2.66,2.88,3.11,3.36,3.63,3.91,4.2,4.51,4.85,5.2,5.57,5.96,6.37,6.8,7.24,7.7,8.18,8.67,9.17,9.69,10.22,10.77,11.32,11.9,12.5,13.12,13.75,14.4,15.07,15.75,16.46]},"65":{"proposed":[1.06,1.15,1.25,1.36,1.47,1.6,1.73,1.88,2.04,2.21,2.39,2.59,2.8,3.03,3.27,3.52,3.79,4.07,4.37,4.68,5.01,5.36,5.72,6.11,6.51,6.93,7.37,7.83,8.3,8.78,9.28,9.8,10.33,10.87,11.43,12.01,12.61,13.22,13.86,14.51,15.18],"upper":[1.1,1.21,1.32,1.43,1.56,1.7,1.85,2.01,2.19,2.37,2.58,2.79,3.02,3.27,3.53,3.8,4.09,4.4,4.72,5.07,5.43,5.82,6.22,6.64,7.08,7.53,8.0,8.49,8.99,9.51,10.03,10.57,11.12,11.7,12.29,12.9,13.53,14.17,14.83,15.51,16.2]},"70":{"proposed":[1.03,1.12,1.22,1.32,1.44,1.56,1.69,1.84,1.99,2.16,2.34,2.53,2.74,2.96,3.19,3.44,3.71,3.98,4.28,4.58,4.9,5.24,5.6,5.98,6.37,6.79,7.22,7.67,8.13,8.62,9.11,9.62,10.15,10.68,11.23,11.81,12.4,13.01,13.64,14.29,14.95],"upper":[1.07,1.17,1.28,1.4,1.52,1.65,1.8,1.96,2.13,2.32,2.51,2.73,2.95,3.19,3.45,3.72,4.0,4.3,4.62,4.96,5.32,5.7,6.1,6.52,6.95,7.4,7.86,8.35,8.84,9.35,9.88,10.41,10.96,11.53,12.11,12.72,13.34,13.98,14.64,15.31,16.0]},"75":{"proposed":[1.01,1.1,1.2,1.3,1.41,1.53,1.66,1.8,1.95,2.12,2.29,2.48,2.69,2.9,3.14,3.38,3.64,3.92,4.21,4.51,4.82,5.16,5.51,5.88,6.27,6.68,7.11,7.55,8.02,8.49,8.98,9.49,10.01,10.54,11.09,11.66,12.25,12.85,13.48,14.12,14.78],"upper":[1.05,1.15,1.25,1.37,1.49,1.62,1.77,1.92,2.09,2.27,2.47,2.67,2.9,3.13,3.39,3.65,3.93,4.23,4.55,4.88,5.24,5.61,6.01,6.42,6.85,7.29,7.76,8.24,8.73,9.24,9.76,10.29,10.84,11.4,11.98,12.58,13.2,13.83,14.49,15.15,15.84]},"80":{"proposed":[1.0,1.09,1.18,1.29,1.4,1.52,1.64,1.78,1.93,2.09,2.27,2.45,2.65,2.87,3.1,3.34,3.6,3.87,4.16,4.46,4.77,5.1,5.45,5.82,6.21,6.61,7.04,7.48,7.93,8.41,8.9,9.4,9.92,10.45,10.99,11.56,12.14,12.75,13.37,14.01,14.66],"upper":[1.04,1.13,1.24,1.35,1.47,1.6,1.74,1.89,2.06,2.24,2.43,2.64,2.86,3.09,3.34,3.61,3.88,4.18,4.49,4.83,5.18,5.55,5.94,6.35,6.78,7.22,7.68,8.16,8.65,9.15,9.67,10.2,10.75,11.3,11.88,12.48,13.09,13.73,14.38,15.04,15.73]},"85":{"proposed":[0.99,1.08,1.17,1.28,1.39,1.51,1.63,1.77,1.92,2.08,2.25,2.44,2.64,2.85,3.08,3.32,3.57,3.84,4.13,4.43,4.74,5.07,5.42,5.78,6.17,6.57,6.99,7.43,7.89,8.36,8.85,9.35,9.86,10.39,10.93,11.5,12.08,12.68,13.3,13.94,14.6],"upper":[1.03,1.12,1.22,1.34,1.46,1.58,1.73,1.88,2.04,2.22,2.41,2.62,2.84,3.07,3.32,3.58,3.86,4.15,4.46,4.79,5.14,5.51,5.9,6.31,6.73,7.18,7.63,8.11,8.6,9.1,9.62,10.15,10.69,11.25,11.82,12.42,13.03,13.67,14.31,14.98,15.66]},"90":{"proposed":[0.99,1.08,1.17,1.27,1.38,1.5,1.63,1.77,1.91,2.07,2.24,2.43,2.63,2.84,3.07,3.31,3.57,3.84,4.12,4.42,4.73,5.06,5.4,5.77,6.15,6.56,6.98,7.42,7.87,8.34,8.83,9.33,9.85,10.37,10.92,11.48,12.06,12.66,13.28,13.92,14.58],"upper":[1.02,1.12,1.22,1.33,1.45,1.58,1.72,1.87,2.04,2.22,2.41,2.61,2.83,3.06,3.31,3.57,3.85,4.14,4.45,4.78,5.13,5.5,5.89,6.3,6.72,7.16,7.62,8.09,8.58,9.09,9.6,10.13,10.68,11.23,11.81,12.4,13.01,13.65,14.29,14.96,15.64]}};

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

/* ---------- 2. the geometry in 3D, lined up on one axis ---------- */

const TX_FILL = '#d5d8dd';
const TX_EDGE = '#6a707a';
const RX_FILL = 'rgba(0, 95, 89, 0.3)';
const PSI = 30; // in the last figure, the receiver's angle off the surface's normal [deg]

const seg = (x1, y1, x2, y2, col, w = 2.4, op = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
const bandSvg = (x) => `<rect x="${x - 2}" y="6" width="4" height="28" fill="rgba(0,95,89,.2)" stroke="${C.acc}" stroke-width="1.2"/>`;
const raySvg = (d) => `<path d="${d}" fill="none" stroke="${C.mut}" stroke-width="1" stroke-dasharray="2 2"/>`;
const svg56 = (body) => `<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true">${body}</svg>`;
const GEO_SVG = [
  svg56(`${raySvg('M12 30L44 20L16 7')}${bandSvg(44)}${seg(10.5, 25.2, 13.5, 34.8, C.fg)}${seg(14.5, 10.2, 17.5, 3.8, C.fg)}`),
  svg56(`${raySvg('M12 30L44 20L16 7')}${bandSvg(44)}${seg(10.5, 25.2, 13.5, 34.8, C.fg, 2.4, 0.25)}${seg(14.5, 10.2, 17.5, 3.8, C.fg, 2.4, 0.25)}${seg(12, 25.2, 12, 34.8, TX_EDGE, 3)}${seg(16, 3.8, 16, 10.2, C.acc, 3)}`),
  svg56(`${raySvg('M6 20L50 20')}${bandSvg(28)}${seg(6, 15.2, 6, 24.8, TX_EDGE, 3)}${seg(50, 16.8, 50, 23.2, C.acc, 3)}`),
];

// A perspective camera that orbits the vertical axis (yaw) and looks down at a fixed pitch.
// World: x along the surface, y up, z along the surface's normal, toward the ends.
function camera(yaw, pitch, dist, k, cx, cy) {
  const cw = Math.cos(yaw);
  const sw = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return (p) => {
    const x = cw * p[0] + sw * p[2];
    const z = -sw * p[0] + cw * p[2];
    const depth = dist - (sp * p[1] + cp * z);
    const s = (k * dist) / depth;
    return [cx + s * x, cy - s * (cp * p[1] - sp * z), depth];
  };
}

function geoWidget() {
  const canvas = $('#irs-geo');
  const g = prep(canvas);
  const steps = ['placed', 'effective', 'axis'];
  const pick = setPicker('#irs-geo-step', [['placed', 'as placed', GEO_SVG[0]], ['effective', 'effective apertures', GEO_SVG[1]], ['axis', 'on one axis', GEO_SVG[2]]]);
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
  const lab = labels(canvas, { d1: [tex`\(D_1\)`], d2: [tex`\(D_2\)`] });

  // The scene: hops D1 and D2, the transmitter alpha and the receiver psi off the normal,
  // both facing the surface; arrays drawn enlarged.
  const D1 = 5;
  const D2 = 6;
  const al = 30 * DEG;
  const ps = 45 * DEG;
  const HS = 1.2; // half side of the surface
  const ST = 1.0; // side of the transmit array
  const SR = 0.7; // side of the receive array
  const FLOOR = -HS;

  // Turn the view by dragging sideways; on touch screens vertical drags still scroll the page.
  let yaw = 0; // the reader's turn, on top of the view each step sets
  let grab = null;
  let turned = false;
  canvas.addEventListener('pointerdown', (e) => {
    grab = { id: e.pointerId, x: e.clientX, yaw };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-grabbing');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    yaw = grab.yaw + ((e.clientX - grab.x) / canvas.getBoundingClientRect().width) * 1.5 * Math.PI;
    turned = true;
    widget.dirty = true;
  });
  const release = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    canvas.classList.remove('is-grabbing');
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    yaw += step * 6 * DEG;
    turned = true;
    widget.dirty = true;
  });

  const add = (a, b, t = 1) => [a[0] + t * b[0], a[1] + t * b[1], a[2] + t * b[2]];
  const rect = (c, h, w, ht) => [add(add(c, h, -w / 2), [0, -ht / 2, 0]), add(add(c, h, w / 2), [0, -ht / 2, 0]), add(add(c, h, w / 2), [0, ht / 2, 0]), add(add(c, h, -w / 2), [0, ht / 2, 0])];

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const now = performance.now();
    if (s !== goal) {
      const v = Math.min(0.05, (now - last) / 1000);
      s = goal > s ? Math.min(goal, s + v) : Math.max(goal, s - v);
    }
    last = now;
    const proj = ease(clamp01(s));
    const swing = clamp01(s - 1);
    // The view: nearly in front of the surface, then from the side once the arrays share the axis.
    const e = ease(swing);
    const P = camera(yaw - (22 + 18 * e) * DEG, (24 - 4 * e) * DEG, 30, g.narrow ? 33 : 52, g.W / 2, (g.narrow ? 84 : 100) + 14 * e);
    const flip = ease(clamp01(2 * swing)); // unfold the reflection
    const turn = ease(clamp01(2 * swing - 1)); // then steer both ends onto the axis

    // Where things are.
    const T0 = [-D1 * Math.sin(al), 0, D1 * Math.cos(al)];
    const R0 = [D2 * Math.sin(ps), 0, D2 * Math.cos(ps)];
    const hT = [Math.cos(al), 0, Math.sin(al)];
    const hR = [Math.cos(ps), 0, -Math.sin(ps)];
    const a = al * (1 - turn);
    const Tc = [-D1 * Math.sin(a), 0, D1 * Math.cos(a)];
    const b = ps * (1 - turn);
    const Rc = turn > 0 ? [D2 * Math.sin(b), 0, -D2 * Math.cos(b)] : [R0[0], 0, R0[2] * (1 - 2 * flip)];
    const O = [0, 0, 0];

    const seg3 = (p, q, col, w, dash, alpha = 1) => {
      if (alpha <= 0) return;
      g.save();
      g.globalAlpha = alpha;
      line(g, P(p), P(q), col, w, dash);
      g.restore();
    };
    const fillPoly = (pts, fill, edge, w, alpha = 1) => {
      if (alpha <= 0) return;
      g.save();
      g.globalAlpha = alpha;
      path(g, pts.map(P), true);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (edge) { g.strokeStyle = edge; g.lineWidth = w; g.stroke(); }
      g.restore();
    };

    // Floor: a round patch of grid, so that it looks the same from every side.
    const RF = 6.2;
    for (let i = -6; i <= 6; i += 1) {
      const h = Math.sqrt(RF * RF - i * i);
      seg3([i, FLOOR, -h], [i, FLOOR, h], 'rgba(32, 40, 37, 0.08)', 1);
      seg3([-h, FLOOR, i], [h, FLOOR, i], 'rgba(32, 40, 37, 0.08)', 1);
    }
    // The surface's normal, and behind the surface the rest of the axis.
    seg3(O, [0, 0, 6.5], C.mut, 1, [2, 4], 0.7);
    seg3(O, [0, 0, -6.8], C.mut, 1, [2, 4], 0.7 * turn);
    // Posts down to the floor, to place the ends.
    seg3(Tc, [Tc[0], FLOOR, Tc[2]], C.mut, 1, [2, 3], 0.6);
    seg3(Rc, [Rc[0], FLOOR, Rc[2]], C.mut, 1, [2, 3], 0.6);
    // The path through the center of the surface.
    seg3(Tc, O, C.mut, 1.3, [5, 4]);
    seg3(O, Rc, C.mut, 1.3, [5, 4]);

    // Solid things, far to near.
    const items = [];
    const surf = rect(O, [1, 0, 0], 2 * HS, 2 * HS);
    items.push({ pts: surf, paint: () => {
      fillPoly(surf, 'rgba(0, 95, 89, 0.12)', null);
      for (let k = 1; k < 8; k += 1) {
        const u = -HS + (2 * HS * k) / 8;
        seg3([u, -HS, 0], [u, HS, 0], 'rgba(0, 95, 89, 0.3)', 0.8);
        seg3([-HS, u, 0], [HS, u, 0], 'rgba(0, 95, 89, 0.3)', 0.8);
      }
      fillPoly(surf, null, C.acc, 1.6);
    } });
    const array = (c, h, side, alpha) => {
      const pts = rect(c, h, side, side);
      items.push({ pts, paint: () => {
        fillPoly(pts, 'rgba(255, 255, 255, 0.85)', C.fg, 2, alpha);
        g.save();
        g.globalAlpha = alpha;
        for (let i = 0; i < 4; i += 1) {
          for (let j = 0; j < 4; j += 1) {
            const q = P(add(add(c, h, ((i - 1.5) / 4) * side), [0, ((j - 1.5) / 4) * side, 0]));
            dot(g, q, 1.8, C.fg);
          }
        }
        g.restore();
      } });
    };
    array(T0, hT, ST, (1 - 0.75 * proj) * (1 - turn));
    array(R0, hR, SR, (1 - 0.75 * proj) * (1 - flip));
    // Effective apertures: here, the arrays projected along the normal onto planes parallel
    // to the surface.
    if (proj > 0) {
      const et = rect(Tc, [1, 0, 0], ST * Math.cos(al), ST);
      const er = rect(Rc, [1, 0, 0], SR * Math.cos(ps), SR);
      items.push({ pts: et, paint: () => fillPoly(et, TX_FILL, TX_EDGE, 1.8, proj) });
      items.push({ pts: er, paint: () => fillPoly(er, RX_FILL, C.acc, 1.8, proj) });
    }
    for (const it of items) it.depth = it.pts.reduce((sum, p) => sum + P(p)[2], 0) / it.pts.length;
    items.sort((p, q) => q.depth - p.depth);
    for (const it of items) it.paint();

    // Projection lines from the corners of each array to its effective aperture.
    if (proj > 0) {
      for (const p of rect(T0, hT, ST, ST)) seg3(p, [p[0], p[1], T0[2]], C.mut, 1, [3, 3], proj * (1 - turn));
      for (const p of rect(R0, hR, SR, SR)) seg3(p, [p[0], p[1], R0[2]], C.mut, 1, [3, 3], proj * (1 - flip));
    }

    // Labels.
    const above = (c, side) => P([c[0], side / 2 + 0.38, c[2]]);
    const lt = above(Tc, ST);
    const lr = above(Rc, SR);
    text(g, 'Tx', lt[0], lt[1], { size: 14 });
    text(g, 'Rx', lr[0], lr[1], { size: 14 });
    const ls = P([0, HS + 0.38, 0]);
    text(g, 'surface', ls[0], ls[1], { size: 13, col: C.mut });
    // Hop lengths beside the middle of each hop, on the upper side of its line.
    const beside = (el, c) => {
      const p = P([c[0] / 2, 0, c[2] / 2]);
      const q = P(c);
      const o = P(O);
      let nx = -(q[1] - o[1]);
      let ny = q[0] - o[0];
      const len = Math.hypot(nx, ny) || 1;
      nx /= len;
      ny /= len;
      if (ny > 0.2 || (Math.abs(ny) <= 0.2 && nx < 0)) { nx = -nx; ny = -ny; }
      el.at(g, p[0] + 15 * nx, p[1] + 15 * ny);
    };
    beside(lab.d1, Tc);
    beside(lab.d2, Rc);
    if (!turned) text(g, 'drag to turn the view', 14, 16, { size: 13, col: C.mut, al: 'left' });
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

function rateWidget() {
  const canvas = $('#irs-rate');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const thIn = slider('irs-rate-theta', (v) => `${v}°`, () => { widget.dirty = true; });
  const lab = labels(canvas, { th: [tex`\(\theta\)`] });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const deg = thIn();
    const th = deg * DEG;
    const psi = PSI * DEG;
    const L = g.narrow
      ? { F: { x0: 70, x1: 340, y0: 452, y1: 210 }, geo: { xs: 205, yc: 102, hop: 140, hs: 40, ha: 18, hr: 11, title: 160 }, ap: { x: 342, y: 76, k: 8, title: 160 } }
      : { F: { x0: 84, x1: 440, y0: 270, y1: 24 }, geo: { xs: 698, yc: 98, hop: 114, hs: 36, ha: 17, hr: 10, title: 150 }, ap: { x: 634, y: 232, k: 8, title: 308 } };

    // Spectral efficiency at this angle.
    const d = RISRATE[String(deg)];
    const P = RISRATE.Pt;
    const F = L.F;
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

    // The geometry from above: the transmitter on the normal at angle theta, the receiver
    // 30 degrees off the normal, facing the surface.
    const G = L.geo;
    const A = [G.xs - G.hop, G.yc];
    const R = [G.xs - G.hop * Math.cos(psi), G.yc - G.hop * Math.sin(psi)];
    stroke(g, [A, [G.xs, G.yc], R], C.mut, 1.1, [4, 3]);
    band(g, G.xs, G.yc - G.hs, G.yc + G.hs);
    const da = [Math.cos(th), -Math.sin(th)];
    const dr = [-Math.sin(psi), Math.cos(psi)];
    stroke(g, [[A[0] - G.ha * da[0], A[1] - G.ha * da[1]], [A[0] + G.ha * da[0], A[1] + G.ha * da[1]]], C.fg, 4);
    stroke(g, [[R[0] - G.hr * dr[0], R[1] - G.hr * dr[1]], [R[0] + G.hr * dr[0], R[1] + G.hr * dr[1]]], C.fg, 4);
    const arcR = G.ha + 10;
    line(g, [A[0] + G.ha * da[0], A[1] + G.ha * da[1]], [A[0] + (arcR + 6) * da[0], A[1] + (arcR + 6) * da[1]], C.mut, 1, [2, 2]);
    g.save();
    g.strokeStyle = C.mut;
    g.lineWidth = 1.1;
    g.beginPath();
    g.arc(A[0], A[1], arcR, -th, 0);
    g.stroke();
    g.restore();
    const la = Math.max(th / 2, 12 * DEG);
    lab.th.at(g, A[0] + (arcR + 12) * Math.cos(la), A[1] - (arcR + 12) * Math.sin(la));
    text(g, 'Tx', A[0], G.yc + G.ha + 15, { size: 13 });
    text(g, 'Rx', R[0] - 20 * Math.cos(psi), R[1] - 20 * Math.sin(psi), { size: 13 });
    text(g, 'top view', (A[0] + G.xs) / 2, G.title, { size: 12, col: C.mut });

    // The effective apertures on the common axis, face on.
    const Q = L.ap;
    const k = Q.k;
    const tw = 4 * k * Math.sin(th);
    const rw = 2 * k * Math.cos(psi);
    g.fillStyle = TX_FILL;
    g.fillRect(Q.x - tw, Q.y - 4 * k, 2 * tw, 8 * k);
    g.strokeStyle = TX_EDGE;
    g.lineWidth = 1.5;
    g.strokeRect(Q.x - tw, Q.y - 4 * k, 2 * tw, 8 * k);
    g.fillStyle = RX_FILL;
    g.fillRect(Q.x - rw, Q.y - 2 * k, 2 * rw, 4 * k);
    g.strokeStyle = C.acc;
    g.strokeRect(Q.x - rw, Q.y - 2 * k, 2 * rw, 4 * k);
    text(g, 'Tx', Q.x, Q.y - 4 * k - 10, { size: 12, col: TX_EDGE });
    text(g, 'Rx', Q.x, Q.y, { size: 11, col: C.acc });
    const covers = 4 * Math.sin(th) >= 2 * Math.cos(psi);
    text(g, covers ? 'Tx covers Rx' : 'neither covers the other', Q.x, Q.y + 4 * k + 18, { size: 13, col: covers ? C.fg : C.mut, w: covers ? 600 : '' });
    text(g, 'effective apertures', Q.x, Q.title, { size: 12, col: C.mut });
  }
}

/* ---------- start ---------- */

dofWidget();
geoWidget();
phaseWidget();
lensWidget();
rateWidget();
requestAnimationFrame(frame);
