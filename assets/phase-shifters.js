(() => {
  const presetInput = document.getElementById('phase-preset');
  const angleInput = document.getElementById('phase-angle');
  const angleOutput = document.getElementById('phase-angle-value');
  const reset = document.getElementById('phase-reset');
  const plane = document.getElementById('phase-plane');
  const plot = document.getElementById('phase-plot');
  const projectionValue = document.getElementById('phase-projection');
  const perimeterValue = document.getElementById('phase-perimeter');
  const ratioValue = document.getElementById('phase-ratio');
  const lossValue = document.getElementById('phase-loss');
  const announcement = document.getElementById('phase-announcement');
  const turn = 2 * Math.PI;
  const teal = '#005f59';
  const ochre = '#965221';
  const gray = '#505e59';
  const unit = angle => [Math.cos(angle), Math.sin(angle)];
  const polygon = count => Array.from({ length: count }, (_, index) => unit(turn * index / count));
  const pointsByPreset = {
    'on-off': [[0, 0], [1, 0]],
    'two-bit': polygon(4),
    'three-bit': polygon(8),
    lossy: [[10, 0.9], [60, 0.75], [100, 0.9], [140, 0.9], [175, 0.5], [220, 0.8], [260, 0.7], [315, 0.8]]
      .map(([degrees, magnitude]) => unit(degrees * turn / 360).map(value => value * magnitude)),
  };

  function convexHull(points) {
    const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

    function half(ordered) {
      const boundary = [];
      for (const point of ordered) {
        while (boundary.length >= 2 && cross(boundary.at(-2), boundary.at(-1), point) <= 0) {
          boundary.pop();
        }
        boundary.push(point);
      }
      return boundary.slice(0, -1);
    }

    return [...half(sorted), ...half(sorted.reverse())];
  }

  function bestProjection(points, direction) {
    let best = direction;
    let value = 1;
    if (points) {
      value = -Infinity;
      for (const point of points) {
        const projection = point[0] * direction[0] + point[1] * direction[1];
        if (projection > value) {
          value = projection;
          best = point;
        }
      }
    }
    return { point: best, value };
  }

  function setup(canvas) {
    const context = canvas.getContext('2d');
    if (!context) return null;
    const density = Math.max(1, window.devicePixelRatio || 1);
    const width = Math.round(420 * density);
    const height = Math.round(280 * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(width / 420, 0, 0, height / 280, 0, 0);
    context.clearRect(0, 0, 420, 280);
    context.font = '14px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = gray;
    return context;
  }

  function line(context, points, color, width = 1, dash = []) {
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.setLineDash(dash);
    context.lineWidth = width;
    context.strokeStyle = color;
    context.stroke();
  }

  function dot(context, [x, y], radius, color) {
    context.beginPath();
    context.arc(x, y, radius, 0, turn);
    context.fillStyle = color;
    context.fill();
  }

  function drawPlane(points, hull, direction, best) {
    const context = setup(plane);
    if (!context) return;
    const center = [205, 143];
    const scale = 99;
    const project = ([x, y]) => [center[0] + scale * x, center[1] - scale * y];
    line(context, [project([-1.28, 0]), project([1.28, 0])], '#b4bcb4');
    line(context, [project([0, -1.19]), project([0, 1.19])], '#b4bcb4');
    context.fillText('Re', 348, 143);
    context.fillText('Im', 205, 15);
    context.beginPath();
    context.arc(...center, scale, 0, turn);
    context.strokeStyle = '#9fa9a2';
    context.setLineDash([4, 4]);
    context.stroke();
    context.setLineDash([]);

    const outline = hull ? hull.map(project) : polygon(150).map(project);
    context.beginPath();
    context.moveTo(...outline[0]);
    for (const point of outline.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fillStyle = '#cfe0d8';
    context.fill();
    context.strokeStyle = teal;
    context.lineWidth = 2;
    context.stroke();

    if (points) {
      for (const point of points) dot(context, project(point), 4, teal);
    }
    const [dx, dy] = direction;
    const foot = direction.map(value => value * best.value);
    const tip = project(direction.map(value => value * 1.15));
    line(context, [center, tip], ochre, 1.65);
    line(context, [project([dx * 1.04 - dy * 0.06, dy * 1.04 + dx * 0.06]), tip,
      project([dx * 1.04 + dy * 0.06, dy * 1.04 - dx * 0.06])], ochre, 1.65);
    line(context, [project(best.point), project(foot)], ochre, 1.5, [3, 3]);
    dot(context, project(best.point), 6, ochre);
  }

  function drawPlot(points, degrees, selectedValue, average) {
    const context = setup(plot);
    if (!context) return;
    const x = degrees => 48 + degrees * 0.93;
    const y = value => 232 - 191 * value;

    for (const value of [0, 0.25, 0.5, 0.75, 1]) {
      line(context, [[x(0), y(value)], [x(360), y(value)]], '#d3d9d1');
      context.fillText(value, 27, y(value));
    }
    for (const angle of [0, 90, 180, 270, 360]) {
      context.fillText(`${angle}°`, x(angle), 252);
    }
    const curve = Array.from({ length: 181 }, (_, index) => {
      const angle = 2 * index;
      const { value } = bestProjection(points, unit(angle * turn / 360));
      return [x(angle), y(value)];
    });
    line(context, [[x(0), y(average)], [x(360), y(average)]], ochre, 1.6, [6, 4]);
    line(context, curve, teal, 2.5);
    line(context, [[x(degrees), y(0)], [x(degrees), y(selectedValue)]], ochre, 1.6);
    dot(context, [x(degrees), y(selectedValue)], 5, ochre);
  }

  function update(announce = false) {
    const degrees = Number(angleInput.value);
    const direction = unit(degrees * turn / 360);
    const points = pointsByPreset[presetInput.value];
    const hull = points ? convexHull(points) : null;
    const perimeter = hull ? hull.reduce((sum, point, index) => {
      const next = hull[(index + 1) % hull.length];
      return sum + Math.hypot(next[0] - point[0], next[1] - point[1]);
    }, 0) : turn;
    const amplitudeRatio = perimeter / turn;
    const best = bestProjection(points, direction);

    angleOutput.textContent = `${degrees}°`;
    angleInput.setAttribute('aria-valuetext', `${degrees} degrees`);
    projectionValue.textContent = best.value.toFixed(3);
    perimeterValue.textContent = perimeter.toFixed(3);
    ratioValue.textContent = `${(100 * amplitudeRatio).toFixed(2)}%`;
    lossValue.textContent = `${(20 * Math.log10(1 / amplitudeRatio)).toFixed(2)} dB`;
    drawPlane(points, hull, direction, best);
    drawPlot(points, degrees, best.value, amplitudeRatio);

    if (announce) {
      announcement.textContent = `Best projection ${projectionValue.textContent}. Guaranteed amplitude ${ratioValue.textContent}. Worst-case power loss ${lossValue.textContent}.`;
    }
  }

  angleInput.addEventListener('input', () => update());
  angleInput.addEventListener('change', () => update(true));
  presetInput.addEventListener('change', () => update(true));
  reset.addEventListener('click', () => {
    angleInput.value = angleInput.defaultValue;
    presetInput.value = 'two-bit';
    update(true);
  });
  window.addEventListener('resize', () => update());
  update();
})();
