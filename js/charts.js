// SVG-Diagramme. Der Stil (Balken, Punkte, Linie) kommt aus dem Design, die Zahlen bleiben gleich lesbar.
import { esc, STAR } from './design.js';
import { num } from './stats.js';
const W = 340, f = (n) => +n.toFixed(1);
const jit = (i, a) => Math.sin(i * 12.9898 + a * 4.1) * 1.5;
const hexP = (x, y, r) => { let s = ''; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; s += `${i ? 'L' : 'M'}${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))}`; } return s + 'Z'; };
const flower = (x, y, r) => `<g transform="translate(${f(x)} ${f(y)})">${Array.from({ length: 6 }, (_, i) => `<ellipse cy="${-r * 0.62}" rx="${r * 0.36}" ry="${r * 0.5}" transform="rotate(${i * 60})" class="fill"/>`).join('')}<circle r="${r * 0.32}" class="core"/></g>`;

function bar(style, x, w, base, top, H, i) {
  const h = base - top, cx = x + w / 2;
  switch (style) {
    case 'thin': return h < 1 ? '' : `<path d="M${cx} ${base}V${f(top)}" class="hair"/><circle cx="${cx}" cy="${f(top)}" r="${Math.min(4, w / 2)}" class="fill"/>`;
    case 'flat': return h < 1 ? '' : `<rect x="${x}" y="${f(top)}" width="${w}" height="${f(h)}" class="fill"/>`;
    case 'round': return `<rect x="${x}" y="${base - H}" width="${w}" height="${H}" rx="${Math.min(5, w / 2)}" class="track"/>${h < 1 ? '' : `<rect x="${x}" y="${f(top)}" width="${w}" height="${f(h)}" rx="${Math.min(5, w / 2, h / 2)}" class="fill"/>`}`;
    case 'dash': { let s = ''; for (let y = base - 2; y >= top - 0.5; y -= 4.5) s += `<path d="M${x} ${f(y)}h${w}" class="hair"/>`; return s; }
    case 'dot': return `<circle cx="${cx}" cy="${f(top)}" r="${Math.min(5.5, w / 2)}" class="open"/>${h > 7 ? `<path d="M${cx} ${base}V${f(top + Math.min(5.5, w / 2))}" class="beam"/>` : ''}`;
    case 'slant': { const k = Math.min(9, h * 0.3); return h < 1 ? '' : `<path d="M${x} ${base}L${f(x + k)} ${f(top)}H${f(x + w + k)}L${x + w} ${base}Z" class="fill"/>`; }
    case 'glass': return `<rect x="${x}" y="${base - H}" width="${w}" height="${H}" rx="${w / 2}" class="track"/>${h > 0 ? `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="${Math.min(w / 2, h / 2)}" class="fill"/><rect x="${x + w * 0.2}" y="${top + 4}" width="${w * 0.18}" height="${Math.max(0, h - 10)}" rx="2" fill="#fff" opacity=".45"/>` : ''}`;
    case 'bubble': { const r = Math.min(w / 2, 9); let s = '', y = base - r, left = h; while (left > 1) { const q = Math.min(1, left / (2 * r)); s += `<circle cx="${cx}" cy="${f(y + r - r * q)}" r="${f(Math.max(1.5, r * q - 0.7))}" class="fill"/>`; y -= 2 * r; left -= 2 * r; } return s; }
    case 'hex': { const r = Math.min(w / 2, 10), sh = r * 1.732; let s = '', n = Math.floor(H / sh); for (let k = 0; k < n; k++) s += `<path d="${hexP(cx, base - sh / 2 - k * sh, r - 1)}" class="${(k + 0.5) * sh <= h ? 'fill' : 'track'}"/>`; return s; }
    case 'pixel': { let s = ''; for (let k = 0; k < 10; k++) s += `<rect x="${x}" y="${f(base - (k + 1) * (H / 10) + 1.5)}" width="${w}" height="${f(H / 10 - 2.5)}" class="${(k + 0.5) * (H / 10) <= h ? 'fill' : 'track'}"/>`; return s; }
    case 'sketch': { if (h < 1) return ''; let s = `<path d="M${f(x + jit(i, 1))} ${base}L${f(x + jit(i, 2))} ${f(top + jit(i, 3))}L${f(x + w + jit(i, 4))} ${f(top + jit(i, 5))}L${f(x + w + jit(i, 6))} ${base}" class="pen"/>`; for (let y = base - 3; y > top + 3; y -= 6) s += `<path d="M${x + 1} ${f(y)}L${x + w - 1} ${f(Math.max(top + 2, y - w * 0.7))}" class="hatch"/>`; return s; }
    case 'flower': return h < 1 ? `<circle cx="${cx}" cy="${base - 2}" r="2.5" class="stem0"/>` : `<path d="M${cx} ${base}Q${f(cx + jit(i, 1) * 3)} ${f(base - h / 2)} ${cx} ${f(top + 6)}" class="stem"/>${h > 24 ? `<path d="M${cx} ${f(base - h * 0.35)}q6-9 11-5q-4 7-11 5M${cx} ${f(base - h * 0.55)}q-6-9-11-5q4 7 11 5" class="leaf"/>` : ''}${flower(cx, top + 6, Math.min(w * 0.72, 11))}`;
    case 'star': return `<path d="M${cx} ${base}V${f(top)}" class="beam"/><path d="${STAR}" transform="translate(${cx} ${f(top)}) scale(${Math.min(1.1, w / 18)})" class="fill"/>`;
    default: return h < 1 ? '' : `<rect x="${x + 3}" y="${f(top + 3)}" width="${w}" height="${f(h - 3)}" class="shade"/><rect x="${x}" y="${f(top)}" width="${w}" height="${f(h)}" class="fill blk"/>`;
  }
}

