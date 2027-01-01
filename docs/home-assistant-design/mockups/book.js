// The building blocks, the cards and the document around them: the pages with
// their proposals first, then the rules, at the end the archive.
const swatch = (c, name, sub, tc = '#fff', txt = '') => `<div class="swatch"><i style="--c:${c};--tc:${tc}">${txt}</i><b>${name}</b><span class="small">${sub}</span></div>`;
const cap = (x) => `<div class="cap">${x}</div>`;

const colours = () => `<div class="stack" style="gap:24px"><div>${cap(t('To operate and to read', 'Bedienen und lesen'))}<div class="swatches">${swatch('#44739e', t('Blue', 'Blau'), '#44739E')}${swatch('var(--card-background-color)', t('Blue text, line', 'Blaue Schrift, Linie'), '#44739E / #84D1FD', 'var(--accent-text)', 'Aa')}${swatch('var(--card-background-color)', t('Box', 'Feld'), t('from the theme', 'aus dem Theme'), 'var(--primary-text-color)', 'Aa')}${swatch('var(--soft)', t('Quiet surface', 'Ruhige Fläche'), t('7 % of the text colour', '7 % der Schriftfarbe'), 'var(--primary-text-color)', 'Aa')}</div></div>
<div>${cap(t('How things are', 'Wie es steht'))}<div class="swatches">${[['ok', t('In order', 'In Ordnung')], ['notice', t('Notice', 'Hinweis')], ['problem', t('Problem', 'Problem')], ['unknown', t('Unknown', 'Unbekannt')]].map(([k, n]) => `<div class="swatch"><i class="${k === 'unknown' ? 'unknown-area' : k}" style="--c:none;${k === 'unknown' ? '' : `background:var(--${k}-soft)`}">${mark(k, 1)}</i><b>${n}</b></div>`).join('')}</div></div>
<div>${cap(t('What is measured', 'Was gemessen wird'))}<div class="swatches">${swatch('var(--warm)', t('Warm, yield', 'Warm, Ertrag'), '#FF9800')}${swatch('var(--cold)', t('Cold', 'Kalt'), '#265A8C / #82AFDC')}${swatch('var(--rain)', t('Rain', 'Regen'), '#84D1FD')}${swatch('var(--sun)', t('Sun', 'Sonne'), '#FFD700')}${swatch('var(--battery)', t('Battery', 'Batterie'), '#44739E')}${swatch('var(--grid)', t('Power grid', 'Stromnetz'), '#90A0AB')}${swatch('var(--now)', t('Now', 'Jetzt'), t('always a line', 'immer eine Linie'))}</div></div>
<div>${cap(t('People and kinds', 'Personen und Arten'))}<div class="line">${['#c2185b', '#c62828', '#d84315', '#b26a00', '#2e7d32', '#00796b', '#1565c0', '#5e4bb5', '#6d4c41', '#546e7a'].map((c) => `<span class="person" style="--person:${c};width:44px;height:44px"></span>`).join('')}</div></div></div>`;

const certain = () => `<div class="cols">${[
  [t('Certain: filled', 'Sicher: gefüllt'), t('It happened, it was measured, it is so.', 'Es ist passiert, gemessen oder gerade so.'), '', '', 'in'],
  [t('Expected: pale, outlined or dashed', 'Erwartet: blass, umrandet oder gestrichelt'), t('A plan or a forecast.', 'Ein Plan oder eine Prognose.'), 'planned', 'expected', ''],
  [t('Unknown: hatched', 'Unbekannt: schraffiert'), t('Nobody knows, so nothing is claimed.', 'Niemand weiss es, also wird nichts behauptet.'), 'u', 'u', 'unknown'],
].map(([h, p, ev, br, rm], i) => `<div class="box"><h2>${h}</h2><p class="small" style="margin-bottom:14px">${p}</p><div style="position:relative;height:56px">${ev === 'u' ? `<div class="event unknown-area" style="inset:0;--p:none;color:inherit;background-color:transparent;border:1px solid var(--divider-color)"><b>${t('Judo', 'Judo')}</b>${t('took place?', 'stattgefunden?')}</div>` : `<div class="event ${ev}" style="inset:0;--p:linear-gradient(#00796b 0 0)"><b>${t('Judo', 'Judo')}</b>17:00</div>`}</div><div class="chart" style="height:64px">${[35, 60, 85, 100, 80, 50].map((v) => `<i class="${br === 'u' ? 'unknown-area' : br}" style="height:${br === 'u' ? 100 : v}%;${br === 'u' ? 'background-color:transparent' : ''}"></i>`).join('')}</div><svg viewBox="0 0 300 40" style="width:100%;display:block;margin:12px 0">${i < 2 ? `<path d="M0 32C60 30 90 6 150 10S240 30 300 14" fill="none" stroke="var(--warm)" stroke-width="2.5" ${i ? 'stroke-dasharray="9 6"' : ''}/>` : `<path d="M0 32C30 31 60 24 90 17M210 24C240 28 270 24 300 14" fill="none" stroke="var(--warm)" stroke-width="2.5"/><rect x="90" width="120" height="40" fill="var(--soft)"/><text x="150" y="25" text-anchor="middle" font-size="13" fill="var(--secondary-text-color)">${t('no data', 'keine Daten')}</text>`}</svg>${rm ? `<div class="rooms">${room('sofa', t('Living room', 'Wohnzimmer'), rm, i ? '' : '14:05')}</div>` : ''}</div>`).join('')}</div>`;

