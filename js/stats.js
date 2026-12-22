// Alle Regeln und Auswertungen. Reine Funktionen: gleicher Zustand, gleiches Ergebnis.
import * as D from './dates.js';

const JOKER_EVERY = 7, JOKER_MAX = 2;
export const BREAKS = { ferien: { name: 'Ferien', icon: '🏝️' }, krank: { name: 'Krank', icon: '🤒' }, pause: { name: 'Pause', icon: '⏸️' } };
export const MOODS = [null, ['😣', 'mies'], ['😕', 'mäßig'], ['😐', 'okay'], ['🙂', 'gut'], ['🤩', 'super']];
export const ENERGY = [null, ['🪫', 'leer'], ['🥱', 'müde'], ['🔋', 'okay'], ['⚡', 'fit'], ['🚀', 'randvoll']];

export const breakOn = (S, d) => S.breaks.find((b) => d >= b.from && d <= b.to) || null;
export const isActive = (h, d, rec) => (d >= h.since && (!h.archived || d < h.archived)) || !!rec?.done?.includes(h.id);
export const habitsOn = (S, d) => S.habits.filter((h) => isActive(h, d, S.days[d]));

let memo = { key: null };
export const resetCache = () => { memo = { key: null }; };

// Ein Eintrag je Tag vom Start bis heute. `counts` = zählt in Quoten.
export function build(S, T) {
  if (memo.key === T && memo.S === S) return memo;
  const list = [], by = {};
  for (let d = S.start; d <= T; d = D.add(d, 1)) {
    const rec = S.days[d], act = habitsOn(S, d), brk = breakOn(S, d);
    const done = rec?.done ? act.filter((h) => rec.done.includes(h.id)).length : 0;
    // Tage ohne jedes Häkchen-Protokoll sind offen; heute zählt ab dem ersten Häkchen.
    const open = !rec?.done || (d === T && done === 0);
    const o = { d, rec, brk, open: open && !brk, done, poss: act.length, act, counts: !brk && !open && act.length > 0 };
    o.p = act.length && !open ? done / act.length : null;
    list.push(o); by[d] = o;
  }
  memo = { key: T, S, T, list, by, h: {} };
  return memo;
}

export const rate = (days) => { let a = 0, b = 0; for (const x of days) if (x.counts) { a += x.done; b += x.poss; } return b ? a / b : null; };
export const between = (B, a, b) => B.list.filter((x) => x.d >= a && x.d <= b);
export const inMonth = (B, m) => B.list.filter((x) => D.ym(x.d) === m);
export const openDays = (B) => B.list.filter((x) => x.open && x.d < B.T).map((x) => x.d);
export const ticks = (days) => days.reduce((n, x) => n + x.done, 0);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

export function habitDays(B, h) { return B.list.filter((x) => x.act.includes(h)); }
export function habitRate(days, h) {
  let a = 0, b = 0; for (const x of days) if (x.counts && x.act.includes(h)) { b++; if (x.rec.done.includes(h.id)) a++; }
  return { done: a, poss: b, p: b ? a / b : null };
}

// Serie: offene Tage und Auszeiten werden übersprungen, ein Joker überbrückt einen verpassten Tag.
export function streak(B, h) {
  if (B.h[h.id]) return B.h[h.id];
  let run = 0, jok = 0, from = null, best = { n: 0 }, used = [], runUsed = 0;
  for (const x of B.list) {
    if (!x.act.includes(h) || !x.counts) continue;
    if (x.rec.done.includes(h.id)) {
      if (!run) { from = x.d; runUsed = 0; }
      run++; if (run % JOKER_EVERY === 0) jok = Math.min(JOKER_MAX, jok + 1);
      if (run > best.n) best = { n: run, from, to: x.d, jok: runUsed };
    } else if (x.d === B.T) continue;
    else if (run && jok) { jok--; runUsed++; used.push(x.d); }
    else { run = 0; jok = 0; }
  }
  return (B.h[h.id] = { cur: run, best, jokers: jok, used, from: run ? from : null });
}

export function weekdays(B, h) {
  return D.WD.map((name, i) => {
    const ds = B.list.filter((x) => x.counts && D.wd(x.d) === i && (!h || x.act.includes(h)));
    return { name, short: D.WD2[i], n: ds.length, p: h ? habitRate(ds, h).p : rate(ds) };
  });
}
export const extremes = (arr) => { const v = arr.filter((x) => x.p !== null); if (v.length < 2) return null; const s = [...v].sort((a, b) => b.p - a.p); return { best: s[0], worst: s.at(-1) }; };

