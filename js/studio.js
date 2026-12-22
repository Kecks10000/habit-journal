// Aussehen: Designs, eigene Looks, freie Farben, Details, App-Icon und Einstellungen.
import * as D from './dates.js';
import * as X from './stats.js';
import { esc, heroHTML, habitsHTML, bgHTML, attrStr, resolve, colorsOf, contrast, on, DESIGNS, BGS, PALETTES, SHAPES, FONTS, MODES, CHARTS, HEROES } from './design.js';
import { SLIDERS } from './store.js';
import { bars } from './charts.js';
import { top, card, seg, ib, itemsFor, nav, ic } from './views.js';

const demoItems = (x) => { const it = itemsFor(x, x.T), n = it.filter((i) => i.on).length; return n ? it : it.map((i, k) => ({ ...i, on: k % 3 !== 1 })); };
export function phone(x, cfg, u, thumb) {
  const R = resolve(cfg), items = demoItems(x), done = items.filter((i) => i.on).length;
  const html = `<div class="stage inner${thumb ? ' thumb' : ''}" ${attrStr(R)} aria-hidden="true" inert><div class="bg">${bgHTML(R.bg, u)}</div><div class="scroll"><div class="wrap"><header class="top"><div class="tt"><h1>Heute</h1><p>${D.WD[D.wd(x.T)]}</p></div></header>${heroHTML(R, { items, done, poss: items.length, day: 'heute', lv: X.level(x.S, x.B), u })}${habitsHTML(R, items).replaceAll('data-act="tog"', '')}</div></div>${thumb ? '' : nav('tag')}</div>`;
  return thumb ? html.replaceAll('<button', '<span').replaceAll('</button>', '</span>') : html; // keine Buttons im Button
}
const DEF = { design: 'glass', bg: 'auto', palette: 'auto', shape: 'auto', font: 'auto', mode: 'auto', chart: 'auto', hero: 'auto', hue: 'auto', emo: 'auto', anim: 'auto', shadow: 'auto', radius: null, border: null, zoom: null, gap: null, cols: null, bgo: null };
export const blank = (design) => ({ ...DEF, design, colors: { shared: {}, hell: {}, dunkel: {} } });
export const isCustom = (c) => Object.keys(DEF).some((k) => k !== 'design' && c[k] !== DEF[k]) || Object.values(c.colors).some((o) => Object.keys(o).length);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const COLS = { shared: [['a1', 'Hauptfarbe', 'Knöpfe, Auswahl, Fortschritt'], ['a2', 'Zweitfarbe', 'Zweite Farbe in Verläufen und Mustern'], ['a3', 'Akzent 1', 'Muster und Fortschrittsbild'], ['a4', 'Akzent 2', 'Hinweise und Markierungen'], ['a5', 'Akzent 3', 'Rahmen und Verzierungen']],
  mode: [['bg', 'Hintergrund oben', 'Start des Verlaufs'], ['bg2', 'Hintergrund unten', 'Gleich wie oben ergibt eine glatte Fläche'], ['card', 'Karten und Flächen', 'Felder, Menü, offene Buttons'], ['ink', 'Schrift', 'Texte und Symbole'], ['sub', 'Nebenschrift', 'Hinweise und kleine Texte'], ['bcol', 'Rahmen und Linien', 'Trennlinien, Umrisse'], ['data', 'Diagramme', 'Balken, Kalender und Heatmap']] };
