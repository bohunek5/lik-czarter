'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const typeEl = $('sea-type');
  const regionEl = $('sea-region');
  const seasonEl = $('sea-season');
  const crewEl = $('sea-crew');
  const crewOut = $('sea-crew-out');
  const noteEl = $('sea-note');
  const optJsm = $('sea-opt-jsm');
  const optFirst = $('sea-opt-first');
  const optOpinion = $('sea-opt-opinion');
  const bigEl = $('sea-profile-big');
  const rowsEl = $('sea-res-rows');
  const previewEl = $('sea-sms-text');
  const smsLink = $('sea-sms-link');
  const mailLink = $('sea-mail-link');
  const copyBtn = $('sea-copy-btn');
  const statusEl = $('sea-copy-status');
  if (!typeEl || !regionEl || !crewEl || !previewEl) return;

  const PROFILES = {
    staz: {
      label: 'Rejs stażowy na godziny morskie (JSM)',
      headline: '7–14 dni · ok. 80–160 h stażu',
      hours: 'Wpis do karty + oficjalna opinia z rejsu (PZŻ)',
      yacht: 'Jacht morski 38–46 stóp (skipper / kapitan)',
      scope: 'Wachty, nawigacja, manewry portowe, VHF/AIS'
    },
    baltyk: {
      label: 'Rejs po Bałtyku (Bornholm / Szwecja / Zatoka)',
      headline: '4–7 dni · prawdziwa żegluga bałtycka',
      hours: 'Możliwość zaliczenia godzin stażowych',
      yacht: 'Dzielny jacht pełnomorski z pełnym wyposażeniem',
      scope: 'Bornholm, Christiansø, Karlskrona, Hel, Gdańsk'
    },
    med: {
      label: 'Chorwacja, Grecja i ciepłe morza',
      headline: '7–14 dni · słońce, zatoki i wyspy',
      hours: 'Relaks + praktyka manewrów i kotwiczenia',
      yacht: 'Komfortowy jacht 3–5 kabinowy z armatorem / skipperem',
      scope: 'Adriatyk (Dalmacja / Kornaty), Cyklady, Morze Jońskie'
    },
    grupa: {
      label: 'Rejs prywatny / firmowy na wyłączność',
      headline: 'Indywidualny termin i trasa dla ekipy',
      hours: 'Jacht na wyłączność z doświadczonym kapitanem',
      yacht: 'Dobór jachtu dokładnie pod wielkość grupy',
      scope: 'Bałtyk, Chorwacja lub Grecja — plan szyty na miarę'
    }
  };

  function pluralPeople(n) {
    if (n === 1) return '1 osoba (pojedyncza koja)';
    if (n >= 2 && n <= 4) return n + ' osoby';
    return n + ' osób';
  }

  const PHONE = ['+48', '668', '477', '351'].join('');
  const EMAIL = ['biuro', 'lik-czarter.pl'].join('@');

  function smsHref(text) {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return 'sms:' + PHONE + (ios ? '&' : '?') + 'body=' + encodeURIComponent(text);
  }

  function mailHref(subject, text) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
  }

  function sync() {
    const profile = PROFILES[typeEl.value] || PROFILES.staz;
    const region = regionEl.selectedOptions[0]?.textContent || 'Do ustalenia';
    const season = seasonEl.selectedOptions[0]?.textContent || 'Do ustalenia';
    const crew = Number(crewEl.value) || 1;
    crewOut.textContent = pluralPeople(crew);

    const extras = [];
    if (optJsm?.checked) extras.push('zbieram godziny do patentu JSM');
    if (optOpinion?.checked) extras.push('potrzebna opinia z rejsu');
    if (optFirst?.checked) extras.push('pierwszy rejs morski');

    bigEl.textContent = profile.headline;
    rowsEl.innerHTML =
      `<div><span>Rodzaj rejsu</span><strong>${profile.label}</strong></div>` +
      `<div><span>Wybrany akwen</span><strong>${region}</strong></div>` +
      `<div><span>Liczba miejsc</span><strong>${pluralPeople(crew)}</strong></div>` +
      `<div><span>Jednostka</span><strong>${profile.yacht}</strong></div>` +
      `<div><span>Dokumenty / praktyka</span><strong>${profile.hours}</strong></div>`;

    const lines = [
      'Dzień dobry, pytam o wolne terminy na rejs morski / stażowy w LIK Czarter.',
      'Rodzaj: ' + profile.label,
      'Akwen: ' + region,
      'Termin: ' + season,
      'Załoga: ' + pluralPeople(crew)
    ];
    if (extras.length) lines.push('Szczegóły: ' + extras.join(', '));
    const note = noteEl?.value.trim();
    if (note) lines.push('Uwagi: ' + note);
    lines.push('Proszę o informację o najbliższych terminach i kosztach.');

    const msg = lines.join('\n');
    previewEl.value = msg;
    smsLink.href = smsHref(msg);
    mailLink.href = mailHref('Zapytanie: ' + profile.label + ' (' + season + ')', msg);
  }

  for (const el of [typeEl, regionEl, seasonEl, crewEl, noteEl, optJsm, optFirst, optOpinion]) {
    if (!el) continue;
    el.addEventListener('input', sync);
    el.addEventListener('change', sync);
  }

  previewEl.addEventListener('input', () => {
    const profile = PROFILES[typeEl.value] || PROFILES.staz;
    smsLink.href = smsHref(previewEl.value);
    mailLink.href = mailHref('Zapytanie: ' + profile.label, previewEl.value);
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(previewEl.value);
      statusEl.textContent = 'Skopiowano treść zapytania. Możesz wkleić ją w SMS lub e-mail.';
    } catch {
      previewEl.focus();
      previewEl.select();
      statusEl.textContent = 'Zaznaczono tekst — użyj Kopiuj.';
    }
  });

  sync();
})();
