// What a small screen adds: a bar at the bottom, "today", a timetable by day, and the copy
// that is kept on the phone. The same screens serve the extension and the web version.
globalThis.CrackPieMobile = ({ h, ltr, icon, num, head, go, glide, render, api, state, info, periodCard, rooms }) => {
  const small = matchMedia('(max-width:700px),(pointer:coarse)'); // the second: a tablet, and a phone held sideways. As in overlay.css
  const roomy = matchMedia('(min-width:701px) and (min-height:501px)'); // a tablet has room for the whole week
  // The bar holds the student's own choice of screens (custom.js). It scrolls sideways, and the settings are always last.
  const SHORT_NAMES = { home: 'קורסים', pinned: 'נעוצים', bookme: 'מרחבי לימוד', rooms: 'כיתות', requests: 'בקשות', catalog: 'קטלוג', timetable: 'מערכת', exams: 'מבחנים', degree: 'נק"ז', marks: 'ציונים', payments: 'תשלומים', print: 'הדפסות', year: 'לוח שנה', places: 'ניווט' };
  const PARENT = { newRequest: 'requests', guest: 'guests', customize: 'more' };
  const MORE = { name: 'עוד', id: 'more', view: 'more', icon: 'M5 12h.01M12 12h.01M19 12h.01' };
  const SETTINGS = { name: 'הגדרות', id: 'more', view: 'more', icon: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4' };
  function tabs(list, view, app, open) {
    const at = PARENT[view] || view, here = (e) => (e.link ? view === 'app' && app === e.id : at === e.view);
    return [...list, SETTINGS].map((e) => {
      const props = { className: 'tab', 'aria-current': here(e) ? 'page' : 'false', onclick: () => open(e) };
      return h('button', props, icon(e.icon), h('span', {}, SHORT_NAMES[e.id] || e.name));
    });
  }

  // ---- the timetable by day ----
  const SHORT = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
  let day = null, all = null; // all: whether the whole week was chosen
  const weekday = () => new Date().getDay(); // 0 is Sunday, as in api.DAYS
  const chosen = () => day ?? (weekday() < 5 ? weekday() : 0);
  const week = () => all ?? roomy.matches;
  const reset = () => { day = null; all = null; };
  // The days that have something in them are marked. null: the whole week is shown.
  const only = () => (small.matches && !week() ? chosen() : null);
  function dayBar(busy) {
    if (!small.matches) return '';
    const button = (text, label, on, press, dot) => h('button', { className: 'dayname', 'aria-pressed': String(on), 'aria-label': label, onclick: () => { const at = () => (week() ? 6 : chosen()), was = at(); press(); render(); glide(Math.sign(at() - was)); } }, text, dot ? h('i', { className: 'dot' }) : '');
    return h('div', { className: 'days', role: 'group', 'aria-label': 'בחירת יום' },
      ...SHORT.slice(0, busy.has(5) ? 6 : 5).map((s, d) => button(s, `יום ${api.DAYS[d]}${busy.has(d) ? '' : ', אין שיעורים'}`, !week() && chosen() === d, () => { all = false; day = d; }, busy.has(d))),
      button('שבוע', 'כל השבוע', week(), () => { all = true; }));
  }

  // ---- today ----
  const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const lesson = (m) => info(m.course.name, [
    ['מתי', `יום ${api.DAYS[m.day]}, `, ltr(`${m.from}-${m.to}`)], ['סוג', m.type], ['איפה', rooms(m.room)], ['סגל', m.staff.join(', ')], ['קבוצה', m.course.group],
  ].filter(([, text]) => text));

  // The lesson that is on now, or the next one within a week and before the semester ends. SAP's semester goes on until
  // the last exam, so the academic calendar tells on which days there are no lessons, and which follow the timetable of another day.
  function nextLesson(s) {
    const now = new Date(), clock = now.getHours() * 60 + now.getMinutes();
    const all = state.plans(s.id).filter((c) => c.fromSap).flatMap(state.meetings).sort((a, b) => a.from.localeCompare(b.from));
    for (let i = 0; i <= 7; i++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (date.getTime() + 864e5 <= s.begin || date.getTime() > s.end.getTime() + 864e5 ) continue;
      const like = state.weekday(date), m = all.find((x) => x.day === like && (i || minutes(x.to) > clock));
      if (!m) continue;
      const left = minutes(m.from) - clock;
      return { ...m, when: i === 0 ? (left <= 0 ? 'עכשיו' : left < 90 ? `בעוד ${left} דקות` : 'היום') : i === 1 ? 'מחר' : `יום ${api.DAYS[date.getDay()]}` };
    }
    return null;
  }
  const PARTS = { standing: 'התראה על המצב האקדמי', window: 'חלון הרישום', actions: 'הקיצורים', lesson: 'השיעור הבא', exam: 'המבחן הבא' };
  const count = (n, one, many) => (n ? (n === 1 ? one : `${n} ${many}`) : '');

  // The usual shortcuts say more than their name in the menu.
  const TILES = { register: ['רישום לקורסים', () => count(state.waitingCourses(), 'קורס אחד ממתין', 'קורסים ממתינים') || 'הרשמה והחלפת קבוצה'], guests: ['הזמנת אורח', () => 'אישור כניסה לרכב'],
    requests: ['בקשות ואישורים', () => 'אישורים, תדפיסים וטפסים'], catalog: ['חיפוש קורס', () => 'קבוצות, מקומות וממוצעים'] };
  function today(order, quick) {
    head('בית', false);
    const s = state.current();
    if (!s) return [state.waiting()];
    const tile = (e) => { const [name, about] = TILES[e.id] || [e.name, () => e.about || '']; return h('button', { className: 'action', 'aria-label': name, onclick: () => state.open(e) }, icon(e.icon), h('b', {}, name), h('small', {}, about())); };
    const parts = {
      standing: () => state.standing(),
      window: () => periodCard(),
      actions: () => h('div', {}, h('div', { className: 'doing' }, ...quick.map(tile)), h('button', { className: 'pill edit', onclick: state.edit }, 'עריכת הקיצורים')),
      lesson: () => {
        const m = nextLesson(s);
        return h('div', {}, h('h3', { className: 'section' }, 'השיעור הבא'), m ? h('button', { className: 'nextexam mine', style: state.hue(m.course.id), onclick: () => lesson(m) },
          h('span', { className: 'hours' }, h('b', {}, ltr(m.from)), h('small', {}, ltr(m.to))),
          h('span', { className: 'what' }, h('span', { className: 'name' }, m.course.name), h('span', {}, `${m.when}, ${m.type}`), h('span', {}, rooms(m.room))))
          : h('p', { className: 'soft' }, state.syncing() ? 'מביא את השיעורים שלך מ-SAP...' : 'אין שיעורים בשבוע הקרוב.'));
      },
      exam: () => {
        const x = state.tests()?.find((t) => t.end > Date.now());
        const days = x && Math.round((x.day - new Date().setHours(0, 0, 0, 0)) / 864e5);
        return h('div', {}, h('h3', { className: 'section' }, 'המבחן הבא'), x ? h('button', { className: 'nextexam mine', style: state.hue(x.course), onclick: () => go('exams') },
          h('span', { className: 'big' }, days ? String(days) : 'היום', days ? h('small', {}, days === 1 ? 'יום' : 'ימים') : ''),
          h('span', { className: 'what' }, h('span', { className: 'name' }, x.name), h('span', {}, `${x.kind}, ${x.day.toLocaleDateString(CrackPieWords.locale(), { day: 'numeric', month: 'long' })}`, x.time ? ', ' : '', x.time ? ltr(x.time.from) : ''),
            h('span', {}, x.rooms.map((r) => rooms(r.name)).join(', ') || 'החדר עוד לא פורסם')))
          : h('p', { className: 'soft' }, state.tests() ? 'אין מבחנים קרובים.' : state.testsError() ? 'המבחנים לא נטענו מ-SAP.' : 'מביא את המבחנים...'));
      },
    };
    return [state.failed(), ...order.map((id) => parts[id]())];
  }

  // ---- the end of the bar ----
  function more(settings) {
    head('הגדרות', false);
    return [h('div', { className: 'menu' }, ...settings)];
  }

  // ---- the copy that is kept on the phone ----
  // Only what is needed to look at: no request ids, no documents and no guests.
  // From today on: the days without lessons, and those that follow the timetable of another day of the week.
  function special(s) {
    const off = [], as = [], from = new Date();
    for (let i = 0; i < 200; i++) {
      const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i), like = state.weekday(date);
      if (date.getTime() > s.end.getTime() + 864e5) break;
      if (date.getDay() === 6 || like === date.getDay()) continue;
      if (like < 0) off.push(CrackPieCalendar.local(date)); else as.push([CrackPieCalendar.local(date), like]);
    }
    return { off, as };
  }
  function snapshot(progress) {
    const s = state.shown(), show = (code) => rooms(code);
    return { v: 1, at: Date.now(), sem: s.name, begin: +s.begin, end: +s.end, ...special(s),
      courses: state.plans(s.id).map((c) => ({ id: c.id, name: c.name, points: c.points, group: c.group, sap: !!c.fromSap, status: c.status,
        hue: Number(/\d+/.exec(state.hue(c.id))[0]), times: state.meetings(c).map((m) => ({ day: m.day, from: m.from, to: m.to, type: m.type, room: show(m.room), staff: m.staff.join(', ') })) })),
      exams: (state.tests() || []).map((x) => ({ name: x.name, kind: x.kind, day: +x.day, end: +x.end, from: x.time?.from || '', to: x.time?.to || '', room: x.rooms.map((r) => show(r.name)).join(', ') })),
      credits: progress ? [progress.total, ...progress.rows].filter((r) => r.done || r.now || r.need).map((r) => ({ name: r.name, done: r.done, now: r.now, need: r.need })) : [] };
  }
  const pack = (data) => btoa(Array.from(new TextEncoder().encode(JSON.stringify(data)), (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  return { small, MORE, PARENT, tabs, PARTS, only, dayBar, reset, today, more, lesson, snapshot, pack };
};
