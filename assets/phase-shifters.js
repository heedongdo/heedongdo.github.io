'use strict';

/* The figures of the phase shifters page. A complex number is a pair [real, imaginary], and a polygon is the list
   of its corners, counterclockwise. */

(() => {
  const { TAU, DEG, $, show, percent, clamp, range, random, quantity, number, line, path, dots, text, settle, trace, math, sub, plot, drawing, grip, inner } = Book;
  const PHI = '\u{1D719}', RHO = '\u{1D70C}', PI = '\u{1D70B}';
  const plus = ([a, b], [c, d]) => [a + c, b + d], minus = ([a, b], [c, d]) => [a - c, b - d], times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  const size = p => Math.hypot(...p), polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)], angle = p => Math.atan2(p[1], p[0]);
  const farthest = points => points.reduce((a, b) => size(b) > size(a) ? b : a), total = h => h.reduce((sum, x) => sum + size(x), 0);
  const decibels = x => Math.abs(20 * Math.log10(x)).toFixed(1);
  // A complex Gaussian number.
  const gauss = draw => polar(Math.sqrt(-2 * Math.log(draw() + 1e-12)), TAU * draw());

  /* ---------- polygons ---------- */

  const edges = P => P.map((p, i) => minus(P[(i + 1) % P.length], p)), perimeter = P => total(edges(P));
  function hull(points) {
    const sorted = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const left = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const half = points => {
      const chain = [];
      for (const p of points) { while (chain.length > 1 && left(chain[chain.length - 2], chain[chain.length - 1], p) < 1e-9) chain.pop(); chain.push(p); }
      return chain.slice(0, -1);
    };
    return [...half(sorted), ...half(sorted.reverse())];
  }
  // The Minkowski sum of polygons: all their edges, sorted by angle and joined end to end, from the sum of the lowest
  // corners on. Side n of the sum comes from polygon from[n].
  function minkowski(polygons) {
    const sides = polygons.flatMap((P, n) => edges(P).map(v => ({ v, n, a: (angle(v) + TAU + 1e-9) % TAU }))).sort((p, q) => p.a - q.a);
    let at = polygons.map(P => P.reduce((p, q) => q[1] < p[1] - 1e-9 || (q[1] < p[1] + 1e-9 && q[0] < p[0]) ? q : p)).reduce(plus);
    return { corners: sides.map(({ v }) => { const p = at; at = plus(at, v); return p; }), from: sides.map(({ n }) => n) };
  }
  // The signals of all settings, and the one with every ideal coefficient rounded at the common phase phi.
  const signals = (h, set) => h.reduce((sums, x) => sums.flatMap(s => set.map(w => plus(s, times(w, x)))), [[0, 0]]);
  const rounded = (h, set, phi) => {
    const d = polar(1, phi);
    return h.map(x => set.map(w => times(w, x)).reduce((p, q) => inner(q, d) > inner(p, d) + 1e-12 ? q : p)).reduce(plus);
  };

  /* ---------- the sets of coefficients ---------- */

  const phases = m => range(m).map(k => polar(1, k * TAU / m)), lorentz = w => [w[0] / 2, (w[1] + 1) / 2];
  const ONOFF = [[0, 0], [1, 0]], UNEVEN = [[.9, 10], [.75, 60], [.9, 100], [.9, 140], [.5, 175], [.8, 220], [.7, 260], [.8, 315]].map(([r, a]) => polar(r, a * DEG));
  const SETS = [
    [['ideal'], phases(180), true], [['on/off'], ONOFF], [['uniform', '3-bit'], phases(8)], [['limited', 'range'], range(8).map(k => polar(1, 40 * k * DEG))],
    [['Lorentzian'], phases(180).map(lorentz), true], [['Lorentzian', '3-bit'], phases(8).map(lorentz)],
    [['loss varies', 'with phase'], range(180).map(k => polar(.5 + .5 * ((1 + Math.sin(2 * k * DEG)) / 2) ** 2, 2 * k * DEG)), true]
  ];
  // The complex plane around (x, y), with s pixels a unit.
  const plane = (x, y, s) => ([a, b]) => [x + s * a, y - s * b];
  // Many signals at once, in dots of the width d.
  const specks = (points, d) => `<path stroke-width="${d}" d="${points.map(p => 'M' + p.map(v => v.toFixed(1)).join(' ') + 'h0').join('')}"/>`;
  const circle = (x, y, r, kind = '') => `<circle class="${kind}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`;
  const axes = (x, y, r) => path(`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`, 'web');
  // A filled polygon. One with two corners is a segment.
  const fill = P => P.length > 2 ? `<path class="thin" fill="var(--shade)" d="${line(P)}Z"/>` : `<path stroke="#c9c9c9" stroke-width="7" d="${line(P)}"/>`;
  const coefficients = (x, y, R, points, { curve, filled } = {}) => {
    const at = points.map(plane(x, y, R));
    return axes(x, y, R + 8) + circle(x, y, R, 'dash') + (filled ? fill(hull(points).map(plane(x, y, R))) : '') + (curve ? path(line(at) + 'Z', 'bold') : dots(at, R > 36 ? 3.2 : 2.8));
  };
  // The seven sets, each with its name and, if filled, with the hull and the loss that its perimeter allows.
  const gallery = (w, cells, R, top, row, filled) => SETS.map(([name, points, curve], i) => {
    const [x, k] = cells(i), y = top + k * row;
    return coefficients(x, y, R, points, { curve, filled }) + name.map((s, j) => text(x, y + R + 27 + 18 * j, s, 'middle', 't')).join('')
      + (filled ? text(x, y + R + 67, `${math(decibels(perimeter(hull(points)) / TAU))} dB`, 'middle', 't') : '');
  }).join('');
  // Four and three in two rows.
  const twoRows = (x0, step) => i => i < 4 ? [x0 + step * (i + .5), 0] : [x0 + step * (i - 3), 1];

  drawing('fig-sets', 'Seven sets of feasible coefficients on the complex plane: ideal, on/off, uniform 3-bit, limited range, Lorentzian, Lorentzian 3-bit, and one whose loss varies with the phase', w => w > 520
    ? [138, gallery(w, i => [w / 7 * (i + .5), 0], 33, 44, 0)] : [264, gallery(w, twoRows(0, w / 4), 31, 42, 132)]);

  /* ---------- 3.2 quick fixes ---------- */

  // Eight antennas that apply 1 or -1. Coordinate descent starts from all at 1.
  const eight = (draw => range(8).map(() => gauss(draw)))(random(358)), tries = signals(eight, phases(2)), goal = farthest(tries), guess = rounded(eight, phases(2), 0);
  const walk = (() => {
    const signs = eight.map(() => 1), signal = () => eight.map((x, n) => times([signs[n], 0], x)).reduce(plus), steps = [signal()];
    for (let still = 0, n = 0; still < 8; n = (n + 1) % 8) {
      signs[n] *= -1;
      if (size(signal()) > size(steps[steps.length - 1]) + 1e-9) { steps.push(signal()); still = 0; } else { signs[n] *= -1; still++; }
    }
    return steps;
  })();
  const steps = quantity(walk.length - 1, { min: 0, max: walk.length - 1 }), reached = p => percent(size(p) / size(goal));
  number('steps', steps, { label: 'Steps of coordinate descent' });
  const cloud = drawing('fig-tries', 'The 256 signals of eight antennas with binary phases: the best one, the one found by rounding, and the path of coordinate descent', w => {
    const wide = w > 520, R = wide ? 124 : Math.min(104, w / 2 - 71), x = wide ? w / 2 - 62 : R + 8, y = R + 34, P = plane(x, y, R / size(goal)), top = P(goal), a = angle(goal);
    const taken = walk.slice(0, steps.value + 1).map(P), now = taken[taken.length - 1], edge = x + R + (wide ? 34 : 16), out = plane(x, y, 1)(polar(R + 16, a));
    const note = (p, dy, names) => path(line([p, [edge - 8, p[1] + dy]]), 'web') + names.map((s, i) => text(edge, p[1] + dy + 5 + 19 * i, s, 'start', 't')).join('');
    const below = `coordinate descent, ${math(reached(walk[steps.value]))}`;
    return [2 * R + 48, axes(x, y, R + 10) + circle(x, y, R, 'dash') + specks(tries.map(P), 2.8)
      + path(line([[x, y], top]) + line([[x, y], P(guess)]), 'thin') + path(line(taken), 'bold') + circle(...taken[0], 3.4, 'o') + dots(taken.slice(1), 2.6)
      + dots([top, P(guess), ...(steps.value ? [now] : [])], 4.4) + text(out[0], out[1], 'best', 'middle', 't')
      + note(P(guess), -20, [`rounding, ${math(reached(guess))}`]) + note(now, 34, wide ? [below] : below.split(/ (?=descent)/))];
  });
  steps.watch(() => cloud.redraw());

  /* ---------- 3.2 the sum of two polygons ---------- */

  const A = range(5).map(i => polar(1, .3 + i * TAU / 5)), B = [[-.77, -.38], [.67, -.62], [.13, .79]], seat = {};
  const sum = drawing('fig-sum', 'A pentagon, a triangle, and their Minkowski sum, whose edges are those of the pentagon and of the triangle', w => {
    const wide = w > 520, s = wide ? 56 : 46, y = wide ? 118 : 60, [xa, xb, xc, yc] = wide ? [76, 262, 522, y] : [66, 232, w / 2, 252];
    // The triangle can be turned inside out.
    const T = B.map((p, i) => ({ p, i })), [p, q, r] = B, ccw = (q[0] - p[0]) * (r[1] - p[1]) > (q[1] - p[1]) * (r[0] - p[0]) ? B : [...T].reverse().map(t => t.p);
    const { corners, from } = minkowski([A, ccw]), C = corners.map(plane(xc, yc, s));
    Object.assign(seat, { x: xb, y, s });
    B.forEach((p, i) => pins[i].at(...plane(xb, y, s)(p)));
    const flat = P => `<path stroke="none" fill="var(--shade)" d="${line(P)}Z"/>`, base = (wide ? y : y + 8) + s + 40;
    return [wide ? 246 : 392, flat(A.map(plane(xa, y, s))) + path(line(A.map(plane(xa, y, s))) + 'Z') + flat(ccw.map(plane(xb, y, s))) + path(line(ccw.map(plane(xb, y, s))) + 'Z', 'wide') + flat(C)
      + C.map((c, i) => path(line([c, C[(i + 1) % C.length]]), from[i] ? 'wide' : '')).join('') + dots([...A.map(plane(xa, y, s)), ...C], 2.8)
      + text((xa + xb) / 2, y + 8, '+', 'middle', 'big') + text(wide ? (xb + xc) / 2 - 18 : 34, yc + 8, '=', 'middle', 'big') + text(xa, base, 'A', 'middle') + text(xb, base, 'B', 'middle') + text(xc, wide ? 238 : 386, 'A + B', 'middle')];
  });
  const pins = B.map((_, i) => {
    const set = p => { B[i] = size(p) > 1.15 ? polar(1.15, angle(p)) : p; sum.redraw(); };
    return grip(sum.svg, {
      label: `Corner ${i + 1} of the triangle`, value: () => [B[i][0].toFixed(2), B[i].map(v => v.toFixed(2)).join(', ')],
      keys: (dx, dy) => set(plus(B[i], [.05 * dx, .05 * dy])), move: (x, y) => set([(x - seat.x) / seat.s, (seat.y - y) / seat.s])
    });
  });

  /* ---------- 3.2 three antennas, three squares ---------- */

  const three = (draw => range(3).map(() => polar(.6 + .5 * draw(), TAU * draw())))(random(5)), SQUARE = phases(4), STYLES = ['', 'wide', 'dash'], row = {};
  const squares = drawing('fig-squares', 'The rotated squares of three antennas with 2-bit phases, and their sum, a 12-gon that contains all 64 received signals', w => {
    const wide = w > 520, s = wide ? 42 : 40, step = wide ? 124 : w / 3, y = wide ? 146 : 66, x0 = step / 2 + (wide ? 2 : 0), x = wide ? w - 138 : w / 2, yc = wide ? 146 : 268;
    const own = three.map(h => SQUARE.map(v => times(v, h))), { corners, from } = minkowski(own), P = plane(x, yc, s), C = corners.map(P), best = P(farthest(corners)), g = size(farthest(corners));
    Object.assign(row, { x0, step, y, s });
    const signs = [[x0 + .5 * step, y - 34, '+'], [x0 + 1.5 * step, y - 34, '+'], wide ? [x0 + 2.5 * step - 4, y - 34, '='] : [24, yc - 70, '=']], seats = three.map((h, n) => plane(x0 + n * step, y, s)(h)), taken = [...signs, ...seats].map(([u, v]) => [u, v, 14, 14]);
    const one = (S, n) => {
      const at = plane(x0 + n * step, y, s), a = angle(three[n]), [u, v] = settle([20, 28].flatMap(q => [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6].map(d => at(plus(three[n], polar(q / s, a + d))))), [16, 13], taken, 4);
      reins[n].at(...seats[n]);
      return axes(x0 + n * step, y, 50) + path(line(S.map(at)) + 'Z', STYLES[n]) + dots(S.slice(1).map(at), 2.8) + text(u, v + 5, 'h' + sub(n + 1), 'middle', 'halo');
    };
    return [wide ? 288 : 408, own.map(one).join('') + signs.map(([u, v, sign]) => text(u, v + 8, sign, 'middle', 'big')).join('')
      + axes(x, yc, 134) + circle(x, yc, g * s, 'thin') + `<path stroke="none" fill="var(--shade)" d="${line(C)}Z"/>` + C.map((c, i) => path(line([c, C[(i + 1) % 12]]), STYLES[from[i]])).join('')
      + dots(signals(three, SQUARE).map(P), 1.7) + path(line([[x, yc], best]), 'thin') + dots([best], 4.4)];
  });
  const reins = three.map((_, n) => {
    const set = h => { three[n] = polar(clamp(size(h), .25, 1), angle(h)); squares.redraw(); };
    return grip(squares.svg, {
      label: `Channel of antenna ${n + 1}`, value: () => { const a = (Math.round(angle(three[n]) / DEG) + 360) % 360; return [a, `${size(three[n]).toFixed(2)} at ${a}°`]; },
      keys: (dx, dy) => set(polar(size(three[n]) + .05 * dy, angle(three[n]) - 5 * DEG * dx)), move: (x, y) => set([(x - row.x0 - n * row.step) / row.s, (row.y - y) / row.s])
    });
  });

  /* ---------- 3.2 rounding at a common phase ---------- */

  // One antenna beside the plane of the received signals. On a phone it stands in the corner.
  const stage = w => w > 520 ? { x0: 84, y0: 166, r: 42, x: w / 2 + 56, y: 166, R: 134, wide: true } : { x0: 34, y0: 38, r: 25, x: w / 2 + 6, y: 186, R: 118 };
  const single = ({ x0, y0, r, wide }, set) => coefficients(x0, y0, r, set, { filled: true }) + (wide ? text(x0, y0 + r + 34, 'one antenna', 'middle', 't') : text(x0 + r + 16, y0 - 14, 'one antenna', 'start', 't'));
  // The name of a point p in the direction a, outside the circle of radius R around (x, y), with a line to it.
  const rimmed = (x, y, R) => range(72).map(i => [...plane(x, y, 1)(polar(R, i * TAU / 72)), 1, 1]);
  const flag = ([x, y], w, R, a, p, name, taken) => {
    const half = 4 * name.length + 2, at = (r, d) => plane(x, y, 1)(polar(r, a + d));
    const spots = [10, 14, 20, 28].flatMap(r => [0, .12, -.12, .26, -.26, .45, -.45, .7, -.7].map(d => { const [u, v] = at(R + r + half * Math.abs(Math.cos(a + d)) + 6 * Math.abs(Math.sin(a + d)), d); return [clamp(u, half, w - half), v]; }));
    const [u, v] = settle(spots, [2 * half, 13], taken, 4);
    return path(line([p, at(R + 6, 0)]), 'thin') + text(u, v + 5, name, 'middle', 't');
  };
  const COEFFICIENTS = [['on/off', ONOFF], ['1-bit', phases(2)], ['2-bit', phases(4)], ['3-bit', phases(8)]];
  const kind = quantity(2, { min: 0, max: 3 }), many = quantity(5, { min: 3, max: 24 }), draw5 = quantity(0, { min: 0, max: 9 }), turn = quantity(83, { min: 0, max: 359 }), hub = {};
  number('kind', kind, { label: 'Phase shifters', words: true, text: v => COEFFICIENTS[v][0] });
  number('many', many, { label: 'Antennas', px: 12, stops: [3, 5, 8, 12, 24] });
  number('draw', draw5, { label: 'Channel', words: true, text: () => 'random' });
  number('turn', turn, { label: 'Common phase', px: 3, stops: [0, 60, 120, 180, 240, 300], text: v => v + '°' });
  const corners = drawing('fig-corners', 'The received signals of all settings, their hull, and the corner that rounding at the common phase finds', w => {
    const o = stage(w), { x, y, R } = o, set = COEFFICIENTS[kind.value][1], N = many.value, draw = random(9 + draw5.value), h = range(N).map(() => gauss(draw)), s = R / total(h), P = plane(x, y, s), phi = turn.value * DEG;
    const { corners } = minkowski(h.map(c => hull(set).map(v => times(v, c)))), found = rounded(h, set, phi), few = set.length ** N <= 4096;
    // Phases evenly around the circle have several best corners, a turn apart. The name goes to the one nearest to phi.
    const most = size(farthest(corners)), top = corners.filter(c => size(c) > most - 1e-9), best = top.reduce((a, b) => inner(b, polar(1, phi)) > inner(a, polar(1, phi)) ? b : a);
    show('corner', corners.length);
    $('setting').innerHTML = few ? (set.length ** N).toLocaleString('en-US') : `${set.length}<sup>${N}</sup>`;
    show('share', percent(size(found) / most));
    Object.assign(hub, { x, y });
    const rim = plane(x, y, 1)(polar(R, phi)), name = plane(x, y, 1)(polar(R + 21, phi)), [u, v] = P(found), across = polar(1, phi + TAU / 4), long = 58;
    dial.at(...rim);
    const taken = [...rimmed(x, y, R), [...rim, 14, 14], [...name, 12, 14], [x, y + R + 40, 96, 14]], best0 = flag([x, y], w, R, angle(best), P(best), 'best', taken);
    const spot = settle(range(24).map(i => plane(x, y, 1)(polar(R + 14 + 20 * Math.abs(Math.cos(-.6 - i * TAU / 24)), -.6 - i * TAU / 24))).filter(p => p[0] < w - 21), [40, 13], taken, 5);
    return [y + R + 57, single(o, set) + axes(x, y, R + 8) + circle(x, y, R, 'dash') + fill(corners.map(P))
      + (few ? specks(signals(h, set).map(P), set.length ** N > 1024 ? 1.4 : set.length ** N > 256 ? 2.1 : 2.8) : '')
      + path(line([[x, y], rim]), 'dash') + path(line([[u + long * across[0], v - long * across[1]], [u - long * across[0], v + long * across[1]]])) + dots([P(found)], 4.4)
      + best0 + dots(top.map(P), 3.2) + dots([P(best)], 4.4) + text(name[0], name[1] + 5, PHI, 'middle', 'pen') + text(spot[0], spot[1] + 5, 'ideal', 'middle', 't') + text(x, y + R + 45, `${math(N)} antennas`, 'middle', 't')];
  });
  const dial = grip(corners.svg, {
    label: 'Common phase', value: () => [turn.value, turn.value + '°'], keys: (dx, dy) => turn.set((turn.value + 5 * (dy - dx) + 360) % 360),
    move: (x, y) => turn.set((Math.round(angle([x - hub.x, hub.y - y]) / DEG) + 360) % 360)
  });
  for (const q of [kind, many, draw5, turn]) q.watch(() => corners.redraw());

  /* ---------- 3.3 the perimeter ---------- */

  // Six antennas that are on or off.
  const six = (draw => range(6).map(() => polar(.35 + Math.sqrt(-2 * Math.log(draw() + 1e-12)) * .6, TAU * draw())))(random(204)), sky = {};
  let held = null;
  const fence = drawing('fig-perimeter', 'Six channel coefficients, and the hull of the 64 received signals of on/off beamforming inside a circle. Each coefficient gives two edges of the hull', w => {
    const wide = w > 520, x0 = wide ? 122 : w / 2, y0 = wide ? 158 : 118, s0 = wide ? 72 : 64, x = wide ? w - 176 : w / 2, y = wide ? 164 : 404, R = wide ? 140 : 134;
    const { corners, from } = minkowski(six.map(h => [[0, 0], h])), g = size(farthest(corners)), P = plane(x, y, R / g), C = corners.map(P), ideal = total(six), O = plane(x0, y0, s0);
    show('around', (2 * ideal).toFixed(2));
    show('circle', (TAU * g).toFixed(2));
    show('kept', percent(g / ideal));
    Object.assign(sky, { x: x0, y: y0, s: s0 });
    const tips = six.map(O), taken = [...tips.map(p => [...p, 14, 14]), [x0, (wide ? 338 : y0 + 132) - 5, 190, 14]];
    tips.forEach((p, n) => {
      const near = tips.filter((_, m) => m !== n).reduce((a, b) => size(minus(b, p)) < size(minus(a, p)) ? b : a);
      shafts[n].at(...p, minus(p, near));
    });
    const names = six.map((h, n) => { const a = angle(h), [u, v] = settle([17, 20, 24].flatMap(r => [0, .5, -.5, 1, -1].map(d => plus(O(h), [r * Math.cos(a + d), -r * Math.sin(a + d)]))), [9, 13], taken, 3); return text(u, v + 5, String(n + 1), 'middle', 'halo'); }).join('');
    const sides = C.map((c, i) => [c, C[(i + 1) % 12]]), busy = [];
    const marks = sides.map(([p, q], i) => { const d = size(minus(p, q)) || 1, m = r => [(p[0] + q[0]) / 2 + r * (p[1] - q[1]) / d, (p[1] + q[1]) / 2 + r * (q[0] - p[0]) / d], [u, v] = settle([12, 15, 20, 26].map(m), [9, 12], busy, 2); return text(u, v + 5, String(from[i] + 1), 'middle', 'halo'); }).join('');
    return [wide ? 350 : 584, axes(x0, y0, wide ? 112 : 104) + path(tips.map(p => line([[x0, y0], p])).join(''), 'bold') + names + text(x0, wide ? 338 : y0 + 132, 'six channel coefficients', 'middle', 't') + text(x, y + R + 34, 'received signals', 'middle', 't')
      + axes(x, y, R + 10) + circle(x, y, R, 'dash') + `<path stroke="none" fill="var(--shade)" d="${line(C)}Z"/>` + sides.map((side, i) => path(line(side), from[i] === held ? 'thick' : 'bold')).join('') + dots(signals(six, ONOFF).map(P), 1.8) + marks];
  });
  const shafts = six.map((_, n) => {
    const set = h => { six[n] = polar(clamp(size(h), .15, 1.45), angle(h)); fence.redraw(); }, hold = on => { held = on ? n : null; fence.redraw(); };
    return grip(fence.svg, {
      label: `Channel of antenna ${n + 1}`, value: () => { const a = (Math.round(angle(six[n]) / DEG) + 360) % 360; return [a, `${size(six[n]).toFixed(2)} at ${a}°`]; }, take: () => hold(true), drop: () => hold(false),
      keys: (dx, dy) => set(polar(size(six[n]) + .05 * dy, angle(six[n]) - 5 * DEG * dx)), move: (x, y) => set([(x - sky.x) / sky.s, (sky.y - y) / sky.s])
    });
  });

  /* ---------- 3.3 the loss that a perimeter allows ---------- */

  const yours = UNEVEN.map(p => [...p]), pad = {};
  const hulls = drawing('fig-hulls', 'The convex hulls of the seven sets, and of one with coefficients that can be moved, each with its worst-case loss', w => {
    const wide = w > 520, R = wide ? 84 : 92, x = wide ? w - 104 : w / 2, y = wide ? 124 : 446, own = hull(yours), P = plane(x, y, R);
    Object.assign(pad, { x, y, R });
    yours.forEach((p, i) => pegs[i].at(...P(p), yours.reduce((lean, q, j) => { const d = [p[0] - q[0], q[1] - p[1]], far = R * size(d); return j === i || far > 48 ? lean : plus(lean, d.map(v => v * R)); }, [0, 0])));
    return [wide ? 318 : 602, gallery(w, wide ? twoRows(0, 104) : twoRows(0, w / 4), wide ? 33 : 31, 44, wide ? 162 : 158, true) + axes(x, y, R + 8) + circle(x, y, R, 'dash') + fill(own.map(P))
      + text(x, y + R + 34, 'your own', 'middle', 't') + text(x, y + R + 56, `${math(decibels(perimeter(own) / TAU))} dB`, 'middle', 't')];
  });
  const pegs = yours.map((_, i) => {
    const set = p => { yours[i] = size(p) > 1 ? polar(1, angle(p)) : p; hulls.redraw(); };
    return grip(hulls.svg, {
      label: `Coefficient ${i + 1}`, value: () => [size(yours[i]).toFixed(2), `${size(yours[i]).toFixed(2)} at ${(Math.round(angle(yours[i]) / DEG) + 360) % 360}°`],
      keys: (dx, dy) => set(plus(yours[i], [.05 * dx, .05 * dy])), move: (x, y) => set([(x - pad.x) / pad.R, (pad.y - y) / pad.R])
    });
  });

  /* ---------- 3.3 the polygon rounds out ---------- */

  const MODELS = [['on/off', ONOFF], ['2-bit', phases(4)], ['uneven 3-bit', UNEVEN]];
  const model = quantity(0, { min: 0, max: 2 }), doublings = quantity(4, { min: 2, max: 10 }), channel = quantity(0, { min: 0, max: 9 });
  number('model', model, { label: 'Phase shifters', words: true, text: v => MODELS[v][0] });
  number('size', doublings, { label: 'Antennas', text: v => String(2 ** v) });
  number('channel', channel, { label: 'Channel', words: true, text: () => 'random' });
  const round = drawing('fig-round', 'The hull of all received signals and the circle that it approaches as the array grows, with the optimum and the result of rounding', w => {
    const o = stage(w), { y } = o, x = o.wide ? o.x : w / 2 - 22, set = MODELS[model.value][1], own = hull(set), draw = random(11 + channel.value), h = range(2 ** doublings.value).map(() => gauss(draw)), ideal = total(h);
    const { corners } = minkowski(h.map(c => own.map(v => times(v, c)))), limit = perimeter(own) / TAU, best = farthest(corners), found = rounded(h, set, 0), s = .92 * o.R / Math.max(1.06 * limit, size(best) / ideal), P = plane(x, y, s / ideal), R = s * limit;
    show('limit', decibels(limit));
    show('best', decibels(size(best) / ideal));
    show('found', size(found) > 1e-9 ? `loses ${decibels(size(found) / ideal)} dB` : 'switches every antenna off');
    const rim = p => Math.max(R, s * size(p) / ideal), taken = [[x, y + o.R + 29, 110, 14], ...rimmed(x, y, R), ...corners.map(P).filter((_, i) => i % Math.ceil(corners.length / 60) === 0).map(p => [...p, 1, 1])], a = flag([x, y], w, rim(best), angle(best), P(best), 'optimum', taken);
    const b = size(found) > 1e-9 ? flag([x, y], w, rim(found), angle(found), P(found), 'rounding', taken) : text(x + 10, y - 11, 'rounding', 'start', 't');
    const spot = settle([12, 20].flatMap(r => range(24).map(i => { const a = -.9 - i * TAU / 24; return plane(x, y, 1)(polar(R + r + 50 * Math.abs(Math.cos(a)), a)); })).filter(p => p[0] < w - 52 && p[0] > (o.wide ? 190 : 52) && p[1] < y + o.R + 16), [106, 14], taken, 7);
    return [y + o.R + 46, single(o, set) + axes(x, y, o.R + 8) + fill(corners.map(P)) + circle(x, y, R, 'dash') + path(line([[x, y], P(best)]) + line([[x, y], P(found)]), 'thin') + a + b + dots([P(best), P(found)], 4.4)
      + text(spot[0], spot[1] + 5, `perimeter / ${math(2 + PI)}`, 'middle', 't') + text(x, y + o.R + 34, `${math(h.length)} antennas`, 'middle', 't')];
  });
  for (const q of [model, doublings, channel]) q.watch(() => round.redraw());

  /* ---------- 3.3 the loss hardens ---------- */

  // The loss in dB of 4, 8, …, 1024 antennas: its average and its 90th and 10th percentiles. For each correlation and
  // each set of coefficients, first the optimum and then rounding. A loss of 99 dB stands for all antennas off.
  const LOSS = [
    [[[[3.61, 6.23, 1.51], [5.09, 7.2, 3.38], [6.32, 7.97, 4.85], [7.26, 8.51, 6.09], [8, 8.92, 7.06], [8.52, 9.19, 7.85], [8.91, 9.41, 8.38], [9.21, 9.56, 8.81], [9.42, 9.67, 9.15]], [[6.54, 18.37, 2.75], [7.93, 15.09, 4.81], [8.81, 13.69, 6.26], [9.3, 12.54, 7.27], [9.62, 11.87, 8.08], [9.82, 11.29, 8.64], [9.86, 10.89, 8.98], [9.9, 10.6, 9.28], [9.93, 10.42, 9.48]]], [[[0.36, 0.61, 0.11], [0.5, 0.7, 0.29], [0.61, 0.76, 0.44], [0.69, 0.8, 0.56], [0.75, 0.83, 0.66], [0.8, 0.86, 0.73], [0.83, 0.87, 0.78], [0.85, 0.88, 0.82], [0.87, 0.89, 0.85]], [[0.61, 1.26, 0.14], [0.77, 1.22, 0.37], [0.83, 1.16, 0.54], [0.87, 1.1, 0.66], [0.89, 1.05, 0.74], [0.9, 1.01, 0.79], [0.91, 0.98, 0.83], [0.91, 0.96, 0.86], [0.91, 0.95, 0.87]]], [[[1.22, 1.43, 1.01], [1.41, 1.57, 1.24], [1.56, 1.69, 1.42], [1.67, 1.76, 1.57], [1.75, 1.82, 1.68], [1.81, 1.86, 1.76], [1.86, 1.89, 1.82], [1.89, 1.91, 1.86], [1.91, 1.93, 1.89]], [[1.82, 2.39, 1.29], [1.89, 2.31, 1.51], [1.91, 2.2, 1.63], [1.95, 2.15, 1.75], [1.95, 2.1, 1.81], [1.96, 2.06, 1.86], [1.96, 2.03, 1.89], [1.96, 2.01, 1.91], [1.96, 2, 1.93]]]],
    [[[[0.7, 2.35, 0.05], [1.18, 3.62, 0.15], [1.85, 4.69, 0.4], [2.81, 5.91, 0.96], [4.04, 6.76, 2.05], [5.23, 7.52, 3.45], [6.42, 8.22, 4.87], [7.31, 8.7, 6.03], [8.01, 9.02, 7.02]], [[4.06, 99, 0.1], [4.62, 99, 0.33], [5.22, 99, 0.88], [6.27, 25.31, 2.08], [7.25, 18.86, 3.54], [8.16, 15.92, 4.96], [8.84, 13.84, 6.13], [9.42, 12.82, 7.31], [9.67, 11.93, 8.08]]], [[[0.27, 0.56, 0.05], [0.39, 0.65, 0.14], [0.49, 0.71, 0.25], [0.58, 0.77, 0.39], [0.66, 0.8, 0.51], [0.73, 0.83, 0.61], [0.78, 0.85, 0.69], [0.81, 0.87, 0.75], [0.84, 0.88, 0.79]], [[0.54, 1.39, 0.05], [0.68, 1.32, 0.17], [0.77, 1.24, 0.34], [0.83, 1.19, 0.49], [0.86, 1.14, 0.62], [0.89, 1.08, 0.71], [0.9, 1.04, 0.77], [0.9, 1, 0.81], [0.91, 0.98, 0.84]]], [[[1.04, 1.18, 0.94], [1.13, 1.34, 0.99], [1.22, 1.44, 1.05], [1.34, 1.56, 1.14], [1.47, 1.65, 1.29], [1.59, 1.73, 1.44], [1.68, 1.79, 1.56], [1.76, 1.84, 1.67], [1.82, 1.88, 1.75]], [[1.75, 2.63, 1.01], [1.82, 2.58, 1.12], [1.89, 2.6, 1.27], [1.91, 2.46, 1.43], [1.92, 2.35, 1.54], [1.94, 2.25, 1.65], [1.96, 2.18, 1.74], [1.96, 2.12, 1.8], [1.96, 2.08, 1.85]]]],
    [[[[4.05, 6.29, 2.07], [6.22, 8.1, 4.58], [7.46, 8.71, 6.26], [8.34, 9.15, 7.48], [8.87, 9.39, 8.28], [9.2, 9.56, 8.8], [9.43, 9.68, 9.16], [9.58, 9.75, 9.38], [9.68, 9.81, 9.54]], [[6.95, 16.4, 3.76], [8.69, 13.46, 6.13], [9.37, 12.36, 7.45], [9.7, 11.38, 8.39], [9.84, 10.93, 8.96], [9.9, 10.62, 9.26], [9.91, 10.37, 9.5], [9.94, 10.26, 9.63], [9.94, 10.17, 9.72]]], [[[0.46, 0.67, 0.21], [0.59, 0.75, 0.4], [0.68, 0.79, 0.54], [0.75, 0.83, 0.65], [0.8, 0.85, 0.73], [0.83, 0.87, 0.78], [0.85, 0.88, 0.82], [0.87, 0.89, 0.85], [0.88, 0.9, 0.87]], [[0.69, 1.2, 0.26], [0.8, 1.13, 0.49], [0.86, 1.09, 0.64], [0.89, 1.04, 0.73], [0.9, 1, 0.8], [0.91, 0.98, 0.83], [0.91, 0.96, 0.86], [0.91, 0.95, 0.88], [0.91, 0.94, 0.89]]], [[[1.27, 1.44, 1.08], [1.52, 1.67, 1.36], [1.66, 1.76, 1.55], [1.76, 1.83, 1.68], [1.82, 1.86, 1.77], [1.86, 1.89, 1.82], [1.89, 1.91, 1.87], [1.91, 1.93, 1.89], [1.93, 1.94, 1.91]], [[1.83, 2.32, 1.35], [1.9, 2.21, 1.61], [1.93, 2.13, 1.73], [1.94, 2.08, 1.82], [1.95, 2.05, 1.86], [1.96, 2.02, 1.89], [1.96, 2, 1.92], [1.96, 1.99, 1.93], [1.96, 1.98, 1.94]]]]
  ];
  const FADING = ['uncorrelated', 'correlated, centered at broadside,', 'correlated, centered off broadside,'], fading = quantity(0, { min: 0, max: 2 });
  number('fading', fading, { label: 'Correlation between antennas', words: true, text: v => FADING[v] });
  // A channel of 64 antennas in which neighbors have the correlation c.
  const chain = c => {
    const draw = random(3), rest = Math.sqrt(1 - size(c) ** 2), h = [gauss(draw)];
    while (h.length < 64) h.push(plus(times(c, h[h.length - 1]), gauss(draw).map(v => rest * v)));
    return h;
  };
  const CHAINS = [[0, 0], [.9, 0], polar(.9, 1)].map(chain), PANELS = [[MODELS[0], 20, [0, 5, 10, 15, 20]], [MODELS[1], 1.5, [0, .5, 1, 1.5]], [MODELS[2], 3, [0, 1, 2, 3]]];
  const harden = drawing('fig-harden', 'The average loss against the number of antennas, from 4 to 1024, for the optimum and for rounding, with on/off, 2-bit, and uneven 3-bit phase shifters, and the channel phases of one array', w => {
    const wide = w > 520, x = wide ? 62 : 66, y = wide ? 92 : 70, h = CHAINS[fading.value], most = Math.max(...h.map(size));
    const stems = path(h.map(c => { const a = angle(c); return line([plane(x, y, 20)(polar(1, a)), plane(x, y, 20)(polar(1 + 1.9 * size(c) / most, a))]); }).join(''), 'thin');
    const keys = [['bold', 'optimum'], ['', 'rounding'], ['dash', 'bound']].map(([kind, name], i) => { const [u, v] = wide ? [10, 206 + 22 * i] : [w - 130, 48 + 22 * i]; return path(`M${u} ${v}h26`, kind) + text(u + 34, v + 5, name, 'start', 't'); }).join('');
    const panels = PANELS.map(([[name, set], top, rows], i) => {
      const box = wide ? { x0: 176 + 166 * i, x1: 302 + 166 * i, y1: 104, y0: 248 } : { x0: 44, x1: w - 20, y1: 244 + 206 * i, y0: 344 + 206 * i }, o = plot({ ...box, from: 2, to: 10, top, rows, ticks: [[2, '4'], [4, wide ? '' : '16'], [6, '64'], [8, wide ? '' : '256'], [10, '1024']] });
      const curves = LOSS[fading.value][i].map(rows => rows.map((row, k) => row.map(v => [o.X(k + 2), o.Y(Math.min(v, top))]))), limit = o.Y(-20 * Math.log10(perimeter(hull(set)) / TAU)), r = 17;
      return curves.map(c => `<path stroke="none" fill="var(--ink)" fill-opacity=".1" d="${line([...c.map(p => p[1]), ...c.map(p => p[2]).reverse()])}Z"/>`).join('') + o.axes + path(line([[box.x0, limit], [box.x1, limit]]), 'dash')
        + curves.map((c, k) => path(line(c.map(p => p[0])), k ? '' : 'bold')).join('') + coefficients(box.x0 + r + 8, box.y1 - 56, r, set, { filled: true }) + (wide ? name.split(' ') : [name]).map((s, j, all) => text(box.x0 + 2 * r + 24, box.y1 - 42 - 9 * all.length + 18 * j, s, 'start', 't')).join('')
        + (wide || i === 2 ? text(box.x1, box.y0 + 44, 'antennas', 'end', 't') : '');
    }).join('');
    const value = ['0', '0.9', `0.9e<tspan class="sub" dy="-7">j</tspan>`][fading.value];
    return [wide ? 298 : 806, circle(x, y, 20, 'web') + stems + text(x, y + 78, `${RHO} = ${value}`, 'middle') + keys + panels + text(wide ? 184 : 52, wide ? 94 : 234, 'loss in dB', 'start', 't')];
  });
  fading.watch(() => harden.redraw());
})();
