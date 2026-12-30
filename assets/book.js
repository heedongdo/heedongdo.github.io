'use strict';

/* Shared by all pages. A quantity is a number the reader can change. Blue numbers in the text and blue
   handles in the figures move quantities, and whatever shows a quantity follows. */

const Book = (() => {
  const TAU = 2 * Math.PI, DEG = TAU / 360;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const range = n => Array.from({ length: n }, (_, i) => i);
  const $ = id => document.getElementById(id);
  const show = (id, value) => { $(id).textContent = value; };
  const percent = x => Math.round(100 * x) + '%';

  // A generator of random numbers between 0 and 1, the same ones on every visit.
  const random = state => () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let r = Math.imul(state ^ state >>> 15, 1 | state);
    r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
    return ((r ^ r >>> 14) >>> 0) / 4294967296;
  };

  // Runs step(0…1) over ms and returns a function that stops it. Jumps to the end under reduced motion.
  function tween(ms, step) {
    if (calm.matches || document.hidden) { step(1); return () => {}; }
    const begin = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const t = clamp((now - begin) / ms, 0, 1);
      step(t * t * (3 - 2 * t));
      if (t < 1) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }

  function quantity(value, { min, max, step = 1 }) {
    const views = [];
    return {
      min, max, step,
      get value() { return value; },
      set(next) {
        next = clamp(+(Math.round(next / step) * step).toFixed(6), min, max);
        if (next === value) return;
        value = next;
        views.forEach(view => view(value));
      },
      watch(view) { views.push(view); view(value); }
    };
  }

  // A blue number in the text, with its unit if it has one. Drag it sideways (px pixels a step), click it
  // for the next stop, or use the keys. Some are words, set in the text font.
  function number(id, q, { label, text = String, px = 20, stops, words = false }) {
    const el = $(id), figure = document.createElement('span'), unit = document.createTextNode(''), count = Math.round((q.max - q.min) / q.step);
    let from = null, start = 0, moved = false, stop = () => {};
    // A sideways move drags the number. Any other swipe of a finger scrolls the page.
    const sideways = ({ clientX, clientY }) => moved = moved || Math.abs(clientX - from[0]) > Math.max(3, Math.abs(clientY - from[1]));
    stops = stops || range(count + 1).map(i => q.min + i * q.step);
    const next = () => {
      const a = q.value, b = stops.find(s => s > a + 1e-9) ?? stops[0];
      stop = stops.length > count ? (q.set(b), () => {}) : tween(550, t => q.set(a + (b - a) * t));
    };
    if (!words) figure.className = 'e';
    el.replaceChildren(figure, unit); // for good: a finger's events go to the element it first touched
    el.classList.add('num');
    el.tabIndex = 0;
    for (const [name, v] of Object.entries({ role: 'slider', 'aria-label': label, 'aria-valuemin': q.min, 'aria-valuemax': q.max })) el.setAttribute(name, v);
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      stop();
      [from, start, moved] = [[e.clientX, e.clientY], q.value, false];
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => { if (from && sideways(e)) q.set(start + (e.clientX - from[0]) / px * q.step); });
    el.addEventListener('touchmove', e => { if (from && sideways(e.touches[0]) && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('pointerup', () => { if (from && !moved) next(); from = null; });
    el.addEventListener('pointercancel', () => { from = null; });
    el.addEventListener('keydown', e => {
      const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (way) { stop(); q.set(q.value + way * q.step); }
      else if (e.key === 'Home') q.set(q.min);
      else if (e.key === 'End') q.set(q.max);
      else if (e.key === 'Enter' || e.key === ' ') next();
      else return;
      e.preventDefault();
    });
    q.watch(v => {
      const [first, ...rest] = words ? [text(v)] : text(v).split(' ');
      figure.textContent = first;
      unit.data = rest.map(u => '\u00a0' + u).join('');
      el.setAttribute('aria-valuenow', v);
      el.setAttribute('aria-valuetext', text(v));
    });
  }

  /* ---------- drawings ---------- */

  function node(tag, attrs, parent) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    if (parent) parent.append(el);
    return el;
  }
  const line = points => 'M' + points.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const path = (d, kind = '') => `<path class="${kind}" d="${d}"/>`;
  const dots = (points, r, kind = 'f') => points.map(([x, y]) => `<circle class="${kind}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`).join('');
  const text = (x, y, inner, anchor = 'start', kind = '') => `<text class="${kind}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${inner}</text>`;
  // The distance between two boxes [x, y, width, height], given by their centers. A point has no size.
  const apart = ([x, y, w = 0, h = 0], [u, v, p = 0, q = 0]) => Math.hypot(Math.max(0, Math.abs(x - u) - (w + p) / 2), Math.max(0, Math.abs(y - v) - (h + q) / 2));
  // Finds a place for a label of the size [w, h]: the first spot that keeps `far` pixels from everything in `taken`,
  // or the one that keeps the most. A line is taken as small boxes along it.
  function settle(spots, size, taken, far = 8) {
    let place = null, most = -1;
    for (const spot of spots) {
      const clear = Math.min(...taken.map(box => apart([...spot, ...size], box)));
      if (clear > most) [place, most] = [spot, clear];
      if (clear >= far) break;
    }
    taken.push([...place, ...size]);
    return place;
  }
  const trace = ([x, y], [u, v]) => { const n = Math.ceil(Math.hypot(u - x, v - y) / 6) + 1; return range(n + 1).map(i => [x + (u - x) * i / n, y + (v - y) * i / n, 2, 2]); };
  // Mathematics inside a label set in the text font.
  const math = s => `<tspan class="m">${s}</tspan>`;
  // Bold letters, for vectors and matrices. Euler has them in the mathematical range only, like its Greek ones.
  const bold = s => s.replace(/[a-z]/gi, c => String.fromCodePoint(c.charCodeAt() + (c < 'a' ? 0x1D400 - 65 : 0x1D41A - 97)));
  const sub = (s, after = '') => `<tspan class="sub" dy="4">${s}</tspan>${after && `<tspan dy="-4">${after}</tspan>`}`;
  function arrow([x0, y0], [x1, y1], size = 7) {
    const a = Math.atan2(y1 - y0, x1 - x0), wing = s => [x1 - size * Math.cos(a + s * .45), y1 - size * Math.sin(a + s * .45)];
    return line([[x0, y0], [x1, y1]]) + line([wing(1), [x1, y1], wing(-1)]);
  }
  // The distance between two places, with an arrow at both ends.
  const span = (a, b) => path(arrow(a, b) + arrow(b, a));
  // A beam from (x, y): the distance to the curve is R times the gain, given for a direction in radians.
  const beam = (x, y, R, gain) => line(range(721).map(i => {
    const a = (i / 4 - 90) * DEG, r = R * gain(a);
    return [x + r * Math.sin(a), y - r * Math.cos(a)];
  })) + 'Z';
  const halfDisc = (x, y, R) => path(`M${x - R} ${y}A${R} ${R} 0 0 1 ${x + R} ${y}Z`, 'thin');
  // The axes of a plot in the box o = { x0, x1, y0, y1 }, for x from o.from to o.to and y from 0 to o.top, or 1.
  // Its rows are names for 0 and 1, or numbers. A tick is a number, or a pair of a number and its name.
  function plot(o) {
    const X = v => o.x0 + (v - o.from) / (o.to - o.from) * (o.x1 - o.x0), Y = v => o.y0 - v / (o.top || 1) * (o.y0 - o.y1);
    const ticks = (o.ticks || []).map(tick => { const [v, name = String(v).replace('-', '−')] = [].concat(tick); return path(`M${X(v)} ${o.y0}v5`) + text(X(v), o.y0 + 22, name, 'middle'); }).join('');
    const rows = (o.rows || ['0', '1']).map((name, i) => { const y = Y(+name === name ? name : i); return (i ? path(`M${o.x0} ${y}h-5`) : '') + text(o.x0 - 10, y + 5, name, 'end'); }).join('');
    return { X, Y, axes: path(`M${o.x0} ${o.y1 - 6}V${o.y0}H${o.x1}`) + ticks + rows };
  }

  // A drawing as wide as its figure, in CSS pixels. draw(width) returns [height, content]. It runs again when
  // the width changes, in the next frame after redraw(), and at once in paint(). A tablet gets a drawing made
  // for `full` pixels, scaled down; a phone gets one made for its own width.
  function drawing(id, label, draw, full = 654) {
    const figure = $(id), svg = node('svg', { role: 'group', 'aria-label': label });
    const content = node('g', {}, svg);
    let width = 0, queued = false;
    figure.prepend(svg);
    function paint() {
      queued = false;
      if (!width) return;
      const across = width > 520 ? Math.max(width, full) : width, [height, inner] = draw(across);
      svg.setAttribute('viewBox', `0 0 ${across} ${height}`);
      svg.setAttribute('height', height * width / across);
      content.innerHTML = inner;
    }
    const redraw = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    new ResizeObserver(() => { const w = figure.clientWidth; if (w && w !== width) { width = w; paint(); } }).observe(figure);
    return { svg, redraw, paint };
  }

  // A blue handle in a drawing: a small circle put in place by at(), or the line given to line(). The area
  // that takes up a circle is larger than what shows, and leans away from a neighbor that lies at -[dx, dy].
  // move(x, y) gets the pointer in drawing units, keys(dx, dy) the arrow keys. take() runs when the
  // reader picks the handle up, drop() when the pointer lets it go.
  const REACH = 24;
  function grip(svg, { label, shape = 'circle', move, keys, value, take = () => {}, drop = () => {} }) {
    const g = node('g', { class: 'grip', tabindex: 0, role: 'slider', 'aria-label': label }, svg);
    const hit = node(shape, { class: 'hit', r: REACH }, g), seen = node(shape, { class: shape === 'circle' ? 'knob' : '', r: 6 }, g);
    let held = false;
    g.addEventListener('focus', take);
    g.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // the finger moves the handle, not the page
    g.addEventListener('pointerdown', e => { if (!e.button) { held = true; g.setPointerCapture(e.pointerId); take(); } });
    g.addEventListener('pointermove', e => {
      if (!held) return;
      const box = svg.getBoundingClientRect(), k = svg.viewBox.baseVal.width / box.width;
      move(k * (e.clientX - box.left), k * (e.clientY - box.top));
    });
    for (const type of ['pointerup', 'pointercancel']) g.addEventListener(type, () => { if (held) drop(); held = false; });
    g.addEventListener('keydown', e => {
      const way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!way) return;
      e.preventDefault();
      keys(...way);
    });
    const set = (name, v) => { hit.setAttribute(name, v); seen.setAttribute(name, v); };
    const say = () => { const [now, text] = value(); g.setAttribute('aria-valuenow', now); g.setAttribute('aria-valuetext', text); };
    return {
      at(x, y, [dx, dy] = [0, 0]) {
        const far = Math.hypot(dx, dy) || 1, lean = Math.max(0, REACH - far / 2) / far;
        set('cx', x.toFixed(1)); set('cy', y.toFixed(1));
        if (dx || dy) { hit.setAttribute('cx', (x + lean * dx).toFixed(1)); hit.setAttribute('cy', (y + lean * dy).toFixed(1)); }
        say();
      },
      line(d) { set('d', d); say(); },
      mark(on) { g.classList.toggle('is-on', on); }
    };
  }

  /* ---------- scenes in space ---------- */

  // A scene turned by yaw and seen from above by the angle pitch. Takes a point to its place on the page, and its depth.
  const camera = (yaw, pitch, s, cx, cy) => ([x, y, z]) => {
    const u = x * Math.cos(yaw) - y * Math.sin(yaw), v = x * Math.sin(yaw) + y * Math.cos(yaw);
    return [cx + s * u, cy - s * (z * Math.cos(pitch) + v * Math.sin(pitch)), v * Math.cos(pitch) - z * Math.sin(pitch)];
  };
  // The ring that a scene stands on. A blue dot, fixed to the ring, turns the scene. It starts near the front.
  // Several scenes, each on a ring of its own, turn together.
  function turntable(scene, start, pitch, rings = 1) {
    const mark = -55 * DEG - start, centers = [];
    let yaw = start;
    const turns = range(rings).map(i => grip(scene.svg, {
      label: 'Turn the view', value: () => { const d = (Math.round(yaw / DEG) % 360 + 360) % 360; return [d, d + '°']; },
      keys: dx => { yaw += 5 * DEG * dx; scene.redraw(); },
      move: (x, y) => { yaw = Math.atan2((centers[i][1] - y) / Math.sin(pitch), x - centers[i][0]) - mark; scene.redraw(); }
    }));
    const knob = (x, y, r) => [x + r * Math.cos(yaw + mark), y - r * Math.sin(pitch) * Math.sin(yaw + mark), 14, 14]; // as a box, for settle()
    return {
      knob,
      get yaw() { return yaw; },
      ring(x, y, r, i = 0) {
        centers[i] = [x, y];
        turns[i].at(...knob(x, y, r).slice(0, 2));
        return `<ellipse class="thin" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r}" ry="${(r * Math.sin(pitch)).toFixed(1)}"/>`;
      }
    };
  }
  const inner = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  // Solves A X = B for the rows of A and B side by side, with A small and positive definite. Returns the rows of X.
  function solve(rows) {
    const n = rows.length;
    range(n).forEach(i => {
      rows = rows.map((row, j) => j === i ? row.map(v => v / rows[i][i]) : row.map((v, c) => v - row[i] / rows[i][i] * rows[i][c]));
    });
    return rows.map(row => row.slice(n));
  }

  /* ---------- references and the running head ---------- */

  // Narrow screens and paper have no margin, so there the references go after their paragraph.
  const narrow = matchMedia('(max-width: 760px)');
  let paper = false;
  const homes = [...document.querySelectorAll('p .ref')].map(ref => {
    const mark = document.createComment('');
    ref.before(mark);
    return { ref, mark, paragraph: ref.closest('p') };
  });
  function placeReferences() {
    if (paper || narrow.matches) for (const { ref, paragraph } of [...homes].reverse()) paragraph.after(ref);
    else for (const { ref, mark } of homes) mark.after(ref);
  }
  narrow.addEventListener('change', placeReferences);
  for (const when of ['beforeprint', 'afterprint']) addEventListener(when, () => { paper = when === 'beforeprint'; placeReferences(); });
  placeReferences();

  // Once the title is out of sight, the running head names the section, and opens to the list of sections.
  const head = document.querySelector('.head');
  if (head) {
    const sections = [...document.querySelectorAll('.sec')], menu = head.querySelector('details');
    const name = head.querySelector('summary'), list = head.querySelector('ol');
    const entry = h => h.children.length ? `<span>${h.children[0].textContent}</span>${h.children[1].textContent}` : h.textContent;
    list.innerHTML = sections.map(h => `<li><a href="#${h.id}">${entry(h)}</a></li>`).join('');
    list.addEventListener('click', () => { menu.open = false; });
    document.addEventListener('click', e => { if (!head.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
    let shown = null;
    const follow = () => {
      const now = sections.filter(h => h.getBoundingClientRect().top < innerHeight * .3).pop() || null;
      head.classList.toggle('is-on', Boolean(now) && document.querySelector('.opening').getBoundingClientRect().bottom < 0);
      if (now && now !== shown) name.innerHTML = entry(shown = now);
    };
    addEventListener('scroll', follow, { passive: true });
    follow();
  }

  return { TAU, DEG, $, show, percent, clamp, range, random, tween, quantity, number, line, path, dots, text, apart, settle, trace, math, bold, sub, arrow, span, beam, halfDisc, plot, drawing, grip, camera, turntable, inner, solve };
})();
