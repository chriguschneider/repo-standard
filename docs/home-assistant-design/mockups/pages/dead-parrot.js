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
    exParrot: ['Ex-parrot', 'Ex-Papagei'], stunned: ['Just stunned', 'Nur betäubt'], fjords: ['Pining for the fjords', 'Sehnt sich nach den Fjorden'],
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
const dropBars = () => `<div>${small(t('Dropouts per hour, last 24 hours: 14', 'Aussetzer pro Stunde, letzte 24 Stunden: 14'))}<div class="drops" role="img" aria-label="${t('14 dropouts in the last 24 hours, 4 in the worst hour, 2 hours without data', '14 Aussetzer in den letzten 24 Stunden, 4 in der schlechtesten Stunde, 2 Stunden ohne Daten')}">${DROPS.map((v) => `<div>${v === null ? '<u class="unknown-area"></u>' : v ? `<span>${v}</span><u style="height:${v * 15}px"></u>` : ''}</div>`).join('')}</div><div class="times"><span>11:00</span><span>17:00</span><span>23:00</span><span>05:00</span><span>${t('now', 'jetzt')}</span></div><div class="legend nodata">${`<span><i class="unknown-area"></i>${t('no data', 'keine Daten')}</span>`}</div><p class="say">${t('It has not restarted since 3 January, so it was not without power.', 'Kein Neustart seit dem 3. Januar, also war es nicht ohne Strom.')}</p></div>`;

