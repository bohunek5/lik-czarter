(() => {
  const root = document.querySelector('main.fc');
  if (!root) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const showPhoto = img => {
    if (!motion.matches && img.animate) img.animate(
      [{transform:'scale(1.035)'}, {transform:'scale(1)'}],
      {duration:430,easing:'ease-out'});
  };
  // Parametry w odnośnikach do konkretnego jachtu pozostają niezależne od filtrów modelu.
  function sync() {
    const params = new URLSearchParams(location.search);
    const party = root.querySelector('[name=crew]')?.value ?? root.querySelector('#crew')?.value ?? (params.get('osoby') || params.get('crew'));
    const trip = new URLSearchParams();
    const from = params.get('od'), to = params.get('do');
    const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
    const now = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date());
    if (validDate(from) && validDate(to) && to > from && from >= now) {
      trip.set('od',from); trip.set('do',to);
    }
    if (/^([1-9]|10)$/.test(party)) trip.set('osoby',party);
    for (const link of root.querySelectorAll('a[data-trip]')) {
      const url = new URL(link.href);
      for (const k of ['od','do','osoby']) url.searchParams.delete(k);
      trip.forEach((v,k) => url.searchParams.set(k,v));
      if (link.href !== url.href) link.href = url.href;
    }
    const chosen = root.querySelector('.fc-chosen');
    if (chosen) {
      chosen.hidden = !trip.size;
      const date = k => trip.get(k).split('-').reverse().join('.');
      chosen.textContent = [trip.has('od') ? date('od')+' – '+date('do') : '',trip.has('osoby') ? party+' os.' : ''].filter(Boolean).join(' · ');
      const label = root.querySelector('.ij-overview .fc-date span');
      if (trip.has('od') && label) label.textContent = 'Sprawdź termin';
    }
  }
  root.addEventListener('tripchange',sync);
  root.addEventListener('change',sync);
  const finder = root.querySelector('#search');
  if (finder) new MutationObserver(sync).observe(finder,{childList:true,subtree:true});
  window.addEventListener('pageshow',sync);
  sync();

  for (const button of root.querySelectorAll('.fc-preview')) {
    const img = button.closest('.card').querySelector('.cover img');
    const original = {src:img.src,alt:img.alt};
    button.hidden = false;
    button.addEventListener('click',() => {
      const inner = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed',String(inner));
      button.querySelector('span').textContent = inner ? 'Pokład' : 'Wnętrze';
      img.src = inner ? button.dataset.photo : original.src;
      img.alt = inner ? button.dataset.description : original.alt;
      showPhoto(img);
    });
  }
  const full = root.querySelector('.fc-photo');
  if (full) {
    root.querySelector('.fc-enlarge').onclick = () => full.showModal();
    full.addEventListener('click',e => { if (e.target === full) full.close(); });
  }

  // Współdzielimy bieżące zdjęcie, przyciski i obsługę klawiatury z port.js.
  const viewer = root.querySelector('#zoom');
  if (!viewer) return;
  const shot = root.querySelector('#photo'), thumbs = [...root.querySelectorAll('[data-show]')];
  let last = -1;
  function paint() {
    const current = thumbs.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    if (current === last || current === -1) return;
    if (last !== -1) showPhoto(viewer.open ? viewer.querySelector('img') : shot);
    last = current;
    for (const label of root.querySelectorAll('.fc-caption,.fc-zoom-info')) {
      const prefix = document.createElement('span');
      prefix.textContent = (current+1)+' / '+thumbs.length;
      label.replaceChildren(prefix,shot.alt);
    }
  }
  paint();
  new MutationObserver(paint).observe(shot,{attributes:true,attributeFilter:['src','alt']});
  const move = delta => thumbs[(last+thumbs.length+delta)%thumbs.length].click();
  const stage = root.querySelector('.stage');
  stage.addEventListener('keydown',e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  for (const surface of [stage,viewer.querySelector('img')]) {
    let point, swiped = false;
    surface.addEventListener('touchstart',e => {
      point = e.touches.length === 1 ? e.touches[0] : null;
      swiped = false;
    },{passive:true});
    surface.addEventListener('touchend',e => {
      if (!point) return;
      const end = e.changedTouches[0], dx = end.clientX-point.clientX, dy = end.clientY-point.clientY;
      if (Math.abs(dx) > Math.max(44,Math.abs(dy)*1.5)) {
        swiped = true; move(dx<0 ? 1 : -1);
      }
      point = null;
    },{passive:true});
    surface.addEventListener('click',e => {
      if (swiped && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); }
      swiped = false;
    },true);
  }
})();
