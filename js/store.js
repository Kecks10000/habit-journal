// Speicher: alles bleibt auf diesem Gerät (localStorage + Kopie in IndexedDB).
const KEY = 'habit-journal', DB = 'habit-journal-db';

const ISO = /^\d{4}-\d\d-\d\d$/, isDate = (d) => typeof d === 'string' && ISO.test(d) && !isNaN(Date.parse(d));
const HEX = /^#[0-9a-f]{6}$/i, WORD = /^[a-z0-9]{1,20}$/;
// Alles, was man am Aussehen einstellen kann. 'auto' oder null heißt: wie im Design vorgesehen.
export const DESIGN_KEYS = ['design', 'bg', 'palette', 'shape', 'font', 'mode', 'chart', 'hero', 'hue', 'emo', 'anim', 'shadow'];
export const SLIDERS = { radius: [0, 40, 1, 'px'], border: [0, 6, 0.5, 'px'], zoom: [80, 130, 5, ' %'], gap: [6, 32, 2, 'px'], cols: [2, 5, 1, ''], bgo: [0, 100, 5, ' %'] };
export const COLOR_KEYS = { shared: ['a1', 'a2', 'a3', 'a4', 'a5'], mode: ['bg', 'bg2', 'card', 'ink', 'sub', 'bcol', 'data'] };
export function normDesign(d) {
  const o = {}, col = (src, keys) => Object.fromEntries(keys.filter((k) => HEX.test(src?.[k] || '')).map((k) => [k, src[k]]));
  for (const k of DESIGN_KEYS) o[k] = WORD.test(d?.[k] || '') ? d[k] : k === 'design' ? 'glass' : 'auto';
  for (const [k, [lo, hi]] of Object.entries(SLIDERS)) o[k] = typeof d?.[k] === 'number' && isFinite(d[k]) ? Math.min(hi, Math.max(lo, d[k])) : null;
  o.colors = { shared: col(d?.colors?.shared, COLOR_KEYS.shared), hell: col(d?.colors?.hell, COLOR_KEYS.mode), dunkel: col(d?.colors?.dunkel, COLOR_KEYS.mode) };
  return o;
}
const RANGES = ['heute', '7', '30', '365', 'alles', 'frei'];
const SECTIONS = ['streifen', 'chips', 'hero', 'journal', 'auszeit', 'level'];
export function normPrefs(p) {
  const r = p?.range || {}, vol = p?.volume;
  return { sound: p?.sound !== false, volume: typeof vol === 'number' && vol >= 0 && vol <= 1 ? vol : 0.5, confetti: p?.confetti !== false, hide: Array.isArray(p?.hide) ? SECTIONS.filter((k) => p.hide.includes(k)) : [], icon: WORD.test(p?.icon || '') ? p.icon : 'bunt',
    range: { k: RANGES.includes(r.k) ? r.k : '30', a: isDate(r.a) ? r.a : null, b: isDate(r.b) ? r.b : null } };
}
const normQty = (q) => (q && typeof q.unit === 'string' && q.unit.trim() && q.target > 0 && q.step > 0 && isFinite(q.target) && isFinite(q.step) ? { unit: q.unit.trim().slice(0, 20), target: Math.min(1e5, q.target), step: Math.min(1e5, q.step) } : null);

export const emptyState = (start) => ({
  app: 'habit-journal', version: 1, rev: 0, start, end: null,
  habits: [], days: {}, breaks: [], challenges: [], unsure: [], looks: [],
  design: normDesign({}), prefs: normPrefs({}),
  meta: { lastBackup: null, firstUse: null, backupEvery: 14 },
});
// Ergänzt Felder, die ältere Stände noch nicht kennen.
export function upgrade(s) {
  s.design = normDesign(s.design); s.prefs = normPrefs(s.prefs); s.looks = Array.isArray(s.looks) ? s.looks : [];
  s.meta ??= emptyState(s.start).meta; for (const h of s.habits) h.qty = normQty(h.qty);
  return s;
}

