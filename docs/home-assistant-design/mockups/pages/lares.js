// Lares
{
const lineOf = (sym, text) => `<p class="note" style="margin:12px 0 6px">${s(sym)}${text}</p>`;
const kid = (k, n, left, pct, screen, bed, cls = '') => box('', `<div class="top"><h2 class="line">${person(k)}${PEOPLE[k][0]}</h2></div><div class="line" style="align-items:end;justify-content:space-between"><span><span class="number">${n}</span> Nuces</span><span class="line" style="gap:8px">${only('minus', t('One less', 'Eine weniger'))}${only('plus', t('One more', 'Eine mehr'))}</span></div>${lineOf('tablet', left)}${bar(pct)}<p class="small" style="margin-top:8px">${t('Screen time today', 'Bildschirmzeit heute')}: ${screen}</p><p class="small">${t('Bedtime', 'Schlafenszeit')}: ${bed}</p>${acts(btn(t('Use', 'Einsetzen'), 'main'), btn(t('Lock', 'Sperren'), '', 'lock'))}`, `third ${cls}`);
const field = (label, value, hint = '') => `<label class="field"><span>${label}</span><input value="${value}">${hint ? `<span class="small">${hint}</span>` : ''}</label>`;
const perDay = (k, sum) => row(person(k), PEOPLE[k][0], t(`Saving everything: CHF ${sum} in 30 days`, `Alles gespart: CHF ${sum} in 30 Tagen`), '<span class="field" style="width:72px"><input value="6" aria-label="Nuces"></span>');
const weekSum = (k, used, got) => row(person(k), `${PEOPLE[k][0]}<span style="display:block;margin-top:6px">${bar((used / got) * 100)}</span>`, t(`Received ${got} Nuces`, `${got} Nuces erhalten`), val(used));
const current = {
  name: 'Lares', icon: 'hass-lares', side: 'lares', tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), body: () => status('ok', t('All is well', 'Alles in Ordnung'), t('One tablet is on, 20 minutes left', 'Ein Tablet läuft, noch 20 Minuten')) + kid('A', 9, t('20 of 30 min left', 'noch 20 von 30 min'), 67, '1 h 10 min', '20:30', 'chosen') + kid('S', 12, t('No time released', 'Keine Zeit freigegeben'), 0, '0 min', '20:00') + kid('M', 7, t('No time released', 'Keine Zeit freigegeben'), 0, '45 min', '19:30')
      + box(t('Use for Alex', 'Einsetzen für Alex'), `<strong>${t('Nuces to use', 'Nuces einsetzen')}</strong><div class="line" style="flex-wrap:nowrap"><input type="range" min="1" max="9" value="3" style="--filled:25%" aria-label="${t('Nuces to use', 'Nuces einsetzen')}"><span style="white-space:nowrap">3 Nuces</span></div>${acts(btn('Tablet: 15 min', 'main'), btn(t('Pocket money: CHF 0.75', 'Sackgeld: CHF 0.75')))}`)
      + box(t('This week', 'Diese Woche'), row('', t('Received', 'Erhalten'), '', val('90 Nuces')) + row('', t('For the tablet', 'Fürs Tablet'), '', val('52 Nuces')) + row('', t('As pocket money', 'Als Sackgeld'), '', val('20 Nuces'))) },
    { id: 'activity', sym: 'history', name: t('Activity', 'Aktivität'), body: () => `<div class="wide">${chips([t('All', 'Alle'), 'Alex', 'Sam', 'Mia'], [0])}</div>` + box(t('Today', 'Heute'), row(person('A'), 'Tablet, 30 min', '14:02 · Robin', val('−6')) + row(person('M'), t('Given', 'Geschenkt'), '12:10 · Kim', val('+1')) + row(person('S'), t('Pocket money, CHF 1.00', 'Sackgeld, CHF 1.00'), '11:30 · Kim', val('−4')) + row(person('A'), t('Daily Nuces', 'Nuces des Tages'), '00:00', val('+6')) + acts(btn(t('Show older bookings', 'Ältere Buchungen zeigen'), 'plain')), 'two-thirds')
      + `<div class="third stack">${box(t('This week', 'Diese Woche'), weekSum('A', 28, 30) + weekSum('S', 20, 30) + weekSum('M', 24, 30))}${box(t('Apps today', 'Apps heute'), row(person('A'), 'Alex', t('Always allowed apps, together 40 min', 'Immer erlaubte Apps, zusammen 40 min'), more) + row(person('M'), 'Mia', t('Always allowed apps, together 45 min', 'Immer erlaubte Apps, zusammen 45 min'), more))}</div>` },
    { id: 'rules', sym: 'tune-variant', name: t('Rules', 'Regeln'), body: () => `<div class="stack">${box(t('What a Nux is worth', 'Was eine Nux wert ist'), field(t('Tablet minutes', 'Tablet-Minuten'), '5') + '<br>' + field(t('Pocket money', 'Sackgeld'), '0.25', 'CHF'))}${box(t('Uses', 'Verwendungen'), row('', t('Tablet time', 'Tablet-Zeit'), '', sw(true)) + row('', t('Pocket money', 'Sackgeld'), '', sw(true)))}</div>`
      + `<div class="stack">${box(t('Most tablet time a day', 'Höchstens Tablet pro Tag'), field(t('Minutes per child and day', 'Minuten pro Kind und Tag'), '60', t('Empty for no limit.', 'Leer heisst keine Grenze.')))}${box(t('Nuces per day', 'Nuces pro Tag'), perDay('A', '47.25') + perDay('S', '48.00') + perDay('M', '46.75'))}</div><div class="wide">${btn(t('Save', 'Speichern'), 'main')}</div>` },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => box(t('Areas', 'Bereiche'), row(round('account-group'), t('Children', 'Kinder'), t('3 children', '3 Kinder'), more) + row(round('tablet'), 'Tablets', t('3 tablets connected', '3 Tablets verbunden'), more) + row(round('lock'), t('Who may book?', 'Wer darf buchen?'), t('Robin and Kim', 'Robin und Kim'), more))
      + box('Family Link', `<p>${t('Last value 14:59', 'Letzter Wert 14:59')}</p><p class="small">${t('Reads the tablets. Lares has no other connection.', 'Liest die Tablets. Eine andere Verbindung hat Lares nicht.')}</p>`) },
  ],
};