function farben(x, c, R) {
  const cur = colorsOf(R), mk = R.dark ? 'dunkel' : 'hell';
  const row = (grp) => ([k, n, s]) => { const v = cur[k] || '#808080', own = !!c.colors[grp][k]; return `<div class="clr" data-k="${grp}${k}"><label class="cpick" style="background:${v}"><input type="color" data-in="col" data-g="${grp}" data-c="${k}" value="${v}" aria-label="${n} wählen"></label><div><b>${n}</b><small>${s}</small></div><input type="text" data-in="hex" data-g="${grp}" data-c="${k}" value="${v.toUpperCase()}" maxlength="7" spellcheck="false" autocapitalize="off" aria-label="${n} als Farbcode"><button class="x" data-act="colreset" data-g="${grp}" data-c="${k}" aria-label="${n} zurücksetzen" ${own ? '' : 'hidden'}>${ic('x')}</button></div>`; };
  const bad = [['ink', 'card', 'Schrift auf Karten', 4.5], ['ink', 'bg', 'Schrift auf dem Hintergrund', 4.5], ['sub', 'card', 'Nebenschrift auf Karten', 3.5], ['a1', 'card', 'Hauptfarbe auf Karten', 1.35]].filter(([a, b, , m]) => contrast(cur[a], cur[b]) < m);
  return `${bad.length ? `<div class="ban bad"><p>Schwer zu erkennen: ${bad.map((b) => b[2]).join(', ')}.</p>${bad.some((b) => b[0] !== 'a1') ? '<button class="btn sm" data-act="colfix">Schrift anpassen</button>' : ''}</div>` : ''}
  ${card('Hauptfarben', COLS.shared.map(row('shared')).join(''))}
  ${card(`Flächen und Schrift (${R.dark ? 'Dunkel' : 'Hell'})`, `<p class="hint">Hell und Dunkel haben hier eigene Farben. Du bearbeitest gerade ${R.dark ? 'Dunkel' : 'Hell'}, umschalten kannst du unter „Hell/Dunkel“.</p>${COLS.mode.map(row(mk)).join('')}`)}
  ${card('Farben der Gewohnheiten', `${seg('mixv', R.hue, [['bunt', 'Jede eigene Farbe'], ['eins', 'Alle in Hauptfarbe']]).replaceAll('data-act="mixv"', 'data-act="mix" data-key="hue"')}<p class="hint">Die Farbe einer einzelnen Gewohnheit änderst du unter „Mehr“, „Gewohnheiten“.</p>`)}
  ${card('Als Ausgangspunkt laden', `<p class="hint">Freiwillig: füllt alle Farben oben, danach änderst du jede einzeln. Deine bisherigen eigenen Farben in dieser Mischung werden ersetzt.</p><div class="opts">${Object.entries(PALETTES).map(([k, p]) => `<button class="opt" data-act="palload" data-v="${k}"><span class="sw pal">${p.a.map((q) => `<i style="background:${q}"></i>`).join('')}</span><span>${p.name}</span></button>`).join('')}</div>`)}`;
}
const slider = (c, k, name, now) => { const [lo, hi, st, un] = SLIDERS[k], v = c[k]; return `<div class="sld" data-k="${k}"><span id="s-${k}">${name}</span><output>${v == null ? 'wie im Design' : `${String(v).replace('.', ',')}${un}`}</output><button class="rst" data-act="sreset" data-c="${k}" ${v == null ? 'hidden' : ''}>Zurücksetzen</button><input type="range" data-in="sl" data-c="${k}" min="${lo}" max="${hi}" step="${st}" value="${v ?? now}" aria-labelledby="s-${k}"></div>`; };
const pickSeg = (c, k, opts) => seg('mix', c[k], [['auto', 'Design'], ...opts]).replaceAll('data-act="mix"', `data-act="mix" data-key="${k}"`);
const TABS = [['design', 'Designs'], ['looks', 'Meine Looks'], ['farben', 'Farben'], ['shape', 'Buttons'], ['details', 'Details'], ['font', 'Schrift'], ['bg', 'Hintergrund'], ['chart', 'Diagramme'], ['mode', 'Hell/Dunkel']];
export function design(x) {
  const c = x.U.draft, R = resolve(c), t = x.U.dtab, cust = isCustom(c), dirty = !same(c, x.S.design);
  const sw = (k, map, f) => `<div class="opts">${[['auto', 'Wie im Design'], ...Object.entries(map).map(([v, n]) => [v, n.name || n])].map(([v, n]) => `<button class="opt" data-act="mix" data-key="${k}" data-v="${v}" aria-pressed="${c[k] === v}">${f(v)}<span>${n}</span></button>`).join('')}</div>`;
  const gc = ([k, d]) => `<button class="gc" data-act="mix" data-key="design" data-v="${k}" aria-pressed="${c.design === k}"><span class="mini">${phone(x, blank(k), 't' + k, true)}</span><b>${d.name}</b><small>${d.say}</small></button>`;
  const E = Object.entries(DESIGNS), body = {
    design: () => `${cust ? `<div class="card"><button class="sw1" role="switch" data-act="keep" aria-checked="${x.U.keep}"><span>Meine Anpassungen behalten<small>Beim Wechsel des Designs bleiben Farben und Details erhalten.</small></span><i></i></button></div>` : ''}<h2 class="gh">Ruhig und schlicht</h2><div class="gal">${E.filter(([, d]) => d.calm).map(gc).join('')}</div><h2 class="gh">Bunt und verspielt</h2><div class="gal">${E.filter(([, d]) => !d.calm).map(gc).join('')}</div>`,
    looks: () => `${card('Aktuelle Mischung speichern', `<label class="fld"><span>Name</span><input data-in="lname" maxlength="40" value="${esc(x.U.lname)}" placeholder="z. B. Mein Sommer-Look"></label>${x.U.lerr ? `<p class="err" role="alert">${x.U.lerr}</p>` : ''}<button class="btn pri" data-act="looksave">${x.S.looks.some((l) => l.name === x.U.lname.trim()) ? 'Überschreiben' : 'Speichern'}</button>`)}${x.S.looks.length ? `<div class="gal">${x.S.looks.map((l) => `<div class="look" data-k="${l.id}">${ib('lookdel', 'x', `${esc(l.name)} löschen`, `data-id="${l.id}"`)}<button class="gc" data-act="lookload" data-id="${l.id}" aria-pressed="${same(c, l.design)}"><span class="mini">${phone(x, l.design, 'l' + l.id, true)}</span><b>${esc(l.name)}</b><small>${DESIGNS[resolve(l.design).design].name}</small></button></div>`).join('')}</div>` : '<p class="hint">Noch kein Look gespeichert. Misch dir oben etwas zusammen und gib ihm einen Namen.</p>'}`,
    farben: () => farben(x, c, R),
    shape: () => `${sw('shape', SHAPES, (v) => `<span class="sw shp s-${v}"><i></i></span>`)}${card('Anordnung', `${slider(c, 'cols', 'Buttons pro Reihe', R.layout === 'mini' ? 4 : 3)}<p class="hint">${['circle', 'square', 'blob', 'mini', 'pill'].includes(R.layout) ? '' : 'Wirkt bei Kreis, Quadrat, Blob, Pille und im Design Kompakt.'}</p>`)}`,
    details: () => `${card('Formen', slider(c, 'radius', 'Ecken abrunden', 16) + slider(c, 'border', 'Rahmen-Stärke', 1) + slider(c, 'gap', 'Abstand zwischen Blöcken', 14))}${card('Schatten', pickSeg(c, 'shadow', [['keine', 'Keine'], ['weich', 'Weich'], ['stark', 'Stark'], ['hart', 'Hart']]))}${card('Bewegung', pickSeg(c, 'anim', [['voll', 'Voll'], ['ruhig', 'Ruhig'], ['aus', 'Aus']]))}${card('Emojis', pickSeg(c, 'emo', [['bunt', 'Bunt'], ['grau', 'Grau'], ['aus', 'Aus']]))}<h2 class="gh">Fortschrittsbild auf „Heute“</h2><div class="opts">${[['auto', 'Wie im Design'], ...Object.entries(HEROES)].map(([v, n]) => `<button class="opt" data-act="mix" data-key="hero" data-v="${v}" aria-pressed="${c.hero === v}"><span>${n}</span></button>`).join('')}</div>`,
    font: () => `${card('', slider(c, 'zoom', 'Schriftgröße', 100))}${sw('font', FONTS, (v) => `<span class="sw fnt" data-font="${v === 'auto' ? DESIGNS[R.design].font : v}">Aa</span>`)}`,
    bg: () => `${card('', slider(c, 'bgo', 'Muster-Stärke', 100))}${sw('bg', BGS, (v) => `<span class="sw bgsw stage" ${attrStr({ ...R, bg: v === 'auto' ? DESIGNS[R.design].bg : v })}><span class="bg">${bgHTML(v === 'auto' ? DESIGNS[R.design].bg : v, 's' + v)}</span></span>`)}`,
    chart: () => `${card('Vorschau', bars(R.chart, [['Mo', 0.45], ['Di', 0.62], ['Mi', 0.3], ['Do', 0.78], ['Fr', 0.55], ['Sa', 0.9], ['So', 0.7]].map(([label, p]) => ({ label, p })), { cap: 'Beispiel' }), '', '').replace('class="card', `style="--data:${colorsOf(R).data}" class="card`)}${sw('chart', CHARTS, () => '')}`,
    mode: () => sw('mode', MODES, (v) => `<span class="sw md m-${v}"></span>`),
  }[t]();
  return `${top(x, 'Design', '', true)}<div class="dock"><div class="studio"><div class="device"><div class="scr">${phone(x, c, 'pv')}</div></div><div class="act"><b>${DESIGNS[R.design].name}${cust ? ', angepasst' : ''}</b><button class="btn pri" data-act="apply" ${dirty ? '' : 'disabled'}>${dirty ? 'Übernehmen' : 'Aktiv'}</button><button class="btn" data-act="dtab" data-v="looks">Als Look speichern</button><button class="btn" data-act="mixreset" ${cust ? '' : 'disabled'}>Zurücksetzen</button></div></div>${seg('dtab', t, TABS, 'scrollx')}</div><div data-k="${t}">${body}</div>`;
}

