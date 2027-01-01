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
const back = wayBack;
const vol = (v) => `<div class="line1">${s('volume-high')}<input type="range" min="0" max="100" value="${v}" style="--filled:${v}%" aria-label="${t('Volume', 'Lautstärke')}"><span class="value">${v}&nbsp;%</span></div>`;
const childPage = () => back('today', `${person('A')}<h2 class="grow">Alex</h2>`, fact('home', t('at home since 13:10', 'zu Hause seit 13:10'), t('Where', 'Wo')))
  + box('Nuces', `<div class="line1"><span class="grow"><span class="number">9</span></span>${minus()}${plus()}</div><div style="margin:8px 0">${choice([`${s('tablet')}Tablet`, `${s('laptop')}Laptop`])}</div>${useBlock('A')}`)
  + box(t('Devices', 'Geräte'), row(round('tablet'), 'Tablet', t('20 of 30 min · 64&nbsp;% battery', '20 von 30 min · 64&nbsp;% Akku'), `<span class="line" style="gap:8px;flex-wrap:nowrap">${stop()}${lock()}</span>`) + row(round('laptop'), 'Laptop', t('no time open · 91&nbsp;% battery', 'keine Zeit offen · 91&nbsp;% Akku'), lock()) + row(round('nintendo-switch'), t('Games console', 'Spielkonsole'), t('shared · 40 min today', 'gehört allen · heute 40 min')))
  + box(t('The day', 'Der Tag'), dayBand([[6, 7, 'var(--asleep)', 'weather-night'], [8, 11.8, '#6d4c41', 'school'], [14, 14.8, 'var(--accent)', 'tablet'], [16.5, 18, '#2e7d32', 'soccer', 1], [20.5, 22, 'var(--asleep)', 'weather-night', 1]], 15) + hours() + row(round('soccer'), t('Football', 'Fussball'), t('16:30 to 18:00 · should be out', '16:30 bis 18:00 · soll weg sein')) + row(round('weather-night'), t('Sleep', 'Schlafen') + quip('Memento mori. And brush your teeth.', 'Memento mori. Und Zähne putzen.'), t('20:30 · tablet, music and microphone go off', '20:30 · Tablet, Musik und Mikrofon gehen aus')) + acts(btn(t('Open calendar', 'Kalender öffnen'), 'plain')))
  + box(t('Music', 'Musik'), row(round('music-note'), t('Audio play, episode 12', 'Hörspiel, Folge 12'), t('in the room', 'im Zimmer'), only('pause', t('Pause', 'Anhalten'))) + vol(35) + row(round('speaker'), t('Kitchen', 'Küche'), t('cut in twice, once more is fine', 'zweimal dazwischengefunkt, einmal geht noch')))
  + box(t('Message', 'Nachricht'), `<div class="field"><span>${t('To Alex', 'An Alex')}</span><span class="input small">${t('Dinner is ready', 'Essen ist fertig')}</span></div><div class="actions">${btn(t('To the tablet', 'Aufs Tablet'), 'main', 'tablet')}${btn(t('To the room', 'Ins Zimmer'), '', 'account-voice')}</div>`)
  + box(t('Latest', 'Zuletzt'), row(round('tablet'), t('30 min of tablet', '30 min Tablet'), '14:02 · Robin', val('−6')) + row(round('hazelnut'), t('Given', 'Geschenkt'), '12:10 · Kim', val('+1')) + row(round('calendar-today'), t('Daily ration', 'Tagesration'), '00:00', val('+6')));
/* Statistics. Today is Thursday, 23 September 2027, 15:00; everything is counted
   from one list of days, so that the sums, the comparison and the apps agree. */
