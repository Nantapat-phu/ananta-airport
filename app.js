/* Ananta Airport Management — working prototype for: Search Flight, Add Flight, Update (Edit) Flight */
(function () {
  const { AIRPORTS, AIRLINES, AIRCRAFT, STATUSES, MANAGER } = window.DB;
  const app = document.getElementById('app');

  /* ---------------- helpers ---------------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function ic(name, size = 20) {
    const set = window.ICONS[name];
    if (!set) return '';
    const v = set[size] || Object.values(set)[0];
    return `<svg width="${size}" height="${size}" viewBox="${v.vb}" fill="none" aria-hidden="true">${v.svg}</svg>`;
  }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }
  function parseDate(str) {
    const s = String(str || '').trim();
    let y, m, d;
    let r = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (r) { y = +r[1]; m = +r[2]; d = +r[3]; }
    r = r || null;
    const r2 = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*\.?\s+(\d{4})$/);
    if (r2) {
      d = +r2[1]; y = +r2[3];
      m = MONTHS.findIndex((x) => x.toLowerCase() === r2[2].toLowerCase()) + 1;
      if (!m) return null;
    }
    if (!y) return null;
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  function parseTime(str) {
    const r = String(str || '').trim().match(/^(\d{1,2})[:.](\d{2})$/);
    if (!r) return null;
    const h = +r[1], m = +r[2];
    if (h > 23 || m > 59) return null;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  /* Search box value: empty, a date, a time, or "date time". Returns null when invalid. */
  function parseWhen(str) {
    const s = String(str || '').trim();
    if (!s) return {};
    const t = parseTime(s);
    if (t) return { time: t };
    const d = parseDate(s);
    if (d) return { date: d };
    const r = s.match(/^(.*\S)\s+(\d{1,2}[:.]\d{2})$/);
    if (r && parseDate(r[1]) && parseTime(r[2])) return { date: parseDate(r[1]), time: parseTime(r[2]) };
    return null;
  }
  const minutes = (date, time) => Date.parse(`${date}T${time}:00Z`) / 60000;
  function duration(f) {
    const mins = minutes(f.arrDate, f.arrTime) - minutes(f.depDate, f.depTime);
    if (!(mins > 0)) return '';
    const h = Math.floor(mins / 60), m = mins % 60;
    return [h ? `${h} hr` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
  }
  const TIMES = [];
  for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) TIMES.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  const timeOptions = (sel) => {
    const list = sel && !TIMES.includes(sel) ? [...TIMES, sel].sort() : TIMES;
    return list.map((t) => `<option value="${t}"${t === sel ? ' selected' : ''}>${t}</option>`).join('');
  };

  const FLIGHT_NO = /^[A-Z0-9]{2}-?\d{1,4}[A-Z]?$/i;
  const REGISTRATION = /^[A-Z0-9]{1,2}-[A-Z0-9]{2,5}$/i;
  const SEATS = { 'Airbus A320-200': 168, 'Airbus A321neo': 220, 'ATR 72-600': 70, 'Boeing 737-800': 189 };

  const statusOf = (f) => STATUSES[f.status] || STATUSES.scheduled;
  const statusText = (f) => `${statusOf(f).mark} ${f.statusText || statusOf(f).label}`;
  const isLate = (f) => statusOf(f).tone === 'red';
  const isDomestic = (f) => AIRPORTS[f.origin]?.country === AIRPORTS[f.destination]?.country;
  const dash = (v) => (v ? esc(v) : '–');

  /* ---------------- shell ---------------- */
  // Every sidebar destination follows the Figma prototype links.
  const go = (id) => window.FRAMES.route(id);
  const NAV = [
    ['house', 'Home', go('4:34272'), 'home'],
    ['plane', 'Flight details', go('4:34463'), 'flights'],
    ['calendar-clock', 'Airport management', go('4:34833')],
    ['map', 'Airport details', go('4:35526')],
    ['luggage', 'Baggage', go('4:35693')],
    ['circle-alert', 'Report issues', go('4:35917')],
    ['message-square', 'Send feedback', go('4:36080')],
    ['chart-no-axes-combined', 'Reports and activity', go('4:36205')],
  ];
  const SUPPORT = [['settings', 'Settings', go('4:36599')], ['circle-help', 'Help center', go('50:252')]];
  function navItem([icon, label, href, key], active) {
    return `<a class="nav-item${key && key === active ? ' active' : ''}" href="${href}">${ic(icon)}<span>${label}</span></a>`;
  }
  function shell(active, crumbs, body) {
    const tab = (icon, label, href, key) =>
      `<a class="tab-item${key === active ? ' active' : ''}" href="${href}">${ic(icon)}<span>${label}</span></a>`;
    return `
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <div class="brand-symbol">${ic('plane', 24)}</div>
        <img src="assets/brand.svg" width="76" height="46" alt="ananta Airport Management">
      </div>
      <div class="airport-switcher"><div class="t1">BKK · Suvarnabhumi</div><div class="t2">Airport operations workspace</div></div>
      <nav class="nav">${NAV.map((n) => navItem(n, active)).join('')}</nav>
      <div class="sidebar-divider"></div>
      <nav class="nav support">${SUPPORT.map((n) => navItem(n, active)).join('')}</nav>
    </aside>
    <div class="scrim" id="scrim"></div>
    <div class="workspace">
      <header class="topbar">
        <button class="icon-btn menu-btn" type="button" data-menu aria-label="Open menu">${ic('menu')}</button>
        <a class="mobile-brand" href="${go('4:34272')}"><span class="brand-symbol sm">${ic('plane', 20)}</span><img src="assets/brand-mobile.svg" width="68" height="37" alt="ananta"></a>
        <div class="crumbs">${crumbs}</div>
        <div class="account">
          <div class="clock">UTC+7 · 24 Jun 2026</div>
          <a class="icon-btn" href="${go('97:3600')}" aria-label="Notifications">${ic('bell')}</a>
          <a class="icon-btn" href="${go('4:36599')}" aria-label="Settings">${ic('settings')}</a>
          <button class="icon-btn menu-btn-m" type="button" data-menu aria-label="Open menu">${ic('menu')}</button>
          <div class="profile">
            <div class="avatar">KW</div>
            <div class="identity"><div class="name">Kan Watthanachai</div><div class="role">Manager · EMP-0001</div></div>
          </div>
        </div>
      </header>
      <main class="page">
        ${body}
        <footer class="page-footer"><span>Ananta Airport Management · BKK workspace</span><span class="stamp">DEMO · 24 JUN 2026 09:42 ICT</span></footer>
      </main>
      <nav class="tabbar">
        ${tab('house', 'Home', go('4:34272'), 'home')}
        ${tab('plane', 'Flight details', go('4:34463'), 'flights')}
        ${tab('calendar-clock', 'Manage', go('4:34833'), 'manage')}
        <button class="tab-item" type="button" data-menu>${ic('menu')}<span>More</span></button>
      </nav>
    </div>`;
  }
  // Drawer (tablet / phone): menu buttons open the sidebar over the page.
  document.addEventListener('click', (e) => {
    const sb = document.getElementById('sidebar');
    if (!sb) return;
    if (e.target.closest('[data-menu]')) { sb.classList.add('open'); document.body.classList.add('drawer-open'); }
    else if (e.target.closest('#scrim') || e.target.closest('.sidebar a')) { sb.classList.remove('open'); document.body.classList.remove('drawer-open'); }
  });

  function fieldError(msg) {
    return `<div class="field-error">${ic('info', 20)}<span>${esc(msg)}</span></div>`;
  }
  function setError(fieldEl, msg) {
    fieldEl.classList.toggle('invalid', !!msg);
    fieldEl.querySelector('.field-error')?.remove();
    if (msg) fieldEl.insertAdjacentHTML('beforeend', fieldError(msg));
  }
  function dateControl(id, value, placeholder, iconSize = 20) {
    return `<div class="control has-icon">
      <input id="${id}" type="text" autocomplete="off" value="${esc(value)}" placeholder="${esc(placeholder)}">
      <button type="button" class="trail cal" data-picker="${id}" aria-label="Open calendar" tabindex="-1">${ic('calendar-days', iconSize)}</button>
      <input type="date" class="native-date" data-for="${id}" tabindex="-1" aria-hidden="true">
    </div>`;
  }
  function wireDatePickers(root) {
    root.querySelectorAll('[data-picker]').forEach((btn) => {
      const native = root.querySelector(`.native-date[data-for="${btn.dataset.picker}"]`);
      const text = root.querySelector('#' + btn.dataset.picker);
      btn.addEventListener('click', () => {
        const iso = parseDate(text.value);
        if (iso) native.value = iso;
        try { native.showPicker(); } catch (e) { native.focus(); native.click(); }
      });
      native.addEventListener('change', () => {
        if (!native.value) return;
        text.value = fmtDate(native.value);
        text.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
  }
  const chevron = `<span class="trail">${ic('chevron-down', 16)}</span>`;
  function selectControl(id, options, value, placeholder) {
    const opts = (placeholder !== undefined ? `<option value="">${esc(placeholder)}</option>` : '') +
      options.map(([v, l]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`).join('');
    return `<div class="control has-icon"><select id="${id}" class="${value ? '' : 'placeholder'}">${opts}</select>${chevron}</div>`;
  }
  function wireSelectPlaceholders(root) {
    root.querySelectorAll('select').forEach((s) => s.addEventListener('change', () => s.classList.toggle('placeholder', !s.value)));
  }

  /* ---------------- 1. Home: Search Flight ---------------- */
  const homeState = {
    query: { origin: 'BKK', dest: '', dep: '24 Jun 2026', arr: '24 Jun 2026' },
    results: null,
    label: null,
  };
  function searchFlights(q) {
    const dep = parseWhen(q.dep), arr = parseWhen(q.arr);
    const match = (date, time, w) => (!w.date || w.date === date) && (!w.time || w.time === time);
    return window.DB.all().filter((f) =>
      (!q.origin || f.origin === q.origin) && (!q.dest || f.destination === q.dest) &&
      match(f.depDate, f.depTime, dep) && match(f.arrDate, f.arrTime, arr));
  }
  function runHomeSearch() {
    const q = homeState.query;
    homeState.results = searchFlights(q);
    homeState.label = `${q.origin || 'All airports'} → ${q.dest || 'All airports'}`;
  }

  function homeRows(list) {
    if (!list.length) return `<tr class="empty"><td colspan="4">No flights found</td></tr>`;
    return list.map((f, i) => `
      <tr class="${i === 0 && f.status === 'boarding' ? 'selected' : ''}">
        <td class="num">${esc(f.number)} · ${esc(f.destination)}</td>
        <td>${esc(f.depTime)}</td>
        <td>${dash(f.gate)}</td>
        <td class="${isLate(f) ? 'late' : ''}">${esc(statusText(f))}</td>
      </tr>`).join('');
  }
  function homeResultsHTML() {
    const n = homeState.results.length;
    return `
      <h2>Active flights</h2>
      <div class="panel-sub">${n} flight${n === 1 ? '' : 's'} found · ${esc(homeState.label)}</div>
      <div class="table-scroll"><table class="table">
        <colgroup><col style="width:24%"><col style="width:24%"><col style="width:24%"><col></colgroup>
        <thead><tr><th>Flight / Route</th><th>Departure time</th><th>Gate</th><th>Status</th></tr></thead>
        <tbody>${homeRows(homeState.results)}</tbody>
      </table></div>
      <div class="results-foot"><span>Showing ${n} of ${n} items</span><span class="btn static">View all flights</span></div>`;
  }

  function renderHome() {
    if (!homeState.results) runHomeSearch();
    const q = homeState.query;
    const airportOpts = Object.values(AIRPORTS).map((a) => [a.code, `${a.code} · ${a.city}`]);
    const body = `
      <div class="page-header">
        <div><h1>Home · Operations overview</h1><div class="sub">Wednesday, 24 Jun 2026 · Suvarnabhumi Airport (BKK)</div></div>
        <span class="btn static">${ic('calendar-days')}View today's schedule</span>
      </div>

      <form class="panel search" id="search-form" novalidate style="margin-top:24px">
        <h2>Search flights</h2>
        <div class="panel-sub">Find a flight by number, airline, route or date · All times in ICT</div>
        <div class="search-grid">
          <div class="field" data-f="origin"><label for="s-origin">Origin</label>
            ${selectControl('s-origin', [['', 'All airports'], ...airportOpts], q.origin)}</div>
          <div class="field" data-f="dest"><label for="s-dest">Destination</label>
            ${selectControl('s-dest', [['', 'All airports'], ...airportOpts], q.dest)}</div>
          <div class="field" data-f="dep"><label for="s-dep">Departure date</label>${dateControl('s-dep', q.dep, '24 Jun 2026 or 10:00', 18)}</div>
          <div class="field" data-f="arr"><label for="s-arr">Arrival date</label>${dateControl('s-arr', q.arr, '24 Jun 2026 or 11:15', 18)}</div>
          <button class="btn primary" type="submit">${ic('search')}Search</button>
        </div>
      </form>

      <div class="home-row">
        <div class="welcome">
          <div class="copy">
            <div class="shift">Morning shift · 06:00–14:00</div>
            <div class="hello">Hello, Kan. Ready for today</div>
            <div class="lead">Keeping every journey running smoothly</div>
            <div class="meta">BKK · Terminal 1&nbsp; /&nbsp; Sample data 09:42</div>
          </div>
          <img src="assets/apron.jpg" alt="Suvarnabhumi terminal and apron">
        </div>
        <div class="panel hours">
          <h2>Your working hours</h2>
          <span class="badge green">✓ Checked in</span>
          <div class="l1">Checked in 05:56 · T1 checkpoint</div>
          <div class="l2">Morning shift 06:00–14:00 · 8 hours</div>
          <a class="btn" href="${go('97:4235')}">${ic('log-out')}Clock out</a>
        </div>
      </div>

      <div class="metrics">
        ${[['Today\'s flights', '128', '68 departures · 60 arrivals'], ['Active operations', '24', '22 on time · 2 delayed'],
           ['Operations team', '86 / 92', '4 on leave · 2 awaiting check-in'], ['Items requiring attention', '03', '1 urgent · 2 in progress']]
          .map(([l, v, c]) => `<div class="panel metric"><div class="m-head"><span>${l}</span>${ic('activity')}</div><div class="m-value">${v}</div><div class="m-cap">${c}</div></div>`).join('')}
      </div>

      <div class="ops-row">
        <section class="panel" id="home-results">${homeResultsHTML()}</section>
        <div class="side-stack">
          <div class="panel alerts">
            <h2>Important alerts</h2>
            <div class="notice red">${ic('triangle-alert')}<div><div class="n-title">Carousel 03 stopped</div><div class="n-text">FD3209 · 1 bag held up · INC-0241</div></div></div>
            <div class="link">View issue details →</div>
          </div>
          <div class="panel activity">
            <h2>Recent activity</h2>
            <div class="item">09:40 · Phimjai updated FD3209 baggage</div>
            <div class="item">09:35 · Wichan opened Gate A4 for TG102</div>
            <div class="item">09:25 · Approved Nalin's shift swap</div>
          </div>
        </div>
      </div>`;
    app.innerHTML = shell('home', 'Operations / Home', body);
    attachSearch(() => { document.getElementById('home-results').innerHTML = homeResultsHTML(); });
  }

  /* Phone layout of Home, following the "Mobile Home · Operations overview" frame. */
  function mobileResultsHTML() {
    const n = homeState.results.length;
    const city = (c) => AIRPORTS[c]?.city || c;
    const cards = homeState.results.map((f) => {
      const st = statusOf(f);
      const tone = st.tone === 'grey' ? 'blue' : st.tone;
      return `<div class="panel m-flight">
        <div class="mf-top"><span class="mf-num">${esc(f.number)}</span><span class="badge ${tone}">${esc(statusText(f))}</span></div>
        <div class="mf-route">${esc(f.origin)} → ${esc(f.destination)} · ${esc(city(f.destination))}</div>
        <div class="mf-time">${esc(f.depTime)} → ${esc(f.arrTime)} ICT</div>
        <div class="mf-foot"><span>Gate ${dash(f.gate)} · Stand ${dash(f.stand)}</span><span class="mf-arrow">${ic('arrow-right')}</span></div>
      </div>`;
    }).join('');
    return `<h2 class="m-h2">Active flights</h2>
      <div class="m-sub">${esc(homeState.label)} · ${n} flight${n === 1 ? '' : 's'} found</div>
      ${cards || '<div class="panel m-empty">No flights found</div>'}`;
  }
  function renderHomeMobile() {
    if (!homeState.results) runHomeSearch();
    const q = homeState.query;
    const airportOpts = Object.values(AIRPORTS).map((a) => [a.code, `${a.code} · ${a.city}`]);
    const body = `
      <div class="m-home">
        <div class="m-pill">BKK · Suvarnabhumi · DEMO</div>
        <div class="m-hello">Hello, Kan</div>
        <div class="m-meta">Manager · 24 Jun 2026 · 09:42 ICT</div>
        <div class="notice red m-notice">${ic('triangle-alert')}<div><div class="n-title">Carousel 03 stopped</div><div class="n-text">FD3209 · 1 bag awaiting transfer · View issue INC-0241 →</div></div></div>
        <div class="panel m-shift">
          <h2>Morning shift · 06:00–14:00</h2>
          <div class="m-att"><span class="badge green">✓ Checked in</span><span>05:56 · T1 checkpoint</span></div>
          <a class="btn m-block" href="${go('97:4235')}">${ic('log-out')}Clock out</a>
        </div>
        <div class="m-metrics">
          <div class="panel"><div class="mm-l">Today's flights</div><div class="mm-v">128</div><div class="mm-c">68 departures · 60 arrivals</div></div>
          <div class="panel"><div class="mm-l">Active operations</div><div class="mm-v">24</div><div class="mm-c">2 delayed flights</div></div>
        </div>
        <form class="panel m-search" id="search-form" novalidate>
          <h2>Search flights</h2>
          <div class="field" data-f="origin"><label for="s-origin">Origin</label>${selectControl('s-origin', [['', 'All airports'], ...airportOpts], q.origin)}</div>
          <div class="field" data-f="dest"><label for="s-dest">Destination</label>${selectControl('s-dest', [['', 'All airports'], ...airportOpts], q.dest)}</div>
          <div class="field" data-f="dep"><label for="s-dep">Departure date</label>${dateControl('s-dep', q.dep, '24 Jun 2026 or 10:00', 18)}</div>
          <div class="field" data-f="arr"><label for="s-arr">Arrival date</label>${dateControl('s-arr', q.arr, '24 Jun 2026 or 11:15', 18)}</div>
          <button class="btn primary m-block" type="submit">${ic('search')}Search flights</button>
        </form>
        <section class="m-results" id="home-results">${mobileResultsHTML()}</section>
        <div class="panel m-activity">
          <h2>Recent activity</h2>
          <div class="item">09:40 · Phimjai updated FD3209 baggage</div>
          <div class="item">09:35 · Wichan opened Gate A4 for TG102</div>
          <div class="item">09:25 · Approved Nalin's shift swap</div>
        </div>
        <div class="m-note">Sample data · Not connected to live services</div>
      </div>`;
    app.innerHTML = shell('home', 'Operations / Home', body);
    document.body.classList.add('is-m-home');
    attachSearch(() => { document.getElementById('home-results').innerHTML = mobileResultsHTML(); });
  }

  function attachSearch(showResults) {
    const form = document.getElementById('search-form');
    wireDatePickers(form);
    wireSelectPlaceholders(form);
    form.querySelectorAll('select').forEach((s) => s.classList.remove('placeholder'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = {
        origin: form.querySelector('#s-origin').value,
        dest: form.querySelector('#s-dest').value,
        dep: form.querySelector('#s-dep').value.trim(),
        arr: form.querySelector('#s-arr').value.trim(),
      };
      const errs = {};
      if (!parseWhen(q.dep)) errs.dep = 'Enter a valid date or time';
      if (!parseWhen(q.arr)) errs.arr = 'Enter a valid date or time';
      if (q.origin && q.dest && q.origin === q.dest) errs.dest = 'Choose a different airport';
      form.querySelectorAll('.field').forEach((f) => setError(f, errs[f.dataset.f]));
      if (Object.keys(errs).length) return; // invalid input: the search is not run
      homeState.query = q;
      runHomeSearch();
      showResults();
    });
  }

  /* ---------------- success messages ---------------- */
  const CHECK = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`;
  const successText = (flash) => `Flight ${flash.number} ${flash.type === 'added' ? 'added' : 'updated'} successfully`;
  // Pop-up shown after any add or edit is saved; closes by itself or on click.
  function toast(msg) {
    document.getElementById('toast')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<div id="toast" class="toast" role="status" aria-live="polite">${CHECK}<span>${esc(msg)}</span></div>`);
    const el = document.getElementById('toast');
    const hide = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
    el.addEventListener('click', hide);
    setTimeout(hide, 3500);
  }

  /* ---------------- Flight details ---------------- */
  const fdState = { filter: '', selected: null, error: '', flash: null };

  function fdRows(list, selected) {
    if (!list.length) return `<tr class="empty"><td colspan="6">No flights loaded</td></tr>`;
    return list.map((f) => `
      <tr class="${selected && f.number === selected.number ? 'selected' : ''}">
        <td class="num">${esc(f.number)}</td>
        <td>${esc(f.origin)} → ${esc(f.destination)}</td>
        <td>${esc(f.depTime)} / ${esc(f.arrTime)}</td>
        <td>${esc(AIRCRAFT[f.aircraftType] || f.aircraftType)} · ${esc(f.registration)}</td>
        <td>${dash(f.gate)} / ${dash(f.stand)}</td>
        <td class="${isLate(f) ? 'late' : ''}">${esc(statusText(f))}</td>
      </tr>`).join('');
  }

  function flightCard(f) {
    const st = statusOf(f);
    const o = AIRPORTS[f.origin] || { code: f.origin, name: f.origin, city: '' };
    const d = AIRPORTS[f.destination] || { code: f.destination, name: f.destination, city: '' };
    const place = (a) => (a.name === a.city || !a.city ? esc(a.name) : `${esc(a.name)} · ${esc(a.city)}`);
    return `
    <section class="panel flight-card">
      <div class="fc-head">
        <div>
          <div class="fc-title">${esc(f.number)} · ${esc(AIRLINES[f.airline] || f.airline)}</div>
          <div class="fc-sub">${esc(fmtDate(f.depDate).toUpperCase())} · ${esc(f.aircraftType)} · ${esc(f.registration)}</div>
        </div>
        <div class="fc-actions">
          <span class="badge ${st.tone}">${esc(statusText(f))}</span>
          <button class="btn" type="button" id="edit-flight">${ic('pencil')}Edit flight</button>
        </div>
      </div>
      <div class="tabs"><span class="tab active">Flight details</span><span class="tab">Resources</span><span class="tab">Edit history</span></div>
      <div class="route">
        <div>
          <div class="code">${esc(o.code)}</div>
          <div class="city">${place(o)}</div>
          <div class="time">Scheduled departure · ${esc(f.depTime)}</div>
          <div class="time">Actual departure · ${f.actualDep ? esc(f.actualDep) : 'Awaiting departure'}</div>
        </div>
        <div class="journey">
          <div class="line"><i></i><img src="assets/plane-emoji.png" alt=""><i></i></div>
          <div class="dur">Flight duration ${esc(duration(f))}</div>
          <span class="badge blue">${isDomestic(f) ? 'Domestic' : 'International'}</span>
        </div>
        <div class="dest">
          <div class="code">${esc(d.code)}</div>
          <div class="city">${place(d)}</div>
          <div class="time">Scheduled arrival · ${esc(f.arrTime)}</div>
          <div class="time">Actual arrival · ${f.actualArr ? esc(f.actualArr) : 'Awaiting arrival'}</div>
        </div>
      </div>
      <div class="resources">
        <div class="resource"><div class="r-label">Boarding gate</div><div class="r-value">${dash(f.gate)}</div></div>
        <div class="resource"><div class="r-label">Aircraft stand</div><div class="r-value">${dash(f.stand)}</div></div>
        <div class="resource"><div class="r-label">Carousel · ${esc(f.destination)}</div><div class="r-value">${dash(f.carousel)}</div></div>
        <div class="resource"><div class="r-label">Passengers / Seats</div><div class="r-value">${f.pax || 0} / ${f.seats || 0}</div></div>
      </div>
      <div class="notice">${ic('info')}<div><div class="n-title">Flight staff assignments</div><div class="n-text">${esc(f.staff || 'Manager: ' + MANAGER)}</div></div></div>
      <div class="fc-foot">Only Manager can add or edit flight details · All roles can view and search</div>
    </section>`;
  }

  function renderFlights() {
    const all = window.DB.all();
    if (!fdState.selected || !window.DB.find(fdState.selected)) fdState.selected = all[0]?.number || null;
    const filtered = fdState.filter ? all.filter((f) => window.DB.norm(f.number) === window.DB.norm(fdState.filter)) : all;
    const rows = fdState.error ? [] : filtered.slice(0, 4);
    const selected = fdState.error ? null : window.DB.find(fdState.selected);
    const total = all.length;
    const pages = Math.max(1, Math.ceil((fdState.filter ? filtered.length : total) / 4));
    const pageList = pages <= 4 ? Array.from({ length: pages }, (_, i) => i + 1).join('&nbsp; ') : `1&nbsp; 2&nbsp; 3&nbsp; …&nbsp; ${pages}`;
    const flash = fdState.flash;
    fdState.flash = null;

    const body = `
      <div class="page-header">
        <div><h1>Flight details</h1><div class="sub">Search and track all flights · Manager workspace</div></div>
        <a class="btn primary" href="#/flights/new">${ic('plus')}Add flight</a>
      </div>
      ${flash ? `<div class="notice green page-notice" role="status">${CHECK}<div><div class="n-title">${esc(successText(flash))}</div><div class="n-text">Saved by ${MANAGER} · All changes appear in the Manager activity log</div></div></div>` : ''}
      <section class="panel fd-panel" style="margin-top:24px">
        <form class="filters" id="fd-form" novalidate>
          <div class="field ${fdState.error ? 'invalid' : ''}" id="fd-field">
            <label for="fd-number">Flight number</label>
            <div class="control"><input id="fd-number" type="text" autocomplete="off" placeholder="e.g. TG102" value="${esc(fdState.filter)}"></div>
            ${fdState.error ? fieldError(fdState.error) : ''}
          </div>
          <button class="btn primary" type="submit">${ic('search')}Search flights</button>
        </form>
        <div class="table-scroll"><table class="table">
          <colgroup><col style="width:16.23%"><col style="width:16.23%"><col style="width:16.23%"><col style="width:16.23%"><col style="width:16.23%"><col></colgroup>
          <thead><tr><th>Flight details</th><th>Route</th><th>Departure / Arrival</th><th>Aircraft</th><th>Gate / Stand</th><th>Status</th></tr></thead>
          <tbody>${fdRows(rows, selected)}</tbody>
        </table></div>
        <div class="pager"><span>Showing ${rows.length} of ${total} flights · Page 1 of ${pages}</span><span class="pages">‹&nbsp; ${pageList}&nbsp; ›</span></div>
      </section>
      ${selected ? flightCard(selected) : ''}`;
    app.innerHTML = shell('flights', 'Operations / Flight details', body);
    if (flash) toast(successText(flash));

    const input = document.getElementById('fd-number');
    if (!flash) input.focus();
    input.setSelectionRange(input.value.length, input.value.length);

    // Look up a flight number typed by the user. Returns the flight or null (and shows the inline error).
    function lookup(raw) {
      const q = raw.trim();
      if (!FLIGHT_NO.test(q)) return { error: 'Flight number must be like TG102' };
      const f = window.DB.find(q);
      if (!f) return { error: `No flight found for ${q.toUpperCase()}` };
      return { flight: f };
    }

    document.getElementById('fd-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) { Object.assign(fdState, { filter: '', error: '' }); return renderFlights(); }
      const r = lookup(q);
      if (r.error) { Object.assign(fdState, { filter: q, error: r.error }); return renderFlights(); }
      Object.assign(fdState, { filter: r.flight.number, error: '', selected: r.flight.number });
      renderFlights();
    });

    document.getElementById('edit-flight')?.addEventListener('click', () => {
      const q = input.value.trim();
      let target = selected;
      if (q && window.DB.norm(q) !== window.DB.norm(selected?.number)) {
        const r = lookup(q);
        if (r.error) { Object.assign(fdState, { filter: q, error: r.error }); return renderFlights(); }
        target = r.flight;
      }
      location.hash = `#/flights/${encodeURIComponent(target.number)}/edit`;
    });
  }

  /* ---------------- 2 & 3. Add flight / Edit flight ---------------- */
  function renderFlightForm(mode, original) {
    const isEdit = mode === 'edit';
    const f = original || {
      number: '', airline: '', aircraftType: '', registration: '', origin: 'BKK', destination: '',
      depDate: '', depTime: '', arrDate: '', arrTime: '', actualDep: '', actualArr: '', status: 'scheduled', notes: '',
    };
    const airportOpts = Object.values(AIRPORTS).map((a) => [a.code, `${a.code} · ${a.name}`]);
    const airlineOpts = Object.entries(AIRLINES).map(([c, n]) => [c, `${n} · ${c}`]);
    const aircraftOpts = Object.keys(AIRCRAFT).map((n) => [n, n]);
    const statusOpts = Object.entries(STATUSES).map(([k, s]) => [k, s.long]);
    const timeSelect = (id, value, placeholder) =>
      `<div class="control has-icon"><select id="${id}" class="${value ? '' : 'placeholder'}"><option value="">${placeholder}</option>${timeOptions(value)}</select>${chevron}</div>`;
    const title = isEdit ? `Edit flight ${esc(f.number)}` : 'Add flight';

    const body = `
      <div class="page-header">
        <div><h1>${title}</h1><div class="sub">${isEdit ? `Flight details / ${esc(f.number)} / Edit details · Unsaved changes` : 'Flight details / New flight · Draft, not yet saved'}</div></div>
        <span class="badge blue">Manager only</span>
      </div>
      <div class="notice red form-notice hidden" id="arrival-notice">${ic('triangle-alert')}<div><div class="n-title">Recheck arrival time</div><div class="n-text">Arrival must be after departure${isEdit ? ` · Original ${esc(f.number)} times: ${esc(f.depTime)}–${esc(f.arrTime)}` : ''}</div></div></div>
      <form id="flight-form" novalidate>
        <div class="form-layout">
          <div class="form-col">
            <section class="panel">
              <h2>Flight details</h2><div class="panel-sub">Fields marked * are required</div>
              <div class="grid-2">
                <div class="field" data-f="number"><label for="f-number">Flight number *</label><div class="control"><input id="f-number" type="text" autocomplete="off" placeholder="e.g. TG104" value="${esc(f.number)}"></div></div>
                <div class="field" data-f="airline"><label for="f-airline">Airline *</label>${selectControl('f-airline', airlineOpts, f.airline, 'Select airline')}</div>
                <div class="field" data-f="aircraftType"><label for="f-aircraftType">Aircraft type *</label>${selectControl('f-aircraftType', aircraftOpts, f.aircraftType, 'Select aircraft type')}</div>
                <div class="field" data-f="registration"><label for="f-registration">Aircraft registration *</label><div class="control"><input id="f-registration" type="text" autocomplete="off" placeholder="e.g. HS-TXA" value="${esc(f.registration)}"></div></div>
              </div>
            </section>
            <section class="panel">
              <h2>Route and schedule</h2><div class="panel-sub">Local time ICT (UTC+7) · Domestic flights</div>
              <div class="grid-2">
                <div class="field" data-f="origin"><label for="f-origin">Origin airport *</label>${selectControl('f-origin', airportOpts, f.origin)}</div>
                <div class="field" data-f="destination"><label for="f-destination">Destination airport *</label>${selectControl('f-destination', airportOpts, f.destination, 'Select destination')}</div>
                <div class="field" data-f="depDate"><label for="f-depDate">Departure date *</label>${dateControl('f-depDate', fmtDate(f.depDate), 'Select date')}</div>
                <div class="field" data-f="depTime"><label for="f-depTime">Scheduled departure *</label>${timeSelect('f-depTime', f.depTime, '--:--')}</div>
                <div class="field" data-f="arrDate"><label for="f-arrDate">Arrival date *</label>${dateControl('f-arrDate', fmtDate(f.arrDate), 'Select date')}</div>
                <div class="field" data-f="arrTime"><label for="f-arrTime">Scheduled arrival *</label>${timeSelect('f-arrTime', f.arrTime, '--:--')}</div>
                ${isEdit ? `
                <div class="field" data-f="actualDep"><label for="f-actualDep">Actual departure</label>${timeSelect('f-actualDep', f.actualDep, 'Not yet departed')}</div>
                <div class="field" data-f="actualArr"><label for="f-actualArr">Actual arrival</label>${timeSelect('f-actualArr', f.actualArr, 'Not yet arrived')}</div>` : ''}
              </div>
            </section>
            <section class="panel">
              <h2>Status and notes</h2>
              <div class="grid-1">
                <div class="field" data-f="status"><label for="f-status">Flight status *</label>${selectControl('f-status', statusOpts, f.status)}</div>
                ${isEdit
                  ? `<div class="field" data-f="reason"><label for="f-reason">Reason for change *</label><div class="control tall"><textarea id="f-reason" placeholder="Review and adjust timings against the daily flight schedule"></textarea></div></div>`
                  : `<div class="field" data-f="notes"><label for="f-notes">Notes</label><div class="control tall"><textarea id="f-notes" placeholder="Optional notes for ground staff and gate agents">${esc(f.notes)}</textarea></div></div>`}
              </div>
            </section>
          </div>
          <div class="review-col">
            <section class="panel summary" id="summary"></section>
            <section class="panel logging">
              <h2>Change logging</h2>
              <div class="s-note">${isEdit ? `Edited by: ${MANAGER}. All changes appear in the Manager activity log` : `Created by: ${MANAGER}. New flights appear in the Manager activity log`}</div>
              <span class="badge grey" id="log-badge">Not saved yet</span>
            </section>
          </div>
        </div>
        <div class="form-actions">
          <div class="hint" id="form-hint">${ic('info')}<span>Fields marked * are required</span></div>
          <div class="buttons">
            <a class="btn" href="#/flights">Cancel</a>
            <button class="btn primary" type="submit">${ic('save')}${isEdit ? 'Save changes' : 'Add flight'}</button>
          </div>
        </div>
      </form>`;
    app.innerHTML = shell('flights', `Operations / Flight details / ${isEdit ? `Edit flight ${esc(f.number)}` : 'Add flight'}`, body);

    const form = document.getElementById('flight-form');
    const $ = (id) => form.querySelector('#f-' + id);
    wireDatePickers(form);
    wireSelectPlaceholders(form);
    let submitted = false;

    const read = () => ({
      number: $('number').value.trim().toUpperCase(),
      airline: $('airline').value,
      aircraftType: $('aircraftType').value,
      registration: $('registration').value.trim().toUpperCase(),
      origin: $('origin').value,
      destination: $('destination').value,
      depDateRaw: $('depDate').value, depDate: parseDate($('depDate').value),
      depTime: $('depTime').value,
      arrDateRaw: $('arrDate').value, arrDate: parseDate($('arrDate').value),
      arrTime: $('arrTime').value,
      actualDep: isEdit ? $('actualDep').value : '',
      actualArr: isEdit ? $('actualArr').value : '',
      status: $('status').value,
      notes: isEdit ? (f.notes || '') : $('notes').value.trim(),
      reason: isEdit ? $('reason').value.trim() : '',
    });

    function validate(v) {
      const e = {};
      if (!v.number) e.number = 'Enter a flight number';
      else if (!FLIGHT_NO.test(v.number)) e.number = 'Flight number must be like TG102';
      else {
        const dup = window.DB.find(v.number);
        if (dup && (!isEdit || window.DB.norm(dup.number) !== window.DB.norm(original.number))) e.number = 'Flight number already exists';
      }
      if (!v.airline) e.airline = 'Select an airline';
      if (!v.aircraftType) e.aircraftType = 'Select an aircraft type';
      if (!v.registration) e.registration = 'Enter a registration';
      else if (!REGISTRATION.test(v.registration)) e.registration = 'Registration must be like HS-TXA';
      if (!v.destination) e.destination = 'Select a destination';
      else if (v.destination === v.origin) e.destination = 'Destination must differ from origin';
      if (!v.depDateRaw.trim()) e.depDate = 'Select a date';
      else if (!v.depDate) e.depDate = 'Enter a date like 24 Jun 2026';
      if (!v.depTime) e.depTime = 'Select a time';
      if (!v.arrDateRaw.trim()) e.arrDate = 'Select a date';
      else if (!v.arrDate) e.arrDate = 'Enter a date like 24 Jun 2026';
      if (!v.arrTime) e.arrTime = 'Select a time';
      if (v.depDate && v.depTime && v.arrDate && v.arrTime && minutes(v.arrDate, v.arrTime) <= minutes(v.depDate, v.depTime)) {
        e.arrTime = `Arrival must be after ${v.depTime}`;
      }
      if (isEdit && !v.reason) e.reason = 'Enter a reason for change';
      return e;
    }

    function updateSummary(v) {
      const st = STATUSES[v.status] || STATUSES.scheduled;
      const code = v.number || (isEdit ? original.number : 'New flight');
      const lines = isEdit
        ? [`Gate ${original.gate || '–'} · Stand ${original.stand || '–'}`, `Carousel ${v.destination || '–'} · ${original.carousel || '–'}`]
        : ['Gate not assigned', 'Carousel not assigned'];
      const note = isEdit
        ? 'Resources are managed separately on the allocation page by Ramp / Ground Staff'
        : 'Gates and carousels are assigned on the allocation page by Ramp / Ground Staff after the flight is created';
      document.getElementById('summary').innerHTML = `
        <h2>Flight summary</h2>
        <div class="s-code">${esc(code)}</div>
        <div class="s-route">${esc(v.origin || '–')} → ${esc(v.destination || '–')}</div>
        ${isEdit ? `<span class="badge ${st.tone}">${esc(st.mark + ' ' + st.label)}</span>` : '<span class="badge grey">Draft</span>'}
        ${lines.map((l) => `<div class="s-line">${esc(l)}</div>`).join('')}
        <div class="s-note">${note}</div>`;
    }

    function showErrors(errs) {
      form.querySelectorAll('.field[data-f]').forEach((el) => setError(el, errs[el.dataset.f]));
      const n = Object.keys(errs).length;
      const arrivalOrder = errs.arrTime && errs.arrTime.startsWith('Arrival must be after');
      document.getElementById('arrival-notice').classList.toggle('hidden', !arrivalOrder);
      const badge = document.getElementById('log-badge');
      if (isEdit && n) { badge.className = 'badge red'; badge.textContent = `${n} field${n > 1 ? 's need' : ' needs'} correction`; }
      else { badge.className = 'badge grey'; badge.textContent = 'Not saved yet'; }
      const hint = document.getElementById('form-hint');
      hint.classList.toggle('err', n > 0);
      hint.querySelector('span').textContent = !n ? 'Fields marked * are required'
        : n === 1 && arrivalOrder ? 'Correct arrival time before saving'
        : `${n} field${n > 1 ? 's need' : ' needs'} correction`;
    }

    updateSummary(read());
    form.addEventListener('input', () => { const v = read(); updateSummary(v); if (submitted) showErrors(validate(v)); });
    form.addEventListener('change', () => { const v = read(); updateSummary(v); if (submitted) showErrors(validate(v)); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitted = true;
      const v = read();
      const errs = validate(v);
      showErrors(errs);
      if (Object.keys(errs).length) {
        const first = form.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
        if (errs.arrTime && Object.keys(errs).length === 1) window.scrollTo({ top: 0, behavior: 'smooth' });
        else first?.focus();
        return;
      }
      const flight = {
        ...(original || { gate: '', stand: '', carousel: '', pax: 0, staff: `Manager: ${MANAGER}` }),
        number: v.number, airline: v.airline, aircraftType: v.aircraftType, registration: v.registration,
        origin: v.origin, destination: v.destination, depDate: v.depDate, depTime: v.depTime,
        arrDate: v.arrDate, arrTime: v.arrTime, actualDep: v.actualDep, actualArr: v.actualArr,
        status: v.status, notes: v.notes,
      };
      if (!original || original.status !== v.status) delete flight.statusText;
      if (!original) flight.seats = SEATS[v.aircraftType] || 0;
      if (isEdit) {
        flight.lastChange = { by: MANAGER, reason: v.reason };
        window.DB.update(original.number, flight);
      } else {
        window.DB.add(flight);
      }
      Object.assign(fdState, { filter: '', error: '', selected: flight.number, flash: { type: isEdit ? 'updated' : 'added', number: flight.number } });
      location.hash = '#/flights';
    });
  }

  /* ---------------- design-image pages (Figma prototype hotspots) ---------------- */
  let fluidObserver = null;
  function mountFluid(box, { r, hots, tree, src, pack = [] }) {
    const [rx, ry, rw, rh] = r;
    const canvas = box.querySelector('canvas');
    const links = [...box.querySelectorAll('.hot')];
    const raster = document.createElement('canvas'); // the design region, rasterised once
    let dpr = 1, ready = false;
    const img = new Image();
    img.onload = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      raster.width = Math.round(rw * dpr); raster.height = Math.round(rh * dpr);
      raster.getContext('2d').drawImage(img, rx, ry, rw, rh, 0, 0, raster.width, raster.height);
      ready = true; draw();
    };
    img.src = src;
    // Layout tree (assets/frame-layout.js): rows ("H") all get the same extra width; side-by-side
    // blocks ("V") share it like auto-layout fill — cards by their width, otherwise empty gaps equally.
    const isLeaf = (n) => n[4] === 'L';
    const blank = (k) => (isLeaf(k) && k[6] === 1) || k[3] - k[2] <= 3; // blank rows and thin lines (borders) follow along
    // absorbs: every row of the block can widen through real gaps (not the gaps between words).
    const check = (n, key, leafOk) => {
      if (isLeaf(n)) return leafOk(n[6], n[1] - n[0]);
      if (n[4] === 'H' && n[6] && n[6].length) return true;
      if (n[key] === undefined) {
        const kids = n[5].filter((k) => !blank(k));
        n[key] = n[4] === 'H' ? kids.length > 0 && kids.every((k) => check(k, key, leafOk)) : n[5].some((k) => check(k, key, leafOk));
      }
      return n[key];
    };
    const absorbs = (n) => check(n, '_a', (t, w) => t === 2 || ((t === 3 || t === 4) && w >= 16)); // not gaps between words
    function layout(n, dx, E, ops) {
      if (isLeaf(n)) { ops.push([n[0], n[1], n[2], n[3], [n[5]], [E], dx]); return; }
      const kids = n[5];
      if (n[4] === 'H' && E > 0 && n[6] && n[6].length) { // shared columns keep rows (tables, forms) aligned
        const m = n[6].length, base = Math.floor(E / m);
        ops.push([n[0], n[1], n[2], n[3], n[6], n[6].map((_, i) => base + (i < E - base * m ? 1 : 0)), dx]);
        return;
      }
      if (n[4] === 'H' || E === 0) { kids.forEach((k) => layout(k, dx + k[0] - n[0], E, ops)); return; }
      if (pack.some(([a, b]) => n[2] >= a && n[3] <= b)) { // fixed row (tab bar): only the end grows
        const wide = kids.findIndex((k) => !isLeaf(k) && k[1] - k[0] >= (n[1] - n[0]) / 2);
        let pick = wide;
        if (pick < 0) kids.forEach((k, i) => { if (isLeaf(k) && (k[6] === 2 || k[6] === 3)) pick = i; }); // last gap inside the bar
        if (pick < 0) pick = kids.length - 1;
        kids.forEach((k, i) => layout(k, dx + k[0] - n[0] + (i > pick ? E : 0), i === pick ? E : 0, ops));
        return;
      }
      const only = (pick) => { // just the widest matching gap (the last one on a tie), skipping the
        // leading padding so left-aligned content stays put
        const idx = kids.map((k, i) => i).filter((i) => pick(kids[i]));
        const use = idx.length > 1 ? idx.slice(1) : idx;
        let best = -1;
        use.forEach((i) => { if (best < 0 || kids[i][1] - kids[i][0] >= kids[best][1] - kids[best][0]) best = i; });
        return kids.map((_, i) => +(i === best));
      };
      const cards = kids.some((k) => isLeaf(k) && (k[6] === 5 || k[6] === 6)); // a row of cards (gutters / empty slot)
      // an empty slot at the row end stands in for a missing card: its width less the gutter and page padding
      const slot = (k) => Math.max(0, k[1] - k[0] - 24 - (k[1] === rx + rw ? 32 : 0));
      const byWidth = () => kids.map((k) => (!isLeaf(k) && absorbs(k) ? k[1] - k[0] : 0));
      const classes = [
        () => kids.map((k) => (isLeaf(k) && k[6] === 2 ? 1 : 0)), // wide empty space, equally
        cards ? () => kids.map((k) => (isLeaf(k) ? (k[6] === 6 ? slot(k) : 0) : k[3] - k[2] >= 40 ? k[1] - k[0] : 0)) : () => only((k) => isLeaf(k) && k[6] === 3), // cards by width; inside a card, its widest gap
        byWidth,
        () => only((k) => isLeaf(k) && k[6] === 4),                // else the widest edge padding
        () => only(() => true),
      ];
      let w = [];
      for (const f of classes) { w = f(); if (w.some(Boolean)) break; }
      const tot = w.reduce((a, b) => a + b, 0);
      let given = 0, acc = 0;
      kids.forEach((k, i) => {
        acc += w[i];
        const share = Math.round((E * acc) / tot) - given;
        layout(k, dx + k[0] - n[0] + given, share, ops);
        given += share;
      });
    }
    function draw() {
      const W = box.clientWidth;
      if (!W) return;
      const s = Math.min(1, W / rw), extra = Math.max(0, Math.round(W - rw));
      const H = rh * s;
      box.style.height = H + 'px';
      const ops = [];
      layout(tree, 0, extra, ops);
      const at = (x, y) => ops.find((o) => x >= o[0] && x < o[1] && y >= o[2] && y < o[3]);
      const map = (x, y, edge) => { // design x -> on-screen x (design px), using the block under the point
        const o = at(edge ? x - 0.5 : x + 0.5, y);
        return o ? o[6] + (x - o[0]) + o[4].reduce((t, c, i) => t + (x > c ? o[5][i] : 0), 0) : x - rx;
      };
      hots.forEach(([x, y, w, h], i) => {
        const cy = y + h / 2, L = map(x, cy, false), R = map(x + w, cy, true);
        Object.assign(links[i].style, { left: L * s + 'px', width: (R - L) * s + 'px', top: (y - ry) * s + 'px', height: h * s + 'px' });
      });
      if (!ready) return;
      const k = dpr;
      canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      const sc = s * k; // design px -> canvas px
      const put = (x0, x1, y0, y1, dx, dw) => { // design columns [x0, x1) drawn dw design-px wide at dx
        if (x1 <= x0) return;
        const a = Math.round(dx * sc), z = Math.round((dx + dw) * sc), t = Math.round((y0 - ry) * sc), u = Math.round((y1 - ry) * sc);
        ctx.drawImage(raster, (x0 - rx) * k, (y0 - ry) * k, (x1 - x0) * k, (y1 - y0) * k, a, t, Math.max(1, z - a), u - t);
      };
      for (const [x0, x1, y0, y1, cols, adds, dx] of ops) {
        let from = x0, at = dx;
        cols.forEach((c, i) => {
          if (!adds[i]) return;
          put(from, c, y0, y1, at, c - from); at += c - from;
          put(c, c + 1, y0, y1, at, 1 + adds[i]); at += 1 + adds[i];
          from = c + 1;
        });
        put(from, x1, y0, y1, at, x1 - from);
      }
    }
    fluidObserver?.disconnect();
    fluidObserver = new ResizeObserver(draw);
    fluidObserver.observe(box);
    draw();
  }

  // Each design is shown at 1:1 scale (same size as Home). App frames are cut into sidebar, top bar and
  // content pieces so they sit in the same places as Home's layout and fill wider screens with the frame's colours.
  function renderFrame(id) {
    const { F, THEME } = window.FRAMES;
    const fr = F[id];
    const src = `frames/${id.replace(':', '-')}.svg`;
    const label = (t) => esc(F[t]?.name || t);
    const inside = (r) => ([x, y, w, h]) => x >= r[0] && y >= r[1] && x + w <= r[0] + r[2] + 1 && y + h <= r[1] + r[3] + 1;
    // Scalable piece: positions in % so it can shrink on narrow screens.
    const piece = (r, cls = '') => {
      const [rx, ry, rw, rh] = r;
      const p = (v, t) => (v / t) * 100 + '%';
      const spots = fr.hot.filter(inside(r)).map(([x, y, w, h, t]) =>
        `<a class="hot" href="${go(t)}" style="left:${p(x - rx, rw)};top:${p(y - ry, rh)};width:${p(w, rw)};height:${p(h, rh)}" aria-label="${label(t)}"></a>`).join('');
      return `<div class="slice ${cls}" style="width:${rw}px;aspect-ratio:${rw}/${rh}">
        <img src="${src}" alt="" draggable="false" style="width:${p(fr.w, rw)};left:${p(-rx, rw)};top:${p(-ry, rh)}">${spots}</div>`;
    };
    // Fixed-size piece (sidebar, top bar): positions in px, anchored left or right, clipped when space is short.
    const strip = (r, cls, anchor = 'left', from = src) => {
      const [rx, ry, rw, rh] = r;
      const side = (x, w) => anchor === 'left' ? `left:${x - rx}px` : `right:${rx + rw - x - w}px`;
      const spots = fr.hot.filter(inside(r)).map(([x, y, w, h, t]) =>
        `<a class="hot" href="${go(t)}" style="${side(x, w)};top:${y - ry}px;width:${w}px;height:${h}px" aria-label="${label(t)}"></a>`).join('');
      return `<div class="strip ${cls}" style="flex-basis:${rw}px;height:${rh}px">
        <img src="${from}" alt="" draggable="false" style="width:${fr.w}px;${side(0, fr.w)};top:${-ry}px">${spots}</div>`;
    };

    // Content that fills the workspace like Home: drawn at 1:1 on a canvas, widening only the empty
    // space inside the blocks of the design (assets/frame-layout.js). Narrower than the
    // design, it scales down instead.
    const fluid = (r) => {
      const [rx, ry, rw] = r;
      const spots = fr.hot.filter(inside(r)).map((h, i) => `<a class="hot" data-i="${i}" href="${go(h[4])}" aria-label="${label(h[4])}"></a>`).join('');
      fluidFrame = { r, hots: fr.hot.filter(inside(r)), tree: window.FRAME_LAYOUT[id] || [rx, rx + rw, ry, fr.h, 'L', rx + rw - 16, 0], src, pack: fr.pack };
      return `<div class="fluid"><canvas></canvas>${spots}</div>`;
    };
    let fluidFrame = null;

    let html;
    if (fr.kind === 'auth') {
      const t = THEME.auth;
      html = `<div class="frame-page frame-auth" style="--side:${t.side};--cb:${t.cb}">${piece([0, 0, fr.w, fr.h], 'auth-art')}</div>`;
    } else {
      const t = THEME[fr.theme || 'light'];
      const main = fr.whole ? fluid([256, 0, 1184, fr.h]) : fluid([256, 88, 1184, fr.h - 88]);
      const top = fr.whole ? '' : `<header class="topbar frame-top">
          <button class="icon-btn menu-btn" type="button" data-menu aria-label="Open menu">${ic('menu')}</button>
          ${strip([256, 0, 544, 88], 'top-l')}${strip([960, 0, 480, 88], 'top-r', 'right')}</header>`;
      html = `<div class="frame-page frame-app${fr.whole ? ' whole' : ''}" style="--sb:${t.sb};--tb:${t.tb};--cb:${t.cb};--ln:${t.ln}">
        <aside class="sidebar frame-side" id="sidebar">${strip([0, 0, 256, 800], 'side', 'left', fr.sidebarFrom ? `frames/${fr.sidebarFrom.replace(':', '-')}.svg` : src)}</aside>
        <div class="scrim" id="scrim"></div>
        <div class="workspace">
          ${fr.whole ? `<button class="icon-btn menu-btn frame-menu" type="button" data-menu aria-label="Open menu">${ic('menu')}</button>` : top}
          <main class="frame-main">${main}</main>
        </div></div>`;
    }
    app.innerHTML = html;
    document.title = `${fr.name} · Ananta Airport`;
    if (fluidFrame) mountFluid(app.querySelector('.fluid'), fluidFrame);
    // Like Figma: clicking where there is no link briefly shows where the links are
    // (or closes an overlay frame such as the push notification).
    app.querySelector('.frame-page').addEventListener('click', (e) => {
      if (e.target.closest('.hot, [data-menu], #scrim')) return;
      if (fr.background) { location.hash = go(fr.background); return; }
      const el = e.currentTarget;
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    });
  }

  /* ---------------- notification pop-up (bell) ---------------- */
  // The Figma prototype shows the notifications as a pop-up under the bell; it opens over the page
  // you are on, and closes on the x, a click outside or Esc.
  function closeNotif() { document.getElementById('notif')?.remove(); }
  function openNotif(bell) {
    closeNotif();
    const P = window.FRAMES.POPUP, [bx, by, bw, bh] = P.box;
    const b = bell.getBoundingClientRect();
    const w = Math.min(bw, window.innerWidth - 16), s = w / bw;
    const right = Math.min(window.innerWidth - 8, b.left + b.width / 2 + (bx + bw - P.bell[0]) * s);
    const left = Math.max(8, right - w), top = b.top + b.height / 2 + (by - P.bell[1]) * s;
    const p = (v, t) => (v / t) * 100 + '%';
    const spots = P.hot.map(([x, y, hw, hh, t]) => {
      const st = `left:${p(x - bx, bw)};top:${p(y - by, bh)};width:${p(hw, bw)};height:${p(hh, bh)}`;
      return t === 'close' ? `<button class="hot" type="button" data-close style="${st}" aria-label="Close"></button>`
        : `<a class="hot" href="${go(t)}" style="${st}" aria-label="${esc(window.FRAMES.F[t]?.name || t)}"></a>`;
    }).join('');
    document.body.insertAdjacentHTML('beforeend', `<div id="notif" class="notif-layer">
      <div class="notif-pop" role="dialog" aria-label="Notifications" style="left:${left}px;top:${top}px;width:${w}px">
        <img src="frames/${P.from.replace(':', '-')}.svg" alt="" draggable="false" style="width:${p(1440, bw)};left:${p(-bx, bw)};top:${p(-by, bh)}">${spots}
      </div></div>`);
  }
  document.addEventListener('click', (e) => {
    const bell = e.target.closest(`a[href="${go('97:3600')}"]`);
    if (bell) { e.preventDefault(); e.stopPropagation(); openNotif(bell); return; }
    const layer = document.getElementById('notif');
    if (!layer) return;
    if (e.target.closest('.notif-pop a')) { closeNotif(); return; }
    if (e.target.closest('[data-close]') || !e.target.closest('.notif-pop')) { e.preventDefault(); closeNotif(); }
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNotif(); });
  window.addEventListener('hashchange', closeNotif);
  window.addEventListener('resize', closeNotif);

  /* ---------------- router ---------------- */
  const phone = window.matchMedia('(max-width: 767px)');
  function route() {
    const h = location.hash || '#/f/' + window.FRAMES.START.replace(':', '-');
    window.scrollTo(0, 0);
    document.body.classList.remove('is-m-home', 'drawer-open', 'on-frame');
    document.title = 'Ananta Airport Management';
    let m;
    if ((m = h.match(/^#\/f\/(\d+)-(\d+)$/)) && window.FRAMES.F[`${m[1]}:${m[2]}`]) {
      document.body.classList.add('on-frame');
      return renderFrame(`${m[1]}:${m[2]}`);
    }
    if (h === '#/flights') {
      if (!fdState.flash) Object.assign(fdState, { filter: '', error: '' }); // fresh visit: show all flights
      return renderFlights();
    }
    if (h === '#/flights/new') return renderFlightForm('add');
    if ((m = h.match(/^#\/flights\/([^/]+)\/edit$/))) {
      const f = window.DB.find(decodeURIComponent(m[1]));
      if (!f) { location.hash = '#/flights'; return; }
      return renderFlightForm('edit', f);
    }
    if (h !== '#/home') { location.hash = '#/f/' + window.FRAMES.START.replace(':', '-'); return; }
    if (phone.matches) renderHomeMobile(); else renderHome();
  }
  // Home switches between the desktop and the phone design when the window crosses the breakpoint.
  phone.addEventListener('change', () => { if ((location.hash || '') === '#/home') route(); });
  window.addEventListener('hashchange', route);
  route();
})();
