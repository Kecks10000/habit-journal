// Analysen mit festem Zeitraum oben, einzelne Gewohnheit, Zusammenhänge.
import * as D from './dates.js';
import * as X from './stats.js';
import { esc, col } from './design.js';
import { bars, line } from './charts.js';
import { top, card, seg, stepper, pc, nf, stateOf, dayTitle, legend, cellCls, monthGrid, cmpText, mBounds } from './views.js';

export const rng = (x) => X.rangeOf(x.S.prefs.range, x.S, x.T);
const spanText = (r) => (r.a === r.b ? D.long(r.a) : `${D.short(r.a)} ${r.a.slice(0, 4)} bis ${D.short(r.b)} ${r.b.slice(0, 4)}`);
export function rangeBar(x, tabs = '') {
  const r = rng(x), p = x.S.prefs.range;
  return `<div class="rangebar">${tabs}${seg('range', p.k, X.RANGES)}${p.k === 'frei' ? `<div class="cols"><label class="fld"><span>Von</span><input type="date" data-in="ra" min="${x.S.start}" max="${x.T}" value="${r.a}"></label><label class="fld"><span>Bis</span><input type="date" data-in="rb" min="${x.S.start}" max="${x.T}" value="${r.b}"></label></div>` : ''}<p><span>${spanText(r)}</span><button class="btn sm" data-act="pdf">Als PDF</button></p></div>`;
}
const wkBar = (w) => ({ label: `KW ${D.week(w.a)} ab ${D.short(w.a)}`, short: String(D.week(w.a)), p: w.p });
const moBar = (k) => ({ label: D.mname(k.m), short: D.MON3[+k.m.slice(5) - 1], p: k.p });

