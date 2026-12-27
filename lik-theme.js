'use strict';
/**
 * Przełącznik trybu Dzień / Noc dla LIK Czarter (Modern Web Guidance: dark-mode-toggle + color-scheme).
 * - Dwustanowy przełącznik (System <-> Override), bez wymuszania na sztywno, gdy wraca do preferencji OS.
 * - Aktualizuje <meta name="color-scheme">, data-theme (fallback) i <meta name="theme-color">.
 * - Synchronizuje zmianę między otwartymi kartami (zdarzenie storage) oraz reaguje na zmiany OS.
 */
(() => {
  const STORAGE_KEY = 'color-scheme';
  const mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getMeta() {
    let m = document.querySelector('meta[name="color-scheme"]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'color-scheme';
      m.content = 'light dark';
      document.head.append(m);
    }
    return m;
  }

  function readStored() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  }

  function writeStored(val) {
    try {
      if (val === 'light' || val === 'dark') localStorage.setItem(STORAGE_KEY, val);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* Prywatny tryb / zablokowany storage — motyw i tak zadziała w bieżącej karcie */
    }
  }

  function systemScheme() {
    return mql && mql.matches ? 'dark' : 'light';
  }

  function resolvedScheme() {
    return readStored() || systemScheme();
  }

  function syncDocument(animate) {
    const stored = readStored();
    const effective = stored || systemScheme();
    const meta = getMeta();
    const nextMeta = stored || 'light dark';
    if (meta.content !== nextMeta) meta.content = nextMeta;

    if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('lk-theme-anim');
      clearTimeout(syncDocument._t);
      syncDocument._t = setTimeout(() => document.documentElement.classList.remove('lk-theme-anim'), 380);
    }

    document.documentElement.dataset.theme = effective;
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.content = effective === 'dark' ? '#07171f' : '#092e39';

    const btn = document.getElementById('lk-theme-btn');
    if (btn) {
      const isDark = effective === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      const label = isDark ? 'Tryb nocny — przełącz na dzień' : 'Tryb dzienny — przełącz na noc';
      btn.setAttribute('aria-label', label);
      btn.title = label;
    }
  }

  function toggleTheme() {
    const current = resolvedScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const sys = systemScheme();
    if (target === sys) writeStored(null);
    else writeStored(target);
    syncDocument(true);
  }

  function compactMobilePhone() {
    const span = document.querySelector('#gora .head-links .call > span');
    if (!span || span.querySelector('.lk-tel-cc')) return;
    const txt = span.textContent || '';
    const m = txt.match(/^(\+48\s+)(.+)$/);
    if (m) {
      span.innerHTML = `<span class="lk-tel-cc">${m[1]}</span>${m[2]}`;
    }
  }

  function mountToggle() {
    if (document.getElementById('lk-theme-btn')) return;
    const links = document.querySelector('#gora .head-links');
    if (!links) return;

    compactMobilePhone();

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'lk-theme-btn';
    btn.className = 'lk-theme-btn notranslate';
    btn.setAttribute('translate', 'no');
    btn.innerHTML = `
      <span class="lk-theme-track" aria-hidden="true">
        <span class="lk-theme-stars"><i></i><i></i><i></i></span>
        <span class="lk-theme-clouds"><i></i><i></i></span>
        <span class="lk-theme-knob">
          <svg class="lk-ico-sun" viewBox="0 0 24 24" focusable="false">
            <circle cx="12" cy="12" r="5" fill="currentColor"/>
            <g stroke="currentColor" stroke-width="2.1" stroke-linecap="round">
              <path d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4M5.1 5.1l1.7 1.7M17.2 17.2l1.7 1.7M18.9 5.1l-1.7 1.7M6.8 17.2l-1.7 1.7"/>
            </g>
          </svg>
          <svg class="lk-ico-moon" viewBox="0 0 24 24" focusable="false">
            <path fill="currentColor" d="M20.2 14.7A8.3 8.3 0 0 1 9.3 3.8a8.6 8.6 0 1 0 10.9 10.9Z"/>
            <path fill="#fff3b5" d="M16.6 5.2l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z"/>
          </svg>
        </span>
      </span>
      <span class="sr lk-theme-sr-day">Przełącz na tryb nocny</span>
      <span class="sr lk-theme-sr-night">Przełącz na tryb dzienny</span>
    `;

    btn.addEventListener('click', toggleTheme);

    const langSlot = links.querySelector('.lk-lang-wrap');
    const toggle = links.querySelector('#toggle');
    if (langSlot) links.insertBefore(btn, langSlot);
    else if (toggle) links.insertBefore(btn, toggle);
    else links.append(btn);

    syncDocument(false);
  }

  if (mql) {
    const onSysChange = () => syncDocument(false);
    if (mql.addEventListener) mql.addEventListener('change', onSysChange);
    else if (mql.addListener) mql.addListener(onSysChange);
  }
  window.addEventListener('storage', e => {
    if (e.key === STORAGE_KEY) syncDocument(false);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountToggle);
  } else {
    mountToggle();
  }
})();
