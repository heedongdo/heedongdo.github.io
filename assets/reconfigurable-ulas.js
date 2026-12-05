'use strict';

const sizeInputs = document.querySelectorAll('input[name="ula-size"]');
const angleInput = document.querySelector('#ula-angle');
const angleOutput = document.querySelector('#ula-angle-value');
const announcement = document.querySelector('#ula-announcement');
const geometry = document.querySelector('#ula-geometry');
const snrPlot = document.querySelector('#ula-snr-plot');
const rotationPlot = document.querySelector('#ula-plot');

const teal = '#005f59';
const familyColor = 'rgba(0, 95, 89, 0.16)';
const familyStep = 3;
const ochre = '#994519';
const ink = '#505e59';
const grid = '#d7dcd3';
const snrInLinearUnits = (db) => 10 ** (db / 10);
const log2OnePlus = (value) => Math.log1p(value) / Math.LN2;
const rankRate = (size, rank, snr) => rank * log2OnePlus(size ** 2 * snr / rank ** 2);
const snrSamplesPerDb = 4;
const snrGrid = (min, max) => Array.from({ length: (max - min) * snrSamplesPerDb + 1 }, (_, index) => min + index / snrSamplesPerDb);
const snrMin = -10;
const snrMax = 10;
const snrSamples = snrGrid(snrMin, snrMax);
const rotMin = -10;
const rotMax = 10;
const rotSamples = snrGrid(rotMin, rotMax);
const linearRotSamples = rotSamples.map(snrInLinearUnits);
const boundMin = -10;
const boundMax = 10;
const boundSamples = snrGrid(boundMin, boundMax);
const linearBoundSamples = boundSamples.map(snrInLinearUnits);
const angleSamplesPerDegree = 2;
const comparisonCache = new Map();

// Eigenvalues of a real symmetric matrix by cyclic Jacobi rotations.
function symmetricEigenvalues(matrix) {
  const n = matrix.length;
  const a = matrix.map((row) => Float64Array.from(row));
  for (let sweep = 0; sweep < 50; sweep += 1) {
    let off = 0;
    for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) off += a[p][q] ** 2;
    if (off < 1e-20) break;
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.hypot(theta, 1));
        const c = 1 / Math.hypot(t, 1);
        const s = t * c;
        for (let k = 0; k < n; k += 1) {
          const akp = a[k][p];
          const akq = a[k][q];
          a[k][p] = c * akp - s * akq;
          a[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k += 1) {
          const apk = a[p][k];
          const aqk = a[q][k];
          a[p][k] = c * apk - s * aqk;
          a[q][k] = s * apk + c * aqk;
        }
      }
    }
  }
  return a.map((row, index) => row[index]);
}

// Squared singular values of the LOS channel between Rayleigh-spaced ULAs with the
// receiver rotated by `angle` about the line of sight. After rephasing, the Gram matrix is a real symmetric
// Toeplitz matrix whose entries are Dirichlet kernels.
function squaredGains(size, angle) {
  const eta = Math.cos(angle * Math.PI / 180);
  const entry = (lag) => {
    const phase = Math.PI * eta * lag / size;
    return Math.abs(Math.sin(phase)) < 1e-12 ? size : Math.sin(size * phase) / Math.sin(phase);
  };
  const entries = Array.from({ length: size }, (_, lag) => entry(lag));
  const gram = Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => entries[Math.abs(row - column)]));
  return symmetricEigenvalues(gram).map((gain) => Math.max(0, gain)).sort((first, second) => second - first);
}

function capacity(gains, snr) {
  let activeModes = 0;
  let inverseSum = 0;

  for (const gain of gains) {
    if (gain < 1e-12) break;
    const inverse = 1 / gain;
    if (activeModes && (snr + inverseSum) / activeModes <= inverse) break;
    inverseSum += inverse;
    activeModes += 1;
  }

  const waterLevel = (snr + inverseSum) / activeModes;
  return gains.slice(0, activeModes).reduce((rate, gain) => rate + Math.log2(waterLevel * gain), 0);
}

function upperBound(size, snr) {
  let best = 0;
  for (let rank = 1; rank <= size; rank += 1) best = Math.max(best, rankRate(size, rank, snr));
  return best;
}