/* ----- proposal ----- */
const KIDS = {
  A: { n: 9, max: 9, use: 3, where: ['home', t('at home', 'zu Hause')], left: [20, 30], bed: '20:30', used: '1 h 10', next: ['soccer', t('Football', 'Fussball'), '16:30'], music: t('Audio play, episode 12', 'Hörspiel, Folge 12') },
  S: { n: 12, max: 12, use: 1, where: ['school', t('school', 'Schule')], left: null, bed: '20:00', used: '0 min', next: ['piano', t('Piano', 'Klavier'), '17:00'] },
  M: { n: 0, max: 0, use: 0, where: ['home', t('at home', 'zu Hause')], left: null, bed: '19:30', used: '45 min', next: ['swim', t('Swimming', 'Schwimmen'), t('tomorrow', 'morgen')], locked: true },
};
const fact = (sym, text, label) => `<span class="fact" title="${label}">${s(sym)}<span>${text}</span></span>`;
const minus = () => only('minus', t('One less', 'Eine weniger'));
const plus = () => only('plus', t('One more', 'Eine mehr'));
const stop = () => only('stop', t('End the time', 'Zeit beenden'));
const lock = (locked) => only(locked ? 'lock-open-variant' : 'lock', locked ? t('Unlock', 'Entsperren') : t('Lock', 'Sperren'));
const useBlock = (k) => {
  const d = KIDS[k], off = d.n < 1 ? ' aria-disabled="true"' : '';
  return `<div class="use" data-use><div class="line1"><input type="range" min="1" max="${Math.max(2, d.max)}" value="${Math.max(1, d.use)}" ${d.n < 1 ? 'disabled' : ''} style="--filled:${d.n < 1 ? 0 : ((d.use - 1) / (d.max - 1)) * 100}%" aria-label="${t('Nuces to spend', 'Nuces einsetzen')}"><span class="value nut">${s('hazelnut')}<b data-n>${d.use}</b></span></div>
  <div class="pair"><button class="button main"${off}>${s('tablet')}<span data-min>${d.use * 5} min</span></button><button class="button"${off}>${s('cash')}<span data-chf>${(d.use * 0.25).toFixed(2)}</span></button></div></div>`;
};
const device = (k) => {
  const d = KIDS[k], run = !!d.left;
  return `<div class="dev"><div class="line1">${s('tablet')}<span class="grow">${run ? t(`${d.left[0]} of ${d.left[1]} min`, `${d.left[0]} von ${d.left[1]} min`) : d.locked ? t('locked', 'gesperrt') + quip('You shall not pass', 'Du kannst nicht vorbei') : t('no time open', 'keine Zeit offen')}</span>${run ? stop() : ''}${lock(d.locked)}</div>${bar(run ? (d.left[0] / d.left[1]) * 100 : 0)}</div>`;
};
const song = (k) => (KIDS[k].music ? `<div class="line1 dev">${s('music-note')}<span class="grow cut">${KIDS[k].music}</span>${only('pause', t('Pause the music', 'Musik anhalten'))}</div>` : '');
const kidCard = (k) => {
  const d = KIDS[k];
  return box('', `<div class="top"><button class="kidname" data-open="child">${person(k)}<h2>${PEOPLE[k][0]}</h2>${more}</button>${fact(d.where[0], d.where[1], t('Where', 'Wo'))}</div>
  <div class="line1"><span class="grow"><span class="number">${d.n}</span> Nuces</span>${minus()}${plus()}</div>
  ${useBlock(k)}${device(k)}${song(k)}
  <div class="facts">${fact(d.next[0], d.next[2], d.next[1])}${fact('weather-night', d.bed, t('Bedtime', 'Schlafenszeit'))}${fact('chart-bar', d.used, t('Screen time today', 'Bildschirmzeit heute'))}</div>`, 'third kid');
};
const hours = () => `<div class="axis"><span>06</span><span>09</span><span>12</span><span>15</span><span>18</span><span>21</span></div>`;
// [from, to, class or colour, symbol, expected]
const dayBand = (parts, now) => `<div class="day">${parts.map(([a, b, c, sym, exp]) => `<i class="${exp ? 'exp' : ''}" style="left:${((a - 6) / 16) * 100}%;width:${((b - a) / 16) * 100}%;--c:${c}">${sym ? s(sym) : ''}</i>`).join('')}<span class="nowline" style="left:${((now - 6) / 16) * 100}%"></span></div>`;
const back = (to, title, right = '') => `<div class="wide backline"><button class="button round-only" data-open="${to}" aria-label="${t('Back', 'Zurück')}">${s('arrow-left')}</button>${title}${right}</div>`;
const vol = (v) => `<div class="line1">${s('volume-high')}<input type="range" min="0" max="100" value="${v}" style="--filled:${v}%" aria-label="${t('Volume', 'Lautstärke')}"><span class="value">${v}&nbsp;%</span></div>`;
const childPage = () => back('today', `${person('A')}<h2 class="grow">Alex</h2>`, fact('home', t('at home since 13:10', 'zu Hause seit 13:10'), t('Where', 'Wo')))
  + box('Nuces', `<div class="line1"><span class="grow"><span class="number">9</span></span>${minus()}${plus()}</div><div style="margin:8px 0">${choice([`${s('tablet')}Tablet`, `${s('laptop')}Laptop`])}</div>${useBlock('A')}`)
  + box(t('Devices', 'Geräte'), row(round('tablet'), 'Tablet', t('20 of 30 min · 64&nbsp;% battery', '20 von 30 min · 64&nbsp;% Akku'), `<span class="line" style="gap:8px;flex-wrap:nowrap">${stop()}${lock()}</span>`) + row(round('laptop'), 'Laptop', t('no time open · 91&nbsp;% battery', 'keine Zeit offen · 91&nbsp;% Akku'), lock()) + row(round('nintendo-switch'), t('Games console', 'Spielkonsole'), t('shared · 40 min today', 'gehört allen · heute 40 min')))
  + box(t('The day', 'Der Tag'), dayBand([[6, 7, 'var(--asleep)', 'weather-night'], [8, 11.8, '#6d4c41', 'school'], [14, 14.8, 'var(--accent)', 'tablet'], [16.5, 18, '#2e7d32', 'soccer', 1], [20.5, 22, 'var(--asleep)', 'weather-night', 1]], 15) + hours() + row(round('soccer'), t('Football', 'Fussball'), t('16:30 to 18:00 · should be out', '16:30 bis 18:00 · soll weg sein')) + row(round('weather-night'), t('Sleep', 'Schlafen') + quip('Memento mori. And brush your teeth.', 'Memento mori. Und Zähne putzen.'), t('20:30 · tablet, music and microphone go off', '20:30 · Tablet, Musik und Mikrofon gehen aus')) + acts(btn(t('Open calendar', 'Kalender öffnen'), 'plain')))
  + box(t('Music', 'Musik'), row(round('music-note'), t('Audio play, episode 12', 'Hörspiel, Folge 12'), t('in the room', 'im Zimmer'), only('pause', t('Pause', 'Anhalten'))) + vol(35) + row(round('speaker'), t('Kitchen', 'Küche'), t('cut in twice, once more is fine', 'zweimal dazwischengefunkt, einmal geht noch')))
  + box(t('Message', 'Nachricht'), `<div class="field"><span>${t('To Alex', 'An Alex')}</span><span class="input small">${t('Dinner is ready', 'Essen ist fertig')}</span></div><div class="actions">${btn(t('To the tablet', 'Aufs Tablet'), 'main', 'tablet')}${btn(t('To the room', 'Ins Zimmer'), '', 'account-voice')}</div>`)
  + box(t('Latest', 'Zuletzt'), row(round('tablet'), t('30 min of tablet', '30 min Tablet'), '14:02 · Robin', val('−6')) + row(round('hazelnut'), t('Given', 'Geschenkt'), '12:10 · Kim', val('+1')) + row(round('calendar-today'), t('Daily ration', 'Tagesration'), '00:00', val('+6')));