const entry = (e, index) => {
  const muted = st.muted.has(e.id), answered = st.answered.has(e.id), open = st.open.has(e.id);
  let acts;
  if (e.question) acts = answered ? saved() : press(`answer:${e.id}`, t('Yes', 'Ja'), '', 'check') + press(`answer:${e.id}`, t('No', 'Nein'));
  else acts = `<button class="button ${e.block === 'now' && !index ? 'main' : ''}" data-dp="view:${e.id}" aria-expanded="${open}"><span>${t('View', 'Ansehen')}</span></button>${press(`mute:${e.id}`, muted ? t('Undo', 'Rückgängig') : t('Mute', 'Stumm'))}`;
  const lead = e.block === 'know' ? `<span class="sym">${s('information-outline')}</span>` : mark(e.block === 'now' ? 'problem' : 'notice', 1);
  const details = open ? `<div class="more-in">${e.bars ? (proposed('dead-parrot') ? dropChart() : dropBars()) : ''}<ul>${e.devices.map((id) => deviceItem(id, e)).join('')}</ul></div>` : '';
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

const back = (name) => wayBack('setup', name);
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
const afterFor = (m) => t(`after ${duration(m)}`, `nach ${duration(m).replace(/Tage$/, 'Tagen')}`);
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
const fieldSelect = (key, label, options, current) => `<label class="field"><span>${label}</span><select data-dp="${key}">${options.map(([v, name]) => `<option value="${v}"${String(v) === String(current) ? ' selected' : ''}>${name}</option>`).join('')}</select></label>`;
const PICK = [['mower', t('Lawn mower', 'Mähroboter'), t('Garden', 'Garten')], ['pump', t('Water pump', 'Gartenpumpe'), t('Garden', 'Garten')], ['window', DEVICE.window[0], DEVICE.window[1]], ['valve', DEVICE.valve[0], DEVICE.valve[1]]];
const groupForm = (own) => {
  const picked = st.picked || new Set(own ? ['mower', 'pump'] : []);
  const shown = PICK.filter(([, a, b]) => `${a}\n${b}`.toLowerCase().includes(st.query.toLowerCase()));
  return `<div class="more-in" role="group" aria-label="${own ? t('Name and devices', 'Name und Geräte') : t('Add a group of your own', 'Eigene Gruppe hinzufügen')}"><label class="field"><span>Name</span><input value="${own ? GROUPS[5][1] : ''}"></label><label class="field"><span>${t('Search', 'Suchen')}</span><input type="search" data-dp="search" value="${st.query}"></label>${small(t(`${picked.size} chosen`, `${picked.size} ausgewählt`))}<div class="picklist" role="group" aria-label="${t('Devices', 'Geräte')}">${shown.length ? shown.map(([id, name, where]) => check(`pick:${id}`, name, picked.has(id), where)).join('') : `<p class="say">${t('Nothing found.', 'Nichts gefunden.')}</p>`}</div><div class="actions end"><button class="button" data-open="groups"><span>${t('Cancel', 'Abbrechen')}</span></button><button class="button main" data-open="groups"><span>${t('Save', 'Speichern')}</span></button></div></div>`;
};
const group = ([id, name, level, after, count], view) => {
  const own = id === 'own';
  const set = st.levels[id] || (own ? level : 'default'), applied = set === 'default' ? level : set, wait = st.afters[id] || after;
  const line = applied === 'off' ? `${levelName(applied)} · ${devices(count)}` : `${levelName(applied)}, ${afterFor(wait)} · ${devices(count)}`;
  const open = view === `group${id}` || (own && view === 'owngroup');
  let below = '';
  if (open) {
    const levels = [['default', `${t('Default', 'Standard')}: ${(own ? levelName('daily') : levelName(level)).replace(/^./, (c) => c.toLowerCase())}`], ...LEVELS];
    let actions = '';
    if (own && view === 'owngroup') actions = groupForm(true);
    else if (own && st.deleting) actions = ask(t(`Delete “${name}”?`, `«${name}» löschen?`), t('Its 2 devices go back to their automatic groups, and what is set here is gone. This cannot be undone.', 'Ihre 2 Geräte gehen zurück in ihre automatischen Gruppen, und was hier eingestellt ist, ist weg. Das lässt sich nicht rückgängig machen.'), press('delete:no', t('Keep', 'Behalten')), press('delete:no', t('Delete group', 'Gruppe löschen'), 'danger'));
    else if (own) actions = `<div class="actions"><button class="button plain" data-open="owngroup"><span>${t('Name and devices', 'Name und Geräte')}</span></button>${press('delete:ask', t('Delete group', 'Gruppe löschen'), 'plain')}</div>`;
    below = `<div class="more-in">${fieldSelect(`level:${id}`, t('When offline', 'Wenn offline'), levels, set)}${applied === 'off' ? '' : fieldSelect(`after:${id}`, t('After', 'Nach'), AFTERS.map((m) => [m, duration(m)]), wait)}${actions}</div>`;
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

const actions = {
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
};

/* ===== proposal: setup with a page per thing, and step by step ===== */
let dropChart;
const proposal = (() => {
  // What was set in the proposal: the overview and the steps show the same.
  const pr = {
    saved: null, deleting: false, from: 'setup', query: '', shown: true,
    out: new Set(['test']), radios: { zigbee: true, wifi: true, bluetooth: true, zwave: true },
    levels: {}, afters: {}, types: {}, skipped: new Set([3]),
    sent: { r: true, k: false }, time: '08:00', urgent: true, over: true, language: 0,
    own: { name: GROUPS[5][1], picks: new Set(['mower', 'pump']) }, added: [], draft: null,
  };
  const STEPS = [t('Devices', 'Geräte'), t('Groups', 'Gruppen'), t('Batteries', 'Batterien'), t('Messages', 'Meldungen'), t('This page', 'Diese Seite')];
  const ALL = STEPS.length;
  const LATER = t('Messages start only when you have finished the last step.', 'Meldungen beginnen erst, wenn du den letzten Schritt abgeschlossen hast.');

  const hidden = (html) => html.replace('<p', '<p hidden');
  const savedBelow = (key) => (pr.saved === key ? answer(t('Saved', 'Gespeichert')) : hidden(answer('')));
  const mini = (text) => `<p class="small">${text}</p>`;
  const withData = (html, data) => html.replace('<button ', `<button ${data} `);
  const add = (to, label) => acts(withData(btn(label, 'plain', 'plus'), `data-open="${to}"`));
  const flip = (key, on) => withData(sw(on), `data-p="${key}"`);
  const pickOne = (key, items, on) => { let i = 0; return choice(items, on).replace(/<button /g, () => `<button data-p="${key}:${i++}" `); };
  // The shared list to choose from, each option with its value.
  const list = (key, label, options, current) => {
    let i = 0;
    return select(label, ...options.map(([, name]) => name)).replace('<select ', `<select data-p="${key}" `)
      .replace(/<option>/g, () => { const v = options[i++][0]; return `<option value="${v}"${String(v) === String(current) ? ' selected' : ''}>`; });
  };
  const checkbox = (key, label, on, line) => `<label class="check"><input type="checkbox" data-p="${key}" ${on ? 'checked' : ''}><span>${label}${small(line)}</span></label>`;
  const form = (inner, save, to) => `${inner}<div class="actions"><button class="button main" data-p="${save}"><span>${t('Save', 'Speichern')}</span></button>${opens(to, t('Cancel', 'Abbrechen'))}</div>`;

  /* ----- devices: radios and what is left out ----- */
  const FOUND = 42;
  const checked = () => FOUND - pr.out.size;
  const RADIOS = [['zigbee', 'Zigbee', 'link-variant'], ['wifi', t('Wi-Fi', 'WLAN'), 'web'], ['bluetooth', 'Bluetooth', 'radar'], ['zwave', 'Z-Wave', 'home']];
  const OUT = [
    ['test', t('Test button', 'Testtaster'), t('Utility room', 'Technikraum')],
    ['remote', DEVICE.remote[0], DEVICE.remote[1]],
    ['dryer', DEVICE.dryer[0], DEVICE.dryer[1]],
    ['weather', DEVICE.weather[0], DEVICE.weather[1]],
    ['motion', DEVICE.motion[0], DEVICE.motion[1]],
  ];
  const pale = (html) => html.replace('class="row"', 'class="row pale"');
  const outRows = () => OUT.filter(([id]) => pr.out.has(id)).map(([id, name, where]) => pale(row(mark('unknown', 1), name, where, withData(btn(t('Check again', 'Wieder prüfen')), `data-p="back:${id}"`)))).join('')
    || mini(t('Nothing is left out. A device you do not want checked stands here.', 'Nichts ist ausgelassen. Hier steht, was Dead Parrot nicht prüfen soll.'));
  const leftOut = () => `<h3 class="sub">${t('Not checked', 'Nicht geprüft')}</h3>${outRows()}${add('leaveout', t('Leave a device out', 'Gerät auslassen'))}`
    + mini(t('Phones, network clients and services are not watched anyway, and neither are devices that are often switched off, such as speakers and televisions.', 'Telefone, Netzwerkgeräte und Dienste werden sowieso nicht überwacht, auch nicht Geräte, die oft ausgeschaltet sind, wie Lautsprecher und Fernseher.'));
  const radioRows = () => RADIOS.map(([id, name, sym]) => setting(round(sym), name, '', flip(`radio:${id}`, pr.radios[id]))).join('')
    + mini(t('Switched off means: only the signal of these devices is not compared. Offline, battery and messages stay.', 'Ausgeschaltet heisst: Nur der Empfang dieser Geräte wird nicht verglichen. Nicht erreichbar, Batterie und Meldungen bleiben.'));

  /* ----- groups ----- */
  const groupList = () => [...GROUPS.filter(([id]) => id !== 'own' || pr.own).map((g) => (g[0] === 'own' ? ['own', pr.own.name, g[2], g[3], pr.own.picks.size] : g)), ...pr.added];
  const isOwn = (id) => id === 'own' || id.startsWith('new');
  // An automatic group can stand at its default; a group of one's own has its level.
  const setOf = ([id, , level]) => pr.levels[id] || (isOwn(id) ? level : 'default');
  const applied = (g) => (setOf(g) === 'default' ? g[2] : setOf(g));
  // `critical` set without a waiting time of its own waits 15 minutes at most.
  const waitOf = (g) => pr.afters[g[0]] || (applied(g) === 'critical' ? Math.min(g[3], 15) : g[3]);
  const groupLine = (g) => (applied(g) === 'off' ? `${levelName('off')} · ${devices(g[4])}` : `${levelName(applied(g))}, ${afterFor(waitOf(g))} · ${devices(g[4])}`);
  const levelList = (g) => {
    const lower = (x) => x.replace(/^./, (c) => c.toLowerCase());
    const levels = [...(isOwn(g[0]) ? [] : [['default', `${t('Default', 'Standard')}: ${lower(levelName(g[2]))}`]]), ...LEVELS];
    return list(`level:${g[0]}`, `${g[1]}: ${t('When offline', 'Wenn offline')}`, levels, setOf(g));
  };
  const ownCount = () => (pr.own ? 1 : 0) + pr.added.length;
  const groupsPage = () => {
    const link = (g) => goTo('', g[1], groupLine(g), `group-${g[0]}`);
    const off = groupList().filter((g) => applied(g) === 'off');
    return wayBack('setup', t('Groups', 'Gruppen'))
      + box('', mini(t('For all devices in it. A single device can differ on its own page.', 'Gilt für alle Geräte darin. Ein einzelnes Gerät kann auf seiner Seite abweichen.'))
        + groupList().filter((g) => applied(g) !== 'off').map(link).join('')
        + (off.length ? `<h3 class="sub">${t('Not checked', 'Nicht geprüft')}</h3>${off.map((g) => pale(link(g))).join('')}` : '')
        + (ownCount() ? '' : mini(t('A group of your own gathers devices that belong together, such as garden tools, under one rule.', 'Eine eigene Gruppe fasst Geräte, die zusammengehören, etwa die Gartengeräte, unter einer Regel zusammen.')))
        + add('newgroup', t('Add a group of your own', 'Eigene Gruppe hinzufügen')), 'wide');
  };
  // The devices of a group: those picked for one of one's own, some names and the rest as a number for the others.
  const MEMBERS = {
    network: [['Router', t('Utility room', 'Technikraum')], DEVICE.ap, [t('Upstairs access point', 'Access Point oben'), t('Upstairs hall', 'Gang oben')]],
    locks: [DEVICE.lock],
    zigbee: [DEVICE.motion, DEVICE.valve, DEVICE.window],
    wifi: [DEVICE.dryer, DEVICE.washer, DEVICE.weather],
    other: [DEVICE.remote, DEVICE.freezer],
  };
  const picksOf = (id) => (id === 'own' ? pr.own.picks : pr.added.find((g) => g[0] === id)[5]);
  const members = ([id, , , , count]) => {
    const named = isOwn(id) ? PICK.filter(([d]) => picksOf(id).has(d)).map(([, name, where]) => [name, where]) : MEMBERS[id];
    const rest = count - named.length;
    return named.map(([name, where]) => row('', name, where)).join('')
      + (rest ? row('', small(t(`and ${rest} more`, `und ${rest} weitere`))) : '')
      || mini(t('No device yet. Here stands what this group applies to.', 'Noch kein Gerät. Hier steht, wofür diese Gruppe gilt.'));
  };
  const groupPage = (narrow, at) => {
    const g = groupList().find(([id]) => id === at.split('-')[1]) || groupList()[0];
    const [id, name] = g, own = isOwn(id);
    let end = '';
    if (own && pr.deleting) end = ask(t(`Delete “${name}”?`, `«${name}» löschen?`), t(`Its ${devices(g[4])} go back to their automatic groups, and what is set here is gone. This cannot be undone.`, `Ihre ${devices(g[4])} gehen zurück in ihre automatischen Gruppen, und was hier eingestellt ist, ist weg. Das lässt sich nicht rückgängig machen.`), withData(btn(t('Keep', 'Behalten')), 'data-p="keep"'), withData(btn(t('Delete group', 'Gruppe löschen'), 'danger'), `data-p="delete:${id}"`));
    else if (own) end = acts(withData(btn(t('Delete group', 'Gruppe löschen'), 'plain'), 'data-p="askdelete"'));
    return wayBack('groups', name)
      + `<div class="wide">${box('', (own ? goTo('', t('Name and devices', 'Name und Geräte'), `${name}, ${devices(g[4])}`, `editgroup-${id}`) : '')
        + setting('', t('When offline', 'Wenn offline'), devices(g[4]), levelList(g))
        + (applied(g) === 'off' ? '' : setting('', t('Waiting time', 'Wartezeit'), t('how long it may be gone before it counts', 'wie lange es weg sein darf, bis es zählt'), list(`after:${id}`, t('Waiting time', 'Wartezeit'), AFTERS.map((m) => [m, duration(m)]), waitOf(g)))))}${savedBelow(`group:${id}`)}</div>`
      + box(t('Devices', 'Geräte'), members(g), 'wide')
      + (end && `<div class="wide">${end}</div>`);
  };
  const groupForm = (id) => {
    const own = Boolean(id);
    const name = !own ? '' : id === 'own' ? pr.own.name : pr.added.find((g) => g[0] === id)[1];
    const draft = pr.draft || { name, picks: new Set(own ? picksOf(id) : []) };
    const shown = PICK.filter(([, a, b]) => `${a}\n${b}`.toLowerCase().includes(pr.query.toLowerCase()));
    const to = own ? `group-${id}` : 'groups';
    return wayBack(to, own ? t('Name and devices', 'Name und Geräte') : t('New group', 'Neue Gruppe'))
      + box('', form(`<label class="field"><span>Name</span><input data-p="name" value="${draft.name}"></label><label class="field mt"><span>${t('Search', 'Suchen')}</span><input type="search" data-p="query" value="${pr.query}"></label>${mini(t(`${draft.picks.size} chosen`, `${draft.picks.size} ausgewählt`))}<div class="picklist" role="group" aria-label="${t('Devices', 'Geräte')}">${shown.length ? shown.map(([id, name, where]) => checkbox(`pick:${id}`, name, draft.picks.has(id), where)).join('') : `<p class="say">${t('Nothing found.', 'Nichts gefunden.')}</p>`}</div>`, own ? `savegroup:${id}` : 'addgroup', to), 'wide');
  };

  /* ----- batteries: the type of every device with one ----- */
  const USUAL = ['AAA', 'AA', 'C', 'D', '9V', 'CR2032', 'CR2450', 'CR2477', 'CR123A', 'CR2', 'CR1632', 'CR2430', 'LR44', '18650'];
  const MISSING = [['gate', 'door', t('Gate contact', 'Torkontakt'), t('Garden', 'Garten')], ['mailbox', 'message', t('Letterbox sensor', 'Briefkastensensor'), t('Entrance', 'Eingang')], ['button', 'gesture-tap', t('Bathroom button', 'Taster Bad'), t('Bathroom', 'Bad')]];
  const KNOWN = [['window', 'door', DEVICE.window[0], DEVICE.window[1], 'CR2032'], ['remote', 'home', DEVICE.remote[0], DEVICE.remote[1], 'CR2430'], ['motion', 'motion-sensor', DEVICE.motion[0], DEVICE.motion[1], 'CR2450'], ['valve', 'heating-coil', DEVICE.valve[0], `${DEVICE.valve[1]} · ${t('2 pieces', '2 Stück')}`, 'AA']];
  const missing = () => MISSING.filter(([id]) => !pr.types[id]).length;
  const typeRow = ([id, sym, name, where, known]) => setting(round(sym), name, where, list(`type:${id}`, name, [['', t('Not entered', 'Nicht eingetragen')], ...USUAL.map((x) => [x, x])], pr.types[id] ?? known ?? ''));
  const knownCount = () => t(`${KNOWN.length + MISSING.length - missing()} of ${KNOWN.length + MISSING.length} devices with a battery have a type.`, `${KNOWN.length + MISSING.length - missing()} von ${KNOWN.length + MISSING.length} Geräten mit Batterie haben einen Typ.`);
  const where = t('Dead Parrot takes the type from the device, from another of the same model or from its library. A low battery then says which one to buy.', 'Dead Parrot nimmt den Typ vom Gerät, von einem gleichen Modell oder aus seiner Bibliothek. Eine schwache Batterie sagt dann, welche du kaufen musst.');

  /* ----- messages ----- */
  const PHONES = [['r', t('Robin’s phone', 'Telefon von Robin')], ['k', t('Kim’s phone', 'Telefon von Kim')]];
  const phones = () => Object.values(pr.sent).filter(Boolean).length;
  const phoneCount = () => n(phones(), t('1 phone', '1 Telefon'), t('# phones', '# Telefone'));
  const sendRows = () => PHONES.map(([id, name]) => setting(round('bell'), name, '', flip(`send:${id}`, pr.sent[id]))).join('');
  const howRows = () => setting('', t('Daily summary', 'Sammelmeldung'), t('only when something is new', 'nur wenn etwas Neues da ist'), `<input class="time" type="time" data-p="time" value="${pr.time}" aria-label="${t('Daily summary', 'Sammelmeldung')}">`)
    + setting('', t('Break through a silent phone', 'Durchbricht ein stummes Telefon'), t('also at night, only what is urgent: by default smoke, gas, carbon monoxide, overheating and overpowering; companion app only', 'auch nachts, nur was dringend ist: standardmässig Rauch, Gas, Kohlenmonoxid, Überhitzung und Überlast; nur Companion-App'), flip('urgent', pr.urgent))
    + setting('', t('Also say when it is over', 'Auch melden, wenn es vorbei ist'), t('replaces a critical message by one that says how long it lasted; off: the message is only removed', 'ersetzt eine kritische Meldung durch eine, die sagt, wie lange es dauerte; aus: die Meldung wird nur entfernt'), flip('over', pr.over))
    + setting('', t('Language', 'Sprache'), t('of the messages', 'der Meldungen'), pickOne('language', ['Auto', 'Deutsch', 'English'], pr.language));
  const noPhone = () => (phones() ? '' : mini(t('No phone chosen: no message is sent.', 'Kein Telefon gewählt: Es kommt keine Meldung.')));
  const messagesPage = () => wayBack('setup', t('Messages', 'Meldungen'))
    + `<div>${box(t('Send to', 'Senden an'), sendRows() + noPhone())}${savedBelow('send')}</div>`
    + `<div>${box(t('When and how', 'Wann und wie'), howRows())}${savedBelow('how')}</div>`;

  /* ----- the overview ----- */
  const areaRow = (to, sym, name, line) => `<button class="row" data-open="${to}">${round(sym)}<span class="text">${name}${small(line)}</span>${more}</button>`;
  const groupsLine = () => {
    const own = ownCount();
    return t(`${groupList().length} groups, ${own} of your own`, `${groupList().length} Gruppen, ${own} eigene`);
  };
  const devicesLine = () => t(`${checked()} checked, ${pr.out.size} left out`, `${checked()} geprüft, ${pr.out.size} ausgelassen`);
  const typesLine = () => (missing() ? n(missing(), t('1 type missing', '1 Typ fehlt'), t('# types missing', '# Typen fehlen')) : t('every type entered', 'alle Typen eingetragen'));
  const messagesLine = () => (phones() ? `${phoneCount()}, ${t('summary at', 'Sammelmeldung um')} ${pr.time}` : t('no phone chosen, no message is sent', 'kein Telefon gewählt, es kommt keine Meldung'));
  const page = (cls) => thisPage({
    shown: pr.shown, to: cls.to, who: cls.who, cls: cls.cls, words: ['Plain words only, and no dead birds.', 'Nur klare Worte, und keine toten Vögel.'],
    extra: cls.other ? `<button class="row"><span class="text">${t('All other options', 'Alle anderen Optionen')}${small(t('Minutes until a device counts as gone and more, on the page of the integration', 'Minuten, bis ein Gerät als weg gilt, und mehr, auf der Seite der Integration'))}</span>${more}</button>` : '',
  });
  const setupView = () => ways(0, 'start-1')
    + box(t('Areas', 'Bereiche'), areaRow('devices', 'shape', t('Devices', 'Geräte'), devicesLine())
      + areaRow('groups', 'account-group', t('Groups', 'Gruppen'), groupsLine())
      + areaRow('batteries', 'battery-70', t('Battery types', 'Batterietypen'), typesLine())
      + areaRow('messages', 'bell', t('Messages', 'Meldungen'), messagesLine())
      + areaRow('muted', 'eye', t('Muted', 'Stumm'), muteLine()), 'two-thirds')
    + page({ cls: 'third', to: 'seers', who: 'Robin, Kim', other: true })
    + box(t('In this mockup: other moments', 'Im Muster: andere Momente'), areaRow('first', 'star-four-points', t('The first time', 'Der erste Start'), t('Setup before anything is set', '«Einrichten», bevor etwas eingestellt ist')), 'wide');

  const first = () => `<section class="box empty wide">${icon('hass-dead-parrot')}<p>${t(`Dead Parrot has found ${FOUND} devices and is watching them. ${ALL} short steps set up the rest.`, `Dead Parrot hat ${FOUND} Geräte gefunden und schaut schon nach ihnen. Den Rest stellst du in ${ALL} kurzen Schritten ein.`)}</p><p class="small">${LATER}</p><div class="actions">${opens('start-1', t('Step by step', 'Schritt für Schritt'), 'main')}${opens('setup', t('Do it myself', 'Selber einrichten'))}</div></section>`;

  /* ----- step by step ----- */
  const onboarding = (narrow, at) => {
    const step = Math.min(ALL + 1, Math.max(1, +at.split('-')[1] || 1));
    const top = ways(1, 'start-1', stepOf(step, ALL)) + steps(STEPS, step, 'start', step > 3 ? [...pr.skipped] : []);
    if (step > ALL) return top + summary();
    const act = (more_ = {}) => stepActs(step, ALL, 'start', more_);
    if (step === 1) {
      return top + mini(t('Every step is saved at once. You can stop at any time and go on later.', 'Jeder Schritt wird gleich gespeichert. Du kannst jederzeit aufhören und später weitermachen.')).replace('class="small"', 'class="wide small"')
        + box(t('Is there anything Dead Parrot should not check?', 'Soll Dead Parrot etwas nicht prüfen?'),
          `<p>${t(`Found: ${FOUND} devices in 10 rooms. All are checked, take away only what should not be.`, `Gefunden: ${FOUND} Geräte in 10 Räumen. Alle werden geprüft, nimm nur weg, was nicht geprüft werden soll.`)}</p>`
          + leftOut() + `<h3 class="sub">${t('Radios whose signal is compared', 'Funkbereiche, deren Empfang verglichen wird')}</h3>${radioRows()}`
          + act({ main: t(`Use ${checked()} devices`, `${checked()} Geräte übernehmen`) }), 'wide');
    }
    if (step === 2) {
      return top + box(t('What is urgent, what can wait?', 'Was ist dringend, was hat Zeit?'),
        mini(t('“Report at once” is for what cannot wait: by default the network and the locks.', '«Sofort melden» ist für das, was nicht warten kann: standardmässig Netzwerk und Schlösser.'))
        + groupList().map((g) => setting('', g[1], `${devices(g[4])}${applied(g) === 'off' ? '' : ` · ${afterFor(waitOf(g))}`}`, levelList(g))).join('')
        + mini(t('Waiting times and groups of your own are in the overview.', 'Wartezeiten und eigene Gruppen findest du in der Übersicht.'))
        + act(), 'wide');
    }
    if (step === 3) {
      return top + box(t('Which batteries are missing?', 'Welche Batterien fehlen?'), `<p>${where}</p>${mini(knownCount())}${MISSING.map(typeRow).join('')}${act({ optional: true })}`, 'wide');
    }
    if (step === 4) {
      return top + box(t('Who gets the messages, and when?', 'Wer bekommt die Meldungen, und wann?'), `<p>${LATER}</p><h3 class="sub">${t('Send to', 'Senden an')}</h3>${sendRows()}${noPhone()}<h3 class="sub">${t('When and how', 'Wann und wie')}</h3>${howRows()}${act()}`, 'wide');
    }
    const question = t('Who should see the page?', 'Wer soll die Seite sehen?');
    return top + seers(...users()).replace('<section class="box ">', `<section class="box wide"><div class="top"><h2>${question}</h2></div>`)
      + page({ cls: 'wide', who: null }) + `<div class="wide">${act()}</div>`;
  };

  const summary = () => {
    const item = (sym, name, line, step, out) => row(round(sym), name, line, opens(`start-${step}`, out ? t('Catch up', 'Nachholen') : t('Change', 'Ändern')));
    const onOff = (on) => (on ? t('on', 'an') : t('off', 'aus'));
    const urgent = groupList().filter((g) => applied(g) === 'critical').map((g) => g[1]);
    const out = pr.skipped.has(3) && missing();
    return status('ok', t('Dead Parrot is set up', 'Dead Parrot ist eingerichtet'), phones() ? t(`Messages go to ${phoneCount()} from now on.`, `Meldungen gehen ab jetzt an ${phoneCount()}.`) : t('No phone chosen: no message is sent.', 'Kein Telefon gewählt: Es kommt keine Meldung.'))
      + box(t('What is set', 'Was eingestellt ist'), item('shape', t('Devices', 'Geräte'), devicesLine(), 1)
        + item('link-variant', t('Compare signal', 'Empfang vergleichen'), RADIOS.filter(([id]) => pr.radios[id]).map((r) => r[1]).join(', ') || t('none', 'keine'), 1)
        + item('account-group', t('Report at once', 'Sofort melden'), urgent.join(', ') || t('no group', 'keine Gruppe'), 2)
        + item('battery-70', t('Battery types', 'Batterietypen'), out ? `${t('left out', 'ausgelassen')}, ${typesLine()}` : typesLine(), 3, out)
        + item('bell', t('Send to', 'Senden an'), PHONES.filter(([id]) => pr.sent[id]).map((p) => p[1]).join(', ') || t('nobody', 'niemanden'), 4)
        + item('clock-outline', t('Daily summary', 'Sammelmeldung'), `${pr.time} · ${t('language', 'Sprache')}: ${['Auto', 'Deutsch', 'English'][pr.language]}`, 4)
        + item('volume-high', t('Break through a silent phone', 'Durchbricht ein stummes Telefon'), onOff(pr.urgent), 4)
        + item('check', t('Also say when it is over', 'Auch melden, wenn es vorbei ist'), onOff(pr.over), 4)
        + item('eye', t('This page', 'Diese Seite'), `${pr.shown ? t('in the sidebar', 'in der Seitenleiste') : t('not in the sidebar', 'nicht in der Seitenleiste')}, ${t('for', 'für')} Robin, Kim`, 5)
        + acts(opens('today', t('Go to Today', 'Zu Heute'), 'main')), 'wide');
  };

  /* ----- pages behind Setup ----- */
  const mutedPage = () => wayBack('setup', t('Muted', 'Stumm'))
    + box('', mutedRows() + (mutedCount() ? '' : mini(t('Nothing is muted. Here stands what you have muted: it stays quiet until you let it report again.', 'Nichts ist stumm. Hier steht, was du stumm geschaltet hast: Es meldet sich erst wieder, wenn du es zulässt.'))), 'wide');
  const devicesPage = () => wayBack('setup', t('Devices', 'Geräte'))
    + `<div>${box(t('Checked', 'Geprüft'), `<p>${t(`${checked()} of ${FOUND} devices are checked.`, `${checked()} von ${FOUND} Geräten werden geprüft.`)}</p>${leftOut()}`)}${savedBelow('out')}</div>`
    + `<div>${box(t('Radios whose signal is compared', 'Funkbereiche, deren Empfang verglichen wird'), radioRows())}${savedBelow('radio')}</div>`;
  const leaveOutPage = () => {
    const draft = pr.draft || { picks: new Set() };
    return wayBack(pr.from, t('Leave a device out', 'Gerät auslassen'))
      + box('', form(`${mini(t('A device left out is not watched. An open problem of it ends.', 'Ein ausgelassenes Gerät wird nicht überwacht. Ein offenes Problem davon endet.'))}<div class="picklist" role="group" aria-label="${t('Devices', 'Geräte')}">${OUT.filter(([id]) => !pr.out.has(id)).map(([id, name, room]) => checkbox(`pick:${id}`, name, draft.picks.has(id), room)).join('')}</div>`, 'saveout', pr.from), 'wide');
  };
  const batteriesPage = () => {
    const rest = MISSING.filter(([id]) => !pr.types[id]);
    const done = [...MISSING.filter(([id]) => pr.types[id]), ...KNOWN];
    return wayBack('setup', t('Battery types', 'Batterietypen'))
      + `<div class="wide">${mini(where)}</div>`
      + `<div>${box(t('Missing', 'Es fehlt'), rest.map(typeRow).join('') || mini(t('Every type is entered.', 'Alle Typen sind eingetragen.')))}${savedBelow('type')}</div>`
      + box(t('Entered', 'Eingetragen'), done.map(typeRow).join(''));
  };

  dropChart = () => {
    const missingHours = DROPS.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
    const hour = (i) => `${String((11 + i) % 24).padStart(2, '0')}:00`;
    const total = DROPS.reduce((a, b) => a + (b || 0), 0);
    return `<div><p class="small">${t('Dropouts per hour, last 24 hours', 'Aussetzer pro Stunde, letzte 24 Stunden')}</p>${stat(total, t('dropouts in all', 'Aussetzer insgesamt'))}`
      + bars({
        label: t('14 dropouts in the last 24 hours, 4 in the worst hour, 2 hours without data', '14 Aussetzer in den letzten 24 Stunden, 4 in der schlechtesten Stunde, 2 Stunden ohne Daten'),
        n: DROPS.length, side: [{ v: DROPS, c: 'var(--problem)' }], missing: missingHours, now: 23, labels: [1, 7, 13, 19].map((i) => [i, hour(i)]),
        read: (i) => (DROPS[i] === null ? ['–', `${t('no data', 'keine Daten')}, ${hour(i)}`] : [String(DROPS[i]), `${DROPS[i] === 1 ? t('dropout', 'Aussetzer') : t('dropouts', 'Aussetzer')}, ${hour(i)}`]),
      })
      + legend(['var(--problem)', t('dropouts', 'Aussetzer')], ['transparent', t('no data', 'keine Daten'), 'unknown-area'])
      + `<p class="say">${t('It has not restarted since 3 January, so it was not without power.', 'Kein Neustart seit dem 3. Januar, also war es nicht ohne Strom.')}</p></div>`;
  };

  /* ----- behaviour ----- */
  const set = (key) => { pr.saved = key; return true; };
  const on = {
    click(e) {
      const el = e.target.closest('[data-p]');
      const b = e.target.closest('button');
      if (b?.dataset.open) {
        if (b.dataset.open === 'leaveout') pr.from = tab;
        if (tab === 'start-3') pr.skipped[b.classList.contains('plain') ? 'add' : 'delete'](3);
        pr.saved = null; pr.deleting = false; pr.query = ''; pr.draft = null;
        return;
      }
      if (!el) {
        if (b?.getAttribute('aria-label') === t('Show in the sidebar', 'In der Seitenleiste zeigen')) { pr.shown = !pr.shown; return true; }
        return actions.click(e);
      }
      if (el.matches('input, select')) return;
      const [k, v] = el.dataset.p.split(':');
      if (k === 'radio') { pr.radios[v] = !pr.radios[v]; return set('radio'); }
      if (k === 'send') { pr.sent[v] = !pr.sent[v]; return set('send'); }
      if (k === 'urgent' || k === 'over') { pr[k] = !pr[k]; return set('how'); }
      if (k === 'language') { pr.language = +v; return set('how'); }
      if (k === 'back') { pr.out.delete(v); return set('out'); }
      if (k === 'askdelete') pr.deleting = true;
      else if (k === 'keep') pr.deleting = false;
      else if (k === 'delete') {
        if (v === 'own') pr.own = null;
        else pr.added = pr.added.filter((g) => g[0] !== v);
        pr.deleting = false; tab = 'groups';
      } else if (k === 'saveout') {
        pr.draft?.picks.forEach((id) => pr.out.add(id));
        pr.draft = null; pr.saved = 'out'; tab = pr.from;
      } else if (k === 'savegroup' || k === 'addgroup') {
        const own = k === 'savegroup';
        const old = own && groupList().find((g) => g[0] === v);
        const draft = pr.draft || { name: own ? old[1] : '', picks: own ? picksOf(v) : new Set() };
        const name = draft.name.trim();
        if (!name) { document.querySelector(':focus')?.blur(); return true; }
        if (own) {
          if (v === 'own') pr.own = { name, picks: draft.picks };
          else pr.added = pr.added.map((g) => (g[0] === v ? [v, name, g[2], g[3], draft.picks.size, draft.picks] : g));
          tab = `group-${v}`; pr.saved = `group:${v}`;
        } else { pr.added.push([`new${pr.added.length}`, name, 'daily', 720, draft.picks.size, draft.picks]); tab = 'groups'; }
        pr.draft = null; pr.query = '';
      } else return;
      return true;
    },
    change(e) {
      if (e.target.dataset.dp) return actions.change(e);
      const [k, v] = (e.target.dataset.p || '').split(':');
      const value = e.target.value;
      const edited = tab.startsWith('editgroup') && (tab.split('-')[1] || 'own');
      const draft = () => (pr.draft = pr.draft || (edited ? { name: groupList().find((g) => g[0] === edited)[1], picks: new Set(picksOf(edited)) } : { name: '', picks: new Set() }));
      if (k === 'level') { pr.levels[v] = value; return set(`group:${v}`); }
      if (k === 'after') { pr.afters[v] = +value; return set(`group:${v}`); }
      if (k === 'type') { pr.types[v] = value; return set('type'); }
      if (k === 'time') { pr.time = value || pr.time; return set('how'); }
      if (k === 'pick') draft().picks[e.target.checked ? 'add' : 'delete'](v);
      else if (k === 'name') draft().name = value;
      else if (k === 'query') pr.query = value;
      else return;
      // A name is kept without drawing again, so that the button pressed next is still there.
      return k !== 'name';
    },
  };

  return {
    date: '2027-01-01',
    title: t('Setup: a page per thing, step by step, and a name that shows the state', 'Einrichten: eine Seite pro Sache, Schritt für Schritt, und ein Name, der den Zustand zeigt'),
    changes: [
      t('Sidebar: “Dead Parrot” when all is well, “Just stunned (6)” for a notice, “Ex-parrot (1)” for a problem. Without humour, at an alarm such as smoke or water and while nothing is known it stays “Dead Parrot” with the number.', 'Seitenleiste: «Dead Parrot», wenn alles gut ist, «Nur betäubt (6)» bei Hinweisen, «Ex-Papagei (1)» bei einem Problem. Ohne Humor, bei einem Alarm wie Rauch oder Wasser und solange nichts bekannt ist, bleibt «Dead Parrot» mit Zahl.'),
      t('Groups: no form in the list any more. Every group has its own page, each setting works at once. A group of your own starts with name and devices, below stand the devices of the group, delete is the last button.', 'Gruppen: kein Formular mehr in der Liste. Jede Gruppe hat ihre Seite, jede Einstellung gilt sofort. Eine eigene Gruppe beginnt mit Name und Geräten, darunter stehen die Geräte der Gruppe, Löschen ist der letzte Knopf.'),
      t('What is not checked, groups and left out devices, stays in the list, pale and at its end. An empty list says what it is for.', 'Was nicht geprüft wird, Gruppen und ausgelassene Geräte, bleibt blass am Schluss der Liste. Eine leere Liste sagt, wofür sie ist.'),
      t('Setup as an overview or step by step, in five steps: devices, groups, battery types, messages, this page. At the end a summary.', '«Einrichten» als Übersicht oder Schritt für Schritt, in fünf Schritten: Geräte, Gruppen, Batterien, Meldungen, diese Seite. Am Schluss eine Zusammenfassung.'),
      t('New on the page: devices left out and radios (today in the options of the integration) and battery types (today on the page of each device). Messages switch from boxes with Save to switches.', 'Neu auf der Seite: ausgelassene Geräte und Funkbereiche (heute in den Optionen der Integration) und Batterietypen (heute auf der Seite jedes Geräts). Bei «Senden an» Schalter statt Kästchen mit Speichern.'),
      t('Dropouts per hour with the shared bars: touching a bar or the arrow keys show its value.', 'Aussetzer pro Stunde mit dem gemeinsamen Balkendiagramm: Berühren oder Pfeiltasten zeigen den Wert.'),
      t('To be built: messages wait until the last step is done.', 'Noch zu bauen: Meldungen warten, bis der letzte Schritt abgeschlossen ist.'),
      t('Open: who sees the page is chosen per person. Hiding the entry for one person is not tried yet. Today only administrators can open the page, and only they can change something.', 'Offen: Wer die Seite sieht, wird pro Person gewählt. Das Ausblenden des Eintrags pro Person ist noch nicht getestet. Heute können nur Administratoren die Seite öffnen, und nur sie können etwas ändern.'),
    ],
    tabs: [
      { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), get count() { return needs(); }, body: today },
      { id: 'house', sym: 'home-floor-1', name: t('House', 'Haus'), body: house },
      { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupView },
      { id: 'first', of: 'setup', body: first },
      { id: 'start', of: 'setup', body: onboarding },
      { id: 'devices', of: 'setup', body: devicesPage },
      { id: 'leaveout', of: 'setup', body: leaveOutPage },
      { id: 'groups', of: 'setup', body: groupsPage },
      { id: 'group', of: 'setup', body: groupPage },
      { id: 'editgroup', of: 'setup', body: (narrow, at) => groupForm(at.split('-')[1] || 'own') },
      { id: 'newgroup', of: 'setup', body: () => groupForm() },
      { id: 'batteries', of: 'setup', body: batteriesPage },
      { id: 'messages', of: 'setup', body: messagesPage },
      { id: 'muted', of: 'setup', body: mutedPage },
      { id: 'seers', of: 'setup', body: () => wayBack('setup', t('Who sees the page', 'Wer die Seite sieht')) + seers(...users()) },
    ],
    on,
  };
})();

extension('dead-parrot', {
  name: 'Dead Parrot', icon: 'hass-dead-parrot',
  // The parrot hangs, sits or flies; without humour the plain symbols of Home Assistant.
  get side() { return `dead-parrot-${tone()}`; },
  get sidePlain() { return { problem: 'dead-parrot-plain', notice: 'alert-circle', ok: 'check-circle' }[tone()]; },
  get sideCount() { return needs(); },
  // Proposed: the name says the state too; without humour it stays.
  get sideName() { return show === 'proposal' && !plain ? { problem: t('Ex-parrot', 'Ex-Papagei'), notice: t('Just stunned', 'Nur betäubt') }[tone()] : undefined; },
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
  on: actions,
  proposal,
});
}
