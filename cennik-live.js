'use strict';
// Cennik ogólny całej floty (17 indywidualnych jednostek) na /cennik-czarter-jachtow-mazury/
// Każda łódka ma własny wiersz z nazwą własną, numerem oferty, ceną "od" i stawkami w okresach sezonu.
(() => {
  const fleet = window.LIK_FLEET;
  if (!fleet || !fleet.hasAnyRates) return;
  const fmtPln = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const pln = { format: fmtPln };
  const shortDate = s => s ? s.slice(8, 10) + '.' + s.slice(5, 7) : '';

  const pricedOffers = Object.values(fleet.OFFERS).filter(o => o.rates && o.rates.length);
  if (!pricedOffers.length) return;

  const periodsMeta = Array.isArray(fleet.PERIODS) ? fleet.PERIODS : [];
  const periodMap = new Map();
  for (const o of pricedOffers) {
    for (const [from, to] of o.rates) {
      const key = from + '..' + to;
      if (!periodMap.has(key)) {
        const meta = periodsMeta.find(p => p.from === from && p.to === to);
        periodMap.set(key, { key, from, to, label: meta ? meta.label : '' });
      }
    }
  }
  const periods = [...periodMap.values()].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));

  const mount = document.getElementById('live-rates-mount');
  if (mount) {
    const updatedLabel = fleet.UPDATED_AT
      ? 'Aktualizacja armatora: ' + fleet.UPDATED_AT.slice(0, 10).split('-').reverse().join('.')
      : 'Sezon 2027 · Indywidualne cenniki 17 jednostek';

    const headCells = periods.map(p => {
      const m = Number(p.from.slice(5, 7));
      const peak = m === 7 || m === 8 || p.label === 'Boże Ciało' ? ' class="col-peak"' : '';
      return `<th scope="col"${peak}>${p.label ? `<b>${p.label}</b><br>` : ''}${shortDate(p.from)}–${shortDate(p.to)}</th>`;
    }).join('');

    const bodyRows = pricedOffers.map(o => {
      const bounds = fleet.rateBounds(o.id);
      const href = `../oferty-jachtow/${o.id}.html`;
      const calHref = `../kalendarz/?oferta=${o.id}`;
      const properHtml = o.proper ? ` <span class="ij-boat-name notranslate" translate="no">${o.proper}</span>` : '';
      const meta = `nr ${o.id} · ${o.year} · ${o.crew} os. · ${o.length}`;

      const cells = periods.map(p => {
        const match = o.rates.find(([a, b]) => a === p.from && b === p.to)
          || o.rates.find(([a, b]) => a <= p.from && p.to <= b);
        const m = Number(p.from.slice(5, 7));
        const peak = m === 7 || m === 8 || p.label === 'Boże Ciało' ? ' class="col-peak"' : '';
        const lbl = `${p.label ? p.label + ' ' : ''}${shortDate(p.from)}–${shortDate(p.to)}`;
        return `<td${peak} data-label="${lbl}">${match ? pln.format(match[2]) + ' zł' : '—'}</td>`;
      }).join('');

      return `<tr>
        <th scope="row">
          <a href="${href}">${o.name}${properHtml}</a>
          <small>${meta} · <a class="c27-cal-link" href="${calHref}">Kalendarz →</a></small>
        </th>
        <td class="col-from" data-label="Cena od"><strong>od ${bounds ? pln.format(bounds.min) : '—'} zł</strong></td>
        ${cells}
      </tr>`;
    }).join('');

    mount.hidden = false;
    mount.innerHTML = `
      <div class="wrap">
        <div class="c27-head">
          <div>
            <p class="eyebrow">${updatedLabel}</p>
            <h2 id="c27-live-title">Cennik ogólny floty <em>2027</em></h2>
          </div>
          <p class="c27-note">Ceny za dobę (PLN) dla każdej z 17 jednostek z osobna — <strong>każda łódka ma własny cennik i indywidualny kalendarz rezerwacji</strong>. Kliknij wybrany jacht, aby zobaczyć jego szczegóły i terminy. Ostateczną wycenę potwierdza armator.</p>
        </div>
        <div tabindex="0" role="region" aria-labelledby="c27-live-title" class="table-wrapper">
          <table class="rate-table">
            <thead><tr><th scope="col">Jacht · nazwa · nr</th><th scope="col">Cena od</th>${headCells}</tr></thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
        <div class="c27-fees-bar">
          <span><strong>Kaucja zwrotna:</strong> 1 000 zł (do 26 stóp) · 1 500 zł (Antila 27) · 3 000 zł (Antila 30, Maxus 33.1 RS)</span>
          <span><strong>Sprzątanie końcowe:</strong> 150 zł / 200 zł (oblig.)</span>
          <span><strong>Toaleta chemiczna:</strong> opcjonalnie 50 zł (WC stacjonarne na Antili 30 w cenie)</span>
          <span><strong>W cenie:</strong> 5 l paliwa, gaz, ubezpieczenie, port bazowy Piękna Góra 4C</span>
        </div>
      </div>`;
    const tbl = mount.querySelector('table.rate-table');
    if (tbl) {
      tbl.style.setProperty('--label-2', '"Cena od"');
      periods.forEach((p, idx) => {
        tbl.style.setProperty(`--label-${idx + 3}`, `"${p.label ? p.label + ' ' : ''}${shortDate(p.from)}–${shortDate(p.to)}"`);
      });
    }
  }

  // Wzbogać podgląd formularza wyceny o kwotę na żywo, gdy klient wybierze wyceniony jacht i daty
  const boatEl = document.getElementById('cost-boat');
  const fromEl = document.getElementById('cost-from');
  const toEl = document.getElementById('cost-to');
  const daysEl = document.getElementById('cost-days');
  if (boatEl && fromEl && toEl && daysEl) {
    const updateQuote = () => {
      const f = fromEl.value, t = toEl.value, b = boatEl.value;
      if (!f || !t || f >= t || !b) return;
      const targetId = fleet.OFFERS[b]
        ? b
        : Object.values(fleet.OFFERS).find(o => o.model === b && o.rates.length)?.id;
      if (!targetId) return;
      const est = fleet.estimateCharter(targetId, f, t);
      if (!est) return;
      const base = daysEl.textContent.replace(/\s*·\s*ok\..*$/, '').trim();
      daysEl.textContent = (base ? base + ' · ' : '') + `ok. ${pln.format(est.total)} zł (${pln.format(est.avgRate)} zł/doba)`;
    };
    for (const el of [boatEl, fromEl, toEl]) {
      el.addEventListener('change', () => setTimeout(updateQuote, 0));
    }
    setTimeout(updateQuote, 50);
  }
})();
