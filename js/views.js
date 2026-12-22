// Alle Ansichten als HTML. x = { S, B, T, U, R } (Zustand, Auswertung, heute, Oberfläche, Design)
import * as D from './dates.js';
import * as X from './stats.js';
import { esc, col, onc, heroHTML, habitsHTML, mark, DESIGNS } from './design.js';
import { ana, habit } from './analyse.js';
import { design, icon, iconPick, settings } from './studio.js';

export const pc = (p) => (p === null ? '–' : `${Math.round(p * 100)} %`);
export const nf = (n) => n.toLocaleString('de-DE');
const I = {
  tag: '<path d="M4 12.5l5.2 5.2L20 6.5"/>', kal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/>', jour: '<path d="M5 3.5h12.5a1.5 1.5 0 0 1 1.5 1.5v15.5H7a2 2 0 0 1-2-2zM5 18.500a2 2 0 0 1 2-2h12M9 8h6"/>', ana: '<path d="M4 20V12M10 20V4M16 20V9M21 20H3"/>', mehr: '<circle cx="6" cy="6" r="2.600"/><circle cx="18" cy="6" r="2.600"/><circle cx="6" cy="18" r="2.600"/><circle cx="18" cy="18" r="2.600"/>',
  undo: '<path d="M8 5L4 9l4 4M4.500 9H14a5.500 5.500 0 0 1 0 11h-4"/>', pal: '<path d="M12 3a9 9 0 1 0 0 18c1.600 0 2-1.200 1.400-2.300-.7-1.400.2-2.700 1.800-2.700H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10z"/><path d="M7.500 12h.01M9.500 7.800h.01M14.500 7.800h.01"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', up: '<path d="M5 15l7-7 7 7"/>', dn: '<path d="M5 9l7 7 7-7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
};
export const ic = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const ib = (act, icon, label, data = '', dis = false) => `<button class="ib" data-act="${act}" ${data} aria-label="${label}" ${dis ? 'disabled' : ''}>${ic(icon)}</button>`;
export const seg = (act, cur, opts, cls = '') => `<div class="seg ${cls}" role="tablist">${opts.map(([k, t]) => `<button role="tab" data-act="${act}" data-v="${k}" aria-selected="${k === cur}">${t}</button>`).join('')}</div>`;
export const card = (t, body, cls = '', extra = '') => `<section class="card ${cls}">${t ? `<div class="ch"><h2>${t}</h2>${extra}</div>` : ''}${body}</section>`;
export const top = (x, h, sub, back) => `<header class="top${back ? ' sub' : ''}">${back ? ib('back', 'l', 'Zurück') : ''}<div class="tt"><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="tools">${ib('undo', 'undo', 'Rückgängig', '', !x.undo)}${ib('more', 'pal', 'Design wählen', 'data-v="design"')}</div></header>`;
export const stepper = (act, label, prevOff, nextOff, data = '') => `<div class="stepper">${ib(act, 'l', 'Zurück', `data-n="-1" ${data}`, prevOff)}<strong>${label}</strong>${ib(act, 'r', 'Weiter', `data-n="1" ${data}`, nextOff)}</div>`;

/* ---------- Tage in Kalendern ---------- */
export function stateOf(x, d) {
  if (d > x.T || d < x.S.start) return { off: true, p: null, st: 'fut' };
  const o = x.B.by[d]; if (o.brk) return { p: null, st: 'brk', o }; return { p: o.p, st: o.open ? 'open' : '', o };
}
export const dayTitle = (x, d, s) => `${D.long(d)}${s.off ? '' : s.st === 'brk' ? `, ${X.BREAKS[s.o.brk.type].name}` : s.p === null ? ', offen' : `, ${pc(s.p)}`}`;
function dayBtn(x, d, { sel = false, label = D.dnum(d), h = null } = {}) {
  const s = stateOf(x, d); let p = s.p, st = s.st;
  if (h && !s.off && s.st !== 'brk') { p = s.o.rec?.done ? (s.o.rec.done.includes(h.id) ? 1 : 0) : null; if (!s.o.act.includes(h)) p = null; }
  const j = !s.off && !h && s.o.rec && (s.o.rec.note || s.o.rec.high || s.o.rec.mood);
  return `<button class="db${d === x.T ? ' now' : ''}${sel ? ' sel' : ''}${j ? ' has-j' : ''}" data-act="day" data-d="${d}" ${s.off ? 'disabled' : ''} aria-label="${dayTitle(x, d, s)}">${mark(x.R, p, st)}<span class="dn">${label}</span></button>`;
}

