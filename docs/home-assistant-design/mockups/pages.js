// Sample content of the pages. All names, times and values are invented.
const Q = new URLSearchParams(location.search);
let lang = Q.get('lang') || 'en';
const t = (en, de) => (lang === 'de' ? de : en);
const s = (n) => `<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true">${SIDEBAR[n] || `<path d="${SYMBOLS[n]}"/>`}</svg>`;
const icon = (n) => `<img src="../../icons/${n}.svg" alt="">`;
const MARK = { ok: 'check', notice: 'exclamation-thick', problem: 'close', unknown: 'help' };
const mark = (k, little) => `<span class="mark ${k}${little ? ' little' : ''}">${s(MARK[k])}</span>`;
const status = (k, a, b) => `<div class="status wide ${k}" role="status">${mark(k)}<span><strong>${a}</strong>${b}</span></div>`;
const box = (title, body, cls = '', right = '') => `<section class="box ${cls}">${title ? `<div class="top"><h2>${title}</h2>${right}</div>` : ''}${body}</section>`;
const row = (lead, a, b = '', end = '') => `<div class="row">${lead}<span class="text">${a}${b ? `<span class="small">${b}</span>` : ''}</span>${end}</div>`;
const val = (v) => `<span class="value">${v}</span>`;
const btn = (text, cls = '', sym = '') => `<button class="button ${cls}">${sym ? s(sym) : ''}<span>${text}</span></button>`;
const only = (sym, label, cls = '') => `<button class="button round-only ${cls}" aria-label="${label}">${s(sym)}</button>`;
const acts = (...b) => `<div class="actions">${b.join('')}</div>`;
const sw = (on) => `<button class="switch" role="switch" aria-checked="${on}" aria-label="${t('On or off', 'Ein oder aus')}"></button>`;
const slide = (v, label) => `<input type="range" min="0" max="100" value="${v}" style="--filled:${v}%" aria-label="${label}">`;
const answer = (text, bad) => `<p class="answer ${bad ? 'problem' : ''}" role="status">${bad ? mark('problem', 1) : s('check')}<span>${text}</span></p>`;
const choice = (items, on = 0) => `<div class="choice" role="radiogroup">${items.map((x, i) => `<button role="radio" aria-checked="${i === on}">${x}</button>`).join('')}</div>`;
const chips = (items, on = []) => `<div class="chips">${items.map((x, i) => `<button class="chip" aria-pressed="${on.includes(i)}">${x}</button>`).join('')}</div>`;
const bar = (a, b = 0, c = '') => `<div class="bar"${c ? ` style="--bar:${c}"` : ''}><i style="width:${a}%"></i><i class="expected" style="width:${b}%"></i></div>`;
const PEOPLE = { A: ['Alex', '#c2185b'], S: ['Sam', '#00796b'], M: ['Mia', '#5e4bb5'], F: [t('Family', 'Familie'), '#546e7a'] };
const person = (k) => `<span class="person" style="--person:${PEOPLE[k][1]}">${k === 'F' ? s('home') : k}</span>`;
const round = (n) => `<span class="round">${s(n)}</span>`;
const more = s('chevron-right');
const legend = (...x) => `<div class="legend">${x.map(([c, text, cls = '', st = '']) => `<span><i class="${cls}" style="--k:${c};${st}"></i>${text}</span>`).join('')}</div>`;
const EXPECTED = 'opacity:.35';

