import { num } from './stats.js';
// Designs, Farbpaletten, Hintergründe und die je Design eigenen Bausteine.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const on = (h) => ((1.05 / (lum(h) + 0.05)) >= ((lum(h) + 0.05) / 0.055) ? '#ffffff' : '#14101f');
const rnd = (seed) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

// a = fünf Akzente, d = Datenfarbe [hell, dunkel], l/k = [Hintergrund, Hintergrund 2, Karte, Schrift, Nebenschrift]
export const PALETTES = {
  aurora: { name: 'Aurora', a: ['#5B5CF6', '#FF4F9A', '#14C8B8', '#FFB02E', '#A855F7'], d: ['#5B5CF6', '#8E8FFF'], l: ['#E4E6FF', '#FFE1F0', '#FFFFFF', '#1D1747', '#544E7D'], k: ['#15103A', '#3B0F4F', '#241C55', '#F4F1FF', '#BDB5E6'] },
  bonbon: { name: 'Bonbon', a: ['#FF3D8B', '#7C4DFF', '#12B5EA', '#FFC21A', '#28C76F'], d: ['#E62E7B', '#FF6BA6'], l: ['#FFE3F0', '#DDF2FF', '#FFFFFF', '#3A0F35', '#7A4B70'], k: ['#2C0A33', '#122052', '#431A4C', '#FFF0F9', '#E0B4D6'] },
  honig: { name: 'Honig', a: ['#FFAE00', '#F2600C', '#8C4A00', '#FFD84D', '#D6336C'], d: ['#C96A00', '#FFB82E'], l: ['#FFE9A8', '#FFD36B', '#FFF9E6', '#3B1F00', '#7A5320'], k: ['#2A1602', '#4A2503', '#43260A', '#FFF1CF', '#E0BE85'] },
  neon: { name: 'Neon', a: ['#00E5FF', '#FF2BD6', '#FFE600', '#39FF6A', '#9B5CFF'], d: ['#A300C4', '#00E5FF'], l: ['#E3DBFF', '#CFF6FF', '#FFFFFF', '#1A0840', '#553F8A'], k: ['#0B0524', '#2A0845', '#170B3B', '#F1EAFF', '#B6A4EE'] },
  buntstift: { name: 'Buntstift', a: ['#2467C9', '#E5402F', '#F5B700', '#3C9A46', '#8B4BC2'], d: ['#2467C9', '#7FB0FF'], l: ['#F7FAFF', '#E6EFFC', '#FFFFFF', '#1C2A4A', '#52617F'], k: ['#1F3A34', '#18302B', '#29483F', '#F3F7EE', '#B9D0C3'] },
  wiese: { name: 'Wiese', a: ['#1F9D4D', '#FF5F9E', '#FFC42E', '#2C9FE8', '#9A5BE0'], d: ['#1B8743', '#5FDC8B'], l: ['#C9EEFF', '#CDF2B8', '#FFFFFF', '#103A20', '#446650'], k: ['#0B2740', '#0E3A24', '#15442F', '#EAFBEF', '#A8D3B8'] },
  kosmos: { name: 'Kosmos', a: ['#8C9BFF', '#FF7AC8', '#FFD76B', '#4FE0E6', '#BE86FF'], d: ['#5A54D6', '#A3AEFF'], l: ['#DCD9FF', '#FBDDF4', '#FFFFFF', '#1B1650', '#575191'], k: ['#070B2C', '#2B0D4D', '#171A4A', '#F2F3FF', '#B3B8EA'] },
  knall: { name: 'Knallbunt', a: ['#2A3CFF', '#FF3B20', '#FFD600', '#00B865', '#FF6FD8'], d: ['#2A3CFF', '#FFD600'], l: ['#FFE94A', '#FF8FE0', '#FFFFFF', '#000000', '#333333'], k: ['#1B1BB8', '#5A0FA8', '#101010', '#FFFFFF', '#D0D0D0'] },
  meer: { name: 'Lagune', a: ['#0086D4', '#FF6B5E', '#00B89C', '#FFC145', '#5A5FE0'], d: ['#0077BD', '#4FC3FF'], l: ['#CDF1FF', '#C8F7E8', '#FFFFFF', '#06304A', '#3F657C'], k: ['#04233B', '#06443F', '#0B3A55', '#E9F9FF', '#9CCBE0'] },
  sonne: { name: 'Sommerabend', a: ['#F7441F', '#E0218A', '#FFB000', '#7A2BD1', '#1C8DF0'], d: ['#D93A12', '#FF8A5C'], l: ['#FFD9B8', '#FFC4DC', '#FFFFFF', '#40101F', '#85485A'], k: ['#3A0B2E', '#5C1B12', '#561A3C', '#FFEDE3', '#EDB5AE'] },
};
// Ruhige Paletten: wenige Töne, dafür eigene Akzente für Dunkel (ak)
Object.assign(PALETTES, {
  weiss: { name: 'Weiß', a: ['#16181D', '#6E7582', '#A9AFBA', '#D5D9E0', '#3D434F'], ak: ['#F4F5F7', '#A2A9B5', '#6C7380', '#444A55', '#D2D6DD'], d: ['#16181D', '#F4F5F7'], l: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#16181D', '#666D79'], k: ['#17191D', '#17191D', '#1F2227', '#F4F5F7', '#A2A9B5'] },
  schwarz: { name: 'Schwarz', a: ['#000000', '#5A5A5A', '#8C8C8C', '#BDBDBD', '#333333'], ak: ['#FFFFFF', '#A8A8A8', '#7A7A7A', '#4D4D4D', '#DDDDDD'], d: ['#000000', '#FFFFFF'], l: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#000000', '#5A5A5A'], k: ['#000000', '#000000', '#000000', '#FFFFFF', '#A8A8A8'] },
  signal: { name: 'Signalrot', a: ['#D9120B', '#1A1A1A', '#8D8D8D', '#C9C9C9', '#5E5E5E'], ak: ['#FF4A3D', '#F2F2F2', '#8D8D8D', '#4A4A4A', '#BFBFBF'], d: ['#D9120B', '#FF5A4E'], l: ['#F1F1F1', '#F1F1F1', '#FFFFFF', '#1A1A1A', '#5E5E5E'], k: ['#1A1A1A', '#1A1A1A', '#262626', '#F2F2F2', '#ABABAB'] },
  graphit: { name: 'Graphit', a: ['#2F6FDE', '#5F6B7A', '#8B95A3', '#C2C9D2', '#3C4654'], ak: ['#5B96FF', '#8792A2', '#626C7A', '#424A55', '#B8C1CD'], d: ['#2F6FDE', '#6BA0FF'], l: ['#E6E9ED', '#DDE1E7', '#F8F9FB', '#1F252D', '#596371'], k: ['#22262C', '#1B1E23', '#2D323A', '#EEF1F5', '#A3ADBA'] },
  marine: { name: 'Marine', a: ['#1D4B7A', '#3E7C8F', '#8199AE', '#BACAD8', '#2B3E52'], ak: ['#7FB2E3', '#6FB0BF', '#57708A', '#364C62', '#C3D5E6'], d: ['#1D4B7A', '#7FB2E3'], l: ['#EDF1F5', '#EDF1F5', '#FFFFFF', '#14263A', '#51647A'], k: ['#101D2C', '#101D2C', '#192B3F', '#E8EFF7', '#9DB1C6'] },
  bernstein: { name: 'Bernstein', a: ['#8A5200', '#5C4A2C', '#9A8764', '#CDBE9F', '#6E5A36'], ak: ['#FFB437', '#C98A25', '#8A6426', '#4E3A19', '#FFD48A'], d: ['#8A5200', '#FFB437'], l: ['#EFEBE1', '#EFEBE1', '#F8F5ED', '#2B2110', '#6B5A3A'], k: ['#17130C', '#17130C', '#1F1A11', '#FFC868', '#BE9148'] },
  tinte: { name: 'Tinte', a: ['#1F3A68', '#7A2E3A', '#7E8AA0', '#C3CAD6', '#45546F'], ak: ['#A9C1EE', '#E0A3AC', '#6F7D96', '#3F4A5F', '#CBD6EA'], d: ['#1F3A68', '#A9C1EE'], l: ['#F6F7F9', '#F6F7F9', '#FFFFFF', '#1B2436', '#5B6578'], k: ['#182030', '#182030', '#202A3D', '#E9EEF8', '#A4B0C6'] },
  messing: { name: 'Messing', a: ['#7C5E22', '#2E4A4C', '#8D8872', '#C6C2B2', '#54513F'], ak: ['#D9B566', '#7FA3A3', '#77745F', '#47483E', '#EDDCAE'], d: ['#7C5E22', '#D9B566'], l: ['#E9EBE8', '#DDE1DE', '#F7F8F6', '#1C2423', '#586361'], k: ['#142022', '#0E1719', '#1C2B2D', '#EEF2EF', '#9DB0AF'] },
  sprint: { name: 'Sprint', a: ['#E8490F', '#16304F', '#6B8099', '#B4C1CF', '#2C4A6E'], ak: ['#FF6A2B', '#C6D5E6', '#5D7590', '#2F4660', '#9CB3CC'], d: ['#CF3F0A', '#FF7A42'], l: ['#E9EEF4', '#DAE2EB', '#FFFFFF', '#0E1F33', '#4D6078'], k: ['#0D1B2C', '#0A1522', '#15273C', '#F1F6FC', '#9FB3C9'] },
});
export const DESIGNS = {
  pur: { name: 'Pur', say: 'Viel Weißraum, feine Linien, sonst nichts', calm: true, bg: 'plain', pal: 'weiss', font: 'system', native: 'plain', chart: 'thin', emo: 'grau' },
  mono: { name: 'Mono', say: 'Reines Schwarz-Weiß, erledigt wird umgekehrt', calm: true, dark: true, bg: 'plain', pal: 'schwarz', font: 'mono', native: 'invert', chart: 'flat', emo: 'grau' },
  raster: { name: 'Raster', say: 'Schweizer Plakat mit einer Signalfarbe', calm: true, bg: 'plain', pal: 'signal', font: 'helv', native: 'ruled', chart: 'flat', emo: 'aus' },
  graphit: { name: 'Graphit', say: 'Ruhiges Grau mit Schaltern zum Umlegen', calm: true, dark: true, bg: 'plain', pal: 'graphit', font: 'system', native: 'switch', chart: 'round', emo: 'bunt' },
  kompakt: { name: 'Kompakt', say: 'Alles auf einen Blick, ohne Scrollen', calm: true, bg: 'plain', pal: 'marine', font: 'system', native: 'mini', chart: 'round', emo: 'bunt' },
  terminal: { name: 'Terminal', say: 'Textzeilen wie in der Kommandozeile', calm: true, dark: true, bg: 'plain', pal: 'bernstein', font: 'mono', native: 'term', chart: 'dash', emo: 'aus' },
  tinte: { name: 'Tinte', say: 'Dein Tag als Satz in Buchschrift', calm: true, bg: 'plain', pal: 'tinte', font: 'serif', native: 'prose', chart: 'dot', emo: 'aus' },
  uhr: { name: 'Zifferblatt', say: 'Gewohnheiten rund um ein Uhrblatt', calm: true, dark: true, bg: 'plain', pal: 'messing', font: 'futura', native: 'dial', chart: 'thin', emo: 'grau' },
  sport: { name: 'Sport', say: 'Schräge Bahnen, Tempo und große Zahlen', calm: true, dark: true, bg: 'plain', pal: 'sprint', font: 'schmal', native: 'lanes', chart: 'slant', emo: 'grau' },
  glass: { name: 'Liquid Glass', say: 'Milchglas über fließenden Farbblasen', bg: 'blobs', pal: 'aurora', font: 'system', native: 'glass', chart: 'glass' },
  bubble: { name: 'Bubble', say: 'Runde Kugeln, die hüpfen und platzen', bg: 'bubbles', pal: 'bonbon', font: 'rund', native: 'cluster', chart: 'bubble' },
  waben: { name: 'Waben', say: 'Sechsecke, die sich mit Honig füllen', bg: 'honeycomb', pal: 'honig', font: 'rund', native: 'hex', chart: 'hex' },
  arcade: { name: 'Neon Arcade', say: 'Pixel, Quests, XP-Balken und Level', bg: 'grid', pal: 'neon', font: 'pixel', native: 'quest', chart: 'pixel', dark: true },
  papier: { name: 'Papier-Journal', say: 'Notizbuch mit Handschrift und Stickern', bg: 'paper', pal: 'buntstift', font: 'hand', native: 'check', chart: 'sketch' },
  garten: { name: 'Garten', say: 'Jede Gewohnheit wächst als Pflanze', bg: 'meadow', pal: 'wiese', font: 'comic', native: 'bed', chart: 'flower' },
  galaxie: { name: 'Galaxie', say: 'Erledigtes leuchtet als Sternbild', bg: 'stars', pal: 'kosmos', font: 'futura', native: 'sky', chart: 'star', dark: true },
  brutal: { name: 'Brutalist', say: 'Harte Kanten, dicke Rahmen, große Zahlen', bg: 'blocks', pal: 'knall', font: 'block', native: 'mosaic', chart: 'block' },
};
export const BGS = { blobs: 'Farbblasen', bubbles: 'Seifenblasen', honeycomb: 'Waben', grid: 'Neon-Raster', paper: 'Notizpapier', meadow: 'Wiese', stars: 'Sternenhimmel', blocks: 'Farbblöcke', confetti: 'Konfetti', waves: 'Wellen', plain: 'Ruhig' };
export const SHAPES = { circle: 'Kreis', pill: 'Pille', square: 'Quadrat', hex: 'Sechseck', blob: 'Blob' };
export const FONTS = { system: 'Klar', rund: 'Rund', hand: 'Handschrift', comic: 'Kreide', pixel: 'Pixel', futura: 'Futura', block: 'Block', schreib: 'Schreibmaschine', mono: 'Code', serif: 'Buch', helv: 'Helvetica', schmal: 'Schmal' };
export const CHARTS = { thin: 'Feine Linien', flat: 'Flach', round: 'Rund', dash: 'Striche', dot: 'Punkte', slant: 'Schräg', glass: 'Glas', bubble: 'Kugeln', hex: 'Waben', pixel: 'Pixel', sketch: 'Stift', flower: 'Blumen', star: 'Sterne', block: 'Block' };
export const MODES = { hell: 'Hell', dunkel: 'Dunkel', system: 'Wie iPhone' };

export const HEROES = Object.fromEntries(Object.entries(DESIGNS).map(([k, d]) => [k, d.name]));
const pick = (v, map, def) => (map[v] ? v : def), OPT = { hue: { bunt: 1, eins: 1 }, emo: { bunt: 1, grau: 1, aus: 1 }, anim: { voll: 1, ruhig: 1, aus: 1 } };
export function resolve(c) {
  const design = pick(c.design, DESIGNS, 'glass'), d = DESIGNS[design];
  const sysDark = matchMedia('(prefers-color-scheme: dark)').matches;
  const mode = pick(c.mode, MODES, null), dark = mode === 'dunkel' || (mode === 'system' && sysDark) || (!mode && !!d.dark);
  const shape = pick(c.shape, SHAPES, null);
  return { design, calm: !!d.calm, bg: pick(c.bg, BGS, d.bg), palette: pick(c.palette, PALETTES, d.pal), font: pick(c.font, FONTS, d.font), shape, layout: shape || d.native, dark, chart: pick(c.chart, CHARTS, d.chart), hero: pick(c.hero, HEROES, design), hue: pick(c.hue, OPT.hue, d.calm ? 'eins' : 'bunt'), emo: pick(c.emo, OPT.emo, d.emo || 'bunt'), anim: pick(c.anim, OPT.anim, 'voll'), c };
}
// Farbe einer Gewohnheit: eigene Farbe oder einheitlich die Hauptfarbe
export const col = (r, h) => (r.hue === 'eins' ? 'var(--a1)' : h.color);
export const onc = (r, h) => (r.hue === 'eins' ? 'var(--o1)' : on(h.color));
const SHADOWS = { keine: 'none', weich: '0 2px 10px rgb(0 0 0 / .1)', stark: '0 10px 28px rgb(0 0 0 / .24)', hart: '5px 5px 0 var(--ink)' };
// Alle Farben des Designs mit den eigenen Farben darüber
export function colorsOf(r) {
  const p = PALETTES[r.palette], [bg, bg2, card, ink, sub] = r.dark ? p.k : p.l, own = r.c?.colors, v = { bg, bg2, card, ink, sub, data: p.d[r.dark ? 1 : 0] };
  ((r.dark && p.ak) || p.a).forEach((c, i) => { v[`a${i + 1}`] = c; });
  Object.assign(v, own?.shared, own?.[r.dark ? 'dunkel' : 'hell']);
  if (own?.shared?.a1 && !own[r.dark ? 'dunkel' : 'hell']?.data) v.data = own.shared.a1; // Diagramme folgen der Hauptfarbe
  return v;
}
export function stageAttrs(r) {
  const p = colorsOf(r), c = r.c || {}, v = {};
  for (const [k, x] of Object.entries(p)) v[`--${k}`] = x;
  for (let i = 1; i < 6; i++) v[`--o${i}`] = on(p[`a${i}`]);
  if (c.radius != null) for (const k of ['--r', '--rb', '--rsq', '--ru']) v[k] = `${c.radius}px`;
  if (c.border != null) { v['--cb'] = c.border ? `${c.border}px solid var(--bcol, color-mix(in srgb, var(--ink) 55%, transparent))` : '0 solid transparent'; v['--ubw'] = `${c.border}px`; }
  if (SHADOWS[c.shadow]) v['--sh'] = SHADOWS[c.shadow];
  if (c.zoom != null) v['--zoom'] = c.zoom / 100;
  if (c.gap != null) v['--gap'] = `${c.gap}px`;
  if (c.cols != null) v['--cols'] = c.cols;
  if (c.bgo != null) v['--bgo'] = c.bgo / 100;
  return { attrs: { 'data-design': r.design, 'data-bg': r.bg, 'data-font': r.font, 'data-mode': r.dark ? 'dark' : 'light', 'data-calm': r.calm ? 'ja' : 'nein', 'data-emo': r.emo, 'data-anim': r.anim, 'data-ub': c.border != null ? 'ja' : 'nein', 'data-bcol': p.bcol ? 'ja' : 'nein' }, vars: v, theme: p.bg };
}
export const contrast = (a, b) => { const x = lum(a) + 0.05, y = lum(b) + 0.05; return x > y ? x / y : y / x; };
export const attrStr = (r) => { const s = stageAttrs(r); return `${Object.entries(s.attrs).map(([k, v]) => `${k}="${v}"`).join(' ')} style="${Object.entries(s.vars).map(([k, v]) => `${k}:${v}`).join(';')}"`; };

/* ---------- Hintergründe ---------- */
const HEXPATH = 'M28 0 56 16 56 48 28 64 0 48 0 16Z';
export function bgHTML(bg, u = 'b') {
  const R = rnd(bg.length * 7 + 3), A = (i) => `var(--a${(i % 5) + 1})`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  switch (bg) {
    case 'blobs': return many(5, (i) => `<i class="blob b${i}" style="background:${A(i)}"></i>`);
    case 'bubbles': return many(14, (i) => { const s = 26 + R() * 96; return `<i class="bub" style="width:${s}px;height:${s}px;left:${R() * 100}%;--c:${A(i)};animation-duration:${14 + R() * 16}s;animation-delay:${-R() * 30}s"></i>`; });
    case 'honeycomb': return `<svg width="100%" height="100%"><defs><pattern id="hc${u}" width="56" height="96" patternUnits="userSpaceOnUse"><path d="${HEXPATH}M28 64V96M0 16V-0M56 16V0" fill="none" stroke="var(--hcline)" stroke-width="3"/></pattern></defs><rect width="100%" height="100%" fill="url(#hc${u})"/></svg>${many(7, (i) => `<i class="hexi" style="left:${R() * 92}%;top:${R() * 92}%;--c:${A(i)};animation-delay:${-i * 1.3}s"></i>`)}`;
    case 'grid': return '<i class="sun"></i><i class="floor"></i><i class="scan"></i>';
    case 'paper': return '<i class="lines"></i><i class="margin"></i><i class="holes"></i>';
    case 'meadow': return `<i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i><svg class="hills" viewBox="0 0 400 260" preserveAspectRatio="none"><path class="h1" d="M0 120Q90 40 200 100T400 70V260H0Z"/><path class="h2" d="M0 170Q120 90 240 160T400 140V260H0Z"/></svg>${many(12, (i) => `<i class="dais" style="left:${(i * 8.6 + R() * 5).toFixed(1)}%;bottom:${R() * 13}%;--c:${A(i + 1)};--s:${0.6 + R() * 0.8}"></i>`)}`;
    case 'stars': return `<i class="neb n1"></i><i class="neb n2"></i><svg width="100%" height="100%">${many(90, (i) => `<circle class="st s${i % 4}" cx="${(R() * 100).toFixed(1)}%" cy="${(R() * 100).toFixed(1)}%" r="${(0.5 + R() * 1.5).toFixed(1)}"/>`)}</svg><i class="shoot"></i>`;
    case 'blocks': return '<i class="bk k1"></i><i class="bk k2"></i><i class="bk k3"></i><i class="bk k4"></i>';
    case 'confetti': return many(46, (i) => `<i class="cf f${i % 4}" style="left:${(R() * 100).toFixed(1)}%;top:${(R() * 100).toFixed(1)}%;--c:${A(i)};transform:rotate(${(R() * 360) | 0}deg)"></i>`);
    case 'waves': return many(4, (i) => `<svg class="wv w${i}" viewBox="0 0 800 200" preserveAspectRatio="none"><path fill="${A(i)}" d="M0 60Q100 0 200 60T400 60T600 60T800 60V200H0Z"/></svg>`);
    default: return '';
  }
}

/* ---------- Pixel-Emojis ---------- */
const pxCache = new Map();
export function pixel(icon) {
  if (!pxCache.has(icon)) {
    const c = document.createElement('canvas'); c.width = c.height = 18; const x = c.getContext('2d');
    x.font = '14px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(icon, 9, 10);
    pxCache.set(icon, c.toDataURL());
  }
  return `<img class="px" alt="" src="${pxCache.get(icon)}">`;
}
const icon = (r, h) => (r.design === 'arcade' ? pixel(h.icon) : `<span class="emo">${esc(h.icon)}</span>`);

/* ---------- Pflanzen ---------- */
const petals = (n, cx, cy, rx, ry, d, fill) => Array.from({ length: n }, (_, i) => `<ellipse cx="${cx}" cy="${cy - d}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${(360 / n) * i} ${cx} ${cy})"/>`).join('');
export function plant(kind, stage, c, open) {
  const G = '#2f9e44', g2 = '#55c26a', H = [8, 20, 34, 48, 60, 70][stage], y = 104 - H, s = 0.55 + stage * 0.1;
  let o = '';
  const stem = `<path d="M50 105Q${50 + (kind % 2 ? 5 : -5)} ${104 - H / 2} 50 ${y}" stroke="${G}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  const leaf = (ly, dir, z = 1) => `<path d="M50 ${ly}q${dir * 10 * z} ${-13 * z} ${dir * 24 * z} ${-8 * z}q${-dir * 8 * z} ${12 * z} ${-dir * 24 * z} ${8 * z}Z" fill="${g2}"/>`;
  const leaves = [1, 2, 3, 4].slice(0, stage).map((i) => leaf(104 - i * 12.5, i % 2 ? 1 : -1, 0.65 + stage * 0.06)).join('');
  if (kind === 3) { // Kaktus
    const w = 13 + stage * 2; o = `<rect x="${50 - w / 2}" y="${y}" width="${w}" height="${H + 2}" rx="${w / 2}" fill="${G}"/>`;
    if (stage > 2) o += `<path d="M${50 + w / 2 - 2} ${86 - stage}h10q4 0 4-5v-${4 + stage * 2}" stroke="${G}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    if (stage > 3) o += `<path d="M${50 - w / 2 + 2} 80h-9q-4 0-4-5v-9" stroke="${G}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M50 ${y + 8}v${Math.max(4, H - 12)}" stroke="${g2}" stroke-width="2" stroke-dasharray="3 5"/>` + (open ? `<g transform="translate(50 ${y})scale(${s})">${petals(6, 0, 0, 6, 10, 8, c)}<circle r="5" fill="#fff3b0"/></g>` : `<ellipse cx="50" cy="${y - 1}" rx="4" ry="6" fill="${c}" opacity=".6"/>`);
  } else if (kind === 4) { // Baum
    const R = 9 + stage * 4.4; o = `<path d="M50 105V${y + R * 0.6}" stroke="#8a5a34" stroke-width="${4 + stage}" stroke-linecap="round"/><circle cx="${50 - R * 0.55}" cy="${y + R * 0.75}" r="${R * 0.72}" fill="${G}"/><circle cx="${50 + R * 0.55}" cy="${y + R * 0.75}" r="${R * 0.72}" fill="${G}"/><circle cx="50" cy="${y + R * 0.3}" r="${R * 0.9}" fill="${g2}"/>` + (open ? [[-0.6, 0.7], [0.6, 0.8], [0, 0.1], [0.25, 0.75], [-0.3, 0.35]].map(([a, b]) => `<circle cx="${50 + a * R}" cy="${y + b * R}" r="${2.4 + stage * 0.55}" fill="${c}"/>`).join('') : '');
  } else {
    o = stem + leaves;
    const F = { 0: open ? `<path d="M-15-12q0 27 15 27t15-27l-8 8-7-13-7 13Z" fill="${c}"/>` : `<path d="M0-16q10 12 0 26q-10-14 0-26" fill="${c}" opacity=".65"/>`,
      1: open ? `${petals(12, 0, 0, 4.6, 11, 14, c)}<circle r="10" fill="#6b3f1d"/>` : `<circle r="9" fill="${G}"/><circle r="5" fill="${c}" opacity=".65"/>`,
      2: open ? `${petals(8, 0, 0, 5.6, 9, 10, c)}<circle r="6" fill="#ffd43b"/>` : `<circle r="7" fill="${c}" opacity=".6"/>`,
      5: [0, 1, 2, 3, 4].slice(0, stage + 1).map((i) => `<circle cx="${i % 2 ? 6 : -6}" cy="${i * 9 - 8}" r="${open ? 7 : 4.5}" fill="${c}" opacity="${open ? 1 : 0.55}"/>`).join('') + `<circle cy="-16" r="${open ? 6 : 4}" fill="${c}" opacity="${open ? 1 : 0.55}"/>` }[kind];
    o += `<g transform="translate(50 ${y})scale(${s})">${F}</g>`;
  }
  return `<svg class="plant" viewBox="0 0 100 118" aria-hidden="true"><ellipse cx="50" cy="107" rx="33" ry="8" fill="#7a4a24"/><ellipse cx="50" cy="105" rx="26" ry="5" fill="#95602f"/><g class="sway">${o}</g>${open ? '<g class="drops"><path d="M22 60q5 8 0 11q-5-3 0-11M78 50q5 8 0 11q-5-3 0-11M72 78q4 6 0 9q-4-3 0-9" fill="#4dabf7"/></g>' : ''}</svg>`;
}

/* ---------- Habit-Buttons ---------- */
const TICK = '<svg viewBox="0 0 24 24" class="tk" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
const starPath = (n, R, r) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = (Math.PI * i) / n - Math.PI / 2, q = i % 2 ? r : R; s += `${i ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; } return s + 'Z'; };
export const STAR = starPath(4, 10, 3.2), BURST = starPath(8, 48, 31);

// it = { h, on, cur (Serie), stage }
function hb(r, it, i, extra = '') {
  const { h } = it, L = r.layout;
  let ic = icon(r, h);
  if (r.design === 'garten') ic = plant(i % 6, it.stage, col(r, h), it.on) + (L === 'bed' ? `<span class="tag emo">${esc(h.icon)}</span>` : '');
  if (r.design === 'galaxie') ic = `<svg class="burst" viewBox="-50 -50 100 100" aria-hidden="true"><path d="${BURST}"/></svg>${ic}`;
  const q = h.qty, part = q && !it.on && it.qty ? Math.min(99, (it.qty / q.target) * 100) : 0;
  const st = q ? `<span class="hb-s">${num(it.qty || 0)}/${num(q.target)} ${esc(q.unit)}</span>` : it.cur > 1 ? `<span class="hb-s">${r.design === 'arcade' ? `x${it.cur}` : `${it.cur} Tage`}</span>` : '';
  return `<button class="hb${it.on ? ' on' : ''}${part ? ' part' : ''}" data-act="tog" data-h="${h.id}" data-k="${h.id}" aria-pressed="${it.on}" style="--hc:${col(r, h)};--hon:${onc(r, h)};--i:${i}${part ? `;--qp:${Math.round(part)}%` : ''}${extra}"><span class="hb-e"></span><span class="hb-f"></span><span class="hb-ic">${ic}</span><span class="hb-n">${esc(h.name).replaceAll('/', '/<wbr>')}</span>${st}<span class="hb-t">${TICK}</span></button>`;
}
export function habitsHTML(r, items) {
  const L = r.layout, n = items.length;
  if (L === 'hex') {
    let rows = '', i = 0, k = 0;
    while (i < n) { const w = k % 2 ? 2 : 3; rows += `<div class="row">${Array.from({ length: w }, (_, j) => (items[i + j] ? hb(r, items[i + j], i + j) : '<span class="ghost"></span>')).join('')}</div>`; i += w; k++; }
    return `<div class="habits lay-hex">${rows}</div>`;
  }
  if (L === 'sky') {
    const pos = items.map((_, i) => { const row = Math.floor(i / 3), c = row % 2 ? 2 - (i % 3) : i % 3, R = rnd(i + 5); return [[17, 50, 83][c] + (R() * 8 - 4), row * 128 + 48 + (c === 1 ? 38 : 0) + R() * 12]; });
    const H = Math.ceil(n / 3) * 128 + 46, lit = items.map((x, i) => (x.on ? i : -1)).filter((i) => i >= 0);
    const ln = lit.slice(1).map((b, k) => { const a = lit[k]; return `<line x1="${pos[a][0]}%" y1="${pos[a][1]}" x2="${pos[b][0]}%" y2="${pos[b][1]}" data-k="l${a}-${b}" pathLength="1"/>`; }).join('');
    return `<div class="habits lay-sky" style="height:${H}px"><svg class="sky-l" width="100%" height="${H}">${ln}</svg>${items.map((x, i) => hb(r, x, i, `;left:${pos[i][0]}%;top:${pos[i][1]}px`)).join('')}</div>`;
  }
  if (L === 'dial' && n && n <= 14) { // Uhr: Gewohnheiten im Kreis, Fortschritt in der Mitte
    const done = items.filter((x) => x.on).length, seg = 360 / n, P = (a, R) => `${(170 + R * Math.sin((a * Math.PI) / 180)).toFixed(1)} ${(170 - R * Math.cos((a * Math.PI) / 180)).toFixed(1)}`;
    return `<div class="habits lay-dial"><svg viewBox="0 0 340 340" aria-hidden="true">${items.map((x, i) => `<path d="M${P(i * seg - seg / 2 + 2, 92)}A92 92 0 0 1 ${P(i * seg + seg / 2 - 2, 92)}" class="seg${x.on ? ' on' : ''}" style="--hc:${col(r, x.h)}"/>`).join('')}${Array.from({ length: 60 }, (_, i) => `<path d="M${P(i * 6, 80)}L${P(i * 6, i % 5 ? 76 : 72)}" class="tk60"/>`).join('')}<path d="M170 170L${P((done / n) * 360, 58)}" class="hand"/><circle cx="170" cy="170" r="5" class="hub"/></svg><div class="dc"><b>${Math.round((done / n) * 100)} %</b><small>${done} von ${n}</small></div>${items.map((x, i) => hb(r, x, i, `;left:${(50 + 40.5 * Math.sin((i * seg * Math.PI) / 180)).toFixed(2)}%;top:${(50 - 40.5 * Math.cos((i * seg * Math.PI) / 180)).toFixed(2)}%`)).join('')}</div>`;
  }
  return `<div class="habits lay-${L === 'dial' ? 'mini' : L}">${items.map((x, i) => hb(r, x, i)).join('')}</div>`;
}

/* ---------- Tagesfortschritt: je Design ein eigenes Bild ---------- */
const word = (p, day) => (p === 1 ? 'Alles geschafft!' : p >= 0.75 ? 'Fast alles geschafft.' : p > 0.5 ? 'Über die Hälfte ist geschafft.' : p === 0.5 ? 'Die Hälfte ist geschafft.' : p > 0 ? (day === 'heute' ? 'Guter Anfang, weiter so.' : 'Ein paar Häkchen sind da.') : day === 'heute' ? 'Womit fängst du an?' : 'Noch keine Häkchen.');
export function heroHTML(r, x) {
  const { done, poss, items, day, lv, brk } = x, p = poss ? done / poss : 0, P = Math.round(p * 100), txt = brk ? `${brk}: zählt nicht in deine Quote.` : word(p, day), cnt = `${done} von ${poss}`;
  const lit = items.filter((i) => i.on);
  const bar = `<i class="pbar"><em style="width:${P}%"></em></i>`;
  switch (r.hero) {
    case 'pur': return `<div class="hero h-pur"><div><b>${done}</b><span>von ${poss}</span></div>${bar}<span>${txt}</span></div>`;
    case 'mono': return `<div class="hero h-mono"><div class="code">${items.map((i, k) => `<i class="${i.on ? 'on' : ''}" style="flex:${[2, 1, 3, 1, 2, 1][k % 6]}"></i>`).join('')}</div><div><b>${done}/${poss}</b><b>${P} %</b></div><span>${txt}</span></div>`;
    case 'raster': return `<div class="hero h-raster"><b>${P}</b><div><strong>Prozent</strong><span>${cnt}</span><span>${txt}</span></div><i style="transform:scaleX(${p.toFixed(3)})"></i></div>`;
    case 'graphit': { const C = 2 * Math.PI * 52; return `<div class="hero h-graphit"><svg viewBox="0 0 124 124"><circle cx="62" cy="62" r="52"/><circle cx="62" cy="62" r="52" class="f" stroke-dasharray="${p * C} ${C}" transform="rotate(-90 62 62)" ${p ? '' : 'visibility="hidden"'}/><text x="62" y="70" text-anchor="middle">${P}%</text></svg><div class="h-tx"><strong>${cnt}</strong><span>${txt}</span></div></div>`; }
    case 'kompakt': return `<div class="hero h-kompakt"><strong>${cnt}</strong>${bar}<b>${P} %</b></div>`;
    case 'terminal': { const n = 20, f = Math.round(p * n); return `<div class="hero h-term"><p>&gt; status --${day || 'tag'}</p><p class="tbar">[${'█'.repeat(f)}<s>${'░'.repeat(n - f)}</s>] ${String(P).padStart(3)} %</p><p>${cnt}. ${txt}</p></div>`; }
    case 'tinte': { const Z = ['Null', 'Eine', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'], w = (k) => Z[k] || String(k); return `<div class="hero h-tinte"><p>${poss && done === poss ? `Alle ${w(poss).toLowerCase()}.` : `${w(done)} von ${w(poss).toLowerCase()}.`}</p><span>${txt}</span></div>`; }
    case 'uhr': if (r.layout === 'dial' && poss <= 14) return brk ? `<p class="hint">${txt}</p>` : ''; return `<div class="hero h-uhr"><svg viewBox="0 0 220 122">${Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (i / 40), c = -Math.cos(a), sn = Math.sin(a), R = i % 10 ? 88 : 82; return `<path d="M${(110 + 100 * c).toFixed(1)} ${(112 - 100 * sn).toFixed(1)}L${(110 + R * c).toFixed(1)} ${(112 - R * sn).toFixed(1)}" class="${i / 40 <= p && p ? 'on' : ''}"/>`; }).join('')}<path class="hand" d="M110 112V44" style="transform:rotate(${(p * 180 - 90).toFixed(1)}deg)"/><circle cx="110" cy="112" r="6"/></svg><div class="h-tx"><b>${P} %</b><strong>${cnt}</strong></div></div>`;
    case 'sport': return `<div class="hero h-sport"><b>${P}<small>%</small></b><div><strong>${cnt}</strong><span>${txt}</span></div><i class="lane"><em style="width:${P}%"></em></i></div>`;
    case 'glass': return `<div class="hero h-glass"><div class="orb" style="--p:${P}%"><i class="liq"></i><i class="liq two"></i><i class="shine"></i><b>${P}<small> %</small></b></div><div class="h-tx"><strong>${cnt}</strong><span>${txt}</span></div></div>`;
    case 'bubble': { // Kugelglas: jede erledigte Gewohnheit fällt als Kugel hinein
      const pos = []; for (let row = 0, k = 0; k < Math.max(poss, 1); row++) { const w = [4, 5, 4, 3, 2, 2][row] || 2; for (let j = 0; j < w && k < poss; j++, k++) pos.push([90 + (j - (w - 1) / 2) * 27, 146 - row * 24]); }
      return `<div class="hero h-bubble"><svg viewBox="0 0 180 180" class="jar"><circle cx="90" cy="90" r="84" class="jar-g"/>${lit.map((i, k) => `<g class="ball" data-k="${i.h.id}" style="--k:${k}"><circle cx="${pos[k][0]}" cy="${pos[k][1]}" r="13" fill="${col(r, i.h)}"/><circle cx="${pos[k][0] - 4}" cy="${pos[k][1] - 5}" r="3.2" fill="#fff" opacity=".8"/></g>`).join('')}<path d="M36 50q14-24 40-30" class="jar-s"/></svg><div class="h-tx"><b>${P}<small> %</small></b><strong>${cnt}</strong><span>${txt}</span></div></div>`; }
    case 'waben': { const y = 172 - p * 164; return `<div class="hero h-waben"><svg viewBox="0 0 160 180"><defs><clipPath id="wh${x.u}"><path d="M80 6 152 47V133L80 174 8 133V47Z"/></clipPath></defs><path d="M80 6 152 47V133L80 174 8 133V47Z" class="wb"/><g clip-path="url(#wh${x.u})"><g class="honey" style="transform:translateY(${y}px)"><path d="M-80 6q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0V200H-80Z"/></g></g><path d="M80 6 152 47V133L80 174 8 133V47Z" class="wo"/></svg><b>${P}<small> %</small></b><div class="h-tx"><strong>${cnt} Waben gefüllt</strong><span>${txt}</span></div></div>`; }
    case 'arcade': return `<div class="hero h-arcade"><div class="hud"><span>LVL ${lv.L}</span><span>${lv.xp} XP</span></div><div class="xp" role="img" aria-label="Fortschritt zum nächsten Level"><i style="width:${Math.round(lv.p * 100)}%"></i></div><div class="hud sm"><span>Noch ${lv.hi - lv.xp} XP bis Level ${lv.L + 1}</span></div><div class="stagebar">${items.map((i) => `<i class="${i.on ? 'on' : ''}" style="--hc:${col(r, i.h)}"></i>`).join('')}</div><div class="hud"><strong>${done}/${poss}</strong><strong>${P} %</strong></div><p>${p === 1 ? 'STAGE CLEAR!' : txt}</p></div>`;
    case 'papier': { let t = ''; for (let i = 0; i < done; i++) { const g = Math.floor(i / 5), k = i % 5; t += k < 4 ? `<path d="M${g * 62 + k * 11 + 8} ${7 + (i % 3)}q${(i % 2) * 3 - 1} 18 ${(i % 3) - 1} 35"/>` : `<path d="M${g * 62 + 1} 38q20-12 46-25"/>`; } const w = Math.max(60, Math.ceil(poss / 5) * 62); return `<div class="hero h-papier"><div class="tape"></div><div><strong>${cnt} geschafft</strong><svg viewBox="0 0 ${w} 50" class="tally" style="width:${w}px">${t}</svg><span>${txt}</span></div><div class="stamp${p >= 0.5 ? ' got' : ''}"><b>${P} %</b><i>${p === 1 ? 'perfekt!' : p >= 0.75 ? 'super!' : p >= 0.5 ? 'gut!' : 'geht noch'}</i></div></div>`; }
    case 'garten': return `<div class="hero h-garten"><svg viewBox="0 0 340 130" preserveAspectRatio="xMidYMax slice"><g class="gsun" style="transform:translateY(${Math.round(100 - p * 78)}px)"><g class="rays">${Array.from({ length: 12 }, (_, i) => `<path d="M0-34V-44" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="26"/></g><path class="gh1" d="M0 92Q80 58 170 88T340 74V130H0Z"/><path class="gh2" d="M0 112Q110 84 210 108T340 100V130H0Z"/>${lit.map((i, k) => `<g transform="translate(${18 + ((k * 53) % 306)} ${112 - (k % 3) * 6}) scale(.62)">${petals(6, 0, 0, 5, 8, 8, col(r, i.h))}<circle r="5" fill="#ffd43b"/></g>`).join('')}</svg><div class="h-tx"><b>${P} %</b><strong>${done} von ${poss} gegossen</strong><span>${txt}</span></div></div>`;
    case 'galaxie': { const C = 2 * Math.PI * 70, a = p * 2 * Math.PI - Math.PI / 2; return `<div class="hero h-galaxie"><svg viewBox="0 0 170 170"><defs><radialGradient id="pl${x.u}" cx=".32" cy=".28"><stop offset="0" stop-color="var(--a2)"/><stop offset=".6" stop-color="var(--a5)"/><stop offset="1" stop-color="var(--bg)"/></radialGradient></defs><circle cx="85" cy="85" r="46" fill="url(#pl${x.u})"/><path d="M41 76q44 16 88 0M42 98q42 14 86 0" class="band"/><circle cx="85" cy="85" r="70" class="orb0"/><circle cx="85" cy="85" r="70" class="orb1" stroke-dasharray="${p * C} ${C}" transform="rotate(-90 85 85)"/><circle cx="${85 + 70 * Math.cos(a)}" cy="${85 + 70 * Math.sin(a)}" r="7" class="moon"/></svg><div class="h-tx"><b>${P}<small> %</small></b><strong>${cnt} Sternen leuchten</strong><span>${txt}</span></div></div>`; }
    default: return `<div class="hero h-brutal"><i style="width:${P}%"></i><b>${done}<em>/${poss}</em></b><div><strong>${P} %</strong><span>${txt}</span></div></div>`;
  }
}

/* ---------- Tages-Markierung in Kalendern ---------- */
export function mark(r, p, state = '') {
  if (r.calm && p !== null && state !== 'brk') return `<span class="dm" style="--p:${Math.round(p * 100)}%;--t:${Math.round(p * 48)}%"></span>`;
  if (state === 'brk' || p === null) return `<span class="dm ${state || 'open'}"></span>`;
  let g = '';
  if (r.design === 'garten') { const n = Math.round(p * 8); g = `<svg viewBox="-20 -20 40 40">${Array.from({ length: 8 }, (_, i) => `<ellipse cy="-11" rx="4.6" ry="7.5" transform="rotate(${i * 45})" class="${i < n ? 'f' : 'e'}"/>`).join('')}<circle r="5.5" class="m"/></svg>`; }
  if (r.design === 'galaxie') g = `<svg viewBox="-12 -12 24 24"><path d="${STAR}" class="${p > 0 ? 'f' : 'e'}" style="transform:scale(${(0.35 + p * 0.85).toFixed(2)})"/></svg>`;
  return `<span class="dm" style="--p:${Math.round(p * 100)}%;--q:${p.toFixed(2)}">${g}</span>`;
}
