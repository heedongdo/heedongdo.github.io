'use strict';

const carrierGHz = 28;
const plot = document.querySelector('#squint-plot');
const context = plot.getContext('2d');
const bandwidth = document.querySelector('#squint-bandwidth');
const elements = document.querySelector('#squint-elements');
const angle = document.querySelector('#squint-angle');
const chains = document.querySelector('#squint-chains');
const inputs = [bandwidth, elements, angle, chains];
const reset = document.querySelector('#squint-reset');
const announcement = document.querySelector('#squint-announcement');
const alphaReadout = document.querySelector('#squint-alpha');
const thresholdReadout = document.querySelector('#squint-threshold');
const analogReadout = document.querySelector('#squint-analog-average');
const hybridReadout = document.querySelector('#squint-hybrid-average');
const colors = {
  hybrid: '#005f59',
  analog: '#9b481c',
  digital: '#536460',
  grid: '#dce4dc',
  ink: '#394640',
};

let model;

function dispersionFactor(bandwidthGHz, elementCount, steeringDegrees) {
  // The paper uses L = N d. In this example d = c / (2 f_c).
  return bandwidthGHz * elementCount * Math.sin(steeringDegrees * Math.PI / 180) / (2 * carrierGHz);
}

function steeringGain(elementCount, spatialOffset) {
  if (Math.abs(spatialOffset) < 1e-9) return 1;

  const phase = Math.PI * spatialOffset;
  const normalizedAmplitude = Math.sin(phase) / (elementCount * Math.sin(phase / elementCount));
  return normalizedAmplitude ** 2;
}

function beamspaceGain(elementCount, chainCount, spatialOffset) {
  if (chainCount === elementCount) return 1;

  // Integer offsets keep the beams orthogonal and retain the center beam.
  const firstBeam = -Math.floor((chainCount - 1) / 2);
  let power = 0;
  for (let beam = firstBeam; beam < firstBeam + chainCount; beam += 1) {
    power += steeringGain(elementCount, spatialOffset - beam);
  }
  return Math.min(power, 1);
}

function sampleBand(elementCount, chainCount, alpha) {
  const intervals = 400;
  const analog = [];
  const hybrid = [];
  let analogIntegral = 0;
  let hybridIntegral = 0;

  for (let index = 0; index <= intervals; index += 1) {
    const position = index / intervals - 0.5;
    const spatialOffset = position * alpha;
    const analogGain = steeringGain(elementCount, spatialOffset);
    const hybridGain = beamspaceGain(elementCount, chainCount, spatialOffset);
    const weight = index === 0 || index === intervals ? 0.5 : 1;
    analog.push(analogGain);
    hybrid.push(hybridGain);
    analogIntegral += weight * analogGain;
    hybridIntegral += weight * hybridGain;
  }

  return {
    analog,
    hybrid,
    analogMean: analogIntegral / intervals,
    hybridMean: hybridIntegral / intervals,
  };
}

function drawGainPlot() {
  if (!context || !model) return;

  const { width, height } = plot.getBoundingClientRect();
  if (width === 0 || height === 0) return;

  const pixelRatio = window.devicePixelRatio || 1;
  plot.width = Math.round(width * pixelRatio);
  plot.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const left = 43;
  const right = width - 18;
  const baseline = height - 46;
  const top = 18;
  const yAt = (gain) => baseline - gain * (baseline - top);
  const xAt = (fraction) => left + fraction * (right - left);
  context.font = '12px system-ui, sans-serif';
  context.fillStyle = colors.ink;
  context.textAlign = 'right';
  context.textBaseline = 'middle';
  context.lineWidth = 1;
  context.strokeStyle = colors.grid;

  for (let tick = 0; tick <= 4; tick += 1) {
    const gain = tick / 4;
    const y = yAt(gain);
    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(right, y);
    context.stroke();
    context.fillText(`${tick * 25}%`, left - 6, y);
  }

  context.beginPath();
  context.moveTo(xAt(0.5), top);
  context.lineTo(xAt(0.5), baseline);
  context.stroke();

  context.textAlign = 'center';
  const edge = (model.bandwidthGHz / 2).toFixed(1);
  context.fillText(`−${edge}`, left, baseline + 14);
  context.fillText('0', xAt(0.5), baseline + 14);
  context.fillText(`+${edge}`, right, baseline + 14);
  context.fillText('Offset from center frequency (GHz)', xAt(0.5), height - 11);

  function drawTrace(values, color, dash) {
    context.beginPath();
    context.strokeStyle = color;
    context.lineWidth = 2.2;
    context.setLineDash(dash);
    values.forEach((value, index) => {
      const x = xAt(index / (values.length - 1));
      const y = yAt(value);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
  }

  drawTrace([1, 1], colors.digital, [2, 4]);
  drawTrace(model.hybrid, colors.hybrid, []);
  drawTrace(model.analog, colors.analog, [7, 4]);
  context.setLineDash([]);
}

function update() {
  const bandwidthGHz = bandwidth.valueAsNumber;
  const elementCount = elements.valueAsNumber;
  const steeringDegrees = angle.valueAsNumber;
  chains.max = String(elementCount);
  const chainCount = chains.valueAsNumber;
  const alpha = dispersionFactor(bandwidthGHz, elementCount, steeringDegrees);
  const threshold = Math.max(1, Math.ceil(alpha));
  model = { bandwidthGHz, ...sampleBand(elementCount, chainCount, alpha) };

  const displays = [`${bandwidthGHz.toFixed(1)} GHz`, elementCount, `${steeringDegrees}°`, chainCount];
  inputs.forEach((input, index) => {
    document.querySelector(`#${input.id}-value`).value = String(displays[index]);
  });
  bandwidth.setAttribute('aria-valuetext', `${bandwidthGHz.toFixed(1)} gigahertz`);
  angle.setAttribute('aria-valuetext', `${steeringDegrees} degrees`);
  alphaReadout.textContent = alpha.toFixed(2);
  thresholdReadout.textContent = String(threshold);
  analogReadout.textContent = `${(100 * model.analogMean).toFixed(1)}%`;
  hybridReadout.textContent = `${(100 * model.hybridMean).toFixed(1)}%`;
  drawGainPlot();
}

function announce() {
  announcement.textContent = `Dispersion factor ${alphaReadout.textContent}. Rounded estimate ${thresholdReadout.textContent} RF chains. Average gain ${analogReadout.textContent} analog and ${hybridReadout.textContent} hybrid.`;
}

for (const input of inputs) {
  input.addEventListener('input', update);
  input.addEventListener('change', announce);
}

reset.addEventListener('click', () => {
  for (const input of inputs) input.value = input.defaultValue;
  update();
  announce();
});

if ('ResizeObserver' in window) {
  new ResizeObserver(drawGainPlot).observe(plot);
} else {
  window.addEventListener('resize', drawGainPlot);
}
update();