/* ---------- App-Icon ---------- */
export const ICONS = { bunt: 'Bunt', schwarz: 'Schwarz', weiss: 'Weiß', graphit: 'Graphit', marine: 'Marine', ring: 'Ring', balken: 'Balken', raster: 'Raster', zeiger: 'Zeiger', sprint: 'Sprint', terminal: 'Terminal', tinte: 'Tinte', wabe: 'Wabe', blatt: 'Blatt', stern: 'Stern', pixel: 'Pixel' };
export const iconPick = (x) => `<div class="icons">${Object.entries(ICONS).map(([k, n]) => `<button data-act="icon" data-v="${k}" aria-pressed="${x.icon === k}"><img src="icons/${k}-180.png" alt="" loading="lazy">${n}</button>`).join('')}</div>`;
export function icon(x) {
  return `${top(x, 'App-Icon', '', true)}${card('', iconPick(x))}
  ${x.env.app ? card('Icon auf dem Home-Bildschirm wechseln', `<p>Das iPhone legt das Icon beim Hinzufügen fest. Die App kann es danach nicht mehr selbst tauschen. So wechselst du es:</p><ol class="steps"><li>Mach hier ein Backup.</li><li>Öffne die Internet-Adresse der App in Safari und wähl dort das neue Icon.</li><li>Füge sie zum Home-Bildschirm hinzu.</li><li>Öffne das neue Symbol und importiere dein Backup.</li><li>Lösch das alte Symbol erst, wenn alle Daten da sind.</li></ol><button class="btn pri" data-act="more" data-v="backup">Zum Backup</button>`) : card('So geht es weiter', '<p>Wähl zuerst dein Icon. Tippe dann in Safari auf „Teilen“ und „Zum Home-Bildschirm“. Das gewählte Icon wird übernommen.</p>')}`;
}