export function months(S, B) { const r = []; for (let m = D.ym(S.start); m <= D.ym(B.T); m = D.madd(m, 1)) { const ds = inMonth(B, m); r.push({ m, p: rate(ds), n: ticks(ds), days: ds.filter((x) => x.counts).length }); } return r; }
export function weeks(S, B, h) {
  const r = [];
  for (let a = D.monday(S.start); a <= B.T; a = D.add(a, 7)) { const ds = between(B, a, D.add(a, 6)); r.push({ a, b: D.add(a, 6), p: h ? habitRate(ds, h).p : rate(ds), n: h ? habitRate(ds, h).done : ticks(ds), days: ds.filter((x) => x.counts && (!h || x.act.includes(h))).length }); }
  return r;
}

// Fairer Vergleich: laufender Monat gegen dieselben Tage des Vormonats.
export function compareMonth(B, m) {
  const cur = inMonth(B, m), prev = inMonth(B, D.madd(m, -1)), last = cur.filter((x) => x.counts).at(-1);
  if (!last || !prev.length) return null;
  const partial = D.ym(B.T) === m && D.dnum(last.d) < D.mlen(m), k = partial ? D.dnum(last.d) : 31;
  const a = rate(cur), b = rate(prev.filter((x) => D.dnum(x.d) <= k));
  return a === null || b === null ? null : { a, b, delta: a - b, full: rate(prev), day: partial ? k : null, prev: D.madd(m, -1) };
}

export function rolling(B, n = 7) {
  const v = B.list.filter((x) => x.counts);
  return v.map((x, i) => (i < n - 1 ? null : { d: x.d, p: rate(v.slice(i - n + 1, i + 1)) })).filter(Boolean);
}
export function trend(B) {
  const v = B.list.filter((x) => x.counts); if (v.length < 28) return null;
  const a = rate(v.slice(-14)), b = rate(v.slice(-28, -14)); return { a, b, delta: a - b };
}

export function goalWeeks(S, B, h) {
  let hit = 0, all = 0;
  for (const w of weeks(S, B, h)) { if (w.b >= B.T || !w.days) continue; all++; if (w.n >= Math.max(1, Math.round((h.goal * w.days) / 7))) hit++; }
  return { hit, all };
}

export const PAIR_MIN = 30, MOOD_MIN = 20;
const unsure = (S, h, d) => S.unsure.some((u) => u.habit === h.id && d >= u.from && d <= u.to);
export function pairs(S, B) {
  const hs = S.habits.filter((h) => !h.archived), out = [];
  for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
    let n11 = 0, n10 = 0, n01 = 0, n00 = 0;
    for (const x of B.list) {
      if (!x.counts || !x.act.includes(hs[i]) || !x.act.includes(hs[j]) || unsure(S, hs[i], x.d) || unsure(S, hs[j], x.d)) continue;
      const a = x.rec.done.includes(hs[i].id), b = x.rec.done.includes(hs[j].id);
      a ? (b ? n11++ : n10++) : (b ? n01++ : n00++);
    }
    const n = n11 + n10 + n01 + n00, A = n11 + n10, O = n01 + n00, Bb = n11 + n01, N = n10 + n00;
    if (n < PAIR_MIN || Math.min(A, O, Bb, N) < 10) continue;
    const phi = (n11 * n00 - n10 * n01) / Math.sqrt(A * O * Bb * N);
    out.push({ a: hs[i], b: hs[j], n, phi, withA: n11 / A, withoutA: n01 / O });
  }
  return out.sort((x, y) => y.phi - x.phi);
}
export function moodLinks(S, B, key = 'mood') {
  const ds = B.list.filter((x) => x.rec?.[key] && x.counts), out = [];
  if (ds.length < MOOD_MIN) return { n: ds.length, need: MOOD_MIN - ds.length, items: [] };
  for (const h of S.habits.filter((x) => !x.archived)) {
    const y = [], n = []; for (const x of ds) if (x.act.includes(h) && !unsure(S, h, x.d)) (x.rec.done.includes(h.id) ? y : n).push(x.rec[key]);
    if (y.length < 5 || n.length < 5) continue;
    out.push({ h, yes: mean(y), no: mean(n), delta: mean(y) - mean(n), n: y.length + n.length });
  }
  return { n: ds.length, need: 0, items: out.filter((x) => Math.abs(x.delta) >= 0.3).sort((a, b) => b.delta - a.delta) };
}

