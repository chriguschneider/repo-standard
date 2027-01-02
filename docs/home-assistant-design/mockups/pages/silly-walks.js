// Silly Walks
{
// What is approved and not built yet carries this tag.
const later = () => ` <span class="later">${t('not built yet', 'noch nicht gebaut')}</span>`;

// The house: at home, asleep, away or holidays. The mockup can be switched.
let house = 'home';
let fixed = false; // the stuck detector was looked at
let asking = false; // "Remove the picture?"
let leaving = 0; // chosen in the dialog "We are leaving"
let visitors = false;
let wrong = ''; // the person whose "That's not right" is open
const corrected = {}; // name: state set by hand
const HOUSE = {
  home: [t('At home', 'Zu Hause'), 'home'],
  asleep: [t('Asleep', 'Schläft'), 'weather-night'],
  away: [t('Away', 'Weg'), 'walk'],
  holidays: [t('Holidays', 'Ferien'), 'walk'],
};
const gone = () => house === 'away' || house === 'holidays';

// Floors by their height, outside last. In a floor: presence sensor, motion
// sensor, only buttons and doors, nothing. A room: symbol, name, state, since,
// rank, and whether somebody sleeps in it at night.
const FLOORS = [
  [t('Upper floor', 'Obergeschoss'), 'home-floor-1', [['bed', t('Bedroom', 'Schlafzimmer'), 'empty', '09:40', 1, true], ['teddy-bear', t("Sam's room", 'Zimmer Sam'), 'empty', '13:10', 1, true], ['teddy-bear', t("Mia's room", 'Zimmer Mia'), 'silent', '15:40', 1, true], ['stairs', t('Landing', 'Treppe'), 'empty', '13:12', 2]]],
  [t('Ground floor', 'Erdgeschoss'), 'home-floor-0', [['sofa', t('Living room', 'Wohnzimmer'), 'in', '14:05', 1], ['desk', t('Studio', 'Atelier'), 'in', '14:40', 1], ['countertop', t('Kitchen', 'Küche'), 'empty', '14:20', 1], ['bathtub', t('Bath', 'Bad'), 'empty', '13:05', 1], ['door', t('Hall', 'Flur'), 'empty', '12:30', 2]]],
  [t('Cellar', 'Keller'), 'home-floor-negative-1', [['washing-machine', t('Laundry', 'Waschküche'), 'unknown', '', 2], ['hammer-screwdriver', t('Hobby room', 'Bastelraum'), 'unknown', '', 3], ['heating-coil', t('Heating', 'Heizung'), 'none', '', 4]]],
  [t('Outdoors', 'Draussen'), 'tree-outline', [['flower', t('Garden', 'Garten'), 'empty', '11:50', 2], ['table-furniture', t('Terrace', 'Terrasse'), 'none', '', 4]]],
];
const stateOf = (r) => {
  const st = r[2];
  if (st === 'silent' || st === 'none') return st;
  if (house === 'asleep') return r[5] ? 'sleep' : st === 'in' ? 'empty' : st;
  return gone() && st === 'in' ? 'empty' : st;
};
const timeOf = (r) => (stateOf(r) === 'sleep' ? '22:30' : stateOf(r) !== r[2] ? (house === 'asleep' ? '22:45' : '14:50') : r[3]);
const ROOMS = Object.fromEntries(FLOORS.flatMap(([, , rooms], f) => rooms.map((r, i) => [`${f}-${i}`, { r, floor: f }])));
const line = (rooms) => {
  const states = rooms.map(stateOf), n = states.filter((x) => STATE[x][1] === 'in').length;
  if (states.every((x) => x === 'none')) return t('no sensor', 'kein Sensor');
  if (n) return `${n} ${t('occupied', 'belegt')}`;
  if (states.every((x) => x === 'empty')) return t('empty', 'leer');
  if (states.every((x) => STATE[x][1] === 'unknown-area')) return t('unknown', 'unbekannt');
  return t('nobody seen', 'niemand gesehen');
};
const floors = () => FLOORS.map(([name, sym, rooms], f) => `<section class="wide"><div class="top"><h2 class="line">${s(sym)}${name}</h2><span class="small">${line(rooms)}</span></div><div class="rooms">${rooms.map((r, i) => room(r[0], r[1], stateOf(r), timeOf(r), `room-${f}-${i}`)).join('')}</div></section>`).join('');

/* ----- Today ----- */
const COLOURS = { Robin: '#1565c0', Kim: '#b26a00', Alex: '#c2185b', Sam: '#00796b', Mia: '#5e4bb5' };
const who = (name) => `<span class="person" style="--person:${COLOURS[name]}">${name[0]}</span>`;
const STATES = { home: t('At home', 'Zu Hause'), asleep: t('Asleep', 'Schläft'), away: t('Away', 'Weg') };
const stateKey = (name) => corrected[name] || (gone() ? 'away' : house === 'asleep' ? 'asleep' : name === 'Alex' ? 'away' : 'home');
const doing = (name) => (gone() && !corrected[name] ? HOUSE[house][0] : STATES[stateKey(name)]);
const tile = (lead, name, text, to) => `<button class="box tile-person" data-open="${to}">${row(lead, name, text)}</button>`;
const people = () => `<section class="wide" aria-label="${t('House and people', 'Haus und Personen')}"><div class="top"><span class="small">${t('House and people', 'Haus und Personen')}${later()}</span></div><div class="people"><button class="box tile-house" data-open="house">${row(round(HOUSE[house][1]), t('House', 'Haus'), HOUSE[house][0], more)}</button>${Object.keys(COLOURS).map((n) => tile(who(n), n, doing(n), `person-${n}`)).join('')}${tile(round('account-multiple'), t('Visitors', 'Besuch'), visitors ? t('Here', 'Da') : t('Nobody', 'Niemand'), 'people')}</div></section>`;
const counts = () => {
  const all = FLOORS.slice(0, 3).flatMap((x) => x[2]).filter((r) => r[2] !== 'none');
  return [all.filter((r) => STATE[stateOf(r)][1] === 'in').length, all.length];
};
const headline = () => {
  const needs = 1 + (fixed ? 0 : 1), [n, all] = counts();
  if (gone()) return [house === 'away' ? t('Away', 'Weg') : t('Holidays', 'Ferien'), house === 'away' ? t('Nobody is there', 'Niemand ist da') : t('Nobody is there until somebody comes home', 'Niemand ist da, bis jemand heimkommt'), house === 'away' ? quip('Ministry closed', 'Ministerium geschlossen') : quip("Where's Kevin?", 'Ist Kevin dabei?')];
  if (house === 'asleep') return [t('Asleep', 'Schläft'), t('Everybody is asleep', 'Alle schlafen'), quip('Good night, John-Boy', 'Gute Nacht, John-Boy')];
  const rooms = t(`${n} of ${all} rooms occupied`, `${n} von ${all} Räumen belegt`);
  if (fixed) return [t('At home', 'Zu Hause'), `${rooms} · ${t('All sensors report', 'Alle Sensoren melden sich')}`, quip('All walks approved', 'Alle Gänge bewilligt')];
  return [t('At home', 'Zu Hause'), `${rooms} · ${needs} ${t('things need you', 'Punkte brauchen dich')}`, ''];
};
// With the silent sensor fixed everything is quiet: "Look at it" does that here.
const needsBox = () => (fixed ? '' : box(t('Needs you', 'Braucht dich'), row(mark('notice', 1), `${t('Laundry motion detector is stuck', 'Bewegungsmelder Waschküche hängt')}${quip('Groundhog Day', 'Und täglich grüsst das Murmeltier')}`, `${t('Reports movement since 3 days.', 'Meldet seit 3 Tagen Bewegung.')}${later()}`, btn(t('Look at it', 'Ansehen'), 'main look')) + row(mark('notice', 1), t("Mia's room sensor is silent", 'Sensor Zimmer Mia ist still'), t('On Upper floor, for 12 min. The others go on.', 'Auf Obergeschoss, seit 12 Min. Die anderen zählen weiter.'), btn(t('Look at it', 'Ansehen'), 'plain look')), 'wide'));
const todayBody = () => {
  const [head, text, q] = headline(), problem = !fixed && house === 'home';
  const undo = gone() || house === 'asleep' ? `<p class="answer wide" role="status">${s('check')}<span>${t('Status changed', 'Status geändert')}${later()}</span><button class="button plain undo">${t('Undo', 'Rückgängig')}</button></p>` : '';
  return status(problem ? 'notice' : 'ok', head, `${text}${q}`) + undo
    + needsBox() + people() + floors()
    + `<p class="wide small">${t('"not built yet": approved, but the page does not have it today.', '«noch nicht gebaut»: freigegeben, aber die Seite hat es heute noch nicht.')}</p>`;
};

/* ----- pages behind Today ----- */
const back = wayBack;
const timeline = (day, extra = '') => `<div class="bar" style="height:16px">${day.map(([w, k]) => `<i class="${['away', 'present', 'unknown-area', 'asleep'][k]}" style="width:${w}%"></i>`).join('')}</div><div class="axis"><span>16:00</span><span>22:00</span><span>04:00</span><span>10:00</span><span>${t('now', 'jetzt')}</span></div>${extra}`;
const SENSORED = { 1: ['radar', t('presence sensor', 'Präsenzsensor')], 2: ['motion-sensor', t('motion detector', 'Bewegungsmelder')], 3: ['gesture-tap', t('button', 'Taste')] };
const PLACES = { '1-0': [t('Sofa', 'Sofa'), true], '1-1': [t('Desk', 'Pult'), true], '1-2': [t('Table', 'Tisch'), false], '1-3': [t('Bathtub', 'Badewanne'), false], '0-0': [t('Bed', 'Bett'), false] };
const roomPage = (key) => {
  const { r, floor } = ROOMS[key] || ROOMS['1-0'], st = stateOf(r), word = STATE[st], [sym, name, , , rank] = r;
  const why = { in: t('Somebody is seen', 'Jemand wird gesehen'), sleep: t('Somebody here is asleep', 'Hier schläft jemand'), empty: t('The sensor sees nobody', 'Der Melder sieht niemanden'), silent: t('Its sensor is silent', 'Der Sensor meldet sich nicht'), unknown: t('No sensor can say it right now', 'Im Moment kann es kein Sensor sagen'), none: t('Nothing here recognises anybody.', 'Hier gibt es nichts, das jemanden erkennt.') }[st];
  const now = st === 'silent' ? `${t('Silent since', 'Still seit')} ${r[3]}` : rank === 1 ? t('Reports', 'Meldet sich') : st === 'in' ? t('On', 'An') : t('Quiet', 'Ruhig');
  let counting = rank > 3 ? `<p>${t('Nothing here recognises anybody.', 'Hier gibt es nichts, das jemanden erkennt.')}</p>`
    : row(s(SENSORED[rank][0]), `${name}: ${SENSORED[rank][1]}`, '', val(key === '2-0' && !fixed ? t('Stuck', 'Hängt') : now));
  if (rank === 2) counting += row(s('door'), `${name}: ${t('door', 'Türe')}`, '', val(t('Quiet', 'Ruhig')));
  if (PLACES[key]) {
    const [pn, on] = PLACES[key], busy = on && st === 'in';
    counting += row(s('crosshairs-gps'), pn, '', val(busy ? `${t('Occupied', 'Belegt')} ${since(r[3])}` : t('Empty', 'Leer')));
  }
  const day = st === 'sleep' ? [[14, 0], [8, 1], [46, 3], [32, 0]] : rank < 3 ? [[22, 1], [34, 0], [9, 1], [18, 0], [17, st === 'silent' ? 2 : word[1] === 'in' ? 1 : 0]] : [[30, 2], [8, 1], [62, 2]];
  const q = st === 'unknown' || st === 'none' ? quip('How not to be seen', 'Gut versteckt') : '';
  const actions = [floor < 2 ? `<button class="button" data-open="plan${floor === 0 ? '-upper' : ''}">${t('On the plan', 'Auf dem Plan')}</button>` : '', rank < 4 || floor < 3 ? `<button class="button" data-open="signals-${key}">${t('Set up', 'Einrichten')}</button>` : ''];
  return back('today', name)
    + `<div class="status wide ${word[1] === 'in' ? 'ok' : st === 'silent' ? 'notice' : ''}" role="status">${roomSymbol(sym, st)}<span><strong>${word[0]} ${st === 'none' || st === 'unknown' ? '' : since(timeOf(r))}${q}</strong>${why}</span></div>`
    + box(`${t('Last 24 hours', 'Letzte 24 Stunden')}${later()}`, timeline(day, legend(['var(--present)', t('occupied', 'belegt')], ...(st === 'sleep' ? [['var(--asleep)', t('asleep', 'schläft')]] : []), ['var(--soft-strong)', t('empty', 'leer')], ...(day.some(([, k]) => k === 2) ? [['none', t('unknown', 'unbekannt'), 'unknown-area', 'border:1px solid var(--secondary-text-color)']] : []))), 'wide')
    + box(t('What counts now', 'Was gerade zählt'), counting + acts(...actions), 'wide');
};
const RULES = [
  [t('Holidays', 'Ferien'), t('Set by hand, until somebody of the household comes home', 'Von Hand, bis jemand vom Haushalt heimkommt'), 'holidays'],
  [t('Away', 'Weg'), t('"We are leaving" was pressed', '«Wir gehen» gedrückt'), 'away'],
  [t('Asleep', 'Schläft'), t('Everybody who is at home sleeps', 'Alle, die zu Hause sind, schlafen'), 'asleep'],
  [t('At home', 'Zu Hause'), t('Somebody is there, also a visitor', 'Jemand ist da, auch Besuch'), 'home'],
  [t('Away', 'Weg'), t('Nobody has been there for 5 minutes', 'Seit 5 Minuten ist niemand da'), ''],
  [t('Unknown', 'Unbekannt'), t('No data to use', 'Keine brauchbaren Daten'), ''],
];
const KEYS = ['home', 'asleep', 'away', 'holidays'];
const housePage = () => back('today', `${t('House', 'Haus')}${later()}`)
  + box('', row(round(HOUSE[house][1]), HOUSE[house][0], { home: t('Since 11:35, Kim came home', 'Seit 11:35, Kim kam heim'), asleep: t('Since 22:45, Robin was the last to fall asleep', 'Seit 22:45, Robin ist zuletzt eingeschlafen'), away: t('Since 14:50, "We are leaving" was pressed', 'Seit 14:50, «Wir gehen» gedrückt'), holidays: t('Since 14:50, set by hand', 'Seit 14:50, von Hand gesetzt') }[house])
    + `<p class="small" style="margin:8px 0">${t('Change status', 'Status ändern')}</p>${choice(KEYS.map((k) => HOUSE[k][0]), KEYS.indexOf(house)).replace('class="choice"', 'class="choice status-choice"')}` + acts(opens('shouse', t('Set up', 'Einrichten'), 'plain')))
  + box(t('Why this status?', 'Warum dieser Status?'), `<p class="small">${t('From top to bottom, the first rule that fits applies.', 'Von oben nach unten, die erste passende Regel gilt.')}</p>` + RULES.map(([a, b, k], i) => row(`<span class="round">${i + 1}</span>`, a, b, k === house ? val(t('applies now', 'gilt jetzt')) : '')).join(''))
  + box(t('Last 24 hours', 'Letzte 24 Stunden'), timeline([[3, 0], [50, 1], [30, 3], [12, 1], [5, gone() ? 0 : house === 'asleep' ? 3 : 1]], legend(['var(--present)', t('at home', 'zu Hause')], ['var(--asleep)', t('asleep', 'schläft')], ['var(--soft-strong)', t('away', 'weg')])), 'wide');
const leavePage = () => `<div class="wide dialog-place"><div class="dialog" role="dialog" aria-label="${t('We are leaving', 'Wir gehen')}"><div class="top"><h2>${t('We are leaving', 'Wir gehen')}${later()}</h2><button class="button round-only" data-open="today" aria-label="${t('Close', 'Schliessen')}">${s('close')}</button></div>${choice([t('Away', 'Weg'), t('Holidays', 'Ferien')], leaving).replace('class="choice"', 'class="choice leave-choice"')}<div class="actions">${`<button class="button" data-open="today">${t('Cancel', 'Abbrechen')}</button>`}${btn(t('Leave', 'Gehen'), 'main go')}</div></div></div>`;

/* ----- People ----- */
const ADULTS = ['Robin', 'Kim'];
const sinceWhen = (name) => (corrected[name] ? '14:52' : gone() ? '14:50' : house === 'asleep' ? (ADULTS.includes(name) ? '22:45' : '20:30') : { Robin: '15:40', Kim: '11:35', Alex: '13:20', Sam: t('yesterday', 'gestern'), Mia: t('yesterday', 'gestern') }[name]);
const reason = (name) => {
  if (corrected[name]) return t('Set by hand', 'Von Hand gesetzt');
  const st = stateKey(name), adult = ADULTS.includes(name);
  if (st === 'away') return adult ? t('Phone has left the Wi-Fi', 'Handy ist nicht mehr im WLAN') : t('Tag is away', 'Anhänger ist weg');
  if (st === 'asleep') return adult ? t('In bed, phone charging', 'Im Bett, Handy lädt') : t('By the plan for the night', 'Nach dem Plan für die Nacht');
  return adult ? t('Phone in the Wi-Fi', 'Handy im WLAN') : t('Tag is here, it may have been left behind', 'Anhänger ist da, kann liegen bleiben');
};
// The last 24 hours of a person, ending in the state of now.
const DAYS = { Robin: [[24, 1], [30, 3], [17, 1], [23, 0]], Kim: [[27, 1], [31, 3], [16, 1], [8, 0]], Alex: [[17, 1], [44, 3], [21, 1]], Sam: [[21, 1], [46, 3]], Mia: [[19, 1], [48, 3]] };
const dayOf = (name) => {
  const used = DAYS[name].reduce((n, [w]) => n + w, 0);
  return [...DAYS[name], [100 - used, { away: 0, home: 1, asleep: 3 }[stateKey(name)]]];
};
const dayLegend = () => legend(['var(--present)', t('at home', 'zu Hause')], ['var(--asleep)', t('asleep', 'schläft')], ['var(--soft-strong)', t('away', 'weg')]);
const personCard = (name) => `<section class="box third"><button class="row" data-open="person-${name}">${who(name)}<span class="text">${name}<span class="small">${doing(name)} ${since(sinceWhen(name))}</span></span>${s({ home: 'home', asleep: 'weather-night', away: 'walk' }[stateKey(name)])}${more}</button><p class="small reason">${reason(name)}</p>${timeline(dayOf(name))}</section>`;
const peoplePage = () => `<p class="wide small">${t('People and visitors', 'Personen und Besuch')}${later()}</p>`
  + Object.keys(COLOURS).map(personCard).join('')
  + box('', row(round('account-multiple'), t('Visitors', 'Besuch'), visitors ? t('Here', 'Da') : t('Nobody', 'Niemand')) + `<p class="small">${t('Visitors count as "somebody is there", but do not end holidays.', 'Besuch zählt als «jemand ist da», beendet aber keine Ferien.')}</p>` + acts(btn(visitors ? t('Visitors have left', 'Besuch ist weg') : t('Visitors are here', 'Besuch ist da'), 'visit')), 'third')
  + `<div class="wide">${dayLegend()}</div>`;
const counts24 = (title, text) => row(mark('ok', 1), title, text);
const personPage = (name) => {
  if (!COLOURS[name]) name = 'Robin';
  const st = stateKey(name), adult = ADULTS.includes(name);
  const now = corrected[name] ? counts24(t('Set by hand', 'Von Hand gesetzt'), `${STATES[st]}, ${t('until something really changes', 'bis wirklich etwas wechselt')}`)
    : st === 'away' ? counts24(adult ? t('Phone not in the Wi-Fi', 'Handy nicht im WLAN') : t('Tag is away', 'Anhänger ist weg'), `${t('Since', 'Seit')} ${sinceWhen(name)}`)
    : counts24(adult ? t('Phone in the Wi-Fi', 'Handy im WLAN') : t('Tag is here', 'Anhänger ist da'), STATES.home)
      + (st !== 'asleep' ? '' : adult ? counts24(t('Bed occupied', 'Bett belegt'), `${t('Since', 'Seit')} 22:40`) + counts24(t('Phone is charging', 'Handy lädt'), `${t('Since', 'Seit')} 22:35`) : counts24(t('Night by the plan', 'Nacht nach Plan'), `${t('Since', 'Seit')} 20:30`));
  const rule = st === 'asleep' ? (adult ? t('Asleep: at home, night, bed occupied for 5 minutes and the phone is charging or the watch reports sleep.', 'Schläft: zu Hause, Nacht, Bett seit 5 Minuten belegt und das Handy lädt oder die Uhr meldet Schlaf.') : t('Asleep: at home and within the sleeping hours of the plan.', 'Schläft: zu Hause und in der Schlafenszeit nach Plan.')) : '';
  const fix = wrong === name
    ? `<p class="small" style="margin-top:12px">${t('What is right?', 'Was stimmt?')}</p>${choice(Object.values(STATES), Object.keys(STATES).indexOf(st)).replace('class="choice"', `class="choice right-choice" data-who="${name}"`)}`
    : acts(btn(t("That's not right", 'Stimmt nicht'), 'wrong'), `<button class="button plain" data-open="sperson-${name}">${t('Set up', 'Einrichten')}</button>`);
  return back('people', `${name}${later()}`)
    + box('', row(who(name), `<strong>${doing(name)}</strong>`, `${t('Since', 'Seit')} ${sinceWhen(name)}, ${reason(name)}`) + fix, 'wide')
    + box(t('Last 24 hours', 'Letzte 24 Stunden'), timeline(dayOf(name), dayLegend()), 'wide')
    + box(t('What counts now', 'Was gerade zählt'), now + (rule ? `<p class="small">${rule}</p>` : ''), 'wide');
};

/* ----- the plans: geometry in units of 1000 x 860, everything invented ----- */
const W = 1000, H = 860;
// A floor: rooms [key, x, y, w, h, name, floor material], places
// [name, x, y, w, h, state], sensors [x, y, angle].
const GROUND = {
  rooms: [
    ['living', 26, 26, 564, 354, t('Living room', 'Wohnzimmer'), 'wood'],
    ['kitchen', 604, 26, 370, 354, t('Kitchen', 'Küche'), 'wood'],
    ['studio', 26, 394, 404, 440, t('Studio', 'Atelier'), 'wood'],
    ['hall', 444, 394, 246, 440, t('Hall', 'Flur'), 'stone'],
    ['bath', 704, 394, 270, 440, t('Bath', 'Bad'), 'tile'],
  ],
  places: [
    [t('Sofa', 'Sofa'), 30, 158, 292, 196, 'on'],
    [t('Table', 'Tisch'), 656, 164, 262, 196, ''],
    [t('Desk', 'Pult'), 30, 640, 272, 194, ''],
    [t('Bathtub', 'Wanne'), 728, 656, 222, 154, ''],
  ],
  sensors: [[26, 130, 0], [974, 96, 180], [26, 520, 0], [974, 560, 180]],
  person: [186, 258], held: [190, 722],
};
const UPPER = {
  rooms: [
    ['bedroom', 26, 26, 430, 808, t('Bedroom', 'Schlafzimmer'), 'wood'],
    ['sam', 470, 26, 504, 350, t("Sam's room", 'Zimmer Sam'), 'wood'],
    ['mia', 470, 390, 504, 300, t("Mia's room", 'Zimmer Mia'), 'wood'],
    ['landing', 470, 704, 504, 130, t('Landing', 'Treppe'), 'wood'],
  ],
  places: [[t('Bed', 'Bett'), 26, 300, 286, 250, ''], [t('Desk', 'Pult'), 720, 150, 220, 160, '']],
  sensors: [[26, 220, 0], [974, 200, 180], [974, 520, 180]],
  person: null, held: null,
};
const fillOf = (key) => {
  if (key === 'mia') return 'unknown';
  if (house === 'asleep') return ['bedroom', 'sam'].includes(key) ? 'in' : '';
  return !gone() && ['living', 'studio'].includes(key) ? 'in' : '';
};
const pct = (x, y) => `left:${(x / W) * 100}%;top:${(y / H) * 100}%`;
let ids = 0; // one document holds several drawings, their ids must differ

// What lies on both drawings: room states, places, sensors, people, names.
const overlay = (floor, id, picture, view) => {
  const live = view === 'live', busy = (st) => st === 'on' && !gone() && house !== 'asleep';
  let g = '';
  for (const [key, x, y, w, h] of floor.rooms) {
    const st = fillOf(key);
    if (live && st === 'in') g += `<rect class="room-in" x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}"/>`;
    if (st === 'unknown') g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#hatch${id})"/>`;
  }
  for (const [x, y, a] of floor.sensors) g += `<g transform="translate(${x} ${y}) rotate(${a})"><path class="fan" d="M0 0 L120 -92 A150 150 0 0 1 120 92 Z" fill="url(#fan${id})"/><circle class="sensor" r="11"/></g>`;
  for (const [, x, y, w, h, st] of floor.places) g += `<rect class="spot${live && busy(st) ? ' on' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${picture ? 14 : 2}"/>`;
  if (live && floor.person && !gone() && house !== 'asleep') g += `<circle class="halo" cx="${floor.person[0]}" cy="${floor.person[1]}" r="36"/><circle class="who" cx="${floor.person[0]}" cy="${floor.person[1]}" r="19"/><circle class="held" cx="${floor.held[0]}" cy="${floor.held[1]}" r="38"/>`;
  return g;
};
const names = (floor) => floor.rooms.map(([key, x, y, , , n]) => `<span class="name room-name" style="${pct(x + 14, y + 14)}">${n}${fillOf(key) === 'unknown' ? ' ?' : ''}</span>`).join('')
  + floor.places.map(([n, x, y]) => `<span class="name place-name" style="${pct(x + 10, y + 10)}">${n}</span>`).join('');
const hatch = (id) => `<pattern id="hatch${id}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="hatch" width="5" height="22"/></pattern><radialGradient id="fan${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="150"><stop class="fan-stop" offset="0" stop-opacity=".4"/><stop class="fan-stop" offset="1" stop-opacity="0"/></radialGradient>`;

// Heat map and coverage: blobs on the plan.
const blob = (x, y, rx, ry, o) => `<ellipse class="blob" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" style="opacity:${o}"/>`;
const heat = (view, id) => {
  if (view === 'heat') return `<g filter="url(#soft${id})">${blob(190, 240, 130, 80, 0.95)}${blob(190, 730, 100, 70, 0.8)}${blob(790, 250, 120, 80, 0.5)}${blob(840, 730, 90, 60, 0.35)}${blob(380, 230, 130, 60, 0.25)}</g><path class="walked" d="M590 200 C480 250 420 240 330 250 M590 330 C560 450 560 560 566 780 M566 520 C480 520 380 560 250 640 M690 520 C730 520 800 500 830 470"/>`;
  return `<g filter="url(#soft${id})">${[[200, 210, 230, 170], [780, 200, 190, 160], [220, 600, 200, 200], [840, 580, 150, 190]].map(([x, y, a, b]) => blob(x, y, a, b, 0.35)).join('')}${blob(200, 220, 150, 110, 0.45)}${blob(210, 640, 120, 120, 0.45)}${blob(800, 230, 110, 90, 0.4)}${blob(190, 240, 80, 60, 0.7)}</g>`;
};

// The drawing as the page makes it from the typed rooms: flat, walls as lines.
const drawn = (floor, view = 'live') => {
  const id = ++ids;
  const rooms = floor.rooms.map(([key, x, y, w, h]) => `<rect class="flat${view === 'live' && fillOf(key) === 'in' ? ' in' : ''}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
  return `<div class="swplan flatplan"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('Plan of the floor', 'Plan des Stockwerks')}"><defs>${hatch(id)}<filter id="soft${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="28"/></filter></defs>${rooms}${view === 'live' ? '' : heat(view, id)}${overlay(floor, id, false, view)}<rect class="outer" x="20" y="20" width="960" height="820"/></svg>${names(floor)}</div>`;
};

/* ----- the picture of a floor, drawn here: seen straight from above ----- */
const box3 = (x, y, w, h, fill, r = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const plant = (x, y, r) => disc(x, y, r * 0.62, '#8a6a4f') + [0, 51, 103, 154, 206, 257, 309].map((a, i) => `<ellipse cx="${x}" cy="${y - r * 0.55}" rx="${r * 0.28}" ry="${r * 0.62}" fill="${i % 2 ? '#5d8a4e' : '#46723c'}" transform="rotate(${a} ${x} ${y})"/>`).join('') + disc(x, y, r * 0.2, '#6f9d5c');
const chair = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${box3(-26, -24, 52, 50, '#5c6f7a', 14)}${box3(-28, 16, 56, 16, '#465761', 8)}</g>`;
const furniture = (id) => {
  const soft = (g) => `<g filter="url(#drop${id})">${g}</g>`;
  const cushion = `url(#cushion${id})`, oak = `url(#oak${id})`, white = `url(#white${id})`;
  return [
    // Living room: rug, sofa, table, sideboard, plant
    box3(96, 150, 300, 200, '#d9cdb8', 10) + box3(110, 164, 272, 172, 'none', 6).replace('fill="none"', 'fill="none" stroke="#b7a68c" stroke-width="4"'),
    soft(box3(72, 176, 104, 168, '#7d93a0', 22) + box3(72, 288, 230, 62, '#7d93a0', 22)),
    box3(104, 184, 64, 50, cushion, 14) + box3(104, 240, 64, 50, cushion, 14) + box3(104, 296, 60, 46, cushion, 14) + box3(170, 298, 62, 44, cushion, 14) + box3(236, 298, 60, 44, cushion, 14) + box3(110, 190, 30, 34, '#e2b56d', 8),
    soft(box3(232, 190, 112, 70, oak, 30)) + disc(270, 222, 13, '#f3efe6') + box3(292, 212, 34, 24, '#b95f4a', 4),
    soft(box3(330, 40, 190, 48, oak, 6)) + box3(362, 48, 126, 12, '#23272b', 3),
    soft(plant(540, 330, 40)),
    // Kitchen: counter, sink, hob, fridge, dining table
    soft(box3(618, 38, 344, 78, '#e7e2d8', 4) + box3(888, 116, 74, 96, '#e7e2d8', 4)),
    box3(640, 50, 92, 54, '#aab4ba', 12) + box3(648, 58, 76, 38, '#8d999f', 10) + disc(686, 52, 8, '#59646b') + box3(774, 46, 98, 62, '#25282c', 6) + [[798, 62], [848, 62], [798, 92], [848, 92]].map(([x, y]) => disc(x, y, 14, '#3e444a')).join(''),
    box3(896, 126, 58, 74, white, 4) + box3(900, 130, 6, 66, '#9aa3a8', 2),
    soft(chair(786, 196, 0) + chair(786, 336, 180) + chair(704, 266, 270) + chair(868, 266, 90)) + soft(disc(786, 266, 66, oak)) + disc(766, 250, 16, '#f4f1ea') + disc(808, 282, 16, '#f4f1ea') + disc(796, 248, 12, '#d6794f'),
    // Studio: bookshelf, desk, easel, plant, day bed
    soft(box3(40, 406, 210, 46, oak, 4)) + Array.from({ length: 15 }, (_, i) => box3(48 + i * 13, 412, 10, 34, ['#a85d48', '#5d7f8c', '#c9a45a', '#6d8a5b', '#8b6d8f'][(i * 3) % 5], 2)).join(''),
    soft(box3(40, 744, 236, 74, oak, 6)) + box3(102, 786, 110, 14, '#23272b', 4) + box3(112, 752, 90, 24, '#cfd5d9', 4) + disc(246, 780, 12, '#f3efe6') + disc(62, 772, 16, '#3a4147') + soft(chair(156, 712, 0)),
    soft(box3(290, 462, 124, 200, '#c9b9a2', 16) + box3(298, 470, 108, 56, white, 12) + box3(298, 540, 108, 114, '#8aa0ab', 10)),
    soft(`<path d="M318 730 L398 706 L412 730 L334 756 Z" fill="#f6f2ea"/><path d="M336 729 q26 -20 56 -6" stroke="#b95f4a" stroke-width="7" fill="none"/><path d="M330 744 L322 790 M400 722 L414 764" stroke="#7a5b3c" stroke-width="7"/>`),
    soft(plant(90, 508, 34)),
    // Hall: stairs, bench, shoes, coat hooks
    soft(box3(560, 410, 116, 210, '#b48a62', 4)) + Array.from({ length: 8 }, (_, i) => box3(560, 410 + i * 26, 116, 22, i % 2 ? '#c49a70' : '#b78d64', 0) + box3(560, 430 + i * 26, 116, 6, '#8d694a', 0)).join(''),
    soft(box3(456, 640, 52, 130, oak, 8)) + box3(464, 652, 36, 46, '#5c6f7a', 10) + box3(464, 712, 36, 46, '#b95f4a', 10),
    soft(disc(660, 792, 20, '#46525a')) + disc(660, 792, 9, '#8b979e'),
    box3(510, 762, 104, 54, '#8f8577', 8),
    // Bath: bathtub, basin, toilet, mat
    soft(box3(734, 668, 228, 152, white, 26)) + box3(750, 684, 196, 120, `url(#water${id})`, 48) + disc(928, 744, 9, '#8e9aa2'),
    soft(box3(892, 408, 70, 128, '#6f5946', 6)) + `<ellipse cx="924" cy="472" rx="26" ry="42" fill="${white}" stroke="#aeb7bc" stroke-width="4"/>` + disc(954, 472, 7, '#8e9aa2'),
    soft(box3(718, 540, 30, 66, white, 6) + `<ellipse cx="776" cy="573" rx="34" ry="27" fill="${white}" stroke="#b9c1c5" stroke-width="4"/>`),
    box3(780, 616, 100, 40, '#7d93a0', 12),
  ].join('');
};
const photo = (floor, view = 'live') => {
  const id = ++ids;
  const grad = (name, a, b, c = '') => `<linearGradient id="${name}${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>${c}</linearGradient>`;
  const planks = (() => {
    const tones = ['#c69a6d', '#bd8f62', '#cda377', '#b8895d', '#c89f74', '#c19467'];
    let p = '';
    for (let i = 0; i < 6; i++) {
      const y = i * 30, cut = (i * 97) % 240;
      p += `<rect x="0" y="${y}" width="${cut}" height="30" fill="${tones[i]}"/><rect x="${cut}" y="${y}" width="${240 - cut}" height="30" fill="${tones[(i + 3) % 6]}"/><path d="M0 ${y + 29.5}H240 M${cut} ${y}v30" stroke="#8a6440" stroke-width="1.2" opacity=".7"/><path d="M${(cut + 40) % 200} ${y + 11}h46 M${(cut + 130) % 200} ${y + 21}h30" stroke="#9c734c" stroke-width="1" opacity=".45"/>`;
    }
    return p;
  })();
  const defs = `<pattern id="wood${id}" width="240" height="180" patternUnits="userSpaceOnUse">${planks}</pattern>`
    + `<pattern id="tile${id}" width="54" height="54" patternUnits="userSpaceOnUse"><rect width="54" height="54" fill="#d8dcdc"/><rect x="2" y="2" width="50" height="50" rx="2" fill="#e6e9e8"/></pattern>`
    + `<pattern id="stone${id}" width="96" height="64" patternUnits="userSpaceOnUse"><rect width="96" height="64" fill="#a9a59c"/><rect x="2" y="2" width="92" height="28" fill="#bdb9b0"/><rect x="-46" y="34" width="92" height="28" fill="#b5b1a8"/><rect x="50" y="34" width="92" height="28" fill="#c1bdb4"/></pattern>`
    + grad('oak', '#c29364', '#8f6440') + grad('cushion', '#9db1bd', '#7891a0') + grad('white', '#ffffff', '#d3d9dc') + grad('water', '#d5eef5', '#a3cbd9')
    + `<linearGradient id="shadeX${id}"><stop offset="0" stop-color="#1c1208" stop-opacity=".42"/><stop offset="1" stop-color="#1c1208" stop-opacity="0"/></linearGradient><linearGradient id="shadeY${id}" x2="0" y2="1"><stop offset="0" stop-color="#1c1208" stop-opacity=".42"/><stop offset="1" stop-color="#1c1208" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="sunlight${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4d2" stop-opacity=".55"/><stop offset="1" stop-color="#fff4d2" stop-opacity="0"/></linearGradient><radialGradient id="lamp${id}"><stop offset="0" stop-color="#ffc06a" stop-opacity=".85"/><stop offset="1" stop-color="#ffc06a" stop-opacity="0"/></radialGradient>`
    + `<filter id="drop${id}" x="-30%" y="-30%" width="180%" height="180%"><feDropShadow dx="12" dy="14" stdDeviation="9" flood-color="#1c1208" flood-opacity=".42"/></filter><filter id="soft${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="28"/></filter>${hatch(id)}`;
  // Walls are what is left between the floors.
  let g = box3(0, 0, W, H, '#4e5960', 8);
  for (const [, x, y, w, h, , material] of floor.rooms) {
    g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${material}${id})"/>`;
    g += `<rect x="${x}" y="${y}" width="34" height="${h}" fill="url(#shadeX${id})"/><rect x="${x}" y="${y}" width="${w}" height="34" fill="url(#shadeY${id})"/>`;
    g += `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" fill="none" stroke="#7d8990" stroke-width="4"/>`;
  }
  // Doors: a gap in the wall, the threshold and the open leaf.
  const door = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#stone${id})"/>`;
  g += door(586, 250, 22, 96) + door(452, 376, 120, 22) + door(426, 476, 22, 96) + door(686, 476, 22, 96) + door(524, 832, 86, 20);
  g += `<path class="leaf" d="M430 572 L342 532" /><path class="leaf" d="M704 476 L790 520"/><path class="leaf" d="M610 832 L600 748"/>`;
  // Windows in the outer wall, with their light on the floor.
  const across = (x, w, y) => `<rect x="${x}" y="${y}" width="${w}" height="18" fill="#bfe0ef"/><path d="M${x} ${y + 9}h${w} M${x + w / 2} ${y}v18" stroke="#eef6f9" stroke-width="4"/>`;
  const along = (y, h, x) => `<rect x="${x}" y="${y}" width="18" height="${h}" fill="#bfe0ef"/><path d="M${x + 9} ${y}v${h} M${x} ${y + h / 2}h18" stroke="#eef6f9" stroke-width="4"/>`;
  g += `<path d="M110 26h190l70 190h-190z M640 26h170l60 150h-170z" fill="url(#sunlight${id})"/>`;
  g += across(110, 190, 4) + across(640, 170, 4) + along(560, 130, 4) + along(250, 90, 978) + across(120, 170, 838);
  g += furniture(id);
  // At night: a blue dusk over everything, warm light from lamps and screens.
  const night = `<g class="night"><rect width="1000" height="860" fill="#0b1636" opacity=".62"/><g style="mix-blend-mode:screen">${[[88, 200, 170, 0.55], [786, 262, 160, 0.75], [120, 756, 170, 0.7], [566, 520, 150, 0.35], [930, 470, 100, 0.5]].map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lamp${id})" opacity="${o}"/>`).join('')}</g><rect x="362" y="48" width="126" height="12" fill="#8fe6ff"/><rect x="102" y="786" width="110" height="14" fill="#8fe6ff"/></g>`;
  return `<div class="swplan photo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('Picture of the floor with rooms and places', 'Bild des Stockwerks mit Räumen und Orten')}"><defs>${defs}</defs>${g}${night}${view === 'live' ? '' : heat(view, id)}${overlay(floor, id, true, view)}</svg>${names(floor)}</div>`;
};

/* ----- Plan ----- */
const FLOORPLANS = [['', t('Ground floor', 'Erdgeschoss'), GROUND], ['-upper', t('Upper floor', 'Obergeschoss'), UPPER]];
const VIEWS = [['', t('Live', 'Live')], ['-heat', t('Heat map', 'Heatmap')], ['-coverage', t('Coverage', 'Abdeckung')]];
const pick = (items, on, label) => `<div class="choice" role="radiogroup" aria-label="${label}">${items.map(([to, name]) => `<button role="radio" aria-checked="${to === on}" data-open="${to}">${name}</button>`).join('')}</div>`;
const dotKey = 'border-radius:50%;width:12px;height:12px';
const liveSide = (floor) => {
  const words = floor.rooms.map(([key, , , , , n]) => [n, { in: t('Occupied', 'Belegt'), unknown: t('Unknown', 'Unbekannt') }[fillOf(key)] || t('Empty', 'Leer'), ROOM_KEY[key]]);
  return legend(['var(--accent)', t('Person', 'Person'), '', dotKey], ['var(--accent-text)', t('Not seen, still there', 'Nicht gesehen, noch da'), '', `background:none;border:2px dashed var(--k);${dotKey}`], ['rgba(132,209,253,.65)', t('Occupied place', 'Belegter Ort'), '', 'border:1px solid var(--accent-text)'], ['rgba(132,209,253,.27)', t('Occupied room', 'Belegter Raum')], ['none', t('Unknown: no sensor available', 'Unbekannt: kein Sensor verfügbar'), 'unknown-area', 'border:1px solid var(--secondary-text-color)'], ['var(--secondary-text-color)', t('Sensor and its direction', 'Sensor und seine Richtung'), '', 'border-radius:50%;width:10px'])
    + `<div><h2>${t('Rooms', 'Räume')}</h2>${words.map(([n, w, key]) => `<button class="row" data-open="room-${key}"><span class="text">${n}</span><span class="small">${w}</span>${more}</button>`).join('')}</div>`;
};
const ROOM_KEY = { living: '1-0', studio: '1-1', kitchen: '1-2', bath: '1-3', hall: '1-4', bedroom: '0-0', sam: '0-1', mia: '0-2', landing: '0-3' };
const swatchKey = (o) => `rgba(68,115,158,${o})`;
const heatSide = () => `<div class="legend-col">${row(sw(true), t('Stayed', 'Aufenthalt'), '30 s … 2 h')}<div class="ramp"></div>${row(sw(true), t('Walked', 'Durchgang'), t('walked through', 'durchgegangen'), '<i class="walk-key"></i>')}<p class="small">${t('since 28 Dec', 'seit 28. Dez.')}</p></div>`;
const coverageSide = (floor) => legend([swatchKey(0.3), t('Seen by 1 sensor', 'Von 1 Sensor gesehen')], [swatchKey(0.6), t('by 2', 'von 2')], [swatchKey(0.95), t('by 3 or more', 'von 3 oder mehr')])
  + `<p class="small">${t('Tap a sensor to see only what it sees.', 'Tippe auf einen Sensor, um nur zu sehen, was er sieht.')}</p><p class="small">${t('The part of the drawn area where somebody has been seen so far. Nobody walks on furniture, so it stays below 100 %.', 'Der Teil der gezeichneten Fläche, auf dem bisher jemand gesehen wurde. Auf Möbeln geht niemand, darum bleibt er unter 100 %.')}</p>`
  + floor.rooms.filter(([k]) => k !== 'hall' && k !== 'landing').map(([, , , , , n], i) => row('', n, '', val(`${[71, 58, 64, 39, 50][i]} %`))).join('');
const planBody = (n, tabName = 'plan') => {
  const parts = tabName.split('-'), f = parts.includes('upper') ? 1 : 0, view = parts.includes('heat') ? 'heat' : parts.includes('coverage') ? 'coverage' : 'live';
  const [suffix, , floor] = FLOORPLANS[f], viewSuffix = view === 'live' ? '' : `-${view}`;
  const image = f === 0 ? photo(floor, view) : drawn(floor, view);
  const note = f === 0 ? `<p class="small">${t('Picture behind the plan', 'Bild hinter dem Plan')}${later()}</p>` : '';
  const side = view === 'live' ? liveSide(floor) : view === 'heat' ? heatSide() : coverageSide(floor);
  return box('', `<div class="planbar">${pick(FLOORPLANS.map(([x, name]) => [`plan${x}${viewSuffix}`, name]), `plan${suffix}${viewSuffix}`, t('Floor', 'Stockwerk'))}${pick(VIEWS.map(([x, name]) => [`plan${suffix}${x}`, name]), `plan${suffix}${viewSuffix}`, t('View', 'Ansicht'))}</div><div class="planbody">${image}<div class="planside">${side}</div></div>${note}`, 'wide');
};

/* ----- Setup ----- */
/* ----- the picture of a floor ----- */
const marks = (a, b) => [a, b].map(([x, y], i) => `<span class="point" style="${pct(x, y)}">${i + 1}</span>`).join('');
const thumb = (night) => `<div class="thumb raw${night ? ' nightly' : ''}">${photo(GROUND).replace(/<span class="name[^<]*<\/span>/g, '')}</div>`;
const signedIn = () => `<p class="small">${t('PNG, JPG or SVG, seen straight from above. Only somebody who is signed in can open the picture.', 'PNG, JPG oder SVG, gerade von oben. Nur wer angemeldet ist, kann das Bild öffnen.')}</p>`;
const picturePage = (tabName) => {
  const upper = tabName.includes('upper');
  const title = `${t('Picture of the floor', 'Bild des Stockwerks')} · ${upper ? t('Upper floor', 'Obergeschoss') : t('Ground floor', 'Erdgeschoss')}`;
  const head = back(upper ? 'floor-0' : 'floor-1', `${title}${later()}`);
  if (upper) return head + box('', `<div class="empty">${icon('hass-silly-walks')}<p>${t('No picture. The plan shows the rooms as drawn.', 'Kein Bild. Der Plan zeigt die Räume wie gezeichnet.')}</p>${btn(t('Choose a picture', 'Bild wählen'), 'main', 'plus')}${signedIn()}</div>`, 'wide');
  const remove = asking
    ? `<p><strong>${t('Remove the picture?', 'Bild entfernen?')}</strong> ${t('The plan looks as before. Your rooms and places stay.', 'Der Plan sieht aus wie vorher. Räume und Orte bleiben.')}</p>${acts(btn(t('Remove picture', 'Bild entfernen'), 'danger keep'), btn(t('Keep it', 'Behalten'), 'keep'))}`
    : acts(btn(t('Remove picture', 'Bild entfernen'), 'ask'));
  const corners = [[26, 26], [974, 834]];
  const strip = (html) => html.replace(/<span class="name[^<]*<\/span>/g, '').replace(/<\/div>$/, `${marks(...corners)}</div>`);
  return head
    + box(t('Two points you know', 'Zwei bekannte Punkte'), `<p class="small">${t('Tap two points whose place you know, for example two corners of rooms: each first on the picture, then on the plan. The picture is then moved and scaled to fit.', 'Tippe zwei Punkte an, deren Lage bekannt ist, zum Beispiel zwei Zimmerecken: jeden zuerst auf dem Bild, dann auf dem Plan. Danach wird das Bild passend geschoben und skaliert.')}</p><div class="pair"><div class="raw"><p class="cap">${t('Picture', 'Bild')}</p>${strip(photo(GROUND))}</div><div><p class="cap">${t('Plan', 'Plan')}</p>${strip(drawn(GROUND))}</div></div>${answer(t('Saved: both points fit', 'Gespeichert: beide Punkte passen'))}`, 'two-thirds')
    + box(t('Pictures', 'Bilder'), `<p class="cap">${t('Day', 'Tag')}</p>${thumb(false)}${acts(btn(t('Choose another', 'Anderes wählen')))}<p class="cap" style="margin-top:16px">${t('Night, if you like', 'Nacht, wenn du willst')}</p>${thumb(true)}${acts(btn(t('Choose another', 'Anderes wählen')))}<p class="small" style="margin:8px 0">${t('Without one, the day picture is also shown at night.', 'Ohne Nachtbild gilt das Tagbild auch in der Nacht.')}</p>${signedIn()}${remove}`, 'third');
};

/* ----- Setup: areas, list and one thing, and step by step ----- */
const built = () => `<p class="wide small">${t('Setup as shown here', 'Einrichten, wie hier gezeigt')}${later()}</p>`;
const link = (text) => `<p class="wide forms-link"><button class="button plain">${text}</button></p>`;
const saved = () => `<div class="wide">${answer(t('Saved', 'Gespeichert'))}</div>`;
const ask = (what, why, yes, to) => `<p><strong>${what}</strong> ${why}</p><div class="actions"><button class="button danger" data-open="${to}"><span>${yes}</span></button>${btn(t('Keep', 'Behalten'), 'keep')}</div>`;
const NEW_HIDDEN = '2-2'; // the heating room is not shown
const signalCount = (r) => (r[4] === 1 ? t('Presence sensor', 'Präsenzsensor') : r[4] === 2 ? t('1 detector', '1 Melder') : r[4] === 3 ? t('2 signals', '2 Signale') : t('No signal', 'Kein Signal'));
const roomRow = (r, key, f) => goTo(round(r[0]), r[1], `${signalCount(r)}${f === 3 ? ` · ${t('outdoors', 'draussen')}` : ''}`, `setroom-${key}`);

const setupBody = () => ways(0, 'start-1') + built()
  + `<div class="two-thirds col">${box(t('Areas', 'Bereiche'), [
    ['sofa', t('Rooms', 'Räume'), t('14 rooms, 9 with detectors, 1 not shown', '14 Räume, 9 mit Meldern, 1 nicht angezeigt'), 'srooms'],
    ['floor-plan', t('Floors and plan', 'Stockwerke und Plan'), t('4 floors, 2 with a plan, 1 picture', '4 Stockwerke, 2 mit Plan, 1 Bild'), 'sfloors'],
    ['account-group', t('People', 'Personen'), t('5 people, 2 with a sleep signal', '5 Personen, 2 mit Schlaf-Zeichen'), 'spersons'],
    ['home', t('House', 'Haus'), t('Away after 5 minutes', 'Weg nach 5 Minuten'), 'shouse'],
  ].map(([sym, a, b, to]) => goTo(round(sym), a, b, to)).join(''))}${box(t('Connections', 'Verbindungen'), row(mark('notice', 1), t('Presence sensors', 'Präsenzsensoren'), t('6 answer, 1 is silent: Upper floor', '6 melden sich, 1 ist still: Obergeschoss')))}</div>`
  + thisPage({ to: 'seers', who: t('Everybody but Sam', 'Alle ausser Sam'), words: ['Plain words only, and no silly walks.', 'Nur klare Worte, und keine albernen Gänge.'] });

const roomsList = () => wayBack('setup', t('Rooms', 'Räume')) + built()
  + FLOORS.map(([name, , rooms], f) => box(name, rooms.map((r, i) => (`${f}-${i}` === NEW_HIDDEN ? '' : roomRow(r, `${f}-${i}`, f))).join(''))).join('')
  + box(t('Not shown', 'Nicht angezeigt'), `<div class="pale">${roomRow(FLOORS[2][2][2], NEW_HIDDEN, 2)}</div>`)
  + box('', btn(t('Take over detectors', 'Melder übernehmen')) + `<p class="small" style="margin-top:8px">${t('Every room that was never set up counts its motion and presence detectors.', 'Jeder noch nie eingerichtete Raum zählt seine Bewegungs- und Präsenzmelder.')}</p>`, 'wide')
  + link(t('Add an area in Home Assistant', 'Bereich in Home Assistant hinzufügen'));

const signalRow = (name, now, role, min) => `<div class="signal-set">${row(s('radar'), name, now, btn(t('Remove', 'Entfernen')))}${setting('', t('Role', 'Rolle'), '', choice([t('Somebody is there', 'Jemand da'), t('Only holds', 'Hält nur')], role))}${setting('', t('Goes on counting', 'Zählt noch'), '', stepper(`${min} ${t('min', 'Min.')}`))}</div>`;
const roomSet = (key, from) => {
  const { r, floor } = ROOMS[key] || ROOMS['2-1'];
  const drawnRoom = r[4] === 1;
  return wayBack(from, r[1]) + built()
    + box(t('On the page', 'Auf der Seite'), setting('', t('Show', 'Zeigen'), t('Not shown, it does not count', 'Nicht angezeigt zählt er auch nicht'), sw(key !== NEW_HIDDEN)) + setting('', t('Outdoors', 'Draussen'), t('Stands at the end and does not count for the floor', 'Steht zuletzt und zählt nicht zum Stockwerk'), sw(floor === 3)), 'wide')
    + box(t('How do you know somebody is here?', 'Woran erkennt man, dass jemand da ist?'), (r[4] === 4 ? `<p>${t('Nothing is set for this room. It shows as No sensor.', 'Für diesen Raum ist nichts eingetragen. Er erscheint als «Kein Sensor».')}</p>` : signalRow(`${r[1]}: ${t('button', 'Taste')}`, t('Now: Off', 'Jetzt: Aus'), 0, 20) + signalRow(`${r[1]}: ${t('light', 'Licht')}`, t('Now: Off', 'Jetzt: Aus'), 1, 60))
      + acts(btn(t('Add a signal', 'Signal hinzufügen'), '', 'plus')) + `<p class="small">${drawnRoom ? t('The presence sensor decides here, these signals only hold.', 'Hier entscheidet der Präsenzsensor, diese Signale halten nur.') : t('Somebody is there makes the room occupied. Only holds extends it, but never starts it (a light can be forgotten).', 'Jemand da macht den Raum belegt. Hält nur verlängert, macht ihn aber nie von selbst belegt (ein Licht kann vergessen gehen).')}</p>` + answer(t('Saved', 'Gespeichert')), 'two-thirds')
    + box(t('The last 24 hours like this', 'So wären die letzten 24 Stunden'), timeline([[40, 2], [6, 1], [28, 2], [10, 1], [16, 2]]) + legend(['var(--present)', t('somebody there', 'jemand da')], ['var(--soft-strong)', t('empty', 'leer')]), 'third')
    + link(t('Name and symbol: change the area in Home Assistant', 'Name und Symbol: Bereich in Home Assistant ändern'));
};

const PLAN_FLOORS = [1, 0]; // ground and upper floor have a plan
const floorLine2 = (f) => [t('Plan, no picture', 'Plan, kein Bild'), t('Plan, picture for day and night', 'Plan, Bild für Tag und Nacht'), t('No plan', 'Ohne Plan'), t('No plan', 'Ohne Plan')][f];
const floorsList = () => wayBack('setup', t('Floors and plan', 'Stockwerke und Plan')) + built()
  + box('', FLOORS.map(([name, sym], f) => goTo(round(sym), name, floorLine2(f), `floor-${f}`)).join(''), 'wide')
  + link(t('Add a floor with sensors in Home Assistant', 'Stockwerk mit Sensoren in Home Assistant hinzufügen'));
const sensorRow = (name, silent) => row(mark(silent ? 'notice' : 'ok', 1), name, silent ? t('Silent since 15:40', 'Still seit 15:40') : t('Answers', 'Meldet sich'));
const oneFloor = (id) => {
  const f = Math.min(3, Math.max(0, +id.split('-')[1] || 0)), [name, , rooms] = FLOORS[f], plan = PLAN_FLOORS.includes(f);
  const floor = f === 1 ? GROUND : UPPER;
  return wayBack('sfloors', name) + built()
    + box('', (plan ? row('', t('Name', 'Name'), t('A floor with a plan is always shown.', 'Ein Stockwerk mit Plan wird immer gezeigt.'), val(name))
      + goTo('', t('Picture of the floor', 'Bild des Stockwerks'), f === 1 ? t('day and night', 'Tag und Nacht') : t('none', 'keins'), f === 1 ? 'picture-ground' : 'picture-upper')
      : row('', t('Name', 'Name'), '', val(name)) + setting('', t('Show floor', 'Stockwerk zeigen'), t(`${rooms.length} rooms`, `${rooms.length} Räume`), sw(true))), 'wide')
    + (plan ? box(t('Sensors', 'Sensoren'), floor.sensors.map((_, i) => sensorRow(`${t('Sensor', 'Sensor')} ${i + 1}`, f === 0 && i === 2)).join(''))
      + box(t('Places', 'Orte'), floor.places.map(([n]) => row(s('crosshairs-gps'), n)).join('')) : '')
    + link(plan ? t('Change name, sensors and places in Home Assistant', 'Name, Sensoren und Orte in Home Assistant ändern') : t('Change the name in Home Assistant', 'Name in Home Assistant ändern'));
};

const SLEEPS = { Robin: true, Kim: true };
const personLine = (n) => [ADULTS.includes(n) ? '' : t('signal can stay behind', 'Signal kann liegen bleiben'), SLEEPS[n] ? t('sleep signal', 'Schlaf-Zeichen') : ''].filter(Boolean).join(', ') || t('nothing else set', 'nichts weiter eingestellt');
const personsList = () => wayBack('setup', t('People', 'Personen')) + built()
  + box('', Object.keys(COLOURS).map((n) => goTo(who(n), n, personLine(n), `sperson-${n}`)).join('') + setting(round('plus'), t('Add a person', 'Person hinzufügen'), t('from the people of Home Assistant', 'aus den Personen von Home Assistant'), select(t('Add a person', 'Person hinzufügen'), t('Choose', 'Wählen'), 'Toni')), 'wide')
  + link(t('Create a person in Home Assistant', 'Person in Home Assistant anlegen'));
const PALETTE = ['#c2185b', '#c62828', '#d84315', '#b26a00', '#2e7d32', '#00796b', '#1565c0', '#5e4bb5', '#6d4c41', '#546e7a'];
const swatches = (on) => `<div class="swatches" role="radiogroup" aria-label="${t('Colour', 'Farbe')}">${PALETTE.map((c, i) => `<button role="radio" aria-checked="${c === on}" aria-label="${t('Colour', 'Farbe')} ${i + 1}" style="--c:${c}">${c === on ? s('check') : ''}</button>`).join('')}</div>`;
const onePerson = (id) => {
  const name = COLOURS[id.slice(8)] ? id.slice(8) : 'Alex';
  return wayBack('spersons', name) + built()
    + box('', setting(who(name), t('Colour', 'Farbe'), '', swatches(COLOURS[name]))
      + setting('', t('The signal can stay behind', 'Signal kann liegen bleiben'), t('A key fob or a tablet that is often left at home', 'Ein Anhänger oder Tablet, das oft zu Hause liegt'), sw(!ADULTS.includes(name)))
      + setting('', t('Sleep signal', 'Schlaf-Zeichen'), t('On while this person sleeps', 'An, solange diese Person schläft'), select(t('Sleep signal', 'Schlaf-Zeichen'), ...(SLEEPS[name] ? [t(`${name} is in bed`, `${name} ist im Bett`)] : []), t('None', 'Keines')))
      + answer(t('Saved', 'Gespeichert')), 'wide')
    + box('', asking ? ask(t(`Remove ${name}?`, `${name} entfernen?`), t('Their entities go too. The person stays in Home Assistant.', 'Die Entitäten gehen mit. In Home Assistant bleibt die Person.'), t('Remove person', 'Person entfernen'), 'spersons') : acts(btn(t('Remove person', 'Person entfernen'), 'ask')), 'wide');
};
const awayRow = () => setting('', t('Away after', 'Weg nach'), t('How long somebody must be gone', 'So lange muss jemand weg sein'), stepper(`5 ${t('min', 'Min.')}`));
const houseSet = () => wayBack('setup', t('House', 'Haus')) + built() + box('', awayRow() + answer(t('Saved', 'Gespeichert')), 'wide');

const VIEWERS = () => seers(...users().map(([lead, name, note, on]) => [lead, name, note, on == null ? on : name !== 'Sam']));
const viewerHelp = () => `<p class="small">${t('Silly Walks gives them nothing, not through the card either. A wall tablet that shows the page or the card stays switched on. The entities in Home Assistant stay readable.', 'Silly Walks gibt ihnen auch über die Karte nichts. Ein Wandtablet, das Seite oder Karte zeigt, bleibt eingeschaltet. Die Entitäten in Home Assistant bleiben lesbar.')}</p>`;
const seersPage = () => wayBack('setup', t('Who sees the page', 'Wer die Seite sieht')) + built() + VIEWERS().replace('<section class="box ">', '<section class="box wide">').replace('</section>', `${viewerHelp()}${answer(t('Saved', 'Gespeichert'))}</section>`);

/* step by step */
const STEPS = () => [t('Rooms', 'Räume'), t('People', 'Personen'), t('House', 'Haus'), t('Picture', 'Bild'), t('Who sees it', 'Wer sieht sie')];
const question = (title, why, body, buttons) => box(title, `<p class="small why">${why}</p>${body}${buttons}`, 'wide');
const startStep = (narrow, at) => {
  const names = STEPS(), all = names.length, step = Math.min(all + 1, Math.max(1, +at.split('-')[1] || 1));
  const top = ways(1, 'start-1', stepOf(step, all)) + steps(names, step, 'start', step > all ? [4] : []) + built();
  const again = step === 1 ? `<p class="wide small">${t('Every step is saved at once. You can stop at any time and go on later, also on another device.', 'Jeder Schritt wird gleich gespeichert. Du kannst jederzeit aufhören und später weitermachen, auch auf einem anderen Gerät.')}</p>` : '';
  if (step === 1) {
    return top + question(t('Which rooms should the page show?', 'Welche Räume soll die Seite zeigen?'),
      t('These are the areas Home Assistant knows. Their motion and presence detectors count from the start. Switch off what should not be there.', 'Das sind die Bereiche, die Home Assistant kennt. Ihre Bewegungs- und Präsenzmelder zählen von Anfang an. Schalte aus, was nicht hineingehört.'),
      FLOORS.map(([name, , rooms], f) => `<h3>${name}</h3>${rooms.map((r, i) => setting(round(r[0]), r[1], signalCount(r), sw(`${f}-${i}` !== NEW_HIDDEN))).join('')}`).join(''),
      stepActs(step, all, 'start', { main: t('Take over 13 rooms', '13 Räume übernehmen') })) + again;
  }
  if (step === 2) {
    return top + question(t('Who lives here?', 'Wer wohnt hier?'),
      t('These are the people Home Assistant knows. With them the page can say whether the house is empty. Colour and sleep signal you set on the page of each.', 'Das sind die Personen, die Home Assistant kennt. Mit ihnen kann die Seite sagen, ob das Haus leer ist. Farbe und Schlaf-Zeichen stellst du auf der Seite jeder Person ein.'),
      Object.keys(COLOURS).map((n) => setting(who(n), n, '', sw(true))).join(''),
      stepActs(step, all, 'start', { main: t('Add 5 people', '5 Personen hinzufügen'), optional: true }));
  }
  if (step === 3) {
    return top + question(t('When is the house empty?', 'Wann ist das Haus leer?'),
      t('A phone that drops out of the Wi-Fi for a moment should not empty the house.', 'Ein Handy, das kurz aus dem WLAN fällt, soll das Haus nicht leeren.'),
      awayRow(), stepActs(step, all, 'start'));
  }
  if (step === 4) {
    return top + question(t('A picture behind the plan?', 'Ein Bild hinter dem Plan?'),
      t('A floor plan or a photo from above helps to find your way. It needs a floor with sensors.', 'Ein Grundriss oder ein Foto von oben hilft beim Zurechtfinden. Dafür braucht es ein Stockwerk mit Sensoren.'),
      PLAN_FLOORS.map((f) => goTo(round(FLOORS[f][1]), FLOORS[f][0], f === 1 ? t('day and night', 'Tag und Nacht') : t('none', 'keins'), f === 1 ? 'picture-ground' : 'picture-upper')).join(''),
      stepActs(step, all, 'start', { optional: true }));
  }
  if (step === 5) {
    return top + question(t('Who sees the page?', 'Wer sieht die Seite?'), t('It says who is at home.', 'Sie sagt, wer zu Hause ist.'),
      VIEWERS().replace(/^<section class="box ">|<\/section>$/g, '') + viewerHelp(), stepActs(step, all, 'start'));
  }
  const done = (sym, a, b, to) => row(round(sym), a, b, opens(to, t('Change', 'Ändern')));
  return top + status('ok', t('Silly Walks is set up', 'Silly Walks ist eingerichtet'), `${t('One step was left out', 'Ein Schritt wurde ausgelassen')}${quip('All walks approved', 'Alle Gänge bewilligt')}`)
    + box(t('What is set', 'Was eingestellt ist'), done('sofa', names[0], t('13 rooms on the page', '13 Räume auf der Seite'), 'start-1')
      + done('account-group', names[1], t('5 people', '5 Personen'), 'start-2')
      + done('home', names[2], t('Away after 5 minutes', 'Weg nach 5 Minuten'), 'start-3')
      + row(mark('unknown'), names[3], t('left out', 'ausgelassen'), opens('start-4', t('Catch up', 'Nachholen')))
      + done('account', names[4], t('Everybody but Sam', 'Alle ausser Sam'), 'start-5')
      + `<div class="actions">${opens('today', t('Go to Today', 'Zu Heute'), 'main')}</div>`, 'wide');
};
const setupPages = [
  { id: 'srooms', of: 'setup', body: roomsList },
  { id: 'setroom', of: 'setup', body: (n, id) => roomSet(id.slice(8), 'srooms') },
  { id: 'sfloors', of: 'setup', body: floorsList },
  { id: 'floor', of: 'setup', body: (n, id) => oneFloor(id) },
  { id: 'spersons', of: 'setup', body: personsList },
  { id: 'sperson', of: 'setup', body: (n, id) => onePerson(id) },
  { id: 'shouse', of: 'setup', body: houseSet },
  { id: 'seers', of: 'setup', body: seersPage },
  { id: 'start', of: 'setup', body: startStep },
];

/* ----- what can be pressed ----- */
const click = (e) => {
  const b = e.target.closest('button');
  if (!b) return false;
  const index = () => [...b.parentElement.children].indexOf(b);
  const reset = () => { wrong = ''; for (const name in corrected) delete corrected[name]; };
  if (b.classList.contains('action')) {
    reset();
    if (gone()) house = 'home';
    else { leaving = 0; return go(b, 'leave'); }
  } else if (b.closest('.status-choice')) { reset(); house = KEYS[index()]; }
  else if (b.closest('.leave-choice')) leaving = index();
  else if (b.classList.contains('go')) { reset(); house = leaving ? 'holidays' : 'away'; return go(b, 'today'); }
  else if (b.classList.contains('undo')) { reset(); house = 'home'; }
  else if (b.classList.contains('visit')) visitors = !visitors;
  else if (b.classList.contains('wrong')) wrong = tab.slice(7) || 'Robin';
  else if (b.closest('.right-choice')) { corrected[b.parentElement.dataset.who] = Object.keys(STATES)[index()]; wrong = ''; }
  else if (b.classList.contains('look')) fixed = true;
  else if (b.classList.contains('ask')) asking = true;
  else if (b.classList.contains('keep')) asking = false;
  else return false;
  return true;
};
// Opens a page behind a tab: the script of the page sets `tab`.
const go = (b, to) => { tab = to; return true; };

const pages = [
  { id: 'room', of: 'today', body: (n, id) => roomPage(id.slice(5)) },
  { id: 'signals', of: 'today', body: (n, id) => { const key = id.slice(8); return roomSet(key, `room-${key in ROOMS ? key : '2-1'}`); } },
  { id: 'house', of: 'today', body: () => housePage() },
  { id: 'person', of: 'people', body: (n, id) => personPage(id.slice(7)) },
  { id: 'leave', of: 'today', body: () => leavePage() },
  { id: 'picture', of: 'setup', body: (n, id) => picturePage(id) },
];
const tabs = [
  { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), get count() { return fixed ? 1 : 2; }, body: todayBody },
  { id: 'plan', sym: 'floor-plan', name: 'Plan', body: planBody },
  { id: 'people', sym: 'account-group', name: t('People', 'Personen'), body: peoplePage },
  { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupBody },
  ...pages,
  ...setupPages,
];
const action = () => (gone() ? t('We are here', 'Wir sind da') : t('We are leaving', 'Wir gehen'));
extension('silly-walks', {
  name: 'Silly Walks', icon: 'hass-silly-walks', side: 'silly-walks', actionSym: 'walk', get action() { return action(); }, on: { click },
  tabs,
});
}
