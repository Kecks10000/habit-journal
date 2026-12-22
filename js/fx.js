// Konfetti und kleine Tipp-Effekte, Form passend zum Design.
import { STAR } from './design.js';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const HEX = 'M0-9L8-4.500V4.500L0 9L-8 4.500V-4.500Z', PET = 'M0-9Q8 0 0 9Q-8 0 0-9Z';
let parts = [], raf = 0, cv = null;
function draw(g, p, design) {
  g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(p.s, p.s); g.globalAlpha = Math.min(1, p.life / 25); g.fillStyle = p.c;
  if (design === 'galaxie') g.fill(new Path2D(STAR)); else if (design === 'waben') g.fill(new Path2D(HEX)); else if (design === 'garten') g.fill(new Path2D(PET));
  else if (design === 'bubble' || design === 'glass') { g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.globalAlpha *= 0.7; g.beginPath(); g.arc(-2.5, -2.5, 1.8, 0, 7); g.fill(); }
  else if (design === 'arcade') { g.rotate(-p.r); g.fillRect(-5, -5, 10, 10); }
  else if (design === 'brutal') { g.fillStyle = '#000'; g.fillRect(-9, -9, 18, 18); g.fillStyle = p.c; g.fillRect(-6.5, -6.5, 13, 13); }
  else { g.beginPath(); g.moveTo(-8, -3); g.lineTo(7, -5); g.lineTo(8, 4); g.lineTo(-7, 3); g.fill(); }
  g.restore();
}
function loop(root, design) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (!cv) { cv = document.createElement('canvas'); cv.className = 'fx'; root.append(cv); }
  cv.width = root.clientWidth * dpr; cv.height = root.clientHeight * dpr; const g = cv.getContext('2d'); cancelAnimationFrame(raf);
  const step = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter((p) => p.life > 0 && p.y < root.clientHeight + 30);
    for (const p of parts) { p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.w; p.life--; draw(g, p, design); }
    if (parts.length) raf = requestAnimationFrame(step); else { cv.remove(); cv = null; }
  };
  raf = requestAnimationFrame(step);
}
const colors = (root) => [1, 2, 3, 4, 5].map((i) => root.style.getPropertyValue(`--a${i}`).trim());
export function rain(root, design, n = 170) {
  if (calm()) return; const c = colors(root), w = root.clientWidth;
  for (let i = 0; i < n; i++) parts.push({ x: Math.random() * w, y: -20 - Math.random() * 380, vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 3, g: 0.045, r: Math.random() * 6, w: (Math.random() - 0.5) * 0.2, s: 0.7 + Math.random() * 0.8, c: c[i % 5], life: 320 });
  loop(root, design);
}
export function burst(root, el, color, design) {
  if (calm()) return; const b = el.getBoundingClientRect(), o = root.getBoundingClientRect(), x = b.left - o.left + b.width / 2, y = b.top - o.top + b.height / 2, c = [color, color, ...colors(root)];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, v = 2.5 + Math.random() * 3; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, g: 0.13, r: a, w: 0.1, s: 0.5 + Math.random() * 0.5, c: c[i % c.length], life: 42 }); }
  loop(root, design);
}