const DAY_LOAD = [3, 3, 4, 6, 7, 6, 5, 8, 9, 7, 5, 4];
const blocks = () => `<div class="cols">
<div class="stack">${box(t('Buttons', 'Knöpfe'), `<div class="line">${btn(t('Save', 'Speichern'), 'main')}${btn(t('Cancel', 'Abbrechen'))}${btn(t('Show older', 'Ältere zeigen'), 'plain')}</div><div class="line" style="margin-top:12px">${btn(t('Delete', 'Löschen'), 'danger')}<button class="button main" aria-disabled="true">${t('Save', 'Speichern')}</button>${only('pencil', t('Change', 'Ändern'))}</div><div class="line" style="margin-top:12px"><button class="button main" data-busy="true">${t('Saving', 'Speichert')}</button><button class="button round-only" data-busy="true" aria-label="${t('One more', 'Eine mehr')}">${s('plus')}</button></div>${answer(t('Saved', 'Gespeichert'))}${answer(t('Not saved: no connection', 'Nicht gespeichert: keine Verbindung'), 1)}`)}
${box(t('One of a few', 'Eines von wenigen'), choice([t('Day', 'Tag'), t('Week', 'Woche'), t('Month', 'Monat')], 1))}
${box(t('Slider', 'Schieberegler'), slide(40, t('Slider', 'Schieberegler')))}
${box(t('Filter', 'Filter'), chips([t('All', 'Alle'), 'Alex', 'Sam', 'Mia'], [1, 2]))}
${box(t('On and off', 'Ein und aus'), row('', t('Lock at bedtime', 'Zur Schlafenszeit sperren'), '', sw(true)) + row('', t('Longer at the weekend', 'Am Wochenende länger'), t('Works at once, without saving', 'Gilt sofort, ohne Speichern'), sw(false)))}
<div class="line" style="flex-wrap:nowrap">${[['A', 1], ['S', 0]].map(([k, on]) => `<div class="box ${on ? 'chosen' : ''}" style="flex:1"><div class="top" style="margin:0"><h2 class="line">${person(k)}${PEOPLE[k][0]}</h2>${on ? s('check') : ''}</div></div>`).join('')}</div>
${box(t('Rows', 'Zeilen'), row(person('M'), 'Mia', t('Living room', 'Wohnzimmer'), val(t('awake', 'wach'))) + row(round('bell'), t('Messages', 'Meldungen'), t('Only when a device is gone', 'Nur wenn ein Gerät weg ist'), more) + row(mark('notice', 1), t('Battery is low', 'Batterie ist schwach'), t('Kitchen, 8 %', 'Küche, 8 %'), btn(t('Look at it', 'Ansehen'))))}</div>
<div class="stack">${status('ok', t('All is well', 'Alles in Ordnung'), t('One tablet is on', 'Ein Tablet läuft'))}${status('notice', t('18 of 19 panels run well', '18 von 19 Panels laufen gut'), t('One needs a look', 'Eines braucht einen Blick'))}${status('problem', t('One device is gone', 'Ein Gerät ist weg'), t('Doorbell, since 10:57', 'Türklingel, seit 10:57'))}${status('unknown', t('No data since 10:57', 'Keine Daten seit 10:57'), t('What you see is from then', 'Was du siehst, ist von dann'))}
${box(t('Loading', 'Laden'), `<div class="stack" style="gap:10px"><div class="loading" style="width:55%"></div><div class="loading" style="width:85%"></div><div class="loading" style="height:70px"></div></div>`)}
<div class="box problem">${row(mark('problem', 1), t('The forecast could not be loaded', 'Die Prognose konnte nicht geladen werden'), t('The weather service does not answer.', 'Der Wetterdienst antwortet nicht.'), btn(t('Try again', 'Nochmals'), '', 'refresh'))}</div>
${box('', `<div class="empty" style="padding:20px">${icon('hass-bright-side')}<h2>${t('No shade learned yet', 'Noch kein Schatten gelernt')}</h2><p>${t('That takes about five sunny days.', 'Das braucht etwa fünf sonnige Tage.')}</p>${btn(t('Show panels', 'Panels zeigen'), 'main')}</div>`)}</div>
<div class="stack">${box(t('Form', 'Formular'), `<div class="stack"><label class="field"><span>Name</span><span class="input">Sport</span></label><label class="field"><span>${t('Presence', 'Anwesenheit')}</span><span class="input" style="justify-content:space-between">${t('Away', 'Ausser Haus')}${s('chevron-down')}</span></label><label class="field wrong"><span>${t('Ends at', 'Endet um')}</span><span class="input">13:00</span><span class="error">${mark('problem', 1)}${t('The end is before the start, 14:00.', 'Das Ende liegt vor dem Anfang, 14:00.')}</span></label></div>`)}
<div><div class="dialog"><div class="top"><h2>${t('Football', 'Fussball')}</h2>${only('close', t('Close', 'Schliessen'))}</div><div>${row(round('clock-outline'), t('Today, 16:00 to 17:15', 'Heute, 16:00 bis 17:15'))}${row(person('M'), 'Mia')}</div><div class="actions">${btn(t('Delete', 'Löschen'), 'plain')}${btn(t('Change', 'Ändern'), 'main')}</div></div></div>
<div><div class="dialog"><h2>${t('Delete football?', 'Fussball löschen?')}</h2><p>${t('The event also disappears from the calendar on your phone.', 'Der Termin verschwindet auch im Kalender auf dem Handy.')}</p><div class="actions">${btn(t('Keep', 'Behalten'))}${btn(t('Delete', 'Löschen'), 'danger')}</div></div></div>
${box(t('Progress', 'Fortschritt'), `${bar(59, 0, 'var(--warm)')}<div style="height:12px"></div>${bar(40, 30)}<div style="margin-top:10px">${legend(['var(--accent)', t('so far', 'bisher')], ['var(--accent)', t('expected', 'erwartet'), '', EXPECTED])}</div>`)}
${tileTo('', 'battery-70', t('Battery', 'Batterie'), '64 %', t('full at 17:20', 'voll um 17:20'), bars({ label: t('Charge by hour', 'Ladestand pro Stunde'), n: 12, small: true, side: [{ v: DAY_LOAD, c: 'var(--battery)' }] }))}
${box(t('A word beside a name', 'Ein Wort neben einem Namen'), row('', `${t('Summer', 'Sommer')} ${tag(t('applies now', 'gilt jetzt'), 1)}`, t('April to September', 'April bis September')) + row('', `${t('Judo', 'Judo')} ${tag(t('New today', 'Heute neu'))}`, '17:00'))}</div></div>`;

