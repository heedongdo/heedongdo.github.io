(() => {
  const form = document.getElementById('irs-form');
  const sideInput = document.getElementById('irs-side');
  const frequencyInput = document.getElementById('irs-frequency');
  const sideValue = document.getElementById('irs-side-value');
  const frequencyValue = document.getElementById('irs-frequency-value');
  const spotValue = document.getElementById('irs-spot');
  const dofValue = document.getElementById('irs-dof');
  const status = document.getElementById('irs-status');
  const geometryCanvas = document.getElementById('irs-geometry');
  const profileCanvas = document.getElementById('irs-profile');

  const lightSpeed = 299792458;
  const transmitDistance = 4;
  const receiveDistance = 6;
  const transmitSide = .20;
  const receiveSide = .30;
  const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
  const colors = {
    accent: '#005f59',
    warm: '#9b481c',
    ink: '#202825',
    muted: '#505e59',
    guide: '#a3b0a7',
    grid: '#d7dcd3',
  };

  function line(context, fromX, fromY, toX, toY, color, width = 1) {
    context.beginPath();
    context.moveTo(fromX, fromY);
    context.lineTo(toX, toY);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }

  function label(context, text, x, y, color = colors.muted) {
    context.fillStyle = color;
    context.fillText(text, x, y);
  }

  function drawGeometry(side) {
    const context = geometryCanvas.getContext('2d');
    if (!context) return;

    const { width, height } = geometryCanvas;
    context.clearRect(0, 0, width, height);
    const transmitX = 84;
    const receiveX = width - 84;
    const surfaceX = transmitX + (receiveX - transmitX) * transmitDistance / (transmitDistance + receiveDistance);
    const axisY = 103;
    const transmitHalf = 32;
    const receiveHalf = transmitHalf * receiveDistance / transmitDistance;
    const surfaceHalf = 14 + 63 * side;

    context.setLineDash([6, 6]);
    line(context, 22, axisY, width - 22, axisY, colors.guide);
    context.setLineDash([]);

    const objectY = axisY - transmitHalf * .7;
    const imageY = axisY + receiveHalf * .7;
    for (const fraction of [-.88, 0, .88]) {
      const incidenceY = axisY + surfaceHalf * fraction;
      line(context, transmitX, objectY, surfaceX, incidenceY, colors.warm, 1.6);
      line(context, surfaceX, incidenceY, receiveX, imageY, colors.warm, 1.6);
    }

    line(context, transmitX, axisY - transmitHalf, transmitX, axisY + transmitHalf, colors.ink, 4);
    line(context, surfaceX, axisY - surfaceHalf, surfaceX, axisY + surfaceHalf, colors.accent, 7);
    line(context, receiveX, axisY - receiveHalf, receiveX, axisY + receiveHalf, colors.ink, 4);

    for (const [x, y] of [[transmitX, objectY], [receiveX, imageY]]) {
      context.beginPath();
      context.arc(x, y, 5, 0, 2 * Math.PI);
      context.fillStyle = colors.warm;
      context.fill();
    }

    context.textAlign = 'center';
    context.font = '600 20px system-ui, sans-serif';
    label(context, 'Transmitter', transmitX, 194);
    label(context, 'Surface', surfaceX, 194, colors.accent);
    label(context, 'Receiver', receiveX, 194);
    context.font = '19px system-ui, sans-serif';
    label(context, '4 m', (transmitX + surfaceX) / 2, 220);
    label(context, '6 m', (surfaceX + receiveX) / 2, 220);
  }

  function normalizedIntensity(offset, spotRadius) {
    const phase = Math.PI * offset / spotRadius;
    return phase === 0 ? 1 : (Math.sin(phase) / phase) ** 2;
  }

  function drawProfile(spotRadius) {
    const context = profileCanvas.getContext('2d');
    if (!context) return;

    const { width, height } = profileCanvas;
    context.clearRect(0, 0, width, height);
    const left = 60;
    const right = width - 28;
    const top = 27;
    const bottom = height - 58;
    const limit = receiveSide / 2;
    const screenX = (offset) => left + (offset + limit) * (right - left) / (2 * limit);
    const screenY = (intensity) => bottom - intensity * (bottom - top);

    context.font = '19px system-ui, sans-serif';
    context.textAlign = 'right';
    for (const level of [0, .5, 1]) {
      const y = screenY(level);
      line(context, left, y, right, y, colors.grid);
      label(context, String(level), left - 12, y + 6);
    }
    line(context, left, top, left, bottom, colors.guide);

    if (spotRadius <= limit) {
      context.setLineDash([5, 5]);
      for (const offset of [-spotRadius, spotRadius]) {
        const x = screenX(offset);
        line(context, x, top, x, bottom, colors.warm);
      }
      context.setLineDash([]);
    }

    context.beginPath();
    for (let pixel = left; pixel <= right; pixel += 1) {
      const offset = (pixel - left) * 2 * limit / (right - left) - limit;
      const y = screenY(normalizedIntensity(offset, spotRadius));
      if (pixel === left) context.moveTo(pixel, y);
      else context.lineTo(pixel, y);
    }
    context.strokeStyle = colors.accent;
    context.lineWidth = 3.2;
    context.stroke();

    context.textAlign = 'center';
    for (const [offset, text] of [[-limit, '−15'], [0, '0'], [limit, '15']]) {
      label(context, text, screenX(offset), bottom + 24);
    }
    label(context, 'Offset from focus (cm)', (left + right) / 2, height - 8);
  }

  function render(announce = false) {
    const sideCentimeters = sideInput.valueAsNumber;
    const frequencyGigahertz = frequencyInput.valueAsNumber;
    const side = sideCentimeters / 100;
    const wavelength = lightSpeed / (frequencyGigahertz * 1e9);
    const spotRadius = wavelength * receiveDistance / side;
    const angularExtent = Math.min((transmitSide / transmitDistance) ** 2, (receiveSide / receiveDistance) ** 2);
    const degreesOfFreedom = (side / wavelength) ** 2 * angularExtent;

    sideValue.value = `${sideCentimeters} cm`;
    frequencyValue.value = `${frequencyGigahertz} GHz`;
    sideInput.setAttribute('aria-valuetext', `${sideCentimeters} centimeters`);
    frequencyInput.setAttribute('aria-valuetext', `${frequencyGigahertz} gigahertz`);
    spotValue.textContent = `${(spotRadius * 100).toFixed(2)} cm`;
    dofValue.textContent = numberFormat.format(degreesOfFreedom);

    drawGeometry(side);
    drawProfile(spotRadius);
    if (announce) {
      status.textContent = `Spot half-width ${spotValue.textContent}. Approximately ${dofValue.textContent} spatial degrees of freedom.`;
    }
  }

  form.addEventListener('input', () => render());
  form.addEventListener('change', () => render(true));
  form.addEventListener('reset', () => requestAnimationFrame(() => render(true)));
  render();
})();