export function records(S, B) {
  const c = B.list.filter((x) => x.counts); if (!c.length) return null;
  const top = (a) => a.filter((x) => x.p !== null).reduce((m, x) => (!m || x.p >= m.p ? x : m), null);
  let run = 0, best = { n: 0 }; for (const x of c) { if (x.p >= 0.5) { run++; if (run > best.n) best = { n: run, to: x.d }; } else if (x.d !== B.T) run = 0; }
  const long = S.habits.map((h) => ({ h, ...streak(B, h).best })).sort((a, b) => b.n - a.n)[0];
  return { day: top(c), week: top(weeks(S, B).filter((w) => w.days >= 5)), month: top(months(S, B).filter((m) => m.days >= 10)), half: best, streak: long, perfect: c.filter((x) => x.p === 1).length };
}

export const journalDays = (S) => Object.entries(S.days).filter(([, r]) => r.mood || r.energy || r.note || r.high).map(([d]) => d).sort();

export function level(S, B) {
  const t = Object.values(S.days).reduce((n, r) => n + (r.done?.length || 0), 0), perf = B.list.filter((x) => x.p === 1).length, j = journalDays(S).length;
  const xp = t * 10 + perf * 50 + j * 5; let L = 1; while (xp >= 50 * L * (L + 1)) L++;
  const lo = 50 * L * (L - 1), hi = 50 * L * (L + 1);
  return { xp, L, lo, hi, p: (xp - lo) / (hi - lo), ticks: t, perfect: perf, journal: j };
}
export const TITLES = ['Funke', 'Entdecker', 'Sammler', 'Dranbleiber', 'Aufsteiger', 'Taktgeber', 'Meister', 'Virtuose', 'Legende'];
export const title = (L) => TITLES[Math.min(TITLES.length - 1, Math.floor((L - 1) / 3))];

export function badges(S, B) {
  const L = level(S, B), best = Math.max(0, ...S.habits.map((h) => streak(B, h).best.n)), c = B.list.filter((x) => x.counts);
  const max = (a) => Math.max(0, ...a), pc = (v) => Math.round((v || 0) * 100);
  const sums = S.habits.map((h) => Object.values(S.days).filter((d) => d.done?.includes(h.id)).length);
  const jok = S.habits.reduce((n, h) => n + streak(B, h).used.length, 0);
  const wk = weeks(S, B).filter((w) => w.days >= 5), mo = months(S, B).filter((m) => m.days >= 10);
  const goalHit = S.habits.reduce((n, h) => n + goalWeeks(S, B, h).hit, 0);
  const b = (icon, name, how, v, goal, unit = '') => ({ icon, name, how, v: Math.min(v, goal), goal, unit, ok: v >= goal });
  return [
    b('👣', 'Erster Schritt', 'Das erste Häkchen setzen', L.ticks, 1), b('💯', 'Hundert', '100 Häkchen sammeln', L.ticks, 100), b('🚀', 'Fünfhundert', '500 Häkchen sammeln', L.ticks, 500), b('🏔️', 'Tausend', '1.000 Häkchen sammeln', L.ticks, 1000), b('🌋', 'Zweitausend', '2.000 Häkchen sammeln', L.ticks, 2000),
    b('🔥', 'Wochenfeuer', 'Eine Serie von 7 Tagen', best, 7), b('☄️', 'Zwei Wochen', 'Eine Serie von 14 Tagen', best, 14), b('🌟', 'Monatsserie', 'Eine Serie von 30 Tagen', best, 30), b('💎', 'Unaufhaltsam', 'Eine Serie von 60 Tagen', best, 60),
    b('🌓', 'Halbe Sache? Nein', '7 Tage nacheinander mindestens 50 %', records(S, B)?.half.n || 0, 7), b('🎯', 'Fast perfekt', 'Ein Tag mit mindestens 80 %', pc(max(c.map((x) => x.p))), 80, ' %'), b('👑', 'Perfekter Tag', 'Ein Tag mit 100 %', L.perfect, 1), b('🏆', 'Zehnmal perfekt', '10 Tage mit 100 %', L.perfect, 10),
    b('📈', 'Starke Woche', 'Eine Woche mit mindestens 60 %', pc(max(wk.map((x) => x.p))), 60, ' %'), b('🗓️', 'Starker Monat', 'Ein Monat mit mindestens 60 %', pc(max(mo.map((x) => x.p))), 60, ' %'),
    b('🥇', 'Lieblings-Habit', 'Eine Gewohnheit 100-mal schaffen', max(sums), 100), b('🌈', 'Vielseitig', 'Jede Gewohnheit mindestens 25-mal', sums.length ? Math.min(...sums) : 0, 25),
    b('🎖️', 'Zielstrebig', '20 Wochenziele erreichen', goalHit, 20), b('🃏', 'Joker gespielt', 'Ein Joker rettet eine Serie', jok, 1),
    b('✏️', 'Erste Zeilen', 'Der erste Journal-Eintrag', L.journal, 1), b('📖', 'Tagebuch', '30 Journal-Einträge', L.journal, 30), b('📚', 'Chronik', '100 Journal-Einträge', L.journal, 100),
  ];
}