const table = (cap, rows) => `<details class="tbl"><summary>Als Tabelle</summary><table><caption>${esc(cap)}</caption>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</table></details>`;
const pc = (p) => (p === null ? 'keine Daten' : `${Math.round(p * 100)} %`);
const grid = (b, H, max) => [0, 0.5, 1].map((g) => `<path d="M30 ${f(b - H * g)}H${W}" class="grid"/><text x="25" y="${f(b - H * g + 3.5)}" class="ax" text-anchor="end">${num(g * max)}</text>`).join('');
const nice = (v) => { const e = 10 ** Math.floor(Math.log10(v)); return [1, 2, 4, 5, 10].map((k) => k * e).find((k) => k >= v); };

// data: [{ label, p, tip }] in Anteilen oder mit unit: [{ label, v }] als Mengen
export function bars(style, data, { cap, h = 150, label = 'ext', unit = '' } = {}) {
  const max = unit ? nice(Math.max(1, ...data.map((d) => d.v || 0))) : 100, say1 = (d) => (unit ? `${num(d.v || 0)} ${unit}` : pc(d.p));
  if (unit) data = data.map((d) => ({ ...d, p: d.v == null ? null : d.v / max }));
  if (!data.some((d) => d.p !== null)) return '<p class="empty">Noch keine Daten in diesem Zeitraum.</p>';
  const top = 18, base = h - 20, H = base - top, n = data.length, slot = (W - 34) / n, w = Math.min(24, Math.max(4, slot * 0.62));
  const vals = data.filter((d) => d.p !== null), mx = Math.max(...vals.map((d) => d.p)), mn = Math.min(...vals.map((d) => d.p)), step = Math.ceil(n / 13), iMax = data.findIndex((d) => d.p === mx), iMin = data.findIndex((d) => d.p === mn);
  let line = '';
  if (style === 'star') { const pts = data.map((d, i) => (d.p === null ? null : `${f(34 + slot * i + slot / 2)},${f(base - d.p * H)}`)).filter(Boolean); line = `<polyline points="${pts.join(' ')}" class="link"/>`; }
  const g = data.map((d, i) => {
    const x = 34 + slot * i + (slot - w) / 2, y = d.p === null ? base : base - d.p * H, say = label === 'all' ? (n <= 14 && (!unit || d.p > 0)) : i === iMax || (!unit && i === iMin);
    return `<g class="mk" tabindex="0" role="img" data-tip="${esc(d.tip || `${d.label}: ${say1(d)}`)}" aria-label="${esc(d.tip || `${d.label}: ${say1(d)}`)}"><rect x="${f(34 + slot * i)}" y="0" width="${f(slot)}" height="${h}" fill="transparent"/>${d.p === null ? '' : bar(style, f(x), f(w), base, f(y), H, i)}${say && d.p !== null ? `<text x="${f(x + w / 2)}" y="${f(Math.max(9, y - (style === 'star' || style === 'flower' ? 12 : 5)))}" class="val" text-anchor="middle">${unit ? num(d.v) : Math.round(d.p * 100)}</text>` : ''}${i % step === 0 ? `<text x="${f(x + w / 2)}" y="${h - 5}" class="ax" text-anchor="middle">${esc(d.short || d.label)}</text>` : ''}</g>`;
  }).join('');
  return `<figure class="chart c-${style}"><svg viewBox="0 0 ${W} ${h}" role="group" aria-label="${esc(cap)}">${grid(base, H, max)}${line}${g}</svg>${table(cap, data.map((d) => [d.label, say1(d)]))}</figure>`;
}

