// Dead Parrot, as the page is built (hass-dead-parrot, ADR-0014). All devices,
// rooms and times are invented. Sentences are those of the extension.
{
// What was done on the page; the computer and the phone show the same.
const st = {
  muted: new Set(), answered: new Set(), reported: false, learned: false, asking: null, open: new Set(), room: null,
  saved: null, change: false, deleting: false, levels: {}, afters: {}, picked: null, query: '', targets: { r: true, k: false }, sent: { r: true, k: false }, urgent: true, over: true, language: 0,
};
const quips = (key) => {
  // The seven expressions of `QUIPS` in texts.py, and no others.
  const all = {
    exParrot: ['Ex-parrot', 'Ex-Papagei'], stunned: ['Only stunned', 'Nur betäubt'], fjords: ['Pining for the fjords', 'Sehnt sich nach den Fjorden'],
    squawking: ['Tired from squawking', 'Müde vom Krächzen'], resting: ['Only resting', 'Ruht sich nur aus'], perch: ['Nailed to the perch', 'An die Stange genagelt'],
  };
  return key ? quip(...all[key]) : '';
};
const plumage = () => t('Beautiful plumage', 'Prächtiges Gefieder');
const press = (action, label, cls = '', sym = '') => `<button class="button ${cls}" data-dp="${action}">${sym ? s(sym) : ''}<span>${label}</span></button>`;
const saved = () => `<span class="saved" role="status">${s('check')}${t('Saved', 'Gespeichert')}</span>`;
const small = (text) => `<span class="small">${text}</span>`;
const n = (count, one, many) => (count === 1 ? one : many.replace('#', count));

/* ----- the devices that have something to say ----- */
const DEVICE = {
  lock: [t('Back door lock', 'Schloss Hintertür'), t('Entrance', 'Eingang'), t('Offline for 23 minutes.', 'Seit 23 Minuten nicht erreichbar.')],
  washer: [t('Washer plug', 'Stecker Waschmaschine'), t('Laundry', 'Waschküche'), t('Offline for 14 hours.', 'Seit 14 Stunden nicht erreichbar.')],
  dryer: [t('Dryer plug', 'Stecker Tumbler'), t('Laundry', 'Waschküche'), t('Offline for 14 hours.', 'Seit 14 Stunden nicht erreichbar.')],
  freezer: [t('Freezer sensor', 'Fühler Tiefkühler'), t('Laundry', 'Waschküche'), t('Offline for 13 hours.', 'Seit 13 Stunden nicht erreichbar.')],
  ap: [t('Cellar access point', 'Access Point Keller'), t('Utility room', 'Technikraum'), t('Keeps dropping out: 3 times in the last hour.', 'Fällt oft kurz aus: 3-mal in der letzten Stunde.')],
  window: [t('Window contact', 'Fensterkontakt'), t('Kitchen', 'Küche'), t('Battery 8 %, needs CR2032, last changed on 3 March 2026.', 'Batterie 8 %, braucht CR2032, zuletzt gewechselt am 3. März 2026.')],
  weather: [t('Weather station', 'Wetterstation'), t('Garden', 'Garten'), t('No outdoor temperature, for 3 hours.', 'Keine Aussentemperatur, seit 3 Stunden.')],
  valve: [t('Radiator valve', 'Heizkörperventil'), t('Living room', 'Wohnzimmer'), t('Signal weaker than usual, for 2 days.', 'Signal schwächer als üblich, seit 2 Tagen.')],
  remote: [t('Blind remote', 'Storenfernbedienung'), t('Living room', 'Wohnzimmer'), t('Battery 9 %, needs CR2430.', 'Batterie 9 %, braucht CR2430.')],
  motion: [t('Motion sensor', 'Bewegungsmelder'), t('Upstairs hall', 'Gang oben'), ''],
};
const heading = {
  lock: t('Offline', 'Nicht erreichbar'), ap: t('Keeps dropping out', 'Fällt oft kurz aus'), window: t('Battery low', 'Batterie schwach'),
  remote: t('Battery low', 'Batterie schwach'),
  weather: t('No outdoor temperature', 'Keine Aussentemperatur'), valve: t('Signal weaker than usual', 'Signal schwächer als üblich'),
};
const one = (id, block, q, more = {}) => ({ id, block, quip: q, title: DEVICE[id][0], subtitle: `${heading[id]} · ${DEVICE[id][1]}`, devices: [id], count: 1, ...more });
// Blocks in the order of the page: in Soon the merged entry first, then by title.
const ENTRIES = [
  one('lock', 'now', 'exParrot'),
  one('remote', 'soon', 'squawking', { later: true }),
  { id: 'laundry', block: 'soon', title: t('Laundry', 'Waschküche'), subtitle: t('Offline · 3 devices', 'Nicht erreichbar · 3 Geräte'), devices: ['washer', 'dryer', 'freezer'], count: 3 },
  one('ap', 'soon', 'stunned', { bars: true }),
  one('weather', 'soon', 'perch'),
  one('window', 'soon', 'squawking'),
  { id: 'motion', block: 'know', title: DEVICE.motion[0], subtitle: t('Battery replaced on 3 November?', 'Batterie am 3. November gewechselt?'), text: t('It went from 12 to 100 %.', 'Sie stieg von 12 auf 100 %.'), question: true, devices: [], count: 1 },
  one('valve', 'know', 'fjords'),
].sort((a, b) => (b.devices.length > 1) - (a.devices.length > 1) || a.title.localeCompare(b.title));

// What was muted before is on Today only once it reports again.
const there = (e) => !e.later || st.reported;
const live = (block) => ENTRIES.filter((e) => e.block === block && there(e) && !st.muted.has(e.id));
const devicesIn = (block) => live(block).reduce((sum, e) => sum + e.count, 0);
// The one number: on top, on the tab, on the block and in the sidebar.
const needs = () => devicesIn('now') + devicesIn('soon');
const tone = () => (devicesIn('now') ? 'problem' : devicesIn('soon') ? 'notice' : 'ok');
// Devices with a muted problem: the remote from before, and what was muted on Today.
const mutedCount = () => (st.reported ? 0 : 1) + ENTRIES.filter((e) => st.muted.has(e.id)).reduce((sum, e) => sum + e.count, 0);

/* ----- Today ----- */
function headline() {
  const now = devicesIn('now'), soon = devicesIn('soon');
  if (now) {
    const title = n(now, t('1 device needs you now', '1 Gerät braucht dich jetzt'), t('# devices need you now', '# Geräte brauchen dich jetzt'));
    const rest = soon ? n(soon, t('You can look at 1 more today.', '1 weiteres kannst du heute ansehen.'), t('You can look at # more today.', '# weitere kannst du heute ansehen.')) : t('Nothing else to do today.', 'Sonst ist heute nichts zu tun.');
    // Every device in Now is offline: the parrots take the title.
    return !plain && live('now').every((e) => e.id === 'lock') ? [n(now, t('1 ex-parrot', '1 Ex-Papagei'), t('# ex-parrots', '# Ex-Papageien')), `${title}. ${rest}`] : [title, rest];
  }
  if (soon) return [t('Nothing urgent', 'Nichts Dringendes'), n(soon, t('1 device to look at today.', '1 Gerät solltest du heute ansehen.'), t('# devices to look at today.', '# Geräte solltest du heute ansehen.'))];
  const title = t('Everything is fine', 'Alles in Ordnung');
  const know = devicesIn('know'), muted = mutedCount() - (st.muted.has('valve') ? 1 : 0) - (st.muted.has('motion') ? 1 : 0);
  const parts = `${n(know, t('1 thing good to know.', '1 Ding gut zu wissen.'), t('# things good to know.', '# Dinge gut zu wissen.'))} ${t('1 cannot be judged', '1 nicht beurteilbar')}${muted ? t(`, ${muted} muted`, `, ${muted} stumm`) : ''}.`;
  return plain ? [title, parts] : [plumage(), `${title}. ${parts}`];
}

const deviceItem = (id, e) => {
  const [name, where, sentence] = DEVICE[id];
  const accept = id === 'valve' && !st.muted.has(e.id);
  let act = '';
  if (accept && st.learned) act = saved();
  else if (accept && st.asking !== 'accept') act = press('ask:accept', t('This is normal now', 'Das ist jetzt normal'));
  else if (accept) act = ask(t('Is this signal normal from now on?', 'Ist dieser Empfang ab jetzt normal?'), t('Dead Parrot forgets the signal it knew and learns the usual one again. That takes 7 days and cannot be undone.', 'Dead Parrot vergisst den bisherigen Empfang und lernt den üblichen neu. Das dauert 7 Tage und lässt sich nicht rückgängig machen.'), press('ask:no', t('Keep reporting', 'Weiter melden')), press('learn', t('Learn again', 'Neu lernen'), 'main'));
  return `<li><button class="devlink" data-dp="device:${id}">${name}${small(where)}${small(sentence)}</button>${act ? `<div class="acts">${act}</div>` : ''}</li>`;
};
const ask = (question, sentence, keep, go) => `<div class="ask" role="group" aria-label="${question}"><strong>${question}</strong><p>${sentence}</p><div class="actions">${keep}${go}</div></div>`;

// Dropouts of the last 24 hours; null is an hour without data.
const DROPS = [0, 0, 1, 0, 0, null, null, 0, 2, 0, 0, 0, 1, 0, 0, 0, 4, 0, 0, 1, 0, 2, 0, 3];
const bars = () => `<div>${small(t('Dropouts per hour, last 24 hours: 14', 'Aussetzer pro Stunde, letzte 24 Stunden: 14'))}<div class="drops" role="img" aria-label="${t('14 dropouts in the last 24 hours, 4 in the worst hour, 2 hours without data', '14 Aussetzer in den letzten 24 Stunden, 4 in der schlechtesten Stunde, 2 Stunden ohne Daten')}">${DROPS.map((v) => `<div>${v === null ? '<u class="unknown-area"></u>' : v ? `<span>${v}</span><u style="height:${v * 15}px"></u>` : ''}</div>`).join('')}</div><div class="times"><span>11:00</span><span>17:00</span><span>23:00</span><span>05:00</span><span>${t('now', 'jetzt')}</span></div><div class="legend nodata">${`<span><i class="unknown-area"></i>${t('no data', 'keine Daten')}</span>`}</div><p class="say">${t('It has not restarted since 3 January, so it was not without power.', 'Kein Neustart seit dem 3. Januar, also war es nicht ohne Strom.')}</p></div>`;

const entry = (e, index) => {
  const muted = st.muted.has(e.id), answered = st.answered.has(e.id), open = st.open.has(e.id);
  let acts;
  if (e.question) acts = answered ? saved() : press(`answer:${e.id}`, t('Yes', 'Ja'), '', 'check') + press(`answer:${e.id}`, t('No', 'Nein'));
  else acts = `<button class="button ${e.block === 'now' && !index ? 'main' : ''}" data-dp="view:${e.id}" aria-expanded="${open}"><span>${t('View', 'Ansehen')}</span></button>${press(`mute:${e.id}`, muted ? t('Undo', 'Rückgängig') : t('Mute', 'Stumm'))}`;
  const lead = e.block === 'know' ? `<span class="sym">${s('information-outline')}</span>` : mark(e.block === 'now' ? 'problem' : 'notice', 1);
  const details = open ? `<div class="more-in">${e.bars ? bars() : ''}<ul>${e.devices.map((id) => deviceItem(id, e)).join('')}</ul></div>` : '';
  return `<div class="row entry${muted || answered ? ' done' : ''}">${lead}<span class="text">${e.title}${quips(e.quip)}${small(`${muted ? t('Muted: ', 'Stumm: ') : ''}${e.subtitle}`)}${e.text ? small(e.text) : ''}</span><span class="acts">${acts}</span>${details}</div>`;
};
const rows = (block) => ENTRIES.filter((e) => e.block === block && there(e)).map(entry).join('');
const today = () => {
  const [title, sub] = headline(), count = mutedCount();
  return status(tone(), title, sub)
    + box(t('Needs you', 'Braucht dich'), `<h3 class="sub">${t('Now', 'Jetzt')}</h3>${rows('now')}<h3 class="sub">${t('Soon', 'Bald')}</h3>${rows('soon')}`, '', `<span class="title">${needs()}</span>`)
    + box(t('Good to know', 'Gut zu wissen'), rows('know'))
    + (count ? `<p class="wide muted-line"><button data-open="muted">${n(count, t('1 device is muted', '1 Gerät ist stumm'), t('# devices are muted', '# Geräte sind stumm'))}</button></p>` : '');
};

/* ----- House ----- */
// A room: name, devices that are not fine as [state, id or name, sentence], and how many there are.
const NEEDS = { now: t('Needs you now.', 'Braucht dich jetzt.'), soon: t('Needs you soon.', 'Braucht dich bald.'), know: t('Good to know.', 'Gut zu wissen.') };
const of = (id) => {
  const e = ENTRIES.find((x) => x.devices.includes(id)), muted = st.muted.has(e.id) || !there(e);
  return [muted ? 'fine' : e.block, DEVICE[id][0], muted ? `${t('Muted', 'Stumm')}: ${DEVICE[id][2]}` : `${DEVICE[id][2]} ${NEEDS[e.block]}`];
};
const FLOORS = () => [
  [t('Upper floor', 'Obergeschoss'), [['bedroom', t('Bedroom', 'Schlafzimmer'), 5], ['bath', t('Bathroom', 'Bad'), 3], ['mia', t('Mia’s room', 'Zimmer Mia'), 4], ['hall', t('Upstairs hall', 'Gang oben'), 2]]],
  [t('Ground floor', 'Erdgeschoss'), [['entrance', t('Entrance', 'Eingang'), 4, [of('lock')]], ['kitchen', t('Kitchen', 'Küche'), 6, [of('window')]], ['living', t('Living room', 'Wohnzimmer'), 7, [of('valve'), of('remote')]]]],
  [t('Basement', 'Keller'), [['utility', t('Utility room', 'Technikraum'), 3, [of('ap')]], ['laundry', t('Laundry', 'Waschküche'), 4, [of('washer'), of('dryer'), of('freezer')]]]],
  [t('Other rooms', 'Weitere Räume'), [['garden', t('Garden', 'Garten'), 3, [of('weather'), ['unknown', t('Gate contact', 'Torkontakt'), t('Its usual signal is still being learned.', 'Der übliche Empfang wird noch gelernt.')]]]]],
];
const squares = (total, named) => {
  const order = ['now', 'soon', 'know', 'unknown', 'fine'];
  const all = [...named.map((d) => d[0]), ...Array(total - named.length).fill('fine')].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return `<span class="squares" aria-hidden="true">${all.map((x) => `<i class="q-${x}"></i>`).join('')}</span>`;
};
const words = (total, named) => {
  const count = (k) => named.filter((d) => d[0] === k).length;
  const parts = [[count('now'), t('now', 'jetzt')], [count('soon'), t('soon', 'bald')], [count('know'), t('to know', 'zu wissen')]].filter(([c]) => c).map(([c, w]) => `${c} ${w}`);
  return parts.length ? parts.join(', ') : t('fine', 'in Ordnung');
};
const tile = ([id, name, total, named = []]) => {
  const open = st.room === id, has = (k) => named.some((d) => d[0] === k);
  const cls = has('now') ? 'problem' : has('soon') ? 'notice' : '';
  const here = open ? `<div class="here"><h2>${name}</h2>${named.length ? `<ul>${named.map(([, device, sentence], i) => `<li><button class="devlink" data-dp="device:${id}${i}">${device}${small(sentence)}</button></li>`).join('')}</ul>` : small(t('Everything is fine here.', 'Hier ist alles in Ordnung.'))}</div>` : '';
  return `<button class="tile ${cls}" data-dp="room:${id}" aria-expanded="${open}"><span class="head"><span>${name}</span><span>${total}</span></span>${small(words(total, named))}${squares(total, named)}</button>${here}`;
};
const unchecked = (title, names) => row(mark('unknown', 1), title, names);
const house = () => FLOORS().map(([name, rooms]) => box(name, `<div class="floor">${rooms.map(tile).join('')}</div>`, 'wide')).join('')
  + `<div class="wide legend squares-legend"><span>${t('One square is one device:', 'Ein Quadrat ist ein Gerät:')}</span>${[['now', t('now', 'jetzt')], ['soon', t('soon', 'bald')], ['know', t('good to know', 'gut zu wissen')], ['unknown', t('cannot be judged', 'nicht beurteilbar')], ['fine', t('fine or muted', 'in Ordnung oder stumm')]].map(([k, label]) => `<span><i class="q-${k}"></i>${label}</span>`).join('')}</div>`
  + box(t('Not checked', 'Nicht geprüft'), unchecked(t('Left out in the options', 'In den Optionen ausgelassen'), t('Test button', 'Testtaster'))
    + unchecked(t('This kind of device is often switched off', 'Diese Art Gerät ist oft ausgeschaltet'), t('Kitchen speaker, Television', 'Fernseher, Küchenlautsprecher'))
    + row('', small(t('12 more things that Home Assistant calls a device are none to watch: phones, network clients, services.', '12 weitere Dinge, die Home Assistant ein Gerät nennt, sind nichts zum Überwachen: Telefone, Netzwerkgeräte, Dienste.'))), 'wide');

/* ----- Setup ----- */
const area = (id, sym, name, line) => `<button class="row" data-open="${id}">${round(sym)}<span class="text">${name}${small(line)}</span>${more}</button>`;
const muteLine = () => {
  const count = mutedCount();
  return count ? n(count, t('1 problem', '1 Problem'), t('# problems', '# Probleme')) : t('nothing', 'nichts');
};
const phones = () => Object.values(st.sent).filter(Boolean).length;
const setupPage = () => box(t('Areas', 'Bereiche'),
  area('messages', 'bell', t('Messages', 'Meldungen'), phones() ? `${n(phones(), t('1 phone', '1 Telefon'), t('# phones', '# Telefone'))}, ${t('summary at 08:00', 'Sammelmeldung um 08:00')}` : t('no phone chosen, no message is sent', 'kein Telefon gewählt, es kommt keine Meldung'))
  + area('groups', 'account-group', t('Groups', 'Gruppen'), t('6 groups, 1 of your own', '6 Gruppen, 1 eigene'))
  + area('muted', 'eye', t('Muted', 'Stumm'), muteLine()))
  + box(t('This page', 'Diese Seite'), row('', t('Only administrators see it', 'Nur Administratoren sehen sie'), t('and its entry and number in the sidebar', 'und ihren Eintrag und die Zahl in der Seitenleiste'))
    + row('', t('Hide or move it', 'Ausblenden oder verschieben'), t('in Home Assistant, with “Edit sidebar”', 'in Home Assistant mit «Seitenleiste bearbeiten»'))
    + `<button class="row" data-dp="device:options"><span class="text">${t('All other options', 'Alle anderen Optionen')}${small(t('Radios, devices left out and more, on the page of the integration', 'Funkgeräte, ausgelassene Geräte und mehr, auf der Seite der Integration'))}</span>${more}</button>`
    + humour('Plain words only, and no dead birds.', 'Nur klare Worte, und keine toten Vögel.') + '<p class="answer" role="status"><span></span></p>');

const back = (name) => `<div class="wide backline"><button class="button round-only" data-open="setup" aria-label="${t('Back', 'Zurück')}">${s('chevron-left')}</button><h2>${name}</h2></div>`;
const savedIn = (key) => (st.saved === key ? saved() : '');
const field = (label, line, control, key) => `<div class="row entry"><span class="text">${label}${small(line)}${savedIn(key)}</span>${control}</div>`;
const toggle = (key, label) => `<button class="switch" role="switch" data-dp="switch:${key}" aria-checked="${st[key]}" aria-label="${label}"></button>`;
const check = (key, label, on, line = '') => `<label class="check"><input type="checkbox" data-dp="${key}" ${on ? 'checked' : ''}><span>${label}${line ? small(line) : ''}</span></label>`;
const messages = () => {
  const same = st.targets.r === st.sent.r && st.targets.k === st.sent.k;
  return back(t('Messages', 'Meldungen'))
    + box(t('Send to', 'Senden an'), `<div class="picklist" role="group" aria-label="${t('Send to', 'Senden an')}">${check('target:r', t('Robin’s phone', 'Telefon von Robin'), st.targets.r)}${check('target:k', t('Kim’s phone', 'Telefon von Kim'), st.targets.k)}</div><div class="actions end">${savedIn('targets')}<button class="button main" data-dp="targets"${same ? ' aria-disabled="true"' : ''}><span>${t('Save', 'Speichern')}</span></button></div>`)
    + box(t('When and how', 'Wann und wie'), field(t('Daily summary', 'Sammelmeldung'), t('only when something is new', 'nur wenn etwas Neues da ist'), `<input class="time" type="time" value="08:00" aria-label="${t('Daily summary', 'Sammelmeldung')}">`, 'time')
      + field(t('Break through a silent phone', 'Durchbricht ein stummes Telefon'), t('only what is urgent: by default smoke, gas, carbon monoxide, overheating and overpowering; companion app only', 'nur was dringend ist: standardmässig Rauch, Gas, Kohlenmonoxid, Überhitzung und Überlast; nur Companion-App'), toggle('urgent', t('Break through a silent phone', 'Durchbricht ein stummes Telefon')), 'urgent')
      + field(t('Also say when it is over', 'Auch melden, wenn es vorbei ist'), t('replaces a critical message by one that says how long it lasted; off: the message is only removed', 'ersetzt eine kritische Meldung durch eine, die sagt, wie lange es dauerte; aus: die Meldung wird nur entfernt'), toggle('over', t('Also say when it is over', 'Auch melden, wenn es vorbei ist')), 'over')
      + field(t('Language', 'Sprache'), t('of the messages', 'der Meldungen'), `<div class="choice" role="radiogroup" aria-label="${t('Language', 'Sprache')}">${['Auto', 'Deutsch', 'English'].map((label, i) => `<button role="radio" data-dp="language:${i}" aria-checked="${st.language === i}">${label}</button>`).join('')}</div>`, 'language'));
};

const LEVELS = [['critical', t('Report at once', 'Sofort melden')], ['daily', t('Once a day', 'Einmal am Tag melden')], ['info', t('Only show', 'Nur anzeigen')], ['off', t('Do not check', 'Nicht prüfen')]];
const levelName = (k) => LEVELS.find((x) => x[0] === k)[1];
const duration = (m) => (m % 1440 === 0 ? n(m / 1440, t('1 day', '1 Tag'), t('# days', '# Tage')) : m % 60 === 0 ? n(m / 60, t('1 hour', '1 Stunde'), t('# hours', '# Stunden')) : t(`${m} minutes`, `${m} Minuten`));
const AFTERS = [5, 15, 30, 60, 240, 720, 1200, 1440, 2880, 10080];
// Automatic groups in the order of the table, then those of one's own.
const GROUPS = [
  ['network', t('Network', 'Netzwerk'), 'critical', 15, 3],
  ['locks', t('Locks', 'Schlösser'), 'critical', 15, 1],
  ['zigbee', 'Zigbee', 'daily', 720, 18],
  ['wifi', t('Wi-Fi', 'WLAN'), 'daily', 720, 11],
  ['other', t('Other devices', 'Andere Geräte'), 'daily', 720, 6],
  ['own', t('Garden things', 'Gartengeräte'), 'info', 2880, 2],
];
const devices = (c) => n(c, t('1 device', '1 Gerät'), t('# devices', '# Geräte'));
const select = (key, label, options, current) => `<label class="field"><span>${label}</span><select data-dp="${key}">${options.map(([v, name]) => `<option value="${v}"${String(v) === String(current) ? ' selected' : ''}>${name}</option>`).join('')}</select></label>`;
const PICK = [['mower', t('Lawn mower', 'Mähroboter'), t('Garden', 'Garten')], ['pump', t('Water pump', 'Gartenpumpe'), t('Garden', 'Garten')], ['window', DEVICE.window[0], DEVICE.window[1]], ['valve', DEVICE.valve[0], DEVICE.valve[1]]];
const groupForm = (own) => {
  const picked = st.picked || new Set(own ? ['mower', 'pump'] : []);
  const shown = PICK.filter(([, a, b]) => `${a}\n${b}`.toLowerCase().includes(st.query.toLowerCase()));
  return `<div class="more-in" role="group" aria-label="${own ? t('Name and devices', 'Name und Geräte') : t('Add a group of your own', 'Eigene Gruppe hinzufügen')}"><label class="field"><span>Name</span><input value="${own ? GROUPS[5][1] : ''}"></label><label class="field"><span>${t('Search', 'Suchen')}</span><input type="search" data-dp="search" value="${st.query}"></label>${small(t(`${picked.size} chosen`, `${picked.size} ausgewählt`))}<div class="picklist" role="group" aria-label="${t('Devices', 'Geräte')}">${shown.length ? shown.map(([id, name, where]) => check(`pick:${id}`, name, picked.has(id), where)).join('') : `<p class="say">${t('Nothing found.', 'Nichts gefunden.')}</p>`}</div><div class="actions end"><button class="button" data-open="groups"><span>${t('Cancel', 'Abbrechen')}</span></button><button class="button main" data-open="groups"><span>${t('Save', 'Speichern')}</span></button></div></div>`;
};
const group = ([id, name, level, after, count], view) => {
  const own = id === 'own';
  const set = st.levels[id] || (own ? level : 'default'), applied = set === 'default' ? level : set, wait = st.afters[id] || after;
  const line = applied === 'off' ? `${levelName(applied)} · ${devices(count)}` : `${levelName(applied)}, ${t('after', 'nach')} ${duration(wait)} · ${devices(count)}`;
  const open = view === `group${id}` || (own && view === 'owngroup');
  let below = '';
  if (open) {
    const levels = [['default', `${t('Default', 'Standard')}: ${(own ? levelName('daily') : levelName(level)).replace(/^./, (c) => c.toLowerCase())}`], ...LEVELS];
    let actions = '';
    if (own && view === 'owngroup') actions = groupForm(true);
    else if (own && st.deleting) actions = ask(t(`Delete “${name}”?`, `«${name}» löschen?`), t('Its 2 devices go back to their automatic groups, and what is set here is gone. This cannot be undone.', 'Ihre 2 Geräte gehen zurück in ihre automatischen Gruppen, und was hier eingestellt ist, ist weg. Das lässt sich nicht rückgängig machen.'), press('delete:no', t('Keep', 'Behalten')), press('delete:no', t('Delete group', 'Gruppe löschen'), 'danger'));
    else if (own) actions = `<div class="actions"><button class="button plain" data-open="owngroup"><span>${t('Name and devices', 'Name und Geräte')}</span></button>${press('delete:ask', t('Delete group', 'Gruppe löschen'), 'plain')}</div>`;
    below = `<div class="more-in">${select(`level:${id}`, t('When offline', 'Wenn offline'), levels, set)}${applied === 'off' ? '' : select(`after:${id}`, t('After', 'Nach'), AFTERS.map((m) => [m, duration(m)]), wait)}${actions}</div>`;
  }
  return `<div class="row entry"><span class="text">${name}${small(line)}${savedIn(`group:${id}`)}</span><button class="button" data-open="${open ? 'groups' : `group${id}`}" aria-expanded="${open}"><span>${t('Change', 'Ändern')}</span></button>${below}</div>`;
};
const groups = (view) => back(t('Groups', 'Gruppen'))
  + box('', `${small(t('For all devices in it. A single device can differ on its own page.', 'Gilt für alle Geräte darin. Ein einzelnes Gerät kann auf seiner Seite abweichen.'))}${GROUPS.map((g) => group(g, view)).join('')}${view === 'addgroup' ? groupForm(false) : `<div class="actions"><button class="button main" data-open="addgroup"><span>${t('Add a group of your own', 'Eigene Gruppe hinzufügen')}</span></button></div>`}`, 'wide');

const until = () => t('until 15 Jan 2027, 08:00', 'bis 15.01.2027, 08:00');
const mutedRow = (id, about, until_, end, done = false) => `<div class="row entry${done ? ' done' : ''}"><span class="text">${DEVICE[id][0]} · ${DEVICE[id][1]}${quips('resting')}${small(`${about} · ${until_}`)}</span>${done ? saved() : `<span class="acts">${end}</span>`}</div>`;
const mutedRows = () => mutedRow('remote', heading.remote, until(), press('report', t('Report again', 'Wieder melden')), st.reported)
  + ENTRIES.filter((e) => there(e) && st.muted.has(e.id)).flatMap((e) => e.devices.map((id) => mutedRow(id, heading[id] || t('Offline', 'Nicht erreichbar'), t('no end', 'ohne Ende'), press(`mute:${e.id}`, t('Report again', 'Wieder melden'))))).join('');
const muted = () => back(t('Muted', 'Stumm')) + box('', mutedRows(), 'wide');

extension('dead-parrot', {
  name: 'Dead Parrot', icon: 'hass-dead-parrot',
  // The parrot hangs, sits or flies; without humour the plain symbols of Home Assistant.
  get side() { return `dead-parrot-${tone()}`; },
  get sidePlain() { return { problem: 'dead-parrot-plain', notice: 'alert-circle', ok: 'check-circle' }[tone()]; },
  get sideCount() { return needs(); },
  tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), get count() { return needs(); }, body: today },
    { id: 'house', sym: 'home-floor-1', name: t('House', 'Haus'), body: house },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupPage },
    { id: 'messages', of: 'setup', body: messages },
    { id: 'groups', of: 'setup', body: () => groups('groups') },
    { id: 'groupzigbee', of: 'setup', body: () => groups('groupzigbee') },
    { id: 'groupnetwork', of: 'setup', body: () => groups('groupnetwork') },
    { id: 'grouplocks', of: 'setup', body: () => groups('grouplocks') },
    { id: 'groupwifi', of: 'setup', body: () => groups('groupwifi') },
    { id: 'groupother', of: 'setup', body: () => groups('groupother') },
    { id: 'groupown', of: 'setup', body: () => groups('groupown') },
    { id: 'owngroup', of: 'setup', body: () => groups('owngroup') },
    { id: 'addgroup', of: 'setup', body: () => groups('addgroup') },
    { id: 'muted', of: 'setup', body: muted },
  ],
  on: {
    click(e) {
      const el = e.target.closest('[data-dp]');
      // A field or list is heard when it changes, not when it is pressed.
      if (!el || el.matches('input, select') || el.getAttribute('aria-disabled') === 'true') return;
      const [k, v] = el.dataset.dp.split(':');
      const flip = (set) => (set.has(v) ? set.delete(v) : set.add(v));
      if (k === 'view') flip(st.open);
      else if (k === 'mute') flip(st.muted);
      else if (k === 'answer') st.answered.add(v);
      else if (k === 'report') st.reported = true;
      else if (k === 'ask') st.asking = v === 'no' ? null : v;
      else if (k === 'learn') { st.learned = true; st.asking = null; }
      else if (k === 'room') st.room = st.room === v ? null : v;
      else if (k === 'delete') st.deleting = v === 'ask';
      else if (k === 'switch') { st[v] = !st[v]; st.saved = v; }
      else if (k === 'language') { st.language = +v; st.saved = 'language'; }
      else if (k === 'targets') { st.sent = { ...st.targets }; st.saved = 'targets'; }
      else return;
      return true;
    },
    change(e) {
      const [k, v] = (e.target.dataset.dp || '').split(':');
      if (k === 'target') st.targets[v] = e.target.checked;
      else if (k === 'pick') {
        st.picked = st.picked || new Set(tab === 'owngroup' ? ['mower', 'pump'] : []);
        if (e.target.checked) st.picked.add(v); else st.picked.delete(v);
      } else if (k === 'level') { st.levels[v] = e.target.value; st.saved = `group:${v}`; }
      else if (k === 'after') { st.afters[v] = +e.target.value; st.saved = `group:${v}`; }
      else if (k === 'search') st.query = e.target.value;
      else return;
      return true;
    },
  },
});
}
