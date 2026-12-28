// Free classrooms: the rooms without a lesson and without an exam at the hour that is chosen, by the timetable of the
// whole Technion in SAP. It only reads. What is not written in SAP, such as an event or a locked door, is not known here.
globalThis.CrackPieRooms = ({ h, head, sems, yearly, tools }) => {
  const { button, soft, field } = tools, api = CrackPieApi, calendar = CrackPieCalendar;
  const OPEN = '08:00', CLOSE = '22:00', LAST = '21:30';
  const LONG = [['60', 'שעה'], ['120', 'שעתיים'], ['180', '3 שעות'], ['240', '4 שעות']], SEATS = [['0', 'לא משנה'], ['30', '30 ומעלה'], ['60', '60 ומעלה'], ['100', '100 ומעלה']];
  const want = { day: '', from: '', long: '60', building: '', seats: '0' };
  const known = new Map(), exams = new Map(); // semester: its rooms and lessons. semester and room: its exams, or null when they were not read
  let failed = false, busy = false, turn = 0, box = null;

  const pad = (n) => String(n).padStart(2, '0'), clock = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`, minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const today = () => calendar.local(new Date()), days = () => Array.from({ length: 7 }, (_, i) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); });
  // It opens on this half hour. Late in the evening and on a day when the Technion is closed, on the next day that is open.
  function begin() {
    const now = new Date(), at = clock(Math.floor((now.getHours() * 60 + now.getMinutes()) / 30) * 30);
    const open = days().map((d) => calendar.local(d)).find((d) => !yearly.kindOf(d).closed && (d !== today() || at <= LAST)) || today();
    want.day = open; want.from = open === today() && at >= OPEN ? at : open === today() ? OPEN : '08:30';
  }
  // The exams of one semester go on into the lessons of the next, so a day can belong to both.
  function semesters() {
    const { list, current } = sems(), at = new Date(`${want.day}T12:00:00Z`), on = list.filter((s) => s.begin <= at && at < new Date(s.end.getTime() + 864e5));
    return on.length ? on : list.filter((s) => s.id === current);
  }
  // What was read about the day, in all of its semesters, or nothing when one of them is still missing.
  let merged = null;
  function reading() {
    const all = semesters().map((s) => known.get(s.id));
    if (!all.length || all.some((x) => !x)) return null;
    if (merged?.all.length !== all.length || merged.all.some((x, i) => x !== all[i])) merged = { all, whole: all.every((x) => x.whole), lessons: all.flatMap((x) => x.lessons), rooms: [...new Map(all.flatMap((x) => x.rooms).map((r) => [r.code, r])).values()] };
    return merged;
  }
  // The exams in a room, or null when some were not read.
  function tests(room) { const all = semesters().map((s) => exams.get(`${s.id} ${room.id}`)); return all.every(Boolean) ? all.flat() : null; }

  // When a room is taken on a day. A lesson without hours takes all of it.
  function taken(data, room, day) {
    const kind = yearly.kindOf(day);
    return data.lessons.filter((l) => l.rooms.includes(room.code) && (!l.from || l.from <= day) && (!l.to || day <= l.to)
      && (kind.lessons || (l.from && !yearly.kindOf(l.from).lessons))) // one that began on a day without lessons keeps its own dates
      .flatMap((l) => (l.times.length ? l.times.filter((t) => t.day === kind.weekday) : [{ from: '00:00', to: '24:00' }]));
  }
  // SAP writes a lesson that is held at another time in words. When it can be on this day, that is said beside the room.
  function moved(data, room, day) {
    const [y, m, d] = day.split('-').map(Number), date = new RegExp(`(^|\\D)(0?${d}[./]0?${m}([./](20)?(${y % 100}))?|${day})(\\D|$)`);
    return data.lessons.some((l) => l.except && l.rooms.includes(room.code) && (!l.from || l.from <= day) && (!l.to || day <= l.to) && (date.test(l.except) || !/\d[./-]\d+[./-]\d|(^|\s)\d\d?[./]\d\d?(\D|$)/.test(l.except)));
  }
  // Until when a room is free from the chosen hour on, or '' when it is not free for long enough.
  function until(list) {
    const from = want.from, end = clock(minutes(from) + Number(want.long));
    if (list.some((t) => t.from < end && from < t.to)) return '';
    return list.map((t) => t.from).filter((t) => t >= end).sort()[0] || CLOSE;
  }

  async function load() {
    const my = ++turn, now = semesters();
    failed = false; busy = true; draw();
    try {
      await Promise.all(now.map(async (s) => { if (!known.has(s.id)) known.set(s.id, await api.classrooms(s)); }));
      if (my !== turn) return;
      // The exams are asked for only in the rooms that have no lesson then.
      const queue = free(reading()).flatMap(({ room }) => now.filter((s) => exams.get(`${s.id} ${room.id}`) === undefined).map((s) => ({ s, room })));
      await Promise.all(Array.from({ length: 6 }, async () => {
        for (let x = queue.shift(); x && my === turn; x = queue.shift()) exams.set(`${x.s.id} ${x.room.id}`, await api.roomExams(x.s, x.room.id).catch(() => null));
      }));
    } catch { if (my === turn) failed = true; }
    if (my !== turn) return;
    busy = false; draw();
  }
  const free = (data) => (yearly.kindOf(want.day).closed ? [] : data.rooms.filter((r) => (!want.building || r.building === want.building) && r.seats >= Number(want.seats)).map((room) => ({ room, list: taken(data, room, want.day) })).filter((x) => until(x.list)));

  function draw() {
    if (!box) return;
    const data = reading(), closed = yearly.kindOf(want.day).closed;
    box.list.setAttribute('aria-busy', String(busy));
    places(data);
    if (failed) { box.list.replaceChildren(h('p', { className: 'notice' }, 'לא הצלחתי לקבל את השיבוצים מ-SAP. ', button('ניסיון נוסף', load, 'pill'))); return; }
    if (closed) { box.list.replaceChildren(h('p', { className: 'empty' }, 'אין פעילות בטכניון ביום הזה.')); return; }
    if (busy || !data) { box.list.replaceChildren(soft(data ? 'בודק גם את המבחנים...' : 'מביא את השיעורים בכל הכיתות מ-SAP...')); return; }
    let unsure = data.whole ? 0 : 1;
    const found = free(data).map((x) => {
      const mine = tests(x.room);
      if (!mine) { unsure++; return null; }
      return { ...x.room, moved: moved(data, x.room, want.day), until: until([...x.list, ...mine.filter((e) => e.day === want.day).map((e) => e.time || { from: '00:00', to: '24:00' })]) };
    }).filter((r) => r?.until);
    const groups = [...new Set(found.map((r) => r.building))].map((b) => [b, found.filter((r) => r.building === b)]);
    const row = (r) => h('li', { className: 'plain' }, h('div', { className: 'name' }, h('span', {}, `חדר ${r.room}`), h('small', {}, ...[r.hall ? 'אודיטוריום' : '', r.seats ? `${r.seats} מקומות` : '', r.moved ? 'ייתכן בה שיעור שהוזז' : ''].filter(Boolean).flatMap((x, i) => (i ? [', ', h('span', {}, x)] : [h('span', {}, x)])))),
      h('div', { className: 'ranges' }, h('span', { className: 'tag free' }, r.until === CLOSE ? 'אין אחר כך שיעור או מבחן' : `פנויה עד ${r.until}`)));
    const name = (a, b) => a.localeCompare(b, 'he', { numeric: true });
    box.list.replaceChildren(...(unsure ? [h('p', { className: 'notice' }, 'חלק מהכיתות לא נבדקו עד הסוף, ולכן הן לא מופיעות כאן או שהן עלולות להיות תפוסות. ', button('ניסיון נוסף', again, 'pill'))] : []),
      ...(found.length ? groups.sort((a, b) => name(a[0], b[0])).map(([b, all]) => h('section', { className: 'where' }, h('h3', { dir: 'auto' }, b), h('ul', { className: 'asks rooms' }, ...all.sort((x, y) => name(x.room, y.room)).map(row))))
        : [h('p', { className: 'empty' }, 'לא נמצאה כיתה פנויה. אפשר לנסות שעה אחרת, זמן קצר יותר או בניין אחר.')]));
  }
  // Reads again what was not read, and what may have changed since.
  function again() { api.internal.forget('EObjectSet', 'GObjectSet', 'RessourceExamSet'); known.clear(); exams.clear(); load(); }
  function select(name, list, value, change) {
    const el = h('select', { 'aria-label': name, onchange: () => { change(el.value); load(); } }, ...list.map(([x, text]) => h('option', { value: x }, text)));
    el.value = value;
    return field(name, el);
  }
  // The buildings are known only after the first reading, and the list is made once, so that it does not close while open.
  function places(data) {
    if (!data || box.known === data) return;
    box.known = data;
    const all = [...new Set(data.rooms.map((r) => r.building))].sort((a, b) => a.localeCompare(b, 'he', { numeric: true }));
    if (!all.includes(want.building)) want.building = '';
    box.where.replaceChildren(select('באיזה בניין', [['', 'כל הבניינים'], ...all.map((b) => [b, b])], want.building, (v) => { want.building = v; }));
  }
  function screen() {
    head('כיתות פנויות', false, button('רענון', again));
    if (!sems()) return [soft('מביא את הסמסטרים מ-SAP...')];
    if (!want.day || want.day < today()) begin();
    const locale = CrackPieWords.locale(), hours = Array.from({ length: 28 }, (_, i) => clock(minutes(OPEN) + i * 30));
    const chips = h('div', { className: 'chips', role: 'group', 'aria-label': 'יום' }, ...days().map((d) => { const day = calendar.local(d); return h('button', { className: 'chip', 'aria-pressed': String(day === want.day), onclick: (e) => {
      want.day = day; for (const b of chips.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); load(); } }, h('b', {}, d.toLocaleDateString(locale, { weekday: 'long' })), h('span', {}, d.toLocaleDateString(locale, { day: 'numeric', month: 'numeric' }))); }));
    box = { list: h('div', { role: 'status' }), where: h('div'), known: null };
    const form = h('div', { className: 'form' }, select('משעה', hours.map((t) => [t, t]), want.from, (v) => { want.from = v; }), select('לכמה זמן', LONG, want.long, (v) => { want.long = v; }),
      box.where, select('כמה מקומות', SEATS, want.seats, (v) => { want.seats = v; }));
    draw();
    return [soft('כיתות שאין בהן שיעור או מבחן לפי SAP. הזמנה ב-BookMe, אירוע חד-פעמי או דלת נעולה לא רשומים שם, ואם מישהו צריך את הכיתה מפנים אותה.'), h('div', { className: 'when' }, chips), form, box.list];
  }
  const enter = () => { if (sems() && !busy) load(); };
  return { screen, enter };
};