/* ---------- Einstellungen ---------- */
const swt = (act, v, on1, name, sub = '') => `<button class="sw1" role="switch" data-act="${act}" data-v="${v}" aria-checked="${on1}"><span>${name}${sub ? `<small>${sub}</small>` : ''}</span><i></i></button>`;
export function settings(x) {
  const p = x.S.prefs;
  return `${top(x, 'Einstellungen', '', true)}${card('Töne', `${swt('pref', 'sound', p.sound, 'Töne beim Abhaken', 'Jedes Design klingt anders. Der Stummschalter am iPhone gilt auch hier.')}${p.sound ? `<div class="sld"><span id="s-vol">Lautstärke</span><output>${Math.round(p.volume * 100)} %</output><span></span><input type="range" min="0" max="100" step="5" data-in="vol" value="${Math.round(p.volume * 100)}" aria-labelledby="s-vol"></div><div class="cols"><button class="btn" data-act="testsound" data-v="on">Häkchen anhören</button><button class="btn" data-act="testsound" data-v="all">100 % anhören</button></div>` : ''}`)}
  ${card('Heute-Seite', [['streifen', 'Wochenleiste'], ['chips', 'Gestern, Heute, Datum'], ['hero', 'Fortschrittsbild'], ['journal', 'Journal'], ['auszeit', 'Auszeit'], ['level', 'Level']].map(([k, n]) => swt('hide', k, !p.hide.includes(k), n)).join(''))}
  ${card('Feiern', swt('pref', 'confetti', p.confetti, 'Konfetti', 'Beim Abhaken und bei 100 %'))}
  <p class="hint">Version ${x.version}, Anzeige ${innerWidth} × ${innerHeight} von ${screen.width} × ${screen.height}</p>`;
}