function comparisonFor(size) {
  if (comparisonCache.has(size)) return comparisonCache.get(size);

  const ratesByAngle = Array.from({ length: 90 * angleSamplesPerDegree + 1 }, (_, index) => {
    const gains = squaredGains(size, index / angleSamplesPerDegree);
    return Float64Array.from(linearRotSamples, (snr) => capacity(gains, snr));
  });
  const bounds = linearRotSamples.map((snr) => upperBound(size, snr));
  const comparison = { ratesByAngle, bounds };
  comparisonCache.set(size, comparison);
  return comparison;
}

function niceStep(maximum) {
  const raw = maximum / 5;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  return magnitude * [1, 2, 2.5, 5, 10].find((factor) => factor >= raw / magnitude);
}

function drawAxes(canvas, xMin, xMax, xTicks, xLabel, upper, formatTick) {
  const context = canvas.getContext('2d');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!context || !width || !height) return null;

  const density = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  context.setTransform(density, 0, 0, density, 0, 0);

  const left = 62;
  const right = width - 18;
  const top = 14;
  const bottom = height - 46;
  const step = niceStep(upper);
  const levels = Math.ceil(upper / step);
  const ceiling = step * levels;
  const x = (value) => left + (right - left) * (value - xMin) / (xMax - xMin);
  const y = (value) => bottom - (bottom - top) * value / ceiling;

  context.font = `${width < 400 ? 11 : 12}px system-ui, sans-serif`;
  context.fillStyle = ink;
  context.strokeStyle = grid;
  context.lineWidth = 1;
  context.textAlign = 'right';
  context.beginPath();
  for (let tick = 0; tick <= levels; tick += 1) {
    const level = step * tick;
    context.moveTo(left, y(level));
    context.lineTo(right, y(level));
    context.fillText(Number(level.toPrecision(3)), left - 7, y(level) + 4);
  }
  context.stroke();

  context.textAlign = 'center';
  for (const tick of xTicks) {
    context.fillText(formatTick(tick), x(tick), bottom + 17);
  }
  context.fillText(xLabel, (left + right) / 2, height - 8);
  context.save();
  context.translate(14, (top + bottom) / 2);
  context.rotate(-Math.PI / 2);
  context.fillText('Rate [bit/s/Hz]', 0, 0);
  context.restore();
  return { context, x, y, ceiling, top, bottom };
}

function strokeCurve(chart, points, color, dash = [], width = 2) {
  const { context, x, y } = chart;
  context.strokeStyle = color;
  context.lineWidth = width;
  context.setLineDash(dash);
  context.beginPath();
  for (const [index, [horizontal, vertical]] of points.entries()) {
    if (index === 0) context.moveTo(x(horizontal), y(vertical));
    else context.lineTo(x(horizontal), y(vertical));
  }
  context.stroke();
  context.setLineDash([]);
}

function drawMarker(chart, horizontal, vertical, radius, color) {
  const { context, x, y } = chart;
  context.beginPath();
  context.arc(x(horizontal), y(vertical), radius, 0, 2 * Math.PI);
  context.fillStyle = color;
  context.fill();
}

// All three plots share the SNR range of -10 to 10 dB.
const snrTicks = () => [-10, -5, 0, 5, 10];
const rotTicks = snrTicks;
const boundTicks = snrTicks;
const formatDb = (db) => `${db < 0 ? '−' : ''}${Math.abs(db)}`;

function drawSnrComparison() {
  const rankOne = snrSamples.map((db) => [db, rankRate(2, 1, snrInLinearUnits(db))]);
  const rankTwo = snrSamples.map((db) => [db, rankRate(2, 2, snrInLinearUnits(db))]);
  const chart = drawAxes(snrPlot, snrMin, snrMax, snrTicks(snrPlot), 'SNR [dB]', rankTwo.at(-1)[1], formatDb);
  if (!chart) return;

  const crossing = 10 * Math.log10(2);
  const crossingRate = rankRate(2, 1, 2);
  strokeCurve(chart, [[crossing, 0], [crossing, crossingRate]], grid, [3, 3], 1);
  strokeCurve(chart, rankOne, ochre, [6, 4]);
  strokeCurve(chart, rankTwo, teal);
  drawMarker(chart, crossing, crossingRate, 3.5, ink);
  chart.context.fillStyle = ink;
  chart.context.fillText('3 dB', chart.x(crossing) + 7, chart.y(crossingRate) + 15);
}

