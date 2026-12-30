'use strict';

/* The figures of the reconfigurable ULAs page. Lengths are in wavelengths. */

(() => {
  const { TAU, DEG, show, percent, clamp, range, random, quantity, number, line, path, dots, text, settle, trace, math, sub, span, plot, drawing, grip } = Book;
  const LAMBDA = '\u{1D706}', power = db => 10 ** (db / 10), decibels = v => `${v < 0 ? '−' : ''}${Math.abs(v)} dB`;
  // The rate of r streams that share the gain n² and the power evenly, and the best over r: the ceiling.
  const shared = (n, r, snr) => r * Math.log2(1 + n * n * snr / (r * r)), streams = (n, snr) => range(n).reduce((best, i) => shared(n, i + 1, snr) > shared(n, best, snr) ? i + 1 : best, 1);
  const ceiling = (n, snr) => shared(n, streams(n, snr), snr), decades = range(41).map(i => i / 2 - 10);
  // A plot of rates from -10 to 10 dB, up to the ceiling of n antennas at each end.
  const rates = (box, n) => {
    const top = ceiling(n, 10), tick = { 2: 2, 4: 4, 8: 10, 16: 20 }[n], o = plot({ ...box, from: -10, to: 10, ticks: [-10, -5, 0, 5, 10], top, rows: range(Math.floor(top / tick) + 1).map(i => i * tick) });
    const names = text(box.x0 + 8, box.y1 - 8, 'rate in bit/s/Hz', 'start', 't') + text(box.x1, box.y0 + 44, 'SNR in dB', 'end', 't');
    return { ...o, axes: o.axes + names, curve: rate => line(decades.map((db, i) => [o.X(db), o.Y(rate(db, i))])) };
  };

  /* ---------- 2.1 the diagonal paths are longer ---------- */

  // A link four wavelengths long, drawn to scale.
  const RANGE = 4, spacing = quantity(1.4, { min: .7, max: 1.8, step: .01 }), extra = d => Math.hypot(RANGE, d) - RANGE, deck = {};
  const paths = drawing('fig-paths', 'Two transmit and two receive antennas, the four paths between them, and the wavefronts of one transmit antenna', w => {
    const D = Math.min(420, w - 92), unit = D / RANGE, x0 = (w - D) / 2 + 10, x1 = x0 + D, y0 = 50, y1 = y0 + unit * spacing.value, slope = Math.atan(spacing.value / RANGE);
    const front = (k, a) => [x0 + k * unit * Math.cos(a), y0 + k * unit * Math.sin(a)], last = front(RANGE, slope);
    Object.assign(deck, { y0, unit });
    lower.at(x1, y1);
    return [y0 + unit * spacing.max + 40, range(RANGE).map(k => path(line(range(25).map(i => { const r = (k + 1) * unit; return front(k + 1, Math.asin(clamp((i * (y1 - y0 + 26) / 24 - 14) / r, -1, .5))); })), 'thin')).join('')
      + path(line([[x0, y0], [x0, y1]]) + line([[x1, y0], [x1, y1]]), 'thin') + path(line([[x0, y0], [x1, y0]]) + line([[x0, y1], [x1, y1]]))
      + path(line([[x0, y0], last]) + line([[x0, y1], [x1, y0]]), 'dash') + path(line([last, [x1, y1]]), 'thick')
      + dots([[x0, y0], [x0, y1], [x1, y0]], 4.4) + span([x0 - 20, y0], [x0 - 20, y1]) + text(x0 - 29, (y0 + y1) / 2 + 5, 'd', 'end') + text(x0 + unit * 1.5, y0 - 9, 'D', 'middle')
      + text(x0, y0 - 26, 'transmitter', 'middle', 't') + text(x1, y0 - 26, 'receiver', 'middle', 't')
      + text(x1 + 6, y1 + 33, `${math(extra(spacing.value).toFixed(2))} wavelengths longer`, 'end', 't halo')];
  });
  const lower = grip(paths.svg, {
    label: 'Spacing of the antennas', value: () => [spacing.value, `${spacing.value.toFixed(2)} wavelengths`],
    keys: (dx, dy) => spacing.set(spacing.value + .05 * (dx - dy)), move: (x, y) => spacing.set((y - deck.y0) / deck.unit)
  });
  spacing.watch(d => { show('extra', extra(d).toFixed(2)); paths.redraw(); });

  /* ---------- 2.2 the gains of any arrangement ---------- */

  // Two transmit antennas, then two receive antennas, each up and across its plane.
  const seats = [[1.7, -.9], [-1.1, 1.2], [1.6, 1.1], [-1.4, -1.2]], HALF = 3.2, FAR = 12, screens = {};
  const reach = (i, j) => Math.hypot(seats[2 + i][0] - seats[j][0], seats[2 + i][1] - seats[j][1], FAR);
  const uneven = () => 2 * Math.abs(Math.cos(Math.PI * (reach(0, 1) - reach(0, 0) - reach(1, 1) + reach(1, 0))));
  const names = [['T', 1], ['T', 2], ['R', 1], ['R', 2]].map(([letter, i]) => letter + sub(i));
  const entries = drawing('fig-entries', 'Two transmit and two receive antennas on two planes, the four channel entries as clocks, and the two gains', w => {
    const wide = w > 520, ox = wide ? 62 : w / 2 - 78, oy = 88, P = ([x, y], z) => [ox + 13 * z + 11 * y, oy - 15 * x + 4.5 * y], at = seats.map((s, i) => P(s, i < 2 ? 0 : FAR));
    Object.assign(screens, { ox, oy });
    // The clocks: receive antenna i, transmit antenna j. The names of the antennas keep clear of theirs.
    const cx = wide ? 316 : 52, cy = wide ? 62 : 252, step = 62, r = 24, ends = [['transmitter', P([0, 0], 0)[0]], ['receiver', P([0, 0], FAR)[0]]];
    const links = [[0, 2], [0, 3], [1, 2], [1, 3]], taken = [...at.map(p => [...p, 13, 13]), ...ends.map(([name, x]) => [x, oy + 91, 8 * name.length, 14]), ...[0, 1].map(i => [cx - r - 18, cy + i * step, 18, 13]), ...links.flatMap(([a, b]) => trace(at[a], at[b]))];
    const label = ([x, y], i) => { const p = settle(range(16).map(k => [x + 19 * Math.cos(k * TAU / 16 + (i < 2 ? Math.PI : 0)), y - 17 * Math.sin(k * TAU / 16)]), [17, 12], taken, 4); return text(p[0], p[1] + 5, names[i], 'middle', 'halo'); };
    const planes = [0, FAR].map(z => path(line([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => P(p.map(v => HALF * v), z))) + 'Z', 'thin')).join('');
    at.forEach((p, i) => knobs[i].at(...p, i ? undefined : [0, 0]));
    const clocks = range(4).map(n => {
      const i = n >> 1, j = n & 1, x = cx + j * step, y = cy + i * step, a = -TAU * reach(i, j);
      return `<circle class="thin" cx="${x}" cy="${y}" r="${r}"/>` + path(line([[x, y], [x + 20 * Math.cos(a), y - 20 * Math.sin(a)]]), 'bold');
    }).join('') + range(2).map(j => text(cx + j * step, cy - r - 10, names[j], 'middle') + text(cx - r - 9, cy + j * step + 5, names[2 + j], 'end')).join('');
    const box = { x0: wide ? 452 : w - 164, x1: wide ? 596 : w - 54, y0: wide ? 142 : 330, from: 0, to: 4, top: 2, ticks: [0, 2, 4], rows: [0, 2] }, { X, Y, axes } = plot({ ...box, y1: box.y0 - (box.x1 - box.x0) / 2 });
    const m = uneven();
    return [wide ? 206 : 400, planes + links.map(([a, b]) => path(line([at[a], at[b]]), 'web')).join('') + at.map(label).join('')
      + ends.map(([name, x]) => text(x, oy + 96, name, 'middle', 't')).join('') + clocks
      + axes + path(line([[X(2), Y(2)], [X(4), Y(0)]])) + dots([[X(2 + m), Y(2 - m)]], 5) + text(X(2) + 4, Y(2) - 9, '2 + 2', 'middle') + text(X(4) + 10, Y(0) + 5, '4 + 0', 'start')
      + text(X(4), Y(0) + 42, LAMBDA + sub(1), 'middle') + text(X(0) - 4, Y(2) - 16, LAMBDA + sub(2), 'middle')];
  });
  const place = (i, x, y) => {
    seats[i] = [clamp(x, -HALF, HALF), clamp(y, -HALF, HALF)];
    const m = uneven();
    show('gain-1', (2 + m).toFixed(2));
    show('gain-2', (2 - m).toFixed(2));
    entries.redraw();
  };
  const knobs = seats.map((_, i) => grip(entries.svg, {
    label: `${i < 2 ? 'Transmit' : 'Receive'} antenna ${i % 2 + 1}`, value: () => [seats[i][0].toFixed(1), `${seats[i][0].toFixed(1)} up, ${seats[i][1].toFixed(1)} across`],
    keys: (dx, dy) => place(i, seats[i][0] + .1 * dy, seats[i][1] + .1 * dx),
    move(px, py) { const y = (px - screens.ox - (i < 2 ? 0 : 13 * FAR)) / 11; place(i, (screens.oy + 4.5 * y - py) / 15, y); }
  }));
  place(0, ...seats[0]);

  /* ---------- 2.3 one stream or two ---------- */

  const snr = quantity(0, { min: -10, max: 10, step: .5 }), pair = {}, rate = r => shared(2, r, power(snr.value)).toFixed(2);
  number('snr', snr, { label: 'SNR', px: 7, stops: [-10, -5, 0, 3, 5, 10], text: decibels });
  const duel = drawing('fig-rate', 'An endfire link with one stream and a parallel link with two, and their rates against the SNR', w => {
    const wide = w > 520, o = rates({ x0: wide ? 296 : 34, x1: w - 14, y0: wide ? 196 : 308, y1: wide ? 26 : 148 }, 2), { X, Y } = o, x = X(snr.value);
    const link = (x, y, far, name, n) => path(line([[x, y], [x + 168 - 40 * !wide, y]]), 'dash') + path(line([[x, y - 16], [x, y + 16]]) + line(far), 'thin') + dots([[x, y - 16], [x, y + 16], ...far], 4.4)
      + text(x + 84 - 20 * !wide, y + 42, name, 'middle', 't') + text(x + 84 - 20 * !wide, y + 63, `${math(rate(n))} bit/s/Hz`, 'middle', 't');
    const [a, b] = wide ? [[30, 32], [30, 142]] : [[24, 32], [w / 2 + 22, 32]], long = wide ? 168 : 128;
    Object.assign(pair, { zero: X(0), unit: X(1) - X(0) });
    dial.at(x, Y(0));
    return [(wide ? 196 : 308) + 50, link(...a, [[a[0] + long - 32, a[1]], [a[0] + long, a[1]]], 'endfire, one stream', 1) + link(...b, [[b[0] + long, b[1] - 16], [b[0] + long, b[1] + 16]], 'parallel, two streams', 2)
      + o.axes + path(o.curve(db => shared(2, 1, power(db)))) + path(o.curve(db => shared(2, 2, power(db))), 'bold') + path(line([[x, Y(0)], [x, Y(ceiling(2, power(snr.value)))]]), 'dash')
      + dots([1, 2].map(r => [x, Y(shared(2, r, power(snr.value)))]), 3.4) + text(X(6.4), Y(shared(2, 2, power(6.4))) - 10, 'two streams', 'end', 't') + text(X(7.2), Y(shared(2, 1, power(7.2))) + 38, 'one stream', 'middle', 't')];
  });
  const dial = grip(duel.svg, { label: 'SNR', value: () => [snr.value, decibels(snr.value)], keys: (dx, dy) => snr.set(snr.value + .5 * (dx + dy)), move: x => snr.set((x - pair.zero) / pair.unit) });
  snr.watch(() => { show('one', rate(1)); show('two', rate(2)); duel.redraw(); });

  /* ---------- 2.3 the rate at low SNR as an area ---------- */

  // Three streams share the power (across) and the gain (up). The two corners between them can be moved.
  const cuts = [[.25, .5], [.7, .7]], first = {};
  const filled = corners => corners.slice(1).reduce((sum, [x, y], i) => sum + (x - corners[i][0]) * (y - corners[i][1]), 0);
  const areas = drawing('fig-areas', 'Three boxes as wide as the total power and as high as the total gain, filled by three unequal streams, two equal ones, and a single one', w => {
    const wide = w > 520, side = wide ? 138 : 80, tall = wide ? 128 : 96, x0 = wide ? 72 : 60, gap = wide ? 58 : (w - 304) / 2, y0 = 34 + tall;
    Object.assign(first, { x0, y0, side, tall });
    cuts.forEach(([x, y], i) => knots[i].at(x0 + side * x, y0 - tall * y, range(2).map(c => (cuts[i][c] - cuts[1 - i][c]) * [side, -tall][c])));
    const box = (n, corners, name, share) => {
      const x = x0 + n * (side + gap), all = [[0, 0], ...corners, [1, 1]];
      return all.slice(1).map(([a, b], i) => { const [c, d] = all[i]; return `<rect fill="var(--shade)" x="${(x + side * c).toFixed(1)}" y="${(y0 - tall * b).toFixed(1)}" width="${(side * (a - c)).toFixed(1)}" height="${(tall * (b - d)).toFixed(1)}"/>`; }).join('')
        + `<rect x="${x}" y="${y0 - tall}" width="${side}" height="${tall}"/>` + text(x + side / 2, y0 - tall - 13, name, 'middle', 't') + text(x + side / 2, y0 + 56, share, 'middle', 't');
    };
    return [y0 + 70, box(0, cuts, 'any split', `${math(percent(filled([[0, 0], ...cuts, [1, 1]])))} filled`) + box(1, [[.5, .5]], 'parallel', `${math('50%')} filled`) + box(2, [], 'endfire', `${math('100%')} filled`)
      + span([x0, y0 + 13], [x0 + side, y0 + 13]) + text(x0 + side / 2, y0 + 33, 'P', 'middle') + span([x0 - 13, y0], [x0 - 13, y0 - tall]) + text(x0 - 22, y0 - tall / 2 + 4, 'N' + sub('t', 'N') + sub('r'), 'end')];
  });
  const knots = cuts.map((_, i) => {
    const set = (x, y) => { cuts[i] = i ? [clamp(x, cuts[0][0], 1), clamp(y, cuts[0][1], 1)] : [clamp(x, 0, cuts[1][0]), clamp(y, 0, cuts[1][1])]; areas.redraw(); };
    return grip(areas.svg, {
      label: i ? 'Corner between the second and the third stream' : 'Corner between the first and the second stream', value: () => [Math.round(100 * cuts[i][0]), `${percent(cuts[i][0])} of the power, ${percent(cuts[i][1])} of the gain`],
      keys: (dx, dy) => set(cuts[i][0] + .02 * dx, cuts[i][1] + .02 * dy), move: (x, y) => set((x - first.x0) / first.side, (first.y0 - y) / first.tall)
    });
  });

  /* ---------- 2.4 random splits stay below the ceiling ---------- */

  // A random split: a number of streams, and for each a share of the gain and of the power.
  const COUNT = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], seeds = { 2: 24, 4: 59 }, drawn = {}; // typical draws: ten splits of four antennas come within 10% of the ceiling
  function splits(n) {
    const draw = random(seeds[n]);
    // Shares that add up to one, neither all alike nor concentrated on a few: a Dirichlet distribution with parameter 2.
    const shares = r => { const g = range(r).map(() => -Math.log(draw() || 1e-9) - Math.log(draw() || 1e-9)), sum = g.reduce((a, b) => a + b); return g.map(x => x / sum); };
    return drawn[n] = drawn[n] || range(1000).map(() => {
      const r = 1 + Math.floor(draw() * n), gains = shares(r), powers = shares(r);
      return decades.map(db => gains.reduce((sum, g, i) => sum + Math.log2(1 + n * n * g * powers[i] * power(db)), 0));
    });
  }
  const many = quantity(3, { min: 0, max: 9 }), ends = quantity(1, { min: 0, max: 1 });
  number('ends', ends, { label: 'Antennas at each end', text: v => String([2, 4][v]) });
  number('splits', many, { label: 'Number of random splits', text: v => String(COUNT[v]), stops: [0, 3, 6, 9] });
  const top = drawing('fig-ceiling', 'The rates of random splits of the gain and the power, their envelope, and the ceiling', w => {
    const n = [2, 4][ends.value], o = rates({ x0: 34, x1: w - 14, y0: 262, y1: 30 }, n), some = splits(n).slice(0, COUNT[many.value]), envelope = decades.map((_, i) => Math.max(...some.map(rate => rate[i])));
    show('short', percent(1 - Math.min(...envelope.map((rate, i) => rate / ceiling(n, power(decades[i]))))));
    // Where the ceiling gains a stream, and the number of streams between.
    const best = decades.map(db => streams(n, power(db))), runs = range(n).map(i => decades.filter((_, k) => best[k] === i + 1)).map((dbs, i) => [i + 1, dbs[0], dbs[dbs.length - 1]]).filter(run => run[1] !== undefined);
    return [312, o.axes + `<g stroke-opacity="${clamp(3 / Math.sqrt(some.length), .1, .6)}">${path(some.map(rate => o.curve((_, i) => rate[i])).join(''), 'thin')}</g>` + path(o.curve((_, i) => envelope[i]), 'bold') + path(o.curve(db => ceiling(n, power(db))), 'dash')
      + runs.map(([r, a, b]) => { const mid = Math.max((a + b) / 2, -10 + 96 / (o.X(1) - o.X(0))), x = o.X(mid), y = o.Y(ceiling(n, power(mid))); return (a > -10 ? dots([[o.X(a), o.Y(ceiling(n, power(a)))]], 2.6) : '') + (b - a > 2 ? text(x - 8, y - 12, `${math(r)} ${r > 1 ? 'streams' : 'stream'}`, 'end', 't halo') : ''); }).join('')];
  });
  many.watch(() => top.redraw());
  ends.watch(() => top.redraw());

  /* ---------- 2.5 the receiver turns ---------- */

  // The eigenvalues of a symmetric matrix, by Jacobi's rotations.
  function eigenvalues(a) {
    for (const _ of range(9)) for (const p of a.keys()) for (const q of a.keys()) {
      if (q <= p || Math.abs(a[p][q]) < 1e-13) continue;
      const v = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = (v < 0 ? -1 : 1) / (Math.abs(v) + Math.hypot(v, 1)), c = 1 / Math.hypot(t, 1), s = t * c, [A, B] = [a[p], a[q]];
      a[p] = A.map((x, k) => c * x - s * B[k]);
      a[q] = A.map((x, k) => s * x + c * B[k]);
      for (const row of a) [row[p], row[q]] = [c * row[p] - s * row[q], s * row[p] + c * row[q]];
    }
    return a.map((row, i) => row[i]);
  }
  // The gains of two arrays at the Rayleigh spacing, the receiver turned by an angle, and the rate with the power poured in.
  const gains = (n, angle) => {
    const entry = lag => { const a = Math.PI * Math.cos(angle * DEG) * lag / n; return Math.abs(Math.sin(a)) < 1e-12 ? n : Math.sin(n * a) / Math.sin(a); };
    return eigenvalues(range(n).map(i => range(n).map(j => entry(i - j)))).filter(g => g > 1e-9).sort((a, b) => b - a);
  };
  const capacity = (gains, snr) => {
    let used = 0, water = 0, sum = 0;
    for (const g of gains) { if (used && (snr + sum) / used <= 1 / g) break; sum += 1 / g; used++; water = (snr + sum) / used; }
    return gains.slice(0, used).reduce((rate, g) => rate + Math.log2(water * g), 0);
  };
  const kept = {}, curves = (n, angle) => kept[n + ' ' + angle] = kept[n + ' ' + angle] || (g => decades.map(db => capacity(g, power(db))))(gains(n, angle));
  const angle = quantity(60, { min: 0, max: 90 }), size = quantity(2, { min: 0, max: 2 }), hub = {};
  number('size', size, { label: 'Antennas at each end', text: v => String([4, 8, 16][v]) });
  number('angle', angle, { label: 'Rotation of the receiver', px: 4, stops: [0, 30, 60, 75, 90], text: v => v + '°' });
  const link = drawing('fig-turn', 'Two arrays facing each other, the receiver turned, and the rate against the SNR at this angle, at other angles, and at the ceiling', w => {
    const wide = w > 520, n = [4, 8, 16][size.value], a = angle.value, R = 62, cy = 100, x0 = wide ? 44 : w / 2 - 98, x1 = x0 + 148, r = n > 8 ? 2.4 : 3.4;
    // What stands across the link is seen at a slant.
    const spoke = (deg, r) => [x1 + .52 * r * Math.sin(deg * DEG), cy - r * Math.cos(deg * DEG) - .2 * r * Math.sin(deg * DEG)], along = range(n).map(i => (2 * i / (n - 1) - 1) * R);
    const o = rates({ x0: wide ? 312 : 34, x1: w - 14, y0: wide ? 218 : 442, y1: wide ? 26 : 250 }, n), end = spoke(a, R + 13);
    Object.assign(hub, { x: x1, y: cy });
    tip.at(...end);
    const name = settle([[...spoke(a / 2, R + 20)], [...spoke(a / 2, R + 28)], [x1 - 26, cy - R - 6], [x1 - 34, cy - R]], [24, 12], [[...end, 14, 14], ...range(73).map(i => [...spoke(5 * i, R), 2, 2])], 4);
    return [(wide ? 218 : 442) + 50, path(line([[x0, cy], [x1, cy]]), 'dash') + path(line([[x0, cy - R], [x0, cy + R]])) + dots(along.map(v => [x0, cy + v]), r) + path(line(range(73).map(i => spoke(5 * i, R))) + 'Z', 'thin')
      + path(line([spoke(0, 0), spoke(0, R)]), 'dash') + path(line([spoke(a, -R), end])) + dots(along.map(v => spoke(a, v)), r) + (a > 14 ? path(line(range(19).map(i => spoke(a * i / 18, .5 * R))), 'bold') : '') + (a ? text(name[0], name[1] + 5, a + '°', 'middle') : '')
      + text(x0, 196, 'transmitter', 'middle', 't') + text(x1, 196, 'receiver', 'middle', 't')
      + o.axes + `<g stroke-opacity=".35">${path(range(31).map(i => o.curve((_, k) => curves(n, 3 * i)[k])).join(''), 'web')}</g>` + path(o.curve(db => ceiling(n, power(db))), 'dash') + path(o.curve((_, k) => curves(n, a)[k]), 'bold')
      + text(o.X(5.2), o.Y(ceiling(n, power(5.2))) - 8, 'ceiling', 'end', 't')];
  });
  const turned = (x, y) => { const u = (x - hub.x) / .52, v = hub.y - y - .2 * u; return Math.atan2(u, v) / DEG; };
  const tip = grip(link.svg, { label: 'Rotation of the receiver', value: () => [angle.value, angle.value + '°'], keys: (dx, dy) => angle.set(angle.value + dx - dy), move: (x, y) => { const a = turned(x, y); if (a > -60 && a < 150) angle.set(a); } });
  angle.watch(() => link.redraw());
  size.watch(() => link.redraw());
})();