/* ---------- Tag ---------- */
export function itemsFor(x, d) {
  const past = x.B.list.filter((o) => o.counts && o.d <= d).slice(-14);
  return X.habitsOn(x.S, d).map((h) => { const r = X.habitRate(past, h); return { h, on: !!x.S.days[d]?.done?.includes(h.id), cur: d === x.T ? X.streak(x.B, h).cur : 0, qty: x.S.days[d]?.qty?.[h.id] || 0, stage: r.p ? Math.min(5, Math.ceil(r.p * 5)) : 0 }; });
}
const dayName = (x, d) => (d === x.T ? 'Heute' : d === D.add(x.T, -1) ? 'Gestern' : D.WD[D.wd(d)]);
export function heroFor(x, d, u = 'm') {
  const items = itemsFor(x, d), brk = X.breakOn(x.S, d);
  return heroHTML(x.R, { items, done: items.filter((i) => i.on).length, poss: items.length, day: d === x.T ? 'heute' : '', lv: X.level(x.S, x.B), brk: brk && X.BREAKS[brk.type].name, u });
}
function banners(x) {
  const out = [], od = X.openDays(x.B), m = x.S.meta;
  if (x.saveFail) out.push('<div class="ban bad" role="alert"><p>Speichern klappt gerade nicht. Sichere deine Daten als Backup und schließ andere Apps.</p><button class="btn sm" data-act="more" data-v="backup">Backup</button></div>');
  if (od.length && x.U.date === x.T) out.push(`<div class="ban"><p><b>${od.length === 1 ? `${D.short(od[0])} ist noch offen.` : `${od.length} Tage sind noch offen.`}</b> Offene Tage zählen nicht in deine Quote.</p><button class="btn sm" data-act="day" data-d="${od.at(-1)}">Nachtragen</button></div>`);
  if (backupDue(x) && x.U.date === x.T) out.push(`<div class="ban"><p><b>Zeit für ein Backup.</b> ${m.lastBackup ? `Das letzte ist ${D.diff(m.lastBackup.slice(0, 10), x.T)} Tage alt.` : 'Du hast noch keins gemacht.'}</p><button class="btn sm" data-act="more" data-v="backup">Sichern</button></div>`);
  return out.join('');
}
export const backupDue = ({ S, T }) => { const a = S.meta.lastBackup || S.meta.firstUse; return !!a && D.diff(a.slice(0, 10), T) >= (S.meta.lastBackup ? S.meta.backupEvery : 3); };
const faces = (act, arr, v, name) => `<fieldset class="faces"><legend>${name}</legend>${arr.slice(1).map(([e, t], i) => `<button data-act="${act}" data-v="${i + 1}" aria-pressed="${v === i + 1}" aria-label="${name}: ${t}"><span class="emo">${e}</span><small>${t}</small></button>`).join('')}</fieldset>`;

export function tag(x) {
  const { S, U, T } = x, d = U.date, rec = S.days[d] || {}, o = x.B.by[d], mo = D.monday(d), brk = o?.brk, lv = X.level(S, x.B);
  const wk = Array.from({ length: 7 }, (_, i) => D.add(mo, i)), show = (k, h) => (S.prefs.hide.includes(k) ? '' : h);
  return `${top(x, dayName(x, d), D.long(d).replace(/^\S+ /, d === T || d === D.add(T, -1) ? '$&' : ''), !!U.from)}
  ${show('streifen', `<div class="daynav">${ib('step', 'l', 'Tag zurück', 'data-n="-1"', d <= S.start)}<div class="strip">${wk.map((k, i) => `<div class="sd"><small>${D.WD2[i]}</small>${dayBtn(x, k, { sel: k === d })}</div>`).join('')}</div>${ib('step', 'r', 'Tag weiter', 'data-n="1"', d >= T)}</div>`)}
  ${show('chips', `<div class="chips"><button class="chip" data-act="goto" data-n="-1" aria-pressed="${d === D.add(T, -1)}" ${D.add(T, -1) < S.start ? 'disabled' : ''}>Gestern</button><button class="chip" data-act="goto" data-n="0" aria-pressed="${d === T}">Heute</button><label class="chip pick">Datum<input type="date" data-in="pick" min="${S.start}" max="${T}" value="${d}" aria-label="Datum wählen"></label></div>`)}
  ${banners(x)}
  ${show('hero', heroFor(x, d))}
  ${habitsHTML(x.R, itemsFor(x, d))}
  ${!rec.done && d < T && !brk ? '<div class="ban"><p>Dieser Tag ist noch offen. Tippe an, was du geschafft hast.</p><button class="btn sm" data-act="zero">Nichts geschafft</button></div>' : ''}
  ${show('journal', card('Journal', `${faces('mood', X.MOODS, rec.mood, 'Stimmung')}${faces('energy', X.ENERGY, rec.energy, 'Energie')}
    <label class="fld"><span>Highlight des Tages</span><input data-in="high" maxlength="500" value="${esc(rec.high || '')}" placeholder="Was war heute besonders?" autocomplete="off"></label>
    <label class="fld"><span>Notiz</span><textarea data-in="note" rows="4" placeholder="Schreib auf, was dir durch den Kopf geht.">${esc(rec.note || '')}</textarea></label>`, 'journal'))}
  ${show('auszeit', card('Auszeit', `<p class="hint">Auszeit-Tage zählen nicht in Quoten und brechen keine Serie.</p><div class="chips">${Object.entries(X.BREAKS).map(([k, b]) => `<button class="chip" data-act="brkday" data-v="${k}" aria-pressed="${brk?.type === k}">${b.icon} ${b.name}</button>`).join('')}<button class="chip" data-act="more" data-v="breaks">Zeitraum wählen</button></div>`))}
  ${x.R.hero === 'arcade' || S.prefs.hide.includes('level') ? '' : `<button class="lvl" data-act="more" data-v="wins"><b>Level ${lv.L}</b><span>${X.title(lv.L)}</span><i><em style="width:${Math.round(lv.p * 100)}%"></em></i><small>${nf(lv.xp)} XP</small></button>`}`;
}

