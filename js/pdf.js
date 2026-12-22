// Kleiner PDF-Schreiber und der Analyse-Bericht (A4). Läuft komplett auf dem Gerät.
import * as D from './dates.js';
import * as X from './stats.js';
import { stageAttrs, resolve } from './design.js';

const W = 595.28, H = 841.89, CP = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151 };
const bytes = (s) => [...String(s)].map((c) => { const n = c.codePointAt(0); return CP[c] || (n > 31 && n < 127) || (n > 159 && n < 256) ? CP[c] || n : null; }).filter((n) => n !== null);
const hex = (s) => `<${bytes(s).map((n) => n.toString(16).padStart(2, '0')).join('')}>`;
const plain = (s) => String.fromCodePoint(...bytes(s).map((b) => +(Object.entries(CP).find(([, v]) => v === b)?.[0].codePointAt(0) ?? b))).trim();
const n2 = (n) => +n.toFixed(2);
const rgb = (h) => [1, 3, 5].map((i) => n2(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
export class Pdf {
  constructor(title) { this.title = title; this.pages = []; this.m = document.createElement('canvas').getContext('2d'); this.page(); }
  page() { this.c = []; this.pages.push(this.c); }
  width(s, size, bold) { this.m.font = `${bold ? 'bold ' : ''}100px Helvetica, Arial, sans-serif`; return (this.m.measureText(plain(s)).width * size) / 100; }
  fit(s, size, bold, max) { let t = plain(s); if (this.width(t, size, bold) <= max) return t; while (t && this.width(t + '…', size, bold) > max) t = t.slice(0, -1); return t + '…'; }
  text(x, y, s, { size = 10, bold = false, color = '#222222', align = 'left', max } = {}) { const t = max ? this.fit(s, size, bold, max) : plain(s), w = align === 'left' ? 0 : this.width(t, size, bold); this.c.push(`BT /F${bold ? 2 : 1} ${size} Tf ${rgb(color)} rg ${n2(x - (align === 'right' ? w : align === 'center' ? w / 2 : 0))} ${n2(H - y)} Td ${hex(t)} Tj ET`); }
  wrap(s, size, max) { const out = []; let l = ''; for (const w of plain(s).split(' ')) { if (l && this.width(`${l} ${w}`, size) > max) { out.push(l); l = w; } else l = l ? `${l} ${w}` : w; } if (l) out.push(l); return out; }
  rect(x, y, w, h, color) { if (w > 0 && h > 0) this.c.push(`${rgb(color)} rg ${n2(x)} ${n2(H - y - h)} ${n2(w)} ${n2(h)} re f`); }
  line(pts, color = '#cccccc', w = 0.6) { this.c.push(`${rgb(color)} RG ${w} w 1 J 1 j ${pts.map(([x, y], i) => `${n2(x)} ${n2(H - y)} ${i ? 'l' : 'm'}`).join(' ')} S`); }
  blob() {
    const o = [], N = this.pages.length, kids = this.pages.map((_, i) => `${6 + i * 2} 0 R`).join(' '), u16 = 'FEFF' + [...this.title].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
    o.push('<< /Type /Catalog /Pages 2 0 R /Lang (de-DE) >>', `<< /Type /Pages /Kids [${kids}] /Count ${N} >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', `<< /Title <${u16}> /Producer (Habit-Journal) >>`);
    this.pages.forEach((c, i) => { const s = c.join('\n'); o.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + i * 2} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`); });
    let s = '%PDF-1.4\n'; const off = []; o.forEach((b, i) => { off.push(s.length); s += `${i + 1} 0 obj\n${b}\nendobj\n`; });
    const x = s.length; s += `xref\n0 ${o.length + 1}\n0000000000 65535 f \n${off.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${o.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF`;
    return new Blob([s], { type: 'application/pdf' }); // Inhalt ist reines ASCII, daher stimmen die Byte-Positionen
  }
}
const mix = (c, p) => '#' + [1, 3, 5].map((i) => Math.round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * p).toString(16).padStart(2, '0')).join('');
const dark = (c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return 0.3 * r + 0.59 * g + 0.11 * b < 175 ? c : '#333333'; };