/* ----- Bright Side ----- */
const DAY = [2, 8, 18, 31, 48, 63, 76, 88, 92, 84, 70, 52, 34, 17, 6];
const sunChart = (until, line = true) => `<div class="chart">${DAY.map((v, i) => `<i class="${i > until ? 'expected' : ''}" style="height:${i > until ? v : Math.max(2, v - [0, 2, -4, 6, 3, -3, 8, 2, 5][i % 9])}%"></i>`).join('')}${line ? `<svg viewBox="0 0 150 100" preserveAspectRatio="none"><polyline points="${DAY.map((v, i) => `${i * 10 + 5},${100 - v}`).join(' ')}" fill="none" stroke="var(--accent-text)" stroke-width="2" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/></svg>` : ''}${until < 14 && until > 0 ? `<span class="nowline" style="left:${((until + 1) / 15) * 100}%"></span>` : ''}</div><div class="axis"><span>06:00</span><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div>`;
const roof = () => `<div class="roof"><span class="dir" style="left:50%;top:5px">N</span><span class="dir" style="right:7px;top:46%">${t('E', 'O')}</span><span class="dir" style="left:7px;top:46%">W</span><div class="panels">${[204, 207, 208, 198, 205, 201, 205, 211, 190, 218, 209, 215, 94, 217, 197].map((v, i) => `<div class="panel${v === 94 ? ' look' : ''}">${v}<i style="width:${v / 2.4}%"></i></div>`).join('')}</div><span class="sunball"></span></div>`;
const brightSide = {
  name: 'Bright Side', icon: 'hass-bright-side', side: 'bright-side', tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 1, body: () => status('notice', t('18 of 19 panels run well', '18 von 19 Panels laufen gut'), t('One panel needs a look', 'Ein Panel braucht einen Blick'))
      + box(t('Needs you', 'Braucht dich'), row(mark('notice', 1), t('South roof 3.4 delivers too little', 'Süddach 3.4 liefert zu wenig'), t('94 W, the best panel beside it 217 W', '94 W, das beste Panel daneben 217 W')) + acts(btn(t('Show panel', 'Panel zeigen'), 'main'), btn(t('This shade is normal', 'Schatten ist normal'))))
      + box(t('Yield today', 'Ertrag heute'), `<div class="row"><span class="text"><span class="number">14.1</span> kWh<span class="small">${t('delivered', 'geliefert')}</span></span><span style="text-align:right"><strong>${t('about', 'etwa')} 9.6 kWh</strong><span class="small">${t('still to come', 'kommen noch')}</span></span></div>${bar(59, 41, 'var(--warm)')}`)
      + box(t('Panels now', 'Panels jetzt'), roof())
      + box(t('The day', 'Tagesverlauf'), sunChart(8) + legend(['var(--warm)', t('measured', 'gemessen')], ['var(--warm)', t('expected', 'erwartet'), '', EXPECTED], ['var(--accent-text)', t('forecast this morning', 'Prognose am Morgen'), 'line dashed'])) },
    { id: 'panels', sym: 'view-grid', name: 'Panels', body: () => `<div class="wide">${choice([t('Today', 'Heute'), t('Yesterday', 'Gestern'), t('7 days', '7 Tage'), t('30 days', '30 Tage')])}</div>` + [[t('South roof', 'Süddach'), [98, 96, 94, 43, 91]], [t('West roof', 'Westdach'), [88, 84, 90, 86, 79]]].map(([n, v], k) => box(n, v.map((x, i) => row('', `${n} ${k + 3}.${i + 1}`, '', `<span style="width:38%">${bar(x, 0, 'var(--warm)')}</span>${val((x / 100).toFixed(2) + ' kWh')}${x < 50 ? mark('notice', 1) : ''}`)).join(''))).join('') },
    { id: 'forecast', sym: 'chart-line', name: t('Forecast', 'Prognose'), body: () => box(t('Today', 'Heute'), sunChart(8), '', val(t('about', 'etwa') + ' 23.7 kWh')) + box(t('Tomorrow', 'Morgen'), sunChart(-1, false), '', val(t('about', 'etwa') + ' 20.4 kWh'))
      + box(t('How good was the forecast?', 'Wie gut war die Prognose?'), row('', t('Yesterday', 'Gestern'), t('expected 21.0, delivered 19.8 kWh', 'erwartet 21.0, geliefert 19.8 kWh'), val('94 %')) + row('', t('Last 7 days', 'Letzte 7 Tage'), '', val('91 %')) + row('', t('Last 30 days', 'Letzte 30 Tage'), '', val('88 %')), 'wide') },
    { id: 'shade', sym: 'box-shadow', name: t('Shade', 'Schatten'), body: () => `<div class="empty wide">${icon('hass-bright-side')}<h2>${t('No shade learned yet', 'Noch kein Schatten gelernt')}</h2><p>${t('That takes about five sunny days.', 'Das braucht etwa fünf sonnige Tage.')}</p>${btn(t('Show panels', 'Panels zeigen'), 'main')}</div>` },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => setup([['view-grid', t('Arrange panels', 'Panels anordnen'), t('19 panels on 3 surfaces', '19 Panels auf 3 Flächen')], ['weather-partly-cloudy', t('Forecast', 'Prognose'), t('Weather and position', 'Wetter und Standort')], ['box-shadow', t('Shade', 'Schatten'), t('Learns by itself', 'Lernt selbst')]]) },
  ],
};

/* ----- the last tab is built the same everywhere ----- */
const setup = (rows) => box(t('Areas', 'Bereiche'), rows.map(([n, a, b]) => row(round(n), a, b, more)).join(''))
  + box(t('This page', 'Diese Seite'), row('', t('Show in the sidebar', 'In der Seitenleiste zeigen'), '', sw(true)) + row('', t('Who may change something?', 'Wer darf etwas ändern?'), '', choice([t('Admins', 'Admins'), t('Everybody', 'Alle')])) + answer(t('Saved', 'Gespeichert')));