/* ---------- Kalender: Woche, Monat, Tabelle, Jahr ---------- */
export const legend = `<div class="legend"><span>0 %</span>${[0, 0.25, 0.5, 0.75, 1].map((p) => `<i class="cell" style="--p:${p * 100}%"></i>`).join('')}<span>100 %</span><i class="cell open"></i><span>offen</span><i class="cell brk"></i><span>Auszeit</span></div>`;
export const cellCls = (s) => (s.off ? 'fut' : s.st);
function woche(x) {
  const { S, U, T } = x, a = U.wk, ds = Array.from({ length: 7 }, (_, i) => D.add(a, i)), hs = S.habits.filter((h) => ds.some((d) => X.isActive(h, d, S.days[d])));
  const w = X.between(x.B, a, D.add(a, 6));
  return `${stepper('wk', `KW ${D.week(a)}<small>${D.short(a)} bis ${D.short(D.add(a, 6))}</small>`, a <= S.start, D.add(a, 7) > T)}
  <section class="card tight"><table class="wg"><thead><tr><th></th>${ds.map((d, i) => `<th><button class="hd${d === T ? ' now' : ''}" data-act="day" data-d="${d}" ${d > T || d < S.start ? 'disabled' : ''} aria-label="${D.long(d)} öffnen"><small>${D.WD2[i]}</small>${D.dnum(d)}</button></th>`).join('')}<th><small>Ziel</small></th></tr></thead><tbody>
  ${hs.map((h) => { const n = ds.filter((d) => S.days[d]?.done?.includes(h.id)).length; return `<tr style="--hc:${col(x.R, h)};--hon:${onc(x.R, h)}"><th scope="row"><button class="hn" data-act="habit" data-h="${h.id}"><span class="emo">${esc(h.icon)}</span><span>${esc(h.name).replaceAll('/', '/<wbr>')}</span></button></th>${ds.map((d) => tick(x, h, d)).join('')}<td class="goal${n >= h.goal ? ' hit' : ''}">${n}/${h.goal}</td></tr>`; }).join('')}
  </tbody><tfoot><tr><th scope="row">Quote</th>${ds.map((d) => { const s = stateOf(x, d); return `<td>${s.p === null ? '' : Math.round(s.p * 100)}</td>`; }).join('')}<td><b>${X.rate(w) === null ? '–' : Math.round(X.rate(w) * 100)}</b></td></tr></tfoot></table></section>
  ${card('Wochenbericht', X.weekReport(S, x.B, a).map((t) => `<p>${esc(t)}</p>`).join(''), 'report')}`;
}
function tick(x, h, d) {
  const s = stateOf(x, d), v = x.S.days[d]?.done?.includes(h.id), act = !s.off && X.isActive(h, d, x.S.days[d]);
  return `<td><button class="tc${v ? ' on' : ''}${!v && x.S.days[d]?.qty?.[h.id] && h.qty ? ' some' : ''} ${cellCls(s)}" data-act="cell" data-h="${h.id}" data-d="${d}" ${act ? '' : 'disabled'} aria-pressed="${!!v}" aria-label="${esc(h.name)}, ${D.short(d)}"></button></td>`;
}
export const mBounds = (x, m) => [m <= D.ym(x.S.start), m >= D.ym(x.T)];
export function monthGrid(x, m, h) {
  const lead = D.wd(m + '-01');
  return `<div class="mg"><div class="mh">${D.WD2.map((w) => `<small>${w}</small>`).join('')}</div><div class="mb">${'<span></span>'.repeat(lead)}${Array.from({ length: D.mlen(m) }, (_, i) => dayBtn(x, D.mday(m, i + 1), { h })).join('')}</div></div>`;
}
function monat(x) {
  const m = x.U.month, ds = X.inMonth(x.B, m), [a, b] = mBounds(x, m), cmp = X.compareMonth(x.B, m);
  return `${stepper('mon', D.mname(m), a, b)}<section class="card cal">${monthGrid(x, m)}${legend}</section>
  ${card('', `<div class="tiles"><div><b>${pc(X.rate(ds))}</b><span>Quote</span></div><div><b>${X.ticks(ds)}</b><span>Häkchen</span></div><div><b>${ds.filter((o) => o.counts).length}</b><span>gezählte Tage</span></div></div>${cmp ? `<p class="hint">${cmpText(cmp)}</p>` : ''}`)}`;
}
export const cmpText = (c) => { const n = Math.round(c.delta * 100), w = c.day ? `im ${D.MON[+c.prev.slice(5) - 1]} bis zum ${c.day}.` : `im ${D.MON[+c.prev.slice(5) - 1]}`; return n === 0 ? `Genau so viel wie ${w} (${pc(c.b)}).` : `${Math.abs(n)} Prozentpunkte ${n > 0 ? 'mehr' : 'weniger'} als ${w} (${pc(c.b)}).`; };
function tabelle(x) {
  const { S, T } = x, m = x.U.month, n = D.mlen(m), ds = Array.from({ length: n }, (_, i) => D.mday(m, i + 1)), hs = S.habits.filter((h) => ds.some((d) => X.isActive(h, d, S.days[d]))), M = X.inMonth(x.B, m), [a, b] = mBounds(x, m);
  return `${stepper('mon', D.mname(m), a, b)}<section class="card tight"><div class="sheetwrap" id="tabscroll" tabindex="0"><table class="mt"><thead><tr><th>Gewohnheit</th>${ds.map((d) => `<th><button class="hd${d === T ? ' now' : ''}" data-act="day" data-d="${d}" ${d > T || d < S.start ? 'disabled' : ''} aria-label="${D.long(d)} öffnen"><small>${D.WD2[D.wd(d)]}</small>${D.dnum(d)}</button></th>`).join('')}<th>Summe</th><th>Quote</th></tr></thead><tbody>
  ${hs.map((h) => { const r = X.habitRate(M, h), all = M.filter((o) => o.rec?.done?.includes(h.id)).length; return `<tr style="--hc:${col(x.R, h)};--hon:${onc(x.R, h)}"><th scope="row"><button class="hn" data-act="habit" data-h="${h.id}"><span class="emo">${esc(h.icon)}</span><span>${esc(h.name).replaceAll('/', '/<wbr>')}</span></button></th>${ds.map((d) => tick(x, h, d)).join('')}<td><b>${all}</b></td><td>${pc(r.p)}</td></tr>`; }).join('')}
  </tbody><tfoot><tr><th scope="row">Quote in %</th>${ds.map((d) => { const s = stateOf(x, d); return `<td>${s.p === null ? '' : Math.round(s.p * 100)}</td>`; }).join('')}<td><b>${X.ticks(M)}</b></td><td><b>${pc(X.rate(M))}</b></td></tr></tfoot></table></div></section><p class="hint">Ein Feld antippen setzt oder entfernt das Häkchen. Die Tageszahl oben öffnet den ganzen Tag.</p>`;
}
const yearStart = (x) => { const s = x.S.start, y = +s.slice(0, 4) + x.U.year; return `${y}${s.slice(4)}`; };
const yearEnd = (a) => D.add(`${+a.slice(0, 4) + 1}${a.slice(4)}`, -1);
function jahr(x) {
  const a = yearStart(x), b = yearEnd(a), ms = []; for (let m = D.ym(a); m <= D.ym(b); m = D.madd(m, 1)) ms.push(m);
  const ds = X.between(x.B, a, b);
  return `${stepper('yr', `${D.MON3[+a.slice(5, 7) - 1]} ${a.slice(0, 4)} bis ${D.MON3[+b.slice(5, 7) - 1]} ${b.slice(0, 4)}`, x.U.year <= 0, yearEnd(a) >= x.T)}
  <section class="card"><div class="yr">${ms.map((m) => { const M = X.inMonth(x.B, m), r = X.rate(M); return `<div class="ym"><button data-act="openmonth" data-v="${m}" ${m > D.ym(x.T) ? 'disabled' : ''}><b>${D.MON3[+m.slice(5) - 1]}</b><small>${r === null ? '' : pc(r)}</small></button><div class="yg">${'<span></span>'.repeat(D.wd(m + '-01'))}${Array.from({ length: D.mlen(m) }, (_, i) => { const d = D.mday(m, i + 1), s = stateOf(x, d); return `<button class="cell ${cellCls(s)}${d === x.T ? ' now' : ''}" style="--p:${Math.round((s.p || 0) * 100)}%" data-act="day" data-d="${d}" ${s.off ? 'disabled' : ''} aria-label="${dayTitle(x, d, s)}"></button>`; }).join('')}</div></div>`; }).join('')}</div>${legend}</section>
  ${card('', `<div class="tiles"><div><b>${pc(X.rate(ds))}</b><span>Quote</span></div><div><b>${nf(X.ticks(ds))}</b><span>Häkchen</span></div><div><b>${ds.filter((o) => o.counts).length}</b><span>gezählte Tage</span></div></div>`)}`;
}
export function kal(x) {
  const v = x.U.cal;
  return `${top(x, 'Kalender')}${seg('cal', v, [['woche', 'Woche'], ['monat', 'Monat'], ['tabelle', 'Tabelle'], ['jahr', 'Jahr']])}<div data-k="${v}">${{ woche, monat, tabelle, jahr }[v](x)}</div>`;
}