const TODAY = Date.UTC(2027, 8, 23), DAY = 86400000;
const dayAt = (i) => new Date(TODAY + i * DAY);
const indexOf = (y, m, d) => Math.round((Date.UTC(y, m, d) - TODAY) / DAY);
const FIRST = indexOf(2025, 0, 1); // Lares has no older data
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);
const add = (list, get) => list.reduce((x, i) => x + get(i), 0);
const weekday = (i) => (dayAt(i).getUTCDay() + 6) % 7; // 0 is Monday
const MONTH = t('January February March April May June July August September October November December', 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember').split(' ');
const MON = t('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec', 'Jan. Feb. März Apr. Mai Juni Juli Aug. Sept. Okt. Nov. Dez.').split(' ');
const dateOf = (i) => { const d = dayAt(i); return t(`${d.getUTCDate()} ${MON[d.getUTCMonth()]}`, `${d.getUTCDate()}. ${MON[d.getUTCMonth()]}`); };
const dayName = (i) => `${WEEKDAY[weekday(i)]}, ${dateOf(i)}`;
const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const spent = (m) => `${Math.floor(m / 60)}&nbsp;h&nbsp;${String(m % 60).padStart(2, '0')}`;
const hm = (m) => spent(m).replace(/&nbsp;/g, ' ');
const mix = (i, k, n) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return Math.floor((x - Math.floor(x)) * n); };
/* A child on one day: Nuces received and spent (tab: tablet, cash: pocket money). */
const nuces = (k, i) => {
  if (i === 0) return { A: { got: 6, tab: 6, cash: 0 }, S: { got: 6, tab: 0, cash: 0 }, M: { got: 7, tab: 7, cash: 0 } }[k];
  if (i === -1 && k === 'S') return { got: 6, tab: 0, cash: 8 };
  const got = 6 + (mix(i, 1, 9) ? 0 : 1), end = weekday(i) > 4 ? 1 : 0;
  if (k === 'A') return { got, tab: 2 + mix(i, 2, 3) + end, cash: mix(i, 3, 3) };
  if (k === 'S') return { got, tab: mix(i, 4, 3), cash: mix(i, 5, 8) ? 0 : 8 };
  return { got, tab: 4 + mix(i, 6, 3), cash: mix(i, 7, 6) ? 0 : 2 };
};
/* Alex: minutes with Nuces and in free apps. Today 10 of the 30 bought ones are used. */
const minutes = (i) => (i === 0 ? { paid: 10, free: 60 } : { paid: nuces('A', i).tab * 5, free: 30 + mix(i, 8, 9) * 5 + (weekday(i) > 4 ? 25 : 0) + (i < -30 ? 5 : 0) + (i < -365 ? 5 : 0) });
const total = (i) => minutes(i).paid + minutes(i).free;
// Minutes of a day by the hour, from 06 to 21.
const HOURS = range(6, 21);
const hourly = (i) => {
  const { paid, free } = minutes(i), early = Math.min(15, free), noon = Math.min(20, free - early);
  const at = (list) => HOURS.map((h) => list[h] || 0);
  return { paid: at(i === 0 ? { 14: paid } : { 15: Math.min(30, paid), 18: paid - Math.min(30, paid) }), free: at({ 7: early, 12: noon, [i === 0 ? 13 : 17]: free - early - noon }) };
};

