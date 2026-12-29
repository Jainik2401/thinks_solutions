import * as THREE from 'three';

// Draws a made-up app interface for a device screen. No real data is shown.
export function screenTexture(width, height, phone) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const box = (x, y, w, h, r, fill) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const text = (value, x, y, size, fill, weight = 700) => {
    ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = fill;
    ctx.fillText(value, x, y);
  };
  const sky = ctx.createLinearGradient(0, 0, width, height);
  sky.addColorStop(0, '#0a2d6b');
  sky.addColorStop(1, '#00102a');
  box(0, 0, width, height, phone ? 70 : 24, sky);

  if (phone) {
    box(width / 2 - 70, 24, 140, 36, 18, '#000');
    text('Good morning', 40, 140, 44, '#fff');
    text('3 ideas ready', 40, 188, 28, '#9fb6e8', 400);
    ['#ff7a00', '#ffffff1f', '#ffffff1f'].forEach((fill, i) => {
      const y = 230 + i * 190;
      box(32, y, width - 64, 170, 34, fill);
      box(64, y + 36, 56, 56, 28, '#fff');
      box(64, y + 112, width * 0.55, 16, 8, '#ffffffb0');
      box(64, y + 138, width * 0.35, 12, 6, '#ffffff60');
    });
    box(32, height - 150, width - 64, 96, 48, '#fff');
    text('Ask anything…', 70, height - 90, 30, '#667', 400);
  } else {
    box(30, 30, 240, height - 60, 26, '#ffffff14');
    text('thinks', 64, 100, 46, '#fff');
    [0, 1, 2, 3, 4].forEach((i) => box(64, 150 + i * 66, i ? 140 : 170, 22, 11, i ? '#ffffff45' : '#ff7a00'));
    text('Your ideas, in motion', 310, 110, 50, '#fff');
    ['#ff7a00', '#ffffff1f', '#ffffff1f'].forEach((fill, i) => {
      const x = 310 + i * 296;
      box(x, 150, 276, 170, 26, fill);
      box(x + 28, 186, 110, 16, 8, '#ffffffa0');
      box(x + 28, 232, 180, 44, 12, '#ffffffe0');
    });
    box(310, 345, 868, height - 385, 26, '#ffffff12');
    const bottom = height - 75;
    const line = (colour, lift, phase) => {
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = 345 + i * 10;
        const y = bottom - lift - i * 2.2 - Math.sin(i / 7 + phase) * 45;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.stroke();
    };
    line('#ff7a00', 80, 0);
    line('#7aa8ff', 40, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
