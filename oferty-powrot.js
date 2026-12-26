document.addEventListener('DOMContentLoaded',() => {
  const values = new URLSearchParams(location.search);
  const filters = new URLSearchParams();
  for (const key of ['q', 'model', 'crew','od','do','osoby','sprzet']) {
    for (const value of values.getAll(key)) {
      if (key === 'model' && !/[A-Z]/.test(value)) continue;
      if (value) filters.append(key,value);
    }
  }
  for (const link of document.querySelectorAll('.ij-crumb a, .ij-return')) link.search = filters.toString();
  const sms=document.querySelector('.ij-hero-quick a[href^="sms:"], .ij-actions a[href^="sms:"]');
  const model=document.querySelector('.ij-overview h1')?.textContent.trim();
  const number=document.querySelector('main[data-offer]')?.dataset.offer;
  if(sms&&model&&number){
    const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    let text='Dzień dobry, proszę o cenę i dostępność jachtu '+model+' (oferta '+number+').';
    const trip=new URLSearchParams(location.search);
    const start=trip.get('od'), end=trip.get('do'), crew=trip.get('osoby')||trip.get('crew');
    if(valid(start)&&valid(end)&&end>start) text+=' Termin '+format(start)+' – '+format(end)+'.';
    if(/^([1-9]|10)$/.test(crew)) text+=' Załoga '+crew+' os.';
    sms.href='sms:+48668477351'+(ios?'&':'?')+'body='+encodeURIComponent(text);
  }
});