const st = { period: 1, off: 0 };
const monthOf = (y, m) => range(indexOf(y, m, 1), Math.min(0, indexOf(y, m + 1, 0)));
// The chosen time: its title, its days, and the days before to compare with.
function stretch() {
  const { period: p, off } = st, known = (days) => (days.length && days[0] >= FIRST ? days : null);
  if (p === 0) return { title: dayName(off), days: [off], before: known([off - 1]), than: off ? t('the day before', 'am Tag davor') : t('all of yesterday', 'gestern den ganzen Tag'), back: off > FIRST };
  if (p === 1) {
    const mon = 7 * off - weekday(0), days = range(mon, Math.min(0, mon + 6)), same = dayAt(mon).getUTCMonth() === dayAt(mon + 6).getUTCMonth();
    return { title: same ? t(`${dayAt(mon).getUTCDate()}–${dateOf(mon + 6)}`, `${dayAt(mon).getUTCDate()}.–${dateOf(mon + 6)}`) : `${dateOf(mon)} – ${dateOf(mon + 6)}`, mon, days, before: known(days.map((i) => i - 7)), than: off ? t('the week before', 'in der Woche davor') : t('last week by Thursday', 'letzte Woche bis Donnerstag'), back: mon - 7 >= FIRST };
  }
  // Month and year open with the last 30 days and 12 months, a step back is a whole one of the calendar.
  if (p === 2 && !off) return { title: t('Last 30 days', 'Letzte 30 Tage'), rolling: true, days: range(-29, 0), before: range(-59, -30), than: t('in the 30 days before', 'in den 30 Tagen davor'), back: true };
  if (p === 2) {
    const a = new Date(Date.UTC(2027, 8 + off, 1)), y = a.getUTCFullYear(), m = a.getUTCMonth(), days = monthOf(y, m);
    const b = new Date(Date.UTC(y, m - 1, 1));
    return { title: `${MONTH[m]} ${y}`, days, before: known(monthOf(b.getUTCFullYear(), b.getUTCMonth())), than: t(`in ${MONTH[b.getUTCMonth()]}`, `im ${MONTH[b.getUTCMonth()]}`), back: days[0] > FIRST };
  }
  if (!off) {
    const cols = range(-3, 8).map((k) => { const a = new Date(Date.UTC(2027, k, 1)); return { y: a.getUTCFullYear(), m: a.getUTCMonth() }; });
    const days = range(indexOf(cols[0].y, cols[0].m, 1), 0);
    return { title: t('Last 12 months', 'Letzte 12 Monate'), rolling: true, cols, days, before: known(days.map((i) => i - 365)), than: t('in the 12 months before', 'in den 12 Monaten davor'), back: true };
  }
  const y = 2027 + off, cols = range(0, 11).map((m) => ({ y, m }));
  return { title: String(y), cols, days: range(indexOf(y, 0, 1), indexOf(y, 11, 31)), before: known(range(indexOf(y - 1, 0, 1), indexOf(y - 1, 11, 31))), than: t(`in ${y - 1}`, `${y - 1}`), back: y > dayAt(FIRST).getUTCFullYear() };
}
const average = (days) => Math.round(add(days, total) / days.length);
function screenTime(x) {
  const label = `${t('Screen time', 'Bildschirmzeit')}: ${x.title}`;
  const chart = (paid, free, more) => bars({ label, n: paid.length, stack: [{ v: paid, c: 'var(--accent)' }, { v: free, c: 'var(--present)' }], ...more });
  const said = (name, paid, free) => (paid + free ? [hm(paid + free), `${name}, ${t(`${clock(paid)} of it with Nuces`, `davon ${clock(paid)} mit Nuces`)}`] : ['', '']);
  const now = average(x.days), diff = x.before ? now - average(x.before) : null;
  const compared = diff == null ? '' : diff === 0 ? t(`, as much as ${x.than}`, `, gleich viel wie ${x.than}`) : t(`, ${Math.abs(diff)} min ${diff < 0 ? 'less' : 'more'} than ${x.than}`, `, ${Math.abs(diff)} min ${diff < 0 ? 'weniger' : 'mehr'} als ${x.than}`);
  const lead = st.period ? t('a day on average', 'im Schnitt pro Tag') : st.off ? t('on this day', 'an diesem Tag') : t('so far today', 'heute bis jetzt');
  const head = stat(spent(now), lead + compared);
  if (st.period === 0) {
    const h = hourly(st.off);
    return head + chart(h.paid, h.free, { labels: [0, 3, 6, 9, 12, 15].map((k) => [k, String(HOURS[k]).padStart(2, '0')]), now: st.off ? undefined : 9, at: 0, read: (k) => said(t(`${HOURS[k]} to ${HOURS[k] + 1}`, `${HOURS[k]} bis ${HOURS[k] + 1} Uhr`), h.paid[k], h.free[k]) });
  }
  if (x.cols) {
    const get = (key) => x.cols.map(({ y, m }) => { const d = monthOf(y, m); return Math.round(add(d, (i) => minutes(i)[key]) / d.length); });
    const paid = get('paid'), free = get('free');
    return head + chart(paid, free, { labels: x.cols.map(({ m }, k) => [k, MON[m]]), current: x.rolling ? 11 : undefined, read: (k) => said(`${MONTH[x.cols[k].m]} ${x.cols[k].y}, ${t('a day', 'pro Tag')}`, paid[k], free[k]) });
  }
  const week = st.period === 1, days = week ? range(x.mon, x.mon + 6) : x.days;
  const get = (key) => days.map((i) => (i > 0 ? 0 : minutes(i)[key]));
  const paid = get('paid'), free = get('free');
  return head + chart(paid, free, { values: week ? days.map((i) => (i > 0 ? '' : clock(total(i)))) : null, labels: week ? DAYS.map((d, k) => [k, d]) : (x.rolling ? [2, 15, 27] : [0, 7, 14, 21, 28].filter((k) => k < days.length)).map((k) => [k, x.rolling ? dateOf(days[k]) : t(`${k + 1}`, `${k + 1}.`)]), current: week && !st.off ? weekday(0) : undefined, read: (k) => said(week ? WEEKDAY[k] : dayName(days[k]), paid[k], free[k]) });
}
// The four most used apps and the rest add up to the screen time.
function apps(x) {
  const all = add(x.days, total);
  const list = [[t('Learning app', 'Lern-App'), 0.31, 'star'], [t('Audiobooks', 'Hörbücher'), 0.24, 'music-note'], ['Videos', 0.19, 'play'], [t('Building game', 'Bauspiel'), 0.15, 'apps']].map(([n, share, y]) => [n, Math.round(all * share), y]);
  list.push([t('Other apps', 'Übrige Apps'), all - list.reduce((a, q) => a + q[1], 0), 'dots-horizontal']);
  return list.map(([n, m, y]) => row(round(y), `${n}${shares([(m / list[0][1]) * 100, 'var(--accent)'])}`, '', val(spent(m)))).join('');
}
const nutRow = (k, days) => {
  const [got, tab, cash] = ['got', 'tab', 'cash'].map((key) => add(days, (i) => nuces(k, i)[key])), of = Math.max(got, tab + cash);
  return `<div class="row">${person(k)}<span class="text">${PEOPLE[k][0]}${shares([(tab / of) * 100, 'var(--accent)'], [(cash / of) * 100, 'var(--present)'])}</span><span class="value">${tab + cash} / ${got}</span></div>`;
};
// The latest bookings of the chosen time.
function bookings(x) {
  const end = x.days[x.days.length - 1];
  const at = (i, time, who) => `${i === 0 ? t('today', 'heute') : i === -1 ? t('yesterday', 'gestern') : dateOf(i)} ${time} · ${who}`;
  const tablet = (k, i, time, who) => { const n = nuces(k, i).tab; return row(person(k), t(`${n * 5} min of tablet`, `${n * 5} min Tablet`), at(i, time, who), val(`−${n}`)); };
  const given = (i) => row(person('M'), t('Given', 'Geschenkt'), at(i, '12:10', 'Kim'), val('+1'));
  const cash = (i) => row(person('S'), t('Pocket money, CHF 2.00', 'Sackgeld, CHF 2.00'), at(i, '18:30', 'Kim'), val('−8'));
  if (end === 0) return tablet('A', 0, '14:02', 'Robin') + tablet('M', 0, '13:05', 'Robin') + given(0) + (st.period ? cash(-1) : '');
  if (st.period === 0) return tablet('A', end, '17:40', 'Robin') + tablet('M', end, '15:15', 'Kim') + (end === -1 ? cash(end) : '');
  return tablet('A', end, '17:40', 'Robin') + given(end - 1) + cash(end - 2);
}
const stats = () => {
  const x = stretch();
  const go = (what) => `data-per="${what === 'back' ? 'step:-1' : what === 'next' ? 'step:1' : `period:${what}`}"`;
  return period(st.period, x.title, chips([t('All', 'Alle'), 'Alex', 'Sam', 'Mia'], [1]), { go, back: x.back, next: st.off < 0 })
    + box(t('Screen time', 'Bildschirmzeit'), screenTime(x) + legend(['var(--accent)', t('with Nuces', 'mit Nuces')], ['var(--present)', t('free apps', 'freie Apps')]), 'two-thirds')
    + box('Apps', apps(x), 'third')
    + box('Nuces', ['A', 'S', 'M'].map((k) => nutRow(k, x.days)).join('') + legend(['var(--accent)', 'Tablet'], ['var(--present)', t('Pocket money', 'Sackgeld')], ['var(--soft-strong)', t('saved', 'gespart')]), '', `<span class="small">${t('used / received', 'gebraucht / erhalten')}</span>`)
    + box(t('Bookings', 'Buchungen'), bookings(x) + acts(btn(t('Show all', 'Alle zeigen'), 'plain')));
};
const two = '<span class="pairs"><span class="person" style="--person:#b26a00">R</span><span class="person" style="--person:#1565c0">K</span></span>';
const saved = () => answer(t('Saved', 'Gespeichert'));
const branch = (...x) => `<div class="branch">${x.join('')}</div>`;
const addKid = () => `<div class="actions"><button class="button" data-open="add-1">${s('plus')}<span>${t('Add a child', 'Kind hinzufügen')}</span></button></div>`;

