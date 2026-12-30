'use strict';

/* The figures of the movable antennas page. Lengths are in wavelengths. */

(() => {
  const { TAU, DEG, show, clamp, range, quantity, number, line, path, dots, text, apart, settle, trace, math, bold, sub, arrow, span, plot, drawing, grip, camera, turntable, inner, solve } = Book;
  const RHO = '\u{1D70C}';

  /* ---------- 1.1 two users, and what their correlation costs ---------- */

  const rho = quantity(.9, { min: 0, max: .99, step: .01 }), cost = r => -10 * Math.log10(1 - r * r), curve = {};
  number('rho', rho, { label: 'Correlation between the two users', text: v => v.toFixed(2), px: 4, stops: [0, .5, .8, .9, .95, .99] });
  const rates = drawing('fig-offset', 'The power offset against the correlation, and the sum rates of orthogonal users and of zero-forcing against the SNR', w => {
    const wide = w > 520, H = 176, r = rho.value, gap = cost(r);
    const left = plot({ x0: 34, x1: wide ? w * .4 : w - 14, y0: 34 + H, y1: 34, from: 0, to: 1, ticks: [0, .5, 1], top: 20, rows: [0, 10, 20] });
    const box = { x0: wide ? w * .53 : 34, x1: w - 14, y0: wide ? 34 + H : 2 * H + 122, y1: wide ? 34 : H + 122, from: -10, to: 40, ticks: [-10, 0, 10, 20, 30, 40], top: 30, rows: [0, 10, 20, 30] }, right = plot(box);
    const rate = (db, loss) => 2 * Math.log2(1 + 10 ** ((db - loss) / 10)), sums = loss => line(range(101).map(i => [right.X(i / 2 - 10), right.Y(rate(i / 2 - 10, loss))]));
    const y = right.Y(rate(36, gap)), a = right.X(36 - gap), b = right.X(36), end = left.X(1), name = gap > 12 ? 30 : 14; // the name makes room for a wide gap
    Object.assign(curve, { zero: left.X(0), unit: left.X(1) - left.X(0) });
    dot.at(left.X(r), left.Y(gap));
    return [box.y0 + 50, left.axes + path(line(range(200).map(i => [left.X(i / 200), left.Y(cost(i / 200))]))) + path(`M${left.X(r)} ${left.Y(gap)}V${left.Y(0)}`, 'dash')
      + text(42, 20, 'power offset in dB', 'start', 't') + text(end, H + 78, 'correlation', 'end', 't')
      + right.axes + path(sums(0)) + path(sums(gap), 'bold') + (gap > 1.2 ? span([a, y], [b, y]) : '') + text(a - 9, y + 5, `${math(gap.toFixed(1))} dB`, 'end', 't')
      + text(right.X(name) - 2, right.Y(rate(name, 0)) - 10, 'orthogonal users', 'end', 't') + text(right.X(21) + 6, Math.min(right.Y(rate(21, gap)) + 20, box.y0 - 8), 'zero-forcing', 'start', 't')
      + text(box.x0 + 8, box.y1 - 14, 'sum rate in bit/s/Hz', 'start', 't') + text(box.x1, box.y0 + 44, 'SNR in dB', 'end', 't')];
  });
  const dot = grip(rates.svg, {
    label: 'Correlation between the two users', value: () => [rho.value, `${rho.value.toFixed(2)}, power offset ${cost(rho.value).toFixed(1)} dB`],
    keys: (dx, dy) => rho.set(rho.value + .01 * (dx + dy)), move: x => rho.set((x - curve.zero) / curve.unit)
  });
  rho.watch(r => { show('offset', cost(r).toFixed(1)); rates.redraw(); });

  /* ---------- 1.1 a plane wave crosses the array ---------- */

  const seats = [[-1.9, -.6], [-1.2, .95], [-.45, -1.1], [-.3, .65], [1, -.9], [1.85, .7]], named = 5, hub = {};
  let facing = 50 * DEG;
  const wave = drawing('fig-wave', 'The wavefronts of a user cross six antennas, and a dial at each antenna shows its phase', w => {
    const R = Math.min(156, w / 2 - 34), S = R / 2.3, cx = w / 2, cy = R + 42, r = [Math.cos(facing), Math.sin(facing)], n = [-r[1], r[0]];
    // The place a wavelengths toward the user and b across.
    const at = (a, b) => [cx + S * (a * r[0] + b * n[0]), cy - S * (a * r[1] + b * n[1])];
    const places = seats.map(x => [inner(x, r), inner(x, n)]), [along, across] = places[named], dials = places.map(p => at(...p));
    // The length along the axis is marked beside it, on the side away from the antenna if it is clear of the other dials.
    const crowd = side => Math.min(...trace(at(0, side * 17 / S), at(along, side * 17 / S)).flatMap(p => dials.filter((_, i) => i !== named).map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))));
    const beyond = across < 0 ? 1 : -1, side = crowd(beyond) > 17 || crowd(beyond) > crowd(-beyond) ? beyond : -beyond;
    const half = c => Math.sqrt((R / S) ** 2 - c * c), off = side * 17 / S, [ux, uy] = at(R / S + 14 / S, 0);
    // The user's name goes around the handle, never on it. On a phone it may cross the circle, but not go inside.
    const spots = range(24).map(i => { const a = facing + (i % 2 ? i + 1 : -i) / 2 * 15 * DEG; return [clamp(ux + 43 * Math.cos(a), 26, w - 26), uy - 20 * Math.sin(a)]; })
      .filter(p => apart([...p, 50, 12], [ux, uy, 12, 12]) > 3 && Math.hypot(p[0] - cx, p[1] - cy) > R), clear = spots.filter(p => dials.every(q => apart([...p, 50, 12], [...q, 26, 26]) > 2));
    const user = settle(clear.length ? clear : spots, [50, 12], range(72).map(i => [cx + R * Math.cos(i * TAU / 72), cy - R * Math.sin(i * TAU / 72), 2, 2]), 3);
    // The names keep clear of the dials and of the lines they do not belong to.
    const taken = [...dials.map(p => [...p, 26, 26]), ...trace(at(0, off), at(along, off)), ...trace(at(along, across), at(along, off)), ...trace([cx, cy], at(1, 0)), ...trace(at(-R / S, 0), at(R / S, 0))];
    const inside = (spots, [width, height]) => spots.filter(([x, y]) => Math.hypot(Math.abs(x - cx) + width / 2, Math.abs(y - cy) + height / 2) < R - 3);
    const around = ([x, y], far) => range(16).map(i => [x + far * Math.cos(i * TAU / 16), y - far * Math.sin(i * TAU / 16)]);
    const place = (spots, size) => settle(inside(spots, size), size, taken, 4);
    const product = place([.5, .4, .6, .3, .7, .2, .8, .1, .9, 0, 1].flatMap(t => [24, 30, 36, 42, 48, 54].map(d => at(along * t, off + side * d / S))), [58, 14]);
    const unit = place([.8, .7, .9, .6, 1, .5, 1.1].flatMap(t => [14, 18, 22].flatMap(d => [-side * d / S, side * d / S].map(b => at(t, b)))), [18, 13]), name = place([25, 30].flatMap(far => around(dials[named], far)), [18, 12]);
    aim.at(ux, uy);
    return [cy + R + 42, `<circle class="thin" cx="${cx}" cy="${cy}" r="${R}"/>` + range(5).map(i => path(line([at(i - 2, -half(i - 2)), at(i - 2, half(i - 2))]), 'thin')).join('')
      + path(line([at(-R / S, 0), at(R / S, 0)]), 'dash') + path(line([at(along, across), at(along, off)]), 'dash') + (Math.abs(along) * S > 18 ? span(at(0, off), at(along, off)) : '')
      + path(arrow([cx, cy], at(1, 0), 9), 'bold') + dots([[cx, cy]], 3)
      + dials.map(([x, y], i) => `<circle class="${i === named ? 'o' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="#fff"/>` + path(line([[x, y], [x + 10 * Math.cos(TAU * places[i][0]), y - 10 * Math.sin(TAU * places[i][0])]]), 'bold')).join('')
      + text(product[0], product[1] + 5, `⟨${bold('r')}${sub('k', ', ')}${bold('x')}${sub('n', '⟩')}`, 'middle', 'halo') + hat(product[0] - 21.5, product[1] + 5)
      + text(unit[0] - 8, unit[1] + 5, bold('r') + sub('k'), 'start', 'halo') + hat(unit[0] - 8, unit[1] + 5) + text(name[0], name[1] + 5, bold('x') + sub('n'), 'middle', 'halo')
      + text(user[0], user[1] + 5, `user ${math('k')}`, 'middle', 't halo')];
  });
  // The hat over a bold r that starts at (x, y).
  const hat = (x, y) => path(`M${(x + 1.6).toFixed(1)} ${(y - 10.5).toFixed(1)}l3.2 -3.4l3.2 3.4`);
  const aim = grip(wave.svg, {
    label: 'Direction of the user', value: () => { const d = Math.round(facing / DEG); return [d, d + '°']; }, keys: dx => { facing -= 3 * DEG * dx; wave.redraw(); },
    move(x, y) { const { width, height } = wave.svg.viewBox.baseVal; facing = Math.atan2(height / 2 - y, x - width / 2); wave.redraw(); }
  });

  /* ---------- the five users and the three generators of the example ---------- */

  const users = [[-.1408, -.4274, .8930], [-.1367, -.8528, .5040], [-.1202, .7710, .6254], [-.5418, -.5210, .6596], [.4009, .7135, .5746]];
  const generators = [[-.0013, -.3353, .3666], [-1.0278, -.4438, -.1982], [-.5144, .5721, .6541]];
  const pairs = range(5).flatMap(k => range(5).filter(l => l > k).map(l => ({ k, l, e: users[l].map((x, i) => x - users[k][i]) })));
  const nulled = (m, e) => Math.abs(Math.cos(Math.PI * inner(e, generators[m]))) < .02;
  // The corners of the box: half of each generator, added or taken away.
  const corner = signs => range(3).map(i => signs.reduce((sum, sign, m) => sum + sign * generators[m][i], 0));
  const signs = m => range(2 ** m).map(i => range(m).map(b => (i >> b & 1) - .5));

  /* ---------- 1.2 eight antennas move ---------- */

  const box = signs(3).map(corner), rank = [...box.keys()].sort((a, b) => box[a][0] - box[b][0]), flat = [];
  rank.forEach((i, n) => { flat[i] = [((n >> 1) - 1.5) / 2, ((n & 1) - .5) / 2, 0]; });
  const edges = range(8).flatMap(i => [1, 2, 4].filter(b => !(i & b)).map(b => [i, i | b]));
  const way = quantity(0, { min: 0, max: 1, step: .01 }), LEAD = 2, track = {};
  number('shape', way, { label: 'Antenna positions', words: true, px: 3, stops: [0, 1], text: v => v < .005 ? 'planar array' : v > .995 ? 'slanted box' : 'shape in between' });
  const antennas = () => flat.map((a, i) => a.map((x, c) => x + (box[i][c] - x) * way.value));
  // Every array here is symmetric about its center, so the correlations are real.
  const correlations = xs => users.map(a => users.map(b => xs.reduce((sum, x) => sum + Math.cos(TAU * inner(b.map((v, i) => v - a[i]), x)), 0) / xs.length));
  const offset = G => solve(G.map((row, i) => [...row, ...row.map((_, j) => +(i === j))])).reduce((sum, row, i) => sum + 10 * Math.log10(Math.max(1, row[i])), 0) / G.length;
  const pitch = .36, far = 1.9;
  const scene = drawing('fig-move', 'Eight antennas move from a planar array to the corners of a slanted box, and the correlations between the five users vanish', w => {
    const wide = w > 520, R = Math.min(152, w / 2 - 14), cx = wide ? R + 40 : w / 2, cy = R + 24, P = camera(stage.yaw, pitch, R / far, cx, cy);
    const xs = antennas(), G = correlations(xs), at = xs.map(P), O = P([0, 0, 0]), cell = 32, x0 = wide ? w - 5 * cell - 26 : cx - 2.5 * cell, y0 = wide ? 74 : cy + R * Math.sin(pitch) + 66;
    const seen = users.map(u => P(u.map(v => far * v)));
    let inner = stage.ring(cx, cy, R) + path(`M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}`, 'thin') + seen.map(p => path(line([O, p]), 'thin')).join('')
      + (way.value ? `<g stroke-opacity="${way.value}">${path(edges.map(([a, b]) => line([at[a], at[b]])).join(''))}</g>` : '')
      + path(line([P(flat[LEAD]), P(box[LEAD])]), 'dash') + dots(at.filter((_, i) => i !== LEAD), 4.4);
    seen.forEach(([x, y], k) => { inner += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10.5" fill="#fff"/>` + text(x, y + 5.5, k + 1, 'middle'); });
    for (const i of range(5)) {
      inner += text(x0 + (i + .5) * cell, y0 - 9, i + 1, 'middle') + text(x0 - 9, y0 + (i + .5) * cell + 5.5, i + 1, 'end');
      for (const j of range(5)) { const d = cell * .86 * Math.abs(G[i][j]); if (d > .7) inner += `<rect class="f" x="${(x0 + (j + .5) * cell - d / 2).toFixed(1)}" y="${(y0 + (i + .5) * cell - d / 2).toFixed(1)}" width="${d.toFixed(1)}" height="${d.toFixed(1)}"/>`; }
    }
    inner += `<rect class="thin" x="${x0}" y="${y0}" width="${5 * cell}" height="${5 * cell}"/>` + text(x0 + 2.5 * cell, y0 - 36, 'correlation', 'middle', 't')
      + text(x0 + 2.5 * cell, y0 + 5 * cell + 26, `power offset: ${math(offset(G).toFixed(1))} dB`, 'middle', 't');
    lead.at(at[LEAD][0], at[LEAD][1]);
    Object.assign(track, { from: P(flat[LEAD]), to: P(box[LEAD]) });
    show('move-offset', offset(G).toFixed(1));
    return [(wide ? Math.max(cy + R * Math.sin(pitch), y0 + 5 * cell + 20) : y0 + 5 * cell + 26) + 14, inner];
  });
  const stage = turntable(scene, 325 * DEG, pitch);
  const lead = grip(scene.svg, {
    label: 'Antenna, from the planar array to the slanted box', value: () => [way.value, Math.round(100 * way.value) + '% of the way'], keys: (dx, dy) => way.set(way.value + .05 * (dx + dy)),
    move(x, y) { const { from, to } = track, d = [to[0] - from[0], to[1] - from[1]]; way.set(inner([x - from[0], y - from[1]], d) / Math.max(60, inner(d, d))); }
  });
  way.watch(() => scene.redraw());

  /* ---------- 1.3 each generator doubles the array ---------- */

  const low = .3;
  const copies = drawing('fig-copies', 'Two antennas a vector t1 apart; a copy of them shifted by t2; and a copy of all four shifted by t3', w => {
    const s = Math.min(84, w * .15), R = s * .98, cy = s * .9 + 6, floor = cy + s * .64;
    return [floor + R * Math.sin(low) + 40, range(3).map(m => {
      const x = w * (2 * m + 1) / 6, P = camera(tables.yaw, low, s, x, cy), all = signs(m + 1), at = all.map(g => P(corner(g))), old = 2 ** m;
      const kept = range(2 * old).flatMap(i => range(m).filter(b => !(i >> b & 1)).map(b => line([at[i], at[i | 1 << b]]))).join('');
      const [a, b] = [at[old - 1], at[2 * old - 1]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(a[1] - b[1]) / long, (b[0] - a[0]) / long];
      const out = (n[0] * (mid[0] - x) + n[1] * (mid[1] - cy)) < 0 ? -1 : 1, tip = [b[0] - (b[0] - a[0]) / long * 6, b[1] - (b[1] - a[1]) / long * 6];
      const name = settle([14, 18, 23].flatMap(d => [out, -out].flatMap(side => [.5, .4, .6, .3, .7].map(t => [a[0] + t * (b[0] - a[0]) + side * d * n[0], a[1] + t * (b[1] - a[1]) + side * d * n[1]]))), [17, 13], [...at.map(p => [p[0], p[1], 11, 11]), tables.knob(x, floor, R), ...trace(a, b)], 4);
      return tables.ring(x, floor, R, m) + path(kept) + path(range(old - 1).map(i => line([at[i], at[i + old]])).join(''), 'dash') + path(arrow(a, tip, 9), 'bold')
        + dots(at.slice(0, old), 4.4) + dots(at.slice(old), 4.4, 'o') + text(name[0], name[1] + 5, bold('t') + sub(m + 1), 'middle', 'halo')
        + text(x, floor + R * Math.sin(low) + 30, `${math(2 * old)} antennas`, 'middle', 't');
    }).join('')];
  });
  const tables = turntable(copies, 3.12, low, 3);

  /* ---------- 1.3 null planes ---------- */

  const which = quantity(1, { min: 1, max: 3 }), room = [1.05, 1.8, .75], tilt = .32;
  number('which', which, { label: 'Generator' });
  // What is left of a flat polygon inside the room, cut by one wall at a time.
  const cut = polygon => range(6).reduce((points, i) => {
    const c = i >> 1, sign = i & 1 ? 1 : -1, inside = p => sign * p[c] <= room[c];
    return points.flatMap((a, j) => {
      const b = points[(j + 1) % points.length], t = (sign * room[c] - a[c]) / (b[c] - a[c]);
      return [...(inside(a) ? [a] : []), ...(inside(a) !== inside(b) ? [a.map((x, k) => x + t * (b[k] - x))] : [])];
    });
  }, polygon);
  const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x], long = v => Math.hypot(...v), unit = v => v.map(x => x / long(v));
  const planes = drawing('fig-planes', 'The ten differences between the directions of five users, and the null planes of one generator', w => {
    const s = Math.min(112, (w / 2 - 12) / 2.16), R = 2.16 * s, cx = w / 2, cy = s * 1.42 + 12, P = camera(ground.yaw, tilt, s, cx, cy), m = which.value - 1, t = generators[m];
    const floor = P([0, 0, -room[2]]), hit = pairs.filter(({ e }) => nulled(m, e)), n = unit(t), A = unit(cross(n, [0, 0, 1])), B = cross(n, A);
    const walls = range(8).map(i => room.map((x, c) => i >> c & 1 ? x : -x)), frame = range(8).flatMap(i => range(3).filter(c => !(i >> c & 1)).map(c => line([P(walls[i]), P(walls[i | 1 << c])]))).join('');
    // The planes with nulled points on them, each around its points.
    const levels = [...new Set(hit.map(({ e }) => Math.round(2 * inner(e, t))))].map(level => {
      const on = hit.filter(({ e }) => Math.round(2 * inner(e, t)) === level), c = range(3).map(i => on.reduce((sum, { e }) => sum + e[i], 0) / on.length);
      return cut([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => c.map((x, k) => x + .95 * (i * A[k] + j * B[k])))).map(P);
    });
    // The corners of the parallelogram in order: opposite ones have the same sum.
    const es = hit.map(({ e }) => e), order = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 1, 3, 2]].find(([a, b, c, d]) => long(range(3).map(i => es[a][i] + es[c][i] - es[b][i] - es[d][i])) < .001);
    const points = pairs.map(({ k, l, e }) => ({ at: P(e), name: `${k + 1}${l + 1}`, on: nulled(m, e) }));
    points.push({ at: P([0, 0, 0]), name: '0' });
    // Each name takes its place beside its point, and then again, now that all the others have one.
    const solid = [...points.map(({ at }) => [...at.slice(0, 2), 10, 10]), ground.knob(cx, floor[1], R)], size = ({ name }) => [name === '0' ? 9 : 17, 12], places = [];
    for (const _ of range(3)) points.forEach((point, i) => {
      const [x, y] = point.at, others = places.flatMap((p, j) => j === i ? [] : [[...p, ...size(points[j])]]);
      places[i] = settle([1, 1.3, 1.6].flatMap(far => range(12).map(j => [x + far * 18 * Math.cos(j * TAU / 12 + 1), y - far * 16 * Math.sin(j * TAU / 12 + 1)])), size(point), [...solid, ...others], 3);
    });
    const labels = points.map(({ name }, i) => text(places[i][0], places[i][1] + 5.5, name, 'middle', 'halo')).join('');
    return [floor[1] + R * Math.sin(tilt) + 12, ground.ring(cx, floor[1], R) + path(frame, 'web') + levels.map(p => `<path class="thin" fill="#000" fill-opacity=".055" d="${line(p)}Z"/>`).join('')
      + `<path class="dash" fill="#000" fill-opacity=".13" d="${line(order.map(i => P(es[i])))}Z"/>` + dots([P([0, 0, 0])], 2.2)
      + dots(points.filter(p => !p.on && p.name !== '0').map(p => p.at), 4, 'o') + dots(points.filter(p => p.on).map(p => p.at), 5) + labels];
  });
  const ground = turntable(planes, .6, tilt);
  which.watch(() => planes.redraw());

  /* ---------- 1.3 three 4-cycles cover the complete graph ---------- */

  drawing('fig-cycles', 'The 4-cycles that the three generators null cover all ten edges of the complete graph on five users', w => {
    const wide = w > 520, R = wide ? 50 : 48, step = wide ? (w - 2 * R - 24) / 3 : w / 2, at = i => wide ? [R + 12 + i * step, R + 48] : [step * (i % 2 + .5), R + 48 + (i >> 1) * (2 * R + 66)];
    const graph = (i, chosen) => {
      const [x, y] = at(i), spots = range(5).map(k => [x - R * Math.sin(TAU * k / 5), y - R * Math.cos(TAU * k / 5)]);
      return pairs.map(({ k, l, e }) => {
        const times = chosen.filter(m => nulled(m, e)).length, [a, b] = [spots[k], spots[l]], far = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(a[1] - b[1]) / far, (b[0] - a[0]) / far];
        return times ? range(times).map(j => { const d = 3.6 * (j - (times - 1) / 2); return path(line([a, b].map(p => [p[0] + d * n[0], p[1] + d * n[1]])), 'bold'); }).join('') : path(line([a, b]), 'web');
      }).join('') + spots.map(([u, v], k) => `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="9.5" fill="#fff"/>` + text(u, v + 5.5, k + 1, 'middle')).join('')
        + text(x, y - R - 24, chosen.length > 1 ? 'all ten pairs' : bold('t') + sub(chosen[0] + 1), 'middle', chosen.length > 1 ? 't' : '');
    };
    const signs = ['+', '+', '='].map((sign, i) => { const [a, b] = [at(i), at(i + 1)]; return wide || a[1] === b[1] ? text((a[0] + b[0]) / 2, a[1] + 6, sign, 'middle', 'big') : text(b[0] - step / 2 + 8, b[1] + 6, sign, 'middle', 'big'); }).join('');
    return [at(3)[1] + R + 16, [[0], [1], [2], [0, 1, 2]].map((chosen, i) => graph(i, chosen)).join('') + signs];
  });
})();
