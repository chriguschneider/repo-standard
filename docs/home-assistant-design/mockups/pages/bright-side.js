// Bright Side
{
const DAY = [2, 8, 18, 31, 48, 63, 76, 88, 92, 84, 70, 52, 34, 17, 6];
const sunChart = (until, line = true) => `<div class="chart">${DAY.map((v, i) => `<i class="${i > until ? 'expected' : ''}" style="height:${i > until ? v : Math.max(2, v - [0, 2, -4, 6, 3, -3, 8, 2, 5][i % 9])}%"></i>`).join('')}${line ? `<svg viewBox="0 0 150 100" preserveAspectRatio="none"><polyline points="${DAY.map((v, i) => `${i * 10 + 5},${100 - v}`).join(' ')}" fill="none" stroke="var(--accent-text)" stroke-width="2" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/></svg>` : ''}${until < 14 && until > 0 ? `<span class="nowline" style="left:${((until + 1) / 15) * 100}%"></span>` : ''}</div><div class="axis"><span>06:00</span><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div>`;
const current = {
  name: 'Bright Side', icon: 'hass-bright-side', side: 'bright-side', tabs: [
    { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 1, body: () => status('notice', t('18 of 19 panels run well', '18 von 19 Panels laufen gut'), t('One panel needs a look', 'Ein Panel braucht einen Blick'))
      + box(t('Needs you', 'Braucht dich'), row(mark('notice', 1), t('South roof 3.4 delivers too little', 'Süddach 3.4 liefert zu wenig'), t('94 W, the best panel beside it 217 W', '94 W, das beste Panel daneben 217 W')) + acts(btn(t('Show panel', 'Panel zeigen'), 'main'), btn(t('This shade is normal', 'Schatten ist normal'))))
      + box(t('Yield today', 'Ertrag heute'), `<div class="row"><span class="text"><span class="number">14.1</span> kWh<span class="small">${t('delivered', 'geliefert')}</span></span><span style="text-align:right"><strong>${t('about', 'etwa')} 9.6 kWh</strong><span class="small">${t('still to come', 'kommen noch')}</span></span></div>${bar(59, 41, 'var(--warm)')}`)
      + box(t('Panels now', 'Panels jetzt'), roof())
      + box(t('The day', 'Tagesverlauf'), sunChart(8) + legend(['var(--warm)', t('measured', 'gemessen')], ['var(--warm)', t('expected', 'erwartet'), '', EXPECTED], ['var(--accent-text)', t('forecast this morning', 'Prognose am Morgen'), 'line dashed'])) },
    { id: 'panels', sym: 'view-grid', name: 'Panels', body: () => `<div class="wide">${choice([t('Today', 'Heute'), t('Yesterday', 'Gestern'), t('7 days', '7 Tage'), t('30 days', '30 Tage')])}</div>` + [[t('South roof', 'Süddach'), [98, 96, 94, 43, 91]], [t('West roof', 'Westdach'), [88, 84, 90, 86, 79]]].map(([n, v], k) => box(n, v.map((x, i) => row('', `${n} ${k + 3}.${i + 1}`, '', `<span style="width:38%">${bar(x, 0, 'var(--warm)')}</span>${val((x / 100).toFixed(2) + ' kWh')}${x < 50 ? mark('notice', 1) : ''}`)).join(''))).join('') },
    { id: 'forecast', sym: 'chart-line', name: t('Forecast', 'Prognose'), body: () => box(t('Today', 'Heute'), sunChart(8), '', val(t('about', 'etwa') + ' 23.7 kWh')) + box(t('Tomorrow', 'Morgen'), sunChart(-1, false), '', val(t('about', 'etwa') + ' 20.4 kWh'))
      + box(t('How good was the forecast?', 'Wie gut war die Prognose?'), row('', t('Yesterday', 'Gestern'), t('expected 21.0, delivered 19.8 kWh', 'erwartet 21.0, geliefert 19.8 kWh'), val('94 %')) + row('', t('Last 7 days', 'Letzte 7 Tage'), '', val('91 %')) + row('', t('Last 30 days', 'Letzte 30 Tage'), '', val('88 %')), 'wide') },
    { id: 'shade', sym: 'box-shadow', name: t('Shade', 'Schatten'), body: () => `<div class="empty wide">${icon('hass-bright-side')}<h2>${t('No shade learned yet', 'Noch kein Schatten gelernt')}</h2><p>${t('That takes about five sunny days.', 'Das braucht etwa fünf sonnige Tage.')}</p>${btn(t('Show panels', 'Panels zeigen'), 'main')}</div>` },
    { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: () => setup([['view-grid', t('Arrange panels', 'Panels anordnen'), t('19 panels on 3 surfaces', '19 Panels auf 3 Flächen')], ['weather-partly-cloudy', t('Forecast', 'Prognose'), t('Weather and position', 'Wetter und Standort')], ['box-shadow', t('Shade', 'Schatten'), t('Learns by itself', 'Lernt selbst')]]) },
  ],
};

/* ----- proposal ----- */
  const st = { cell: 'W7', span: 'day', mode: 'suggest', summer: 220, winter: 380 };
  const ORANGE = 'var(--warm)', BLUE = 'var(--bs-battery)', GREY = 'var(--bs-grid)', TEXT = 'var(--primary-text-color)';

  /* ----- small helpers ----- */
  const joke1 = (en, de) => quip(en, de).replace('· ', ''); // on a line of its own, without the dot
  const add = (html, attr) => html.replace(/^<(\w+)/, `<$1 ${attr}`);
  const open = (id, html) => add(html, `data-open="${id}"`);
  const wrap = (...a) => row(...a).replace('class="row"', 'class="row wrap"');
  const words = (key, list) => `<div class="choice" role="radiogroup">${list.map(([id, label]) => `<button role="radio" data-bs="${key}:${id}" aria-checked="${st[key] === id}">${label}</button>`).join('')}</div>`;
  const views = (cur, list) => `<div class="choice" role="radiogroup">${list.map(([id, label]) => `<button role="radio" data-open="${id}" aria-checked="${cur === id}">${label}</button>`).join('')}</div>`;
  const spans = (list) => words('span', list);
  const day = () => spans([['day', t('Day', 'Tag')], ['30', t('30 days', '30 Tage')], ['year', t('Year', 'Jahr')]]);
  const pager = () => `<span class="pager">${only('chevron-left', t('Day back', 'Tag zurück'))}<strong>${t('Thu, 23 September', 'Do, 23. September')}</strong>${only('chevron-right', t('Day forward', 'Tag vor'))}</span>`;
  const pct = (v) => Math.round(v);
  const S = (a) => a.reduce((x, y) => x + y, 0);
  const num = (n) => `<span class="number">${n}</span>`;
  const figures = (...x) => `<div class="three">${x.map(([n, sub]) => `<div>${num(n)}<p class="small">${sub}</p></div>`).join('')}</div>`;
  const chf = (v) => t(`CHF ${v}`, `${v} Fr.`);

  /* groups side by side in `side`, one on the other in `stack` */
  function chart({ label, n, side = [], stack = [], lines = [], limit, now, labels, h = 150, w = 560, top, peak, pad = 0.18 }) {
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

  /* ----- the sun, 07 to 19 h, kW. Now is 15:20 (index 8). ----- */
  const HL = [[1, '08'], [3, '10'], [5, '12'], [7, '14'], [9, '16'], [11, '18']];
  const DL = [[0, '00'], [6, '06'], [12, '12'], [18, '18']];
  const eve = [0.1, 0.5, 1.1, 1.8, 2.6, 3.3, 3.8, 4.0, 3.7, 2.9, 1.9, 0.9, 0.1];
  const got = [0.1, 0.4, 0.9, 1.6, 2.3, 3.0, 3.5, 3.7, 3.5]; // 19.0 kWh
  const latest = [...got, 2.6, 1.7, 0.8, 0.1]; // 24.2 kWh
  const tomorrow = [0.1, 0.5, 1.2, 2.0, 2.9, 3.6, 4.1, 4.3, 4.0, 3.1, 2.1, 1.0, 0.1]; // 29.0 kWh
  const sunToday = (o = {}) => chart({ label: t('Sun today: measured and forecast', 'Sonne heute: gemessen und vorausgesagt'), n: 13, side: [{ v: eve, c: ORANGE, o: 0.35 }, { v: got, c: ORANGE }], lines: [{ v: latest, c: 'var(--accent-text)', dash: 1 }], now: 8, labels: HL, top: 4.4, ...o });
  const sunLegend = () => legend([ORANGE, t('measured', 'gemessen')], [ORANGE, t('forecast yesterday', 'gestern vorausgesagt'), '', 'opacity:.35'], ['var(--accent-text)', t('latest forecast', 'neuste Voraussage'), 'line dashed']);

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
  const socNext = Array(15).fill(null).concat([64, 82, 97, 100, 91, 82, 74, 67, 61]);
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

  function house({ panels = false, shade = false } = {}) {
    const cell = (x, y, l) => {
      const wh = PANELS[l], sh = SHADE[l] || 0, dead = !wh, sel = l === st.cell;
      const txt = shade ? (sh ? `${sh} %` : '–') : dead ? '0' : (wh / 1000).toFixed(2);
      const fill = shade ? `color-mix(in srgb, #0d2233 ${Math.min(90, sh * 2.8)}%, #6f9cc4)` : dead ? 'var(--notice-soft)' : '#44739e';
      const col = dead && !shade ? 'var(--primary-text-color)' : '#fff';
      return `<g class="go" data-bs="cell:${l}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${panelName(l)}"><rect x="${x}" y="${y}" width="56" height="56" rx="8" style="fill:${fill};${sel ? 'stroke:var(--primary-text-color);stroke-width:3' : dead && !shade ? 'stroke:var(--notice);stroke-width:2.5' : ''}"/><text x="${x + 28}" y="${y + 20}" text-anchor="middle" class="pl" style="fill:${col}">${l}</text><text x="${x + 28}" y="${y + 39}" text-anchor="middle" class="pv" style="fill:${col}">${txt}</text>${shade || dead ? '' : `<rect x="${x + 7}" y="${y + 46}" width="42" height="4" rx="2" style="fill:#fff;opacity:.3"/><rect x="${x + 7}" y="${y + 46}" width="${42 * Math.min(1, wh / 1500)}" height="4" rx="2" style="fill:${ORANGE}"/>`}</g>`;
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
      g += `<circle cx="104" cy="452" r="34" style="fill:var(--soft-strong);stroke:var(--secondary-text-color);stroke-width:1.5;stroke-dasharray:3 3"/><text x="104" y="456" text-anchor="middle" class="tx">${t('Tree', 'Baum')}</text>`;
    }
    g += `<path d="M524 220V534a12 12 0 0 1 -12 12H34" style="fill:none;stroke:${ORANGE};stroke-width:3;stroke-linecap:round"/><circle cx="170" cy="546" r="15" style="fill:var(--sun);stroke:var(--primary-background-color);stroke-width:4"/><text x="192" y="536" class="tx b">15:20</text><text x="34" y="530" class="tx">19:20</text><text x="524" y="208" text-anchor="middle" class="tx">07:10</text>`;
    g += [['N', 226, 28], [t('E', 'O'), 432, 220], ['W', 20, 220], ['S', 160, 414]].map(([x, px, py]) => `<text x="${px}" y="${py}" text-anchor="middle" class="tx b">${x}</text>`).join('');
    return `<svg class="plot house" viewBox="0 0 550 568" role="group" aria-label="${t('Your house from above', 'Dein Haus von oben')}">${g}</svg>`;
  }

  const tile = (id, sym, title, big, sub, pic, q = '') => `<button class="box third tile2" data-open="${id}"><span class="top"><span class="tt">${s(sym)}<strong>${title}</strong></span>${s('chevron-right')}</span><span class="number sm">${big}</span><span class="small">${sub}</span><span class="qline">${q}</span>${pic}</button>`;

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
    + box(t('The day', 'Der Tag'), sunToday({ h: 110, w: n ? 360 : 560 }) + sunLegend(), '', val(t('about 24.2 kWh', 'etwa 24.2 kWh')))
    + `</div>`
    + tile('energy', 'home-lightning-bolt', t('Consumption', 'Verbrauch'), `${USED} <small>kWh</small>`, t(`${MORE} more than on a usual Thursday`, `${MORE} mehr als an einem üblichen Donnerstag`), usage(mini))
    + tile('energy', 'chart-pie', t('Where power comes from', 'Woher der Strom kommt'), `${OWN} % <small>${t('home-made', 'selbst gemacht')}</small>`, t(`from the grid: ${NET} kWh until midnight`, `vom Netz: ${NET} kWh bis Mitternacht`), supply({ ...mini, labels: null }))
    + tile('energy', 'battery-70', t('Battery', 'Batterie'), '64 %', t('reserve 15 %, discharges from 18:00', 'Reserve 15 %, entlädt ab 18 Uhr'), battery(mini), joke1("I'm not dead yet", 'Ich bin noch nicht tot'))
    + tile('energy', 'swap-horizontal', t('Store or sell', 'Speichern oder verkaufen'), t('Store', 'Speichern'), t('selling pays from 22 cts', 'verkaufen lohnt sich ab 22 Rappen'), priceChart(mini))
    + tile('weather', 'white-balance-sunny', t('Facades', 'Fassaden'), advice.since ? t('Shade the west', 'West beschatten') : t('Leave open', 'Offen lassen'), advice.since ? t(`above ${st.summer} W/m² since ${advice.since}`, `seit ${advice.since} über ${st.summer} W/m²`) : t(`threshold ${st.summer} W/m²`, `Schwelle ${st.summer} W/m²`), chart({ label: t('Sun on the west facade', 'Sonne auf der Westfassade'), n: 13, side: [{ v: FACADES()[1].v, c: ORANGE, o: 0.9 }], limit: { v: st.summer, t: '' }, now: 8, top: 450, ...mini }), advice.since ? joke1('The Eye is upon you', 'Das Auge sieht dich') : '')
    + tile('energy', 'cash', t('Money', 'Geld'), t('CHF 118 <small>in September</small>', '118 <small>Franken im September</small>'), t('paid off in autumn 2041', 'abbezahlt im Herbst 2041'), chart({ label: t('Money by month', 'Geld pro Monat'), n: 12, side: [{ v: money, c: ORANGE }], lines: [{ v: moneyLast, c: TEXT, dash: 1 }], ...mini }), joke1('In the long run we are all dead', 'Langfristig sind wir alle tot'));
  };

  /* ----- Solar: panels, shade, forecast ----- */
  const head = (cur) => `<div class="wide bar2">${views(cur === 'forecast' ? 'forecast' : 'solar', [['solar', 'Panels'], ['forecast', t('Forecast', 'Prognose')]])}`;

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

  function panelBox(l) {
    const sh = SHADE[l] || 0, wh = PANELS[l], when = WHEN[l];
    const state = (k, a, b = '') => `<div class="status sm ${k}">${mark(k, 1)}<div><strong class="n">${a}</strong>${b}</div></div>`;
    const head2 = !wh ? state('notice', t('Nothing for 4 days', 'Liefert seit 4 Tagen nichts'), t('Check plug and optimiser', 'Stecker und Optimierer prüfen'))
      : sh > 10 ? state('ok', t('Healthy, just in the shade', 'Gesund, steht nur im Schatten'), t(`about ${when[0]} to ${when[1]}`, `etwa ${when[0]} bis ${when[1]}`))
        : state('ok', t('Running well', 'Läuft gut'));
    const q = !wh ? quip('Just a flesh wound', 'Nur eine Fleischwunde') : sh > 10 ? quip('The dark side', 'Die dunkle Seite') : '';
    return box(panelName(l) + q, head2
      + row('', t('Today', 'Heute'), '', val(`${(wh / 1000).toFixed(2)} kWh`))
      + row('', t('Best panel on this roof', 'Bestes Panel der Fläche'), '', val(`${(ROOFS[l[0]][1] / 1000).toFixed(2)} kWh`))
      + row('', t('Shade over the year', 'Schatten übers Jahr'), '', val(`${sh} %`))
      + `<h3 class="mt">${t('Where the shade comes from', 'Wo der Schatten steht')}</h3>${sky(l)}<p class="small">${t('Dark: no direct sun gets through here. Learned from 16 months of history.', 'Dunkel: Hier kommt keine direkte Sonne an. Gelernt aus 16 Monaten Vergangenheit.')}</p>`
      + acts(btn(t('That is the tree', 'Das ist der Baum'))));
  }

  const panelView = (shade) => (n) => {
    const cur = shade ? 'shade' : 'solar';
    return `${head(cur)}${spans([['day', t('Today', 'Heute')], ['yesterday', t('Yesterday', 'Gestern')], ['7', t('7 days', '7 Tage')], ['30', t('30 days', '30 Tage')]])}<span class="grow"></span>${views(cur, [['solar', t('Yield', 'Ertrag')], ['shade', t('Shade', 'Schatten')]])}</div>`
      + box(shade ? t('How much sun is missing', 'Wie viel Sonne fehlt') : t('Every panel, in kWh', 'Jedes Panel, in kWh'), house({ panels: true, shade }), 'two-thirds', val(shade ? t(`${SHADE_AVG} % on average`, `im Schnitt ${SHADE_AVG} %`) : '19.0 kWh'))
      + `<div class="third col">${panelBox(st.cell)}</div>`;
  };

  const forecast = (n) => {
    const d30 = Array.from({ length: 30 }, (_, i) => Math.max(3, 23 + 7 * Math.sin(i * 2.3) * Math.cos(i * 0.4) - i * 0.12));
    const f30 = d30.map((v, i) => Math.max(2, v + 2.6 * Math.sin(i * 3.7)));
    const year = [7, 12, 18, 24, 27, 29, 28, 25, 21, 14, 8, 5];
    return `${head('forecast')}${day()}<span class="grow"></span>${pager()}</div>`
      + box(t('Today', 'Heute'), sunToday({ w: n ? 360 : 560 }) + sunLegend(), '', val(t('about 24.2 kWh', 'etwa 24.2 kWh')))
      + box(t('Tomorrow', 'Morgen'), chart({ label: t('Forecast for tomorrow', 'Prognose für morgen'), n: 13, side: [{ v: tomorrow, c: ORANGE, o: 0.35 }], labels: HL, top: 4.4, w: n ? 360 : 560, peak: { i: 7, v: 4.3, t: '4.3 kW' } }) + legend([ORANGE, t('expected', 'erwartet'), '', 'opacity:.35']), '', val(t('about 29.0 kWh', 'etwa 29.0 kWh')))
      + box(t('30 days', '30 Tage'), chart({ label: t('Last 30 days: measured and forecast', 'Letzte 30 Tage: gemessen und vorausgesagt'), n: 30, side: [{ v: f30, c: ORANGE, o: 0.35 }, { v: d30, c: ORANGE }], labels: [[1, t('25 Aug', '25. Aug.')], [10, t('3 Sep', '3. Sept.')], [20, t('13 Sep', '13. Sept.')], [28, t('yesterday', 'gestern')]], w: n ? 360 : 760, h: 160 }) + legend([ORANGE, t('measured', 'gemessen')], [ORANGE, t('forecast the evening before', 'am Vorabend vorausgesagt'), '', 'opacity:.35']), 'two-thirds')
      + box(t('Was the forecast right?', 'Traf die Prognose?') + quip('Nobody expects the fog', 'Niemand erwartet den Nebel'), `${num('±11 %')}<p class="small">${t('per day, over 30 days', 'pro Tag, über 30 Tage')}</p>`
        + row('', t('Close', 'Gut getroffen'), '', val(t('23 days', '23 Tage')))
        + row('', t('More than 25 % off', 'Mehr als 25 % daneben'), t('mostly morning fog', 'meistens Nebel am Morgen'), val(t('4 days', '4 Tage')))
        + row('', t('Not counted', 'Nicht gezählt'), t('values were missing', 'Werte fehlten'), val(t('3 days', '3 Tage'))), 'third')
      + box(t('Months', 'Monate'), chart({ label: t('Yield per day by month, this year and last year', 'Ertrag pro Tag je Monat, dieses und letztes Jahr'), n: 12, side: [{ v: year, c: ORANGE, o: 0.35 }, { v: [6.4, 11.1, 19.3, 22.8, 28.4, 27.9, 29.6, 24.1, 21.7], c: ORANGE }], labels: monthLabels(n), w: n ? 360 : 1180, h: 140 }) + legend([ORANGE, t('this year, kWh per day', 'dieses Jahr, kWh pro Tag')], [ORANGE, t('last year', 'letztes Jahr'), '', 'opacity:.35']), 'wide');
  };

  /* ----- Energy ----- */
  const energy = (n) => `<div class="wide bar2">${day()}<span class="grow"></span>${pager()}</div>`
    + box(t('Where the power comes from', 'Woher der Strom kommt'), supply({ w: n ? 360 : 760, h: 180 }) + supplyLegend(), 'two-thirds', val(t(`${OWN} % home-made`, `${OWN} % selbst gemacht`)))
    + box(t('Consumption', 'Verbrauch'), `${num(`${USED} kWh`)}<p class="small">${t(`so far, ${MORE} more than on a usual Thursday`, `bis jetzt, ${MORE} mehr als an einem üblichen Donnerstag`)}</p>${usage({ labels: DL, w: 360, h: 120 })}${legend([TEXT, t('measured', 'gemessen'), '', 'opacity:.55'], [TEXT, t('usual Thursday', 'üblicher Donnerstag'), 'line dashed'])}<p class="small mt">${t('Shape from the weekday, height from the last 7 days.', 'Form vom Wochentag, Höhe von den letzten 7 Tagen.')}</p>`, 'third')
    + box(t('Battery', 'Batterie') + quip("I'm not dead yet", 'Ich bin noch nicht tot'), `<div class="two"><div>${num('64 %')}<p class="small">${t('full at 17:20, lasts until 06:00 tomorrow', 'voll um 17:20, reicht bis morgen 06:00')}</p></div><div class="right"><span class="small">${t('What Bright Side may do', 'Was Bright Side darf')}</span>${words('mode', [['show', t('Show', 'Zeigen')], ['suggest', t('Suggest', 'Vorschlagen')], ['control', t('Control', 'Steuern')]])}</div></div>
      ${battery({ labels: DL, w: n ? 360 : 760, h: 130, limit: { v: 15, t: t('Reserve 15 %', 'Reserve 15 %') } })}
      ${wrap(s('swap-horizontal'), `<strong>${t('Suggestion: store now, use it tonight.', 'Vorschlag: jetzt speichern, am Abend brauchen.')}</strong>`, t('Selling brings 7 cts. Tonight the same kWh saves 31.', 'Verkaufen bringt 7 Rappen, am Abend spart die gleiche kWh 31.'))}
      <div class="row wrap"><span class="text">${t('Reserve for a power cut', 'Reserve für Stromausfall')}</span><span class="rng"><input type="range" min="0" max="60" value="15" style="--filled:25%" aria-label="${t('Reserve for a power cut', 'Reserve für Stromausfall')}"></span><span class="value">15 %</span></div>`, 'two-thirds')
    + box(t('Prices', 'Preise'), `${num(t('7 cts', '7 Rp.'))}<p class="small">${t('is what a kWh earns now. Buying one costs 31.', 'bekommst du jetzt pro kWh, kaufen kostet 31')}</p>${priceChart({ limit: { v: 22, t: t('sell from 22', 'verkaufen ab 22') }, labels: DL, w: 360, h: 120 })}`, 'third')
    + box(t('Money', 'Geld') + quip('In the long run we are all dead', 'Langfristig sind wir alle tot'), figures([chf('118'), t('earned and saved in September', 'im September verdient und gespart')], [chf(t('1,300', '1300')), t('in a usual year', 'in einem üblichen Jahr')], ['2041', t('the system is paid off', 'ist die Anlage abbezahlt')])
      + chart({ label: t('Money by month, this year and last year', 'Geld pro Monat, dieses und letztes Jahr'), n: 12, side: [{ v: moneyLast, c: ORANGE, o: 0.35 }, { v: money, c: ORANGE }], labels: monthLabels(n), w: n ? 360 : 1180, h: 120 }) + legend([ORANGE, t('this year', 'dieses Jahr')], [ORANGE, t('last year', 'letztes Jahr'), '', 'opacity:.35']), 'wide');

  /* ----- Weather ----- */
  const FACADES = () => [
    { id: 'E', name: t('East', 'Ost'), v: [210, 340, 330, 260, 130, 30, 0, 0, 0, 0, 0, 0, 0], from: '07:10', peak: t('340 at 08:00', '340 um 8 Uhr') },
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
    const slider = (key, sym, name, sub) => `<div class="row wrap">${s(sym)}<span class="text">${name}<span class="small">${sub}</span></span><span class="rng"><input type="range" data-limit="${key}" min="100" max="600" step="10" value="${st[key]}" style="--filled:${(st[key] - 100) / 5}%" aria-label="${t('Threshold', 'Schwelle')} ${key === 'summer' ? t('summer', 'Sommer') : t('winter', 'Winter')}"></span>${val(`${st[key]} W/m²`)}</div>`;
    const shaded = F.filter((f) => Math.max(...f.v) > lim).map((f) => f.name).join(', ') || t('nowhere', 'nirgends');
    return status(advice.kind, plain ? advice.title : advice.joke || advice.title, advice.text)
    + F.map((f) => {
      const now = f.v[8], on = now > lim, later = f.v.slice(9).some((v) => v > lim);
      // a line for an expression under every name, so that the numbers stay level
      return box(f.name, `<p class="small qline">${f.id === 'N' ? joke1('The North remembers', 'Der Norden vergisst nicht') : ''}</p><span class="number sm">${now} <small>W/m²</small></span><p class="small">${t('Sun from', 'Sonne ab')}: ${f.from}<br>${t('Strongest', 'Stärkste')}: ${f.peak}</p>${chart({ label: `${t('Sun on this facade', 'Sonne auf der Fassade')}: ${f.name}`, n: 13, side: [{ v: f.v, c: ORANGE }], limit: { v: lim, t: '' }, now: 8, labels: [[1, '08'], [5, '12'], [9, '16']], top: 450, w: 260, h: 90 })}`, 'quarter', `<span class="tag ${on ? 'on' : ''}">${on ? t('shade', 'beschatten') : later ? t('later', 'später') : t('leave open', 'offen lassen')}</span>`);
    }).join('')
    + box(t('When to shade', 'Ab wann beschatten'), `<p class="small">${t('In winter more sun may come in, it heats for free.', 'Im Winter darf mehr Sonne herein, sie heizt gratis mit.')}</p>`
      + slider('summer', 'white-balance-sunny', `${t('Summer', 'Sommer')} <span class="tag on">${t('applies now', 'gilt jetzt')}</span>`, t('April to September', 'April bis September'))
      + slider('winter', 'snowflake', t('Winter', 'Winter'), t('October to March', 'Oktober bis März'))
      + `<p class="small mt">${t(`At ${lim} W/m², today's shading would be:`, `Mit ${lim} W/m² würde heute beschattet:`)} <strong>${shaded}</strong></p>`)
    + box(t('Hours of sun', 'Sonnenstunden'), figures(['6.4 h', t('today so far', 'heute bis jetzt')], ['8.3 h', t('expected today', 'heute erwartet')], ['5.6 h', t('average, 30 days', 'im Schnitt, 30 Tage')])
      + chart({ label: t('Hours of sun in the last 30 days', 'Sonnenstunden der letzten 30 Tage'), n: 30, side: [{ v: Array.from({ length: 30 }, (_, i) => Math.max(0, 6 + 4.5 * Math.sin(i * 2.3) * Math.cos(i * 0.4))), c: 'var(--sun)' }], labels: [[2, t('25 Aug', '25. Aug.')], [15, t('8 Sep', '8. Sept.')], [27, t('yesterday', 'gestern')]], h: 110 }));
  };

  /* ----- Setup and onboarding ----- */
  const setupView = () => {
    const areas = [['solar-power', t('Roofs and panels', 'Dächer und Panels'), t('3 roofs, 18 panels', '3 Flächen, 18 Panels')], ['home', t('Arrange the house', 'Haus anordnen'), t('by hand, with garage', 'von Hand, mit Garage')], ['white-balance-sunny', t('Facades', 'Fassaden'), t('4 sides, thresholds 220 and 380 W/m²', '4 Seiten, Schwelle 220 und 380 W/m²')], ['weather-partly-cloudy', t('Weather', 'Wetter'), t('MeteoSwiss, default', 'MeteoSchweiz, Standard')], ['gauge', t('Check against a station', 'Kontrolle mit einer Station'), t('yesterday 3 % apart, all good', 'gestern 3 % Abweichung, alles gut')], ['home-lightning-bolt', t('Consumption and grid', 'Verbrauch und Netz'), t('4 sensors', '4 Sensoren')], ['battery-70', t('Battery', 'Batterie'), t('may only suggest', 'darf nur vorschlagen')], ['cash', t('Prices', 'Preise'), t('sensor for the feed-in price', 'Sensor für die Vergütung')], ['history', t('History', 'Vergangenheit'), t('fetched from 2 May 2026', 'geholt ab 2. Mai 2026')]];
    return `<div class="two-thirds col">${box('', areas.map(([i, a, b]) => `<button class="row">${`<span class="round">${s(i)}</span>`}<span class="text">${a}<span class="small">${b}</span></span>${s('chevron-right')}</button>`).join(''))}</div>`
      + `<div class="third col">${box(t('This page', 'Diese Seite'), row('', t('Show in the sidebar', 'In der Seitenleiste zeigen'), t('Cards work without it too.', 'Karten gehen auch ohne.'), sw(true))
        + `<button class="row" data-open="start"><span class="text">${t('Set up step by step', 'Schritt für Schritt einrichten')}<span class="small">${t('from the start, nothing is lost', 'von vorne, nichts geht verloren')}</span></span>${s('chevron-right')}</button>`
        + humour("Plain words only. I don't want to look on the bright side.", 'Nur klare Worte. Ich möchte nicht auf die helle Seite schauen.')
        + answer(plain ? LAST_JOKE.true : t('Saved', 'Gespeichert')))}</div>`;
  };

  const onboarding = () => {
    const steps = [t('Roofs', 'Dächer'), 'Panels', t('House', 'Haus'), t('Facades', 'Fassaden'), t('Weather', 'Wetter'), t('Energy', 'Energie'), t('History', 'Vergangenheit')];
    const roof = t('West roof', 'Westdach');
    return `<div class="wide steps">${steps.map((x, i) => `<span class="${i < 1 ? 'done' : i === 1 ? 'on' : ''}"><i>${i < 1 ? s('check') : i + 1}</i>${x}</span>`).join('')}</div>`
      + box(t(`Which sensors belong to “${roof}”?`, `Welche Sensoren gehören zu «${roof}»?`), `<p class="small">${t('These look like panels. Take away what does not fit.', 'Diese sehen nach Panels aus. Nimm weg, was nicht passt.')}</p>`
        + [262, 270, 266, 259, 148].map((w, i) => row(`<span class="round">${s('solar-power')}</span>`, `Panel W${i + 1}`, t(`delivering ${w} W`, `liefert gerade ${w} W`), sw(true).replace(/aria-label="[^"]*"/, `aria-label="Panel W${i + 1}"`))).join('')
        + `<p class="small">${t('and 3 more', 'und 3 weitere')}</p>`
        + acts(btn(t('Use 8 panels', '8 Panels übernehmen'), 'main'), open('setup', btn(t('Continue later', 'Später weiter')))), '', `<span class="small">${t('Step 2 of 7', 'Schritt 2 von 7')}</span>`)
      + box(t('Your house so far', 'So sieht dein Haus bis jetzt aus') + quip("It's only a model", 'Es ist nur ein Modell'), `<svg class="plot" viewBox="0 0 400 330" role="img" aria-label="${roof}, 8 Panels"><rect x="120" y="14" width="160" height="272" rx="10" class="ar"/><text x="200" y="34" text-anchor="middle" class="an">${roof}</text>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 142 + (i % 2) * 60, y = 44 + Math.floor(i / 2) * 60; return `<rect x="${x}" y="${y}" width="56" height="56" rx="8" style="fill:#44739e"/><text x="${x + 28}" y="${y + 33}" text-anchor="middle" class="pv" style="fill:#fff">W${i + 1}</text>`; }).join('')}<text x="200" y="312" text-anchor="middle" class="tx">${t('The tree comes in step 3', 'Der Baum kommt in Schritt 3')}</text></svg>`);
  };

  const proposal = {
    date: '2027-01-01',
    title: t('Bright Side as the energy centre', 'Bright Side als Energiezentrale'),
    changes: [
      t('New tabs: Today, Solar, Energy, Weather, Setup. Shade and forecast move under Solar.', 'Neue Reiter: Heute, Solar, Energie, Wetter, Einrichten. Schatten und Prognose ziehen unter Solar.'),
      t('“Needs you” only holds what you can do something about. Shaded panels count as healthy.', '«Braucht dich» zeigt nur, was man tun kann. Panels im Schatten gelten als gesund.'),
      t('Today shows the house by roofs, the flow right now and six tiles, each also a card.', 'Heute zeigt das Haus nach Flächen, den Fluss jetzt und sechs Kacheln, jede auch als Karte.'),
      t('Forecast: today and tomorrow at the same scale, with what was forecast the evening before.', 'Prognose: Heute und Morgen gleich gross, mit der Voraussage vom Vorabend.'),
      t('History is fetched when you set up. You can page by day, 30 days or year.', 'Die Vergangenheit wird beim Einrichten geholt. Blättern nach Tag, 30 Tagen oder Jahr.'),
      t('Consumption, battery, prices and money. The battery is shown first, then suggested, then controlled.', 'Verbrauch, Batterie, Preise und Geld. Die Batterie wird erst gezeigt, dann vorgeschlagen, dann gesteuert.'),
      t('Weather: four facades, shading thresholds for summer and winter, hours of sun.', 'Wetter: vier Fassaden, Schwellen zum Beschatten für Sommer und Winter, Sonnenstunden.'),
      t('Setup by areas, with onboarding in seven steps.', 'Einrichten nach Bereichen, mit Onboarding in sieben Schritten.'),
      t('More expressions than the three to seven the rules allow. One switch removes them all.', 'Mehr Sprüche als die drei bis sieben, die die Regeln erlauben. Ein Schalter nimmt alle weg.'),
    ],
    tabs: [
      { id: 'today', sym: 'calendar-today', name: t('Today', 'Heute'), count: 2, body: today },
      { id: 'solar', sym: 'solar-power', name: 'Solar', body: panelView(false) },
      { id: 'energy', sym: 'home-lightning-bolt', name: t('Energy', 'Energie'), body: energy },
      { id: 'weather', sym: 'white-balance-sunny', name: t('Weather', 'Wetter'), body: weather },
      { id: 'setup', sym: 'cog', name: t('Setup', 'Einrichten'), body: setupView },
      { id: 'shade', of: 'solar', name: t('Shade', 'Schatten'), body: panelView(true) },
      { id: 'forecast', of: 'solar', name: t('Forecast', 'Prognose'), body: forecast },
      { id: 'start', of: 'setup', name: t('Step by step', 'Schritt für Schritt'), body: onboarding },
    ],
  };

  // true: draw again. Nothing: core goes on as usual (data-open, switches, radios).
  proposal.on = {
    click(e) {
      const el = e.target.closest('[data-bs]');
      if (!el) return;
      const [k, v] = el.dataset.bs.split(':');
      if (k === 'show') { st.cell = v; return; } // data-open on the same button changes the tab
      if (k === 'go') tab = v;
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
