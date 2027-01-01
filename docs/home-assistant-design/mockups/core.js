// What every page is built from, and the frame around a page. All names, times
// and values in the mockups are invented. An extension has its own file in
// pages/ and calls `extension()` there.
const Q = new URLSearchParams(location.search);
const PRESET = window.PRESET || {}; // what a file made by render.py opens with
let lang = (Q.get('lang') || PRESET.lang || ((navigator.language || '').startsWith('de') ? 'de' : 'en')) === 'de' ? 'de' : 'en';
const t = (en, de) => (lang === 'de' ? de : en);
const UNKNOWN = new Set(); // names of symbols nobody has, for `render.py --check`
const s = (n) => {
  if (!SIDEBAR[n] && !SYMBOLS[n]) UNKNOWN.add(n);
  return `<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true">${SIDEBAR[n] || `<path d="${SYMBOLS[n]}"/>`}</svg>`;
};
const icon = (n) => `<img src="../../icons/${n}.svg" alt="">`;
const MARK = { ok: 'check', notice: 'exclamation-thick', problem: 'close', unknown: 'help' };
const mark = (k, little) => `<span class="mark ${k}${little ? ' little' : ''}">${s(MARK[k])}</span>`;
const status = (k, a, b) => `<div class="status wide ${k}" role="status">${mark(k)}<span><strong>${a}</strong>${b}</span></div>`;
const box = (title, body, cls = '', right = '') => `<section class="box ${cls}">${title ? `<div class="top"><h2>${title}</h2>${right}</div>` : ''}${body}</section>`;
const row = (lead, a, b = '', end = '') => `<div class="row">${lead}<span class="text">${a}${b ? `<span class="small">${b}</span>` : ''}</span>${end}</div>`;
const val = (v) => `<span class="value">${v}</span>`;
const btn = (text, cls = '', sym = '') => `<button class="button ${cls}">${sym ? s(sym) : ''}<span>${text}</span></button>`;
const only = (sym, label, cls = '') => `<button class="button round-only ${cls}" aria-label="${label}">${s(sym)}</button>`;
// A page behind a tab: the way back, a title, and at the end what is beside it.
const wayBack = (to, title, end = '') => `<div class="way-back wide"><button class="button round-only" data-open="${to}" aria-label="${t('Back', 'Zurück')}">${s('arrow-left')}</button>${title.includes('<h2') ? title : `<h2>${title}</h2>`}${end}</div>`;
// Settings: one row per setting, and the controls that stand in it.
const setting = (lead, name, note, control) => `<div class="row setting">${lead}<span class="text">${name}${note ? `<span class="small">${note}</span>` : ''}</span><span class="control">${control.replace(/aria-label="[^"]*" *(?=><\/button>$)/, `aria-label="${name}"`)}</span></div>`;
const stepper = (v) => `<span class="stepper">${only('minus', t('Less', 'Weniger'))}<span class="value">${v}</span>${only('plus', t('More', 'Mehr'))}</span>`;
const select = (label, ...options) => `<span class="select"><select aria-label="${label}">${options.map((x) => `<option>${x}</option>`).join('')}</select>${s('chevron-down')}</span>`;
const goTo = (lead, name, note, to) => `<button class="row" data-open="${to}">${lead}<span class="text">${name}<span class="small">${note}</span></span>${more}</button>`;
// The box about the page itself, the same everywhere. What an extension does
// not have is left out, the order stays.
const thisPage = ({ shown = true, who = 'Robin, Kim', to = '', extra = '', words = [], cls = 'third' } = {}) => box(t('This page', 'Diese Seite'), (shown == null ? '' : setting('', t('Show in the sidebar', 'In der Seitenleiste zeigen'), '', sw(shown)))
  + (who == null ? '' : goTo('', t('Who sees the page', 'Wer die Seite sieht'), who, to)) + extra + humour(...words) + (plain ? answer(LAST_JOKE.true) : answer('').replace('<p', '<p hidden')), cls);

// Who sees the page: every user of Home Assistant with a switch.
const seers = (...rows) => box('', rows.map(([lead, name, note, on]) => (on == null ? row(lead, name, note, val(t('always', 'immer'))) : setting(lead, name, note, sw(on)))).join('') + `<p class="small" style="margin-top:12px">${t('Who is switched off has no entry in the sidebar and cannot open the page by its address either.', 'Wer ausgeschaltet ist, hat keinen Eintrag in der Seitenleiste und kann die Seite auch über die Adresse nicht öffnen.')}</p>`);
const ADULT = (l, c) => `<span class="person" style="--person:${c}">${l}</span>`;
const users = () => [[ADULT('R', '#b26a00'), 'Robin', t('administrator', 'Administrator'), null], [ADULT('K', '#1565c0'), 'Kim', '', true], [person('A'), 'Alex', '', false], [person('S'), 'Sam', '', false], [ADULT('T', '#546e7a'), t('Kitchen tablet', 'Küchen-Tablet'), '', false]];