// data: [{ d, p, label }] – ein Verlauf in Prozent
export function line(style, data, { cap, h = 150, ticks = [] } = {}) {
  if (data.length < 2) return '<p class="empty">Für einen Verlauf braucht es noch ein paar Tage mehr.</p>';
  const top = 14, base = h - 20, H = base - top, X = (i) => f(34 + ((W - 64) * i) / (data.length - 1)), Y = (p) => f(base - p * H);
  const pts = data.map((d, i) => [X(i), Y(d.p)]);
  let d;
  if (style === 'pixel') d = pts.map(([x, y], i) => (i ? `H${x}V${y}` : `M${x} ${y}`)).join('');
  else if (['block', 'star', 'hex', 'thin', 'flat', 'dash', 'dot', 'slant'].includes(style)) d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  else if (style === 'sketch') d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${f(y + jit(i, 2) * 0.8)}`).join('');
  else d = pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1], m = f((a + x) / 2); return `C${m} ${b} ${m} ${y} ${x} ${y}`; }).join('');
  const [lx, ly] = pts.at(-1), stp = Math.max(1, Math.round(data.length / (style === 'star' ? 14 : 9)));
  const deco = { bubble: (x, y) => `<circle cx="${x}" cy="${y}" r="5" class="fill ring"/>`, hex: (x, y) => `<path d="${hexP(x, y, 5.5)}" class="fill ring"/>`, star: (x, y) => `<path d="${STAR}" transform="translate(${x} ${y})scale(.7)" class="fill"/>`, flower: (x, y, i) => (i % 2 ? `<path d="M${x} ${y}q5-10 11-6q-3 8-11 6" class="leaf"/>` : flower(x, y, 7)) }[style];
  const dots = deco ? pts.map((q, i) => (i % stp === 0 && i < pts.length - 2 ? deco(q[0], q[1], i / stp) : '')).join('') : '';
  const hs = (W - 64) / (data.length - 1);
  return `<figure class="chart c-${style}"><svg viewBox="0 0 ${W} ${h}" role="group" aria-label="${esc(cap)}">${grid(base, H, 100)}<path d="${d}L${lx} ${base}L${pts[0][0]} ${base}Z" class="area"/><path d="${d}" class="line"/>${dots}<circle cx="${lx}" cy="${ly}" r="5" class="fill ring"/><text x="${lx + 9}" y="${f(ly + 4)}" class="val">${Math.round(data.at(-1).p * 100)}</text>${ticks.map((t) => `<text x="${X(t.i)}" y="${h - 5}" class="ax" text-anchor="middle">${esc(t.t)}</text>`).join('')}${data.map((q, i) => `<g class="mk pt" data-tip="${esc(`${q.label}: ${pc(q.p)}`)}"><rect x="${f(X(i) - hs / 2)}" y="0" width="${f(hs)}" height="${base}" fill="transparent"/><path d="M${X(i)} ${top}V${base}" class="cross"/></g>`).join('')}</svg>${table(cap, data.filter((_, i) => i % 7 === 0 || i === data.length - 1).map((q) => [q.label, pc(q.p)]))}</figure>`;
}
