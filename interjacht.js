(() => {
  const form = document.getElementById('offer-search');
  if (!form) return;
  const cards = [...document.querySelectorAll('.ij-card')];
  const empty = document.getElementById('ij-empty');
  const count = document.querySelector('.ij-count strong');
  const query = new URLSearchParams(location.search);
  const fields = ['q', 'model', 'crew'];
  const gear = [...document.querySelectorAll('[data-gear]')];
  const fleet = window.LIK_FLEET;
  const normalize = value => value.toLocaleLowerCase('pl').replace(/[,]/g, '.').replace(/\s/g, '');
  const fmtShort = d => d.slice(8, 10) + '.' + d.slice(5, 7);
  const monthFmt = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const cap = s => s[0].toLocaleUpperCase('pl') + s.slice(1);

  for (const key of fields) {
    const field = form.elements[key];
    if (!field) continue;
    field.value = query.get(key) || (key === 'crew' ? query.get('osoby') : '') || '';
    if (field.selectedIndex === -1) field.selectedIndex = 0;
  }
  for (const btn of gear) {
    btn.setAttribute('aria-pressed', String(query.getAll('sprzet').includes(btn.dataset.gear)));
    btn.onclick = () => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
      apply(true);
    };
  }

  const qFrom = query.get('od') || '';
  const qTo = query.get('do') || '';
  const hasRange = valid(qFrom) && valid(qTo) && qTo > qFrom;

  function syncCrewLink(link) {
    const url = new URL(link.href);
    const crew = form.elements.crew.value;
    if (link.classList.contains('ij-cal-shortcut')) {
      if (hasRange) {
        url.searchParams.set('od', qFrom);
        url.searchParams.set('do', qTo);
      }
      const model = form.elements.model.value;
      if (model) url.searchParams.set('model', model);
      else url.searchParams.delete('model');
    }
    if (crew) url.searchParams.set('osoby', crew);
    else url.searchParams.delete('osoby');
    if (url.href !== link.href) link.href = url.href;
  }

  function apply(save) {
    const filters = Object.fromEntries(new FormData(form));
    const tags = gear.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.gear);
    const reset=form.querySelector('button[type="reset"]');
    if(reset)reset.hidden=!(filters.model||filters.crew||filters.q||tags.length);
    let visible = 0;
    for (const card of cards) {
      const row = card.dataset;
      const match = (!filters.model || filters.model === row.name)
        && Number(row.guests) >= Number(filters.crew || 0)
        && tags.every(tag => row.tags.split('|').includes(tag))
        && normalize(row.name + ' ' + (row.proper || '') + ' ' + row.id).includes(normalize(filters.q || ''));
      card.hidden = !match;
      if (match) visible++;
    }
    if (empty) empty.hidden = visible !== 0;
    if (count) count.textContent = visible === cards.length ? visible : visible + ' z ' + cards.length;
    const url = new URL(location.href);
    for (const key of fields) {
      if (filters[key]) url.searchParams.set(key, filters[key]);
      else url.searchParams.delete(key);
    }
    if (filters.crew) url.searchParams.set('osoby', filters.crew);
    else url.searchParams.delete('osoby');
    url.searchParams.delete('sprzet');
    tags.forEach(tag => url.searchParams.append('sprzet', tag));
    if (save && location.protocol !== 'file:') {
      url.hash = '';
      history.replaceState(null, '', url);
    }
    for (const card of cards) {
      const mainLink = card.querySelector(':scope > a');
      if (mainLink) mainLink.search = url.search;
    }
    document.querySelectorAll('.ij-cal-panel a, .ij-cal-shortcut').forEach(syncCrewLink);
    document.querySelector('main.fc')?.dispatchEvent(new Event('tripchange'));
  }

  form.addEventListener('input', () => apply(true));
  form.addEventListener('change', () => apply(true));
  form.addEventListener('submit', event => {
    event.preventDefault();
    apply(true);
    document.getElementById('oferty')?.scrollIntoView({ behavior: 'smooth' });
  });
  form.addEventListener('reset', () => {
    gear.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
    requestAnimationFrame(() => apply(true));
  });
  const resetAll = document.getElementById('reset-all');
  if (resetAll) resetAll.onclick = () => { form.reset(); form.elements.q?.focus(); };
  apply(false);

  // Indywidualny kalendarz i ceny "od" każdej łódki na karcie katalogu (bez mieszania rezerwacji).
  if (!fleet) return;
  const pln = new Intl.NumberFormat('pl-PL');

  // Wstaw stawkę "od XXX zł/doba" po prawej stronie nagłówka każdej karty na podstawie indywidualnego cennika łódki
  cards.forEach(card => {
    const id = card.dataset.id;
    const bounds = fleet.rateBounds(id);
    if (!bounds) return;
    const nameRow = card.querySelector('.ij-name');
    if (!nameRow || nameRow.querySelector('.ij-price-from')) return;
    const yearEl = nameRow.querySelector(':scope > span');
    const rightWrap = document.createElement('div');
    rightWrap.className = 'ij-name-right';
    const priceEl = document.createElement('strong');
    priceEl.className = 'ij-price-from';
    priceEl.innerHTML = `od ${pln.format(bounds.min)} zł<small>/doba</small>`;
    if (yearEl) {
      yearEl.replaceWith(rightWrap);
      rightWrap.append(priceEl, yearEl);
    } else {
      rightWrap.append(priceEl);
      nameRow.append(rightWrap);
    }
  });

  function buildCardCalendar(card) {
    const id = card.dataset.id;
    const offer = fleet.OFFERS[id];
    if (!offer) return null;
    const hasBoatBooked = !!(fleet.hasAnyBooked || (offer.booked && offer.booked.length));
    const hasBoatRates = !!(offer.rates && offer.rates.length);

    const panel = document.createElement('div');
    panel.className = 'ij-cal-panel';
    const boatTitle = offer.proper ? `${offer.name} · ${offer.proper}` : offer.name;
    panel.setAttribute('aria-label', 'Indywidualny kalendarz: ' + boatTitle + ' nr ' + id);

    let pickFrom = valid(qFrom) ? qFrom : '';
    let pickTo = hasRange ? qTo : '';
    let warnMsg = '';
    const currentMonth = +today.slice(5, 7);
    let year = pickFrom ? +pickFrom.slice(0, 4) : +today.slice(0, 4) + (currentMonth >= 10 ? 1 : 0);
    let month = pickFrom ? +pickFrom.slice(5, 7) : currentMonth >= 10 || currentMonth < 4 ? 5 : currentMonth;

    function openSmsWithDates() {
      const dialog = document.getElementById('ask');
      const req = document.getElementById('request');
      if (!dialog || !req) {
        location.href = 'kalendarz/?oferta=' + id + (pickFrom ? '&od=' + pickFrom : '') + (pickTo ? '&do=' + pickTo : '');
        return;
      }
      dialog.dispatchEvent(new CustomEvent('lik-offer-inquiry', {
        detail: { id, from: pickFrom, to: pickTo, crew: form.elements.crew.value }
      }));
    }

    function render() {
      const ym = `${year}-${String(month).padStart(2, '0')}`;
      const firstDate = `${ym}-01`;
      const daysCount = new Date(Date.UTC(year, month, 0)).getUTCDate();
      const startCol = (new Date(firstDate + 'T12:00:00Z').getUTCDay() + 6) % 7 + 1;
      const titleText = cap(monthFmt.format(new Date(firstDate + 'T12:00:00Z')));

      panel.replaceChildren();

      // Nagłówek z przełącznikiem miesięcy
      const head = document.createElement('div');
      head.className = 'ij-cal-head';
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'ij-cal-nav';
      prevBtn.textContent = '‹';
      prevBtn.setAttribute('aria-label', 'Poprzedni miesiąc');
      prevBtn.disabled = year * 100 + month <= Number(today.slice(0, 7).replace('-', ''));
      prevBtn.onclick = () => { month--; if (month < 1) { month = 12; year--; } render(); };

      const title = document.createElement('strong');
      title.textContent = titleText;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'ij-cal-nav';
      nextBtn.textContent = '›';
      nextBtn.setAttribute('aria-label', 'Następny miesiąc');
      nextBtn.disabled = year === 9999 && month === 12;
      nextBtn.onclick = () => { month++; if (month > 12) { month = 1; year++; } render(); };

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'ij-cal-close';
      closeBtn.textContent = '✕';
      closeBtn.setAttribute('aria-label', 'Zamknij kalendarz i wróć do opisu');
      closeBtn.onclick = () => toggleCardCalendar(card, false);

      head.append(prevBtn, title, nextBtn, closeBtn);

      // Pigułki miesięcy sezonu (Maj–Wrz)
      const pills = document.createElement('div');
      pills.className = 'ij-cal-months';
      [[5, 'Maj'], [6, 'Cze'], [7, 'Lip'], [8, 'Sie'], [9, 'Wrz']].forEach(([m, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = lbl;
        b.disabled = year * 100 + m < Number(today.slice(0, 7).replace('-', ''));
        b.setAttribute('aria-pressed', String(month === m));
        b.onclick = () => { month = m; render(); };
        pills.append(b);
      });

      // Siatka dni
      const grid = document.createElement('div');
      grid.className = 'ij-cal-grid';
      ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].forEach((d, idx) => {
        const s = document.createElement('span');
        s.textContent = d;
        if (idx === 5) s.className = 'is-sat-h';
        grid.append(s);
      });

      for (let d = 1; d <= daysCount; d++) {
        const isoDate = `${ym}-${String(d).padStart(2, '0')}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.day = isoDate;
        btn.textContent = String(d);
        if (d === 1) btn.style.gridColumnStart = String(startCol);
        const wd = (new Date(isoDate + 'T12:00:00Z').getUTCDay() + 6) % 7;
        if (wd === 5) btn.classList.add('sat');
        const isDayValid = valid(isoDate);
        let disabled = !isDayValid;
        let statusTxt = '';
        if (isDayValid && hasBoatBooked) {
          const st = fleet.dayStatus(id, isoDate);
          if (st !== 'unknown') {
            btn.classList.add('st-' + st);
            if (st === 'busy') {
              disabled = true;
              statusTxt = ', zajęty';
            } else if (st === 'turn-out') {
              statusTxt = ', rotacja (odbiór wolny)';
            } else if (st === 'turn-in') {
              statusTxt = ', rotacja (zwrot wolny)';
            } else {
              statusTxt = ', wolny';
            }
          }
        }
        btn.disabled = disabled;
        btn.setAttribute('aria-label', format(isoDate) + statusTxt);
        btn.setAttribute('aria-pressed', String(isoDate === pickFrom || isoDate === pickTo));

        if (pickFrom && isoDate === pickFrom) btn.classList.add('sel-start');
        if (pickTo && isoDate === pickTo) btn.classList.add('sel-end');
        if (pickFrom && pickTo && isoDate > pickFrom && isoDate < pickTo) btn.classList.add('sel-mid');

        btn.onclick = () => {
          warnMsg = '';
          if (!pickFrom || pickTo || isoDate <= pickFrom) {
            if (hasBoatBooked) {
              const st = fleet.dayStatus(id, isoDate);
              if (st === 'busy' || st === 'turn-in') {
                warnMsg = 'Ten dzień jest zajęty dla tej łódki. Wybierz inny odbiór.';
                render();
                return;
              }
            }
            pickFrom = isoDate;
            pickTo = '';
          } else {
            if (hasBoatBooked && !fleet.rangeAvailable(id, pickFrom, isoDate)) {
              warnMsg = 'Termin zahacza o rezerwację tej łódki. Wybierz wolny przedział.';
              render();
              return;
            }
            pickTo = isoDate;
          }
          render();
          panel.querySelector('[data-day="' + isoDate + '"]')?.focus({ preventScroll: true });
        };
        grid.append(btn);
      }

      const foot = document.createElement('div');
      foot.className = 'ij-cal-foot';
      if (warnMsg) {
        const w = document.createElement('p');
        w.className = 'ij-cal-warn';
        w.textContent = warnMsg;
        foot.append(w);
      }
      if (pickFrom && pickTo) {
        const est = hasBoatRates ? fleet.estimateCharter(id, pickFrom, pickTo) : null;
        const info = document.createElement('div');
        info.className = 'ij-cal-picked';
        info.innerHTML = est
          ? `<strong>${format(pickFrom)} – ${format(pickTo)}</strong> · ok. <strong>${pln.format(est.total)} zł</strong> (${est.nights} dób · śr. ${pln.format(est.avgRate)} zł/doba)`
          : `<strong>${format(pickFrom)} – ${format(pickTo)}</strong> · Indywidualny kalendarz nr ${id}.`;
        const actions = document.createElement('div');
        actions.className = 'ij-cal-cta';
        const askBtn = document.createElement('button');
        askBtn.type = 'button';
        askBtn.className = 'ij-cal-ask';
        askBtn.textContent = 'Zapytaj SMS';
        askBtn.onclick = openSmsWithDates;
        const fullLink = document.createElement('a');
        fullLink.href = `kalendarz/?oferta=${id}&od=${pickFrom}&do=${pickTo}`;
        fullLink.textContent = 'Kalendarz →';
        actions.append(askBtn, fullLink);
        foot.append(info, actions);
      } else {
        const leg = document.createElement('div');
        leg.className = 'ij-cal-legend';
        if (hasBoatBooked) {
          leg.innerHTML = '<span><i class="dot-free"></i>Wolny</span><span><i class="dot-busy"></i>Zajęty</span><span><i class="dot-turn"></i>Rotacja</span>';
        } else {
          leg.textContent = `Indywidualny kalendarz: ${boatTitle} (nr ${id}).`;
        }
        const fullLink = document.createElement('a');
        fullLink.className = 'ij-cal-full';
        fullLink.href = `kalendarz/?oferta=${id}` + (pickFrom ? `&od=${pickFrom}` : '');
        fullLink.textContent = pickFrom ? `Odbiór ${fmtShort(pickFrom)} — wybierz zwrot` : 'Pełny kalendarz →';
        foot.append(leg, fullLink);
      }

      panel.append(head, pills, grid, foot);
      panel.querySelectorAll('a').forEach(syncCrewLink);
    }

    render();
    return panel;
  }

  function toggleCardCalendar(card, forceOpen) {
    const isOpen = forceOpen !== undefined ? forceOpen : !card.classList.contains('cal-open');
    const body = card.querySelector('.ij-body');
    const dateBtn = card.querySelector('.fc-date');
    let panel = card.querySelector('.ij-cal-panel');
    if (isOpen && !panel) {
      panel = buildCardCalendar(card);
      if (panel && body) body.parentElement.after(panel);
    }
    card.classList.toggle('cal-open', isOpen);
    if (panel) panel.hidden = !isOpen;
    if (dateBtn) {
      dateBtn.setAttribute('aria-expanded', String(isOpen));
      const span = dateBtn.querySelector('span');
      if (span) span.textContent = isOpen ? 'Opis jachtu' : 'Termin';
    }
  }

  cards.forEach(card => {
    const dateBtn = card.querySelector('.fc-date');
    if (!dateBtn) return;
    dateBtn.setAttribute('role', 'button');
    dateBtn.setAttribute('aria-expanded', 'false');
    dateBtn.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      toggleCardCalendar(card);
    });
  });
})();
