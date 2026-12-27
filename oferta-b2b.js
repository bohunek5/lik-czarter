'use strict';
(() => {
  const PHONE = ['+48', '668', '477', '351'].join('');
  const EMAIL = ['biuro', 'lik-czarter.pl'].join('@');
  const fmt = n => Math.round(n).toLocaleString('pl-PL').replace(/\u00a0/g, ' ') + ' zł';
  const makeSmsHref = msg => {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return `sms:${PHONE}${ios ? '&' : '?'}body=${encodeURIComponent(msg)}`;
  };
  const makeMailHref = (subject, msg) =>
    `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;

  function bindCopy(btnId, textEl, statusId) {
    const btn = document.getElementById(btnId);
    const st = document.getElementById(statusId);
    if (!btn || !textEl) return;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(textEl.value);
        if (st) st.textContent = 'Skopiowano gotową wiadomość do schowka.';
      } catch {
        textEl.select();
        document.execCommand('copy');
        if (st) st.textContent = 'Zaznaczono tekst — wklej w SMS na 668 477 351.';
      }
      setTimeout(() => { if (st) st.textContent = ''; }, 3200);
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     1. KALKULATOR POŚREDNICTWA JACHTÓW (/posrednictwo-jachtow-mazury/)
     ══════════════════════════════════════════════════════════════════════════ */
  const bClass = document.getElementById('pos-class');
  const bWeeks = document.getElementById('pos-weeks');
  if (bClass && bWeeks) {
    const RATES = {
      small:  { label: 'Jacht 21–24 stopy (np. Phobos 21, Solina 22, Antila 24.4)', low: 2150, high: 2950 },
      medium: { label: 'Jacht 25–27 stóp (np. Phobos 25, Sedna 26, Antila 26cc/27)', low: 3150, high: 4300 },
      large:  { label: 'Jacht 28–33 stopy (np. Antila 30, Maxus 33.1 RS, Cobra 33)', low: 4600, high: 6250 },
    };
    const weeksOut = document.getElementById('pos-weeks-out');
    const revBig = document.getElementById('pos-rev-big');
    const revRows = document.getElementById('pos-rev-rows');
    const modelInput = document.getElementById('pos-model-name');
    const smsArea = document.getElementById('pos-sms-text');
    const smsLink = document.getElementById('pos-sms-link');
    const mailLink = document.getElementById('pos-mail-link');
    const chkTech = document.getElementById('pos-opt-tech');
    const chkWinter = document.getElementById('pos-opt-winter');
    const chkOwner = document.getElementById('pos-opt-owner');

    function updateBrokerCalc() {
      const cfg = RATES[bClass.value] || RATES.medium;
      const w = Number(bWeeks.value) || 12;
      if (weeksOut) weeksOut.textContent = `${w} tyg. (${w * 7} dób)`;
      const minGross = cfg.low * w;
      const maxGross = cfg.high * w;
      if (revBig) revBig.textContent = `${fmt(minGross)} – ${fmt(maxGross)}`;

      const opts = [];
      if (chkTech && chkTech.checked) opts.push('opieka techniczna i serwis na szlaku');
      if (chkWinter && chkWinter.checked) opts.push('zimowanie i slipowanie');
      if (chkOwner && chkOwner.checked) opts.push('zarezerwowane tygodnie własne właściciela');

      if (revRows) {
        revRows.innerHTML =
          `<div><span>Klasa jednostki</span><strong>${bClass.options[bClass.selectedIndex].text.split(/[·(]/)[0].trim()}</strong></div>` +
          `<div><span>Szacowana liczba dób w sezonie</span><strong>${w * 7} dób (V–IX)</strong></div>` +
          `<div><span>Średnia stawka tygodniowa</span><strong>${fmt(cfg.low)} – ${fmt(cfg.high)}</strong></div>` +
          `<div><span>Port bazowy i wydania</span><strong>Yacht Port Piękna Góra 4C</strong></div>`;
      }

      const customModel = (modelInput && modelInput.value.trim()) || cfg.label;
      const msg =
        `Dzień dobry, interesuje mnie przekazanie jachtu w pośrednictwo LIK Czarter (Piękna Góra 4C).\n` +
        `Jacht: ${customModel}.\n` +
        `Planowana dostępność: ok. ${w} tygodni w sezonie.\n` +
        (opts.length ? `Zakres: ${opts.join(', ')}.\n` : '') +
        `Proszę o kontakt w sprawie warunków współpracy.`;
      if (smsArea) smsArea.value = msg;
      if (smsLink) smsLink.href = makeSmsHref(msg);
      if (mailLink) mailLink.href = makeMailHref(`Pośrednictwo jachtu — ${customModel}`, msg);
    }
    if (smsArea) {
      smsArea.addEventListener('input', () => {
        if (smsLink) smsLink.href = makeSmsHref(smsArea.value);
        if (mailLink) mailLink.href = makeMailHref('Pośrednictwo jachtu — LIK Czarter Piękna Góra', smsArea.value);
      });
    }

    [bClass, bWeeks, modelInput, chkTech, chkWinter, chkOwner].forEach(el => {
      if (el) el.addEventListener('input', updateBrokerCalc);
      if (el) el.addEventListener('change', updateBrokerCalc);
    });
    bindCopy('pos-copy-btn', smsArea, 'pos-copy-status');
    updateBrokerCalc();
  }

  /* ══════════════════════════════════════════════════════════════════════════
     2. INTERAKTYWNE STUDIO BRANDINGU NA JACHCIE (/reklama-na-jachtach/)
     ══════════════════════════════════════════════════════════════════════════ */
  const adBrandInput = document.getElementById('ad-brand-name');
  const adFleetRange = document.getElementById('ad-fleet-count');
  if (adBrandInput && adFleetRange) {
    const ZONES = {
      sail:  { name: 'Żagle (grot i fok)', reach: 9500, tech: 'nadruk ploterem, malowanie ręczne lub wyklejanie', where: 'widoczna z dużej odległości na wodzie' },
      hull:  { name: 'Burty kadłuba', reach: 8200, tech: 'wyklejanie folią wylewaną marine', where: 'widoczna 24/7 na wodzie i przy kei' },
      flag:  { name: 'Flagi na maszcie', reach: 4400, tech: 'oflagowanie reklamowe odporne na wiatr', where: 'widoczne ponad linią marin i zatok' },
      tent:  { name: 'Daszek (tent)', reach: 5100, tech: 'nadruk wodoodporny na tkaninie tentowej', where: 'widoczna z kei i tawern podczas postoju' },
      lazy:  { name: 'Pokrowiec (lazy jack)', reach: 3800, tech: 'trwałe znakowanie na pokrowcu bomu', where: 'widoczna przy wejściu do portu i w marinie' },
    };

    const state = {
      brand: 'TWOJA MARKA',
      color: '#df8816',
      accentText: '#ffffff',
      zones: { sail: true, hull: true, flag: true, tent: false, lazy: true },
      yachts: 3,
      seasons: 1,
    };

    const yachtsOut = document.getElementById('ad-fleet-out');
    const seasonSel = document.getElementById('ad-seasons');
    const reachBig = document.getElementById('ad-reach-big');
    const resRows = document.getElementById('ad-res-rows');
    const smsArea = document.getElementById('ad-sms-text');
    const smsLink = document.getElementById('ad-sms-link');
    const mailLink = document.getElementById('ad-mail-link');
    const focusInfo = document.getElementById('ad-focus-info');

    const pillBtns = [...document.querySelectorAll('[data-ad-zone]')];
    const svgZones = [...document.querySelectorAll('[data-svg-zone]')];
    const swatches = [...document.querySelectorAll('[data-ad-color]')];

    function renderYachtPreview() {
      const text = (state.brand || 'TWOJA MARKA').toUpperCase().slice(0, 18);
      document.querySelectorAll('[data-brand-text]').forEach(el => {
        el.textContent = text;
      });
      document.querySelectorAll('[data-brand-fill]').forEach(el => {
        el.setAttribute('fill', state.color);
      });
      document.querySelectorAll('[data-brand-stroke]').forEach(el => {
        el.setAttribute('stroke', state.color);
      });

      svgZones.forEach(el => {
        const z = el.dataset.svgZone;
        el.classList.toggle('is-off', !state.zones[z]);
      });
      pillBtns.forEach(btn => {
        const z = btn.dataset.adZone;
        btn.setAttribute('aria-pressed', String(!!state.zones[z]));
      });

      const activeKeys = Object.keys(ZONES).filter(k => state.zones[k]);
      const perYachtReach = activeKeys.reduce((s, k) => s + ZONES[k].reach, 0);
      const totalReach = perYachtReach * state.yachts * state.seasons;
      const totalDays = state.yachts * 120 * state.seasons;

      if (yachtsOut) yachtsOut.textContent = `${state.yachts} ${state.yachts === 1 ? 'jacht' : state.yachts < 5 ? 'jachty' : 'jachtów'}`;
      if (reachBig) {
        reachBig.textContent = activeKeys.length
          ? `ok. ${Math.round(totalReach / 1000)} tys. kontaktów`
          : 'Wybierz min. 1 powierzchnię';
      }

      if (resRows) {
        resRows.innerHTML =
          `<div><span>Wybrane nośniki (${activeKeys.length}/5)</span><strong>${activeKeys.length ? activeKeys.map(k => ZONES[k].name.split(' ')[0]).join(', ') : 'brak'}</strong></div>` +
          `<div><span>Skala ekspozycji</span><strong>${state.yachts} szt. · ${totalDays} dni na wodzie</strong></div>` +
          `<div><span>Zasięg geograficzny</span><strong>Giżycko · Mamry · Mikołajki · Śniardwy</strong></div>` +
          `<div><span>Obsługa od A do Z</span><strong>Projekt, montaż i zdjęcia z wody</strong></div>`;
      }

      const activeNames = activeKeys.map(k => ZONES[k].name).join(', ') || 'do ustalenia';
      const msg =
        `Dzień dobry, proszę o indywidualną wycenę reklamy na jachtach LIK Czarter (Piękna Góra).\n` +
        `Marka: ${text}.\n` +
        `Nośniki: ${activeNames}.\n` +
        `Liczba jachtów: ${state.yachts} szt., okres: ${state.seasons === 1 ? '1 sezon' : state.seasons + ' sezony'}.\n` +
        `Proszę o kontakt zwrotny.`;
      if (smsArea) smsArea.value = msg;
      if (smsLink) smsLink.href = makeSmsHref(msg);
      if (mailLink) mailLink.href = makeMailHref(`Reklama na jachtach — ${text} (${state.yachts} szt.)`, msg);
    }
    if (smsArea) {
      smsArea.addEventListener('input', () => {
        if (smsLink) smsLink.href = makeSmsHref(smsArea.value);
        if (mailLink) mailLink.href = makeMailHref('Reklama na jachtach — zapytanie o wycenę', smsArea.value);
      });
    }

    function toggleZone(z) {
      if (!ZONES[z]) return;
      state.zones[z] = !state.zones[z];
      if (focusInfo) {
        focusInfo.textContent = state.zones[z]
          ? `Włączono: ${ZONES[z].name} — ${ZONES[z].where} (${ZONES[z].tech}).`
          : `Wyłączono: ${ZONES[z].name}. Kliknij ponownie, aby przywrócić.`;
      }
      renderYachtPreview();
    }

    pillBtns.forEach(btn => btn.addEventListener('click', () => toggleZone(btn.dataset.adZone)));
    svgZones.forEach(el => {
      el.addEventListener('click', () => toggleZone(el.dataset.svgZone));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleZone(el.dataset.svgZone);
        }
      });
    });

    swatches.forEach(sw => {
      sw.addEventListener('click', () => {
        state.color = sw.dataset.adColor;
        swatches.forEach(s => s.setAttribute('aria-pressed', String(s === sw)));
        renderYachtPreview();
      });
    });

    adBrandInput.addEventListener('input', () => {
      state.brand = adBrandInput.value.trim() || 'TWOJA MARKA';
      renderYachtPreview();
    });
    adFleetRange.addEventListener('input', () => {
      state.yachts = Number(adFleetRange.value) || 1;
      renderYachtPreview();
    });
    if (seasonSel) {
      seasonSel.addEventListener('change', () => {
        state.seasons = Number(seasonSel.value) || 1;
        renderYachtPreview();
      });
    }

    bindCopy('ad-copy-btn', smsArea, 'ad-copy-status');
    renderYachtPreview();
  }
})();
