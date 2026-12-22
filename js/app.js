import * as D from './dates.js';
import * as X from './stats.js';
import * as V from './views.js';
import * as DB from './store.js';
import { resolve, stageAttrs, bgHTML, DESIGNS } from './design.js';
import { rain, burst } from './fx.js';
import { drawReview } from './review.js';
import { blank, isCustom, ICONS } from './studio.js';
import { rng } from './analyse.js';
import { play } from './sound.js';
import { colorsOf, contrast, PALETTES } from './design.js';

const $ = (s) => document.querySelector(s), app = $('#app'), scroll = $('#scroll'), view = $('#view');
const ua = navigator.userAgent, env = {
  ios: /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1),
  app: navigator.standalone === true || matchMedia('(display-mode: standalone)').matches,
  share: !!navigator.canShare?.({ files: [new File(['{}'], 'a.json', { type: 'application/json' })] }),
};
const VERSION = 4;
// iOS startet Apps vom Home-Bildschirm um die Statusleiste zu niedrig (WebKit 301108). Ist die Seite von Anfang an so hoch
// wie der Bildschirm, korrigiert iOS das kurz danach selbst. Die Höhe muss deshalb dauerhaft gelten und darf nie zurückschalten.
if (env.app && env.ios) {
  const root = document.documentElement, iphone = /iPhone|iPod/.test(ua);
  const fit = () => { if (iphone) root.style.setProperty('--voll', `${innerWidth > innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height)}px`); };
  root.classList.add('homeapp'); fit(); addEventListener('resize', fit); addEventListener('pageshow', fit);
  document.addEventListener('focusout', () => setTimeout(() => { if (scrollY) scrollTo(0, 0); }, 150));
}
let S = null, T = D.today(), saveFail = false, bgNow = '';
const history = []; // Rückgängig-Stapel
const newBrk = () => ({ id: null, type: 'ferien', from: T, to: T, label: '', err: '' });
const U = { tab: 'tag', cal: 'woche', ana: 'ueberblick', more: null, date: T, wk: D.monday(T), rep: D.monday(T), month: D.ym(T), year: 0, habit: null, q: '', draft: null, dtab: 'design', brk: newBrk(), ch: { habit: null, target: 15 }, rev: null, sheet: null, from: null, keep: false, prev: null, lname: '', lerr: '' };
let appIcon = 'bunt'; try { appIcon = localStorage.getItem('habit-icon') || 'bunt'; } catch { /* gesperrt */ }
if (!ICONS[appIcon]) appIcon = 'bunt';
function setIcon(k) { // vor dem Hinzufügen zum Home-Bildschirm: iOS liest dann dieses Bild
  appIcon = k; try { localStorage.setItem('habit-icon', k); } catch { /* gesperrt */ }
  $('link[rel=apple-touch-icon]').href = `icons/${k}-180.png`; $('link[rel=icon]').href = `icons/${k}-180.png`; $('link[rel=manifest]').href = `manifest-${k}.webmanifest`;
}