/* ---------- Journal ---------- */
export function journalList(x) {
  const { S } = x, q = x.U.q.trim().toLowerCase(), ds = X.journalDays(S).reverse();
  if (!ds.length) return '<div class="card empty"><p>Hier entsteht deine Zeitleiste.</p><p>Schreib unter „Heute“ eine Notiz oder wähl deine Stimmung, dann erscheint sie hier.</p><button class="btn" data-act="goto" data-n="0">Ersten Eintrag schreiben</button></div>';
  const hit = ds.filter((d) => { const r = S.days[d]; return !q || [r.note, r.high, D.long(d), r.mood && X.MOODS[r.mood][1], r.energy && X.ENERGY[r.energy][1]].join(' ').toLowerCase().includes(q); });
  if (!hit.length) return `<div class="card empty"><p>Nichts gefunden für „${esc(x.U.q)}“.</p></div>`;
  const mk = (t) => { const s = esc(t); if (!q) return s; const i = t.toLowerCase().indexOf(q); return i < 0 ? s : `${esc(t.slice(0, i))}<mark>${esc(t.slice(i, i + q.length))}</mark>${esc(t.slice(i + q.length))}`; };
  let last = '';
  return `<p class="hint">${hit.length === 1 ? '1 Eintrag' : `${hit.length} Einträge`}</p><div class="tl">${hit.map((d) => { const r = S.days[d], m = D.ym(d), s = d >= S.start && d <= x.T ? stateOf(x, d) : { p: null }, head = m !== last ? `<h2>${D.mname(m)}</h2>` : ''; last = m;
    return `${head}<button class="te" data-act="day" data-d="${d}" data-k="${d}"><span class="tdot emo">${r.mood ? X.MOODS[r.mood][0] : '✏️'}</span><span class="tb"><b>${D.long(d).replace(/ \d{4}$/, '')}</b>${r.high ? `<strong>⭐ ${mk(r.high)}</strong>` : ''}${r.note ? `<span class="nt">${mk(r.note)}</span>` : ''}<small>${[r.mood && `Stimmung ${X.MOODS[r.mood][1]}`, r.energy && `Energie ${X.ENERGY[r.energy][1]}`, s.p !== null && `Quote ${pc(s.p)}`].filter(Boolean).join(', ')}</small></span></button>`; }).join('')}</div>`;
}
export const jour = (x) => `${top(x, 'Journal')}<label class="search"><span class="vh">Journal durchsuchen</span><input type="search" data-in="q" value="${esc(x.U.q)}" placeholder="Notizen, Highlights oder Stimmung suchen"></label><div id="jl">${journalList(x)}</div>`;

