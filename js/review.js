// Jahresrückblick als Bild (1080 × 1920). Enthält nur Zahlen, keine Notizen.
import * as D from './dates.js';
import * as X from './stats.js';
import { stageAttrs, on, STAR } from './design.js';
const FF = { mono: 'ui-monospace,Menlo,Consolas,monospace', serif: 'ui-serif,"New York",Georgia,serif', helv: '"Helvetica Neue",Helvetica,Arial,sans-serif', schmal: '"Avenir Next Condensed","DIN Condensed",Bahnschrift,"Arial Narrow",sans-serif', system: '-apple-system,"SF Pro Display","Segoe UI",sans-serif', rund: 'ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Segoe UI",sans-serif', hand: '"Bradley Hand","Segoe Print",cursive', comic: '"Chalkboard SE","Comic Sans MS",cursive', pixel: '"Habit Pixel",monospace', futura: 'Futura,"Avenir Next","Century Gothic",sans-serif', block: '"HelveticaNeue-CondensedBlack","Avenir Next Condensed","Arial Black",Impact,sans-serif', schreib: '"American Typewriter","Courier New",monospace' };
export async function drawReview(cv, x, [, name, a, b]) {
  if (x.R.font === 'pixel') await document.fonts.load('40px "Habit Pixel"').catch(() => {});
  const g = cv.getContext('2d'), { S, B, R } = x, v = stageAttrs(R).vars, W = 1080, Hh = 1920, F = FF[R.font], c = (i) => v[`--a${i}`], ds = X.between(B, a, b), hard = ['brutal', 'arcade', 'mono', 'raster', 'terminal'].includes(R.design), k = R.font === 'pixel' ? 0.8 : R.font === 'block' ? 0.9 : 1;
  const card = v['--card'], ink = v['--ink'], sub = v['--sub'];
  const T = (s, px, py, size, col = v['--ink'], al = 'left', w = 700, max) => { g.font = `${w} ${size * k}px ${F}`; g.textAlign = al; g.fillStyle = col; g.fillText(s, px, py, max); };
  const box = (px, py, w, h, fill, r = 44) => { g.beginPath(); hard ? g.rect(px, py, w, h) : g.roundRect(px, py, w, h, r); g.fillStyle = fill; g.fill(); if (hard) { g.lineWidth = 7; g.strokeStyle = R.design === 'arcade' ? c(1) : v['--ink']; g.stroke(); } else if (R.calm && fill === card) { g.lineWidth = 2; g.strokeStyle = sub; g.globalAlpha = 0.4; g.stroke(); g.globalAlpha = 1; } };
  g.clearRect(0, 0, W, Hh);
  const bg = g.createLinearGradient(0, 0, W, Hh); bg.addColorStop(0, v['--bg']); bg.addColorStop(1, v['--bg2']); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  let s = 11; const rn = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < (R.calm ? 0 : R.design === 'galaxie' ? 130 : 34); i++) { // Muster passend zum Design
    const px = rn() * W, py = rn() * Hh, q = rn(); g.save(); g.translate(px, py); g.fillStyle = c((i % 5) + 1); g.globalAlpha = R.design === 'galaxie' ? 0.8 : 0.32;
    if (R.design === 'galaxie') { g.scale(0.4 + q, 0.4 + q); g.fill(new Path2D(STAR)); } else if (R.design === 'waben') { g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo((40 + q * 90) * Math.sin((j * Math.PI) / 3), (40 + q * 90) * Math.cos((j * Math.PI) / 3)); g.fill(); } else if (hard) g.fillRect(0, 0, 30 + q * 120, 30 + q * 120); else if (R.design === 'garten') { for (let j = 0; j < 6; j++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, -34, 17, 28, 0, 0, 7); g.fill(); } } else { g.beginPath(); g.arc(0, 0, 24 + q * 110, 0, 7); g.fill(); }
    g.restore();
  }
  const L = 70, CW = W - 140;
  box(L, 90, CW, 210, card); T(`Mein Rückblick ${name}`, W / 2, 190, 72, ink, 'center', 800, CW - 60); T(`${D.short(a)} ${a.slice(0, 4)} bis ${D.short(b < x.T ? b : x.T)} ${(b < x.T ? b : x.T).slice(0, 4)}`, W / 2, 256, 36, sub, 'center', 500, CW - 60);
  const cnt = ds.filter((o) => o.counts), p = X.rate(ds);
  [[String(X.ticks(ds)), 'Häkchen', 1], [p === null ? '–' : X.pct(p), 'Quote', 2], [String(cnt.length), 'Tage', 3]].forEach(([n, t, i], j) => { const px = L + j * ((CW + 30) / 3), w = (CW - 60) / 3; box(px, 340, w, 230, c(i)); T(n, px + w / 2, 460, 92, on(c(i)), 'center', 800, w - 30); T(t, px + w / 2, 525, 38, on(c(i)), 'center', 600, w - 30); });
  // Heatmap: eine Zeile je Monat
  box(L, 610, CW, 560, card); const ms = []; for (let m = D.ym(a); m <= D.ym(b); m = D.madd(m, 1)) ms.push(m);
  const rh = Math.min(66, 510 / ms.length), cw = (CW - 190) / 31;
  ms.forEach((m, i) => { const y = 638 + (510 - rh * ms.length) / 2 + i * rh; T(D.MON3[+m.slice(5) - 1], L + 36, y + rh * 0.68, 32, sub, 'left', 600); for (let d = 1; d <= D.mlen(m); d++) { const o = B.by[D.mday(m, d)], q = o && !o.brk ? o.p : null, z = Math.min(cw, rh) - 5, px = L + 140 + (d - 1) * cw; g.globalAlpha = q === null ? 0.12 : 0.2 + q * 0.8; g.fillStyle = q === null ? ink : v['--data']; g.beginPath(); hard ? g.rect(px, y + (rh - z) / 2, z, z) : g.roundRect(px, y + (rh - z) / 2, z, z, R.design === 'bubble' || R.design === 'garten' ? z / 2 : 6); g.fill(); g.globalAlpha = 1; } });
  // Top 5
  box(L, 1210, CW, 400, card); T('Meine Top 5', L + 40, 1278, 46, ink, 'left', 800);
  S.habits.map((h) => ({ h, n: ds.filter((o) => o.rec?.done?.includes(h.id)).length })).sort((q, w) => w.n - q.n).slice(0, 5).forEach(({ h, n }, i, arr) => { const y = 1306 + i * 57, w = (CW - 560) * (n / (arr[0].n || 1)); g.font = '36px "Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'left'; g.fillStyle = ink; g.fillText(h.icon, L + 40, y + 36); T(h.name, L + 104, y + 36, 34, ink, 'left', 600, 330); g.fillStyle = R.hue === 'eins' ? c(1) : h.color; g.beginPath(); hard ? g.rect(L + 450, y + 8, w, 34) : g.roundRect(L + 450, y + 8, w, 34, 17); g.fill(); T(String(n), L + 466 + w, y + 37, 34, ink, 'left', 700); });
  const mo = X.months(S, B).filter((m) => m.m >= D.ym(a) && m.m <= D.ym(b) && m.days >= 10).sort((q, w) => w.p - q.p)[0], st = S.habits.map((h) => ({ h, n: X.streak(B, h).best.n, to: X.streak(B, h).best.to })).filter((q) => q.to >= a && q.to <= b).sort((q, w) => w.n - q.n)[0];
  [[mo ? D.MON[+mo.m.slice(5) - 1] : '–', 'Bester Monat', mo ? X.pct(mo.p) : '', 4], [st ? `${st.n} Tage` : '–', 'Längste Serie', st?.h.name || '', 5]].forEach(([n, t, q, i], j) => { const w = (CW - 30) / 2, px = L + j * (w + 30); box(px, 1650, w, 200, c(i)); T(t, px + 36, 1706, 34, on(c(i)), 'left', 600); T(n, px + 36, 1776, 62, on(c(i)), 'left', 800, w - 70); T(q, px + 36, 1824, 34, on(c(i)), 'left', 500, w - 70); });
}
