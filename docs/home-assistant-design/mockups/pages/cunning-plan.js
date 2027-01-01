// Cunning Plan: the calendar page as built (hass-cunning-plan, master 1fb8f34).
// The texts are those of its code; people, events and times are invented.
{
/* ----- people and calendars ----- */
const WHO = { ...PEOPLE, W: [t('Paper collection', 'Papiersammlung'), '#6d4c41', 'calendar'] };
const ring = (k, cls = '') => `<span class="ring ${cls}" style="--c:${WHO[k][1]}" title="${WHO[k][0]}">${k === 'F' ? s('home') : k === 'W' ? s('calendar') : k}</span>`;
const rings = (ks, cls = '') => `<span class="rings">${[...ks].map((k) => ring(k, cls)).join('')}</span>`;
const TYPES = [
  ['school', '#1565c0', t('School', 'Schule'), 1, ''], ['weather-night', '#5e4bb5', t('Sleep', 'Schlafen'), 1, ''],
  ['piano', '#c2185b', t('Piano', 'Klavier'), 0, t('Teacher', 'Lehrperson')], ['soccer', '#2e7d32', t('Football', 'Fussball'), 0, ''],
  ['swim', '#00796b', t('Swimming', 'Schwimmen'), 0, ''], ['bookshelf', '#b26a00', t('Library', 'Bibliothek'), 0, ''],
];
const kind = (sym, color) => `<span class="round" style="background:${color};color:#fff">${s(sym)}</span>`;
const paint = (ks) => ks.length === 1 ? `linear-gradient(${WHO[ks][1]} 0 0)` : `linear-gradient(115deg, ${[...ks].map((k, i) => `${WHO[k][1]} ${(i / ks.length) * 100}% ${((i + 1) / ks.length) * 100}%`).join(', ')})`;

/* ----- the card on the page ----- */
// day, from, to, people, symbol, title, done (filled) or planned (outline)
const EVENTS = [
  ...[0, 1, 2].map((d) => [d, 8.25, 11.75, 'ASM', 'school', t('School', 'Schule'), 'done']),
  ...[3, 4].map((d) => [d, 8.25, 11.75, 'ASM', 'school', t('School', 'Schule')]),
  [0, 13.5, 15, 'AS', 'school', t('School', 'Schule'), 'done'], [1, 14, 17, 'M', 'home', t('Playdate', 'Spielnachmittag')],
  [2, 12, 13.25, 'M', 'silverware-fork-knife', t('Lunch', 'Mittagessen')], [2, 15, 16, 'A', 'piano', t('Piano', 'Klavier'), 'done'],
  [2, 16, 17.25, 'M', 'soccer', t('Football', 'Fussball')], [2, 17.5, 18.75, 'AS', 'swim', t('Swimming', 'Schwimmen')],
  [2, 19, 20, 'F', 'silverware-fork-knife', t('Family dinner', 'Familienessen')],
  [3, 15.5, 16.5, 'S', 'piano', t('Piano', 'Klavier'), 'off'], [3, 18.5, 20, 'F', 'account-group', t('Choir', 'Chor')],
  [4, 17.5, 19.25, 'A', 'movie-open', t('Cinema', 'Kino')], [5, 10.5, 12.5, 'FM', 'walk', t('Hike', 'Wanderung')], [6, 11, 13, 'F', 'silverware-fork-knife', 'Brunch'],
];
const clock = (x) => `${String(Math.floor(x)).padStart(2, '0')}:${String(Math.round((x % 1) * 60)).padStart(2, '0')}`;
const DAYS = t('Mon Tue Wed Thu Fri Sat Sun', 'Mo Di Mi Do Fr Sa So').split(' ');
const at = (h) => ((h - 7) / 14) * 100;
const week = (from, days, opened = '') => {
  const cols = Array.from({ length: days }, (_, i) => i + from);
  return `<div class="week" style="--days:${days}"><span></span>${cols.map((d) => `<span class="dayname${d === 2 ? ' today' : ''}">${DAYS[d]}<b>${11 + d}</b></span>`).join('')}
  <span class="allday">${s('calendar-blank')}</span><div class="bars" style="grid-column:2/-1">${from < 5 ? `<button class="span" data-open="event" style="width:${(Math.min(days, 5 - from) / days) * 100}%">${ring('F', 'little')}${t('Grandparents visiting', 'Grosseltern zu Besuch')}</button>` : ''}</div>
  <div class="lane hours">${[8, 10, 12, 14, 16, 18, 20].map((x) => `<span style="top:${at(x)}%">${clock(x)}</span>`).join('')}</div>${cols.map((d) => `<div class="lane${d === 2 ? ' now' : ''}">${EVENTS.filter((e) => e[0] === d).map(([, a, b, p, sym, name, st]) => `<button data-open="event" class="event ${st === 'done' ? '' : 'planned'}${st === 'off' ? ' off' : ''}${opened === `${d}-${a}` ? ' opened' : ''}" style="--p:${paint(p)};top:${at(a)}%;height:calc(${((b - a) / 14) * 100}% - 2px)"><b>${s(sym)}${name}</b>${b - a >= 1.25 ? `<span>${clock(a)} – ${clock(b)}</span>` : ''}${rings(p, 'little')}</button>`).join('')}${d === 2 ? `<span class="nowline" style="top:${at(15.75)}%;left:0;right:0;width:auto;height:2px;bottom:auto"></span>` : ''}</div>`).join('')}</div>`;
};
// The buttons of the views: a calendar sheet with the number of days.
const VIEW = {
  month: 'M6.6 9h4l-2.2 2.9a2.35 2.35 0 1 1-2 3.9M14.6 10.5l2.3-1.5v8.5', week: 'M9 8.5h6l-3.6 9',
  days: 'M9.2 8.5h5.4l-3 3.6a2.75 2.75 0 1 1-2.7 4.2', day: 'M10 10.3l2.6-1.8v9', list: 'M7.5 9.5h9M7.5 13h9M7.5 16.5h9',
};
const views = (on) => `<div class="views">${[['month', t('Month', 'Monat')], ['week', t('Week', 'Woche'), 'calendar'], ['days', t('3 days', '3 Tage')], ['day', t('Day', 'Tag')], ['list', t('List', 'Liste'), 'list']].map(([v, label, to]) => `<button class="pill${to ? '' : ' still'}" aria-label="${label}" title="${label}" aria-pressed="${v === on}"${to ? ` data-open="${to}"` : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v3M16 2v3"/><rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="${VIEW[v]}"/></svg></button>`).join('')}</div>`;
const nav = () => `<div class="nav"><button class="pill round" aria-label="${t('Previous', 'Zurück')}">${s('chevron-left')}</button><button class="pill">${t('Today', 'Heute')}</button><button class="pill round" aria-label="${t('Next', 'Weiter')}">${s('chevron-right')}</button></div>`;
const CALENDARS = ['A', 'S', 'M', 'F', 'W'];
const side = () => {
  const mini = [28, 29, 30, 31, ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return `<div class="cp-side"><div><span class="caption">${t('Today', 'Heute')}</span><div class="date">${t('Wednesday, January 13', 'Mittwoch, 13. Januar')}</div></div>
  <button class="next" data-open="event" style="--c:${WHO.A[1]}"><span>${t('Now, until 16:00', 'Jetzt, bis 16:00')}</span><strong>${s('piano')}${t('Piano', 'Klavier')}</strong><span>15:00 – 16:00</span>${rings('A', 'little')}</button>
  <div class="mini" role="group" aria-label="${t('Choose a day', 'Tag wählen')}">${t('M T W T F S S', 'M D M D F S S').split(' ').map((d) => `<i>${d}</i>`).join('')}${mini.map((d, i) => `<span class="${i < 4 ? 'other' : ''}${i >= 14 && i < 21 ? ' in' : ''}${i === 16 ? ' today' : ''}">${d}</span>`).join('')}</div>
  <div class="switches"><span class="caption">${t('Calendars', 'Kalender')}</span>${CALENDARS.map((k) => `<button class="cal-switch" aria-pressed="true">${ring(k)}<span>${WHO[k][0]}</span><i></i></button>`).join('')}</div></div>`;
};
const toolbar = (title, on) => `<div class="toolbar"><h2>${title}</h2>${nav()}${views(on)}</div>`;
const WEEK_TITLE = t('Jan 11 – 17, 2027', '11.–17. Jan. 2027');
const narrowHead = (on, title) => `<div class="head1"><button class="title">${title}${s('chevron-down')}</button>${nav()}</div>
  <div class="head2"><div class="scrollrow" role="group" aria-label="${t('Calendars', 'Kalender')}">${[...CALENDARS, 'A', 'S'].map((k, i) => `<button class="sym" aria-pressed="true" aria-label="${WHO[k][0]}"${i > 4 ? ' hidden' : ''}>${ring(k)}</button>`).join('')}</div><button class="compact" data-open="event"><span>${t('Now, until 16:00', 'Jetzt, bis 16:00')}</span>${t('Piano', 'Klavier')}</button></div>${views(on)}`;
const cardPage = (n, panel = '', opened = '') => `<section class="cal wide">${n ? `${narrowHead('days', t('Jan 13 – 15, 2027', '13.–15. Jan. 2027'))}${week(2, 3, opened)}` : `${panel || side()}<div class="cp-main">${toolbar(WEEK_TITLE, 'week')}${week(0, 7, opened)}</div>`}</section>`;

/* the list: daily routine is summed up in one line */
const listRow = (time, k, sym, name) => `<button class="line-event" data-open="event" style="--c:${WHO[k[0]][1]}"><span class="time">${time}</span>${s(sym)}<span class="text">${name}</span>${rings(k, 'little')}</button>`;
const listBody = () => `<div class="list"><h3>${t('Today', 'Heute')} · ${t('Wednesday, January 13', 'Mittwoch, 13. Januar')}</h3>
  <button class="line-event routine" aria-expanded="false" style="--c:var(--divider-color)"><span class="time">${s('school')}${s('weather-night')}</span><span class="text">${t('Daily routine', 'Alltag')}${quip('Groundhog Day', 'Und täglich grüsst das Murmeltier')}<span class="small">08:15 – 11:45, 21:00 – 07:00</span></span><span class="small">${t('2 events', '2 Termine')}</span>${s('chevron-down')}</button>
  ${listRow('12:00', 'M', 'silverware-fork-knife', t('Lunch', 'Mittagessen'))}${listRow('15:00', 'A', 'piano', t('Piano', 'Klavier'))}${listRow('16:00', 'M', 'soccer', t('Football', 'Fussball'))}${listRow('17:30', 'AS', 'swim', t('Swimming', 'Schwimmen'))}
  <h3>${t('Thursday, January 14', 'Donnerstag, 14. Januar')}</h3>${listRow(t('All day', 'Ganztägig'), 'W', 'calendar', t('Paper', 'Papier'))}${listRow('18:30', 'F', 'account-group', t('Choir', 'Chor'))}</div>`;
const listPage = (n) => `<section class="cal wide">${n ? `${narrowHead('list', t('Jan 13 – 19, 2027', '13.–19. Jan. 2027'))}${listBody()}` : `${side()}<div class="cp-main">${toolbar(t('Jan 13 – 19, 2027', '13.–19. Jan. 2027'), 'list')}${listBody()}</div>`}</section>`;

/* the opened event: in the panel at the side, on a phone as a sheet */
const details = (n) => `<div class="details"><button class="pill round" data-open="calendar" aria-label="${n ? t('Close', 'Schliessen') : t('Back', 'Zurück')}">${s(n ? 'close' : 'arrow-left')}</button>
  <div class="block" style="background:${WHO.A[1]}">${s('piano')}<span><strong>${t('Piano', 'Klavier')}</strong><span>${t('Wed, January 13', 'Mi, 13. Januar')} · <span class="nowrap">15:00 – 16:00</span></span><span>Alex</span></span></div>
  <div class="plans">${[[t('Planned', 'Geplant'), '15:00 – 16:00', 'planned', 0, 86], [t('Actual', 'Tatsächlich'), '15:10 – 16:05', 'actual', 14, 86]].map(([label, range, cls, l, w]) => `<div><span>${label}</span><span>${range}</span><span class="track"><i class="${cls}" style="left:${l}%;width:${w}%"></i></span></div>`).join('')}<span class="small">${t('Started 10 min late, ended 5 min late', '10 Min. später begonnen, 5 Min. später beendet')}</span></div>
  <div class="entry"><span class="small">${t('Teacher', 'Lehrperson')}</span>Kim</div>
  <div class="who">${ring('A')}<span>Alex</span></div>
  <div class="link"><span class="small">${t('Linked with Family', 'Verknüpft mit Familie')}</span><button class="pill">${t('Unlink', 'Verknüpfung lösen')}</button></div>
  <div class="detail-actions"><button class="pill on">${t('Edit', 'Bearbeiten')}</button><button class="pill">${t('Skip', 'Überspringen')}</button><button class="pill round" aria-label="${t('More actions', 'Weitere Aktionen')}">⋯</button></div></div>`;

/* "New event": who, what, when */
const chipsOf = (items, on = 0) => `<div class="qchips">${items.map((x, i) => `<button class="pill${i === on ? ' on' : ''}" aria-pressed="${i === on}">${x}</button>`).join('')}</div>`;
const quick = (n) => `<div class="quick"><div class="qhead"><button class="pill round" data-open="calendar" aria-label="${n ? t('Close', 'Schliessen') : t('Back', 'Zurück')}">${s(n ? 'close' : 'arrow-left')}</button><strong>${t('New event', 'Neuer Termin')}</strong><button class="pill on" data-open="calendar">${t('Save', 'Speichern')}</button></div>
  <span class="small">${t('Who', 'Wer')}</span>${chipsOf(['Alex', 'Sam', 'Mia'])}
  <span class="small">${t('What', 'Was')}</span><div class="qtiles">${[...TYPES.slice(0, 5).map(([sym, , name]) => [sym, name]), ['plus', t('New type', 'Neue Terminart')]].map(([sym, name], i) => `<button class="${i === 2 ? 'on' : ''}" aria-pressed="${i === 2}">${s(sym)}<span>${name}</span></button>`).join('')}</div>
  <label class="qfield"><span class="small">${t('Teacher', 'Lehrperson')}</span><input value=""></label>
  <span class="small">${t('When', 'Wann')}</span>${chipsOf([t('Wed 13', 'Mi 13'), t('Thu 14', 'Do 14'), t('Fri 15', 'Fr 15'), t('Another day', 'Anderer Tag')])}
  <div class="qchips"><button class="pill round" aria-label="${t('15 minutes earlier', '15 Minuten früher')}">−</button><span class="qinput">16:00</span><button class="pill round" aria-label="${t('15 minutes later', '15 Minuten später')}">+</button><strong>16:00 – 17:00</strong></div>
  ${chipsOf(['30 min', t('1 h', '1 Std.'), t('2 h', '2 Std.')], 1)}
  <label class="qcheck"><input type="checkbox">${t('All day', 'Ganztägig')}</label>
  <label class="qfield"><span class="small">${t('Repeat', 'Wiederholen')}</span><select><option>${t('Never', 'Nie')}</option><option>${t('Daily', 'Täglich')}</option><option>${t('Weekly', 'Wöchentlich')}</option></select></label>
  <button class="qmore" aria-expanded="false">${t('More', 'Mehr')}${s('chevron-down')}</button>
  <span class="small">${t('Or take over', 'Oder übernehmen')}</span><button class="offer">${ring('F')}<span>${t('Dentist', 'Zahnarzt')}<span class="small">${t('Thu 14, 16:00 – 16:30', 'Do 14, 16:00 – 16:30')}</span></span></button></div>`;
const sheet = (n, body) => (n ? `${cardPage(n)}<div class="backdrop" data-open="calendar" aria-label="${t('Close', 'Schliessen')}"></div><div class="sheet">${body(n)}</div>` : cardPage(n, `<div class="cp-side">${body(n)}</div>`, '2-15'));

/* ----- Today ----- */
const stat = (to, k, title, q, detail) => `<div class="wide status ${k}" data-open="${to}" aria-label="${title}">${mark(k)}<span><strong>${title}${q}</strong>${detail}</span></div>`;
const NEEDS = [
  ['M', 'silverware-fork-knife', t('Lunch', 'Mittagessen'), t('Today, 12:00 – 13:15', 'Heute, 12:00 – 13:15')],
  ['M', 'home', t('Playdate', 'Spielnachmittag'), t('Yesterday, 14:00 – 17:00', 'Gestern, 14:00 – 17:00')],
];
const answerButtons = (n) => {
  const done = t('Took place', 'Hat stattgefunden'), off = t('Skipped', 'Ausgefallen');
  return n ? `<button class="button round-only" data-open="today-answered" aria-label="${off}">${s('close')}</button><button class="button round-only main" data-open="today-answered" aria-label="${done}">${s('check')}</button>`
    : `<button class="button main" data-open="today-answered">${s('check')}<span>${done}</span></button><button class="button" data-open="today-answered">${s('close')}<span>${off}</span></button>`;
};
const needs = (n) => `<section class="box wide"><div class="top"><span class="line"><h2>${t('Needs you', 'Braucht dich')}</h2><span class="count">${NEEDS.length}</span></span><span class="small">${t('Did this happen?', 'Hat das stattgefunden?')}</span></div><div class="needs">${NEEDS.map(([k, sym, name, when]) => `<div class="need"><button class="open" data-open="event">${rings(k)}<span><strong>${s(sym)}${name}</strong><span class="small">${when}</span></span></button><div class="answers">${answerButtons(n)}</div></div>`).join('')}</div></section>`;
const answered = () => box(t('Needs you', 'Braucht dich'), `<div class="row" role="status">${s('check')}<span class="text">${t('All answered', 'Alles beantwortet')}${quip('A plan that came together', 'Ein Plan, der funktioniert')}</span></div>`, 'wide');
// person, on now [symbol, title, line, percent, filled, left], next [time, symbol, title, new]
const TILES = [
  ['A', ['piano', t('Piano', 'Klavier'), t('Since 15:00 · 15 min left', 'Seit 15:00 · noch 15 Min.'), 75, 1, t('15 min left', 'noch 15 Min.')], ['17:30', 'swim', t('Swimming', 'Schwimmen'), 1]],
  ['S', ['bookshelf', t('Library', 'Bibliothek'), t('Since 15:15 · 30 min left', 'Seit 15:15 · noch 30 Min.'), 50, 1, t('30 min left', 'noch 30 Min.')], ['17:30', 'swim', t('Swimming', 'Schwimmen')]],
  ['M', null, ['16:00', 'soccer', t('Football', 'Fussball')]],
  ['F', ['account-group', t('Grandparents visiting', 'Grosseltern zu Besuch'), t('Until Friday', 'Bis Freitag'), null, 0, '', t('until Fri', 'bis Fr')], ['19:00', 'silverware-fork-knife', t('Family dinner', 'Familienessen')]],
];
const nextAt = (x) => t(`Next ${x}`, `Als Nächstes ${x}`);
const newBadge = () => `<span class="badge">${t('New today', 'Heute neu dazugekommen')}</span>`;
const tile = ([k, now, [time, sym, name, isNew]]) => box('', `<div class="top"><h2 class="line">${ring(k, 'big')}${WHO[k][0]}</h2></div>${now ? `<button class="on-now${now[4] ? ' filled' : ''}" data-open="event"><span class="what">${s(now[0])}<strong>${now[1]}</strong></span><span>${now[2]}</span>${now[3] === null ? '' : `<span class="bar"><i style="width:${now[3]}%"></i></span>`}</button>` : `<div class="on-now idle">${s('sofa-outline')}<span>${t('Nothing on right now', 'Gerade nichts los')}</span></div>`}<button class="then" data-open="event"><span class="muted">${nextAt(time)}</span>${s(sym)}<span>${name}</span>${isNew ? newBadge() : ''}</button>${isNew && !plain ? `<span class="small">${t('Nobody expects the Spanish Inquisition', 'Niemand erwartet die spanische Inquisition')}</span>` : ''}`, 'third persontile').replace('class="box ', `style="--c:${WHO[k][1]}" class="box `);
const tileRows = () => box('', TILES.map(([k, now, [time, sym, name, isNew]]) => `<button class="row" data-open="event" style="--c:${WHO[k][1]}">${ring(k, 'big')}<span class="text">${now ? `<strong>${now[1]}</strong>` : `<span class="muted">${t('Nothing on', 'Nichts los')}</span>`}<span class="small">${nextAt(time)} ${name}${isNew ? ` ${newBadge()}` : ''}</span></span>${now && now[5] ? `<span class="left">${now[5]}</span>` : now ? `<span class="small">${now[6]}</span>` : ''}</button>`).join(''), 'wide');
const tomorrow = () => box(t('Tomorrow', 'Morgen'), [
  [t('All day', 'Ganztägig'), 'calendar', t('Paper', 'Papier'), 'W'], ['08:15', 'school', t('School', 'Schule'), 'ASM'], ['13:30', 'school', t('School', 'Schule'), 'AS'],
  ['15:30', 'piano', t('Piano', 'Klavier'), 'S', 'skipped'], ['18:30', 'account-group', t('Choir', 'Chor'), 'F'],
].map(([time, sym, name, who, cls = '']) => `<button class="row day ${cls}" data-open="event"><span class="time muted">${time}</span>${s(sym)}<span class="text">${name}</span>${rings(who)}</button>`).join(''), 'wide', `<span class="small">${t('Thursday, January 14', 'Donnerstag, 14. Januar')}</span>`);
const people = (n) => (n ? tileRows() : TILES.map(tile).join('')) + tomorrow();
const todayBody = (n) => stat('today-answered', 'ok', t('3 more events today', 'Heute noch 3 Termine'), quip('A cunning plan', 'Ein schlauer Plan'), t('Next: Football at 16:00, Mia', 'Als Nächstes: Fussball um 16:00, Mia')) + needs(n) + people(n);
// Two other states, reached by a tap on the status field or an answer.
const answeredBody = (n) => stat('today-free', 'notice', t('Two events at the same time', 'Zwei Termine gleichzeitig'), quip('Time-Turner needed', 'Zeitumkehrer nötig'), t('Mia, 16:30: Football and Flute', 'Mia, 16:30: Fussball und Flöte')) + answered() + people(n);
const freeBody = () => stat('today', 'ok', t('No events today', 'Heute keine Termine'), quip('Hakuna Matata', 'Hakuna Matata'), t('Tomorrow: 5 events', 'Morgen: 5 Termine')) + tomorrow();

/* ----- Setup ----- */
const head = (title, add) => `<div class="top"><h2>${title}</h2><button class="button outlined" data-open="${add[1]}">${s('plus')}<span>${add[0]}</span></button></div>`;
const go = (lead, a, b, to, end = '') => `<button class="row"${to ? ` data-open="${to}"` : ''}>${lead}<span class="text"><strong>${a}</strong><span class="small">${b}</span></span>${end}${more}</button>`;
const typeSummary = (routine, field) => `${routine ? `${t('Daily routine', 'Alltag')} · ` : ''}${field || t('No fields', 'Keine Felder')}`;
const typeList = () => head(t('Event types', 'Terminarten'), [t('Add type', 'Art hinzufügen'), 'type']) + TYPES.map(([sym, c, name, routine, field]) => go(kind(sym, c), name, typeSummary(routine, field), 'type')).join('');
const CAL_ROWS = [
  ['A', 'Alex', t('Person: Alex', 'Person: Alex')], ['S', 'Sam', t('Person: Sam', 'Person: Sam')], ['M', 'Mia', t('Person: Mia', 'Person: Mia')],
  ['F', WHO.F[0], t('Calendar (local_calendar), create, change and delete', 'Kalender (local_calendar), anlegen, ändern und löschen')],
  ['W', t('Paper collection', 'Papiersammlung'), t('Calendar (waste_collection_schedule), read only', 'Kalender (waste_collection_schedule), nur lesen')],
];
const calRow = ([k, name, sub], pale = '') => go(ring(k, 'frame-ring'), name, sub, 'calendar-edit', `<span class="dot" style="background:${WHO[k]?.[1]}"></span>`).replace('class="row"', `class="row cut-row ${pale}"`);
const calList = () => head(t('Calendars and people', 'Kalender und Personen'), [t('Add', 'Hinzufügen'), 'calendar-edit']) + CAL_ROWS.map((r) => calRow(r)).join('')
  + `<h3 class="sub">${t('Not shown', 'Nicht angezeigt')}</h3>${calRow(['W', t('Holidays', 'Feiertage'), t('Google calendar, read only', 'Google-Kalender, nur lesen')], 'pale')}<p class="small sub">${t('A Local Calendar can be imported on the integration page.', 'Ein Local Calendar lässt sich auf der Seite der Integration importieren.')}</p>${btn(t('Open the integration page', 'Seite der Integration öffnen'), 'plain')}`;
const linkRow = (who, name, other) => `<div class="row">${rings(who)}<span class="text"><strong>${name}</strong><span class="small">${t(`Same as "${other[0]}"`, `Gleich wie „${other[1]}“`)}</span></span>${only('link-variant', t('Separate', 'Trennen'))}</div>`;
const links = () => `<div class="box notice question" role="group" aria-label="${t('Same event?', 'Derselbe Termin?')}"><div class="top"><span class="line">${mark('notice', 1)}<h3>${t('Same event?', 'Derselbe Termin?')}</h3></span><span class="small">${t('1 of 2', '1 von 2')}</span></div><p>${t('"Gymnastics" · Sam · Mon, Jan 18, 17:00 – 18:00', '„Turnen“ · Sam · Mo, 18. Jan., 17:00 – 18:00')}</p><p>${t('"Sam sport" · Family · Mon, Jan 18, 17:00 – 18:00', '„Sam Sport“ · Familie · Mo, 18. Jan., 17:00 – 18:00')}</p>${acts(btn(t('Link them', 'Verknüpfen'), 'main'), btn(t('Not the same', 'Nicht derselbe'), 'plain'))}</div>`
  + linkRow('AF', t('Swimming', 'Schwimmen'), ['Swimming Alex', 'Schwimmen Alex']) + linkRow('SF', t('Swimming', 'Schwimmen'), ['Swimming Sam', 'Schwimmen Sam']);
const LINKS = t('Linked with other calendars', 'Mit anderen Kalendern verknüpft');
const ROUTINE = t('Daily routine', 'Alltag');
const routine = () => `<p class="small">${t('These repeat nearly every day. Month and list sum them up in one line, and Needs you does not ask about them.', 'Das wiederholt sich fast jeden Tag. Monat und Liste fassen es in einer Zeile zusammen, und „Braucht dich“ fragt nicht danach.')}</p>${TYPES.map(([sym, c, name, on]) => `<div class="row">${kind(sym, c)}<span class="text">${name}</span><button class="switch" role="switch" aria-checked="${!!on}" aria-label="${name}"></button></div>`).join('')}`;
const inline = (label, control, note = '') => `<div class="inline"><span><strong>${label}</strong>${note ? `<span class="small">${note}</span>` : ''}</span>${control}</div>`;
const pageBox = () => `<div class="fields">${inline(t('Opens with', 'Öffnet mit'), choice([t('Calendar', 'Kalender'), t('Today', 'Heute')]))}${inline(t('Who may change the settings', 'Wer die Einstellungen ändern darf'), choice([t('Only administrators', 'Nur Administratoren'), t('Everyone', 'Alle')]), t('Everyone who may change events', 'Alle, die Termine ändern dürfen'))}${inline(t('Name in the sidebar', 'Name in der Seitenleiste'), `<input class="text-input" placeholder="${t('Calendar', 'Kalender')}" aria-label="${t('Name in the sidebar', 'Name in der Seitenleiste')}">`)}</div>${btn(t('More on the integration page: sidebar, deleting, import', 'Mehr auf der Seite der Integration: Seitenleiste, Löschen, Import'), 'plain wrap')}<div class="humour-line">${humour()}<p class="answer" role="status"><span></span></p></div>`;
const PAGE_NAME = t('Page', 'Seite');
const sections = (n) => (n
  ? box('', [['shape', t('Event types', 'Terminarten'), t('6 event types', '6 Arten'), 'types'], ['calendar-account', t('Calendars and people', 'Kalender und Personen'), t('6 calendars', '6 Kalender'), 'calendars'], ['link-variant', LINKS, t('Same events in several calendars', 'Gleiche Termine in mehreren Kalendern'), 'links'], ['repeat', ROUTINE, t('2 of 6 event types', '2 von 6 Arten'), 'routine'], ['page-layout-header', PAGE_NAME, t('Opens with: Calendar', 'Öffnet mit: Kalender'), 'page']].map(([sym, a, b, to]) => go(round(sym), a, b, `setup-${to}`)).join(''), 'wide')
  : box('', typeList(), 'wide') + box('', calList(), 'third') + box(LINKS, links(), 'third') + box(ROUTINE, routine(), 'third') + box(PAGE_NAME, pageBox(), 'wide'));
const backHead = (title, to = 'setup', end = '') => wayBack(to, title, end);
const section = (title, body) => () => backHead(title) + box('', body(), 'wide');

/* the editors of a type and of a calendar */
// Shown instead of the list where both do not fit beside each other (cunning-plan.css).
const pagedHead = (title, to) => wayBack('setup', title, save(to)).replace('class="way-back wide"', 'class="way-back wide paged"');
const SYMBOLS_SHOWN = [
  ['soccer', t('Football', 'Fussball')], ['swim', t('Swimming', 'Schwimmen')], ['piano', t('Piano', 'Klavier')], ['school', t('School', 'Schule')], ['bookshelf', t('Library', 'Bibliothek')], ['music-note', t('Music', 'Musik')], ['walk', t('Walk', 'Spaziergang')], ['home', t('Home', 'Zuhause')], ['bed', t('Bed', 'Bett')], ['weather-night', t('Night', 'Nacht')], ['silverware-fork-knife', t('Meal', 'Essen')], ['account-group', t('Meeting', 'Besprechung')], ['star', t('Star', 'Stern')], ['laptop', t('Laptop computer', 'Notebook')], ['teddy-bear', t('Toy', 'Spielzeug')], ['flower', t('Flower', 'Blume')], ['washing-machine', t('Laundry', 'Wäsche')], ['account', t('Person', 'Mensch')],
];
const COLORS = ['#c2185b', '#c62828', '#d84315', '#b26a00', '#2e7d32', '#00796b', '#1565c0', '#5e4bb5', '#6d4c41', '#546e7a'];
const picker = (sym, color) => `<input class="search" placeholder="${t('Search symbols, for example ball', 'Symbole suchen, zum Beispiel Ball')}" aria-label="${t('Search symbols, for example ball', 'Symbole suchen, zum Beispiel Ball')}"><div class="symbols" role="radiogroup">${SYMBOLS_SHOWN.map(([x, label]) => `<button role="radio" aria-checked="${x === sym}" aria-label="${label}" style="--c:${color}">${s(x)}</button>`).join('')}</div>`;
const colors = (color) => `<div class="colors" role="radiogroup">${COLORS.map((c) => `<button role="radio" aria-checked="${c === color}" aria-label="${c}"><i style="background:${c}"></i></button>`).join('')}<button role="radio" aria-checked="false" aria-label="${t('Other color', 'Andere Farbe')}"><i class="rainbow"></i></button></div>`;
const toggle = (label, note, on, lead = '') => `<div class="row">${lead}<span class="text"><strong>${label}</strong>${note ? `<span class="small">${note}</span>` : ''}</span><button class="switch" role="switch" aria-checked="${on}" aria-label="${label}"></button></div>`;
const part = (n, title, body) => `<div class="${n ? 'box' : 'part'}">${title ? `<h3>${title}</h3>` : ''}${body}</div>`;
const formActions = (n, back) => `<div class="actions end"><button class="button quiet" data-open="${back}">${t('Cancel', 'Abbrechen')}</button>${n ? '' : `<button class="button main" data-open="${back}">${t('Save', 'Speichern')}</button>`}</div>`;
const save = (to) => `<button class="button main" data-open="${to}">${t('Save', 'Speichern')}</button>`;
const typeForm = (n) => part(n, '', `<label class="field"><span>Name</span><input value="${t('Piano', 'Klavier')}"></label>`)
  + part(n, t('Fields', 'Felder'), `<div class="chips"><button class="chip" aria-pressed="false">${t('Teacher', 'Lehrperson')}</button><button class="chip">${s('plus')}${t('Add field', 'Feld hinzufügen')}</button></div>`)
  + part(n, '', toggle(t('Daily routine', 'Alltag'), t('Summed up in month and list, never asked about in Needs you', 'In Monat und Liste zusammengefasst, nie in „Braucht dich“ nachgefragt'), false))
  + part(n, '', toggle(t('Done when it is over', 'Erledigt, wenn es vorbei ist'), t('Nobody has to confirm it', 'Niemand muss es bestätigen'), false))
  + part(n, '', `<label class="row"><span class="text"><strong>${t('Presence', 'Anwesenheit')}</strong><span class="small">${t('What it says about being at home', 'Was der Termin über das Zuhausesein sagt')}</span></span><select class="pill-select"><option>${t('Away', 'Unterwegs')}</option><option>${t('Says nothing', 'Sagt nichts')}</option><option>${t('At home', 'Zuhause')}</option></select></label>`)
  + part(n, t('Allowed in', 'Erlaubt in'), ['A', 'S', 'M'].map((k) => toggle(WHO[k][0], '', k !== 'M', ring(k, 'frame-ring'))).join(''));
const typeEditor = (n) => {
  const title = t('Edit Piano', 'Klavier bearbeiten');
  if (n) return backHead(title, 'setup-types', save('setup-types')) + `<div class="wide editor">${part(n, '', `<div class="line">${kind('piano', '#c2185b')}<h3>${t('Symbol and color', 'Symbol und Farbe')}</h3></div>${picker('piano', '#c2185b')}${colors('#c2185b')}`)}${typeForm(n)}${formActions(n, 'setup-types')}</div>`;
  return pagedHead(title, 'setup') + `<section class="box wide layout"><div class="list-side">${typeList()}</div><div class="editor two"><div><div class="line">${kind('piano', '#c2185b')}<h3>${title}</h3></div><span class="small">${t('Symbol', 'Symbol')}</span>${picker('piano', '#c2185b')}<span class="small">${t('Color', 'Farbe')}</span>${colors('#c2185b')}</div><div>${typeForm(n)}${formActions(n, 'setup')}</div></div></section>` + box('', calList(), 'third') + box(LINKS, links(), 'third') + box(ROUTINE, routine(), 'third') + box(PAGE_NAME, pageBox(), 'wide');
};
const calForm = (n) => part(n, '', toggle(t('Show on the page', 'Auf der Seite zeigen'), '', true) + acts(btn(t('Move up', 'Nach oben'), '', 'chevron-up'), btn(t('Move down', 'Nach unten'), '', 'chevron-down')))
  + part(n, '', '<label class="field"><span>Name</span><input value="Alex"></label>')
  + part(n, '', `<label class="field"><span>Person</span><select><option>Alex</option><option>${t('No person', 'Keine Person')}</option></select></label>`)
  + part(n, t('Event types', 'Terminarten'), `${choice([t('All', 'Alle'), t('Only certain ones', 'Nur bestimmte')], 1)}<div class="chips types-chips">${TYPES.map(([, , name], i) => `<button class="chip" aria-pressed="${i < 5}">${name}</button>`).join('')}</div><label class="field"><span>${t('Type for events from Home Assistant’s own dialog', 'Art für Termine aus dem Dialog von Home Assistant')}</span><select><option>${t('None', 'Keine')}</option><option>${t('School', 'Schule')}</option></select></label>`);
const calLooks = () => `<span class="small">${t('Symbol', 'Symbol')}</span><p class="small">${t('Only used without a person', 'Nur ohne Person verwendet')}</p>${picker('account', '#c2185b')}<span class="small">${t('Color', 'Farbe')}</span>${colors('#c2185b')}${btn(t('No color', 'Keine Farbe'))}`;
const calEditor = (n) => {
  const title = t('Edit Alex', 'Alex bearbeiten');
  if (n) return backHead(title, 'setup-calendars', save('setup-calendars')) + `<div class="wide editor">${part(n, '', calLooks())}${calForm(n)}${formActions(n, 'setup-calendars')}</div>`;
  return pagedHead(title, 'setup') + box('', typeList(), 'wide') + `<section class="box wide layout"><div class="list-side">${calList()}</div><div class="editor two"><div><h3>${title}</h3>${calLooks()}</div><div>${calForm(n)}${formActions(n, 'setup')}</div></div></section>` + box(LINKS, links(), 'third') + box(ROUTINE, routine(), 'third') + box(PAGE_NAME, pageBox(), 'wide');
};

extension('cunning-plan', {
  name: 'Cunning Plan', icon: 'hass-cunning-plan', side: 'cunning-plan', sideName: t('Calendar', 'Kalender'), action: t('New event', 'Neuer Termin'), tabs: [
    { id: 'calendar', sym: 'calendar-month', name: t('Calendar', 'Kalender'), body: (n) => cardPage(n) },
    { id: 'today', sym: 'calendar-check', name: t('Today', 'Heute'), count: NEEDS.length, body: todayBody },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: sections },
    { id: 'event', of: 'calendar', body: (n) => sheet(n, details) },
    { id: 'new', of: 'calendar', body: (n) => sheet(n, quick) },
    { id: 'list', of: 'calendar', body: listPage },
    { id: 'today-answered', of: 'today', body: answeredBody },
    { id: 'today-free', of: 'today', body: freeBody },
    { id: 'setup-types', of: 'setup', body: section(t('Event types', 'Terminarten'), typeList) },
    { id: 'setup-calendars', of: 'setup', body: section(t('Calendars and people', 'Kalender und Personen'), calList) },
    { id: 'setup-links', of: 'setup', body: section(LINKS, links) },
    { id: 'setup-routine', of: 'setup', body: section(ROUTINE, routine) },
    { id: 'setup-page', of: 'setup', body: section(PAGE_NAME, pageBox) },
    { id: 'type', of: 'setup', body: typeEditor },
    { id: 'calendar-edit', of: 'setup', body: calEditor },
  ],
  on: {
    // "New event" in the head or floating opens the quick form on Calendar.
    click(e) {
      if (!e.target.closest('.frame > .action')) return false;
      tab = 'new';
      return true;
    },
  },
});
}
