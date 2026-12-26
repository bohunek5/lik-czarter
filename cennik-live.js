'use strict';
// Dynamiczny cennik armatora na podstronie /cennik-czarter-jachtow-mazury/
// Pokazuje tabelę stawek (MWG @container + sticky headers) wyłącznie gdy armator wprowadził ceny w LIK_FLEET.
(() => {
  const fleet = window.LIK_FLEET;
  if (!fleet || !fleet.hasAnyRates) return;
  const pln = new Intl.NumberFormat('pl-PL');
  const shortDate = s => s ? s.slice(8, 10) + '.' + s.slice(5, 7) : '';

  const pricedOffers = Object.values(fleet.OFFERS).filter(o => o.rates && o.rates.length);
  if (!pricedOffers.length) return;

  // Zbierz unikalne przedziały dat posortowane chronologicznie
  const periodMap = new Map();
  for (const o of pricedOffers) {
    for (const [from, to] of o.rates) {
      const key = from + '..' + to;
      if (!periodMap.has(key)) periodMap.set(key, { key, from, to });
    }
  }
  const periods = [...periodMap.values()].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));

  // Grupuj identyczne stawki tego samego modelu, jeśli wszystkie jednostki modelu mają ten sam cennik
  const byModel = new Map();
  for (const o of pricedOffers) {
    const sig = JSON.stringify(o.rates);
    const key = o.model + '|' + sig;
    if (!byModel.has(key)) byModel.set(key, { name: o.name, model: o.model, offers: [o], rates: o.rates });
    else byModel.get(key).offers.push(o);
  }
  const rows = [...byModel.values()];

  const mount = document.getElementById('live-rates-mount');
  if (mount) {
    const updatedLabel = fleet.UPDATED_AT
      ? 'Aktualizacja armatora: ' + fleet.UPDATED_AT.slice(0, 10).split('-').reverse().join('.')
      : 'Aktualny cennik armatora';

    const headCells = periods.map(p => {
      const m = Number(p.from.slice(5, 7));
      const peak = m === 7 || m === 8 ? ' class="col-peak"' : '';
      return `<th scope="col"${peak}>${shortDate(p.from)}–${shortDate(p.to)}<small>${p.from.slice(0, 4)}</small></th>`;
    }).join('');

    const bodyRows = rows.map(row => {
      const firstOffer = row.offers[0];
      const href = row.offers.length === 1
        ? `../oferty-jachtow/${firstOffer.id}.html`
        : `../kalendarz/?model=${encodeURIComponent(row.model)}`;
      const meta = row.offers.length === 1
        ? `nr ${firstOffer.id} · ${firstOffer.year} · ${firstOffer.crew} os.`
        : `${row.offers.length} jachty · do ${Math.max(...row.offers.map(x => x.crew))} os.`;

      const cells = periods.map(p => {
        const match = row.rates.find(([a, b]) => a === p.from && b === p.to)
          || row.rates.find(([a, b]) => a <= p.from && p.to <= b);
        const m = Number(p.from.slice(5, 7));
        const peak = m === 7 || m === 8 ? ' class="col-peak"' : '';
        const lbl = `${shortDate(p.from)}–${shortDate(p.to)} (${p.from.slice(0, 4)})`;
        return `<td${peak} data-label="${lbl}">${match ? pln.format(match[2]) + ' zł' : '—'}</td>`;
      }).join('');

      return `<tr><th scope="row"><a href="${href}">${row.name}</a><small>${meta}</small></th>${cells}</tr>`;
    }).join('');

    mount.hidden = false;
    mount.innerHTML = `
      <div class="wrap">
        <div class="c27-head">
          <div>
            <p class="eyebrow">${updatedLabel}</p>
            <h2 id="c27-live-title">Cennik czarterów <em>na żywo</em></h2>
          </div>
          <p class="c27-note">Ceny za dobę w złotych, wprowadzone bezpośrednio przez armatora. Dokładny koszt rejsu policzysz też po wyborze dat w formularzu poniżej lub w <a href="../kalendarz/">kalendarzu floty</a>.</p>
        </div>
        <div tabindex="0" role="region" aria-labelledby="c27-live-title" class="table-wrapper">
          <table class="rate-table">
            <thead><tr><th scope="col">Jacht</th>${headCells}</tr></thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
      </div>`;
    const tbl = mount.querySelector('table.rate-table');
    if (tbl) {
      periods.forEach((p, idx) => {
        tbl.style.setProperty(`--label-${idx + 2}`, `"${shortDate(p.from)}–${shortDate(p.to)} (${p.from.slice(0, 4)})"`);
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