const WEEK = [[t('Mo', 'Mo'), 35, 20], [t('Tu', 'Di'), 50, 30], [t('We', 'Mi'), 20, 45], [t('Th', 'Do'), 40, 15], [t('Fr', 'Fr'), 60, 50], [t('Sa', 'Sa'), 45, 70], [t('Su', 'So'), 0, 0]];
const weekChart = () => `<div class="bars">${WEEK.map(([d, a, b], i) => `<div${i === 5 ? ' class="today"' : ''}><span class="small">${a + b ? a + b : ''}</span><i style="height:${b}px;--c:var(--accent)"></i><i style="height:${a}px;--c:#84d1fd"></i><b>${d}</b></div>`).join('')}</div>`;
const nutRow = (k, got, tab, cash) => `<div class="row">${person(k)}<span class="text">${PEOPLE[k][0]}<span class="split"><i style="width:${(tab / got) * 100}%;--c:var(--accent)"></i><i style="width:${(cash / got) * 100}%;--c:#84d1fd"></i></span></span><span class="value">${tab + cash} / ${got}</span></div>`;
const stats = () => `<div class="wide line" style="justify-content:space-between">${chips([t('All', 'Alle'), 'Alex', 'Sam', 'Mia'], [1])}${choice([t('Week', 'Woche'), t('Month', 'Monat'), t('Year', 'Jahr')])}</div>`
  + box(t('Screen time', 'Bildschirmzeit'), `<p class="line1"><span class="number">1&nbsp;h&nbsp;20</span><span class="small">${t('a day on average, 12 min less than last week', 'im Schnitt pro Tag, 12 min weniger als letzte Woche')}</span></p>${weekChart()}${legend(['var(--accent)', t('with Nuces', 'mit Nuces')], ['#84d1fd', t('free apps', 'freie Apps')])}`, 'two-thirds')
  + box('Apps', [[t('Learning app', 'Lern-App'), 50, 'star'], [t('Audiobooks', 'Hörbücher'), 40, 'music-note'], ['Videos', 30, 'play'], [t('Building game', 'Bauspiel'), 25, 'apps']].map(([n, v, y]) => row(round(y), `${n}<span style="display:block;margin-top:6px">${bar(v)}</span>`, '', val(`${Math.floor((v * 3) / 60)} h ${String((v * 3) % 60).padStart(2, '0')}`))).join(''), 'third')
  + box('Nuces', nutRow('A', 42, 24, 8) + nutRow('S', 44, 12, 20) + nutRow('M', 40, 38, 2) + legend(['var(--accent)', 'Tablet'], ['#84d1fd', t('Pocket money', 'Sackgeld')], ['var(--soft-strong)', t('saved', 'gespart')]), '', `<span class="small">${t('used / received', 'gebraucht / erhalten')}</span>`)
  + box(t('Bookings', 'Buchungen'), row(person('A'), t('30 min of tablet', '30 min Tablet'), t('today 14:02 · Robin', 'heute 14:02 · Robin'), val('−6')) + row(person('M'), t('Given', 'Geschenkt'), t('today 12:10 · Kim', 'heute 12:10 · Kim'), val('+1')) + row(person('S'), t('Pocket money 2.00', 'Sackgeld 2.00'), t('yesterday 18:30 · Kim', 'gestern 18:30 · Kim'), val('−8')) + acts(btn(t('Show all', 'Alle zeigen'), 'plain')));
