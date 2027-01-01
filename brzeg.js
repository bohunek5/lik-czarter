(()=>{
 const find=q=>document.querySelector(q), list=q=>Array.from(document.querySelectorAll(q));
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 if('IntersectionObserver' in window&&!reduced.matches){
  const pop=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){r.target.classList.add('on-water');pop.unobserve(r.target)}},{rootMargin:'0px 0px -6% 0px'});
  list('[data-rise]').forEach(el=>pop.observe(el));
 }
 const rail=find('.sail-items');
 if(rail){
   const meter=find('.rail-meter'),btn=list('[data-sail]');
   function paint(){
     const w=rail.clientWidth, full=rail.scrollWidth;
     btn[0].disabled=rail.scrollLeft<2;
     btn[1].disabled=rail.scrollLeft+w>=full-2;
     meter.style.setProperty('--rail-screen',w/full*100+'%');
     meter.style.setProperty('--rail-x',rail.scrollLeft/w*100+'%');
   }
   function slide(n){
     const delta=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
     rail.scrollBy({left:n*delta,behavior:reduced.matches?'instant':'smooth'});
   }
   btn.forEach(b=>b.onclick=()=>slide(+b.dataset.sail));
   rail.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(e.key==='ArrowLeft'?-1:1)}});
   rail.addEventListener('scroll',paint,{passive:true});window.addEventListener('resize',paint);paint();
   const scenes=[
     ['Poranek','w marinie','Kawa w kokpicie, zakupy na drogę i mapa na stole. Zanim odejdziecie od pomostu, wybierzcie pierwszy przystanek.'],
     ['Południe','pod żaglami','Z Giżycka możecie obrać kurs na północ albo południe. Porównajcie jeziora na obu trasach i zaplanujcie po drodze czas na obiad.'],
     ['Wieczór','na jeziorze','Po całym dniu na wodzie kolacja smakuje najlepiej w kokpicie. Zostańcie jeszcze na chwilę, aż na jeziorze zgasną ostatnie refleksy słońca.']
   ];
   const images=list('.lake-photos img');
   list('[data-hour]').forEach(btn=>btn.onclick=()=>{
     if(btn.getAttribute('aria-pressed')==='true')return;
     const i=+btn.dataset.hour;
     const [title,end,body]=scenes[i],em=document.createElement('em');em.textContent=end;
     find('#lake-copy h2').replaceChildren(title+' ',em);
     find('#lake-copy p').textContent=body;
     list('[data-hour]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
     images.forEach((img,n)=>img.classList.toggle('is-active',n===i));
   });
 }
})();

