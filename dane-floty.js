'use strict';
// Dane floty LIK Czarter zarządzane przez armatora (Asystentka Tab5 -> lik-czarter.pl).
// Każda łódka ma indywidualny kalendarz (booked) i indywidualny cennik sezonowy (rates).
window.LIK_FLEET = (() => {
  const UPDATED_AT = "";
  const PERIODS = [
  {
    "label": "Majówka",
    "from": "2027-04-30",
    "to": "2027-05-03"
  },
  {
    "label": "Maj",
    "from": "2027-05-04",
    "to": "2027-05-25"
  },
  {
    "label": "Boże Ciało",
    "from": "2027-05-26",
    "to": "2027-05-29"
  },
  {
    "label": "Czerwiec",
    "from": "2027-05-30",
    "to": "2027-06-25"
  },
  {
    "label": "Początek wakacji",
    "from": "2027-06-26",
    "to": "2027-07-09"
  },
  {
    "label": "Szczyt sezonu",
    "from": "2027-07-10",
    "to": "2027-08-20"
  },
  {
    "label": "Koniec sierpnia",
    "from": "2027-08-21",
    "to": "2027-08-27"
  },
  {
    "label": "Wrzesień",
    "from": "2027-08-28",
    "to": "2027-09-30"
  }
];
  const OFFERS = {
  "56834": {
    "id": "56834",
    "model": "antila-30",
    "name": "Antila 30",
    "proper": "Atena",
    "year": 2023,
    "crew": 10,
    "berths": "8+2",
    "length": "8,85 m",
    "hp": "15 KM",
    "wcType": "marine",
    "wcFee": 0,
    "deposit": 3000,
    "cleaning": 200,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        850
      ],
      [
        "2027-05-04",
        "2027-05-25",
        680
      ],
      [
        "2027-05-26",
        "2027-05-29",
        920
      ],
      [
        "2027-05-30",
        "2027-06-25",
        760
      ],
      [
        "2027-06-26",
        "2027-07-09",
        860
      ],
      [
        "2027-07-10",
        "2027-08-20",
        920
      ],
      [
        "2027-08-21",
        "2027-08-27",
        820
      ],
      [
        "2027-08-28",
        "2027-09-30",
        660
      ]
    ]
  },
  "56631": {
    "id": "56631",
    "model": "maxus-33-1-rs",
    "name": "Maxus 33.1 RS",
    "proper": "Zacisze",
    "year": 2015,
    "crew": 10,
    "berths": "8+2",
    "length": "9,95 m",
    "hp": "20 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 3000,
    "cleaning": 200,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        820
      ],
      [
        "2027-05-04",
        "2027-05-25",
        650
      ],
      [
        "2027-05-26",
        "2027-05-29",
        890
      ],
      [
        "2027-05-30",
        "2027-06-25",
        730
      ],
      [
        "2027-06-26",
        "2027-07-09",
        820
      ],
      [
        "2027-07-10",
        "2027-08-20",
        890
      ],
      [
        "2027-08-21",
        "2027-08-27",
        780
      ],
      [
        "2027-08-28",
        "2027-09-30",
        620
      ]
    ]
  },
  "56196": {
    "id": "56196",
    "model": "antila-27",
    "name": "Antila 27",
    "proper": "Antares",
    "year": 2022,
    "crew": 10,
    "berths": "8+2",
    "length": "8,24 m",
    "hp": "9,9 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1500,
    "cleaning": 200,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        600
      ],
      [
        "2027-05-04",
        "2027-05-25",
        480
      ],
      [
        "2027-05-26",
        "2027-05-29",
        680
      ],
      [
        "2027-05-30",
        "2027-06-25",
        540
      ],
      [
        "2027-06-26",
        "2027-07-09",
        620
      ],
      [
        "2027-07-10",
        "2027-08-20",
        680
      ],
      [
        "2027-08-21",
        "2027-08-27",
        580
      ],
      [
        "2027-08-28",
        "2027-09-30",
        440
      ]
    ]
  },
  "56835": {
    "id": "56835",
    "model": "antila-27",
    "name": "Antila 27",
    "proper": "Afrodyta",
    "year": 2022,
    "crew": 10,
    "berths": "8+2",
    "length": "8,24 m",
    "hp": "9,8 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1500,
    "cleaning": 200,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        600
      ],
      [
        "2027-05-04",
        "2027-05-25",
        480
      ],
      [
        "2027-05-26",
        "2027-05-29",
        680
      ],
      [
        "2027-05-30",
        "2027-06-25",
        540
      ],
      [
        "2027-06-26",
        "2027-07-09",
        620
      ],
      [
        "2027-07-10",
        "2027-08-20",
        680
      ],
      [
        "2027-08-21",
        "2027-08-27",
        580
      ],
      [
        "2027-08-28",
        "2027-09-30",
        440
      ]
    ]
  },
  "56629": {
    "id": "56629",
    "model": "antila-27",
    "name": "Antila 27",
    "proper": "Szalona Julia",
    "year": 2016,
    "crew": 10,
    "berths": "8+2",
    "length": "8,24 m",
    "hp": "9,9 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1500,
    "cleaning": 200,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        600
      ],
      [
        "2027-05-04",
        "2027-05-25",
        480
      ],
      [
        "2027-05-26",
        "2027-05-29",
        680
      ],
      [
        "2027-05-30",
        "2027-06-25",
        540
      ],
      [
        "2027-06-26",
        "2027-07-09",
        620
      ],
      [
        "2027-07-10",
        "2027-08-20",
        680
      ],
      [
        "2027-08-21",
        "2027-08-27",
        580
      ],
      [
        "2027-08-28",
        "2027-09-30",
        440
      ]
    ]
  },
  "56630": {
    "id": "56630",
    "model": "antila-27",
    "name": "Antila 27",
    "proper": "Majster",
    "year": 2016,
    "crew": 10,
    "berths": "8+2",
    "length": "8,24 m",
    "hp": "9,9 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1500,
    "cleaning": 200,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        600
      ],
      [
        "2027-05-04",
        "2027-05-25",
        480
      ],
      [
        "2027-05-26",
        "2027-05-29",
        680
      ],
      [
        "2027-05-30",
        "2027-06-25",
        540
      ],
      [
        "2027-06-26",
        "2027-07-09",
        620
      ],
      [
        "2027-07-10",
        "2027-08-20",
        680
      ],
      [
        "2027-08-21",
        "2027-08-27",
        580
      ],
      [
        "2027-08-28",
        "2027-09-30",
        440
      ]
    ]
  },
  "56836": {
    "id": "56836",
    "model": "sedna-26",
    "name": "Sedna 26",
    "proper": "Ento",
    "year": 2021,
    "crew": 7,
    "berths": "6+1",
    "length": "7,90 m",
    "hp": "8 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        480
      ],
      [
        "2027-05-04",
        "2027-05-25",
        380
      ],
      [
        "2027-05-26",
        "2027-05-29",
        560
      ],
      [
        "2027-05-30",
        "2027-06-25",
        440
      ],
      [
        "2027-06-26",
        "2027-07-09",
        500
      ],
      [
        "2027-07-10",
        "2027-08-20",
        540
      ],
      [
        "2027-08-21",
        "2027-08-27",
        460
      ],
      [
        "2027-08-28",
        "2027-09-30",
        340
      ]
    ]
  },
  "56199": {
    "id": "56199",
    "model": "antila-26cc",
    "name": "Antila 26cc",
    "proper": "Meon",
    "year": 2021,
    "crew": 8,
    "berths": "6+2",
    "length": "7,80 m",
    "hp": "6 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        480
      ],
      [
        "2027-05-04",
        "2027-05-25",
        380
      ],
      [
        "2027-05-26",
        "2027-05-29",
        560
      ],
      [
        "2027-05-30",
        "2027-06-25",
        440
      ],
      [
        "2027-06-26",
        "2027-07-09",
        500
      ],
      [
        "2027-07-10",
        "2027-08-20",
        540
      ],
      [
        "2027-08-21",
        "2027-08-27",
        460
      ],
      [
        "2027-08-28",
        "2027-09-30",
        340
      ]
    ]
  },
  "56198": {
    "id": "56198",
    "model": "antila-26cc",
    "name": "Antila 26cc",
    "proper": "Neon",
    "year": 2018,
    "crew": 8,
    "berths": "6+2",
    "length": "7,80 m",
    "hp": "6 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        480
      ],
      [
        "2027-05-04",
        "2027-05-25",
        380
      ],
      [
        "2027-05-26",
        "2027-05-29",
        560
      ],
      [
        "2027-05-30",
        "2027-06-25",
        440
      ],
      [
        "2027-06-26",
        "2027-07-09",
        500
      ],
      [
        "2027-07-10",
        "2027-08-20",
        540
      ],
      [
        "2027-08-21",
        "2027-08-27",
        460
      ],
      [
        "2027-08-28",
        "2027-09-30",
        340
      ]
    ]
  },
  "56839": {
    "id": "56839",
    "model": "phobos-25",
    "name": "Phobos 25",
    "proper": "Nike",
    "year": 2023,
    "crew": 8,
    "berths": "6+2",
    "length": "7,49 m",
    "hp": "5 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        460
      ],
      [
        "2027-05-04",
        "2027-05-25",
        360
      ],
      [
        "2027-05-26",
        "2027-05-29",
        520
      ],
      [
        "2027-05-30",
        "2027-06-25",
        420
      ],
      [
        "2027-06-26",
        "2027-07-09",
        480
      ],
      [
        "2027-07-10",
        "2027-08-20",
        520
      ],
      [
        "2027-08-21",
        "2027-08-27",
        440
      ],
      [
        "2027-08-28",
        "2027-09-30",
        320
      ]
    ]
  },
  "56840": {
    "id": "56840",
    "model": "phobos-24-5",
    "name": "Phobos 24.5",
    "proper": "Limoncello",
    "year": 2021,
    "crew": 8,
    "berths": "6+2",
    "length": "7,45 m",
    "hp": "5 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        450
      ],
      [
        "2027-05-04",
        "2027-05-25",
        350
      ],
      [
        "2027-05-26",
        "2027-05-29",
        510
      ],
      [
        "2027-05-30",
        "2027-06-25",
        410
      ],
      [
        "2027-06-26",
        "2027-07-09",
        470
      ],
      [
        "2027-07-10",
        "2027-08-20",
        510
      ],
      [
        "2027-08-21",
        "2027-08-27",
        430
      ],
      [
        "2027-08-28",
        "2027-09-30",
        310
      ]
    ]
  },
  "56838": {
    "id": "56838",
    "model": "antila-24-4",
    "name": "Antila 24.4",
    "proper": "Selavi",
    "year": 2023,
    "crew": 6,
    "berths": "4+2",
    "length": "7,35 m",
    "hp": "5 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        450
      ],
      [
        "2027-05-04",
        "2027-05-25",
        350
      ],
      [
        "2027-05-26",
        "2027-05-29",
        510
      ],
      [
        "2027-05-30",
        "2027-06-25",
        410
      ],
      [
        "2027-06-26",
        "2027-07-09",
        470
      ],
      [
        "2027-07-10",
        "2027-08-20",
        510
      ],
      [
        "2027-08-21",
        "2027-08-27",
        430
      ],
      [
        "2027-08-28",
        "2027-09-30",
        310
      ]
    ]
  },
  "56837": {
    "id": "56837",
    "model": "solina-22",
    "name": "Solina 22",
    "proper": "Hanka",
    "year": 2016,
    "crew": 4,
    "berths": "2+2",
    "length": "6,75 m",
    "hp": "5 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        360
      ],
      [
        "2027-05-04",
        "2027-05-25",
        280
      ],
      [
        "2027-05-26",
        "2027-05-29",
        420
      ],
      [
        "2027-05-30",
        "2027-06-25",
        320
      ],
      [
        "2027-06-26",
        "2027-07-09",
        380
      ],
      [
        "2027-07-10",
        "2027-08-20",
        420
      ],
      [
        "2027-08-21",
        "2027-08-27",
        340
      ],
      [
        "2027-08-28",
        "2027-09-30",
        250
      ]
    ]
  },
  "56191": {
    "id": "56191",
    "model": "phobos-21",
    "name": "Phobos 21",
    "proper": "Nasza",
    "year": 2019,
    "crew": 4,
    "berths": "2+2",
    "length": "6,16 m",
    "hp": "4 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        350
      ],
      [
        "2027-05-04",
        "2027-05-25",
        270
      ],
      [
        "2027-05-26",
        "2027-05-29",
        400
      ],
      [
        "2027-05-30",
        "2027-06-25",
        310
      ],
      [
        "2027-06-26",
        "2027-07-09",
        370
      ],
      [
        "2027-07-10",
        "2027-08-20",
        400
      ],
      [
        "2027-08-21",
        "2027-08-27",
        330
      ],
      [
        "2027-08-28",
        "2027-09-30",
        240
      ]
    ]
  },
  "56192": {
    "id": "56192",
    "model": "phobos-21",
    "name": "Phobos 21",
    "proper": "Moja",
    "year": 2021,
    "crew": 4,
    "berths": "2+2",
    "length": "6,16 m",
    "hp": "4 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        350
      ],
      [
        "2027-05-04",
        "2027-05-25",
        270
      ],
      [
        "2027-05-26",
        "2027-05-29",
        400
      ],
      [
        "2027-05-30",
        "2027-06-25",
        310
      ],
      [
        "2027-06-26",
        "2027-07-09",
        370
      ],
      [
        "2027-07-10",
        "2027-08-20",
        400
      ],
      [
        "2027-08-21",
        "2027-08-27",
        330
      ],
      [
        "2027-08-28",
        "2027-09-30",
        240
      ]
    ]
  },
  "56193": {
    "id": "56193",
    "model": "phobos-21",
    "name": "Phobos 21",
    "proper": "Twoja",
    "year": 2021,
    "crew": 4,
    "berths": "2+2",
    "length": "6,16 m",
    "hp": "5 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        350
      ],
      [
        "2027-05-04",
        "2027-05-25",
        270
      ],
      [
        "2027-05-26",
        "2027-05-29",
        400
      ],
      [
        "2027-05-30",
        "2027-06-25",
        310
      ],
      [
        "2027-06-26",
        "2027-07-09",
        370
      ],
      [
        "2027-07-10",
        "2027-08-20",
        400
      ],
      [
        "2027-08-21",
        "2027-08-27",
        330
      ],
      [
        "2027-08-28",
        "2027-09-30",
        240
      ]
    ]
  },
  "56194": {
    "id": "56194",
    "model": "phobos-21",
    "name": "Phobos 21",
    "proper": "Baccarat",
    "year": 2021,
    "crew": 4,
    "berths": "2+2",
    "length": "6,16 m",
    "hp": "5 KM",
    "wcType": "chemical",
    "wcFee": 50,
    "deposit": 1000,
    "cleaning": 150,
    "pickup": "16:00–19:00",
    "dropoff": "09:00–12:00",
    "booked": [],
    "rates": [
      [
        "2027-04-30",
        "2027-05-03",
        350
      ],
      [
        "2027-05-04",
        "2027-05-25",
        270
      ],
      [
        "2027-05-26",
        "2027-05-29",
        400
      ],
      [
        "2027-05-30",
        "2027-06-25",
        310
      ],
      [
        "2027-06-26",
        "2027-07-09",
        370
      ],
      [
        "2027-07-10",
        "2027-08-20",
        400
      ],
      [
        "2027-08-21",
        "2027-08-27",
        330
      ],
      [
        "2027-08-28",
        "2027-09-30",
        240
      ]
    ]
  }
};
  const HAS_ANY_BOOKED = false;
  const HAS_ANY_RATES = true;

  function toDate(str) {
    return new Date(str + 'T12:00:00Z');
  }
  function addDays(str, n) {
    return new Date(toDate(str).getTime() + n * 86400000).toISOString().slice(0, 10);
  }
  function diffDays(a, b) {
    return Math.round((toDate(b) - toDate(a)) / 86400000);
  }

  function rangeAvailable(id, from, to) {
    const offer = OFFERS[id];
    if (!offer || !from || !to || from >= to) return false;
    return !offer.booked.some(([a, b]) => a < to && from < b);
  }

  function dayStatus(id, day) {
    const offer = OFFERS[id];
    if (!offer || !day) return 'unknown';
    if (!HAS_ANY_BOOKED && !offer.booked.length) return 'unknown';
    let startsHere = false;
    let endsHere = false;
    for (const [a, b] of offer.booked) {
      if (a < day && day < b) return 'busy';
      if (a === day) startsHere = true;
      if (b === day) endsHere = true;
    }
    if (startsHere && endsHere) return 'busy';
    if (endsHere) return 'turn-out';
    if (startsHere) return 'turn-in';
    return 'free';
  }

  function fleetDaySummary(day, ids) {
    const list = (ids && ids.length ? ids : Object.keys(OFFERS)).filter(id => OFFERS[id]);
    if (!HAS_ANY_BOOKED || !list.length) return null;
    let free = 0;
    let busy = 0;
    for (const id of list) {
      const st = dayStatus(id, day);
      if (st === 'busy') busy++;
      else free++;
    }
    return { free, busy, total: list.length };
  }

  function dailyRate(id, day) {
    const offer = OFFERS[id];
    if (!offer || !day || !offer.rates.length) return null;
    for (const [a, b, price] of offer.rates) {
      if (a <= day && day <= b) return price;
    }
    return null;
  }

  function rateBounds(id) {
    const offer = OFFERS[id];
    if (!offer || !offer.rates.length) return null;
    let min = Infinity, max = -Infinity;
    for (const [, , price] of offer.rates) {
      if (price < min) min = price;
      if (price > max) max = price;
    }
    return min <= max ? { min, max } : null;
  }

  function estimateCharter(id, from, to) {
    const offer = OFFERS[id];
    if (!offer || !from || !to || from >= to || !offer.rates.length) return null;
    const nights = diffDays(from, to);
    if (nights <= 0) return null;
    let total = 0, minRate = Infinity, maxRate = -Infinity;
    for (let i = 0; i < nights; i++) {
      const r = dailyRate(id, addDays(from, i));
      if (r === null) return null;
      total += r;
      if (r < minRate) minRate = r;
      if (r > maxRate) maxRate = r;
    }
    return { nights, total, minRate, maxRate, avgRate: Math.round(total / nights) };
  }

  function inSeason(day) {
    if (!day) return false;
    const m = Number(day.slice(5, 7));
    return m >= 4 && m <= 10;
  }

  function nextFreeWeek(id, startFrom) {
    if (!HAS_ANY_BOOKED || !OFFERS[id] || !startFrom) return null;
    let cursor = startFrom;
    for (let i = 0; i < 180; i++) {
      const end = addDays(cursor, 7);
      if (rangeAvailable(id, cursor, end)) return { from: cursor, to: end };
      cursor = addDays(cursor, 1);
    }
    return null;
  }

  return {
    UPDATED_AT, PERIODS, OFFERS,
    hasAnyBooked: HAS_ANY_BOOKED,
    hasAnyRates: HAS_ANY_RATES,
    addDays, diffDays, rangeAvailable, dayStatus, fleetDaySummary,
    inSeason, estimateCharter, rateBounds, nextFreeWeek, dailyRate,
  };
})();
