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
const band = 'rgba(0, 95, 89, 0.09)';
const nearBestRatio = 0.99;
const snrInLinearUnits = (db) => 10 ** (db / 10);
const log2OnePlus = (value) => Math.log1p(value) / Math.LN2;
const rankRate = (size, rank, snr) => rank * log2OnePlus(size ** 2 * snr / rank ** 2);
const snrMin = -15;
const snrMax = 20;
const snrSamplesPerDb = 4;
const snrSamples = Array.from({ length: (snrMax - snrMin) * snrSamplesPerDb + 1 }, (_, index) => snrMin + index / snrSamplesPerDb);
const linearSnrSamples = snrSamples.map(snrInLinearUnits);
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
    return Float64Array.from(linearSnrSamples, (snr) => capacity(gains, snr));
  });
  const bestRates = linearSnrSamples.map((_, snrIndex) => {
    let best = 0;
    for (const rates of ratesByAngle) best = Math.max(best, rates[snrIndex]);
    return best;
  });
  const bounds = linearSnrSamples.map((snr) => upperBound(size, snr));
  const comparison = { ratesByAngle, bestRates, bounds };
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

const snrTicks = (canvas) => (canvas.clientWidth < 400 ? [-15, -5, 5, 15] : [-15, -10, -5, 0, 5, 10, 15, 20]);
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

// Contiguous SNR ranges, as [first, last] sample indices, where the rate is near the best angle.
function nearBestRuns(rates, bestRates) {
  const runs = [];
  let start = -1;
  for (let index = 0; index <= rates.length; index += 1) {
    const near = index < rates.length && rates[index] >= nearBestRatio * bestRates[index];
    if (near && start < 0) start = index;
    if (!near && start >= 0) {
      runs.push([start, index - 1]);
      start = -1;
    }
  }
  return runs;
}

function describeRuns(runs) {
  if (!runs.length) return 'no SNR shown';
  const last = snrSamples.length - 1;
  return runs.map(([first, end]) => {
    const low = formatDb(snrSamples[first]);
    const high = formatDb(snrSamples[end]);
    if (first === 0 && end === last) return 'every SNR shown';
    if (first === 0) return `SNR below ${high} dB`;
    if (end === last) return `SNR above ${low} dB`;
    return `${low} to ${high} dB`;
  }).join(', ');
}

let state;

function drawRotation() {
  if (!state) return;
  const { comparison, angleIndex, runs } = state;
  const chart = drawAxes(rotationPlot, snrMin, snrMax, snrTicks(rotationPlot), 'SNR [dB]', comparison.bounds.at(-1), formatDb);
  if (!chart) return;

  const halfStep = 0.5 / snrSamplesPerDb;
  chart.context.fillStyle = band;
  for (const [first, end] of runs) {
    const from = chart.x(Math.max(snrMin, snrSamples[first] - halfStep));
    const to = chart.x(Math.min(snrMax, snrSamples[end] + halfStep));
    chart.context.fillRect(from, chart.top, to - from, chart.bottom - chart.top);
  }

  const curve = (rates) => snrSamples.map((sample, index) => [sample, rates[index]]);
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
  const runs = nearBestRuns(comparison.ratesByAngle[angleIndex], comparison.bestRates);
  state = { comparison, angleIndex, runs };

  const description = describeRuns(runs);
  angleOutput.value = `${angle}°`;
  angleInput.setAttribute('aria-valuetext', `${angle} degrees`);
  drawGeometry(size, angle);

  if (announce) {
    announcement.textContent = `${size} antennas per end, receiver rotated ${angle} degrees. Within 1% of the best angle for ${description.replaceAll('−', 'minus ')}.`;
  }
  drawRotation();
}

angleInput.addEventListener('input', () => update());
angleInput.addEventListener('change', () => update(true));
for (const input of sizeInputs) input.addEventListener('change', () => update(true));

function drawCharts() {
  drawSnrComparison();
  drawRotation();
}

if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(drawCharts);
  observer.observe(snrPlot);
  observer.observe(rotationPlot);
} else {
  window.addEventListener('resize', drawCharts);
}
drawSnrComparison();
update();
