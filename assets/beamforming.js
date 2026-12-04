'use strict';

const plot = document.querySelector('#beamforming-plot');
const context = plot.getContext('2d');
const stateInput = document.querySelector('#beamforming-states');
const phaseInput = document.querySelector('#beamforming-phase');
const gainInput = document.querySelector('#beamforming-gain');
const stateValue = document.querySelector('#beamforming-states-value');
const phaseValue = document.querySelector('#beamforming-phase-value');
const gainValue = document.querySelector('#beamforming-gain-value');
const settingCount = document.querySelector('#beamforming-setting-count');
const vertexCount = document.querySelector('#beamforming-vertex-count');
const magnitudeValue = document.querySelector('#beamforming-best-magnitude');
const bestSetting = document.querySelector('#beamforming-best-setting');
const announcement = document.querySelector('#beamforming-announcement');
const reset = document.querySelector('#beamforming-reset');
const controls = [stateInput, phaseInput, gainInput];
const tolerance = 1e-10;
const turn = 2 * Math.PI;
let current;

function beamSettings(states, phase, gain) {
  const channels = [
    { magnitude: 1, phase: 0 },
    { magnitude: gain, phase },
    { magnitude: 0.55, phase: -72 },
  ];
  let sums = [{ x: 0, y: 0, shifts: [] }];

  for (const channel of channels) {
    const weights = Array.from({ length: states }, (_, index) => {
      const shift = index * 360 / states;
      const angle = (channel.phase + shift) * turn / 360;
      return {
        x: channel.magnitude * Math.cos(angle),
        y: channel.magnitude * Math.sin(angle),
        shift,
      };
    });
    sums = sums.flatMap((sum) => weights.map((weight) => ({
      x: sum.x + weight.x,
      y: sum.y + weight.y,
      shifts: [...sum.shifts, weight.shift],
    })));
  }
  return sums;
}