(() => {
 'use strict';
 const get=id=>document.getElementById(id);
 if(get('packing-count')){
  const items=all('.packing-columns input'),key='lik-bag-v1';
  const unavailable=()=>get('pack-note').textContent='Zaznaczenia pozostaną do zamknięcia strony.';
  try {
   const saved=JSON.parse(localStorage.getItem(key)||'[]');
   if(Array.isArray(saved))items.forEach(el=>el.checked=saved.includes(el.value));
  }catch{unavailable()}
  function packing(save=false){
   const selected=items.filter(el=>el.checked).map(el=>el.value);
   get('packing-count').textContent=selected.length+' z '+items.length+(selected.length===items.length?' · Gotowe!':'');
   $('.pack-progress progress').value=selected.length;
   get('clear-pack').disabled=!selected.length;
   if(save)try{localStorage.setItem(key,JSON.stringify(selected))}catch{unavailable()}
  }
  items.forEach(el=>el.onchange=()=>packing(true));
  get('packing-print').onclick=()=>window.print();
  get('clear-pack').onclick=()=>{items.forEach(el=>el.checked=false);packing(true);items[0].focus()};
  packing();
 }
 if(get('question-find')){
  const search=get('question-find'),btns=all('[data-topic]'),groups=all('[data-topic-area]');
  const keyword=t=>t.toLocaleLowerCase('pl').replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function filter(){
   const topic=btns.find(b=>b.getAttribute('aria-pressed')==='true').dataset.topic;
   const words=keyword(search.value.trim()).split(/\s+/);
   for(const g of groups){
    const show=topic==='all'||topic===g.dataset.topicArea;
    const qs=[...g.querySelectorAll('details')];
    for(const q of qs)q.hidden=!show||!words.every(w=>keyword(q.textContent).includes(w));
    g.hidden=qs.every(q=>q.hidden);
   }
   get('answer-empty').hidden=groups.some(g=>!g.hidden);
  }
  btns.forEach(btn=>btn.onclick=()=>{btns.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));filter()});
  search.oninput=filter;
 }
 function dates(a,b){
  a.min=today;
  b.min=valid(a.value)?shift(a.value,1):shift(today,1);
  return valid(a.value)&&valid(b.value)&&a.value<b.value?(asDate(b.value)-asDate(a.value))/86400000:0;
 }
 if(get('cost-boat')){
  const form=get('request');
  const {boat,crew,from,to}=form.elements;
  const details=get('cost-hull'),summary=get('cost-days');
  const plural=new Intl.PluralRules('pl');
  function plan(){
   const selected=boat.selectedOptions[0];
   const num=selected.dataset.number||'';
   const n=dates(from,to);
   state.model=selected.dataset.model||selected.value;
   state.offer=num;
   state.crew=crew.value;
   state.from=n?from.value:'';
   state.to=n?to.value:'';
   summary.textContent=n?n+({one:' doba',few:' doby',many:' dób'})[plural.select(n)]:'';
   details.hidden=!num;
   if(num)details.href='../oferty-jachtow/'+num+'.html'+query();
   else details.removeAttribute('href');
   syncLinks();
   if(location.protocol!=='file:'){
    const url=location.pathname+query()+location.hash;
    if(url!==location.pathname+location.search+location.hash)history.replaceState(history.state,'',url);
   }
  }
  for(const field of [boat,crew,from,to]){
   field.addEventListener('change',plan);
   field.addEventListener('input',plan);
  }
  plan();
 }
 if(get('camp-form')){
  const c=k=>get('camp-'+k);
  const form=c('form'),a=c('from'),b=c('to'),draft=c('result'),text=c('text');
  function sync(){
   const n=dates(a,b);
   c('days').textContent=n?n+({one:' noc',few:' noce',many:' nocy'})[new Intl.PluralRules('pl').select(n)]:'';
   return n;
  }
  a.oninput=b.oninput=sync;sync();
  form.onsubmit=ev=>{
   ev.preventDefault();if(!sync()){form.reportValidity();return}
   const ch=ev.submitter?.value==='mail'?'mail':'sms';
   text.value=['Dzień dobry, proszę o dostępność, cenę i dojazd na pole kempingowe.',c('place').value+', '+c('crew').value+' os.',format(a.value)+' – '+format(b.value)+' ('+c('days').textContent+')',c('extra').value.trim()].filter(Boolean).join('\n');
   c('sms').href=smsDraft(text.value);
   let cMail=c('mail');
   if(!cMail&&c('sms')&&c('sms').parentElement){
    cMail=document.createElement('a');
    cMail.id='camp-mail';
    cMail.className='lk-split-half lk-split-mail';
    cMail.textContent='Wyślij e-mail';
    c('sms').insertAdjacentElement('afterend',cMail);
   }
   if(cMail)cMail.href=mailDraft('Zapytanie o pole kempingowe — Piękna Góra 4C ('+format(a.value)+' – '+format(b.value)+')',text.value);
   c('sms').classList.toggle('is-chosen',ch==='sms');
   if(cMail)cMail.classList.toggle('is-chosen',ch==='mail');
   form.hidden=true;draft.hidden=false;c('alert').textContent='';
   (ch==='mail'&&cMail?cMail:c('sms')).focus();
  };
  c('edit').onclick=()=>{form.hidden=false;draft.hidden=true;a.focus()};
  c('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(text.value);c('alert').textContent='Skopiowano treść SMS-a.'}
   catch{text.focus();text.select();c('alert').textContent='Treść zaznaczona. Wybierz Kopiuj.'}
  };
 }
})();