/* ----- Cunning Plan ----- */
const EVENTS = [
  [0, 8.2, 11.75, 'ASM', t('School', 'Schule'), 'school', 'done'], [1, 8.2, 11.75, 'ASM', t('School', 'Schule'), 'school', 'done'], [2, 8.2, 11.75, 'ASM', t('School', 'Schule'), 'school', 'done'], [3, 8.2, 11.75, 'ASM', t('School', 'Schule'), 'school'], [4, 8.2, 11.75, 'AS', t('School', 'Schule'), 'school'],
  [0, 13.5, 15, 'AS', t('School', 'Schule'), 'school', 'done'], [1, 14, 17, 'M', t('Playdate', 'Spielen'), 'home', 'done'], [2, 12, 13.25, 'M', t('Lunch', 'Mittag'), 'silverware-fork-knife', 'done'], [2, 13.5, 15.3, 'A', t('Piano', 'Klavier'), 'piano', 'done'], [2, 16, 17.25, 'M', t('Football', 'Fussball'), 'soccer'], [2, 17.6, 18.8, 'AS', t('Swimming', 'Schwimmen'), 'swim'],
  [3, 15.5, 16.5, 'S', t('Piano', 'Klavier'), 'piano', 'off'], [3, 18, 19.6, 'F', t('Choir', 'Chor'), 'account-group'], [4, 13.75, 15, 'S', t('Judo', 'Judo'), 'account'], [4, 17.5, 19.2, 'A', t('Cinema', 'Kino'), 'star-four-points'], [5, 10.5, 12.5, 'FM', t('Hike', 'Wandern'), 'walk'], [6, 12, 14, 'F', t('Brunch', 'Brunch'), 'silverware-fork-knife'],
];
const paint = (ks) => ks.length === 1 ? `linear-gradient(${PEOPLE[ks][1]} 0 0)` : `linear-gradient(115deg, ${[...ks].map((k, i) => `${PEOPLE[k][1]} ${(i / ks.length) * 100}% ${((i + 1) / ks.length) * 100}%`).join(', ')})`;
const week = (from, days, h) => `<div class="week" style="--days:${days};--lane:${h}px"><span></span>${Array.from({ length: days }, (_, i) => i + from).map((d) => `<span class="dayname${d === 2 ? ' today' : ''}">${t('Mon Tue Wed Thu Fri Sat Sun', 'Mo Di Mi Do Fr Sa So').split(' ')[d]}<b>${11 + d}</b></span>`).join('')}<div class="lane hours">${[8, 10, 12, 14, 16, 18].map((x) => `<span style="top:${((x - 7) / 14) * 100}%">${x}:00</span>`).join('')}</div>${Array.from({ length: days }, (_, i) => i + from).map((d) => `<div class="lane">${EVENTS.filter((e) => e[0] === d).map(([, a, b, p, name, , st]) => `<div class="event ${st === 'done' ? '' : st || ''} ${st === 'done' ? '' : 'planned'}" style="--p:${paint(p)};top:${((a - 7) / 14) * 100}%;height:calc(${((b - a) / 14) * 100}% - 2px)"><b>${name}</b>${b - a > 1.4 ? `${Math.floor(a)}:${String(Math.round((a % 1) * 60 / 15) * 15).padStart(2, '0')}` : ''}</div>`).join('')}${d === 2 ? '<span class="nowline" style="top:56%;left:0;right:0;width:auto;height:2px;bottom:auto"></span>' : ''}</div>`).join('')}</div>`;
const nowTile = (k, sym, a, b, pct, next) => box('', `<div class="top"><h2 class="line">${person(k)}${PEOPLE[k][0]}</h2></div><div class="status" style="padding:12px;border-radius:8px;${pct ? `background:${PEOPLE[k][1]};color:#fff` : ''}"><span style="flex:1"><span class="line" style="font-weight:600">${s(sym)}${a}</span>${b}${pct ? `<div class="bar" style="--bar:#fff;background:rgba(255,255,255,.3);margin-top:8px"><i style="width:${pct}%"></i></div>` : ''}</span></div><p class="note small" style="margin-top:8px">${next}</p>`, 'third');
const cunningPlan = {
  name: 'Cunning Plan', icon: 'hass-cunning-plan', side: 'cunning-plan', action: t('New event', 'Neuer Termin'), tabs: [
    { id: 'calendar', sym: 'calendar-month', name: t('Calendar', 'Kalender'), body: (n) => `<section class="box wide"><div class="top" style="flex-wrap:wrap;margin-bottom:12px"><h2>${n ? t('January', 'Januar') : t('11 to 17 January', '11. bis 17. Januar')}</h2>${n ? '' : only('chevron-left', t('Back', 'Zurück')) + btn(t('Today', 'Heute')) + only('chevron-right', t('Next', 'Weiter'))}${choice(n ? ['1', '3', '7', t('Month', 'Monat')] : [t('Day', 'Tag'), t('Week', 'Woche'), t('Month', 'Monat'), t('List', 'Liste')], 1)}</div>${n ? week(2, 3, 520) : week(0, 7, 490)}<div style="margin-top:12px">${legend(['#00796b', t('has happened', 'hat stattgefunden')], ['#00796b', t('planned', 'geplant'), '', 'background:none;border:2px solid var(--k)'], ['var(--now)', t('now', 'jetzt'), 'line'])}</div></section>` },
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 2, body: () => status('ok', t('Three events to come', 'Noch drei Termine'), t('Next: football at 16:00, Mia', 'Als Nächstes: Fussball um 16:00, Mia'))
      + box(t('Needs you', 'Braucht dich'), [['M', t('Did lunch take place?', 'Hat das Mittagessen stattgefunden?'), t('Mia, today 12:00 to 13:15', 'Mia, heute 12:00 bis 13:15')], ['S', t('Did judo take place?', 'Hat Judo stattgefunden?'), t('Sam, yesterday 17:00 to 18:15', 'Sam, gestern 17:00 bis 18:15')]].map(([k, a, b]) => `${row(person(k), a, b)}<div class="actions" style="margin:0 0 12px 44px">${btn(t('Yes', 'Ja'), '', 'check')}${btn(t('No', 'Nein'))}${btn(t('Other time', 'Andere Zeit'), '', 'pencil')}</div>`).join(''), 'wide')
      + nowTile('A', 'piano', t('Piano', 'Klavier'), t('15 min left', 'noch 15 min'), 75, t('Next: swimming, 17:30', 'Danach: Schwimmen, 17:30')) + nowTile('S', 'bookshelf', t('Library', 'Bibliothek'), t('30 min left', 'noch 30 min'), 60, t('Next: swimming, 17:30', 'Danach: Schwimmen, 17:30')) + nowTile('M', 'sofa', t('Nothing on', 'Nichts los'), t('until 16:00', 'bis 16:00'), 0, t('Next: football, 16:00', 'Danach: Fussball, 16:00')) },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => setup([['palette', t('Kinds of events', 'Terminarten'), t('7 kinds with symbol and colour', '7 Arten mit Symbol und Farbe')], ['account-group', t('Calendars and people', 'Kalender und Personen'), t('5 calendars, 3 people', '5 Kalender, 3 Personen')], ['link-variant', t('Linked calendars', 'Verknüpfte Kalender'), t('3 linked', '3 verknüpft')]]) },
  ],
};