export function reportPdf(x, r) {
  const { S, T } = x, B = x.B, b = X.slice(B, r.a, r.b), ds = b.list, cnt = ds.filter((o) => o.counts), L = 44, CW = W - 88, pc = (p) => (p === null ? '–' : X.pct(p)), full = (d) => `${D.dnum(d)}. ${D.MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
  const col = dark(stageAttrs(resolve({ ...S.design, mode: 'hell' })).vars['--data']), hs = S.habits.filter((h) => ds.some((o) => o.act.includes(h)));
  const span = r.a === r.b ? full(r.a) : `${full(r.a)} bis ${full(r.b)}`, p = new Pdf(`Habit-Analyse, ${span}`);
  let y = 62; const need = (h) => { if (y + h > H - 54) { p.page(); y = 56; } }, head = (t, h = 60) => { need(h + 26); y += 14; p.text(L, y, t, { size: 14, bold: true }); y += 16; };
  p.rect(0, 0, W, 8, col); p.text(L, y, 'Habit-Analyse', { size: 25, bold: true }); y += 21; p.text(L, y, `${r.k === 'frei' ? '' : `${r.name}: `}${span}`, { size: 12, color: '#555555' }); y += 26;
  // Kennzahlen
  const pv = r.prev ? X.rate(X.between(B, r.prev.a, r.prev.b)) : null, q = X.rate(ds), dl = pv === null || q === null ? null : Math.round((q - pv) * 100);
  const kp = [[pc(q), 'Quote'], [X.num(ds.reduce((n, o) => n + (o.rec?.done?.length || 0), 0)), 'Häkchen'], [String(cnt.length), cnt.length === 1 ? 'gezählter Tag' : 'gezählte Tage'], [dl === null ? '–' : `${dl > 0 ? '+' : ''}${dl}`, 'Punkte zum Zeitraum davor']];
  kp.forEach(([v, t], i) => { const w = (CW - 30) / 4, px = L + i * (w + 10); p.rect(px, y, w, 54, mix(col, 0.1)); p.text(px + 10, y + 27, v, { size: 20, bold: true, max: w - 20 }); p.text(px + 10, y + 43, t, { size: 8, color: '#555555', max: w - 14 }); }); y += 70;
  for (const s of X.report(S, B, r)) for (const l of p.wrap(s, 10.5, CW)) { need(16); p.text(L, y, l, { size: 10.5 }); y += 15; }
  // Balken mit Achse 0–100 %
  const bars = (t, data, hgt = 104) => {
    if (data.filter((d) => d.p !== null).length < 2) return; head(t, hgt + 18); const base = y + hgt, sl = (CW - 28) / data.length, w = Math.min(26, sl * 0.66), st = Math.ceil(data.length / 16);
    [0, 0.5, 1].forEach((g) => { const gy = base - g * (hgt - 12); p.line([[L + 26, gy], [L + CW, gy]], '#dddddd', 0.5); p.text(L + 20, gy + 3, `${g * 100}`, { size: 7, color: '#777777', align: 'right' }); });
    data.forEach((d, i) => { const cx = L + 28 + sl * (i + 0.5); if (d.p !== null) { const h = d.p * (hgt - 12); p.rect(cx - w / 2, base - h, w, h, col); if (data.length <= 14) p.text(cx, base - h - 3, String(Math.round(d.p * 100)), { size: 7.5, bold: true, align: 'center' }); } if (i % st === 0) p.text(cx, base + 10, d.label, { size: 7, color: '#777777', align: 'center' }); }); y = base + 20;
  };
  if (ds.length > 1 && ds.length <= 31) bars('Quote pro Tag in Prozent', ds.map((o) => ({ label: `${D.dnum(o.d)}.${+o.d.slice(5, 7)}.`, p: o.counts ? o.p : null })));
  if (ds.length > 31) bars('Quote pro Woche in Prozent', X.weeks(S, b).filter((w) => w.b >= r.a && w.a <= r.b).slice(-53).map((w) => ({ label: `KW ${D.week(w.a)}`, p: w.p })));
  if (D.ym(r.a) !== D.ym(r.b)) bars('Quote pro Monat in Prozent', X.months(S, b).filter((m) => m.m >= D.ym(r.a) && m.m <= D.ym(r.b)).slice(-14).map((m) => ({ label: `${D.MON3[+m.m.slice(5) - 1]} ${m.m.slice(2, 4)}`, p: m.p })));
  if (cnt.length >= 14) bars('Quote pro Wochentag in Prozent', X.weekdays(b).map((w) => ({ label: w.name, p: w.p })), 86);
  // Gewohnheiten
  head('Gewohnheiten', 70); const cx = [L, L + 168, L + 292, L + 342, L + 396, L + 452, L + CW];
  const th = () => { ['Name', 'Quote', '', 'Geschafft', 'Längste', 'Aktuell', 'Menge'].forEach((t, i) => p.text(cx[i], y, t, { size: 8, bold: true, color: '#555555', align: i > 2 ? 'right' : 'left' })); y += 5; p.line([[L, y], [L + CW, y]], '#999999', 0.8); y += 13; }; th();
  for (const h of hs) { if (y + 18 > H - 54) { p.page(); y = 56; th(); } const v = X.habitRate(ds, h), qs = X.qtyStats(b, h); p.text(cx[0], y, h.name, { size: 9.5, max: 158 }); p.rect(cx[1], y - 7, 80, 7, mix(col, 0.14)); p.rect(cx[1], y - 7, 80 * (v.p || 0), 7, col); p.text(cx[1] + 86, y, pc(v.p), { size: 9 }); p.text(cx[3], y, `${v.done} / ${v.poss}`, { size: 9, align: 'right' }); p.text(cx[4], y, String(X.streak(b, h).best.n), { size: 9, align: 'right' }); p.text(cx[5], y, String(X.streak(B, h).cur), { size: 9, align: 'right' }); p.text(cx[6], y, h.qty && qs.sum ? `${X.num(qs.sum)} ${h.qty.unit}` : '–', { size: 9, align: 'right', max: 56 }); y += 6; p.line([[L, y], [L + CW, y]], '#e6e6e6', 0.5); y += 12; }
  p.text(L, y, 'Längste Serie im gewählten Zeitraum, aktuelle Serie bis heute.', { size: 7.5, color: '#777777' }); y += 8;
  const rec = X.records(S, b); if (rec && cnt.length >= 7) { head('Rekorde im Zeitraum', 50); for (const [t, v] of [['Bester Tag', `${full(rec.day.d)}, ${pc(rec.day.p)}`], rec.week && ['Beste Woche', `KW ${D.week(rec.week.a)}, ${pc(rec.week.p)}`], rec.month && ['Bester Monat', `${D.mname(rec.month.m)}, ${pc(rec.month.p)}`], rec.streak?.n && ['Längste Serie', `${rec.streak.h.name}, ${rec.streak.n} Tage`], ['Perfekte Tage', String(rec.perfect)]].filter(Boolean)) { need(18); p.text(L, y, t, { size: 10, color: '#555555' }); p.text(L + 130, y, v, { size: 10, bold: true, max: CW - 130 }); y += 16; } }
  const ps = X.pairs(S, b).filter((k) => k.phi >= 0.2).slice(0, 5); if (ps.length) { head('Was oft zusammen klappt', 60); for (const k of ps) for (const l of p.wrap(`An Tagen mit „${k.a.name}“ klappt „${k.b.name}“ in ${pc(k.withA)} der Fälle, sonst in ${pc(k.withoutA)}.`, 9.5, CW)) { need(16); p.text(L, y, l, { size: 9.5 }); y += 14; } need(14); p.text(L, y, 'Das sind Zusammenhänge, keine Ursachen.', { size: 8, color: '#777777' }); y += 8; }
  // Monatstabellen: Gewohnheiten mal Tage
  for (let m = D.ym(r.a); r.len > 1 && m <= D.ym(r.b); m = D.madd(m, 1)) {
    const M = ds.filter((o) => D.ym(o.d) === m), hh = hs.filter((h) => M.some((o) => o.act.includes(h))), cw = (CW - 156) / 31, rh = 12; if (!hh.length) continue; head(D.mname(m), Math.min(560, hh.length * rh + 34));
    for (let i = 1; i <= D.mlen(m); i++) p.text(L + 118 + (i - 0.5) * cw, y, String(i), { size: 6.5, color: '#777777', align: 'center' }); p.text(L + CW, y, 'Summe', { size: 7, color: '#777777', align: 'right' }); y += 5;
    for (const h of hh) { need(rh); p.text(L, y + 8.5, h.name, { size: 8, max: 112 }); let n = 0; for (const o of M) { const v = o.rec?.done?.includes(h.id), px = L + 118 + (D.dnum(o.d) - 1) * cw; if (v) n++; p.rect(px + 0.8, y + 1, cw - 1.6, rh - 2, v ? col : o.brk ? '#d9d9d9' : o.open ? '#fafafa' : mix(col, 0.12)); } p.text(L + CW, y + 8.5, String(n), { size: 8, bold: true, align: 'right' }); y += rh; }
    y += 2; for (const o of M) if (o.counts) p.text(L + 118 + (D.dnum(o.d) - 0.5) * cw, y + 6, String(Math.round(o.p * 100)), { size: 5.6, color: '#555555', align: 'center' }); p.text(L, y + 6, 'Quote in Prozent', { size: 7, color: '#777777' }); y += 12;
  }
  p.pages.forEach((c, i) => { p.c = c; p.text(L, H - 26, `Erstellt am ${full(T)}`, { size: 7.5, color: '#888888' }); p.text(W - L, H - 26, `Seite ${i + 1} von ${p.pages.length}`, { size: 7.5, color: '#888888', align: 'right' }); });
  return new File([p.blob()], `habit-analyse-${r.a}${r.a === r.b ? '' : `-bis-${r.b}`}.pdf`, { type: 'application/pdf' });
}