const go = (lead, a, b, to) => `<button class="row" data-open="${to}">${lead}<span class="text">${a}<span class="small">${b}</span></span>${more}</button>`;
const two = '<span class="pairs"><span class="person" style="--person:#b26a00">R</span><span class="person" style="--person:#1565c0">K</span></span>';
const setupPage = () => box(t('Family', 'Familie'), go(two, t('Parents', 'Eltern'), t('Robin, Kim · may book and change', 'Robin, Kim · dürfen buchen und ändern'), 'parents') + go(person('A'), 'Alex', t('Tablet, laptop · calendar · music', 'Tablet, Laptop · Kalender · Musik'), 'kid') + go(person('S'), 'Sam', t('Tablet · calendar · music', 'Tablet · Kalender · Musik'), 'kid') + go(person('M'), 'Mia', t('Tablet · calendar', 'Tablet · Kalender'), 'kid') + acts(btn(t('Add a child', 'Kind hinzufügen'), '', 'plus')))
  + box(t('Rules for everybody', 'Regeln für alle'), row(round('hazelnut'), t('One Nux', 'Eine Nux'), t('5 minutes or CHF 0.25', '5 Minuten oder CHF 0.25'), more) + row(round('timer-sand'), t('At most a day', 'Höchstens pro Tag'), t('60 minutes', '60 Minuten'), more) + row(round('speaker'), t('Music in the kitchen', 'Musik in der Küche'), t('the fourth time, a break of 10 min', 'beim vierten Mal 10 min Auszeit'), more) + row(round('weather-night'), t('At bedtime', 'Zur Schlafenszeit'), t('Tablet, music and microphone off', 'Tablet, Musik und Mikrofon aus'), more) + row(round('nintendo-switch'), t('Games console', 'Spielkonsole'), t('shared, 60 min a day', 'gehört allen, 60 min pro Tag'), more))
  + box(t('Connections', 'Verbindungen'), row(mark('ok', 1), 'Family Link', t('1 minute ago', 'vor 1 Minute')) + row(mark('ok', 1), t('Calendars', 'Kalender'), t('Cunning Plan, 3 calendars', 'Cunning Plan, 3 Kalender')) + row(mark('ok', 1), 'Music Assistant', t('3 users', '3 Benutzer')) + row(mark('problem', 1), 'Nintendo Switch', t('does not answer', 'antwortet nicht'), btn(t('Look at it', 'Ansehen'))))
  + box(t('This page', 'Diese Seite'), row(round('view-dashboard'), t('In the sidebar', 'In der Seitenleiste'), t('for parents and children', 'für Eltern und Kinder'), more) + humour('Plain words only, and no togas.', 'Nur klare Worte, und keine Toga.'));