/* ----- Silly Walks ----- */
// State of a room: word, class of the card, symbol and kind of the mark on it.
const STATE = {
  in: [t('Occupied', 'Belegt'), 'in', 'account', 'ok'], sleep: [t('Asleep', 'Schläft'), 'in', 'weather-night', 'ok'], empty: [t('Empty', 'Leer'), ''],
  silent: [t('Unknown', 'Unbekannt'), 'unknown-area', 'exclamation-thick', 'notice'], unknown: [t('Unknown', 'Unbekannt'), 'unknown-area'], none: [t('No sensor', 'Kein Sensor'), 'unknown-area'],
};
const since = (x) => (x ? `${t('since', 'seit')}&nbsp;${x}` : '');
const roomSymbol = (sym, st) => `<span class="round">${s(sym)}${STATE[st][2] ? `<span class="mark little ${STATE[st][3]}">${s(STATE[st][2])}</span>` : ''}</span>`;
const room = (sym, name, st, time = '', id = '') => `<button class="room ${STATE[st][1]}"${id ? ` data-open="${id}"` : ''}>${roomSymbol(sym, st)}<strong>${name}</strong><span class="small">${STATE[st][0]} ${since(time)}</span></button>`;
// Floors by their height, outside last. In a floor: presence sensor, motion sensor, only buttons and doors, nothing.
const FLOORS = [
  [t('Upper floor', 'Obergeschoss'), 'home-floor-1', [['bed', t('Bedroom', 'Schlafzimmer'), 'empty', '09:40', 1], ['teddy-bear', t('Child', 'Kinderzimmer'), 'sleep', '13:10', 2], ['bathtub', t('Bath', 'Bad'), 'empty', '13:05', 2], ['stairs', t('Landing', 'Treppe'), 'empty', '13:12', 2]]],
  [t('Ground floor', 'Erdgeschoss'), 'home-floor-0', [['sofa', t('Living room', 'Wohnzimmer'), 'in', '14:05', 1], ['desk', t('Office', 'Büro'), 'silent', '15:40', 1], ['countertop', t('Kitchen', 'Küche'), 'empty', '14:20', 2], ['door', t('Entrance', 'Eingang'), 'empty', '12:30', 2], ['table-furniture', t('Dining room', 'Esszimmer'), 'unknown', '', 3]]],
  [t('Cellar', 'Keller'), 'home-floor-negative-1', [['washing-machine', t('Laundry', 'Waschküche'), 'empty', '10:15', 2], ['hammer-screwdriver', t('Hobby room', 'Bastelraum'), 'unknown', '', 3], ['heating-coil', t('Heating', 'Heizung'), 'none', '', 4]]],
  [t('Outside', 'Draussen'), 'tree-outline', [['flower', t('Garden', 'Garten'), 'empty', '11:50', 2], ['table-furniture', t('Terrace', 'Terrasse'), 'none', '', 4]]],
];
const ROOMS = Object.fromEntries(FLOORS.flatMap(([, , rooms], f) => rooms.map((r, i) => [`room-${f}-${i}`, r])));
const occupied = (rooms) => { const n = rooms.filter((r) => STATE[r[2]][1] === 'in').length; return n ? `${n} ${t('occupied', 'belegt')}` : t('nobody seen', 'niemand gesehen'); };
const floors = () => FLOORS.map(([name, sym, rooms], f) => `<section class="wide"><div class="top"><h2 class="line">${s(sym)}${name}</h2><span class="small">${occupied(rooms)}</span></div><div class="rooms">${rooms.map(([sy, n, st, time], i) => room(sy, n, st, time, `room-${f}-${i}`)).join('')}</div></section>`).join('');
const housemate = (lead, name, st) => `<div class="box">${row(lead, name, st)}</div>`;
// What tells about a room, by how good it is, and its last 24 hours.
const SIGNS = { 1: ['radar', t('Presence sensor', 'Präsenzsensor')], 2: ['motion-sensor', t('Motion sensor', 'Bewegungsmelder')], 3: ['gesture-tap', t('Button pressed', 'Taste gedrückt')] };
const roomPage = (id) => {
  const [sym, name, st, time, rank] = ROOMS[id] || ROOMS['room-0-1'], word = STATE[st], known = rank < 3;
  const why = { in: t('The presence sensor sees somebody', 'Der Präsenzsensor sieht jemanden'), sleep: t('Sam is asleep', 'Sam schläft'), empty: t('The sensor sees nobody', 'Der Melder sieht niemanden'), silent: t('The presence sensor is silent', 'Der Präsenzsensor ist still'), unknown: t('No sensor here would notice that the room is empty', 'Hier merkt kein Melder, wenn niemand mehr da ist'), none: t('Nothing here tells whether somebody is in', 'Nichts meldet hier, ob jemand da ist') }[st];
  const now = { in: t('sees somebody', 'sieht jemanden'), silent: t('silent', 'still'), unknown: t('3 h ago', 'vor 3 h') }[st] || t('quiet', 'ruhig');
  const day = st === 'sleep' ? [[14, 0], [8, 1], [46, 3], [5, 1], [15, 0], [12, 3]] : known ? [[22, 1], [34, 0], [9, 1], [18, 0], st === 'silent' ? [17, 2] : [17, word[1] ? 1 : 0]] : [[30, 2], [8, rank > 3 ? 2 : 1], [62, 2]];
  return `<div class="line wide" style="gap:4px">${`<button class="button round-only" style="background:none;margin-left:-12px" data-open="today" aria-label="${t('Back', 'Zurück')}">${s('arrow-left')}</button>`}<h2>${name}</h2></div>`
    + `<div class="status wide ${word[1] === 'in' ? 'ok' : st === 'silent' ? 'notice' : ''}" role="status">${roomSymbol(sym, st)}<span><strong>${word[0]} ${since(time)}</strong>${why}</span></div>`
    + box(t('Last 24 hours', 'Letzte 24 Stunden'), `<div class="bar" style="height:16px">${day.map(([w, k]) => `<i class="${['away', 'present', 'unknown-area', 'asleep'][k]}" style="width:${w}%"></i>`).join('')}</div><div class="axis"><span>16:00</span><span>22:00</span><span>04:00</span><span>10:00</span><span>${t('now', 'jetzt')}</span></div>${legend(['var(--present)', t('occupied', 'belegt')], ...(st === 'sleep' ? [['var(--asleep)', t('asleep', 'schläft')]] : []), ['var(--soft-strong)', t('empty', 'leer')], ...(day.some(([, k]) => k === 2) ? [['none', t('unknown', 'unbekannt'), 'unknown-area', 'border:1px solid var(--secondary-text-color)']] : []))}`)
    + box(t('What counts now', 'Was gerade zählt'), (SIGNS[rank] ? row(s(SIGNS[rank][0]), SIGNS[rank][1], '', val(now)) + row(s('door'), t('Door', 'Türe'), '', val(t('closed', 'zu'))) : row(mark('unknown', 1), t('No sensor in this room', 'Kein Sensor in diesem Raum'))) + acts(btn(t('Set up', 'Einrichten'))));
};
const plan = () => `<div class="plan"><div class="in" style="inset:0 42% 0 0">${t('Living room', 'Wohnzimmer')}</div><div style="inset:0 0 56% 58%">${t('Kitchen', 'Küche')}</div><div class="unknown-area" style="inset:44% 0 0 58%">${t('Office', 'Büro')}</div><div class="spot in" style="left:5%;top:16%;width:26%;height:26%">Sofa</div><div class="spot" style="left:5%;bottom:7%;width:22%;height:20%">${t('Table', 'Tisch')}</div><div class="spot" style="right:5%;bottom:10%;width:20%;height:30%">${t('Desk', 'Pult')}</div><span class="dot" style="left:22%;top:32%"></span><span class="dot" style="left:42%;top:64%"></span><span class="dot lost" style="left:87%;top:78%"></span><span class="sensor" style="left:1.5%;top:55%"></span><span class="sensor" style="left:97%;top:47%"></span></div>`;
const sillyWalks = {
  name: 'Silly Walks', icon: 'hass-silly-walks', side: 'silly-walks', tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 1, body: () => status('notice', t('Three people are at home', 'Drei Personen sind zu Hause'), t('One sensor does not answer', 'Ein Sensor meldet sich nicht'))
      + box(t('Needs you', 'Braucht dich'), row(mark('notice', 1), t('Office sensor is silent', 'Sensor Büro ist still'), t('Ground floor, for 12 minutes', 'Erdgeschoss, seit 12 Minuten'), btn(t('Look at it', 'Ansehen'), 'main')), 'wide')
      + `<section class="wide people" aria-label="${t('People', 'Personen')}">${housemate(person('A'), 'Alex', t('At home', 'Zu Hause'))}${housemate(person('S'), 'Sam', t('Asleep', 'Schläft'))}${housemate(person('M'), 'Mia', t('At home', 'Zu Hause'))}${housemate(round('account-multiple'), t('Visitors', 'Besuch'), t('Nobody', 'Niemand'))}</section>`
      + floors() },
    { id: 'plan', sym: 'floor-plan', name: 'Plan', body: () => box('', `<div class="line" style="margin-bottom:12px;justify-content:space-between">${choice([t('Upper', 'OG'), t('Ground', 'EG'), t('Cellar', 'Keller')], 1)}${choice([t('Live', 'Live'), t('Heat map', 'Wärmebild'), t('Coverage', 'Abdeckung')])}</div>${plan()}<div style="margin-top:12px">${legend(['var(--accent)', t('somebody a sensor sees', 'jemand, den ein Sensor sieht'), '', 'border-radius:50%;width:12px;height:12px'], ['var(--accent-text)', t('not seen, but still there', 'nicht gesehen, aber noch da'), '', 'background:none;border:2px dashed var(--k);border-radius:50%;width:14px;height:14px'], ['rgba(132,209,253,.6)', t('occupied', 'belegt')], ['var(--secondary-text-color)', t('sensor', 'Sensor'), '', 'border-radius:50%;width:10px'])}</div>`, 'wide') },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => setup([['floor-plan', t('Rooms and places', 'Räume und Orte'), t('14 rooms, 3 places', '14 Räume, 3 Orte')], ['crosshairs-gps', t('Sensors', 'Sensoren'), t('9 sensors', '9 Sensoren')]]) },
    { id: 'room', of: 'today', body: (n, id) => roomPage(id) },
  ],
};