/* Rules for everybody: one area each, the same rows in the overview and in the steps. */
const RULES = {
  nux: ['hazelnut', t('One Nux', 'Eine Nux'), t('5 minutes or CHF 0.25', '5 Minuten oder CHF 0.25'), () => setting(round('tablet'), t('Worth on the tablet', 'Wert am Tablet'), '', stepper('5 min')) + setting(round('cash'), t('Worth as pocket money', 'Wert als Sackgeld'), '', stepper('CHF 0.25'))],
  limit: ['timer-sand', t('At most a day', 'Höchstens pro Tag'), t('60 minutes per child', '60 Minuten pro Kind'), () => setting(round('timer-sand'), t('At most a day', 'Höchstens pro Tag'), t('time bought with Nuces, per child', 'mit Nuces gekaufte Zeit, pro Kind'), stepper('60 min'))],
  bed: ['weather-night', t('At bedtime', 'Zur Schlafenszeit'), t('tablet, music and microphone off', 'Tablet, Musik und Mikrofon aus'), () => setting(round('tablet'), t('Lock the devices', 'Geräte sperren'), '', sw(true)) + setting(round('music-note'), t('Stop the music', 'Musik anhalten'), '', sw(true)) + setting(round('microphone'), t('Microphone off', 'Mikrofon aus'), t('until the morning', 'bis am Morgen'), sw(true))],
  kitchen: ['speaker', t('Music in the kitchen', 'Musik in der Küche'), t('the fourth time, a break of 10 min', 'beim vierten Mal 10 min Auszeit'), () => setting(round('speaker'), t('Give a break', 'Auszeit geben'), t('when a child keeps changing the music of others', 'wenn ein Kind anderen dauernd die Musik wechselt'), sw(true)) + setting(round('repeat'), t('At which time', 'Beim wievielten Mal'), '', stepper(4)) + setting(round('timer-sand'), t('How long', 'Wie lange'), '', stepper('10 min'))],
  console: ['nintendo-switch', t('Games console', 'Spielkonsole'), t('shared, 60 min a day', 'gehört allen, 60 min pro Tag'), () => setting(round('account-group'), t('Who it belongs to', 'Wem sie gehört'), '', select(t('Who it belongs to', 'Wem sie gehört'), t('All children', 'Allen Kindern'), 'Alex', 'Sam', 'Mia')) + setting(round('timer-sand'), t('At most a day', 'Höchstens pro Tag'), '', stepper('60 min'))],
};
const rulePage = (n, at) => {
  const r = RULES[at.split('-')[1]] || RULES.nux;
  return back('setup', r[1]) + box('', r[3]() + saved(), 'wide');
};
const kidRow = (k, what) => goTo(person(k), PEOPLE[k][0], what, 'kid');
const noKids = () => `<p class="small">${t('No child yet. Here every child gets an account with Nuces, its devices and its rules.', 'Noch kein Kind. Hier bekommt jedes Kind ein Konto mit Nuces, seine Geräte und seine Regeln.')}</p>`;
const setupPage = (n, at) => ways(0, 'start-1')
  + box(t('Family', 'Familie'), goTo(two, t('Parents', 'Eltern'), t('Robin, Kim · may book and change', 'Robin, Kim · dürfen buchen und ändern'), 'parents') + (at === 'setup-empty' ? noKids() : kidRow('A', t('Tablet, laptop · calendar · music', 'Tablet, Laptop · Kalender · Musik')) + kidRow('S', t('Tablet · calendar · music', 'Tablet · Kalender · Musik')) + kidRow('M', t('Tablet · calendar', 'Tablet · Kalender'))) + addKid())
  + box(t('Rules for everybody', 'Regeln für alle'), Object.entries(RULES).map(([id, [sym, a, b]]) => goTo(round(sym), a, b, `rule-${id}`)).join(''))
  + box(t('Connections', 'Verbindungen'), row(mark('ok', 1), 'Family Link', t('1 minute ago', 'vor 1 Minute')) + row(mark('ok', 1), t('Calendars', 'Kalender'), t('Cunning Plan, 3 calendars', 'Cunning Plan, 3 Kalender')) + row(mark('ok', 1), 'Music Assistant', t('3 users', '3 Benutzer')) + row(mark('problem', 1), 'Nintendo Switch', t('does not answer', 'antwortet nicht'), btn(t('Look at it', 'Ansehen'))))
  + thisPage({ cls: '', to: 'parents', who: t('parents and children', 'Eltern und Kinder'), words: ['Plain words only, and no togas.', 'Nur klare Worte, und keine Toga.'] });

