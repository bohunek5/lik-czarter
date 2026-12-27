'use strict';
/**
 * Google Translate switcher dla LIK Czarter (wzorowany na prescot.pl: flagi 3D + silnik Google Translate).
 * Natywny Popover API + CSS Anchor Positioning (z fallbackiem JS) + cookie googtrans między podstronami.
 */
(() => {
  const DEFAULT_LANG = 'pl';
  const LANGUAGES = [
    ['pl', 'Polski'],
    ['de', 'Deutsch'],
    ['en', 'English'],
    ['cs', 'Čeština'],
    ['lt', 'Lietuvių'],
    ['fr', 'Français'],
    ['it', 'Italiano'],
    ['es', 'Español'],
    ['sv', 'Svenska'],
    ['da', 'Dansk'],
    ['fi', 'Suomi'],
    ['et', 'Eesti'],
    ['ar', 'العربية'],
    ['zh-CN', '简体中文'],
  ];
  const LANG_MAP = new Map(LANGUAGES);

  const scriptEl = document.currentScript;
  const assetBase = scriptEl && scriptEl.src
    ? new URL('.', scriptEl.src).href
    : new URL('./', location.href).href;

  function flagUrl(code) {
    return assetBase + 'assets/flags/32/' + code + '.webp';
  }

  function readCookieLang() {
    const m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
    if (!m) return DEFAULT_LANG;
    const parts = decodeURIComponent(m[1]).split('/');
    const code = parts[2] || DEFAULT_LANG;
    return LANG_MAP.has(code) ? code : DEFAULT_LANG;
  }

  function setGoogTransCookie(lang) {
    const host = location.hostname;
    const parts = host.split('.');
    const domains = [''];
    if (parts.length >= 2 && !/^\d+\.\d+\.\d+\.\d+$/.test(host) && host !== 'localhost') {
      domains.push(host);
      domains.push('.' + host);
      const apex = parts.slice(-2).join('.');
      if (apex !== host) {
        domains.push(apex);
        domains.push('.' + apex);
      }
    }
    if (!lang || lang === DEFAULT_LANG) {
      const exp = 'Thu, 01 Jan 1970 00:00:00 GMT';
      domains.forEach(d => {
        const dom = d ? `; domain=${d}` : '';
        document.cookie = `googtrans=; expires=${exp}; path=/${dom}`;
      });
    } else {
      const val = `/${DEFAULT_LANG}/${lang}`;
      domains.forEach(d => {
        const dom = d ? `; domain=${d}` : '';
        document.cookie = `googtrans=${val}; path=/${dom}; SameSite=Lax`;
      });
    }
  }

  function protectProperNames() {
    const selectors = [
      '.lk-brand-svg',
      '.brand',
      '.ij-boat-name',
      'a[href^="tel:"]',
      'a[href^="mailto:"]',
      '.ij-photo > span',
      '.sail-image > span',
    ];
    document.querySelectorAll(selectors.join(',')).forEach(el => {
      if (!el.hasAttribute('translate')) el.setAttribute('translate', 'no');
      el.classList.add('notranslate');
    });
  }

  let gtScriptLoaded = false;
  function ensureGoogleTranslate() {
    if (!document.getElementById('google_translate_element2')) {
      const holder = document.createElement('div');
      holder.id = 'google_translate_element2';
      holder.className = 'skiptranslate';
      holder.setAttribute('aria-hidden', 'true');
      document.body.append(holder);
    }
    if (!window.googleTranslateElementInit2) {
      window.googleTranslateElementInit2 = () => {
        if (!window.google?.translate?.TranslateElement) return;
        new window.google.translate.TranslateElement(
          {
            pageLanguage: DEFAULT_LANG,
            autoDisplay: false,
          },
          'google_translate_element2'
        );
      };
    }
    if (!gtScriptLoaded) {
      gtScriptLoaded = true;
      const s = document.createElement('script');
      s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit2';
      s.async = true;
      document.body.append(s);
    }
  }

  function fireChange(el) {
    try {
      const evt = document.createEvent('HTMLEvents');
      evt.initEvent('change', true, true);
      el.dispatchEvent(evt);
    } catch {
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function triggerGoogleCombo(lang) {
    ensureGoogleTranslate();
    let tries = 0;
    const apply = () => {
      const combo = document.querySelector('select.goog-te-combo');
      if (!combo || combo.options.length < 2) {
        if (++tries < 40) setTimeout(apply, 250);
        return;
      }
      combo.value = lang;
      fireChange(combo);
      // Drugi strzał po chwili gwarantuje przetłumaczenie gdy Google właśnie kończy inicjalizację
      setTimeout(() => {
        if (combo.value !== lang) combo.value = lang;
        fireChange(combo);
        setGoogTransCookie(lang);
      }, 350);
    };
    apply();
  }

  function switchLanguage(lang) {
    const prev = readCookieLang();
    if (lang === DEFAULT_LANG) {
      setGoogTransCookie(DEFAULT_LANG);
      if (prev !== DEFAULT_LANG || document.documentElement.classList.contains('translated-ltr') || document.documentElement.classList.contains('translated-rtl')) {
        location.reload();
      }
      return;
    }
    triggerGoogleCombo(lang);
  }

  function shortCode(code) {
    return code === 'zh-CN' ? 'ZH' : code.toUpperCase();
  }

  function mountSwitcher() {
    protectProperNames();
    const host = document.querySelector('#gora .head-links');
    if (!host || document.getElementById('lk-lang-trigger')) return;

    let current = readCookieLang();
    const hasPopover = typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';
    const supportsAnchor = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('anchor-name', '--lk-lang') && CSS.supports('top', 'anchor(bottom)');

    const wrap = document.createElement('div');
    wrap.className = 'lk-lang-wrap notranslate';
    wrap.setAttribute('translate', 'no');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'lk-lang-trigger';
    btn.className = 'lk-lang-btn notranslate';
    btn.setAttribute('translate', 'no');
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'lk-lang-menu');
    btn.setAttribute('aria-label', 'Wybierz język strony');

    const curImg = document.createElement('img');
    curImg.src = flagUrl(current);
    curImg.alt = '';
    curImg.width = 24;
    curImg.height = 18;
    curImg.decoding = 'async';

    const curCode = document.createElement('span');
    curCode.className = 'lk-lang-code';
    curCode.textContent = shortCode(current);

    const chev = document.createElement('span');
    chev.className = 'lk-lang-chev';
    chev.setAttribute('aria-hidden', 'true');
    chev.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

    btn.append(curImg, curCode, chev);

    const menu = document.createElement('div');
    menu.id = 'lk-lang-menu';
    menu.className = 'lk-lang-menu notranslate';
    menu.setAttribute('translate', 'no');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-labelledby', 'lk-lang-trigger');
    if (hasPopover) menu.setAttribute('popover', 'auto');
    else menu.hidden = true;

    const head = document.createElement('div');
    head.className = 'lk-lang-head';
    head.textContent = 'Język / Language';
    menu.append(head);

    const list = document.createElement('div');
    list.className = 'lk-lang-list';
    LANGUAGES.forEach(([code, label]) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'lk-lang-item' + (code === current ? ' is-active' : '');
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', String(code === current));
      item.dataset.lang = code;

      const img = document.createElement('img');
      img.src = flagUrl(code);
      img.alt = '';
      img.width = 24;
      img.height = 18;
      img.loading = 'lazy';
      img.decoding = 'async';

      const name = document.createElement('span');
      name.textContent = label;

      const tag = document.createElement('small');
      tag.textContent = shortCode(code);

      item.append(img, name, tag);
      item.addEventListener('click', () => {
        current = code;
        curImg.src = flagUrl(code);
        curCode.textContent = shortCode(code);
        list.querySelectorAll('.lk-lang-item').forEach(b => {
          const active = b.dataset.lang === code;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-checked', String(active));
        });
        closeMenu();
        switchLanguage(code);
      });
      list.append(item);
    });
    menu.append(list);

    function positionFallback() {
      if (supportsAnchor && hasPopover) return;
      const r = btn.getBoundingClientRect();
      const mw = Math.min(256, window.innerWidth - 20);
      const left = Math.max(10, Math.min(r.right - mw, window.innerWidth - mw - 10));
      menu.style.left = left + 'px';
      menu.style.top = (r.bottom + 8) + 'px';
      menu.style.right = 'auto';
    }

    function isOpen() {
      return hasPopover ? menu.matches(':popover-open') : !menu.hidden;
    }

    function openMenu() {
      positionFallback();
      if (hasPopover) {
        try { menu.showPopover(); } catch {}
      } else {
        menu.hidden = false;
      }
      btn.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
      if (hasPopover) {
        if (menu.matches(':popover-open')) {
          try { menu.hidePopover(); } catch {}
        }
      } else {
        menu.hidden = true;
      }
      btn.setAttribute('aria-expanded', 'false');
    }

    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (isOpen()) closeMenu();
      else openMenu();
    });

    if (hasPopover) {
      menu.addEventListener('toggle', e => {
        const open = e.newState === 'open';
        btn.setAttribute('aria-expanded', String(open));
        if (open) positionFallback();
      });
    } else {
      document.addEventListener('click', e => {
        if (isOpen() && !wrap.contains(e.target)) closeMenu();
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && isOpen()) {
          closeMenu();
          btn.focus();
        }
      });
    }

    window.addEventListener('resize', () => { if (isOpen()) positionFallback(); }, { passive: true });

    wrap.append(btn, menu);
    const mobileToggle = host.querySelector('#toggle');
    if (mobileToggle) host.insertBefore(wrap, mobileToggle);
    else host.append(wrap);

    // Jeśli użytkownik wybrał wcześniej język (cookie googtrans), od razu uruchom tłumaczenie tej podstrony.
    if (current !== DEFAULT_LANG) {
      ensureGoogleTranslate();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSwitcher, { once: true });
  } else {
    mountSwitcher();
  }
})();
