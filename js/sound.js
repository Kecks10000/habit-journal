// Kurze Töne, live erzeugt (keine Dateien). Jedes Design klingt anders.
let ac = null, buf = null;
function ctx() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* nicht verfügbar */ } ac = new C(); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return ac;
}
function tone(out, t, f0, f1, dur, type = 'sine', g = 0.5) {
  const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function noise(out, t, dur, f, q = 1, g = 0.5) {
  if (!buf) { buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = buf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(a).connect(out); s.start(t, Math.random() * 0.5, dur + 0.02);
}
const P = {
  glass: { on: (o, t) => { tone(o, t, 1175, 1175, 0.5, 'sine', 0.32); tone(o, t + 0.05, 1760, 1760, 0.6, 'sine', 0.2); }, w: 'sine' },
  bubble: { on: (o, t) => tone(o, t, 260, 980, 0.13, 'sine', 0.6), w: 'sine' },
  waben: { on: (o, t) => { tone(o, t, 523, 520, 0.22, 'triangle', 0.55); tone(o, t + 0.07, 784, 780, 0.24, 'triangle', 0.45); }, w: 'triangle' },
  arcade: { on: (o, t) => { tone(o, t, 988, 988, 0.08, 'square', 0.16); tone(o, t + 0.08, 1319, 1319, 0.26, 'square', 0.16); }, w: 'square' },
  papier: { on: (o, t) => { noise(o, t, 0.07, 3200, 1.2, 0.6); noise(o, t + 0.09, 0.14, 4300, 1.2, 0.7); }, w: 'triangle' },
  garten: { on: (o, t) => { tone(o, t, 1500, 2300, 0.08, 'sine', 0.3); tone(o, t + 0.1, 1800, 2700, 0.1, 'sine', 0.3); }, w: 'sine' },
  galaxie: { on: (o, t) => { tone(o, t, 660, 663, 0.9, 'sine', 0.26); tone(o, t + 0.06, 990, 994, 0.9, 'sine', 0.18); tone(o, t + 0.12, 1485, 1490, 0.9, 'sine', 0.1); }, w: 'sine' },
  brutal: { on: (o, t) => { tone(o, t, 170, 55, 0.16, 'square', 0.3); noise(o, t, 0.05, 900, 0.7, 0.6); }, w: 'square' },
  pur: { on: (o, t) => tone(o, t, 740, 740, 0.09, 'sine', 0.35), w: 'sine' },
  mono: { on: (o, t) => noise(o, t, 0.035, 2400, 3, 0.9), w: 'sine' },
  raster: { on: (o, t) => { tone(o, t, 900, 700, 0.06, 'triangle', 0.6); noise(o, t, 0.02, 1800, 4, 0.5); }, w: 'triangle' },
  graphit: { on: (o, t) => { noise(o, t, 0.02, 1500, 3, 0.8); noise(o, t + 0.045, 0.03, 2300, 3, 0.9); }, w: 'sine' },
  kompakt: { on: (o, t) => tone(o, t, 587, 880, 0.08, 'triangle', 0.45), w: 'triangle' },
  terminal: { on: (o, t) => { tone(o, t, 1900, 1900, 0.018, 'square', 0.18); noise(o, t, 0.018, 3000, 2, 0.5); }, w: 'square' },
  tinte: { on: (o, t) => noise(o, t, 0.2, 2600, 0.8, 0.45), w: 'triangle' },
  uhr: { on: (o, t) => { tone(o, t, 3100, 2900, 0.035, 'triangle', 0.35); tone(o, t + 0.11, 2500, 2350, 0.045, 'triangle', 0.3); }, w: 'triangle' },
  sport: { on: (o, t) => { tone(o, t, 523, 523, 0.07, 'sawtooth', 0.14); tone(o, t + 0.08, 784, 784, 0.14, 'sawtooth', 0.14); }, w: 'sawtooth' },
};
// kind: 'on' (abgehakt), 'off' (entfernt), 'all' (100 %), 'add' (Menge erhöht)
export function play(kind, design, prefs) {
  if (!prefs.sound || !prefs.volume || !ctx()) return;
  const out = ac.createGain(), t = ac.currentTime + 0.01, p = P[design] || P.pur; out.gain.value = prefs.volume; out.connect(ac.destination);
  if (kind === 'on') p.on(out, t);
  else if (kind === 'off') tone(out, t, 420, 260, 0.1, 'sine', 0.3);
  else if (kind === 'add') tone(out, t, 620, 700, 0.05, 'sine', 0.25);
  else [523, 659, 784, 1047].forEach((f, i) => tone(out, t + 0.1 + i * 0.1, f, f, i === 3 ? 0.6 : 0.2, p.w, /square|saw/.test(p.w) ? 0.13 : 0.34));
  setTimeout(() => out.disconnect(), 2500);
}