/* ---------- Mehr ---------- */
function menu(x) {
  const lv = X.level(x.S, x.B), b = X.badges(x.S, x.B).filter((k) => k.ok).length;
  const e = [['design', '🎨', 'Design', DESIGNS[x.R.design].name], ['habits', '🧩', 'Gewohnheiten', `${x.S.habits.filter((h) => !h.archived).length} aktiv`], ['wins', '🏆', 'Erfolge', `Level ${lv.L}, ${b} Abzeichen`], ['breaks', '🏝️', 'Auszeiten', x.S.breaks.length ? `${x.S.breaks.length} eingetragen` : 'Ferien, krank, Pause'], ['review', '🎞️', 'Jahresrückblick', 'Als Bild teilen'], ['backup', '🛟', 'Backup', x.S.meta.lastBackup ? `Zuletzt ${D.short(x.S.meta.lastBackup.slice(0, 10))}` : 'Noch keins'], ['icon', '📲', 'App-Icon', 'Aussuchen'], ['settings', '⚙️', 'Einstellungen', x.S.prefs.sound ? 'Töne an' : 'Töne aus']];
  return `${top(x, 'Mehr')}<div class="menu">${e.map(([k, i, t, s], n) => `<button class="card" data-act="more" data-v="${k}" style="--mc:var(--a${(n % 5) + 1})"><span class="emo">${i}</span><b>${t}</b><small>${esc(s)}</small></button>`).join('')}</div><p class="hint">Alle Daten liegen nur auf diesem Gerät. Die App schickt nichts ins Internet.</p>`;
}
function habitsAdmin(x) {
  const act = x.S.habits.filter((h) => !h.archived), arc = x.S.habits.filter((h) => h.archived);
  return `${top(x, 'Gewohnheiten', '', true)}<button class="btn pri wide" data-act="edit" data-h="">Gewohnheit hinzufügen</button><div class="hl">${act.map((h, i) => `<div class="card hrow" data-k="${h.id}" style="--hc:${h.color}"><span class="hi emo">${esc(h.icon)}</span><button class="hm" data-act="edit" data-h="${h.id}"><b>${esc(h.name)}</b><small>${h.goal === 7 ? 'Jeden Tag' : `${h.goal}-mal pro Woche`}${h.qty ? `, ${X.num(h.qty.target)} ${esc(h.qty.unit)}` : ''}</small></button>${ib('sort', 'up', `${esc(h.name)} nach oben`, `data-h="${h.id}" data-n="-1"`, i === 0)}${ib('sort', 'dn', `${esc(h.name)} nach unten`, `data-h="${h.id}" data-n="1"`, i === act.length - 1)}</div>`).join('')}</div>
  ${arc.length ? card('Archiv', `<p class="hint">Archivierte Gewohnheiten zählen bis zum Archivtag weiter in deinen Auswertungen.</p><div class="hl">${arc.map((h) => `<div class="hrow" style="--hc:${h.color}"><span class="hi emo">${esc(h.icon)}</span><span class="hm"><b>${esc(h.name)}</b><small>seit ${D.short(h.archived)}</small></span><button class="btn sm" data-act="unarchive" data-h="${h.id}">Zurückholen</button></div>`).join('')}</div>`) : ''}`;
}
function breaks(x) {
  const f = x.U.brk, list = [...x.S.breaks].sort((a, b) => (a.from < b.from ? 1 : -1));
  return `${top(x, 'Auszeiten', 'Zählen nicht in Quoten und brechen keine Serien.', true)}
  ${card(f.id ? 'Auszeit ändern' : 'Auszeit eintragen', `<div class="chips">${Object.entries(X.BREAKS).map(([k, b]) => `<button class="chip" data-act="brktype" data-v="${k}" aria-pressed="${f.type === k}">${b.icon} ${b.name}</button>`).join('')}</div><div class="cols"><label class="fld"><span>Von</span><input type="date" data-in="bfrom" value="${f.from}"></label><label class="fld"><span>Bis</span><input type="date" data-in="bto" value="${f.to}"></label></div><label class="fld"><span>Name (freiwillig)</span><input data-in="blabel" maxlength="60" value="${esc(f.label)}" placeholder="z. B. Weihnachtsferien"></label>${f.err ? `<p class="err" role="alert">${f.err}</p>` : ''}<div class="cols"><button class="btn pri" data-act="brksave">${f.id ? 'Änderung speichern' : 'Auszeit speichern'}</button>${f.id ? '<button class="btn" data-act="brkcancel">Abbrechen</button>' : ''}</div>`)}
  <div class="hl">${list.map((b) => `<div class="card hrow" data-k="${b.id}"><span class="hi emo">${X.BREAKS[b.type].icon}</span><button class="hm" data-act="brkedit" data-id="${b.id}"><b>${esc(b.label || X.BREAKS[b.type].name)}</b><small>${b.from === b.to ? D.long(b.from) : `${D.short(b.from)} bis ${D.short(b.to)} ${b.to.slice(0, 4)}, ${D.diff(b.from, b.to) + 1} Tage`}</small></button>${ib('brkdel', 'x', 'Auszeit löschen', `data-id="${b.id}"`)}</div>`).join('') || '<p class="hint">Noch keine Auszeit eingetragen.</p>'}</div>`;
}
function wins(x) {
  const { S, B, U } = x, lv = X.level(S, B), bs = X.badges(S, B), m = U.month, ch = X.challenges(S, B, m), [a, b] = mBounds(x, m), jk = S.habits.filter((h) => !h.archived).map((h) => ({ h, s: X.streak(B, h) })).filter((k) => k.s.cur > 1 || k.s.jokers).sort((p, q) => q.s.cur - p.s.cur), hs = S.habits.filter((h) => !h.archived);
  return `${top(x, 'Erfolge', '', true)}<section class="card lvcard"><div class="lvn"><small>Level</small><b>${lv.L}</b></div><div><strong>${X.title(lv.L)}</strong><span class="meter big"><i style="width:${Math.round(lv.p * 100)}%"></i></span><small>${nf(lv.xp)} XP, noch ${nf(lv.hi - lv.xp)} bis Level ${lv.L + 1}</small></div><p class="hint">Häkchen 10 XP, perfekter Tag 50 XP, Journal-Eintrag 5 XP.</p></section>
  ${card('Monats-Challenges', `${stepper('mon', D.mname(m), a, b)}<ul class="chs">${ch.map((c) => `<li class="${c.ok ? 'ok' : ''}"><span class="emo">${c.ok ? '✅' : esc(c.icon)}</span><div><b>${esc(c.name)}</b><small>${esc(c.how)}</small><span class="meter"><i style="width:${(c.v / c.goal) * 100}%"></i></span></div><span>${c.raw}${c.unit || ''} / ${c.goal}${c.unit || ''}</span>${c.id ? ib('chdel', 'x', 'Challenge löschen', `data-id="${c.id}"`) : ''}</li>`).join('')}</ul><div class="chadd"><label class="fld"><span>Eigene Challenge</span><select data-in="chh">${hs.map((h) => `<option value="${h.id}" ${U.ch.habit === h.id ? 'selected' : ''}>${esc(h.icon)} ${esc(h.name)}</option>`).join('')}</select></label><label class="fld"><span>Wie oft</span><input type="number" inputmode="numeric" min="1" max="31" data-in="cht" value="${U.ch.target}"></label><button class="btn" data-act="chadd">Hinzufügen</button></div>`)}
  ${card('Serien und Joker', jk.length ? `<ul class="chs">${jk.map(({ h, s }) => `<li><span class="emo">${esc(h.icon)}</span><div><b>${esc(h.name)}</b><small>${s.jokers ? `${'🃏'.repeat(s.jokers)} bereit` : 'Kein Joker'}</small></div><span>${s.cur} Tage</span></li>`).join('')}</ul>` : '<p>Noch läuft keine Serie. Zwei Tage hintereinander reichen für den Anfang.</p>')}
  ${card(`Abzeichen: ${bs.filter((k) => k.ok).length} von ${bs.length}`, `<div class="bgs">${bs.map((k) => `<div class="bdg${k.ok ? ' ok' : ''}"><span class="emo">${k.icon}</span><b>${k.name}</b><small>${k.how}</small>${k.ok ? '' : `<span class="meter"><i style="width:${(k.v / k.goal) * 100}%"></i></span><small>${k.v} / ${nf(k.goal)}${k.unit}</small>`}</div>`).join('')}</div>`)}`;
}
export function reviewRanges(x) {
  const s = x.S.start, o = []; for (let y = +s.slice(0, 4); y <= +x.T.slice(0, 4); y++) o.push([`k${y}`, String(y), y + '-01-01' < s ? s : y + '-01-01', y + '-12-31']);
  if (s.slice(5) !== '01-01') for (let k = 0; `${+s.slice(0, 4) + k}${s.slice(4)}` <= x.T; k++) { const a = `${+s.slice(0, 4) + k}${s.slice(4)}`; o.push([`t${k}`, `${a.slice(0, 4)}/${String(+a.slice(2, 4) + 1)}`, a, yearEnd(a)]); }
  return o;
}
function review(x) {
  const rs = reviewRanges(x);
  return `${top(x, 'Jahresrückblick', '', true)}${seg('rev', x.U.rev || rs[0][0], rs.map(([k, n]) => [k, n]))}<div class="revwrap"><canvas id="rev" width="1080" height="1920" role="img" aria-label="Jahresrückblick als Bild"></canvas></div><div class="cols"><button class="btn pri" data-act="revshare">Bild teilen</button><button class="btn" data-act="revsave">Bild speichern</button></div><p class="hint">Das Bild nutzt dein aktuelles Design. Notizen und Stimmung kommen darin nicht vor.</p>`;
}
function backup(x) {
  const m = x.S.meta;
  return `${top(x, 'Backup', '', true)}
  ${x.env.ios && !x.env.app ? '<div class="ban bad"><p><b>Du bist gerade in Safari.</b> Leg die App zuerst auf den Home-Bildschirm und importiere dort. Die App auf dem Home-Bildschirm hat einen eigenen Speicher und sieht nichts von dem, was du hier einträgst.</p></div>' : ''}
  ${card('Sichern', `<p>${m.lastBackup ? `Letztes Backup: ${D.long(m.lastBackup.slice(0, 10))}.` : 'Du hast noch kein Backup gemacht.'}</p><p class="hint">Die Datei enthält alles: Häkchen, Journal, Auszeiten und dein Design. Leg sie zum Beispiel in „Dateien“ oder iCloud Drive ab.</p><div class="cols">${x.env.share ? '<button class="btn pri" data-act="bshare">Backup teilen</button>' : ''}<button class="btn ${x.env.share ? '' : 'pri'}" data-act="bsave">Backup herunterladen</button></div>`)}
  ${card('Erinnerung', `<p class="hint">Wie alt darf dein letztes Backup werden?</p>${seg('bevery', String(m.backupEvery), [['7', '7 Tage'], ['14', '14 Tage'], ['30', '30 Tage']])}`)}
  ${card('Importieren', `<p>Lädt eine Backup-Datei oder deine <b>meine-daten.json</b>. Vor dem Übernehmen siehst du die Summen.</p><label class="btn filebtn">Datei auswählen<input type="file" accept=".json,application/json" data-in="file"></label>`)}`;
}
export function mehr(x) { const v = x.U.more; return v ? { design, habits: habitsAdmin, breaks, wins, review, backup, icon, settings }[v](x) : menu(x); }

