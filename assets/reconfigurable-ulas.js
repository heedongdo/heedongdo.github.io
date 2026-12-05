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
const boundState = { size: 4, draws: [], envelope: null, bound: null, frame: 0 };

// Gamma(a) for a >= 1 (Marsaglia and Tsang), for Dirichlet samples.
function gammaSample(a) {
  const d = a - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x;
    let v;
    do {
      const u1 = Math.random() || 1e-12;
      x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * Math.random());
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = Math.random();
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
  const r = 1 + Math.floor(Math.random() * size);
  const gains = dirichlet(r, 2).map((x) => x * size * size);
  const powers = dirichlet(r, 2);
  return Float64Array.from(linearBoundSamples, (snr) => gains.reduce((rate, gain, n) => rate + log2OnePlus(gain * powers[n] * snr), 0));
}

function resetBound() {
  const size = Number(document.querySelector('input[name="ula-bound-size"]:checked').value);
  boundState.size = size;
  boundState.draws = [];
  boundState.envelope = new Float64Array(boundSamples.length);
  boundState.bound = linearBoundSamples.map((snr) => upperBound(size, snr));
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

for (const input of document.querySelectorAll('input[name="ula-bound-size"]')) input.addEventListener('change', resetBound);
document.querySelector('#ula-bound-redraw').addEventListener('click', resetBound);

/* ---------- random 3x3 geometries: the eigenvalues always add up to 9 ---------- */

const sumPlot = document.querySelector('#ula-sum-plot');
const sumReadout = document.querySelector('#ula-sum-readout');
const SUM_W = 720;
const SUM_H = 330;
const sumState = { history: [], geometry: null, yaw: 0.75, pitch: 0.42, count: 0 };
const antennaColors = ['#005f59', '#994519', '#2f5f86'];

function randomGeometry() {
  // Units of wavelength: antennas within an S-by-S square on each plane, planes 12 apart. The
  // aperture S varies from draw to draw (1.5 to 8.5): small apertures give nearly one stream.
  const S = 1.5 * 2 ** (2.5 * Math.random());
  const spot = (z) => [S * (Math.random() - 0.5), S * (Math.random() - 0.5), z];
  const tx = [0, 1, 2].map(() => spot(0));
  const rx = [0, 1, 2].map(() => spot(12));
  // h_ij = exp(-j 2 pi r_ij), unit magnitude for every pair.
  const phase = rx.map((r) => tx.map((t) => -2 * Math.PI * Math.hypot(r[0] - t[0], r[1] - t[1], r[2] - t[2])));
  // Eigenvalues of the Hermitian H^H H through its real 6x6 embedding (each appears twice).
  const re = (i, j) => [0, 1, 2].reduce((sum, k) => sum + Math.cos(phase[k][j] - phase[k][i]), 0);
  const im = (i, j) => [0, 1, 2].reduce((sum, k) => sum + Math.sin(phase[k][j] - phase[k][i]), 0);
  const big = Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => {
    const i = r % 3; const j = c % 3;
    if ((r < 3) === (c < 3)) return re(i, j);
    return r < 3 ? -im(i, j) : im(i, j);
  }));
  const eig = symmetricEigenvalues(big).sort((x, y) => y - x);
  const gains = [eig[0], eig[2], eig[4]].map((g) => Math.max(0, g));
  return { tx, rx, phase, gains };
}

function newGeometry() {
  sumState.geometry = randomGeometry();
  sumState.history.push(sumState.geometry.gains);
  if (sumState.history.length > 400) sumState.history.shift();
  sumState.count += 1;
  const g = sumState.geometry.gains;
  sumReadout.textContent = `Geometry ${sumState.count}: λ = (${g.map((x) => x.toFixed(2)).join(', ')}), which add up to ${(g[0] + g[1] + g[2]).toFixed(2)}.`;
  drawSum();
}