const branch = (...x) => `<div class="branch">${x.join('')}</div>`;
const stepper = (v) => `<span class="line" style="gap:8px;flex-wrap:nowrap">${only('minus', t('Less', 'Weniger'))}<span class="value" style="min-width:24px;text-align:center">${v}</span>${only('plus', t('More', 'Mehr'))}</span>`;
const kidSetup = () => back('setup', `${person('A')}<h2 class="grow">${t('Set up Alex', 'Alex einrichten')}</h2>`)
  + box(t('What belongs to Alex', 'Was zu Alex gehört'), row(round('account'), t('User', 'Benutzer'), 'Alex', more) + row(round('shield-check'), 'Family Link', t('Account Alex', 'Konto Alex'), more) + branch(row(s('tablet'), 'Tablet', '', sw(true)), row(s('laptop'), 'Laptop', '', sw(true))) + row(round('calendar-month'), t('Calendar', 'Kalender'), 'Alex', more) + row(round('bed'), t('Room', 'Zimmer'), t('Alex’s room', 'Zimmer Alex'), more) + branch(row(s('microphone'), 'Assistant', '', sw(true)), row(s('speaker'), t('Speaker', 'Lautsprecher'), '', sw(true))) + row(round('music-note'), 'Music Assistant', t('User Alex', 'Benutzer Alex'), more) + row(round('key-chain'), t('At home is known from', 'Zu Hause erkannt durch'), t('Key fob', 'Schlüsselanhänger'), more))
  + '<div class="stack">' + box(t('Rules for Alex', 'Regeln für Alex'), `<div class="row">${round('hazelnut')}<span class="text">${t('Nuces a day', 'Nuces pro Tag')}</span>${stepper(6)}</div>` + row(round('timer-sand'), t('At most a day', 'Höchstens pro Tag'), t('as for everybody, 60 minutes', 'wie bei allen, 60 Minuten'), more) + row(round('weather-night'), t('Bedtime', 'Schlafenszeit'), t('from the calendar', 'aus dem Kalender'), sw(true)))
  + box(t('Protection from Family Link', 'Schutz aus Family Link'), row(round('star'), t('Age for apps', 'Alter für Apps'), t('up to 12', 'bis 12 Jahre'), more) + row(round('web'), t('Websites', 'Webseiten'), t('risky ones are blocked', 'heikle sind gesperrt'), more) + row(round('cart'), t('Purchases', 'Käufe'), t('always ask', 'immer fragen'), more) + row(round('message'), t('Calls and messages', 'Anrufe und Nachrichten'), t('from anybody', 'von allen'), more)) + '</div>';