// Daty kempingu pozostają w tej karcie. Nie są kopiowane z terminarza jachtów.
(()=>{
 const get=id=>document.getElementById('stay-'+id);
 const panel=get('plan');
 if(!panel)return;
 const grid=get('days'),from=$('#camp-from'),to=$('#camp-to');
 const first=today.slice(0,8)+'01', y=+today.slice(0,4), m=+today.slice(5,7);
 const monthText=new Intl.DateTimeFormat('pl-PL',{year:'numeric',month:'long',timeZone:'UTC'});
 const dayText=new Intl.DateTimeFormat('pl-PL',{dateStyle:'full',timeZone:'UTC'});
 const monthOf=d=>d.slice(0,8)+'01';
 let month=m>=10?(y+1)+'-05-01':m<4?y+'-05-01':first;
 let cursor=month<today?today:month;
 function move(date,n){
   const d=asDate(monthOf(date));d.setUTCMonth(d.getUTCMonth()+n);
   if(d.getUTCFullYear()>9999)return date;
   const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
   d.setUTCDate(Math.min(last,Number(date.slice(8))));
   return iso(d);
 }
 function paint(focus=false){
  const firstDay=asDate(month),num=new Date(Date.UTC(firstDay.getUTCFullYear(),firstDay.getUTCMonth()+1,0)).getUTCDate();
  const a=from.value,b=to.value,ready=valid(a)&&valid(b)&&b>a;
  get('month').textContent=monthText.format(firstDay);
  get('back').disabled=month<=first; get('forward').disabled=month>='9999-12-01';
  get('clear').disabled=!a&&!b;
  get('note').textContent=ready?format(a)+' – '+format(b)+' · '+$('#camp-days').textContent:valid(a)?'Wybierz dzień wyjazdu po '+format(a)+'.':'Wybierz dzień przyjazdu.';
  const batch=document.createDocumentFragment();
  for(const name of ['Pn','Wt','Śr','Cz','Pt','So','Nd']){
    const label=document.createElement('span');label.textContent=name;batch.append(label);
  }
  for(let i=0;i<num;i++){
   const date=shift(month,i),el=document.createElement('button');
   el.type='button';el.dataset.stay=date;
   el.textContent=i+1;el.disabled=!valid(date);
   if(!i)el.style.gridColumnStart=(firstDay.getUTCDay()+6)%7+1;
   el.tabIndex=date===cursor?0:-1;
   const selected=date===a||ready&&date===b;
   if(ready&&date>a&&date<b)el.className='night';
   el.setAttribute('aria-pressed',String(selected));
   el.setAttribute('aria-label',dayText.format(asDate(date))+(date===a?', przyjazd':ready&&date===b?', wyjazd':''));
   if(date===today)el.setAttribute('aria-current','date');
   batch.append(el);
  }
  grid.replaceChildren(batch);
  if(focus)grid.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
 }
 function jump(date,focus=false){
  if(!valid(date))return;
  cursor=date;month=monthOf(date);paint(focus);
 }
 const browse=n=>{const target=move(month,n);if(target>=first&&target<='9999-12-01')jump(target<today?today:target)};
 get('back').onclick=()=>browse(-1);get('forward').onclick=()=>browse(1);
 const signal=el=>el.dispatchEvent(new Event('input',{bubbles:true}));
 function edit(){
  if(!$('#camp-result').hidden){
   $('#camp-form').hidden=false;$('#camp-result').hidden=true;
  }
 }
 grid.onclick=e=>{
  const date=e.target.dataset.stay;if(!valid(date))return;
  edit();
  if(valid(from.value)&&!to.value&&date>from.value)to.value=date;
  else{from.value=date;to.value=''}
  signal(from);jump(date,true);
 };
 grid.onkeydown=e=>{
  const day=e.target.dataset.stay;if(!day||e.altKey||e.ctrlKey||e.metaKey)return;
  const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
  if(e.key in steps){e.preventDefault();jump(shift(day,steps[e.key]),true)}
  else if(['PageUp','PageDown'].includes(e.key)){e.preventDefault();jump(move(day,e.key==='PageUp'?-1:1),true)}
 };
 let finger;
 grid.addEventListener('touchstart',ev=>{finger=ev.touches.length===1?ev.touches[0]:null},{passive:true});
 grid.addEventListener('touchend',ev=>{
   if(!finger)return;
   const x=ev.changedTouches[0].clientX-finger.clientX,y=ev.changedTouches[0].clientY-finger.clientY;
   if(Math.abs(x)>62&&Math.abs(x)>Math.abs(y)*1.8)browse(x<0?1:-1);
   finger=null;
 },{passive:true});
 get('clear').onclick=()=>{edit();from.value=to.value='';signal(from);paint(true)};
 for(const el of [from,to])el.addEventListener('input',()=>{
   if(el===from&&to.value&&to.value<=from.value){to.value='';signal(to)}
   if(valid(el.value)&&Number(el.value.slice(0,4))<9999)jump(el.value);else paint();
 });
 panel.hidden=false;paint();
})();