// Settings on their three levels, with Cunning Plan as the example.
const settings = () => {
  const level = (title, body) => `<div>${cap(title)}<div class="stack">${body}</div></div>`;
  const kinds = [['school', '#1565c0', t('School', 'Schule'), t('daily routine', 'Alltag')], ['piano', '#c2185b', t('Piano', 'Klavier'), t('away · Alex, Sam', 'unterwegs · Alex, Sam')], ['soccer', '#2e7d32', t('Football', 'Fussball'), t('away · Mia', 'unterwegs · Mia')], ['swim', '#00796b', t('Swimming', 'Schwimmen'), t('away · everybody', 'unterwegs · alle')]];
  const kind = (sym, c) => `<span class="person" style="--person:${c};width:36px;height:36px">${s(sym)}</span>`;
  return `<div class="cols">${level(t('1 · Setup: the areas, and what is set in them', '1 · Einrichten: die Bereiche und was darin eingestellt ist'), ways(0, 'start') + box(t('Areas', 'Bereiche'), goTo(round('shape'), t('Event types', 'Terminarten'), t('6 types', '6 Arten'), '') + goTo(round('calendar-account'), t('Calendars and people', 'Kalender und Personen'), t('3 people, 5 calendars', '3 Personen, 5 Kalender'), '') + goTo(round('link-variant'), t('Linked events', 'Verknüpfte Termine'), t('2 in several calendars', '2 in mehreren Kalendern'), '')) + box(t('Connections', 'Verbindungen'), row(mark('ok', 1), 'Google Calendar', t('1 minute ago', 'vor 1 Minute')) + row(mark('problem', 1), 'Local Calendar', t('does not answer', 'antwortet nicht'), btn(t('Look at it', 'Ansehen')))) + thisPage())}
${level(t('2 · An area: a list of things, adding stands below', '2 · Ein Bereich: eine Liste, hinzufügen steht darunter'), wayBack('', t('Event types', 'Terminarten')) + box('', kinds.map(([sym, c, a, b]) => goTo(kind(sym, c), a, b, '')).join('') + acts(btn(t('Add an event type', 'Terminart hinzufügen'), '', 'plus'))) + wayBack('', t('Who sees the page', 'Wer die Seite sieht')) + seers(...users()))}
${level(t('3 · One thing: one row per setting, works at once', '3 · Ein Ding: eine Zeile pro Einstellung, gilt sofort'), wayBack('', t('Piano', 'Klavier')) + box('', goTo(kind('piano', '#c2185b'), t('Name, symbol and colour', 'Name, Symbol und Farbe'), t('Piano', 'Klavier'), '') + setting('', t('Daily routine', 'Alltag'), t('Never asked about in Needs you', 'Nie in «Braucht dich» nachgefragt'), sw(false)) + setting('', t('Presence', 'Anwesenheit'), t('What the event says about being at home', 'Was der Termin über das Zuhausesein sagt'), select(t('Presence', 'Anwesenheit'), t('Away', 'Unterwegs'), t('At home', 'Zu Hause'), t('Says nothing', 'Sagt nichts'))) + setting('', t('Remind', 'Erinnern'), t('Before it starts', 'Bevor es beginnt'), stepper('15 min')) + setting('', t('Ask afterwards', 'Nachfragen'), '', choice([t('Never', 'Nie'), t('Same day', 'Am Tag'), t('Later', 'Später')], 1)) + answer(t('Saved', 'Gespeichert'))) + box(t('Allowed for', 'Erlaubt für'), ['A', 'S', 'M'].map((k, i) => setting(person(k), PEOPLE[k][0], '', sw(i < 2))).join('')) + acts(btn(t('Delete this event type', 'Terminart löschen'), 'plain')))}</div>`;
};

// Statistics: the same top, the same bars, the same rows.
const statistics = () => {
  const yields = [18, 24, 9, 21, 26, 14], usual = [20, 20, 20, 20, 20, 20, 20];
  const sun = [0.1, 0.5, 1.2, 1.9, 2.6, 3.2, 3.6, 3.7, 3.4, 2.6, 1.7, 0.8, 0.1];
  return `<div class="stack" style="gap:16px">${period(1, t('21–27 Sep', '21.–27. Sept.'), chips([t('All', 'Alle'), 'Alex', 'Sam'], [0]))}<div class="cols">
${box(t('Yield', 'Ertrag'), stat('112 kWh', t('so far, 8 more than last week', 'bis jetzt, 8 mehr als letzte Woche')) + bars({ label: t('Yield per day', 'Ertrag pro Tag'), n: 7, side: [{ v: yields, c: 'var(--warm)' }], lines: [{ v: usual, c: 'var(--primary-text-color)', dash: 1 }], labels: DAYS.map((d, i) => [i, d]), current: 5, read: (i) => (yields[i] ? [`${yields[i]} kWh`, WEEKDAY[i]] : ['', '']) }) + legend(['var(--warm)', t('measured', 'gemessen')], ['var(--primary-text-color)', t('usual week', 'übliche Woche'), 'line dashed']))}
${box(t('Today', 'Heute'), stat('20.2 kWh', t('so far, about 5.2 to come', 'bis jetzt, etwa 5.2 kommen noch')) + bars({ label: t('Yield per hour', 'Ertrag pro Stunde'), n: 13, stack: [{ v: sun, c: 'var(--warm)' }], now: 8, labels: [[1, '08'], [5, '12'], [9, '16']], read: (i) => [`${sun[i]} kWh`, `${i + 7}:00${i > 8 ? t(', expected', ', erwartet') : ''}`] }) + legend(['var(--warm)', t('measured', 'gemessen')], ['var(--warm)', t('expected', 'erwartet'), '', EXPECTED]))}
${box(t('Screen time', 'Bildschirmzeit'), stat('1 h 20', t('a day on average', 'im Schnitt pro Tag')) + bars({ label: t('Minutes per day', 'Minuten pro Tag'), n: 7, stack: [{ v: [20, 30, 45, 15, 50, 70], c: 'var(--accent)' }, { v: [35, 50, 20, 40, 60, 45], c: 'var(--present)' }], values: ['0:55', '1:20', '1:05', '0:55', '1:50', '1:55'], labels: DAYS.map((d, i) => [i, d]), current: 5, missing: [] }) + legend(['var(--accent)', t('with Nuces', 'mit Nuces')], ['var(--present)', t('free', 'frei')]))}
${box(t('Ranking', 'Rangliste'), [['star', t('Learning app', 'Lern-App'), 100, '2 h 30'], ['music-note', t('Audiobooks', 'Hörbücher'), 80, '2 h 00'], ['play', 'Videos', 60, '1 h 30']].map(([y, n, v, x]) => `<div class="row">${round(y)}<span class="text">${n}${shares([v, 'var(--accent)'])}</span>${val(x)}</div>`).join(''))}
${box(t('Share of a whole', 'Teil eines Ganzen'), ['A', 'S'].map((k, i) => `<div class="row">${person(k)}<span class="text">${PEOPLE[k][0]}${shares([[57, 27][i], 'var(--accent)'], [[19, 45][i], 'var(--present)'])}</span>${val(['32 / 42', '32 / 44'][i])}</div>`).join('') + `<div style="margin-top:10px">${legend(['var(--accent)', 'Tablet'], ['var(--present)', t('Pocket money', 'Sackgeld')], ['var(--soft-strong)', t('saved', 'gespart')])}</div>`)}
${box(t('Facts', 'Fakten'), row('', t('Close enough', 'Gut getroffen'), '', val(t('23 days', '23 Tage'))) + row('', t('More than 25 % off', 'Mehr als 25 % daneben'), t('mostly morning fog', 'meistens Nebel am Morgen'), val(t('4 days', '4 Tage'))) + row('', t('Not counted', 'Nicht gezählt'), t('values were missing', 'Werte fehlten'), val(t('3 days', '3 Tage'))))}</div></div>`;
};

