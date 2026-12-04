'use strict';

const angleInput = document.querySelector('#ula-angle');
const snrInput = document.querySelector('#ula-snr');
const angleOutput = document.querySelector('#ula-angle-value');
const snrOutput = document.querySelector('#ula-snr-value');
const capacityOutput = document.querySelector('#ula-capacity');
const parallelOutput = document.querySelector('#ula-parallel');
const optimumOutput = document.querySelector('#ula-optimum');
const modeOutput = document.querySelector('#ula-modes');
const announcement = document.querySelector('#ula-announcement');
const bestButton = document.querySelector('#ula-best');
const resetButton = document.querySelector('#ula-reset');
const plot = document.querySelector('#ula-plot');
const context = plot.getContext('2d');

function linkAt(angle, snr) {
  const eta = Math.cos(angle * Math.PI / 180);
  const weak = 4 * Math.sin(Math.PI * eta / 4) ** 2;
  const strong = 4 - weak;
  // Two-mode water filling with a total power fraction of one.
  const weakPower = weak > 0 ? Math.max(0, (1 - (1 / weak - 1 / strong) / snr) / 2) : 0;
  const capacity = (Math.log1p(snr * strong * (1 - weakPower)) + Math.log1p(snr * weak * weakPower)) / Math.LN2;
  return { angle, strong, weak, capacity };
}

function compareAngles(snr) {
  const curve = Array.from({ length: 181 }, (_, index) => linkAt(index / 2, snr));
  const best = curve.reduce((optimum, sample) => sample.capacity > optimum.capacity ? sample : optimum);
  return { curve, best };
}

let state;

function drawPlot() {
  if (!context || !state) return;
  const width = plot.clientWidth;
  const height = plot.clientHeight;
  if (!width || !height) return;

  const density = window.devicePixelRatio || 1;
  plot.width = Math.round(width * density);
  plot.height = Math.round(height * density);
  context.setTransform(density, 0, 0, density, 0, 0);

  const left = 44;
  const right = width - 18;
  const top = 24;
  const bottom = height - 46;
  const bestCapacity = state.best.capacity;
  const capacityStep = bestCapacity > 5 ? 2 : bestCapacity > 1 ? 0.5 : bestCapacity > 0.2 ? 0.1 : 0.025;
  const ceiling = Math.ceil(bestCapacity / capacityStep) * capacityStep;
  const x = (angle) => left + (right - left) * angle / 90;
  const y = (capacity) => bottom - (bottom - top) * capacity / ceiling;

  context.font = '12px system-ui, sans-serif';
  context.fillStyle = '#505e59';
  context.strokeStyle = '#d7dcd3';
  context.textAlign = 'right';
  context.beginPath();
  for (let tick = 0; tick <= 4; tick += 1) {
    const level = ceiling * tick / 4;
    context.moveTo(left, y(level));
    context.lineTo(right, y(level));
    context.fillText(Number(level.toFixed(3)), left - 7, y(level) + 4);
  }
  context.stroke();

  context.textAlign = 'center';
  for (const angle of [0, 30, 60, 90]) {
    context.fillText(`${angle}°`, x(angle), bottom + 17);
  }
  context.fillText('Receiver tilt', (left + right) / 2, height - 6);
  context.textAlign = 'left';
  context.fillText('Capacity (bit/s/Hz)', left, 13);

  context.strokeStyle = '#005f59';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x(0), y(state.curve[0].capacity));
  for (const point of state.curve.slice(1)) {
    context.lineTo(x(point.angle), y(point.capacity));
  }
  context.stroke();

  context.beginPath();
  context.arc(x(state.current.angle), y(state.current.capacity), 4, 0, Math.PI * 2);
  context.fillStyle = '#005f59';
  context.fill();
  context.beginPath();
  context.arc(x(state.best.angle), y(bestCapacity), 7, 0, Math.PI * 2);
  context.strokeStyle = '#9b481c';
  context.stroke();
}

function update(announce = false) {
  const angle = angleInput.valueAsNumber;
  const snrDb = snrInput.valueAsNumber;
  const snr = 10 ** (snrDb / 10);
  const { curve, best } = compareAngles(snr);
  const current = linkAt(angle, snr);
  state = { curve, best, current };

  angleOutput.value = `${angle}°`;
  snrOutput.value = `${snrDb} dB`;
  angleInput.setAttribute('aria-valuetext', `${angle} degrees`);
  snrInput.setAttribute('aria-valuetext', `${snrDb} decibels`);
  capacityOutput.textContent = `${current.capacity.toFixed(3)} bit/s/Hz`;
  parallelOutput.textContent = `${curve[0].capacity.toFixed(3)} bit/s/Hz`;
  optimumOutput.textContent = `${best.angle}°`;
  modeOutput.textContent = `${current.strong.toFixed(2)} and ${current.weak.toFixed(2)}`;

  if (announce) {
    announcement.textContent = `Capacity ${capacityOutput.textContent}. Best tilt ${best.angle} degrees.`;
  }
  drawPlot();
}

for (const input of [angleInput, snrInput]) {
  input.addEventListener('input', () => update());
  input.addEventListener('change', () => update(true));
}

bestButton.addEventListener('click', () => {
  angleInput.value = state.best.angle;
  update(true);
});

resetButton.addEventListener('click', () => {
  angleInput.value = angleInput.defaultValue;
  snrInput.value = snrInput.defaultValue;
  update(true);
});

if ('ResizeObserver' in window) {
  new ResizeObserver(drawPlot).observe(plot);
} else {
  window.addEventListener('resize', drawPlot);
}
update();