let state;

function drawRotation() {
  if (!state) return;
  const { comparison, angleIndex } = state;
  const chart = drawAxes(rotationPlot, rotMin, rotMax, rotTicks(rotationPlot), 'SNR [dB]', comparison.bounds.at(-1), formatDb);
  if (!chart) return;

  const curve = (rates) => rotSamples.map((sample, index) => [sample, rates[index]]);
  // Faint curves for every few degrees; their upper envelope is the best angle at each SNR.
  for (let index = 0; index < comparison.ratesByAngle.length; index += familyStep * angleSamplesPerDegree) {
    strokeCurve(chart, curve(comparison.ratesByAngle[index]), familyColor, [], 1);
  }
  strokeCurve(chart, curve(comparison.bounds), ochre, [7, 4], 1.75);
  strokeCurve(chart, curve(comparison.ratesByAngle[angleIndex]), teal, [], 3);
}

// Orthographic view of the link: x is the transmit array's axis, y the other transverse
// axis, z the line of sight. The receiver rotates about z, from parallel (x) toward y.
const svgNs = 'http://www.w3.org/2000/svg';
const linkLength = 1.3;
const halfArray = 0.42;
const halfPlane = 0.58;
const yaw = 42 * Math.PI / 180;
const pitch = 14 * Math.PI / 180;

function project([x, y, z]) {
  const across = -z * Math.sin(yaw) + y * Math.cos(yaw);
  return [z * Math.cos(yaw) + y * Math.sin(yaw), x * Math.cos(pitch) + across * Math.sin(pitch)];
}

const planeCorners = (z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * halfPlane, y * halfPlane, z]);
const view = (() => {
  const points = [...planeCorners(0), ...planeCorners(linkLength)].map(project);
  const us = points.map(([u]) => u);
  const vs = points.map(([, v]) => v);
  const box = { left: 12, right: 368, top: 8, bottom: 160 };
  const scale = Math.min((box.right - box.left) / (Math.max(...us) - Math.min(...us)), (box.bottom - box.top) / (Math.max(...vs) - Math.min(...vs)));
  const uMid = (Math.max(...us) + Math.min(...us)) / 2;
  const vMid = (Math.max(...vs) + Math.min(...vs)) / 2;
  return { scale, toScreen: ([u, v]) => [(box.left + box.right) / 2 + (u - uMid) * scale, (box.top + box.bottom) / 2 - (v - vMid) * scale] };
})();
const screen = (point) => view.toScreen(project(point));