// Drei Vorschläge aus dem Vormonat plus eigene Challenges.
export function challenges(S, B, m) {
  const cur = inMonth(B, m), prev = inMonth(B, D.madd(m, -1)), out = [], len = D.mlen(m), over = m < D.ym(B.T);
  const hs = S.habits.filter((h) => !h.archived || D.ym(h.archived) > m);
  const add = (o) => out.push({ ...o, v: Math.min(o.raw, o.goal), ok: o.raw >= o.goal, over });
  if (prev.some((x) => x.counts) && hs.length) {
    const r = hs.map((h) => ({ h, r: habitRate(prev, h) })).filter((x) => x.r.poss).sort((a, b) => a.r.p - b.r.p);
    if (r[0]) { const g = Math.min(len, r[0].r.done + 4); add({ icon: r[0].h.icon, name: `Comeback: ${r[0].h.name}`, how: `${g}-mal in diesem Monat (Vormonat: ${r[0].r.done})`, raw: habitRate(cur, r[0].h).done, goal: g }); }
    const pr = rate(prev), g = Math.min(100, Math.ceil((pr * 100 + 5) / 5) * 5);
    add({ icon: '📈', name: 'Über dich hinaus', how: `Monatsquote von mindestens ${g} % (Vormonat: ${Math.round(pr * 100)} %)`, raw: Math.floor((rate(cur) || 0) * 100), goal: g, unit: ' %' });
  }
  if (hs.length) add({ icon: '⚡', name: 'Power-Tage', how: '8 Tage mit mindestens 60 %', raw: cur.filter((x) => x.counts && x.p >= 0.6).length, goal: 8 });
  for (const c of S.challenges.filter((x) => x.month === m)) { const h = S.habits.find((x) => x.id === c.habit); if (h) add({ id: c.id, icon: h.icon, name: h.name, how: `${c.target}-mal in diesem Monat`, raw: cur.filter((x) => x.rec?.done?.includes(h.id)).length, goal: c.target }); }
  return out;
}