export function welcome(x) {
  return `<div class="welcome"><div class="card"><h1>Dein buntes Habit-Journal</h1><p>Hake Gewohnheiten ab, schreib dein Journal und such dir ein Design aus, das zu dir passt.</p>${x.env.ios && !x.env.app ? '<div class="ban bad"><p><b>Noch nicht hier importieren.</b> Tippe in Safari auf „Teilen“, dann auf „Zum Home-Bildschirm“, und öffne die App von dort. Sie hat dann ihren eigenen Speicher.</p></div><h2>Such dir vorher ein Icon aus</h2>' + iconPick(x) : ''}<label class="btn pri wide filebtn">Meine Daten importieren<input type="file" accept=".json,application/json" data-in="file"></label><button class="btn wide" data-act="fresh">Ohne Daten starten</button><p class="hint">Alles bleibt auf diesem Gerät. Es gibt kein Konto und keinen Server.</p></div></div>`;
}
export const nav = (cur) => `<nav class="nav" aria-label="Hauptmenü">${[['tag', 'Heute'], ['kal', 'Kalender'], ['jour', 'Journal'], ['ana', 'Analysen'], ['mehr', 'Mehr']].map(([k, t]) => `<button data-act="tab" data-v="${k}" ${k === cur ? 'aria-current="page"' : ''}>${ic(k)}<span>${t}</span></button>`).join('')}<i class="ind"></i></nav>`;