function heat(x, r) {
  const a = D.monday(r.a), n = Math.ceil((D.diff(a, r.b) + 1) / 7); let lm = '';
  return `<div class="heatwrap" id="heat" tabindex="0"><div class="heat">${Array.from({ length: n }, (_, w) => { const ds = Array.from({ length: 7 }, (_, i) => D.add(a, w * 7 + i)), m = D.ym(ds[6]), lab = m !== lm ? D.MON3[+m.slice(5) - 1] : ''; lm = m; return `<div class="hw"><small>${lab}</small>${ds.map((d) => { const s = d < r.a || d > r.b ? { off: true, p: null, st: 'fut' } : stateOf(x, d); return `<button class="cell ${cellCls(s)}" style="--p:${Math.round((s.p || 0) * 100)}%" data-act="day" data-d="${d}" ${s.off ? 'disabled' : ''} aria-label="${dayTitle(x, d, s)}"></button>`; }).join('')}</div>`; }).join('')}</div></div>${legend}`;
}
function verlauf(x, b, r) {
  if (r.len < 2) return '';
  if (r.len <= 31) return card('Quote pro Tag', bars(x.R.chart, b.list.map((o) => ({ label: D.short(o.d), short: r.len <= 7 ? D.WD2[D.wd(o.d)] : String(D.dnum(o.d)), p: o.counts ? o.p : null })), { cap: 'Quote pro Tag in Prozent', label: r.len <= 7 ? 'all' : 'ext' }));
  const rl = X.rolling(b), tk = []; let lm = ''; rl.forEach((q, i) => { const k = D.ym(q.d); if (k !== lm && (D.dnum(q.d) < 8 || !lm)) tk.push({ i, t: D.MON3[+k.slice(5) - 1] }); lm = k; }); if (tk.length > 1 && tk[1].i - tk[0].i < rl.length / 12) tk.shift();
  const every = Math.ceil(tk.length / 12), tr = X.trend(b), dl = tr && Math.round(tr.delta * 100);
  return card('Trend', `${tr ? `<p>${Math.abs(dl) < 3 ? 'Die letzten 14 Tage in diesem Zeitraum laufen etwa wie die 14 davor.' : `In den letzten 14 Tagen dieses Zeitraums lag deine Quote ${Math.abs(dl)} Prozentpunkte ${dl > 0 ? 'über' : 'unter'} den 14 Tagen davor (${pc(tr.a)} statt ${pc(tr.b)}).`}</p>` : ''}${line(x.R.chart, rl.map((q) => ({ p: q.p, label: `7 Tage bis ${D.short(q.d)}` })), { cap: 'Quote im 7-Tage-Schnitt in Prozent', ticks: tk.filter((_, i) => i % every === 0) })}<p class="hint">Quote in Prozent, gemittelt über 7 Tage.</p>`);
}
function ueberblick(x) {
  const { S, B, T, R } = x, r = rng(x), b = X.slice(B, r.a, r.b), ds = b.list, cnt = ds.filter((o) => o.counts), q = X.rate(ds), pv = r.prev ? X.rate(X.between(B, r.prev.a, r.prev.b)) : null, dl = q === null || pv === null ? null : Math.round((q - pv) * 100);
  const say = card('In Worten', X.report(S, B, r).map((t) => `<p>${esc(t)}</p>`).join(''), 'report');
  if (!cnt.length) return say + glance(x);
  const m = D.ym(T), cmp = r.b === T && D.ym(r.a) !== m ? X.compareMonth(B, m) : null, ms = X.months(S, b).filter((k) => k.m >= D.ym(r.a) && k.m <= D.ym(r.b)), wks = X.weeks(S, b).filter((w) => w.b >= r.a && w.a <= r.b), wdy = X.weekdays(b), ex = X.extremes(wdy), rec = X.records(S, b);
  const hs = S.habits.map((h) => ({ h, r: X.habitRate(ds, h) })).filter((k) => k.r.poss).sort((k, l) => l.r.p - k.r.p);
  return `<section class="card"><div class="tiles"><div><b>${pc(q)}</b><span>Quote</span></div><div><b>${nf(ds.reduce((n, o) => n + (o.rec?.done?.length || 0), 0))}</b><span>Häkchen</span></div><div><b>${cnt.length}</b><span>${cnt.length === 1 ? 'gezählter Tag' : 'gezählte Tage'}</span></div>${dl === null ? '' : `<div><b>${dl > 0 ? '+' : ''}${dl}</b><span>Punkte zu davor</span></div>`}</div></section>
  ${say}${verlauf(x, b, r)}
  ${ms.length > 1 ? card('Monate im Vergleich', `${cmp ? `<p>${D.MON[+m.slice(5) - 1]}: ${pc(cmp.a)}. ${cmpText(cmp)}</p>` : ''}${bars(R.chart, ms.slice(-12).map((k) => ({ ...moBar(k), tip: `${D.mname(k.m)}: ${pc(k.p)}, ${k.n} Häkchen` })), { cap: 'Quote pro Monat in Prozent', label: 'all' })}${D.dnum(r.a) > 1 && r.a > S.start ? '<p class="hint">Im Diagramm zählen nur Tage aus deinem Zeitraum.</p>' : ''}`) : ''}
  ${wks.length > 3 ? card('Wochen', bars(R.chart, wks.slice(-26).map(wkBar), { cap: 'Quote pro Kalenderwoche in Prozent' })) : ''}
  ${cnt.length >= 14 ? card('Wochentage', `${ex ? `<p>${ex.best.name} ist dein stärkster Tag (${pc(ex.best.p)}), ${ex.worst.name} dein schwächster (${pc(ex.worst.p)}).</p>` : ''}${bars(R.chart, wdy.map((k) => ({ label: k.name, short: k.short, p: k.p })), { cap: 'Quote pro Wochentag in Prozent' })}`) : ''}
  ${card('Gewohnheiten', `<div class="rank">${hs.map(({ h, r: v }) => `<button data-act="habit" data-h="${h.id}" data-k="${h.id}" style="--hc:${col(R, h)}"><span>${esc(h.name)}</span><span>${cnt.length === 1 ? (v.done ? 'geschafft' : 'offen') : pc(v.p)} ${cnt.length === 1 ? '' : `<small>${v.done}/${v.poss}</small>`}</span><span class="meter"><i style="width:${Math.round(v.p * 100)}%"></i></span></button>`).join('')}</div>`)}
  ${r.len >= 14 ? card('Heatmap', heat(x, r)) : ''}
  ${rec && cnt.length >= 7 ? card('Rekorde im Zeitraum', `<dl class="recs">${[['Bester Tag', D.short(rec.day.d), pc(rec.day.p)], rec.week && ['Beste Woche', `KW ${D.week(rec.week.a)}, ab ${D.short(rec.week.a)}`, pc(rec.week.p)], rec.month && ['Bester Monat', D.mname(rec.month.m), pc(rec.month.p)], rec.streak?.n && ['Längste Serie', rec.streak.h.name, `${rec.streak.n} Tage`], rec.half.n && ['Tage in Folge ab 50 %', `bis ${D.short(rec.half.to)}`, `${rec.half.n} Tage`], ['Perfekte Tage', 'mit 100 %', String(rec.perfect)]].filter(Boolean).map(([n, s, v]) => `<div><dt>${n}<small>${esc(s)}</small></dt><dd>${v}</dd></div>`).join('')}</dl>`) : ''}${glance(x)}`;
}
function glance({ S, B, T }) { // feste Kurzübersicht, unabhängig vom Zeitraum
  const m = D.ym(T), y = Math.max(0, Math.floor(D.diff(S.start, T) / 365.25)), yA = `${+S.start.slice(0, 4) + y}${S.start.slice(4)}`, td = B.by[T];
  return card('Auf einen Blick', `<div class="tiles"><div><b>${pc(td?.counts ? td.p : null)}</b><span>Heute</span></div><div><b>${pc(X.rate(X.between(B, D.monday(T), T)))}</b><span>diese Woche</span></div><div><b>${pc(X.rate(X.inMonth(B, m)))}</b><span>${D.MON[+m.slice(5) - 1]}</span></div><div><b>${pc(X.rate(X.between(B, yA, T)))}</b><span>Jahr seit ${D.MON3[+yA.slice(5, 7) - 1]}</span></div></div>`);
}
function gewohnheiten(x) {
  const { S, B, R } = x, r = rng(x), b = X.slice(B, r.a, r.b);
  return `<div class="hl">${S.habits.map((h) => { const v = X.habitRate(b.list, h), s = X.streak(B, h), q = h.qty && X.qtyStats(b, h); return `<button class="card hrow" data-act="habit" data-h="${h.id}" data-k="${h.id}" style="--hc:${col(R, h)}"><span class="hi emo">${esc(h.icon)}</span><span class="hm"><b>${esc(h.name)}${h.archived ? ' (archiviert)' : ''}</b><span class="meter"><i style="width:${Math.round((v.p || 0) * 100)}%"></i></span><small>${v.done} von ${v.poss} Tagen, Serie ${s.cur}${q?.sum ? `, ${X.num(q.sum)} ${esc(h.qty.unit)}` : ''}</small></span><b class="hv">${pc(v.p)}</b></button>`; }).join('')}</div>`;
}
function zusammen(x) {
  const { S } = x, r = rng(x), B = X.slice(x.B, r.a, r.b), ps = X.pairs(S, B), good = ps.filter((p) => p.phi >= 0.2).slice(0, 6), bad = ps.filter((p) => p.phi <= -0.15).slice(-3).reverse(), md = X.moodLinks(S, B), en = X.moodLinks(S, B, 'energy'), few = B.list.filter((o) => o.counts).length < X.PAIR_MIN;
  const pr = (p) => `<li><b><span class="emo">${esc(p.a.icon)}${esc(p.b.icon)}</span> ${esc(p.a.name)} und ${esc(p.b.name)}</b><span>An Tagen mit „${esc(p.a.name)}“ klappt „${esc(p.b.name)}“ in ${pc(p.withA)} der Fälle, sonst in ${pc(p.withoutA)}.</span><span class="two"><i style="width:${p.withA * 100}%"></i><i class="b" style="width:${Math.max(1, p.withoutA * 100)}%"></i></span></li>`;
  const ml = (q, w, arr) => (q.need ? `<p>In diesem Zeitraum fehlen noch ${q.need} ${q.need === 1 ? 'Tag' : 'Tage'} mit eingetragener ${w}. Danach siehst du hier, was damit zusammenhängt.</p><span class="meter"><i style="width:${(q.n / X.MOOD_MIN) * 100}%"></i></span>` : q.items.length ? `<ul class="links">${q.items.slice(0, 6).map((k) => `<li><b><span class="emo">${esc(k.h.icon)}</span> ${esc(k.h.name)}</b><span>${w} im Schnitt ${k.yes.toFixed(1).replace('.', ',')} von 5 an Tagen mit, ${k.no.toFixed(1).replace('.', ',')} an Tagen ohne ${arr[Math.max(1, Math.round(k.yes))][0]}</span></li>`).join('')}</ul>` : `<p>Bisher zeigt sich kein deutlicher Zusammenhang mit deiner ${w}.</p>`);
  return `${card('Was oft zusammen klappt', good.length ? `<ul class="links">${good.map(pr).join('')}</ul>` : `<p>${few ? `Dafür braucht es mindestens ${X.PAIR_MIN} gezählte Tage. Wähl oben einen längeren Zeitraum.` : 'In diesem Zeitraum zeigt sich kein deutliches Muster.'}</p>`)}
  ${bad.length ? card('Was selten zusammen klappt', `<ul class="links">${bad.map(pr).join('')}</ul>`) : ''}${card('Stimmung', ml(md, 'Stimmung', X.MOODS))}${card('Energie', ml(en, 'Energie', X.ENERGY))}
  <p class="hint">Das sind Zusammenhänge, keine Ursachen. Zwei Gewohnheiten können auch deshalb zusammen auftreten, weil du in denselben Wochen gut drauf warst.</p>`;
}
export function ana(x) {
  const v = x.U.ana;
  return `${top(x, 'Analysen')}${rangeBar(x, seg('ana', v, [['ueberblick', 'Überblick'], ['gewohnheiten', 'Gewohnheiten'], ['zusammen', 'Zusammenhänge']]))}<div data-k="${v}">${{ ueberblick, gewohnheiten, zusammen }[v](x)}</div>`;
}

