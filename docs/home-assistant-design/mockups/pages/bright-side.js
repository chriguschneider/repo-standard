// Bright Side as the energy centre, as approved on 2027-01-01, not built yet.
// Month and year as the README says under Statistics. Learning shade from past
// hours is not tried yet. All names, times and values
// are invented.
{
  const st = { cell: 'W7', period: 0, off: 0, mode: 'suggest', source: 'ch', summer: 220, winter: 380 };
  const ORANGE = 'var(--warm)', BLUE = 'var(--battery)', GREY = 'var(--grid)', TEXT = 'var(--primary-text-color)', QUIET = 'var(--secondary-text-color)';

  /* ----- small helpers ----- */
  const joke1 = (en, de) => quip(en, de).replace('· ', ''); // on a line of its own, without the dot
  const add = (html, attr) => html.replace(/^<(\w+)/, `<$1 ${attr}`);
  const wrap = (...a) => row(...a).replace('class="row"', 'class="row wrap"');
  const words = (key, list) => `<div class="choice" role="radiogroup">${list.map(([id, label]) => `<button role="radio" data-bs="${key}:${id}" aria-checked="${st[key] === id}">${label}</button>`).join('')}</div>`;
  const views = (cur, list) => `<div class="choice" role="radiogroup">${list.map(([id, label]) => `<button role="radio" data-open="${id}" aria-checked="${cur === id}">${label}</button>`).join('')}</div>`;
  const pct = (v) => Math.round(v);
  const S = (a) => a.reduce((x, y) => x + y, 0);
  const chf = (v) => t(`CHF ${v}`, `${v} Fr.`);

  /* ----- the sun, 07 to 19 h, kW. Now is 15:20 (index 8). ----- */
  const HL = [[1, '08'], [3, '10'], [5, '12'], [7, '14'], [9, '16'], [11, '18']];
  const DL = [[0, '00'], [6, '06'], [12, '12'], [18, '18']];
  const eve = [0.1, 0.5, 1.1, 1.8, 2.6, 3.3, 3.8, 4.0, 3.7, 2.9, 1.9, 0.9, 0.1];
  const got = [0.1, 0.4, 0.9, 1.6, 2.3, 3.0, 3.5, 3.7, 3.5]; // 19.0 kWh
  const latest = [...got, 2.6, 1.7, 0.8, 0.1]; // 24.2 kWh
  const tomorrow = [0.1, 0.5, 1.2, 2.0, 2.9, 3.6, 4.1, 4.3, 4.0, 3.1, 2.1, 1.0, 0.1]; // 29.0 kWh
  const sunToday = (o = {}) => bars({ label: t('Sun today: measured and forecast', 'Sonne heute: gemessen und vorausgesagt'), n: 13, side: [{ v: eve, c: ORANGE, o: 0.35 }, { v: got, c: ORANGE }], lines: [{ v: latest, c: 'var(--accent-text)', dash: 1 }], now: 8, labels: HL, top: 4.4, ...o });
  const sunLegend = () => legend([ORANGE, t('measured', 'gemessen')], [ORANGE, t('forecast the evening before', 'am Vorabend vorausgesagt'), '', 'opacity:.35'], ['var(--accent-text)', t('latest forecast', 'neuste Voraussage'), 'line dashed']);
  // Tomorrow is drawn as today: the same width of bars, the same line, the same legend.

  /* ----- the house, 24 hours, kWh ----- */
  const usual = [0.4, 0.4, 0.3, 0.3, 0.4, 0.6, 1.1, 1.4, 0.9, 0.7, 0.8, 1.0, 1.4, 0.9, 0.7, 1.1, 1.3, 1.8, 2.1, 1.7, 1.3, 1.0, 0.7, 0.5];
  const used = [0.5, 0.4, 0.3, 0.4, 0.4, 0.7, 1.3, 1.2, 0.8, 0.8, 0.7, 1.5, 1.3, 0.8, 0.7, 0.9]; // up to 15 h
  const load = used.concat(usual.slice(16));
  const sun24 = Array.from({ length: 24 }, (_, i) => latest[i - 7] || 0);
  const fromSun = load.map((v, i) => Math.min(v, sun24[i]));
  const fromBat = load.map((v, i) => (i < 4 || i >= 18 ? (v - fromSun[i]) * 0.92 : 0));
  const fromNet = load.map((v, i) => Math.max(0, v - fromSun[i] - fromBat[i]));
  const OWN = pct(100 * (1 - S(fromNet) / S(load))), NET = S(fromNet).toFixed(1), USED = S(used).toFixed(1);
  const MORE = (S(used) - S(usual.slice(0, 16))).toFixed(1);
  const supply = (o = {}) => bars({ label: t('Where the power comes from, by hour', 'Woher der Strom kommt, pro Stunde'), n: 24, stack: [{ v: fromSun, c: ORANGE }, { v: fromBat, c: BLUE }, { v: fromNet, c: GREY }], now: 15, labels: DL, ...o });
  const supplyLegend = () => legend([ORANGE, t('Sun', 'Sonne')], [BLUE, t('Battery', 'Batterie')], [GREY, t('Grid', 'Netz')], [ORANGE, t('pale: expected', 'blass: erwartet'), '', 'opacity:.35']);
  const usage = (o) => bars({ label: t('Consumption today against a usual Thursday', 'Verbrauch heute gegen einen üblichen Donnerstag'), n: 24, side: [{ v: used, c: TEXT, o: 0.55 }], lines: [{ v: usual, c: TEXT, dash: 1 }], now: 15, ...o });
  const soc = [48, 42, 37, 31, 26, 21, 15, 15, 17, 23, 30, 37, 44, 51, 57, 64];
  const socNext = Array(15).fill(null).concat([64, 82, 99, 100, 91, 82, 74, 67, 61]);
  const battery = (o) => bars({ label: t('Battery charge, measured and expected', 'Ladestand der Batterie, gemessen und erwartet'), n: 24, side: [{ v: soc, c: BLUE }], lines: [{ v: socNext, c: BLUE, dash: 1 }], now: 15, top: 100, ...o });
  const price = [12, 11, 11, 11, 12, 15, 19, 18, 14, 11, 9, 8, 7, 6, 7, 7, 10, 14, 22, 24, 20, 17, 14, 13];
  const priceChart = (o) => bars({ label: t('Feed-in price by hour', 'Vergütung pro Stunde'), n: 24, side: [{ v: price, c: GREY }], now: 15, ...o });
  const MONTHS = () => t('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec', 'Jan Feb März Apr Mai Juni Juli Aug Sep Okt Nov Dez').split(' ');
  // every second name in a narrow box, counted so that the month `keep` stays
  const monthLabels = (n, months = [...Array(12).keys()], keep = 0) => months.map((m, k) => [k, MONTHS()[m]]).filter(([k]) => !n || k % 2 === keep % 2);
  const money = [26, 55, 101, 138, 181, 184, 199, 161, 118];
  const moneyLast = [28, 52, 96, 142, 170, 188, 192, 166, 128, 78, 38, 22]; // 1300 in a year

  /* ----- panels: Wh today, share of sun missing over the year ----- */
  const ROOFS = { W: [t('West roof', 'Westdach'), 1150], E: [t('East roof', 'Ostdach'), 1450], G: [t('Garage', 'Garage'), 1010] };
  const PANELS = { W1: 1120, W2: 1150, W3: 1140, W4: 1130, W5: 940, W6: 1090, W7: 760, W8: 1070, E1: 1420, E2: 1450, E3: 1430, E4: 1310, E5: 0, E6: 1390, G1: 700, G2: 900, G3: 990, G4: 1010 };
  const SHADE = { W5: 14, W7: 27, E4: 6, G1: 24, G2: 9 };
  const WHEN = { W5: ['16:00', '17:30'], W7: ['15:00', '17:30'], G1: ['08:00', '10:30'] };
  const sum = (k) => (S(Object.entries(PANELS).filter(([l]) => l[0] === k).map(([, v]) => v)) / 1000).toFixed(1); // W 8.4, E 7.0, G 3.6
  const SHADE_AVG = pct(S(Object.values(SHADE)) / Object.keys(PANELS).length);
  const panelName = (l) => `${ROOFS[l[0]][0]} ${l}`;
  // Wh as long as the best panel is below 1 kWh, else kWh with two places; one unit for all.
  const inWh = (v = PANELS) => Math.max(...Object.values(v)) < 1000;
  const amount = (wh, v = PANELS) => (inWh(v) ? String(Math.round(wh)) : (wh / 1000).toFixed(wh < 1e5 ? 2 : 0));
  const unit = (v = PANELS) => (inWh(v) ? 'Wh' : 'kWh');

  function house({ panels = false, shade = false, bare = false, tree = !bare, values = PANELS } = {}) {
    const full = (Math.max(...Object.values(values)) * 1500) / 1450; // the bar under a panel
    const cell = (x, y, l) => {
      const wh = values[l], sh = SHADE[l] || 0, dead = !wh && !bare, sel = !bare && l === st.cell;
      const txt = shade ? (sh ? `${sh} %` : '–') : bare ? '' : amount(wh, values);
      const fill = bare ? '#44739e' : shade ? `color-mix(in srgb, #0d2233 ${Math.min(90, sh * 2.8)}%, #6f9cc4)` : dead ? 'var(--notice-soft)' : '#44739e';
      const col = dead && !shade ? 'var(--primary-text-color)' : '#fff';
      return `<g class="go" data-bs="cell:${l}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${panelName(l)}"><rect x="${x}" y="${y}" width="56" height="56" rx="8" style="fill:${fill};${sel ? 'stroke:var(--primary-text-color);stroke-width:3' : dead && !shade ? 'stroke:var(--notice);stroke-width:2.5' : ''}"/><text x="${x + 28}" y="${y + 20}" text-anchor="middle" class="pl" style="fill:${col}">${l}</text><text x="${x + 28}" y="${y + 39}" text-anchor="middle" class="pv" style="fill:${col}">${txt}</text>${shade || dead || bare ? '' : `<rect x="${x + 7}" y="${y + 46}" width="42" height="4" rx="2" style="fill:#fff;opacity:.3"/><rect x="${x + 7}" y="${y + 46}" width="${42 * Math.min(1, wh / full)}" height="4" rx="2" style="fill:${ORANGE}"/>`}</g>`;
    };
    const area = (x, y, w, h, k, share, extra = '') => {
      const name = ROOFS[k][0];
      if (panels) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="ar"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" class="an">${name}</text>`;
      return `<g class="go" data-bs="go:solar" tabindex="0" role="button" aria-label="${name}, ${sum(k)} kWh"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" style="fill:#44739e"/><text x="${x + w / 2}" y="${y + h / 2 - 8}" text-anchor="middle" class="ann">${name}</text><text x="${x + w / 2}" y="${y + h / 2 + 18}" text-anchor="middle" class="anv">${sum(k)} kWh</text><rect x="${x + 14}" y="${y + h - 14}" width="${w - 28}" height="5" rx="2.5" style="fill:#fff;opacity:.3"/><rect x="${x + 14}" y="${y + h - 14}" width="${(w - 28) * share}" height="5" rx="2.5" style="fill:${ORANGE}"/>${extra}</g>`;
    };
    const side = (x, y, w, h, share) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" style="fill:${share ? ORANGE : '#44739e'};opacity:${share ? Math.max(0.35, share) : 0.28}"/>`;
    let g = side(62, 42, 328, 11, 0) + side(41, 60, 11, 310, 1) + side(400, 60, 11, 310, 0) + side(62, 378, 328, 11, 0.45);
    g += area(62, 60, 160, 310, 'W', 0.74);
    g += area(230, 60, 160, 310, 'E', 0.62, `<path d="M356 60h24a10 10 0 0 1 10 10v24z" style="fill:var(--notice)"/><text x="379" y="77" text-anchor="middle" class="tx b" style="fill:#212121">1</text>`);
    g += `<path d="M226 60V370" style="stroke:var(--secondary-text-color);stroke-width:2;stroke-dasharray:4 4"/>`;
    g += area(236, 420, 256, 92, 'G', 0.5);
    if (panels) {
      [1, 2, 3, 4, 5, 6, 7, 8].forEach((n) => { g += cell(84 + ((n - 1) % 2) * 60, 90 + Math.floor((n - 1) / 2) * 60, `W${n}`); });
      [1, 2, 3, 4, 5, 6].forEach((n) => { g += cell(252 + ((n - 1) % 2) * 60, 90 + Math.floor((n - 1) / 2) * 60, `E${n}`); });
      [1, 2, 3, 4].forEach((n) => { g += cell(246 + (n - 1) * 60, 446, `G${n}`); });
      if (tree) g += `<circle cx="104" cy="452" r="34" style="fill:var(--soft-strong);stroke:var(--secondary-text-color);stroke-width:1.5;stroke-dasharray:3 3"/><text x="104" y="456" text-anchor="middle" class="tx">${t('Tree', 'Baum')}</text>`;
    }
    g += `<path d="M524 220V534a12 12 0 0 1 -12 12H34" style="fill:none;stroke:${ORANGE};stroke-width:3;stroke-linecap:round"/><circle cx="170" cy="546" r="15" style="fill:var(--sun);stroke:var(--primary-background-color);stroke-width:4"/><text x="192" y="536" class="tx b">15:20</text><text x="34" y="530" class="tx">19:20</text><text x="524" y="208" text-anchor="middle" class="tx">07:10</text>`;
    g += [['N', 226, 28], [t('E', 'O'), 432, 220], ['W', 20, 220], ['S', 160, 414]].map(([x, px, py]) => `<text x="${px}" y="${py}" text-anchor="middle" class="tx b">${x}</text>`).join('');
    return `<svg class="plot house" viewBox="0 0 550 568" role="group" aria-label="${t('Your house from above', 'Dein Haus von oben')}">${g}</svg>`;
  }

  const tile = (id, sym, title, value, text, pic, q = '') => tileTo(id, sym, title, value, text, `<span class="qline">${q}</span>${pic}`, 'third');

  /* ----- every day since 1 January 2026, invented. 0 is today, Thu 23 Sep 2027 ----- */
  const DAY = 864e5, NOW_DAY = Date.UTC(2027, 8, 23);
  const dayAt = (i) => new Date(NOW_DAY + i * DAY);
  const indexOf = (y, m, d) => Math.round((Date.UTC(y, m, d) - NOW_DAY) / DAY);
  const FIRST = indexOf(2026, 0, 1);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const wave = (i) => Math.sin(i * 2.3) * Math.cos(i * 0.4);
  const AVG = { 2026: [7, 12, 18, 24, 27, 29, 28, 25, 21, 14, 8, 5], 2027: [6.4, 11.1, 19.3, 22.8, 28.4, 27.9, 29.6, 24.1, 21.7] };
  // kWh of a day. Today is what came so far, tomorrow the forecast, one day this week was foggy.
  const tenth = (v) => Math.round(v * 10) / 10;
  const yieldOf = (i) => tenth(i === 0 ? S(got) : i === 1 ? S(tomorrow) : i === -2 ? 8.1 : AVG[dayAt(i).getUTCFullYear()][dayAt(i).getUTCMonth()] * (1 + 0.28 * wave(i)));
  // What was forecast the evening before. Three days cannot be counted, four were far off.
  const NO_FORECAST = [-27, -16, -9], FAR_OFF = { '-23': 0.3, '-13': -0.27, '-8': 0.28, '-2': 0.5 };
  const forecastOf = (i) => (i === 0 ? S(eve) : i === 1 ? S(tomorrow) : NO_FORECAST.includes(i) ? null : tenth(yieldOf(i) * (1 + (FAR_OFF[i] ?? 0.11 * Math.sin(i * 3.7)))));
  // Wh per panel on one day. E5 delivers nothing since 20 September.
  function panelsOf(i) {
    if (i === 0) return PANELS;
    const share = { ...PANELS, E5: i < -3 ? 1400 : 0 }, all = S(Object.values(share));
    return Object.fromEntries(Object.entries(share).map(([l, v]) => [l, (v * yieldOf(i) * 1000) / all]));
  }
  const panelsOver = (days) => {
    const list = days.map(panelsOf);
    return Object.fromEntries(Object.keys(PANELS).map((l) => [l, Math.round(S(list.map((x) => x[l])))]));
  };

  /* the house on a day, hour by hour: today as measured and expected, other days alike */
  const WEEK_SHAPE = [1.18, 0.95, 0.98, 1, 1, 1.05, 1.22]; // Sunday first
  const usualOf = (i) => usual.map((v) => v * WEEK_SHAPE[dayAt(i).getUTCDay()]);
  function hoursOf(i) {
    const scale = yieldOf(i) / S(latest);
    const sun = i === 0 ? sun24 : Array.from({ length: 24 }, (_, h) => (i === 1 ? tomorrow[h - 7] : latest[h - 7] * scale) || 0);
    const use = i === 0 ? load : usualOf(i).map((v) => tenth(i === 1 ? v : v * (1 + 0.09 * wave(i * 5))));
    if (i === 0) return { use, sun: fromSun, bat: fromBat, net: fromNet };
    const own = use.map((v, h) => tenth(Math.min(v, sun[h])));
    const bat = use.map((v, h) => tenth(h < 4 || h >= 18 ? (v - own[h]) * 0.92 * Math.min(1, yieldOf(i) / 20) : 0));
    return { use, sun: own, bat, net: use.map((v, h) => Math.max(0, v - own[h] - bat[h])) };
  }
  // money of a day: the sum of a month is what the month brought, shared by yield
  const moneyOf = (i) => {
    const d = dayAt(i), y = d.getUTCFullYear(), m = d.getUTCMonth();
    const month = (y === 2027 ? money : moneyLast)[m], days = range(indexOf(y, m, 1), Math.min(0, indexOf(y, m + 1, 0)));
    return i > 0 ? 0 : (month * yieldOf(i)) / S(days.map(yieldOf));
  };
  const priceOf = (i) => price.map((v) => (i === 0 ? v : Math.max(5, Math.round(v * (1 + 0.15 * wave(i))))));

  /* ----- the period on top: day, week, month, year, and paging ----- */
  const MON = () => t('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec', 'Jan. Feb. März Apr. Mai Juni Juli Aug. Sept. Okt. Nov. Dez.').split(' ');
  const MONTH = () => t('January February March April May June July August September October November December', 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember').split(' ');
  const weekday = (i) => (dayAt(i).getUTCDay() + 6) % 7; // Monday first
  const dateOf = (i) => {
    const d = dayAt(i);
    return t(`${d.getUTCDate()} ${MON()[d.getUTCMonth()]}`, `${d.getUTCDate()}. ${MON()[d.getUTCMonth()]}`) + (d.getUTCFullYear() === 2027 ? '' : ` ${d.getUTCFullYear()}`);
  };
  const dayName = (i) => `${DAYS[weekday(i)]}, ${dateOf(i)}`;
  // The chosen stretch of time: its title, its columns, and whether one can page on.
  function stretch(off = st.off) {
    const p = st.period, one = (i, label) => ({ days: [i], label, name: dayName(i) });
    if (p === 0) return { p, off, title: dayName(off), days: [off], cols: [], back: off > FIRST };
    if (p === 1) {
      const mon = 7 * off - weekday(0), a = dayAt(mon), b = dayAt(mon + 6);
      const title = a.getUTCMonth() === b.getUTCMonth() ? t(`${a.getUTCDate()}–${dateOf(mon + 6)}`, `${a.getUTCDate()}.–${dateOf(mon + 6)}`) : `${dateOf(mon)} – ${dateOf(mon + 6)}`;
      const cols = range(mon, mon + 6).map((i, k) => one(i, DAYS[k]));
      return { p, off, title, days: range(mon, mon + 6), cols, current: off ? undefined : weekday(0), labels: cols.map((c, k) => [k, c.label]), back: mon - 7 >= FIRST };
    }
    // Month and year open with the last 30 days and 12 months, paging back shows whole ones.
    if (p === 2 && !off) {
      const days = range(-29, 0), cols = days.map((i) => one(i, dateOf(i)));
      return { p, off, rolling: true, title: t('Last 30 days', 'Letzte 30 Tage'), days, cols, labels: [2, 15, 27].map((k) => [k, cols[k].label]), back: true };
    }
    if (p === 3 && !off) {
      const cols = range(-3, 8).map((k) => {
        const a = new Date(Date.UTC(2027, k, 1)), y = a.getUTCFullYear(), m = a.getUTCMonth();
        return { month: m, days: range(indexOf(y, m, 1), Math.min(0, indexOf(y, m + 1, 0))), name: `${MONTH()[m]} ${y}` };
      });
      return { p, off, rolling: true, title: t('Last 12 months', 'Letzte 12 Monate'), days: range(cols[0].days[0], 0), cols, months: cols.map((c) => c.month), current: 11, labels: null, back: true };
    }
    if (p === 2) {
      const a = new Date(Date.UTC(2027, 8 + off, 1)), y = a.getUTCFullYear(), m = a.getUTCMonth();
      const days = range(indexOf(y, m, 1), indexOf(y, m + 1, 0)), cols = days.map((i, k) => one(i, String(k + 1)));
      return { p, off, title: `${MONTH()[m]} ${y}`, days, cols, labels: [0, 7, 14, 21, 28].filter((k) => k < days.length).map((k) => [k, t(`${k + 1}`, `${k + 1}.`)]), back: days[0] > FIRST };
    }
    const y = 2027 + off, cols = range(0, 11).map((m) => ({ days: range(indexOf(y, m, 1), indexOf(y, m + 1, 0)), name: `${MONTH()[m]} ${y}` }));
    return { p, off, title: String(y), days: range(indexOf(y, 0, 1), indexOf(y, 11, 31)), cols, labels: null, back: y > 2026 };
  }
  // `ahead`: how many steps there is a forecast for. Without it, nothing lies ahead of now.
  function timeline(left = '', ahead = 0) {
    st.off = Math.min(st.off, st.period ? 0 : ahead);
    const x = stretch();
    const step = { back: -1, next: 1 };
    const go = (what) => `data-bs="${what in step ? `step:${step[what]}` : `period:${what}`}"`;
    return period(st.period, x.title, left, { go, back: x.back, next: st.off < (st.period ? 0 : ahead) });
  }
  const scaleOf = (x, n) => (x.p === 3 ? monthLabels(n, x.months, x.current) : x.labels);
  const past = (days) => days.filter((i) => i <= 0 && i >= FIRST);
  const known = (days) => days.filter((i) => i <= 1 && i >= FIRST);
  const unknownCols = (x) => x.cols.map((c, k) => (known(c.days).length ? -1 : k)).filter((k) => k >= 0);
  const noData = (name) => ['–', `${name}, ${t('no data', 'keine Daten')}`];

  /* The last 30 days and 12 months compare with the same time before. */
  const earlier = (x, i) => {
    const d = dayAt(i);
    return x.p === 2 ? i - 30 : indexOf(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate());
  };
  // full days that have a day before to compare with
  const paired = (x, days = x.days) => days.filter((i) => i < 0 && i >= FIRST && earlier(x, i) >= FIRST);
  // `f(days)`: the value over these days. `amount`: the difference as it is written.
  function than(x, f, amount = (v) => v.toFixed(v < 1000 ? 1 : 0)) {
    const now = x.rolling ? paired(x) : [];
    if (!now.length) return '';
    const d = f(now) - f(now.map((i) => earlier(x, i))), a = amount(Math.abs(d));
    const part = now.length < x.days.filter((i) => i < 0).length ? ` (${[now[0], now[now.length - 1]].map((i) => MON()[dayAt(i).getUTCMonth()]).join(t(' to ', ' bis '))})` : '';
    const ref = x.p === 2 ? t('in the 30 days before', 'in den 30 Tagen davor') : t('a year before', 'ein Jahr davor');
    const said = parseFloat(a.match(/[\d.]+/)[0]) === 0 ? t(`the same as ${ref}`, `gleich viel wie ${ref}`) : d < 0 ? t(`${a} less than ${ref}`, `${a} weniger als ${ref}`) : t(`${a} more than ${ref}`, `${a} mehr als ${ref}`);
    return `, ${said}${part}`;
  }

  /* bars of one day, 07 to 19 h, and what a touched one says */
  const hour = (h) => `${String(h).padStart(2, '0')}:00`;
  const readSun = (seen, before, next) => (i) => (seen[i] != null
    ? [`${seen[i].toFixed(1)} kWh`, `${hour(i + 7)}, ${t('measured', 'gemessen')}${before ? t(`, forecast ${before[i].toFixed(1)}`, `, vorausgesagt ${before[i].toFixed(1)}`) : ''}`]
    : [`${next[i].toFixed(1)} kWh`, `${hour(i + 7)}, ${t('expected', 'erwartet')}`]);
  const todayStat = () => stat(t('about 24.2 kWh', 'etwa 24.2 kWh'), t('19.0 of it so far', '19.0 davon bis jetzt'));
  const pastDay = (i) => {
    const seen = latest.slice(0, 13).map((v) => (v * yieldOf(i)) / S(latest));
    const f = forecastOf(i), before = f == null ? null : seen.map((v) => (v * f) / yieldOf(i));
    return {
      chart: bars({ label: `${t('Measured and forecast', 'Gemessen und vorausgesagt')}: ${dayName(i)}`, n: 13, side: [{ v: before || [], c: ORANGE, o: 0.35 }, { v: seen, c: ORANGE }], labels: HL, top: 4.4, read: readSun(seen, before) })
        + legend([ORANGE, t('measured', 'gemessen')], [ORANGE, t('forecast the evening before', 'am Vorabend vorausgesagt'), '', 'opacity:.35']),
      said: f == null ? t('measured, no forecast the evening before', 'gemessen, am Vorabend keine Prognose') : t(`measured, ${f.toFixed(1)} forecast the evening before`, `gemessen, am Vorabend ${f.toFixed(1)} vorausgesagt`),
    };
  };

  /* Only in this mockup: a way to the moments that come by themselves. */
  const moments = (list) => box(t('In this mockup: other moments', 'Im Muster: andere Momente'), list.map(([id, a, b]) => `<button class="row" data-open="${id}"><span class="text">${a}<span class="small">${b}</span></span>${more}</button>`).join(''));

  /* ----- Today ----- */
  const today = (n) => {
    const mini = { small: true }, advice = shading();
    const dot = (c, sym, a, b, v) => row(`<i class="dot" style="background:${c}"></i>${s(sym)}`, a, b, val(v));
    return status('ok', plain ? t('The sun is covering the whole house.', 'Die Sonne deckt gerade das ganze Haus.') : t('What has the grid ever done for us?', 'Was hat das Netz je für uns getan?'),
      plain ? t('There is enough for the battery too.', 'Es reicht auch noch für die Batterie.') : t('The sun is covering the whole house and charging the battery.', 'Die Sonne deckt gerade das ganze Haus und lädt die Batterie.'))
    + box(t('Needs you', 'Braucht dich'),
      wrap(mark('notice', 1), `<strong>${t('East roof E5 has delivered nothing for 4 days.', 'Ostdach E5 liefert seit 4 Tagen nichts.')}</strong>${quip('Just a flesh wound', 'Nur eine Fleischwunde')}`, t('Its neighbours are fine. It is usually the plug or the optimiser.', 'Die Nachbarn sind gesund. Meistens ist es der Stecker oder der Optimierer.'),
        `<span class="acts">${add(btn(t('Show panel', 'Panel zeigen'), 'main'), 'data-open="solar" data-bs="show:E5"')}${btn(t('Ask again in a week', 'In einer Woche wieder'))}</span>`)
      + wrap(mark('notice', 1), `<strong>${t('Tomorrow from 11:00, about 6 kWh will be left over.', 'Morgen ab 11 Uhr bleiben etwa 6 kWh übrig.')}</strong>${quip("An offer you can't refuse", 'Ein Angebot, das man nicht ablehnen kann')}`,
        t('Sold, that brings CHF 0.42. Used at home, it saves CHF 1.86. Wash, tumble dry, charge the car.', 'Verkauft bringt das 42 Rappen, selbst gebraucht spart es 1.86 Franken. Waschen, tumblern, Auto laden.'),
        `<span class="acts">${btn(t('Done', 'Erledigt'))}</span>`), 'wide')
    + box(t('The house', 'Das Haus'), house() + `<p class="small mt">${t('Tap a roof to see its panels. An orange edge means the sun is on that side of the house.', 'Ein Tipp auf eine Fläche zeigt ihre Panels. Ein oranger Rand heisst: Hier scheint die Sonne auf die Fassade.')}</p>`, '', val(t('19.0 kWh today', '19.0 kWh heute')))
    + `<div class="col">`
    + box(t('Now', 'Jetzt'), `<div class="flow"><div>${s('solar-power')}<b class="number">3.5</b><span class="small">${t('kW from the sun', 'kW von der Sonne')}</span></div></div>
      <div class="split"><i style="width:26%;background:${ORANGE}"></i><i style="width:51%;background:${BLUE}"></i><i style="width:23%;background:${GREY}"></i></div>
      ${dot(ORANGE, 'home-lightning-bolt', t('House', 'Haus'), t('usual at this time: 1.1 kW', 'üblich um diese Zeit: 1.1 kW'), '0.9 kW')}
      ${dot(BLUE, 'battery-70', t('Battery, 64 %', 'Batterie, 64 %'), t('full at about 17:20', 'voll etwa um 17:20'), '1.8 kW')}
      ${dot(GREY, 'transmission-tower', t('To the grid', 'Ins Netz'), t('7 cts per kWh', '7 Rappen pro kWh'), '0.8 kW')}`)
    + box(t('The day', 'Der Tag'), todayStat() + sunToday({ read: readSun(got, eve, latest) }) + sunLegend())
    + `</div>`
    + tile('energy', 'home-lightning-bolt', t('Consumption', 'Verbrauch'), `${USED} <small>kWh</small>`, t(`${MORE} more than on a usual Thursday`, `${MORE} mehr als an einem üblichen Donnerstag`), usage(mini))
    + tile('energy', 'chart-pie', t('Where power comes from', 'Woher der Strom kommt'), `${OWN} % <small>${t('home-made', 'selbst gemacht')}</small>`, t(`from the grid: ${NET} kWh until midnight`, `vom Netz: ${NET} kWh bis Mitternacht`), supply({ ...mini, labels: null }))
    + tile('energy', 'battery-70', t('Battery', 'Batterie'), '64 %', t('reserve 15 %, discharges from 18:00', 'Reserve 15 %, entlädt ab 18 Uhr'), battery(mini), joke1("I'm not dead yet", 'Ich bin noch nicht tot'))
    + tile('energy', 'swap-horizontal', t('Store or sell', 'Speichern oder verkaufen'), t('Store', 'Speichern'), t('selling pays from 22 cts', 'verkaufen lohnt sich ab 22 Rappen'), priceChart(mini))
    + tile('weather', 'white-balance-sunny', t('Facades', 'Fassaden'), advice.since ? t('Shade the west', 'West beschatten') : t('Leave open', 'Offen lassen'), advice.since ? t(`above ${st.summer} W/m² since ${advice.since}`, `seit ${advice.since} über ${st.summer} W/m²`) : t(`threshold ${st.summer} W/m²`, `Schwelle ${st.summer} W/m²`), bars({ label: t('Sun on the west facade', 'Sonne auf der Westfassade'), n: 13, side: [{ v: FACADES()[1].v, c: ORANGE, o: 0.9 }], limit: { v: st.summer, t: '' }, now: 8, top: 450, ...mini }), advice.since ? joke1('The Eye is upon you', 'Das Auge sieht dich') : '')
    + tile('energy', 'cash', t('Money', 'Geld'), t('CHF 118 <small>in September</small>', '118 <small>Franken im September</small>'), t('paid off in autumn 2041', 'abbezahlt im Herbst 2041'), bars({ label: t('Money by month', 'Geld pro Monat'), n: 12, side: [{ v: money, c: ORANGE }], lines: [{ v: moneyLast, c: TEXT, dash: 1 }], ...mini }), joke1('In the long run we are all dead', 'Langfristig sind wir alle tot'))
    + `<div class="wide">${moments([['moments', t('All panels well, no shade learned, battery empty, sun set', 'Alle Panels gut, kein Schatten gelernt, Batterie leer, Sonne weg'), t('The status field at other times', 'Das Statusfeld zu anderen Zeiten')]])}</div>`;
  };

  /* The status field in the moments today does not show. */
  const other = (kind, en, de, plainEn, plainDe, subEn, subDe) => status(kind, plain ? t(plainEn, plainDe) : t(en, de), plain ? t(subEn, subDe) : `${t(plainEn, plainDe)}. ${t(subEn, subDe)}`);
  const momentsView = () => wayBack('today', t('The status field at other times', 'Das Statusfeld zu anderen Zeiten'))
    + other('ok', 'We are all individuals', 'Wir sind alle Individuen', 'All 18 panels run well', 'Alle 18 Panels laufen gut', 'None delivers clearly less than its neighbours.', 'Keines liefert deutlich weniger als seine Nachbarn.')
    + other('unknown', 'You know nothing, Jon Snow', 'Du weisst nichts, Jon Schnee', 'No shade learned yet', 'Noch kein Schatten gelernt', 'That takes sunny days.', 'Das braucht sonnige Tage.')
    + other('notice', 'Bring out your dead', 'Bringt eure Toten raus', 'The battery is empty', 'Die Batterie ist leer', 'The house now runs on the grid.', 'Das Haus läuft jetzt am Netz.')
    + other('ok', 'I’ll be back', 'Ich komme wieder', 'The sun has set', 'Die Sonne ist untergegangen', 'Tomorrow about 29.0 kWh.', 'Morgen etwa 29.0 kWh.');

  /* ----- Solar: yield, shade, forecast ----- */
  const VIEWS = (cur) => views(cur, [['solar', t('Yield', 'Ertrag')], ['shade', t('Shade', 'Schatten')], ['forecast', t('Forecast', 'Prognose')]]);

  function sky(l) {
    const sh = SHADE[l] || 0, mid = l[0] === 'G' ? 3 : 10;
    let g = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
      if (r > 5.4 - ((c - 6.5) ** 2) / 8.5) continue;
      const b = sh && Math.abs(c - mid) < 3 && r < 4 ? Math.max(0, (sh / 27) * (0.95 - Math.abs(c - mid) * 0.2 - r * 0.08)) : 0;
      const x = c * 22, y = (5 - r) * 18, q = 15 * Math.sqrt(b);
      g += `<rect x="${x}" y="${y}" width="17" height="15" rx="2" style="fill:${ORANGE};opacity:.28"/>${b > 0.05 ? `<rect x="${x + (17 - q) / 2}" y="${y + (15 - q) / 2}" width="${q}" height="${q}" rx="1.5" style="fill:#22435f"/>` : ''}`;
    }
    return `<svg class="plot" viewBox="0 0 308 124" role="img" aria-label="${t('Where the sky is blocked', 'Wo der Himmel verdeckt ist')}">${g}<path d="M0 110H308" style="stroke:var(--divider-color)"/><text x="22" y="122" class="tx">${t('E', 'O')}</text><text x="146" y="122" class="tx">S</text><text x="280" y="122" class="tx">W</text></svg>`;
  }

  // `values` and `when`: Wh per panel in the time chosen, and its name.
  function panelBox(l, values = PANELS, when = t('Today', 'Heute')) {
    const sh = SHADE[l] || 0, dead = !PANELS[l], hours = WHEN[l];
    const best = Math.max(...Object.entries(values).filter(([k]) => k[0] === l[0]).map(([, v]) => v));
    const state = (k, a, b = '') => `<div class="status sm ${k}">${mark(k, 1)}<div><strong class="n">${a}</strong>${b}</div></div>`;
    const head2 = dead ? state('notice', t('Nothing for 4 days', 'Liefert seit 4 Tagen nichts'), t('Check plug and optimiser', 'Stecker und Optimierer prüfen'))
      : sh > 10 ? state('ok', t('Healthy, just in the shade', 'Gesund, steht nur im Schatten'), t(`about ${hours[0]} to ${hours[1]}`, `etwa ${hours[0]} bis ${hours[1]}`))
        : state('ok', t('Running well', 'Läuft gut'));
    const q = dead ? quip('Just a flesh wound', 'Nur eine Fleischwunde') : sh > 10 ? quip('The dark side', 'Die dunkle Seite') : '';
    return box(panelName(l) + q, head2
      + row('', when, '', val(`${amount(values[l], values)} ${unit(values)}`))
      + row('', t('Best panel on this roof', 'Bestes Panel der Fläche'), '', val(`${amount(best, values)} ${unit(values)}`))
      + row('', t('Shade over the year', 'Schatten übers Jahr'), '', val(`${sh} %`))
      + `<h3 class="mt">${t('Where the shade comes from', 'Wo der Schatten steht')}</h3>${sky(l)}<p class="small">${t('Dark: no direct sun gets through here. Learned from 20 months of history.', 'Dunkel: Hier kommt keine direkte Sonne an. Gelernt aus 20 Monaten Vergangenheit.')}</p>`
      + acts(btn(t('That is the tree', 'Das ist der Baum'))));
  }

  const panelNote = () => `<p class="wide small muted">${t('Wh as long as the best panel is below 1 kWh, then kWh. All panels in the same unit.', 'Wh, solange das beste Panel unter 1 kWh liegt, danach kWh. Alle Panels in derselben Einheit.')}</p>`;
  const everyPanel = (values, when) => {
    const total = S(Object.values(values)) / 1000;
    return box(t(`Every panel, in ${unit(values)}`, `Jedes Panel, in ${unit(values)}`), house({ panels: true, values }), 'two-thirds', val(`${total.toFixed(total < 1000 ? 1 : 0)} kWh`))
      + `<div class="third col">${panelBox(st.cell, values, when)}</div>`;
  };

  function yieldView(n) {
    const top = timeline(VIEWS('solar'));
    const x = stretch();
    if (x.p === 0) {
      const i = x.off, day = i ? pastDay(i) : null;
      return top + everyPanel(panelsOf(i), i ? x.title : t('Today', 'Heute'))
        + box(t('The day', 'Der Tag'), i ? stat(`${yieldOf(i).toFixed(1)} kWh`, day.said) + day.chart : todayStat() + sunToday({ read: readSun(got, eve, latest) }) + sunLegend(), 'wide')
        + panelNote();
    }
    const year = x.p === 3, cmp = year && x.rolling;
    const over = (c) => past(c.days);
    // a month is shown as its average per full day, so that a month that has just begun compares
    const mean = (days) => { const full = days.length > 1 && days.includes(0) ? days.filter((i) => i < 0) : days; return full.length ? +(S(full.map(yieldOf)) / full.length).toFixed(1) : null; };
    const last = cmp ? x.cols.map((c) => mean(c.days.map((i) => earlier(x, i)).filter((i) => i >= FIRST))) : [];
    const v = x.cols.map((c) => (over(c).length ? (year ? mean(over(c)) : +yieldOf(c.days[0]).toFixed(1)) : null));
    const days = past(x.days), total = S(days.map(yieldOf));
    const read = (k) => (v[k] != null ? [`${v[k].toFixed(1)} kWh`, `${x.cols[k].name}${year ? t(', per day', ', pro Tag') : ''}${cmp && last[k] != null ? t(`, a year before ${last[k]}`, `, ein Jahr davor ${last[k]}`) : x.cols[k].days[0] === 0 ? t(', so far', ', bis jetzt') : ''}`]
      : noData(x.cols[k].name));
    return top
      + box(year ? t('Yield per day, by month', 'Ertrag pro Tag, je Monat') : t('Yield by day', 'Ertrag pro Tag'),
        stat(`${total.toFixed(total < 1000 ? 1 : 0)} kWh`, `${days.includes(0) ? t('in all, so far', 'zusammen, bis jetzt') : t('in all', 'zusammen')}${than(x, (list) => S(list.map(yieldOf)))}`)
        + bars({ label: `${t('Yield', 'Ertrag')}: ${x.title}`, n: x.cols.length, side: cmp ? [{ v: last, c: GREY }, { v, c: ORANGE }] : [{ v, c: ORANGE }], labels: scaleOf(x, n), current: x.current, values: x.p === 1 ? v.map((q) => q?.toFixed(1)) : null, missing: year ? [] : x.cols.map((c, k) => (over(c).length ? -1 : k)).filter((k) => k >= 0), read })
        + (cmp ? legend([ORANGE, t('the last 12 months', 'die letzten 12 Monate')], [GREY, t('a year before', 'ein Jahr davor')]) : legend([ORANGE, t('measured', 'gemessen')])), 'wide')
      + everyPanel(panelsOver(days), x.title)
      + panelNote();
  }

  const shadeView = () => `<div class="period wide">${VIEWS('shade')}</div>`
    + box(t('How much sun is missing over the year', 'Wie viel Sonne übers Jahr fehlt'), house({ panels: true, shade: true }), 'two-thirds', val(t(`${SHADE_AVG} % on average`, `im Schnitt ${SHADE_AVG} %`)))
    + `<div class="third col">${panelBox(st.cell)}</div>`
    + `<p class="wide small muted">${t('Learned from past hours, which is coarse. That has to be tried with real data first.', 'Aus vergangenen Stunden gelernt, das ist grob. Das muss zuerst mit echten Daten erprobt werden.')}</p>`;

  // Always the last 30 days, whatever period is chosen.
  function accuracy(cls = 'third') {
    const days = range(-30, -1), counted = days.filter((i) => forecastOf(i) != null);
    const off = counted.map((i) => Math.abs(forecastOf(i) - yieldOf(i)) / yieldOf(i));
    const far = off.filter((x) => x > 0.25).length;
    const d = (k) => t(`${k} days`, `${k} Tage`);
    return box(t('Was the forecast right?', 'Traf die Prognose?') + quip('Nobody expects the fog', 'Niemand erwartet den Nebel'), stat(`±${pct((100 * S(off)) / off.length)} %`, t('per day, over the last 30 days', 'pro Tag, über die letzten 30 Tage'))
      + row('', t('Close enough', 'Gut getroffen'), '', val(d(counted.length - far)))
      + row('', t('More than 25 % off', 'Mehr als 25 % daneben'), t('mostly morning fog', 'meistens Nebel am Morgen'), val(d(far)))
      + row('', t('Not counted', 'Nicht gezählt'), t('values were missing', 'Werte fehlten'), val(d(days.length - counted.length))), cls);
  }
  // Days before 5 September 2027 were not forecast at the time.
  const recalculated = (days) => (days.some((i) => i <= -19) ? `<p class="small muted mt">${t('Up to 4 Sep 2027 recalculated from old weather forecasts, not saved at the time.', 'Bis 4. Sept. 2027 aus alten Wettervoraussagen nachgerechnet, nicht damals gespeichert.')}</p>` : '');
  const tomorrowBox = (cls = '') => box(t('Tomorrow', 'Morgen'), stat(t('about 29.0 kWh', 'etwa 29.0 kWh'), t('sunny', 'sonnig')) + bars({ label: t('Forecast for tomorrow', 'Prognose für morgen'), n: 13, side: [{ v: tomorrow, c: ORANGE, o: 0.35 }, { v: [], c: ORANGE }], lines: [{ v: tomorrow, c: 'var(--accent-text)', dash: 1 }], labels: HL, top: 4.4, read: (i) => [`${tomorrow[i].toFixed(1)} kWh`, `${hour(i + 7)}, ${t('expected', 'erwartet')}`] }) + sunLegend(), cls);

  function forecast(n) {
    const top = timeline(VIEWS('forecast'), 1);
    const x = stretch();
    if (x.p === 0) {
      if (x.off === 1) return top + tomorrowBox('two-thirds') + accuracy();
      if (x.off === 0) return top + box(t('Today', 'Heute'), todayStat() + sunToday({ read: readSun(got, eve, latest) }) + sunLegend()) + tomorrowBox() + accuracy('wide');
      const day = pastDay(x.off);
      return top + box(x.title, stat(`${yieldOf(x.off).toFixed(1)} kWh`, day.said) + day.chart + recalculated([x.off]), 'two-thirds') + accuracy();
    }
    const year = x.p === 3;
    // one column: the average per day of what can be counted
    const pair = (c) => {
      const days = c.days.filter((i) => i >= FIRST && i <= (year ? -1 : 1) && forecastOf(i) != null);
      const avg = (f, list) => (list.length ? +(S(list.map(f)) / list.length).toFixed(1) : null);
      return { f: avg(forecastOf, days), m: year ? avg(yieldOf, days) : c.days[0] <= 0 && c.days[0] >= FIRST ? +yieldOf(c.days[0]).toFixed(1) : null };
    };
    const cols = x.cols.map(pair);
    const read = (k) => {
      const { f, m } = cols[k], name = `${x.cols[k].name}${year ? t(', per day', ', pro Tag') : ''}`;
      if (m != null) return [`${m.toFixed(1)} kWh`, `${name}, ${x.cols[k].days[0] === 0 && !year ? t('so far', 'bis jetzt') : t('measured', 'gemessen')}${f == null ? t(', no forecast', ', keine Prognose') : t(`, forecast ${f}`, `, vorausgesagt ${f}`)}`];
      return f == null ? noData(x.cols[k].name) : [`${f.toFixed(1)} kWh`, `${name}, ${t('expected', 'erwartet')}`];
    };
    const gaps = year ? [] : unknownCols(x);
    return top
      + box(year ? t('Forecast and measured, per day by month', 'Voraussage und Messung, pro Tag je Monat') : t('Forecast and measured, by day', 'Voraussage und Messung, pro Tag'),
        stat(...(() => {
          const days = x.days.filter((i) => i >= FIRST && i < 0 && forecastOf(i) != null);
          if (!days.length) return [t('no data yet', 'noch keine Daten'), t('no full day in this time yet', 'noch kein ganzer Tag in dieser Zeit')];
          const a = S(days.map(yieldOf)), b = S(days.map(forecastOf));
          return [`${a.toFixed(a < 1000 ? 1 : 0)} kWh`, t(`measured, ${b.toFixed(b < 1000 ? 1 : 0)} forecast, on ${days.length} full days`, `gemessen, ${b.toFixed(b < 1000 ? 1 : 0)} vorausgesagt, an ${days.length} ganzen Tagen`)];
        })())
        + bars({ label: `${t('Measured and forecast', 'Gemessen und vorausgesagt')}: ${x.title}`, n: cols.length, side: [{ v: cols.map((c) => c.f), c: ORANGE, o: 0.35 }, { v: cols.map((c) => c.m), c: ORANGE }], labels: scaleOf(x, n), current: x.current, missing: gaps, read })
        + legend([ORANGE, t('measured', 'gemessen')], [ORANGE, t('forecast the evening before', 'am Vorabend vorausgesagt'), '', 'opacity:.35'])
        + (x.p === 1 && gaps.length && !x.off ? `<p class="small muted mt">${t('There is no forecast beyond tomorrow.', 'Weiter als morgen gibt es keine Prognose.')}</p>` : '')
        + (x.days.includes(0) && !year ? `<p class="small muted mt">${t('Today: measured so far, forecast for the whole day.', 'Heute: gemessen bis jetzt, vorausgesagt für den ganzen Tag.')}</p>` : '')
        + recalculated(x.days), 'two-thirds')
      + accuracy();
  }

  /* ----- Energy ----- */
  const total = (a) => a.toFixed(a < 1000 ? 1 : 0);
  const socOf = (i) => soc.map((v) => (i ? Math.max(15, Math.min(100, Math.round(v * (0.55 + yieldOf(i) / 45)))) : v));
  const socDay = (i) => (i ? socOf(i).concat([68, 74, 78, 78, 70, 62, 55, 49].map((v) => Math.max(15, Math.round(v * (0.55 + yieldOf(i) / 45))))) : null);

  const yearMoney = (n) => bars({ label: t('Money by month, this year and last year', 'Geld pro Monat, dieses und letztes Jahr'), n: 12, side: [{ v: moneyLast, c: GREY }, { v: money, c: ORANGE }], labels: monthLabels(n), current: 8, read: (k) => (money[k] != null ? [chf(money[k]), `${MONTH()[k]}, ${t('last year', 'letztes Jahr')} ${moneyLast[k]}`] : [chf(moneyLast[k]), `${MONTH()[k]} ${t('last year', 'letztes Jahr')}`]) })
    + legend([ORANGE, t('this year', 'dieses Jahr')], [GREY, t('last year', 'letztes Jahr')]);
  const moneyTitle = (a) => a + quip('In the long run we are all dead', 'Langfristig sind wir alle tot');

  function energyDay(n, i) {
    const h = hoursOf(i), own = pct(100 * (1 - S(h.net) / S(h.use)));
    const used24 = i ? h.use : used, usual24 = usualOf(i), so = S(used24), diff = so - S(usual24.slice(0, used24.length));
    const day = WEEKDAY[weekday(i)], now = i ? null : 15, later = (k) => !i && k > 15;
    const versus = diff >= 0 ? t(`${diff.toFixed(1)} more than on a usual ${day}`, `${diff.toFixed(1)} mehr als an einem üblichen ${day}`) : t(`${(-diff).toFixed(1)} less than on a usual ${day}`, `${(-diff).toFixed(1)} weniger als an einem üblichen ${day}`);
    const prices = priceOf(i), charge = socDay(i), all = charge || soc.map((v, k) => v ?? socNext[k]).concat(socNext.slice(16));
    const level = (k) => [`${charge ? charge[k] : soc[k] ?? socNext[k]} %`, `${hour(k)}, ${later(k) ? t('expected', 'erwartet') : t('measured', 'gemessen')}`];
    const chargeChart = bars({ label: t('Battery charge by hour', 'Ladestand der Batterie pro Stunde'), n: 24, side: [{ v: charge || soc, c: BLUE }], lines: i ? [] : [{ v: socNext, c: BLUE, dash: 1 }], now, top: 100, labels: DL, limit: { v: 15, t: t('Reserve 15 %', 'Reserve 15 %') }, read: level });
    return box(t('Where the power comes from', 'Woher der Strom kommt'), stat(`${own} %`, i ? t('home-made', 'selbst gemacht') : t('home-made, with what is expected until midnight', 'selbst gemacht, mit dem Erwarteten bis Mitternacht'))
        + supply({ stack: [{ v: h.sun, c: ORANGE }, { v: h.bat, c: BLUE }, { v: h.net, c: GREY }], now, read: (k) => [`${h.use[k].toFixed(1)} kWh`, `${hour(k)}${later(k) ? t(', expected', ', erwartet') : ''}: ${t('sun', 'Sonne')} ${h.sun[k].toFixed(1)}, ${t('battery', 'Batterie')} ${h.bat[k].toFixed(1)}, ${t('grid', 'Netz')} ${h.net[k].toFixed(1)}`] })
        + (i ? legend([ORANGE, t('Sun', 'Sonne')], [BLUE, t('Battery', 'Batterie')], [GREY, t('Grid', 'Netz')]) : supplyLegend()), 'two-thirds')
      + box(t('Consumption', 'Verbrauch'), `${stat(`${so.toFixed(1)} kWh`, i ? versus : `${t('so far', 'bis jetzt')}, ${versus}`)}${usage({ side: [{ v: used24, c: TEXT, o: 0.55 }], lines: [{ v: usual24, c: TEXT, dash: 1 }], now, labels: DL, read: (k) => (used24[k] != null ? [`${used24[k].toFixed(1)} kWh`, `${hour(k)}, ${t('usually', 'üblich')} ${usual24[k].toFixed(1)}`] : [`${usual24[k].toFixed(1)} kWh`, `${hour(k)}, ${t('expected', 'erwartet')}`]) })}${legend([TEXT, t('measured', 'gemessen'), '', 'opacity:.55'], [TEXT, t(`usual ${day}`, `üblicher ${day}`), 'line dashed'])}<p class="small mt">${i ? t(`Usual: the shape from the last 5 ${day}s before, the height from the 7 days before.`, `Üblich: die Form von den 5 ${day}en davor, die Höhe von den 7 Tagen davor.`) : t(`Usual, and expected for the rest of today: the shape from the last 5 ${day}s, the height from the last 7 days.`, `Üblich, und so erwartet für den Rest von heute: die Form von den letzten 5 ${day}en, die Höhe von den letzten 7 Tagen.`)}</p>`, 'third')
      + (i ? box(t('Battery', 'Batterie'), stat(`${Math.max(...charge)} %`, t('fullest on this day', 'am vollsten an diesem Tag')) + chargeChart, 'two-thirds')
        : box(t('Battery', 'Batterie') + quip("I'm not dead yet", 'Ich bin noch nicht tot'), `<div class="two"><div>${stat('64 %', t('full at 17:20, lasts until 06:00 tomorrow', 'voll um 17:20, reicht bis morgen 06:00'))}</div><div class="right"><span class="small">${t('What Bright Side may do', 'Was Bright Side darf')}</span>${words('mode', [['show', t('Show', 'Zeigen')], ['suggest', t('Suggest', 'Vorschlagen')], ['control', t('Control', 'Steuern')]])}</div></div>
      ${chargeChart}
      ${st.mode === 'show' ? '' : wrap(s('swap-horizontal'), `<strong>${st.mode === 'suggest' ? t('Suggestion: store now, use it tonight.', 'Vorschlag: jetzt speichern, am Abend brauchen.') : t('Storing now, for tonight.', 'Speichert jetzt, für den Abend.')}</strong>`, t('Selling brings 7 cts. Tonight the same kWh saves 31.', 'Verkaufen bringt 7 Rappen, am Abend spart die gleiche kWh 31.'))}
      <p class="small muted">${st.mode === 'control' ? t('Only one thing may control the battery: switch off your own automation for it.', 'Nur eine Steuerung darf aktiv sein: Schalte deine eigene Automation dafür aus.') : t('Bright Side does not touch the battery. Compare for a while before you let it control.', 'Bright Side fasst die Batterie nicht an. Vergleiche eine Weile, bevor du es steuern lässt.')}</p>
      <div class="row wrap"><span class="text">${t('Reserve for a power cut', 'Reserve für Stromausfall')}</span><span class="rng"><input type="range" min="0" max="60" value="15" style="--filled:25%" aria-label="${t('Reserve for a power cut', 'Reserve für Stromausfall')}"></span><span class="value">15 %</span></div>`, 'two-thirds'))
      + box(t('Prices', 'Preise'), `${i ? stat(t(`${pct(S(prices) / 24)} cts`, `${pct(S(prices) / 24)} Rp.`), t('per kWh fed in, on average', 'pro eingespeiste kWh, im Schnitt')) : stat(t('7 cts', '7 Rp.'), t('is what a kWh earns now. Buying one costs 31.', 'bekommst du jetzt pro kWh, kaufen kostet 31'))}${priceChart({ side: [{ v: prices, c: GREY }], now, limit: { v: 22, t: t('sell from 22', 'verkaufen ab 22') }, labels: DL, read: (k) => [t(`${prices[k]} cts`, `${prices[k]} Rp.`), `${hour(k)}, ${t('per kWh fed in', 'pro eingespeiste kWh')}`] })}`, 'third')
      + box(moneyTitle(t('Money over the year', 'Geld übers Jahr')), stat(chf('118'), t('earned and saved in September so far', 'im September bis jetzt verdient und gespart')) + yearMoney(n)
        + row('', t('In a usual year', 'In einem üblichen Jahr'), '', val(chf(t('1,300', '1300'))))
        + row('', t('The system is paid off', 'Die Anlage ist abbezahlt'), '', val('2041')), 'wide');
  }

  // Week, month and year: one column per day or month, what is still to come is pale.
  function energySpan(n) {
    const x = stretch(), year = x.p === 3, days = known(x.days);
    const hours = new Map(days.map((i) => [i, hoursOf(i)]));
    const add24 = (list, key, from = 0, to = 24) => S(list.map((i) => S(hours.get(i)[key].slice(from, to))));
    // measured up to now, the rest of today and tomorrow expected
    const split = (c, key) => {
      const list = known(c.days), now = list.includes(0) ? add24([0], key, 0, 16) : 0;
      return { got: add24(list.filter((i) => i < 0), key) + now, next: add24(list.filter((i) => i > 0), key) + (list.includes(0) ? add24([0], key, 16) : 0) };
    };
    const cols = x.cols.map((c) => ({ sun: split(c, 'sun'), bat: split(c, 'bat'), net: split(c, 'net'), use: split(c, 'use'), price: known(c.days).length ? S(known(c.days).map((i) => S(priceOf(i)) / 24)) / known(c.days).length : null, money: past(c.days).length ? S(past(c.days).map(moneyOf)) : null }));
    const all = (key) => S(cols.map((c) => c[key].got));
    const own = all('use') ? pct(100 * (1 - all('net') / all('use'))) : null;
    const names = [['sun', ORANGE], ['bat', BLUE], ['net', GREY]];
    const stack = [...names.map(([k, c]) => ({ v: cols.map((q) => q[k].got), c })), ...names.map(([k, c]) => ({ v: cols.map((q) => q[k].next), c, o: 0.35 }))];
    const whole = (k, key) => cols[k][key].got + cols[k][key].next;
    const say = (k, text) => `${x.cols[k].name}${text}`;
    const has = (k) => known(x.cols[k].days).length;
    const label = (a) => `${a}: ${x.title}`;
    const common = { n: cols.length, labels: scaleOf(x, n), current: x.current, missing: unknownCols(x) };
    const third = { ...common, labels: year ? monthLabels(true, x.months, x.current) : x.labels }; // a narrow box
    const sumTo = (list) => S(list.map((i) => S(usualOf(i).slice(0, i ? 24 : 16))));
    const usualCols = x.cols.map((c) => (known(c.days).length ? S(known(c.days).map((i) => S(usualOf(i)))) : null));
    const more = all('use') - sumTo(past(x.days));
    const versus = more >= 0 ? t(`${total(more)} more than usual`, `${total(more)} mehr als üblich`) : t(`${total(-more)} less than usual`, `${total(-more)} weniger als üblich`);
    const sofar = x.days.includes(0) ? `${t('so far', 'bis jetzt')}, ` : '';
    const earned = S(cols.map((c) => c.money || 0));
    const priced = days.length ? pct(S(days.map((i) => S(priceOf(i)) / 24)) / days.length) : 0;
    const per = year ? t('by month', 'pro Monat') : t('by day', 'pro Tag');
    const sumOf = (key) => (list) => S(list.map((i) => S(hoursOf(i)[key])));
    const ownOf = (list) => pct(100 * (1 - sumOf('net')(list) / sumOf('use')(list)));
    const priceOver = (list) => pct(S(list.map((i) => S(priceOf(i)) / 24)) / list.length);
    // money per month a year before, for the bars of the last 12 months
    const moneyBefore = year && x.rolling ? x.cols.map((c) => {
      const list = c.days.map((i) => earlier(x, i)).filter((i) => i >= FIRST);
      return list.length ? +S(list.map(moneyOf)).toFixed(0) : null;
    }) : null;
    return box(t('Where the power comes from', 'Woher der Strom kommt'), stat(`${own} %`, `${sofar}${t('home-made', 'selbst gemacht')}${than(x, ownOf, (v) => (v === 1 ? t('1 point', '1 Punkt') : t(`${v} points`, `${v} Punkte`)))}`)
        + bars({ ...common, label: label(t('Where the power comes from', 'Woher der Strom kommt')), stack, values: x.p === 1 ? x.cols.map((c, k) => (has(k) ? whole(k, 'use').toFixed(1) : '')) : null, read: (k) => (has(k) ? [`${total(whole(k, 'use'))} kWh`, say(k, `: ${t('sun', 'Sonne')} ${total(whole(k, 'sun'))}, ${t('battery', 'Batterie')} ${total(whole(k, 'bat'))}, ${t('grid', 'Netz')} ${total(whole(k, 'net'))}${cols[k].use.next ? t(', partly expected', ', zum Teil erwartet') : ''}`)] : noData(x.cols[k].name)) })
        + (x.days.includes(0) ? supplyLegend() : legend([ORANGE, t('Sun', 'Sonne')], [BLUE, t('Battery', 'Batterie')], [GREY, t('Grid', 'Netz')])), 'two-thirds')
      + box(`${t('Consumption', 'Verbrauch')} ${per}`, stat(`${total(all('use'))} kWh`, `${sofar}${versus}${than(x, sumOf('use'))}`)
        + bars({ ...third, label: label(t('Consumption', 'Verbrauch')), stack: [{ v: cols.map((c) => c.use.got), c: QUIET }, { v: cols.map((c) => c.use.next), c: QUIET, o: 0.35 }], lines: [{ v: usualCols, c: 'var(--accent-text)', dash: 1 }], read: (k) => (has(k) ? [`${total(cols[k].use.got || cols[k].use.next)} kWh`, say(k, `${cols[k].use.got ? '' : t(', expected', ', erwartet')}, ${t('usually', 'üblich')} ${total(usualCols[k])}`)] : noData(x.cols[k].name)) })
        + legend([QUIET, t('measured', 'gemessen')], ['var(--accent-text)', t('usual', 'üblich'), 'line dashed']), 'third')
      + box(`${t('From the battery', 'Aus der Batterie')} ${per}`, stat(`${total(all('bat'))} kWh`, `${sofar}${t('taken from the battery', 'aus der Batterie geholt')}${than(x, sumOf('bat'))}`)
        + bars({ ...common, label: label(t('From the battery', 'Aus der Batterie')), stack: [{ v: cols.map((c) => c.bat.got), c: BLUE }, { v: cols.map((c) => c.bat.next), c: BLUE, o: 0.35 }], read: (k) => (has(k) ? [`${whole(k, 'bat').toFixed(1)} kWh`, say(k, cols[k].bat.next ? t(', partly expected', ', zum Teil erwartet') : '')] : noData(x.cols[k].name)) }), 'two-thirds')
      + box(`${t('Feed-in price', 'Vergütung')} ${per}`, stat(t(`${priced} cts`, `${priced} Rp.`), `${t('per kWh fed in, on average', 'pro eingespeiste kWh, im Schnitt')}${than(x, priceOver, (v) => t(`${v} cts`, `${v} Rp.`))}`)
        + bars({ ...third, label: label(t('Feed-in price', 'Vergütung')), side: [{ v: cols.map((c) => c.price), c: GREY }], read: (k) => (has(k) ? [t(`${pct(cols[k].price)} cts`, `${pct(cols[k].price)} Rp.`), say(k, t(', on average', ', im Schnitt'))] : noData(x.cols[k].name)) }), 'third')
      + box(moneyTitle(`${t('Money', 'Geld')} ${per}`), stat(chf(pct(earned)), `${sofar}${t('earned and saved', 'verdient und gespart')}${than(x, (list) => S(list.map(moneyOf)), (v) => chf(pct(v)))}`)
        + (moneyBefore ? bars({ ...common, label: label(t('Money', 'Geld')), side: [{ v: moneyBefore, c: GREY }, { v: cols.map((c) => c.money && +c.money.toFixed(0)), c: ORANGE }], read: (k) => [chf(cols[k].money.toFixed(0)), `${x.cols[k].name}${moneyBefore[k] != null ? t(`, a year before ${moneyBefore[k]}`, `, ein Jahr davor ${moneyBefore[k]}`) : ''}`] })
          + legend([ORANGE, t('the last 12 months', 'die letzten 12 Monate')], [GREY, t('a year before', 'ein Jahr davor')]) : bars({ ...common, missing: year ? [] : x.cols.map((c, k) => (past(c.days).length ? -1 : k)).filter((k) => k >= 0), label: label(t('Money', 'Geld')), side: [{ v: cols.map((c) => c.money && +c.money.toFixed(year ? 0 : 2)), c: ORANGE }], read: (k) => (cols[k].money != null ? [chf(cols[k].money.toFixed(year ? 0 : 2)), say(k, '')] : noData(x.cols[k].name)) })), 'wide');
  }

  function energy(n) {
    const top = timeline();
    return top + (st.period ? energySpan(n) : energyDay(n, st.off));
  }

  /* ----- Weather ----- */
  const FACADES = () => [
    { id: 'E', name: t('East', 'Ost'), v: [90, 340, 330, 260, 130, 30, 0, 0, 0, 0, 0, 0, 0], from: '07:10', peak: t('340 at 08:00', '340 um 8 Uhr') },
    { id: 'W', name: t('West', 'West'), v: [0, 0, 0, 0, 0, 40, 140, 260, 340, 420, 350, 200, 40], from: '12:40', peak: t('420 at 16:00', '420 um 16 Uhr') },
    { id: 'S', name: t('South', 'Süd'), v: [20, 50, 100, 150, 185, 205, 210, 195, 170, 120, 60, 20, 0], from: '08:30', peak: t('210 at 13:00', '210 um 13 Uhr') },
    { id: 'N', name: t('North', 'Nord'), v: Array(13).fill(0), from: t('none', 'keine'), peak: t('none', 'keine') },
  ];
  /* What to shade now, by the summer threshold. The values are hourly from 07:00,
     between two of them the crossing is read off a straight line. */
  function shading() {
    const lim = st.summer, F = FACADES(), NOW = 8;
    const clock = (h) => { const m = Math.round(h * 6) * 10; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
    const cross = (v, i, j) => 7 + i + (j - i) * ((lim - v[i]) / (v[j] - v[i]));
    const on = F.filter((f) => f.v[NOW] > lim).sort((a, b) => b.v[NOW] - a.v[NOW]);
    if (on.length) {
      const v = on[0].v;
      let a = NOW, b = NOW;
      while (a > 0 && v[a - 1] > lim) a--;
      while (b < v.length - 1 && v[b + 1] > lim) b++;
      const from = clock(a ? cross(v, a - 1, a) : 7), to = clock(b < v.length - 1 ? cross(v, b, b + 1) : 7 + b);
      const both = on.length > 1;
      const title = both ? t('Shade the west and south facades now', 'West- und Südfassade jetzt beschatten') : t('Shade the west facade now', 'Westfassade jetzt beschatten');
      return {
        kind: 'notice', title, joke: t('The Eye is upon you', 'Das Auge sieht dich'), since: from,
        text: `${plain ? '' : `${title}: `}${t(`since ${from} the sun has been stronger than your threshold, until about ${to}.`, `seit ${from} ist die Sonne stärker als deine Schwelle, bis etwa ${to}.`)}`,
      };
    }
    const later = F.find((f) => f.v.slice(NOW + 1).some((x) => x > lim));
    if (later) {
      const i = later.v.findIndex((x, k) => k > NOW && x > lim), from = clock(cross(later.v, i - 1, i));
      return { kind: 'ok', title: t('Nothing to shade yet', 'Noch nichts zu beschatten'), text: t(`The west facade from about ${from}.`, `Die Westfassade ab etwa ${from}.`) };
    }
    return { kind: 'ok', title: t('Nothing to shade now', 'Jetzt nichts zu beschatten'), text: t('The sun stays below your threshold.', 'Die Sonne bleibt unter deiner Schwelle.') };
  }

  const weather = () => {
    const F = FACADES(), lim = st.summer, advice = shading();
    return status(advice.kind, plain ? advice.title : advice.joke || advice.title, advice.text)
    + F.map((f) => {
      const now = f.v[8], on = now > lim, later = f.v.slice(9).some((v) => v > lim);
      // a line for an expression under every name, so that the numbers stay level
      return box(f.name, `<p class="small qline">${f.id === 'N' ? joke1('The North remembers', 'Der Norden vergisst nicht') : ''}</p>${stat(`${now} <small>W/m²</small>`, t('now', 'jetzt'))}<p class="small">${t('Sun from', 'Sonne ab')}: ${f.from}<br>${t('Strongest', 'Stärkste')}: ${f.peak}</p>${bars({ label: `${t('Sun on this facade', 'Sonne auf der Fassade')}: ${f.name}`, n: 13, side: [{ v: f.v, c: ORANGE }], limit: { v: lim, t: '' }, now: 8, labels: [[1, '08'], [5, '12'], [9, '16']], top: 450, small: true, read: (i) => [`${f.v[i]} <small>W/m²</small>`, `${hour(i + 7)}${i > 8 ? t(', expected', ', erwartet') : ''}`] })}`, 'quarter', tag(on ? t('shade', 'beschatten') : later ? t('later', 'später') : t('leave open', 'offen lassen'), on));
    }).join('')
    + box(t('When to shade', 'Ab wann beschatten'), goTo(round('white-balance-sunny'), t(`Summer ${st.summer} W/m², winter ${st.winter} W/m²`, `Sommer ${st.summer} W/m², Winter ${st.winter} W/m²`), `${t('Shaded today', 'Heute beschattet')}: ${shadedToday()}`, 'limits'))
    + sunHoursBox();
  };
  const shadedToday = () => FACADES().filter((f) => Math.max(...f.v) > st.summer).map((f) => f.name).join(', ') || t('nowhere', 'nirgends');
  const sunHoursBox = () => {
    const days = range(-30, -1), hours = days.map((i) => +Math.max(0, 5.6 + 4.5 * wave(i)).toFixed(1));
    const avg = (S(hours) / hours.length).toFixed(1);
    return box(t('Hours of sun, last 30 days', 'Sonnenstunden, letzte 30 Tage'), stat(`${avg} h`, t('a day on average', 'am Tag im Schnitt'))
      + bars({ label: t('Hours of sun in the last 30 days', 'Sonnenstunden der letzten 30 Tage'), n: 30, side: [{ v: hours, c: 'var(--sun)' }], labels: [[2, dateOf(-28)], [15, dateOf(-15)], [27, t('yesterday', 'gestern')]], read: (k) => [`${hours[k]} h`, dayName(days[k])] })
      + row('', t('Today so far', 'Heute bis jetzt'), '', val('6.4 h'))
      + row('', t('Expected today', 'Heute erwartet'), '', val('8.3 h')));
  };

  /* The two thresholds, one setting each; the same on their page, on the facades in Setup and in the wizard. */
  const thresholds = () => [['summer', 'white-balance-sunny', t('Summer', 'Sommer'), t('April to September', 'April bis September')], ['winter', 'snowflake', t('Winter', 'Winter'), t('October to March', 'Oktober bis März')]]
    .map(([key, sym, name, sub]) => setting(s(sym), `${name}${key === 'summer' ? ` ${tag(t('applies now', 'gilt jetzt'), true)}` : ''}`, sub,
      `<span class="rng"><input type="range" data-limit="${key}" min="100" max="600" step="10" value="${st[key]}" style="--filled:${(st[key] - 100) / 5}%" aria-label="${t('Threshold', 'Schwelle')} ${name}, W/m²"></span><span class="value">${st[key]} W/m²</span>`)).join('');
  const limitsView = () => wayBack('weather', t('When to shade', 'Ab wann beschatten'))
    + box('', `<p class="small">${t('A facade is to be shaded when the sun on it is stronger than this. In winter more may come in, it heats for free.', 'Beschattet werden soll eine Fassade, wenn die Sonne darauf stärker ist als das. Im Winter darf mehr herein, sie heizt gratis mit.')}</p>`
      + thresholds() + `<p class="small mt">${t(`With ${st.summer} W/m², shaded today:`, `Mit ${st.summer} W/m² würde heute beschattet:`)} <strong>${shadedToday()}</strong></p>`, 'wide');

  /* ----- Setup and onboarding: the same areas in both ----- */
  const AREA = () => ({
    roofs: ['solar-power', t('Roofs and panels', 'Dächer und Panels'), t('3 roofs, 18 panels', '3 Flächen, 18 Panels')],
    house: ['home', t('Arrange the house', 'Haus anordnen'), t('by hand, with garage', 'von Hand, mit Garage')],
    facades: ['white-balance-sunny', t('Facades', 'Fassaden'), t(`4 sides, thresholds ${st.summer} and ${st.winter} W/m²`, `4 Seiten, Schwellen ${st.summer} und ${st.winter} W/m²`)],
    weather: ['weather-partly-cloudy', t('Weather', 'Wetter'), st.source === 'ch' ? t('MeteoSwiss, default', 'MeteoSchweiz, Standard') : 'Open-Meteo'],
    station: ['gauge', t('Check against a station', 'Kontrolle mit einer Station'), t('yesterday 3 % apart, all good', 'gestern 3 % Abweichung, alles gut')],
    energy: ['home-lightning-bolt', t('Consumption and grid', 'Verbrauch und Netz'), t('2 sensors', '2 Sensoren')],
    battery: ['battery-70', t('Battery', 'Batterie'), ({ show: t('only shown', 'wird nur gezeigt'), suggest: t('may only suggest', 'darf nur vorschlagen'), control: t('may control', 'darf steuern') })[st.mode]],
    prices: ['cash', t('Prices', 'Preise'), t('sensor for the feed-in price', 'Sensor für die Vergütung')],
    history: ['history', t('History', 'Vergangenheit'), t('fetched from 1 January 2026', 'geholt ab 1. Januar 2026')],
  });

  const setupView = () => ways(0, 'start-1') + `<div class="two-thirds col">${box(t('Areas', 'Bereiche'), Object.entries(AREA()).map(([id, [i, a, b]]) => `<button class="row" data-open="area-${id}">${round(i)}<span class="text">${a}<span class="small">${b}</span></span>${more}</button>`).join(''))}</div>`
    + thisPage({ to: 'seers', words: ["Plain words only. I don’t want to look on the bright side.", 'Nur klare Worte. Ich möchte nicht auf die helle Seite schauen.'] });

  /* What an area holds, on its page and in its step. */
  const onOff = (sym, a, b, on = true) => row(round(sym), a, b, sw(on).replace(/aria-label="[^"]*"/, `aria-label="${a}"`));
  const note = (text) => `<p class="small muted mt">${text}</p>`;
  const PART = {
    roofs: () => [['W', 270, 35, 8], ['E', 90, 35, 6], ['G', 180, 10, 4]].map(([k, a, b, c]) => row(round('solar-power'), ROOFS[k][0], t(`${c} panels, direction ${a}°, tilt ${b}°`, `${c} Panels, Richtung ${a}°, Neigung ${b}°`), btn(t('Change', 'Ändern')))).join('') + acts(btn(t('Add a roof', 'Dach hinzufügen'), '', 'plus')),
    house: () => house({ panels: true, bare: true, tree: true }) + note(t('Drag panels, roofs, trees and chimneys to where they are.', 'Ziehe Panels, Dächer, Bäume und Kamine dorthin, wo sie sind.')) + acts(btn(t('Add tree, dormer or chimney', 'Baum, Lukarne oder Kamin'), '', 'plus')),
    facades: () => [[t('East', 'Ost'), 90], [t('West', 'West'), 270], [t('South', 'Süd'), 180], [t('North', 'Nord'), 0]].map(([a, d]) => onOff('white-balance-sunny', a, t(`direction ${d}°`, `Richtung ${d}°`))).join('') + `<h3 class="mt">${t('When to shade', 'Ab wann beschatten')}</h3>` + thresholds(),
    weather: () => `<p>${t('Where the forecast gets its weather from.', 'Woher die Prognose ihr Wetter hat.')}</p><div class="mt">${words('source', [['ch', t('MeteoSwiss (default)', 'MeteoSchweiz (Standard)')], ['om', 'Open-Meteo']])}</div>`,
    station: () => row(round('gauge'), t('Sensor of a station nearby', 'Sensor einer Station in der Nähe'), t('irradiance, 412 W/m² now', 'Einstrahlung, jetzt 412 W/m²'), btn(t('Change', 'Ändern'))) + `<div class="status sm notice mt">${mark('notice', 1)}<span>${t('It has to measure irradiance in W/m². A light sensor in lux does not work.', 'Er muss die Einstrahlung in W/m² messen. Ein Helligkeitssensor in Lux geht nicht.')}</span></div>` + note(t('Optional. It only checks, it changes nothing.', 'Freiwillig. Er prüft nur, er ändert nichts.')),
    energy: () => row(round('home-lightning-bolt'), t('Consumption of the house', 'Verbrauch des Hauses'), 'sensor.house_power', btn(t('Change', 'Ändern'))) + row(round('transmission-tower'), t('From and to the grid', 'Vom und ins Netz'), 'sensor.grid_power', btn(t('Change', 'Ändern'))),
    battery: () => row(round('battery-70'), t('Charge and power', 'Ladestand und Leistung'), t('2 sensors', '2 Sensoren'), btn(t('Change', 'Ändern'))) + `<p class="mt">${t('What Bright Side may do', 'Was Bright Side darf')}</p>${words('mode', [['show', t('Show', 'Zeigen')], ['suggest', t('Suggest', 'Vorschlagen')], ['control', t('Control', 'Steuern')]])}` + note(t('Only one thing may control the battery at a time.', 'Es darf immer nur eine Steuerung aktiv sein.')),
    prices: () => row(round('cash'), t('Feed-in price', 'Vergütung'), 'sensor.feed_in_price', btn(t('Change', 'Ändern'))) + row(round('cash'), t('Price to buy', 'Bezugspreis'), t('31 cts per kWh', '31 Rappen pro kWh'), btn(t('Change', 'Ändern'))),
    history: () => `<p>${t('The past comes from the statistics of Home Assistant, hour by hour. Old weather forecasts come from Open-Meteo: for that your rounded location is sent there. Recalculated days are marked.', 'Die Vergangenheit kommt aus der Statistik von Home Assistant, Stunde für Stunde. Alte Wettervoraussagen kommen von Open-Meteo: Dafür geht dein gerundeter Standort dorthin. Nachgerechnete Tage sind angeschrieben.')}</p>` + acts(btn(t('Fetch with old forecasts', 'Mit alten Voraussagen holen'), 'main'), btn(t('Only from Home Assistant', 'Nur aus Home Assistant'))),
  };

  const areaView = (n, at) => {
    const id = PART[at.split('-')[1]] ? at.split('-')[1] : 'roofs';
    return wayBack('setup', AREA()[id][1]) + box('', PART[id](), 'wide');
  };

  const leftOut = new Set(); // steps left out with the button, until they are done
  const onboarding = (n, at) => {
    const STEPS = [[t('Roofs', 'Dächer'), ['roofs']], ['Panels', []], [t('House', 'Haus'), ['house']], [t('Facades', 'Fassaden'), ['facades']], [t('Weather', 'Wetter'), ['weather', 'station']], [t('Energy', 'Energie'), ['energy', 'battery', 'prices']], [t('History', 'Vergangenheit'), ['history']]];
    const names = STEPS.map(([name]) => name), all = names.length;
    const step = Math.min(all + 1, Math.max(1, +at.split('-')[1] || 1));
    const roof = t('West roof', 'Westdach');
    const top = ways(1, 'start-1', stepOf(step, all)) + steps(names, step, 'start', [...leftOut]);
    if (step > all) {
      // every area of the overview, and the panels, which have a step of their own
      const set = [['roofs', 1], ['panels', 2], ['house', 3], ['facades', 4], ['weather', 5], ['station', 5], ['energy', 6], ['battery', 6], ['prices', 6], ['history', 7]];
      const areas = { ...AREA(), panels: ['view-grid', t('Panel sensors', 'Sensoren der Panels'), t('18 chosen', '18 gewählt')] };
      return top + status('ok', t('Bright Side is set up', 'Bright Side ist eingerichtet'), t('The first forecast is there in about a minute.', 'Die erste Prognose ist in etwa einer Minute da.'))
        + box(t('What is set', 'Was eingestellt ist'), set.map(([id, n]) => row(round(areas[id][0]), areas[id][1], leftOut.has(n) ? t('left out', 'ausgelassen') : areas[id][2], opens(`start-${n}`, leftOut.has(n) ? t('Catch up', 'Nachholen') : t('Change', 'Ändern')))).join('') + acts(opens('today', t('Go to Today', 'Zu Heute'), 'main')), 'wide');
    }
    const model = (k) => box(t('Your house so far', 'So sieht dein Haus bis jetzt aus') + quip("It's only a model", 'Es ist nur ein Modell'), k, 'wide');
    if (step === 2) {
      return top + box(t(`Which sensors belong to “${roof}”?`, `Welche Sensoren gehören zu «${roof}»?`), `<p class="small">${t('These look like panels. Switch off what does not belong.', 'Diese sehen nach Panels aus. Nimm weg, was nicht passt.')}</p>`
        + [262, 270, 266, 259, 148].map((w, i) => onOff('solar-power', `Panel W${i + 1}`, t(`delivering ${w} W`, `liefert gerade ${w} W`))).join('')
        + `<p class="small">${t('and 3 more', 'und 3 weitere')}</p>` + stepActs(step, all, 'start', { main: t('Use 8 panels', '8 Panels übernehmen') }))
        + box(t('Your house so far', 'So sieht dein Haus bis jetzt aus') + quip("It's only a model", 'Es ist nur ein Modell'), `<svg class="plot house" viewBox="0 0 400 330" role="img" aria-label="${roof}, 8 Panels"><rect x="120" y="14" width="160" height="272" rx="10" class="ar"/><text x="200" y="34" text-anchor="middle" class="an">${roof}</text>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 142 + (i % 2) * 60, y = 44 + Math.floor(i / 2) * 60; return `<rect x="${x}" y="${y}" width="56" height="56" rx="8" style="fill:#44739e"/><text x="${x + 28}" y="${y + 33}" text-anchor="middle" class="pv" style="fill:#fff">W${i + 1}</text>`; }).join('')}<text x="200" y="312" text-anchor="middle" class="tx">${t('The tree comes in step 3', 'Der Baum kommt in Schritt 3')}</text></svg>`);
    }
    const parts = STEPS[step - 1][1];
    return top + (step === 1 ? `<p class="wide small">${t('Every step is saved at once. You can stop at any time and go on later.', 'Jeder Schritt wird gleich gespeichert. Du kannst jederzeit aufhören und später weitermachen.')}</p>` : '') + parts.map((id, i) => box(AREA()[id][1], PART[id]() + (i === parts.length - 1 ? stepActs(step, all, 'start', { optional: step > 3 }) : ''), 'wide')).join('');
  };

  extension('bright-side', {
    name: 'Bright Side', icon: 'hass-bright-side', side: 'bright-side',
    tabs: [
      { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 2, body: today },
      { id: 'solar', sym: 'solar-power', name: 'Solar', body: yieldView },
      { id: 'energy', sym: 'home-lightning-bolt', name: t('Energy', 'Energie'), body: energy },
      { id: 'weather', sym: 'white-balance-sunny', name: t('Weather', 'Wetter'), body: weather },
      { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupView },
      { id: 'shade', of: 'solar', name: t('Shade', 'Schatten'), body: shadeView },
      { id: 'forecast', of: 'solar', name: t('Forecast', 'Prognose'), body: forecast },
      { id: 'limits', of: 'weather', name: t('When to shade', 'Ab wann beschatten'), body: limitsView },
      { id: 'seers', of: 'setup', name: t('Who sees the page', 'Wer die Seite sieht'), body: () => wayBack('setup', t('Who sees the page', 'Wer die Seite sieht')) + seers(...users()) },
      { id: 'start', of: 'setup', name: t('Step by step', 'Schritt für Schritt'), body: onboarding },
      { id: 'area', of: 'setup', body: areaView },
      { id: 'moments', of: 'today', body: momentsView },
    ],
    // true: draw again. Nothing: core goes on as usual (data-open, switches, radios).
    on: {
      click(e) {
        const b = e.target.closest('button');
        // a new tab starts with today
        if (b?.dataset.tab || b?.matches('button.box')) { st.period = 0; st.off = 0; }
        // the wizard: remember what is left out
        const next = b?.dataset.open?.match(/^start-(\d+)$/);
        if (next && b.closest('.actions')) {
          const from = +next[1] - 1;
          if (b.classList.contains('plain')) leftOut.add(from);
          else if (b.classList.contains('main')) leftOut.delete(from);
        }
        const el = e.target.closest('[data-bs]');
        if (!el) return;
        const [k, v] = el.dataset.bs.split(':');
        if (k === 'show' || k === 'go') { st.period = 0; st.off = 0; }
        if (k === 'show') { st.cell = v; return; } // data-open on the same button changes the tab
        if (k === 'go') tab = v;
        else if (k === 'period') { st.period = +v; st.off = 0; }
        else if (k === 'step') st.off += +v;
        else st[k] = v;
        return true;
      },
      change(e) {
        const k = e.target.dataset.limit;
        if (!k) return;
        st[k] = +e.target.value;
        return true;
      },
    },
  });
}
