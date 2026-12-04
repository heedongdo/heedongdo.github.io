const diagram = document.querySelector('#hero-wavefront');

function drawWavefront() {
  const width = diagram.clientWidth;
  const height = diagram.clientHeight;
  if (!width || !height) return;

  const pixelRatio = window.devicePixelRatio || 1;
  diagram.width = Math.round(width * pixelRatio);
  diagram.height = Math.round(height * pixelRatio);
  const context = diagram.getContext('2d');
  context.scale(pixelRatio, pixelRatio);

  const originX = width * .18;
  const receiverX = width * .76;
  const centerY = height * .48;
  const receiverStep = height * .115;
  const textSize = width < 380 ? 10 : 12;

  context.strokeStyle = '#d7e1d7';
  context.lineWidth = 1;
  const gridStep = width / 12;
  context.beginPath();
  for (let x = gridStep; x < width; x += gridStep) {
    context.moveTo(x, 0);
    context.lineTo(x, height);
  }
  for (let y = gridStep; y < height; y += gridStep) {
    context.moveTo(0, y);
    context.lineTo(width, y);
  }
  context.stroke();

  for (let index = 1; index <= 6; index += 1) {
    context.strokeStyle = index === 5 ? '#14746b' : '#9db9ae';
    context.lineWidth = index === 5 ? 2 : 1;
    context.beginPath();
    context.arc(originX, centerY, width * (.088 * index + .11), -.75, .75);
    context.stroke();
  }

  context.lineWidth = 1.2;
  context.strokeStyle = '#7b948a';
  context.setLineDash([4, 5]);
  for (const index of [-2, 0, 2]) {
    context.beginPath();
    context.moveTo(originX, centerY);
    context.lineTo(receiverX, centerY + index * receiverStep);
    context.stroke();
  }
  context.setLineDash([]);

  context.strokeStyle = '#005f59';
  context.beginPath();
  context.moveTo(receiverX, centerY - receiverStep * 2.4);
  context.lineTo(receiverX, centerY + receiverStep * 2.4);
  context.stroke();
  context.fillStyle = '#005f59';
  context.beginPath();
  context.arc(originX, centerY, 5, 0, Math.PI * 2);
  context.fill();

  for (let index = -2; index <= 2; index += 1) {
    const y = centerY + index * receiverStep;
    context.fillStyle = '#e8eee7';
    context.fillRect(receiverX - 3.5, y - 3.5, 7, 7);
    context.strokeRect(receiverX - 3.5, y - 3.5, 7, 7);
  }

  context.fillStyle = '#35544b';
  context.font = `600 ${textSize}px system-ui, sans-serif`;
  context.textAlign = 'center';
  context.fillText('Transmitter', originX, centerY + 27);
  context.fillText('Receiver array', receiverX, centerY + receiverStep * 2.4 + 22);
}

new ResizeObserver(drawWavefront).observe(diagram);