/* ---------- Rendern ---------- */
function patch(a, b) {
  const an = [...a.childNodes], bn = [...b.childNodes];
  bn.forEach((n, i) => {
    const o = an[i];
    if (!o) return a.append(n);
    if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.nodeType === 1 && o.getAttribute('data-k') !== n.getAttribute('data-k'))) return o.replaceWith(n);
    if (o.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; return; }
    if (o.nodeName === 'CANVAS') return;
    for (const { name } of [...o.attributes]) if (!n.hasAttribute(name) && !(o.nodeName === 'DETAILS' && name === 'open')) o.removeAttribute(name);
    for (const { name, value } of [...n.attributes]) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
    if (o.nodeName === 'TEXTAREA') { if (o !== document.activeElement && o.value !== n.value) o.value = n.value; return; }
    if (o.nodeName === 'INPUT' && o.type !== 'file' && o !== document.activeElement && o.value !== (n.getAttribute('value') ?? '')) o.value = n.getAttribute('value') ?? '';
    patch(o, n);
  });
  an.slice(bn.length).forEach((n) => n.remove());
}
const morph = (el, html) => { const t = document.createElement('template'); t.innerHTML = html; patch(el, t.content); };
const ctx = () => ({ S, T, U, B: X.build(S, T), R: resolve(S.design), undo: history.length > 0, env, saveFail, icon: appIcon, version: VERSION });
let lastKey = '';
function render() {
  const x = ctx(), r = x.R, a = stageAttrs(r);
  for (const [k, v] of Object.entries(a.attrs)) app.setAttribute(k, v);
  for (const k of [...app.style]) if (k.startsWith('--') && !(k in a.vars)) app.style.removeProperty(k);
  for (const [k, v] of Object.entries(a.vars)) app.style.setProperty(k, v);
  $('meta[name=theme-color]').content = a.theme; document.documentElement.style.background = a.theme; document.documentElement.style.colorScheme = r.dark ? 'dark' : 'light';
  if (bgNow !== r.bg) { $('#bg').innerHTML = bgHTML(r.bg, 'app'); bgNow = r.bg; }
  const none = !S.habits.length && U.tab === 'tag', key = none ? 'w' : U.habit ? 'h' + U.habit : `${U.tab}/${U.tab === 'mehr' ? U.more || '' : ''}`;
  const html = none ? V.welcome(x) : U.habit ? V.habit(x) : V[U.tab](x);
  morph(view, `<div data-k="${key}" class="page">${html}</div>`);
  if (key !== lastKey) { scroll.scrollTop = 0; lastKey = key; }
  $('#nav').innerHTML === '' || none ? ($('#nav').innerHTML = none ? '' : V.nav(U.tab)) : morph($('#nav'), V.nav(U.tab)); placeNav(r);
  morph($('#sheet'), V.sheet(x)); $('#main').inert = !!U.sheet;
  after(x);
}
/* ---------- Leiste unten: gleitende Markierung und Symbol-Animation je Design ---------- */
let navAt = null;
const still = (r) => r.anim === 'aus' || matchMedia('(prefers-reduced-motion: reduce)').matches;
function placeNav(r) {
  const box = $('#nav'), b = box.querySelector('[aria-current]'), ind = box.querySelector('.ind'); if (!b || !ind) { navAt = null; return; }
  for (const [k, v] of [['--ix', b.offsetLeft], ['--iy', b.offsetTop], ['--iw', b.offsetWidth], ['--ih', b.offsetHeight]]) box.style.setProperty(k, `${v}px`);
  const now = b.dataset.v, was = navAt; navAt = now;
  if (was === null || was === now || still(r)) return;
  if (!['mono', 'terminal', 'arcade', 'brutal'].includes(r.design)) ind.animate([{ scale: '1 1' }, { scale: '1.28 .78', offset: 0.35 }, { scale: '.94 1.06', offset: 0.72 }, { scale: '1 1' }], { duration: 460, easing: 'ease-out' });
  popNav(r, b);
}
const POP = {
  glass: [[{ scale: 1 }, { scale: 0.7 }, { scale: 1.28 }, { scale: 1 }], 480], bubble: [[{ translate: '0 0' }, { translate: '0 -15px', scale: '.9 1.14' }, { translate: '0 0', scale: '1.2 .8' }, { translate: '0 -4px' }, { translate: '0 0' }], 560],
  waben: [[{ transform: 'perspective(200px) rotateY(0)' }, { transform: 'perspective(200px) rotateY(180deg)' }, { transform: 'perspective(200px) rotateY(360deg)' }], 520], arcade: [[{ translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 -9px' }, { translate: '0 0' }], 280, 'steps(4)'],
  papier: [[{ rotate: '0deg' }, { rotate: '-17deg' }, { rotate: '13deg' }, { rotate: '-6deg' }, { rotate: '0deg' }], 460], garten: [[{ scale: '1 .3', translate: '0 9px' }, { scale: '.9 1.25', translate: '0 -3px' }, { scale: '1 1', translate: '0 0' }], 520],
  galaxie: [[{ rotate: '0deg', scale: 1 }, { rotate: '200deg', scale: 1.45 }, { rotate: '360deg', scale: 1 }], 620], brutal: [[{ translate: '0 -16px', scale: 1.25 }, { translate: '0 3px', scale: '1.2 .75' }, { translate: '0 0', scale: 1 }], 220],
  pur: [[{ translate: '0 5px', opacity: 0.3 }, { translate: '0 0', opacity: 1 }], 280], mono: [[{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }], 240, 'steps(2)'], raster: [[{ translate: '-14px 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], 260],
  graphit: [[{ scale: 1 }, { scale: 0.76 }, { scale: 1.1 }, { scale: 1 }], 340], kompakt: [[{ scale: 0.7 }, { scale: 1.12 }, { scale: 1 }], 260], terminal: [[{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }], 260, 'steps(2)'],
  tinte: [[{ translate: '0 6px', opacity: 0 }, { translate: '0 0', opacity: 1 }], 360], uhr: [[{ rotate: '0deg' }, { rotate: '380deg' }, { rotate: '352deg' }, { rotate: '360deg' }], 640], sport: [[{ translate: '-22px 0', opacity: 0.2 }, { translate: '5px 0', opacity: 1 }, { translate: '0 0' }], 280],
};
function popNav(r, b) { if (still(r)) return; const ico = b.querySelector('.ico'), el = ico && getComputedStyle(ico).display !== 'none' ? ico : b.querySelector('span'), [k, duration, easing = 'ease-out'] = POP[r.design] || POP.glass; el.animate(k, { duration, easing }); }
addEventListener('resize', () => S && placeNav(resolve(S.design)));

let scrolled = '';
function after(x) {
  const t = $('#tabscroll'), h = $('#heat'), k = `${U.tab}${U.cal}${U.ana}${U.month}${JSON.stringify(S.prefs.range)}`;
  if ((t || h) && scrolled !== k) { if (t) { const n = U.month === D.ym(T) ? D.dnum(T) : 1; t.scrollLeft = Math.max(0, (n - 6) * 34); } if (h) h.scrollLeft = 1e5; }
  scrolled = t || h ? k : '';
  const c = $('#rev'); if (c) { const r = V.reviewRanges(x), q = r.find((i) => i[0] === U.rev) || r[0]; drawReview(c, x, q); }
}

/* ---------- Speichern und Rückgängig ---------- */
let chain = Promise.resolve();
const persist = () => { chain = chain.then(() => DB.save(S)).then((ok) => { if (saveFail === ok) { saveFail = !ok; render(); } }); };
const snap = (label) => { history.push({ json: JSON.stringify(S), label }); if (history.length > 40) history.shift(); };
function mutate(label, fn, toastIt = true) { snap(label); fn(S); X.resetCache(); persist(); render(); if (toastIt) toast(label, true); }
function undo() {
  const h = history.pop(); if (!h) return;
  const { rev, prefs } = S; S = JSON.parse(h.json); S.rev = rev; S.prefs = prefs; X.resetCache(); persist();
  if (U.habit && !S.habits.some((k) => k.id === U.habit)) U.habit = null;
  document.activeElement?.blur?.(); render(); toast(`Zurückgenommen: ${h.label}`);
}
let tt; function toast(msg, withUndo = false) {
  const el = $('#toast'); el.innerHTML = ''; const p = document.createElement('span'); p.textContent = msg; el.append(p);
  if (withUndo) { const b = document.createElement('button'); b.dataset.act = withUndo === true ? 'undo' : withUndo; b.textContent = withUndo === 'reload' ? 'Jetzt laden' : 'Rückgängig'; el.append(b); }
  el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), withUndo ? 6000 : 3500);
}
const day = (s, d) => (s.days[d] ??= {}), clean = (s, d) => { if (s.days[d] && !Object.keys(s.days[d]).length) delete s.days[d]; };
const H = (id) => S.habits.find((h) => h.id === id), uid = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

const ds = () => resolve(S.design).design, sound = (k) => play(k, ds(), S.prefs);
const pOf = (d) => X.build(S, T).by[d]?.p;
function toggle(id, d, el) {
  const h = H(id); if (!h || d > T || d < S.start) return;
  if (h.qty) return go({ sheet: { type: 'qty', h: id, d } });
  const was = !!S.days[d]?.done?.includes(id), before = pOf(d);
  if (el && !was && S.prefs.confetti) burst(app, el, resolve(S.design).hue === 'eins' ? colorsOf(resolve(S.design)).a1 : h.color, ds());
  mutate(`${h.name} ${was ? 'entfernt' : 'abgehakt'}${d === T ? '' : ` (${D.short(d)})`}`, (s) => { const r = day(s, d); r.done = was ? r.done.filter((k) => k !== id) : [...(r.done || []), id]; });
  full(d, before) || sound(was ? 'off' : 'on');
}
function full(d, before) {
  if (before === 1 || pOf(d) !== 1) return false;
  if (S.prefs.confetti) rain(app, ds(), resolve(S.design).calm ? 70 : 170); sound('all'); toast('100 %! Alles geschafft.', true); return true;
}
// Menge setzen; das Häkchen folgt dem Tagesziel.
function setQty(v, silent) {
  const { h: id, d } = U.sheet, h = H(id), was = !!S.days[d]?.done?.includes(id), before = pOf(d), n = Math.round(Math.min(1e6, Math.max(0, v)) * 100) / 100;
  mutate(`${h.name}: ${X.num(n)} ${h.qty.unit}`, (s) => { const r = day(s, d); r.qty ??= {}; n ? (r.qty[id] = n) : delete r.qty[id]; if (!Object.keys(r.qty).length) delete r.qty; const ok = n >= h.qty.target; r.done = (r.done || []).filter((k) => k !== id); if (ok) r.done.push(id); }, false);
  const now = S.days[d].done.includes(id); if (!silent) full(d, before) || sound(now && !was ? 'on' : n ? 'add' : 'off');
}
const dec = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const go = (o) => { Object.assign(U, o); render(); };
const inCol = (g, k, v) => { U.draft = { ...U.draft, colors: { ...U.draft.colors, [g]: { ...U.draft.colors[g], [k]: v } } }; };
const rangeSet = (o) => { Object.assign(S.prefs.range, o); persist(); render(); };
const label = { tag: 'Heute', kal: 'Kalender', jour: 'Journal', ana: 'Analysen', mehr: 'Mehr' };
const openDay = (d) => { if (d < S.start || d > T) return; go({ from: U.tab === 'tag' && !U.habit ? U.from : { tab: U.tab, habit: U.habit, more: U.more }, tab: 'tag', habit: null, date: d }); scroll.scrollTop = 0; };

/* ---------- Dateien ---------- */
const backupFile = () => new File([DB.toBackup(S)], `habit-backup-${T}.json`, { type: 'application/json' });
const download = (f) => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
const backedUp = () => { S.meta.lastBackup = new Date().toISOString(); persist(); render(); };
async function share(f, title) { try { await navigator.share({ files: [f], title }); return true; } catch (e) { if (e.name !== 'AbortError') { download(f); return true; } return false; } }
const revFile = () => new Promise((ok) => $('#rev').toBlob((b) => ok(new File([b], 'mein-rueckblick.png', { type: 'image/png' })), 'image/png'));

/* ---------- Aktionen ---------- */
const A = {
  tab: ({ v }, el) => { if (U.tab === v && el) popNav(resolve(S.design), el); go({ tab: v, habit: null, from: null, more: null, sheet: null, ...(v === 'tag' ? { date: T } : v === 'kal' || v === 'mehr' ? { month: D.ym(T) } : {}) }); },
  back: () => { if (U.tab === 'tag' && U.from) go({ ...U.from, from: null }); else if (U.habit) go({ habit: null }); else go({ more: null, draft: null }); },
  undo, reload: () => location.reload(),
  day: ({ d }) => openDay(d),
  goto: ({ n }) => go({ tab: 'tag', habit: null, from: null, date: D.add(T, +n) }),
  step: ({ n }) => { const d = D.add(U.date, +n); if (d >= S.start && d <= T) go({ date: d }); },
  tog: ({ h }, el) => toggle(h, U.date, el),
  cell: ({ h, d }, el) => toggle(h, d, el),
  zero: () => mutate(`${D.short(U.date)} als 0 % gewertet`, (s) => { day(s, U.date).done = []; }),
  mood: ({ v }) => mutate('Stimmung geändert', (s) => { const r = day(s, U.date); r.mood === +v ? delete r.mood : (r.mood = +v); clean(s, U.date); }, false),
  energy: ({ v }) => mutate('Energie geändert', (s) => { const r = day(s, U.date); r.energy === +v ? delete r.energy : (r.energy = +v); clean(s, U.date); }, false),
  brkday: ({ v }) => {
    const b = X.breakOn(S, U.date), n = X.BREAKS[v].name;
    if (b && b.from !== b.to) { U.brk = { ...b, err: '' }; go({ tab: 'mehr', more: 'breaks', from: null }); return toast('Dieser Tag gehört zu einem längeren Zeitraum. Ändere ihn hier.'); }
    mutate(b?.type === v ? `${n} entfernt` : `${D.short(U.date)}: ${n}`, (s) => { s.breaks = s.breaks.filter((k) => k.id !== b?.id); if (b?.type !== v) s.breaks.push({ id: uid(), type: v, from: U.date, to: U.date, label: '' }); });
  },
  cal: ({ v }) => go({ cal: v }), ana: ({ v }) => go({ ana: v }), rev: ({ v }) => go({ rev: v }), dtab: ({ v }) => go({ dtab: v }),
  wk: ({ n }) => go({ wk: D.add(U.wk, 7 * n) }), rep: ({ n }) => go({ rep: D.add(U.rep, 7 * n) }), mon: ({ n }) => go({ month: D.madd(U.month, +n) }), yr: ({ n }) => go({ year: U.year + +n }),
  openmonth: ({ v }) => go({ cal: 'monat', month: v }),
  habit: ({ h }) => go({ habit: h, month: D.ym(T) }),
  more: ({ v }) => go({ tab: 'mehr', habit: null, more: v, from: null, ...(v === 'design' ? { draft: structuredClone(S.design), lerr: '' } : v === 'breaks' ? { brk: newBrk() } : { month: D.ym(T) }), ...(v === 'wins' ? { ch: { habit: S.habits.find((h) => !h.archived)?.id, target: 15 } } : {}) }),
  mix: ({ key, v }) => { if (key === 'design') { const old = U.draft, cust = isCustom(old); U.draft = U.keep && cust ? { ...old, design: v } : blank(v); if (cust && !U.keep) { U.prev = old; toast('Eigene Anpassungen entfernt.', 'draftback'); } } else U.draft = { ...U.draft, [key]: v }; render(); },
  draftback: () => { if (U.prev) { U.draft = U.prev; U.prev = null; render(); $('#toast').classList.remove('show'); } },
  keep: () => go({ keep: !U.keep }),
  mixreset: () => { U.draft = blank(resolve(U.draft).design); render(); },
  sreset: ({ c }) => { U.draft = { ...U.draft, [c]: null }; render(); },
  colreset: ({ g, c }) => { const o = { ...U.draft.colors[g] }; delete o[c]; U.draft = { ...U.draft, colors: { ...U.draft.colors, [g]: o } }; render(); },
  colfix: () => { const r = resolve(U.draft), c = colorsOf(r), g = r.dark ? 'dunkel' : 'hell', best = ['#FFFFFF', '#14161B'].sort((a, b) => Math.min(contrast(b, c.card), contrast(b, c.bg)) - Math.min(contrast(a, c.card), contrast(a, c.bg)))[0]; inCol(g, 'ink', best); inCol(g, 'sub', best === '#FFFFFF' ? '#D9DCE3' : '#3A3F49'); render(); if (Math.min(contrast(best, c.card), contrast(best, c.bg)) < 4.5) toast('Karten und Hintergrund sind zu verschieden für eine gemeinsame Schriftfarbe. Gleiche die beiden an.'); },
  palload: ({ v }) => { const p = PALETTES[v], f = (a) => Object.fromEntries(['bg', 'bg2', 'card', 'ink', 'sub'].map((k, i) => [k, a[i]])), dk = resolve(U.draft).dark; U.draft = { ...U.draft, colors: { shared: Object.fromEntries(((dk && p.ak) || p.a).map((c, i) => [`a${i + 1}`, c])), hell: { ...f(p.l), data: p.d[0] }, dunkel: { ...f(p.k), data: p.d[1] } } }; render(); toast(`Farben „${p.name}“ geladen. Du kannst jede einzeln ändern.`); },
  apply: () => { mutate(`Design: ${DESIGNS[resolve(U.draft).design].name}`, (s) => { s.design = structuredClone(U.draft); }); if (S.prefs.confetti && !resolve(S.design).calm) rain(app, ds(), 50); },
  looksave: () => { const n = U.lname.trim(); if (!n) return go({ lerr: 'Gib deinem Look einen Namen.' }); U.lname = ''; U.lerr = ''; mutate(`Look „${n}“ gespeichert`, (s) => { const o = s.looks.find((l) => l.name === n), d = structuredClone(U.draft); if (o) o.design = d; else s.looks.push({ id: uid(), name: n, design: d }); }); },
  lookload: ({ id }) => { U.draft = structuredClone(S.looks.find((l) => l.id === id).design); render(); },
  lookdel: ({ id }) => mutate(`Look „${S.looks.find((l) => l.id === id).name}“ gelöscht`, (s) => { s.looks = s.looks.filter((l) => l.id !== id); }),
  range: ({ v }) => { const r = rng(ctx()); rangeSet(v === 'frei' ? { k: v, a: r.a, b: r.b } : { k: v }); },
  pdf: async () => { try { const { reportPdf } = await import('./pdf.js'), f = reportPdf(ctx(), rng(ctx())); if (env.ios && navigator.canShare?.({ files: [f] })) await share(f, 'Habit-Analyse'); else { download(f); toast('PDF gespeichert'); } } catch (e) { console.error(e); toast('Das PDF konnte nicht erstellt werden. Versuch es noch einmal.'); } },
  icon: ({ v }) => { setIcon(v); render(); },
  pref: ({ v }) => { S.prefs[v] = !S.prefs[v]; persist(); render(); if (v === 'sound') sound('on'); },
  hide: ({ v }) => { const h = S.prefs.hide; S.prefs.hide = h.includes(v) ? h.filter((k) => k !== v) : [...h, v]; persist(); render(); },
  testsound: ({ v }) => sound(v),
  qadd: ({ n }) => { const { h, d } = U.sheet; setQty((S.days[d]?.qty?.[h] || 0) + n * H(h).qty.step); }, qfull: () => setQty(H(U.sheet.h).qty.target), qclear: () => setQty(0),
  hqty: () => { const f = U.sheet.f; f.qty = f.qty ? null : { unit: '', target: 20, step: 5 }; render(); }, hunit: ({ v }) => { const p = { Seiten: [20, 5], Gläser: [8, 1], Minuten: [30, 5], Liter: [2, 0.25], km: [5, 0.5], Stück: [10, 1] }[v]; U.sheet.f.qty = { unit: v, target: p[0], step: p[1] }; render(); },
  edit: ({ h }) => { const k = H(h), used = S.habits.map((q) => q.color); go({ sheet: { type: 'habit', err: '', f: k ? structuredClone(k) : { id: '', name: '', icon: '⭐', color: V.COLORS.find((c) => !used.includes(c)) || '#7C5CFF', goal: 7, qty: null } } }); },
  hicon: ({ v }) => { U.sheet.f.icon = v; render(); }, hcolor: ({ v }) => { U.sheet.f.color = v; render(); }, hgoal: ({ v }) => { U.sheet.f.goal = +v; render(); },
  hsave: () => {
    const f = U.sheet.f; f.name = f.name.trim(); f.icon = f.icon.trim() || '⭐'; if (!f.name) { U.sheet.err = 'Gib der Gewohnheit einen Namen.'; return render(); }
    if (f.qty) { const q = f.qty, bad = !q.unit.trim() ? 'Gib eine Einheit an, zum Beispiel Seiten.' : !(dec(q.target) > 0) ? 'Das Tagesziel muss größer als 0 sein.' : !(dec(q.step) > 0) ? '„Pro Tipp“ muss größer als 0 sein.' : ''; if (bad) { U.sheet.err = bad; return render(); } f.qty = { unit: q.unit.trim(), target: dec(q.target), step: dec(q.step) }; }
    U.sheet = null;
    if (f.id) mutate(`${f.name} gespeichert`, (s) => { Object.assign(s.habits.find((h) => h.id === f.id), f); });
    else mutate(`${f.name} hinzugefügt`, (s) => { s.habits.push({ ...f, id: uid(), since: T, archived: null }); });
  },
  archive: () => { const id = U.sheet.f.id; U.sheet = null; U.habit = null; mutate(`${H(id).name} archiviert`, (s) => { s.habits.find((h) => h.id === id).archived = T; }); },
  unarchive: ({ h }) => mutate(`${H(h).name} zurückgeholt`, (s) => { s.habits.find((k) => k.id === h).archived = null; }),
  hdel: () => { const id = U.sheet.f.id; U.sheet = null; U.habit = null; mutate(`${H(id).name} gelöscht`, (s) => { s.habits = s.habits.filter((h) => h.id !== id); s.challenges = s.challenges.filter((c) => c.habit !== id); }); },
  sort: ({ h, n }) => mutate('Reihenfolge geändert', (s) => { const act = s.habits.filter((k) => !k.archived), i = act.findIndex((k) => k.id === h), a = s.habits.indexOf(act[i]), b = s.habits.indexOf(act[i + +n]); [s.habits[a], s.habits[b]] = [s.habits[b], s.habits[a]]; }, false),
  close: () => go({ sheet: null }),
  brktype: ({ v }) => { U.brk.type = v; render(); },
  brksave: () => {
    const f = U.brk; f.err = !f.from || !f.to ? 'Wähle Anfang und Ende.' : f.to < f.from ? 'Das Ende liegt vor dem Anfang.' : S.breaks.some((b) => b.id !== f.id && b.from <= f.to && b.to >= f.from) ? 'Der Zeitraum überschneidet sich mit einer anderen Auszeit.' : '';
    if (f.err) return render();
    const o = { id: f.id || uid(), type: f.type, from: f.from, to: f.to, label: f.label.trim() }; U.brk = newBrk();
    mutate('Auszeit gespeichert', (s) => { s.breaks = [...s.breaks.filter((b) => b.id !== o.id), o]; });
  },
  brkedit: ({ id }) => { U.brk = { ...S.breaks.find((b) => b.id === id), err: '' }; render(); scroll.scrollTop = 0; }, brkcancel: () => go({ brk: newBrk() }),
  brkdel: ({ id }) => mutate('Auszeit gelöscht', (s) => { s.breaks = s.breaks.filter((b) => b.id !== id); }),
  chadd: () => { const t = Math.min(D.mlen(U.month), Math.max(1, U.ch.target | 0)); if (!U.ch.habit) return; mutate('Challenge hinzugefügt', (s) => { s.challenges.push({ id: uid(), month: U.month, habit: U.ch.habit, target: t }); }); },
  chdel: ({ id }) => mutate('Challenge gelöscht', (s) => { s.challenges = s.challenges.filter((c) => c.id !== id); }),
  bevery: ({ v }) => { S.meta.backupEvery = +v; persist(); render(); },
  bshare: async () => { if (await share(backupFile(), 'Habit-Backup')) backedUp(); },
  bsave: () => { download(backupFile()); backedUp(); toast('Backup heruntergeladen'); },
  revshare: async () => { const f = await revFile(); if (navigator.canShare?.({ files: [f] })) share(f, 'Mein Rückblick'); else { download(f); toast('Teilen geht hier nicht, das Bild wurde gespeichert'); } },
  revsave: async () => { download(await revFile()); toast('Bild gespeichert'); },
  doimport: () => {
    const { r } = U.sheet, keep = { design: S.design, meta: S.meta, prefs: S.prefs, looks: S.looks }; Object.assign(U, { sheet: null, tab: 'tag', more: null, date: T });
    mutate('Daten importiert', () => { const rev = S.rev; S = r.state; S.rev = rev; if (!r.hasDesign) S.design = keep.design; if (!r.hasPrefs) S.prefs = keep.prefs; if (!r.hasLooks) S.looks = keep.looks; S.meta.firstUse = keep.meta.firstUse || new Date().toISOString(); });
    navigator.storage?.persist?.(); if (S.prefs.confetti) rain(app, ds(), 80);
  },
  fresh: () => mutate('Los geht’s', (s) => { s.start = T; s.meta.firstUse = new Date().toISOString(); s.habits = [['Bewegung', '🏃', '#22B866'], ['Genug trinken', '💧', '#1FA8FF'], ['Etwas lesen', '📚', '#7C5CFF']].map(([name, icon, color]) => ({ id: uid(), name, icon, color, goal: 7, since: T, archived: null, qty: null })); }, false),
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  A[el.dataset.act]?.(el.dataset, el);
});

let typing = null; // ein Rückgängig-Schritt je Textfeld-Besuch
const IN = {
  note: (v) => text('note', v), high: (v) => text('high', v),
  q: (v) => { U.q = v; morph($('#jl'), V.journalList(ctx())); },
  pick: (v) => { if (v >= S.start && v <= T) go({ date: v }); },
  bfrom: (v) => { U.brk.from = v; if (U.brk.to < v) { U.brk.to = v; render(); } }, bto: (v) => { U.brk.to = v; }, blabel: (v) => { U.brk.label = v; },
  hname: (v) => { U.sheet.f.name = v; }, hicon: (v) => { U.sheet.f.icon = v; }, hcolor: (v) => { U.sheet.f.color = v; render(); },
  lname: (v) => { U.lname = v; }, vol: (v) => { S.prefs.volume = v / 100; persist(); render(); },
  ra: (v) => { if (v) rangeSet({ a: v, b: rng(ctx()).b < v ? v : rng(ctx()).b }); }, rb: (v) => { if (v) rangeSet({ b: v, a: rng(ctx()).a > v ? v : rng(ctx()).a }); },
  sl: (v, e) => { U.draft = { ...U.draft, [e.dataset.c]: +v }; render(); }, col: (v, e) => { inCol(e.dataset.g, e.dataset.c, v); render(); },
  hex: (v, e) => { const h = v.trim().replace(/^#?/, '#'); if (/^#[0-9a-f]{6}$/i.test(h)) { inCol(e.dataset.g, e.dataset.c, h); render(); } },
  qunit: (v) => { U.sheet.f.qty.unit = v; }, qtarget: (v) => { U.sheet.f.qty.target = v; }, qstep: (v) => { U.sheet.f.qty.step = v; },
  chh: (v) => { U.ch.habit = v; }, cht: (v) => { U.ch.target = v; },
};
function text(k, v) {
  if (typing !== k + U.date) { snap(k === 'note' ? 'Notiz' : 'Highlight'); typing = k + U.date; }
  const r = day(S, U.date); v.trim() ? (r[k] = v) : delete r[k]; clean(S, U.date); X.resetCache(); persist();
}
document.addEventListener('input', (e) => { const f = IN[e.target.dataset?.in]; if (f) f(e.target.value, e.target); });
document.addEventListener('focusout', (e) => { if (e.target.dataset?.in && (typing || /^(hex|lname|qval)$/.test(e.target.dataset.in))) { typing = null; setTimeout(render); } });
document.addEventListener('change', async (e) => {
  if (e.target.dataset?.in === 'qval') return setQty(dec(e.target.value));
  if (e.target.dataset?.in !== 'file') return;
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { go({ sheet: { type: 'import', r: DB.fromBackup(await f.text()) } }); } catch (err) { toast(err.message); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && U.sheet) return go({ sheet: null });
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !/INPUT|TEXTAREA/.test(e.target.nodeName)) { e.preventDefault(); undo(); }
});

/* ---------- Tooltips für Diagramme ---------- */
const tip = $('#tip');
const showTip = (g) => { tip.textContent = g.dataset.tip; tip.classList.add('show'); const b = g.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = `${Math.min(innerWidth - w - 8, Math.max(8, b.left + b.width / 2 - w / 2))}px`; tip.style.top = `${Math.max(8, b.top - tip.offsetHeight - 4)}px`; };
for (const ev of ['pointerover', 'pointerdown', 'focusin']) document.addEventListener(ev, (e) => { const g = e.target.closest?.('.mk[data-tip]'); g ? showTip(g) : tip.classList.remove('show'); });
scroll.addEventListener('scroll', () => tip.classList.remove('show'), { passive: true });

/* ---------- Tageswechsel, Start, Offline ---------- */
function newDay() { const n = D.today(); if (n === T) return; const was = U.date === T; T = n; X.resetCache(); if (was) U.date = T; U.wk = U.rep = D.monday(T); U.month = D.ym(T); render(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) newDay(); }); setInterval(newDay, 6e4);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => S && render());

const loaded = await DB.load();
S = DB.upgrade(loaded || DB.emptyState(T)); setIcon(appIcon);
U.year = Math.max(0, Math.floor(D.diff(S.start, T) / 365.25));
render(); document.body.classList.add('ready');

const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !location.search.includes('sw');
if ('serviceWorker' in navigator && !local) {
  const had = !!navigator.serviceWorker.controller; let seen = Date.now(), ready = false;
  const busy = () => U.sheet || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.nodeName || '');
  // Neue Version: kurz nach dem Öffnen sofort laden, sonst nachfragen. Beim Zurückkehren wird nach Updates geschaut.
  const swap = () => { if (!busy() && Date.now() - seen < 25000) chain.then(() => location.reload()); else toast('Eine neue Version ist da.', 'reload'); };
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => document.addEventListener('visibilitychange', () => { if (document.hidden) return; seen = Date.now(); ready ? swap() : reg.update().catch(() => {}); })).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !ready) { ready = true; swap(); } });
}
