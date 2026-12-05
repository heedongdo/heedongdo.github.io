'use strict';

const sizeInput = document.querySelector('#ula-size');
const angleInput = document.querySelector('#ula-angle');
const snrInput = document.querySelector('#ula-snr');
const angleOutput = document.querySelector('#ula-angle-value');
const snrOutput = document.querySelector('#ula-snr-value');
const capacityOutput = document.querySelector('#ula-capacity');
const optimumOutput = document.querySelector('#ula-optimum');
const upperBoundOutput = document.querySelector('#ula-upper-bound');
const gapOutput = document.querySelector('#ula-gap');
const announcement = document.querySelector('#ula-announcement');
const bestButton = document.querySelector('#ula-best');
const resetButton = document.querySelector('#ula-reset');
const receiver = document.querySelector('#ula-rx-array');
const extraElements = document.querySelectorAll('.ula-element-extra');
const snrPlot = document.querySelector('#ula-snr-plot');
const rotationPlot = document.querySelector('#ula-plot');

const teal = '#005f59';
const ochre = '#994519';
const ink = '#505e59';
const grid = '#d7dcd3';
const snrInLinearUnits = (db) => 10 ** (db / 10);
const log2OnePlus = (value) => Math.log1p(value) / Math.LN2;
const rankRate = (size, rank, snr) => rank * log2OnePlus(size ** 2 * snr / rank ** 2);

function squaredGains(size, angle) {
  const eta = Math.cos(angle * Math.PI / 180);
  if (size === 2) {
    const weak = 4 * Math.sin(Math.PI * eta / 4) ** 2;
    return [4 - weak, weak];
  }

  // Rephase the Fresnel channel Gram matrix into a real symmetric Toeplitz
  // matrix. Its 4×4 mirror symmetry gives two 2×2 eigenvalue problems.
  const offDiagonal = (lag) => {
    const phase = Math.PI * eta * lag / size;
    return phase === 0 ? size : Math.sin(size * phase) / Math.sin(phase);
  };
  const a = offDiagonal(1);
  const b = offDiagonal(2);
  const c = offDiagonal(3);
  const gains = [];
  for (const sign of [1, -1]) {
    const mean = size + sign * (a + c) / 2;
    const split = Math.hypot((c - a) / 2, a + sign * b);
    gains.push(Math.max(0, mean + split), Math.max(0, mean - split));
  }
  return gains.sort((first, second) => second - first);
}

function capacityAt(size, angle, snr) {
  const gains = squaredGains(size, angle);
  let activeModes = 0;
  let inverseSum = 0;

  for (const gain of gains) {
    if (gain === 0) break;
    const inverse = 1 / gain;
    if (activeModes && (snr + inverseSum) / activeModes <= inverse) break;
    inverseSum += inverse;
    activeModes += 1;
  }

  const waterLevel = (snr + inverseSum) / activeModes;
  return gains.slice(0, activeModes).reduce((rate, gain) => rate + Math.log2(waterLevel * gain), 0);
}

function upperBound(size, snr) {
  const candidates = Array.from({ length: size }, (_, index) => rankRate(size, index + 1, snr));
  return Math.max(...candidates);
}

function rotationCurve(size, snr) {
  const points = Array.from({ length: 181 }, (_, index) => {
    const angle = index / 2;
    return { angle, rate: capacityAt(size, angle, snr) };
  });
  const best = points.reduce((optimum, sample) => sample.rate > optimum.rate ? sample : optimum);
  return { points, best };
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

  const left = 43;
  const right = width - 18;
  const top = 26;
  const bottom = height - 46;
  const step = niceStep(upper);
  const levels = Math.ceil(upper / step);
  const ceiling = step * levels;
  const x = (value) => left + (right - left) * (value - xMin) / (xMax - xMin);
  const y = (value) => bottom - (bottom - top) * value / ceiling;

  context.font = `${width < 400 ? 11 : 12}px system-ui, sans-serif`;
  context.fillStyle = ink;
  context.strokeStyle = grid;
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
  context.textAlign = 'left';
  context.fillText('Rate (bit/s/Hz)', left, 15);
  return { context, x, y };
}

function strokeCurve(chart, points, color, dash = []) {
  const { context, x, y } = chart;
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.setLineDash(dash);
  context.beginPath();
  for (const [index, [horizontal, vertical]] of points.entries()) {
    if (index === 0) context.moveTo(x(horizontal), y(vertical));
    else context.lineTo(x(horizontal), y(vertical));
  }
  context.stroke();
  context.setLineDash([]);
}

