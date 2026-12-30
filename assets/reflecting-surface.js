'use strict';

/* The reflecting surface. A square aperture resolves spots of the shape sinc² each way (Fresnel approximation);
   the rates and the gains of the streams were computed with exact spherical waves. */

(() => {
  const { DEG, show, clamp, range, quantity, number, line, path, dots, text, settle, trace, math, sub, arrow, plot, drawing, grip } = Book;

  const LAMBDA = '\u{1D706}', THETA = '\u{1D703}', WAVELENGTH = .1; // at 300 GHz, in cm
  const box = (x, y, w, h, more = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" ${more}/>`;
  const shaded = 'fill="var(--shade)"';
  const around = points => points.flatMap((p, i) => trace(p, points[(i + 1) % points.length]));
  const width = words => 7.6 * words.length + 4;
  // Finds a clear place for a name near the points of what it names, inside a drawing of the width w.
  function name(words, points, taken, w, size = [width(words), 15]) {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const [cx, cy, a, b] = [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0 + size[0]) / 2, (y1 - y0 + size[1]) / 2];
    const spots = [9, 16, 24, 34, 46].flatMap(d => [[0, 1], [0, -1], [-1, 0], [1, 0], [-.7, 1], [.7, 1], [-.7, -1], [.7, -1], [-1, .6], [1, .6], [-1, -.6], [1, -.6]].map(([u, v]) => [cx + u * (a + d), cy + v * (b + d)]))
      .filter(([x, y]) => x - size[0] / 2 > 0 && x + size[0] / 2 < w && y > 8);
    return settle(spots, size, taken, 4);
  }
  const label = (words, [x, y]) => text(x, y + 5, words, 'middle', 't halo');

  /* ---------- spots ---------- */

  const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
  const SIDE = 20, ANTENNAS = [-1, 1]; // the transmit aperture and where the two antennas sit in it, in cm
  // How strongly the receiver picks up an antenna around it, as contours in units of the spot's width.
  const CONTOURS = range(24).map(i => {
    const level = (i + .5) / 24, left = n => 1 - .62 * n / 24;
    const rim = range(72).map(n => {
      const c = Math.cos(5 * DEG * n), s = Math.sin(5 * DEG * n);
      let near = 0, far = 1 / Math.max(Math.abs(c), Math.abs(s));
      for (const _ of range(18)) { const r = (near + far) / 2; if ((sinc(r * c) * sinc(r * s)) ** 2 > level) near = r; else far = r; }
      return [near * c, near * s];
    });
    return { rim, dark: (1 - left(i + 1) / left(i)).toFixed(3) };
  });
  // The transmit aperture as the receiver sees it, S wide at (x, y): two antennas, each smeared over a spot, and one cell per spot.
  function aperture(id, x, y, S, spot) {
    const k = S / SIDE, cell = k * spot, cy = y + S / 2, at = ANTENNAS.map(a => x + S / 2 + k * a);
    const smear = at.map(cx => CONTOURS.map(({ rim, dark }) => `<path class="f" opacity="${dark}" d="${line(rim.map(([u, v]) => [cx + cell * u, cy + cell * v]))}Z"/>`).join('')).join('');
    const grid = range(Math.ceil(SIDE / spot - 1e-6) - 1).map(i => (i + 1) * cell).map(d => `M${(x + d).toFixed(1)} ${y}v${S}M${x} ${(y + d).toFixed(1)}h${S}`).join('');
    return `<clipPath id="${id}">${box(x, y, S, S)}</clipPath><g clip-path="url(#${id})">${smear}</g>` + path(grid, 'web pale') + box(x, y, S, S) + dots(at.map(cx => [cx, cy]), 1.3);
  }
  const spots = spot => { const n = (SIDE / spot) ** 2; return n < 9.95 ? String(+n.toFixed(1)) : Math.round(n).toLocaleString('en-US'); };

  /* ---------- 5.1 what the receiver resolves ---------- */

  const RANGES = [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 25, 28, 30, 35, 40];
  const far = quantity(RANGES.indexOf(2), { min: 0, max: RANGES.length - 1 });
  number('far', far, { label: 'Distance between the apertures', px: 10, stops: [1, 2, 4, 10, 20, 40].map(d => RANGES.indexOf(d)), text: v => RANGES[v] + ' m' });
  const resolved = drawing('fig-spots', 'The transmit aperture as the receiver sees it, with two antennas smeared over a spot each, and how strongly each one is picked up', w => {
    const wide = w > 520, spot = WAVELENGTH * 100 * RANGES[far.value] / SIDE, S = wide ? 228 : 244, x = wide ? 20 : (w - S) / 2, y = 34;
    const o = wide ? { x0: 346, x1: w - 12, y0: 240, y1: 56 } : { x0: 34, x1: w - 10, y0: y + S + 214, y1: y + S + 96 };
    const { X, Y, axes } = plot({ ...o, from: -5, to: 5, ticks: [-4, -2, 0, 2, 4] });
    const curve = a => path(line(range(301).map(i => { const p = -5 + i / 30; return [X(p), Y(sinc((p - a) / spot) ** 2)]; })), 'bold');
    show('spots', spots(spot));
    return [Math.max(y + S + 52, o.y0 + 50), aperture('spots-clip', x, y, S, spot) + text(x + S / 2, y - 13, 'transmit aperture, as the receiver sees it', 'middle', 't')
      + path(`M${x} ${y + S + 6}v5h${(S / SIDE * spot).toFixed(1)}v-5`) + text(x, y + S + 32, `spot ${math(LAMBDA + 'D/L' + sub('r', ' = ' + +spot.toFixed(2)))} cm`, 'start', 't')
      + text((o.x0 + o.x1) / 2, wide ? y - 13 : o.y1 - 30, 'power picked up from each antenna', 'middle', 't') + axes + ANTENNAS.map(curve).join('')
      + dots(ANTENNAS.map(a => [X(a), o.y0]), 3.4) + text(o.x1, o.y0 + 45, 'position in cm', 'end', 't')];
  });
  far.watch(() => resolved.redraw());

  /* ---------- 5.2 two steps line up the arrays ---------- */

  {
    // From above: how far each end sits from the surface, and how far off its normal. The arrays are drawn enlarged.
    const end = (words, id, off, far, half, side) => ({ words, half, side, off: quantity(off, { min: 20, max: 65 }), far: quantity(far, { min: 84, max: 140 }), id });
    const ends = [end('transmitter', 'off-t', 30, 112, 30, -1), end('receiver', 'off-r', 45, 134, 23, 1)], frame = {};
    ends.forEach(e => number(e.id, e.off, { label: `Angle of the ${e.words} off the normal`, px: 5, stops: [20, 30, 45, 60], text: v => v + '°' }));
    const scene = drawing('fig-steps', 'The transmitter, the surface, and the receiver from above, first as placed, with the effective apertures shaded, and then with the effective apertures on one axis', w => {
      const wide = w > 520, S = wide ? [232, 152] : [w / 2 + 88, 152], axis = wide ? 152 : 410, from = wide ? 334 : 42, fit = Math.min(1, (w - from - 28) / 280), HALF = 48;
      const plate = ([x, y]) => path(`M${x} ${y - HALF}v${2 * HALF}`, 'thick'), taken = [...trace([S[0], S[1] - HALF], [S[0], S[1] + HALF]), ...trace(S, [S[0] - 172, S[1]]), [S[0] + 38, S[1], 60, 16]];
      const drawn = ends.map((e, i) => {
        const a = e.off.value * DEG, [c, s] = [Math.cos(a), e.side * Math.sin(a)], at = [S[0] - e.far.value * c, S[1] + e.far.value * s];
        // The array faces the surface. Its shadow along the normal, on a plane parallel to the surface, is its effective aperture.
        const tips = [-1, 1].map(u => [at[0] + u * e.half * s, at[1] + u * e.half * c]), x = at[0] - e.half * Math.abs(s) - 20, short = e.half * c;
        const r = 40 + 12 * i, arc = line(range(13).map(n => [S[0] - r * Math.cos(a * n / 12), S[1] + e.side * r * Math.sin(a * n / 12)]));
        taken.push(...trace(at, S), ...trace(...tips), ...around([[x - 4, at[1] - short], [x + 4, at[1] - short], [x + 4, at[1] + short], [x - 4, at[1] + short]]), [...at, 14, 14]);
        grips[i].at(...at);
        return { e, a, at, s, c, tips, x, short, r, draw: path(tips.map(p => line([p, [x, p[1]]])).join(''), 'thin') + box(x - 4, at[1] - short, 8, 2 * short, shaded) + path(line([at, S]), 'dash') + path(line(tips), 'thick') + path(arc, 'thin') };
      });
      frame.S = S;
      const notes = drawn.map(({ e, a, at, s, c, tips, x, short, r }, i) => {
        const [u, v] = settle([18, 26, 36, 48, 60].map(d => [r + d, a / 2]).map(([q, b]) => [S[0] - q * Math.cos(b), S[1] + e.side * q * Math.sin(b)]), [24, 12], taken, 5);
        const [p, q] = settle([.5, .58, .42].flatMap(m => [16, 20, 25].map(d => [S[0] - m * e.far.value * c + d * Math.abs(s), S[1] + m * e.far.value * s + e.side * d * c])), [24, 17], taken, 4);
        return text(u, v + 5, e.off.value + '°', 'middle') + text(p, q + 5, 'D' + sub(i + 1), 'middle') + label(e.words, name(e.words, [...tips, [x, at[1] - short], [x, at[1] + short]], taken, S[0] + 40));
      });
      // On one axis: only the distances and the effective apertures are left, with the receiver's behind the surface.
      const M = [from + fit * ends[0].far.value, axis], xs = [from, M[0] + fit * ends[1].far.value];
      const second = path(`M${xs[0] - 20} ${axis}H${xs[1] + 20}`, 'dash') + plate(M) + drawn.map(({ short }, i) => box(xs[i] - 4, axis - short, 8, 2 * short, shaded)).join('')
        + [(xs[0] + M[0]) / 2, (xs[1] + M[0]) / 2].map((x, i) => text(x, axis - 12, 'D' + sub(i + 1), 'middle')).join('') + ends.map((e, i) => text(xs[i], axis + 52, e.words, 'middle', 't')).join('') + text(M[0], axis + HALF + 22, 'surface', 'middle', 't');
      return [wide ? 352 : axis + 126, path(`M${S[0]} ${S[1]}h-172`, 'thin') + drawn.map(d => d.draw).join('') + plate(S) + text(S[0] + 9, S[1] + 5, 'surface', 'start', 't') + notes.join('') + second
        + text(wide ? 146 : w / 2, 338, 'as placed, from above', 'middle', 't') + text(wide ? (xs[0] + xs[1]) / 2 : w / 2, wide ? 338 : axis + 112, 'on one axis', 'middle', 't')];
    });
    const grips = ends.map(e => grip(scene.svg, {
      label: e.words[0].toUpperCase() + e.words.slice(1), value: () => [e.off.value, `${e.off.value}° off the normal`], keys: (dx, dy) => { e.far.set(e.far.value - 4 * dx); e.off.set(e.off.value - 2 * e.side * dy); },
      move(x, y) { const [u, v] = [frame.S[0] - x, e.side * (y - frame.S[1])]; e.off.set(Math.atan2(v, Math.max(1, u)) / DEG); e.far.set(Math.hypot(u, v)); }
    }));
    ends.forEach(e => [e.off, e.far].forEach(q => q.watch(() => scene.redraw())));
  }

  /* ---------- 5.3 the phase of each element ---------- */

  {
    // Seen from above, the surface runs along v, from -1.3 to 1.3, and the ends sit a distance u from it. It is 1.6 tall.
    const HALF = 1.3, TALL = .8, WAVE = .2, ends = [[2.2, -.9], [1.5, .75]], MARKS = [-.85, .05, .9], frame = {};
    // The elements that differ in phase by less than a quarter turn from the one with none, as bands around the shortest path.
    function bands(put) {
      const [[a, p], [b, q]] = ends, middle = (p * b + q * a) / (a + b);
      const length = (v, z) => Math.hypot(a, v - p, z) + Math.hypot(b, v - q, z);
      const least = length(middle, 0), most = Math.max(length(-HALF, TALL), length(HALF, TALL));
      const first = Math.ceil(2 * least / WAVE - .5), last = Math.floor(2 * most / WAVE - .5);
      const rims = range(Math.max(0, last - first + 1)).map(i => {
        const goal = (first + i + .5) / 2 * WAVE;
        return line(range(72).map(n => {
          const c = Math.cos(5 * DEG * n), s = Math.sin(5 * DEG * n);
          let r = goal;
          for (const _ of range(14)) { // Newton's method, from outside
            const v = middle + r * c, z = r * s, d = Math.hypot(a, v - p, z), e = Math.hypot(b, v - q, z);
            r -= (d + e - goal) / (((v - p) * c + z * s) / d + ((v - q) * c + z * s) / e);
          }
          return put(middle + r * c, r * s);
        })) + 'Z';
      });
      return (last % 2 ? line([put(-HALF, -TALL), put(HALF, -TALL), put(HALF, TALL), put(-HALF, TALL)]) + 'Z' : '') + rims.join('');
    }
    const scene = drawing('fig-ellipses', 'The surface from above with the transmitter and the receiver, and the phase of each element on the surface face on, a family of ellipses', w => {
      const wide = w > 520, s = wide ? 106 : Math.min(66, (w - 24) / 4.75), gap = wide ? 20 : 14, cy = HALF * s + 20, edge = wide ? w - 1.6 * s - gap - 62 : w - 1.6 * s - gap - 1;
      const P = ([u, v]) => [edge - u * s, cy + v * s], put = (v, z) => [edge + gap + (z + TALL) * s, cy + v * s], at = ends.map(P), face = [put(-HALF, -TALL)[0], cy - HALF * s, 1.6 * s, 2 * HALF * s];
      const taken = [...MARKS.flatMap(v => at.flatMap(p => trace(p, P([0, v])))), ...trace(P([0, -HALF]), P([0, HALF])), ...at.map(p => [...p, 16, 16]), [edge - 38, cy + HALF * s + 21, 84, 14]];
      const places = ['transmitter', 'receiver'].map((words, i) => name(words, [[at[i][0] - 6, at[i][1] - 6], [at[i][0] + 6, at[i][1] + 6]], taken, edge - 4));
      Object.assign(frame, { edge, cy, s });
      tips.forEach((tip, i) => tip.at(...at[i]));
      return [cy + HALF * s + 40, `<clipPath id="face">${box(...face)}</clipPath><path clip-path="url(#face)" class="thin" fill="#cfcfcf" fill-rule="evenodd" d="${bands(put)}"/>` + box(...face)
        + path(MARKS.map(v => at.map(p => line([p, P([0, v])])).join('')).join(''), 'dash') + path(line([P([0, -HALF]), P([0, HALF])]), 'thick')
        + dots(MARKS.map(v => P([0, v])), 3.4, 'o') + dots(MARKS.map(v => put(v, 0)), 3.4, 'o') + ['transmitter', 'receiver'].map((words, i) => label(words, places[i])).join('')
        + text(edge + 2, cy + HALF * s + 26, 'from above', 'end', 't') + text(put(0, 0)[0], cy + HALF * s + 26, 'face on', 'middle', 't')];
    });
    const tips = ['Transmitter', 'Receiver'].map((label, i) => {
      const put = (u, v) => { ends[i] = [clamp(u, .3, 3), clamp(v, -1.3, 1.3)]; scene.redraw(); };
      return grip(scene.svg, {
        label, value: () => [Math.round(100 * ends[i][0]), `${ends[i][0].toFixed(1)} from the surface, ${ends[i][1].toFixed(1)} along it`],
        move: (x, y) => put((frame.edge - x) / frame.s, (y - frame.cy) / frame.s), keys: (dx, dy) => put(ends[i][0] - .1 * dx, ends[i][1] - .1 * dy)
      });
    });
  }

  /* ---------- 5.4 a mirror and a lens ---------- */

  {
    const side = quantity(40, { min: 25, max: 80 }), HOPS = [4, 6], SEEN = 30; // in meters, and the receive aperture in cm
    number('side', side, { label: 'Side of the surface', px: 6, stops: [25, 40, 60, 80], text: v => v + ' cm' });
    const frame = {};
    const scene = drawing('fig-lens', 'Rays from one end of the transmit aperture to the receiver, and the transmit aperture as the receiver sees it, for a surface set as a mirror and as a lens', w => {
      const wide = w > 520, k = 2, S = wide ? 170 : 154, high = 214, x0 = wide ? 48 : 38, x1 = wide ? 388 : w - 34, xs = x0 + (x1 - x0) * HOPS[0] / (HOPS[0] + HOPS[1]), half = k * side.value / 2, tip = k * SIDE / 2, seen = k * SEEN / 2;
      const spot = [WAVELENGTH * 1000 / SEEN, WAVELENGTH * 400 / side.value];
      const rows = ['mirror', 'lens'].map((kind, i) => {
        const y = 100 + i * high, lens = i === 1, from = [x0, y - tip];
        // Three rays from the tip. Through the mirror they go straight on and spread over the receive aperture; the lens gathers them.
        const rays = [-1, 0, 1].map(n => lens ? [from, [xs, y + .7 * n * half], [x1, y + seen]] : [from, [x1, y + n * seen]]).map(line).join('');
        const plate = lens ? `<ellipse cx="${xs}" cy="${y}" rx="${(5 + half / 16).toFixed(1)}" ry="${half}" ${shaded}/>` : path(`M${xs} ${y - half}V${y + half}`, 'thick');
        const Sx = wide ? w - S - 16 : i * (w - S), Sy = wide ? y - S / 2 - 6 : 100 + high + 122;
        frame[i] = [xs, y];
        ends[i].at(xs, y - half);
        return path(`M${x0 - 12} ${y}H${x1 + 12}`, 'thin') + (lens ? plate + path(rays, 'thin') : path(rays, 'thin') + plate)
          + box(x1 - 3, y - seen, 6, 2 * seen, 'fill="#fff"') + path(arrow([x0, y + tip], from, 9), 'bold') + (lens ? path(arrow([x1, y - seen], [x1, y + seen], 9), 'bold') : '')
          + text(xs, y + half + 21, kind, 'middle', 't') + text(x0 + (wide ? 0 : -36), y + seen + 21, 'transmitter', wide ? 'middle' : 'start', 't') + text(x1 + (wide ? 0 : 32), y + seen + 21, 'receiver', wide ? 'middle' : 'end', 't')
          + aperture(kind + '-clip', Sx, Sy, S, spot[i]) + text(Sx + S / 2, Sy + S + 23, wide ? `${math(spots(spot[i]))} spots` : `${kind}, ${math(spots(spot[i]))} spots`, 'middle', 't');
      });
      const foot = 100 + high + 118, meters = path(`M${x0} ${foot - 5}v10M${xs} ${foot - 5}v10M${x1} ${foot - 5}v10M${x0} ${foot}H${x1}`, 'thin') + text((x0 + xs) / 2, foot + 22, `D${sub(1)}`, 'middle') + text((xs + x1) / 2, foot + 22, `D${sub(2)}`, 'middle');
      return [wide ? foot + 34 : 100 + high + S + 160, rows.join('') + (wide ? meters : '')];
    });
    const ends = range(2).map(i => grip(scene.svg, {
      label: 'Side of the surface', value: () => [side.value, side.value + ' cm'], keys: (dx, dy) => side.set(side.value + dx + dy), move: (x, y) => side.set(frame[i][1] - y)
    }));
    side.watch(() => scene.redraw());
  }

  /* ---------- 5.5 the lens phases against the bound ---------- */

  // Spectral efficiency for transmit powers of -10 to 10 dBm, one dB apart, at each angle of the transmitter in degrees:
  // the upper bound, the optimized phases, and the lens phases. The mirror does the same at every angle.
  const RATE = {
    mirror: [.04, .05, .07, .08, .1, .13, .16, .2, .25, .31, .38, .46, .56, .68, .81, .96, 1.13, 1.32, 1.53, 1.76, 2],
    15: [[2.13, 2.52, 2.97, 3.47, 4.04, 4.66, 5.33, 6.04, 6.81, 7.61, 8.44, 9.31, 10.19, 11.1, 12.03, 13, 14.03, 15.1, 16.22, 17.41, 18.69], [1.61, 1.84, 2.08, 2.33, 2.6, 2.99, 3.44, 3.91, 4.13, 4.63, 5.21, 5.84, 6.52, 7.26, 8.13, 9.08, 10.08, 11.14, 12.24, 13.39, 14.56], [1.59, 1.82, 2.07, 2.33, 2.6, 2.88, 3.21, 3.57, 3.97, 4.43, 4.94, 5.51, 6.14, 6.82, 7.55, 8.32, 9.12, 9.96, 10.83, 11.72, 12.65]],
    20: [[1.96, 2.33, 2.75, 3.23, 3.76, 4.36, 5, 5.7, 6.44, 7.22, 8.04, 8.89, 9.77, 10.67, 11.59, 12.53, 13.53, 14.63, 15.84, 17.15, 18.56], [1.51, 1.73, 1.96, 2.23, 2.55, 2.95, 3.38, 3.84, 4.33, 4.86, 5.45, 6.11, 6.84, 7.61, 8.42, 9.26, 10.13, 11.03, 11.82, 12.95, 14.14], [1.5, 1.72, 1.96, 2.23, 2.54, 2.88, 3.26, 3.68, 4.13, 4.61, 5.15, 5.75, 6.39, 7.09, 7.83, 8.62, 9.44, 10.29, 11.19, 12.15, 13.17]],
    25: [[1.79, 2.13, 2.52, 2.97, 3.48, 4.04, 4.66, 5.33, 6.05, 6.81, 7.61, 8.45, 9.31, 10.2, 11.12, 12.11, 13.19, 14.38, 15.67, 17.07, 18.55], [1.4, 1.63, 1.89, 2.19, 2.53, 2.9, 3.32, 3.77, 4.26, 4.78, 5.37, 6.05, 6.77, 7.54, 8.35, 9.19, 10.08, 11.03, 12.04, 12.98, 14.23], [1.4, 1.63, 1.89, 2.19, 2.53, 2.9, 3.32, 3.76, 4.24, 4.75, 5.29, 5.88, 6.52, 7.22, 7.96, 8.74, 9.57, 10.46, 11.41, 12.43, 13.53]],
    30: [[1.63, 1.95, 2.31, 2.73, 3.21, 3.74, 4.33, 4.97, 5.67, 6.41, 7.19, 8.01, 8.86, 9.74, 10.69, 11.72, 12.87, 14.12, 15.47, 16.92, 18.46], [1.33, 1.57, 1.85, 2.16, 2.52, 2.91, 3.33, 3.79, 4.29, 4.8, 5.35, 5.97, 6.69, 7.45, 8.26, 9.14, 10.08, 11.08, 12.13, 13.22, 14.35], [1.33, 1.57, 1.85, 2.16, 2.52, 2.91, 3.33, 3.79, 4.29, 4.8, 5.35, 5.93, 6.56, 7.24, 7.97, 8.75, 9.62, 10.58, 11.63, 12.77, 13.99]],
    35: [[1.5, 1.79, 2.12, 2.52, 2.97, 3.47, 4.03, 4.65, 5.32, 6.04, 6.8, 7.6, 8.44, 9.32, 10.29, 11.35, 12.52, 13.8, 15.18, 16.66, 18.21], [1.28, 1.52, 1.81, 2.13, 2.48, 2.88, 3.31, 3.77, 4.27, 4.79, 5.34, 5.91, 6.53, 7.23, 8.02, 8.9, 9.88, 10.94, 12.09, 13.32, 14.52], [1.28, 1.52, 1.81, 2.13, 2.48, 2.88, 3.31, 3.77, 4.27, 4.79, 5.34, 5.91, 6.52, 7.21, 7.98, 8.83, 9.77, 10.8, 11.92, 13.13, 14.4]],
    40: [[1.38, 1.65, 1.97, 2.34, 2.76, 3.24, 3.78, 4.37, 5.02, 5.71, 6.46, 7.24, 8.06, 8.95, 9.91, 10.98, 12.16, 13.44, 14.83, 16.31, 17.87], [1.23, 1.48, 1.76, 2.07, 2.43, 2.82, 3.25, 3.72, 4.21, 4.73, 5.29, 5.89, 6.55, 7.28, 8.09, 9.01, 10.03, 11.13, 12.31, 13.57, 14.89], [1.23, 1.48, 1.76, 2.07, 2.43, 2.82, 3.25, 3.72, 4.21, 4.73, 5.29, 5.89, 6.55, 7.28, 8.08, 8.96, 9.94, 11, 12.15, 13.38, 14.68]],
    45: [[1.28, 1.54, 1.84, 2.18, 2.59, 3.04, 3.56, 4.13, 4.76, 5.43, 6.16, 6.93, 7.74, 8.61, 9.57, 10.63, 11.8, 13.08, 14.46, 15.93, 17.49], [1.18, 1.42, 1.7, 2.01, 2.36, 2.75, 3.18, 3.64, 4.13, 4.67, 5.26, 5.91, 6.61, 7.36, 8.17, 9.1, 10.13, 11.24, 12.44, 13.71, 15.04], [1.18, 1.42, 1.7, 2.01, 2.36, 2.75, 3.18, 3.64, 4.13, 4.67, 5.26, 5.91, 6.61, 7.36, 8.17, 9.06, 10.05, 11.13, 12.29, 13.53, 14.83]],
    50: [[1.2, 1.45, 1.73, 2.07, 2.46, 2.9, 3.4, 3.96, 4.57, 5.24, 5.95, 6.71, 7.51, 8.37, 9.31, 10.35, 11.5, 12.76, 14.12, 15.58, 17.12], [1.14, 1.37, 1.64, 1.94, 2.29, 2.67, 3.09, 3.55, 4.06, 4.62, 5.25, 5.92, 6.65, 7.41, 8.23, 9.14, 10.17, 11.28, 12.48, 13.74, 15.08], [1.14, 1.37, 1.64, 1.94, 2.29, 2.67, 3.09, 3.55, 4.06, 4.62, 5.25, 5.92, 6.65, 7.41, 8.23, 9.12, 10.1, 11.18, 12.34, 13.57, 14.88]],
    55: [[1.14, 1.38, 1.65, 1.97, 2.35, 2.78, 3.27, 3.81, 4.41, 5.07, 5.77, 6.52, 7.31, 8.16, 9.08, 10.09, 11.22, 12.46, 13.8, 15.24, 16.78], [1.09, 1.32, 1.58, 1.88, 2.21, 2.59, 3, 3.47, 4, 4.58, 5.22, 5.91, 6.65, 7.42, 8.24, 9.14, 10.15, 11.26, 12.45, 13.71, 15.04], [1.09, 1.32, 1.58, 1.88, 2.21, 2.59, 3, 3.47, 4, 4.58, 5.22, 5.91, 6.65, 7.42, 8.24, 9.12, 10.1, 11.17, 12.32, 13.54, 14.84]],
    60: [[1.09, 1.32, 1.58, 1.9, 2.26, 2.68, 3.16, 3.69, 4.28, 4.92, 5.62, 6.36, 7.14, 7.97, 8.88, 9.87, 10.98, 12.2, 13.52, 14.94, 16.47], [1.05, 1.27, 1.52, 1.81, 2.14, 2.51, 2.93, 3.41, 3.95, 4.54, 5.18, 5.88, 6.62, 7.4, 8.22, 9.1, 10.1, 11.2, 12.38, 13.63, 14.97], [1.05, 1.27, 1.52, 1.81, 2.14, 2.51, 2.93, 3.41, 3.95, 4.54, 5.18, 5.88, 6.62, 7.4, 8.22, 9.1, 10.06, 11.11, 12.25, 13.47, 14.76]],
    65: [[1.05, 1.27, 1.53, 1.83, 2.19, 2.6, 3.06, 3.58, 4.16, 4.8, 5.48, 6.22, 6.99, 7.82, 8.71, 9.69, 10.77, 11.97, 13.28, 14.69, 16.22], [1.01, 1.23, 1.47, 1.76, 2.08, 2.45, 2.87, 3.35, 3.89, 4.49, 5.13, 5.83, 6.58, 7.36, 8.18, 9.05, 10.03, 11.12, 12.28, 13.53, 14.88], [1.01, 1.23, 1.47, 1.76, 2.08, 2.45, 2.87, 3.35, 3.89, 4.49, 5.13, 5.83, 6.58, 7.36, 8.18, 9.05, 10, 11.04, 12.17, 13.38, 14.67]],
    70: [[1.02, 1.23, 1.48, 1.78, 2.13, 2.53, 2.99, 3.5, 4.07, 4.7, 5.38, 6.1, 6.87, 7.69, 8.57, 9.53, 10.61, 11.79, 13.08, 14.48, 16.01], [.98, 1.19, 1.43, 1.71, 2.03, 2.4, 2.82, 3.3, 3.84, 4.44, 5.08, 5.78, 6.53, 7.31, 8.13, 8.99, 9.95, 11.03, 12.19, 13.43, 14.77], [.98, 1.19, 1.43, 1.71, 2.03, 2.4, 2.82, 3.3, 3.84, 4.44, 5.08, 5.78, 6.53, 7.31, 8.13, 8.99, 9.93, 10.96, 12.08, 13.27, 14.57]],
    75: [[1, 1.2, 1.45, 1.74, 2.09, 2.48, 2.93, 3.44, 4, 4.62, 5.3, 6.02, 6.78, 7.59, 8.47, 9.42, 10.48, 11.65, 12.93, 14.32, 15.84], [.96, 1.16, 1.4, 1.67, 1.99, 2.36, 2.78, 3.26, 3.8, 4.39, 5.04, 5.73, 6.48, 7.26, 8.08, 8.93, 9.88, 10.95, 12.1, 13.34, 14.68], [.96, 1.16, 1.4, 1.67, 1.99, 2.36, 2.78, 3.26, 3.8, 4.39, 5.04, 5.73, 6.48, 7.26, 8.08, 8.93, 9.86, 10.88, 11.99, 13.18, 14.47]],
    80: [[.98, 1.19, 1.43, 1.72, 2.05, 2.45, 2.89, 3.4, 3.96, 4.57, 5.24, 5.96, 6.72, 7.52, 8.39, 9.34, 10.39, 11.55, 12.82, 14.21, 15.73], [.94, 1.14, 1.38, 1.65, 1.96, 2.33, 2.75, 3.23, 3.76, 4.35, 5, 5.69, 6.44, 7.22, 8.04, 8.89, 9.83, 10.88, 12.03, 13.26, 14.6], [.94, 1.14, 1.38, 1.65, 1.96, 2.33, 2.75, 3.23, 3.76, 4.35, 5, 5.69, 6.44, 7.22, 8.04, 8.89, 9.81, 10.83, 11.93, 13.11, 14.4]],
    85: [[.97, 1.17, 1.42, 1.7, 2.04, 2.42, 2.87, 3.37, 3.93, 4.54, 5.21, 5.92, 6.68, 7.48, 8.35, 9.29, 10.33, 11.49, 12.76, 14.14, 15.66], [.93, 1.13, 1.37, 1.63, 1.95, 2.31, 2.73, 3.21, 3.74, 4.33, 4.98, 5.67, 6.41, 7.19, 8.01, 8.86, 9.79, 10.84, 11.98, 13.22, 14.55], [.93, 1.13, 1.37, 1.63, 1.95, 2.31, 2.73, 3.21, 3.74, 4.33, 4.98, 5.67, 6.41, 7.19, 8.01, 8.86, 9.78, 10.79, 11.89, 13.07, 14.35]],
    90: [[.97, 1.17, 1.41, 1.7, 2.03, 2.42, 2.86, 3.36, 3.92, 4.53, 5.19, 5.91, 6.67, 7.47, 8.33, 9.27, 10.32, 11.47, 12.74, 14.12, 15.63], [.93, 1.13, 1.36, 1.63, 1.94, 2.31, 2.73, 3.2, 3.73, 4.32, 4.97, 5.66, 6.4, 7.18, 8, 8.85, 9.78, 10.83, 11.97, 13.2, 14.54], [.93, 1.13, 1.36, 1.63, 1.94, 2.31, 2.73, 3.2, 3.73, 4.32, 4.97, 5.66, 6.4, 7.18, 8, 8.85, 9.77, 10.77, 11.87, 13.05, 14.33]],
  };
  // Power gains of the six strongest streams: of the first hop, end to end in the bound, and end to end with the lens phases.
  const GAIN = {
    second: [1, .955, .64, .166, .138, .132],
    15: [[1, .997, .888, .314, .175, .174], [1, .952, .568, .052, .024, .023], [.912, .138, .1, .015, .003, 0]],
    20: [[1, .997, .888, .314, .3, .299], [1, .953, .568, .052, .042, .039], [.925, .241, .101, .026, .009, .001]],
    25: [[1, .997, .888, .441, .44, .392], [1, .953, .568, .073, .061, .052], [.937, .364, .103, .04, .024, .003]],
    30: [[1, .997, .888, .583, .581, .517], [1, .953, .568, .097, .08, .068], [.948, .494, .104, .054, .052, .006]],
    35: [[1, .997, .888, .708, .706, .629], [1, .953, .568, .118, .098, .083], [.956, .616, .105, .094, .067, .01]],
    40: [[1, .997, .888, .809, .806, .718], [1, .953, .568, .134, .112, .095], [.961, .72, .151, .105, .079, .017]],
    45: [[1, .997, .888, .881, .879, .782], [1, .953, .569, .146, .122, .103], [.964, .798, .218, .106, .087, .024]],
    50: [[1, .997, .929, .926, .888, .825], [1, .953, .595, .154, .123, .109], [.965, .851, .289, .106, .093, .032]],
    55: [[1, .997, .958, .956, .888, .851], [1, .953, .614, .159, .123, .112], [.965, .883, .357, .106, .097, .039]],
    60: [[1, .997, .976, .973, .888, .866], [1, .953, .625, .161, .123, .114], [.965, .9, .415, .106, .099, .046]],
    65: [[1, .997, .985, .983, .888, .875], [1, .953, .631, .163, .123, .116], [.965, .907, .462, .106, .099, .051]],
    70: [[1, .997, .991, .988, .888, .88], [1, .953, .634, .164, .123, .116], [.964, .908, .496, .106, .099, .054]],
    75: [[1, .997, .994, .991, .888, .883], [1, .953, .636, .164, .123, .117], [.964, .907, .52, .106, .099, .057]],
    80: [[1, .997, .996, .993, .888, .884], [1, .953, .637, .165, .123, .117], [.964, .905, .534, .106, .099, .058]],
    85: [[1, .997, .997, .994, .888, .885], [1, .953, .638, .165, .123, .117], [.964, .904, .542, .106, .099, .059]],
    90: [[1, .997, .997, .995, .888, .888], [1, .953, .638, .165, .123, .117], [.964, .904, .544, .106, .099, .06]],
  };

  // The transmitter from above, on a dial: at an angle to the line toward the surface, which leaves to the right.
  const dial = ([x, y], half, reach, a, toward) => path(line([[x, y], [x + toward, y]]), 'dash') + path(line([[x - half * Math.cos(a), y + half * Math.sin(a)], [x + half * Math.cos(a), y - half * Math.sin(a)]]), 'thick')
    + path(line([[x, y], [x + reach * Math.cos(a), y - reach * Math.sin(a)]]), 'thin') + path(line(range(19).map(i => [x + .62 * reach * Math.cos(a * i / 18), y - .62 * reach * Math.sin(a * i / 18)])), 'thin');
  const angle = (id, value) => { const q = quantity(value, { min: 15, max: 90, step: 5 }); number(id, q, { label: 'Angle of the transmitter', px: 12, stops: [15, 30, 45, 60, 90], text: v => v + '°' }); return q; };
  // The blue end of the transmitter turns it about the point given by center().
  const lever = (scene, q, center) => grip(scene.svg, {
    label: 'Angle of the transmitter', value: () => [q.value, q.value + '°'], keys: (dx, dy) => q.set(q.value + 5 * (dy || -dx)),
    move(x, y) { const [cx, cy] = center(), a = Math.atan2(cy - y, x - cx) / DEG; q.set(a < -90 ? 90 : a); }
  });
  const swing = ([x, y], reach, a) => [x + reach * Math.cos(a), y - reach * Math.sin(a)];
  const TILTED = Math.cos(30 * DEG); // how much of the receiver's width is left in its effective aperture

  {
    const q = angle('turn', 45), KINDS = [['upper bound', ''], ['optimized phases', 'dash'], ['lens phases', 'bold']], spot = {};
    const scene = drawing('fig-rate', 'Spectral efficiency against transmit power for the bound, the optimized phases, the lens phases, and the mirror, with the geometry from above and the two effective apertures', w => {
      const wide = w > 520, a = q.value * DEG, o = wide ? { x0: 40, x1: 376, y0: 322, y1: 44 } : { x0: 32, x1: w - 14, y0: 292, y1: 44 };
      const { X, Y, axes } = plot({ ...o, from: -10, to: 10, ticks: [-10, -5, 0, 5, 10], top: 20, rows: ['0', 5, 10, 15, 20] });
      const curves = [...RATE[q.value], RATE.mirror].map(c => c.map((v, i) => [X(i - 10), Y(v)]));
      const key = KINDS.map(([words, kind], i) => path(`M${o.x0 + 18} ${o.y1 + 14 + 23 * i}h30`, kind) + text(o.x0 + 58, o.y1 + 19 + 23 * i, words, 'start', 't')).join('');
      // From above: the surface, the transmitter on its normal, and the receiver 30° off it.
      const hop = wide ? 146 : 142, S = wide ? [w - 12, 84] : [186, o.y0 + 122], T = [S[0] - hop, S[1]], R = [S[0] - hop * TILTED, S[1] + hop / 2], REACH = 46;
      Object.assign(spot, { T });
      end.at(...swing(T, REACH, a));
      const above = dial(T, 21, REACH, a, hop) + path(line([S, R]), 'dash') + path(line([[R[0] - 10.5, R[1] - 18.2], [R[0] + 10.5, R[1] + 18.2]]), 'thick') + path(`M${S[0]} ${S[1] - 40}v80`, 'thick')
        + text(T[0] - (wide ? 6 : 18), T[1] + 38, 'transmitter', wide ? 'middle' : 'start', 't') + text(R[0] + 4, R[1] + 40, 'receiver', 'middle', 't') + text(S[0] + 8, S[1] + 60, 'surface', 'end', 't');
      // Both effective apertures on the common axis, face on.
      const k = 8.4, A = wide ? [w - 86, 292] : [w - 62, o.y0 + 124], tw = 8 * k * Math.sin(a), rw = 8 * k * TILTED, verdict = [q.value < 60 ? 'neither covers' : 'one covers', 'the other'];
      const faces = box(A[0] - tw / 2, A[1] - 4 * k, tw, 8 * k, shaded) + box(A[0] - rw / 2, A[1] - k, rw, 2 * k, 'class="wide"');
      return [wide ? o.y0 + 72 : S[1] + 134, path(line([...curves[0], ...curves[2].slice().reverse()]) + 'Z', 'gap') + curves.map((c, i) => path(line(c), (KINDS[i] || [])[1])).join('') + axes + key + text(X(9.4), Y(2) - 13, 'mirror', 'end', 't')
        + text(o.x0 - 28, o.y1 - 18, 'bit/s/Hz', 'start', 't') + text(o.x1, o.y0 + 45, 'transmit power in dBm', 'end', 't') + above + faces
        + text(A[0], A[1] - 4 * k - 14, 'effective apertures', 'middle', 't') + (wide ? [verdict.join(' ')] : verdict).map((words, i) => text(A[0], A[1] + 4 * k + 24 + 19 * i, words, 'middle', 't')).join('')];
    });
    const end = lever(scene, q, () => spot.T);
    q.watch(() => scene.redraw());
  }

  /* ---------- 5.6 streams paired by strength ---------- */

  {
    const q = angle('tilt', 15), spot = {};
    const scene = drawing('fig-streams', 'Power gains of the six strongest streams of the first hop, the second hop, and end to end, in the bound and with the lens phases', w => {
      const wide = w > 520, a = q.value * DEG, long = wide ? 158 : 84, x = wide ? [34, 242, 482] : [22, 130, w - 88], top = 176, step = 27, tall = 14, [first, paired, lens] = GAIN[q.value], T = [x[0] + (wide ? 26 : 8), 88], REACH = 40;
      const bars = (gains, x, y, high, more) => gains.map((g, n) => box(x, y + n * step - high / 2, Math.max(.5, long * g), high, more)).join('');
      const between = (i, sign) => range(6).map(n => sign((x[i] + long + x[i + 1]) / 2, top + n * step)).join('');
      Object.assign(spot, { T });
      end.at(...swing(T, REACH, a));
      const k = wide ? 6 : 4.6, A = x[0] + long - (wide ? 28 : 18), tw = 8 * k * Math.sin(a), rw = 8 * k * TILTED, M = x[1] + long / 2;
      return [top + 5 * step + 20, ['first hop', 'second hop', 'end to end'].map((words, i) => text(x[i] + long / 2, 18, words, 'middle', 't')).join('')
        + dial(T, 19, REACH, a, wide ? 58 : 34) + box(A - tw / 2, T[1] - 4 * k, tw, 8 * k, shaded) + box(M - rw / 2, T[1] - k, rw, 2 * k, shaded)
        + text(x[0] + long / 2, T[1] + 4 * k + 22, 'transmitter', 'middle', 't') + text(M, T[1] + 4 * k + 22, 'receiver', 'middle', 't')
        + box(x[2] + .5, 66, 26, tall, shaded) + text(x[2] + 34, 78, 'bound', 'start', 't') + box(x[2] + .5, 95, 26, 5, 'class="f"') + text(x[2] + 34, 103, wide ? 'lens phases' : 'lens', 'start', 't')
        + range(6).map(n => text(x[0] - 9, top + n * step + 5.5, n + 1, 'end')).join('') + bars(first, x[0], top, tall, shaded) + bars(GAIN.second, x[1], top, tall, shaded) + bars(paired, x[2], top, tall, shaded) + bars(lens, x[2], top, 5, 'class="f"')
        + path(between(0, (u, v) => `M${u - 4} ${v - 4}l8 8M${u - 4} ${v + 4}l8 -8`), 'thin') + path(between(1, (u, v) => arrow([u - 9, v], [u + 9, v], 6)), 'thin')];
    });
    const end = lever(scene, q, () => spot.T);
    q.watch(() => scene.redraw());
  }
})();
