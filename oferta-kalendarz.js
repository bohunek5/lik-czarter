'use strict';
// Kalendarz pojedynczej oferty. Oznacza zajęte terminy i wylicza koszt na podstawie LIK_FLEET.
(() => {
  const box = document.querySelector('[data-offer-calendar]');
  const id = box?.dataset.offerCalendar;
  const fleet = window.LIK_FLEET;
  if (!id || !fleet?.OFFERS[id]) return;
  const hasBooked = !!fleet.hasAnyBooked;
  const hasRates = !!fleet.hasAnyRates;
  const pln = new Intl.NumberFormat('pl-PL');
  const query = new URLSearchParams(location.search);
  const crew = query.get('osoby') || query.get('crew');
  let from = valid(query.get('od')) ? query.get('od') : '';
  let to = from && valid(query.get('do')) && query.get('do') > from ? query.get('do') : '';
  let conflictMsg = '';
  const current = asDate(today);
  const first = current.getUTCFullYear() * 12 + current.getUTCMonth();
  const last = 9999 * 12 + 11;
  const initial = current.getUTCMonth();
  let active = from ? +from.slice(0, 4) * 12 + +from.slice(5, 7) - 1 :
    initial >= 9 || initial < 3 ? first - initial + 4 + (initial >= 9 ? 12 : 0) : first;
  const labels = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const dates = new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const plural = new Intl.PluralRules('pl-PL');
  const label = n => {
    const name = labels.format(new Date(Date.UTC(Math.floor(n / 12), n % 12, 1)));
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const offerObj = fleet.OFFERS[id];
  const properTitle = offerObj.proper ? `${offerObj.name} · ${offerObj.proper}` : offerObj.name;
  const bounds = hasRates ? fleet.rateBounds(id) : null;
  const legendHtml = hasBooked
    ? `<div class="oc-legend" aria-label="Legenda terminów">
        <span><i class="ocl-free"></i>Wolny</span>
        <span><i class="ocl-busy"></i>Zajęty</span>
        <span><i class="ocl-turn"></i>Rotacja</span>
        <span><i class="ocl-sel"></i>Twój termin</span>
       </div>`
    : '';
  const noteText = bounds
    ? `Indywidualny kalendarz jednostki ${properTitle} (nr ${id}). Stawki sezonowe: od ${pln.format(bounds.min)} zł/doba${bounds.max > bounds.min ? ' do ' + pln.format(bounds.max) + ' zł/doba' : ''}.`
    : `Indywidualny kalendarz jednostki ${properTitle} (nr ${id}). Termin i cenę potwierdzimy telefonicznie lub SMS-em.`;

  box.innerHTML = `
    <div class="oc-top"><h2>Termin czarteru${bounds ? `<small class="oc-from-badge">od ${pln.format(bounds.min)} zł/doba</small>` : ''}</h2><a class="oc-all" href="../kalendarz/?oferta=${id}">Pełny kalendarz <span aria-hidden="true">↗</span></a></div>
    <div class="oc-month">
      <div class="oc-nav">
        <button type="button" class="oc-arrow" aria-label="Poprzedni miesiąc"><svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button>
        <div class="oc-picker"><select aria-label="Miesiąc rejsu"></select><svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></div>
        <button type="button" class="oc-arrow" aria-label="Następny miesiąc"><svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>
      </div>
      <div class="oc-grid"></div>
      ${legendHtml}
    </div>
    <div class="oc-info"><p class="oc-hint" role="status" aria-live="polite"></p><button id="oc-clear-btn" type="button" hidden>Wyczyść</button></div>
    <div class="oc-actions">
      <div class="lk-split-cta" role="group" aria-label="Wyślij zapytanie o jacht przez SMS lub e-mail">
        <button id="oc-sms-btn" class="lk-split-half lk-split-sms" type="button"><svg class="lk-ico lk-ico-chat" aria-hidden="true" focusable="false" viewBox="0 0 48 48"><path fill="url(#lk-sun)" d="M14 23q0-12 15-12t16 14q0 7-4.8 10.6L42 43l-10.4-3.8Q14 41 14 23Z"/><g class="lk-move"><path fill="url(#lk-sea)" d="M3 19.5Q3 6 20 6t17.5 13.5q0 13.5-19.5 13.5L6.5 39l2-8.8Q3 26.5 3 19.5Z"/><path fill="url(#lk-mint)" d="M3 17.5Q3 4 20 4t17.5 13.5q0 13.5-19.5 13.5L6.5 37l2-8.8Q3 24.5 3 17.5Z"/><path d="M12.5 17.5h.1m7.4 0h.1m7.4 0h.1" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/></g></svg>Zapytaj SMS</button>
        <button id="oc-mail-btn" class="lk-split-half lk-split-mail" type="button"><svg class="lk-ico lk-ico-mail" aria-hidden="true" focusable="false" viewBox="0 0 48 48"><g class="lk-move"><rect x="5" y="11" width="38" height="28" rx="6" fill="url(#lk-sea)"/><rect x="4" y="9" width="38" height="28" rx="6" fill="url(#lk-shell)"/><path fill="url(#lk-mint)" d="M6 12.5 23 25l17-12.5a5 5 0 0 0-3.5-3.5h-27A5 5 0 0 0 6 12.5Z"/><path fill="none" stroke="url(#lk-sea)" stroke-width="2.4" stroke-linejoin="round" d="m6 13 17 12.5L40 13"/><circle cx="38" cy="11" r="6" fill="url(#lk-sun)"/></g></svg>Wyślij e-mail</button>
      </div>
      <a class="oc-call" href="tel:+48668477351" aria-label="Zadzwoń pod numer 668 477 351"><svg class="lk-ico lk-ico-phone" aria-hidden="true" focusable="false" viewBox="0 0 48 48"><g class="lk-move"><path fill="url(#lk-sea)" d="M12.5 9h6.6c1.7 0 3 1.2 3.4 2.8l1.7 6.6c.4 1.4-.2 2.8-1.4 3.6l-3 2c2.3 4.7 6.1 8.5 10.8 10.8l2-3c.8-1.2 2.2-1.8 3.6-1.4l6.6 1.7c1.6.4 2.8 1.7 2.8 3.4v6c0 2.5-2.1 4.4-4.5 4.2C22 44.3 8.2 30.5 6.8 13.4c-.2-2.4 1.8-4.4 4.2-4.4Z"/><path fill="url(#lk-mint)" d="M10.5 7h6.6c1.7 0 3 1.2 3.4 2.8l1.7 6.6c.4 1.4-.2 2.8-1.4 3.6l-3 2c2.3 4.7 6.1 8.5 10.8 10.8l2-3c.8-1.2 2.2-1.8 3.6-1.4l6.6 1.7c1.6.4 2.8 1.7 2.8 3.4v6c0 2.5-2.1 4.4-4.5 4.2C20 42.3 6.2 28.5 4.8 11.4c-.2-2.4 1.8-4.4 4.2-4.4Z"/><path fill="none" stroke="url(#lk-sun)" stroke-width="3.6" stroke-linecap="round" d="M28.5 11.5a9.5 9.5 0 0 1 9.5 9.5"/><path fill="none" stroke="url(#lk-coral)" stroke-width="3.4" stroke-linecap="round" d="M28.5 4.5a16.5 16.5 0 0 1 16.5 16.5"/></g></svg>Zadzwoń: 668 477 351</a>
    </div>
    <p class="oc-note">${noteText}</p>`;

  const grid = box.querySelector('.oc-grid');
  const [prev, next] = box.querySelectorAll('.oc-arrow');
  const select = box.querySelector('select');
  const reset = box.querySelector('#oc-clear-btn');
  const hint = box.querySelector('.oc-hint');
  const full = box.querySelector('.oc-all');

  function update() {
    for (const cell of grid.querySelectorAll('button')) {
      const d = cell.dataset.day;
      const edge = d === from || d === to;
      cell.classList.toggle('sel-start', d === from);
      cell.classList.toggle('sel-end', d === to);
      cell.classList.toggle('sel-mid', !!to && d > from && d < to);
      cell.setAttribute('aria-pressed', String(edge));
    }
    reset.hidden = !from;
    const nights = to ? Math.round((asDate(to) - asDate(from)) / 86400000) : 0;
    const unit = { one: 'doba', few: 'doby', many: 'dób' }[plural.select(nights)] || 'dób';
    const shortFrom = from && to && from.slice(0, 4) === to.slice(0, 4) ? format(from).slice(0, 5) : format(from);
    const est = from && to && hasRates ? fleet.estimateCharter(id, from, to) : null;
    if (conflictMsg) {
      hint.textContent = conflictMsg;
      hint.classList.add('is-warn');
    } else {
      hint.classList.remove('is-warn');
      hint.textContent = !from
        ? 'Wybierz dzień odbioru i zwrotu'
        : to
          ? shortFrom + ' – ' + format(to) + ' · ' + nights + ' ' + unit + (est ? ' · ' + pln.format(est.total) + ' zł' : '')
          : 'Odbiór ' + format(from) + ' · Wybierz zwrot';
    }
    const trip = new URLSearchParams({ oferta: id });
    if (from) trip.set('od', from);
    if (to) trip.set('do', to);
    if (/^([1-9]|10)$/.test(crew)) trip.set('osoby', crew);
    full.search = trip.toString();
  }

  function show() {
    prev.disabled = active <= first;
    next.disabled = active >= last;
    const options = [];
    for (let i = Math.max(first, active - 12); i <= Math.min(last, active + 18); i++) {
      options.push(new Option(label(i), String(i), false, i === active));
    }
    select.replaceChildren(...options);
    select.value = String(active);
    const y = Math.floor(active / 12), m = active % 12;
    const start = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const nodes = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].map(text => {
      const el = document.createElement('span');
      el.textContent = text;
      return el;
    });
    for (let d = 1; d <= days; d++) {
      const date = new Date(Date.UTC(y, m, d, 12));
      const key = iso(date);
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.day = key;
      b.textContent = String(d);
      if (d === 1) b.style.gridColumnStart = String(start + 1);
      const isValidDay = valid(key);
      let disabled = !isValidDay;
      let statusSuffix = '';
      if (isValidDay && hasBooked) {
        const st = fleet.dayStatus(id, key);
        if (st !== 'unknown') {
          b.classList.add('st-' + st);
          if (st === 'busy') {
            disabled = true;
            statusSuffix = ', zajęty';
          } else if (st === 'turn-out') {
            statusSuffix = ', dzień rotacji (odbiór wolny)';
          } else if (st === 'turn-in') {
            statusSuffix = ', dzień rotacji (zwrot wolny)';
          } else {
            statusSuffix = ', wolny';
          }
        }
      }
      b.disabled = disabled;
      b.setAttribute('aria-label', dates.format(date) + statusSuffix);
      if (key === today) b.setAttribute('aria-current', 'date');
      nodes.push(b);
    }
    grid.replaceChildren(...nodes);
    update();
  }

  grid.addEventListener('click', event => {
    const btn = event.target.closest('button[data-day]');
    const d = btn?.dataset.day;
    if (!d || btn.disabled || !valid(d)) return;
    conflictMsg = '';
    if (!from || to || d <= from) {
      if (hasBooked) {
        const st = fleet.dayStatus(id, d);
        if (st === 'busy' || st === 'turn-in') {
          conflictMsg = 'W tym dniu zaczyna się już inny czarter. Wybierz inny dzień odbioru.';
          update();
          return;
        }
      }
      from = d;
      to = '';
    } else {
      if (hasBooked && !fleet.rangeAvailable(id, from, d)) {
        conflictMsg = 'Wybrany termin zahacza o zajęte dni. Wybierz wolny przedział.';
        update();
        return;
      }
      to = d;
    }
    update();
  });

  prev.onclick = () => { if (active > first) { active--; show(); } };
  next.onclick = () => { if (active < last) { active++; show(); } };
  select.onchange = () => { active = Number(select.value); show(); };
  reset.onclick = () => { from = to = conflictMsg = ''; update(); grid.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); };

  function openInquiry(channel = 'sms', autoSubmit = false) {
    document.getElementById('ask').dispatchEvent(new CustomEvent('lik-offer-inquiry', { detail: { id, from, to, crew, channel, autoSubmit } }));
  }
  box.querySelector('#oc-sms-btn').onclick = () => openInquiry('sms', !!(from && to));
  box.querySelector('#oc-mail-btn').onclick = () => openInquiry('mail', !!(from && to));
  for (const button of document.querySelectorAll('[data-ask="oferta-' + id + '"]')) button.onclick = () => openInquiry('sms', false);
  show();

  // Indywidualny cennik sezonowy tego konkretnego jachtu ("kiedy i ile za dobę")
  if (offerObj.rates && offerObj.rates.length) {
    const infoRoot = document.querySelector('.ij-info');
    if (infoRoot && !document.getElementById('oc-indiv-prices')) {
      const fmtPln = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
      const periodsMeta = Array.isArray(fleet.PERIODS) ? fleet.PERIODS : [];
      const shortD = s => s ? s.slice(8, 10) + '.' + s.slice(5, 7) : '';
      const rowsHtml = offerObj.rates.map(([rFrom, rTo, rPrice]) => {
        const pm = periodsMeta.find(p => p.from === rFrom && p.to === rTo);
        const lbl = pm ? pm.label : (rFrom.slice(5, 7) === '07' || rFrom.slice(5, 7) === '08' ? 'Sezon wysoki' : 'Sezon');
        const isPeak = (rFrom.slice(5, 7) === '07' || rFrom.slice(5, 7) === '08' || lbl === 'Boże Ciało' || lbl === 'Szczyt sezonu');
        return `<tr${isPeak ? ' class="is-peak"' : ''}>
          <th scope="row">${lbl}</th>
          <td>${shortD(rFrom)}–${shortD(rTo)}.${rFrom.slice(0, 4)}</td>
          <td class="oc-pl-price"><strong>${fmtPln(rPrice)}\u00a0zł</strong><span>/doba</span><small class="oc-pl-mob-week">${fmtPln(rPrice * 7)}\u00a0zł / 7 dób</small></td>
          <td class="oc-pl-week">${fmtPln(rPrice * 7)}\u00a0zł <small>(7 dób)</small></td>
        </tr>`;
      }).join('');
      const section = document.createElement('section');
      section.id = 'oc-indiv-prices';
      section.className = 'ij-box oc-pricelist';
      section.innerHTML = `
        <details open>
          <summary>Cennik indywidualny · ${properTitle} (nr ${id}) <svg aria-hidden="true" class="i i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></summary>
          <div class="oc-pl-body">
            <p class="oc-pl-lead">Stawki dobowe dla konkretnej jednostki <strong>${properTitle} (nr ${id})</strong>. Wybierz daty w kalendarzu powyżej, aby przeliczyć koszt rejsu. <a href="../cennik-czarter-jachtow-mazury/">Zobacz cennik ogólny całej floty →</a></p>
            <div class="oc-pl-scroll" tabindex="0" role="region" aria-label="Cennik sezonowy ${properTitle}">
              <table class="oc-pl-table">
                <thead><tr><th scope="col">Okres</th><th scope="col">Termin</th><th scope="col">Cena za dobę</th><th scope="col">Tydzień (7 dób)</th></tr></thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
            <p class="oc-pl-note">Kaucja zwrotna: <strong>${fmtPln(offerObj.deposit)}\u00a0zł</strong> · Sprzątanie końcowe: <strong>${fmtPln(offerObj.cleaning)}\u00a0zł</strong> · ${offerObj.wcType === 'marine' ? 'WC stacjonarne w cenie' : 'Toaleta chemiczna opcjonalnie: ' + offerObj.wcFee + '\u00a0zł'} · 5 l paliwa w cenie. Ostateczną cenę potwierdza armator.</p>
          </div>
        </details>`;
      infoRoot.prepend(section);
    }
  }
})();
