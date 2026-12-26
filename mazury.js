/* Interaktywne szkice i album. Bez skryptu obie trasy i wszystkie zdjęcia są widoczne. */
(() => {
  'use strict';
  const page = document.querySelector('main.mz');
  if (!page) return;

  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const journey = page.querySelector('.mz-journey');
  if (journey) {
    const choices = journey.querySelector('.mz-switch');
    const buttons = [...choices.querySelectorAll('button')];
    const routes = buttons.map(btn => document.getElementById(btn.dataset.mzTarget));
    let active = routes.findIndex(route => '#' + route.id === location.hash);
    if (active < 0) active = 0;
    let frame;
    let firstView;
    const status = document.createElement('span');
    status.className = 'sr';
    status.setAttribute('role','status');
    choices.after(status);

    // Znacznik i ślad korzystają z tej samej krzywej. Łódź na szkicu pozostaje pionowa.
    const trails = routes.map(route => {
      const curve = route.querySelector('.mz-trail');
      const boat = route.querySelector('.mz-sailer');
      const button = route.querySelector('.mz-play');
      const length = curve.getTotalLength();
      const direction = route.querySelector('h3').textContent;
      button.setAttribute('aria-label', 'Odtwórz trasę ' + direction.toLocaleLowerCase('pl'));
      button.addEventListener('click', () => {
        const chart = route.querySelector('figure');
        const box = chart.getBoundingClientRect();
        if (box.top < 0 || box.bottom > innerHeight) {
          chart.scrollIntoView({block:'center', behavior:lessMotion.matches ? 'instant' : 'smooth'});
        }
        start();
      });
      return progress => {
        button.hidden = lessMotion.matches;
        const pos = curve.getPointAtLength(length * progress);
        curve.style.strokeDashoffset = String(1 - progress);
        boat.setAttribute('transform', 'translate(' + pos.x + ' ' + pos.y + ')');
        route.toggleAttribute('data-mz-running', progress < 1);
      };
    });

    function stop() {
      cancelAnimationFrame(frame);
      trails[active](1);
    }
    function start() {
      firstView?.disconnect();
      stop();
      if (lessMotion.matches) return;
      const began = performance.now();
      function tick(time) {
        const part = Math.max(0, Math.min(1, (time - began) / 3900));
        trails[active](part * part * (3 - 2 * part));
        if (part < 1) frame = requestAnimationFrame(tick);
      }
      tick(began);
    }
    function show(index, replay) {
      stop();
      active = index;
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === active));
        routes[i].hidden = i !== active;
      });
      if (replay) {
        status.textContent = routes[active].querySelector('desc').textContent;
        start();
      }
    }
    buttons.forEach((button, i) => {
      button.addEventListener('click', () => show(i,true));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
          : (i + (event.key === 'ArrowLeft' ? -1 : 1) + buttons.length) % buttons.length;
        buttons[index].focus({preventScroll:true});
        show(index,true);
      });
    });
    trails.forEach(draw => draw(1));
    show(active,false);
    choices.hidden = false;
    journey.setAttribute('data-mz-ready','');
    if ('IntersectionObserver' in window && !lessMotion.matches) {
      firstView = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) start();
      }, {threshold:.38});
      firstView.observe(routes[active].querySelector('figure'));
    }
    lessMotion.addEventListener('change', () => {
      firstView?.disconnect();
      stop();
      trails.forEach(draw => draw(1));
    });
    window.addEventListener('hashchange', () => {
      const index = routes.findIndex(route => '#' + route.id === location.hash);
      if (index >= 0) {
        show(index,true);
        journey.scrollIntoView({block:'start'});
      }
    });
  }

  page.querySelectorAll('[data-mz-gallery]').forEach(album => {
    const slides = album.querySelector('.mz-slides');
    const photos = [...slides.querySelectorAll('figure')];
    const controls = album.querySelector('.mz-paging');
    const [back,next] = controls.querySelectorAll('button');
    const label = controls.querySelector('span');
    let selected = 0;
    function open(index) {
      selected = (index + photos.length) % photos.length;
      photos.forEach((photo,i) => {photo.hidden = i !== selected;});
      const title = photos[selected].querySelector('figcaption').textContent;
      label.textContent = (selected + 1) + ' / ' + photos.length;
      const info = document.createElement('span');
      info.className = 'sr';
      info.textContent = ' ' + title;
      label.append(info);
    }
    back.addEventListener('click', () => open(selected - 1));
    next.addEventListener('click', () => open(selected + 1));
    controls.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      open(selected + (event.key === 'ArrowLeft' ? -1 : 1));
    });
    let origin;
    slides.addEventListener('touchstart', event => {
      origin = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    slides.addEventListener('touchend', event => {
      if (!origin || !event.changedTouches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - origin.clientX;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(end.clientY - origin.clientY)) {
        open(selected + (dx < 0 ? 1 : -1));
      }
      origin = null;
    }, {passive:true});
    album.setAttribute('data-mz-ready','');
    controls.hidden = false;
    open(0);
  });
})();

