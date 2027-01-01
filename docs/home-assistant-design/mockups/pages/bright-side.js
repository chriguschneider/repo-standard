// Bright Side
{
/* ----- shared by what is in force and the proposal ----- */
  const st = { cell: 'W7', period: 0, off: 0, mode: 'suggest', source: 'ch', summer: 220, winter: 380 };
  const ORANGE = 'var(--warm)', BLUE = 'var(--bs-battery)', GREY = 'var(--bs-grid)', TEXT = 'var(--primary-text-color)', QUIET = 'var(--secondary-text-color)';

  /* ----- small helpers ----- */
  const joke1 = (en, de) => quip(en, de).replace('· ', ''); // on a line of its own, without the dot
  const add = (html, attr) => html.replace(/^<(\w+)/, `<$1 ${attr}`);
  const open = (id, html) => add(html, `data-open="${id}"`);
  const wrap = (...a) => row(...a).replace('class="row"', 'class="row wrap"');
  const words = (key, list) => `<div class="choice" role="radiogroup">${list.map(([id, label]) => `<button role="radio" data-bs="${key}:${id}" aria-checked="${st[key] === id}">${label}</button>`).join('')}</div>`;
  const views = (cur, list) => `<div class="choice" role="radiogroup">${list.map(([id, label]) => `<button role="radio" data-open="${id}" aria-checked="${cur === id}">${label}</button>`).join('')}</div>`;
  const today23 = () => t('Thu, 23 Sep', 'Do, 23. Sept.');
  const pct = (v) => Math.round(v);
  const S = (a) => a.reduce((x, y) => x + y, 0);
  const num = (n) => `<span class="number">${n}</span>`;
  const figures = (...x) => `<div class="three">${x.map(([n, sub]) => `<div>${num(n)}<p class="small">${sub}</p></div>`).join('')}</div>`;
  const chf = (v) => t(`CHF ${v}`, `${v} Fr.`);

  /* groups side by side in `side`, one on the other in `stack` */
  function drawing({ label, n, side = [], stack = [], lines = [], limit, now, labels, h = 150, w = 560, top, peak, pad = 0.18 }) {
    const all = [...side.flatMap((q) => q.v), ...lines.flatMap((l) => l.v), ...Array.from({ length: n }, (_, i) => stack.reduce((a, q) => a + (q.v[i] || 0), 0)), limit?.v || 0];
    const max = (top || Math.max(...all.filter((x) => x != null))) * 1.1, W = w / n, y = (v) => h - (v / max) * h;
    let g = '';
    for (let i = 0; i < n; i++) {
      const gap = W * pad, each = (W - gap) / Math.max(1, side.length);
      side.forEach((q, k) => { if (q.v[i]) g += `<rect x="${i * W + gap / 2 + k * each}" y="${y(q.v[i])}" width="${Math.max(1, each - 1)}" height="${h - y(q.v[i])}" rx="${Math.min(3, each / 3)}" style="fill:${q.c};opacity:${q.o || 1}"/>`; });
      let b = 0;
      stack.forEach((q) => { const v = q.v[i] || 0; if (v) g += `<rect x="${i * W + gap / 2}" y="${y(b + v)}" width="${W - gap}" height="${Math.max(0, y(b) - y(b + v) - 0.6)}" rx="2" style="fill:${q.c};opacity:${now != null && i > now ? 0.4 : 1}"/>`; b += v; });
    }
    for (const l of lines) { const p = l.v.map((v, i) => (v == null ? null : `${(i * W + W / 2).toFixed(1)} ${y(v).toFixed(1)}`)).filter(Boolean); g += `<path d="M${p.join('L')}" style="fill:none;stroke:${l.c};stroke-width:2.5;stroke-linejoin:round;${l.dash ? 'stroke-dasharray:6 5' : ''}"/>`; }
    if (limit) g += `<path d="M0 ${y(limit.v)}H${w}" style="stroke:var(--primary-text-color);stroke-width:1.5;stroke-dasharray:2 4"/><text x="${w}" y="${y(limit.v) - 6}" text-anchor="end" class="tx">${limit.t}</text>`;
    if (now != null) g += `<path d="M${(now + 0.85) * W} -4V${h}" style="stroke:var(--now);stroke-width:2"/><circle cx="${(now + 0.85) * W}" cy="-4" r="5" style="fill:var(--now)"/>`;
    if (peak) g += `<text x="${(peak.i + 0.5) * W}" y="${y(peak.v) - 7}" text-anchor="middle" class="tx b">${peak.t}</text>`;
    const lab = labels ? labels.map(([i, x]) => `<text x="${(i + 0.5) * W}" y="${h + 17}" text-anchor="middle" class="tx">${x}</text>`).join('') : '';
    return `<svg class="plot" viewBox="0 -14 ${w} ${h + (labels ? 36 : 14)}" role="img" aria-label="${label}">${g}<path d="M0 ${h}H${w}" style="stroke:var(--divider-color)"/>${lab}</svg>`;
  }

  // The proposal draws with the shared bars, small in the tiles of Today.
  const chart = ({ h, w, peak, ...o }) => bars({ ...o, small: h < 100 });

  /* ----- the sun, 07 to 19 h, kW. Now is 15:20 (index 8). ----- */
  const HL = [[1, '08'], [3, '10'], [5, '12'], [7, '14'], [9, '16'], [11, '18']];
  const DL = [[0, '00'], [6, '06'], [12, '12'], [18, '18']];
  const eve = [0.1, 0.5, 1.1, 1.8, 2.6, 3.3, 3.8, 4.0, 3.7, 2.9, 1.9, 0.9, 0.1];
  const got = [0.1, 0.4, 0.9, 1.6, 2.3, 3.0, 3.5, 3.7, 3.5]; // 19.0 kWh
  const latest = [...got, 2.6, 1.7, 0.8, 0.1]; // 24.2 kWh
  const tomorrow = [0.1, 0.5, 1.2, 2.0, 2.9, 3.6, 4.1, 4.3, 4.0, 3.1, 2.1, 1.0, 0.1]; // 29.0 kWh
  const sunToday = (o = {}) => chart({ label: t('Sun today: measured and forecast', 'Sonne heute: gemessen und vorausgesagt'), n: 13, side: [{ v: eve, c: ORANGE, o: 0.35 }, { v: got, c: ORANGE }], lines: [{ v: latest, c: 'var(--accent-text)', dash: 1 }], now: 8, labels: HL, top: 4.4, ...o });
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
  const supply = (o = {}) => chart({ label: t('Where the power comes from, by hour', 'Woher der Strom kommt, pro Stunde'), n: 24, stack: [{ v: fromSun, c: ORANGE }, { v: fromBat, c: BLUE }, { v: fromNet, c: GREY }], now: 15, labels: DL, ...o });
  const supplyLegend = () => legend([ORANGE, t('Sun', 'Sonne')], [BLUE, t('Battery', 'Batterie')], [GREY, t('Grid', 'Netz')], [ORANGE, t('pale: expected', 'blass: erwartet'), '', 'opacity:.35']);
  const usage = (o) => chart({ label: t('Consumption today against a usual Thursday', 'Verbrauch heute gegen einen üblichen Donnerstag'), n: 24, side: [{ v: used, c: TEXT, o: 0.55 }], lines: [{ v: usual, c: TEXT, dash: 1 }], now: 15, ...o });
  const soc = [48, 42, 37, 31, 26, 21, 15, 15, 17, 23, 30, 37, 44, 51, 57, 64];
  const socNext = Array(15).fill(null).concat([64, 82, 99, 100, 91, 82, 74, 67, 61]);
  const battery = (o) => chart({ label: t('Battery charge, measured and expected', 'Ladestand der Batterie, gemessen und erwartet'), n: 24, side: [{ v: soc, c: BLUE }], lines: [{ v: socNext, c: BLUE, dash: 1 }], now: 15, top: 100, ...o });
  const price = [12, 11, 11, 11, 12, 15, 19, 18, 14, 11, 9, 8, 7, 6, 7, 7, 10, 14, 22, 24, 20, 17, 14, 13];
  const priceChart = (o) => chart({ label: t('Feed-in price by hour', 'Vergütung pro Stunde'), n: 24, side: [{ v: price, c: GREY }], now: 15, ...o });
  const MONTHS = () => t('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec', 'Jan Feb März Apr Mai Juni Juli Aug Sep Okt Nov Dez').split(' ');
  const monthLabels = (n) => MONTHS().map((x, i) => [i, x]).filter(([i]) => !n || i % 2 === 0);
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

  const tile = (id, sym, title, big, sub, pic, q = '') => `<button class="box third tile2" data-open="${id}"><span class="top"><span class="tt">${s(sym)}<strong>${title}</strong></span>${s('chevron-right')}</span><span class="number sm">${big}</span><span class="small">${sub}</span><span class="qline">${q}</span>${pic}</button>`;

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
    if (p === 2) {
      const a = new Date(Date.UTC(2027, 8 + off, 1)), y = a.getUTCFullYear(), m = a.getUTCMonth();
      const days = range(indexOf(y, m, 1), indexOf(y, m + 1, 0)), cols = days.map((i, k) => one(i, String(k + 1)));
      return { p, off, title: `${MONTH()[m]} ${y}`, days, cols, current: undefined, labels: [0, 7, 14, 21, 28].filter((k) => k < days.length).map((k) => [k, t(`${k + 1}`, `${k + 1}.`)]), back: days[0] > FIRST };
    }
    const y = 2027 + off, cols = range(0, 11).map((m) => ({ days: range(indexOf(y, m, 1), indexOf(y, m + 1, 0)), name: `${MONTH()[m]} ${y}` }));
    return { p, off, y, title: String(y), days: range(indexOf(y, 0, 1), indexOf(y, 11, 31)), cols, current: off ? undefined : 8, labels: null, back: y > 2026 };
  }
  // `ahead`: how many steps there is a forecast for. Without it, nothing lies ahead of now.
  function timeline(left = '', ahead = 0) {
    st.off = Math.min(st.off, st.period ? 0 : ahead);
    const x = stretch();
    let k = 0;
    const button = (name, step, on) => [`aria-label="${name}"`, `data-bs="step:${step}"${on ? '' : ' disabled'} aria-label="${name}"`];
    return period(st.period, x.title, left)
      .replace(/<button role="radio" aria-checked="(true|false)">/g, (m, on) => `<button role="radio" data-bs="period:${k++}" aria-checked="${on}">`)
      .replace(...button(t('Earlier', 'Früher'), -1, x.back))
      .replace(...button(t('Later', 'Später'), 1, st.off < (st.period ? 0 : ahead)));
  }
  const scaleOf = (x, n) => (x.p === 3 ? monthLabels(n) : x.labels);
  const past = (days) => days.filter((i) => i <= 0 && i >= FIRST);
  const known = (days) => days.filter((i) => i <= 1 && i >= FIRST);
  const unknownCols = (x) => x.cols.map((c, k) => (known(c.days).length ? -1 : k)).filter((k) => k >= 0);
  const noData = (name) => ['–', `${name}, ${t('no data', 'keine Daten')}`];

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
      chart: chart({ label: `${t('Measured and forecast', 'Gemessen und vorausgesagt')}: ${dayName(i)}`, n: 13, side: [{ v: before || [], c: ORANGE, o: 0.35 }, { v: seen, c: ORANGE }], labels: HL, top: 4.4, read: readSun(seen, before) })
        + legend([ORANGE, t('measured', 'gemessen')], [ORANGE, t('forecast the evening before', 'am Vorabend vorausgesagt'), '', 'opacity:.35']),
      said: f == null ? t('measured, no forecast the evening before', 'gemessen, am Vorabend keine Prognose') : t(`measured, ${f.toFixed(1)} forecast the evening before`, `gemessen, am Vorabend ${f.toFixed(1)} vorausgesagt`),
    };
  };

  /* ----- Today ----- */
  const today = (n) => {
    const mini = { h: 64, w: 320 }, advice = shading();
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
    + tile('weather', 'white-balance-sunny', t('Facades', 'Fassaden'), advice.since ? t('Shade the west', 'West beschatten') : t('Leave open', 'Offen lassen'), advice.since ? t(`above ${st.summer} W/m² since ${advice.since}`, `seit ${advice.since} über ${st.summer} W/m²`) : t(`threshold ${st.summer} W/m²`, `Schwelle ${st.summer} W/m²`), chart({ label: t('Sun on the west facade', 'Sonne auf der Westfassade'), n: 13, side: [{ v: FACADES()[1].v, c: ORANGE, o: 0.9 }], limit: { v: st.summer, t: '' }, now: 8, top: 450, ...mini }), advice.since ? joke1('The Eye is upon you', 'Das Auge sieht dich') : '')
    + tile('energy', 'cash', t('Money', 'Geld'), t('CHF 118 <small>in September</small>', '118 <small>Franken im September</small>'), t('paid off in autumn 2041', 'abbezahlt im Herbst 2041'), chart({ label: t('Money by month', 'Geld pro Monat'), n: 12, side: [{ v: money, c: ORANGE }], lines: [{ v: moneyLast, c: TEXT, dash: 1 }], ...mini }), joke1('In the long run we are all dead', 'Langfristig sind wir alle tot'))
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
    const year = x.p === 3, cmp = year && x.y === 2027;
    const over = (c) => past(c.days);
    // a month is shown as its average per full day, so that a month that has just begun compares
    const mean = (days) => { const full = days.length > 1 && days.includes(0) ? days.filter((i) => i < 0) : days; return full.length ? +(S(full.map(yieldOf)) / full.length).toFixed(1) : null; };
    const last = cmp ? AVG[2026] : [];
    const v = x.cols.map((c) => (over(c).length ? (year ? mean(over(c)) : +yieldOf(c.days[0]).toFixed(1)) : null));
    const days = past(x.days), total = S(days.map(yieldOf));
    const read = (k) => (v[k] != null ? [`${v[k].toFixed(1)} kWh`, `${x.cols[k].name}${year ? t(', per day', ', pro Tag') : ''}${cmp ? t(`, last year ${last[k]}`, `, letztes Jahr ${last[k]}`) : x.cols[k].days[0] === 0 ? t(', so far', ', bis jetzt') : ''}`]
      : cmp ? [`${last[k].toFixed(1)} kWh`, `${MONTH()[k]} ${t('last year, per day', 'letztes Jahr, pro Tag')}`] : noData(x.cols[k].name));
    return top
      + box(year ? t('Yield per day, by month', 'Ertrag pro Tag, je Monat') : t('Yield by day', 'Ertrag pro Tag'),
        stat(`${total.toFixed(total < 1000 ? 1 : 0)} kWh`, days.includes(0) ? t('in all, so far', 'zusammen, bis jetzt') : t('in all', 'zusammen'))
        + chart({ label: `${t('Yield', 'Ertrag')}: ${x.title}`, n: x.cols.length, side: cmp ? [{ v: last, c: GREY }, { v, c: ORANGE }] : [{ v, c: ORANGE }], labels: scaleOf(x, n), current: x.current, values: x.p === 1 ? v.map((q) => q?.toFixed(1)) : null, missing: year ? [] : x.cols.map((c, k) => (over(c).length ? -1 : k)).filter((k) => k >= 0), read })
        + (cmp ? legend([ORANGE, t('this year', 'dieses Jahr')], [GREY, t('last year', 'letztes Jahr')]) : legend([ORANGE, t('measured', 'gemessen')])), 'wide')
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
  const tomorrowBox = (cls = '') => box(t('Tomorrow', 'Morgen'), stat(t('about 29.0 kWh', 'etwa 29.0 kWh'), t('sunny', 'sonnig')) + chart({ label: t('Forecast for tomorrow', 'Prognose für morgen'), n: 13, side: [{ v: tomorrow, c: ORANGE, o: 0.35 }, { v: [], c: ORANGE }], lines: [{ v: tomorrow, c: 'var(--accent-text)', dash: 1 }], labels: HL, top: 4.4, read: (i) => [`${tomorrow[i].toFixed(1)} kWh`, `${hour(i + 7)}, ${t('expected', 'erwartet')}`] }) + sunLegend(), cls);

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
        + chart({ label: `${t('Measured and forecast', 'Gemessen und vorausgesagt')}: ${x.title}`, n: cols.length, side: [{ v: cols.map((c) => c.f), c: ORANGE, o: 0.35 }, { v: cols.map((c) => c.m), c: ORANGE }], labels: scaleOf(x, n), current: x.current, missing: gaps, read })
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

  const yearMoney = (n) => chart({ label: t('Money by month, this year and last year', 'Geld pro Monat, dieses und letztes Jahr'), n: 12, side: [{ v: moneyLast, c: GREY }, { v: money, c: ORANGE }], labels: monthLabels(n), current: 8, read: (k) => (money[k] != null ? [chf(money[k]), `${MONTH()[k]}, ${t('last year', 'letztes Jahr')} ${moneyLast[k]}`] : [chf(moneyLast[k]), `${MONTH()[k]} ${t('last year', 'letztes Jahr')}`]) })
    + legend([ORANGE, t('this year', 'dieses Jahr')], [GREY, t('last year', 'letztes Jahr')]);
  const moneyTitle = (a) => a + quip('In the long run we are all dead', 'Langfristig sind wir alle tot');

  function energyDay(n, i) {
    const h = hoursOf(i), own = pct(100 * (1 - S(h.net) / S(h.use)));
    const used24 = i ? h.use : used, usual24 = usualOf(i), so = S(used24), diff = so - S(usual24.slice(0, used24.length));
    const day = WEEKDAY[weekday(i)], now = i ? null : 15, later = (k) => !i && k > 15;
    const versus = diff >= 0 ? t(`${diff.toFixed(1)} more than on a usual ${day}`, `${diff.toFixed(1)} mehr als an einem üblichen ${day}`) : t(`${(-diff).toFixed(1)} less than on a usual ${day}`, `${(-diff).toFixed(1)} weniger als an einem üblichen ${day}`);
    const prices = priceOf(i), charge = socDay(i), all = charge || soc.map((v, k) => v ?? socNext[k]).concat(socNext.slice(16));
    const level = (k) => [`${charge ? charge[k] : soc[k] ?? socNext[k]} %`, `${hour(k)}, ${later(k) ? t('expected', 'erwartet') : t('measured', 'gemessen')}`];
    const chargeChart = chart({ label: t('Battery charge by hour', 'Ladestand der Batterie pro Stunde'), n: 24, side: [{ v: charge || soc, c: BLUE }], lines: i ? [] : [{ v: socNext, c: BLUE, dash: 1 }], now, top: 100, labels: DL, limit: { v: 15, t: t('Reserve 15 %', 'Reserve 15 %') }, read: level });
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
    const third = { ...common, labels: year ? monthLabels(true) : x.labels }; // a narrow box
    const sumTo = (list) => S(list.map((i) => S(usualOf(i).slice(0, i ? 24 : 16))));
    const usualCols = x.cols.map((c) => (known(c.days).length ? S(known(c.days).map((i) => S(usualOf(i)))) : null));
    const more = all('use') - sumTo(past(x.days));
    const versus = more >= 0 ? t(`${total(more)} more than usual`, `${total(more)} mehr als üblich`) : t(`${total(-more)} less than usual`, `${total(-more)} weniger als üblich`);
    const sofar = x.days.includes(0) ? `${t('so far', 'bis jetzt')}, ` : '';
    const earned = S(cols.map((c) => c.money || 0));
    const priced = days.length ? pct(S(days.map((i) => S(priceOf(i)) / 24)) / days.length) : 0;
    const per = year ? t('by month', 'pro Monat') : t('by day', 'pro Tag');
    return box(t('Where the power comes from', 'Woher der Strom kommt'), stat(`${own} %`, `${sofar}${t('home-made', 'selbst gemacht')}`)
        + chart({ ...common, label: label(t('Where the power comes from', 'Woher der Strom kommt')), stack, values: x.p === 1 ? x.cols.map((c, k) => (has(k) ? whole(k, 'use').toFixed(1) : '')) : null, read: (k) => (has(k) ? [`${total(whole(k, 'use'))} kWh`, say(k, `: ${t('sun', 'Sonne')} ${total(whole(k, 'sun'))}, ${t('battery', 'Batterie')} ${total(whole(k, 'bat'))}, ${t('grid', 'Netz')} ${total(whole(k, 'net'))}${cols[k].use.next ? t(', partly expected', ', zum Teil erwartet') : ''}`)] : noData(x.cols[k].name)) })
        + (x.days.includes(0) ? supplyLegend() : legend([ORANGE, t('Sun', 'Sonne')], [BLUE, t('Battery', 'Batterie')], [GREY, t('Grid', 'Netz')])), 'two-thirds')
      + box(`${t('Consumption', 'Verbrauch')} ${per}`, stat(`${total(all('use'))} kWh`, `${sofar}${versus}`)
        + chart({ ...third, label: label(t('Consumption', 'Verbrauch')), stack: [{ v: cols.map((c) => c.use.got), c: QUIET }, { v: cols.map((c) => c.use.next), c: QUIET, o: 0.35 }], lines: [{ v: usualCols, c: 'var(--accent-text)', dash: 1 }], read: (k) => (has(k) ? [`${total(cols[k].use.got || cols[k].use.next)} kWh`, say(k, `${cols[k].use.got ? '' : t(', expected', ', erwartet')}, ${t('usually', 'üblich')} ${total(usualCols[k])}`)] : noData(x.cols[k].name)) })
        + legend([QUIET, t('measured', 'gemessen')], ['var(--accent-text)', t('usual', 'üblich'), 'line dashed']), 'third')
      + box(`${t('From the battery', 'Aus der Batterie')} ${per}`, stat(`${total(all('bat'))} kWh`, `${sofar}${t('taken from the battery', 'aus der Batterie geholt')}`)
        + chart({ ...common, label: label(t('From the battery', 'Aus der Batterie')), stack: [{ v: cols.map((c) => c.bat.got), c: BLUE }, { v: cols.map((c) => c.bat.next), c: BLUE, o: 0.35 }], read: (k) => (has(k) ? [`${whole(k, 'bat').toFixed(1)} kWh`, say(k, cols[k].bat.next ? t(', partly expected', ', zum Teil erwartet') : '')] : noData(x.cols[k].name)) }), 'two-thirds')
      + box(`${t('Feed-in price', 'Vergütung')} ${per}`, stat(t(`${priced} cts`, `${priced} Rp.`), t('per kWh fed in, on average', 'pro eingespeiste kWh, im Schnitt'))
        + chart({ ...third, label: label(t('Feed-in price', 'Vergütung')), side: [{ v: cols.map((c) => c.price), c: GREY }], read: (k) => (has(k) ? [t(`${pct(cols[k].price)} cts`, `${pct(cols[k].price)} Rp.`), say(k, t(', on average', ', im Schnitt'))] : noData(x.cols[k].name)) }), 'third')
      + box(moneyTitle(`${t('Money', 'Geld')} ${per}`), stat(chf(pct(earned)), `${sofar}${t('earned and saved', 'verdient und gespart')}`)
        + (year && x.y === 2027 ? yearMoney(n) : chart({ ...common, missing: year ? [] : x.cols.map((c, k) => (past(c.days).length ? -1 : k)).filter((k) => k >= 0), label: label(t('Money', 'Geld')), side: [{ v: cols.map((c) => c.money && +c.money.toFixed(year ? 0 : 2)), c: ORANGE }], read: (k) => (cols[k].money != null ? [chf(cols[k].money.toFixed(year ? 0 : 2)), say(k, '')] : noData(x.cols[k].name)) })), 'wide');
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
      return box(f.name, `<p class="small qline">${f.id === 'N' ? joke1('The North remembers', 'Der Norden vergisst nicht') : ''}</p>${stat(`${now} <small>W/m²</small>`, t('now', 'jetzt'))}<p class="small">${t('Sun from', 'Sonne ab')}: ${f.from}<br>${t('Strongest', 'Stärkste')}: ${f.peak}</p>${chart({ label: `${t('Sun on this facade', 'Sonne auf der Fassade')}: ${f.name}`, n: 13, side: [{ v: f.v, c: ORANGE }], limit: { v: lim, t: '' }, now: 8, labels: [[1, '08'], [5, '12'], [9, '16']], top: 450, w: 260, h: 90, read: (i) => [`${f.v[i]} <small>W/m²</small>`, `${hour(i + 7)}${i > 8 ? t(', expected', ', erwartet') : ''}`] })}`, 'quarter', `<span class="tag ${on ? 'on' : ''}">${on ? t('shade', 'beschatten') : later ? t('later', 'später') : t('leave open', 'offen lassen')}</span>`);
    }).join('')
    + box(t('When to shade', 'Ab wann beschatten'), goTo(round('white-balance-sunny'), t(`Summer ${st.summer} W/m², winter ${st.winter} W/m²`, `Sommer ${st.summer} W/m², Winter ${st.winter} W/m²`), `${t('Shaded today', 'Heute beschattet')}: ${shadedToday()}`, 'limits'))
    + sunHoursBox();
  };
  const shadedToday = () => FACADES().filter((f) => Math.max(...f.v) > st.summer).map((f) => f.name).join(', ') || t('nowhere', 'nirgends');
  const sunHoursBox = () => {
    const days = range(-30, -1), hours = days.map((i) => +Math.max(0, 5.6 + 4.5 * wave(i)).toFixed(1));
    const avg = (S(hours) / hours.length).toFixed(1);
    return box(t('Hours of sun, last 30 days', 'Sonnenstunden, letzte 30 Tage'), stat(`${avg} h`, t('a day on average', 'am Tag im Schnitt'))
      + chart({ label: t('Hours of sun in the last 30 days', 'Sonnenstunden der letzten 30 Tage'), n: 30, side: [{ v: hours, c: 'var(--sun)' }], labels: [[2, dateOf(-28)], [15, dateOf(-15)], [27, t('yesterday', 'gestern')]], h: 110, read: (k) => [`${hours[k]} h`, dayName(days[k])] })
      + row('', t('Today so far', 'Heute bis jetzt'), '', val('6.4 h'))
      + row('', t('Expected today', 'Heute erwartet'), '', val('8.3 h')));
  };

  /* The two thresholds, one setting each; the same on their page, on the facades in Setup and in the wizard. */
  const thresholds = () => [['summer', 'white-balance-sunny', t('Summer', 'Sommer'), t('April to September', 'April bis September')], ['winter', 'snowflake', t('Winter', 'Winter'), t('October to March', 'Oktober bis März')]]
    .map(([key, sym, name, sub]) => setting(s(sym), `${name}${key === 'summer' ? ` <span class="tag on">${t('applies now', 'gilt jetzt')}</span>` : ''}`, sub,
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

  /* ===== in force: the page as it is built ===== */
  const now = { period: 'today', ask: null, accepted: false, forgot: {} };
  // An expression as the built page puts it: behind the words, without a dot.
  const said = (en, de) => (plain ? '' : ` <span class="quip">${t(en, de)}</span>`);
  const watts = (v) => `${t(v.toLocaleString('en-US'), String(v))} W`;
  const NOW_W = { W1: 232, W2: 238, W3: 236, W4: 234, W5: 196, W6: 226, W7: 96, W8: 222, E1: 214, E2: 219, E3: 216, E4: 118, E5: null, E6: 210, G1: 204, G2: 212, G3: 216, G4: 218 };
  // Another day, after sunset: kWh of the whole day.
  const DAY_KWH = { W1: 1.4, W2: 1.5, W3: 1.5, W4: 1.4, W5: 1.2, W6: 1.4, W7: 1.0, W8: 1.4, E1: 1.8, E2: 1.8, E3: 1.8, E4: 1.7, E5: 1.7, E6: 1.8, G1: 0.9, G2: 1.1, G3: 1.3, G4: 1.3 };
  const whole = [0.1, 0.5, 1.0, 1.7, 2.5, 3.2, 3.7, 3.9, 3.6, 2.8, 1.9, 1.0, 0.1]; // 26.0 kWh
  const kwhToday = (l) => (l === 'E5' ? null : PANELS[l] / 1000);
  const labelsOf = (k) => Object.keys(PANELS).filter((l) => l[0] === k);

  const looks = () => [
    ...(now.accepted ? [] : [{ l: 'E4', weak: true, title: t(`${panelName('E4')} delivers too little`, `${panelName('E4')} liefert zu wenig`), text: t('Delivers 118 W right now, the best panel of the surface (E2) 219 W.', 'Liefert gerade 118 W, das beste Panel der Fläche (E2) 219 W.') }]),
    { l: 'E5', title: t(`${panelName('E5')} reports nothing`, `${panelName('E5')} meldet nichts`), text: t('Reported no value today.', 'Hat heute keinen Wert gemeldet.') },
  ];
  const stateOf = (l) => (l === 'E5' ? 'unknown' : l === 'E4' ? (now.accepted ? 'known' : 'weak') : l === 'W7' ? 'known' : '');

  /* The card as it is on the page: what was delivered, every panel of the house, the sun on the edge. */
  function houseCard(evening) {
    const cell = (x, y, l) => {
      const v = evening ? DAY_KWH[l] : NOW_W[l], st2 = evening ? '' : stateOf(l);
      const value = v == null ? '–' : evening ? v.toFixed(1) : v;
      const share = v == null ? 0 : evening ? v / 1.8 : v / 260;
      const fill = st2 === 'unknown' ? 'color-mix(in srgb, #44739e 55%, transparent)' : st2 === 'known' ? '#2b4a66' : '#44739e';
      const col = st2 === 'unknown' ? 'var(--primary-text-color)' : '#fff';
      const label = `${panelName(l)}: ${v == null ? t('unknown', 'unbekannt') : `${value} ${evening ? 'kWh' : 'W'}`}${st2 === 'known' ? t(', known shade', ', bekannter Schatten') : st2 === 'weak' ? t(', clearly weaker than the others', ', deutlich schwächer als die anderen') : ''}`;
      return `<g class="go" data-open="panel-${l}" aria-label="${label}"><rect x="${x}" y="${y}" width="56" height="56" rx="8" style="fill:${fill}"/>${st2 === 'unknown' ? [10, 24, 38].map((d) => `<path d="M${x + d} ${y + 2}L${x + 2} ${y + d}M${x + 54} ${y + d + 16}L${x + d + 16} ${y + 54}" style="stroke:#fff;stroke-width:2;opacity:.5"/>`).join('') : ''}<text x="${x + 28}" y="${y + 20}" text-anchor="middle" class="pl" style="fill:${col}">${l}</text><text x="${x + 28}" y="${y + 39}" text-anchor="middle" class="pv" style="fill:${col}">${value}</text>${v == null ? '' : `<rect x="${x + 7}" y="${y + 46}" width="42" height="4" rx="2" style="fill:#fff;opacity:.3"/><rect x="${x + 7}" y="${y + 46}" width="${42 * Math.min(1, share)}" height="4" rx="2" style="fill:${ORANGE}"/>`}${st2 === 'weak' ? `<path d="M${x + 40} ${y + 2}h15l-7.5 11z" style="fill:var(--notice);stroke:#fff;stroke-width:1"/>` : ''}${st2 === 'known' ? `<path transform="translate(${x + 43} ${y + 2}) scale(.48)" d="M3,3H18V18H3V3M19,19H21V21H19V19M19,16H21V18H19V16M19,13H21V15H19V13M19,10H21V12H19V10M19,7H21V9H19V7M16,19H18V21H16V19M13,19H15V21H13V19M10,19H12V21H10V19M7,19H9V21H7V19Z" style="fill:#fff"/>` : ''}</g>`;
    };
    const area = (x, y, w, h, k) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="ar"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" class="an">${ROOFS[k][0]}</text>`;
    const side = (x, y, w, h, on) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5.5" style="fill:${on && !evening ? ORANGE : '#90a0ab'};opacity:${on && !evening ? 1 : 0.35}"/>`;
    let g = side(62, 42, 328, 11) + side(41, 60, 11, 310, true) + side(400, 60, 11, 310) + side(62, 378, 328, 11, true);
    g += area(62, 60, 160, 310, 'W') + area(230, 60, 160, 310, 'E') + area(236, 420, 256, 92, 'G');
    labelsOf('W').forEach((l, i) => { g += cell(84 + (i % 2) * 60, 90 + Math.floor(i / 2) * 60, l); });
    labelsOf('E').forEach((l, i) => { g += cell(252 + (i % 2) * 60, 90 + Math.floor(i / 2) * 60, l); });
    labelsOf('G').forEach((l, i) => { g += cell(246 + i * 60, 446, l); });
    g += `<path d="M524 220V534a12 12 0 0 1 -12 12H34" style="fill:none;stroke:${ORANGE};stroke-width:3;stroke-linecap:round"/>`;
    g += evening
      ? `<circle cx="34" cy="546" r="15" style="fill:var(--card-background-color)"/><path transform="translate(20 532) scale(1.17)" d="${SYMBOLS['weather-night']}" style="fill:#44739e"/><text x="58" y="536" class="tx b">21:10</text>`
      : `<circle cx="170" cy="546" r="15" style="fill:var(--sun);stroke:var(--card-background-color);stroke-width:4"/><text x="192" y="536" class="tx b">15:20</text>`;
    g += `<text x="34" y="570" class="tx">19:20</text><text x="524" y="208" text-anchor="middle" class="tx">07:10</text>`;
    g += [['N', 226, 28], [t('E', 'O'), 432, 220], ['W', 20, 220], ['S', 160, 414]].map(([x, px, py]) => `<text x="${px}" y="${py}" text-anchor="middle" class="tx b">${x}</text>`).join('');
    const head = evening
      ? `<div class="top"><span class="grow"><span class="number">26.0 kWh</span></span></div><div class="bar" style="--bar:var(--warm)"><i style="width:100%"></i></div><div class="foot small"><span>${t('today', 'heute')}</span><span>${t('tomorrow about <b>29.0 kWh</b>', 'morgen etwa <b>29.0 kWh</b>')}</span></div>`
      : `<div class="top"><span class="grow"><span class="number">19.0 kWh</span></span><span class="value">${watts(3507)}</span></div><div class="bar" style="--bar:var(--warm)"><i style="width:79%"></i><i class="expected" style="width:21%"></i></div><div class="foot small"><span>${t('delivered', 'geliefert')}</span><span>${t('about <b>5.2 kWh</b> to come', 'noch etwa <b>5.2 kWh</b>')}</span></div>`;
    return `<section class="box bs-house">${head}<svg class="plot house" viewBox="0 0 550 578" role="group" aria-label="${t('The house from above', 'Das Haus von oben')}">${g}</svg></section>`;
  }

  /* The course of the day: measured, expected pale, the latest forecast dashed. */
  const course = (o = {}) => drawing({ label: t('Power over the day, measured and expected', 'Leistung im Lauf des Tages, gemessen und erwartet'), n: 13, stack: [{ v: latest, c: ORANGE }], lines: [{ v: eve.slice(0, 9), c: 'var(--accent-text)', dash: 1 }], now: 8, labels: HL, top: 4.4, peak: { i: 7, v: 3.7, t: watts(3700) }, ...o });
  const courseLegend = () => legend([ORANGE, t('Measured', 'Gemessen')], [ORANGE, t('Expected', 'Erwartet'), '', 'opacity:.4'], ['var(--accent-text)', t('Latest forecast', 'Neuste Prognose'), 'line dashed']);
  const facts = (list) => `<dl class="pairs">${list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const stateText = (k, text) => `<span class="state">${mark(k, 1)}${text}</span>`;

  const dayBox = (evening, n) => box(t('The day', 'Der Tag'),
    (evening ? `<p class="muted">${t('The sun has set.', 'Die Sonne ist untergegangen.')}${said('I’ll be back', 'Ich komme wieder')}</p>` : '')
    + (evening
      ? course({ stack: [{ v: whole, c: ORANGE }], lines: [{ v: eve, c: 'var(--accent-text)', dash: 1 }], now: null, peak: { i: 7, v: 3.9, t: watts(3900) }, w: n ? 340 : 460, h: 130 }) + legend([ORANGE, t('Measured', 'Gemessen')], ['var(--accent-text)', t('Latest forecast', 'Neuste Prognose'), 'line dashed'])
      : course({ w: n ? 340 : 460, h: 130 }) + courseLegend())
    + facts([[t('Estimated this morning', 'Am Morgen geschätzt'), '26.7 kWh'], [t('Tomorrow', 'Morgen'), t('about 29.0 kWh', 'etwa 29.0 kWh')]]),
    '', val(evening ? t('about 26.0 kWh', 'etwa 26.0 kWh') : t('about 24.2 kWh', 'etwa 24.2 kWh')));

  const dataBox = (evening) => box(t('Data', 'Daten'), facts([
    ['Panels', evening ? stateText('ok', t('all 18 report', 'alle 18 melden')) : stateText('notice', t('17 of 18 report', '17 von 18 melden'))],
    [t('Weather forecast', 'Wetterprognose'), stateText('ok', t('MeteoSwiss, 25 min old', 'MeteoSwiss, 25 Min. alt'))],
    [t('Weather station', 'Wetterstation'), stateText('ok', t('reports', 'meldet'))],
  ]));

  /* One question in place of the button: nothing that cannot be undone happens at once. */
  const question = (kind, l) => {
    const name = panelName(l), accept = kind === 'accept';
    return `<div class="ask" role="group"><p><strong>${accept ? t(`Is this shade of ${name} normal?`, `Ist dieser Schatten auf ${name} normal?`) : t(`Learn the shade of ${name} again?`, `Schatten von ${name} neu lernen?`)}</strong><span class="small">${accept
      ? t('Bright Side stores the shade of this moment and then expects less here. “Learn again” deletes everything learned about this panel.', 'Bright Side speichert den Schatten dieses Moments und erwartet hier dann weniger. «Neu lernen» löscht alles, was über dieses Panel gelernt wurde.')
      : t('Everything learned about it until now is deleted. Learning it anew takes sunny days.', 'Alles, was bisher gelernt wurde, wird gelöscht. Neu lernen braucht sonnige Tage.')}</span></p>`
      + acts(add(btn(accept ? t('Cancel', 'Abbrechen') : t('Keep it', 'Behalten')), 'data-cur="no"'), add(btn(accept ? t('It is normal', 'Er ist normal') : t('Delete and learn again', 'Löschen und neu lernen'), accept ? 'main' : 'danger'), `data-cur="${kind}:${l}"`)) + '</div>';
  };
  const askBtn = (kind, l, text, cls = '') => add(btn(text, cls), `data-cur="ask:${kind}:${l}"`);
  const stored = (l) => t(`${panelName(l)}: Stored. This shade is known from now on.`, `${panelName(l)}: Gespeichert. Dieser Schatten ist ab jetzt bekannt.`);

  /* Only in this mockup: a way to the moments that come by themselves. */
  const moments = (list) => box(t('In this mockup: other moments', 'Im Muster: andere Momente'), list.map(([id, a, b]) => `<button class="row" data-open="${id}"><span class="text">${a}<span class="small">${b}</span></span>${more}</button>`).join(''));

  const todayNow = (evening) => (n) => {
    const L = evening ? [] : looks(), good = 18 - L.length;
    const verdict = evening
      ? status('ok', `${t('All 18 panels run well', 'Alle 18 Panels laufen gut')}${said('We are all individuals', 'Wir sind alle Individuen')}`, t('None delivers clearly less than its neighbours today.', 'Keines liefert heute deutlich weniger als seine Nachbarn.'))
      : status('notice', t(`${good} of 18 panels run well`, `${good} von 18 Panels laufen gut`), L.length > 1 ? t(`${L.length} panels need a look.`, `${L.length} Panels brauchen einen Blick.`) : t('One panel needs a look.', 'Ein Panel braucht einen Blick.'));
    const rows = L.map((x) => `<div class="look">${row(mark('notice', 1), `<strong>${x.title}</strong>${x.weak ? said('Just a flesh wound', 'Nur eine Fleischwunde') : ''}`, x.text)}${now.ask === `accept:${x.l}` ? question('accept', x.l)
      : acts(...(x.weak ? [askBtn('accept', x.l, t('Normal shade', 'Normaler Schatten'))] : []), add(btn(t('Show panel', 'Panel zeigen'), L.length === 1 ? 'main' : ''), `data-open="panel-${x.l}"`))}</div>`).join('');
    const needs = (L.length ? box(t('Needs you', 'Braucht dich'), rows) : '') + (now.accepted && !evening ? answer(stored('E4')) : '');
    return verdict + `<div class="wide bs-today"><div class="bs-needs">${needs}</div>${houseCard(evening)}<div class="bs-side">${dayBox(evening, n)}${dataBox(evening)}${evening ? acts(add(btn(t('Back to the afternoon', 'Zurück zum Nachmittag'), 'plain'), 'data-open="today"'))
      : moments([['evening', t('After sunset, all panels well', 'Nach Sonnenuntergang, alle Panels gut'), t('Another invented day', 'Ein anderer erfundener Tag')], ['panel-W7', t('A panel in a known shade', 'Ein Panel in bekanntem Schatten'), t('The pop-up of W7', 'Das Fenster von W7')]])}</div></div>`;
  };

  /* The pop-up of a panel, over the tab it was opened from. */
  const popup = (back) => (n, at) => {
    const l = PANELS[at.split('-')[1]] != null ? at.split('-')[1] : 'W7';
    const v = NOW_W[l], st2 = stateOf(l), k = l[0];
    const best = labelsOf(k).reduce((a, b) => ((NOW_W[b] || 0) > (NOW_W[a] || 0) ? b : a));
    const shade = st2 === 'weak' ? t('not known yet', 'noch nicht bekannt') : st2 === 'known' ? `${t(`known, ${SHADE[l]} % of the sun`, `bekannt, ${SHADE[l]} % der Sonne`)}${said('The dark side', 'Die dunkle Seite')}` : t('none', 'keiner');
    const part = latest.map((x) => x * ((v || 0) / 3.5));
    return `<div class="wide over-page"><div class="dialog" role="dialog" aria-label="${panelName(l)}"><div class="top"><h2>${panelName(l)}</h2>${add(only('close', t('Close', 'Schliessen')), `data-open="${back}"`)}</div>`
      + (v == null ? `<p class="muted">${t('Nothing recorded today yet', 'Heute noch nichts aufgezeichnet')}</p>` : drawing({ label: t('Course of the day of this panel', 'Tagesverlauf dieses Panels'), n: 13, stack: [{ v: part, c: ORANGE }], now: 8, labels: HL, w: 420, h: 100 }) + legend([ORANGE, t('Measured', 'Gemessen')], [ORANGE, t('Expected', 'Erwartet'), '', 'opacity:.4']))
      + facts([[t('Now', 'Jetzt'), v == null ? '–' : `${v} W`], [t('Today', 'Heute'), kwhToday(l) == null ? '–' : `${kwhToday(l).toFixed(2)} kWh`], [t('Best panel of this surface', 'Bestes Panel dieser Fläche'), `${NOW_W[best]} W (${best})`], [t('Shade', 'Schatten'), shade]])
      + (st2 === 'weak' ? `<div class="status sm notice">${mark('notice', 1)}<span>${t('Delivers clearly less than the best panel of its surface, and no known shade explains it.', 'Liefert deutlich weniger als das beste Panel der Fläche, und kein bekannter Schatten erklärt es.')}</span></div>` : '')
      + (l === 'E4' && now.accepted ? answer(t('Stored. This shade is known from now on.', 'Gespeichert. Dieser Schatten ist ab jetzt bekannt.')) : '')
      + (now.forgot[l] ? answer(t('Forgotten. The shade of this panel is learned from the start.', 'Vergessen. Der Schatten dieses Panels wird von vorne gelernt.')) : '')
      + (now.ask === `accept:${l}` ? question('accept', l) : now.ask === `forget:${l}` ? question('forget', l)
        : acts(btn(t('Show history', 'Verlauf zeigen')), ...(v == null ? [] : [askBtn('forget', l, t('Learn again', 'Neu lernen'))]), ...(st2 === 'weak' ? [askBtn('accept', l, t('This is normal shade', 'Das ist normaler Schatten'), 'main')] : [])))
      + '</div></div>';
  };

  const PERIODS = [['today', () => t('Today', 'Heute'), 1], ['yesterday', () => t('Yesterday', 'Gestern'), 0.92], ['week', () => t('7 days', '7 Tage'), 6.3], ['month', () => t('30 days', '30 Tage'), 25]];
  const panelsTab = () => {
    const today = now.period === 'today', factor = PERIODS.find(([id]) => id === now.period)[2];
    const value = (l) => (today ? kwhToday(l) : (PANELS[l] || PANELS.E6 * 0.97) * factor / 1000);
    const digits = Math.max(...Object.keys(PANELS).map((l) => value(l) || 0)) >= 10 ? 1 : 2;
    const total = (list) => S(list.map((l) => value(l) || 0));
    const all = total(Object.keys(PANELS));
    const about = [
      ...({ today: [], yesterday: [t('22 September', '22. September')], week: [t('16–22 September', '16.–22. September')], month: [t('24 August – 22 September', '24. August – 22. September')] })[now.period],
      t(`${all.toFixed(all < 100 ? 1 : 0)} kWh in all`, `zusammen ${all.toFixed(all < 100 ? 1 : 0)} kWh`),
      ...(now.period === 'week' ? [t('7 of 7 days with values', '7 von 7 Tagen mit Werten')] : now.period === 'month' ? [t('30 of 30 days with values', '30 von 30 Tagen mit Werten')] : []),
    ].join(' · ');
    const weak = new Set(today ? looks().map((x) => x.l) : []);
    return `<div class="wide bar2"><div class="choice" role="radiogroup" aria-label="${t('Period', 'Zeitraum')}">${PERIODS.map(([id, label]) => `<button role="radio" data-cur="period:${id}" aria-checked="${now.period === id}">${label()}</button>`).join('')}</div><p role="status">${about}</p></div>`
      + Object.keys(ROOFS).map((k) => {
        const list = labelsOf(k), best = Math.max(...list.map((l) => value(l) || 0));
        return box(ROOFS[k][0], list.map((l) => {
          const v = value(l), share = v == null ? null : Math.round((100 * v) / best);
          return `<button class="panel-row" data-open="bar-${l}" aria-label="${panelName(l)}: ${v == null ? t('No data', 'Keine Daten') : `${v.toFixed(digits)} kWh`}"><span class="label">${l}${weak.has(l) ? mark('notice', 1) : ''}</span><span class="track${v == null ? ' unknown-area' : ''}"><i style="width:${share || 0}%"></i></span><span class="n">${v == null ? '–' : v.toFixed(digits)}</span><span class="n small">${share == null ? '' : `${share} %`}</span>${more}</button>`;
        }).join(''), '', val(`${total(list).toFixed(1)} kWh`));
      }).join('');
  };

  const forecastTab = (n) => {
    const w = n ? 340 : 560;
    const days = Array.from({ length: 30 }, (_, i) => Math.max(3, 23 + 7 * Math.sin(i * 2.3) * Math.cos(i * 0.4) - i * 0.12));
    const before = days.map((v, i) => Math.max(2, v + 2.6 * Math.sin(i * 3.7)));
    const fact = (a, b, c) => `<div><dt>${a}</dt><dd><b>${b}</b><span>${c}</span></dd></div>`;
    return box(t('Today', 'Heute'), `<p class="muted">${t('19.0 kWh so far', 'bisher 19.0 kWh')}</p>${course({ w, peak: null })}${courseLegend()}`, '', val(t('about 24.2 kWh', 'etwa 24.2 kWh')))
      + box(t('Tomorrow', 'Morgen'), `<p class="muted">&nbsp;</p>${course({ stack: [{ v: tomorrow, c: ORANGE }], lines: [], now: -1, w, peak: null }).replace(/<path d="M-[\d.]+ -4V\d+"[^>]*\/><circle[^>]*\/>/, '')}${legend([ORANGE, t('Expected', 'Erwartet'), '', 'opacity:.4'])}`, '', val(t('about 29.0 kWh', 'etwa 29.0 kWh')))
      + box(t('How good was the forecast?', 'Wie gut war die Prognose?'), `<p class="muted">${t('The forecast of the evening before, against what the panels delivered. The last 30 days.', 'Die Prognose vom Vorabend, verglichen mit dem, was die Panels lieferten. Die letzten 30 Tage.')}</p><dl class="facts3">`
        + fact(t('Days counted', 'Gezählte Tage'), t('27 of 30', '27 von 30'), '')
        + fact(t('Off by', 'Daneben um'), '11 %', t('of the energy, on average', 'der Energie, im Mittel'))
        + fact(t('Tendency', 'Tendenz'), '+3 %', t('neither too much nor too little', 'weder zu viel noch zu wenig'))
        + fact(t('Days left out', 'Ausgelassene Tage'), '3', t('1: the plant was throttled<br>2: no forecast, or values missing', '1: Anlage gedrosselt<br>2: keine Prognose, oder Werte fehlen'))
        + `</dl>${drawing({ label: t('Energy per day, measured and expected', 'Energie pro Tag, gemessen und erwartet'), n: 30, side: [{ v: before, c: ORANGE, o: 0.4 }, { v: days, c: ORANGE }], labels: [[1, t('25 Aug', '25. Aug.')], [10, t('3 Sep', '3. Sept.')], [20, t('13 Sep', '13. Sept.')], [28, t('22 Sep', '22. Sept.')]], w: n ? 340 : 1180, h: 140 })}${legend([ORANGE, t('Measured', 'Gemessen')], [ORANGE, t('Expected', 'Erwartet'), '', 'opacity:.4'])}`, 'wide');
  };

  /* One map of the sky per panel: stripes where nothing is learned, a square as large as the shade. */
  const WHERE = { W: () => t('SW', 'SW'), E: () => t('SE', 'SO'), G: () => t('SE', 'SO') };
  const map = (l) => {
    const strong = Math.min(92, (SHADE[l] || 0) * 3), mid = l[0] === 'W' ? 9.5 : 3.5;
    let g = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
      if (r > 5.4 - ((c - 6.5) ** 2) / 8.5) continue;
      const x = c * 22, y = (5 - r) * 18;
      if (now.forgot[l] || (r >= 4 && c > 6) || c === 13) { g += `<path d="M${x} ${y + 5}L${x + 5} ${y}M${x} ${y + 15}L${x + 15} ${y}M${x + 7} ${y + 15}L${x + 17} ${y + 5}" style="stroke:var(--secondary-text-color);stroke-width:1;opacity:.5;fill:none"/>`; continue; }
      const b = strong >= 10 && Math.abs(c - mid) < 3 && r < 3 ? Math.max(0, (strong / 100) * (1 - Math.abs(c - mid) * 0.18 - r * 0.15)) : 0;
      const q = 15 * Math.sqrt(b);
      g += `<rect x="${x}" y="${y}" width="17" height="15" rx="2" style="fill:#44739e;opacity:.2"/>${b >= 0.1 ? `<rect x="${x + (17 - q) / 2}" y="${y + (15 - q) / 2}" width="${q}" height="${q}" rx="1.5" style="fill:#44739e"/>` : ''}`;
    }
    const known = now.forgot[l] ? 0 : 52;
    return box(panelName(l), `<svg class="plot" viewBox="0 0 308 126" role="img" aria-label="${t('Shade on this panel', 'Schatten auf diesem Panel')}">${g}<path d="M0 110H308" style="stroke:var(--divider-color)"/><text x="30" y="124" class="tx">${t('E', 'O')}</text><text x="150" y="124" class="tx">S</text><text x="272" y="124" class="tx">W</text></svg>`
      + (known ? `<p>${t(`${known} of 66 positions learned`, `${known} von 66 Sonnenständen gelernt`)}</p><p>${strong >= 10 ? t(`Most shade: ${strong} %, sun in the ${WHERE[l[0]]()}, 10 to 20° high.`, `Am meisten Schatten: ${strong} %, Sonne im ${WHERE[l[0]]()}, 10 bis 20° hoch.`) : t('No shade found.', 'Kein Schatten gefunden.')}</p>` : `<p>${t('Nothing learned yet', 'Noch nichts gelernt')}</p>`)
      + (now.ask === `accept:${l}` ? question('accept', l) : now.ask === `forget:${l}` ? question('forget', l) : known ? acts(...(l === 'E4' && !now.accepted ? [askBtn('accept', l, t('This is normal shade', 'Das ist normaler Schatten'))] : []), askBtn('forget', l, t('Learn again', 'Neu lernen'))) : '')
      + (l === 'E4' && now.accepted ? answer(t('Stored. This shade is known from now on.', 'Gespeichert. Dieser Schatten ist ab jetzt bekannt.')) : '')
      + (now.forgot[l] ? answer(t('Forgotten. The shade of this panel is learned from the start.', 'Vergessen. Der Schatten dieses Panels wird von vorne gelernt.')) : ''), 'third');
  };
  const keyOf = (b, text) => `<span><svg viewBox="0 0 16 16" aria-hidden="true">${b === null ? '<path d="M0 5L5 0M0 12L12 0M4 16L16 4" style="stroke:var(--secondary-text-color);fill:none"/>' : `<rect width="16" height="16" rx="2" style="fill:#44739e;opacity:.2"/>${b ? `<rect x="${8 - 8 * Math.sqrt(b)}" y="${8 - 8 * Math.sqrt(b)}" width="${16 * Math.sqrt(b)}" height="${16 * Math.sqrt(b)}" rx="1" style="fill:#44739e"/>` : ''}`}</svg>${text}</span>`;
  const shadeTab = () => box('', `<p>${t('From left to right the direction of the sun, upwards its height. The larger the square, the more of the direct sun is blocked there.', 'Von links nach rechts die Richtung der Sonne, nach oben ihre Höhe. Je grösser das Quadrat, desto mehr der direkten Sonne ist dort verdeckt.')}</p><div class="keys">${keyOf(null, t('not learned yet', 'noch nicht gelernt'))}${keyOf(0, t('no shade', 'kein Schatten'))}${keyOf(0.25, t('some', 'etwas'))}${keyOf(0.9, t('most of the sun blocked', 'fast alle Sonne verdeckt'))}</div>`, 'wide')
    + Object.keys(PANELS).map(map).join('')
    + `<div class="wide">${moments([['unlearned', t('Before anything is learned', 'Bevor etwas gelernt ist'), t('The tab in the first days', 'Der Reiter in den ersten Tagen')]])}</div>`;
  const unlearned = () => `<section class="box empty wide">${icon('hass-bright-side')}<p>${t('No shade is learned yet. That takes sunny days: every position of the sun needs two of them. Clouds teach nothing.', 'Noch ist kein Schatten gelernt. Das braucht sonnige Tage: jeder Sonnenstand zwei davon. Aus Wolken lernt Bright Side nichts.')}${said('You know nothing, Jon Snow', 'Du weisst nichts, Jon Schnee')}</p>${add(btn(t('Show the panels', 'Panels zeigen'), 'main'), 'data-open="panels"')}</section>`;

  /* Setup: only the house is arranged here, the rest leads to the settings of Home Assistant. */
  const AREAS = () => [
    ['arrange', 'home', t('Arrange the house', 'Haus anordnen'), t('Arranged by hand', 'Von Hand angeordnet')],
    ['surfaces', 'view-grid', t('Surfaces and sensors', 'Flächen und Sensoren'), t('3 surfaces, 18 panels, 4 facades', '3 Flächen, 18 Panels, 4 Fassaden')],
    ['weather', 'weather-partly-cloudy', t('Weather forecast', 'Wetterprognose'), 'MeteoSwiss'],
    ['station', 'gauge', t('Weather station', 'Wetterstation'), t('chosen', 'gewählt')],
  ];
  const setupNow = () => `<div class="two-thirds col">${box('', AREAS().map(([id, sym, a, b]) => `<button class="row" data-open="${id}">${round(sym)}<span class="text">${a}<span class="small">${b}</span></span>${more}</button>`).join(''))}</div>`
    + `<div class="third col">${box(t('This page', 'Diese Seite'), row('', t('Show in the sidebar', 'In der Seitenleiste zeigen'), t('Cards work without it too.', 'Karten gehen auch ohne sie.'), sw(true))
      + `<p class="small muted">${t('Everybody who is signed in can open this page. Only administrators can change something here.', 'Öffnen können die Seite alle, die angemeldet sind. Ändern können hier nur Administratoren etwas.')}</p>`
      + humour('Plain words only. I don’t want to look on the bright side.', 'Nur klare Worte. Ich möchte nicht auf die helle Seite schauen.')
      + `<p class="answer" role="status"><span></span></p>`)}</div>`;
  const areaHead = (title) => `<div class="wide bar2">${add(btn(t('Setup', 'Einrichten'), 'plain', 'arrow-left'), 'data-open="setup"')}<h2>${title}</h2></div>`;
  const settings = () => acts(btn(t('Open the settings', 'Einstellungen öffnen'), 'main'));
  const areaPage = (id, text, pairs) => () => areaHead(AREAS().find((a) => a[0] === id)[2]) + box('', `<p class="muted">${text()}</p>${facts(pairs())}${settings()}`, 'wide');
  const angles = (a, b) => t(`direction ${a}°, tilt ${b}°`, `Richtung ${a}°, Neigung ${b}°`);
  const surfacesPage = areaPage('surfaces', () => t('The roofs with their panels and the facades. Direction, tilt, size and sensors are set in Home Assistant.', 'Die Dächer mit ihren Panels und die Fassaden. Richtung, Neigung, Grösse und Sensoren stellst du in Home Assistant ein.'),
    () => [[ROOFS.W[0], `8 Panels, ${angles(270, 35)}`], [ROOFS.E[0], `6 Panels, ${angles(90, 35)}`], [ROOFS.G[0], `4 Panels, ${angles(180, 10)}`], [t('East', 'Ost'), angles(90, 90)], [t('South', 'Süd'), angles(180, 90)], [t('West', 'West '), angles(270, 90)], [t('North', 'Nord'), angles(0, 90)]]);
  const weatherPage = areaPage('weather', () => t('Where the forecast of the yield gets its weather from.', 'Woher die Prognose des Ertrags ihr Wetter hat.'), () => [[t('Source', 'Quelle'), 'MeteoSwiss']]);
  const stationPage = areaPage('station', () => t('A station nearby whose sunlight is compared with that of your panels. It only checks, it changes nothing.', 'Eine Station in der Nähe, deren Sonnenlicht mit dem deiner Panels verglichen wird. Sie prüft nur, sie ändert nichts.'), () => [[t('Weather station', 'Wetterstation'), t('chosen', 'gewählt')]]);
  const arrangePage = () => areaHead(t('Arrange the house', 'Haus anordnen')) + box('', `<p class="muted">${t('This is how the house is drawn here and on every card that has no arrangement of its own.', 'So wird das Haus hier gezeichnet, und auf jeder Karte ohne eigene Anordnung.')}</p>${house({ panels: true, bare: true })}<p class="small">${t('Drag a panel to its place. Or tap it, then tap its new place. Tap the name of a surface for its settings, drag it to move the surface.', 'Ziehe ein Panel an seinen Platz. Oder tippe es an und dann den neuen Platz. Tippe den Namen einer Fläche an für ihre Einstellungen, ziehe ihn, um die Fläche zu verschieben.')}</p>${acts(btn(t('Turn the house', 'Haus drehen')), btn(t('Everything back to automatic', 'Alles zurück auf automatisch')))}`, 'wide');

  const current = {
    name: 'Bright Side', icon: 'hass-bright-side', side: 'bright-side', tabs: [
      { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), get count() { return tab === 'evening' ? 0 : looks().length; }, body: todayNow(false) },
      { id: 'panels', sym: 'view-grid', name: 'Panels', body: panelsTab },
      { id: 'forecast', sym: 'chart-line', name: t('Forecast', 'Prognose'), body: forecastTab },
      { id: 'shade', sym: 'box-shadow', name: t('Shade', 'Schatten'), body: shadeTab },
      { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupNow },
      { id: 'evening', of: 'today', body: todayNow(true) },
      { id: 'panel', of: 'today', body: popup('today') },
      { id: 'bar', of: 'panels', body: popup('panels') },
      { id: 'unlearned', of: 'shade', body: unlearned },
      { id: 'arrange', of: 'setup', body: arrangePage },
      { id: 'surfaces', of: 'setup', body: surfacesPage },
      { id: 'weather', of: 'setup', body: weatherPage },
      { id: 'station', of: 'setup', body: stationPage },
    ],
    on: {
      click(e) {
        const el = e.target.closest('[data-cur]');
        if (!el) return;
        const [k, a, b] = el.dataset.cur.split(':');
        if (k === 'period') now.period = a;
        else if (k === 'ask') now.ask = `${a}:${b}`;
        else {
          if (k === 'accept') now.accepted = true;
          if (k === 'forget') now.forgot[a] = true;
          now.ask = null;
        }
        return true;
      },
    },
  };

  /* ===== proposal ===== */
  const proposal = {
    date: '2027-01-01',
    title: t('Bright Side as the energy centre', 'Bright Side als Energiezentrale'),
    changes: [
      t('New tabs: Today, Solar, Energy, Weather, Setup. Shade and forecast move under Solar.', 'Neue Reiter: Heute, Solar, Energie, Wetter, Einrichten. Schatten und Prognose ziehen unter Solar.'),
      t('“Needs you” only holds what you can do something about. A panel shows up when it delivers clearly too little for several days and shade is not the reason.', '«Braucht dich» zeigt nur, was man tun kann. Ein Panel erscheint, wenn es mehrere Tage deutlich zu wenig liefert und kein Schatten der Grund ist.'),
      t('Panels in the shade count as healthy. Best and weakest panels are only under Solar.', 'Panels im Schatten gelten als gesund. Beste und schwächste Panels stehen nur unter Solar.'),
      t('Today shows the house by roofs, the flow right now and six tiles, each also a card.', 'Heute zeigt das Haus nach Flächen, den Fluss jetzt und sechs Kacheln, jede auch als Karte.'),
      t('Forecast: today and tomorrow look the same and have the same scale. Pale bars are the forecast of the evening before, dashed is the latest one.', 'Prognose: Heute und Morgen sehen gleich aus und haben denselben Massstab. Helle Balken sind die Voraussage vom Vorabend, gestrichelt ist die neuste.'),
      t('Panels in Wh as long as the best one is below 1 kWh, then in kWh.', 'Panels in Wh, solange das beste unter 1 kWh liegt, danach in kWh.'),
      t('Solar and Energy: day, week, month and year, with paging. Every chart follows. Only the forecast goes one day ahead, to tomorrow. The year compares with last year.', 'Solar und Energie: Tag, Woche, Monat und Jahr, mit Blättern. Alle Diagramme gehen mit. Nur die Prognose geht einen Tag voraus, bis morgen. Das Jahr vergleicht mit dem Vorjahr.'),
      t('Under Solar: Yield (panels and the day), Shade (over the year), Forecast (today, tomorrow, and how right it was over the last 30 days).', 'Unter Solar: Ertrag (Panels und der Tag), Schatten (übers Jahr), Prognose (heute, morgen und wie gut sie in den letzten 30 Tagen traf).'),
      t('Touch a bar to read its value.', 'Ein Tipp auf einen Balken zeigt seinen Wert.'),
      t('History is fetched when you set up. For old weather forecasts the page asks first, as the rounded location is sent out. Learning shade from past hours has to be tried first.', 'Die Vergangenheit wird beim Einrichten geholt. Für alte Wettervoraussagen fragt die Seite zuerst, weil der gerundete Standort hinausgeht. Schatten aus vergangenen Stunden zu lernen, muss zuerst erprobt werden.'),
      t('Consumption, battery, prices and money. The battery is first only shown, then suggested for, then controlled, with only one controller at a time.', 'Verbrauch, Batterie, Preise und Geld. Die Batterie wird erst nur gezeigt, dann wird vorgeschlagen, dann gesteuert, und nur eine Steuerung ist aktiv.'),
      t('Weather: four facades and hours of sun. The shading thresholds for summer and winter are on a page of their own, in W/m².', 'Wetter: vier Fassaden und Sonnenstunden. Die Schwellen zum Beschatten für Sommer und Winter stehen auf einer eigenen Seite, in W/m².'),
      t('Setup by areas, changed on the page, as an overview or step by step. The check against a station takes W/m², not lux.', 'Einrichten nach Bereichen, direkt auf der Seite, als Übersicht oder Schritt für Schritt. Die Kontrolle mit einer Station braucht W/m², nicht Lux.'),
      t('Fourteen expressions, more than the three to seven the rules allow. One switch removes them all.', 'Vierzehn Sprüche, mehr als die drei bis sieben, die die Regeln erlauben. Ein Schalter nimmt alle weg.'),
    ],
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
  };

  // true: draw again. Nothing: core goes on as usual (data-open, switches, radios).
  proposal.on = {
    click(e) {
      const b = e.target.closest('button');
      // a new tab starts with today
      if (b?.dataset.tab || b?.classList.contains('tile2')) { st.period = 0; st.off = 0; }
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
  };

extension('bright-side', { ...current, proposal });
}
