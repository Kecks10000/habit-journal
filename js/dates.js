// Datumsrechnung mit 'JJJJ-MM-TT' in UTC, damit die Zeitumstellung nichts verschiebt.
const DAY = 864e5, p2 = (n) => String(n).padStart(2, '0');
const t = (d) => Date.parse(d + 'T00:00:00Z'), iso = (ms) => new Date(ms).toISOString().slice(0, 10);
export const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const MON3 = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
export const WD = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const WD2 = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
export const add = (d, n) => iso(t(d) + n * DAY);
export const diff = (a, b) => Math.round((t(b) - t(a)) / DAY);
export const wd = (d) => (new Date(t(d)).getUTCDay() + 6) % 7; // 0 = Montag
export const monday = (d) => add(d, -wd(d));
export const ym = (d) => d.slice(0, 7);
export const dnum = (d) => +d.slice(8);
export const mlen = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
export const madd = (m, n) => { const k = +m.slice(0, 4) * 12 + +m.slice(5) - 1 + n; return `${Math.floor(k / 12)}-${p2(k % 12 + 1)}`; };
export const mname = (m) => `${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
export const mday = (m, i) => `${m}-${p2(i)}`;
export const range = (a, b) => { const r = []; for (let d = a; d <= b; d = add(d, 1)) r.push(d); return r; };
export const short = (d) => `${dnum(d)}. ${MON3[+d.slice(5, 7) - 1]}`;
export const long = (d) => `${WD[wd(d)]}, ${dnum(d)}. ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
export const week = (d) => { const th = add(monday(d), 3); return Math.floor(diff(th.slice(0, 4) + '-01-01', th) / 7) + 1; };
