(() => {
  const boats = {"56839":{"name":"Phobos 25","port":"Yacht Port, Piękna Góra","year":"2023","crew":8,"berths":"6+2","length":"7,49 m","hp":"5 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","ogrzewanie","silnik zaburtowy"],"note":"","proper":"Nike"},"56840":{"name":"Phobos 24.5","proper":"Limoncello","port":"Yacht Port, Piękna Góra","year":"2021","crew":8,"berths":"6+2","length":"7,45 m","hp":"5 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","ogrzewanie","silnik zaburtowy"],"note":""},"56837":{"name":"Solina 22","port":"Yacht Port, Piękna Góra","year":"2016","crew":4,"berths":"2+2","length":"6,75 m","hp":"5 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","ogrzewanie","silnik zaburtowy"],"note":"","proper":"Hanka"},"56836":{"name":"Sedna 26","port":"Yacht Port, Piękna Góra","year":"2021","crew":7,"berths":"6+1","length":"7,9 m","hp":"8 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","ogrzewanie","silnik zaburtowy"],"note":"","proper":"Ento"},"56191":{"name":"Phobos 21","port":"Yacht Port, Piękna Góra","year":"2019","crew":4,"berths":"2+2","length":"6,16 m","hp":"4 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","silnik zaburtowy"],"note":"","proper":"Nasza"},"56193":{"name":"Phobos 21","port":"Yacht Port, Piękna Góra","year":"2021","crew":4,"berths":"2+2","length":"6,16 m","hp":"5 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","silnik zaburtowy"],"note":"","proper":"Twoja"},"56194":{"name":"Phobos 21","port":"Yacht Port, Piękna Góra","year":"2021","crew":4,"berths":"2+2","length":"6,16 m","hp":"5 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","silnik zaburtowy"],"note":"","proper":"Baccarat"},"56192":{"name":"Phobos 21","proper":"Moja","port":"Yacht Port, Piękna Góra","year":"2021","crew":4,"berths":"2+2","length":"6,16 m","hp":"4 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","silnik zaburtowy"],"note":""},"56631":{"name":"Maxus 33.1 RS","port":"Yacht Port, Piękna Góra","year":"2015","crew":10,"berths":"8+2","length":"9,95 m","hp":"20 KM","deposit":"3 000 zł","cleaning":"200 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"3","gear":["lodówka","ogrzewanie","koło sterowe","ster strumieniowy","ciepła woda","echosonda","szprycbuda","silnik stacjonarny"],"note":"","proper":"Zacisze"},"56834":{"name":"Antila 30","port":"Yacht Port, Piękna Góra","year":"2023","crew":10,"berths":"8+2","length":"8,85 m","hp":"15 KM","deposit":"3 000 zł","cleaning":"200 zł (oblig.)","wc":"WC stacjonarne (w cenie)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"3","gear":["lodówka","ogrzewanie","koło sterowe","ster strumieniowy","ciepła woda","prysznic wew.","WC stacjonarne","echosonda","bimini","szprycbuda","silnik zaburtowy"],"note":"","proper":"Atena"},"56630":{"name":"Antila 27","port":"Yacht Port, Piękna Góra","year":"2016","crew":10,"berths":"8+2","length":"8,24 m","hp":"9,9 KM","deposit":"1 500 zł","cleaning":"200 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"3","gear":["lodówka","ogrzewanie","szprycbuda","silnik zaburtowy"],"note":"","proper":"Majster"},"56629":{"name":"Antila 27","port":"Yacht Port, Piękna Góra","year":"2016","crew":10,"berths":"8+2","length":"8,24 m","hp":"9,9 KM","deposit":"1 500 zł","cleaning":"200 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"3","gear":["lodówka","ogrzewanie","szprycbuda","silnik zaburtowy"],"note":"","proper":"Szalona Julia"},"56196":{"name":"Antila 27","port":"Yacht Port, Piękna Góra","year":"2022","crew":10,"berths":"8+2","length":"8,24 m","hp":"9,9 KM","deposit":"1 500 zł","cleaning":"200 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"3","gear":["lodówka","ogrzewanie","szprycbuda","silnik zaburtowy"],"note":"","proper":"Antares"},"56835":{"name":"Antila 27","port":"Yacht Port, Piękna Góra","year":"2022","crew":10,"berths":"8+2","length":"8,24 m","hp":"9,8 KM","deposit":"1 500 zł","cleaning":"200 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"3","gear":["lodówka","ogrzewanie","szprycbuda","silnik zaburtowy"],"note":"Zdjęcie poglądowe. Kolor tapicerki lub drewna może się różnić.","proper":"Afrodyta"},"56199":{"name":"Antila 26cc","port":"Yacht Port, Piękna Góra","year":"2021","crew":8,"berths":"6+2","length":"7,8 m","hp":"6 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"2","gear":["lodówka","ogrzewanie","silnik zaburtowy"],"note":"Zdjęcie poglądowe. Kolor tapicerki lub drewna może się różnić.","proper":"Meon"},"56198":{"name":"Antila 26cc","port":"Yacht Port, Piękna Góra","year":"2018","crew":8,"berths":"6+2","length":"7,8 m","hp":"6 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"2","gear":["lodówka","ogrzewanie","silnik zaburtowy"],"note":"Na zdjęciu widać silnik Mercury. Według opisu jacht ma silnik Tohatsu 6 KM. Przed rezerwacją potwierdź model silnika.","proper":"Neon"},"56838":{"name":"Antila 24.4","proper":"Selavi","port":"Yacht Port, Piękna Góra","year":"2023","crew":6,"berths":"4+2","length":"7,35 m","hp":"5 KM","deposit":"1 000 zł","cleaning":"150 zł (oblig.)","wc":"WC chemiczne (opcjonalnie 50 zł)","fuel":"5 l w cenie czarteru","pets":"Dozwolone","patent":"żeglarz jachtowy + dowód osobisty","pickup":"16:00–19:00","dropoff":"09:00–12:00","cabins":"0","gear":["lodówka","ogrzewanie","silnik zaburtowy"],"note":""}};
  const root = document.querySelector('main.fc'), dialog = document.querySelector('#fc-compare');
  const panel = root.querySelector('.fc-bar'), opener = panel.querySelector('[data-open-compare]');
  const choices = [...root.querySelectorAll('[data-compare]')], matrix = dialog.querySelector('.fc-matrix');
  const prefix = root.dataset.offer ? '../' : '';
  const key = 'lik:porownanie:1';
  const columns = [['Załoga','crew'],['Układ koi','berths'],['Zamykane sypialnie','cabins'],['Rok produkcji','year'],
    ['Długość kadłuba','length'],['Moc silnika','hp'],['Kaucja zwrotna','deposit'],['Sprzątanie końcowe','cleaning'],
    ['Toaleta','wc'],['Paliwo','fuel'],['Zwierzęta','pets'],['Uprawnienia','patent'],
    ['Port','port'],['Odbiór','pickup'],['Zwrot','dropoff']];
  let ids = [];
  function read() {
    try {
      const parsed = JSON.parse(sessionStorage.getItem(key) || '[]');
      if (Array.isArray(parsed)) ids = [...new Set(parsed)].filter(id => /^\d{5}$/.test(id) && typeof id === 'string' && boats[id]).slice(0,3);
    } catch {}
    paint();
  }
  function paint() {
    panel.hidden = !ids.length;
    opener.textContent = ids.length<2 ? 'Wybrano 1 z 3' : 'Porównaj ('+ids.length+')';
    panel.querySelector('.sr').textContent = 'W porównaniu '+ids.length+' z 3 ofert.';
    panel.querySelector('.fc-picked').replaceChildren();
    for (const id of ids) {
      const del = document.createElement('button');
      del.type = 'button'; del.textContent = id+' ×';
      del.setAttribute('aria-label','Usuń ofertę '+id+' z porównania');
      del.onclick = () => { toggle(id); if (ids.length) opener.focus({preventScroll:true}); };
      panel.querySelector('.fc-picked').append(del);
    }
    for (const b of choices) {
      const added = ids.includes(b.dataset.compare);
      b.hidden = false;
      b.setAttribute('aria-pressed',String(added));
      b.querySelector('span').textContent = added ? 'Wybrano' : 'Porównaj';
    }
    if (dialog.open) {
      if (!ids.length) dialog.close();
      else render();
    }
  }
  function commit() {
    try {sessionStorage.setItem(key,JSON.stringify(ids));} catch {}
    paint();
  }
  function toggle(id) {
    if (ids.includes(id)) ids = ids.filter(v => v !== id);
    else if (ids.length===3) { open('Wybrano już trzy jachty. Usuń jeden, aby dodać kolejny.'); return; }
    else ids.push(id);
    commit();
  }
  function el(parent,tag,text) {
    const node = document.createElement(tag); if (text !== undefined) node.textContent = text; parent.append(node); return node;
  }
  function render(note='') {
    matrix.replaceChildren();
    dialog.querySelector('.fc-foot a').hidden = ids.length===3;
    if (note||ids.length===1) el(matrix,'p',note||'Wybierz jeszcze jeden lub dwa jachty z listy.');
    const table = el(matrix,'table'), head = el(table,'thead'), row = el(head,'tr');
    table.setAttribute('aria-label','Parametry i wyposażenie wybranych jachtów');
    const body = el(table,'tbody');
    for (const id of ids) {
      const boat = boats[id], th = el(row,'th');
      th.scope='col';
      th.id='fc-boat-'+id;
      const displayName = boat.proper ? boat.name + ' · ' + boat.proper : boat.name;
      th.abbr=displayName+', nr '+id;
      const link = el(th,'a');
      link.href = prefix+'oferty-jachtow/'+id+'.html';
      link.dataset.ij = link.dataset.trip = '';
      const image = el(link,'img'); image.src = prefix+'oferty-jachtow/'+id+'.jpg'; image.alt = '';
      el(link,'span',displayName); el(link,'small','Nr '+id);
      if (boat.note.startsWith('Zdjęcie')) el(link,'small','Zdjęcie poglądowe');
      const del = el(th,'button','Usuń');
      del.setAttribute('aria-label','Usuń z porównania ofertę '+id);
      del.onclick = () => { toggle(id); if (dialog.open) dialog.querySelector('form button').focus({preventScroll:true}); };
    }
    let factNumber = 0;
    function addRow(label,format) {
      const heading = el(el(body,'tr'),'th',label); heading.colSpan = ids.length;
      heading.id = 'fc-fact-'+(++factNumber);
      const line = el(body,'tr');
      for (const id of ids) {
        const cell = el(line,'td',format(boats[id]));
        cell.headers = 'fc-boat-'+id+' '+heading.id;
      }
    }
    for (const [label,prop] of columns) {
      addRow(label, b => b[prop]);
      if (prop === 'hp' && ids.includes('56198')) addRow('Dane silnika', b=>b===boats['56198']?'Potwierdź model silnika przed rezerwacją':'—');
    }
    const features = [...new Set(ids.flatMap(id=>boats[id].gear))];
    for (const feature of features) addRow(feature[0].toLocaleUpperCase('pl')+feature.slice(1), b => b.gear.includes(feature)?'Tak':'—');
    const links = el(el(table,'tfoot'),'tr');
    for (const id of ids) {
      const cell = el(links,'td');
      cell.headers = 'fc-boat-'+id;
      const link = el(cell,'a','Termin');
      link.dataset.ij = link.dataset.trip = '';
      link.href = prefix+'kalendarz/?oferta='+id;
      link.setAttribute('aria-label','Wybierz termin dla oferty '+id);
    }
    el(matrix,'p','Kreska oznacza brak informacji w ofercie. Termin i cenę potwierdza armator.');
    root.dispatchEvent(new Event('tripchange'));
  }
  function open(note='') {
    render(note); dialog.showModal(); dialog.scrollTop = 0;
  }
  if (!prefix) dialog.querySelector('.fc-foot a').onclick = e => { e.preventDefault(); dialog.close(); };
  dialog.querySelector('.fc-foot button').onclick = () => { ids = []; commit(); };
  opener.onclick = () => open();
  for (const b of choices) b.onclick = () => toggle(b.dataset.compare);
  read(); window.addEventListener('pageshow',read);
})();