function drawMarker(chart, horizontal, vertical, radius, color, ring = false) {
  const { context, x, y } = chart;
  context.beginPath();
  context.arc(x(horizontal), y(vertical), radius, 0, 2 * Math.PI);
  if (ring) {
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.stroke();
  } else {
    context.fillStyle = color;
    context.fill();
  }
}

function drawSnrComparison() {
  const snrValues = Array.from({ length: 141 }, (_, index) => -15 + index / 4);
  const rankOne = snrValues.map((db) => [db, rankRate(2, 1, snrInLinearUnits(db))]);
  const rankTwo = snrValues.map((db) => [db, rankRate(2, 2, snrInLinearUnits(db))]);
  const ticks = snrPlot.clientWidth < 400 ? [-15, -5, 5, 15, 20] : [-15, -10, -5, 0, 5, 10, 15, 20];
  const chart = drawAxes(snrPlot, -15, 20, ticks, 'SNR (dB)', rankTwo.at(-1)[1], String);
  if (!chart) return;

  const crossing = 10 * Math.log10(2);
  const crossingRate = rankRate(2, 1, 2);
  strokeCurve(chart, [[crossing, 0], [crossing, crossingRate]], grid, [3, 3]);
  strokeCurve(chart, rankOne, ochre, [6, 4]);
  strokeCurve(chart, rankTwo, teal);
  drawMarker(chart, crossing, crossingRate, 3.5, ink);
  chart.context.fillText('3.01 dB', chart.x(crossing) + 7, chart.y(crossingRate) + 15);
}

let state;

function drawRotation() {
  if (!state) return;
  const chart = drawAxes(rotationPlot, 0, 90, [0, 30, 60, 90], 'Receiver tilt', state.bound, (value) => `${value}°`);
  if (!chart) return;

  strokeCurve(chart, [[0, state.bound], [90, state.bound]], ochre, [6, 4]);
  strokeCurve(chart, state.points.map(({ angle, rate }) => [angle, rate]), teal);
  drawMarker(chart, state.best.angle, state.best.rate, 6, teal, true);
  drawMarker(chart, state.angle, state.rate, 4, teal);
}

function drawCharts() {
  drawSnrComparison();
  drawRotation();
}

const formatRate = (rate) => `${rate.toFixed(3)} bit/s/Hz`;
const initialSize = sizeInput.value;

function update(announce = false) {
  const size = Number(sizeInput.value);
  const angle = angleInput.valueAsNumber;
  const snrDb = snrInput.valueAsNumber;
  const snr = snrInLinearUnits(snrDb);
  const { points, best } = rotationCurve(size, snr);
  const rate = capacityAt(size, angle, snr);
  const bound = upperBound(size, snr);
  state = { angle, rate, bound, points, best };

  angleOutput.value = `${angle}°`;
  snrOutput.value = `${snrDb} dB`;
  angleInput.setAttribute('aria-valuetext', `${angle} degrees`);
  snrInput.setAttribute('aria-valuetext', `${snrDb} decibels`);
  capacityOutput.textContent = formatRate(rate);
  optimumOutput.textContent = `${best.angle}° · ${formatRate(best.rate)}`;
  upperBoundOutput.textContent = formatRate(bound);
  gapOutput.textContent = formatRate(Math.max(0, bound - best.rate));
  receiver.setAttribute('transform', `rotate(${angle} 313 65)`);
  for (const antenna of extraElements) {
    antenna.style.display = size === 2 ? 'none' : '';
  }

  if (announce) {
    announcement.textContent = `Rate ${formatRate(rate)} at ${angle} degrees. Best sampled tilt ${best.angle} degrees with rate ${formatRate(best.rate)}. Upper bound ${formatRate(bound)}.`;
  }
  drawRotation();
}

for (const input of [angleInput, snrInput]) {
  input.addEventListener('input', () => update());
  input.addEventListener('change', () => update(true));
}
sizeInput.addEventListener('change', () => update(true));
bestButton.addEventListener('click', () => {
  angleInput.value = state.best.angle;
  update(true);
});
resetButton.addEventListener('click', () => {
  sizeInput.value = initialSize;
  angleInput.value = angleInput.defaultValue;
  snrInput.value = snrInput.defaultValue;
  update(true);
});

if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(drawCharts);
  observer.observe(snrPlot);
  observer.observe(rotationPlot);
} else {
  window.addEventListener('resize', drawCharts);
}
drawSnrComparison();
update();