/* One child: what belongs to it and its rules. Also the parts of "Add a child". */
const nobody = t('None', 'Keiner');
const picked = (sym, name, note, ...options) => setting(round(sym), name, note, select(name, ...options));
const PART = {
  user: (...o) => picked('account', t('User', 'Benutzer'), t('from Home Assistant', 'aus Home Assistant'), ...o),
  devices: (account, list) => picked('shield-check', 'Family Link', t('account', 'Konto'), account, t('None', 'Keines')) + branch(...list.map(([sym, name, note]) => setting(s(sym), name, note || '', sw(true)))),
  calendar: (name) => picked('calendar-month', t('Calendar', 'Kalender'), t('appointments and bedtime', 'Termine und Schlafenszeit'), name, t('Family', 'Familie'), nobody),
  room: (name) => picked('bed', t('Room', 'Zimmer'), '', name, t('Living room', 'Wohnzimmer'), t('None', 'Keines')) + branch(setting(s('microphone'), 'Assistant', '', sw(true)), setting(s('speaker'), t('Speaker', 'Lautsprecher'), '', sw(true))),
  music: (name) => picked('music-note', 'Music Assistant', t('user', 'Benutzer'), name, nobody),
  home: () => picked('key-chain', t('At home is known from', 'Zu Hause erkannt durch'), '', t('Key fob', 'Schlüsselanhänger'), 'Tablet', t('Nothing', 'Nichts')),
  perDay: (n) => setting(round('hazelnut'), t('Nuces a day', 'Nuces pro Tag'), t('at midnight', 'um Mitternacht'), stepper(n)),
  most: () => picked('timer-sand', t('At most a day', 'Höchstens pro Tag'), '', t('as for everybody (60 min)', 'wie bei allen (60 min)'), '30 min', '45 min', '90 min'),
  bed: () => setting(round('weather-night'), t('Bedtime from the calendar', 'Schlafenszeit aus dem Kalender'), '', sw(true)),
  protect: () => picked('star', t('Age for apps', 'Alter für Apps'), '', t('up to 12', 'bis 12 Jahre'), t('up to 7', 'bis 7 Jahre'), t('up to 16', 'bis 16 Jahre')) + picked('web', t('Websites', 'Webseiten'), '', t('risky ones blocked', 'heikle gesperrt'), t('only allowed ones', 'nur erlaubte')) + picked('cart', t('Purchases', 'Käufe'), '', t('always ask', 'immer fragen'), t('only paid ones', 'nur bei Kosten')) + picked('message', t('Calls and messages', 'Anrufe und Nachrichten'), '', t('from anybody', 'von allen'), t('only contacts', 'nur Kontakte')),
};
const pale = (html) => html.replace('class="row', 'class="row pale');
const heading = (text, html) => `<h3 class="sub">${text}</h3>${html}`;
// What only Home Assistant can do: a quiet way there, at the very end.
const outside = (text) => `<div class="actions wide">${btn(text, 'plain')}</div>`;
const KID_COLORS = ['#c2185b', '#c62828', '#b26a00', '#2e7d32', '#00796b', '#1565c0', '#5e4bb5', '#6d4c41'];
const kidLook = () => back('kid', t('Name and colour', 'Name und Farbe'))
  + box('', `<div class="form">${field('Name', 'Alex')}<div><strong>${t('Colour', 'Farbe')}</strong><div class="colors" role="radiogroup">${KID_COLORS.map((c, i) => `<button role="radio" aria-checked="${i === 0}" aria-label="${c}"><i style="background:${c}"></i></button>`).join('')}</div></div></div><div class="actions end">${opens('kid', t('Cancel', 'Abbrechen'))}${opens('kid', t('Save', 'Speichern'), 'main')}</div>`, 'wide');
/* Like every thing in the settings: name first, then its own settings, below in
   boxes what belongs to it, removing last. */
