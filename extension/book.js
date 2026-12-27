// Study spaces: the whole of BookMe (bookme.technion.ac.il) for rooms, in a screen of SuperSap's own. The student
// signs in once, in a small window of BookMe that closes by itself, and from there background.js reads its pages:
// the rooms this student may book, the times that are free, and the student's own bookings. Booking and cancelling
// are sent from here too, each only after its own button of approval. What BookMe also lends, such as 3D printers and
// lab instruments, is not a room and is left out. The web version cannot read another site, so it does not use this
// screen (see bookScreen() in content.js).
globalThis.SuperSapBook = ({ h, ltr, head, here, prefs, store, tools }) => {
  const { button, soft, field } = tools;
  const BOOK = 'https://bookme.technion.ac.il/booked/Web/';
  // Shorter names for the places to study, in the order in which they are shown. The rest come after them.
  const STUDY = [['3', 'הספרייה המרכזית'], ['5', 'ספריית מדעי המחשב'], ['7', 'בית הסטודנט'], ['366', 'מרחב הלמידה גאוס, פישבך'], ['4', 'ספריית הנדסת מכונות'],
    ['10', 'ספריית הנדסה כימית, ביוטכנולוגיה ומזון'], ['16', 'ספריית כימיה וביולוגיה'], ['325', 'ספריית הפקולטה לרפואה'], ['332', 'מרכז הלמידה בהנדסה ביו-רפואית'], ['323', 'כיתות לימוד בכפר ההסמכה']];
  const SIZES = [['4', '2-4'], ['1', '5-7'], ['5', '7-10'], ['9', '10-20'], ['6', '12-16'], ['7', '18-30'], ['8', '30-50']]; // the kinds of rooms on BookMe, by how many they hold
  const LONG = [['60', 'שעה'], ['90', 'שעה וחצי'], ['120', 'שעתיים'], ['180', '3 שעות'], ['240', '4 שעות']];
  const isRoom = (sid, place, name) => !/3D|printer|מדפס|תלת/i.test(name) && (STUDY.some(([id]) => id === sid) || /חדר|כית|אולם|room|library|ספרי|למידה/i.test(`${place} ${name}`));

  let info = null; // { at, token, places: [{ id, name }], rooms: Map of id: { id, name, place } }
  let mine = [], state = '', busy = false, turn = 0, retry = 0; // state: '', 'signin', 'away' or 'failed'
  let mode = 'board', said = null; // said: { ok, text, more }, what came of the last thing that was sent
  let found = null; // { key, rooms }: what the search gave
  let from = '', day = '', data = null; // the schedule: its first day ('' is today), the chosen day, and what was read
  const want = { day: '', hour: '', long: '60', size: '' }; // what is searched for
  let picked = null; // { room, range, start, end, title, sending }: what is being booked
  let leaving = null; // { id, sending }: the booking that is being cancelled
  let box = null; // the parts of the screen that change
  const details = new Map(); // room id: what BookMe says about it, or 'loading'

  const time = (stamp) => stamp.slice(11, 16);
  const hours = (a, b) => ltr(`${time(a)}-${time(b)}`);
  const at = (stamp) => new Date(stamp.replace(' ', 'T'));
  const minutes = (a, b) => (at(b) - at(a)) / 60e3;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = () => { const d = new Date(); return `${iso(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`; };
  const clean = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const short = (name) => name.replace(/^[A-Za-z\d]{2,8} \| /, '');
  const inOrder = (a, b) => a.name.localeCompare(b.name, 'he', { numeric: true }); // BookMe has 10 before 2
  const long = (d) => d.toLocaleDateString(SuperSapWords.locale(), { weekday: 'long', day: 'numeric', month: 'numeric' });
  const parsed = (page) => new DOMParser().parseFromString(page, 'text/html'); // inert: nothing in it runs

  // ---- talking to BookMe, through background.js ----
  async function ask(what, more = {}) {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:book', what, ...more }).catch(() => null);
    if (answer?.page !== undefined) return answer;
    throw Object.assign(new Error('BookMe'), { state: answer?.signin ? 'signin' : answer?.away ? 'away' : 'failed' });
  }
  function fail(e) {
    state = e.state || 'failed';
    if (state === 'signin') { info = null; found = null; picked = null; leaving = null; mine = []; }
    clearTimeout(retry);
    if (state === 'away') retry = setTimeout(() => { if (here() && !document.hidden) load(); }, 6000); // goes on by itself once there is a connection
  }
  function readInfo(calendar, dashboard) {
    const places = [], rooms = new Map();
    for (const o of calendar.querySelectorAll('#calendarFilter option')) { // each place, and after it what can be booked there
      const [, kind, id] = /^([sr])(\d+)$/.exec(o.value) || [], name = clean(o);
      if (kind === 's') places.push({ id, name: STUDY.find(([x]) => x === id)?.[1] || name, full: name });
      else if (kind && places.length && isRoom(places.at(-1).id, places.at(-1).full, name)) rooms.set(id, { id, name: short(name), place: places.at(-1).id });
    }
    const rank = (p) => { const i = STUDY.findIndex(([id]) => id === p.id); return i < 0 ? STUDY.length : i; };
    const token = dashboard.querySelector('[name=CSRF_TOKEN]')?.value;
    if (!places.length || !token) throw new Error('another page');
    return { at: Date.now(), token, rooms, places: places.filter((p) => [...rooms.values()].some((r) => r.place === p.id)).sort((a, b) => rank(a) - rank(b)) };
  }
  // The student's own bookings, from BookMe's first page: title, who, from, until, room.
  const readMine = (doc) => [...doc.querySelectorAll('.upcomingReservationsDashboard .reservation[id]')].map((row) => {
    const cells = [...row.children].map(clean), when = (text = '') => {
      const [, d, m, y, hour, minute, half] = /(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d\d)\s*([AP]M)?/i.exec(text) || [];
      return y ? `${y}-${pad(m)}-${pad(d)} ${pad(half ? (hour % 12) + (/p/i.test(half) ? 12 : 0) : hour)}:${minute}:00` : '';
    };
    return { id: row.id, title: cells[0], start: when(cells[2]), end: when(cells[3]), raw: `${cells[2]} - ${cells[3]}`, room: cells[4] || '', checkin: !!row.querySelector('.btnCheckin') };
  });

  // ---- reading ----
  async function load() {
    const my = ++turn;
    busy = true; show();
    try {
      const [calendar, dashboard] = await Promise.all([ask('calendar'), ask('dashboard')]);
      if (my !== turn) return;
      const doc = parsed(dashboard.page);
      info = readInfo(parsed(calendar.page), doc); mine = readMine(doc); state = '';
      if (box?.where) box.where = null; // the places are known only now
    } catch (e) { if (my !== turn) return; fail(e); }
    busy = false;
    if (state) show(); else await refresh();
  }
  const refresh = (wait) => (mode === 'find' ? search(wait) : schedule(wait));
  // Runs one reading, unless a later one began meanwhile.
  async function reading(wait, read) {
    const my = ++turn;
    clearTimeout(retry);
    busy = true; show();
    if (wait) { await new Promise((done) => setTimeout(done, wait)); if (my !== turn) return; } // the arrow keys pass through values on the way to one
    try { const keep = await read(); if (my !== turn) return; keep(); state = ''; } catch (e) { if (my !== turn) return; fail(e); }
    busy = false; show();
  }
  const range = (start, end) => ({ start, end, starts: [start], ends: [end] });
  // BookMe answers with every start that fits, half an hour apart. Those that touch are one free time.
  function joined(list) {
    const all = [];
    for (const x of list.sort((a, b) => (a.start < b.start ? -1 : 1))) {
      const last = all.at(-1);
      if (!last || x.start > last.end) { all.push(range(x.start, x.end)); continue; }
      if (!last.starts.includes(x.start)) last.starts.push(x.start);
      if (!last.ends.includes(x.end)) last.ends.push(x.end);
      if (x.end > last.end) last.end = x.end;
    }
    return all;
  }
  function search(wait) {
    if (!want.day || want.day < iso(new Date())) want.day = iso(new Date());
    const { day: date, hour, long: length, size } = want, key = [date, hour, length, size].join(' ');
    if (found?.key !== key) { found = null; picked = null; }
    return reading(wait, async () => {
      const until = new Date(at(`${date} ${hour || '00:00'}:00`).getTime() + length * 60e3), exact = hour && iso(until) === date; // BookMe asks for hours of one day
      const fields = [...(exact ? [['SPECIFIC_TIME', 'on'], ['beginTime', hour], ['endTime', `${pad(until.getHours())}:${pad(until.getMinutes())}`]] : [['HOURS', String(Math.floor(length / 60))], ['MINUTES', String(length % 60)]]),
        ['AVAILABILITY_RANGE', 'daterange'], ['beginDate', date], ['endDate', date], ['repeatOptions', 'none'], ['repeatEvery', '1'], ['maxParticipants', ''], ['RESOURCE_TYPE_ID', size], ['CSRF_TOKEN', info.token]];
      const doc = parsed((await ask('search', { fields })).page), rooms = new Map(), past = now();
      for (const el of doc.querySelectorAll('.opening[data-resourceid]')) {
        const { resourceid: id, startdate: start, enddate: end } = el.dataset;
        if (!info.rooms.has(id) || start < past || (hour && time(start) !== hour)) continue;
        if (!rooms.has(id)) rooms.set(id, []);
        rooms.get(id).push({ start, end });
      }
      return () => { found = { key, rooms: [...rooms].map(([id, list]) => ({ ...info.rooms.get(id), ranges: joined(list) })).sort(inOrder) }; };
    });
  }
  const place = () => (info.places.find((p) => p.id === prefs().bookPlace) || info.places[0])?.id;
  function schedule(wait) {
    const sid = place(), key = `${sid} ${from}`;
    if (data?.key !== key) { data = null; picked = null; }
    if (!sid) { busy = false; show(); return; }
    return reading(wait, async () => { const answer = await ask('schedule', { id: sid, from }), days = readDays(answer, sid); return () => { data = { key, days }; }; });
  }
  function readDays({ page, busy: taken }, sid) {
    const doc = parsed(page);
    if (doc.querySelector('input[name=sid]')?.value !== sid) throw new Error('another schedule');
    const days = [...doc.querySelectorAll('table.reservations')].map((table) => {
      const [, d, m, y] = /(\d+)\/(\d+)\/(\d{4})/.exec(table.querySelector('.resdate')?.textContent) || [];
      const rooms = [...table.querySelectorAll('tr.slots')].map((row) => {
        const id = row.querySelector('[resourceId]')?.getAttribute('resourceId') || '', here = taken.filter((x) => x.room === id);
        const slots = [...row.querySelectorAll('td.slot[data-min]')].map((td) => {
          const a = Number(td.dataset.min), b = Number(td.dataset.max);
          return { long: b - a, start: decodeURIComponent(td.dataset.start), end: decodeURIComponent(td.dataset.end),
            free: td.classList.contains('reservable') && !here.some((x) => x.from < b && x.to > a), past: td.classList.contains('pasttime') };
        });
        const ranges = []; // the free slots that follow one another
        slots.forEach((s, i) => {
          if (!s.free) return;
          if (i && slots[i - 1].free) { const r = ranges.at(-1); r.end = s.end; r.starts.push(s.start); r.ends.push(s.end); } else ranges.push(range(s.start, s.end));
        });
        return { ...info.rooms.get(id), slots, ranges };
      }).filter((r) => r.id && r.slots.length).sort(inOrder);
      return { date: `${y}-${m?.padStart(2, '0')}-${d?.padStart(2, '0')}`, at: new Date(y, m - 1, d), rooms };
    }).filter((x) => !Number.isNaN(x.at.getTime()));
    if (!days.length) throw new Error('no days');
    return days;
  }
  // The rules of a room: the shortest and longest booking, in minutes, and what BookMe writes about it.
  async function rules(id) {
    if (details.has(id)) return;
    details.set(id, 'loading');
    try {
      const doc = parsed((await ask('details', { query: { rid: id } })).page), lines = [...doc.querySelectorAll('.attributes > div')].map(clean).filter(Boolean);
      const length = (text = '') => [...text.matchAll(/(\d+)\s*(ימים|days?|שעות|hours?|דקות|minutes?)/gi)].reduce((sum, [, n, unit]) => sum + n * (/^[יd]/i.test(unit) ? 1440 : /^[שh]/i.test(unit) ? 60 : 1), 0);
      const about = [...(doc.querySelector('.description')?.childNodes || [])].reduce((all, node) => {
        if (node.nodeType === 1 && node.classList.contains('bold')) all.push([clean(node), '']); else if (all.length) all.at(-1)[1] += ` ${node.textContent}`;
        return all;
      }, []).map(([name, text]) => [name, text.replace(/\s+/g, ' ').trim()]).filter(([, text]) => text && !/^\(.*\)$/.test(text));
      details.set(id, { min: length(lines[0]), max: length(lines[1]), lines: lines.slice(0, 5), about });
    } catch { details.delete(id); return; }
    const p = picked;
    if (p?.room !== id || p.sending) return;
    const r = roomOf(id)?.ranges.find((x) => x.start === p.range);
    if (r && !ends(r).includes(p.end)) p.end = usual(r);
    redraw(id, true);
  }
  const enter = () => { if (!busy && (!info || state || Date.now() - info.at > 60e3)) load(); };
  const back = () => { if (!document.hidden && here() && !busy && (state === 'away' || state === 'signin')) load(); };
  window.addEventListener('focus', back);
  window.addEventListener('online', back);
  document.addEventListener('visibilitychange', back);
  chrome.runtime.onMessage.addListener((m) => { if (m.type === 'supersap:book-ready') load(); });
  async function signin() {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:book-signin' }).catch(() => null);
    if (!answer || answer.error) window.open(`${BOOK}dashboard.php`, '_blank', 'noopener');
  }

  // ---- sending: a booking, a cancellation, an arrival ----
  // The form is BookMe's own, as it fills it for this room and these hours, so nothing here guesses its fields.
  async function formOf(query) {
    const form = parsed((await ask('form', { query })).page).querySelector('#form-reservation');
    if (!form) throw new Error('no form');
    return form;
  }
  const fieldsOf = (form) => [...new FormData(form)].filter(([, value]) => typeof value === 'string');
  // What BookMe says. Without a clear yes or no it is not known whether it was done.
  function outcome({ page }, yes) {
    const doc = parsed(page);
    if (doc.querySelector(yes)) return { ok: true, text: '', approval: !!doc.querySelector('#approval-message') };
    const why = clean(doc.querySelector('.error:not(.fa)'));
    return why || doc.querySelector('#failed-message') ? { ok: false, text: why || clean(doc.querySelector('#failed-message')) } : null;
  }
  const UNSURE = 'BookMe לא ענה אם הבקשה התקבלה. הרשימה "ההזמנות שלי" מראה מה באמת הוזמן.';
  // `prepare` only reads. Nothing was sent if it fails.
  async function send(what, prepare, yes, done, no) {
    let fields;
    said = null;
    try { fields = await prepare(); } catch (e) { if (e.state === 'signin') { fail(e); said = null; } else said = { ok: false, text: 'לא הצלחתי להכין את הבקשה מול BookMe, ולא נשלח כלום. אפשר לנסות שוב.' }; return false; }
    let answer = null;
    try { answer = outcome(await ask(what, { fields }), yes); } catch { /* not known */ }
    said = !answer ? { ok: false, text: UNSURE } : answer.ok ? { ok: true, text: answer.approval ? 'הבקשה נשלחה, וההזמנה מחכה לאישור.' : done } : { ok: false, text: no, more: answer.text };
    return !answer || answer.ok;
  }
  async function reserve(room) {
    const p = picked, { start, end } = p;
    if (p.sending) return;
    p.sending = true; redraw(room.id);
    const over = await send('save', async () => {
      const form = await formOf({ rid: room.id, sid: room.place, rd: start.slice(0, 10), sd: start, ed: end }), get = (name) => form.elements[name]?.value;
      // BookMe must have understood the same room and the same hours
      if (get('resourceId') !== room.id || `${get('beginDate')} ${get('beginPeriod')}` !== start || `${get('endDate')} ${get('endPeriod')}` !== end) throw new Error('another booking');
      form.elements.reservationTitle.value = p.title.trim() || 'לימוד';
      return fieldsOf(form);
    }, '#reservation-created, #created-message', 'החדר הוזמן.', 'BookMe לא אישר את ההזמנה:');
    p.sending = false;
    if (over && picked === p) picked = null;
    after(over);
  }
  async function cancel(b) {
    if (leaving.sending) return;
    leaving.sending = true; drawMine();
    const over = await send('delete', async () => {
      const form = await formOf({ rn: b.id });
      if (form.elements.referenceNumber?.value !== b.id) throw new Error('another booking');
      if (form.ownerDocument.querySelector('.btnUpdateThisInstance')) form.elements.seriesUpdateScope.value = 'this'; // one of a series: only this one
      return fieldsOf(form);
    }, '#deleted-message', 'ההזמנה בוטלה.', 'BookMe לא ביטל את ההזמנה:');
    leaving = null; after(over);
  }
  async function arrive(b, el) {
    el.disabled = true;
    after(await send('checkin', async () => [['referenceNumber', b.id], ['CSRF_TOKEN', info.token]], '#checked-in-message', 'נרשם שהגעת לחדר.', 'BookMe לא רשם את ההגעה:'));
  }
  function after(over) {
    show();
    box?.said.scrollIntoView({ block: 'nearest' });
    if (over && !state) load(); // the bookings and the free hours changed
  }

  // ---- choosing hours ----
  const today = () => data?.days.find((x) => x.date === day);
  const rooms = () => (mode === 'find' ? found?.rooms : today()?.rooms) || [];
  const roomOf = (id) => rooms().find((r) => r.id === id);
  function ends(r) {
    const { min = 0, max = 0 } = details.get(picked.room) || {}, after = r.ends.filter((x) => x > picked.start), fits = after.filter((x) => minutes(picked.start, x) >= min && (!max || minutes(picked.start, x) <= max));
    return fits.length ? fits : after.slice(0, 1);
  }
  const usual = (r) => { const wish = mode === 'find' ? Number(want.long) : 120; return ends(r).filter((x) => minutes(picked.start, x) <= wish).at(-1) || ends(r)[0]; };
  function pick(room, r) {
    const same = picked?.room === room.id && picked.range === r.start, was = picked?.room;
    if (picked?.sending) return;
    picked = same ? null : { room: room.id, range: r.start, start: r.start, end: '', title: picked?.title ?? 'לימוד' };
    if (picked) { picked.end = usual(r); rules(room.id); }
    for (const id of new Set([was, room.id])) redraw(id);
    const card = box.list.querySelector(`[data-room="${room.id}"]`);
    (card.querySelector('select') || card.querySelector(`[data-range="${r.start}"]`))?.focus({ preventScroll: true });
  }
  function form(room, r) {
    const times = (name, list, value, change) => {
      const el = h('select', { 'aria-label': name, 'data-part': name, disabled: !!picked.sending, onchange: () => { change(el.value); redraw(room.id, true); } }, ...list.map((x) => h('option', { value: x }, time(x))));
      el.value = value;
      return el;
    };
    const title = h('input', { type: 'text', maxLength: 80, value: picked.title, 'data-part': 'title', disabled: !!picked.sending, oninput: () => { picked.title = title.value; } });
    const about = details.get(room.id);
    return h('div', { className: 'booking' },
      field('משעה', times('משעה', r.starts, picked.start, (x) => { picked.start = x; if (!ends(r).includes(picked.end)) picked.end = usual(r); })),
      field('עד שעה', times('עד שעה', ends(r), picked.end, (x) => { picked.end = x; })),
      field('כותרת ההזמנה', title),
      h('div', { className: 'approve' }, h('span', {}, h('b', { dir: 'auto' }, room.name), h('small', {}, long(at(picked.start)), ' ', hours(picked.start, picked.end))),
        h('button', { className: 'pill primary', 'data-part': 'send', disabled: !!picked.sending, onclick: () => reserve(room) }, picked.sending ? 'שולח ל-BookMe...' : 'אישור והזמנה')),
      about?.lines ? h('div', { className: 'soft roomrules' }, ...about.about.map(([name, text]) => h('p', { dir: 'auto' }, h('b', {}, `${name}: `), text)), h('p', { dir: 'auto' }, about.lines.join(' · '))) : '');
  }

  // ---- the screen ----
  function card(room) {
    const on = picked?.room === room.id ? room.ranges.find((r) => r.start === picked.range) : null;
    return h('li', { 'data-room': room.id, className: room.slots ? '' : 'plain' },
      h('div', { className: 'name' }, h('span', { dir: 'auto' }, room.name)),
      room.slots ? h('div', { className: 'taken' },
        h('div', { className: 'slotline', 'aria-hidden': 'true' }, ...room.slots.map((s) => h('i', { className: s.free ? 'free' : s.past ? 'past' : '', style: `flex-grow:${s.long}` }))),
        h('div', { className: 'edges', 'aria-hidden': 'true' }, h('span', {}, time(room.slots[0].start)), h('span', {}, time(room.slots.at(-1).end)))) : '',
      h('div', { className: 'ranges' }, ...(room.ranges.length ? room.ranges.map((r) => h('button', { className: r === on ? 'pill primary' : 'pill soft-fill', 'data-range': r.start, 'aria-expanded': String(r === on), 'aria-label': `${room.name}, פנוי ${time(r.start)}-${time(r.end)}`, onclick: () => pick(room, r) }, hours(r.start, r.end)))
        : [h('span', { className: 'points' }, 'אין שעות פנויות')])),
      on ? form(room, on) : '');
  }
  function redraw(id, hold) {
    const old = box?.list.querySelector(`[data-room="${id}"]`), room = roomOf(id);
    if (!old || !room) return;
    const part = hold && old.contains(old.getRootNode().activeElement) && old.getRootNode().activeElement.dataset, next = card(room);
    const field = part?.part === 'title' && old.querySelector('input'), caret = field && [field.selectionStart, field.selectionEnd];
    old.replaceWith(next);
    const to = part?.part ? next.querySelector(`[data-part="${part.part}"]`) : part?.range && next.querySelector(`[data-range="${part.range}"]`);
    to?.focus({ preventScroll: true });
    if (caret) to?.setSelectionRange(...caret);
  }
  function chips(name, list, chosen, choose) {
    const all = h('div', { className: 'chips', role: 'group', 'aria-label': name }, ...list.map(([value, ...inside]) => h('button', { className: 'chip', 'aria-pressed': String(value === chosen), 'data-value': value, onclick: () => choose(value) }, ...inside)));
    return all;
  }
  const dayChip = (d, full) => { const locale = SuperSapWords.locale(); return [iso(d), h('b', {}, d.toLocaleDateString(locale, { weekday: 'long' })), h('span', {}, d.toLocaleDateString(locale, { day: 'numeric', month: 'numeric' })), full ? h('span', {}, 'מלא') : '']; };
  // Draws a part again, and the focus stays where it was in it.
  function put(part, ...kids) {
    const el = part.getRootNode().activeElement, value = part.contains(el) && el.dataset.value;
    part.replaceChildren(...kids);
    if (value) part.querySelector(`[data-value="${value}"]`)?.focus({ preventScroll: true });
  }
  function drawMine() {
    if (!box) return;
    if (!info) { box.mine.replaceChildren(); return; }
    const row = (b) => {
      const asked = leaving?.id === b.id;
      return h('li', { 'data-booking': b.id }, h('div', { className: 'name' }, h('span', { dir: 'auto' }, short(b.room)), h('small', {}, ...(b.start && b.end ? [long(at(b.start)), ' ', hours(b.start, b.end)] : [b.raw]))),
        h('div', { className: 'ranges' }, ...(asked ? [h('span', { className: 'points' }, 'לבטל את ההזמנה?'),
          button(leaving.sending ? 'מבטל...' : 'כן, לבטל', () => cancel(b), 'pill primary', { disabled: !!leaving.sending }), button('להשאיר', () => { leaving = null; drawMine(); }, 'pill soft-fill', { disabled: !!leaving.sending })]
          : [b.checkin ? h('button', { className: 'pill primary', onclick: (e) => arrive(b, e.currentTarget) }, 'הגעתי לחדר') : '',
            h('button', { className: 'pill soft-fill', 'aria-label': `ביטול ההזמנה של ${short(b.room)}`, onclick: () => { leaving = { id: b.id }; drawMine(); box.mine.querySelector(`[data-booking="${CSS.escape(b.id)}"] button`).focus({ preventScroll: true }); } }, 'ביטול ההזמנה')])));
    };
    box.mine.replaceChildren(h('h3', {}, 'ההזמנות שלי'), mine.length ? h('ul', { className: 'asks bookings' }, ...mine.map(row)) : soft('אין לך הזמנות קרובות.'));
  }
  function select(name, list, value, change) {
    const el = h('select', { 'aria-label': name, onchange: () => change(el.value) }, ...list.map(([x, text]) => h('option', { value: x }, text)));
    el.value = value;
    return field(name, el);
  }
  // The fields are made once for each way of looking, because drawing a list again closes it if it is open.
  function filters() {
    if (box.where === mode) return;
    box.where = mode;
    const change = (name) => (value) => { want[name] = value; search(300); };
    const clock = Array.from({ length: 31 }, (_, i) => { const t = `${pad(7 + Math.floor(i / 2))}:${i % 2 ? '30' : '00'}`; return [t, t]; });
    box.form.className = mode === 'find' ? 'form thirds' : 'form';
    box.form.replaceChildren(...(mode === 'find' ? [select('באיזו שעה', [['', 'כל שעה'], ...clock], want.hour, change('hour')), select('לכמה זמן', LONG, want.long, change('long')),
      select('כמה אנשים', [['', 'לא משנה'], ...SIZES.map(([id, n]) => [id, n])], want.size, change('size'))]
      : [select('איפה', info.places.map((p) => [p.id, p.name]), place(), (value) => { prefs().bookPlace = value; store({ bookPlace: value }); day = ''; schedule(300); })]));
  }
  function drawFind() {
    const first = new Date(), list = Array.from({ length: 7 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + i));
    put(box.days, h('div', { className: 'when' }, chips('יום', list.map((d) => dayChip(d)), want.day, (value) => { want.day = value; search(); })));
    if (!found) { box.list.replaceChildren(); return; }
    const groups = info.places.map((p) => [p, found.rooms.filter((r) => r.place === p.id)]).filter(([, all]) => all.length);
    box.list.replaceChildren(...(groups.length ? groups.map(([p, all]) => h('section', { className: 'where' }, h('h3', { dir: 'auto' }, p.name), h('ul', { className: 'asks rooms' }, ...all.map(card))))
      : [h('p', { className: 'empty' }, 'לא נמצא חדר פנוי. אפשר לנסות שעה אחרת, זמן קצר יותר או יום אחר.')]));
  }
  function drawBoard() {
    if (!data) { box.days.replaceChildren(); box.list.replaceChildren(info.places.length ? '' : h('p', { className: 'empty' }, 'אין כרגע חדרים שאפשר להזמין מהחשבון שלך.')); return; }
    if (!today()) day = (data.days.find((x) => x.rooms.some((r) => r.ranges.length)) || data.days[0]).date;
    const last = data.days.at(-1).at, week = (next) => { from = next; day = ''; schedule(); };
    put(box.days, h('div', { className: 'when' }, chips('יום', data.days.map((x) => dayChip(x.at, !x.rooms.some((r) => r.ranges.length))), day, (value) => { day = value; picked = null; show(); }),
      from ? button('חזרה להיום', () => week('')) : '', button('הימים הבאים', () => week(iso(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1))))),
      h('p', { className: 'legend' }, ...[['free', 'פנוי'], ['', 'תפוס'], ['past', 'שעות שעברו']].map(([kind, name]) => h('span', {}, h('i', { className: kind }), name))));
    const all = today().rooms;
    box.list.replaceChildren(all.length ? h('ul', { className: 'asks rooms' }, ...all.map(card)) : h('p', { className: 'empty' }, 'אין כאן חדרים להזמנה ביום הזה.'));
  }
  function show() {
    if (!box) return;
    box.fresh.setAttribute('aria-busy', String(busy)); box.list.setAttribute('aria-busy', String(busy));
    const again = button('ניסיון נוסף', () => (info ? refresh() : load()), 'pill');
    const windowed = (title, text, action) => h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('small', {}, text)), action);
    box.said.replaceChildren(...(state === 'away' ? [windowed('BookMe זמין רק מהרשת של הטכניון', 'מתחברים ל-Wi-Fi בקמפוס או ל-VPN של הטכניון, וחוזרים לכאן. המסך ימשיך לבד ברגע שיש חיבור.',
      h('a', { className: 'pill primary', href: 'https://library.technion.ac.il/off-campus-access/', target: '_blank', rel: 'noopener noreferrer' }, 'איך מתחברים ל-VPN'))]
      : state === 'signin' ? [windowed('מתחברים פעם אחת ל-BookMe', 'ייפתח חלון קטן של BookMe עם ההתחברות של הטכניון, והוא ייסגר לבד. אחר כך מחפשים, מזמינים ומבטלים כאן.', button('התחברות ל-BookMe', signin, 'pill primary'))]
        : state === 'failed' && !busy ? [h('p', { className: 'notice' }, 'לא הצלחתי לקרוא את החדרים מ-BookMe. ', again)]
          : busy && !(info && (mode === 'find' ? found : data)) ? [soft('מביא את החדרים מ-BookMe...')] : []),
    ...(said ? [h('p', { className: said.ok ? 'notice done' : 'notice' }, h('span', {}, said.text), said.more ? h('span', { dir: 'auto' }, ` ${said.more}`) : '')] : []));
    drawMine();
    box.modes.replaceChildren(); box.form.hidden = !info;
    if (!info) { box.days.replaceChildren(); box.list.replaceChildren(); return; }
    box.modes.replaceChildren(chips('איך לחפש', [['board', h('b', {}, 'לוח לפי מקום')], ['find', h('b', {}, 'חיפוש זמן פנוי')]], mode, (value) => {
      if (mode === value) return;
      mode = value; picked = null; refresh(); box.modes.querySelector(`[data-value="${value}"]`)?.focus({ preventScroll: true });
    }));
    filters();
    if (mode === 'find') drawFind(); else drawBoard();
  }
  function screen() {
    const fresh = button('רענון', () => { said = null; load(); });
    head('מרחבי לימוד', false, fresh, h('a', { className: 'pill soft-fill', href: `${BOOK}dashboard.php`, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחת BookMe'));
    box = { fresh, said: h('div', { role: 'status', className: 'said' }), mine: h('section', { className: 'where' }), modes: h('div', { className: 'when' }), form: h('div', { className: 'form' }), days: h('div'), list: h('div'), where: '' };
    show();
    return [box.said, box.mine, box.modes, box.form, box.days, box.list];
  }
  return { screen, enter };
};