// Statistics: the line on top, the one number of a box, bars over time.
const DAYS = t('Mo Tu We Th Fr Sa Su', 'Mo Di Mi Do Fr Sa So').split(' ');
const WEEKDAY = t('Monday Tuesday Wednesday Thursday Friday Saturday Sunday', 'Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag').split(' ');
const attr = (x) => (x ? ` ${x}` : '');
/* `go(what)`: attributes of a button, `what` is 0 to 3 for a period, 'back' or 'next'
   for the arrows. `back`, `next`: false where there is nothing to page to. */
const period = (on, when, left = '', { go = () => '', back = true, next = true } = {}) => `<div class="period wide">${left}<div class="choice" role="radiogroup" aria-label="${t('Period', 'Zeitraum')}">${[t('Day', 'Tag'), t('Week', 'Woche'), t('Month', 'Monat'), t('Year', 'Jahr')].map((x, i) => `<button role="radio" aria-checked="${i === on}"${attr(go(i))}>${x}</button>`).join('')}</div><span class="pager">${[['back', 'chevron-left', t('Earlier', 'Früher'), back], ['next', 'chevron-right', t('Later', 'Später'), next]].map(([k, sym, name, can]) => only(sym, name).replace('<button', () => `<button${can ? '' : ' disabled'}${attr(go(k))}`)).join(`<strong>${when}</strong>`)}</span></div>`;
const stat = (value, text = '') => `<p class="stat" aria-live="polite"><span class="number">${value}</span><span class="small">${text}</span></p>`;
/* `side`: bars beside each other, `stack`: one on the other, `lines`: to compare
   with, all as { v: [...], c: colour }; `o` or `dash`: expected, `o: [5, 6]` only
   these columns. `now`: index of
   the column the time is in, `at` how far in it. `labels`: [[index, text]].
   `values`: text over the bars. `read(i)`: [number, sentence] when column i is touched;
   it takes the place of the `stat` of the box, or of the line `rest` above the bars. */