;
// Widoczna etykieta jest też nazwą dostępną. Oba napisy zajmują tę samą komórkę.
(() => {
  const alt = new Map([
    ['Szukaj jachtu', 'Pokaż oferty'],
    ['Zapytaj o termin', 'SMS lub e-mail'],
    ['Zapytaj SMS-em', 'SMS lub e-mail'],
    ['Zobacz 17 ofert', 'Wybierz jacht'],
    ['Zastosuj', 'Ustaw daty'],
    ['Szczegóły', 'Zobacz jacht'],
    ['Zobacz kalendarz', 'Wybierz daty'],
    ['Zapytaj o wycenę →', 'Poproś o cenę →'],
    ['Pokaż wszystkie oferty', 'Zobacz jachty'],
    ['Otwórz mapę tras', 'Wybierz trasę'],
    ['Wyznacz trasę', 'Pokaż dojazd'],
    ['Zapytaj o miejsce', 'Wybierz pobyt'],
    ['Zapytaj o pobyt', 'Wybierz daty'],
    ['Wybierz temat ↓', 'Czytaj dalej ↓'],
    ['Lista do spakowania', 'Sprawdź bagaż'],
    ['Pokaż całą flotę', 'Zobacz jachty'],
    ['Poznaj nas', 'Odkryj LIK'],
    ['Czytaj poradnik', 'Otwórz artykuł'],
    ['Kopiuj treść', 'Kopiuj SMS']
  ]);
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  function prepareActions() {
    if (!fine.matches) return;
    const actions = document.querySelectorAll('.btn:not(.lk-split-half), .explore, .ij-end strong, .gcard strong');
    for (const action of actions) {
      if (action.querySelector('.lk-turn')) continue;
      const text = [...action.childNodes].find(n => n.nodeType===3 && alt.has(n.data.trim()));
      if (!text) continue;
      const slot = document.createElement('span');
      slot.className = 'lk-turn';
      const front = document.createElement('span'), back = document.createElement('span');
      front.className = 'lk-word';
      back.className = 'lk-reveal';
      front.textContent = text.data.trim();
      back.textContent = alt.get(front.textContent);
      if (action.id === 'plan-sms') {
        const panel = document.getElementById('plan-total');
        const update = () => {
          const needsDate = document.querySelector('#plan-to strong').textContent === 'Wybierz datę';
          const tooMany = document.getElementById('plan-crew').getAttribute('aria-invalid') === 'true';
          back.textContent = needsDate ? 'Wybierz daty' : tooMany ? 'Zmień załogę' : 'Pokaż treść';
        };
        update();
        new MutationObserver(update).observe(panel, {childList:true});
      }
      slot.append(front,back);
      text.replaceWith(slot);
    }
    const round = document.querySelector('.explore .round');
    if (round && !round.querySelector('.lk-wheel')) round.insertAdjacentHTML('beforeend', '<svg class="lk-wheel" aria-hidden="true" focusable="false" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round"><circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="9.5" stroke-width="4.4"/><line x1="50" y1="8" x2="50" y2="40.5"/><line x1="50" y1="59.5" x2="50" y2="92"/><line x1="8" y1="50" x2="40.5" y2="50"/><line x1="59.5" y1="50" x2="92" y2="50"/><line x1="20.3" y1="20.3" x2="43.3" y2="43.3"/><line x1="56.7" y1="56.7" x2="79.7" y2="79.7"/><line x1="79.7" y1="20.3" x2="56.7" y2="43.3"/><line x1="43.3" y1="56.7" x2="20.3" y2="79.7"/></g><g fill="currentColor"><circle cx="50" cy="50" r="3.4"/><circle cx="50" cy="8" r="3.4"/><circle cx="50" cy="92" r="3.4"/><circle cx="8" cy="50" r="3.4"/><circle cx="92" cy="50" r="3.4"/><circle cx="20.3" cy="20.3" r="3.4"/><circle cx="79.7" cy="79.7" r="3.4"/><circle cx="79.7" cy="20.3" r="3.4"/><circle cx="20.3" cy="79.7" r="3.4"/></g></svg>');
  }
  prepareActions();
  fine.addEventListener('change',prepareActions);
})();