function drawSum() {
  const context = sumPlot.getContext('2d');
  const width = sumPlot.clientWidth;
  if (!context || !width || !sumState.geometry) return;
  const density = window.devicePixelRatio || 1;
  const scale = width / SUM_W;
  sumPlot.width = Math.round(width * density);
  sumPlot.height = Math.round(width * SUM_H / SUM_W * density);
  context.setTransform(density * scale, 0, 0, density * scale, 0, 0);
  context.lineCap = 'round';
  const { tx, rx, phase, gains } = sumState.geometry;
  const font = (size, weight = '') => `${weight} ${size}px system-ui, sans-serif`;
  const label = (value, x, y, color = ink, size = 13, align = 'center') => {
    context.fillStyle = color;
    context.font = font(size, '600');
    context.textAlign = align;
    context.textBaseline = 'middle';
    context.fillText(value, x, y);
  };
  const seg = (a, b, color, w = 1, dash = []) => {
    context.strokeStyle = color; context.lineWidth = w; context.setLineDash(dash);
    context.beginPath(); context.moveTo(a[0], a[1]); context.lineTo(b[0], b[1]); context.stroke(); context.setLineDash([]);
  };
  const disc = (c, r, fill, stroke, w = 1) => {
    context.beginPath(); context.arc(c[0], c[1], r, 0, 2 * Math.PI);
    if (fill) { context.fillStyle = fill; context.fill(); }
    if (stroke) { context.strokeStyle = stroke; context.lineWidth = w; context.stroke(); }
  };

  // Left: an oblique view of the two planes and the nine links.
  const P = ([x, y, z]) => [44 + z * 13 + y * 5.5, 165 - x * 13 + y * 4.5];
  for (const z of [0, 12]) {
    const corners = [[-4.4, -4.4], [4.4, -4.4], [4.4, 4.4], [-4.4, 4.4]].map(([x, y]) => P([x, y, z]));
    context.beginPath(); corners.forEach((c, i) => (i ? context.lineTo(c[0], c[1]) : context.moveTo(c[0], c[1]))); context.closePath();
    context.fillStyle = 'rgba(0, 95, 89, 0.05)'; context.fill(); context.strokeStyle = grid; context.lineWidth = 1; context.stroke();
  }
  rx.forEach((r) => tx.forEach((t, j) => seg(P(t), P(r), 'rgba(80, 94, 89, 0.28)', 1)));
  tx.forEach((t, j) => { disc(P(t), 5.5, antennaColors[j], '#fff', 1.2); label(`T${j + 1}`, P(t)[0] - 12, P(t)[1] - 10, antennaColors[j], 12); });
  rx.forEach((r, i) => { disc(P(r), 5.5, '#fff', ink, 1.8); label(`R${i + 1}`, P(r)[0] + 13, P(r)[1] - 10, ink, 12); });
  label('Transmit', P([0, 0, 0])[0], 300, ink, 13);
  label('Receive', P([0, 0, 12])[0], 300, ink, 13);

  // Middle: the nine entries as clocks, row R_i, column T_j.
  const cx0 = 312; const cy0 = 92; const step = 66; const rad = 25;
  for (let j = 0; j < 3; j += 1) label(`T${j + 1}`, cx0 + j * step, 36, antennaColors[j], 13);
  for (let i = 0; i < 3; i += 1) {
    label(`R${i + 1}`, cx0 - 50, cy0 + i * step, ink, 13);
    for (let j = 0; j < 3; j += 1) {
      const c = [cx0 + j * step, cy0 + i * step];
      disc(c, rad, '#fff', grid, 1.2);
      for (let k = 0; k < 12; k += 1) {
        const a = k * Math.PI / 6;
        seg([c[0] + 0.82 * rad * Math.cos(a), c[1] + 0.82 * rad * Math.sin(a)], [c[0] + 0.95 * rad * Math.cos(a), c[1] + 0.95 * rad * Math.sin(a)], grid, 1);
      }
      const a = phase[i][j];
      seg(c, [c[0] + 0.8 * rad * Math.cos(a), c[1] - 0.8 * rad * Math.sin(a)], antennaColors[j], 2.6);
      disc(c, 2.4, ink);
    }
  }

  // Right: the eigenvalue triplet in 3D, on the triangle where the gains add up to 9.
  const { yaw, pitch } = sumState;
  const s3 = 12.5; const ox = 594; const oy = 214;
  const Q = ([a, b, c]) => {
    const x1 = a * Math.cos(yaw) - b * Math.sin(yaw);
    const y1 = a * Math.sin(yaw) + b * Math.cos(yaw);
    return [ox + s3 * x1, oy - s3 * (c * Math.cos(pitch) - y1 * Math.sin(pitch))];
  };
  const axisEnd = 10;
  [[axisEnd, 0, 0], [0, axisEnd, 0], [0, 0, axisEnd]].forEach((e, k) => {
    seg(Q([0, 0, 0]), Q(e), ink, 1.2);
    const q = Q(e.map((v) => v * 1.1));
    label(`λ${'₁₂₃'[k]}`, q[0], q[1], ink, 13);
  });
  const tri = [[9, 0, 0], [0, 9, 0], [0, 0, 9]].map(Q);
  context.beginPath(); tri.forEach((c, i) => (i ? context.lineTo(c[0], c[1]) : context.moveTo(c[0], c[1]))); context.closePath();
  context.fillStyle = 'rgba(0, 95, 89, 0.10)'; context.fill(); context.strokeStyle = 'rgba(0, 95, 89, 0.55)'; context.lineWidth = 1.2; context.stroke();
  [[9, 0, 0], [0, 9, 0], [0, 0, 9]].forEach((v) => { const q = Q(v); label('9', q[0] + (q[0] < ox ? -8 : 8), q[1] + 9, C_MUTED, 11); });
  sumState.history.slice(0, -1).forEach((g) => disc(Q(g), 2.6, 'rgba(0, 95, 89, 0.5)'));
  const q = Q(gains);
  seg(Q([gains[0], gains[1], 0]), q, 'rgba(153, 69, 25, 0.5)', 1, [3, 3]);
  seg(Q([gains[0], 0, 0]), Q([gains[0], gains[1], 0]), 'rgba(153, 69, 25, 0.5)', 1, [3, 3]);
  disc(q, 5.5, ochre, '#fff', 1.4);
}