const parentRow = (l, c, n, line, on) => `<div class="row"><span class="person" style="--person:${c}">${l}</span><span class="text">${n}<span class="small">${line}</span></span>${sw(on)}</div>`;
const parents = () => {
  const may = t('may book, lock and set up', 'darf buchen, sperren und einrichten'), none = t('sees nothing of the children', 'sieht nichts von den Kindern');
  return back('setup', `<h2 class="grow">${t('Parents', 'Eltern')}</h2>`)
    + box(t('Who is in control?', 'Wer hat die Kontrolle?'), parentRow('R', '#b26a00', 'Robin', may, true) + parentRow('K', '#1565c0', 'Kim', may, true) + parentRow('G', '#546e7a', t('Guest', 'Gast'), none, false) + parentRow('K', '#546e7a', t('Kitchen tablet', 'Küchen-Tablet'), none, false))
    + box(t('Good to know', 'Gut zu wissen'), `<p>${t('All users of Home Assistant are listed here, except the children. The children only see their own page and cannot change anything.', 'Hier stehen alle Benutzer aus Home Assistant, ausser den Kindern. Die Kinder sehen nur ihre eigene Seite und können nichts ändern.')}</p>`);
};
const proposal = {
  date: '2027-01-01',
  title: t('Everything about a child in one place', 'Alles zu einem Kind an einem Ort'),
  changes: [
    t('Today: one card per child with everything about that child, spending Nuces included.', 'Heute: eine Karte pro Kind mit allem zu diesem Kind, auch dem Einsetzen.'),
    t('Less text, more symbols.', 'Weniger Text, mehr Symbole.'),
    t('A page per child: devices, the day, music, messages and the latest bookings.', 'Eine Seite pro Kind: Geräte, Tag, Musik, Nachrichten und die letzten Buchungen.'),
    t('A child can have several devices.', 'Ein Kind kann mehrere Geräte haben.'),
    t('Statistics instead of Activity: screen time, apps, Nuces received and used.', 'Statistik statt Aktivität: Bildschirmzeit, Apps, erhaltene und gebrauchte Nuces.'),
    t('The rules move into Setup; the tab Rules is gone.', 'Die Regeln wandern ins Einrichten; der Reiter Regeln fällt weg.'),
    t('Parents and children are chosen on the page from the users of Home Assistant. Only parents can book.', 'Eltern und Kinder wählt man auf der Seite aus den Benutzern von Home Assistant. Buchen dürfen nur die Eltern.'),
    t('Setup shows what belongs to whom.', 'Das Einrichten zeigt, was zu wem gehört.'),
    t('Calendar, room, assistant, music and protection of each child come into Lares.', 'Kalender, Zimmer, Assistant, Musik und Schutz jedes Kindes kommen in Lares zusammen.'),
    t('A little black humour, and the switch I have no sense of humour.', 'Etwas schwarzer Humor und der Schalter «Ich verstehe keinen Humor».'),
  ],
  tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), body: () => status('ok', plain ? t('All is well', 'Alles in Ordnung') : t('Bread and circuses', 'Brot und Spiele'), t('One tablet is on, 20 minutes left', 'Ein Tablet läuft, noch 20 Minuten')) + kidCard('A') + kidCard('S') + kidCard('M') },
    { id: 'stats', sym: 'chart-bar', name: t('Statistics', 'Statistik'), body: stats },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupPage },
    { id: 'child', of: 'today', body: childPage },
    { id: 'kid', of: 'setup', body: kidSetup },
    { id: 'parents', of: 'setup', body: parents },
  ],
};

proposal.on = {
  // The slider for spending says what it would buy.
  input(e) {
    const use = e.target.closest('[data-use]');
    if (!use) return;
    const n = +e.target.value;
    e.target.style.setProperty('--filled', `${((n - 1) / (e.target.max - 1)) * 100}%`);
    use.querySelector('[data-n]').textContent = n;
    use.querySelector('[data-min]').textContent = `${n * 5} min`;
    use.querySelector('[data-chf]').textContent = (n * 0.25).toFixed(2);
  },
};

extension('lares', { ...current, proposal });
}