/* ----- Dead Parrot ----- */
const signal = (n) => `<span class="signal" aria-label="${n} / 4">${[5, 8, 12, 16].map((h, i) => `<i class="${i < n ? 'on' : ''}" style="height:${h}px"></i>`).join('')}</span>`;
const squares = (x) => `<div class="squares">${[...x].map((c) => `<i class="${c}"></i>`).join('')}</div>`;
const tile = (n, sub, x, cls = '') => `<div class="tile ${cls}"><strong>${n}</strong><span class="small">${sub}</span>${squares(x)}</div>`;
const fine = t('all in order', 'alles in Ordnung');
const deadParrot = {
  name: 'Dead Parrot', icon: 'hass-dead-parrot', side: 'dead-parrot-problem', tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 3, body: () => status('problem', t('One device is gone', 'Ein Gerät ist weg'), t('Two more are getting weaker', 'Zwei weitere werden schwächer'))
      + box(t('Needs you', 'Braucht dich'), row(mark('problem', 1), t('Doorbell does not answer', 'Türklingel antwortet nicht'), t('Entrance, since 10:57', 'Eingang, seit 10:57'), btn(t('Look at it', 'Ansehen'), 'main')) + row(mark('notice', 1), t('Battery of the window sensor is low', 'Batterie des Fenstersensors ist schwach'), t('Kitchen, 8 %', 'Küche, 8 %'), btn(t('Look at it', 'Ansehen'))) + row(mark('notice', 1), t('Heating valve has a weak signal', 'Heizventil hat schwachen Empfang'), t('Living room, since this morning', 'Wohnzimmer, seit heute Morgen'), btn(t('Look at it', 'Ansehen'))), 'two-thirds')
      + box(t('All devices', 'Alle Geräte'), row(mark('problem', 1), t('Gone', 'Weg'), '', val(1)) + row(mark('notice', 1), t('Weaker', 'Schwächer'), '', val(2)) + row(mark('ok', 1), t('In order', 'In Ordnung'), '', val(84)) + row(mark('unknown', 1), t('Not checked', 'Nicht geprüft'), '', val(3)), 'third')
      + box(t('Last 24 hours', 'Letzte 24 Stunden'), [[t('Doorbell', 'Türklingel'), [0, 86, 14]], [t('Heating bridge', 'Heizungs-Bridge'), [0, 30, 4, 66]]].map(([n, p]) => row('', n, '', `<span style="flex:2" class="bar">${p.map((w, i) => `<i style="width:${w}%;background:var(--${i % 2 ? 'ok' : 'problem'})"></i>`).join('')}</span>`)).join('') + `<div class="axis" style="margin-left:34%"><span>14:00</span><span>20:00</span><span>02:00</span><span>08:00</span><span>${t('now', 'jetzt')}</span></div>` + legend(['var(--ok)', t('answers', 'antwortet')], ['var(--problem)', t('gone', 'weg')]), 'wide') },
    { id: 'house', sym: 'home-floor-1', name: t('House', 'Haus'), body: () => [[t('Ground floor', 'Erdgeschoss'), tile(t('Entrance', 'Eingang'), t('1 gone', '1 weg'), ' e '.trim() + '---', 'problem') + tile(t('Kitchen', 'Küche'), t('1 weaker', '1 schwächer'), 'w------', 'notice') + tile(t('Living room', 'Wohnzimmer'), t('1 weaker', '1 schwächer'), 'w---------', 'notice') + tile(t('Office', 'Büro'), fine, '--------')], [t('Upper floor', 'Obergeschoss'), tile(t('Bedroom', 'Schlafzimmer'), fine, '------') + tile(t('Bath', 'Bad'), fine, '----') + tile(t('Child', 'Kinderzimmer'), fine, '-------')], [t('Cellar', 'Keller'), tile(t('Heating', 'Heizung'), t('3 not checked', '3 nicht geprüft'), '-----uuu') + tile(t('Laundry', 'Waschküche'), fine, '---')]].map(([n, x]) => box(n, `<div class="tiles">${x}</div>`, 'wide')).join('') },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => setup([['bell', t('Messages', 'Meldungen'), t('Only when a device is gone', 'Nur wenn ein Gerät weg ist')], ['account-group', t('Groups', 'Gruppen'), t('4 groups', '4 Gruppen')], ['eye', t('Muted devices', 'Stumme Geräte'), t('3 devices', '3 Geräte')]]) },
  ],
};

