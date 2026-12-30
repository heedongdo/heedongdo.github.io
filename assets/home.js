'use strict';

/* The home page: five results, each with a figure. Every number is computed here or in the paper it belongs to. */

(() => {
  const { TAU, DEG, show, percent, clamp, range, random, tween, quantity, number, line, path, dots, text, apart, math, beam, halfDisc, plot, drawing, grip, solve } = Book;

  // The figures are drawn for the full width of the text. Most are pairs, the usual way and the result: side
  // by side, or one above the other on a phone.
  const figure = (id, label, draw) => drawing(id, label, draw, 654);
  function pair(w, height) {
    const wide = w > 520, half = wide ? w / 2 : w;
    return { half, at: [[0, 0], wide ? [half, 0] : [0, height + 12]], height: wide ? height : 2 * height + 12 };
  }
  const shaded = d => `<path class="bold" fill="var(--shade)" d="${d}"/>`;
  const place = ([x, y], inner) => `<g transform="translate(${x.toFixed(1)} ${y})">${inner}</g>`;

  /* ---------- 1. movable antennas ---------- */

  // Eight antennas and three users, given by the sines of their directions. Lengths in wavelengths.
  const users = [-45, 25, 34].map(a => Math.sin(a * DEG)), pairs = [[0, 1], [0, 2], [1, 2]];
  const even = range(8).map(i => (i - 3.5) / 2);
  // The share of a user's power that the beam catches when the user is v off the beam, in sines.
  const caught = (xs, v) => {
    const sum = f => xs.reduce((total, x) => total + f(TAU * v * x), 0) / xs.length;
    return sum(Math.cos) ** 2 + sum(Math.sin) ** 2;
  };
  // One displacement per pair of users, an odd number of half cycles long, cancels that pair. The eight
  // subset sums of the three displacements place the antennas. This is the shortest such array with its
  // antennas at least half a wavelength apart.
  function arrange() {
    const steps = pairs.map(([a, b]) => 1 / (2 * (users[b] - users[a]))), odd = range(8).map(i => 2 * i + 1);
    let best = { length: Infinity };
    for (const a of odd) for (const b of odd) for (const c of odd) {
      const moves = [a * steps[0], b * steps[1], c * steps[2]], length = moves[0] + moves[1] + moves[2];
      if (length >= best.length) continue;
      const xs = moves.reduce((xs, d) => xs.flatMap(x => [x - d / 2, x + d / 2]), [0]).sort((x, y) => x - y);
      if (xs.every((x, i) => !i || x - xs[i - 1] >= .4999)) best = { length, xs };
    }
    return best.xs;
  }
  // The antennas follow the users at once, or take a moment where they have far to go.
  let target = arrange(), from = target, way = 1, stop = () => {}, served = 2;
  const moved = () => target.map((x, i) => from[i] + (x - from[i]) * way);
  function follow() {
    const next = arrange(), far = next.some((x, i) => Math.abs(x - target[i]) > .3), now = moved();
    target = next;
    if (far) { stop(); from = now; way = 0; stop = tween(320, t => { way = t; antennas.redraw(); }); }
    show('caught', percent(Math.max(...range(3).filter(k => k !== served).map(k => caught(even, users[k] - users[served])))));
    antennas.redraw();
  }

  const disc = {};
  const antennas = figure('fig-antennas', 'The beam of eight antennas for one of three users. Evenly spaced antennas also catch the user next to it; moved antennas do not', w => {
    const { half, at, height } = pair(w, 214), R = 110, cx = half / 2, cy = 54 + R, now = moved();
    const unit = Math.min(24, (half - 24) / (now[7] - now[0]));
    const angles = users.map(v => Math.asin(v)), spot = (a, r) => [cx + r * Math.sin(a), cy - r * Math.cos(a)], seats = angles.map(a => spot(a, R + 14));
    // Every user has a label with the share the beam catches, 40 by 26 pixels, just clear of the circles.
    // Labels that would touch move apart.
    const places = [...angles];
    for (let n = 0; n < 20; n++) for (const i of [0, 1]) {
      const push = Math.max(0, .32 - places[i + 1] + places[i]) / 2;
      places[i] -= push;
      places[i + 1] += push;
    }
    const clear = spot => seats.every(seat => apart([...spot, 40, 26], seat) > 10);
    const labels = xs => places.map((a, k) => {
      const [x, y] = range(40).map(i => spot(a, R + 30 + i)).find(clear);
      return text(x, y - 4.5, 'user', 'middle', 't') + text(x, y + 12.5, percent(caught(xs, users[k] - users[served])), 'middle');
    }).join('');
    const scene = (xs, name) => halfDisc(cx, cy, R) + shaded(beam(cx, cy, R, a => caught(xs, Math.sin(a) - users[served])))
      + angles.map(a => path(line([[cx, cy], spot(a, R + 8)]), 'dash')).join('') + labels(xs) + dots(xs.map(x => [cx + unit * x, cy + 12]), 3.4)
      + text(cx, cy + 42, name, 'middle', 't');
    Object.assign(disc, { x: at[1][0] + cx, y: at[1][1] + cy });
    grips.forEach((g, k) => {
      const [x, y] = seats[k], others = seats.filter((_, j) => j !== k).map(p => [x - p[0], y - p[1]]);
      g.at(at[1][0] + x, at[1][1] + y, others.reduce((a, b) => Math.hypot(...b) < Math.hypot(...a) ? b : a));
      g.mark(k === served);
    });
    return [height, place(at[0], scene(even, 'evenly spaced') + range(3).map(k => dots([seats[k]], 6, k === served ? 'f' : 'o')).join('') + text(cx + unit * even[7] + 12, cy + 17, 'antennas', 'start', 't'))
      + place(at[1], scene(now, 'moved'))];
  });
  const aim = (k, v) => { users[k] = clamp(v, k ? users[k - 1] + .1 : -.9, k < 2 ? users[k + 1] - .1 : .9); follow(); };
  const grips = range(3).map(k => grip(antennas.svg, {
    label: 'User ' + (k + 1), take: () => { served = k; follow(); },
    value: () => { const a = Math.round(Math.asin(users[k]) / DEG); return [a, a + '°']; },
    keys: dx => aim(k, Math.sin(Math.asin(users[k]) + dx * DEG)),
    move: (x, y) => aim(k, Math.sin(Math.atan2(x - disc.x, Math.max(1, disc.y - y))))
  }));
  follow();

  // The fewest antennas for 2 to 8 users in three dimensions.
  const fewest = [2, 4, 4, 8, 16, 64, 256], crowd = quantity(5, { min: 2, max: 8 });
  number('users', crowd, { label: 'Number of users' });
  crowd.watch(k => show('fewest', fewest[k - 2]));

  /* ---------- 2. arrays that turn ---------- */

  // Two arrays of eight antennas at the Rayleigh spacing. For each SNR from -10 to 6 dB, the rotation with
  // the highest capacity and the number of streams that get power there.
  const best = [[90, 1], [90, 1], [80, 2], [80, 2], [79, 2], [79, 2], [72, 3], [72, 3], [72, 3], [64, 4], [64, 4], [55, 5], [55, 5], [45, 6], [31, 7], [0, 8], [0, 8]];
  const snr = quantity(0, { min: -10, max: 6 }), decibels = v => `${v < 0 ? '−' : ''}${Math.abs(v)} dB`;
  number('snr', snr, { label: 'SNR', px: 11, stops: [-10, -5, 0, 5], text: decibels });
  let turn = 64, halt = () => {};
  const axis = {};
  const arrays = figure('fig-arrays', 'Two arrays of eight antennas facing each other, the receiver turned, and the best angle against the SNR', w => {
    const { half, at, height } = pair(w, 196), R = 62, cy = 92, x0 = half / 2 - 98, x1 = half / 2 + 74;
    // What stands across the link is seen at a slant.
    const spoke = (deg, r) => [x1 + .52 * r * Math.sin(deg * DEG), cy - r * Math.cos(deg * DEG) - .2 * r * Math.sin(deg * DEG)];
    const eight = range(8).map(i => (i - 3.5) / 3.5 * R);
    const ends = [spoke(turn, -R), spoke(turn, R)], [ax, ay] = spoke(turn / 2, R + 9);
    const link = path(line([[x0, cy], [x1, cy]]), 'dash') + path(line([[x0, cy - R], [x0, cy + R]])) + dots(eight.map(r => [x0, cy + r]), 3.4)
      + path(line(range(73).map(i => spoke(5 * i, R))) + 'Z', 'thin') + path(line([spoke(0, 0), spoke(0, R)]), 'dash')
      + path(line(ends)) + dots(eight.map(r => spoke(turn, r)), 3.4)
      + (turn > 5 ? path(line(range(19).map(i => spoke(turn * i / 18, R))), 'bold') + text(ax + 3, ay + 3, Math.round(turn) + '°') : '')
      + text(x0, 184, 'transmitter', 'middle', 't') + text(x1, 184, 'receiver', 'middle', 't');
    const o = { x0: 62, x1: half - 14, y0: 154, y1: 30, from: -10.7, to: 6.7, ticks: [-10, -5, 0, 5], rows: ['0°', '90°'] }, { X, Y, axes } = plot(o);
    const steps = line(best.flatMap(([a], i) => [[X(i - 10.5), Y(a / 90)], [X(i - 9.5), Y(a / 90)]]));
    Object.assign(axis, { x: at[1][0] + X(0), unit: X(1) - X(0) });
    knob.at(at[1][0] + X(snr.value), at[1][1] + Y(best[snr.value + 10][0] / 90));
    return [height, place(at[0], link) + place(at[1], axes + path(steps) + text(o.x0 + 8, 18, 'best angle', 'start', 't')
      + text(X(-8.5) + 7, Y(1) + 5, 'crossed', 'start', 't') + text(X(4) - 2, Y(0) - 8, 'parallel', 'end', 't') + text(o.x1, o.y0 + 42, 'SNR in dB', 'end', 't'))];
  });
  const knob = grip(arrays.svg, { label: 'SNR', value: () => [snr.value, decibels(snr.value)], keys: (dx, dy) => snr.set(snr.value + dx + dy), move: x => snr.set((x - axis.x) / axis.unit) });
  snr.watch(v => {
    const [deg, streams] = best[v + 10], start = turn;
    show('angle', deg + '°');
    show('streams', streams);
    show('plural', streams > 1 ? 'streams' : 'stream');
    halt();
    halt = tween(220, t => { turn = start + (deg - start) * t; arrays.redraw(); });
  });

  /* ---------- 3. phase shifters ---------- */

  // One channel of eight antennas. A setting gives each antenna one of q phases; its signal is the sum.
  const taps = (() => {
    const draw = random(358);
    return range(8).map(() => { const a = Math.sqrt(-2 * Math.log(draw() + 1e-12)), p = TAU * draw(); return [a, p]; });
  })();
  const ideal = taps.reduce((sum, [a]) => sum + a, 0);
  // Every corner is the setting that reaches farthest in some direction: each antenna picks its best phase for it.
  function corners(q) {
    const turns = taps.flatMap(([, p]) => range(q).map(k => (p + (k + .5) * TAU / q) % TAU)).sort((x, y) => x - y);
    return turns.map((t, i) => {
      const phi = (t + (turns[i + 1] ?? turns[0] + TAU)) / 2;
      return taps.reduce(([x, y], [a, p]) => { const r = p + Math.round((phi - p) * q / TAU) * TAU / q; return [x + a * Math.cos(r), y + a * Math.sin(r)]; }, [0, 0]);
    });
  }
  // All settings, for few phases. With more there are too many to tell apart.
  const settings = q => taps.reduce((sums, [a, p]) => sums.flatMap(([x, y]) => range(q).map(k => [x + a * Math.cos(p + k * TAU / q), y + a * Math.sin(p + k * TAU / q)])), [[0, 0]]);
  const counts = [2, 3, 4, 6, 8], phases = quantity(0, { min: 0, max: 4 });
  number('phases', phases, { label: 'Phases per antenna', text: i => String(counts[i]) });
  const dial = {};
  const cloud = figure('fig-settings', 'The phases of one antenna, and the signals of all settings of eight antennas inside their polygon', w => {
    const q = counts[phases.value], wide = w >= 480, r = wide ? 40 : 32, R = wide ? 86 : (w - 186) / 2, cy = R + 8;
    const gap = wide ? 96 : 36, x0 = wide ? (w - 2 * R - gap) / 2 - 20 : 44 + r, x1 = x0 + r + gap + R;
    const outer = corners(q), far = outer.reduce((p, c) => Math.hypot(...c) > Math.hypot(...p) ? c : p), tilt = Math.atan2(far[1], far[0]) - .32;
    const to = ([x, y]) => [x1 + R / ideal * (x * Math.cos(tilt) + y * Math.sin(tilt)), cy + R / ideal * (x * Math.sin(tilt) - y * Math.cos(tilt))];
    const shape = line(outer.map(to)) + 'Z', top = to(far), rim = [x1 + R * Math.cos(.32), cy - R * Math.sin(.32)];
    const phase = (k, out = 0) => [x0 + (r + out) * Math.cos(k * TAU / q), cy - (r + out) * Math.sin(k * TAU / q)];
    const angles = range(q).map(k => { // clear of the circle by the same distance all around
      const label = 360 * k / q + '°', [x, y] = phase(k, 11 + 4.2 * label.length * Math.abs(Math.cos(k * TAU / q)) + 6 * Math.abs(Math.sin(k * TAU / q)));
      return text(x, y + 5, label, 'middle');
    }).join('');
    Object.assign(dial, { x: x0, y: cy });
    hand.at(...phase(1));
    const speck = q < 4 ? `<path stroke-width="${q < 3 ? 2.6 : 1}" d="${settings(q).map(p => 'M' + to(p).map(v => v.toFixed(1)).join(' ') + 'h0').join('')}"/>` : '';
    return [2 * R + 46, `<circle class="dash" cx="${x0}" cy="${cy}" r="${r}"/>` + dots(range(q).filter(k => k !== 1).map(k => phase(k)), 3.4) + angles + text(x0, 2 * R + 40, 'one antenna', 'middle', 't')
      + `<circle class="dash" cx="${x1}" cy="${cy}" r="${R}"/>` + `<path fill="${q < 4 ? 'none' : 'var(--shade)'}" d="${shape}"/>` + speck
      + dots([top], 4) + path(line([top, [rim[0] + 14 * Math.cos(.32), rim[1] - 14 * Math.sin(.32)]]), 'thin') + text(rim[0] + 18, rim[1] - 1, 'best', 'start', 't') + text(x1 + R * Math.cos(.5) + 9, cy + R * Math.sin(.5) + 5, 'ideal', 'start', 't')
      + path(`M${x1 - 4} ${cy}h8m-4 -4v8`) + text(x1, 2 * R + 40, 'eight antennas', 'middle', 't')];
  });
  const hand = grip(cloud.svg, {
    label: 'Phases per antenna', value: () => [counts[phases.value], counts[phases.value] + ' phases'], keys: (dx, dy) => phases.set(phases.value + dx + dy),
    move(x, y) {
      const a = Math.abs(Math.atan2(dial.y - y, x - dial.x)), near = counts.map(q => Math.abs(TAU / q - a));
      phases.set(near.indexOf(Math.min(...near)));
    }
  });
  phases.watch(i => {
    const q = counts[i];
    show('settings', (q ** 8).toLocaleString('en-US'));
    show('corners', 8 * q);
    show('loss', (20 * Math.log10(Math.PI / (q * Math.sin(Math.PI / q)))).toFixed(2));
    cloud.redraw();
  });

  /* ---------- 4. beam squint ---------- */

  // Sixteen antennas in a row, half a wavelength apart at 160 GHz, the highest frequency here. The band is
  // centered at 140 GHz. Set for frequency f and direction u, the sine of an angle, the phase shifters give two
  // neighbors phases that differ by pi f u / 160. The response to another frequency and direction depends only
  // on how far f u moves.
  const CARRIER = 140, TOP = 160;
  const response = x => { const s = Math.sin(Math.PI * x / TOP / 2); return Math.abs(s) < 1e-9 ? 1 : Math.sin(8 * Math.PI * x / TOP) / (16 * s); };
  const band = quantity(36, { min: 4, max: 40, step: 4 }), toward = quantity(40, { min: -60, max: 60 });
  number('band', band, { label: 'Bandwidth', text: v => v + ' GHz', px: 12, stops: [4, 12, 20, 28, 36] });
  number('toward', toward, { label: 'Direction of the receiver', text: v => String(v).replace('-', '−') + '°', px: 4, stops: [-60, -40, -20, 0, 20, 40, 60] });
  // The symbols on the array, W L sin(theta) / c, and the RF chains that keep about 99% of the full gain.
  const alpha = () => band.value / TOP * 8 * Math.abs(Math.sin(toward.value * DEG)), chains = () => Math.ceil(alpha() - 1e-9) + 1;
  // The beam at frequency f with n RF chains. The phase shifters of each chain are right for the middle of its
  // own slice of the band. At f, the digital stage takes from every chain what makes the gain at the receiver
  // largest: the least-squares fit to the channel.
  function pattern(n, f) {
    const u0 = Math.sin(toward.value * DEG), set = range(n).map(k => CARRIER + band.value / 2 * (2 * k - n + 1) / n);
    const rows = set.map(p => [...set, f].map(q => response((p - q) * u0)));
    const take = solve(rows).map(([t]) => t), power = take.reduce((sum, t, i) => sum + t * rows[i][n], 0);
    return a => take.reduce((sum, t, i) => sum + t * response(f * Math.sin(a) - set[i] * u0), 0) ** 2 / power;
  }
  // The array: n RF chains, one a row, and a phase shifter from every one of them to every antenna.
  function network(x0, x1, y, n) {
    const xs = range(16).map(i => x0 + 40 + i * (x1 - x0 - 46) / 15), way = k => (k - (n - 1) / 2) * (n > 2 ? 5.6 : 9), bus = k => y + 42 + 16 * k, join = y + 19;
    let wires = '', signs = '', shifters = '', arrows = '';
    for (const x of xs) {
      signs += `M${x} ${y + 11}l-4.6 -8h9.2z`;
      wires += `M${x} ${y + 11}V${n > 1 ? join - 3.4 : join}`;
      if (n > 1) signs += `M${x - 3.4} ${join}a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0h6.8M${x} ${join - 3.4}v6.8`;
      for (let k = 0; k < n; k++) {
        const u = x + way(k), v = bus(k) - 9;
        wires += (way(k) ? `M${x + 3.4 * Math.sign(way(k))} ${join}H${u}V${v - 3.6}` : `M${x} ${join + (n > 1 ? 3.4 : 0)}V${v - 3.6}`) + `M${u} ${v + 3.6}V${bus(k)}`;
        shifters += `M${u - 3.6} ${v}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0`;
        arrows += `M${u - 4.6} ${v + 4.6}l9.2 -9.2m-3.4 .3l3.4 -.3l-.3 3.4`;
      }
    }
    for (let k = 0; k < n; k++) { wires += `M${x0 + 22} ${bus(k)}H${xs[15] + way(k)}`; signs += `M${x0} ${bus(k) - 7}h22v14h-22z`; }
    return { middle: (xs[0] + xs[15]) / 2, inner: path(wires, 'thin') + path(signs) + path(shifters) + path(arrows, 'thin') + range(n).map(k => text(x0 + 11, bus(k) + 4, 'RF', 'middle', 'small')).join('') };
  }
  const fan = {};
  const squint = figure('fig-chains', 'The beams of 16 antennas at both edges of the band. With one RF chain they miss the receiver; with enough RF chains, each connected to every antenna through a phase shifter of its own, they reach it', w => {
    const { half, at, height } = pair(w, 262), R = 100, cy = 34 + R, x0 = 8, x1 = half - 10, way = toward.value < 0 ? -1 : 1, off = Math.abs(toward.value);
    const spare = at[1][0] ? 0 : 32; // on a phone, the height that one RF chain does not need
    const one = network(x0, x1, cy + 4, 1), all = network(x0, x1, cy + 4, chains()), cx = one.middle;
    const spot = (deg, r) => [cx + r * Math.sin(deg * DEG), cy - r * Math.cos(deg * DEG)], receiver = spot(toward.value, R + 14);
    // The receiver's name stands above it near broadside, and beside it farther out where there is room.
    const beside = clamp(receiver[0] + way * 42 * clamp((off - 16) / 8, 0, 1), 30, half - 30), room = Math.abs(beside - receiver[0]);
    const name = [beside, receiver[1] - 17 * clamp((42 - room) / 9, 0, 1), 60, 12], low = CARRIER - band.value / 2, high = CARRIER + band.value / 2;
    // A label starts at its beam and moves along the rim until it is clear of the receiver and its name.
    const label = (deg, step, wide, inner) => {
      for (;; deg += step) {
        const [x, y] = spot(deg, R + 16), box = [clamp(x + wide / 2 * clamp(3 * Math.sin(deg * DEG), -1, 1), wide / 2 + 2, half - wide / 2 - 2), Math.min(y, cy - 30), wide, 12];
        if ((apart(box, name) > 6 && apart(box, receiver) > 11) || Math.abs(deg) > 180) return text(box[0], box[1] + 5, inner + ' GHz', 'middle', 't halo');
      }
    };
    const peak = f => Math.asin(clamp(CARRIER / f * Math.sin(toward.value * DEG), -1, 1)) / DEG;
    const scene = (n, array, caption) => halfDisc(cx, cy, R) + shaded(beam(cx, cy, R, pattern(n, CARRIER))) + array.inner
      + text(name[0], name[1] + 5, 'receiver', 'middle', 't') + text(half / 2, cy + (n > 1 ? 118 : 118 - spare), caption, 'middle', 't');
    edges.forEach((g, i) => g.line(beam(at[0][0] + cx, at[0][1] + cy, R, pattern(1, i ? high : low))));
    goal.at(at[0][0] + receiver[0], at[0][1] + receiver[1], [26 * Math.sin(toward.value * DEG), -26 * Math.cos(toward.value * DEG)]);
    Object.assign(fan, { x: at[0][0] + cx, y: at[0][1] + cy });
    const n = chains(), better = pattern(n, low), best = pattern(n, high);
    return [height - spare, place(at[0], scene(1, one, `one RF chain, ${math(16)} phase shifters`) + text(0, cy - 5, 'antennas', 'start', 't')
      + label(peak(low), way / 4, 62, math(low)) + label(peak(high), -way / 4, 62, math(high)))
      + place([at[1][0], at[1][1] - spare], scene(n, all, `${n > 1 ? math(n) + ' RF chains' : 'one RF chain'}, ${math(16 * n)} phase shifters`) + path(beam(cx, cy, R, better)) + path(beam(cx, cy, R, best))
      + dots([receiver], 6, 'o') + label(toward.value, -way / 4, 118, `${math(low)} to ${math(high)}`))];
  });
  const edges = [1, -1].map(side => grip(squint.svg, {
    label: side > 0 ? 'Beam at the low edge of the band' : 'Beam at the high edge of the band', shape: 'path', value: () => [band.value, band.value + ' GHz'], keys: (dx, dy) => band.set(band.value + 4 * (dx + dy)),
    move(x, y) { const u = Math.sin(Math.atan2(x - fan.x, Math.max(1, fan.y - y))), u0 = Math.sin(toward.value * DEG); if (u * u0 > 0) band.set(2 * side * (CARRIER - CARRIER * u0 / u)); }
  }));
  const goal = grip(squint.svg, {
    label: 'Receiver', value: () => [toward.value, toward.value + '°'], keys: dx => toward.set(toward.value + dx),
    move: (x, y) => toward.set(Math.atan2(x - fan.x, Math.max(1, fan.y - y)) / DEG)
  });
  const recount = () => { show('chains', chains()); show('chained', chains() > 1 ? 'chains' : 'chain'); squint.redraw(); };
  band.watch(recount);
  toward.watch(recount);

  /* ---------- 5. a reflecting surface ---------- */

  // At 300 GHz, with a 20 cm transmitter 4 m from the surface and a 30 cm receiver 6 m from it. As a lens it
  // passes (0.2 m · side / (1 mm · 4 m))² streams; as a mirror, (0.2 m · 0.3 m / (1 mm · 10 m))² = 36.
  const side = quantity(40, { min: 30, max: 60, step: 2 });
  number('side', side, { label: 'Side of the surface', text: v => v + ' cm', px: 8, stops: [30, 40, 50, 60] });
  const wall = {};
  const surface = figure('fig-surface', 'A transmitter reaches a receiver behind an obstacle by way of a surface. As a mirror, the signal of an antenna spreads over the receiver; as a lens, it comes together in one point', w => {
    const { half, at, height } = pair(w, 212), cx = half / 2 - 32, cy = 34, m = 25, cm = 1.15, a = 52 * DEG;
    const h = side.value * cm / 2, d = [Math.sin(a), Math.cos(a)];
    const tx = [cx - 4 * m * d[0], cy + 4 * m * d[1]], rx = [cx + 6 * m * d[0], cy + 6 * m * d[1]], image = [tx[0], 2 * cy - tx[1]];
    // Where the ray that leaves the surface at x crosses the receiver's plane.
    const lands = x => {
      const v = [x - image[0], cy - image[1]], t = 10 * m / (v[0] * d[0] + v[1] * d[1]);
      return [image[0] + t * v[0], image[1] + t * v[1]];
    };
    const array = ([x, y], length, s) => {
      const n = Math.round(length / 5.4);
      return dots(range(n).map(i => (i / (n - 1) - .5) * length).map(r => [x + r * s * d[1], y + r * d[0]]), 2.4);
    };
    const scene = (ends, name) => `<path fill="var(--shade)" stroke="none" d="${line([tx, [cx - h, cy], [cx + h, cy]])}Z${line([[cx - h, cy], [cx + h, cy], ends[1], ends[0]])}Z"/>`
      + path(line([tx, [cx - h, cy], ends[0]]), 'thin') + path(line([tx, [cx + h, cy], ends[1]]), 'thin')
      + path(line([tx, [cx - 30, tx[1] + (cx - 30 - tx[0]) * (rx[1] - tx[1]) / (rx[0] - tx[0])]]), 'dash') + `<rect x="${cx - 28}" y="${cy + 58}" width="36" height="46" fill="var(--ink)"/>`
      + path(`M${cx - h} ${cy}H${cx + h}`, 'thick') + array(tx, 20 * cm, 1) + array(rx, 30 * cm, -1)
      + text(tx[0] - 6, tx[1] + 28, 'transmitter', 'middle', 't') + text(rx[0] + 20, rx[1] - 14, 'receiver', 'start', 't') + text(cx - 10, cy + 122, 'obstacle', 'middle', 't')
      + text(cx, cy - 14, 'surface', 'middle', 't') + text(cx, 202, name, 'middle', 't');
    Object.assign(wall, { x: at[1][0] + cx, cm });
    tips.forEach((g, i) => g.at(at[1][0] + cx + (i ? h : -h), at[1][1] + cy));
    return [height, place(at[0], scene([lands(cx - h), lands(cx + h)], `as a mirror: ${math(36)} streams`)) + place(at[1], scene([rx, rx], `as a lens: ${math((side.value / 2) ** 2)} streams`))];
  });
  const tips = [-1, 1].map(way => grip(surface.svg, {
    label: 'Side of the surface', value: () => [side.value, side.value + ' cm'], keys: (dx, dy) => side.set(side.value + 2 * (way * dx + dy)),
    move: x => side.set(2 * way * (x - wall.x) / wall.cm)
  }));
  side.watch(v => { show('focused', (v / 2) ** 2); surface.redraw(); });
})();