// The wizard, in three moments: the first time, in the middle, at the end.
const wizard = () => {
  const names = [t('Roofs', 'Dächer'), t('Battery', 'Batterie'), 'Panels', t('House', 'Haus'), t('Weather', 'Wetter')];
  const found = [262, 270, 148].map((w, i) => row(round('solar-power'), `Panel W${i + 1}`, t(`delivering ${w} W`, `liefert gerade ${w} W`), sw(i < 2))).join('');
  const moment = (title, body) => `<div>${cap(title)}<div class="stack">${body}</div></div>`;
  return `<div class="stack" style="gap:24px">${moment(t('In the middle: one question, with what was found already filled in', 'Mittendrin: eine Frage, was gefunden wurde, ist schon ausgefüllt'), ways(1, 'start', stepOf(3, 5)) + steps(names, 3, 'start', [2]) + box(t('Which sensors belong to the west roof?', 'Welche Sensoren gehören zum Westdach?'), `<p class="small">${t('These look like panels. Switch off what does not belong.', 'Diese sehen nach Panels aus. Nimm weg, was nicht passt.')}</p>${found}${stepActs(3, 5, 'start', { main: t('Use 2 panels', '2 Panels übernehmen'), optional: true })}`))}
<div class="cols">${moment(t('The first time: the page is still empty', 'Beim ersten Mal: Die Seite ist noch leer'), box('', `<div class="empty" style="padding:20px">${icon('hass-bright-side')}<h2>${t('Bright Side does not know your roof yet', 'Bright Side kennt dein Dach noch nicht')}</h2><p>${t('Five steps. You can stop at any time and go on later.', 'Fünf Schritte. Du kannst jederzeit aufhören und später weitermachen.')}</p><div class="actions" style="justify-content:center">${btn(t('Step by step', 'Schritt für Schritt'), 'main')}${btn(t('Do it myself', 'Selber einrichten'))}</div></div>`))}
${moment(t('At the end: what is set, and what was left out', 'Am Schluss: was eingestellt ist und was ausgelassen wurde'), status('ok', t('Bright Side is set up', 'Bright Side ist eingerichtet'), t('One step was left out', 'Ein Schritt ist ausgelassen')) + box('', row(round('solar-power'), t('Roofs', 'Dächer'), t('3 roofs, 18 panels', '3 Dächer, 18 Panels'), btn(t('Change', 'Ändern'))) + row(mark('unknown', 1), t('Battery', 'Batterie'), t('left out', 'ausgelassen'), btn(t('Catch up', 'Nachholen'))) + acts(btn(t('Go to Today', 'Zu Heute'), 'main'))))}</div></div>`;
};

const sizes = () => `<div class="cols">${box('', `<div class="stack"><div><span class="number">14.1</span> kWh<div class="small">32 / 600 · ${t('the one big number', 'die eine grosse Zahl')}</div></div><div><h2>${t('Title and status', 'Titel und Status')}</h2><div class="small">18 / 600</div></div><div>${t('Everything you read', 'Alles, was man liest')}<div class="small">15 / 400</div></div><div><span class="small">${t('Beside the point', 'Nebenbei')}</span><div class="small">13 / 400</div></div><div><span style="font-size:12px">06:00 09:00 12:00</span><div class="small">12 · ${t('only axes and the bar at the bottom', 'nur Achsen und die Leiste unten')}</div></div></div>`)}
${box(t('Space', 'Abstand'), [4, 8, 16, 24].map((n) => `<div class="line" style="margin:10px 0"><span style="width:${n}px;height:28px;background:var(--accent);border-radius:2px"></span>${n} px</div>`).join(''))}
${box(t('Corners', 'Ecken'), [[16, t('Box, status, dialog', 'Feld, Status, Dialog')], [8, t('Part of a box: field, tile, event', 'Teil eines Felds: Eingabe, Kachel, Termin')], [99, t('What you press: button, tab, chip', 'Was man drückt: Knopf, Reiter, Filter')]].map(([r, n]) => `<div class="line" style="margin:10px 0;flex-wrap:nowrap"><span style="flex:none;width:84px;height:44px;border-radius:${r}px;background:var(--soft);border:1px solid var(--divider-color)"></span><span>${n}<span class="small" style="display:block">${r === 99 ? t('full', 'ganz rund') : r + ' px'}</span></span></div>`).join(''))}</div>`;