/* ----- Lares ----- */
const kid = (k, n, left, pct, locked) => box('', `<div class="top"><h2 class="line">${person(k)}${PEOPLE[k][0]}</h2>${locked ? `<span class="small line" style="gap:4px">${s('lock')}${t('locked', 'gesperrt')}</span>` : ''}</div><div class="line" style="align-items:end;justify-content:space-between"><span><span class="number">${n}</span> Nuces</span><span class="line" style="gap:8px">${only('minus', t('One less', 'Eine weniger'))}${only('plus', t('One more', 'Eine mehr'))}</span></div><p class="note" style="margin:12px 0 6px">${s('tablet')}${left}</p>${bar(pct)}${acts(btn(t('Use', 'Einsetzen'), 'main'), btn(locked ? t('Unlock', 'Entsperren') : t('Lock', 'Sperren'), '', locked ? 'lock-open-variant' : 'lock'))}`, 'third');
const lares = {
  name: 'Lares', icon: 'hass-lares', side: 'lares', tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), body: () => status('ok', t('All is well', 'Alles in Ordnung'), t('One tablet is on, 20 minutes left', 'Ein Tablet läuft, noch 20 Minuten')) + kid('A', 9, t('No time booked', 'Keine Zeit gebucht'), 0, true) + kid('S', 12, t('20 of 30 minutes left', 'noch 20 von 30 Minuten'), 67, false) + kid('M', 7, t('Used up for today', 'Für heute aufgebraucht'), 0, true)
      + box(t('This week', 'Diese Woche'), row('', t('Earned', 'Verdient'), '', val('18 Nuces')) + row('', t('For the tablet', 'Fürs Tablet'), '', val('9 Nuces')) + row('', t('As pocket money', 'Als Sackgeld'), '', val('4 Nuces')), 'wide') },
    { id: 'activity', sym: 'history', name: t('Activity', 'Aktivität'), body: () => `<div class="wide">${chips([t('All', 'Alle'), 'Alex', 'Sam', 'Mia'], [0])}</div>` + box(t('Today', 'Heute'), row(person('S'), t('Tablet, 30 minutes', 'Tablet, 30 Minuten'), '14:02', val('−3')) + row(person('M'), t('Set the table', 'Tisch gedeckt'), '12:10', val('+1')) + row(person('A'), t('Practised the piano', 'Klavier geübt'), '11:30', val('+2')) + row(person('M'), t('Tablet, 20 minutes', 'Tablet, 20 Minuten'), '10:15', val('−2')) + acts(btn(t('Show older', 'Ältere zeigen'), 'plain')), 'two-thirds')
      + box(t('This week', 'Diese Woche'), [['A', 80], ['S', 100], ['M', 60]].map(([k, w]) => row(person(k), `${PEOPLE[k][0]}<span style="display:block;margin-top:6px">${bar(w, 0, PEOPLE[k][1])}</span>`, '', val(Math.round(w / 12)))).join(''), 'third') },
    { id: 'rules', sym: 'tune-variant', name: t('Rules', 'Regeln'), body: () => box(t('What a Nux is worth', 'Was eine Nux wert ist'), [[t('Tablet time', 'Tablet-Zeit'), '10 min'], [t('Pocket money', 'Sackgeld'), '0.50']].map(([a, b]) => row('', a, '', `<span class="line" style="gap:8px">${only('minus', t('Less', 'Weniger'))}<span class="value" style="min-width:56px;text-align:center">${b}</span>${only('plus', t('More', 'Mehr'))}</span>`)).join('')) + box(t('Limits', 'Grenzen'), row('', t('Daily limit', 'Tageslimit'), t('Nobody gets more than that a day', 'Mehr gibt es pro Tag nicht'), val('60 min')) + row('', t('Lock at bedtime', 'Zur Schlafenszeit sperren'), '', sw(true)) + row('', t('Longer at the weekend', 'Am Wochenende länger'), '', sw(false))) },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => setup([['account-group', t('Children', 'Kinder'), t('3 children', '3 Kinder')], ['tablet', 'Tablets', t('3 connected', '3 verbunden')], ['lock', t('Who may book?', 'Wer darf buchen?'), t('Parents', 'Eltern')]]) },
  ],
};
const PAGES = { 'cunning-plan': cunningPlan, 'silly-walks': sillyWalks, 'dead-parrot': deadParrot, 'bright-side': brightSide, lares };