/* ---------- Einzelne Gewohnheit ---------- */
function mengen(x, b, h, r) {
  const q = X.qtyStats(b, h), u = h.qty.unit;
  if (!q.n) return card('Menge', `<p>In diesem Zeitraum ist noch keine Menge eingetragen. Tippe unter „Heute“ auf ${esc(h.name)}, um ${esc(u)} einzutragen.</p>`);
  const by = (list, key) => { const m = {}; for (const k of list) m[key(k.d)] = (m[key(k.d)] || 0) + k.v; return m; };
  const data = r.len <= 31 ? D.range(r.a, r.b).map((d) => ({ label: D.short(d), short: r.len <= 7 ? D.WD2[D.wd(d)] : String(D.dnum(d)), v: b.by[d].rec?.qty?.[h.id] || 0 })) : (() => { const m = by(q.list, D.ym), o = []; for (let k = D.ym(r.a); k <= D.ym(r.b); k = D.madd(k, 1)) o.push({ label: D.mname(k), short: D.MON3[+k.slice(5) - 1], v: m[k] || 0 }); return o.slice(-14); })();
  return card('Menge', `<div class="tiles"><div><b>${X.num(q.sum)}</b><span>${esc(u)} gesamt</span></div><div><b>${X.num(Math.round(q.avg * 10) / 10)}</b><span>im Schnitt an ${q.n} ${q.n === 1 ? 'Tag' : 'Tagen'}</span></div><div><b>${X.num(q.max.v)}</b><span>Rekord am ${D.short(q.max.d)}</span></div></div>${data.length > 1 ? bars(x.R.chart, data, { cap: `${u} pro ${r.len <= 31 ? 'Tag' : 'Monat'}`, unit: esc(u) }) : ''}`);
}
export function habit(x) {
  const { S, B, R } = x, h = S.habits.find((k) => k.id === x.U.habit), m = x.U.month, r = rng(x), b = X.slice(B, r.a, r.b), all = X.habitRate(b.list, h), s = X.streak(B, h), sr = X.streak(b, h), g = X.goalWeeks(S, b, h), [lo, hi] = mBounds(x, m), c = col(R, h);
  const tot = b.list.filter((o) => o.rec?.done?.includes(h.id)).length, ms = X.months(S, b).filter((k) => k.m >= D.ym(r.a) && k.m <= D.ym(r.b)).map((k) => moBar({ m: k.m, p: X.habitRate(X.inMonth(b, k.m), h).p })), wk = X.weeks(S, b, h).filter((w) => w.b >= r.a && w.a <= r.b), un = S.unsure.filter((u) => u.habit === h.id);
  return `${top(x, `<span class="emo">${esc(h.icon)}</span> ${esc(h.name)}`, `Wochenziel: ${h.goal === 7 ? 'jeden Tag' : `${h.goal}-mal`}${h.qty ? `, ${X.num(h.qty.target)} ${esc(h.qty.unit)} pro Tag` : ''}`, true)}${rangeBar(x)}
  <section class="card" style="--data:${c}"><div class="tiles"><div><b>${pc(all.p)}</b><span>Quote</span></div><div><b>${tot}</b><span>geschafft</span></div><div><b>${s.cur}</b><span>aktuelle Serie</span></div><div><b>${sr.best.n}</b><span>längste Serie</span></div></div>
  <p class="hint">${sr.best.n > 1 ? `Längste Serie vom ${D.short(sr.best.from)} bis ${D.short(sr.best.to)}${sr.best.jok ? `, mit ${sr.best.jok} Joker${sr.best.jok > 1 ? 'n' : ''}` : ''}. ` : ''}${s.jokers ? `🃏 ${s.jokers} Joker bereit. ` : ''}Alle 7 Tage in Serie verdienst du einen Joker, höchstens zwei. Er überbrückt automatisch einen verpassten Tag.</p><button class="btn" data-act="edit" data-h="${h.id}">Gewohnheit bearbeiten</button></section>
  <div style="--data:${c}">${h.qty ? mengen(x, b, h, r) : ''}</div>
  ${stepper('mon', D.mname(m), lo, hi)}<section class="card cal one" style="--data:${c};--hc:${c}">${monthGrid(x, m, h)}<p class="hint">${(() => { const v = X.habitRate(X.inMonth(B, m), h); return v.p === null ? 'Noch keine gezählten Tage.' : `${v.done} von ${v.poss} Tagen, das sind ${pc(v.p)}.`; })()}</p></section>
  ${ms.length > 1 ? card('Verlauf nach Monat', bars(R.chart, ms.slice(-12), { cap: `${h.name}: Quote pro Monat in Prozent`, label: 'all' })) : wk.length > 2 ? card('Verlauf nach Woche', bars(R.chart, wk.map(wkBar), { cap: `${h.name}: Quote pro Woche in Prozent`, label: 'all' })) : ''}
  ${r.len >= 14 ? card('Wochentage', bars(R.chart, X.weekdays(b, h).map((w) => ({ label: w.name, short: w.short, p: w.p })), { cap: `${h.name}: Quote pro Wochentag in Prozent` })) : ''}
  ${g.all ? card('Wochenziel', `<p>In ${g.hit} von ${g.all} vollen Wochen erreicht.</p>`) : ''}
  ${un.map((u) => `<p class="hint">Für ${D.short(u.from)} bis ${D.short(u.to)} stimmen die Summen, einzelne Tage können vertauscht sein. Bei „Zusammenhänge“ ist dieser Zeitraum für ${esc(h.name)} deshalb ausgenommen.</p>`).join('')}`;
}
