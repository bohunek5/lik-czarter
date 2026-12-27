'use strict';
/**
 * Interaktywna, prawdziwa mapa Szlaku Wielkich Jezior Mazurskich (Leaflet + OSM/Carto + OpenSeaMap + Satelita)
 * z 6 realnymi trasami startującymi z Yacht Port Piękna Góra 4C (54.028967, 21.727695).
 */
(() => {
  const host = document.getElementById('wjm-map');
  if (!host || typeof L === 'undefined') return;

  const BASE_PORT = {
    name: 'Yacht Port Piękna Góra 4C',
    coords: [54.028967, 21.727695],
    desc: 'Port bazowy LIK Czarter (styk jezior Tajty i Kisajno). Stąd wypływają wszystkie 17 jachtów.',
  };

  // Orientacyjny przebieg trasy na podkładzie OpenStreetMap z Pięknej Góry na południe do ujścia Kanału Tałckiego
  const SOUTH_TO_TALTY = [
    [54.028967, 21.727695],
    [54.02537, 21.73217],
    [54.02326, 21.73938],
    [54.01879, 21.74557],
    [54.01065, 21.74850],
    [54.00105, 21.76657],
    [53.99443, 21.76751],
    [53.97205, 21.76846],
    [53.96490, 21.75801],
    [53.95905, 21.74656],
    [53.94604, 21.74640], // Kanał Kula
    [53.93691, 21.73697],
    [53.91850, 21.70750],
    [53.91073, 21.69197],
    [53.90078, 21.66681],
    [53.90310, 21.65677], // Kanał Szymoński
    [53.90293, 21.65540],
    [53.89180, 21.64055],
    [53.88179, 21.62809], // Kanał Mioduński
    [53.88026, 21.61741],
    [53.87837, 21.60232],
    [53.87806, 21.59860],
    [53.87564, 21.59328],
    [53.87491, 21.59059], // Kanał Grunwaldzki
    [53.87415, 21.58587],
    [53.87079, 21.56281], // Kanał Tałcki
    [53.86943, 21.55770],
    [53.86433, 21.54283],
  ];

  // Wspólny ślad OSM z ujścia Kanału Tałckiego przez Tałty do Mikołajek
  const TALTY_TO_MIKOLAJKI = [
    [53.86168, 21.54077],
    [53.84952, 21.54826],
    [53.83951, 21.55336],
    [53.83042, 21.55254],
    [53.82315, 21.55971],
    [53.81683, 21.56501],
    [53.80918, 21.56609],
    [53.80041, 21.57088],
  ];

  const ROUTES = [
    {
      id: 'mamry',
      tab: 'Mamry i Węgorzewo',
      direction: 'Na północ',
      title: 'Na <em>Mamry i do Węgorzewa</em>',
      days: '4–7 dni',
      distance: 'ok. 56 km (w obie strony)',
      level: 'Dla każdego',
      color: '#0d6e7a',
      summary: 'Klasyczny kurs na północ przez malownicze wyspy Kisajna i Łabędzi Szlak. Przez szeroki Dargin i urokliwe Kirsajty dopłyniesz na wielkie, czyste Mamry, aż po bunkry w Mamerkach i port w Węgorzewie.',
      tip: 'Na Kisajnie trzymaj się głównego szlaku żeglownego (boje czerwone i zielone) — zatoki między wyspami bywają płytkie.',
      waypoints: [
        { name: 'Yacht Port Piękna Góra', km: '0 km', coords: [54.028967, 21.727695], desc: 'Start rejsu — wyjście na Kanał Pięknej Góry i jezioro Kisajno.' },
        { name: 'Kisajno · Łabędzi Szlak', km: '6 km', coords: [54.06656, 21.71660], desc: 'Archipelag wysp i rezerwat ptactwa. Spokojna woda i dzikie zatoki.' },
        { name: 'Jezioro Dargin', km: '12 km', coords: [54.1135, 21.7175], desc: 'Otwarta, wietrzna tafla. Dobre miejsce na długie halsy.' },
        { name: 'Kirsajty (przesmyk)', km: '17 km', coords: [54.1560, 21.7115], desc: 'Malownicze, płytkie jezioro łączące Dargin z Mamrami — trzymaj się środka szlaku.' },
        { name: 'Mamerki · Mamry', km: '23 km', coords: [54.1897, 21.6625], desc: 'Przystań w lesie i słynny kompleks bunkrów z II wojny światowej.' },
        { name: 'Węgorzewo (Port Keja)', km: '28 km', coords: [54.21072, 21.73149], desc: 'Północny kraniec Szlaku WJM — duży port, sklepy, zamek i rzeka Węgorapa.' },
      ],
      track: [
        [54.028967, 21.727695],
        [54.03035, 21.72911],
        [54.03089, 21.72891],
        [54.03140, 21.72967],
        [54.0365, 21.7320],
        [54.0437, 21.7305],
        [54.04785, 21.72511],
        [54.05444, 21.71797],
        [54.06067, 21.71616],
        [54.06656, 21.71660],
        [54.07690, 21.71094],
        [54.0955, 21.7155],
        [54.1135, 21.7175],
        [54.1300, 21.7185],
        [54.1422, 21.7212],
        [54.1495, 21.7175],
        [54.1560, 21.7115],
        [54.1695, 21.7030],
        [54.1820, 21.6860],
        [54.1897, 21.6625],
        [54.1945, 21.6920],
        [54.1995, 21.7145],
        [54.20331, 21.72848],
        [54.21027, 21.73072],
        [54.21072, 21.73149],
      ],
    },
    {
      id: 'sniardwy',
      tab: 'Śniardwy i Mikołajki',
      direction: 'Na południe',
      title: 'Na <em>Śniardwy i do Mikołajek</em>',
      days: '5–7 dni',
      distance: 'ok. 86 km (w obie strony)',
      level: 'Średni (otwarta woda)',
      color: '#c96f1b',
      summary: 'Najpopularniejszy szlak Mazur. Z Pięknej Góry płyniesz przez Kanał Niegociński na szeroki Niegocin, potem przez malowniczy ciąg kanałów (Kula, Szymoński, Mioduński, Grunwaldzki, Tałcki) aż do tętniących życiem Mikołajek i na największe polskie jezioro — Śniardwy.',
      tip: 'W kanałach żeglujemy wyłącznie na silniku (złożony żagiel, bez fali). Przed wyjściem na Śniardwy sprawdź prognozę wiatru i omijaj kamieniste mielizny przy wyspach.',
      waypoints: [
        { name: 'Yacht Port Piękna Góra', km: '0 km', coords: [54.028967, 21.727695], desc: 'Start z Tajt w stronę Kanału Niegocińskiego (Wilkasy).' },
        { name: 'Jezioro Niegocin', km: '5 km', coords: [53.99443, 21.76751], desc: 'Wielka otwarta tafla na południe od Giżycka. Po drodze porty w Wilkasach i Rydzewie.' },
        { name: 'Kanał Kula · Jezioro Jagodne', km: '15 km', coords: [53.94604, 21.74640], desc: 'Najkrótszy kanał na Mazurach otwierający długą rynnę Jeziora Jagodnego.' },
        { name: 'Szlak kanałów (Szymon – Tałcki)', km: '25 km', coords: [53.88026, 21.61741], desc: 'Zaciszny odcinek leśnych kanałów łączący jeziora Szymoneckie, Szymon, Kotek i Tałtowisko.' },
        { name: 'Mikołajki (Wioska Żeglarska)', km: '35 km', coords: [53.80041, 21.57088], desc: 'Żeglarska stolica Mazur — restauracje, koncerty szantowe i duże keje.' },
        { name: 'Jezioro Śniardwy', km: '43 km', coords: [53.75054, 21.65337], desc: 'Mazurskie morze (113 km²). Przestrzeń, horyzont i piękne zachody słońca.' },
      ],
      track: [
        ...SOUTH_TO_TALTY,
        ...TALTY_TO_MIKOLAJKI,
        [53.79753, 21.57106],
        [53.79005, 21.58065],
        [53.78287, 21.58798],
        [53.77651, 21.59911],
        [53.77033, 21.61047],
        [53.76163, 21.62962],
        [53.75054, 21.65337],
        [53.7450, 21.6960],
      ],
    },
    {
      id: 'petla-gizycka',
      tab: 'Pętla Giżycka',
      direction: 'Wokół Wyspy Giżyckiej',
      title: 'Pętla <em>Giżycka</em> (Tajty – Niegocin – Kisajno)',
      days: '1–2 dni',
      distance: 'ok. 22 km (pętla)',
      level: 'Łatwy · idealny na start',
      color: '#1b7a5a',
      summary: 'Świetna jednodniowa albo weekendowa pętla dookoła Wyspy Giżyckiej. Wypływasz z Pięknej Góry na jezioro Tajty, przechodzisz Kanałem Niegocińskim pod Wilkasami na Niegocin, cumujesz w Ekomarinie Giżycko i wracasz przez słynny Most Obrotowy w Kanale Łuczańskim oraz Kisajno.',
      tip: 'Sprawdź godziny otwarcia zabytkowego Mostu Obrotowego w Giżycku (otwierany dla ruchu wodnego kilka razy dziennie, m.in. w okolicach 10:30, 12:35, 14:35, 17:30).',
      waypoints: [
        { name: 'Yacht Port Piękna Góra', km: '0 km', coords: [54.028967, 21.727695], desc: 'Start i meta pętli — bez konieczności wracania tą samą drogą.' },
        { name: 'Kanał Niegociński · Wilkasy', km: '3 km', coords: [54.02326, 21.73938], desc: 'Krótki, zalesiony kanał łączący Tajty z Niegocinem. Zaraz za nim zatoka w Wilkasach.' },
        { name: 'Ekomarina Giżycko', km: '8 km', coords: [54.03043, 21.76648], desc: 'Nowoczesny port w centrum miasta, molo, plaża i świetna baza na obiad.' },
        { name: 'Most Obrotowy (Kanał Łuczański)', km: '10 km', coords: [54.03970, 21.75660], desc: 'Jedyny taki czynny most obrotowy w Polsce z XIX wieku — atrakcja dla całej załogi.' },
        { name: 'Kisajno · Kanał Pięknej Góry', km: '18 km', coords: [54.03140, 21.72967], desc: 'Spokojny powrót wzdłuż zachodniego brzegu Kisajna z powrotem na Tajty.' },
      ],
      track: [
        [54.028967, 21.727695],
        [54.02537, 21.73217],
        [54.02326, 21.73938],
        [54.01879, 21.74557],
        [54.01498, 21.75176],
        [54.02326, 21.76159],
        [54.03043, 21.76648],
        [54.03211, 21.76282],
        [54.03384, 21.76230],
        [54.03539, 21.76146],
        [54.03970, 21.75660],
        [54.04327, 21.75433],
        [54.04390, 21.75072],
        [54.04140, 21.74396],
        [54.04138, 21.73528],
        [54.0365, 21.7320],
        [54.03140, 21.72967],
        [54.03089, 21.72891],
        [54.03035, 21.72911],
        [54.028967, 21.727695],
      ],
    },
    {
      id: 'sztynort-dobskie',
      tab: 'Sztynort i Dobskie',
      direction: 'Strefa Ciszy · PN-ZACH',
      title: 'Sztynort i <em>Jezioro Dobskie</em>',
      days: '2–4 dni',
      distance: 'ok. 44 km (w obie strony)',
      level: 'Dla szukających ciszy',
      color: '#2d5fa1',
      summary: 'Rejs, który łączy dwa światy Mazur: klimatyczną, kultową marinę w Sztynorcie (ze słynną tawerną Zęza i zabytkowym pałacem) oraz absolutny spokój objętego strefą ciszy Jeziora Dobskiego z rezerwatem Wyspa Kormoranów i legendarną Wyspą Gilma.',
      tip: 'Na Jeziorze Dobskim obowiązuje całkowity zakaz używania silników spalinowych — wpływaj wyłącznie pod żaglami. Pamiętaj o kamienistych rafach wokół wysp.',
      waypoints: [
        { name: 'Yacht Port Piękna Góra', km: '0 km', coords: [54.028967, 21.727695], desc: 'Wyjście przez Kanał Pięknej Góry na północne Kisajno.' },
        { name: 'Kisajno · Dargin', km: '11 km', coords: [54.1120, 21.7140], desc: 'Przejście z wyspiarskiego Kisajna na rozległy Dargin.' },
        { name: 'Cieśnina Łabap', km: '14 km', coords: [54.1155, 21.6950], desc: 'Wąskie przejście na zachód, brama do strefy ciszy Jeziora Dobskiego.' },
        { name: 'Jezioro Dobskie (Wyspa Gilma)', km: '18 km', coords: [54.1060, 21.6530], desc: 'Strefa ciszy bez motorówek. Krystaliczna woda, kormorany i staropruskie grodzisko.' },
        { name: 'Port Sztynort', km: '22 km', coords: [54.1308, 21.6820], desc: 'Jeden z najsłynniejszych portów Mazur — zabytkowa aleja dębowa, pałac i Zęza.' },
      ],
      track: [
        [54.028967, 21.727695],
        [54.03035, 21.72911],
        [54.03140, 21.72967],
        [54.0365, 21.7320],
        [54.04785, 21.72511],
        [54.05444, 21.71797],
        [54.06656, 21.71660],
        [54.07690, 21.71094],
        [54.0955, 21.7155],
        [54.1120, 21.7140],
        [54.1155, 21.6950],
        [54.1160, 21.6780],
        [54.1060, 21.6530],
        [54.0980, 21.6410],
        [54.1110, 21.6620],
        [54.1170, 21.6775],
        [54.12312, 21.67810], // Kanał Sztynorcki
        [54.12372, 21.67817],
        [54.12469, 21.67877],
        [54.1308, 21.6820],
      ],
    },
    {
      id: 'ryn',
      tab: 'Do Rynu (Zamek)',
      direction: 'Odnoga z Tałt',
      title: 'Do <em>Rynu</em> pod Zamek Krzyżacki',
      days: '3–5 dni',
      distance: 'ok. 68 km (w obie strony)',
      level: 'Średni · malownicze brzegi',
      color: '#8c4a7d',
      summary: 'Świetna alternatywa dla zatłoczonych Mikołajek. Po przepłynięciu Niegocina i ciągu mazurskich kanałów skręcasz na Jeziorze Tałty na północ — w długą, otoczoną wysokimi zalesionymi skarpami rynnę Jeziora Ryńskiego, prosto do Ekomariny u stóp XIV-wiecznego zamku krzyżackiego.',
      tip: 'Jezioro Ryńskie jest długie i wąskie — przy wietrze wiejącym z północy lub południa przygotuj się na przyjemne, częste zwroty albo spokojny przelot z baksztagiem.',
      waypoints: [
        { name: 'Yacht Port Piękna Góra', km: '0 km', coords: [54.028967, 21.727695], desc: 'Start z Pięknej Góry przez Kanał Niegociński na Niegocin.' },
        { name: 'Rydzewo · Kanał Kula', km: '13 km', coords: [53.94604, 21.74640], desc: 'Klimatyczna wieś żeglarska i najkrótszy kanał na Mazurach.' },
        { name: 'Szlak kanałów (Szymon – Tałcki)', km: '24 km', coords: [53.88026, 21.61741], desc: 'Przejście przez jeziora Jagodne, Szymon, Kotek i Tałtowisko.' },
        { name: 'Rozwidlenie na Jeziorze Tałty', km: '27 km', coords: [53.86433, 21.54283], desc: 'Tu za Kanałem Tałckim odbijamy w prawo w długą rynnę Jeziora Ryńskiego.' },
        { name: 'Ekomarina Ryn (Zamek)', km: '34 km', coords: [53.93662, 21.54563], desc: 'Kameralny port w samym centrum Rynu z widokiem na monumentalny zamek krzyżacki.' },
      ],
      track: [
        ...SOUTH_TO_TALTY,
        [53.8655, 21.5350],
        [53.8725, 21.5235],
        [53.8860, 21.5145],
        [53.9015, 21.5170],
        [53.9165, 21.5250],
        [53.9285, 21.5370],
        [53.93662, 21.54563],
      ],
    },
    {
      id: 'ruciane-nidzkie',
      tab: 'Bełdany i Nidzkie',
      direction: 'Wielki rejs na południe',
      title: 'Bełdany, <em>Śluza Guzianka</em> i Nidzkie',
      days: '7–10 dni',
      distance: 'ok. 124 km (w obie strony)',
      level: 'Wyprawowy (ze śluzowaniem)',
      color: '#a93c35',
      summary: 'Największa przygoda dla załóg płynących na tydzień lub dłużej. Za Mikołajkami mijasz prom linowy w Wierzbie, wpływasz na leśne, fiordowe Bełdany, przechodzisz śluzowanie w Guziance i docierasz do Rucianego-Nidy oraz dzikiej Puszczy Piskiej nad Jeziorem Nidzkim.',
      tip: 'Przy promie linowym w Wierzbie zawsze ustąp pierwszeństwa promowi. Do śluzy Guzianka przygotuj długie cumy i odbijacze po obu burtach. Na Nidzkim za linią Ruciane obowiązuje strefa ciszy.',
      waypoints: [
        { name: 'Yacht Port Piękna Góra', km: '0 km', coords: [54.028967, 21.727695], desc: 'Start wielkiej wyprawy przez cały południowy szlak WJM.' },
        { name: 'Mikołajki', km: '35 km', coords: [53.80041, 21.57088], desc: 'Idealny przystanek w połowie drogi na zaopatrzenie i nocleg.' },
        { name: 'Wierzba · Prom i wejście na Bełdany', km: '41 km', coords: [53.75451, 21.59830], desc: 'Słynny prom linowy u wrót leśnego jeziora Bełdany.' },
        { name: 'Jezioro Bełdany (Wygryny / Galindia)', km: '48 km', coords: [53.69671, 21.57650], desc: 'Wąskie, osłonięte wysokim lasem jezioro z licznymi zatokami do cumowania na dziko.' },
        { name: 'Śluza Guzianka I i II', km: '56 km', coords: [53.66194, 21.56826], desc: 'Niezapomniane śluzowanie pokonujące ok. 2 m różnicy poziomów wody.' },
        { name: 'Ruciane-Nida · Jezioro Nidzkie', km: '62 km', coords: [53.63032, 21.54825], desc: 'Brama Puszczy Piskiej i strefa ciszy na jednym z najdzikszych jezior Mazur.' },
      ],
      track: [
        ...SOUTH_TO_TALTY,
        ...TALTY_TO_MIKOLAJKI,
        [53.79753, 21.57106],
        [53.78287, 21.58798],
        [53.77153, 21.59719],
        [53.76112, 21.60367],
        [53.75451, 21.59830], // Prom Wierzba
        [53.74214, 21.58217],
        [53.72556, 21.56603],
        [53.69671, 21.57650], // Bełdany
        [53.66778, 21.56054],
        [53.66194, 21.56826], // Śluza Guzianka
        [53.66215, 21.57354],
        [53.65462, 21.57782],
        [53.64677, 21.56908],
        [53.64489, 21.56778], // Kanał Nidzki
        [53.64138, 21.56271],
        [53.63835, 21.55083],
        [53.63032, 21.54825],
      ],
    },
  ];

  // Inicjalizacja prawdziwej mapy Leaflet
  const map = L.map(host, {
    center: [54.028967, 21.727695],
    zoom: 11,
    scrollWheelZoom: false,
    zoomControl: true,
  });

  const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors &middot; Znaki wodne: OpenSeaMap',
    maxZoom: 18,
  });
  const topoLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
    attribution: '&copy; Esri, OpenStreetMap &middot; Znaki wodne: OpenSeaMap',
    maxZoom: 18,
  });
  const satLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: '&copy; Esri World Imagery',
    maxZoom: 18,
  });
  const seaMarks = L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenSeaMap',
    maxZoom: 18,
    opacity: 0.92,
  });

  osmLayer.addTo(map);
  seaMarks.addTo(map);

  // Przełącznik warstwy (Mapa szlaku OSM / Topograficzna Esri / Satelita)
  const layerButtons = [...document.querySelectorAll('[data-wjm-layer]')];
  let currentBase = osmLayer;
  layerButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.wjmLayer;
      map.removeLayer(currentBase);
      currentBase = mode === 'sat' ? satLayer : mode === 'topo' ? topoLayer : osmLayer;
      currentBase.addTo(map);
      if (mode === 'sat') map.removeLayer(seaMarks);
      else if (!map.hasLayer(seaMarks)) seaMarks.addTo(map);
      layerButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  // Delikatne tło wszystkich pozostałych tras, aby widać było cały układ WJM
  const ghostGroup = L.layerGroup().addTo(map);
  const activeGroup = L.layerGroup().addTo(map);
  let boatMarker = null;
  let animFrame = null;

  function makePin(color, isBase, labelNum) {
    return L.divIcon({
      className: 'wjm-pin-wrap',
      html: isBase
        ? `<div class="wjm-pin wjm-pin-base" title="${BASE_PORT.name}"><span>LIK</span></div>`
        : `<div class="wjm-pin" style="--pin:${color}"><span>${labelNum}</span></div>`,
      iconSize: isBase ? [40, 40] : [28, 28],
      iconAnchor: isBase ? [20, 20] : [14, 14],
    });
  }

  function makeBoatIcon(color) {
    return L.divIcon({
      className: 'wjm-boat-wrap',
      html: `<div class="wjm-boat" style="--pin:${color}"><svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true"><path d="M13 3L5 19h8V3z" fill="#fffdf3"/><path d="M15 6l7 13h-7V6z" fill="#ffba32"/><path d="M3 21h22l-3 4H6l-3-4z" fill="#092e39"/></svg></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
  }

  // Elementy UI opisu trasy
  const tabsWrap = document.getElementById('wjm-tabs');
  const titleEl = document.getElementById('wjm-route-title');
  const kickerEl = document.getElementById('wjm-route-kicker');
  const metaEl = document.getElementById('wjm-route-meta');
  const summaryEl = document.getElementById('wjm-route-summary');
  const tipEl = document.getElementById('wjm-route-tip');
  const stopsEl = document.getElementById('wjm-route-stops');
  const playBtn = document.getElementById('wjm-play');
  const allBtn = document.getElementById('wjm-show-all');

  let activeRoute = ROUTES[0];

  function stopAnim() {
    if (animFrame) cancelAnimationFrame(animFrame);
    animFrame = null;
  }

  function animateBoat(route) {
    stopAnim();
    if (boatMarker) activeGroup.removeLayer(boatMarker);
    const pts = route.track;
    if (pts.length < 2) return;
    // Policz długości odcinków w układzie stopni
    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Math.hypot(pts[i + 1][0] - pts[i][0], (pts[i + 1][1] - pts[i][1]) * 0.59);
      segs.push({ a: pts[i], b: pts[i + 1], d });
      total += d;
    }
    boatMarker = L.marker(pts[0], { icon: makeBoatIcon(route.color), zIndexOffset: 1000 }).addTo(activeGroup);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      boatMarker.setLatLng(pts[pts.length - 1]);
      return;
    }
    const duration = 5200;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = p * p * (3 - 2 * p);
      let target = eased * total;
      let pos = pts[pts.length - 1];
      for (const s of segs) {
        if (target <= s.d || s === segs[segs.length - 1]) {
          const r = s.d ? Math.min(1, target / s.d) : 1;
          pos = [s.a[0] + (s.b[0] - s.a[0]) * r, s.a[1] + (s.b[1] - s.a[1]) * r];
          break;
        }
        target -= s.d;
      }
      boatMarker.setLatLng(pos);
      if (p < 1) animFrame = requestAnimationFrame(step);
    }
    animFrame = requestAnimationFrame(step);
  }

  function renderRoute(route, shouldAnimate = false) {
    activeRoute = route;
    stopAnim();
    ghostGroup.clearLayers();
    activeGroup.clearLayers();

    // Tło pozostałych tras (klikalne, żeby można było przełączać trasę też na mapie!)
    ROUTES.forEach(r => {
      if (r.id === route.id) return;
      const line = L.polyline(r.track, {
        color: '#4f7a82',
        weight: 3,
        opacity: 0.32,
        dashArray: '6 8',
      }).addTo(ghostGroup);
      line.bindTooltip(r.tab + ' (' + r.days + ')', { sticky: true });
      line.on('click', () => selectRoute(r.id, true));
    });

    // Aktywna trasa (biała obwódka + kolorowy ślad wodny)
    L.polyline(route.track, { color: '#ffffff', weight: 8, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }).addTo(activeGroup);
    const activeLine = L.polyline(route.track, { color: route.color, weight: 4.5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(activeGroup);

    // Markery przystanków
    const markers = [];
    route.waypoints.forEach((wp, idx) => {
      const m = L.marker(wp.coords, {
        icon: makePin(route.color, idx === 0, idx + 1),
        zIndexOffset: idx === 0 ? 500 : 200 + idx,
      }).addTo(activeGroup);
      m.bindPopup(`<strong>${wp.name}</strong><br><small style="color:#0e5963;font-weight:600">${wp.km}</small><br>${wp.desc}`);
      markers.push(m);
    });

    map.fitBounds(activeLine.getBounds(), { padding: [36, 36], maxZoom: 13 });

    // Panel opisu
    kickerEl.textContent = route.direction;
    titleEl.innerHTML = route.title;
    metaEl.innerHTML = `<span><strong>Czas:</strong> ${route.days}</span><span><strong>Dystans:</strong> ${route.distance}</span><span><strong>Charakter:</strong> ${route.level}</span>`;
    summaryEl.textContent = route.summary;
    tipEl.textContent = route.tip;

    stopsEl.replaceChildren();
    route.waypoints.forEach((wp, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wjm-stop-btn';
      btn.innerHTML = `<span class="wjm-stop-num" style="--pin:${route.color}">${idx === 0 ? '★' : idx + 1}</span><span><strong>${wp.name}</strong><small>${wp.km} · ${wp.desc}</small></span>`;
      btn.addEventListener('click', () => {
        map.setView(wp.coords, Math.max(map.getZoom(), 13), { animate: true });
        markers[idx].openPopup();
      });
      li.append(btn);
      stopsEl.append(li);
    });

    if (shouldAnimate) animateBoat(route);
    else {
      boatMarker = L.marker(route.track[route.track.length - 1], {
        icon: makeBoatIcon(route.color),
        zIndexOffset: 900,
      }).addTo(activeGroup);
    }
  }

  function selectRoute(id, animate = true) {
    const route = ROUTES.find(r => r.id === id) || ROUTES[0];
    const tabs = [...tabsWrap.querySelectorAll('[role="tab"]')];
    tabs.forEach(t => {
      const on = t.dataset.route === route.id;
      t.setAttribute('aria-selected', String(on));
      t.toggleAttribute('focusgroupstart', on);
      if (on) {
        const tab = t.getBoundingClientRect();
        const strip = tabsWrap.getBoundingClientRect();
        if (tab.left < strip.left) tabsWrap.scrollLeft += tab.left - strip.left;
        else if (tab.right > strip.right) tabsWrap.scrollLeft += tab.right - strip.right;
      }
    });
    renderRoute(route, animate);
  }

  // Zbuduj zakładki tras (1 wiersz, poziomy scroll na mobile — zgodnie z Modern Web Guidance `tabs`)
  tabsWrap.replaceChildren();
  ROUTES.forEach((r, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.role = 'tab';
    b.dataset.route = r.id;
    b.id = 'tab-' + r.id;
    b.setAttribute('aria-selected', String(idx === 0));
    if (idx === 0) b.setAttribute('focusgroupstart', '');
    b.innerHTML = `<i class="wjm-dot" style="background:${r.color}" aria-hidden="true"></i>${r.tab}`;
    b.addEventListener('click', () => selectRoute(r.id, true));
    b.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const all = [...tabsWrap.querySelectorAll('[role="tab"]')];
      const nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1
        : (idx + (e.key === 'ArrowLeft' ? -1 : 1) + all.length) % all.length;
      all[nextIdx].focus({ preventScroll: true });
      selectRoute(all[nextIdx].dataset.route, true);
    });
    tabsWrap.append(b);
  });

  if (playBtn) playBtn.addEventListener('click', () => animateBoat(activeRoute));
  if (allBtn) {
    allBtn.addEventListener('click', () => {
      const allPts = ROUTES.flatMap(r => r.track);
      map.fitBounds(L.latLngBounds(allPts), { padding: [26, 26] });
    });
  }

  // Obsługa hash URL np. #sniardwy, #petla-gizycka
  const hashId = location.hash.replace('#', '');
  const linkedRoute = ROUTES.some(r => r.id === hashId);
  selectRoute(linkedRoute ? hashId : ROUTES[0].id, false);
  if (linkedRoute) requestAnimationFrame(() => document.getElementById('kierunki')?.scrollIntoView());

  // Odśwież rozmiar mapy po załadowaniu czcionek/obrazków
  setTimeout(() => map.invalidateSize(), 250);
})();
