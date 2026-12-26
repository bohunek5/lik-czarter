'use strict';
/**
 * Ciemne, szklane menu wyboru dla <select> w belkach wyszukiwania (#search i #offer-search):
 * - na stronie głównej (belka na dole hero) otwiera się płynnie DO GÓRY nad polem,
 * - w belce u góry katalogu otwiera się płynnie W DÓŁ pod polem,
 * - na telefonie (<= 700px) otwiera się jako wygodny bottom-sheet z backdropem pod kciuk.
 * Używa natywnego Popover API (top-layer) z bezpieczną synchronizacją oryginalnego <select>.
 */
(() => {
  const selects = [...document.querySelectorAll('#search select, #offer-search select')];
  if (!selects.length || !('popover' in HTMLElement.prototype)) return;

  const mobileMQ = matchMedia('(max-width: 700px)');
  let openMenu = null;

  function closeOpen() {
    if (!openMenu) return;
    try { openMenu.hidePopover(); } catch {}
    openMenu = null;
  }

  function buildMeta(opt) {
    if (opt.dataset.max) return 'do ' + opt.dataset.max + ' os.';
    return '';
  }

  selects.forEach((select, idx) => {
    const field = select.closest('.field, label');
    if (!field) return;
    const isHeroUp = !!select.closest('.landing #search');
    const titleText =
      select.getAttribute('aria-label') ||
      field.querySelector('span')?.firstChild?.textContent?.trim() ||
      field.firstChild?.textContent?.trim() ||
      'Wybierz';

    // Ukryj natywny select wizualnie, ale zachowaj go w formularzu dla FormData / submit / fallbacku
    select.classList.add('gp-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'gp-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', titleText);
    const valueSpan = document.createElement('span');
    valueSpan.className = 'gp-value';
    trigger.append(valueSpan);
    select.after(trigger);

    // Natywny Popover (top-layer!)
    const pop = document.createElement('div');
    pop.popover = 'auto';
    pop.id = 'gp-pop-' + idx;
    pop.className = 'glass-picker' + (isHeroUp ? ' gp-up' : ' gp-down');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', titleText);

    const head = document.createElement('div');
    head.className = 'gp-head';
    head.innerHTML = `<span class="gp-handle" aria-hidden="true"></span><strong>${titleText}</strong><button type="button" class="gp-close" aria-label="Zamknij">✕</button>`;
    const list = document.createElement('div');
    list.className = 'gp-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', titleText);
    pop.append(head, list);
    document.body.append(pop);

    function syncLabel() {
      const opt = select.selectedOptions[0] || select.options[0];
      valueSpan.textContent = opt ? opt.textContent : '';
      list.querySelectorAll('[role="option"]').forEach(btn => {
        const active = btn.dataset.value === select.value;
        btn.setAttribute('aria-selected', String(active));
      });
    }

    function renderOptions() {
      list.replaceChildren();
      [...select.options].forEach(opt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.role = 'option';
        b.className = 'gp-opt';
        b.dataset.value = opt.value;
        b.setAttribute('aria-selected', String(opt.value === select.value));
        const meta = buildMeta(opt);
        b.innerHTML = `<span class="gp-check" aria-hidden="true">✓</span><span class="gp-name">${opt.textContent}</span>${meta ? `<small class="gp-meta">${meta}</small>` : ''}`;
        b.addEventListener('click', () => {
          select.value = opt.value;
          select.dispatchEvent(new Event('input', { bubbles: true }));
          select.dispatchEvent(new Event('change', { bubbles: true }));
          syncLabel();
          try { pop.hidePopover(); } catch {}
          trigger.focus({ preventScroll: true });
        });
        list.append(b);
      });
    }

    function positionPopover() {
      if (mobileMQ.matches) {
        pop.style.left = '';
        pop.style.top = '';
        pop.style.bottom = '';
        pop.style.width = '';
        return;
      }
      const rect = field.getBoundingClientRect();
      const width = Math.max(rect.width, isHeroUp ? 270 : 240);
      const maxLeft = Math.max(12, window.innerWidth - width - 12);
      const left = Math.min(Math.max(12, rect.left), maxLeft);
      pop.style.width = width + 'px';
      pop.style.left = left + 'px';

      // Otwieranie DO GÓRY na stronie głównej (albo gdy poniżej brakuje miejsca)
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = isHeroUp || spaceBelow < 280;
      pop.classList.toggle('gp-up', openUp);
      pop.classList.toggle('gp-down', !openUp);

      if (openUp) {
        pop.style.top = 'auto';
        pop.style.bottom = (window.innerHeight - rect.top + 10) + 'px';
        pop.style.maxHeight = Math.min(470, Math.max(180, rect.top - 20)) + 'px';
      } else {
        pop.style.bottom = 'auto';
        pop.style.top = (rect.bottom + 10) + 'px';
        pop.style.maxHeight = Math.min(470, Math.max(180, spaceBelow - 20)) + 'px';
      }
    }

    function openPop() {
      renderOptions();
      syncLabel();
      positionPopover();
      try { pop.showPopover(); } catch {}
      openMenu = pop;
      const active = list.querySelector('[aria-selected="true"]') || list.querySelector('[role="option"]');
      active?.scrollIntoView({ block: 'nearest' });
      active?.focus({ preventScroll: true });
    }

    let suppressClick = false;
    field.addEventListener('pointerdown', () => {
      suppressClick = pop.matches(':popover-open');
    });

    function togglePop(e) {
      e.preventDefault();
      e.stopPropagation();
      if (suppressClick) {
        suppressClick = false;
        if (pop.matches(':popover-open')) {
          try { pop.hidePopover(); } catch {}
        }
        return;
      }
      if (pop.matches(':popover-open')) {
        try { pop.hidePopover(); } catch {}
      } else {
        closeOpen();
        openPop();
      }
    }

    trigger.addEventListener('click', togglePop);
    // Kliknięcie całego pola .field (w tym etykiety/ikony) też otwiera nasz piękny picker!
    field.addEventListener('click', e => {
      if (e.target.closest('.gp-trigger')) return;
      togglePop(e);
    });
    head.querySelector('.gp-close').addEventListener('click', () => {
      try { pop.hidePopover(); } catch {}
      trigger.focus({ preventScroll: true });
    });

    pop.addEventListener('toggle', e => {
      const isOpen = e.newState === 'open';
      trigger.setAttribute('aria-expanded', String(isOpen));
      field.classList.toggle('gp-open', isOpen);
      if (!isOpen && openMenu === pop) openMenu = null;
    });

    list.addEventListener('keydown', e => {
      const items = [...list.querySelectorAll('[role="option"]')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(i + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(i - 1 + items.length) % items.length]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    });

    // Synchronizacja gdy inny skrypt zmieni wartość lub formularz zrobi reset()
    select.addEventListener('change', syncLabel);
    select.form?.addEventListener('reset', () => requestAnimationFrame(syncLabel));

    renderOptions();
    syncLabel();
  });

  window.addEventListener('resize', closeOpen, { passive: true });
  window.addEventListener('scroll', () => {
    if (openMenu && !mobileMQ.matches) closeOpen();
  }, { passive: true });
})();
