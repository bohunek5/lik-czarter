'use strict';
/**
 * LIK Czarter — Asystent „Przed czarterem” (kontroler aplikacji)
 * Obsługuje: Checklista + personalizacja pod 17 jachtów, Mapa portu Leaflet,
 * Planer 6 tras WJM Leaflet, Interaktywna diagnostyka usterek z eskalacją SMS/tel.
 */
(() => {
  const DATA = window.LIK_PRECHARTER_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'lik_precharter_state_v1';
  const defaultState = {
    offerId: '',
    crew: 4,
    cold: false,
    kids: false,
    dog: false,
    onlyUnchecked: false,
    checked: {},
    customItems: [],
    activeTab: 'checklista',
    activeIssue: 'prad-12v',
    diagChecked: {},
    diagSolved: {},
    diagLocation: '',
    diagNote: '',
    routeFilter: 'all',
    activeRoute: 'petla-gizycka',
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return {
        ...defaultState,
        ...parsed,
        checked: { ...(parsed.checked || {}) },
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
        diagChecked: { ...(parsed.diagChecked || {}) },
        diagSolved: { ...(parsed.diagSolved || {}) },
      };
    } catch {
      return { ...defaultState };
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Prywatny tryb lub pełny storage — aplikacja działa dalej w pamięci
    }
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const ICONS = {
    bolt: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    snowflake: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>',
    engine: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M3 10v5m0-2.5h3l2-3h7l2 3h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-3l-2 2H8l-2-2H3m7-9V6m-2 0h4"/></svg>',
    droplet: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11Z"/></svg>',
    flame: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M12 2c1.5 3.6 6 6.4 6 11.2a6 6 0 1 1-12 0c0-2.4 1.1-4.5 2.5-6.2.2 1.8 1.3 2.8 2.5 3-.4-3 0-5.8 1-8Z"/></svg>',
    thermometer: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0ZM12 9v7"/></svg>',
    compass: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.4 6.4L8 16l2.4-6.4L16 8Z"/></svg>',
    toilet: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M7 4h10v7H7zM6 11h12a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Zm3 5-1 4h8l-1-4"/></svg>',
    sail: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M12 3v14H4l8-14Zm3 4v10h5l-5-10ZM3 19h18l-2.5 3h-13L3 19Z"/></svg>',
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#pc-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-shown'), 2600);
  }

  function buildSmsHref(phone, text) {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const sep = isIOS ? '&' : '?';
    return `sms:${phone}${sep}body=${encodeURIComponent(text)}`;
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || 'Skopiowano do schowka.');
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(successMsg || 'Skopiowano do schowka.');
        return true;
      } catch {
        showToast('Zaznacz tekst i skopiuj ręcznie.');
        return false;
      } finally {
        ta.remove();
      }
    }
  }

  function getSelectedBoat() {
    return state.offerId ? DATA.FLEET_PROFILES[state.offerId] || null : null;
  }

  // =========================================================================
  // 0. PERSONALIZACJA WYBRANEGO JACHTU
  // =========================================================================
  function populateBoatSelector() {
    const sel = $('#pc-boat-select');
    if (!sel) return;
    const boats = Object.values(DATA.FLEET_PROFILES).sort((a, b) =>
      a.model.localeCompare(b.model, 'pl') || a.id.localeCompare(b.id)
    );
    boats.forEach((b) => {
      const opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = `${b.model} · nr ${b.id} (${b.maxCrew} os., ${b.year})`;
      sel.append(opt);
    });
    sel.value = state.offerId || '';
    sel.addEventListener('change', () => {
      state.offerId = sel.value;
      const boat = getSelectedBoat();
      if (boat && state.crew > boat.maxCrew) state.crew = boat.maxCrew;
      saveState();
      renderBoatContext();
      renderChecklist();
      renderPortArrivalHint();
      renderIssuesGrid();
      renderDiagnosticWizard();
      if (boat) showToast(`Dopasowano asystenta do: ${boat.model} (nr ${boat.id})`);
      else showToast('Widok ogólny dla całej floty LIK Czarter');
    });
  }

  function renderBoatContext() {
    const pills = $('#pc-boat-pills');
    if (!pills) return;
    const boat = getSelectedBoat();
    if (!boat) {
      pills.innerHTML = [
        `<span class="pc-boat-pill"><strong>Baza:</strong> Yacht Port Piękna Góra 4C</span>`,
        `<span class="pc-boat-pill"><strong>Odbiór:</strong> 16:00–19:00</span>`,
        `<span class="pc-boat-pill"><strong>Zwrot:</strong> 09:00–12:00</span>`,
        `<span class="pc-boat-pill"><strong>Flota:</strong> 17 jachtów · Giżycko</span>`,
      ].join('');
      return;
    }
    const wcLabel = boat.wcType === 'marine' ? 'WC stacjonarne (w cenie)' : 'WC chemiczne (opcjonalnie 50 zł)';
    const extras = [];
    if (boat.features.thruster) extras.push('ster strumieniowy');
    if (boat.features.heating) extras.push('ogrzewanie');
    if (boat.features.hotWater) extras.push('ciepła woda');
    pills.innerHTML = [
      `<span class="pc-boat-pill"><strong>${esc(boat.hours)}</strong></span>`,
      `<span class="pc-boat-pill"><strong>Silnik:</strong> ${esc(boat.engine)}</span>`,
      `<span class="pc-boat-pill"><strong>Toaleta:</strong> ${wcLabel}</span>`,
      `<span class="pc-boat-pill"><strong>Kaucja:</strong> ${boat.deposit} zł · <strong>Sprzątanie:</strong> ${boat.cleaning} zł</span>`,
      extras.length ? `<span class="pc-boat-pill"><strong>Na pokładzie:</strong> ${esc(extras.join(', '))}</span>` : '',
    ].join('');
  }

  // =========================================================================
  // 1. ZAKŁADKI MODUŁÓW + MOBILE BOTTOM NAV + DEEP LINKING
  // =========================================================================
  const TABS = ['checklista', 'port', 'trasy', 'awarie'];

  function switchTab(tabId, { updateHash = true, focusTab = false, scrollToTop = false } = {}) {
    if (!TABS.includes(tabId)) tabId = 'checklista';
    state.activeTab = tabId;
    saveState();

    $$('#pc-tablist [role="tab"]').forEach((btn) => {
      const on = btn.dataset.tab === tabId;
      btn.setAttribute('aria-selected', String(on));
      btn.toggleAttribute('focusgroupstart', on);
      if (on && focusTab) btn.focus({ preventScroll: true });
      if (on) {
        try {
          btn.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
        } catch {
          btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      }
    });

    $$('#pc-bottom-nav button[data-tab]').forEach((btn) => {
      const on = btn.dataset.tab === tabId;
      btn.setAttribute('aria-current', on ? 'true' : 'false');
    });

    TABS.forEach((id) => {
      const panel = $(`#panel-${id}`);
      if (!panel) return;
      panel.hidden = id !== tabId;
    });

    if (updateHash) {
      const targetHash = tabId === 'awarie' && state.activeIssue ? `#awarie/${state.activeIssue}` : `#${tabId}`;
      if (location.hash !== targetHash) history.replaceState(null, '', targetHash);
    }

    if (scrollToTop) {
      const bar = $('.pc-tabs-bar');
      if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (tabId === 'port') ensurePortMap();
    if (tabId === 'trasy') ensureRoutesMap();
  }

  function initTabs() {
    const tablist = $('#pc-tablist');
    const tabBtns = $$('#pc-tablist [role="tab"]');

    tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab, { updateHash: true }));
      btn.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const nextIdx = e.key === 'Home' ? 0
          : e.key === 'End' ? tabBtns.length - 1
          : (idx + (e.key === 'ArrowLeft' ? -1 : 1) + tabBtns.length) % tabBtns.length;
        switchTab(tabBtns[nextIdx].dataset.tab, { updateHash: true, focusTab: true });
      });
    });

    $$('#pc-bottom-nav button[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab, { updateHash: true, scrollToTop: true }));
    });

    // Obsługa hash np. #port, #trasy/mamry, #awarie/silnik
    function applyHash() {
      const raw = decodeURIComponent(location.hash.replace(/^#/, '')).trim();
      if (!raw) return false;
      const [main, sub] = raw.split('/');
      if (!TABS.includes(main)) return false;
      if (main === 'awarie' && sub && DATA.TROUBLESHOOT_ISSUES.some((x) => x.id === sub)) {
        state.activeIssue = sub;
      }
      if (main === 'trasy' && sub && DATA.ROUTES.some((r) => r.id === sub)) {
        state.activeRoute = sub;
      }
      switchTab(main, { updateHash: false });
      if (main === 'awarie') {
        renderIssuesGrid();
        renderDiagnosticWizard();
      }
      if (main === 'trasy' && routesMapObj) {
        selectRoute(state.activeRoute, false);
      }
      return true;
    }

    window.addEventListener('hashchange', applyHash);
    if (!applyHash()) {
      switchTab(state.activeTab || 'checklista', { updateHash: false });
    }
    if (tablist) tablist.dataset.ready = '1';
  }

  // =========================================================================
  // 2. MODUŁ 1: CHECKLISTA CO ZABRAĆ
  // =========================================================================
  function getDynamicTip(item) {
    const boat = getSelectedBoat();
    if (item.tipDynamic === 'deposit') {
      if (boat) {
        return `Dla ${boat.model} (nr ${boat.id}): kaucja zwrotna ${boat.deposit} zł + obowiązkowe sprzątanie ${boat.cleaning} zł.`;
      }
      return 'Kaucja zwrotna: 1 000 zł (mniejsze jachty do 26 stóp), 1 500 zł (Antila 27) lub 3 000 zł (Antila 30 / Maxus 33.1 RS) + obowiązkowe sprzątanie 150–200 zł.';
    }
    if (item.tipDynamic === 'wc') {
      if (boat && boat.wcType === 'marine') {
        return `Twój jacht (${boat.model}) ma WC stacjonarne (w cenie) — używaj wyłącznie cienkiego papieru, ZERO chusteczek nawilżanych i ręczników papierowych!`;
      }
      if (boat && boat.wcType === 'chemical') {
        return `Twój jacht (${boat.model}) ma zamykaną kabinę WC — toaleta chemiczna na czas rejsu jest opcjonalna (50 zł). Pamiętaj o opróżnieniu kasety przed zwrotem!`;
      }
      return 'Antila 30 (56834) ma WC stacjonarne (cienki papier, zero chusteczek); na pozostałych jachtach toaleta chemiczna jest opcjonalna (50 zł za rejs).';
    }
    if (item.tipDynamic === 'engine') {
      if (boat) {
        return `Na ${boat.model} nr ${boat.id}: ${boat.engine}. Paliwo: ${boat.fuelRule}.`;
      }
      return 'Przy odbiorze sprawdź obsługę zrywki, biegu, odpowietrznika paliwa i otworu chłodzenia („sikacza”).';
    }
    if (item.tipDynamic === 'systems') {
      if (boat) {
        return `Na Twoim jachcie: ${boat.gearList.join(', ')}.`;
      }
      return 'Na większych jachtach sprawdź też ogrzewanie Webasto, ciepłą wodę i ster strumieniowy.';
    }
    return item.tip || '';
  }

  function getVisibleChecklistGroups() {
    const search = ($('#pc-check-search')?.value || '').trim().toLowerCase();
    const groups = DATA.CHECKLIST_GROUPS.map((g) => {
      const items = g.items.filter((it) => {
        if (it.tag === 'cold' && !state.cold) return false;
        if (it.tag === 'kids' && !state.kids) return false;
        if (it.tag === 'dog' && !state.dog) return false;
        if (state.onlyUnchecked && state.checked[it.id]) return false;
        if (search) {
          const hay = `${it.label} ${getDynamicTip(it)} ${g.title}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });
      return { ...g, items };
    });

    if (state.customItems.length) {
      const customFiltered = state.customItems.filter((it) => {
        if (state.onlyUnchecked && state.checked[it.id]) return false;
        if (search && !it.label.toLowerCase().includes(search)) return false;
        return true;
      });
      groups.unshift({
        id: 'custom',
        title: 'Twoje własne rzeczy do zabrania',
        subtitle: 'Pozycje dopisane ręcznie przez Ciebie (zapisane w tej przeglądarce).',
        items: customFiltered,
        isCustom: true,
      });
    }
    return groups;
  }

  function getTotalChecklistStats() {
    let total = 0;
    let done = 0;
    DATA.CHECKLIST_GROUPS.forEach((g) => {
      g.items.forEach((it) => {
        if (it.tag === 'cold' && !state.cold) return;
        if (it.tag === 'kids' && !state.kids) return;
        if (it.tag === 'dog' && !state.dog) return;
        total += 1;
        if (state.checked[it.id]) done += 1;
      });
    });
    state.customItems.forEach((it) => {
      total += 1;
      if (state.checked[it.id]) done += 1;
    });
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function updateChecklistProgress() {
    const stats = getTotalChecklistStats();
    const numEl = $('#pc-progress-num');
    const lblEl = $('#pc-progress-label');
    const barEl = $('#pc-progress-fill');
    const badgeEl = $('#pc-tab-badge-check');

    if (numEl) numEl.textContent = `${stats.pct}%`;
    if (lblEl) {
      lblEl.textContent = stats.done === stats.total && stats.total > 0
        ? `Wszystko gotowe (${stats.done}/${stats.total}) — można wypływać!`
        : `Spakowano ${stats.done} z ${stats.total} pozycji`;
    }
    if (barEl) barEl.style.width = `${stats.pct}%`;
    if (badgeEl) badgeEl.textContent = `${stats.done}/${stats.total}`;
  }

  function renderChecklist() {
    const container = $('#pc-check-grid');
    if (!container) return;

    const crewCountEl = $('#pc-crew-count');
    if (crewCountEl) crewCountEl.textContent = `${state.crew} ${state.crew === 1 ? 'os.' : 'os.'}`;

    $$('[data-pack-toggle]').forEach((btn) => {
      const key = btn.dataset.packToggle;
      btn.setAttribute('aria-pressed', String(Boolean(state[key])));
    });

    const groups = getVisibleChecklistGroups();
    const openMap = {};
    $$('.pc-group', container).forEach((d) => {
      if (d.dataset.gid) openMap[d.dataset.gid] = d.open;
    });

    container.replaceChildren();
    let shownCount = 0;

    groups.forEach((g) => {
      if (g.items.length === 0) return;
      shownCount += g.items.length;
      const doneInGroup = g.items.filter((it) => Boolean(state.checked[it.id])).length;
      const details = document.createElement('details');
      details.className = 'pc-group' + (doneInGroup === g.items.length ? ' is-complete' : '');
      details.dataset.gid = g.id;
      details.open = openMap[g.id] !== undefined ? openMap[g.id] : true;

      const summary = document.createElement('summary');
      summary.innerHTML = `
        <span class="pc-group-title">${esc(g.title)}<span class="pc-group-sub">${esc(g.subtitle)}</span></span>
        <span class="pc-group-count">${doneInGroup}/${g.items.length}</span>
      `;
      details.append(summary);

      const ul = document.createElement('ul');
      ul.className = 'pc-check-list';
      g.items.forEach((it) => {
        const li = document.createElement('li');
        li.className = 'pc-check-item';
        const checked = Boolean(state.checked[it.id]);
        const qtyBadge = it.perCrew ? `<span class="pc-check-qty">${state.crew}×</span>` : '';
        const mustBadge = it.essential ? `<span class="pc-check-must">Ważne</span>` : '';
        const tip = getDynamicTip(it);

        const label = document.createElement('label');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = checked;
        cb.addEventListener('change', () => {
          if (cb.checked) state.checked[it.id] = true;
          else delete state.checked[it.id];
          saveState();
          updateChecklistProgress();
          const newDone = g.items.filter((x) => Boolean(state.checked[x.id])).length;
          const cnt = summary.querySelector('.pc-group-count');
          if (cnt) cnt.textContent = `${newDone}/${g.items.length}`;
          details.classList.toggle('is-complete', newDone === g.items.length);
          if (state.onlyUnchecked && cb.checked) renderChecklist();
        });

        const textWrap = document.createElement('span');
        textWrap.className = 'pc-check-text';
        textWrap.innerHTML = `
          <span class="pc-check-main">${esc(it.label)}${qtyBadge}${mustBadge}</span>
          ${tip ? `<span class="pc-check-tip">${esc(tip)}</span>` : ''}
        `;

        label.append(cb, textWrap);
        li.append(label);

        if (g.isCustom) {
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'pc-del-custom';
          del.setAttribute('aria-label', `Usuń „${it.label}”`);
          del.innerHTML = '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg>';
          del.addEventListener('click', () => {
            state.customItems = state.customItems.filter((x) => x.id !== it.id);
            delete state.checked[it.id];
            saveState();
            renderChecklist();
            showToast('Usunięto własną pozycję.');
          });
          li.append(del);
        }
        ul.append(li);
      });

      details.append(ul);
      container.append(details);
    });

    if (shownCount === 0) {
      const empty = document.createElement('div');
      empty.className = 'pc-card';
      empty.style.gridColumn = '1 / -1';
      empty.innerHTML = state.onlyUnchecked
        ? '<strong>Wszystkie widoczne pozycje są już spakowane!</strong><p class="pc-sec-sub">Wyłącz filtr „Tylko niezpakowane”, aby przejrzeć pełną listę.</p>'
        : '<strong>Brak wyników dla podanej frazy.</strong><p class="pc-sec-sub">Wyczyść pole wyszukiwania albo dopisz swoją rzecz powyżej.</p>';
      container.append(empty);
    }

    updateChecklistProgress();
  }

  function initChecklistControls() {
    $('#pc-crew-dec')?.addEventListener('click', () => {
      state.crew = Math.max(1, state.crew - 1);
      saveState();
      renderChecklist();
    });
    $('#pc-crew-inc')?.addEventListener('click', () => {
      const boat = getSelectedBoat();
      const max = boat ? boat.maxCrew : 10;
      state.crew = Math.min(max, state.crew + 1);
      saveState();
      renderChecklist();
    });

    $$('[data-pack-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.packToggle;
        state[key] = !state[key];
        saveState();
        renderChecklist();
      });
    });

    $('#pc-check-search')?.addEventListener('input', () => renderChecklist());

    $('#pc-custom-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#pc-custom-input');
      const val = (input?.value || '').trim();
      if (!val) return;
      state.customItems.unshift({
        id: 'usr-' + Date.now().toString(36),
        label: val,
      });
      input.value = '';
      saveState();
      renderChecklist();
      showToast(`Dodano do listy: ${val}`);
    });

    $('#pc-print-list')?.addEventListener('click', () => {
      $$('#pc-check-grid details').forEach((d) => { d.open = true; });
      window.print();
    });

    $('#pc-copy-list')?.addEventListener('click', () => {
      const boat = getSelectedBoat();
      const lines = [
        `CHECKLISTA NA REJS — LIK Czarter (Yacht Port Piękna Góra 4C)`,
        boat ? `Jacht: ${boat.model} nr ${boat.id} (${boat.hours})` : 'Port odbioru: Piękna Góra 4C, Giżycko',
        `Załoga: ${state.crew} os.`,
        '',
      ];
      getVisibleChecklistGroups().forEach((g) => {
        if (!g.items.length) return;
        lines.push(`▸ ${g.title.toUpperCase()}`);
        g.items.forEach((it) => {
          const mark = state.checked[it.id] ? '[x]' : '[ ]';
          const qty = it.perCrew ? ` (${state.crew}×)` : '';
          lines.push(`  ${mark} ${it.label}${qty}`);
        });
        lines.push('');
      });
      copyText(lines.join('\n'), 'Skopiowano checklistę — możesz wkleić na grupę załogi!');
    });

    const resetDialog = $('#pc-reset-dialog');
    $('#pc-reset-list')?.addEventListener('click', () => {
      if (resetDialog?.showModal) resetDialog.showModal();
    });
    resetDialog?.addEventListener('close', () => {
      const val = resetDialog.returnValue;
      resetDialog.returnValue = '';
      if (val === 'confirm') {
        state.checked = {};
        saveState();
        renderChecklist();
        showToast('Wyczyszczono odhaczone pozycje.');
      }
    });
  }

  // =========================================================================
  // 3. MODUŁ 2: MAPA PORTU (LEAFLET — YACHT PORT PIĘKNA GÓRA 4C)
  // =========================================================================
  let portMapObj = null;
  let portMarkers = {};

  function renderPortArrivalHint() {
    const el = $('#pc-port-hours-live');
    if (!el) return;
    const boat = getSelectedBoat();
    if (boat) {
      el.innerHTML = `Dla wybranego jachtu <strong>${esc(boat.model)} nr ${esc(boat.id)}</strong>: odbiór <strong>${esc(boat.pickup)}</strong>, zwrot <strong>${esc(boat.dropoff)}</strong> · ${esc(boat.fuelRule)}.`;
    } else {
      el.innerHTML = `Standardowo odbiór <strong>16:00–19:00</strong>, zwrot <strong>09:00–12:00</strong> (wszystkie 17 jachtów w Yacht Porcie Piękna Góra 4C).`;
    }
  }

  function renderPortZones(activeId = 'baza-lik') {
    const list = $('#pc-zone-list');
    if (!list) return;
    list.replaceChildren();
    DATA.PORT_ZONES.forEach((z) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pc-zone-btn' + (z.id === activeId ? ' is-active' : '');
      btn.style.setProperty('--zcol', z.color);
      btn.innerHTML = `
        <span class="pc-zone-num">${esc(z.num)}</span>
        <span class="pc-zone-body">
          <span class="pc-zone-badge">${esc(z.badge)}</span>
          <strong>${esc(z.title)}</strong>
          <p>${esc(z.summary)}</p>
          ${z.id === activeId ? `<span class="pc-zone-details">${z.details.map((d) => `<span>• ${esc(d)}</span>`).join('')}</span>` : ''}
        </span>
      `;
      btn.addEventListener('click', () => {
        renderPortZones(z.id);
        if (portMapObj) {
          portMapObj.flyTo(z.coords, z.zoom, { duration: 0.7 });
          portMarkers[z.id]?.openPopup();
        }
      });
      list.append(btn);
    });
  }

  function renderArrivalSteps() {
    const host = $('#pc-arrival-strip');
    if (!host) return;
    host.innerHTML = DATA.ARRIVAL_STEPS.map((s) => `
      <article class="pc-arrival-step">
        <span>${esc(s.step)}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.desc)}</p>
      </article>
    `).join('');
  }

  function ensurePortMap() {
    const host = $('#pc-port-map');
    if (!host || typeof L === 'undefined') return;
    if (portMapObj) {
      setTimeout(() => portMapObj.invalidateSize(), 120);
      return;
    }

    const map = L.map(host, {
      center: DATA.OWNER.coords,
      zoom: 15,
      scrollWheelZoom: false,
    });

    const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap · OpenSeaMap',
      maxZoom: 18,
    });
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri World Imagery',
      maxZoom: 18,
    });
    const sea = L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenSeaMap',
      maxZoom: 18,
      opacity: 0.9,
    });

    osm.addTo(map);
    sea.addTo(map);
    let current = osm;

    $$('[data-port-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.portLayer;
        map.removeLayer(current);
        current = mode === 'sat' ? sat : osm;
        current.addTo(map);
        if (mode === 'sat') map.removeLayer(sea);
        else if (!map.hasLayer(sea)) sea.addTo(map);
        $$('[data-port-layer]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    // Delikatne kierunki wyjścia z portu (Kanał Pięknej Góry -> północ, Tajty -> południe)
    L.polyline([
      [54.028967, 21.727695],
      [54.03035, 21.72911],
      [54.03089, 21.72891],
      [54.0328, 21.7302],
    ], { color: '#0d6e7a', weight: 4, dashArray: '6 7', opacity: 0.85 }).addTo(map);

    L.polyline([
      [54.028967, 21.727695],
      [54.02537, 21.73217],
      [54.02326, 21.73938],
    ], { color: '#c96f1b', weight: 4, dashArray: '6 7', opacity: 0.85 }).addTo(map);

    DATA.PORT_ZONES.forEach((z) => {
      const icon = L.divIcon({
        className: 'pc-pin-wrap',
        html: z.highlight
          ? `<div class="pc-pin pc-pin-base"><span>LIK</span></div>`
          : `<div class="pc-pin" style="--pin:${z.color}"><span>${z.num}</span></div>`,
        iconSize: z.highlight ? [42, 42] : [30, 30],
        iconAnchor: z.highlight ? [21, 21] : [15, 15],
      });
      const m = L.marker(z.coords, { icon, zIndexOffset: z.highlight ? 600 : 300 }).addTo(map);
      m.bindPopup(`<strong>${esc(z.title)}</strong><br><small style="color:#076f75;font-weight:700">${esc(z.badge)}</small><br>${esc(z.summary)}`);
      m.on('click', () => renderPortZones(z.id));
      portMarkers[z.id] = m;
    });

    portMarkers['baza-lik']?.openPopup();

    $('#pc-port-center')?.addEventListener('click', () => {
      map.flyTo(DATA.OWNER.coords, 16, { duration: 0.6 });
      portMarkers['baza-lik']?.openPopup();
      renderPortZones('baza-lik');
    });

    portMapObj = map;
    setTimeout(() => map.invalidateSize(), 180);
  }

  function initPortActions() {
    $('#pc-copy-gps')?.addEventListener('click', () => {
      copyText(`${DATA.OWNER.coordsText} (Yacht Port, Piękna Góra 4C, 11-500 Giżycko)`, 'Skopiowano współrzędne GPS portu!');
    });
  }

  // =========================================================================
  // 4. MODUŁ 3: TRASY WJM (LEAFLET + FILTRY + ANIMACJA JACHTU)
  // =========================================================================
  let routesMapObj = null;
  let routeGhostGroup = null;
  let routeActiveGroup = null;
  let routeBoatMarker = null;
  let routeAnimFrame = null;

  function getFilteredRoutes() {
    const f = state.routeFilter || 'all';
    if (f === 'all') return DATA.ROUTES;
    if (f === 'quiet') return DATA.ROUTES.filter((r) => r.quietZone);
    return DATA.ROUTES.filter((r) => r.durationGroup === f);
  }

  function stopRouteAnim() {
    if (routeAnimFrame) cancelAnimationFrame(routeAnimFrame);
    routeAnimFrame = null;
  }

  function makeRouteBoatIcon(color) {
    return L.divIcon({
      className: 'pc-boat-wrap',
      html: `<div class="pc-boat-icon" style="--pin:${color}"><svg viewBox="0 0 28 28" width="21" height="21" aria-hidden="true"><path d="M13 3L5 19h8V3z" fill="#fffdf3"/><path d="M15 6l7 13h-7V6z" fill="#ffba32"/><path d="M3 21h22l-3 4H6l-3-4z" fill="#092e39"/></svg></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
  }

  function animateRouteBoat(route) {
    stopRouteAnim();
    if (!routesMapObj || !routeActiveGroup) return;
    if (routeBoatMarker) routeActiveGroup.removeLayer(routeBoatMarker);
    const pts = route.track;
    if (pts.length < 2) return;

    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Math.hypot(pts[i + 1][0] - pts[i][0], (pts[i + 1][1] - pts[i][1]) * 0.59);
      segs.push({ a: pts[i], b: pts[i + 1], d });
      total += d;
    }
    routeBoatMarker = L.marker(pts[0], { icon: makeRouteBoatIcon(route.color), zIndexOffset: 1000 }).addTo(routeActiveGroup);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      routeBoatMarker.setLatLng(pts[pts.length - 1]);
      return;
    }

    const duration = 4800;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = p * p * (3 - 2 * p);
      let target = eased * total;
      let pos = pts[pts.length - 1];
      for (const s of segs) {
        if (target <= s.d || s === segs[segs.length - 1]) {
          const r = s.d ? Math.min(1, target / s.d) : 1;
          pos = [s.a[0] + (s.b[0] - s.a[0]) * r, s.a[1] + (s.b[1] - s.a[1]) * r];
          break;
        }
        target -= s.d;
      }
      routeBoatMarker.setLatLng(pos);
      if (p < 1) routeAnimFrame = requestAnimationFrame(step);
    }
    routeAnimFrame = requestAnimationFrame(step);
  }

  function renderRouteTabs() {
    const wrap = $('#pc-route-tabs');
    if (!wrap) return;
    const list = getFilteredRoutes();
    if (!list.some((r) => r.id === state.activeRoute) && list.length) {
      state.activeRoute = list[0].id;
    }
    wrap.replaceChildren();
    list.forEach((r) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pc-route-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(r.id === state.activeRoute));
      btn.innerHTML = `<i class="pc-route-dot" style="background:${r.color}" aria-hidden="true"></i>${esc(r.tab)} <small style="opacity:.78">(${esc(r.days)})</small>`;
      btn.addEventListener('click', () => selectRoute(r.id, true));
      wrap.append(btn);
    });
  }

  function selectRoute(routeId, shouldAnimate = false) {
    const route = DATA.ROUTES.find((r) => r.id === routeId) || DATA.ROUTES[0];
    state.activeRoute = route.id;
    saveState();
    renderRouteTabs();

    const hasQuietLabel = route.direction.toLowerCase().includes('strefa ciszy');
    $('#pc-route-kicker').textContent = route.direction + (route.quietZone && !hasQuietLabel ? ' · Strefa Ciszy' : '');
    $('#pc-route-title').textContent = route.title;
    $('#pc-route-meta').innerHTML = `
      <span><strong>Czas:</strong> ${esc(route.days)}</span>
      <span><strong>Dystans:</strong> ${esc(route.distance)}</span>
      <span><strong>Charakter:</strong> ${esc(route.level)}</span>
    `;
    $('#pc-route-summary').textContent = route.summary;
    $('#pc-route-tip').textContent = route.tip;

    const stopsEl = $('#pc-route-stops');
    stopsEl.replaceChildren();

    let markers = [];
    if (routesMapObj && routeGhostGroup && routeActiveGroup) {
      stopRouteAnim();
      routeGhostGroup.clearLayers();
      routeActiveGroup.clearLayers();

      DATA.ROUTES.forEach((r) => {
        if (r.id === route.id) return;
        const line = L.polyline(r.track, {
          color: '#4f7a82',
          weight: 3,
          opacity: 0.3,
          dashArray: '6 8',
        }).addTo(routeGhostGroup);
        line.bindTooltip(`${r.tab} (${r.days})`, { sticky: true });
        line.on('click', () => {
          state.routeFilter = 'all';
          $$('[data-route-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.routeFilter === 'all')));
          selectRoute(r.id, true);
        });
      });

      L.polyline(route.track, { color: '#ffffff', weight: 8, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }).addTo(routeActiveGroup);
      const activeLine = L.polyline(route.track, { color: route.color, weight: 4.5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(routeActiveGroup);

      route.waypoints.forEach((wp, idx) => {
        const icon = L.divIcon({
          className: 'pc-pin-wrap',
          html: idx === 0
            ? `<div class="pc-pin pc-pin-base"><span>LIK</span></div>`
            : `<div class="pc-pin" style="--pin:${route.color}"><span>${idx + 1}</span></div>`,
          iconSize: idx === 0 ? [42, 42] : [30, 30],
          iconAnchor: idx === 0 ? [21, 21] : [15, 15],
        });
        const m = L.marker(wp.coords, { icon, zIndexOffset: idx === 0 ? 500 : 200 + idx }).addTo(routeActiveGroup);
        m.bindPopup(`<strong>${esc(wp.name)}</strong><br><small style="color:#076f75;font-weight:700">${esc(wp.km)}</small><br>${esc(wp.desc)}`);
        markers.push(m);
      });

      routesMapObj.fitBounds(activeLine.getBounds(), { padding: [34, 34], maxZoom: 13 });

      if (shouldAnimate) {
        animateRouteBoat(route);
      } else {
        routeBoatMarker = L.marker(route.track[route.track.length - 1], {
          icon: makeRouteBoatIcon(route.color),
          zIndexOffset: 900,
        }).addTo(routeActiveGroup);
      }
    }

    route.waypoints.forEach((wp, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pc-stop-btn';
      btn.innerHTML = `
        <span class="pc-stop-num" style="--pin:${route.color}">${idx === 0 ? '★' : idx + 1}</span>
        <span><strong>${esc(wp.name)}</strong><small>${esc(wp.km)} · ${esc(wp.desc)}</small></span>
      `;
      btn.addEventListener('click', () => {
        if (!routesMapObj) return;
        routesMapObj.setView(wp.coords, Math.max(routesMapObj.getZoom(), 13), { animate: true });
        markers[idx]?.openPopup();
      });
      li.append(btn);
      stopsEl.append(li);
    });
  }

  function ensureRoutesMap() {
    const host = $('#pc-routes-map');
    if (!host || typeof L === 'undefined') return;
    if (routesMapObj) {
      setTimeout(() => routesMapObj.invalidateSize(), 120);
      return;
    }

    const map = L.map(host, {
      center: DATA.OWNER.coords,
      zoom: 11,
      scrollWheelZoom: false,
    });

    const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap · OpenSeaMap',
      maxZoom: 18,
    });
    const topo = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri · OpenSeaMap',
      maxZoom: 18,
    });
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri World Imagery',
      maxZoom: 18,
    });
    const sea = L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenSeaMap',
      maxZoom: 18,
      opacity: 0.92,
    });

    osm.addTo(map);
    sea.addTo(map);
    let current = osm;

    $$('[data-routes-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.routesLayer;
        map.removeLayer(current);
        current = mode === 'sat' ? sat : mode === 'topo' ? topo : osm;
        current.addTo(map);
        if (mode === 'sat') map.removeLayer(sea);
        else if (!map.hasLayer(sea)) sea.addTo(map);
        $$('[data-routes-layer]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    routeGhostGroup = L.layerGroup().addTo(map);
    routeActiveGroup = L.layerGroup().addTo(map);
    routesMapObj = map;

    selectRoute(state.activeRoute, false);

    $('#pc-route-play')?.addEventListener('click', () => {
      const r = DATA.ROUTES.find((x) => x.id === state.activeRoute) || DATA.ROUTES[0];
      animateRouteBoat(r);
    });

    $('#pc-route-all')?.addEventListener('click', () => {
      const allPts = DATA.ROUTES.flatMap((r) => r.track);
      map.fitBounds(L.latLngBounds(allPts), { padding: [26, 26] });
    });

    setTimeout(() => map.invalidateSize(), 180);
  }

  function initRoutesControls() {
    $$('[data-route-filter]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.routeFilter === state.routeFilter));
      btn.addEventListener('click', () => {
        state.routeFilter = btn.dataset.routeFilter;
        $$('[data-route-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const list = getFilteredRoutes();
        const nextId = list.some((r) => r.id === state.activeRoute) ? state.activeRoute : (list[0]?.id || DATA.ROUTES[0].id);
        selectRoute(nextId, false);
      });
    });

    const sheet = $('#pc-cheatsheet');
    if (sheet) {
      sheet.innerHTML = DATA.SKIPPER_CHEATSHEET.map((c) => `
        <details class="pc-faq-item">
          <summary>${esc(c.title)}</summary>
          <p>${esc(c.body)}</p>
        </details>
      `).join('');
    }

    renderRouteTabs();
  }

  // =========================================================================
  // 5. MODUŁ 4: AWARIE I USTERKI — DIAGNOSTYKA KROK PO KROKU + ESKALACJA
  // =========================================================================
  function isIssueApplicable(issue) {
    const boat = getSelectedBoat();
    if (!boat || !issue.requiresFeature) return 'yes';
    return boat.features[issue.requiresFeature] ? 'yes' : 'na';
  }

  function renderIssuesGrid() {
    const grid = $('#pc-issue-grid');
    if (!grid) return;
    const q = ($('#pc-issue-search')?.value || '').trim().toLowerCase();
    const filtered = DATA.TROUBLESHOOT_ISSUES.filter((it) => {
      if (!q) return true;
      const hay = `${it.title} ${it.shortHint} ${it.keywords} ${it.steps.map((s) => s.title).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    grid.replaceChildren();
    if (!filtered.length) {
      grid.innerHTML = `<div class="pc-card"><strong>Nie znaleziono pasującej usterki.</strong><p class="pc-sec-sub">Wyczyść wyszukiwanie lub zadzwoń pod numer ${DATA.OWNER.phoneShort}.</p></div>`;
      return;
    }

    filtered.forEach((issue) => {
      const app = isIssueApplicable(issue);
      const active = issue.id === state.activeIssue;
      const doneSteps = (state.diagChecked[issue.id] || []).length;
      const isSolved = Boolean(state.diagSolved[issue.id]);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pc-issue-tile' + (app === 'na' ? ' is-dimmed' : '');
      btn.setAttribute('aria-pressed', String(active));

      const boat = getSelectedBoat();
      let fitTag = '';
      if (boat) {
        if (app === 'na') fitTag = `<span class="pc-tag pc-tag-na">Brak na ${esc(boat.model)}</span>`;
        else if (issue.requiresFeature) fitTag = `<span class="pc-tag pc-tag-fit">Jest na Twoim jachcie</span>`;
      }
      const progressTag = isSolved
        ? `<span class="pc-tag pc-tag-fit">✓ Rozwiązano</span>`
        : doneSteps > 0
          ? `<span class="pc-tag">${doneSteps}/${issue.steps.length} sprawdzono</span>`
          : `<span class="pc-tag">${esc(issue.time)}</span>`;

      btn.innerHTML = `
        <span class="pc-issue-icon">${ICONS[issue.icon] || ICONS.bolt}</span>
        <span class="pc-issue-body">
          <strong>${esc(issue.title)}</strong>
          <p>${esc(issue.shortHint)}</p>
          <span class="pc-issue-tags">
            ${progressTag}
            ${issue.severity === 'high' ? '<span class="pc-tag pc-tag-high">Ważne BHP</span>' : ''}
            ${fitTag}
          </span>
        </span>
      `;
      btn.addEventListener('click', () => {
        state.activeIssue = issue.id;
        saveState();
        history.replaceState(null, '', `#awarie/${issue.id}`);
        renderIssuesGrid();
        renderDiagnosticWizard();
        if (window.innerWidth <= 1060) {
          $('#pc-wizard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      grid.append(btn);
    });
  }

  function buildEscalationSms(issue) {
    const boat = getSelectedBoat();
    const checkedIdx = state.diagChecked[issue.id] || [];
    const checkedLabels = issue.steps
      .map((s, idx) => (checkedIdx.includes(idx) ? `${idx + 1}. ${s.title.replace(/^KROK \d+:\s*/i, '')}` : null))
      .filter(Boolean);

    const lines = [
      'Dzień dobry, zgłaszam usterkę na jachcie LIK Czarter.',
      `Jacht: ${boat ? `${boat.model} (nr ${boat.id})` : 'proszę uzupełnić nazwę/nr jachtu'}`,
      `Problem: ${issue.title}`,
      checkedLabels.length
        ? `Sprawdzone kroki (${checkedLabels.length}/${issue.steps.length}): ${checkedLabels.join('; ')}`
        : 'Sprawdzone kroki: pilne zgłoszenie / czerwona flaga',
    ];
    if (state.diagLocation.trim()) lines.push(`Pozycja / port: ${state.diagLocation.trim()}`);
    if (state.diagNote.trim()) lines.push(`Uwagi: ${state.diagNote.trim()}`);
    return lines.join('\n');
  }

  function updateEscalationOutputs(issue) {
    const smsText = buildEscalationSms(issue);
    const preview = $('#pc-sms-preview');
    const smsBtn = $('#pc-send-sms');
    const mailBtn = $('#pc-send-mail');
    if (preview) preview.value = smsText;
    if (smsBtn) smsBtn.href = buildSmsHref(DATA.OWNER.smsNumber, smsText);
    if (mailBtn) mailBtn.href = 'mailto:biuro@lik-czarter.pl?subject=' + encodeURIComponent('Zgłoszenie usterki — ' + issue.title) + '&body=' + encodeURIComponent(smsText);
  }

  function renderDiagnosticWizard() {
    const host = $('#pc-wizard');
    if (!host) return;
    const issue = DATA.TROUBLESHOOT_ISSUES.find((x) => x.id === state.activeIssue) || DATA.TROUBLESHOOT_ISSUES[0];
    const boat = getSelectedBoat();
    const checkedIdx = Array.isArray(state.diagChecked[issue.id]) ? state.diagChecked[issue.id] : [];
    const allChecked = checkedIdx.length === issue.steps.length;
    const solved = Boolean(state.diagSolved[issue.id]);
    const app = isIssueApplicable(issue);

    host.innerHTML = `
      <div class="pc-wizard-head">
        <div class="pc-wizard-kicker">
          <span>Diagnostyka krok po kroku · ${esc(issue.time)}</span>
          ${boat ? `<span>Wybrany jacht: ${esc(boat.model)} nr ${esc(boat.id)}</span>` : '<span>Wszystkie jachty LIK</span>'}
        </div>
        <h3>${esc(issue.title)}</h3>
        <p class="pc-wizard-intro">${esc(issue.intro)}</p>
        ${app === 'na' && boat ? `<p class="pc-route-tip" style="margin-top:6px"><strong>Uwaga:</strong> według specyfikacji oferty nr ${esc(boat.id)} jacht <strong>${esc(boat.model)}</strong> nie posiada tego elementu wyposażenia. Poniższa instrukcja pozostaje dostępna informacyjnie.</p>` : ''}
      </div>

      <div>
        <div class="pc-stage-title">
          <span class="pc-stage-self">Etap 1 · Sprawdź samodzielnie przed telefonem</span>
          <span class="pc-stage-counter" id="pc-step-counter">${checkedIdx.length} z ${issue.steps.length} sprawdzone</span>
        </div>
      </div>

      <div class="pc-step-list" id="pc-step-list"></div>

      ${solved ? `
        <div class="pc-solved-banner" role="status">
          <strong>✓ Świetnie! Problem rozwiązany na pokładzie bez wzywania serwisu.</strong>
          <p>${esc(issue.solvedTip)}</p>
          <div><button type="button" class="pc-btn-sm pc-btn-gold" id="pc-unsolve-btn">Wróć do diagnostyki</button></div>
        </div>
      ` : `
        <div class="pc-resolve-row">
          <p>Udało się uruchomić po sprawdzeniu kroków?</p>
          <button type="button" class="pc-btn-sm pc-btn-ok" id="pc-solve-btn">✓ Działa! Problem rozwiązany</button>
        </div>
      `}

      <div class="pc-redflags">
        <h4>Etap 2 · Czerwone flagi — PRZERWIJ i dzwoń od razu</h4>
        <ul>${issue.redFlags.map((rf) => `<li>${esc(rf)}</li>`).join('')}</ul>
      </div>

      <div class="pc-escalate ${allChecked ? 'is-ready' : ''}" id="pc-escalate-box">
        <span class="pc-escalate-badge" id="pc-escalate-badge">
          ${allChecked ? '✓ Kroki sprawdzone — teraz powiadom armatora' : 'Etap 3 · Kiedy powiadomić armatora'}
        </span>
        <h4 id="pc-escalate-title">${allChecked ? 'Zgłoś usterkę do LIK Czarter' : 'Kiedy zadzwonić do serwisu?'}</h4>
        <p>${esc(issue.callWhen)}</p>

        <div class="pc-report-fields">
          <label>Twoja lokalizacja / port / jezioro (opcjonalnie)
            <input type="text" id="pc-diag-loc" placeholder="np. Sztynort keja główna lub środek Kisajna" value="${esc(state.diagLocation)}">
          </label>
          <button type="button" class="pc-btn-sm pc-btn-gold" id="pc-diag-gps">Pobierz GPS</button>
        </div>

        <label class="pc-report-note">Krótki opis / kod błędu (opcjonalnie)
          <input type="text" id="pc-diag-note" placeholder="np. słychać tylko kliknięcie, miga 3 razy dioda" value="${esc(state.diagNote)}">
        </label>

        <label class="pc-report-note">Gotowy raport SMS (zawiera już sprawdzone kroki!)
          <textarea id="pc-sms-preview" class="pc-sms-preview" readonly></textarea>
        </label>

        <div class="pc-escalate-actions">
          <a class="pc-btn-sm pc-btn-gold" href="${DATA.OWNER.phoneHref}">Zadzwoń · ${DATA.OWNER.phoneShort}</a>
          <div class="lk-split-cta lk-split-pill" style="flex:1 1 280px" role="group" aria-label="Wyślij zgłoszenie SMS lub e-mail">
            <a class="lk-split-half lk-split-sms" id="pc-send-sms" href="${DATA.OWNER.phoneHref}" style="min-height:44px;font-size:.88rem">Wyślij SMS</a>
            <a class="lk-split-half lk-split-mail" id="pc-send-mail" href="mailto:biuro@lik-czarter.pl" style="min-height:44px;font-size:.88rem">Wyślij e-mail</a>
          </div>
          <button type="button" class="pc-btn-sm pc-btn-ghost" id="pc-copy-sms">Kopiuj treść</button>
        </div>
        <span class="pc-status-line" id="pc-diag-status" role="status"></span>
      </div>
    `;

    const listEl = $('#pc-step-list', host);
    issue.steps.forEach((step, idx) => {
      const box = document.createElement('div');
      box.className = 'pc-diag-step';
      const label = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = checkedIdx.includes(idx);
      cb.addEventListener('change', () => {
        const set = new Set(state.diagChecked[issue.id] || []);
        if (cb.checked) set.add(idx);
        else set.delete(idx);
        state.diagChecked[issue.id] = [...set].sort((a, b) => a - b);
        if (state.diagSolved[issue.id] && !cb.checked) delete state.diagSolved[issue.id];
        saveState();

        const nowCount = state.diagChecked[issue.id].length;
        const all = nowCount === issue.steps.length;
        const cnt = $('#pc-step-counter');
        if (cnt) cnt.textContent = `${nowCount} z ${issue.steps.length} sprawdzone`;
        const escBox = $('#pc-escalate-box');
        const escBadge = $('#pc-escalate-badge');
        const escTitle = $('#pc-escalate-title');
        if (escBox) escBox.classList.toggle('is-ready', all);
        if (escBadge) {
          escBadge.textContent = all
            ? '✓ Kroki sprawdzone — teraz powiadom armatora'
            : 'Etap 3 · Kiedy powiadomić armatora';
        }
        if (escTitle) {
          escTitle.textContent = all
            ? 'Zgłoś usterkę do LIK Czarter'
            : 'Kiedy zadzwonić do serwisu?';
        }
        updateEscalationOutputs(issue);
        renderIssuesGrid();
      });

      const body = document.createElement('span');
      body.className = 'pc-diag-step-body';
      body.innerHTML = `
        <strong>${idx + 1}. ${esc(step.title)}</strong>
        <p>${esc(step.detail)}</p>
        <span class="pc-diag-why">Dlaczego warto sprawdzić: ${esc(step.why)}</span>
      `;
      label.append(cb, body);
      box.append(label);
      listEl.append(box);
    });

    $('#pc-solve-btn', host)?.addEventListener('click', () => {
      state.diagSolved[issue.id] = true;
      saveState();
      renderIssuesGrid();
      renderDiagnosticWizard();
      showToast('Super — problem rozwiązany na pokładzie!');
    });

    $('#pc-unsolve-btn', host)?.addEventListener('click', () => {
      delete state.diagSolved[issue.id];
      saveState();
      renderIssuesGrid();
      renderDiagnosticWizard();
    });

    $('#pc-diag-loc', host)?.addEventListener('input', (e) => {
      state.diagLocation = e.target.value;
      saveState();
      updateEscalationOutputs(issue);
    });

    $('#pc-diag-note', host)?.addEventListener('input', (e) => {
      state.diagNote = e.target.value;
      saveState();
      updateEscalationOutputs(issue);
    });

    $('#pc-diag-gps', host)?.addEventListener('click', () => {
      const status = $('#pc-diag-status', host);
      if (!navigator.geolocation) {
        if (status) status.textContent = 'Przeglądarka nie udostępnia GPS — wpisz nazwę jeziora lub portu.';
        return;
      }
      if (status) status.textContent = 'Pobieranie pozycji GPS...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
          state.diagLocation = `GPS ${coords}`;
          saveState();
          const locInput = $('#pc-diag-loc', host);
          if (locInput) locInput.value = state.diagLocation;
          updateEscalationOutputs(issue);
          if (status) status.textContent = `Dodano pozycję GPS: ${coords}`;
        },
        () => {
          if (status) status.textContent = 'Brak zgody na lokalizację — wpisz ręcznie nazwę jeziora lub portu.';
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });

    $('#pc-copy-sms', host)?.addEventListener('click', () => {
      copyText(buildEscalationSms(issue), 'Skopiowano zgłoszenie.');
    });

    updateEscalationOutputs(issue);
  }

  function initTroubleshooting() {
    $('#pc-issue-search')?.addEventListener('input', () => renderIssuesGrid());
    renderIssuesGrid();
    renderDiagnosticWizard();
  }

  // =========================================================================
  // 6. OKNO SOS / KONTAKT Z ARMATOREM + FALLBACK closedby="any" DLA SAFARI
  // =========================================================================
  function initDialogs() {
    const sosDialog = $('#pc-sos-dialog');
    $$('[data-open-sos]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (sosDialog?.showModal) sosDialog.showModal();
      });
    });

    $('#pc-sos-gps-btn')?.addEventListener('click', () => {
      const out = $('#pc-sos-gps-out');
      if (!navigator.geolocation) {
        if (out) out.textContent = 'Twoja przeglądarka nie obsługuje GPS. Podaj nazwę jeziora i najbliższy charakterystyczny punkt.';
        return;
      }
      if (out) out.textContent = 'Ustalanie dokładnych współrzędnych...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const txt = `${pos.coords.latitude.toFixed(5)} N, ${pos.coords.longitude.toFixed(5)} E (±${Math.round(pos.coords.accuracy)} m)`;
          if (out) out.innerHTML = `<strong>Twoja pozycja:</strong> ${esc(txt)}`;
        },
        () => {
          if (out) out.textContent = 'Nie udało się pobrać GPS (sprawdź uprawnienia lokalizacji w telefonie).';
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });

    // MWG fallback dla Safari bez natywnego dialog[closedby="any"]
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      $$('dialog[closedby="any"]').forEach((dialog) => {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) dialog.close();
        });
      });
    }
  }

  // =========================================================================
  // START APLIKACJI
  // =========================================================================
  populateBoatSelector();
  renderBoatContext();
  initChecklistControls();
  renderChecklist();
  renderPortArrivalHint();
  renderPortZones('baza-lik');
  renderArrivalSteps();
  initPortActions();
  initRoutesControls();
  initTroubleshooting();
  initDialogs();
  initTabs();
})();