;(() => {
  const header = document.getElementById('gora');
  const menu = document.getElementById('nav');
  if (!menu) return;
  const fly = menu.querySelector('.flyout');
  const toggle = document.getElementById('toggle');
  const models = document.getElementById('jump-fleet');
  const button = document.getElementById('open-fleet');
  const desktop = matchMedia('(min-width:961px)');
  const mouse = matchMedia('(min-width:961px) and (hover:hover) and (pointer:fine)');
  const hasPopover = typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';

  // Przebudowa kart wszystkich 12 modeli w dropdownie na salonowe kafle (bez cen w menu górnym).
  const boatSpecs = {
    'maxus-33-1-rs': '9,95 m · do 10 os.',
    'antila-30': '8,85 m · do 10 os.',
    'antila-27-familii': '8,24 m · do 10 os. · 4 szt.',
    'antila-26cc': '7,80 m · do 8 os. · 2 szt.',
    'sedna-26': '7,90 m · do 7 os.',
    'aquantic-25t': '7,49 m · do 8 os.',
    'phobos-25ex': '7,49 m · do 7 os.',
    'antila-24-4': '7,35 m · do 6 os.',
    'phobos-25': '7,49 m · do 8 os.',
    'phobos-24-5': '7,45 m · do 8 os.',
    'solina-22': '6,75 m · do 4 os.',
    'phobos-21': '6,16 m · do 4 os. · 4 szt.'
  };
  const boatProperNames = {
    'maxus-33-1-rs': 'Zacisze',
    'antila-30': 'Atena',
    'antila-27-familii': '4 jachty',
    'antila-26cc': 'Neon · Meon',
    'sedna-26': 'Ento',
    'aquantic-25t': 'Asteria',
    'phobos-25ex': 'Aptis',
    'antila-24-4': 'Selavi',
    'phobos-25': 'Nike',
    'phobos-24-5': 'Limoncello',
    'solina-22': 'Hanka',
    'phobos-21': '4 jachty'
  };
  if (models) {
    models.querySelectorAll('a[data-boat-link]').forEach(link => {
      if (link.querySelector('.lk-boat-media')) return;
      const img = link.querySelector('img');
      const existingBadge = link.querySelector('.ij-boat-name');
      const modelTitle = [...link.childNodes]
        .filter(n => n.nodeType === 3)
        .map(n => n.textContent)
        .join('')
        .trim() || link.textContent.trim();
      const rawSlug = (link.dataset.boatSlug || modelTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
      const slug = rawSlug === 'aquatic-25t' ? 'aquantic-25t' : rawSlug;
      link.dataset.boatSlug = slug;
      const proper = existingBadge ? existingBadge.textContent.trim() : (boatProperNames[slug] || '');
      const media = document.createElement('span');
      media.className = 'lk-boat-media';
      if (img) {
        img.width = 400;
        img.height = 240;
        media.append(img);
      }
      const body = document.createElement('span');
      body.className = 'lk-boat-body';
      const name = document.createElement('span');
      name.className = 'lk-boat-name';
      name.append(document.createTextNode(modelTitle));
      if (proper) {
        const badge = document.createElement('span');
        badge.className = 'ij-boat-name notranslate';
        badge.setAttribute('translate', 'no');
        badge.textContent = proper;
        name.append(' ', badge);
      }
      const meta = document.createElement('span');
      meta.className = 'lk-boat-meta';
      meta.setAttribute('aria-hidden', 'true');
      meta.dataset.spec = boatSpecs[slug] || 'Czarter Mazury';
      meta.dataset.cta = 'Zobacz →';
      body.append(name, meta);
      link.replaceChildren(media, body);
    });
  }

  for (const group of [menu,models]) if (group) Array.from(group.children).forEach((el,i) => el.style.setProperty('--seq',i));
  menu.classList.add('lk-intro');
  setTimeout(()=>menu.classList.remove('lk-intro'),960);

  function syncFleetTop() {
    if (!models || !header) return;
    const head = header.querySelector('.head') || header;
    const rect = head.getBoundingClientRect();
    const top = Math.max(72, Math.round(rect.bottom + 10));
    models.style.setProperty('--fleet-top', top + 'px');
  }

  function syncPopoverState() {
    if (!models) return;
    const openNow = !models.hidden;
    if (openNow && desktop.matches) {
      syncFleetTop();
      models.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
      if (hasPopover) {
        if (models.getAttribute('popover') !== 'manual') models.setAttribute('popover', 'manual');
        if (!models.matches(':popover-open')) {
          try { models.showPopover(); } catch {}
        }
      }
    } else {
      if (hasPopover && models.matches(':popover-open')) {
        try { models.hidePopover(); } catch {}
      }
      if (!desktop.matches && models.hasAttribute('popover')) {
        models.removeAttribute('popover');
      }
    }
  }

  if (models) {
    new MutationObserver(syncPopoverState).observe(models, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', () => { if (!models.hidden) syncPopoverState(); }, { passive: true });
    window.addEventListener('scroll', () => { if (!models.hidden && desktop.matches) syncFleetTop(); }, { passive: true });
    desktop.addEventListener('change', syncPopoverState);
  }

  let timer, preview=false;
  function show(visible) {
    models.hidden=!visible;
    button.setAttribute('aria-expanded',String(visible));
    syncPopoverState();
  }
  function isInsideFleet() {
    return fly.matches(':hover') || models.matches(':hover') || fly.matches(':focus-within') || models.matches(':focus-within');
  }
  fly.addEventListener('pointerenter', e => {
    clearTimeout(timer);
    if (!mouse.matches || e.pointerType !== 'mouse' || !models.hidden) return;
    timer=setTimeout(()=>{
      if (!mouse.matches || !fly.matches(':hover') || !models.hidden) return;
      preview=true;
      show(true);
    },220);
  });
  models.addEventListener('pointerenter', () => { clearTimeout(timer); });
  const scheduleLeave = () => {
    clearTimeout(timer);
    if (preview) timer=setTimeout(()=>{
      if (!isInsideFleet() && preview) {
        preview=false; show(false);
      }
    },260);
  };
  fly.addEventListener('pointerleave', scheduleLeave);
  models.addEventListener('pointerleave', scheduleLeave);
  button.addEventListener('click', () => {clearTimeout(timer);preview=false;});
  document.addEventListener('keydown', e => {
    if (e.key==='Escape') {clearTimeout(timer);preview=false;}
    if (e.key==='ArrowDown' && document.activeElement===button) {
      e.preventDefault();clearTimeout(timer);preview=false;show(true);
      models.querySelector('a').focus();
    }
  });
  toggle.addEventListener('click', () => {
    menu.scrollTop=0;
    toggle.setAttribute('aria-label',menu.classList.contains('expanded')?'Zamknij menu':'Menu');
  });
  new MutationObserver(()=>{
    if (!menu.classList.contains('expanded')) toggle.setAttribute('aria-label','Menu');
  }).observe(menu,{attributes:true,attributeFilter:['class']});

  // Pływające menu górne (headroom): chowa się przy przewijaniu w dół, natychmiast wraca przy ruchu w górę.
  if (header) {
    let lastY = Math.max(0, window.scrollY || 0);
    let ticking = false;
    let accum = 0;

    function isHeaderLockedOpen() {
      const langMenu = document.getElementById('lk-lang-menu');
      const langOpen = !!(langMenu && (langMenu.hasAttribute('popover') ? langMenu.matches(':popover-open') : !langMenu.hidden));
      return menu.classList.contains('expanded')
        || (models && !models.hidden)
        || langOpen
        || header.matches(':focus-within');
    }

    function updateFloatingHeader() {
      ticking = false;
      const y = Math.max(0, window.scrollY || 0);
      const dy = y - lastY;
      lastY = y;

      const atTop = y <= 36;
      const pastBar = y > Math.max(115, (header.offsetHeight || 100) + 16);

      if (atTop) {
        accum = 0;
        header.classList.remove('is-head-floating', 'is-head-hidden');
        syncFleetTop();
        return;
      }

      header.classList.add('is-head-floating');

      if (isHeaderLockedOpen()) {
        accum = 0;
        header.classList.remove('is-head-hidden');
        syncFleetTop();
        return;
      }

      if ((dy > 0 && accum < 0) || (dy < 0 && accum > 0)) accum = 0;
      accum += dy;

      if (pastBar && accum > 18) {
        header.classList.add('is-head-hidden');
        accum = 0;
      } else if (accum < -6) {
        header.classList.remove('is-head-hidden');
        accum = 0;
        syncFleetTop();
      }
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateFloatingHeader);
      }
    }, { passive: true });
    updateFloatingHeader();
  }
})();

