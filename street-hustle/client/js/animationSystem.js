import { getState } from './state.js';

const particles = [];
let canvas;
let ctx;

function setupCanvas() {
  canvas = document.getElementById('fx-canvas');
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
}

function resize() {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * devicePixelRatio;
  canvas.height = rect.height * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function spawnFloatingText(x, y, text, color = '#ffd700') {
  particles.push({ type: 'text', x, y, text, color, life: 0, ttl: 60 });
}

function animateTapRipple(x, y) {
  particles.push({ type: 'ripple', x, y, life: 0, ttl: 30, radius: 0 });
}

function update() {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life += 1;
    if (p.life >= p.ttl) particles.splice(i, 1);
    if (p.type === 'ripple') p.radius = p.life * 2;
    if (p.type === 'text') p.y -= 0.6;
  }
}

function draw() {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p) => {
    if (p.type === 'ripple') {
      const alpha = 1 - p.life / p.ttl;
      ctx.strokeStyle = `rgba(255,215,0,${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.type === 'text') {
      const alpha = 1 - p.life / p.ttl;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.font = '16px Trebuchet MS';
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
    }
  });
}

function gameAnimationLoop() {
  update();
  draw();
  requestAnimationFrame(gameAnimationLoop);
}

export { setupCanvas, spawnFloatingText, animateTapRipple, gameAnimationLoop };