const C_MUTED = '#5d6964';
{
  let last = null;
  sumPlot.addEventListener('pointerdown', (event) => { last = [event.clientX, event.clientY]; sumPlot.setPointerCapture(event.pointerId); });
  sumPlot.addEventListener('pointermove', (event) => {
    if (!last) return;
    const k = SUM_W / sumPlot.clientWidth * 0.01;
    sumState.yaw += (event.clientX - last[0]) * k;
    sumState.pitch = Math.max(-0.2, Math.min(1.4, sumState.pitch + (event.clientY - last[1]) * k));
    last = [event.clientX, event.clientY];
    drawSum();
  });
  const up = () => { last = null; };
  sumPlot.addEventListener('pointerup', up);
  sumPlot.addEventListener('pointercancel', up);
}
document.querySelector('#ula-sum-new').addEventListener('click', newGeometry);
// Turn the 3D view slowly while the figure is on screen, until the reader drags it.
{
  let visible = false; let dragged = false; let before = 0;
  sumPlot.addEventListener('pointerdown', () => { dragged = true; });
  const spin = (now) => {
    if (visible && !dragged && !reduceMotion) {
      sumState.yaw += Math.min(0.05, (now - before) / 1000) * 0.25;
      drawSum();
    }
    before = now;
    requestAnimationFrame(spin);
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(sumPlot);
  requestAnimationFrame(spin);
}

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
for (let k = 0; k < 12; k += 1) newGeometry();
// Start drawing random splits when the figure first comes into view.
if ('IntersectionObserver' in window && !reduceMotion) {
  boundState.bound = linearBoundSamples.map((snr) => upperBound(boundState.size, snr));
  drawBound();
  const startObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    startObserver.disconnect();
    resetBound();
  }, { threshold: 0.3 });
  startObserver.observe(boundPlot);
} else resetBound();
