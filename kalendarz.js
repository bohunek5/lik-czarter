'use strict';
// Planowanie rejsu. Wyświetla na żywo terminy i cennik zarządzane przez armatora (LIK_FLEET).
(() => {
  const get = name => document.getElementById('plan-' + name);
  const model = get('model'), boat = get('boat'), crew = get('crew');
  const months = get('months'), season = get('season'), year = get('year');
  const request = document.getElementById('request');
  const fields = request.elements;
  const fleet = window.LIK_FLEET;
  const hasBooked = !!fleet?.hasAnyBooked;
  const hasRates = !!fleet?.hasAnyRates;
  const pln = new Intl.NumberFormat('pl-PL');

  get('presets')?.remove();
  get('cost')?.remove();

  // Dynamiczna ramka szacowanego kosztu (pokazywana wyłącznie gdy armator ustawił cennik)
  let estimateBox = get('estimate');
  if (!estimateBox) {
    estimateBox = document.createElement('div');
    estimateBox.id = 'plan-estimate';
    estimateBox.className = 'plan-estimate';
    estimateBox.hidden = true;
    const infoNode = get('info');
    if (infoNode?.parentNode) infoNode.parentNode.insertBefore(estimateBox, infoNode);
  }

  function renderLegend() {
    const legend = get('legend');
    if (!legend) return;
    if (!hasBooked) {
      legend.innerHTML = '<span><i class="pl-sel"></i>Twój termin</span>';
      return;
    }
    if (boat.value) {
      legend.innerHTML =
        '<span><i class="pl-free"></i>Wolny</span>' +
        '<span><i class="pl-busy"></i>Zajęty</span>' +
        '<span><i class="pl-turn"></i>Dzień rotacji</span>' +
        '<span><i class="pl-sel"></i>Twój termin</span>';
    } else {
      legend.innerHTML =
        '<span><i class="pl-free"></i>Dużo wolnych</span>' +
        '<span><i class="pl-low"></i>Ostatnie wolne</span>' +
        '<span><i class="pl-busy"></i>Brak wolnych</span>' +
        '<span><i class="pl-sel"></i>Twój termin</span>';
    }
  }

  if (get('saturday')) {
    get('saturday').textContent = (hasBooked || hasRates)
      ? 'Terminy i cennik aktualizowane bezpośrednio przez armatora.'
      : 'O cenę i dostępność zapytaj telefonicznie lub SMS-em.';
  }

  const offers = [...fields.boat.querySelectorAll('option[data-model]')];
  const offersById = new Map(offers.map(option => [option.value, option]));
  const slug = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  const single = matchMedia('(max-width: 700px)');
  const query = new URLSearchParams(location.search);
  const offer = offersById.get(query.get('oferta'));
  const modelArg = slug(query.get('model') || '');
  for (const o of fields.boat.querySelectorAll('option[data-catalog]')) {
    if (offer || o.value !== modelArg) o.remove();
  }
  const models = [...fields.boat.querySelectorAll('option[data-max]:not([data-model])')];
  const monthOf = date => date.slice(0, 7) + '-01';
  const first = monthOf(today);
  const last = '9999-12-01';
  const monthName = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const dayName = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'full', timeZone: 'UTC' });
  const nights = new Intl.PluralRules('pl-PL');
  const capital = text => text[0].toLocaleUpperCase('pl') + text.slice(1);
  const daysIn = date => new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7), 0)).getUTCDate();
  const weekday = date => (asDate(date).getUTCDay() + 6) % 7;
  const isoMonth = (y, m) => y + '-' + String(m).padStart(2, '0') + '-01';
  const inRange = date => date < first ? first : date > last ? last : date;
  function moveMonth(date, n) {
    const d = asDate(monthOf(date));
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.getUTCFullYear() > 9999 ? last : inRange(iso(d));
  }
  function defaultMonth() {
    const y = +today.slice(0, 4), m = +today.slice(5, 7);
    return m >= 10 ? isoMonth(y + 1, 5) : m < 4 ? isoMonth(y, 5) : first;
  }
  function duration(a, b) {
    const n = Math.round((asDate(b) - asDate(a)) / 86400000);
    return n + ' ' + ({ one: 'doba', few: 'doby', many: 'dób' })[nights.select(n)];
  }

  let from = valid(query.get('od')) ? query.get('od') : '';
  let to = from && valid(query.get('do')) && query.get('do') > from ? query.get('do') : '';
  let month = from ? monthOf(from) : defaultMonth();
  let pickingEnd = !!from && !to;
  let focusDate = from || (month === first ? today : month);
  let hover = '', changingStart = false;
  let rangeConflict = '';

  models.forEach(option => model.add(option.cloneNode(true)));
  [...fields.crew.options].slice(1).forEach(option => crew.add(option.cloneNode(true)));
  crew.value = query.get('osoby') || query.get('crew') || '';
  if (crew.selectedIndex < 0) crew.selectedIndex = 0;
  model.value = offer?.dataset.model || models.find(o => o.value === modelArg)?.value || '';

  function listBoats(id) {
    const matching = offers.filter(o => !model.value || o.dataset.model === model.value);
    boat.disabled = !matching.length;
    boat.replaceChildren(new Option(matching.length ? 'Dowolny jacht' : 'Do ustalenia', ''));
    for (const o of matching) {
      const d = o.dataset;
      const proper = fleet?.OFFERS?.[o.value]?.proper;
      const title = model.value ? 'Nr ' + o.value + (proper ? ' · ' + proper : '') + ' · ' + d.year + ' · ' + d.max + ' os.' : o.text;
      boat.add(new Option(title, o.value));
    }
    boat.value = id || (matching.length === 1 ? matching[0].value : '');
  }
  listBoats(offer?.value);

  function filteredOfferIds() {
    if (!fleet) return [];
    return Object.values(fleet.OFFERS)
      .filter(o => (!model.value || o.model === model.value) && (!crew.value || o.crew >= Number(crew.value)))
      .map(o => o.id);
  }

  function sync() {
    const data = new URLSearchParams();
    for (const [k, v] of Object.entries({ od: from, do: to, osoby: crew.value, oferta: boat.value, model: model.value })) {
      if (v) data.set(k, v);
    }
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.search = data.toString();
      if (url.href !== location.href) history.replaceState(history.state, '', url);
    }
    const links = document.querySelectorAll('a.brand, a[data-section], a[data-boat-link], a[data-ij][href], #jump-fleet a');
    for (const a of links) {
      if (a.origin !== location.origin) continue;
      a.setAttribute('data-ij', '');
      const linkData = new URLSearchParams(data);
      if (a.pathname.endsWith('/interjacht.html')) {
        linkData.delete('oferta');
        if (boat.disabled) linkData.delete('model');
        else if (model.value) linkData.set('model', model.selectedOptions[0].text.split(' · ')[0]);
      }
      a.search = linkData.toString();
    }
  }

  function renderMatchingBoats() {
    const grid = get('avail-grid');
    const title = get('avail-title');
    const countEl = get('avail-count');
    if (!grid || !fleet) return;

    const allList = Object.values(fleet.OFFERS).filter(o => {
      if (model.value && o.model !== model.value) return false;
      if (crew.value && o.crew < Number(crew.value)) return false;
      return true;
    });

    const hasRange = !!(from && to);
    const enriched = allList.map(o => {
      const avail = hasRange && hasBooked ? fleet.rangeAvailable(o.id, from, to) : null;
      const est = hasRange && hasRates ? fleet.estimateCharter(o.id, from, to) : null;
      const bounds = hasRates ? fleet.rateBounds(o.id) : null;
      return { o, avail, est, bounds };
    });

    if (hasRange && hasBooked) {
      enriched.sort((a, b) => Number(b.avail) - Number(a.avail));
    }

    const trip = new URLSearchParams();
    if (from) trip.set('od', from);
    if (to) trip.set('do', to);
    if (crew.value) trip.set('osoby', crew.value);
    const suffix = trip.size ? '?' + trip.toString() : '';

    if (hasRange && hasBooked) {
      const freeCnt = enriched.filter(x => x.avail).length;
      title.innerHTML = 'Dostępność <em>w wybranym terminie</em>';
      countEl.textContent = `Wolne jachty (${format(from)} – ${format(to)}): ${freeCnt} z ${enriched.length}`;
    } else {
      title.innerHTML = 'Jachty <em>do wyboru</em>';
      countEl.textContent = hasRates
        ? `Liczba ofert: ${enriched.length}. Wybierz termin, żeby zobaczyć wycenę.`
        : `Liczba ofert: ${enriched.length}. O cenę i dostępność zapytaj telefonicznie lub SMS-em.`;
    }

    grid.replaceChildren();
    if (!enriched.length) {
      const p = document.createElement('p');
      p.className = 'plan-avail-empty';
      p.textContent = 'Nie ma jachtów pasujących do tych filtrów. Zmień model lub liczbę osób.';
      grid.append(p);
      return;
    }

    enriched.forEach(({ o, avail, est, bounds }) => {
      const card = document.createElement('article');
      card.className = 'pa-card' + (boat.value === o.id ? ' is-picked' : '') + (avail === false ? ' is-busy' : '');
      const pillHtml = avail === true
        ? '<span class="pa-pill">Wolny w tym terminie</span>'
        : avail === false
          ? '<span class="pa-pill pa-pill-busy">Zajęty w tym terminie</span>'
          : '';
      const priceHtml = est
        ? `<div class="pa-price"><strong>${pln.format(est.total)} zł</strong><small>${est.nights} dób · śr. ${pln.format(est.avgRate)} zł/doba</small></div>`
        : bounds
          ? `<div class="pa-price"><strong>od ${pln.format(bounds.min)} zł/doba</strong><small>${bounds.min === bounds.max ? 'stawka sezonowa' : 'do ' + pln.format(bounds.max) + ' zł/doba'}</small></div>`
          : '';
      card.innerHTML = `
        <a class="pa-media" href="../oferty-jachtow/${o.id}.html${suffix}">
          <img src="../oferty-jachtow/${o.id}.jpg" alt="${o.name}, oferta ${o.id}" loading="lazy" width="320" height="210">
          ${pillHtml}
        </a>
        <div class="pa-body">
          <div class="pa-top"><h3>${o.name}${o.proper ? ` <span class="ij-boat-name">${o.proper}</span>` : ''}</h3><span>Nr ${o.id} · ${o.year}</span></div>
          <p class="pa-specs">${o.crew} os. · koje ${o.berths} · ${o.length} · ${o.hp}</p>
          <div class="pa-foot">
            ${priceHtml}
            <div class="pa-btns">
              <button type="button" class="pa-select">${boat.value === o.id ? 'Wybrany ✓' : 'Wybierz jacht'}</button>
              <a href="../oferty-jachtow/${o.id}.html${suffix}">Oferta →</a>
            </div>
          </div>
        </div>`;

      card.querySelector('.pa-select').onclick = () => {
        model.value = o.model;
        listBoats(o.id);
        rangeConflict = '';
        navigate(month);
        refresh();
        document.querySelector('.plan-sheet')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      grid.append(card);
    });
  }

  function summarize() {
    const option = offersById.get(boat.value);
    const d = option?.dataset;
    const max = d?.max || model.selectedOptions[0].dataset.max;
    const tooMany = max && +crew.value > +max;
    const bookedConflict = !!(boat.value && from && to && hasBooked && !fleet.rangeAvailable(boat.value, from, to));
    const warn = tooMany
      ? 'Na tym jachcie jest miejsce dla ' + max + ' osób. Zmień liczbę osób lub wybierz większy jacht.'
      : bookedConflict
        ? 'Ten jacht jest zajęty w wybranym terminie. Wybierz wolne daty lub inny jacht z listy poniżej.'
        : rangeConflict;
    get('warning').textContent = warn;
    crew.setAttribute('aria-invalid', String(!!tooMany));

    // Szacowany koszt czarteru dla wybranego jachtu i dat
    const est = boat.value && from && to && hasRates && !bookedConflict
      ? fleet.estimateCharter(boat.value, from, to)
      : null;
    if (est) {
      estimateBox.hidden = false;
      estimateBox.innerHTML =
        `<div><span>Stawka dobowa</span><strong>${est.minRate === est.maxRate ? pln.format(est.minRate) + ' zł/doba' : pln.format(est.minRate) + '–' + pln.format(est.maxRate) + ' zł/doba'}</strong></div>` +
        `<div class="pe-total"><span>Czarter (${duration(from, to)})</span><strong>${pln.format(est.total)} zł</strong></div>`;
    } else {
      estimateBox.hidden = true;
      estimateBox.textContent = '';
    }

    get('info').hidden = !option;
    get('fleet').hidden = !!option;
    get('fleet').href = boat.disabled ? '../jachty-zaglowe/' : '../interjacht.html';
    if (option) {
      const link = get('details');
      link.href = '../oferty-jachtow/' + option.value + '.html';
      const img = link.querySelector('img');
      const path = '../oferty-jachtow/' + option.value + '.jpg';
      if (img.getAttribute('src') !== path) img.src = path;
      const offerObj = fleet?.OFFERS?.[option.value];
      link.querySelector('strong').textContent = (offerObj ? offerObj.name + (offerObj.proper ? ' · ' + offerObj.proper : '') : model.selectedOptions[0].text) + ' · ' + option.value;
      get('specs').textContent = [d.length, d.max + ' os.', 'koje ' + d.berths].join(' · ');
      get('port').textContent = d.port;
      get('hours').textContent = 'Odbiór ' + d.start + ' · Zwrot ' + d.end;
    }
    get('total').textContent = to
      ? [format(from), '–', format(to), '·', duration(from, to)].join(' ')
      : from ? 'Odbiór ' + format(from) : 'Termin do ustalenia';
    renderLegend();
    sync();
    renderMatchingBoats();
  }

  model.onchange = () => { rangeConflict = ''; listBoats(); navigate(month); refresh(); };
  boat.onchange = () => {
    rangeConflict = '';
    const choice = offersById.get(boat.value);
    if (choice && model.value !== choice.dataset.model) {
      model.value = choice.dataset.model;
      listBoats(choice.value);
    }
    navigate(month);
    refresh();
  };
  crew.onchange = () => { rangeConflict = ''; navigate(month); refresh(); };

  for (const [i, name] of ['Maj', 'Cze', 'Lip', 'Sie', 'Wrz'].entries()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.dataset.month = i + 5;
    b.onclick = () => navigate(isoMonth(year.value, i + 5));
    season.append(b);
  }
  for (let i = +today.slice(0, 4); i <= +today.slice(0, 4) + 5; i++) year.add(new Option(i, i));
  function toolbar() {
    const y = +month.slice(0, 4);
    if (![...year.options].some(o => +o.value === y)) {
      year.add(new Option(y, y), [...year.options].find(o => +o.value > y) || null);
    }
    year.value = String(y);
    get('prev').disabled = month <= first;
    get('next').disabled = month >= last;
    for (const b of season.children) {
      const target = isoMonth(y, b.dataset.month);
      b.disabled = target < first;
      b.setAttribute('aria-label', capital(monthName.format(asDate(target))));
      b.setAttribute('aria-pressed', String(month === target));
    }
  }
  get('prev').onclick = () => navigate(moveMonth(month, -1));
  get('next').onclick = () => navigate(moveMonth(month, 1));
  year.onchange = () => navigate(inRange(year.value + month.slice(4)));

  function drawMonth(start) {
    const block = document.createElement('div');
    block.className = 'plan-month';
    const title = document.createElement('h2');
    title.textContent = capital(monthName.format(asDate(start)));
    title.id = 'plan-' + start;
    const grid = document.createElement('div');
    grid.className = 'plan-days';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-labelledby', title.id);
    for (const name of ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd']) {
      const tag = document.createElement('span');
      tag.textContent = name;
      tag.setAttribute('aria-hidden', 'true');
      grid.append(tag);
    }
    const matchingIds = !boat.value && hasBooked ? filteredOfferIds() : [];
    const count = daysIn(start);
    for (let i = 0; i < count; i++) {
      const date = shift(start, i);
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.day = date;
      b.tabIndex = -1;
      const isValidDay = valid(date);
      let disabled = !isValidDay;
      let statusLabel = '';

      if (isValidDay && hasBooked && boat.value) {
        const st = fleet.dayStatus(boat.value, date);
        if (st !== 'unknown') {
          b.classList.add('st-' + st);
          if (st === 'busy') {
            disabled = true;
            statusLabel = ', zajęty';
          } else if (st === 'turn-out') {
            statusLabel = ', dzień rotacji (odbiór po południu wolny)';
          } else if (st === 'turn-in') {
            statusLabel = ', dzień rotacji (zwrot rano wolny)';
          } else {
            statusLabel = ', wolny';
          }
        }
      } else if (isValidDay && hasBooked && !boat.value && matchingIds.length) {
        const sum = fleet.fleetDaySummary(date, matchingIds);
        if (sum) {
          const cls = sum.free === 0 ? 'fl-busy' : sum.free <= Math.min(3, Math.ceil(sum.total / 3)) ? 'fl-low' : 'fl-free';
          b.classList.add(cls);
          statusLabel = `, wolnych jachtów: ${sum.free} z ${sum.total}`;
          const cap = document.createElement('em');
          cap.className = 'day-cap';
          cap.textContent = sum.free + '/' + sum.total;
          b.append(document.createTextNode(String(i + 1)), cap);
        }
      }

      b.disabled = disabled;
      if (!i) b.style.gridColumnStart = weekday(date) + 1;
      if (weekday(date) === 5) b.classList.add('sat');
      if (date === today) b.setAttribute('aria-current', 'date');
      if (!b.childNodes.length) b.textContent = String(i + 1);
      b.setAttribute('aria-label', dayName.format(asDate(date)) + statusLabel);
      grid.append(b);
    }
    block.append(title, grid);
    months.append(block);
  }

  const buttonFor = date => months.querySelector('[data-day="' + date + '"]');
  function mark() {
    const preview = pickingEnd && hover > from && !to ? hover : '';
    const until = to || preview;
    for (const b of months.querySelectorAll('button')) {
      const day = b.dataset.day;
      const start = day === from, end = day === until;
      const inside = !!from && day > from && day < until;
      b.classList.toggle('start', start);
      b.classList.toggle('end', end);
      b.classList.toggle('between', inside);
      b.classList.toggle('preview', !!preview && (inside || end));
      b.setAttribute('aria-pressed', String(start || day === to || (inside && !!to)));
    }
    months.classList.toggle('range', !!until);
  }
  function refresh() {
    for (const [id, value, active] of [['from', from, !pickingEnd], ['to', to, pickingEnd]]) {
      get(id).querySelector('strong').textContent = value ? format(value) : 'Wybierz datę';
      get(id).setAttribute('aria-pressed', String(active && (!to || pickingEnd || changingStart)));
    }
    get('clear').disabled = !from;
    get('hint').textContent = (pickingEnd ? 'Wybierz dzień zwrotu po ' + format(from) + '.'
      : to && !changingStart ? 'Czas czarteru · ' + duration(from, to) : 'Wybierz dzień odbioru jachtu.');
    get('week').hidden = !pickingEnd || !valid(shift(from, 7));
    if (get('saturday')) get('saturday').hidden = !get('week').hidden;
    mark();
    summarize();
  }
  function navigate(target, focus = '') {
    month = target;
    hover = '';
    toolbar();
    months.replaceChildren();
    drawMonth(month);
    if (!single.matches && month < last) drawMonth(moveMonth(month, 1));
    get('visible').textContent = [...months.querySelectorAll('h2')].map(h => h.textContent).join(', ');
    const b = buttonFor(focus || focusDate) || months.querySelector('button:not(:disabled)');
    if (b) {
      focusDate = b.dataset.day;
      b.tabIndex = 0;
    }
    mark();
    if (focus && b) b.focus({ preventScroll: true });
  }
  function reveal(date, focus) {
    if (!buttonFor(date)) navigate(monthOf(date), focus ? date : '');
    if (focus) buttonFor(date)?.focus();
  }
  function select(date) {
    if (!valid(date)) return;
    rangeConflict = '';
    if (pickingEnd && date > from) {
      if (boat.value && hasBooked && !fleet.rangeAvailable(boat.value, from, date)) {
        rangeConflict = 'Ten przedział zahacza o zajęte dni wybranego jachtu. Wybierz krótszy lub inny termin.';
        to = '';
        pickingEnd = true;
        refresh();
        return;
      }
      to = date;
      pickingEnd = false;
    } else {
      if (boat.value && hasBooked) {
        const st = fleet.dayStatus(boat.value, date);
        if (st === 'busy' || st === 'turn-in') {
          rangeConflict = 'W tym dniu jacht wypływa w kolejny rejs. Wybierz inny dzień odbioru.';
          refresh();
          return;
        }
      }
      from = date;
      to = '';
      pickingEnd = true;
    }
    changingStart = false;
    hover = '';
    focusDate = date;
    refresh();
  }
  get('clear').onclick = () => {
    from = to = hover = rangeConflict = '';
    changingStart = pickingEnd = false;
    refresh();
    get('from').focus({ preventScroll: true });
  };
  get('from').onclick = () => {
    pickingEnd = false;
    changingStart = true;
    refresh();
    if (from) reveal(from, true);
    else buttonFor(focusDate)?.focus();
  };
  get('to').onclick = () => {
    pickingEnd = !!from;
    changingStart = false;
    refresh();
    if (from) reveal(to || from, true);
    else buttonFor(focusDate)?.focus();
  };
  get('week').onclick = () => {
    if (!from) return;
    const end = shift(from, 7);
    if (!valid(end)) return;
    select(end);
    reveal(end, true);
  };
  months.onclick = e => {
    const btn = e.target.closest('button[data-day]');
    if (btn && !btn.disabled) select(btn.dataset.day);
  };
  months.onpointerover = e => {
    if (e.pointerType === 'touch' || !pickingEnd) return;
    const btn = e.target.closest('button[data-day]');
    hover = btn ? btn.dataset.day : '';
    mark();
  };
  months.onpointerleave = () => { if (hover) { hover = ''; mark(); } };
  months.onfocusin = e => {
    const btn = e.target.closest('button[data-day]');
    if (!btn) return;
    months.querySelector('button[tabindex="0"]')?.setAttribute('tabindex', '-1');
    btn.tabIndex = 0;
    focusDate = btn.dataset.day;
  };
  months.onkeydown = e => {
    const btn = e.target.closest('button[data-day]');
    const day = btn?.dataset.day;
    if (!day || e.altKey || e.ctrlKey || e.metaKey) return;
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday(day), End: 6 - weekday(day) };
    let date;
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      const target = moveMonth(day, (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1));
      date = shift(target, Math.min(+day.slice(-2), daysIn(target)) - 1);
    } else if (Object.hasOwn(steps, e.key)) date = shift(day, steps[e.key]);
    else return;
    e.preventDefault();
    if (valid(date)) reveal(date, true);
  };
  single.addEventListener('change', () => navigate(monthOf(focusDate)));

  function prefill() {
    fields.boat.value = boat.value ? 'oferta-' + boat.value : model.value;
    if (boat.value && !fields.boat.value) fields.boat.value = boat.value;
    fields.crew.value = crew.value;
    fields.from.value = from;
    fields.to.value = to;
    fields.to.min = shift(from || today, 1);
  }
  document.querySelectorAll('[data-ask]').forEach(btn => btn.addEventListener('click', prefill));
  function triggerPlanInquiry(channel) {
    if (!from || !to) {
      pickingEnd = !!from;
      refresh();
      get(from ? 'to' : 'from').focus();
      return;
    }
    if (get('warning').textContent) { crew.focus(); return; }
    document.getElementById('copied').textContent = '';
    document.getElementById('ask').showModal();
    prefill();
    request.dataset.channel = channel;
    request.requestSubmit();
  }
  get('sms').onclick = () => triggerPlanInquiry('sms');
  if (get('mail')) get('mail').onclick = () => triggerPlanInquiry('mail');
  request.addEventListener('submit', () => {
    const matches = offers.filter(o => o.dataset.model === fields.boat.value);
    if (matches.length === 1) fields.boat.value = matches[0].value;
  }, true);
  request.addEventListener('submit', () => {
    if (document.getElementById('draft').hidden) return;
    const selected = offersById.get(fields.boat.value.replace(/^oferta-/, ''));
    model.value = selected?.dataset.model || fields.boat.value;
    crew.value = fields.crew.value;
    listBoats(selected?.value);
    from = fields.from.value;
    to = fields.to.value;
    pickingEnd = false;
    changingStart = false;
    if (from) navigate(monthOf(from));
    refresh();
  });

  navigate(month);
  refresh();
})();