function svgElement(name, attributes) {
  const element = document.createElementNS(svgNs, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

const pathThrough = (points, close = false) => points.map((point, index) => `${index ? 'L' : 'M'}${screen(point).map((value) => value.toFixed(1)).join(' ')}`).join('') + (close ? 'Z' : '');

function arrayGroup(size, direction, z) {
  const group = svgElement('g', {});
  const end = (sign) => [sign * halfArray * direction[0], sign * halfArray * direction[1], z];
  group.append(svgElement('path', { d: pathThrough([end(-1), end(1)]), class: 'ula-array' }));
  const positions = Array.from({ length: size }, (_, index) => screen(end(2 * index / (size - 1) - 1)));
  const spacing = Math.hypot(positions[1][0] - positions[0][0], positions[1][1] - positions[0][1]);
  const radius = Math.min(4.5, spacing * 0.42);
  for (const [cx, cy] of positions) {
    const circle = svgElement('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: radius.toFixed(2), class: 'ula-element' });
    if (spacing < 9) circle.style.strokeWidth = '0';
    group.append(circle);
  }
  return group;
}

function drawGeometry(size, angle) {
  const theta = angle * Math.PI / 180;
  const rx = [Math.cos(theta), Math.sin(theta)];
  const ring = Array.from({ length: 73 }, (_, index) => {
    const phi = index * Math.PI / 36;
    return [halfArray * Math.cos(phi), halfArray * Math.sin(phi), linkLength];
  });
  const arcRadius = halfArray * 0.55;
  const arc = Array.from({ length: 31 }, (_, index) => {
    const phi = theta * index / 30;
    return [arcRadius * Math.cos(phi), arcRadius * Math.sin(phi), linkLength];
  });
  const [txLabelX, txLabelY] = screen([-halfPlane, 0, 0]);
  const [rxLabelX, rxLabelY] = screen([-halfPlane, 0, linkLength]);
  const label = (x, y, text) => {
    const element = svgElement('text', { x: x.toFixed(1), y: (y + 22).toFixed(1), 'text-anchor': 'middle' });
    element.textContent = text;
    return element;
  };

  geometry.replaceChildren(
    svgElement('path', { d: pathThrough(planeCorners(0), true), class: 'ula-plane' }),
    arrayGroup(size, [1, 0], 0),
    svgElement('path', { d: pathThrough([[0, 0, -0.15], [0, 0, linkLength + 0.15]]), class: 'ula-link' }),
    svgElement('path', { d: pathThrough(planeCorners(linkLength), true), class: 'ula-plane' }),
    svgElement('path', { d: pathThrough([[-halfArray, 0, linkLength], [halfArray, 0, linkLength]]), class: 'ula-ghost' }),
    svgElement('path', { d: pathThrough(ring), class: 'ula-ring' }),
    ...(angle > 0.5 ? [svgElement('path', { d: pathThrough(arc), class: 'ula-arc' })] : []),
    arrayGroup(size, rx, linkLength),
    label(txLabelX, txLabelY, 'Transmit'),
    label(rxLabelX, rxLabelY, 'Receive'),
  );
}

const selectedSize = () => Number(document.querySelector('input[name="ula-size"]:checked').value);

function update(announce = false) {
  const size = selectedSize();
  const angle = angleInput.valueAsNumber;
  const angleIndex = Math.round(angle * angleSamplesPerDegree);
  const comparison = comparisonFor(size);
  state = { comparison, angleIndex };

  angleOutput.value = `${angle}°`;
  angleInput.setAttribute('aria-valuetext', `${angle} degrees`);
  drawGeometry(size, angle);

  if (announce) {
    announcement.textContent = `${size} antennas per end, receiver rotated ${angle} degrees.`;
  }
  drawRotation();
}

angleInput.addEventListener('input', () => update());
angleInput.addEventListener('change', () => update(true));
for (const input of sizeInputs) input.addEventListener('change', () => update(true));

/* ---------- random splits under the ceiling ---------- */

const boundPlot = document.querySelector('#ula-bound-plot');
const boundReadout = document.querySelector('#ula-bound-readout');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const boundDraws = 1000;
const boundState = { size: 4, draws: [], envelope: null, bound: null, frame: 0, started: false };
const boundButton = document.querySelector('#ula-bound-redraw');

// Seeded, so every reader sees the same, representative set of splits for each size.
const splitSeeds = { 2: 247, 4: 164 };
function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
let splitRandom = mulberry32(1);

// Gamma(a) for a >= 1 (Marsaglia and Tsang), for Dirichlet samples.
function gammaSample(a) {
  const d = a - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x;
    let v;
    do {
      const u1 = splitRandom() || 1e-12;
      x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * splitRandom());
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = splitRandom();
    if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
  }
}
function dirichlet(count, alpha) {
  const g = Array.from({ length: count }, () => gammaSample(alpha));
  const total = g.reduce((a, b) => a + b, 0);
  return g.map((value) => value / total);
}

// One random split: r streams, gains summing to N^2 and powers summing to P, each Dirichlet(2).
function randomSplit(size) {
  const r = 1 + Math.floor(splitRandom() * size);
  const gains = dirichlet(r, 2).map((x) => x * size * size);
  const powers = dirichlet(r, 2);
  return Float64Array.from(linearBoundSamples, (snr) => gains.reduce((rate, gain, n) => rate + log2OnePlus(gain * powers[n] * snr), 0));
}

// The bound alone, before the reader asks for random splits.
function clearBound() {
  const size = Number(document.querySelector('input[name="ula-bound-size"]:checked').value);
  boundState.size = size;
  boundState.draws = [];
  boundState.envelope = new Float64Array(boundSamples.length);
  boundState.bound = linearBoundSamples.map((snr) => upperBound(size, snr));
  splitRandom = mulberry32(splitSeeds[size]);
}

function showBoundOnly() {
  clearBound();
  boundReadout.textContent = '';
  drawBound();
}

function resetBound() {
  clearBound();
  if (reduceMotion) addDraws(boundDraws);
  else if (!boundState.frame) boundState.frame = requestAnimationFrame(stepBound);
  drawBound();
}

function addDraws(count) {
  for (let k = 0; k < count && boundState.draws.length < boundDraws; k += 1) {
    const rates = randomSplit(boundState.size);
    boundState.draws.push(rates);
    rates.forEach((rate, index) => { if (rate > boundState.envelope[index]) boundState.envelope[index] = rate; });
  }
}

function stepBound() {
  addDraws(10);
  drawBound();
  boundState.frame = boundState.draws.length < boundDraws ? requestAnimationFrame(stepBound) : 0;
}

function drawBound() {
  const { draws, envelope, bound, size } = boundState;
  if (!bound) return;
  const chart = drawAxes(boundPlot, boundMin, boundMax, boundTicks(boundPlot), 'SNR [dB]', bound.at(-1), formatDb);
  if (!chart) return;
  const { context, x, y } = chart;
  // All random curves in one faint path.
  context.strokeStyle = 'rgba(0, 95, 89, 0.09)';
  context.lineWidth = 1;
  context.beginPath();
  for (const rates of draws) {
    rates.forEach((rate, index) => (index ? context.lineTo(x(boundSamples[index]), y(rate)) : context.moveTo(x(boundSamples[index]), y(rate))));
  }
  context.stroke();
  const curve = (rates) => boundSamples.map((sample, index) => [sample, rates[index]]);
  if (draws.length) strokeCurve(chart, curve(envelope), teal, [], 2.6);
  strokeCurve(chart, curve(bound), ochre, [7, 4], 1.75);
  // Where the bound switches to one more stream.
  context.fillStyle = ink;
  context.textAlign = 'center';
  let start = 0;
  const best = linearBoundSamples.map((snr) => {
    let r = 1;
    for (let k = 2; k <= size; k += 1) if (rankRate(size, k, snr) > rankRate(size, r, snr)) r = k;
    return r;
  });
  for (let index = 1; index <= best.length; index += 1) {
    if (index < best.length && best[index] === best[start]) continue;
    const mid = Math.floor((start + index - 1) / 2);
    const label = `${best[start]} stream${best[start] > 1 ? 's' : ''}`;
    // Up and to the left of the rising curve, so the label never crosses it.
    context.textAlign = 'right';
    if (index - start > 4) context.fillText(label, x(boundSamples[mid]) - 6, y(bound[mid]) - 8);
    start = index;
  }
  if (draws.length) {
    const worst = Math.min(...Array.from(envelope, (rate, index) => rate / bound[index]));
    boundReadout.textContent = `${draws.length} random splits. None exceeds the bound, and their envelope stays within ${Math.ceil(100 * (1 - worst))}% of it at every SNR.`;
  }
}

for (const input of document.querySelectorAll('input[name="ula-bound-size"]')) {
  input.addEventListener('change', () => (boundState.started ? resetBound() : showBoundOnly()));
}
// One run is enough: the seeds make it representative, so the button goes away afterwards.
boundButton.addEventListener('click', () => {
  boundState.started = true;
  document.querySelector('input[name="ula-bound-size"]:checked').focus();
  boundButton.hidden = true;
  resetBound();
});

/* ---------- random 2x2 geometries: the two gains always add up to 4 ---------- */

const sumPlot = document.querySelector('#ula-sum-plot');
const sumReadout = document.querySelector('#ula-sum-readout');
const sumState = { history: [], geometry: null, count: 0 };
// The line lambda_1 + lambda_2 = 4 appears once this many geometries are on the plot.
const SUM_REVEAL = 10;
const linkGrey = '#a3ada8';

function randomGeometry() {
  // Units of wavelength: antennas within an S-by-S square on each plane, planes 12 apart. The
  // aperture S varies from draw to draw (4 to 10): small apertures give nearly one stream.
  const S = 4 * 2.5 ** Math.random();
  const spot = (z) => [S * (Math.random() - 0.5), S * (Math.random() - 0.5), z];
  const tx = [spot(0), spot(0)];
  const rx = [spot(12), spot(12)];
  // h_ij = exp(-j 2 pi r_ij), unit magnitude for every pair.
  const phase = rx.map((r) => tx.map((t) => -2 * Math.PI * Math.hypot(r[0] - t[0], r[1] - t[1], r[2] - t[2])));
  // H^H H = [[2, z], [conj z, 2]] with z = h_1^H h_2, so the gains are 2 +- |z|.
  const zr = Math.cos(phase[0][1] - phase[0][0]) + Math.cos(phase[1][1] - phase[1][0]);
  const zi = Math.sin(phase[0][1] - phase[0][0]) + Math.sin(phase[1][1] - phase[1][0]);
  const m = Math.hypot(zr, zi);
  return { tx, rx, phase, gains: [2 + m, Math.max(0, 2 - m)] };
}

function newGeometry() {
  sumState.geometry = randomGeometry();
  sumState.history.push(sumState.geometry.gains);
  if (sumState.history.length > 400) sumState.history.shift();
  sumState.count += 1;
  const g = sumState.geometry.gains;
  const n = sumState.count;
  const pair = `Geometry ${n}: λ₁ = ${g[0].toFixed(2)} and λ₂ = ${g[1].toFixed(2)}`;
  sumReadout.textContent = n < SUM_REVEAL
    ? `${pair}. Generate ${SUM_REVEAL - n} more to see the pattern.`
    : `${pair}, which add up to ${(g[0] + g[1]).toFixed(2)}.`;
  drawSum();
}

function drawSum() {
  const context = sumPlot.getContext('2d');
  const width = sumPlot.clientWidth;
  if (!context || !width || !sumState.geometry) return;
  const density = window.devicePixelRatio || 1;
  // Wide screens: one row. Narrow screens: geometry and clocks on top, the gains below.
  const narrow = width < 560;
  const W = narrow ? 460 : 720;
  const H = narrow ? 570 : 300;
  sumPlot.style.aspectRatio = `${W} / ${H}`;
  const scale = width / W;
  sumPlot.width = Math.round(width * density);
  sumPlot.height = Math.round(width * H / W * density);
  context.setTransform(density * scale, 0, 0, density * scale, 0, 0);
  context.lineCap = 'round';
  const { tx, rx, phase, gains } = sumState.geometry;
  const label = (value, x, y, color = ink, size = 15, align = 'center', weight = '600') => {
    context.fillStyle = color;
    context.font = `${weight} ${size}px system-ui, sans-serif`;
    context.textAlign = align;
    context.textBaseline = 'middle';
    context.fillText(value, x, y);
  };
  const seg = (p, q, color, w = 1, dash = []) => {
    context.strokeStyle = color; context.lineWidth = w; context.setLineDash(dash);
    context.beginPath(); context.moveTo(p[0], p[1]); context.lineTo(q[0], q[1]); context.stroke(); context.setLineDash([]);
  };
  const disc = (c, r, fill, stroke, w = 1) => {
    context.beginPath(); context.arc(c[0], c[1], r, 0, 2 * Math.PI);
    if (fill) { context.fillStyle = fill; context.fill(); }
    if (stroke) { context.strokeStyle = stroke; context.lineWidth = w; context.stroke(); }
  };

  // Left: an oblique view of the two planes and the four links.
  const P = ([x, y, z]) => [40 + z * 13.5 + y * 4.5, 140 - x * 10.5 + y * 3.7];
  for (const z of [0, 12]) {
    const corners = [[-5.4, -5.4], [5.4, -5.4], [5.4, 5.4], [-5.4, 5.4]].map(([x, y]) => P([x, y, z]));
    context.beginPath(); corners.forEach((c, i) => (i ? context.lineTo(c[0], c[1]) : context.moveTo(c[0], c[1]))); context.closePath();
    context.fillStyle = 'rgba(0, 95, 89, 0.05)'; context.fill(); context.strokeStyle = grid; context.lineWidth = 1; context.stroke();
  }
  rx.forEach((r) => tx.forEach((t) => seg(P(t), P(r), linkGrey, 1.3)));
  // Each label goes on the side away from its partner, so close pairs stay readable.
  const away = (pts, k) => (P(pts[k])[1] <= P(pts[1 - k])[1] ? -12 : 13);
  tx.forEach((t, j) => { disc(P(t), 6.5, ink, '#fff', 1.4); label(`T${j + 1}`, P(t)[0] - 14, P(t)[1] + away(tx, j)); });
  rx.forEach((r, i) => { disc(P(r), 6.5, '#fff', ink, 2); label(`R${i + 1}`, P(r)[0] + 15, P(r)[1] + away(rx, i)); });
  label('Transmit', P([0, 0, 0])[0], 278, ink, 15, 'center', '500');
  label('Receive', P([0, 0, 12])[0], 278, ink, 15, 'center', '500');

  // Middle: the four entries as clocks, row R_i, column T_j.
  const cx0 = narrow ? 312 : 330; const cy0 = 110; const step = 88; const rad = 34;
  for (let j = 0; j < 2; j += 1) label(`T${j + 1}`, cx0 + j * step, 50);
  for (let i = 0; i < 2; i += 1) {
    label(`R${i + 1}`, cx0 - 58, cy0 + i * step);
    for (let j = 0; j < 2; j += 1) {
      const c = [cx0 + j * step, cy0 + i * step];
      disc(c, rad, '#fff', grid, 1.3);
      for (let k = 0; k < 12; k += 1) {
        const t = k * Math.PI / 6;
        seg([c[0] + 0.82 * rad * Math.cos(t), c[1] + 0.82 * rad * Math.sin(t)], [c[0] + 0.95 * rad * Math.cos(t), c[1] + 0.95 * rad * Math.sin(t)], grid, 1);
      }
      const t = phase[i][j];
      seg(c, [c[0] + 0.8 * rad * Math.cos(t), c[1] - 0.8 * rad * Math.sin(t)], ink, 3);
      disc(c, 3, ink);
    }
  }

  // Right: the gains (lambda_1, lambda_2) on the line where they add up to 4.
  const x0 = narrow ? 140 : 492; const y0 = narrow ? 530 : 250; const unit = 46;
  const X = (v) => x0 + unit * v;
  const Y = (v) => y0 - unit * v;
  context.font = '500 13px system-ui, sans-serif';
  for (let v = 0; v <= 4; v += 1) {
    seg([X(v), Y(0)], [X(v), Y(4.4)], v ? grid : ink, 1);
    seg([X(0), Y(v)], [X(4.4), Y(v)], v ? grid : ink, 1);
    if (v) { label(String(v), X(v), y0 + 14, ink, 13, 'center', '500'); label(String(v), x0 - 10, Y(v), ink, 13, 'right', '500'); }
  }
  label('λ₁', X(4.4) + 12, y0, ink, 15);
  label('λ₂', x0, Y(4.4) - 14, ink, 15);
  if (sumState.count >= SUM_REVEAL) {
    seg([X(4), Y(0)], [X(2), Y(2)], 'rgba(0, 95, 89, 0.7)', 2.4);
    seg([X(2), Y(2)], [X(0), Y(4)], 'rgba(0, 95, 89, 0.45)', 1.6, [5, 5]);
    label('λ₁ + λ₂ = 4', X(2.25) + 6, Y(2.25) - 12, teal, 13, 'left');
    label('4 + 0', X(4) + 6, Y(0) - 14, ink, 12, 'left', '500');
    label('2 + 2', X(2) - 8, Y(2) + 2, ink, 12, 'right', '500');
  }
  sumState.history.slice(0, -1).forEach((g) => disc([X(g[0]), Y(g[1])], 3, 'rgba(0, 95, 89, 0.45)'));
  disc([X(gains[0]), Y(gains[1])], 6.5, ochre, '#fff', 1.6);
}

document.querySelector('#ula-sum-new').addEventListener('click', newGeometry);

function drawCharts() {
  drawSnrComparison();
  drawRotation();
  drawBound();
  drawSum();
}

if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(drawCharts);
  observer.observe(snrPlot);
  observer.observe(rotationPlot);
  observer.observe(boundPlot);
  observer.observe(sumPlot);
} else {
  window.addEventListener('resize', drawCharts);
}
drawSnrComparison();
update();
// Start with a few geometries, so the plane is visible at once.
newGeometry();
// The random splits wait for the reader to ask for them.
showBoundOnly();