const kidSetup = (n, at) => back('setup', 'Alex')
  + box('', goTo(person('A'), t('Name and colour', 'Name und Farbe'), 'Alex', 'kidlook') + PART.user('Alex') + PART.perDay(6) + PART.most() + PART.home() + saved(), 'wide')
  + box(t('Devices', 'Geräte'), PART.devices('Alex', [['tablet', 'Tablet'], ['laptop', 'Laptop']]) + heading(t('Not in Lares', 'Nicht in Lares'), pale(setting(s('tablet'), t('Old tablet', 'Altes Tablet'), t('last used in March', 'zuletzt im März gebraucht'), sw(false)))))
  + box(t('Calendar', 'Kalender'), PART.calendar('Alex') + PART.bed())
  + box(t('Room and music', 'Zimmer und Musik'), PART.room(t('Alex’s room', 'Zimmer Alex')) + PART.music('Alex'))
  + box(t('Protection from Family Link', 'Schutz aus Family Link'), PART.protect())
  + (at === 'kid-remove'
    ? box(t('Remove Alex from Lares?', 'Alex aus Lares entfernen?'), `<p>${t('The 9 Nuces and all bookings of Alex are gone then. The devices stay as they are in Family Link. This cannot be undone.', 'Die 9 Nuces und alle Buchungen von Alex sind dann weg. Die Geräte bleiben in Family Link, wie sie sind. Das lässt sich nicht rückgängig machen.')}</p>${acts(opens('kid', t('Keep', 'Behalten')), opens('setup', t('Remove Alex', 'Alex entfernen'), 'danger'))}`, 'wide')
    : `<div class="actions wide">${opens('kid-remove', t('Remove Alex from Lares', 'Alex aus Lares entfernen'), 'plain')}</div>`);

/* Parents and children, chosen from the users of Home Assistant. */
const NEW_USER = t('Add a user in Home Assistant', 'Benutzer in Home Assistant anlegen');
const userRow = (lead, n, line, on) => setting(lead, n, line, sw(on));
const parentRows = () => {
  const may = t('may book, lock and set up', 'darf buchen, sperren und einrichten'), none = t('sees nothing of the children', 'sieht nichts von den Kindern');
  return userRow(ADULT('R', '#b26a00'), 'Robin', may, true) + userRow(ADULT('K', '#1565c0'), 'Kim', may, true) + heading(t('Other users', 'Andere Benutzer'), pale(userRow(ADULT('G', '#546e7a'), t('Guest', 'Gast'), none, false)) + pale(userRow(ADULT('T', '#546e7a'), t('Kitchen tablet', 'Küchen-Tablet'), none, false)));
};
const parents = () => back('setup', t('Parents', 'Eltern'))
  + box(t('Who is in control?', 'Wer hat die Kontrolle?') + quip('Who watches the watchmen?', 'Wer bewacht die Wächter?'), parentRows() + saved())
  + box(t('Good to know', 'Gut zu wissen'), `<p>${t('All users of Home Assistant are listed here, except the children. The children only see their own page and cannot change anything.', 'Hier stehen alle Benutzer aus Home Assistant, ausser den Kindern. Die Kinder sehen nur ihre eigene Seite und können nichts ändern.')}</p>`)
  + outside(NEW_USER);