function crossProduct(a, b, c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function halfHull(points) {
  const boundary = [];
  for (const point of points) {
    while (boundary.length >= 2 &&
      crossProduct(boundary.at(-2), boundary.at(-1), point) <= tolerance) {
      boundary.pop();
    }
    boundary.push(point);
  }
  boundary.pop();
  return boundary;
}

function convexHull(points) {
  const unique = new Map();
  for (const point of points) {
    const key = `${Math.round(point.x / tolerance)},${Math.round(point.y / tolerance)}`;
    unique.set(key, point);
  }
  const sorted = [...unique.values()].sort((a, b) => a.x - b.x || a.y - b.y);
  return [...halfHull(sorted), ...halfHull(sorted.reverse())];
}

function farthestVertex(hull) {
  let farthest = hull[0];
  let distance = 0;
  for (const vertex of hull) {
    const candidate = Math.hypot(vertex.x, vertex.y);
    const isTied = Math.abs(candidate - distance) <= tolerance;
    if (candidate > distance + tolerance || (isTied && vertex.x > farthest.x)) {
      farthest = vertex;
      distance = candidate;
    }
  }
  return { farthest, distance };
}

function drawPlot() {
  if (!context || !current) return;

  const { width, height } = plot.getBoundingClientRect();
  if (!width || !height) return;

  const pixelRatio = window.devicePixelRatio || 1;
  plot.width = Math.round(width * pixelRatio);
  plot.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const originX = width / 2;
  const originY = height / 2;
  const scale = (Math.min(width, height) - 48) / 6.4;
  const screenX = (value) => originX + value * scale;
  const screenY = (value) => originY - value * scale;
  const edge = 3.2;

  context.lineWidth = 1;
  context.strokeStyle = '#e0e6e1';
  context.beginPath();
  for (let tick = -3; tick <= 3; tick += 1) {
    context.moveTo(screenX(tick), screenY(-edge));
    context.lineTo(screenX(tick), screenY(edge));
    context.moveTo(screenX(-edge), screenY(tick));
    context.lineTo(screenX(edge), screenY(tick));
  }
  context.stroke();

  context.strokeStyle = '#87948d';
  context.beginPath();
  context.moveTo(screenX(-edge), originY);
  context.lineTo(screenX(edge), originY);
  context.moveTo(originX, screenY(-edge));
  context.lineTo(originX, screenY(edge));
  context.stroke();

  context.fillStyle = '#59645f';
  context.font = '12px system-ui, sans-serif';
  context.textAlign = 'center';
  context.fillText('Real', screenX(edge) - 5, originY - 8);
  context.fillText('Imaginary', originX, screenY(edge) - 8);
  for (const tick of [-3, -2, -1, 1, 2, 3]) {
    context.fillText(String(tick), screenX(tick), screenY(-edge) + 15);
  }
  context.textAlign = 'right';
  for (const tick of [-3, -2, -1, 1, 2, 3]) {
    context.fillText(String(tick), screenX(-edge) - 4, screenY(tick) + 4);
  }

  context.beginPath();
  context.moveTo(screenX(current.hull[0].x), screenY(current.hull[0].y));
  for (const vertex of current.hull.slice(1)) {
    context.lineTo(screenX(vertex.x), screenY(vertex.y));
  }
  context.closePath();
  context.fillStyle = 'rgba(207, 231, 220, 0.62)';
  context.fill();
  context.strokeStyle = '#005f59';
  context.lineWidth = 2;
  context.stroke();

  const pointRadius = current.sums.length > 150 ? 1.8 : 3.4;
  context.fillStyle = '#479087';
  for (const point of current.sums) {
    context.beginPath();
    context.arc(screenX(point.x), screenY(point.y), pointRadius, 0, turn);
    context.fill();
  }

  const endX = screenX(current.farthest.x);
  const endY = screenY(current.farthest.y);
  context.strokeStyle = '#9b481c';
  context.lineWidth = 2.5;
  context.beginPath();
  context.moveTo(originX, originY);
  context.lineTo(endX, endY);
  context.stroke();

  context.fillStyle = '#202825';
  context.beginPath();
  context.arc(originX, originY, 2.8, 0, turn);
  context.fill();

  context.fillStyle = '#fffdfa';
  context.beginPath();
  context.arc(endX, endY, 5.2, 0, turn);
  context.fill();
  context.stroke();
}

function update() {
  const states = stateInput.valueAsNumber;
  const phase = phaseInput.valueAsNumber;
  const gain = gainInput.valueAsNumber;
  const sums = beamSettings(states, phase, gain);
  const hull = convexHull(sums);
  const { farthest, distance } = farthestVertex(hull);
  current = { sums, hull, farthest };

  stateValue.value = String(states);
  phaseValue.value = `${phase}°`;
  gainValue.value = gain.toFixed(2);
  phaseInput.setAttribute('aria-valuetext', `${phase} degrees`);
  gainInput.setAttribute('aria-valuetext', gainValue.value);
  settingCount.textContent = String(sums.length);
  vertexCount.textContent = String(hull.length);
  magnitudeValue.textContent = distance.toFixed(3);
  bestSetting.textContent = farthest.shifts.map((shift) =>
    `${Number(shift.toFixed(1))}°`).join(' / ');
  drawPlot();
}

function announce() {
  announcement.textContent = `${settingCount.textContent} phase settings, ${vertexCount.textContent} hull vertices, maximum magnitude ${magnitudeValue.textContent}.`;
}

for (const control of controls) {
  control.addEventListener('input', update);
  control.addEventListener('change', announce);
}

reset.addEventListener('click', () => {
  for (const control of controls) {
    control.value = control.defaultValue;
  }
  update();
  announce();
});

if ('ResizeObserver' in window) {
  new ResizeObserver(drawPlot).observe(plot);
} else {
  window.addEventListener('resize', drawPlot);
}
update();
