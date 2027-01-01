// Silly Walks
{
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
extension('silly-walks', {
  name: 'Silly Walks', icon: 'hass-silly-walks', side: 'silly-walks', tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 1, body: () => status('notice', t('Three people are at home', 'Drei Personen sind zu Hause'), t('One sensor does not answer', 'Ein Sensor meldet sich nicht'))
      + box(t('Needs you', 'Braucht dich'), row(mark('notice', 1), t('Office sensor is silent', 'Sensor Büro ist still'), t('Ground floor, for 12 minutes', 'Erdgeschoss, seit 12 Minuten'), btn(t('Look at it', 'Ansehen'), 'main')), 'wide')
      + `<section class="wide people" aria-label="${t('People', 'Personen')}">${housemate(person('A'), 'Alex', t('At home', 'Zu Hause'))}${housemate(person('S'), 'Sam', t('Asleep', 'Schläft'))}${housemate(person('M'), 'Mia', t('At home', 'Zu Hause'))}${housemate(round('account-multiple'), t('Visitors', 'Besuch'), t('Nobody', 'Niemand'))}</section>`
      + floors() },
    { id: 'plan', sym: 'floor-plan', name: 'Plan', body: () => box('', `<div class="line" style="margin-bottom:12px;justify-content:space-between">${choice([t('Upper', 'OG'), t('Ground', 'EG'), t('Cellar', 'Keller')], 1)}${choice([t('Live', 'Live'), t('Heat map', 'Wärmebild'), t('Coverage', 'Abdeckung')])}</div>${plan()}<div style="margin-top:12px">${legend(['var(--accent)', t('somebody a sensor sees', 'jemand, den ein Sensor sieht'), '', 'border-radius:50%;width:12px;height:12px'], ['var(--accent-text)', t('not seen, but still there', 'nicht gesehen, aber noch da'), '', 'background:none;border:2px dashed var(--k);border-radius:50%;width:14px;height:14px'], ['rgba(132,209,253,.6)', t('occupied', 'belegt')], ['var(--secondary-text-color)', t('sensor', 'Sensor'), '', 'border-radius:50%;width:10px'])}</div>`, 'wide') },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => setup([['floor-plan', t('Rooms and places', 'Räume und Orte'), t('14 rooms, 3 places', '14 Räume, 3 Orte')], ['crosshairs-gps', t('Sensors', 'Sensoren'), t('9 sensors', '9 Sensoren')]]) },
    { id: 'room', of: 'today', body: (n, id) => roomPage(id) },
  ],
});
}