/* Step by step: the whole setup. */
const SAVED_AT_ONCE = () => `<p class="wide small">${t('Every step is saved at once. You can stop at any time and go on later.', 'Jeder Schritt wird gleich gespeichert. Du kannst jederzeit aufhören und später weitermachen.')}</p>`;
const small = (k, ...rows) => `<div class="group"><p class="line">${person(k)}<strong>${PEOPLE[k][0]}</strong></p>${branch(...rows)}</div>`;
const tick = (sym, name, note, on = true) => setting(s(sym), name, note, sw(on));
const pick = (sym, name, ...options) => setting(s(sym), name, '', select(name, ...options));
const onboarding = (n, at) => {
  const names = [t('Parents', 'Eltern'), t('Children', 'Kinder'), t('Devices', 'Geräte'), t('Everyday life', 'Alltag'), t('Rules', 'Regeln')], all = names.length;
  const step = Math.min(all + 1, Math.max(1, +at.split('-')[1] || 1));
  const top = ways(1, 'start-1', stepOf(step, all)) + steps(names, step, 'start', step > 4 ? [4] : []);
  const ask = (title, why, body, o) => top + (step === 1 ? SAVED_AT_ONCE() : '') + box(title, (why ? `<p class="small">${why}</p>` : '') + body + stepActs(step, all, 'start', o), 'wide');
  if (step > all) {
    const change = (i) => opens(`start-${i}`, t('Change', 'Ändern'));
    return top + status('ok', t('Lares is set up', 'Lares ist eingerichtet'), t('Every child has its first 6 Nuces. The next ones come at midnight.', 'Jedes Kind hat seine ersten 6 Nuces. Die nächsten kommen um Mitternacht.'))
      + box(t('What is set', 'Was eingestellt ist') + quip('What have the Romans ever done for us?', 'Was haben die Römer je für uns getan?'), row(two, t('Parents', 'Eltern'), 'Robin, Kim', change(1)) + row(round('account-group'), t('Children', 'Kinder'), 'Alex, Sam, Mia', change(2)) + row(round('tablet'), t('Devices', 'Geräte'), t('3 tablets, 1 laptop', '3 Tablets, 1 Laptop'), change(3)) + row(round('calendar-month'), t('Everyday life', 'Alltag'), t('left out: calendar, room, music', 'ausgelassen: Kalender, Zimmer, Musik'), opens('start-4', t('Catch up', 'Nachholen'))) + row(round('hazelnut'), t('Rules', 'Regeln'), t('6 Nuces a day, at most 60 min of tablet', '6 Nuces pro Tag, höchstens 60 min Tablet'), change(5)) + acts(opens('today', t('Go to Today', 'Zu Heute'), 'main')), 'wide');
  }
  return [
    () => ask(t('Who is in control?', 'Wer hat die Kontrolle?') + quip('Who watches the watchmen?', 'Wer bewacht die Wächter?'), t('Only they may book, lock and set up.', 'Nur sie dürfen buchen, sperren und einrichten.'), parentRows(), { main: t('Use Robin and Kim', 'Robin und Kim übernehmen') }),
    () => ask(t('Who are the children?', 'Wer sind die Kinder?'), t('These users have an account in Family Link.', 'Diese Benutzer haben ein Konto in Family Link.'), userRow(person('A'), 'Alex', '', true) + userRow(person('S'), 'Sam', '', true) + userRow(person('M'), 'Mia', '', true) + userRow(ADULT('G', '#546e7a'), t('Guest', 'Gast'), t('no account in Family Link', 'kein Konto in Family Link'), false), { main: t('Use 3 children', '3 Kinder übernehmen') }),
    () => ask(t('Which device belongs to whom?', 'Welches Gerät gehört wem?'), t('Read from Family Link. Switch off what Lares should leave alone.', 'Aus Family Link gelesen. Nimm weg, was Lares in Ruhe lassen soll.'), small('A', tick('tablet', 'Tablet', t('used today', 'heute gebraucht')), tick('laptop', 'Laptop', t('used yesterday', 'gestern gebraucht'))) + small('S', tick('tablet', 'Tablet', t('used today', 'heute gebraucht'))) + small('M', tick('tablet', 'Tablet', t('used today', 'heute gebraucht')), tick('tablet', t('Old tablet', 'Altes Tablet'), t('last used in March', 'zuletzt im März gebraucht'), false)), { main: t('Use 4 devices', '4 Geräte übernehmen') }),
    () => ask(t('What else belongs to each child?', 'Was gehört sonst noch zu jedem Kind?'), t('Found by name. Lares needs none of it, but then it knows bedtime, room and music.', 'Nach dem Namen gefunden. Nötig ist nichts davon, aber dann kennt Lares Schlafenszeit, Zimmer und Musik.'), ['A', 'S', 'M'].map((k) => { const who = PEOPLE[k][0]; return small(k, pick('calendar-month', t('Calendar', 'Kalender'), who, nobody), pick('bed', t('Room', 'Zimmer'), t(`${who}’s room`, `Zimmer ${who}`), t('None', 'Keines')), pick('music-note', t('Music', 'Musik'), k === 'M' ? nobody : who, k === 'M' ? who : nobody)); }).join(''), { optional: true }),
    () => ask(t('What applies to everybody?', 'Was gilt für alle?'), t('Nothing is credited or locked before you finish.', 'Gutgeschrieben und gesperrt wird erst, wenn du fertig bist.'), RULES.nux[3]() + PART.perDay(6) + RULES.limit[3]()),
  ][step - 1]();
};