/* ----- cards on a dashboard ----- */
const card = (title, body, right = '') => `<section class="box ha-card">${title ? `<div class="top"><h2>${title}</h2>${right}</div>` : ''}${body}</section>`;
const HI = [25, 22, 18, 13, 12, 16, 19], LO = [9, 11, 9, 8, 8, 7, 5];
const X = (i) => ((i + 0.5) / 7) * 100, Y = (v) => 92 - ((v - 2) / 26) * 84;
const line = (v, c, a, b, dash) => `<polyline points="${v.slice(a, b).map((n, i) => `${X(i + a)},${Y(n)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5" ${dash ? 'stroke-dasharray="7 5"' : ''} vector-effect="non-scaling-stroke"/>`;
const weatherCard = () => card('', `<div class="line" style="margin-bottom:12px"><svg class="symbol" style="width:52px;height:52px" viewBox="0 0 24 24"><path d="${SYMBOLS['weather-cloudy']}"/></svg><span style="flex:1"><span class="number">13.5</span> °C<span class="small" style="display:block">${t('Cloudy', 'Bewölkt')}</span></span></div><div class="line" style="justify-content:space-between">${[['water-percent', '85 %'], ['gauge', '938 hPa'], ['weather-windy', '7 km/h']].map(([n, v]) => `<span class="line" style="gap:6px">${s(n)}${v}</span>`).join('')}</div>
<div class="wx" style="margin-top:16px">${t('Sat Sun Mon Tue Wed Thu Fri', 'Sa So Mo Di Mi Do Fr').split(' ').map((d, i) => `<span${i === 3 ? ' style="font-weight:600"' : ''}>${d}</span>`).join('')}<div class="plot">${[0, 6, 16, 22, 40, 12, 2].map((h, i) => `<span class="rain ${i > 3 ? 'expected' : ''}" style="left:${X(i) - 6.3}%;height:${h}%"></span>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none">${line(HI, 'var(--warm)', 0, 4)}${line(HI, 'var(--warm)', 3, 7, 1)}${line(LO, 'var(--cold)', 0, 4)}${line(LO, 'var(--cold)', 3, 7, 1)}</svg>${HI.map((v, i) => `<span class="t" style="left:${X(i)}%;top:calc(${Y(v)}% - 13px)">${v}°</span>`).join('')}${LO.map((v, i) => `<span class="t" style="left:${X(i)}%;top:calc(${Y(v)}% + 13px)">${v}°</span>`).join('')}<span class="nowline" style="left:${(4 / 7) * 100}%"></span></div>${['weather-sunny', 'weather-rainy', 'weather-rainy', 'weather-pouring', 'weather-pouring', 'weather-rainy', 'weather-partly-cloudy'].map(s).join('')}</div>`);
const blob = (x, y, r, c) => `<path fill="${c}" d="M${x - r} ${y}c0-${r} ${r * .6}-${r * 1.1} ${r * 1.1}-${r * .9}s${r} ${r * .3} ${r * .95} ${r}-${r * .7} ${r}-${r * 1.1} ${r * .85}-${r * .95}-${r * .2}-${r * .95}-${r * .95}z"/>`;
const radarCard = () => card('', `<div class="radar"><svg viewBox="0 0 400 290" preserveAspectRatio="xMidYMid slice"><g opacity=".75">${blob(210, 110, 95, '#9c7e95')}${blob(222, 108, 72, '#0000fc')}${blob(236, 104, 48, '#058c2d')}${blob(246, 98, 25, '#05ff05')}${blob(252, 94, 11, '#fbff05')}${blob(70, 210, 44, '#9c7e95')}${blob(76, 212, 26, '#0000fc')}</g></svg><div class="design over" style="left:12px;top:12px;border-radius:99px;display:grid">${only('plus', t('Closer', 'Näher'))}${only('minus', t('Further', 'Weiter weg'))}</div><div class="design over" style="right:12px;top:12px;padding:8px 12px;border-radius:8px;font-size:12px">mm/h${[['#fbff05', 6], ['#05ff05', 4], ['#058c2d', 2], ['#0000fc', 1]].map(([c, n]) => `<span class="line" style="gap:6px"><i style="width:14px;height:10px;background:${c}"></i>${n}</span>`).join('')}</div><div style="left:38%;top:57%;color:#44739e">${s('home').replace('symbol"', 'symbol" style="width:28px;height:28px;stroke:#fff;stroke-width:1"')}</div></div><div class="line" style="flex-wrap:nowrap"><span style="flex:1"><strong>${t('Tue 15:50', 'Di 15:50')}</strong><span class="small" style="display:block">${t('Forecast', 'Prognose')}</span></span>${btn(t('Now', 'Jetzt'))}${only('play', t('Play', 'Abspielen'), 'main')}</div><div class="slider"><b></b>${slide(42, t('Time', 'Zeit'))}</div><div class="axis" style="margin-bottom:0"><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div>`);
const parrotCards = () => card('', `<div class="row" style="padding:0">${mark('ok')}<span class="text"><strong>${t('All devices answer', 'Alle Geräte antworten')}</strong><span class="small">${t('87 devices', '87 Geräte')}</span></span>${s('chevron-down')}</div>`)
  + card('', `<div class="row" style="padding:0 0 8px">${mark('problem')}<span class="text"><strong>${t('Three devices need you', 'Drei Geräte brauchen dich')}</strong><span class="small">${t('1 gone, 2 weaker', '1 weg, 2 schwächer')}</span></span>${s('chevron-up')}</div>${row(mark('problem', 1), t('Doorbell', 'Türklingel'), t('Entrance, since 10:57', 'Eingang, seit 10:57'), more)}${row(mark('notice', 1), t('Window sensor', 'Fenstersensor'), t('Kitchen, battery 8 %', 'Küche, Batterie 8 %'), more)}${row(mark('notice', 1), t('Heating valve', 'Heizventil'), t('Living room, weak signal', 'Wohnzimmer, schwacher Empfang'), signal(1) + more)}`);
const cards = () => `<div class="cards">${weatherCard()}${card(t('Sun', 'Sonne'), `<div class="line" style="justify-content:space-between;align-items:end;margin-bottom:8px"><span><span class="number">14.1</span> kWh</span><span class="small">${t('about 9.6 to come', 'etwa 9.6 kommen noch')}</span></div>${bar(59, 41, 'var(--warm)')}<div style="height:16px"></div>${roof()}<div style="height:12px"></div>`, val('3850 W'))}${radarCard()}${parrotCards()}${card(t('Today', 'Heute'), [['A', 'piano', t('Piano', 'Klavier'), '13:30', 'done'], ['M', 'soccer', t('Football', 'Fussball'), '16:00'], ['S', 'swim', t('Swimming', 'Schwimmen'), '17:30']].map(([k, n, a, b, d]) => row(`<time style="width:44px">${b}</time>`, `<span class="line" style="gap:8px">${s(n)}${a}</span>`, d ? t('has happened', 'hat stattgefunden') : '', person(k))).join(''), only('plus', t('New event', 'Neuer Termin')))}${card(t('Who is at home', 'Wer ist da'), `<div style="margin-bottom:12px">${choice([t('Live', 'Live'), t('Heat map', 'Wärmebild'), t('Coverage', 'Abdeckung')])}</div>${plan()}`)}${card(t('Tablets', 'Tablets'), [['A', t('locked', 'gesperrt'), 9], ['S', t('20 minutes left', 'noch 20 Minuten'), 12], ['M', t('locked', 'gesperrt'), 7]].map(([k, a, n]) => row(person(k), PEOPLE[k][0], a, val(n + ' Nuces'))).join(''))}</div>`;

const fold = (n, a, b, body = '') => `<div class="box ha-card" style="padding:0 16px;margin-bottom:8px">${`<div class="row">${s(n)}<span class="text"><strong>${a}</strong><span class="small">${b}</span></span>${s(body ? 'chevron-up' : 'chevron-down')}</div>`}${body ? `<div class="stack" style="padding:4px 0 16px">${body}</div>` : ''}</div>`;
const editor = () => `<div class="cols"><div>${fold('crosshairs-gps', t('What it shows', 'Was sie zeigt'), t('Place, person, sensors', 'Ort, Person, Sensoren'), `<label class="field"><span>${t('Weather', 'Wetter')}</span><span class="input" style="justify-content:space-between">${t('Home', 'Zuhause')}${s('chevron-down')}</span></label><label class="field"><span>${t('Title', 'Titel')}</span><span class="input small">${t('none', 'keiner')}</span></label>`)}${fold('view-dashboard', t('How it looks', 'Wie sie aussieht'), t('Week, with forecast', 'Woche, mit Prognose'))}${fold('format-list-bulleted', t('What is on it', 'Was darauf steht'), t('6 of 12 values', '6 von 12 Werten'))}${fold('gauge', t('Units', 'Einheiten'), t('As in Home Assistant', 'Wie in Home Assistant'))}${fold('gesture-tap', t('When you tap', 'Beim Antippen'), t('Opens the details', 'Öffnet die Details'))}<div class="line" style="justify-content:space-between">${btn(t('Help', 'Hilfe'), 'plain', 'help')}${btn(t('Reset', 'Zurücksetzen'), 'plain', 'refresh')}</div></div><div>${weatherCard()}</div></div>`;

const entries = () => `<div class="entries">${[['dead-parrot-ok', 'Dead Parrot', t('flies: in order', 'fliegt: in Ordnung')], ['dead-parrot-notice', t('Just stunned (6)', 'Nur betäubt (6)'), t('sits: notice', 'sitzt: Hinweis')], ['dead-parrot-problem', t('Ex-parrot (1)', 'Ex-Papagei (1)'), t('hangs: problem', 'hängt: Problem')], ['dead-parrot-plain', 'Dead Parrot (1)', t('without humour', 'ohne Humor')], ['cunning-plan', 'Cunning Plan', ''], ['silly-walks', 'Silly Walks', ''], ['bright-side', 'Bright Side', ''], ['lares', 'Lares', '']].map(([n, a, b]) => `<div>${s(n)}<strong>${a}</strong><div class="small">${b}</div></div>`).join('')}</div>`;

/* ----- the document ----- */
const PARTS = [
  ['pages', null, 'page', t('The pages', 'Die Seiten'), t('Pick an extension, then click through the tabs. Compare what is in force with what is proposed.', 'Wähle eine Erweiterung und klicke dich durch die Reiter. Vergleiche, was gilt, mit dem, was vorgeschlagen ist.')],
  ['colours', colours, 'page', t('Colours', 'Farben'), t('A colour always says something, and never says it alone: a symbol or a word goes with it. There is no green. “In order” is light blue.', 'Eine Farbe sagt immer etwas, und nie allein: Ein Symbol oder ein Wort steht dabei. Grün gibt es nicht. «In Ordnung» ist hellblau.')],
  ['certain', certain, 'page', t('What is certain and what is not', 'Was sicher ist und was nicht'), t('The same everywhere, whether event, yield, weather or room.', 'Überall gleich, ob Termin, Ertrag, Wetter oder Zimmer.')],
  ['sizes', sizes, 'page', t('Type, space, corners', 'Schrift, Abstand, Ecken'), ''],
  ['blocks', blocks, 'page', t('Building blocks', 'Bausteine'), t('Everything you press is round and at least 44 px high. One filled button per box at most.', 'Was man drückt, ist rund und mindestens 44 px hoch. Pro Feld höchstens ein gefüllter Knopf.')],
  ['settings', settings, 'page', t('Settings', 'Einstellungen'), t('Three levels, always the same: the areas, the list, one thing. One row per setting: what it is at the left, what you set at the right.', 'Drei Ebenen, immer gleich: die Bereiche, die Liste, ein Ding. Eine Zeile pro Einstellung: links, was es ist, rechts, was du einstellst.')],
  ['wizard', wizard, 'page', t('Wizard: step by step', 'Wizard: Schritt für Schritt'), t('Whatever takes several decisions has a wizard. The setup has two views of the same settings, and you choose: the overview or step by step.', 'Was mehrere Entscheide braucht, hat einen Wizard. «Einrichten» hat zwei Ansichten für dieselben Einstellungen, und du wählst: die Übersicht oder Schritt für Schritt.')],
  ['statistics', statistics, 'page', t('Statistics', 'Statistik'), t('Always the same line on top, one big number with a sentence, then bars. Touch a bar and its value takes the place of the number.', 'Oben immer dieselbe Zeile, dann eine grosse Zahl mit einem Satz, dann Balken. Tippst du auf einen Balken, steht sein Wert an der Stelle der Zahl.')],
  ['cards', cards, '', t('Cards on a dashboard', 'Karten auf dem Dashboard'), t('Same shapes and colours, but what you press keeps the blue of Home Assistant, because other cards stand beside them.', 'Gleiche Formen und Farben, aber was man drückt, behält das Blau von Home Assistant, weil fremde Karten daneben stehen.')],
  ['editor', editor, '', t('Setting up a card', 'Eine Karte einstellen'), t('Always in this order. The first area is open, the others say in one line what is set.', 'Immer in dieser Reihenfolge. Der erste Bereich ist offen, die anderen sagen in einer Zeile, was eingestellt ist.')],
  ['entries', entries, 'page', t('Entry in the sidebar', 'Eintrag in der Seitenleiste'), t('One colour, same motif as the icon. Only Dead Parrot changes, its name too.', 'Einfarbig, gleiches Motiv wie das Icon. Nur Dead Parrot ändert sich, auch der Name.')],
];
const PART = Q.get('part'); // one part alone, for the pictures
const OPEN = Object.values(PAGES).some((p) => p.proposal);
let dark = Q.get('theme') === 'dark';
let page = [Q.get('page'), PRESET.page, 'bright-side'].find((x) => x && PAGES[x]);
let tab = Q.get('tab') || 'today';
show = Q.get('show') || PRESET.show || (OPEN && !PART ? 'proposal' : 'current');
if (show !== 'proposal') show = 'current';
marks = !PART;

const plate = (fn, cls) => `<div class="plate design ${cls} ${dark ? 'dark' : ''}">${fn()}</div>`;
const duo = (d2 = dark) => `<div class="duo">${computer(page, tab, dark)}${phone(page, tab, d2)}</div>`;
const day = (iso) => new Date(`${iso}T12:00`).toLocaleDateString(lang === 'de' ? 'de-CH' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const DECISION = { accepted: t('Accepted', 'Angenommen'), declined: t('Declined', 'Abgelehnt') };

// The bar that stays at the top.
const group = (name, label, items, value) => `<div class="choice" role="radiogroup" aria-label="${label}" data-set="${name}">${items.map(([v, text]) => `<button role="radio" data-value="${v}" aria-checked="${v === value}">${text}</button>`).join('')}</div>`;
const controls = () => `<div class="controls design page ${dark ? 'dark' : ''}">${group('show', t('State', 'Stand'), [['current', t('In force', 'Gilt')], ['proposal', t('Proposal', 'Vorschlag')]], show)}${group('lang', t('Language', 'Sprache'), [['de', 'Deutsch'], ['en', 'English']], lang)}${group('theme', t('Appearance', 'Darstellung'), [['light', t('Light', 'Hell')], ['dark', t('Dark', 'Dunkel')]], dark ? 'dark' : 'light')}</div>`;

// Which extension, and what its proposal changes. On a phone the list starts
// closed, so that the page itself is near.
let unfold = innerWidth > 1000;
document.addEventListener('toggle', (e) => { if (e.target.matches?.('details.proposal')) unfold = e.target.open; }, true);
const picker = () => `<div class="pick chips" role="group" aria-label="${t('Extension', 'Erweiterung')}">${Object.entries(PAGES).map(([k, p]) => `<button class="chip" data-page="${k}" aria-pressed="${k === page}">${icon(p.icon)}<span>${p.name}</span>${p.proposal ? flag() : ''}</button>`).join('')}</div>`;
const about = () => {
  if (show !== 'proposal') return '';
  const p = PAGES[page], x = p.proposal;
  if (!x) return `<p class="lead">${t(`No proposal is open for ${p.name}. You see what is in force.`, `Für ${p.name} ist kein Vorschlag offen. Du siehst, was gilt.`)}</p>`;
  return `<details class="box proposal"${unfold ? ' open' : ''}><summary class="top"><h2>${x.title}</h2><span class="small">${t('Proposal of', 'Vorschlag vom')} ${day(x.date)}</span></summary><ul>${x.changes.map((c) => `<li>${c}</li>`).join('')}</ul></details>`;
};
const pages = () => `<div class="design page ${dark ? 'dark' : ''} choose">${picker()}${about()}</div>${duo()}`;

// What has been decided, each as a file of its own.
const archive = () => `<div class="plate design page ${dark ? 'dark' : ''}">${ARCHIVE.length ? box('', ARCHIVE.map((a) => row('', `<a href="../archive/${a.file}">${PAGES[a.extension] ? PAGES[a.extension].name : a.extension}: ${a.title[lang]}</a>`, `${day(a.date)} · ${a.note[lang]}`, val(DECISION[a.decision]))).join(''), 'wide') : `<p>${t('Nothing has been decided yet.', 'Noch nichts entschieden.')}</p>`}</div>`;
const band = (f) => `<div class="band design page ${dark ? 'dark' : ''}"><div class="status ${f.decision === 'accepted' ? 'ok' : 'problem'}" role="status">${mark(f.decision === 'accepted' ? 'ok' : 'problem')}<span><strong>${DECISION[f.decision]}, ${day(f.date)}</strong>${f.note[lang]} ${t('This file is a frozen copy.', 'Diese Datei ist eine eingefrorene Kopie.')}</span></div></div>`;

function draw() {
  document.documentElement.lang = lang;
  document.body.className = dark ? 'night' : '';
  if (PART) {
    const p = PARTS.find((x) => x[0] === PART);
    document.body.innerHTML = `<div style="padding:24px;${Q.get('h') ? `--h:${Q.get('h')}px` : ''}">${p[1] ? plate(p[1], p[2]) : duo(true)}</div>`;
    return reachable();
  }
  const family = ['hass-cunning-plan', 'hass-silly-walks', 'hass-dead-parrot', 'hass-bright-side', 'hass-lares', 'weather-station-card', 'hass-meteoswiss-radar', 'hass-meteoswiss-weather', 'hass-bora-dryer', 'hoval-ultrasource-ha'];
  document.body.innerHTML = `<div class="book">${PRESET.frozen ? band(PRESET.frozen) : ''}<div class="family">${family.map(icon).join('')}</div><h1>${t('One family', 'Eine Familie')}</h1><p class="lead">${t('How the Home Assistant extensions look and work. All content is invented.', 'Wie die Erweiterungen für Home Assistant aussehen und sich bedienen lassen. Alle Inhalte sind erfunden.')}</p>
  ${controls()}
  ${PARTS.map(([id, fn, cls, h, p]) => `<h2 id="${id}">${h}</h2><p class="lead">${p}</p>${fn ? plate(fn, cls) : pages()}`).join('')}
  ${PRESET.frozen ? '' : `<h2 id="archive">${t('Archive', 'Archiv')}</h2><p class="lead">${t('Proposals that have been decided.', 'Vorschläge, über die entschieden ist.')}</p>${archive()}`}</div>`;
  reachable();
}
// What opens something without being a button can be reached with the keyboard.
function reachable() {
  document.querySelectorAll('.frame [data-open]:not(button, a)').forEach((e) => {
    if (!e.hasAttribute('role')) e.setAttribute('role', 'button');
    if (!e.hasAttribute('tabindex')) e.setAttribute('tabindex', '0');
  });
}

// Everything chosen is in the address, so that a link or a reload shows the same.
function address() {
  const q = new URLSearchParams(location.search);
  q.delete('plain');
  Object.entries({ page, tab, show, lang, theme: dark ? 'dark' : 'light' }).forEach(([k, v]) => q.set(k, v));
  return `?${q}${plain ? '&plain' : ''}`;
}
const remember = () => history.replaceState(null, '', address());

// Where the reader is: scrolling and the button that has the focus.
const tops = () => [...document.querySelectorAll('.content')].map((c) => c.scrollTop);
function focused() {
  const b = document.activeElement, set = b && b.closest('[data-set]');
  if (set) return `[data-set="${set.dataset.set}"] [data-value="${b.dataset.value}"]`;
  const where = b && ['pick', 'computer', 'phone'].find((c) => b.closest(`.${c}`));
  const data = where ? [...b.attributes].filter((a) => a.name.startsWith('data-')) : [];
  return data.length ? `.${where} ${data.map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join('')}` : '';
}
function restore(at) {
  document.querySelectorAll('.content').forEach((c, i) => { c.scrollTop = at.tops[i] || 0; });
  scrollTo(0, at.y);
  if (at.focus) document.querySelector(at.focus)?.focus({ preventScroll: true });
}
// `keep`: the same page and tab as before, so what is scrolled stays.
function redraw(keep = true) {
  const at = { y: scrollY, tops: keep ? tops() : [], focus: focused() };
  draw();
  restore(at);
}
// The words of the pages are made when the page loads, so a language needs a new load.
function speak(next) {
  if (next === lang) return;
  try { sessionStorage.setItem('book', JSON.stringify({ y: scrollY, tops: tops(), focus: focused() })); } catch { /* not allowed for this file */ }
  lang = next;
  location.replace(location.pathname + address());
}

function toggleHumour() {
  const on = !plain, all = (q, fn) => document.querySelectorAll(q).forEach(fn);
  const state = (x) => all('.joke', (j) => { j.dataset.state = x; });
  plain = on;
  remember();
  all('[data-humour]', (b) => b.setAttribute('aria-checked', on));
  const done = () => {
    all('.row:has([data-humour]) + .answer', (a) => { a.hidden = false; });
    state(on ? 'locked' : 'open');
    all('.row:has([data-humour]) + .answer span', (a) => { a.textContent = LAST_JOKE[on]; });
    all('.side', (n) => { n.outerHTML = sidebar(page); });
  };
  if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  state('laughing');
  setTimeout(done, 800);
}

// Touching bars over time shows one value in place of the number of the box.
// With the keyboard the arrows go from bar to bar, Escape ends it.
function readBars(el, i) {
  const list = JSON.parse(el.dataset.read), line = el.previousElementSibling?.matches('.readout'), place = line ? el.previousElementSibling : el.closest('.box').querySelector('.stat');
  if (!place) return;
  place.dataset.before ??= place.innerHTML;
  const ok = list[i] && list[i][0];
  el.dataset.at = ok ? i : '';
  el.classList.toggle('reading', !!ok);
  el.querySelectorAll('.column').forEach((c, k) => c.classList.toggle('read', !!ok && k === i));
  place.innerHTML = ok ? line ? `<strong>${list[i][0]}</strong> ${list[i][1]}` : `<span class="number">${list[i][0]}</span><span class="small">${list[i][1]}</span>` : place.dataset.before;
}
const barAt = (el, e) => { const r = el.querySelector('.area').getBoundingClientRect(); return Math.floor(((e.clientX - r.left) / r.width) * el.querySelectorAll('.column').length); };
document.addEventListener('pointermove', (e) => {
  const el = e.target.closest?.('.bars[data-read]');
  if (el) readBars(el, barAt(el, e));
});
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('.bars[data-read]');
  document.querySelectorAll('.bars.reading').forEach((x) => { if (x !== el) readBars(x, -1); });
  if (el) readBars(el, barAt(el, e));
});
document.addEventListener('pointerout', (e) => {
  const el = e.target.closest?.('.bars[data-read]');
  if (el && e.pointerType === 'mouse' && !el.contains(e.relatedTarget)) readBars(el, -1);
});
document.addEventListener('keydown', (e) => {
  const el = e.target.closest?.('.bars[data-read]'), n = el && JSON.parse(el.dataset.read).length;
  if (!el || !['ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key)) return;
  e.preventDefault();
  const at = el.dataset.at ? +el.dataset.at : e.key === 'ArrowRight' ? -1 : n;
  readBars(el, e.key === 'Escape' ? -1 : Math.min(n - 1, Math.max(0, at + (e.key === 'ArrowRight' ? 1 : -1))));
});

// An extension hears what happens inside its own page: `on: { click, input, change }`,
// a proposal has its own in `proposal.on`, so that what is in force stays apart.
function heard(type, e) {
  const frame = e.target.closest?.('.frame[data-ext]');
  if (!frame) return false;
  const id = frame.dataset.ext;
  return (proposed(id) ? PAGES[id].proposal : PAGES[id]).on?.[type]?.(e) === true;
}
document.addEventListener('input', (e) => {
  if (e.target.type === 'range') e.target.style.setProperty('--filled', `${e.target.value}%`);
  if (heard('input', e)) redraw();
});
document.addEventListener('change', (e) => { if (heard('change', e)) redraw(); });
document.addEventListener('click', (e) => {
  const before = tab;
  if (heard('click', e)) { // the script of the page may have set `tab`
    remember();
    return redraw(tab === before);
  }
  const b = e.target.closest('button, .frame [data-open]');
  if (!b) return;
  const set = b.closest('[data-set]');
  let keep = true;
  if (set) {
    const v = b.dataset.value;
    if (set.dataset.set === 'lang') return speak(v);
    if (set.dataset.set === 'theme') dark = v === 'dark';
    else show = v;
  } else if (b.dataset.page) { page = b.dataset.page; tab = 'today'; keep = false; }
  else if (b.dataset.tab || b.dataset.open) { tab = b.dataset.tab || b.dataset.open; keep = false; }
  else if ('humour' in b.dataset) return toggleHumour();
  else if (b.getAttribute('role') === 'switch') return b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true');
  else if (b.getAttribute('role') === 'radio') return [...b.parentElement.children].forEach((x) => x.setAttribute('aria-checked', x === b));
  else if (b.hasAttribute('aria-pressed')) return b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  else return;
  remember();
  redraw(keep);
});
document.addEventListener('keydown', (e) => {
  // Enter and space press what has the role of a button, such as a shape in a drawing.
  const shape = e.target.closest?.('.frame [role="button"], .frame [data-open]');
  if (shape && (e.key === 'Enter' || e.key === ' ') && !shape.matches('button, a, input')) {
    e.preventDefault();
    shape.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return;
  }
  // Arrow keys in the bar.
  const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key], set = e.target.closest?.('[data-set]');
  if (!step || !set) return;
  e.preventDefault();
  const all = [...set.children], next = all[(all.indexOf(e.target) + step + all.length) % all.length];
  next.focus();
  next.click();
});
draw();
try {
  const at = JSON.parse(sessionStorage.getItem('book'));
  sessionStorage.removeItem('book');
  if (at) restore(at);
} catch { /* not allowed for this file */ }
