// Lares as approved on 2027-01-02, not built yet. All names, times and values are
// invented.
{
const field = (label, value, hint = '') => `<label class="field"><span>${label}</span><input value="${value}">${hint ? `<span class="small">${hint}</span>` : ''}</label>`;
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
const lares = {
  name: 'Lares', icon: 'hass-lares', side: 'lares',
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

lares.on = {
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

/* ---------- Proposal: faces and nuts on Today, statistics that compare ---------- */
{
const ids = ['A', 'S', 'M'];
const name = (k) => PEOPLE[k][0];
const pv = { variant: 'a', who: 'all', use: { A: 6, S: 6, M: 0 }, dev: { A: 'tablet' } };

/* Three drawn portraits in place of photos. */
const PORTRAIT = {
  A: '<rect width="64" height="64" fill="#f6d5e0"/><path d="M10 64c2-13 11-18 22-18s20 5 22 18z" fill="#37606f"/><rect x="27" y="39" width="10" height="10" rx="4" fill="#dfa77f"/><circle cx="32" cy="29" r="15" fill="#edbb92"/><path d="M16 29c-2-13 6-21 17-21 12 0 18 9 15 21-3-4-4-7-5-10-6 5-15 7-24 5z" fill="#6b4226"/><circle cx="26" cy="30" r="2" fill="#33261f"/><circle cx="38" cy="30" r="2" fill="#33261f"/><path d="M26 36q6 5 12 0" fill="none" stroke="#8a4636" stroke-width="2" stroke-linecap="round"/>',
  S: '<rect width="64" height="64" fill="#cdeae5"/><path d="M10 64c2-13 11-18 22-18s20 5 22 18z" fill="#c75b39"/><rect x="27" y="39" width="10" height="10" rx="4" fill="#8d5a3b"/><g fill="#2b1d16"><circle cx="18" cy="26" r="8"/><circle cx="22" cy="17" r="8"/><circle cx="32" cy="13" r="9"/><circle cx="42" cy="17" r="8"/><circle cx="46" cy="26" r="8"/></g><circle cx="32" cy="30" r="14" fill="#a66d47"/><path d="M19 25c6 0 10-3 13-7 3 4 7 7 13 7l-2-8-11-5-11 5z" fill="#2b1d16"/><circle cx="26" cy="31" r="2" fill="#1d120d"/><circle cx="38" cy="31" r="2" fill="#1d120d"/><path d="M26 37q6 5 12 0" fill="none" stroke="#3d1f12" stroke-width="2" stroke-linecap="round"/>',
  M: '<rect width="64" height="64" fill="#ded8f4"/><circle cx="12" cy="34" r="8" fill="#c4682b"/><circle cx="52" cy="34" r="8" fill="#c4682b"/><path d="M10 64c2-13 11-18 22-18s20 5 22 18z" fill="#3f7d4e"/><rect x="27" y="39" width="10" height="10" rx="4" fill="#e9b48e"/><circle cx="32" cy="29" r="16" fill="#c4682b"/><circle cx="32" cy="32" r="13.500" fill="#f7cba6"/><path d="M18 30c0-12 7-16 14-16s14 4 14 16c-7-1-13-5-15-9-2 5-7 8-13 9z" fill="#c4682b"/><circle cx="26.500" cy="33" r="2" fill="#33261f"/><circle cx="37.500" cy="33" r="2" fill="#33261f"/><path d="M27 39q5 4.500 10 0" fill="none" stroke="#a04a3a" stroke-width="2" stroke-linecap="round"/>',
};
const portrait = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${PORTRAIT[k]}</svg>`;
const face = (k, cls = '') => `<span class="face ${cls}" style="--c:var(--kid-${k})" title="${name(k)}">${portrait(k)}</span>`;

/* The hazelnut in the colours of the icon of Lares. */
const nutArt = (cls = '') => `<svg class="hazel ${cls}" viewBox="-70 -78 140 148" aria-hidden="true"><path class="shell" d="M0 -72C8 -58 24 -54 37 -44C60 -27 67 -2 62 9Q46 -2 31 11Q16 24 0 11Q-16 -2 -31 11Q-46 24 -62 9C-67 -2 -60 -27 -37 -44C-24 -54 -8 -58 0 -72Z"/><path class="cup" d="M-61 23Q-46 38 -31 25Q-16 12 0 25Q16 38 31 25Q46 12 61 23C60 29 58 33 55 38C45 57 22 64 0 64C-22 64 -45 57 -55 38C-58 33 -60 29 -61 23Z"/></svg>`;

/* ----- the data: one ledger and one list of days for every child ----- */
const NOW = { A: { bal: 9, cap: 24, usual: 11 }, S: { bal: 24, cap: 34, usual: 22 }, M: { bal: 0, cap: 16, usual: 6 } };
const LEDGER = {};
ids.forEach((k, n) => {
  const days = new Map();
  let bal = NOW[k].bal;
  for (let i = 0; i >= FIRST; i--) {
    let { got, tab, cash } = nuces(k, i);
    // Backwards from the balance of today, which never was below zero.
    const wish = got + mix(i, 60 + n, 9) - 4 + Math.round((NOW[k].usual - bal) / 4);
    const spend = Math.min(NOW[k].cap - bal + got, Math.max(0, got - bal, wish));
    if (i < -1 || (i === -1 && k !== 'S')) {
      cash = cash && spend >= cash ? cash : 0;
      if (k === 'S' && spend >= 8 && !mix(i, 61, 3)) cash = 8;
      tab = spend - cash;
      if (tab > 12) { cash += tab - 12; tab = 12; }
    }
    days.set(i, { got, tab, cash, bal });
    bal += tab + cash - got;
  }
  LEDGER[k] = days;
});
// Days on which a device did not report: unknown, not zero.
const SILENT = { A: [-10], S: [-16, -15], M: [-2] };
const known = (k, i) => i <= 0 && i >= FIRST && !SILENT[k].includes(i);
// Family Link only tells the apps and hours of today; Lares writes them down since then.
const KEPT = -16;
const kept = (k, i) => i >= KEPT && known(k, i);
const FREE = { A: [30, 9, 25], S: [20, 8, 30], M: [15, 7, 20] }; // base, steps of 5 min, more at the weekend
const use = (k, i) => {
  if (i === 0) return { A: { paid: 10, free: 60 }, S: { paid: 0, free: 0 }, M: { paid: 35, free: 10 } }[k];
  const [base, n, end] = FREE[k];
  return { paid: LEDGER[k].get(i).tab * 5, free: base + mix(i, 20 + ids.indexOf(k), n) * 5 + (weekday(i) > 4 ? end : 0) };
};
const sumUse = (k, i) => use(k, i).paid + use(k, i).free;
// Minutes by the hour, from 06 to 21.
const SLOTS = {
  A: [[7, 16, 17, 12, 19, 15, 18], [9, 14, 15, 10, 17, 19, 11, 16]],
  S: [[17, 16, 18, 12, 19, 15, 7], [10, 16, 11, 17, 15, 9, 19, 14]],
  M: [[12, 15, 16, 7, 17, 18, 14], [8, 9, 14, 16, 10, 17, 15, 18]],
};
const byHour = (k, i) => {
  const list = [...SLOTS[k][weekday(i) > 4 ? 1 : 0]], out = { paid: HOURS.map(() => 0), free: HOURS.map(() => 0) };
  if (i === 0) { // it is 15:00
    const today = { A: [[7, 15, 'free'], [12, 25, 'free'], [13, 20, 'free'], [14, 10, 'paid']], S: [], M: [[7, 10, 'free'], [13, 35, 'paid']] }[k];
    today.forEach(([h, m, kind]) => { out[kind][h - 6] += m; });
    return out;
  }
  const total = { ...use(k, i) };
  let at = mix(i, 31 + ids.indexOf(k), 3);
  for (const kind of ['free', 'paid']) {
    while (total[kind] > 0) {
      const slot = list[at++ % list.length] - 6, room = 45 - out.paid[slot] - out.free[slot];
      const m = Math.min(total[kind], Math.max(0, room), 15 + mix(i + at, 32, 4) * 5);
      out[kind][slot] += m;
      total[kind] -= m;
    }
  }
  return out;
};
const APPS = {
  learn: [t('Learning app', 'Lern-App'), 'star'], audio: [t('Audiobooks', 'Hörbücher'), 'music-note'], video: ['Videos', 'play'],
  build: [t('Building game', 'Bauspiel'), 'apps'], draw: [t('Drawing', 'Zeichnen'), 'palette'], piano: [t('Piano trainer', 'Klaviertrainer'), 'piano'], other: [t('Other apps', 'Übrige Apps'), 'dots-horizontal'],
};
const TASTE = { A: { learn: 30, audio: 22, video: 20, build: 16 }, S: { video: 34, build: 28, piano: 18, audio: 8 }, M: { audio: 36, draw: 30, learn: 14, video: 8 } };
const appsOfDay = (k, i) => {
  const all = sumUse(k, i), out = {};
  let left = all;
  Object.entries(TASTE[k]).forEach(([a, share], n) => { out[a] = Math.min(left, Math.round((all * Math.max(0, share + mix(i, 40 + n, 11) - 5)) / 100)); left -= out[a]; });
  out.other = left;
  return out;
};
const DEVICES = { A: [['tablet', 'Tablet'], ['laptop', 'Laptop']], S: [['tablet', 'Tablet']], M: [['tablet', 'Tablet']] };
const onLaptop = (k, i) => (k !== 'A' ? 0 : i === 0 ? 25 : Math.round((sumUse(k, i) * (15 + mix(i, 50, 30))) / 100));

const avg = (k, days) => { const d = days.filter((i) => known(k, i)); return d.length ? Math.round(add(d, (i) => sumUse(k, i)) / d.length) : null; };
const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0');
const lead = () => (st.period ? t('a day on average', 'im Schnitt pro Tag') : st.off ? t('on this day', 'an diesem Tag') : t('so far today', 'heute bis jetzt'));
const compared = (k, x) => {
  const now = avg(k, x.days), was = x.before ? avg(k, x.before) : null;
  if (now == null || was == null) return t('nothing to compare with', 'kein Vergleich');
  const d = now - was;
  return d === 0 ? t(`as much as ${x.than}`, `gleich viel wie ${x.than}`) : t(`${Math.abs(d)} min ${d < 0 ? 'less' : 'more'} than ${x.than}`, `${Math.abs(d)} min ${d < 0 ? 'weniger' : 'mehr'} als ${x.than}`);
};
const time = (m) => (m == null ? '–' : spent(m));
const noData = () => t('no data', 'keine Daten');
const since = () => t(`Lares has written down apps and hours since ${dateOf(KEPT)}. Older days are missing.`, `Apps und Stunden hält Lares seit dem ${dateOf(KEPT)} fest. Ältere Tage fehlen.`);
const blank = () => `<div class="blank unknown-area"><span>${noData()}</span></div>`;

/* ----- Today ----- */
const OPEN_TIME = { A: { dev: 'tablet', left: 20, of: 30 } };
const ring = (k) => {
  const o = OPEN_TIME[k], d = KIDS[k];
  const said = o ? t(`${o.left} of ${o.of} min open`, `${o.left} von ${o.of} min offen`) : d.locked ? t('locked', 'gesperrt') : t('no time open', 'keine Zeit offen');
  const arc = o ? `<circle class="left" cx="36" cy="36" r="33" pathLength="100" stroke-dasharray="${((o.left / o.of) * 100).toFixed(1)} 100" transform="rotate(${(-90 + (1 - o.left / o.of) * 360).toFixed(1)} 36 36)"/>` : '';
  return `<span class="ringed" style="--c:var(--kid-${k})" role="img" aria-label="${name(k)}: ${said}"><svg class="ring" viewBox="0 0 72 72" aria-hidden="true"><circle class="track" cx="36" cy="36" r="33"/>${arc}</svg><span class="photo">${portrait(k)}</span>${d.locked ? `<span class="badge">${s('lock')}</span>` : ''}</span>`;
};
const owned = (k) => NOW[k].bal;
const deviceRow = (k, [sym, label]) => {
  const o = OPEN_TIME[k]?.dev === sym ? OPEN_TIME[k] : null, locked = KIDS[k].locked;
  const state = o ? t(`${o.left} of ${o.of} min left`, `noch ${o.left} von ${o.of} min`) : locked ? t('locked', 'gesperrt') + quip('You shall not pass', 'Du kannst nicht vorbei') : t('no time open', 'keine Zeit offen');
  return `<div class="device">${s(sym)}<span class="grow"><strong>${label}</strong><span class="small">${state}</span></span>${o ? only('stop', t(`End the time on the ${label}`, `Zeit am ${label} beenden`)) : ''}${only(locked ? 'lock-open-variant' : 'lock', locked ? t(`Unlock ${label}`, `${label} entsperren`) : t(`Lock ${label}`, `${label} sperren`))}</div>`;
};
const picked = (k) => Math.min(pv.use[k], owned(k));
const deviceSym = (k) => (DEVICES[k].length > 1 ? pv.dev[k] : 'tablet');
const spendButtons = (k, n) => {
  const off = n < 1 ? ' aria-disabled="true"' : '';
  return `<div class="pair"><button class="button main"${off}>${s(deviceSym(k))}<span data-min>${n * 5} min</span></button><button class="button"${off}>${s('cash')}<span data-chf>${(n * 0.25).toFixed(2)}</span></button></div>`;
};
const which = (k) => (DEVICES[k].length > 1 ? `<div class="which"><span class="small">${t('On which?', 'Auf welches?')}</span><div class="choice" role="radiogroup" aria-label="${t('Device', 'Gerät')}">${DEVICES[k].map(([sym, label]) => `<button role="radio" aria-checked="${pv.dev[k] === sym}" data-dev="${k}:${sym}">${s(sym)}${label}</button>`).join('')}</div></div>` : '');
const slider = (k) => {
  const max = owned(k), n = picked(k);
  return `<div class="line1" data-slide="${k}"><input type="range" min="1" max="${Math.max(2, max)}" value="${Math.max(1, n)}" ${max < 1 ? 'disabled' : ''} style="--filled:${max < 2 ? 0 : ((n - 1) / (max - 1)) * 100}%" aria-label="${t(`Nuces of ${name(k)} to spend`, `Nuces von ${name(k)} einsetzen`)}"><b class="count-picked" data-n>${n}</b></div>`;
};
const SHOWN = 20;
const nutPick = (k) => {
  const max = owned(k), n = picked(k);
  if (!max) return `<p class="none">${nutArt('off')}<span class="small">${t('No nut left to spend', 'Keine Nuss zum Einsetzen')}</span></p>`;
  const one = (i, cls, body, label) => `<button class="${cls}" role="radio" aria-checked="${n === i}" aria-label="${label}" tabindex="${n === i || (cls.startsWith('more') && n > SHOWN) ? 0 : -1}" data-pick="${k}:${i}">${body}</button>`;
  const nuts = range(1, Math.min(max, SHOWN)).map((i) => one(i, `nutty${i <= n ? ' on' : ''}`, nutArt(i <= n ? '' : 'off'), `${i} Nuces`)).join('');
  const rest = max > SHOWN ? one(max, `more-nuts${n > SHOWN ? ' on' : ''}`, `+${max - SHOWN}`, t(`All ${max} Nuces`, `Alle ${max} Nuces`)) : '';
  return `<div class="nuts" role="radiogroup" aria-label="${t(`Nuces of ${name(k)} to spend`, `Nuces von ${name(k)} einsetzen`)}">${nuts}${rest}</div><p class="small chosen-count" aria-live="polite">${t(`${n} of ${max} chosen`, `${n} von ${max} gewählt`)}</p>`;
};
const spend = (k) => `<div class="spend" data-use>${which(k)}${pv.variant === 'a' ? slider(k) : nutPick(k)}${spendButtons(k, picked(k))}</div>`;
const miniWeek = (k) => {
  const days = range(-6, 0), top = Math.max(60, ...days.filter((i) => known(k, i)).map((i) => sumUse(k, i)));
  const today = sumUse(k, 0);
  return `<button class="mini" data-go="${k}" aria-label="${t(`Screen time of ${name(k)}: ${hm(today)} today. Open the statistics`, `Bildschirmzeit von ${name(k)}: heute ${hm(today)}. Statistik öffnen`)}"><span class="mini-bars" aria-hidden="true">${days.map((i) => `<span class="${known(k, i) ? '' : 'unknown-area'}${i === 0 ? ' now' : ''}">${known(k, i) ? `<i style="height:${((sumUse(k, i) / top) * 100).toFixed(0)}%"></i>` : ''}<b>${DAYS[weekday(i)]}</b></span>`).join('')}</span><span class="mini-value"><span class="small">${t('today', 'heute')}</span><strong>${time(today)}</strong></span>${more}</button>`;
};
const card = (k) => {
  const d = KIDS[k], n = owned(k);
  return box('', `<div class="who">${ring(k)}<div class="grow"><button class="kidname" data-open="child"><h2>${name(k)}</h2>${more}</button>${fact(d.where[0], d.where[1], t('Where', 'Wo'))}</div></div>
  <div class="purse"><span class="grow have" role="img" aria-label="${n} Nuces">${nutArt('big')}<span class="number" aria-hidden="true">${n}</span></span>${only('minus', t(`Take one Nux from ${name(k)}`, `${name(k)} eine Nux wegnehmen`))}${only('plus', t(`Give ${name(k)} one Nux`, `${name(k)} eine Nux geben`))}</div>
  ${spend(k)}<div class="devices">${DEVICES[k].map((x) => deviceRow(k, x)).join('')}</div>${song(k)}
  <div class="foot"><span class="ahead">${fact(d.next[0], d.next[2], d.next[1])}${fact('weather-night', d.bed, t('Bedtime', 'Schlafenszeit'))}</span>${miniWeek(k)}</div>`, 'third kid');
};
const today = () => status('ok', plain ? t('All is well', 'Alles in Ordnung') : t('Bread and circuses', 'Brot und Spiele'), t('One tablet is on, 20 minutes left', 'Ein Tablet läuft, noch 20 Minuten'))
  + `<div class="wide variants"><span class="small">${t('Only in the proposal', 'Nur im Vorschlag')}</span><div class="choice" role="radiogroup" aria-label="${t('Variant', 'Variante')}">${[['a', t('Variant A · slider', 'Variante A · Regler')], ['b', t('Variant B · tap nuts', 'Variante B · Nüsse')]].map(([v, text]) => `<button role="radio" aria-checked="${pv.variant === v}" data-variant="${v}">${text}</button>`).join('')}</div></div>`
  + ids.map(card).join('');

/* ----- Statistics ----- */
const whoLine = () => `<div class="chips whos" role="group" aria-label="${t('Child', 'Kind')}">${[['all', s('account-group'), t('All', 'Alle')], ...ids.map((k) => [k, face(k, 'tiny'), name(k)])].map(([k, pic, text]) => `<button class="chip" aria-pressed="${pv.who === k}" data-who="${k}">${pic}<span>${text}</span></button>`).join('')}</div>`;
const columnsOf = (x) => (x.cols ? x.cols.map(({ y, m }) => ({ days: monthOf(y, m), title: `${MONTH[m]} ${y}`, short: MON[m] }))
  : (st.period === 1 ? range(x.mon, x.mon + 6) : x.days).map((i) => ({ days: [i], title: dayName(i), short: st.period === 1 ? DAYS[weekday(i)] : dateOf(i) })));
const axis = (x, cols) => {
  if (x.cols) return { labels: x.cols.map(({ m }, k) => [k, MON[m]]), current: x.rolling ? 11 : undefined };
  if (st.period === 1) return { labels: DAYS.map((d, k) => [k, d]), current: st.off ? undefined : weekday(0) };
  return { labels: (x.rolling ? [2, 15, 27] : [0, 7, 14, 21, 28].filter((k) => k < cols.length)).map((k) => [k, x.rolling ? dateOf(cols[k].days[0]) : t(`${k + 1}`, `${k + 1}.`)]) };
};
// A value of every column, or null where nothing is known; and which columns are gaps.
const series = (k, cols, get) => cols.map((c) => { const d = c.days.filter((i) => known(k, i)); return d.length ? Math.round(add(d, get) / d.length) : null; });
const gaps = (k, cols) => cols.map((c, n) => (c.days.some((i) => i <= 0) && !c.days.some((i) => known(k, i)) ? n : -1)).filter((n) => n >= 0);
const hourAxis = () => [0, 3, 6, 9, 12, 15].map((k) => [k, String(HOURS[k]).padStart(2, '0')]);
const valueRow = (cells, lead = '') => `<div class="cells">${lead}<span>${cells.join('</span><span>')}</span></div>`;

const tile = (k, x) => {
  const now = avg(k, x.days);
  return `<button class="box third kpi" data-who="${k}">${face(k, 'mid')}<span class="grow"><span class="kpi-name">${name(k)}</span><span class="number">${time(now)}</span><span class="small">${lead()} · ${compared(k, x)}</span></span>${more}</button>`;
};
function together(x) {
  const title = st.period && x.cols ? t('Screen time, a day on average', 'Bildschirmzeit, im Schnitt pro Tag') : t('Screen time', 'Bildschirmzeit');
  const who = (k) => `<p class="of">${face(k, 'tiny')}<strong>${name(k)}</strong></p>`;
  const note = (text) => `<p class="small scale-note">${text}</p>`;
  const gapKey = st.period && ids.some((k) => gaps(k, columnsOf(x)).length) ? `<span><i class="unknown-area"></i>${noData()}</span>` : '';
  if (st.period === 0) {
    const h = ids.map((k) => (kept(k, st.off) ? byHour(k, st.off) : null));
    const top = Math.max(15, ...h.flatMap((q) => (q ? q.paid.map((v, n) => v + q.free[n]) : [])));
    return box(title, note(t('Minutes by the hour, the same scale for all', 'Minuten pro Stunde, gleiche Skala für alle')) + ids.map((k, n) => who(k) + (h[n] ? bars({ label: `${name(k)}, ${x.title}`, n: 16, stack: [{ v: h[n].paid.map((v, j) => v + h[n].free[j]), c: `var(--kid-${k})` }], top, small: true, labels: n === 2 ? hourAxis() : [], now: st.off ? undefined : 9, at: 0, rest: '&nbsp;', read: (j) => [`${h[n].paid[j] + h[n].free[j]} min`, t(`${HOURS[j]} to ${HOURS[j] + 1}`, `${HOURS[j]} bis ${HOURS[j] + 1} Uhr`)] }) : blank())).join('') + (h.some((q) => !q) ? `<p class="small">${since()}</p>` : ''), 'wide multiples');
  }
  const cols = columnsOf(x), data = ids.map((k) => series(k, cols, (i) => sumUse(k, i))), ax = axis(x, cols);
  const top = Math.max(30, ...data.flat().filter((v) => v != null));
  const said = (k, n) => (data[k][n] == null ? ['', ''] : [hm(data[k][n]), `${name(ids[k])}, ${cols[n].title}`]);
  if (st.period === 1) {
    const legendLine = `<div class="legend">${ids.map((k) => `<span>${face(k, 'tiny')}${name(k)}</span>`).join('')}${gapKey}</div>`;
    const chart = bars({ label: `${title}: ${x.title}`, n: 7, side: ids.map((k, n) => ({ v: data[n], c: `var(--kid-${k})` })), top, ...ax, rest: t('The three bars of a day, from the left: Alex, Sam, Mia', 'Die drei Balken eines Tages, von links: Alex, Sam, Mia'), read: (n) => [cols[n].title, ids.map((k, j) => `${name(k)} ${data[j][n] == null ? (cols[n].days[0] > 0 ? '–' : noData()) : clock(data[j][n])}`).join(' · ')] });
    // A gap belongs to one child, not to the day: hatch its bar alone.
    let column = 0;
    const holes = chart.replace(/<span class="column">(.*?)<\/span>(?=<span class="column|<\/div>|<span class="at-now)/g, (all, inner) => {
      const n = column++;
      let j = 0;
      return `<span class="column">${inner.replace(/<i [^>]*><\/i>/g, (bar) => { const k = j++; return data[k][n] == null && cols[n].days[0] <= 0 ? '<i class="unknown-area hole"></i>' : bar; })}</span>`;
    });
    const table = `<div class="table" role="table" aria-label="${title}">${ids.map((k, j) => valueRow(data[j].map((v, n) => (v == null ? (cols[n].days[0] > 0 ? '' : `<i class="unknown-area" aria-label="${noData()}"></i>`) : clock(v))), face(k, 'tiny'))).join('')}</div>`;
    return box(title, `<div class="indent">${holes}</div>${table}${legendLine}`, 'wide week');
  }
  const ask = x.cols ? t('a day', 'pro Tag') : t('that day', 'an dem Tag');
  return box(title, note(`${t('Same scale for all, highest', 'Gleiche Skala für alle, höchster Wert')} ${hm(top)}`) + ids.map((k, n) => who(k) + bars({ label: `${name(k)}: ${x.title}`, n: cols.length, stack: [{ v: data[n], c: `var(--kid-${k})` }], top, small: true, missing: gaps(k, cols), ...ax, labels: n === 2 ? ax.labels : [], rest: '&nbsp;', read: (j) => (data[n][j] == null ? ['', ''] : [hm(data[n][j]), `${cols[j].title}, ${ask}`]) })).join('') + (gapKey ? `<div class="legend">${gapKey}</div>` : ''), 'wide multiples');
}
const totals = (k, days) => Object.fromEntries(['got', 'tab', 'cash'].map((key) => [key, add(days, (i) => LEDGER[k].get(i)[key])]));
const nutsTogether = (x) => {
  const head = `<div class="ledger head" aria-hidden="true"><span></span><span>${t('received', 'erhalten')}</span><span>Tablet</span><span>${t('pocket money', 'Sackgeld')}</span><span>${t('saved', 'gespart')}</span></div>`;
  return box('Nuces', head + ids.map((k) => {
    const { got, tab, cash } = totals(k, x.days), saved = got - tab - cash, of = Math.max(got, tab + cash, 1);
    return `<div class="ledger" role="group" aria-label="${name(k)}: ${t(`${got} received, ${tab} for the tablet, ${cash} for pocket money, ${signed(saved)} saved`, `${got} erhalten, ${tab} für Tablet, ${cash} für Sackgeld, ${signed(saved)} gespart`)}">${face(k)}<span>${got}</span><span>${tab}</span><span>${cash}</span><span>${signed(saved)}</span>${shares([(tab / of) * 100, 'var(--accent)'], [(cash / of) * 100, 'var(--present)'], [(Math.max(0, saved) / of) * 100, 'var(--soft-strong)'])}</div>`;
  }).join('') + legend(['var(--accent)', 'Tablet'], ['var(--present)', t('pocket money', 'Sackgeld')], ['var(--soft-strong)', t('saved', 'gespart')]) + `<p class="small">${t('A minus under “saved” was taken from earlier savings.', 'Ein Minus bei «gespart» kam aus dem Ersparten.')}</p>`);
};
const appSum = (k, days) => {
  const out = {};
  days.filter((i) => kept(k, i)).forEach((i) => Object.entries(appsOfDay(k, i)).forEach(([a, m]) => { out[a] = (out[a] || 0) + m; }));
  return out;
};
const partly = (x) => (x.days[0] < KEPT ? `<p class="small">${since()}</p>` : '');
const appBox = (title, body, x) => box(title, body + partly(x), 'apps-box');
function appsTogether(x) {
  if (x.days[x.days.length - 1] < KEPT) return appBox('Apps', blank(), x);
  const by = ids.map((k) => appSum(k, x.days));
  const list = Object.keys(APPS).filter((a) => a !== 'other').map((a) => [a, by.map((q) => q[a] || 0)]).map(([a, m]) => [a, m, m[0] + m[1] + m[2]]).filter((q) => q[2]).sort((a, b) => b[2] - a[2]).slice(0, 5);
  return appBox('Apps', list.map(([a, m, all]) => row(round(APPS[a][1]), `${APPS[a][0]}${shares(...ids.map((k, n) => [(m[n] / list[0][2]) * 100, `var(--kid-${k})`]))}<span class="users">${ids.filter((k, n) => m[n]).map((k) => face(k, 'tiny')).join('')}</span>`, '', val(spent(all)))).join(''), x);
}
const allPage = (x) => ids.map((k) => tile(k, x)).join('') + together(x) + nutsTogether(x) + appsTogether(x);

/* One child. */
const screenOf = (k, x) => {
  const c = `var(--kid-${k})`;
  const now = avg(k, x.days), head = stat(time(now), `${lead()}, ${compared(k, x)}`);
  const key = legend(['var(--accent)', t('with Nuces', 'mit Nuces')], ['var(--present)', t('free apps', 'freie Apps')], ...(st.period ? [['currentColor', t('average', 'Schnitt'), 'line dashed']] : []), ...(st.period && gaps(k, columnsOf(x)).length ? [['none', noData(), 'unknown-area']] : []));
  const chart = (paid, free, more) => bars({ label: `${t('Screen time', 'Bildschirmzeit')}: ${x.title}`, n: paid.length, stack: [{ v: paid, c: 'var(--accent)' }, { v: free, c: 'var(--present)' }], ...more });
  const said = (title, p, f) => (p == null || !(p + f) ? ['', ''] : [hm(p + f), `${title}, ${t(`${clock(p)} of it with Nuces`, `davon ${clock(p)} mit Nuces`)}`]);
  if (st.period === 0) {
    if (!kept(k, st.off)) return head + blank() + `<p class="small">${since()}</p>`;
    const h = byHour(k, st.off);
    return head + chart(h.paid, h.free, { labels: hourAxis(), now: st.off ? undefined : 9, at: 0, read: (j) => said(t(`${HOURS[j]} to ${HOURS[j] + 1}`, `${HOURS[j]} bis ${HOURS[j] + 1} Uhr`), h.paid[j], h.free[j]) }) + key;
  }
  const cols = columnsOf(x), paid = series(k, cols, (i) => use(k, i).paid), free = series(k, cols, (i) => use(k, i).free);
  const line = now == null ? [] : [{ v: cols.map(() => now), c: 'currentColor', dash: true }];
  const table = st.period === 1 ? `<div class="table one">${valueRow(paid.map((p, n) => (p == null ? '' : clock(p + free[n]))))}</div>` : '';
  return head + chart(paid, free, { ...axis(x, cols), lines: line, missing: gaps(k, cols), read: (j) => said(cols[j].title, paid[j], free[j]) }) + table + key;
};
// Weekday by hour: how long on average, from the days Lares has written down.
const LEVELS = [[0, '0'], [1, '1–9'], [10, '10–19'], [20, '20–29'], [30, '30+']];
const level = (m) => LEVELS.reduce((a, [from], n) => (m >= from ? n : a), 0);
const heat = (k, x) => {
  const days = x.days.filter((i) => i >= KEPT && i <= 0);
  const title = t('When on a device', 'Wann am Gerät');
  if (!days.length) return box(title, blank() + `<p class="small">${since()}</p>`, 'two-thirds');
  const rows = DAYS.map((d, w) => {
    const of = days.filter((i) => weekday(i) === w), ok = of.filter((i) => known(k, i));
    if (!ok.length) return `<span class="day-name">${d}</span>${of.length ? `<span class="gap unknown-area" role="img" aria-label="${WEEKDAY[w]}: ${noData()}"></span>` : `<span class="gap future"></span>`}`;
    const h = ok.map((i) => byHour(k, i));
    return `<span class="day-name">${d}</span>` + HOURS.map((hour, n) => {
      const m = Math.round(add(h, (q) => q.paid[n] + q.free[n]) / h.length);
      const said = `${WEEKDAY[w]}, ${t(`${hour} to ${hour + 1}`, `${hour} bis ${hour + 1} Uhr`)}: ${m} min`;
      return `<button class="cell l${level(m)}" tabindex="${w === 0 && n === 0 ? 0 : -1}" data-cell="${said}" aria-label="${said}" title="${said}"></button>`;
    }).join('');
  }).join('');
  const scale = `<div class="legend">${LEVELS.map(([, text], n) => `<span><i class="cell l${n}"></i>${text}${n === 4 ? ' min' : ''}</span>`).join('')}<span><i class="unknown-area"></i>${noData()}</span></div>`;
  return box(title, `<p class="small readout" aria-live="polite">${t('Minutes per hour. Tap a field.', 'Minuten pro Stunde. Tippe auf ein Feld.')}</p><div class="heat">${rows}<span></span>${HOURS.map((h, n) => `<span class="hour">${n % 3 ? '' : String(h).padStart(2, '0')}</span>`).join('')}</div>${scale}${partly(x)}`, 'two-thirds');
};
function appsOf(k, x) {
  if (x.days[x.days.length - 1] < KEPT) return appBox('Apps', blank(), x);
  const now = appSum(k, x.days), days = (list) => list.filter((i) => kept(k, i)).length;
  const whole = x.before && x.before[0] >= KEPT && days(x.before);
  const was = whole ? appSum(k, x.before) : null;
  const list = Object.entries(now).filter(([, m]) => m).sort((a, b) => (a[0] === 'other') - (b[0] === 'other') || b[1] - a[1]);
  const top = Math.max(...list.map(([, m]) => m));
  const change = (a, m) => {
    if (!was) return '';
    const d = Math.round(m / days(x.days) - (was[a] || 0) / days(x.before));
    return `<span class="small">${signed(d)} min</span>`;
  };
  return appBox('Apps', list.map(([a, m]) => row(round(APPS[a][1]), `${APPS[a][0]}${shares([(m / top) * 100, 'var(--accent)'])}`, '', `<span class="value">${spent(m)}${change(a, m)}</span>`)).join('') + (was ? `<p class="small">${t(`Change: a day on average, against ${x.than}.`, `Veränderung: im Schnitt pro Tag, gegenüber ${x.than}.`)}</p>` : ''), x);
}
const devicesOf = (k, x) => {
  const days = x.days.filter((i) => known(k, i)), all = add(days, (i) => sumUse(k, i)), lap = add(days, (i) => onLaptop(k, i));
  const rows = DEVICES[k].map(([sym, label]) => {
    const m = sym === 'laptop' ? lap : all - lap, share = all ? Math.round((m / all) * 100) : 0;
    return row(round(sym), `${label}${shares([share, 'var(--accent)'])}`, '', `<span class="value">${all ? `${share}&nbsp;%` : '–'}<span class="small">${spent(m)}</span></span>`);
  }).join('');
  return box(t('Devices', 'Geräte'), rows, 'third');
};
const balanceOf = (k, x) => {
  const { got, tab, cash } = totals(k, x.days), end = x.days[x.days.length - 1], bal = LEDGER[k].get(end).bal;
  const head = stat(`${nutArt('inline')}${bal}`, `${end === 0 ? t('in the account', 'auf dem Konto') : t(`in the account on ${dateOf(end)}`, `auf dem Konto am ${dateOf(end)}`)} · ${t(`${got} received, ${tab + cash} spent`, `${got} erhalten, ${tab + cash} ausgegeben`)}`);
  let chart = '';
  if (st.period) {
    const cols = columnsOf(x), ax = axis(x, cols);
    const at = cols.map((c) => { const d = c.days.filter((i) => i <= 0 && i >= FIRST); return d.length ? d[d.length - 1] : null; });
    const stand = at.map((i) => (i == null ? null : LEDGER[k].get(i).bal));
    if (x.cols) {
      chart = bars({ label: t('Balance at the end of each month', 'Kontostand Ende Monat'), n: cols.length, side: [{ v: stand, c: 'var(--accent)' }], ...ax, read: (n) => (stand[n] == null ? ['', ''] : [`${stand[n]} Nuces`, `${t('at the end of', 'Ende')} ${cols[n].title}`]) }) + legend(['var(--accent)', t('balance at the end of the month', 'Kontostand Ende Monat')]);
    } else {
      const ins = at.map((i) => (i == null ? null : LEDGER[k].get(i).got)), outs = at.map((i) => (i == null ? null : LEDGER[k].get(i).tab + LEDGER[k].get(i).cash));
      chart = bars({ label: t('Received, spent and balance', 'Erhalten, ausgegeben und Kontostand'), n: cols.length, side: [{ v: ins, c: 'var(--accent)' }, { v: outs, c: 'var(--present)' }], lines: [{ v: stand, c: 'currentColor' }], ...ax, read: (n) => (stand[n] == null ? ['', ''] : [`${stand[n]} Nuces`, `${cols[n].title}: +${ins[n]}, −${outs[n]}`]) }) + (st.period === 1 ? `<div class="table one balances" role="group" aria-label="${t('Balance by day', 'Kontostand pro Tag')}">${valueRow(stand.map((v) => v ?? ''))}</div>` : '') + legend(['var(--accent)', t('received', 'erhalten')], ['var(--present)', t('spent', 'ausgegeben')], ['currentColor', t('balance', 'Kontostand'), 'line']);
    }
  }
  return box(t('Nuces account', 'Nuces-Konto'), head + chart, 'two-thirds');
};
const bookingsOf = (k, x) => {
  const list = [];
  const when = (i, at) => `${i === 0 ? t('today', 'heute') : i === -1 ? t('yesterday', 'gestern') : dateOf(i)} ${at}`;
  for (let i = x.days[x.days.length - 1]; i >= x.days[0] && list.length < 5; i--) {
    const d = LEDGER[k].get(i), at = (h) => when(i, h);
    if (d.cash) list.push(row(round('cash'), t(`Pocket money, CHF ${(d.cash / 4).toFixed(2)}`, `Sackgeld, CHF ${(d.cash / 4).toFixed(2)}`), `${at('18:30')} · Kim`, val(`−${d.cash}`)));
    if (d.tab) list.push(row(round('tablet'), t(`${d.tab * 5} min of screen time`, `${d.tab * 5} min Bildschirmzeit`), `${at(i === 0 ? '13:05' : '17:40')} · Robin`, val(`−${d.tab}`)));
    if (d.got > 6) list.push(row(round('hazelnut'), t('Given', 'Geschenkt'), `${at('12:10')} · Kim`, val(`+${d.got - 6}`)));
    list.push(row(round('calendar-today'), t('Daily ration', 'Tagesration'), at('00:00'), val(`+${Math.min(6, d.got)}`)));
  }
  return box(t('Latest bookings', 'Letzte Buchungen'), list.slice(0, 5).join('') + acts(btn(t('Show all', 'Alle zeigen'), 'plain')), 'third');
};
const kidPage = (k, x) => box(t('Screen time', 'Bildschirmzeit'), screenOf(k, x), 'two-thirds') + devicesOf(k, x)
  // One day has no weekdays to compare: its hours are the bars above.
  + (st.period ? heat(k, x) : '') + (st.period ? appsOf(k, x).replace('apps-box', 'apps-box third') : appsOf(k, x).replace('apps-box', 'apps-box wide'))
  + balanceOf(k, x) + bookingsOf(k, x);
const statistics = () => {
  const x = stretch();
  const go = (what) => `data-per="${what === 'back' ? 'step:-1' : what === 'next' ? 'step:1' : `period:${what}`}"`;
  return period(st.period, x.title, whoLine(), { go, back: x.back, next: st.off < 0 }) + (pv.who === 'all' ? allPage(x) : kidPage(pv.who, x));
};

lares.proposal = {
  date: '2027-01-02',
  title: t('Faces and nuts on Today, statistics that compare', 'Gesichter und Nüsse auf «Heute», Statistik zum Vergleichen'),
  changes: [
    t('Today: a photo of each child, whose ring runs down with the open time. The Nuces are a coloured hazelnut beside the number. Every device has its own row.', 'Heute: ein Foto jedes Kindes, dessen Ring mit der offenen Zeit abläuft. Die Nuces sind eine farbige Haselnuss neben der Zahl. Jedes Gerät hat eine eigene Zeile.'),
    t('Today: two ways to spend, to switch above the cards: A, a slider with a nut as its handle, or B, nuts to tap.', 'Heute: zwei Arten einzusetzen, oben umschaltbar: A, ein Regler mit einer Nuss als Griff, oder B, Nüsse zum Antippen.'),
    t('Today: a little chart of the last seven days at the foot of each card leads to the statistics of that child.', 'Heute: eine kleine Grafik der letzten sieben Tage unten in jeder Karte führt zur Statistik dieses Kindes.'),
    t('Statistics: “All” compares the children. One child has its own page with hours of the day, apps, devices and the account of Nuces.', 'Statistik: «Alle» vergleicht die Kinder. Ein Kind hat eine eigene Seite mit Tageszeiten, Apps, Geräten und dem Nuces-Konto.'),
    t('Gaps are hatched. Apps and hours exist only from the day Lares started writing them down.', 'Lücken sind schraffiert. Apps und Stunden gibt es erst ab dem Tag, an dem Lares sie festhält.'),
  ],
  tabs: lares.tabs.map((x) => (x.id === 'today' ? { ...x, body: today } : x.id === 'stats' ? { ...x, body: statistics } : x)),
  on: {
    click(e) {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.tab) { st.period = 1; st.off = 0; pv.who = 'all'; return; }
      if (d.cell) { b.closest('.box').querySelector('.readout').textContent = d.cell; return; }
      if (d.variant) pv.variant = d.variant;
      else if (d.who) pv.who = d.who;
      else if (d.pick) { const [k, n] = d.pick.split(':'); pv.use[k] = +n; }
      else if (d.dev) { const [k, sym] = d.dev.split(':'); pv.dev[k] = sym; }
      else if (d.go) { pv.who = d.go; st.period = 1; st.off = 0; tab = 'stats'; }
      else if (d.per) {
        const [what, v] = d.per.split(':');
        if (what === 'period') { st.period = +v; st.off = 0; } else st.off += +v;
      } else return;
      return true;
    },
    input(e) {
      const line = e.target.closest('[data-slide]');
      if (!line) return;
      const k = line.dataset.slide, n = +e.target.value, use = line.closest('[data-use]');
      pv.use[k] = n;
      e.target.style.setProperty('--filled', `${((n - 1) / (e.target.max - 1)) * 100}%`);
      line.querySelector('[data-n]').textContent = n;
      use.querySelector('[data-min]').textContent = `${n * 5} min`;
      use.querySelector('[data-chf]').textContent = (n * 0.25).toFixed(2);
    },
  },
};

// Arrow keys among the nuts to tap and among the fields of "When on a device".
document.addEventListener('keydown', (e) => {
  const b = e.target.closest?.('.ext-lares.is-proposal :is(.nuts button, .heat .cell)');
  if (!b) return;
  const nut = b.matches('.nuts button'), all = [...b.parentElement.querySelectorAll(nut ? 'button' : '.cell')];
  let to;
  if (nut) {
    const [k, n] = b.dataset.pick.split(':'), step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -999, End: 999 }[e.key];
    if (!step) return;
    e.preventDefault();
    // Past the last nut that is drawn, the arrows still go on one by one.
    const next = Math.min(owned(k), Math.max(1, Math.min(pv.use[k], owned(k)) + step));
    pv.use[k] = next;
    const frame = b.closest('.computer, .phone');
    redraw();
    document.querySelector(`.${frame.classList[0]} .nuts [data-pick^="${k}:"][tabindex="0"], .${frame.classList[0]} .nuts [data-pick="${k}:${next}"]`)?.focus();
    return;
  }
  const at = all.indexOf(b), step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -16, ArrowDown: 16 }[e.key];
  if (!step) return;
  e.preventDefault();
  to = all[at + step];
  if (to) { b.tabIndex = -1; to.tabIndex = 0; to.focus(); to.click(); }
});
}

extension('lares', lares);
}