/* Step by step: one more child. */
const adding = (n, at) => {
  const names = [t('Child', 'Kind'), t('Devices', 'Geräte'), t('Calendar', 'Kalender'), t('Room', 'Zimmer'), t('Rules', 'Regeln')], all = names.length;
  const step = Math.min(all + 1, Math.max(1, +at.split('-')[1] || 1));
  const top = back('setup', t('Add a child', 'Kind hinzufügen'), stepOf(step, all)) + steps(names, step, 'add');
  const ask = (title, why, body, o) => top + box(title, `<p class="small">${why}</p>${body}${stepActs(step, all, 'add', o)}`, 'wide');
  if (step > all) {
    const change = (i) => opens(`add-${i}`, t('Change', 'Ändern'));
    return top + status('ok', t('Mia is part of it', 'Mia ist dabei'), t('6 Nuces are there, the next ones come at midnight.', '6 Nuces sind da, die nächsten kommen um Mitternacht.'))
      + box(t('What belongs to Mia', 'Was zu Mia gehört'), row(person('M'), t('User', 'Benutzer'), 'Mia', change(1)) + row(round('tablet'), t('Devices', 'Geräte'), '1 Tablet', change(2)) + row(round('calendar-month'), t('Calendar', 'Kalender'), t('Mia, with bedtime', 'Mia, mit Schlafenszeit'), change(3)) + row(round('bed'), t('Room', 'Zimmer'), t('Mia’s room, with speaker', 'Zimmer Mia, mit Lautsprecher'), change(4)) + row(round('hazelnut'), t('Rules', 'Regeln'), t('6 Nuces a day', '6 Nuces pro Tag'), change(5)) + acts(opens('today', t('Go to Today', 'Zu Heute'), 'main')), 'wide');
  }
  return [
    () => ask(t('Which child is it?', 'Welches Kind ist es?'), t('Users of Home Assistant who are not in Lares yet.', 'Benutzer aus Home Assistant, die noch nicht in Lares sind.'), `<div role="radiogroup">${[['M', 'Mia', t('has an account in Family Link', 'hat ein Konto in Family Link'), 1], ['G', t('Guest', 'Gast'), t('no account in Family Link', 'kein Konto in Family Link'), 0]].map(([k, name, note, on]) => `<button class="row" role="radio" aria-checked="${!!on}">${k === 'M' ? person('M') : ADULT('G', '#546e7a')}<span class="text">${name}<span class="small">${note}</span></span>${on ? s('check-circle') : ''}</button>`).join('')}</div>`, { main: t('Use Mia', 'Mia übernehmen') }) + outside(NEW_USER),
    () => ask(t('Which devices does Mia have?', 'Welche Geräte hat Mia?'), t('Read from Family Link.', 'Aus Family Link gelesen.'), PART.devices('Mia', [['tablet', 'Tablet', t('used today', 'heute gebraucht')]]), { main: t('Use 1 device', '1 Gerät übernehmen') }),
    () => ask(t('Which calendar is Mia’s?', 'Welcher Kalender gehört Mia?'), t('Appointments then stand on Mia’s page, and bedtime comes from it.', 'Termine stehen dann auf Mias Seite, und die Schlafenszeit kommt daraus.'), PART.calendar('Mia') + PART.bed(), { optional: true }),
    () => ask(t('Which room is Mia’s?', 'Welches Zimmer gehört Mia?'), t('For messages into the room and music.', 'Für Nachrichten ins Zimmer und für Musik.'), PART.room(t('Mia’s room', 'Zimmer Mia')) + PART.music('Mia') + PART.home(), { optional: true }),
    () => ask(t('What applies to Mia?', 'Was gilt für Mia?'), t('Nuces and locks start when you finish.', 'Nuces und Sperren beginnen erst mit «Fertig».'), PART.perDay(6) + PART.most()),
  ][step - 1]();
};
const firstTime = () => box('', `<div class="empty">${icon('hass-lares')}<h2>${t('Lares does not know your family yet', 'Lares kennt deine Familie noch nicht')}</h2><p>${t('Five steps. You can stop at any time and go on later.', 'Fünf Schritte. Du kannst jederzeit aufhören und später weitermachen.')}</p><div class="actions" style="justify-content:center">${opens('start-1', t('Step by step', 'Schritt für Schritt'), 'main')}${opens('setup-empty', t('Do it myself', 'Selber einrichten'))}</div></div>`, 'wide');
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
    t('Setup as an overview or step by step: five questions from the parents to the rules, with a summary at the end. What is not needed can be left out.', 'Einrichten als Übersicht oder Schritt für Schritt: fünf Fragen von den Eltern bis zu den Regeln, am Schluss eine Zusammenfassung. Was nicht nötig ist, kann man auslassen.'),
    t('Add a child leads through the same way: child, devices, calendar, room, rules.', '«Kind hinzufügen» führt genauso durch: Kind, Geräte, Kalender, Zimmer, Regeln.'),
    t('Every setting is one row and works at once, without a button to save.', 'Jede Einstellung ist eine Zeile und gilt sofort, ohne Speichern-Knopf.'),
    t('A child is set up like every thing in the other extensions: name and colour first, then its settings, below what belongs to it, removing last. What is switched off stands pale at the end.', 'Ein Kind ist aufgebaut wie jedes Ding in den anderen Erweiterungen: zuerst Name und Farbe, dann seine Einstellungen, darunter, was dazugehört, Entfernen zuletzt. Ausgeschaltetes steht blass am Schluss.'),
    t('Statistics by day, week, month and year. Lares notes the apps itself from the first day on, because Family Link only gives those of today.', 'Statistik nach Tag, Woche, Monat und Jahr. Die Apps schreibt Lares ab dem ersten Tag selbst auf, weil Family Link nur die von heute liefert.'),
    t('A little black humour, and the switch I have no sense of humour.', 'Etwas schwarzer Humor und der Schalter «Ich verstehe keinen Humor».'),
  ],
  tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), body: () => status('ok', plain ? t('All is well', 'Alles in Ordnung') : t('Bread and circuses', 'Brot und Spiele'), t('One tablet is on, 20 minutes left', 'Ein Tablet läuft, noch 20 Minuten')) + kidCard('A') + kidCard('S') + kidCard('M') },
    { id: 'stats', sym: 'chart-bar', name: t('Statistics', 'Statistik'), body: stats },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupPage },
    { id: 'child', of: 'today', body: childPage },
    { id: 'start', of: 'setup', name: t('Step by step', 'Schritt für Schritt'), body: onboarding },
    { id: 'add', of: 'setup', name: t('Add a child', 'Kind hinzufügen'), body: adding },
    { id: 'first', of: 'today', name: t('The first time', 'Beim ersten Mal'), body: firstTime },
    { id: 'rule', of: 'setup', body: rulePage },
    { id: 'kid', of: 'setup', body: kidSetup },
    { id: 'kidlook', of: 'setup', body: kidLook },
    { id: 'parents', of: 'setup', body: parents },
  ],
};

proposal.on = {
  // The statistics: another period, or a step back or on. A tab opens with this week.
  click(e) {
    const b = e.target.closest('button');
    if (b?.dataset.tab) { st.period = 1; st.off = 0; }
    if (!b?.dataset.per) return;
    const [what, v] = b.dataset.per.split(':');
    if (what === 'period') { st.period = +v; st.off = 0; } else st.off += +v;
    return true;
  },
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