// Płynne wideo-tła podstron (rejs.mp4 · MWG lazy + IntersectionObserver + prefers-reduced-motion)
;(() => {
  const videos = Array.from(document.querySelectorAll('video[data-ambient-video]'));
  if (!videos.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!navigator.connection?.saveData;

  function seekStart(v) {
    const start = parseFloat(v.dataset.start || '0');
    if (!start || v.dataset.seeked === '1') return;
    try {
      if (v.seekable && v.seekable.length && v.seekable.end(v.seekable.length - 1) > start) {
        v.currentTime = start;
        v.dataset.seeked = '1';
      }
    } catch {}
  }

  function playSafe(v) {
    if (reduced.matches || saveData || document.hidden) {
      v.pause();
      return;
    }
    v.muted = true;
    if (v.dataset.src && !v.getAttribute('src')) {
      v.src = v.dataset.src;
      v.load();
    }
    if (v.readyState >= 1) seekStart(v);
    v.play().catch(() => {});
  }

  const visibleSet = new WeakSet();
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          const v = entry.target;
          if (entry.isIntersecting) {
            visibleSet.add(v);
            playSafe(v);
          } else {
            visibleSet.delete(v);
            v.pause();
          }
        }
      }, { rootMargin: '120px 0px' })
    : null;

  for (const v of videos) {
    v.muted = true;
    v.playsInline = true;
    v.addEventListener('loadedmetadata', () => seekStart(v), { once: true });
    if (io) io.observe(v);
    else playSafe(v);
  }

  function syncAll() {
    for (const v of videos) {
      if (reduced.matches || saveData || document.hidden) v.pause();
      else if (!io || visibleSet.has(v)) playSafe(v);
    }
  }
  document.addEventListener('visibilitychange', syncAll);
  reduced.addEventListener('change', syncAll);
})();