const idb = () => new Promise((ok, no) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function idbGet() {
  try { const db = await idb(); return await new Promise((ok) => { const q = db.transaction('kv').objectStore('kv').get(KEY); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); }
  catch { return null; }
}
async function idbPut(json) {
  const db = await idb();
  return new Promise((ok, no) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(json, KEY); t.oncomplete = ok; t.onerror = () => no(t.error); });
}

export async function load() {
  const parse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
  let a = null; try { a = parse(localStorage.getItem(KEY)); } catch { /* gesperrt */ }
  const b = parse(await idbGet());
  if (a && b) return (b.rev || 0) > (a.rev || 0) ? b : a;
  return a || b;
}

// Gibt false zurück, wenn wirklich gar nichts gespeichert werden konnte.
export async function save(state) {
  state.rev = (state.rev || 0) + 1;
  const json = JSON.stringify(state);
  let ok = false;
  try { localStorage.setItem(KEY, json); ok = true; } catch { /* voll oder gesperrt */ }
  try { await idbPut(json); ok = true; } catch { /* nicht verfügbar */ }
  return ok;
}

export const sumsOf = (s) => Object.fromEntries(s.habits.map((h) => [h.id, Object.values(s.days).filter((d) => d.done?.includes(h.id)).length]));

export function toBackup(s) {
  const { rev, ...rest } = s;
  return JSON.stringify({ ...rest, exported: new Date().toISOString(), sums: sumsOf(s) }, null, 1);
}

const ID = /^[\w-]{1,40}$/;

const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const scale = (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : undefined);

// Prüft eine Backup-Datei streng und baut daraus einen sauberen Zustand.
export function fromBackup(text) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('Das ist keine gültige JSON-Datei.'); }
  if (j?.app !== 'habit-journal' || !Array.isArray(j.habits) || typeof j.days !== 'object' || !j.days || !isDate(j.start)) throw new Error('Diese Datei stammt nicht aus dem Habit-Journal.');
  if (j.version > 1) throw new Error('Diese Datei kommt aus einer neueren App-Version. Lade die App neu und versuch es noch einmal.');
  const s = emptyState(j.start);
  s.end = isDate(j.end) ? j.end : null;
  s.habits = j.habits.map((h) => {
    if (!ID.test(h?.id || '')) throw new Error('Eine Gewohnheit in der Datei ist beschädigt.');
    return { id: h.id, name: str(h.name, 60) || 'Ohne Namen', icon: str(h.icon, 16) || '⭐', color: HEX.test(h.color) ? h.color : '#7C5CFF', goal: Math.min(7, Math.max(1, h.goal | 0 || 7)), since: isDate(h.since) ? h.since : j.start, archived: isDate(h.archived) ? h.archived : null, qty: normQty(h.qty) };
  });
  const ids = new Set(s.habits.map((h) => h.id));
  if (ids.size !== s.habits.length) throw new Error('Gewohnheiten kommen in der Datei doppelt vor.');
  for (const [d, r] of Object.entries(j.days)) {
    if (!isDate(d) || !r) continue;
    const o = {};
    if (Array.isArray(r.done)) o.done = [...new Set(r.done.filter((x) => ids.has(x)))];
    if (scale(r.mood)) o.mood = r.mood; if (scale(r.energy)) o.energy = r.energy;
    if (r.note) o.note = str(r.note, 20000); if (r.high) o.high = str(r.high, 500);
    if (r.qty && typeof r.qty === 'object') { const q = Object.entries(r.qty).filter(([k, v]) => ids.has(k) && typeof v === 'number' && v > 0 && v <= 1e6); if (q.length) o.qty = Object.fromEntries(q); }
    if (Object.keys(o).length) s.days[d] = o;
  }
  const uid = () => 'x' + Math.random().toString(36).slice(2, 9);
  s.breaks = (j.breaks || []).filter((b) => isDate(b?.from) && isDate(b?.to) && b.from <= b.to).map((b) => ({ id: ID.test(b.id || '') ? b.id : uid(), type: ['ferien', 'krank', 'pause'].includes(b.type) ? b.type : 'pause', from: b.from, to: b.to, label: str(b.label, 60) }));
  s.challenges = (j.challenges || []).filter((c) => /^\d{4}-\d\d$/.test(c?.month || '') && ids.has(c.habit) && c.target > 0).map((c) => ({ id: ID.test(c.id || '') ? c.id : uid(), month: c.month, habit: c.habit, target: Math.min(31, c.target | 0) }));
  s.unsure = (j.unsure || []).filter((u) => ids.has(u?.habit) && isDate(u.from) && isDate(u.to)).map(({ habit, from, to }) => ({ habit, from, to }));
  if (j.design) s.design = normDesign(j.design);
  if (j.prefs) s.prefs = normPrefs(j.prefs);
  s.looks = (Array.isArray(j.looks) ? j.looks : []).filter((l) => l?.design && str(l.name, 40).trim()).slice(0, 40).map((l) => ({ id: ID.test(l.id || '') ? l.id : uid(), name: str(l.name, 40).trim(), design: normDesign(l.design) }));
  if (j.meta) { s.meta.lastBackup = isDate((j.meta.lastBackup || '').slice?.(0, 10)) ? j.meta.lastBackup : null; if ([7, 14, 30].includes(j.meta.backupEvery)) s.meta.backupEvery = j.meta.backupEvery; }
  const sums = sumsOf(s);
  const mismatch = j.sums ? s.habits.filter((h) => j.sums[h.id] !== undefined && j.sums[h.id] !== sums[h.id]).map((h) => h.name) : [];
  return { state: s, sums, mismatch, checked: !!j.sums, hasDesign: !!j.design, hasPrefs: !!j.prefs, hasLooks: Array.isArray(j.looks) };
}
