/* Reference data and the flight "database" (browser localStorage). */
(function () {
  const AIRPORTS = {
    BKK: { code: 'BKK', name: 'Suvarnabhumi', city: 'Bangkok', country: 'Thailand' },
    CNX: { code: 'CNX', name: 'Chiang Mai', city: 'Chiang Mai', country: 'Thailand' },
    HKT: { code: 'HKT', name: 'Phuket', city: 'Phuket', country: 'Thailand' },
    RGN: { code: 'RGN', name: 'Yangon', city: 'Yangon', country: 'Myanmar' },
  };

  const AIRLINES = {
    TG: 'Thai Airways',
    PG: 'Bangkok Airways',
    FD: 'Thai AirAsia',
    '8M': 'Myanmar Airways International',
  };

  // full name -> short label used in tables
  const AIRCRAFT = {
    'Airbus A320-200': 'A320',
    'Airbus A321neo': 'A321',
    'ATR 72-600': 'ATR72',
    'Boeing 737-800': 'B738',
  };

  const STATUSES = {
    scheduled: { label: 'Scheduled', long: 'Scheduled · Not yet open', mark: '○', tone: 'grey' },
    ontime: { label: 'On time', long: 'On time · Departing as planned', mark: '✓', tone: 'green' },
    boarding: { label: 'Boarding', long: 'Boarding · Passengers boarding', mark: '✓', tone: 'green' },
    delayed: { label: 'Delayed', long: 'Delayed · New time pending', mark: '!', tone: 'red' },
    arrived: { label: 'Arrived', long: 'Arrived · At stand', mark: '!', tone: 'red' },
  };

  const MANAGER = 'Kan Watthanachai';

  // Seed data: the flights shown in the Figma file, plus TG305 (BKK -> RGN, 10:00-12:00)
  // so the Search Flight test case (Thailand -> Myanmar) has a matching record.
  const SEED = [
    { number: 'TG102', airline: 'TG', aircraftType: 'Airbus A320-200', registration: 'HS-TXA', origin: 'BKK', destination: 'CNX',
      depDate: '2026-06-24', depTime: '10:00', arrDate: '2026-06-24', arrTime: '11:15', actualDep: '', actualArr: '',
      status: 'boarding', gate: 'A4', stand: '04', carousel: '02', pax: 156, seats: 168, notes: '',
      staff: 'Ramp: Wichan Srisuk · Ground: Phimjai Ratdi · Manager: Kan Watthanachai · Gate opened 09:35' },
    { number: 'PG271', airline: 'PG', aircraftType: 'ATR 72-600', registration: 'HS-PZA', origin: 'BKK', destination: 'HKT',
      depDate: '2026-06-24', depTime: '10:20', arrDate: '2026-06-24', arrTime: '11:50', actualDep: '', actualArr: '',
      status: 'ontime', gate: 'A6', stand: '06', carousel: '04', pax: 64, seats: 70, notes: '',
      staff: 'Ramp: Wichan Srisuk · Ground: Phimjai Ratdi · Manager: Kan Watthanachai' },
    { number: 'FD3209', airline: 'FD', aircraftType: 'Airbus A320-200', registration: 'HS-BBA', origin: 'HKT', destination: 'BKK',
      depDate: '2026-06-24', depTime: '07:25', arrDate: '2026-06-24', arrTime: '08:50', actualDep: '07:40', actualArr: '09:10',
      status: 'arrived', statusText: 'Arrived +20m', gate: 'B2', stand: '12', carousel: '03', pax: 172, seats: 180, notes: '',
      staff: 'Ramp: Wichan Srisuk · Ground: Phimjai Ratdi · Manager: Kan Watthanachai' },
    { number: 'TG203', airline: 'TG', aircraftType: 'Airbus A320-200', registration: 'HS-TXB', origin: 'BKK', destination: 'HKT',
      depDate: '2026-06-24', depTime: '11:00', arrDate: '2026-06-24', arrTime: '12:30', actualDep: '', actualArr: '',
      status: 'scheduled', gate: 'A4', stand: '04', carousel: '05', pax: 140, seats: 168, notes: '',
      staff: 'Ramp: Wichan Srisuk · Ground: Phimjai Ratdi · Manager: Kan Watthanachai' },
    { number: 'TG305', airline: 'TG', aircraftType: 'Airbus A320-200', registration: 'HS-TXC', origin: 'BKK', destination: 'RGN',
      depDate: '2026-06-25', depTime: '10:00', arrDate: '2026-06-25', arrTime: '12:00', actualDep: '', actualArr: '',
      status: 'scheduled', gate: 'A2', stand: '02', carousel: '06', pax: 120, seats: 168, notes: '',
      staff: 'Ramp: Wichan Srisuk · Ground: Phimjai Ratdi · Manager: Kan Watthanachai' },
  ];

  const KEY = 'ananta.flights.v1';

  function load() {
    try {
      if (new URLSearchParams(location.search).has('reset')) localStorage.removeItem(KEY);
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage unavailable: fall back to seed */ }
    return JSON.parse(JSON.stringify(SEED));
  }

  let flights = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(flights)); } catch (e) { /* ignore */ }
  }

  const norm = (n) => String(n || '').toUpperCase().replace(/[\s-]/g, '');

  window.DB = {
    AIRPORTS, AIRLINES, AIRCRAFT, STATUSES, MANAGER,
    all: () => flights.slice(),
    find: (number) => flights.find((f) => norm(f.number) === norm(number)) || null,
    add(flight) { flights.unshift(flight); save(); },
    update(originalNumber, flight) {
      const i = flights.findIndex((f) => norm(f.number) === norm(originalNumber));
      if (i >= 0) { flights[i] = flight; save(); }
    },
    norm,
  };
})();