function bars({ label, n, side = [], stack = [], lines = [], limit, now, at = 0.85, labels = [], top, values, read, small, current, missing = [], rest }) {
  const sum = (i) => stack.reduce((a, q) => a + (q.v[i] || 0), 0);
  const all = [...side, ...lines].flatMap((q) => q.v).concat(Array.from({ length: n }, (_, i) => sum(i)), limit?.v || 0);
  const max = (top || Math.max(...all.filter((x) => x != null))) * (values ? 1.14 : 1.06), p = (v) => `${((v / max) * 100).toFixed(2)}%`;
  const pale = (q, i) => (Array.isArray(q.o) ? q.o.includes(i) : q.o);
  const one = (q, i) => (q.v[i] ? `<i class="${pale(q, i) || (stack.length && now != null && i > now) ? 'expected' : ''}" style="--v:${p(q.v[i])};--c:${q.c}"></i>` : side.length > 1 ? '<i style="--v:0"></i>' : '');
  const columns = Array.from({ length: n }, (_, i) => `<span class="column${stack.length ? ' pile' : ''}${missing.includes(i) ? ' unknown-area' : ''}">${(stack.length ? stack : side).map((q) => one(q, i)).join('')}${values?.[i] ? `<b style="--v:${p(stack.length ? sum(i) : Math.max(...side.map((q) => q.v[i] || 0)))}">${values[i]}</b>` : ''}</span>`).join('');
  const path = (l) => l.v.map((v, i) => (v == null ? null : `${(((i + 0.5) / n) * 100).toFixed(2)},${(100 - (v / max) * 100).toFixed(2)}`)).filter(Boolean).join(' ');
  const x = (i) => `--x:${((i / n) * 100).toFixed(2)}%`;
  // More than seven names: in a narrow box every second one goes, never the current.
  const spare = (k) => labels.length > 7 && (k - Math.max(0, labels.findIndex(([i]) => i === current))) % 2 !== 0;
  return `${rest ? `<p class="small readout" aria-live="polite">${rest}</p>` : ''}<div class="bars${small ? ' small-bars' : ''}"${read ? ` tabindex="0" data-read="${JSON.stringify(Array.from({ length: n }, (_, i) => read(i))).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"` : ''} role="img" aria-label="${label}"><div class="area">${columns}${lines.length ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines.map((l) => `<polyline points="${path(l)}" vector-effect="non-scaling-stroke" style="stroke:${l.c}${l.dash ? ';stroke-dasharray:7 5' : ''}"/>`).join('')}</svg>` : ''}${limit ? `<span class="limit" style="--v:${p(limit.v)}"><span>${limit.t || ''}</span></span>` : ''}${now != null ? `<span class="at-now" style="${x(now + at)}"></span>` : ''}</div>${labels?.length ? `<div class="scale">${labels.map(([i, text], k) => `<span${i === current ? ' class="current"' : spare(k) ? ' class="spare"' : ''} style="${x(i + 0.5)}">${text}</span>`).join('')}</div>` : ''}</div>`;
}
// A share of a whole in several colours.
const shares = (...x) => `<div class="bar" style="margin-top:6px">${x.map(([w, c]) => `<i style="width:${w}%;background:${c}"></i>`).join('')}</div>`;

// A wizard: the steps, its buttons, and the choice between the two views of the
// setup. A step is the page `<to>-<n>`; the one after the last is the summary.
const steps = (names, now, to, leftOut = []) => `<ol class="steps wide" aria-label="${t('Steps', 'Schritte')}">${names.map((x, i) => {
  const n = i + 1, out = leftOut.includes(n) && n !== now, done = n < now && !out, text = `<i>${done ? s('check') : n}</i><b>${x}</b>`;
  return `<li class="${done ? 'done' : out ? 'left-out' : ''}"${n === now ? ' aria-current="step"' : ''}>${n < now ? `<button data-open="${to}-${n}">${text}</button>` : `<span>${text}</span>`}</li>`;
}).join('')}</ol>`;
const stepOf = (now, all) => (now > all ? '' : `<span class="small">${t(`Step ${now} of ${all}`, `Schritt ${now} von ${all}`)}</span>`);
const opens = (to, text, cls = '') => `<button class="button ${cls}" data-open="${to}"><span>${text}</span></button>`;
const stepActs = (now, all, to, { main = now < all ? t('Next', 'Weiter') : t('Finish', 'Fertig'), optional = false } = {}) => `<div class="actions">${opens(`${to}-${now + 1}`, main, 'main')}${now > 1 ? opens(`${to}-${now - 1}`, t('Back', 'Zurück')) : ''}${optional ? opens(`${to}-${now + 1}`, t('Leave out', 'Auslassen'), 'plain') : ''}</div>`;
const ways = (on, wizard, end = '') => `<div class="ways wide"><div class="choice" role="radiogroup" aria-label="${t('View', 'Ansicht')}">${[['setup', t('Overview', 'Übersicht')], [wizard, t('Step by step', 'Schritt für Schritt')]].map(([to, x], i) => `<button role="radio" aria-checked="${i === on}" data-open="${to}">${x}</button>`).join('')}</div>${end}</div>`;
const acts = (...b) => `<div class="actions">${b.join('')}</div>`;
const sw = (on) => `<button class="switch" role="switch" aria-checked="${on}" aria-label="${t('On or off', 'Ein oder aus')}"></button>`;
// Humour: an expression behind a title, and the switch that ends it.
let plain = Q.has('plain');
const quip = (en, de) => (plain ? '' : ` <span class="quip">· ${t(en, de)}</span>`);
const joke = () => `<svg class="joke" data-state="${plain ? 'locked' : 'open'}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5h11l5 5v14H4zM15 2.5v5h5"/><path class="grin" d="M8.5 11.2l1.3-1.4 1.3 1.4M13 11.2l1.3-1.4 1.3 1.4M8 14.2h8c-.4 2.8-2 4.3-4 4.3s-3.6-1.5-4-4.3z"/><path class="censored" d="M6.5 10.4h11M6.5 14.4h11"/><path class="straight" d="M9 18.7h6"/></svg>`;
const humour = (en = 'Plain words only.', de = 'Nur klare Worte.') => `<div class="row">${joke()}<span class="text">${t('I have no sense of humour', 'Ich verstehe keinen Humor')}<span class="small">${t(en, de)}</span></span><button class="switch" role="switch" data-humour aria-checked="${plain}" aria-label="${t('I have no sense of humour', 'Ich verstehe keinen Humor')}"></button></div>`;
const LAST_JOKE = { true: t('Saved. The funniest joke in the world is locked away. Nobody was hurt.', 'Gespeichert. Der tödlichste Witz der Welt ist weggesperrt. Es gab keine Verletzten.'), false: t('Saved. Careful, a deadly joke: read one word at a time.', 'Gespeichert. Vorsicht, tödlicher Witz: nur Wort für Wort lesen.') };
const slide = (v, label) => `<input type="range" min="0" max="100" value="${v}" style="--filled:${v}%" aria-label="${label}">`;
const answer = (text, bad) => `<p class="answer ${bad ? 'problem' : ''}" role="status">${bad ? mark('problem', 1) : s('check')}<span>${text}</span></p>`;
const choice = (items, on = 0) => `<div class="choice" role="radiogroup">${items.map((x, i) => `<button role="radio" aria-checked="${i === on}">${x}</button>`).join('')}</div>`;
const chips = (items, on = []) => `<div class="chips">${items.map((x, i) => `<button class="chip" aria-pressed="${on.includes(i)}">${x}</button>`).join('')}</div>`;
const bar = (a, b = 0, c = '') => `<div class="bar"${c ? ` style="--bar:${c}"` : ''}><i style="width:${a}%"></i><i class="expected" style="width:${b}%"></i></div>`;
const PEOPLE = { A: ['Alex', '#c2185b'], S: ['Sam', '#00796b'], M: ['Mia', '#5e4bb5'], F: [t('Family', 'Familie'), '#546e7a'] };
const person = (k) => `<span class="person" style="--person:${PEOPLE[k][1]}">${k === 'F' ? s('home') : k}</span>`;
const round = (n) => `<span class="round">${s(n)}</span>`;
const more = s('chevron-right');
// A box that leads on, and a word beside a name.
const tileTo = (to, sym, title, value, text = '', pic = '', cls = '') => `<button class="box ${cls}"${to ? ` data-open="${to}"` : ''}><span class="top"><strong class="line">${s(sym)}${title}</strong>${more}</span><span class="number">${value}</span><span class="small">${text}</span>${pic}</button>`;
const tag = (text, on) => `<span class="tag${on ? ' on' : ''}">${text}</span>`;
const legend = (...x) => `<div class="legend">${x.map(([c, text, cls = '', st = '']) => `<span><i class="${cls}" style="--k:${c};${st}"></i>${text}</span>`).join('')}</div>`;
const EXPECTED = 'opacity:.35';


/* ----- used by more than one page, or by a page and the cards ----- */
const roof = () => `<div class="roof"><span class="dir" style="left:50%;top:5px">N</span><span class="dir" style="right:7px;top:46%">${t('E', 'O')}</span><span class="dir" style="left:7px;top:46%">W</span><div class="panels">${[204, 207, 208, 198, 205, 201, 205, 211, 190, 218, 209, 215, 94, 217, 197].map((v, i) => `<div class="panel${v === 94 ? ' look' : ''}">${v}<i style="width:${v / 2.4}%"></i></div>`).join('')}</div><span class="sunball"></span></div>`;
const signal = (n) => `<span class="signal" aria-label="${n} / 4">${[5, 8, 12, 16].map((h, i) => `<i class="${i < n ? 'on' : ''}" style="height:${h}px"></i>`).join('')}</span>`;
// State of a room: word, class of the card, symbol and kind of the mark on it.
const STATE = {
  in: [t('Occupied', 'Belegt'), 'in', 'account', 'ok'], sleep: [t('Asleep', 'Schläft'), 'in', 'weather-night', 'ok'], empty: [t('Empty', 'Leer'), ''],
  silent: [t('Unknown', 'Unbekannt'), 'unknown-area', 'exclamation-thick', 'notice'], unknown: [t('Unknown', 'Unbekannt'), 'unknown-area'], none: [t('No sensor', 'Kein Sensor'), 'unknown-area'],
};
const since = (x) => (x ? `${t('since', 'seit')}&nbsp;${x}` : '');
const roomSymbol = (sym, st) => `<span class="round">${s(sym)}${STATE[st][2] ? `<span class="mark little ${STATE[st][3]}">${s(STATE[st][2])}</span>` : ''}</span>`;
const room = (sym, name, st, time = '', id = '') => `<button class="room ${STATE[st][1]}"${id ? ` data-open="${id}"` : ''}>${roomSymbol(sym, st)}<strong>${name}</strong><span class="small">${STATE[st][0]} ${since(time)}</span></button>`;
const plan = () => `<div class="plan"><div class="in" style="inset:0 42% 0 0">${t('Living room', 'Wohnzimmer')}</div><div style="inset:0 0 56% 58%">${t('Kitchen', 'Küche')}</div><div class="unknown-area" style="inset:44% 0 0 58%">${t('Office', 'Büro')}</div><div class="spot in" style="left:5%;top:16%;width:26%;height:26%">Sofa</div><div class="spot" style="left:5%;bottom:7%;width:22%;height:20%">${t('Table', 'Tisch')}</div><div class="spot" style="right:5%;bottom:10%;width:20%;height:30%">${t('Desk', 'Pult')}</div><span class="dot" style="left:22%;top:32%"></span><span class="dot" style="left:42%;top:64%"></span><span class="dot lost" style="left:87%;top:78%"></span><span class="sensor" style="left:1.5%;top:55%"></span><span class="sensor" style="left:97%;top:47%"></span></div>`;

/* ----- the last tab is built the same everywhere ----- */
const setup = (rows, words = []) => box(t('Areas', 'Bereiche'), rows.map(([n, a, b]) => row(round(n), a, b, more)).join(''))
  + box(t('This page', 'Diese Seite'), row('', t('Show in the sidebar', 'In der Seitenleiste zeigen'), '', sw(true)) + row('', t('Who may change something?', 'Wer darf etwas ändern?'), '', choice([t('Admins', 'Admins'), t('Everybody', 'Alle')])) + humour(...words) + answer(plain ? LAST_JOKE.true : t('Saved', 'Gespeichert')));

/* ----- the extensions ----- */
// In the order of the script tags, which is the order in the sidebar.
const PAGES = {};
const extension = (id, def) => { PAGES[id] = def; };
let show = 'current'; // or 'proposal'
let marks = false; // say in the sidebar where a proposal is open
const proposed = (id) => show === 'proposal' && !!PAGES[id].proposal;
const tabsOf = (id) => (proposed(id) ? PAGES[id].proposal : PAGES[id]).tabs;
const flag = () => `<span class="flag">${t('Proposal', 'Vorschlag')}</span>`;

function pageHtml(id, tab, narrow) {
  const p = PAGES[id], tabs = tabsOf(id);
  // `of`: a page behind a tab. `room-1-0` is the page `room` with an argument.
  const cur = tabs.find((x) => x.id === tab) || tabs.find((x) => x.id === tab.split('-')[0]) || tabs[0];
  const action = proposed(id) && 'action' in p.proposal ? p.proposal.action : p.action;
  const actionSym = (proposed(id) && p.proposal.actionSym) || p.actionSym || 'plus';
  return `<div class="frame ext-${id}${proposed(id) ? ' is-proposal' : ''}" data-ext="${id}"><header class="brand"><button class="menu" aria-label="${t('Menu', 'Menü')}">${s('menu')}</button>${icon(p.icon)}${p.name}</header><div class="tabs" role="tablist">${tabs.filter((x) => !x.of).map((x) => `<button role="tab" data-tab="${x.id}" aria-selected="${x === cur || x.id === cur.of}">${s(x.sym)}<span>${x.name}</span>${x.count ? `<span class="count">${x.count}</span>` : ''}</button>`).join('')}</div>${action ? `<button class="button main action" aria-label="${action}">${s(actionSym)}<span>${action}</span></button>` : ''}<main class="content" role="tabpanel">${cur.body(narrow, tab)}</main></div>`;
}
const sidebar = (id) => `<nav class="side"><b>Home Assistant</b>${Object.entries(PAGES).map(([k, p]) => `<button data-page="${k}"${k === id ? ' aria-current="page"' : ''}>${s(plain && p.sidePlain ? p.sidePlain : p.side)}<span class="name">${p.sideName || p.name}${p.sideCount ? ` (${p.sideCount})` : ''}${marks && p.proposal ? flag() : ''}</span></button>`).join('')}</nav>`;
const computer = (id, tab, dark) => `<div class="computer design ${dark ? 'dark' : ''}">${sidebar(id)}<div class="host design page ${dark ? 'dark' : ''}">${pageHtml(id, tab, false)}</div></div>`;
const phone = (id, tab, dark) => `<div class="phone design page narrow ${dark ? 'dark' : ''}">${pageHtml(id, tab, true)}</div>`;