function pageHtml(id, tab, narrow) {
  const p = PAGES[id], cur = p.tabs.find((x) => x.id === tab.split('-')[0]) || p.tabs[0]; // `of`: a page behind a tab, such as room-1-0
  return `<div class="frame"><header class="brand"><button class="menu" aria-label="${t('Menu', 'Menü')}">${s('menu')}</button>${icon(p.icon)}${p.name}</header><div class="tabs" role="tablist">${p.tabs.filter((x) => !x.of).map((x) => `<button role="tab" data-tab="${x.id}" aria-selected="${x === cur || x.id === cur.of}">${s(x.sym)}<span>${x.name}</span>${x.count ? `<span class="count">${x.count}</span>` : ''}</button>`).join('')}</div>${p.action ? `<button class="button main action" aria-label="${p.action}">${s('plus')}<span>${p.action}</span></button>` : ''}<main class="content" role="tabpanel">${cur.body(narrow, tab)}</main></div>`;
}
const sidebar = (id) => `<nav class="side"><b>Home Assistant</b>${Object.entries(PAGES).map(([k, p]) => `<button data-page="${k}"${k === id ? ' aria-current="page"' : ''}>${s(p.side)}${p.name}${p.side.startsWith('dead') ? ' (3)' : ''}</button>`).join('')}</nav>`;
const computer = (id, tab, dark) => `<div class="computer design ${dark ? 'dark' : ''}">${sidebar(id)}<div class="host design page ${dark ? 'dark' : ''}">${pageHtml(id, tab, false)}</div></div>`;
const phone = (id, tab, dark) => `<div class="phone design page narrow ${dark ? 'dark' : ''}">${pageHtml(id, tab, true)}</div>`;
