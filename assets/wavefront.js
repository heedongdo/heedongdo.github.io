(() => {
  const distanceInput = document.getElementById('wavefront-range');
  const modelInput = document.getElementById('wavefront-model');
  const reset = document.getElementById('wavefront-reset');
  const distanceValue = document.getElementById('wavefront-range-value');
  const pathValue = document.getElementById('wavefront-path-excess');
  const phaseValue = document.getElementById('wavefront-phase');
  const errorValue = document.getElementById('wavefront-error');
  const strongValue = document.getElementById('wavefront-strong');
  const weakValue = document.getElementById('wavefront-weak');
  const strongBar = document.getElementById('wavefront-bar-strong');
  const weakBar = document.getElementById('wavefront-bar-weak');
  const announcement = document.getElementById('wavefront-announcement');
  const canvas = document.getElementById('wavefront-geometry');
  const context = canvas.getContext('2d');
  const spacing = 0.05;
  const wavelength = 299792458 / 300e9;
  const schematicWidth = 470;
  const schematicHeight = 248;

  function drawGeometry(distance) {
    if (!context) return;

    const density = Math.max(1, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(schematicWidth * density);
    const pixelHeight = Math.round(schematicHeight * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(pixelWidth / schematicWidth, 0, 0, pixelHeight / schematicHeight, 0, 0);
    context.clearRect(0, 0, schematicWidth, schematicHeight);

    const left = 60;
    const top = 74;
    const bottom = 164;
    const right = 228 + 176 * Math.log10(distance / 3);

    function segment(x0, y0, x1, y1, color, width, dash = []) {
      context.beginPath();
      context.moveTo(x0, y0);
      context.lineTo(x1, y1);
      context.strokeStyle = color;
      context.lineWidth = width;
      context.setLineDash(dash);
      context.stroke();
    }

    segment(left, top, right, bottom, '#9c521e', 2, [6, 5]);
    segment(left, bottom, right, top, '#9c521e', 2, [6, 5]);
    segment(left, top, right, top, '#005f59', 2);
    segment(left, bottom, right, bottom, '#005f59', 2);

    for (const [position, label] of [[left, 'Tx array'], [right, 'Rx array']]) {
      segment(position, top, position, bottom, '#aeb7ad', 5);
      for (const height of [top, bottom]) {
        context.beginPath();
        context.arc(position, height, 7.5, 0, 2 * Math.PI);
        context.fillStyle = '#005f59';
        context.fill();
        context.strokeStyle = '#fffdfa';
        context.lineWidth = 2;
        context.stroke();
      }

      context.fillStyle = '#202825';
      context.font = '600 16px system-ui, sans-serif';
      context.textAlign = 'center';
      context.fillText(label, position, 43);
      segment(position, 195, position, 208, '#69746f', 1);
    }

    segment(left, 201.5, right, 201.5, '#69746f', 1);
    context.fillStyle = '#505e57';
    context.font = '15px system-ui, sans-serif';
    context.fillText(`${distance.toFixed(1)} m`, (left + right) / 2, 230);
  }

  function update(announce = false) {
    const distance = Number(distanceInput.value);
    const spherical = spacing ** 2 / (Math.hypot(distance, spacing) + distance);
    const excessByModel = {
      spherical,
      parabolic: spacing ** 2 / (2 * distance),
      planar: 0,
    };
    const excess = excessByModel[modelInput.value];
    const lag = excess / wavelength;
    const lagError = 360 * Math.abs(excess - spherical) / wavelength;
    const correlation = Math.abs(Math.cos(2 * Math.PI * lag));
    const strong = 2 * (1 + correlation);
    const weak = 2 * (1 - correlation);

    distanceValue.textContent = `${distance.toFixed(1)} m`;
    distanceInput.setAttribute('aria-valuetext', `${distance.toFixed(1)} metres`);
    pathValue.textContent = `${(1e3 * excess).toFixed(3)} mm`;
    phaseValue.textContent = `${(360 * lag).toFixed(1)}°`;
    errorValue.textContent = lagError === 0 ? '0°' : `${lagError.toPrecision(3)}°`;
    strongValue.textContent = strong.toFixed(2);
    weakValue.textContent = weak.toFixed(2);
    strongBar.style.height = `${25 * strong}%`;
    weakBar.style.height = `${25 * weak}%`;
    drawGeometry(distance);

    if (announce) {
      announcement.textContent = `Phase lag ${phaseValue.textContent}. Stronger mode ${strongValue.textContent}. Weaker mode ${weakValue.textContent}.`;
    }
  }

  distanceInput.addEventListener('input', () => update());
  distanceInput.addEventListener('change', () => update(true));
  modelInput.addEventListener('change', () => update(true));
  reset.addEventListener('click', () => {
    distanceInput.value = distanceInput.defaultValue;
    modelInput.value = 'spherical';
    update(true);
  });
  window.addEventListener('resize', () => drawGeometry(Number(distanceInput.value)));
  update();
})();
