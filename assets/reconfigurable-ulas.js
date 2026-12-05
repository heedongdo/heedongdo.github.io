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

/* ---------- the 2x2 gains versus spacing ---------- */

const splitPlot = document.querySelector('#ula-split-plot');
const spacingInput = document.querySelector('#ula-spacing');
const spacingOutput = document.querySelector('#ula-spacing-value');
// Eigenvalues of H^H H for the 2x2 parallel link at spacing d (in Rayleigh spacings).
const splitGains = (d) => {
  const c = Math.abs(Math.cos(Math.PI / 2 * d * d));
  return [2 + 2 * c, 2 - 2 * c];
};

function drawSplit() {
  const context = splitPlot.getContext('2d');
  const width = splitPlot.clientWidth;
  const height = splitPlot.clientHeight;
  if (!context || !width || !height) return;
  const density = window.devicePixelRatio || 1;
  splitPlot.width = Math.round(width * density);
  splitPlot.height = Math.round(height * density);
  context.setTransform(density, 0, 0, density, 0, 0);
  context.font = `${width < 400 ? 11 : 12}px system-ui, sans-serif`;

  const d = spacingInput.valueAsNumber;
  const [g1, g2] = splitGains(d);
  const left = 52;
  // Keep room on the right for the bar and its labels.
  const right = Math.min(width * 0.7, width - 132);
  const top = 18;
  const bottom = height - 46;
  const x = (value) => left + (right - left) * value / 2;
  const y = (value) => bottom - (bottom - top) * value / 4;

  // Grid, ticks and labels.
  context.strokeStyle = grid;
  context.fillStyle = ink;
  context.lineWidth = 1;
  context.textAlign = 'right';
  context.beginPath();
  for (let level = 0; level <= 4; level += 1) {
    context.moveTo(left, y(level));
    context.lineTo(right, y(level));
    context.fillText(String(level), left - 7, y(level) + 4);
  }
  context.stroke();
  context.textAlign = 'center';
  for (const tick of [0, 0.5, 1, 1.5, 2]) context.fillText(String(tick), x(tick), bottom + 17);
  context.fillText('Spacing / Rayleigh spacing', (left + right) / 2, height - 8);
  context.save();
  context.translate(14, (top + bottom) / 2);
  context.rotate(-Math.PI / 2);
  context.fillText('Stream gain', 0, 0);
  context.restore();

  // The two gains over the whole range.
  const samples = Array.from({ length: 201 }, (_, index) => index / 100);
  const chart = { context, x, y };
  strokeCurve(chart, samples.map((value) => [value, splitGains(value)[0]]), teal, [], 2.4);
  strokeCurve(chart, samples.map((value) => [value, splitGains(value)[1]]), ochre, [6, 4], 2.4);
  strokeCurve(chart, [[d, 0], [d, 4]], ink, [3, 3], 1);
  drawMarker(chart, d, g1, 4.5, teal);
  drawMarker(chart, d, g2, 4.5, ochre);

  // A bar of total height 4, split between the two streams.
  const barLeft = right + Math.min(52, Math.max(24, (width - right) * 0.25));
  const barWidth = Math.min(46, Math.max(30, (width - right) * 0.3));
  context.fillStyle = teal;
  context.fillRect(barLeft, y(g1), barWidth, y(0) - y(g1));
  context.fillStyle = ochre;
  context.globalAlpha = 0.85;
  context.fillRect(barLeft, y(4), barWidth, y(g1) - y(4));
  context.globalAlpha = 1;
  context.textAlign = 'left';
  context.fillStyle = teal;
  if (g1 > 0.3) context.fillText(`λ₁ = ${g1.toFixed(2)}`, barLeft + barWidth + 8, (y(0) + y(g1)) / 2 + 4);
  context.fillStyle = ochre;
  if (g2 > 0.3) context.fillText(`λ₂ = ${g2.toFixed(2)}`, barLeft + barWidth + 8, (y(g1) + y(4)) / 2 + 4);
  context.fillStyle = ink;
  context.textAlign = 'center';
  context.fillText('total 4', barLeft + barWidth / 2, top - 4 > 8 ? top - 4 : 10);
}

function updateSplit() {
  const d = spacingInput.valueAsNumber;
  const [g1, g2] = splitGains(d);
  spacingOutput.value = `${d.toFixed(2)} × Rayleigh spacing`;
  spacingInput.setAttribute('aria-valuetext', `${d.toFixed(2)} times the Rayleigh spacing: stream gains ${g1.toFixed(2)} and ${g2.toFixed(2)}`);
  drawSplit();
}
spacingInput.addEventListener('input', updateSplit);

function drawCharts() {
  drawSnrComparison();
  drawRotation();
  drawBound();
  drawSplit();
}

if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(drawCharts);
  observer.observe(snrPlot);
  observer.observe(rotationPlot);
  observer.observe(boundPlot);
  observer.observe(splitPlot);
} else {
  window.addEventListener('resize', drawCharts);
}
drawSnrComparison();
update();
updateSplit();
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
