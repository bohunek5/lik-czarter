'use strict';
// Oferty do zapytań. Daty wpisuje klient, cenę i dostępność potwierdzamy po otrzymaniu zapytania.
window.LIK_FLEET = (() => {
  const OFFERS = {
    '56834': {
      id: '56834', model: 'antila-30', name: 'Antila 30', year: 2023,
      crew: 10, berths: '8+2', length: '8,85 m', hp: '15 KM',
      wcType: 'marine',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56439': {
      id: '56439', model: 'antila-30', name: 'Antila 30', year: 2021,
      crew: 8, berths: '6+2', length: '8,85 m', hp: '29 KM',
      wcType: 'marine',
      pickup: '15:00–19:00', dropoff: '08:00–11:00',
      booked: [],
    },
    '56631': {
      id: '56631', model: 'maxus-33-1-rs', name: 'Maxus 33.1 RS', year: 2015,
      crew: 10, berths: '8+2', length: '9,95 m', hp: '20 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56196': {
      id: '56196', model: 'antila-27', name: 'Antila 27', year: 2022,
      crew: 10, berths: '8+2', length: '8,24 m', hp: '9,9 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56835': {
      id: '56835', model: 'antila-27', name: 'Antila 27', year: 2022,
      crew: 10, berths: '8+2', length: '8,24 m', hp: '9,8 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56629': {
      id: '56629', model: 'antila-27', name: 'Antila 27', year: 2016,
      crew: 10, berths: '8+2', length: '8,24 m', hp: '9,9 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56630': {
      id: '56630', model: 'antila-27', name: 'Antila 27', year: 2016,
      crew: 10, berths: '8+2', length: '8,24 m', hp: '9,9 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56836': {
      id: '56836', model: 'sedna-26', name: 'Sedna 26', year: 2021,
      crew: 7, berths: '6+1', length: '7,90 m', hp: '8 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56199': {
      id: '56199', model: 'antila-26cc', name: 'Antila 26cc', year: 2021,
      crew: 8, berths: '6+2', length: '7,80 m', hp: '6 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56198': {
      id: '56198', model: 'antila-26cc', name: 'Antila 26cc', year: 2018,
      crew: 8, berths: '6+2', length: '7,80 m', hp: '6 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56839': {
      id: '56839', model: 'phobos-25', name: 'Phobos 25', year: 2023,
      crew: 8, berths: '6+2', length: '7,49 m', hp: '5 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56840': {
      id: '56840', model: 'phobos-24-5', name: 'Phobos 24.5', year: 2021,
      crew: 8, berths: '6+2', length: '7,45 m', hp: '5 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56838': {
      id: '56838', model: 'antila-24-4', name: 'Antila 24.4', year: 2023,
      crew: 6, berths: '4+2', length: '7,35 m', hp: '5 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56837': {
      id: '56837', model: 'solina-22', name: 'Solina 22', year: 2016,
      crew: 4, berths: '2+2', length: '6,75 m', hp: '5 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56191': {
      id: '56191', model: 'phobos-21', name: 'Phobos 21', year: 2019,
      crew: 4, berths: '2+2', length: '6,16 m', hp: '4 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56192': {
      id: '56192', model: 'phobos-21', name: 'Phobos 21', year: 2021,
      crew: 4, berths: '2+2', length: '6,16 m', hp: '4 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56193': {
      id: '56193', model: 'phobos-21', name: 'Phobos 21', year: 2021,
      crew: 4, berths: '2+2', length: '6,16 m', hp: '5 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
    '56194': {
      id: '56194', model: 'phobos-21', name: 'Phobos 21', year: 2021,
      crew: 4, berths: '2+2', length: '6,16 m', hp: '5 KM',
      wcType: 'chemical',
      pickup: '16:00–19:00', dropoff: '09:00–12:00',
      booked: [],
    },
  };

  function toDate(str) {
    return new Date(str + 'T12:00:00Z');
  }
  function addDays(str, n) {
    return new Date(toDate(str).getTime() + n * 86400000).toISOString().slice(0, 10);
  }
  function diffDays(a, b) {
    return Math.round((toDate(b) - toDate(a)) / 86400000);
  }


  const unconfirmed = () => null;
  function rangeAvailable(id,from,to) {
    return !!(OFFERS[id] && from && to && from < to);
  }
  return {
    OFFERS, addDays, diffDays, rangeAvailable,
    dayStatus: () => 'unknown', inSeason: () => false,
    estimateCharter: unconfirmed, rateBounds: unconfirmed, nextFreeWeek: unconfirmed, dailyRate: unconfirmed
  };
})();