/* ---------- Dialoge ---------- */
const EMO = '📚 ☀️ 🍬 💧 📱 💤 💼 🏃 🚫 🧊 😴 💪 🧘 🥗 🍎 🎸 🎨 ✍️ 🧹 🌱 🐕 🚴 🏊 🧠 🗣️ 💊 🦷 📵 💰 🙏 ❤️ ⭐'.split(' ');
export const COLORS = ['#F2453D', '#FF7A1A', '#FFB020', '#FFD43B', '#8BC926', '#22B866', '#10B9C4', '#1FA8FF', '#4B5BE0', '#7C5CFF', '#8E44C9', '#E645C8', '#FF5C8A', '#A0692E', '#5C6B7A', '#1E2440'];
export function sheet(x) {
  const s = x.U.sheet; if (!s) return '';
  const wrap = (t, b) => `<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${t}"><div class="ch"><h2>${t}</h2>${ib('close', 'x', 'Schließen')}</div>${b}</div>`;
  if (s.type === 'habit') {
    const f = s.f, tot = Object.values(x.S.days).filter((d) => d.done?.includes(f.id)).length;
    return wrap(f.id ? 'Gewohnheit bearbeiten' : 'Neue Gewohnheit', `<label class="fld"><span>Name</span><input data-in="hname" maxlength="60" value="${esc(f.name)}" placeholder="z. B. Meditieren"></label>
    <div class="fld"><span>Icon</span><div class="emos">${EMO.map((e) => `<button class="emo" data-act="hicon" data-v="${e}" aria-pressed="${f.icon === e}">${e}</button>`).join('')}<input data-in="hicon" maxlength="8" value="${esc(f.icon)}" aria-label="Eigenes Emoji"></div></div>
    <div class="fld"><span>Farbe</span><div class="cols16">${COLORS.map((c) => `<button data-act="hcolor" data-v="${c}" style="background:${c}" aria-pressed="${f.color.toUpperCase() === c}" aria-label="Farbe ${c}"></button>`).join('')}<label class="cpick" style="background:${f.color}"><input type="color" data-in="hcolor" value="${f.color}" aria-label="Eigene Farbe"></label></div></div>
    <div class="fld"><span>Wochenziel</span>${seg('hgoal', String(f.goal), [1, 2, 3, 4, 5, 6, 7].map((n) => [String(n), n === 7 ? 'täglich' : String(n)]))}</div>
    <div class="fld"><button class="sw1" role="switch" data-act="hqty" aria-checked="${!!f.qty}"><span>Menge zählen<small>Zum Beispiel Seiten, Gläser oder Minuten.</small></span><i></i></button>${f.qty ? `<div class="chips">${['Seiten', 'Gläser', 'Minuten', 'Liter', 'km', 'Stück'].map((u) => `<button class="chip" data-act="hunit" data-v="${u}" aria-pressed="${f.qty.unit === u}">${u}</button>`).join('')}</div><label class="fld"><span>Einheit</span><input data-in="qunit" maxlength="20" value="${esc(f.qty.unit)}" placeholder="z. B. Seiten"></label><div class="cols"><label class="fld"><span>Ziel pro Tag</span><input data-in="qtarget" inputmode="decimal" value="${esc(String(f.qty.target).replace('.', ','))}"></label><label class="fld"><span>Pro Tipp</span><input data-in="qstep" inputmode="decimal" value="${esc(String(f.qty.step).replace('.', ','))}"></label></div><p class="hint">Das Häkchen kommt von selbst, sobald du das Tagesziel erreichst. Ältere Häkchen bleiben, wie sie sind.</p>` : ''}</div>
    ${s.err ? `<p class="err" role="alert">${s.err}</p>` : ''}<button class="btn pri wide" data-act="hsave">Speichern</button>${f.id ? (tot ? `<button class="btn wide" data-act="archive">Archivieren</button><p class="hint">Verschwindet ab heute, die ${tot} Häkchen bleiben erhalten.</p>` : '<button class="btn wide" data-act="hdel">Löschen</button>') : ''}`);
  }
  if (s.type === 'qty') {
    const h = x.S.habits.find((k) => k.id === s.h), rec = x.S.days[s.d], v = rec?.qty?.[h.id] || 0, q = h.qty, ok = !!rec?.done?.includes(h.id), n = X.num(q.step);
    return wrap(`${esc(h.icon)} ${esc(h.name)}`, `<p class="hint">${s.d === x.T ? 'Heute' : D.long(s.d)}</p><div class="qty"><button class="btn" data-act="qadd" data-n="-1" aria-label="${n} ${esc(q.unit)} weniger" ${v ? '' : 'disabled'}>−</button><label><span class="vh">Menge in ${esc(q.unit)}</span><input data-in="qval" inputmode="decimal" value="${String(v).replace('.', ',')}"><small>von ${X.num(q.target)} ${esc(q.unit)}</small></label><button class="btn pri" data-act="qadd" data-n="1" aria-label="${n} ${esc(q.unit)} mehr">+</button></div><span class="meter big" style="--hc:${col(x.R, h)}"><i style="width:${Math.min(100, (v / q.target) * 100)}%"></i></span><p>${ok ? (v ? '✅ Tagesziel erreicht.' : '✅ Abgehakt ohne Menge.') : v ? `Noch ${X.num(q.target - v)} ${esc(q.unit)} bis zum Ziel.` : `Plus und Minus ändern um ${n} ${esc(q.unit)}. Oder tippe die Zahl direkt ein.`}</p><div class="cols">${ok ? '<button class="btn" data-act="qclear">Eintrag entfernen</button>' : '<button class="btn" data-act="qfull">Ziel erreicht</button>'}<button class="btn pri" data-act="close">Fertig</button></div>`);
  }
  if (s.type === 'import') {
    const { r } = s, n = Object.keys(r.state.days).length, ds = Object.keys(r.state.days).sort();
    return wrap('Daten importieren', `<p>${r.state.habits.length} Gewohnheiten, ${n} Tage${n ? ` vom ${D.short(ds[0])} ${ds[0].slice(0, 4)} bis ${D.short(ds.at(-1))} ${ds.at(-1).slice(0, 4)}` : ''}.</p>${r.checked ? (r.mismatch.length ? `<div class="ban bad"><p>Diese Summen passen nicht zur Datei: ${esc(r.mismatch.join(', '))}. Die Datei wurde vielleicht verändert.</p></div>` : '<div class="ban good"><p>✅ Alle Summen stimmen mit der Datei überein.</p></div>') : ''}<table class="sums"><tbody>${r.state.habits.map((h) => `<tr><th scope="row"><span class="emo">${esc(h.icon)}</span> ${esc(h.name)}</th><td>${r.sums[h.id]}</td></tr>`).join('')}</tbody><tfoot><tr><th>Zusammen</th><td>${nf(Object.values(r.sums).reduce((a, b) => a + b, 0))}</td></tr></tfoot></table>${x.S.habits.length ? '<div class="ban"><p>Der Import ersetzt alles, was gerade in der App steht.</p></div>' : ''}<button class="btn pri wide" data-act="doimport">Importieren</button>`);
  }
  return '';
}
export { ana, habit };