const pct = (p) => `${Math.round(p * 100)} %`;
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} und ${a.at(-1)}`);
export function weekReport(S, B, a) {
  const b = D.add(a, 6), ds = between(B, a, b), c = ds.filter((x) => x.counts), out = [];
  if (!c.length) return ds.some((x) => x.brk) ? ['Diese Woche war Auszeit. Deine Serien sind sicher.'] : ['Für diese Woche gibt es noch keine Einträge.'];
  const p = rate(ds), pw = rate(between(B, D.add(a, -7), D.add(a, -1))), run = b >= B.T;
  out.push(`${run ? 'Bisher hast' : 'Du hast'} du ${ticks(c)} von ${c.reduce((n, x) => n + x.poss, 0)} möglichen Häkchen geschafft, das sind ${pct(p)}.`.replace('Du hast du', 'Du hast'));
  if (pw !== null) { const dl = Math.round((p - pw) * 100); out.push(Math.abs(dl) < 3 ? 'Damit liegst du etwa auf dem Niveau der Vorwoche.' : dl > 0 ? `Das sind ${dl} Prozentpunkte mehr als in der Vorwoche.` : `Das sind ${-dl} Prozentpunkte weniger als in der Vorwoche.`); }
  const hs = S.habits.map((h) => ({ h, r: habitRate(ds, h) })).filter((x) => x.r.poss), full = hs.filter((x) => x.r.done === x.r.poss);
  if (full.length && c.length > 2) out.push(`Jeden Tag geklappt: ${list(full.map((x) => x.h.name))}.`);
  else { const t = [...hs].sort((x, y) => y.r.p - x.r.p)[0]; if (t?.r.done && c.length > 2) out.push(`Am besten lief ${t.h.name} mit ${t.r.done} von ${t.r.poss} Tagen.`); }
  const none = hs.filter((x) => !x.r.done); if (none.length && c.length > 2) out.push(none.length > 4 ? `${none.length} Gewohnheiten blieben ganz liegen.` : `Ganz liegen geblieben: ${list(none.map((x) => x.h.name))}.`);
  const bd = [...c].sort((x, y) => y.p - x.p)[0]; if (c.length > 1) out.push(`Dein stärkster Tag war ${D.WD[D.wd(bd.d)]} mit ${pct(bd.p)}.`);
  const m = mean(ds.filter((x) => x.rec?.mood).map((x) => x.rec.mood)); if (m) out.push(`Deine Stimmung war im Schnitt „${MOODS[Math.round(m)][1]}“.`);
  if (ds.some((x) => x.brk)) out.push('Auszeit-Tage sind nicht mitgerechnet.');
  return out;
}
export { pct, list, mean };

/* ---------- Auswertung für einen frei gewählten Zeitraum ---------- */
export const RANGES = [['heute', 'Heute'], ['7', '7 Tage'], ['30', '30 Tage'], ['365', '1 Jahr'], ['alles', 'Alles'], ['frei', 'Zeitraum']];
export function rangeOf(r, S, T) {
  const n = +r.k, clamp = (d) => (d < S.start ? S.start : d > T ? T : d);
  let a = S.start, b = T;
  if (r.k === 'heute') a = T; else if (n) a = clamp(D.add(T, 1 - n)); else if (r.k === 'frei') { a = clamp(r.a || S.start); b = clamp(r.b || T); if (a > b) [a, b] = [b, a]; }
  const len = D.diff(a, b) + 1, pa = D.add(a, -len), prev = r.k !== 'alles' && pa >= S.start ? { a: pa, b: D.add(a, -1) } : null;
  const name = { heute: 'Heute', 7: 'Letzte 7 Tage', 30: 'Letzte 30 Tage', 365: 'Letztes Jahr', alles: 'Alles', frei: 'Eigener Zeitraum' }[r.k];
  return { k: r.k, a, b, len, prev, name };
}
export const slice = (B, a, b) => ({ ...B, list: between(B, a, b), h: {} });
export function report(S, B, r) {
  const ds = between(B, r.a, r.b), c = ds.filter((x) => x.counts), out = [];
  if (!c.length) return [ds.some((x) => x.brk) ? 'In diesem Zeitraum war Auszeit. Deine Serien sind sicher.' : r.k === 'heute' ? 'Heute ist noch nichts abgehakt.' : 'Für diesen Zeitraum gibt es noch keine Einträge.'];
  const p = rate(ds), hs = S.habits.map((h) => ({ h, r: habitRate(ds, h) })).filter((x) => x.r.poss).sort((x, y) => y.r.p - x.r.p);
  out.push(`Du hast ${ticks(c)} von ${c.reduce((n, x) => n + x.poss, 0)} möglichen Häkchen geschafft, das sind ${pct(p)}.`);
  if (r.prev) { const q = rate(between(B, r.prev.a, r.prev.b)), dl = q === null ? null : Math.round((p - q) * 100), w = r.len === 1 ? 'am Tag davor' : `in den ${r.len} Tagen davor`; if (dl !== null) out.push(dl === 0 ? `Das ist genauso viel wie ${w}.` : `Das sind ${Math.abs(dl)} Prozentpunkte ${dl > 0 ? 'mehr' : 'weniger'} als ${w} (${pct(q)}).`); }
  if (c.length > 1 && hs.length > 1) {
    out.push(`Am besten lief ${hs[0].h.name} mit ${hs[0].r.done} von ${hs[0].r.poss} Tagen, am seltensten ${hs.at(-1).h.name} mit ${hs.at(-1).r.done}.`);
    const bd = [...c].sort((x, y) => y.p - x.p)[0]; out.push(`Dein stärkster Tag war der ${D.short(bd.d)} mit ${pct(bd.p)}.`);
  } else if (c.length === 1) { const m = hs.filter((x) => !x.r.done).map((x) => x.h.name); out.push(m.length ? `Offen: ${list(m)}.` : 'Nichts ist offen geblieben.'); }
  const m = mean(ds.filter((x) => x.rec?.mood).map((x) => x.rec.mood)); if (m) out.push(`Deine Stimmung war im Schnitt „${MOODS[Math.round(m)][1]}“.`);
  if (ds.some((x) => x.brk)) out.push('Auszeit-Tage sind nicht mitgerechnet.');
  return out;
}
export const num = (v) => (Math.round(v * 100) / 100).toLocaleString('de-DE');
export function qtyStats(B, h) {
  const v = B.list.filter((x) => x.rec?.qty?.[h.id] > 0).map((x) => ({ d: x.d, v: x.rec.qty[h.id] })), sum = v.reduce((n, x) => n + x.v, 0);
  return { n: v.length, sum, avg: v.length ? sum / v.length : 0, max: v.reduce((m, x) => (x.v > (m?.v || 0) ? x : m), null), list: v };
}