// Zwijana w górę wyszukiwarka na mobile na stronie głównej (.landing #search)
;(() => {
  const form = document.querySelector('.landing #search');
  if (!form) return;
  const submitBtn = form.querySelector('button[type="submit"]');
  const closeBtn = document.getElementById('search-collapse');
  const mobMQ = matchMedia('(max-width: 767px)');

  function setCollapsed(collapsed) {
    form.dataset.mobCollapsed = collapsed ? 'true' : 'false';
    if (submitBtn) submitBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  }

  function isOverlayOpen() {
    const cal = document.getElementById('calendar');
    if (cal && cal.open) return true;
    return !!document.querySelector('.glass-picker:popover-open');
  }

  // Pierwsze tapnięcie w „Szukaj jachtu” na mobile rozwija panel w górę; drugie wysyła formularz
  form.addEventListener('submit', e => {
    if (mobMQ.matches && form.dataset.mobCollapsed === 'true') {
      e.preventDefault();
      e.stopImmediatePropagation();
      setCollapsed(false);
    }
  }, true);

  if (submitBtn) {
    submitBtn.addEventListener('click', e => {
      if (mobMQ.matches && form.dataset.mobCollapsed === 'true') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setCollapsed(false);
      }
    }, true);
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', e => {
      e.preventDefault();
      setCollapsed(true);
      submitBtn?.focus({ preventScroll: true });
    });
  }

  document.addEventListener('click', e => {
    if (!mobMQ.matches || form.dataset.mobCollapsed !== 'false') return;
    if (isOverlayOpen()) return;
    if (e.target.closest('#search, #calendar, .glass-picker')) return;
    setCollapsed(true);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobMQ.matches && form.dataset.mobCollapsed === 'false' && !isOverlayOpen()) {
      setCollapsed(true);
      submitBtn?.focus({ preventScroll: true });
    }
  });
})();
