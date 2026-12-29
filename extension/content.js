(() => {
  if (window.top !== window) return;

  const STATE = 'crackpie:closed'; // sessionStorage: closed in this tab until the next sign-in
  const SVG = 'http://www.w3.org/2000/svg';
  // Every entry is a screen of CrackPie. The student may hide, move and add (custom.js).
  // staff: also for the staff of the Technion, who have no degree to complete. With a staffTile, only if SAP gives them that tile.
  const ENTRIES = [
    { name: 'בית', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', view: 'today', staff: true, about: 'הקיצורים שלך, השיעור הבא והמבחן הבא' },
    { name: 'הקורסים שלי', icon: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5', view: 'home', about: 'הקורסים, הסטטוס והנק"ז' },
    { name: 'רישום', icon: 'M4 12l5 5L20 6', view: 'register' },
    { name: 'הנעוצים שלי', icon: 'M9 3h6l-1 7 4 4H6l4-4zM12 14v7', view: 'pinned', about: 'קורסים ששמרת לקראת הרישום' },
    { name: 'קטלוג קורסים', icon: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', view: 'catalog', staff: true },
    { name: 'הבקשות שלי', icon: 'M4 13l3-9h10l3 9v7H4zM4 13h5l1 3h4l1-3h5', view: 'requests' },
    { name: 'הזמנת אורח', icon: 'M10 12a4 4 0 100-8 4 4 0 000 8zM2 21c0-9 16-9 16 0M20 7v6M17 10h6', view: 'guests', staff: true, staffTile: /#GuestsApprovals-display/ },
    { name: 'חדרי בחינה', icon: 'M6 21V4l9-1v18M3 21h18M15 6h4v15M12 12v1', view: 'exams', about: 'מתי ואיפה המבחנים שלך' },
    { name: 'צ\'יזפורק', icon: 'M2 16.5L15 10.5c4 0 7 2.5 7 6zM2 16.5v5h20v-5M7 19v.01M12.5 19.2v.01M17.5 18.8v.01M6.4 13.7L5 10.5Q4 8.3 6.6 7.1Q9.1 6 10.1 8.3L11.6 11.5M9 12.6L4.1 1.6', view: 'cheesefork', extension: true, about: 'בניית מערכת שעות' },
    // on a computer these are under "more" until the student adds them to the side bar
    { name: 'מרחבי לימוד', icon: 'M4 20V9l8-5 8 5v11M4 20h16M8 13h8M9 13v4M15 13v4', view: 'bookme', staff: true, extra: true, about: 'תיאום מקום ללמוד בפקולטות, באתר BookMe' },
    { name: 'כיתות פנויות', icon: 'M4 5h16v10H4zM8 20l2-5M16 20l-2-5M8 10l2.5 2.5L16 8', view: 'rooms', staff: true, extra: true, about: 'כיתות בלי שיעור או מבחן, לפי יום ושעה' },
    { name: 'פרויקטים', icon: 'M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3M7.5 14h9', view: 'projects', extra: true, about: 'פרויקטים שהמעבדות והפקולטות מציעות' },
    { name: 'הציונים שלי', icon: 'M6 3h9l4 4v14H6zM15 3v4h4M9 13l2 2 4-4M9 18h6', view: 'marks', extra: true, about: 'הציון בכל קורס, הממוצע והמצב האקדמי' },
    { name: 'לוח השנה', icon: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2M8 17h2', view: 'year', staff: true, extra: true, about: 'סמסטרים, בחינות, חגים וחופשות בטכניון' },
    { name: 'ניווט בטכניון', icon: 'M12 21s7-6.5 7-12a7 7 0 00-14 0c0 5.5 7 12 7 12zM12 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', view: 'places', staff: true, extra: true, about: 'בניינים, חניה ומקלטים, וגוגל מפות' },
    { name: 'מערכת השעות שלי', icon: 'M4 6h16v14H4zM4 11h16M9 3v5M15 3v5M9 11v9M15 11v9', view: 'timetable', extra: true, about: 'השיעורים לפי ימים ושעות' },
    { name: 'הנק"ז שלי', icon: 'M5 20v-7M12 20V4M19 20v-10', view: 'degree', extra: true, about: 'כמה הושלם וכמה נדרש, לפי סיווג' },
    { name: 'הדפסות', icon: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z', view: 'print', staff: true, extra: true, about: 'שליחה להדפסה, מחירים ומיקומי המדפסות' },
    { name: 'תו חניה', icon: 'M4 4h16v16H4zM10 17V7h3a3 3 0 010 6h-3', view: 'parking', staff: true, extra: true, about: 'הזמנת תו חניה לרכב שלך' },
    // the same, and on the phone too. One with a tile is offered only to whom SAP gives that tile (campus.js)
    { name: 'חיובים ותשלומים', icon: 'M3 6h18v12H3zM3 10h18M7 15h4', view: 'payments', extra: true, optional: true, about: 'שכר לימוד, זיכויים ומה נשאר לשלם' },
    { name: 'הפרטים שלי', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-9 16-9 16 0', view: 'personal', extra: true, optional: true, about: 'כתובות, טלפון ופרטים אישיים', tile: /#Student-manage/ },
    { name: 'בדיקת גמר תואר', icon: 'M5 4h14v16H5zM8 9l1.5 1.5L12 8M8 15l1.5 1.5L12 14M14.5 9.5h2M14.5 15.5h2', view: 'audit', extra: true, optional: true, about: 'מה SAP דורש כדי לסיים את התואר', tile: /#DegreeAudit-display/ },
    { name: 'גמר לימודים', icon: 'M12 14a5 5 0 100-10 5 5 0 000 10zM9 13l-2 8 5-3 5 3-2-8', view: 'graduation', extra: true, optional: true, about: 'מצב תהליך סיום הלימודים', tile: /#Graduation-display/ },
    { name: 'התזה שלי', icon: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM9 9h6M9 13h6', view: 'thesis', extra: true, optional: true, about: 'תוכנית התזה והסטטוס שלה', tile: /#Thesis-display/ },
    { name: 'גיליון השעות שלי', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 3', view: 'hours', staff: true, extra: true, optional: true, about: 'דיווח שעות, למי שעובד בטכניון', tile: /#TimeEntry-manageTimesheet/ },
    { name: 'אישור גיליונות שעות', icon: 'M9 4h6v3H9zM6 5h12v16H6zM9 14l2 2 4-4', view: 'approvals', staff: true, extra: true, optional: true, about: 'למי שמאשר שעות של עובדים', tile: /#TimeEntry-approveTimesheet/ },
    { name: 'החלפת מקצועות', icon: 'M4 8h15l-4-4M20 16H5l4 4', view: 'substitutions', extra: true, optional: true, about: 'בקשה להחליף מקצוע בתואר במקצוע אחר', tile: /#StudentModules-substitute/ },
    { name: 'הוספת קורסים לתואר', icon: 'M5 4h14v16H5zM12 9v6M9 12h6', view: 'additions', extra: true, optional: true, about: 'בקשה להוסיף קורסים לתואר', tile: /#StudentModules-add/ },
  ].filter((e) => !e.extension || !globalThis.CrackPieWeb); // a bookmark cannot read another site
  const api = CrackPieApi, words = CrackPieWords, sapWords = CrackPieTongue;
  const web = globalThis.CrackPieWeb; // set only when a bookmark opened CrackPie, without the extension

  let host, root, ui, data = {}, signature = '', handled = false, told = false, stale = false, signedOut = false;
  let prefs = { auto: true, booked: false, bookPlace: '3', theme: 'auto', plans: {}, kinds: {}, needs: {}, sorted: {}, averages: {}, layout: {}, links: [], cheese: {}, cheeseDone: {}, cheeseAuto: false, cheeseLink: '', catalogue: '', lang: 'he', nameLatin: '', cheeseWide: true, cheeseKnown: false, last: {}, owner: '', shelf: {}, count: true, counted: '', same: {}, english: {}, toured: false, role: '', found: '' };
  // What belongs to the student and not to the browser. On a computer of more than one student each has their own.
  const PERSONAL = ['plans', 'kinds', 'needs', 'sorted', 'cheese', 'cheeseDone', 'cheeseAuto', 'cheeseLink', 'cheeseKnown', 'catalogue', 'nameLatin', 'same', 'role'];
  const EMPTY = JSON.stringify(Object.fromEntries(PERSONAL.map((k) => [k, prefs[k]])));
  // A student, or the staff: what SAP says (api.role), unless it was chosen by hand in "התאמה אישית". Found last time counts
  // until SAP answers again. Whoever chose both has the screens of the student, and those of the staff in the bars.
  const role = () => prefs.role || prefs.found || 'student', studies = () => role() !== 'staff', staff = () => ['staff', 'both'].includes(role());
  // For an advanced degree: chosen by hand, or by the programme in SAP. Many of them also work here, so both may be true.
  const graduate = () => studies() && (prefs.role === 'graduate' || (prefs.role !== 'student' && !!earned?.level));
  let pins = {}, periods = null, syncing = false, again = false, syncError = false; // read from SAP on every opening
  let view = 'today', notice = '', sems = null, semError = false, semId = '', turn = 0, faculty = '', only = '', order = '', picking = '', sending = false;
  let app = '', choosing = 0;
  let looked = Date.now(), earned = null, earnedError = false, taken = [], dropped = {}, tests = null, testsError = false, buildings = new Map(), before = 'home', pressed = false, waiting = false;

  const pie = CrackPiePie();
  const count = CrackPieCount({ prefs: () => prefs, store: (v) => store(v), site: !!web });
  // ---- small DOM helpers: outside text only ever goes in as textContent ----
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), guarded(v));
      else if (k === 'style') el.style.cssText = v; // unlike the attribute, not subject to the page's CSP
      else if (k in el && k !== 'role') el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.filter((k) => k != null && k !== ''));
    // Every sentence of waiting ends with three dots, so all of them get the same turning ring, or the pie, from here.
    if (el.classList.contains('soft') && kids.length === 1 && typeof kids[0] === 'string' && kids[0].endsWith('...')) {
      el.classList.add('waiting');
      if (tag === 'p') el.prepend(pie.wait(root && [...root.querySelectorAll('.pie')].find((x) => x.getClientRects().length && !x.closest('.early')))); // shown only where a whole screen waits
    }
    return el;
  };
  // A press must never end in silence: whatever goes wrong is shown.
  const guarded = (run) => (e) => {
    const failed = (err) => { console.error('CrackPie', err); trouble('הפעולה נכשלה בגלל תקלה ב-CrackPie. רענון הדף אמור לפתור אותה.'); };
    try { Promise.resolve(run(e)).catch(failed); } catch (err) { failed(err); }
    if (!alive()) trouble('התוסף עודכן, והדף הזה עדיין מריץ את הגרסה הקודמת. צריך לרענן אותו.');
  };
  // After the extension is updated, a page that was already open loses its link to it.
  const alive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  let saving = 0; // how much is on its way to the storage
  const store = (values, arrived) => { if (!arrived && ['sorted', 'needs', 'catalogue', 'plans'].some((k) => k in values)) cloud.touch(); try { const sent = chrome.storage.local.set(values); saving++; Promise.resolve(sent).catch(unsaved).then(() => { saving--; }); } catch { /* guarded() tells the user */ } };
  function unsaved(e) {
    console.error('CrackPie', e);
    if (alive()) trouble('השינוי האחרון לא נשמר, כי הדפדפן לא מאפשר לשמור עוד. הוא מופיע כאן רק עד רענון הדף.');
  }
  function trouble(text) {
    if (!ui?.alert || ui.alert.dataset.text === text) return;
    ui.alert.dataset.text = text;
    ui.alert.replaceChildren(h('span', {}, text, web ? ' אחרי הרענון מפעילים שוב את הסימנייה.' : ''), h('button', { className: 'pill', onclick: () => location.reload() }, 'רענון הדף'));
    ui.alert.hidden = false;
  }
  const icon = (d, box = '0 0 24 24') => {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', box);
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.append(path);
    return svg;
  };
  // ---- motion: only what the student set off moves. New data from SAP is drawn in place. ----
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  const move = (el, frames, more) => { if (!calm.matches) el.animate(frames, { duration: 340, easing: EASE, fill: 'backwards', ...more }); };
  const ROWS = '.course,.asks > li,.exams > li,.degree > li,.paper,.faculties > button';
  let entered = -1; // the drawing that followed a press
  // Rows come in one after the other, quickly, and only as many as fit a screen.
  const rise = (box) => [...box.children].flatMap((x) => { const rows = [...x.querySelectorAll(ROWS)]; return rows.length ? rows : [x]; }).slice(0, 14)
    .forEach((el, i) => move(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { delay: i * 22 }));
  function enter(slid) {
    entered = turn;
    if (slid) return;
    move(ui.title, [{ opacity: 0 }, { opacity: 1 }]);
    rise(ui.main);
  }
  // Moving to another screen: the card slides away and the next one comes after it. Forward, the cards move the way
  // a page is turned: from left to right in Hebrew and Arabic, and from right to left in the languages that are
  // written from the left. Backward is the other way. 1 is forward, -1 is backward.
  const onward = () => (words.dir() === 'rtl' ? 1 : -1);
  let leaving = null; // the card that is on its way out
  function slide(way, draw) {
    leaving?.remove(); leaving = null;
    const card = ui.main.parentElement;
    card.classList.remove('sliding');
    if (!way || calm.matches || document.hidden || !isOpen()) { draw(); return false; }
    const at = ui.panel.scrollTop, tall = Math.min(card.offsetHeight, innerHeight), row = ui.title.parentElement.cloneNode(true);
    const lists = row.querySelectorAll('select');
    ui.title.parentElement.querySelectorAll('select').forEach((x, i) => { lists[i].value = x.value; }); // a copy forgets what was chosen
    const old = h('div', { className: 'leaving' }, ui.onphone.hidden ? '' : ui.onphone.cloneNode(true), row, ui.find.hidden ? '' : ui.find.cloneNode(true), ...ui.main.childNodes);
    old.inert = true; old.setAttribute('aria-hidden', 'true');
    draw();
    old.style.top = `${ui.panel.scrollTop - at}px`; // where it was seen, although the next screen starts from its top
    card.classList.add('sliding'); card.append(old); leaving = old;
    const far = card.clientWidth * way * onward(), time = { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' };
    card.animate([{ minHeight: `${tall}px` }, { minHeight: `${Math.min(card.offsetHeight, tall)}px` }], time);
    for (const el of [ui.title.parentElement, ui.find, ui.main, ui.frames]) el.animate([{ transform: `translateX(${-far}px)` }, { transform: 'none' }], time);
    const out = old.animate([{ transform: 'none' }, { transform: `translateX(${far}px)` }], { ...time, fill: 'forwards' });
    out.onfinish = out.oncancel = () => { old.remove(); if (leaving === old) { leaving = null; card.classList.remove('sliding'); } };
    return true;
  }
  // Between the days of the timetable only the timetable itself moves: the row of days stays under the finger.
  const glide = (way) => { const el = ui.main.querySelector('.table'), far = -48 * way * onward(); if (el && way) move(el, [{ opacity: 0, transform: `translateX(${far}px)` }, { opacity: 1, transform: 'none' }], { duration: 260 }); };
  // Where a screen stands in the side bar, or in the bar of a small screen. A screen inside another comes right after it.
  let stood = null;
  function standing(name) {
    const small = mobile.small.matches, list = small ? custom.tabs() : [...custom.nav(), ...custom.rest()], parent = mobile.PARENT[name], at = parent || name;
    const i = small && at === 'more' ? list.length : list.findIndex((e) => (e.link ? at === 'app' && app === e.id : at === e.view));
    return i < 0 ? null : i + (parent ? 0.5 : 0);
  }
  // What arrives from SAP later joins the entrance of the screen it belongs to.
  const arrive = (box, mine) => { if (mine === entered && mine === turn) rise(box); };
  const widths = new Map(); // bars grow from where they were
  const grow = (el, key, width) => {
    const old = widths.get(key) || '0%';
    widths.set(key, width);
    if (old !== width) move(el, [{ width: old }, { width }], { duration: 700 });
    return el;
  };
  const ltr = (text) => h('bdi', { dir: 'ltr' }, text);
  const num = (n) => String(Math.round(n * 10) / 10);

  // Keeps the keyboard's place when a control is drawn again. On an iPhone, focus from code opens
  // a list, so there it is left alone.
  const touch = matchMedia('(pointer:coarse)');
  const hold = (el) => { if (el && !(touch.matches && el.localName === 'select')) el.focus({ preventScroll: true }); };

  const closed = () => sessionStorage.getItem(STATE) === '1';
  const sem = () => sems?.list.find((s) => s.id === semId);
  const plan = () => prefs.plans[semId] || [];
  // The current semester, those after it, and one before it whose exams are not over.
  const going = () => sems.list.filter((s) => s.id === sems.current || s.end.getTime() + 864e5 > Date.now());
  const hue = (id) => `--hue:${[212, 28, 150, 330, 268, 185, 48, 0][Math.max(0, plan().findIndex((c) => c.id === id)) % 8]}`;
  const savePlans = () => store({ plans: prefs.plans });

  // ---- acting on the original SAP page ----
  function clickOriginal(el) {
    el.setAttribute('data-crackpie-click', '');
    document.dispatchEvent(new CustomEvent('crackpie:click'));
  }
  // ---- plan: courses read from SAP or added here, per semester ----
  function put(course, extra, at = semId) {
    const all = prefs.plans[at] || [];
    const rest = all.filter((c) => c.id !== course.id);
    const old = all.find((c) => c.id === course.id);
    prefs.plans[at] = [...rest, { id: course.id, name: course.name, points: course.points, group: '', events: [], fromSap: false, status: '', ...old, ...extra }]
      .sort((a, b) => a.id.localeCompare(b.id));
    savePlans();
  }
  function drop(id) {
    prefs.plans[semId] = plan().filter((c) => c.id !== id);
    savePlans();
  }
  // A course that was removed can be put back as it was, with its group, for some seconds and on any screen.
  let undoing = 0;
  function removeFromPlan(id) {
    const at = semId, old = plan().find((c) => c.id === id), chosen = picking;
    if (!old) return;
    drop(id);
    render();
    const box = ui.undo, away = (ms) => { clearTimeout(undoing); undoing = setTimeout(forgetUndo, ms); };
    const back = h('button', { className: 'pill', onclick: () => {
      if (!(prefs.plans[at] || []).some((c) => c.id === id)) put(old, old, at);
      if (at === semId && view === 'timetable') picking = chosen;
      forgetUndo();
      render();
    } }, 'ביטול ההסרה');
    box.replaceChildren(h('span', {}, `${old.name} הוסר מהתכנון.`), back);
    box.hidden = false;
    box.onpointerenter = box.onfocusin = () => clearTimeout(undoing); // whoever is on it is not hurried
    box.onpointerleave = box.onfocusout = () => away(4000);
    move(box, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }]);
    away(10000);
  }
  function forgetUndo() {
    clearTimeout(undoing);
    ui.undo.hidden = true;
    ui.undo.replaceChildren();
  }
  const past = () => sem()?.end.getTime() + 864e5 < Date.now();
  // SAP writes rooms with the number of the building. Students know its name.
  const place = (text) => (text || '').replace(/\b\d+-\w+/g, (code) => { const p = buildings.get(code); return p ? `${p.building}, חדר ${p.room}` : code; });
  const meetings = (c) => c.events.flatMap((e) => e.times.map((t) => ({ ...t, type: e.type, room: e.room, staff: e.staff, course: c })));
  function clashes(id, events) {
    const mine = plan().filter((c) => c.id !== id).flatMap(meetings);
    return [...new Set(events.flatMap((e) => e.times).flatMap((t) => mine
      .filter((m) => m.day === t.day && m.from < t.to && t.from < m.to).map((m) => m.course.name)))];
  }

  // What to know before a request is sent: lessons and exams that fall together with those of the
  // other courses in the plan. It never blocks: some students choose an overlap. What could not
  // be compared is said as well, so that silence means there is no clash.
  const other = (c) => `${c.name}${c.fromSap ? '' : ' (בתכנון)'}`;
  const unsure = (text) => h('p', { className: 'soft' }, text);
  const inOrder = (notes) => { // clashes first, then what was not compared, each once
    const once = notes.filter((x, i) => notes.findIndex((y) => (y.textContent ?? y) === (x.textContent ?? x)) === i);
    return [...once.filter((x) => !(x instanceof Node)), ...once.filter((x) => x instanceof Node)];
  };
  function hourNotes(c, others) {
    const mine = meetings(c);
    if (!mine.length) return others.length && c.group ? [unsure(`השעות של ${c.name} לא ידועות, ולכן לא נבדקה חפיפה איתו.`)] : [];
    return others.flatMap((o) => {
      if (o.group && !meetings(o).length) return [unsure(`השעות של ${o.name} לא ידועות, ולכן לא נבדקה חפיפה איתו.`)];
      if (!o.group) return o.fromSap ? [unsure(`השעות של ${o.name} לא ידועות, ולכן לא נבדקה חפיפה איתו.`)] : [];
      const at = [...new Set(meetings(o).flatMap((m) => mine.filter((t) => m.day === t.day && m.from < t.to && t.from < m.to)
        .map((t) => `יום ${api.DAYS[t.day]} ${t.from > m.from ? t.from : m.from}-${t.to < m.to ? t.to : m.to}`)))];
      return at.length ? [`${c.name} חופף בשעות עם ${other(o)}: ${at.join(', ')}.`] : [];
    });
  }
  async function examNotes(s, c, others) {
    if (!others.length) return [];
    const load = (x) => api.examTimes(s, x.id).catch(() => null);
    const [mine, ...theirs] = await Promise.all([c, ...others].map(load));
    if (!mine) return [unsure(`המבחנים של ${c.name} לא נטענו, ולכן לא נבדקה התנגשות במבחנים.`)];
    const now = new Date(), today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    return others.flatMap((o, i) => {
      if (!theirs[i]) return [unsure(`המבחנים של ${o.name} לא נטענו, ולכן לא נבדקה התנגשות איתם.`)];
      const together = mine.filter((a) => a.day >= today).flatMap((a) => theirs[i].filter((b) => a.day === b.day).map((b) => {
        const same = a.time && b.time && a.time.from < b.time.to && b.time.from < a.time.to;
        return `${a.name === b.name ? a.name : `${a.name} מול ${b.name}`} ${same ? 'באותן שעות' : 'באותו יום'} (${a.day.split('-').reverse().map(Number).join('.')})`;
      }));
      return together.length ? [`מבחנים של ${c.name} ושל ${other(o)}: ${[...new Set(together)].join(', ')}.`] : [];
    });
  }

  // SAP's classification is the default. The student's own choice, prefs.sorted, wins over it:
  // a section, or { kind, to, n } when n of the credits count in another section.
  const sapKind = (c, at = semId) => (graduate() ? api.advancedKind(c.name) : api.kind(prefs.kinds[at]?.courses[c.id]));
  const sections = () => (graduate() ? api.advanced().sections : SECTIONS);
  // What was chosen for the first degree says nothing about an advanced one, and the other way around.
  const ownSort = (c) => { const own = prefs.sorted[c.id]; return own && [own.kind || own, own.to].every((k) => !k || sections().includes(k)) ? own : null; };
  function sortedAs(c) {
    const own = ownSort(c);
    if (!own) return null;
    const { kind, to, n = 0 } = typeof own === 'string' ? { kind: own } : own;
    const moved = Math.min(n, c.points);
    return [[kind, c.points - moved], [to, moved]].filter(([name, sum], i) => name && (sum || !i));
  }
  const kindOf = (c) => prefs.kinds[semId] && (sortedAs(c)?.map(([name, sum], _, all) => (all.length > 1 ? `${num(sum)} ${name}` : name)).join(' + ') || sapKind(c));

  // Brings everything from SAP, so nobody has to walk through its screens.
  // An older semester is read only when it is the one on screen.
  async function sync() {
    if (!sems) return;
    if (syncing) { again = true; return; }
    syncing = true;
    const mine = ++reading;
    if (!studies()) { // no courses, grades or registration to ask about
      syncing = false; syncError = false;
      await readName(true);
      if (mine !== reading) return;
      stamp('', true); soft(); ahead();
      return;
    }
    let reads, whole = false; // whether everything on the screens is from now
    const read = (load) => { reads.push(load.then(() => true, () => false)); };
    fresh();
    syncKinds(sems.list.find((x) => x.id === sems.current)).catch(() => {});
    do {
      again = false;
      syncError = false;
      reads = [];
      if (renewing === '' || needsTests() || !tests) read(loadTests());
      const order = [...new Set([...going(), sem()])].filter(Boolean).sort((a, b) => (b.id === semId) - (a.id === semId));
      const credits = api.credits();
      read(credits);
      credits.then((c) => { earned = c; earnedError = false; soft(); }, () => { earnedError = !earned; soft(); })
        .then(() => readName(true)); // the last try, after the credits: by then SAP has a session
      read(api.results().then((r) => { taken = r; soft(); }));
      read(api.windows().then((w) => { periods = w; soft(); }));
      api.rooms(sems.list.find((s) => s.id === sems.current)).then((r) => { if (r.size !== buildings.size) { buildings = r; soft(); } }, () => {});
      await Promise.all(order.map(async (s) => {
        read(readPins(s));
        try { await syncCourses(s); } catch { if (s.id === semId) syncError = true; }
        soft();
      }));
    } while (again);
    syncing = false;
    savePlans();
    soft();
    Promise.all(reads).then((all) => {
      if (mine !== reading) return; // a newer reading is on its way
      whole = !syncError && all.every(Boolean);
      stamp('', whole);
      find.fresh();
      if (!whole) later(sync);
    });
    if (isOpen()) cheese.auto();
    ahead();
    for (const s of [sem(), sems.list.find((x) => x.id === sems.current)]) await syncKinds(s).catch(() => {}); // slower, and only adds labels
  }

  // ---- when what is on the screen was read, and reading it again ----
  // Requests and guests are read by their own screens, and all the others together.
  const OWN = ['requests', 'guests', 'marks', 'payments', 'personal', 'audit', 'graduation', 'thesis', 'hours', 'approvals', 'additions', 'substitutions'], TIMED = ['today', 'home', 'register', 'pinned', 'timetable', 'exams', 'degree', ...OWN];
  const stamps = {}; // screen, or '' for what is read together: { at, failed }
  const timer = () => (OWN.includes(view) ? view : '');
  let reading = 0, renewing = null; // the one that the student asked to read again
  function stamp(key, whole) {
    stamps[key] = whole ? { at: new Date() } : { ...stamps[key], failed: true };
    if (key === renewing) {
      renewing = null;
      // The student asked for it, so an open card gives way to what is new. What is being typed does not.
      if (!key && isOpen() && TIMED.includes(view) && !timer() && !ui.dialog.open && !ui.main.contains(root.activeElement)) render();
    }
    fresh();
  }
  function fresh() {
    if (!host) return;
    ui.fresh.hidden = !TIMED.includes(view);
    const { at, failed } = stamps[timer()] || {}, busy = renewing === timer() || (!at && !failed);
    const clock = at && `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
    const day = at && at.toDateString() !== new Date().toDateString() ? `${at.getDate()}.${at.getMonth() + 1} ` : '';
    const text = busy ? 'מתעדכן...' : failed ? 'חלק מהנתונים לא התעדכנו' : `עודכן ב-${day}${clock}`;
    if (ui.fresh.dataset.text !== text) { ui.fresh.dataset.text = text; ui.fresh.firstChild.textContent = text; }
    ui.fresh.classList.toggle('failed', !busy && !!failed);
    ui.fresh.lastChild.setAttribute('aria-busy', String(busy));
  }
  function renew() {
    if (renewing === timer()) return;
    renewing = timer();
    api.internal.forget();
    if (renewing === 'marks') marks.enter(true);
    else if (renewing) render();
    else if (sems) sync();
    else loadSemesters();
    fresh();
  }

  // What the other screens show, read once after the student's own courses, one thing after another:
  // no screen waits for its first press. What fails here is read again when its screen is opened.
  // Right after a sign-in SAP may refuse the first requests, so what failed is asked for again, more and more slowly.
  const WAITS = [4e3, 10e3, 30e3, 90e3];
  let early = false, tries = 0;
  function later(run) { if (tries < WAITS.length) setTimeout(() => { if (alive() && !data.login) run(); }, WAITS[tries++]); }
  async function ahead() {
    if (early) return;
    early = true;
    if (isOpen() && studies()) marks.ahead(); // another site, so it waits for nothing here
    const pause = (ms) => new Promise((done) => setTimeout(done, ms));
    let left = [...(studies() ? screenReads : []), () => custom.again().then(() => { if (custom.given(studies() ? 'audit' : 'hours') === null) throw new Error('tiles'); }),
      ...firsts.map(({ view: name, read }) => async () => {
        if (custom.given(name) === null) throw new Error('tiles');
        if (custom.given(name)) { await read(); if (!stamps[name]) stamp(name, true); }
      }), ...going().map((s) => () => api.courses(s))];
    for (const wait of [0, ...WAITS]) {
      if (wait) await pause(wait);
      const failed = [];
      for (const read of left) await read().catch(() => failed.push(read));
      left = failed;
      if (!left.length) break;
    }
    if (isOpen()) frontload();
  }

  // What SAP did not give: said on the screen, instead of waiting for it without end.
  const unread = new Set();
  const answered = (key, load) => load.then((x) => { unread.delete(key); return x; }, (e) => { unread.add(key); soft(); throw e; });
  const awaited = (key, wait, failed) => (unread.has(key) ? h('p', { className: 'notice' }, failed, ' ', h('button', { className: 'pill', onclick: () => { unread.delete(key); sync(); render(); } }, 'ניסיון נוסף')) : h('p', { className: 'soft' }, wait));
  // Two readings of the pinned courses can be on their way together, and the older may come last.
  const pinTurn = {};
  function setPins(id, list) { pinTurn[id] = (pinTurn[id] || 0) + 1; if (list) pins[id] = list; }
  function readPins(s) {
    setPins(s.id);
    const mine = pinTurn[s.id];
    return answered(`pins ${s.id}`, api.pinned(s)).then((p) => { if (mine === pinTurn[s.id]) { pins[s.id] = p; soft(); } });
  }

  async function syncCourses(s) {
    const all = await api.registered(s), mine = all.filter((c) => c.active);
    dropped[s.id] = all.filter((c) => !c.active);
    const before = prefs.plans[s.id] || [];
    // Cancelled in SAP since the last time: no longer ours.
    prefs.plans[s.id] = (prefs.plans[s.id] || []).filter((c) => !c.fromSap || mine.some((m) => m.id === c.id));
    savePlans();
    // The list first: the groups take SAP several seconds more.
    for (const c of mine) put(c, { name: c.name, points: c.points, fromSap: true, status: c.status, request: c.request, groupRequest: c.groupRequest }, s.id);
    soft();
    await Promise.all(mine.map(async (c) => {
      const old = before.find((x) => x.id === c.id);
      const found = (await api.groups(s, c.id).catch(() => [])).find((g) => g.key === c.key);
      const booked = found?.group || old?.sapGroup || '';
      const extra = { name: c.name, points: c.points, fromSap: true, status: c.status, sapGroup: booked };
      // A different group picked here, or on a connected device while SAP was answering, is a plan to switch: keep it.
      const now = (prefs.plans[s.id] || []).find((x) => x.id === c.id);
      const switching = (now?.sapGroup && now.group !== now.sapGroup) || (now?.swap && now.group !== booked);
      if (booked) extra.swap = false;
      if (found && !switching) Object.assign(extra, { group: found.group, key: found.key, events: found.events });
      put(c, extra, s.id);
    }));
    if (s.end.getTime() + 864e5 > Date.now()) await syncPlanned(s);
  }
  // The groups that were chosen here and are not booked in SAP: their hours, rooms and teachers change there too.
  const missed = new Set(); // said once
  async function syncPlanned(s) {
    const chosen = (prefs.plans[s.id] || []).filter((c) => c.group && (!c.fromSap || (c.sapGroup && c.group !== c.sapGroup)));
    await Promise.all(chosen.map(async (c) => {
      const all = await api.groups(s, c.id).catch(() => []), found = all.find((g) => g.key === c.key) || all.find((g) => g.group === c.group);
      const now = (prefs.plans[s.id] || []).find((x) => x.id === c.id);
      if (!all.length || !now || now.group !== c.group || now.key !== c.key) return; // changed here meanwhile
      if (found) { put(c, { group: found.group, key: found.key, events: found.events }, s.id); return; }
      const key = `${s.id} ${c.id} ${c.group}`;
      if (missed.has(key)) return;
      missed.add(key);
      notice = `קבוצה ${c.group} של ${c.name} כבר לא מופיעה ב-SAP. צריך לבחור קבוצה מחדש.`;
    }));
  }

  // The study plan rarely changes, and reading it takes dozens of requests.
  async function syncKinds(s) {
    // The names of its sections in English come with it, so for another language it is read once more.
    if (Date.now() - (prefs.kinds[s.id]?.at || 0) < 7 * 864e5 && (!sapWords.want() || prefs.kinds[s.id].abroad)) return;
    const courses = await answered(`kinds ${s.id}`, api.plan(s)); // first: prefs.kinds may be another object by the time SAP answers
    // An empty one was not arranged by SAP yet, so it is asked for again after an hour.
    prefs.kinds[s.id] = { at: Date.now() - (Object.keys(courses).length ? 0 : 7 * 864e5 - 36e5), courses, abroad: sapWords.want() };
    store({ kinds: prefs.kinds });
    soft();
  }

  // Redraws with new data, unless that would close a card or move the focus.
  function soft() {
    if (!host) return;
    if (pressed) { waiting = true; return; } // replacing a button while it is pressed loses the press
    meters();
    if (isOpen() && !(view in screens) && !['catalog', 'customize', 'app', 'cheesefork', 'bookme', 'projects', 'marks', 'year', 'places'].includes(view) && !ui.main.contains(root.activeElement) && !ui.main.querySelector('details[open]')) render();
  }

  // ---- export to a calendar: a file for the student, nothing is sent ----
  const calendar = CrackPieCalendar, exportable = chrome.runtime.id !== 'web'; // not on the phone for now
  function toCalendar(title, text, name, collect, range) {
    const box = ui.dialog, status = h('div', { 'aria-live': 'polite' });
    const field = (label, value) => { const input = h('input', { type: 'date', value, required: true }); return [h('label', { className: 'field' }, label, input), input]; };
    const [first, start] = field('תחילת הלימודים', range?.start), [last, end] = field('סוף הלימודים', range?.end);
    const say = (line) => status.replaceChildren(h('p', { className: 'problem' }, line));
    const go = h('button', { className: 'pill primary', onclick: () => {
      if (range && !(start.value && end.value && start.value <= end.value)) { say('בוחרים יום התחלה, ויום סיום שאחריו.'); return; }
      const events = collect(start.value, end.value);
      if (!events.length) { say('אין מה לייצא בין התאריכים האלה.'); return; }
      // A download that starts while a dialog is open can leave the page hidden from screen readers.
      box.close();
      setTimeout(() => calendar.save(name, events), 250);
      notice = h('span', {}, 'הקובץ ירד למחשב.', h('br'), 'ביומן Google: הגדרות, ואז "ייבוא וייצוא", ואז בוחרים את הקובץ. כדאי לייבא ליומן חדש, כדי שיהיה קל למחוק הכול ביחד.', h('br'), 'ב-Outlook וביומן של Apple פותחים את הקובץ.');
      ui.panel.scrollTop = 0;
      render();
    } }, 'הורדת הקובץ');
    box.className = 'sheet';
    box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), ...text.map((t) => h('p', {}, t)), range ? h('div', { className: 'dates' }, first, last) : '', status,
      h('div', { className: 'buttons' }, go, h('button', { className: 'pill', onclick: () => box.close() }, 'סגירה')));
    box.showModal();
    return { start, end };
  }
  const worded = (s) => words.t(s || '');
  // The day of the week whose lessons are held on a day, or -1 on a day without lessons.
  const weekday = (day) => (yearly.lessons(day) ? yearly.kindOf(day).weekday : -1);
  function exportLessons() {
    const s = sem(), mine = plan().filter((c) => meetings(c).length), term = yearly.term(s), open = term || calendar.teaching(s);
    const dates = toCalendar('ייצוא השיעורים ליומן', [
      `כל השיעורים שבמערכת של ${s.name}, גם של קורסים בתכנון שעוד לא נרשמת אליהם. כל שיעור חוזר פעם בשבוע.`,
      term ? 'התאריכים, הימים בלי לימודים והימים שלומדים בהם לפי יום אחר הם מלוח השנה של הטכניון. שיעור שהוזז לא נכלל, והיומן לא מתעדכן לבד.' : 'SAP לא מפרסם מתי הלימודים מסתיימים, לכן כדאי לבדוק את התאריכים מול לוח השנה של הטכניון. חגים ושינויים חד-פעמיים לא נכללים, והיומן לא מתעדכן לבד.',
    ], 'crackpie-lessons.ics', (start, end) => calendar.lessons(mine.flatMap(meetings).map((m) => ({
      id: `${s.id}-${m.course.id}-${m.course.group || ''}`, day: m.day, from: m.from, to: m.to, title: [m.course.name, worded(m.type)].filter(Boolean).join(' - '), place: worded(place(m.room)), text: [m.course.id, ...m.staff].join('\n'),
    })), start, end, term ? weekday : undefined), open);
    if (term) return;
    // The first exam arrives a moment later, and moves the last day only if it was not touched.
    Promise.all(mine.map((c) => api.examTimes(s, c.id).catch(() => []))).then((all) => {
      const finals = all.flat().filter((x) => x.name.startsWith('מועד')).map((x) => x.day);
      if (dates.end.isConnected && dates.end.value === open.end) dates.end.value = calendar.teaching(s, finals).end;
    });
  }
  function exportTests() {
    toCalendar('ייצוא המבחנים ליומן', ['כל המבחנים ובחני האמצע שמופיעים כאן, עם השעה והחדר אם SAP כבר פרסם אותם. מבחן בלי שעה נכנס כאירוע של יום שלם.', 'החדר והשעה עוד יכולים להשתנות, והיומן לא מתעדכן לבד. כדאי לבדוק שוב לפני כל מבחן.'], 'crackpie-exams.ics',
      () => tests.filter((x) => x.end > Date.now()).map((x) => ({ uid: `exam-${x.id}`, title: [x.name, worded(x.kind)].filter(Boolean).join(' - '), day: calendar.local(x.day), from: x.time?.from, to: x.time?.to, place: x.rooms.map((r) => worded(place(r.name))).join(', '), text: x.course })));
  }

  // ---- actions: SAP is changed only from this dialog, after its button is pressed ----
  // prepare() may return a warning to show, a list of them, or a function to run instead of asking.
  function act({ title, text = [], button, danger, prepare, run, done }) {
    const box = ui.dialog;
    box.className = 'sheet';
    const status = h('div', { 'aria-live': 'polite' });
    const go = h('button', { className: danger ? 'pill danger' : 'pill primary', onclick: send }, button);
    const back = h('button', { className: 'pill', onclick: () => box.close() }, 'חזרה');
    const busy = (on, label) => { sending = on; go.disabled = back.disabled = on; go.textContent = on ? label : button; go.setAttribute('aria-busy', String(on)); };
    box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), ...text.map((t) => (t instanceof Node ? t : h('p', {}, t))), status, h('div', { className: 'buttons' }, go, back));
    box.showModal();
    if (danger) back.focus(); // Enter must not cancel anything by itself
    const fail = (e) => { status.replaceChildren(h('p', { className: 'problem' }, e.message)); go.hidden = true; back.textContent = 'סגירה'; };
    if (prepare) {
      go.disabled = true;
      status.replaceChildren(h('p', { className: 'soft' }, 'בודק מול SAP...'));
      prepare().then((answer) => {
        if (!box.open || !status.isConnected) return;
        if (typeof answer === 'function') { box.close(); answer(); return; }
        go.disabled = false;
        status.replaceChildren(...[answer || []].flat().map((x) => (x instanceof Node ? x : h('p', { className: 'problem' }, x))));
      }, (e) => { if (status.isConnected) fail(e); });
    }
    async function send() {
      busy(true, 'שולח...');
      try {
        const extra = await run();
        busy(false);
        box.close();
        notice = [done, typeof extra === 'string' ? extra : ''].filter(Boolean).join(' ');
        ui.panel.scrollTop = 0;
        render();
      } catch (e) {
        busy(false);
        fail(e);
      }
      sync();
    }
  }

  // Details to read, with nothing to send.
  function info(title, lines) {
    const box = ui.dialog;
    box.className = 'sheet';
    box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), h('dl', {}, ...lines.flatMap(([name, ...text]) => [h('dt', {}, name), h('dd', {}, ...text)])),
      h('div', { className: 'buttons' }, h('button', { className: 'pill soft-fill', onclick: () => box.close() }, 'סגירה')));
    box.showModal();
  }

  // A document, shown here instead of in an SAP window.
  function peek(name, url) {
    const box = ui.dialog;
    const body = h('div', { className: 'page' }, h('p', { className: 'soft' }, 'פותח את המסמך...'));
    const save = h('a', { className: 'pill primary', hidden: true }, 'הורדה');
    let blob = '';
    box.className = 'sheet wide';
    box.setAttribute('aria-label', name);
    box.replaceChildren(h('div', { className: 'row paperhead' }, h('h2', {}, name), save, h('button', { className: 'pill soft-fill', onclick: () => box.close() }, 'סגירה')), body);
    box.showModal();
    box.addEventListener('close', () => { URL.revokeObjectURL(blob); setTimeout(() => { if (body.isConnected && !box.open) box.replaceChildren(); }, 250); }, { once: true }); // after it faded out
    fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(r.status);
      const file = await r.blob();
      if (!body.isConnected) return;
      blob = URL.createObjectURL(file);
      const kind = file.type.split(';')[0];
      Object.assign(save, { href: blob, download: name, hidden: false });
      if (kind === 'application/pdf' && web && touch.matches) await web.pages(file, body, (n, all) => words.t(all === 1 ? name : `עמוד ${n} מתוך ${all}`)).catch((e) => { console.error('CrackPie', e); body.replaceChildren(h('p', {}, 'לא הצלחתי להציג כאן את המסמך, אבל אפשר להוריד אותו.')); });
      else if (kind === 'application/pdf') body.replaceChildren(h('iframe', { src: blob, title: name }));
      else if (/^image\/(png|jpeg|gif|webp)$/.test(kind)) body.replaceChildren(h('img', { src: blob, alt: name }));
      else body.replaceChildren(h('p', {}, 'אי אפשר להציג כאן קובץ מהסוג הזה, אבל אפשר להוריד אותו.'));
    }).catch(() => { if (body.isConnected) body.replaceChildren(h('p', { className: 'problem' }, 'לא הצלחתי לקבל את המסמך מ-SAP. אפשר לסגור ולנסות שוב.')); });
  }

  // The prerequisites that are still missing. SAP decides; this only tells in advance.
  const NEED = 'קורס מספר';
  function missingText(ways) {
    const one = (c) => `${NEED} ${c.id} (${c.name})`;
    if (ways.length === 1) return ways[0].map((c) => `חסר לך קדם, ${one(c)}.`);
    return ['חסר לך קדם. מספיקה אחת מהאפשרויות:', ...ways.slice(0, 3).map((way) => `• ${way.map(one).join(' וגם ')}`), ways.length > 3 ? `ועוד ${ways.length - 3} אפשרויות.` : ''].filter(Boolean);
  }
  const missingNotes = (s, c) => api.missing(s, c.id).then((ways) => (!ways ? [unsure(`הקדמים של ${c.name} לא נבדקו.`)] : ways.length ? [h('div', { className: 'problem' }, h('span', {}, `${c.name}:`), ...missingText(ways).map((x) => h('p', {}, x)))] : []), () => [unsure(`הקדמים של ${c.name} לא נבדקו.`)]);

  const keyOf = async (s, c) => c.key || (await api.groups(s, c.id)).find((g) => g.group === c.group)?.key;

  // One course or several: checked together, confirmed once, sent one after the other.
  function register(list) {
    const s = sem();
    let ready = [];
    act({
      title: list.length === 1 ? `הרשמה ל${list[0].name}` : `הרשמה ל-${list.length} קורסים`, button: 'הרשמה',
      text: [h('ul', { className: 'plain' }, ...list.map((c) => h('li', {}, h('b', {}, c.name), `, קבוצה ${c.group}`))), `הבקשה תישלח ל-SAP לסמסטר ${s.name}.`],
      prepare: async () => {
        const notes = [];
        for (const c of list) {
          try {
            const key = await keyOf(s, c);
            if (!key) throw new Error(`קבוצה ${c.group} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.`);
            const [warning, places] = await Promise.all([api.checkRegister(s, c.id), api.places(s, c.id).catch(() => new Map())]);
            ready.push({ ...c, key });
            if (warning) notes.push(`${c.name}: ${warning}`);
            if (!/קדם/.test(warning || '')) notes.push(...await missingNotes(s, c)); // SAP's own words are enough
            if (places.get(key)?.free === 0) notes.push(`${c.name}: אין כרגע מקום פנוי בקבוצה ${c.group}.`);
          } catch (e) {
            if (list.length === 1) throw e;
            notes.push(`${c.name} לא יישלח: ${e.message}`);
          }
        }
        if (!ready.length) throw new Error(notes.join('\n'));
        const checks = await Promise.all(ready.map(async (c, i) => { // two courses sent together are compared once
          const others = plan().filter((o) => o.id !== c.id && !ready.slice(0, i).some((r) => r.id === o.id));
          return [...hourNotes(c, others), ...await examNotes(s, c, others)];
        }));
        return inOrder([...notes, ...checks.flat()]);
      },
      run: async () => {
        const failed = [], notes = [];
        let sent = 0;
        for (const c of ready) {
          try { const w = await api.register(s, c.id, c.key); sent++; if (w) notes.push(`${c.name}: ${w}`); } catch (e) {
            failed.push(`${c.name}: ${e.message}`);
            if (!e.sap) break; // no answer: stop rather than keep sending
          }
        }
        if (failed.length) throw new Error([sent ? `נשלחו ${sent} מתוך ${ready.length}.` : '', ...failed].filter(Boolean).join('\n'));
        return notes.join(' ');
      },
      done: list.length === 1 ? `הבקשה להרשמה ל${list[0].name} נשלחה. הסטטוס מתעדכן מ-SAP.` : 'הבקשות להרשמה נשלחו. הסטטוס מתעדכן מ-SAP.',
    });
  }
  const cancelCourse = (c) => act({
    title: `ביטול הרישום ל${c.name}`, button: 'ביטול הרישום', danger: true,
    text: [`הרישום ב-SAP${c.sapGroup ? ` לקבוצה ${c.sapGroup}` : ''} יבוטל. המקום בקבוצה עלול להיתפס, ולא בטוח שאפשר יהיה לחזור.`],
    run: () => api.cancel(c.request), done: `הביטול של ${c.name} נשלח ל-SAP.`,
  });
  function switchCourse(c) {
    const s = sem();
    let key;
    act({
      title: `החלפת קבוצה ב${c.name}`, button: 'החלפת קבוצה', text: [`מקבוצה ${c.sapGroup} לקבוצה ${c.group}.`],
      prepare: async () => {
        key = await keyOf(s, c);
        if (!key) throw new Error(`קבוצה ${c.group} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.`);
        const full = (await api.places(s, c.id).catch(() => new Map())).get(key)?.free === 0;
        return inOrder([...(full ? [`אין כרגע מקום פנוי בקבוצה ${c.group}.`] : []), ...hourNotes(c, plan().filter((o) => o.id !== c.id))]);
      },
      run: () => api.switchGroup(c.groupRequest, key), done: `הבקשה להחלפת קבוצה ב${c.name} נשלחה ל-SAP.`,
    });
  }
  function togglePin(c) {
    const s = sem(), old = (pins[s.id] || []).find((p) => p.id === c.id);
    act(old ? { title: `הסרת הנעיצה של ${c.name}`, button: 'הסרת הנעיצה', text: ['הקורס יוסר מרשימת הפריטים שנבחרו ב-SAP. הרישום לא משתנה.'], run: () => api.unpin(s, c.id).then(() => { setPins(s.id, pins[s.id].filter((p) => p.id !== c.id)); return ''; }), done: 'הנעיצה הוסרה.' }
      : { title: `נעיצת ${c.name}`, button: 'נעיצה', text: ['הקורס יישמר ברשימת הפריטים שנבחרו ב-SAP. נעיצה היא לא רישום.'], run: () => api.pin(s, c.id).then(() => { setPins(s.id); return ''; }), done: 'הקורס ננעץ.' });
  }

  // Sending the group that was chosen: a registration, or a change of the group booked in SAP.
  function sendGroup(p) {
    const button = (name, onclick) => h('button', { className: 'pill primary send', 'aria-label': `${name} לקבוצה ${p.group}`, onclick }, name);
    if (!p.fromSap) return button('הרשמה', () => register([p]));
    return p.sapGroup && p.group !== p.sapGroup && p.groupRequest ? button('החלפה', () => switchCourse(p)) : '';
  }

  // What else can be done with a course right now. A semester that ended has no actions.
  function courseActions(c) {
    if (past() || !studies()) return '';
    const p = plan().find((x) => x.id === c.id);
    const pinned = (pins[semId] || []).find((x) => x.id === c.id);
    const button = (name, onclick, className = 'pill soft-fill') => h('button', { className, onclick }, name);
    return h('div', { className: 'actions' },
      p?.fromSap && p.request ? button('ביטול הרישום', () => cancelCourse(p), 'pill soft-fill danger-text') : '',
      !pinned || pinned.refs.length ? button(pinned ? 'הסרת הנעיצה' : 'נעיצה ב-SAP', () => togglePin(c)) : '',
      p && !p.fromSap ? button('הסרה מהתכנון', () => removeFromPlan(c.id)) : '');
  }

  // ---- views ----
  // The title row outlives redraws, so an open semester list is not closed by new data.
  function head(title, semester, ...extra) {
    ui.title.textContent = title;
    ui.sem.hidden = !semester || !sems;
    ui.find.hidden = view !== 'catalog'; ui.onphone.hidden = view !== 'today';
    ui.extra.replaceChildren(...extra);
    if (!sems) return;
    const names = [...sems.list].reverse().map((s) => [s.id, s.name + (s.id === sems.current ? ' (נוכחי)' : '')]);
    if (ui.sem.dataset.list !== String(names)) {
      ui.sem.dataset.list = String(names);
      ui.sem.replaceChildren(...names.map(([value, text]) => h('option', { value }, text)));
    }
    ui.sem.value = semId;
  }
  function pickSemester(id) { const slid = slide(id > semId ? 1 : -1, () => { semId = id; notice = ''; picking = ''; render(); }); enter(slid); sync(); }

  function creditBar() {
    const mine = plan();
    const total = mine.reduce((n, c) => n + c.points, 0);
    return h('div', { className: 'credits' },
      h('p', {}, h('b', {}, num(total)), ' נקודות זכות'),
      h('div', { className: 'bar' }, ...mine.filter((c) => c.points).map((c) => h('span', {
        style: `flex-grow:${c.points};${hue(c.id)}`, title: `${c.name}: ${num(c.points)} נק"ז`,
      }, num(c.points)))), kindSummary(mine), bubble());
  }

  // ---- the language of the courses ----
  const TONGUE = 'שפת הקורס';
  let tongue = '', rechip = false; // the language chosen in the catalogue
  let spoken = { kind: '', pick: '', of: null, sem: '' }; // the classification and the language chosen in the student's own courses
  // A bubble with the languages these courses are taught in. SAP is asked for them only when it opens.
  function tongues(ids, value, set, counted) {
    const box = h('div', { className: 'bubble', role: 'group', 'aria-label': TONGUE });
    const load = () => {
      box.replaceChildren(h('p', { className: 'soft' }, 'טוען שפות...'));
      api.languages(sem()).then((of) => {
        const sums = new Map();
        for (const id of ids) sums.set(of(id), (sums.get(of(id)) || 0) + 1);
        if (value && !sums.has(value)) sums.set(value, 0);
        box.replaceChildren(...[['', ids.length], ...[...sums].sort((a, b) => b[1] - a[1])].map(([name, n]) => h('button', { className: 'chip', 'aria-pressed': String(name === value), onclick: () => { rechip = true; set(name, of); } },
          h('b', {}, name || 'כל השפות'), counted ? h('span', {}, n === 1 ? 'קורס אחד' : `${n} קורסים`) : '')));
        if (rechip) hold(box.querySelector('[aria-pressed=true]'));
        rechip = false;
      }, () => box.replaceChildren(h('p', {}, 'לא הצלחתי לקבל את שפות הקורסים מ-SAP. ', h('button', { className: 'pill', onclick: load }, 'ניסיון נוסף'))));
    };
    load();
    return box;
  }
  const sectionsOf = (c) => sortedAs(c) || [[sapKind(c) || UNSORTED, c.points]];
  const leftOut = (c) => (spoken.kind === TONGUE ? !!spoken.pick && !!spoken.of && spoken.of(c.id) !== spoken.pick : !!spoken.kind && !sectionsOf(c).some(([kind]) => kind === spoken.kind));
  function bubble() {
    return spoken.kind === TONGUE ? tongues(plan().map((c) => c.id), spoken.pick, (pick, of) => { spoken = { ...spoken, pick, of }; showTongue(); }, true) : h('div', { className: 'bubble', hidden: true });
  }
  // Only what the choice changes is drawn, so an open course stays open.
  function showTongue() {
    ui.main.querySelector('ul.kinds')?.replaceWith(kindSummary(plan()));
    ui.main.querySelector('.credits .bubble')?.replaceWith(bubble());
    for (const card of ui.main.querySelectorAll('details.course')) { const c = plan().find((x) => x.id === card.dataset.id); card.hidden = !!c && leftOut(c); }
  }

  // Credits by the sections of the student's plan in SAP. Nothing is guessed.
  function kindSummary(mine) {
    if (!prefs.kinds[semId]) return awaited(`kinds ${semId}`, 'מביא את סיווג הנק"ז מ-SAP...', 'לא הצלחתי לקבל את המידע מ-SAP.');
    const sums = new Map();
    for (const c of mine) {
      for (const [kind, sum] of sectionsOf(c)) sums.set(kind, (sums.get(kind) || 0) + sum);
    }
    if (spoken.kind !== TONGUE && !sums.has(spoken.kind)) spoken.kind = '';
    // As in the catalogue: the languages open only for whoever chooses "course language" here.
    const pick = h('select', { 'aria-label': 'סיווג', onchange: () => { spoken = { ...spoken, kind: pick.value, pick: '', of: null }; showTongue(); hold(ui.main.querySelector('ul.kinds select')); } },
      ...[['', 'כל הסיווגים'], ...[...sums.keys(), TONGUE].map((k) => [k, k])].map(([v, text]) => h('option', { value: v }, text)));
    pick.value = spoken.kind;
    return h('ul', { className: 'kinds', 'aria-label': 'נקודות זכות לפי סיווג' }, ...[...sums].sort((a, b) => b[1] - a[1])
      .map(([kind, sum]) => h('li', {}, h('bdi', {}, kind), ' ', h('b', {}, h('bdi', {}, num(sum))))),
    h('li', {}, pick));
  }

  // ---- progress towards the degree ----
  // Earned credits and their sections come from SAP, the required ones from the Technion's
  // catalogue (programmes.js). The student can correct both, and that is remembered.
  const UNSORTED = 'לא מסווג ב-SAP', DEPENDS = 'תלוי בגרסת התוכנית';
  const SECTIONS = ['חובה', 'בחירה פקולטית', 'מל"ג', 'ספורט', 'בחירה חופשית'];
  function progress() {
    const kinds = prefs.kinds[sems?.current]?.courses;
    if (!earned) return null;
    const advanced = graduate() ? api.advanced(earned.level, earned.faculties[0], prefs.catalogue) : null, catalogue = advanced ? null : api.required(earned.programme || {}, prefs.catalogue), source = advanced || catalogue;
    const rows = new Map(sections().map((name) => [name, { name, done: 0, now: 0 }]));
    const unsure = [], sure = [];
    // Where SAP tells an advanced degree from the first one, only the courses of the advanced one count for it.
    const some = [...earned.done, ...earned.now].some((c) => c.advanced), counts = (list) => (advanced && some ? list.filter((c) => c.advanced) : list);
    if (advanced || kinds) for (const field of ['done', 'now']) for (const c of counts(earned[field])) {
      let name = (advanced ? sapKind(c) : api.kind(kinds[c.id])) || UNSORTED;
      if (name === UNSORTED || name === DEPENDS) { unsure.push(c); name = UNSORTED; } else sure.push(c);
      if (name === 'אנגלית' && catalogue) name = 'חובה'; // where the catalogue counts it
      for (const [section, sum] of sortedAs(c) || [[name, c.points]]) {
        if (!rows.has(section)) rows.set(section, { name: section, done: 0, now: 0 });
        rows.get(section)[field] += sum;
      }
    }
    const needKey = (key) => (advanced ? `advanced ${key}` : key), need = (key) => prefs.needs[needKey(key)] ?? source?.needs[key] ?? 0; // an advanced degree has numbers of its own
    // Courses that complete a first degree count only where the route asks for them.
    const sum = (field) => (advanced ? [...rows.values()].filter((r) => r.name !== 'השלמות' || need(r.name)).reduce((n, r) => n + r[field], 0) : earned[field].reduce((n, c) => n + c.points, 0));
    const order = (r) => (r.name === UNSORTED ? 99 : (sections().indexOf(r.name) + 1 || 50));
    return { sorted: !!(advanced || kinds), catalogue, advanced, source, needKey, unsure, sure, total: { name: 'לתואר', done: sum('done'), now: sum('now'), need: need('total') },
      rows: [...rows.values()].map((r) => ({ ...r, need: need(r.name) })).sort((x, y) => order(x) - order(y)) };
  }
  const share = (n, r) => `${Math.max(0, Math.min(100, (n / r.need) * 100))}%`;
  const track = (r, at = 'top') => h('span', { className: 'track', 'aria-hidden': 'true' }, ...(r.need ? [
    grow(h('span', { className: 'now', style: `width:${share(r.done + r.now, r)}` }), `${at} ${r.name} now`, share(r.done + r.now, r)),
    grow(h('span', { style: `width:${share(r.done, r)}` }), `${at} ${r.name}`, share(r.done, r))] : []));
  const amount = (r) => h('bdi', { dir: 'ltr', className: 'amount' }, h('b', {}, num(r.done)), r.need ? `/${num(r.need)}` : '');

  // The tiny drawing beside the name of a section. It is kept, so that new numbers do not start it over.
  const badges = new Map();
  function badge(name, at) {
    const own = (earned?.faculties?.length ? earned.faculties : ['']).slice(0, 2).map(api.facultyDrawing).join(' plus '); // two for a combined programme, which has electives of both
    const kind = { 'לתואר': 'cap', 'חובה': 'must', 'בחירה פקולטית': own, 'מל"ג': 'globe', 'ספורט': 'sport', 'בחירה חופשית': 'free', 'קורסים מתקדמים': own, 'מחקר': 'lens', 'אנגלית': 'letters' }[name], key = `${at} ${name} ${kind}`;
    const draw = (x) => CrackPieDoodles(`badge-${x}`, calm.matches), all = kind?.split(' ') || [];
    if (kind && !badges.has(key)) badges.set(key, all.length > 1 ? h('span', { className: 'pair', 'aria-hidden': 'true' }, ...all.map(draw)) : draw(kind));
    return kind ? badges.get(key) : '';
  }
  const nameOf = (r, at, tag, className = '') => { const drawing = badge(r.name, at), two = drawing && drawing.className === 'pair' ? ' two' : ''; return tag === 'b' ? h('b', { className: `${className} named${two}` }, r.name, drawing) : h('span', { className: `named${two}` }, h('span', { className: 'name' }, r.name), drawing); };

  // The bar at the top: how much was completed out of what is required, by section.
  function meters() {
    if (!studies()) { ui.meters.hidden = ui.arrange.hidden = true; return; }
    const p = progress();
    const editing = view === 'customize' && !!p?.sorted;
    ui.meters.hidden = editing;
    ui.arrange.hidden = !editing;
    if (!p) { ui.meters.replaceChildren(h('span', { className: 'soft' }, earnedError || semError ? 'הנק"ז לא נטען מ-SAP' : 'מביא את הנק"ז שלך...')); return; }
    const rows = [p.total, ...p.rows.filter((r) => p.sorted && (r.done || r.now || r.need))];
    const list = custom.arrange('meters', rows.map((r) => r.name).filter((name) => name !== UNSORTED)).map((name) => rows.find((r) => r.name === name));
    if (editing) { ui.arrange.replaceChildren(...list.map((r) => custom.editMeter(r.name, h('span', { className: 'name' }, r.name), amount(r)))); return; }
    ui.meters.replaceChildren(...[...list, ...rows.filter((r) => r.name === UNSORTED)].map((r) => (r.name === UNSORTED
      ? h('span', { className: 'meter unsure' }, h('span', { className: 'name' }, 'לסיווג'), ' ', amount({ done: r.done + r.now }), ' ', h('small', {}, 'לחיצה לסיווג'))
      // Courses being taken now are shown too: classifying one of them must be seen here.
      : h('span', { className: 'meter' }, nameOf(r, 'top', 'span'), ' ', amount(r), ' ', track(r), r.now ? h('small', {}, ltr(`+${num(r.now)}`), ' בלימודים') : ''))));
  }

  // Changes how one course is counted, once "שמור" is pressed. Splitting is rare, so it is
  // offered only after a choice.
  const drafts = new Map(); // chosen but not saved yet, by course
  function sorter(c, sap, changed) {
    const box = h('div', { className: 'sorter' });
    const label = (el) => el?.getAttribute('aria-label');
    const status = h('span', { className: 'saved', role: 'status' });
    const redraw = () => {
      const at = label(root.activeElement);
      draw();
      hold([...box.querySelectorAll('select,button')].find((x) => [label(x), words.t(label(x))].includes(at)) || (at && box.querySelector('select')));
    };
    const set = (value, again = true) => {
      if (value === (ownSort(c) || '')) drafts.delete(c.id); else drafts.set(c.id, value);
      status.textContent = '';
      if (again) redraw();
    };
    const save = async () => {
      const value = drafts.get(c.id), sorted = { ...prefs.sorted };
      if (value) sorted[c.id] = value; else delete sorted[c.id];
      try { await chrome.storage.local.set({ sorted }); } catch { status.textContent = 'השמירה נכשלה'; return; }
      prefs.sorted = sorted;
      cloud.touch();
      drafts.delete(c.id);
      redraw();
      status.textContent = 'נשמר';
      changed();
    };
    function draw() {
      const draft = drafts.has(c.id), own = draft ? drafts.get(c.id) : ownSort(c), kind = own?.kind || own || '';
      let split = own && typeof own === 'object' ? own : null;
      const list = (name, value, options, picked) => {
        const el = h('select', { 'aria-label': `${name}: ${c.name}`, onchange: () => picked(el.value) }, ...options.map(([v, text]) => h('option', { value: v }, text)));
        el.value = value;
        return el;
      };
      const others = (k) => sections().filter((s) => s !== k);
      const main = list('סיווג', kind, [['', sap && sap !== DEPENDS ? graduate() ? `${sap} (לפי שם הקורס)` : `${sap} (לפי SAP)` : 'בחירת סיווג'], ...sections().map((s) => [s, s])],
        (v) => set(v && split ? { ...split, kind: v, to: split.to === v ? others(v).at(-1) : split.to } : v));
      const rest = h('small', { className: 'rest' });
      const left = () => { if (split) rest.textContent = `היתר, ${num(c.points - split.n)} נק"ז: ${split.kind}`; };
      left();
      const part = split && h('input', { type: 'number', min: 0.5, max: c.points - 0.5, step: 0.5, value: split.n, 'aria-label': `נק"ז בסיווג הנוסף: ${c.name}`, oninput: () => {
        const n = Number(part.value);
        keep.hidden = !(n > 0 && n < c.points);
        if (keep.hidden) { rest.textContent = `צריך להיות בין 0 ל-${num(c.points)}`; return; }
        split = { ...split, n };
        left();
        set(split, false);
      } });
      const keep = h('button', { className: 'pill primary', hidden: !draft, 'aria-label': `שמור: ${c.name}`, onclick: save }, 'שמור');
      if (!draft && own && !status.textContent) status.textContent = 'נשמר';
      box.replaceChildren(main, keep, status, ...(split
        ? [h('button', { className: 'pill', 'aria-label': `ביטול הפיצול: ${c.name}`, onclick: () => set(split.kind) }, 'ביטול הפיצול'), h('span', { className: 'split' }, 'מתוכו', part, 'נק"ז', list('סיווג נוסף', split.to, others(split.kind).map((s) => [s, s]), (to) => set({ ...split, to })), rest)]
        : kind && c.points > 0.5 ? [h('button', { className: 'pill', 'aria-label': `פיצול הנק"ז: ${c.name}`, onclick: () => set({ kind, to: others(kind).at(-1), n: Math.max(0.5, Math.floor(c.points) / 2) }) }, 'פיצול הנק"ז')] : []));
    }
    draw();
    return box;
  }

  function degree() {
    head('הנק"ז שלי', false);
    const p = progress();
    if (!p) {
      return [semError ? semesterStatus() : earnedError ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הנק"ז מ-SAP. ', h('button', { className: 'pill', onclick: () => { earnedError = false; sync(); render(); } }, 'ניסיון נוסף'))
        : h('p', { className: 'soft' }, 'מביא את הנק"ז והסיווג מ-SAP...')];
    }
    const mineToo = (k) => k.startsWith('advanced ') === !!p.advanced; // the numbers of the degree on the screen
    const reset = h('button', { className: 'pill soft-fill', onclick: () => { prefs.needs = Object.fromEntries(Object.entries(prefs.needs).filter(([k]) => !mineToo(k))); store({ needs: prefs.needs }); render(); } }, p.advanced ? 'חזרה למספרים של הכללים' : 'חזרה למספרים של הקטלוג');
    const corrected = () => { reset.hidden = !p.source || !Object.keys(prefs.needs).some(mineToo); };
    corrected();
    const line = (r, key) => {
      const shown = h('span', { className: 'sum' });
      const bar = h('span');
      const draw = () => {
        shown.replaceChildren(amount(r), r.now ? h('small', {}, `ועוד ${num(r.now)} בלימודים`) : '');
        bar.replaceChildren(track(r, 'degree'));
      };
      draw();
      const need = h('input', { type: 'number', min: 0, max: 400, step: 0.5, value: r.need || '', placeholder: 'כמה?', 'aria-label': `נדרש: ${r.name}`, oninput: () => {
        r.need = Math.max(0, Number(need.value) || 0);
        if (need.value === '' || r.need === p.source?.needs[key]) { delete prefs.needs[p.needKey(key)]; r.need = p.source?.needs[key] || 0; } else prefs.needs[p.needKey(key)] = r.need;
        store({ needs: prefs.needs });
        corrected();
        draw();
        meters();
      } });
      return h('li', { className: key === 'total' ? 'whole' : '' }, nameOf(r, 'degree', 'b', 'name'), bar, shown, h('label', {}, 'נדרש', need));
    };
    const rows = h('ul', { className: 'degree' });
    const drawRows = () => { const x = progress(); rows.replaceChildren(line(x.total, 'total'), ...x.rows.filter((r) => x.sorted && r.name !== UNSORTED).map((r) => line(r, r.name))); };
    drawRows();
    const pickKind = (c) => h('li', {}, h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`)),
      sorter(c, sapKind(c, sems.current), () => { drawRows(); meters(); }));
    const x = p.advanced, link = (href, name) => h('a', { className: 'pill soft-fill', href, target: '_blank', rel: 'noopener noreferrer' }, name);
    return [
      ...(x ? [h('p', { className: 'soft' }, 'מה שהושלם מגיע מ-SAP. הנדרש הוא המינימום לפי הכללים של הטכניון, והפקולטה יכולה לדרוש יותר. אם שלך אחר, מתקנים את המספרים.'),
        h('label', { className: 'choice' }, 'המסלול', h('select', { 'aria-label': 'המסלול', onchange: (e) => { prefs.catalogue = e.target.value; store({ catalogue: prefs.catalogue }); meters(); render(); hold(ui.main.querySelector('.choice select')); } },
          ...x.routes.map(([name, list]) => h('optgroup', { label: name }, ...list.map(([id, route]) => h('option', { value: id, selected: id === x.id }, route))))))] : [h('p', { className: 'soft' }, 'מה שהושלם מגיע מ-SAP. ', p.catalogue
        ? h('span', {}, 'הנדרש לפי ', h('a', { href: p.catalogue.source, target: '_blank', rel: 'noreferrer' }, `קטלוג הטכניון ${p.catalogue.year}`), `, ${earned.programme.name}. אפשר לסיים לפי הקטלוג של השנה שבה התחלת או לפי קטלוג מאוחר יותר. אם שלך אחר, מתקנים את המספרים.`)
        : 'את הנדרש בתוכנית שלך לא מצאתי בצורה חד משמעית בקטלוג, אז כותבים אותו כאן פעם אחת והוא נשמר.')]),
      p.catalogue ? h('label', { className: 'choice' }, 'לפי איזה קטלוג', h('select', { 'aria-label': 'לפי איזה קטלוג', onchange: (e) => { prefs.catalogue = e.target.value; store({ catalogue: prefs.catalogue }); meters(); render(); hold(ui.main.querySelector('.choice select')); } },
        ...p.catalogue.years.map((y, i) => h('option', { value: y, selected: y === p.catalogue.year }, i ? y : `${y} (החדש ביותר)`)))) : '',
      rows,
      reset,
      h('p', { className: 'key' }, h('span', { className: 'full' }), 'הושלם', h('span', { className: 'part' }), 'בלימודים עכשיו'),
      x ? h('section', { className: 'where' }, h('h3', { className: 'section' }, 'מה עוד נדרש'), h('ul', { className: 'asks' }, ...x.steps.map((step) => h('li', {}, h('span', { className: 'name' }, step)))),
        h('p', { className: 'soft' }, 'CrackPie לא יודע מה מהרשימה הזו כבר הושלם.'), h('div', { className: 'actions' }, link(x.source, 'הדרישות באתר של בית הספר לתארים מתקדמים'),
          h('button', { className: 'pill soft-fill', onclick: () => go('audit') }, 'בדיקת גמר תואר'), h('button', { className: 'pill soft-fill', onclick: () => go('thesis') }, 'התזה שלי'))) : '',
      p.sorted ? '' : awaited(`kinds ${sems.current}`, 'מביא את הסיווג מ-SAP...', 'לא הצלחתי לקבל את המידע מ-SAP.'),
      ...(p.unsure.length ? [h('h3', { className: 'section' }, 'קורסים ש-SAP לא מסווג'), h('p', { className: 'soft' }, 'בוחרים סיווג ולוחצים "שמור". הוא נשמר בדפדפן שלך ונספר בסרגל.'), h('ul', { className: 'asks' }, ...p.unsure.map(pickKind))] : []),
      ...(p.sure.length ? [h('details', { className: 'more' }, h('summary', {}, h('span', { className: 'name' }, 'שינוי הסיווג של שאר הקורסים'), icon('M6 9l6 6 6-6')),
        h('p', { className: 'soft' }, x ? 'SAP לא מסווג קורסים של תואר מתקדם, ולכן הסיווג כאן הוא לפי שם הקורס. אם קורס נחשב לך אחרת, בוחרים כאן ולוחצים "שמור".' : 'ברירת המחדל היא הסיווג של SAP. אם קורס נחשב לך אחרת, בוחרים כאן ולוחצים "שמור".'), h('ul', { className: 'asks' }, ...p.sure.map(pickKind)))] : []),
      cloud.card(),
    ];
  }

  // ---- registration windows, as SAP publishes them for this student ----
  const isChanges = (w) => /שינויים/.test(w.name);
  const when = (d) => `${d.toLocaleDateString(words.locale(), { weekday: 'long', day: 'numeric', month: 'long' })} בשעה ${d.toLocaleTimeString(words.locale(), { hour: '2-digit', minute: '2-digit' })}`;
  function countdown(to) {
    const box = h('span', { className: 'clock', role: 'timer', 'aria-label': 'הזמן שנותר' });
    const tick = () => {
      const left = Math.max(0, Math.floor((to - Date.now()) / 1000));
      const parts = [[Math.floor(left / 86400), 'ימים'], [Math.floor(left / 3600) % 24, 'שעות'], [Math.floor(left / 60) % 60, 'דקות'], [left % 60, 'שניות']];
      box.replaceChildren(...parts.map(([n, unit]) => h('span', {}, h('b', {}, String(n).padStart(2, '0')), h('small', {}, unit))));
      if (left) return;
      clearInterval(timer);
      setTimeout(soft, 1000);
    };
    const timer = setInterval(() => { if (box.isConnected) tick(); else clearInterval(timer); }, 1000);
    tick();
    return box;
  }
  // Where registering is possible now: the semester on screen if its window is open, or else the first that is.
  function openSemester() {
    const now = Date.now(), open = (periods || []).filter((w) => w.from <= now && w.to > now && sems.list.some((s) => s.id === w.sem)).sort((a, b) => a.from - b.from);
    return (open.find((w) => w.sem === semId) || open[0])?.sem || '';
  }
  // The window that matters now: an open one, or else the next. On the home page, of any semester.
  function period(anywhere) {
    if (!periods) return '';
    const now = Date.now();
    const mine = periods.filter((w) => anywhere || w.sem === semId);
    const next = mine.filter((w) => w.to > now).sort((a, b) => (a.from > now) - (b.from > now) || a.from - b.from)[0];
    const semester = (w) => sems.list.find((s) => s.id === w.sem)?.name || '';
    if (next) {
      const open = next.from <= now;
      const title = [next.name, semester(next)].filter(Boolean).join(', ');
      if (isChanges(next) && !open) return h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('p', {}, `נפתחת ב${when(next.from)}`)));
      return h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('p', {}, open ? `פתוח עד ${when(next.to)}` : `נפתח ב${when(next.from)}`)),
        h('div', {}, h('small', {}, open ? 'נסגר בעוד' : 'נפתח בעוד'), countdown(open ? next.to : next.from)),
        open && anywhere && sems.list.some((s) => s.id === next.sem) ? h('button', { className: 'pill primary', onclick: () => { pickSemester(next.sem); go('register'); } }, 'לרישום') : '');
    }
    // Registration ended, and SAP has not published the changes period yet.
    const last = mine.filter((w) => sems.list.some((s) => s.id === w.sem && s.end > now)).sort((a, b) => b.to - a.to)[0];
    if (last && !isChanges(last)) return h('p', { className: 'notice' }, `הרישום${semester(last) ? ` ל${semester(last)}` : ''} נסגר. מועד תקופת השינויים עוד לא פורסם ב-SAP, וכשיפורסם הוא יופיע כאן.`);
    return anywhere ? h('p', { className: 'notice' }, 'אין כרגע חלון רישום מתוכנן ב-SAP. כשיפורסם, תופיע כאן ספירה לאחור.') : '';
  }

  const semesterFailed = () => (syncError ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הקורסים שלך מ-SAP. ', h('button', { className: 'pill', onclick: () => { sync(); render(); } }, 'ניסיון נוסף')) : '');

  let yearly = null; // year.js, which also knows the drawing of the day
  // "Good morning", the student's name, faculty and programme: on the home screen only.
  let full = '', named = false, asking = null;
  // The name is the first thing asked of SAP. Right after sign-in SAP may not answer yet, so it is asked again
  // when the semesters arrive and when the credits do. Only then the portal's own header is good enough.
  async function readName(last = false) {
    for (let i = 0; i < (last ? 2 : 1) && !full; i++) await (asking ||= api.studentName().catch(() => '').then((name) => { full ||= name; asking = null; }));
    if (last) full ||= welcomed();
    if (named || !(full || last)) return;
    named = true;
    soft();
    latinName();
  }
  // In the other languages the name is in Latin letters, when SAP or the portal's header has it so.
  // Otherwise the student can write it, and it is kept in this browser only.
  const LATIN = /^[\p{Script=Latin}\p{M}'’.\- ]{2,60}$/u;
  let latin = null, asked = false, naming = false;
  async function latinName() {
    if (asked || words.lang() === 'he') return;
    asked = true;
    const fits = (x) => LATIN.test(x);
    latin = [await api.latinName().catch(() => ''), full, welcomed()].find(fits) || '';
    if (!latin) {
      latin = [await api.studentName('EN').catch(() => '')].find(fits) || ''; // else the student can write it
      api.studentName().catch(() => {}); // SAP remembers the last language it was asked in: back to Hebrew
    }
    soft();
  }
  function ownName() {
    if (words.lang() === 'he' || (latin !== '' && !prefs.nameLatin)) return ''; // what was written before can always be changed, or emptied for SAP's own
    if (!naming) return h('button', { className: 'pill soft-fill', onclick: () => { naming = true; render(); ui.main.querySelector('.naming input').focus(); } }, prefs.nameLatin ? 'שינוי השם באנגלית' : 'הוספת השם שלי באנגלית');
    const input = h('input', { type: 'text', maxLength: 60, value: prefs.nameLatin, 'aria-label': 'השם שלי באנגלית', autocomplete: 'off', dir: 'auto' });
    return h('form', { className: 'naming', onsubmit: (e) => { e.preventDefault(); prefs.nameLatin = input.value.replace(/\s+/g, ' ').trim(); store({ nameLatin: prefs.nameLatin }); naming = false; render(); } },
      input, h('button', { className: 'pill primary' }, 'שמירה'), h('button', { className: 'pill', type: 'button', onclick: () => { naming = false; render(); } }, 'ביטול'));
  }
  // The greeting is in the handwriting of Yael Leibushor, from the memorial project Ot Hayim. A font
  // cannot be declared inside a shadow root, and as bytes it does not depend on the portal's policy.
  // Arabic, Russian and French have handwriting of their own, all under the Open Font License.
  const HANDS = { he: ['OH Yael Leibushor', 'OHYaelLeibushor2.0-Regular'], ar: ['Playpen Sans Arabic', 'PlaypenSansArabic-Regular'], ru: ['Caveat', 'Caveat-Cyrillic'], fr: ['Playwrite FR Moderne', 'PlaywriteFRModerne-Regular'] };
  const written = new Set();
  async function handwriting(lang = 'he') {
    if (!HANDS[lang] || written.has(lang) || (web && lang !== 'he')) return;
    written.add(lang);
    const [family, file] = HANDS[lang];
    try {
      const bytes = web ? web.font : await (await fetch(chrome.runtime.getURL(`fonts/${file}.woff2`))).arrayBuffer();
      document.fonts.add(await new FontFace(family, bytes).load());
    } catch { /* the greeting stays in the regular font */ }
  }

  // The text itself: IBM Plex Sans, drawn for Hebrew, Latin, Arabic and Cyrillic together. Each script is brought when it is needed.
  const PLEX = { hebrew: 'U+0590-05FF,U+20AA,U+FB1D-FB4F', latin: 'U+0000-02FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212', arabic: 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC', cyrillic: 'U+0400-04FF,U+2116' };
  async function plex(script) {
    if (written.has(script) || (web && !web.plex[script])) return;
    written.add(script);
    await Promise.all(['400', '600'].map(async (weight) => {
      try {
        const bytes = web ? web.plex[script][weight] : await (await fetch(chrome.runtime.getURL(`fonts/Plex-${script}-${weight}.woff2`))).arrayBuffer();
        document.fonts.add(await new FontFace('CrackPie Plex', bytes, { weight, unicodeRange: PLEX[script] }).load());
      } catch { /* the font of the system */ }
    }));
  }

  // ---- languages: words.js translates whatever is shown ----
  // SAP's own texts arrive in English a little after the Hebrew (tongue.js), and what is on the screen changes in its place.
  let reworded = 0, noted = 0;
  function reword() {
    if (reworded) return;
    reworded = setTimeout(() => { reworded = 0; words.fresh(); if (root && words.lang() !== 'he') words.walk(root); }, 250);
  }
  function note(names) { // only what the catalogue says, which is the same for every student
    prefs.english = names;
    clearTimeout(noted); noted = setTimeout(() => store({ english: prefs.english }), 3000);
  }
  function speak() {
    words.use(prefs.lang); sapWords.use(words.lang());
    if (!host) return;
    handwriting(); // the names of the students are in Hebrew
    handwriting(words.lang());
    for (const script of ['hebrew', 'latin', { ar: 'arabic', ru: 'cyrillic' }[words.lang()]]) if (script) plex(script);
    for (const el of [ui.panel, ui.dialog, ui.pick]) { el.dir = words.dir(); el.lang = words.lang(); }
    ui.lang.value = ui.phonelang.value = words.lang();
    words.walk(root);
  }
  function setLanguage(lang) {
    prefs.lang = lang;
    store({ lang });
    speak();
    for (const [id, box] of frames) if (/sap-language=/.test(box.querySelector('iframe')?.src) && id !== app) { box.remove(); frames.delete(id); } // opened again in the new language
    inLanguage();
    if (named) latinName();
    render(); // dates are written by the language
  }
  function inLanguage() { if (words.lang() !== 'he') { api.english(); if (sems) syncKinds(sems.list.find((s) => s.id === sems.current)).catch(() => {}); } }
  const languages = (more = {}) => {
    const el = h('select', { 'aria-label': 'שפה', onchange: () => setLanguage(el.value), ...more }, ...Object.entries(words.LANGS).map(([id, [name]]) => h('option', { value: id, lang: id }, name)));
    el.value = words.lang();
    return el;
  };
  // When SAP does not say, the portal's own header does: "Welcome: name".
  const welcomed = () => {
    for (const el of document.querySelectorAll('span,div,td,a,li')) if (!el.childElementCount) {
      const name = /^\s*(?:Welcome|ברוכים הבאים|ברוך הבא|ברוכה הבאה)[\s:,]+([\p{L}'\- ]{2,40}?)\s*$/u.exec(el.textContent)?.[1];
      if (name) return name.trim();
    }
    return '';
  };
  let doodle = null, line = null, why = '', greeted = false; // drawn on every entrance to the home screen, and typed on the first one only
  function greeting() {
    const hour = new Date().getHours(), hebrew = words.lang() === 'he';
    const [text, kind] = hour >= 5 && hour < 12 ? ['בוקר טוב', 'morning'] : hour >= 12 && hour < 17 ? ['צהריים טובים', 'noon'] : hour >= 17 && hour < 21 ? ['ערב טוב', 'evening'] : ['לילה טוב', 'night'];
    // In another language the Hebrew name waits until it is known that there is no other.
    const sure = hebrew ? named : !!prefs.nameLatin || latin !== null, name = hebrew ? full : prefs.nameLatin || latin || (sure ? full : '');
    return { ...(yearly.drawing() || { kind }), sure, text: name ? `${text}, ${name}` : text };
  }
  // When the drawing is done the greeting is typed beside it, one letter after another. If the name is
  // still on its way the typing waits for it. Screen readers have the whole line from the start.
  function writing(drawing) {
    const whole = h('i'), typed = h('i', { className: 'typed', 'aria-hidden': 'true' }), still = calm.matches || greeted, box = h('b', { className: still ? '' : 'typing' }, whole, typed);
    let start = 0, shown = '', timer = 0, tell;
    const written = still ? drawing.done : new Promise((done) => { tell = done; });
    const next = (ms) => { clearTimeout(timer); timer = setTimeout(step, ms); };
    function step() {
      if (line?.box !== box) return; // the screen was left
      const { text, sure } = greeting(), goal = words.t(text), now = performance.now();
      if (whole.dataset.text !== text) { whole.dataset.text = text; whole.textContent = text; }
      if (still) return;
      if (!drawing.isConnected) { next(30); return; } // it plays only once it is on the page
      if (!start && drawing.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) { next(40); return; }
      start ||= now;
      if (!goal.startsWith(shown)) shown = goal; // another language or another name: at once
      else if (shown !== goal) shown = [...goal].slice(0, [...shown].length + 1).join('');
      const done = shown === goal && (sure || now - start > 8000);
      if (done) { greeted = true; tell(); }
      box.classList.toggle('typing', !done);
      typed.textContent = done ? '' : shown;
      if (!done) next(shown === goal ? 120 : 65);
      else if (!sure) next(500); // a name that is very late is still added
    }
    return { box, step, written };
  }
  function hello() {
    const { kind, name, fast } = greeting(), day = [kind, name, fast?.end, fast?.eve].join(); // two holidays can share a drawing
    if (doodle?.dataset.day !== day) { // first in the line, so it stays in place when the name arrives; kept between drawings, so new data does not start it over
      doodle = CrackPieDoodles(kind, calm.matches);
      doodle.dataset.day = day;
      line = writing(doodle);
      why = '';
      if (name) { // the reason for a special drawing. Its place is kept, and it appears when the greeting is written
        const note = why = h('div', { className: 'occasion' }, h('strong', {}, name), ...(fast ? [h('span', {}, 'צום קל לצמים'), h('span', {}, `${fast.eve ? 'צאת הצום בחיפה מחר' : 'צאת הצום בחיפה'}: ${fast.end}`)] : []));
        line.written.then(() => note.classList.add('shown'));
      }
    }
    line.step();
    const { faculties = [], tracks = [] } = earned || {};
    return h('div', { className: 'hello' }, h('div', { className: 'greeting' }, doodle, line.box), why, ownName(),
      faculties.length ? h('span', {}, `הפקולטה: ${faculties.join(', ')}`) : '',
      tracks.length ? h('span', {}, `מסלול הלימודים: ${tracks.join(', ')}`) : '',
      ...faculties.map((name) => h('a', { className: 'pill soft-fill', href: api.facultySite(name), target: '_blank', rel: 'noopener noreferrer' }, faculties.length > 1 ? `לאתר הפקולטה: ${name}` : 'לאתר הפקולטה')),
      h('small', {}, 'באתר נעשה שימוש בגופן "יעל לייבושור" מתוך ', h('a', { href: 'https://www.ot-hayim.co.il/', target: '_blank', rel: 'noreferrer' }, 'אות.חיים'), ' מיזם הנצחה בכתב ידם.'));
  }

  function home() {
    head('הקורסים שלי', true);
    const ways = mobile.small.matches ? h('div', { className: 'actions' }, h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'חיפוש קורס'), h('button', { className: 'pill soft-fill', onclick: () => go('register') }, 'לרישום')) : '';
    const s = sem();
    const mine = plan();
    const lost = notCompleted();
    if (spoken.sem !== semId || !custom.arrange('home', ['credits']).length) spoken = { kind: '', pick: '', of: null, sem: semId }; // never hide courses with nothing on the screen that says so
    if (s && mine.length) {
      const parts = { window: () => period(true), credits: creditBar, courses: () => h('div', { className: 'list' }, ...mine.map((c) => { const card = courseCard(c); card.hidden = leftOut(c); return card; })), dropped: () => lost };
      return [semesterFailed(), cheese.home(), ways, ...custom.arrange('home', Object.keys(parts)).map((id) => parts[id]())];
    }
    return [
      s && custom.arrange('home', ['window']).length ? period(true) : '',
      semesterFailed(),
      s ? cheese.home() : '',
      ...(!s ? [semesterStatus()]
        : syncing ? [h('p', { className: 'soft' }, 'מביא את הקורסים שלך מ-SAP...')]
        : past() ? [lost ? '' : h('p', { className: 'empty' }, 'לא היית רשום לקורסים בסמסטר הזה.')]
        : [h('div', { className: 'empty' }, h('h3', {}, 'עוד אין קורסים בסמסטר הזה'),
          h('p', {}, 'חיפוש קורס מראה שעות, מרצים, מקומות פנויים וממוצעים, ומשם אפשר להוסיף אותו למערכת.'),
          h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'חיפוש קורס'))]),
      s && custom.arrange('home', ['dropped']).length ? lost : '',
    ];
  }

  // Courses of the semester that were cancelled, rejected or not passed, with what SAP says about each.
  function notCompleted() {
    const mine = plan().filter((c) => c.fromSap), failed = taken.filter((c) => c.sem === semId && c.code === '03');
    const all = [...(dropped[semId] || []).map((c) => ({ ...c, mark: failed.find((x) => x.id === c.id)?.mark })), ...failed.filter((c) => !(dropped[semId] || []).some((x) => x.id === c.id))]
      .filter((c, i, list) => !mine.some((m) => m.id === c.id) && list.findIndex((x) => x.id === c.id && x.status === c.status && x.reason === c.reason) === i);
    if (!all.length) return '';
    const day = (d) => d.toLocaleDateString(words.locale(), { day: 'numeric', month: 'long', year: 'numeric' });
    return h('section', {}, h('h3', { className: 'section' }, 'קורסים שלא הושלמו'), h('ul', { className: 'asks dropped' }, ...all.map((c) => h('li', {}, h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`)),
      h('span', { className: 'why' }, h('b', {}, c.status), c.reason ? h('small', {}, `סיבה: ${c.reason}`) : '', c.mark ? h('small', {}, `ציון ${c.mark}`) : '', c.at ? h('small', {}, `נרשם ב-${day(c.at)}`) : '')))));
  }

  // Everything that still waits for a registration, ready to be sent.
  function registration() {
    head('רישום', true);
    if (!sem()) return [semesterStatus()];
    if (past()) return [h('p', { className: 'empty' }, 'הסמסטר הזה הסתיים, ואין בו רישום.')];
    const waiting = plan().filter((c) => !c.fromSap), ready = waiting.filter((c) => c.group);
    const switching = plan().filter((c) => c.fromSap && c.sapGroup && c.group !== c.sapGroup && c.groupRequest);
    const pinned = (pins[semId] || []).filter((p) => !plan().some((c) => c.id === p.id));
    const row = (c, state, button) => {
      const need = h('small', { className: 'clash' });
      if (!c.fromSap) api.missing(sem(), c.id).then((ways) => { if (ways?.length) need.replaceChildren(...missingText(ways).map((x) => h('span', { className: 'block' }, x))); }, () => {});
      return h('li', { className: 'mine', style: hue(c.id) }, h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`), need), h('span', {}, state), button);
    };
    const open = period();
    return [
      open || (periods ? h('p', { className: 'notice' }, 'SAP לא מציג כרגע חלון רישום לסמסטר הזה. אפשר לבנות מערכת ולשמור אותה, ולשלוח כשהרישום ייפתח.') : ''),
      semesterFailed(),
      ...(waiting.length || switching.length ? [h('ul', { className: 'asks courses' },
        ...waiting.map((c) => row(c, c.group ? `קבוצה ${c.group}` : 'לא נבחרה קבוצה', c.group
          ? h('button', { className: 'pill soft-fill', onclick: () => register([c]), 'aria-label': `הרשמה ל${c.name}` }, 'הרשמה')
          : h('button', { className: 'pill soft-fill', onclick: () => { go('timetable'); picking = c.id; render(); }, 'aria-label': `בחירת קבוצה ל${c.name}` }, 'בחירת קבוצה'))),
        ...switching.map((c) => row(c, `מקבוצה ${c.sapGroup} לקבוצה ${c.group}`, h('button', { className: 'pill soft-fill', onclick: () => switchCourse(c), 'aria-label': `החלפת קבוצה ב${c.name}` }, 'החלפת קבוצה')))),
        ready.length > 1 ? h('button', { className: 'pill primary', onclick: () => register(ready) }, `הרשמה לכל ${ready.length} הקורסים`) : '']
        : [h('div', { className: 'empty' }, h('h3', {}, 'אין קורסים שממתינים לרישום'), h('p', {}, 'קורס שמוסיפים למערכת השעות מופיע כאן, עם הקבוצה שנבחרה.'),
          h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'לקטלוג הקורסים'))]),
      ...(pinned.length ? [h('h3', { className: 'section' }, 'נעוצים ב-SAP'), h('div', { className: 'list' }, ...pinned.map(courseCard))] : []),
    ];
  }

  // What the student kept for a registration.
  function pinnedList() {
    head('הנעוצים שלי', true);
    if (!sem()) return [semesterStatus()];
    const list = pins[semId];
    if (!list) return [awaited(`pins ${semId}`, 'מביא את הקורסים הנעוצים מ-SAP...', 'לא הצלחתי לקבל את הקורסים מ-SAP.')];
    if (!list.length) return [...cheese.status(sem()), h('div', { className: 'empty' }, h('h3', {}, 'אין קורסים נעוצים בסמסטר הזה'), h('p', {}, 'בקטלוג פותחים קורס ולוחצים "נעיצה ב-SAP", והוא נשמר כאן לקראת הרישום.'),
      h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'לקטלוג הקורסים'))];
    return [period(), ...cheese.status(sem()), h('p', { className: 'soft' }, past() ? 'הסמסטר הזה הסתיים.' : 'פותחים קורס כדי לבחור קבוצה, להירשם או להסיר את הנעיצה.'), h('div', { className: 'list' }, ...list.map(courseCard))];
  }

  // ---- exam rooms ----
  const needsTests = () => ['exams', 'today', 'more'].includes(view);
  // Read when the screen is opened, and never saved.
  function loadTests() {
    if (!sems || !studies()) return Promise.resolve();
    const load = api.myExams(going());
    load.then((x) => { tests = x; testsError = false; soft(); }, () => { testsError = true; soft(); });
    return load;
  }
  function examRooms() {
    head('חדרי בחינה', false, exportable && tests?.some((x) => x.end > Date.now()) ? h('button', { className: 'pill soft-fill', onclick: exportTests }, 'ייצוא ליומן') : '');
    if (!tests) {
      return [testsError ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את המבחנים מ-SAP. ', h('button', { className: 'pill', onclick: () => { testsError = false; loadTests(); render(); } }, 'ניסיון נוסף'))
        : sems ? h('p', { className: 'soft' }, 'מביא את המבחנים שלך מ-SAP...') : semesterStatus()];
    }
    const next = tests.filter((x) => x.end > Date.now());
    if (!next.length) return [h('div', { className: 'empty' }, h('h3', {}, 'אין מבחנים קרובים'), h('p', {}, 'מבחנים ובחני אמצע של הקורסים שלך יופיעו כאן כשיפורסמו ב-SAP.'))];
    const today = new Date().setHours(0, 0, 0, 0);
    const short = (d) => d.toLocaleDateString(words.locale(), { day: 'numeric', month: 'numeric' });
    return [
      testsError ? h('p', { className: 'notice' }, 'העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם.') : '',
      h('p', { className: 'soft' }, 'החדר מופיע כאן ברגע ש-SAP משבץ אותו, והוא עוד יכול להשתנות. כדאי לבדוק שוב ביום המבחן.'),
      h('ul', { className: 'exams' }, ...next.map((x) => {
        const days = Math.round((x.day - today) / 864e5);
        return h('li', { className: 'mine', style: hue(x.course) },
          h('div', { className: 'date' }, h('b', {}, String(x.day.getDate())), h('span', {}, x.day.toLocaleDateString(words.locale(), { month: 'long' }))),
          h('div', { className: 'what' }, h('span', { className: 'name' }, x.name), h('span', {}, x.kind),
            h('span', {}, `${x.day.toLocaleDateString(words.locale(), { weekday: 'long' })}, `, x.time ? ltr(`${x.time.from}-${x.time.to}`) : 'השעה עוד לא פורסמה', `, ${days ? days === 1 ? 'מחר' : `בעוד ${days} ימים` : 'היום'}`),
            x.signup && x.signup.to > Date.now() ? h('small', {}, `ההרשמה למבחן ב-SAP: ${short(x.signup.from)} עד ${short(x.signup.to)}`) : ''),
          h('div', { className: x.rooms.length ? 'room' : 'room none' }, ...(x.rooms.length ? x.rooms.flatMap((r) => {
            const p = buildings.get(r.name);
            return [h('b', {}, p ? p.building : ltr(r.name)), p ? h('span', {}, 'חדר ', ltr(p.room)) : '', r.extra ? h('small', {}, 'עם תוספת זמן') : ''];
          }) : ['החדר עוד לא פורסם'])));
      }))];
  }

  // The catalogue is found as it was left: the search, the filters, the length of the list and the place in it.
  let left = null, resume = null, length = 40;
  function settle() {
    if (resume) ui.panel.scrollTop = resume.scroll;
    resume = null;
  }
  const clearing = () => (faculty || only || tongue || order || ui.search.value ? h('button', { className: 'pill soft-fill', onclick: () => {
    faculty = only = tongue = order = ''; ui.search.value = ''; ui.panel.scrollTop = 0; render(); if (!touch.matches) ui.search.focus({ preventScroll: true });
  } }, 'ניקוי החיפוש והסינון') : '');
  function catalog() {
    const q = ui.search.value.trim();
    if (q.length > 1) return search(q);
    head(faculty || 'קטלוג קורסים', true, clearing());
    if (!sem()) return [semesterStatus()];
    return [courseBox((all, box) => {
      if (faculty || only || order) return listing(all, box);
      const count = new Map();
      for (const c of all) if (c.faculty) count.set(c.faculty, (count.get(c.faculty) || 0) + 1);
      box.replaceChildren(h('div', { className: 'faculties' }, ...[...count].sort((a, b) => a[0].localeCompare(b[0], 'he'))
        .map(([name, n]) => h('button', { onclick: () => intoFaculty(name) }, h('span', {}, name), h('span', { className: 'points' }, n === 1 ? 'קורס אחד' : `${n} קורסים`)))));
      settle();
    })];
  }

  function entries() {
    if (view === 'customize') return custom.editNav();
    const rest = custom.rest(), within = rest.some((e) => (e.link ? view === 'app' && app === e.id : view === e.view));
    return [...custom.nav().map(entry),
      h('button', { className: 'entry', 'aria-expanded': String(unfolded), 'aria-current': within && !unfolded ? 'page' : 'false', onclick: () => { unfolded = !unfolded; if (unfolded) custom.askTiles(); drawNav(); const side = ui.nav.parentElement, at = ui.nav.querySelector('[aria-expanded]'); if (unfolded) side.scrollTop += at.getBoundingClientRect().top - side.getBoundingClientRect().top - 10; at.focus({ preventScroll: true }); } }, icon(mobile.MORE.icon), h('span', {}, 'עוד'), icon('M6 9l6 6 6-6')),
      ...(unfolded ? [...rest.map(entry), custom.waiting()].filter(Boolean) : [])];
  }
  let unfolded = false; // "more" at the end of the side bar
  function drawNav() {
    if (!host) return;
    const held = ui.nav.contains(root.activeElement) && root.activeElement.textContent;
    ui.nav.replaceChildren(...entries());
    if (held) [...ui.nav.children].find((x) => x.textContent === held)?.focus({ preventScroll: true });
  }
  function entry(e) {
    return (e.link && !custom.inside(e.url)
      ? h('a', { className: 'entry', href: e.url, target: '_blank', rel: 'noopener noreferrer', title: 'נפתח בלשונית חדשה' }, icon(e.icon), h('span', {}, e.name))
      : h('button', { className: 'entry', 'aria-current': (e.link ? view === 'app' && app === e.id : view === e.view) ? 'page' : 'false', onclick: () => openEntry(e) }, icon(e.icon), h('span', {}, e.name)));
  }

  function semesterStatus() {
    return semError
      ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הסמסטרים מ-SAP. ', h('button', { className: 'pill', onclick: loadSemesters }, 'ניסיון נוסף'))
      : h('p', { className: 'soft' }, 'טוען סמסטרים...');
  }

  // ---- filters and sorting in the catalogue ----
  // The sections a course can count in: the student's own choice, or every version of the
  // plan. SAP does not mark free electives: they are the courses outside the plan.
  let refocus = ''; // the filter just used: drawing the list again replaces it
  const FREE = 'בחירה חופשית';
  const kindsOf = (c) => {
    const own = sortedAs(c)?.map(([name]) => name) || api.kinds(prefs.kinds[semId].courses[c.id]);
    return own.length ? own : [FREE];
  };
  function filters(all) {
    const ready = !studies() || !!prefs.kinds[semId];
    const choice = (label, value, options, set) => {
      const el = h('select', { 'aria-label': label, onchange: () => {
        set(el.value);
        resume = null;
        refocus = label;
        render();
      } }, ...options.map(([v, text]) => h('option', { value: v }, text)));
      el.value = value;
      return h('label', {}, label, el);
    };
    const inPlan = ready && studies() ? new Set(Object.values(prefs.kinds[semId].courses).flatMap((x) => api.kinds(x))) : new Set();
    const kinds = !studies() ? [] : [...(graduate() ? [FREE] : SECTIONS), ...[...inPlan].filter((k) => k !== 'אנגלית' && !(graduate() ? [FREE] : SECTIONS).includes(k))];
    const faculties = [...new Set(all.map((c) => c.faculty).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'he'));
    if (!ready) { // rarely: the first minute of a semester that was never opened
      const mine = turn;
      syncKinds(sem()).then(() => { if (mine === turn && view === 'catalog') render(); }, () => {});
    }
    return h('div', {}, h('div', { className: 'filters' },
      choice('פקולטה', faculty, [['', 'כל הפקולטות'], ...faculties.map((f) => [f, f])], (v) => { faculty = v; }),
      choice('סיווג', only, ready ? [['', 'כל הסיווגים'], ...[...kinds, TONGUE].map((k) => [k, k])] : [['', 'הסיווגים נטענים...']], (v) => { only = v; tongue = ''; }),
      choice('מיון', order, [['', 'ללא מיון'], ['up', 'ממוצע מנמוך לגבוה'], ['down', 'ממוצע מגבוה לנמוך']], (v) => { order = v; })),
    only === TONGUE ? tongues((faculty ? all.filter((c) => c.faculty === faculty) : all).map((c) => c.id), tongue, (v) => { tongue = v; resume = null; render(); }) : '');
  }
  // The averages' site has a file per course and no list of all, so only the courses of the
  // list on the screen are asked for, and the answers are kept for two weeks.
  const average = (id) => { const x = prefs.averages[id]; return x && Date.now() - x[1] < 14 * 864e5 ? x[0] : undefined; };
  async function loadAverages(list, wanted, progress) {
    const queue = list.filter((c) => average(c.id) === undefined), total = queue.length;
    let done = 0, failed = 0;
    if (!total) return 0;
    progress(0, total);
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (let c = queue.shift(); c && wanted(); c = queue.shift()) {
        try { prefs.averages[c.id] = [(await api.grades(c.id))[0]?.average || 0, Date.now()]; } catch { failed++; }
        progress(++done, total);
      }
    }));
    store({ averages: prefs.averages });
    return failed;
  }
  async function listing(all, box) {
    const mine = turn;
    let hits = faculty ? all.filter((c) => c.faculty === faculty) : all;
    if (only === TONGUE) {
      if (tongue) {
        const of = await api.languages(sem()).catch(() => null); // the bubble says it failed
        if (mine !== turn) return;
        if (of) hits = hits.filter((c) => of(c.id) === tongue);
      }
    } else if (only && prefs.kinds[semId]) hits = hits.filter((c) => kindsOf(c).includes(only));
    const notes = only === FREE ? [h('p', { className: 'soft' }, 'SAP לא מסמן קורסי בחירה חופשית. אלה הקורסים שלא מופיעים בתוכנית הלימודים שלך, ואלה שסיווגת כך.')] : [];
    if (!order) return results(hits, box, 40, notes);
    const bar = h('progress', { max: 1, value: 0, 'aria-label': 'טעינת ממוצעים' }), text = h('span');
    const failed = await loadAverages(hits, () => mine === turn, (n, total) => {
      if (mine !== turn) return;
      if (!bar.isConnected) box.replaceChildren(h('p', { className: 'soft loading', 'aria-live': 'off' }, text, bar));
      bar.value = n / total;
      text.textContent = `מביא ממוצעים: ${n} מתוך ${total}`;
    });
    if (mine !== turn) return;
    const known = hits.filter((c) => average(c.id)), rest = hits.filter((c) => !average(c.id));
    known.sort((a, b) => (average(a.id) - average(b.id)) * (order === 'up' ? 1 : -1));
    if (known.length) notes.push(h('p', { className: 'soft' }, 'לפי הממוצע בסמסטר האחרון שיש עליו נתונים.', rest.length ? ` ${rest.length === 1 ? 'קורס אחד בלי ממוצע מופיע' : `${rest.length} קורסים בלי ממוצע מופיעים`} בסוף.` : ''));
    if (failed) notes.push(h('p', { className: 'notice' }, `${failed === 1 ? 'ממוצע אחד לא נטען' : `${failed} ממוצעים לא נטענו`}. `, h('button', { className: 'pill', onclick: render }, 'ניסיון נוסף')));
    results([...known, ...rest], box, 40, notes);
  }

  // The filters need the list of courses, so they are drawn together with it.
  function courseBox(fill) {
    const top = h('div'), inner = h('div', { 'aria-live': 'polite' }, h('p', { className: 'soft' }, 'טוען קורסים...')), whole = h('div', {}, top, inner);
    const mine = turn;
    api.courses(sem()).then((all) => { if (mine !== turn) return;
      if (faculty && !all.some((c) => c.faculty === faculty)) { faculty = ''; render(); return; } // not in this semester
      top.replaceChildren(filters(all));
      if (refocus) hold([...top.querySelectorAll('select')].find((x) => x.getAttribute('aria-label') === refocus));
      refocus = '';
      fill(all, inner);
      arrive(inner, mine);
    }, () => { if (mine === turn) inner.replaceChildren(h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הקורסים מ-SAP. ', h('button', { className: 'pill', onclick: render }, 'ניסיון נוסף'))); });
    return whole;
  }
  function results(hits, box, shown = 40, notes = []) {
    if (resume) shown = resume.length;
    length = shown;
    box.replaceChildren(...notes, h('p', { className: 'soft' }, hits.length === 1 ? 'תוצאה אחת' : `${hits.length} תוצאות`),
      hits.length ? h('div', { className: 'list' }, ...hits.slice(0, shown).map(courseCard)) : '',
      hits.length > shown ? h('button', { className: 'pill soft-fill', onclick: () => results(hits, box, shown + 80, notes) }, 'הצגת עוד קורסים') : '');
    settle();
    if (unfold && box.querySelector('details')) { box.querySelector('details').open = true; unfold = ''; }
  }
  function search(q) {
    head('תוצאות חיפוש', true, clearing());
    if (!sem()) return [semesterStatus()];
    const parts = q.toLowerCase().split(/\s+/);
    return [courseBox((all, box) => listing(all.filter((c) => parts.every((w) => `${c.id} ${c.name} ${sapWords.also(c.name)}`.toLowerCase().includes(w))), box))];
  }

  // All the groups of a course, with hours, staff, free places and clashes.
  function groupList(c, chose) {
    const semester = sem();
    const box = h('div', {}, h('p', { className: 'soft' }, 'טוען קבוצות...'));
    const free = api.places(semester, c.id);
    free.catch(() => {});
    const row = (g, list) => {
      const mine = plan().find((x) => x.id === c.id);
      const chosen = mine?.group === g.group;
      const clash = past() ? [] : clashes(c.id, g.events);
      const seats = h('span', { className: 'seats' });
      if (!past()) free.then((all) => {
        const p = all.get(g.key);
        if (!p) return;
        seats.classList.toggle('full', !p.free);
        seats.append(p.free ? h('b', {}, p.free === 1 ? 'מקום פנוי אחד' : `${p.free} מקומות פנויים`) : h('b', {}, 'אין מקום פנוי'), ` מתוך ${p.total}`,
          p.waiting ? `, ${p.waiting} בהמתנה` : '');
      }, () => { seats.textContent = 'המקומות הפנויים לא נטענו'; });
      return h('div', { className: 'group' },
        h('h3', {}, `קבוצה ${g.group}`, mine?.fromSap && mine.sapGroup === g.group ? h('small', {}, 'רשום ב-SAP') : ''),
        h('div', { className: 'events' }, ...g.events.map((e) => h('div', { className: 'event' },
          h('b', {}, e.type),
          h('span', {}, ...(e.times.length ? e.times.flatMap((t, i) => [i ? ', ' : '', `${api.DAYS[t.day]} `, ltr(`${t.from}-${t.to}`)]) : [e.text || 'אין שעות'])),
          h('span', {}, e.staff.join(', ') || 'סגל לא פורסם'))),
        clash.length ? h('span', { className: 'clash' }, `חופף עם ${clash.join(', ')}`) : '', seats),
        past() || !studies() ? '' : h('div', { className: 'take' }, h('button', {
          className: chosen ? 'pill' : 'pill primary', disabled: chosen, 'aria-label': `קבוצה ${g.group}: ${chosen ? 'במערכת' : 'הוספה למערכת'}`,
          onclick: () => { choose(c, g); show(list); chose(); },
        }, chosen ? 'במערכת' : 'הוספה למערכת'), chosen ? sendGroup(mine) : ''));
    };
    const show = (list) => box.replaceChildren(...(list.length ? list.map((g) => row(g, list)) : [h('p', { className: 'soft' }, 'SAP לא פרסם עדיין קבוצות לקורס בסמסטר הזה.'),
      !past() && studies() && !plan().some((x) => x.id === c.id) ? h('button', { className: 'pill soft-fill', onclick: () => { put(c, {}); show(list); chose(); } }, 'שמירה בתכנון') : '']));
    const load = () => api.groups(semester, c.id).then(show, () => box.replaceChildren(h('p', {}, 'לא הצלחתי לטעון את הקבוצות. ', h('button', { className: 'pill', onclick: load }, 'ניסיון נוסף'))));
    load();
    return box;
  }
  const choose = (c, g) => put(c, { group: g.group, key: g.key, events: g.events });

  const shortDay = (d) => d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric' });
  // The addresses in what SAP wrote can be pressed. Nothing else in it is more than text.
  const linked = (text) => text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]])/).map((x, i) => (i % 2 ? h('a', { href: x, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr' }, x) : x));
  function courseCard(c) {
    const semester = sem();
    const body = h('div', { className: 'body' });
    const tag = h('span', { className: 'tag' });
    const about = h('small', { title: Object.values(prefs.kinds[semId]?.courses[c.id] || {}).flat().join('\n') });
    const describe = () => about.replaceChildren(ltr(c.id), kindOf(c) ? `, ${kindOf(c)}` : '', c.faculty ? `, ${c.faculty}` : '');
    describe();
    const label = () => {
      const p = plan().find((x) => x.id === c.id);
      tag.hidden = !p;
      card.classList.toggle('mine', !!p);
      card.style.cssText = p ? hue(c.id) : '';
      const switching = p?.fromSap && p.sapGroup && p.group !== p.sapGroup;
      tag.textContent = p ? [p.fromSap ? p.status || 'מ-SAP' : 'בתכנון', p.fromSap && p.sapGroup ? `קבוצה ${p.sapGroup}` : p.group ? `קבוצה ${p.group}` : p.fromSap && syncing ? 'הקבוצה נטענת' : 'לא נבחרה קבוצה',
        switching ? `בתכנון ${p.group}` : ''].filter(Boolean).join(', ') : '';
    };
    let loaded = false;
    const card = h('details', {
      className: 'course', 'data-id': c.id, ontoggle: () => {
        if (!card.open || loaded) return;
        loaded = true;
        fill();
      },
    }, h('summary', {}, h('span', { className: 'name' }, c.name, about), tag,
      order && view === 'catalog' ? h('span', { className: 'avg' }, ...(average(c.id) ? ['ממוצע ', h('b', {}, average(c.id).toFixed(1))] : ['אין ממוצע'])) : '', h('span', { className: 'points' }, `${num(c.points)} נק"ז`), icon('M6 9l6 6 6-6')), body);
    label();

    function fill() {
      const grades = h('div', { className: 'fact' }, h('h3', {}, 'ממוצע הקורס'), h('span', { className: 'soft' }, 'טוען...'));
      const exams = h('div', { className: 'fact' }, h('h3', {}, 'מבחנים'), h('span', { className: 'soft' }, 'טוען...'));
      const actions = h('div', {}, courseActions(c));
      const kind = h('div', { className: 'fact' }, h('h3', {}, 'סיווג הנק"ז'), sorter(c, sapKind(c), () => {
        describe();
        meters();
        ui.main.querySelector('ul.kinds')?.replaceWith(kindSummary(plan()));
      }));
      const warn = h('div', { role: 'status' }), about = h('div', { className: 'facts' }), notes = h('div');
      if (!past() && studies()) api.missing(semester, c.id).then((ways) => { if (ways?.length) warn.replaceChildren(h('div', { className: 'notice needs' }, ...missingText(ways).map((x) => h('p', {}, x)))); }, () => {});
      const tell = () => api.details(semester, c.id).then((x) => {
        const fact = (title, text) => (text ? h('div', { className: 'fact' }, h('h3', {}, title), h('bdi', {}, text)) : '');
        about.replaceChildren(...[fact(x.staff.length > 1 ? 'מרצים אחראים' : 'מרצה אחראי', x.staff.join(', ')), fact('שפת ההוראה', x.language)].filter(Boolean));
        const said = (title, text) => (text ? h('div', { className: 'said' }, h('h3', {}, title), h('p', { className: 'lines', dir: 'auto' }, ...linked(text))) : '');
        const syllabus = h('p', { className: 'lines said', dir: 'auto', hidden: true }, x.syllabus);
        const press = h('button', { className: 'pill soft-fill', 'aria-expanded': 'false', onclick: () => { syllabus.hidden = !syllabus.hidden; press.setAttribute('aria-expanded', String(!syllabus.hidden)); press.textContent = syllabus.hidden ? 'סילבוס' : 'סגירת הסילבוס'; } }, 'סילבוס');
        notes.replaceChildren(...[said('הערה לסמסטר', x.semesterNote), said('הערות לקורס', x.note), ...(x.syllabus ? [h('div', { className: 'actions' }, press), syllabus] : [])].filter(Boolean));
      }, () => notes.replaceChildren(h('p', { className: 'soft' }, 'פרטי הקורס לא נטענו. ', h('button', { className: 'pill', onclick: tell }, 'ניסיון נוסף'))));
      tell();
      body.replaceChildren(warn, actions, h('div', { className: 'facts' }, grades, exams, studies() ? kind : ''), about, notes, groupList(c, () => { label(); actions.replaceChildren(courseActions(c)); }));
      const set = (el, ...kids) => el.replaceChildren(el.firstChild, ...kids);
      const failed = (el) => () => set(el, 'לא הצלחתי לטעון');
      api.grades(c.id).then((g) => set(grades, ...(g.length ? [
        h('b', { className: 'big' }, g[0].average.toFixed(1)), ` ${g[0].semester}`,
        h('ul', {}, ...g.slice(0, 6).map((x) => h('li', {}, h('b', {}, x.average.toFixed(1)),
          ` ${x.semester}${x.kind ? `, ${x.kind}` : ''}${x.staff ? `, ${x.staff}` : ''}`))),
      ] : ['אין נתונים במאגר']))).catch(failed(grades));
      api.exams(semester, c.id).then((x) => set(exams, h('ul', {}, ...x.mid.map((m) => h('li', {}, `${m.name}: `, m.day || 'לא פורסם')), h('li', {}, 'מועד א: ', x.a || 'לא פורסם'), h('li', {}, 'מועד ב: ', x.b || 'לא פורסם'), ...x.signup.map((w) => h('li', {}, `הרשמה ל${w.name}: `, ltr(`${shortDay(w.from)}-${shortDay(w.to)}`)))))).catch(failed(exams));
    }
    return card;
  }

  // The timetable is also where one is built: the groups of the course being picked are
  // shown in their hours, and choosing one moves on to the next course without a group.
  function timetable() {
    head('מערכת השעות שלי', true, exportable && sem() && !past() && plan().some((c) => meetings(c).length) ? h('button', { className: 'pill soft-fill', onclick: exportLessons }, 'ייצוא ליומן') : '');
    if (!sem()) return [semesterStatus()];
    const mine = plan();
    if (!mine.length) {
      return [semesterFailed(), h('div', { className: 'empty' }, h('h3', {}, 'המערכת לסמסטר הזה ריקה'),
        ...(past() ? [] : [h('p', {}, 'בוחרים קורסים בקטלוג, ואז מתאימים לכל אחד קבוצה. התכנון נשמר לבד.'), h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'לקטלוג הקורסים')]))];
    }
    const course = !past() && mine.find((c) => c.id === picking);
    const grid = h('div', {}, ...board());
    const missing = mine.filter((c) => !meetings(c).length && c.group);
    const done = mine.filter((c) => c.group).length;
    if (course) {
      const mineTurn = turn;
      Promise.all([api.groups(sem(), course.id), api.places(sem(), course.id).catch(() => new Map())])
        .then(([list, places]) => { if (mineTurn === turn) { grid.replaceChildren(...board(course, list, places)); if (mineTurn === entered) grid.querySelectorAll('.slot').forEach((x) => move(x, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260 })); } }, () => {});
    }
    const next = () => {
      const left = plan().find((c) => !c.group && c.id !== picking);
      picking = left && !plan().find((c) => c.id === picking)?.fromSap ? left.id : '';
      render();
    };
    ui.next = next;
    return [
      past() ? '' : h('div', { className: 'builder' },
        h('p', { className: 'soft' }, done === mine.length ? 'לכל הקורסים נבחרה קבוצה. לחיצה על קורס מציגה את הקבוצות האחרות שלו.' : `נבחרה קבוצה ל-${done} מתוך ${mine.length} קורסים. לחיצה על קורס מציגה את כל הקבוצות שלו.`),
        h('div', { className: 'chips' }, ...mine.map((c) => h('button', { className: 'chip mine', style: hue(c.id), 'aria-pressed': String(c.id === picking), onclick: () => { picking = c.id === picking ? '' : c.id; render(); entered = turn; } },
          h('b', {}, c.name), h('span', {}, c.group ? `קבוצה ${c.group}` : 'לא נבחרה קבוצה')))),
        mine.some((c) => !c.fromSap && c.group) ? h('button', { className: 'pill primary', onclick: () => go('register') }, 'לרישום') : ''),
      missing.length ? h('p', { className: 'notice' }, `בלי שעות קבועות: ${missing.map((c) => c.name).join(', ')}.`) : '',
      grid,
      course ? h('h3', { className: 'section' }, `הקבוצות של ${course.name}`) : '',
      course ? groupList(course, next) : '',
    ];
  }

  // On a small screen one day at a time, with a bar of days above it.
  function board(course, groups = [], places) {
    const busy = new Set([...plan().filter((c) => c.id !== course?.id || !groups.length).flatMap(meetings), ...groups.flatMap((g) => g.events).flatMap((e) => e.times)].map((m) => m.day));
    const day = mobile.only();
    return [mobile.dayBar(busy), day == null || busy.has(day) ? table(course, groups, places, day) : h('p', { className: 'empty' }, `אין שיעורים ביום ${api.DAYS[day]}.`)].filter(Boolean);
  }
  function table(course, groups = [], places = new Map(), only = null) {
    const slots = new Map(); // meetings of several groups at the same hours share one block
    for (const g of groups) for (const e of g.events) for (const t of e.times) {
      const id = `${t.day} ${t.from} ${t.to} ${e.type}`;
      if (!slots.has(id)) slots.set(id, { ...t, type: e.type, course, groups: [] });
      if (!slots.get(id).groups.includes(g)) slots.get(id).groups.push(g);
    }
    const all = [...plan().filter((c) => c.id !== course?.id || !groups.length).flatMap(meetings), ...slots.values()].filter((m) => only == null || m.day === only);
    const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
    const first = Math.min(only == null ? 8 : 23, ...all.map((m) => Math.floor(minutes(m.from) / 60)));
    const last = Math.max(only == null ? 18 : 0, ...all.map((m) => Math.ceil(minutes(m.to) / 60)));
    const hours = last - first;
    const pct = (t) => (minutes(t) - first * 60) / (hours * 60) * 100;
    const days = only == null ? api.DAYS.slice(0, all.some((m) => m.day === 5) ? 6 : 5) : [api.DAYS[only]];
    const mark = (key, on) => el.querySelectorAll(`[data-group="${key}"]`).forEach((b) => b.classList.toggle('lit', on));
    const pick = (g) => {
      const full = places.get(g.key)?.free === 0;
      const chosen = plan().find((c) => c.id === course.id)?.group === g.group;
      return h('button', { className: `pick${full ? ' full' : ''}`, 'data-group': g.key, 'aria-pressed': String(chosen), 'aria-label': `בחירת קבוצה ${g.group}${full ? ', אין מקום פנוי' : ''}`, title: full ? 'אין מקום פנוי' : '',
        onclick: () => { choose(course, g); ui.next(); }, onmouseenter: () => mark(g.key, true), onmouseleave: () => mark(g.key, false) }, g.group);
    };
    const column = (d) => {
      const list = all.filter((m) => m.day === d).sort((a, b) => a.from.localeCompare(b.from));
      const lanes = []; // overlapping meetings go side by side
      for (const m of list) {
        m.lane = lanes.findIndex((end) => end <= m.from);
        if (m.lane < 0) m.lane = lanes.length;
        lanes[m.lane] = m.to;
      }
      return h('div', { className: 'day' }, ...list.map((m) => {
        const beside = list.filter((o) => o !== m && o.from < m.to && m.from < o.to);
        const wide = beside.length ? lanes.length : 1;
        return h(m.groups ? 'div' : 'button', {
          onclick: m.groups ? () => {} : () => mobile.lesson(m),
          className: `meeting${wide > 1 ? ' narrow' : ''}${!m.groups && beside.some((o) => !o.groups) ? ' overlap' : ''}${m.groups ? ' slot' : ''}`,
          style: `top:${pct(m.from)}%;height:${pct(m.to) - pct(m.from)}%;width:${100 / wide}%;inset-inline-start:${wide > 1 ? m.lane * 100 / wide : 0}%;${hue(m.course.id)}`,
          title: m.groups ? '' : [m.course.name, m.type, `${m.from}-${m.to}`, m.staff.join(', '), place(m.room)].filter(Boolean).join('\n'),
        }, ...(m.groups ? [h('span', {}, `${m.type} `, ltr(`${m.from}-${m.to}`)), h('div', { className: 'picks' }, ...m.groups.map(pick))]
          : [h('b', {}, m.course.name), h('span', {}, `${m.type} `, ltr(`${m.from}-${m.to}`)), h('span', {}, m.staff.join(', ')), h('span', {}, place(m.room))]));
      }));
    };
    const el = h('div', { className: 'table', style: `--hours:${hours};--days:${days.length}` },
      h('span'), ...days.map((d) => h('b', { className: 'head' }, d)),
      h('div', { className: 'hours' }, ...Array.from({ length: hours }, (_, i) => h('span', {}, ltr(`${String(first + i).padStart(2, '0')}:00`)))),
      ...days.map((_, d) => column(only ?? d)));
    return el;
  }

  // ---- small screens (mobile.js) ----
  const mobile = CrackPieMobile({ glide, h, ltr, icon, num, head, api, info, go: (v) => go(v), render: () => render(), rooms: (code) => place(code), periodCard: () => period(true),
    state: { hue, meetings, weekday: (d) => weekday(calendar.local(d)), open: (e) => openEntry(e), edit: () => editHome(),
      waitingCourses: () => (prefs.plans[openSemester() || sems.current] || []).filter((c) => !c.fromSap).length, current: () => sems?.list.find((s) => s.id === sems.current), shown: sem, plans: (id) => prefs.plans[id] || [], tests: () => tests, testsError: () => testsError,
      standing: () => marks.warning(taken, () => go('marks')), syncing: () => syncing, waiting: () => semesterStatus(), failed: () => semesterFailed() } });
  // Turning a device or resizing a window redraws only what is built differently: an open card or a form
  // stays. The menu that only a small screen has gives way to the home screen.
  mobile.small.addEventListener('change', () => { if (host) canBack(); if (host && !mobile.small.matches && view === 'more') go('today', true); else if (host && ['today', 'home', 'timetable', 'customize'].includes(view)) render(); });
  const GLOBE = 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18';
  const LETTER = 'M3 6h18v12H3zM3 7l9 7 9-7';
  // An email to whoever makes CrackPie, in the mail app of the device. The student writes whatever they want and sends it.
  const TEAM = ['noam.bassan@campus.technion.ac.il', 'amitayleshem@campus.technion.ac.il'];
  function contact() {
    location.href = `mailto:${TEAM.join(',')}?subject=${encodeURIComponent(`פנייה מ-CrackPie ${chrome.runtime.getManifest().version}`)}`;
    const box = ui.dialog; // a dialog and not a notice: nothing on the screen is drawn again, so what was typed there stays
    box.className = 'sheet';
    box.setAttribute('aria-label', 'צור קשר');
    box.replaceChildren(h('h2', {}, 'צור קשר'), h('p', {}, 'נפתח מייל אלינו באפליקציית המייל שלך. אפשר לכתוב כל דבר, לצרף צילום מסך ולשלוח.'), h('p', {}, 'לא נפתח? אפשר לכתוב אל:'), h('ul', { className: 'plain' }, ...TEAM.map((x) => h('li', {}, ltr(x)))),
      h('div', { className: 'buttons' }, h('button', { className: 'pill soft-fill', onclick: () => box.close() }, 'סגירה')));
    box.showModal();
  }
  const LINKED = 'M3 5h13v9H3zM7 18h5M17 10h4v10h-4z';
  function more() {
    const item = (name, d, onclick) => h('button', { className: 'entry', onclick }, icon(d), h('span', {}, name));
    return mobile.more([
      cloud.on() || !studies() ? '' : item('חיבור למחשב', LINKED, () => cloud.start()),
      item('התאמה אישית', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', () => go('customize')),
      item(`מראה: ${THEMES[prefs.theme][0].replace('המחשב', 'המכשיר')}`, THEMES.dark[1], () => { nextTheme(); render(); }),
      h('label', { className: 'entry' }, icon(GLOBE), h('span', {}, 'שפה'), languages()),
      data.logoff ? item('התנתקות', 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', logoff) : '',
      item('צור קשר', LETTER, contact),
      item('ל-SAP הרגיל', 'M7 7l10 10M17 7L7 17', hide),
    ].filter(Boolean));
  }
  // What the student decided, carried between the computer and the phone (same.js, cloud.js).
  const same = CrackPieSame({ prefs: () => prefs });
  const cloud = CrackPieCloud({ h, icon, prefs: () => prefs, store, clean: same.light, current: same.mine, merge: same.merge, known: () => known, moved: () => { if (sems && isOpen()) sync(); }, dialog: () => ui.dialog, small: () => mobile.small.matches, site: web?.site, redraw: () => soft() });

  // Screens that do not depend on the semester live in screens.js.
  const { ahead: screenReads, tools, up, begin: beginRequest, ...screens } = CrackPieScreens({ h, ltr, head, act, peek, go: (v) => go(v), render: () => render(), turn: () => turn, arrive, stamp: (key, whole) => stamp(key, whole) });
  const { early: firsts, ...campus } = CrackPieCampus({ h, ltr, icon, num, head, act, peek, go: (v) => go(v), render: () => render(), tools });
  Object.assign(screens, campus);
  const { links: securityLinks, ...life } = CrackPieLife({ h, ltr, head, web, here: () => isOpen() && view === 'print', tools });
  yearly = CrackPieYear({ h, head, tools });
  Object.assign(screens, life, { year: yearly.year }, { places: CrackPiePlaces({ h, head, tools }).places });
  const free = CrackPieRooms({ h, head, sems: () => sems, status: semesterStatus, yearly, tools });
  screens.rooms = free.screen;
  if (!web) screens.parking = CrackPiePermit({ h, ltr, head, here: () => isOpen() && view === 'parking', links: securityLinks, tools }).screen;
  // ---- the student's own arrangement, and SAP screens inside CrackPie ----
  const custom = CrackPieCustom({ h, icon, head, go: (v) => go(v), render: () => render(), store, prefs: () => prefs, entries: ENTRIES,
    small: () => mobile.small.matches, phone: !!web, parts: mobile.PARTS,
    sections: { window: 'חלון הרישום', credits: 'סיכום הנק"ז', courses: 'הקורסים', dropped: 'קורסים שלא הושלמו' }, say: (text) => { notice = text; render(); notice = ''; }, forgetFrame: (id) => { frames.get(id)?.remove(); frames.delete(id); }, startPick, studies, staff, about: () => whoIs() });
  const leaveCustom = () => go(['customize', 'more'].includes(before) ? 'today' : before); // back to where it was opened
  custom.connect({ leave: leaveCustom, here: () => view === 'customize', redrawNav: () => { drawNav(); if (host) bar(); if (staff()) soft(); } });
  // ---- a student or the staff ----
  const ROLES = { student: 'סטודנט', graduate: 'סטודנט לתואר מתקדם', staff: 'צוות', both: 'סטודנט וגם צוות' };
  // The screens change with whoever it is, and a screen that is not theirs is left.
  function become(values) {
    const was = role();
    Object.assign(prefs, values); store(values);
    if (role() === was) return;
    early = false; // the other one has other things to read in advance
    if (!host) return;
    if (!custom.fits(view)) go('today', true); else render();
    if (sems) sync();
  }
  // Asked of SAP on every sign-in: another person may be using this browser, and a student may become staff.
  let whoami = null;
  const whoAmI = (tries = 0) => (whoami ||= api.role().then((x) => { if (x.role !== prefs.found) become({ found: x.role }); return x; }, () => {
    whoami = null;
    if (tries < WAITS.length) setTimeout(() => { if (!whoami && alive() && !data.login) whoAmI(tries + 1); }, WAITS[tries]);
    return null;
  }));
  const whoIs = () => h('div', {}, h('label', { className: 'choice' }, 'סוג המשתמש', h('select', { 'aria-label': 'סוג המשתמש', onchange: (e) => { become({ role: e.target.value }); meters(); render(); hold([...ui.main.querySelectorAll('select')].find((x) => x.value === prefs.role)); } },
    ...[['', `זיהוי אוטומטי: ${ROLES[prefs.found !== 'staff' && earned?.level ? 'graduate' : prefs.found || 'student']}`], ...Object.entries(ROLES)].map(([value, name]) => h('option', { value, selected: value === prefs.role }, name)))),
    h('p', { className: 'soft' }, 'מי שיש לו ב-SAP משרה בטכניון ואין לו תוכנית לימודים מזוהה כצוות. לצוות מוצגים המסכים ש-SAP נותן לו, בלי רישום, ציונים ונק"ז.'),
    h('p', { className: 'soft' }, 'תואר מתקדם מזוהה לפי שם התוכנית או התואר ב-SAP. אם הזיהוי לא נכון, בוחרים כאן.'));
  const forStaff = () => (role() === 'staff' && !prefs.role ? h('p', { className: 'notice' }, 'מוצגים כאן המסכים של צוות הטכניון. ', h('button', { className: 'pill', onclick: () => become({ role: 'student' }) }, 'אני סטודנט')) : '');
  // ---- the schedule the student built in CheeseFork ----
  const cheese = CrackPieCheese({ h, act, store, prefs: () => prefs, sure: () => known, pins: (id) => pins[id], setPins,
    semesters: () => (sems ? sems.list.slice(sems.list.findIndex((s) => s.id === sems.current)) : []), say: (text) => { notice = text; soft(); }, choose: (id) => { semId = id; },
    redraw: () => { if (view !== 'pinned') return; const held = root.activeElement?.hasAttribute('data-pull'); render(); if (held) ui.main.querySelector('[data-pull]')?.focus({ preventScroll: true }); } });
  // An opened screen stays loaded while the student looks at others, with what was typed in it.
  const frames = new Map();
  function sapScreen() {
    const link = custom.link(app);
    if (!link) { view = studies() ? 'home' : 'today'; return VIEWS[view](); }
    head(link.name, false, h('button', { className: 'pill soft-fill', onclick: () => sessionStorage.setItem(CrackPieLinks.BACK, JSON.stringify({ name: CrackPieLinks.FRAME + link.id, at: Date.now() })) }, 'חזרה במסך'),
      h('button', { className: 'pill soft-fill', onclick: () => { frames.get(link.id)?.remove(); frames.delete(link.id); render(); } }, 'טעינה מחדש'));
    return inside(link.id, 'פותח את המסך מ-SAP...', { name: CrackPieLinks.FRAME + link.id, title: link.name, src: link.url });
  }
  function inside(id, waiting, props, about = '') {
    frame(id, waiting, props, about);
    for (const [key, box] of frames) if (key === id) { box.classList.remove('early'); box.inert = box.hidden = false; } else if (!box.classList.contains('early')) box.hidden = true;
    return [];
  }
  function frame(id, waiting, props, about = '') {
    if (!frames.get(id)?.isConnected) {
      const wait = h('p', { className: 'soft' }, waiting);
      // A screen of SAP itself is in Hebrew or in English.
      const src = words.lang() === 'he' ? props.src : props.src?.replace('sap-language=HE', 'sap-language=EN');
      const frame = h('iframe', { ...props, ...(src ? { src } : {}), onload: () => { wait.remove(); web?.enter(frame.contentWindow); } });
      const box = h('div', { className: 'app' }, about, wait, frame);
      frames.set(id, box);
      ui.frames.append(box);
    }
    return frames.get(id);
  }
  // The screens of SAP that the student added open in advance too, out of sight and one after another. Each is a whole
  // page of SAP, so only the first few, and only on a computer.
  async function frontload() {
    if (web || mobile.small.matches || (navigator.deviceMemory || 8) < 4) return;
    for (const e of custom.nav().filter((x) => x.link && custom.inside(x.url)).slice(0, 3)) {
      if (!isOpen() || frames.has(e.id)) continue;
      const box = frame(e.id, 'פותח את המסך מ-SAP...', { name: CrackPieLinks.FRAME + e.id, title: e.name, src: e.url });
      box.classList.add('early'); box.inert = true; ui.frames.hidden = false;
      ui.frames.classList.toggle('aside', !['app', 'cheesefork', 'bookme'].includes(view));
      await new Promise((done) => { box.querySelector('iframe')?.addEventListener('load', () => setTimeout(done, 4000)); setTimeout(done, 20e3); });
    }
  }
  // CheeseFork itself, beside the other screens. cheesefork.js reads the schedule in it as in a tab.
  const CHEESE = 'https://cheesefork.cf/';
  function cheeseScreen() {
    const size = mobile.small.matches ? '' : h('button', { className: 'pill soft-fill', 'data-size': '', onclick: () => { prefs.cheeseWide = !prefs.cheeseWide; store({ cheeseWide: prefs.cheeseWide }); ui.panel.scrollTop = 0; render(); ui.extra.querySelector('[data-size]').focus({ preventScroll: true }); } }, prefs.cheeseWide ? 'חזרה לגודל הרגיל' : 'מסך מלא יותר');
    head('צ\'יזפורק', false, size, h('button', { className: 'pill primary', onclick: () => { go('pinned'); return cheese.pull(); } }, 'משיכה מ-cheesefork'),
      h('a', { className: 'pill soft-fill', href: CHEESE, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה'));
    const about = prefs.cheeseKnown ? '' : h('p', { className: 'soft about' }, 'כאן צ\'יזפורק נפרד מהלשונית הרגילה שלו. בפעם הראשונה צריך להתחבר אליו גם כאן כדי לראות את המערכת שלך.', ' ',
      h('button', { className: 'pill soft-fill', onclick: () => { prefs.cheeseKnown = true; store({ cheeseKnown: true }); about.remove(); } }, 'הבנתי'));
    return inside('cheesefork', 'פותח את צ\'יזפורק...', { title: 'CheeseFork', src: CHEESE, allow: 'clipboard-write' }, about);
  }
  // BookMe, the Technion's booking of study rooms. The extension draws its rooms in a screen of its own (book.js).
  // The web version cannot read it, so there it is shown as it is. Its sign-in is Microsoft's, which refuses to open inside
  // another page, so it opens in a small window, and BookMe itself is shown here after it.
  const BOOK = 'https://bookme.technion.ac.il/booked/Web/calendar.php';
  // Its language is kept in a cookie, for its own pages only. Both sites are the Technion's, so the default can be set
  // from here. A language that is chosen in BookMe itself is kept under a longer path, and wins.
  const hebrewBook = () => { if (words.lang() !== 'en') document.cookie = 'language=he; domain=technion.ac.il; path=/booked; max-age=31536000; secure; samesite=lax'; };
  let booking = 0; // when the window was opened
  const signBook = () => { booking = Date.now(); window.open(BOOK, '_blank', 'noopener,popup,width=620,height=720'); };
  function booked() {
    if (!booking || document.hidden || Date.now() - booking < 1000) return;
    booking = 0; prefs.booked = true; store({ booked: true });
    frames.get('bookme')?.remove(); frames.delete('bookme');
    if (isOpen() && view === 'bookme') render();
  }
  if (web) { window.addEventListener('focus', booked); document.addEventListener('visibilitychange', booked); }
  // It answers only inside the Technion's network, and a page cannot turn a VPN on. So it is asked first
  // whether it answers, and again every few seconds, and the screen goes on by itself once it does.
  let reach = null, reachAt = 0, reaching = 0;
  function tryBook() {
    if (reaching) return;
    reachAt = Date.now();
    const mine = reaching = reachAt;
    fetch(BOOK, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(7000) }).then(() => true, () => false).then((now) => {
      if (mine === reaching) reaching = 0;
      const changed = now !== reach; reach = now;
      if (!isOpen() || view !== 'bookme') return;
      if (changed) render();
      if (!now) setTimeout(() => { if (isOpen() && view === 'bookme' && !reach && !document.hidden) tryBook(); }, 6000);
    });
  }
  window.addEventListener('online', () => { if (web && view === 'bookme' && !reach) tryBook(); });
  document.addEventListener('visibilitychange', () => { if (web && !document.hidden && view === 'bookme' && !reach) tryBook(); });
  // Only the web version comes here. A page of SAP may not read BookMe, so the screen of book.js cannot be drawn in it.
  const plainBook = () => h('p', { className: 'notice', role: 'note' }, 'התצוגה הנוחה של CrackPie אינה זמינה בדף הזה באייפון, באייפד ובאנדרואיד, ולכן מוצג כאן האתר של BookMe עצמו. היא זמינה במחשב, עם התוסף.');
  function bookScreen() {
    hebrewBook();
    if (!reach || Date.now() - reachAt > 60e3) tryBook();
    if (!reach) {
      head('מרחבי לימוד', false);
      return [reach === null ? h('p', { className: 'soft', role: 'status' }, 'בודק אם BookMe זמין מהרשת שלך...')
        : h('div', { className: 'window', role: 'status' }, h('div', {}, h('b', {}, 'BookMe זמין רק מהרשת של הטכניון'), h('small', {}, 'מתחברים ל-Wi-Fi בקמפוס או ל-VPN של הטכניון, וחוזרים לכאן. המסך ימשיך לבד ברגע שיש חיבור.')),
          h('div', { className: 'actions' }, h('a', { className: 'pill primary', href: 'https://library.technion.ac.il/off-campus-access/', target: '_blank', rel: 'noopener noreferrer' }, 'איך מתחברים ל-VPN'),
            h('a', { className: 'pill soft-fill', href: BOOK, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה')))];
    }
    const tab = h('a', { className: 'pill soft-fill', href: BOOK, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה');
    if (!prefs.booked) {
      head('מרחבי לימוד', false, tab);
      return [plainBook(), h('div', { className: 'window' }, h('div', {}, h('b', {}, 'תיאום מקום ללמוד בפקולטות'), h('small', {}, 'האתר BookMe דורש את ההתחברות של הטכניון. הוא ייפתח בחלון קטן. אחרי שמתחברים סוגרים את החלון, ו-BookMe יופיע כאן.')),
        h('button', { className: 'pill primary', onclick: signBook }, 'התחברות ל-BookMe'))];
    }
    head('מרחבי לימוד', false, h('button', { className: 'pill soft-fill', onclick: signBook }, 'התחברות ל-BookMe'),
      h('button', { className: 'pill soft-fill', onclick: () => { frames.get('bookme')?.remove(); frames.delete('bookme'); render(); } }, 'טעינה מחדש'), tab);
    return inside('bookme', 'פותח את BookMe...', { title: 'BookMe', src: BOOK }, h('div', {}, plainBook(), h('p', { className: 'soft about' }, 'המסך ריק או חסום? צריך להתחבר שוב.')));
  }
  const book = web ? null : CrackPieBook({ h, ltr, head, here: () => isOpen() && view === 'bookme', prefs: () => prefs, store, tools });
  const projects = CrackPieProjects({ h, icon, head, web, here: () => isOpen() && view === 'projects', tools });
  const marks = CrackPieMarks({ h, icon, ltr, head, render: () => { if (view === 'marks') render(); }, here: () => isOpen() && view === 'marks', stamp: (whole) => stamp('marks', whole), num, advanced: graduate });

  // ---- choosing a shortcut in SAP: CrackPie steps aside and waits for a press ----
  function startPick() {
    sessionStorage.removeItem(CrackPieLinks.PICKED);
    sessionStorage.removeItem(CrackPieLinks.SCREEN);
    sessionStorage.setItem(CrackPieLinks.PICKING, '1');
    setOpen(false);
    const status = h('small', { role: 'status' }), open = h('span');
    ui.pick.replaceChildren(h('div', {}, h('b', {}, touch.matches ? 'לוחצים על מה שרוצים להוסיף' : 'מחזיקים Shift או Ctrl, ולוחצים על מה שרוצים להוסיף'),
      h('span', {}, touch.matches ? 'הלחיצה לא תפתח אותו. הלשוניות למעלה, כמו Campus, עדיין מחליפות מסך.' : 'לחיצה רגילה עובדת ב-SAP כמו תמיד, כך שאפשר להגיע לכל מסך. המסגרת מראה מה יתווסף.'), status), open,
      h('button', { className: 'pill', onclick: () => stopPick() }, 'ביטול'));
    ui.pick.hidden = false;
    ui.dock.hidden = true;
    ui.pick.querySelector('button').focus({ preventScroll: true });
    let last = '';
    clearInterval(choosing);
    choosing = setInterval(() => {
      const s = CrackPieLinks.read(CrackPieLinks.SCREEN), now = s && Date.now() - s.at < 3000 ? s : null;
      if ((now?.url || '') + now?.name === last) return;
      last = (now?.url || '') + now?.name;
      open.replaceChildren(now ? h('button', { className: 'pill primary', onclick: () => picked(CrackPieLinks.read(CrackPieLinks.SCREEN) || now) }, `הוספת המסך הפתוח: ${now.name}`) : '');
    }, 500);
    let told = 0;
    ui.pick.tell = (text) => { const mine = ++told; status.textContent = text; setTimeout(() => { if (told === mine) status.textContent = ''; }, 8000); };
  }
  function endPick() {
    clearInterval(choosing);
    sessionStorage.removeItem(CrackPieLinks.PICKING);
    ui.pick.hidden = true;
    ui.dock.hidden = false;
  }
  const isPicking = () => !!host && !ui.pick.hidden;
  function stopPick(text = '') {
    endPick();
    show();
    go('customize');
    if (text) { notice = text; render(); notice = ''; }
  }
  function picked(item) {
    if (!isPicking()) return;
    if (item.cancel) return stopPick();
    if (item.none || !item.url) return ui.pick.tell('זה לא קישור למסך, ולכן אי אפשר להוסיף אותו. אפשר לבחור כרטיסייה, קישור או את המסך הפתוח.');
    stopPick(custom.addLink(item) ? `"${item.name}" נוסף ל${mobile.small.matches ? 'סרגל למטה' : 'סרגל הצד'}.` : `"${item.name}" כבר נמצא ב${mobile.small.matches ? 'סרגל למטה' : 'סרגל הצד'}.`);
  }
  CrackPieLinks.picked = picked;
  window.addEventListener('storage', (e) => {
    if (e.key === CrackPieLinks.PICKED && e.newValue) picked(CrackPieLinks.read(CrackPieLinks.PICKED) || {});
    if (e.key !== CrackPieLinks.BLANK || !e.newValue) return;
    const link = custom.link(CrackPieLinks.read(CrackPieLinks.BLANK)?.name?.slice(CrackPieLinks.FRAME.length));
    if (link) frames.get(link.id)?.replaceChildren(h('p', { className: 'notice' }, 'SAP לא מציג את המסך הזה בתוך CrackPie. ', h('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה')));
  });

  const VIEWS = { customize: custom.customize, app: sapScreen, cheesefork: cheeseScreen, bookme: book ? book.screen : bookScreen, projects: projects.screen, marks: marks.screen, home, degree, pinned: pinnedList, register: registration, catalog, timetable, exams: examRooms, today: () => [find.field(), hello(), forStaff(), mobile.small.matches || !studies() ? '' : cheese.home(), ...mobile.today(custom.start(), custom.quick())], more, ...screens };

  // ---- the search on the home screen ----
  // A course opens in the catalogue, unfolded.
  let unfold = '';
  function openCourse(id) { go('catalog'); faculty = only = tongue = order = ''; resume = null; ui.search.value = id; unfold = id; render(); }
  const find = CrackPieFind({ h, icon, ltr, num, studies, phone: () => mobile.small.matches, today: () => ui?.main,
    screens: () => [...custom.nav(), ...custom.rest()].filter((e) => e.view !== 'today').map((e) => ({ ...e, outside: e.link && !custom.inside(e.url) ? e.url : '' })),
    open: { entry: (e) => openEntry(e), view: (v) => go(v), course: openCourse, kind: (t) => beginRequest(t) },
    actions: () => [{ name: 'התאמה אישית', also: 'הגדרות סידור עיצוב קיצורים customize settings', icon: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', run: () => go('customize') },
      { name: 'מראה בהיר או כהה', also: 'מצב לילה צבעים ערכת נושא dark light theme', icon: THEMES.dark[1], run: () => { nextTheme(); render(); } },
      ...(earned?.faculties || []).map((name) => ({ name: `לאתר הפקולטה: ${name}`, also: 'אתר', icon: 'M4 20V9l8-5 8 5v11M4 20h16M9 20v-6h6v6', run: () => window.open(api.facultySite(name), '_blank', 'noopener') }))],
    sources: () => (!studies() ? { catalogue: () => api.courses(sem()) } : { mine: async () => plan(), exams: async () => tests || api.myExams(going()), kinds: () => api.requestTypes(), requests: () => api.requests(), marks: () => api.results(), fees: () => api.fees(), catalogue: () => api.courses(sem()) }) });

  function openEntry(e, root = false) {
    if (e.link && !custom.inside(e.url)) { window.open(e.url, '_blank', 'noopener'); return; }
    if (e.link) app = e.id;
    go(e.link ? 'app' : e.view, false, root);
  }
  function editHome() {
    go('customize');
    ui.main.querySelector('[data-part=quick]')?.scrollIntoView({ block: 'center' });
  }
  function bar() {
    const list = custom.tabs(), made = mobile.tabs(list, view, app, (e) => openEntry(e, true)), strip = ui.tabs.firstChild;
    // The same buttons stay, so that a finger that is scrolling them is not interrupted.
    const now = JSON.stringify([words.lang(), list.map((e) => [e.id, e.name, e.url])]);
    if (strip.dataset.list !== now) {
      const at = strip.scrollLeft;
      strip.replaceChildren(...made); strip.dataset.list = now; strip.scrollLeft = at;
      if (strip.dataset.lang !== words.lang()) { strip.dataset.lang = words.lang(); strip.dataset.at = ''; } // the bar may have turned around
      sizes.disconnect(); for (const el of [strip, ...made]) sizes.observe(el);
    } else made.forEach((b, i) => strip.children[i].setAttribute('aria-current', b.getAttribute('aria-current')));
    edges();
    const on = strip.querySelector('[aria-current=page]'), at = on && `${view} ${app}`;
    if (!on || strip.dataset.at === at || !strip.clientWidth) return;
    const turned = !strip.dataset.at;
    strip.dataset.at = at; // the screen that is open is brought into sight, once
    byHand = false; middle(turned || calm.matches ? 'auto' : 'smooth');
  }
  function middle(behavior) {
    const strip = ui.tabs.firstChild, on = strip.querySelector('[aria-current=page]');
    if (!on || !strip.clientWidth) return;
    const a = strip.getBoundingClientRect(), b = on.getBoundingClientRect();
    strip.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior });
  }
  // The names are translated, and their font arrives, after the bar was drawn, and a phone is turned: the screen that is
  // open stays in sight, unless the student has scrolled the bar since.
  let byHand = false;
  const sizes = new ResizeObserver(() => { if (!host) return; if (!byHand) middle('auto'); edges(); });
  // An edge fades where there is more of the bar to scroll to.
  function edges() {
    const strip = ui.tabs.firstChild, far = strip.scrollWidth - strip.clientWidth, at = Math.abs(strip.scrollLeft), rtl = getComputedStyle(strip).direction === 'rtl';
    const start = at > 4, end = at < far - 4;
    strip.classList.toggle('left', rtl ? end : start); strip.classList.toggle('right', rtl ? start : end);
  }
  // ---- the way back ----
  // "within" holds the way that led here, as { view, app }. On a small screen: the screens that were entered from
  // another one, not from the bar. On a large one: every screen since home, each of them once.
  let within = [], shown = null; // shown is what is drawn now
  const alike = (a, b) => a.view === b.view && (a.view !== 'app' || a.app === b.app);
  // The menu is only on a small screen, and a shortcut may have been removed since.
  const behind = () => within.findLast((x) => (x.view !== 'more' || mobile.small.matches) && (x.view !== 'app' || custom.link(x.app)));
  const canBack = () => { ui.back.hidden = !(behind() || mobile.PARENT[view] || inFaculty()); };
  function wayTo(next, back, root) {
    const to = { view: next, app }, from = shown || to, seen = within.findIndex((x) => alike(x, to)), small = mobile.small.matches;
    if (root || next === 'today') return [];
    // A form or an arrangement that was left is not returned to: what it was about may be done.
    const passing = !small && (!!mobile.PARENT[from.view] || from.view === 'degreeForm');
    if (seen >= 0 && (small || back || passing || from.view === 'degree')) return within.slice(0, seen);
    if (back || alike(from, to)) return within;
    return [...within.filter((x) => !alike(x, to)), ...(passing ? [] : [from])];
  }
  const inFaculty = () => view === 'catalog' && !!faculty;
  function intoFaculty(name) {
    if (web) { trail.push({ out: true }); history.pushState(history.state, ''); } // the phone's own "back" returns to the faculties
    slide(1, () => { faculty = name; ui.panel.scrollTop = 0; render(); });
  }
  const outOfFaculty = () => slide(-1, () => { faculty = ''; resume = null; ui.panel.scrollTop = 0; render(); });
  function backOut() {
    if (inFaculty()) { if (trail.at(-1)?.out) history.back(); else outOfFaculty(); return; }
    if (view === 'newRequest' && up()) return;
    const last = behind();
    if (last && web) history.back(); // the same as the phone's own "back"
    else if (last) { app = last.app; go(last.view, true); }
    else if (view === 'customize' && !mobile.small.matches) leaveCustom();
    else go(mobile.PARENT[view], false, true);
  }
  let typing;
  // Results wait while something is pressed: replacing a button at that moment loses the press.
  function found() {
    if (pressed) typing = setTimeout(found, 60);
    else render();
  }
  function render() {
    turn++;
    const spot = () => ui.nav.querySelector('[aria-current=page]'), was = spot()?.getBoundingClientRect();
    const parts = VIEWS[view]();
    ui.main.replaceChildren(...(notice ? [h('p', { className: 'notice', role: 'status' }, notice)] : []), ...parts.filter(Boolean));
    ui.nav.replaceChildren(...entries());
    bar();
    ui.wrap.classList.toggle('small', mobile.small.matches);
    const now = was && spot()?.getBoundingClientRect(); // the mark glides to the screen that was chosen
    if (now && (now.x !== was.x || now.y !== was.y)) move(spot(), [{ transform: `translate(${was.x - now.x}px,${was.y - now.y}px)` }, { transform: 'none' }], { pseudoElement: '::before', duration: 420 });
    const framed = view === 'app' || view === 'cheesefork' || (view === 'bookme' && !book && prefs.booked && reach);
    if (!framed) for (const box of frames.values()) if (!box.classList.contains('early')) box.hidden = true;
    ui.frames.hidden = !framed && !ui.frames.querySelector('.early');
    ui.frames.classList.toggle('aside', !framed);
    ui.main.hidden = framed && !notice;
    ui.panel.classList.toggle('wide', view === 'cheesefork' && prefs.cheeseWide && !mobile.small.matches);
    canBack();
    const editing = view === 'customize';
    ui.panel.classList.toggle('editing', editing);
    ui.nav.onpointerdown = ui.nav.onkeydown = null;
    if (editing) { custom.movable(ui.nav, 'nav'); custom.movable(ui.arrange, 'meters'); }
    ui.custom.setAttribute('aria-pressed', String(editing));
    for (const key of ['title', 'aria-label']) ui.custom.setAttribute(key, editing ? 'סיום ההתאמה' : 'להתאמה אישית');
    meters();
    ui.meters.setAttribute('aria-pressed', String(view === 'degree'));
    ui.logoff.hidden = !data.logoff;
    fresh();
    stood = standing(view); shown = { view, app };
  }
  function go(next, back = false, root = false) {
    if (web && !back && !alike(shown || { view, app }, { view: next, app })) { trail.push({ ...(shown || { view, app }), within }); history.pushState(history.state, ''); }
    const from = stood, to = standing(next);
    const way = back || view === 'customize' ? -1 : next === view && from === to ? -Number(inFaculty()) : from === null || to === null || from === to ? 1 : Math.sign(to - from);
    within = wayTo(next, back, root);
    if (!['degree', 'customize'].includes(view)) before = view; // arranging returns to where it was opened
    if (next === 'timetable') mobile.reset();
    // Registration opens where it is open. From the timetable it stays with the semester planned there.
    const other = next === 'register' && view !== 'timetable' && !back && sems ? openSemester() : '', moved = !!other && other !== semId;
    if (moved) semId = other;
    cheese.clear(); find.clear();
    // Pressing the catalogue again while it is open starts it over.
    if (view === 'catalog') left = next === 'catalog' ? null : { q: ui.search.value, faculty, only, tongue, order, scroll: resume?.scroll ?? ui.panel.scrollTop, length: resume?.length ?? length };
    const kept = next === 'catalog' && left || { q: '', faculty: '', only: '', tongue: '', order: '' };
    ({ faculty, only, tongue, order } = kept); ui.search.value = kept.q; resume = kept.length ? kept : null;
    if (line) greeted = true; // whoever left in the middle has seen enough
    enter(slide(way, () => {
      view = next; doodle = line = null; if (renewing) renewing = null; // a screen that was left is read again on return
      notice = ''; picking = ''; ui.panel.scrollTop = 0; remember(); render();
    }));
    if (moved) sync();
    if (needsTests()) loadTests();
    if (view === 'marks') marks.enter();
    if (view === 'bookme') book?.enter(); if (view === 'projects') projects.enter(); if (view === 'rooms') free.enter();
    if (view === 'catalog' && !mobile.small.matches && !touch.matches) ui.search.focus({ preventScroll: true });
  }
  // In the web version the phone's own "back" goes one screen back, and from the first one to SAP.
  let trail = [];
  if (web) window.addEventListener('popstate', () => {
    if (!isOpen()) return;
    if (tour.end()) { history.pushState(history.state, ''); return; }
    if (ui.dialog.open || sending) { if (!sending) ui.dialog.close(); history.pushState(history.state, ''); return; }
    if (view === 'newRequest' && up()) { history.pushState(history.state, ''); return; }
    let last = trail.pop();
    if (last?.out && inFaculty()) { outOfFaculty(); return; }
    while (last?.out) last = trail.pop(); // a faculty that was left in another way
    if (last) { app = last.app; go(last.view, true); within = last.within; canBack(); } else hide();
  });
  // The credit bar at the top opens its screen, and closes it when it is open.
  const toggle = (name) => go(view === name ? (before === name ? 'home' : before) : name);

  // Another student who signs in on this browser does not see the plans of the one before, and does not change them.
  let owned = null, known = false, held = '';
  async function sameStudent() {
    held ||= JSON.stringify(Object.fromEntries(PERSONAL.map((k) => [k, prefs[k]]))); // as it was before anything of this page
    let number = await api.studentNumber().catch(() => '');
    if (!number) { const me = await whoAmI(); if (me?.role === 'staff' && me.employee) number = `staff ${me.employee}`; } // whoever works here and does not study
    if (!number) throw new Error('no student number');
    // The name before CrackPie stays in the mark: with another, everyone would look like another student and lose the plans.
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`SuperSap ${number}`)), owner = Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
    if (prefs.owner === owner) return false;
    const was = role(), other = !!prefs.owner; // without a mark, it was kept before 0.42.1 and stays with whoever is here
    if (other) {
      const { [owner]: back, ...shelf } = prefs.shelf;
      shelf[prefs.owner] = JSON.parse(held); // what was drawn or changed since then is of whoever is here now
      Object.assign(prefs, JSON.parse(EMPTY), back, { shelf });
    }
    prefs.owner = owner;
    store({ owner, ...(other ? { shelf: prefs.shelf, ...Object.fromEntries(PERSONAL.map((k) => [k, prefs[k]])) } : {}) });
    if (role() !== was) { early = false; if (host && !custom.fits(view)) go('today', true); } // what the one before chose by hand is gone, and with it their screens
    return other;
  }
  // SAP may fail to say who it is. Then it is asked again, and until it answers nothing goes to or from other devices.
  function whose(tries = 0) {
    owned ||= sameStudent().then((other) => { known = true; cloud.sync(); if (sems && isOpen()) cheese.auto(); return other; }, () => {
      owned = null;
      if (!prefs.owner) known = true; // nothing here belongs to anyone else
      if (tries < 8) setTimeout(() => { if (!owned) whose(tries + 1).then((other) => { if (other) { render(); sync(); } }); }, Math.min(4000 * 2 ** tries, 60e3));
      return false;
    });
    return owned;
  }
  // What is no longer used does not fill the storage: averages are read again after two weeks, and the classifications after one.
  function tidy() {
    const old = Date.now() - 60 * 864e5, kept = (o, at) => Object.fromEntries(Object.entries(o).filter(([, x]) => !(at(x) < old)));
    const averages = kept(prefs.averages, (x) => x?.[1]), kinds = kept(prefs.kinds, (x) => x?.at);
    if (Object.keys(averages).length === Object.keys(prefs.averages).length && Object.keys(kinds).length === Object.keys(prefs.kinds).length) return;
    Object.assign(prefs, { averages, kinds });
    store({ averages, kinds });
  }

  async function loadSemesters() {
    semError = false;
    try {
      const who = whose(), am = whoAmI();
      sems = await api.semesters();
      if (!prefs.role && !prefs.found) await Promise.race([am, new Promise((done) => setTimeout(done, 6000))]); // the first time ever: not the screens of a student for a moment
      // Nothing of the plans is shown or changed until it is known whose they are. When SAP is slow with it, it comes later.
      const late = Symbol('late');
      if ((await Promise.race([who, new Promise((done) => setTimeout(done, 6000, late))])) === late) who.then((other) => { if (other) { render(); sync(); } });
      tidy();
      semId ||= sems.current;
      readName();
    } catch { semError = true; stamp('', false); later(() => { if (!sems) loadSemesters(); }); }
    if (host) render();
    if (view === 'rooms') free.enter();
    sync();
  }

  // ---- shell ----
  function build() {
    host = document.createElement('div');
    host.id = 'crackpie-host';
    // Inline, so the overlay is never shown unstyled or shifted by portal CSS.
    host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none';
    root = host.attachShadow({ mode: 'closed' });
    ui = {};
    ui.search = h('input', {
      type: 'search', placeholder: 'חיפוש קורס לפי שם או מספר', 'aria-label': 'חיפוש קורס',
      oninput: () => { clearTimeout(typing); typing = setTimeout(found, 200); },
    });
    ui.logoff = h('button', { className: 'pill', onclick: logoff }, 'התנתקות');
    ui.meters = h('button', { className: 'meters', title: 'הנק"ז שלי', onclick: () => toggle('degree') });
    ui.arrange = h('div', { className: 'meters', hidden: true, role: 'group', 'aria-label': 'סידור הסרגל העליון' });
    ui.custom = h('button', { className: 'pill custom', onclick: () => (view === 'customize' ? leaveCustom() : go('customize')) }, icon('M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4'));
    ui.frames = h('div', { hidden: true });
    ui.pick = h('div', { className: 'picker', role: 'region', 'aria-label': 'בחירת קיצור מ-SAP', hidden: true });
    ui.find = h('div', { className: 'find' }, icon('M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21'), ui.search);
    ui.alert = h('div', { className: 'alert', role: 'alert', hidden: true });
    ui.undo = h('div', { className: 'alert undo', role: 'status', hidden: true });
    ui.auto = h('input', { type: 'checkbox', checked: prefs.auto, onchange: () => { prefs.auto = ui.auto.checked; store({ auto: prefs.auto }); } });
    ui.theme = h('button', { className: 'pill theme', onclick: () => {
      nextTheme();
      move(ui.theme.firstChild, [{ opacity: 0, transform: 'rotate(-50deg) scale(.7)' }, { opacity: 1, transform: 'none' }]);
    } });
    ui.lang = languages({ className: 'lang' });
    ui.phonelang = languages({ className: 'lang' });
    ui.onphone = h('div', { className: 'onphone' }, ui.phonelang, h('div', { className: 'brand', dir: 'ltr' }, pie.logo(), pie.name())); // the tin on a phone, on the home screen only
    ui.title = h('h2');
    ui.sem = h('select', { 'aria-label': 'סמסטר', onchange: () => pickSemester(ui.sem.value) });
    ui.extra = h('span', { className: 'extra' });
    ui.fresh = h('span', { className: 'fresh', hidden: true }, h('span', { role: 'status' }), h('button', { className: 'pill', 'aria-label': 'רענון הנתונים מ-SAP', title: 'רענון הנתונים מ-SAP', onclick: renew }, icon('M20 11a8 8 0 10-2.300 6.300M20 4v7h-7')));
    ui.main = h('div', { className: 'screen' });
    ui.dialog = h('dialog', { className: 'sheet', oncancel: (e) => { if (sending) e.preventDefault(); } });
    ui.nav = h('nav', { 'aria-label': 'מסכים' });
    ui.tabs = h('nav', { className: 'tabs', 'aria-label': 'תפריט' }, h('div', { className: 'strip', onscroll: edges, onpointerdown: () => { byHand = true; }, onwheel: () => { byHand = true; } }));
    ui.back = h('button', { className: 'pill soft-fill back', hidden: true, onclick: backOut }, icon('M9 5l7 7-7 7'), h('span', {}, 'חזור'));
    ui.panel = h('div', { className: 'panel', role: 'dialog', 'aria-label': 'CrackPie', tabIndex: -1 },
      h('header', {},
        h('div', { className: 'side' }, ui.lang, ui.custom, ui.theme),
        h('button', { className: 'brand', dir: 'ltr', title: 'לעמוד הראשי', onclick: () => go('today') }, pie.logo(), pie.name()), // in the middle of the bar
        h('div', { className: 'side' }, ui.logoff, h('button', { className: 'pill soft-fill fault', 'aria-label': 'צור קשר', title: 'צור קשר', onclick: contact }, icon(LETTER), h('span', {}, 'צור קשר')), h('button', { className: 'pill soft-fill', onclick: hide, title: 'Esc' }, 'ל-SAP הרגיל')), ui.meters, ui.arrange),
      h('div', { className: 'layout' },
        h('aside', {}, ui.nav, h('label', { hidden: !!web }, ui.auto, 'לפתוח אחרי התחברות')),
        h('main', {}, ui.onphone, h('div', { className: 'row' }, ui.back, ui.title, ui.fresh, ui.extra, ui.sem), ui.find, ui.main, ui.frames)), ui.tabs, ui.dialog, ui.undo, ui.alert);
    new ResizeObserver(([e]) => { const tall = Math.ceil(e.borderBoxSize[0].blockSize); if (tall) ui.panel.style.setProperty('--bar', `${tall}px`); }).observe(ui.panel.firstChild);
    ui.panel.addEventListener('pointerdown', () => { pressed = true; }, true);
    const released = () => setTimeout(() => { pressed = false; if (waiting) { waiting = false; soft(); } }); // after the click itself
    for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, released, true);
    ui.dock = h('button', { className: 'dock', dir: 'ltr', onclick: show, title: 'פתיחת CrackPie (Alt+S)' }, pie.logo(), pie.name());
    const css = h('link', { rel: 'stylesheet', href: chrome.runtime.getURL('overlay.css') });
    css.addEventListener('load', () => { ui.wrap.hidden = false; if (isOpen()) ui.panel.focus({ preventScroll: true }); welcome(); });
    ui.wrap = h('div', { hidden: true }, ui.panel, ui.dock, ui.pick);
    root.append(css, ui.wrap);
    // Keep typing in the overlay from triggering SAP's own keyboard shortcuts.
    for (const t of ['keydown', 'keyup', 'keypress']) root.addEventListener(t, (e) => e.stopPropagation());
    speak();
    words.watch(root);
    document.documentElement.append(host);
    paint();
  }

  function logoff() {
    const el = data.logoff;
    signedOut = true;
    sessionStorage.removeItem(STATE);
    setOpen(false);
    if (el?.isConnected) clickOriginal(el);
  }
  function setOpen(open) {
    if (document.body) document.body.inert = open; // Tab must not reach SAP while it is covered
    ui.wrap.classList.toggle('is-open', open);
    ui.panel.inert = !open;
    ui.dock.inert = open;
  }
  // ---- light and dark ----
  const system = matchMedia('(prefers-color-scheme: dark)');
  // One button, a press moves to the next. Automatic is a screen with a sun, a slash and a moon.
  const THEMES = {
    auto: ['אוטומטי, לפי המחשב', 'M5 2h34a3 3 0 013 3v17a3 3 0 01-3 3H5a3 3 0 01-3-3V5a3 3 0 013-3zM22 25v5M15 30h14M31 10.7a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6zM31 6.6v1M31 19.4v1M24.1 13.5h1M36.9 13.5h1M26.1 8.6l.7.7M35.2 17.7l.7.7M35.9 8.6l-.7.7M26.8 17.7l-.7.7M23.5 7l-4 13M15.3 15.7A5.2 5.2 0 119.6 8.7a4.2 4.2 0 005.7 7z', '0 0 44 32'],
    light: ['בהיר', 'M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4'],
    dark: ['כהה', 'M20.5 14.5A8.5 8.5 0 119.5 3.5a7 7 0 0011 11z'],
  };
  function nextTheme() {
    const keys = Object.keys(THEMES);
    prefs.theme = keys[(keys.indexOf(prefs.theme) + 1) % keys.length];
    store({ theme: prefs.theme });
    paint();
  }
  function paint() {
    if (!host) return;
    host.dataset.theme = prefs.theme === 'auto' ? (system.matches ? 'dark' : 'light') : prefs.theme;
    if (sessionStorage.getItem(CrackPieLinks.LOOK) !== host.dataset.theme) sessionStorage.setItem(CrackPieLinks.LOOK, host.dataset.theme); // for the screens of SAP (dress.js)
    const [name, ...drawing] = THEMES[prefs.theme] || THEMES.auto;
    ui.theme.replaceChildren(icon(...drawing));
    ui.theme.title = `מראה: ${name}. לחיצה מחליפה`;
    ui.theme.setAttribute('aria-label', `מראה: ${name}`);
  }
  system.addEventListener('change', paint);

  // ---- the on-screen keyboard ----
  // It lies on top of the page without making it smaller. While it is open the panel takes only the
  // part that is still seen, the top bar scrolls away (overlay.css) and the field moves to the top.
  const seen = window.visualViewport;
  let covered = false;
  function keyboard() {
    if (!host) return;
    const { style } = ui.panel, full = ui.panel.offsetHeight + (parseFloat(style.top) || 0) + (parseFloat(style.bottom) || 0);
    const now = touch.matches && isOpen() && seen.scale < 1.05 && full - seen.height > 120; // less is the browser's own bar, or a hardware keyboard's
    const top = now ? Math.max(0, Math.min(seen.offsetTop, full - seen.height)) : 0;
    style.top = now ? `${top}px` : ''; style.bottom = now ? `${full - seen.height - top}px` : '';
    if (now === covered) return;
    covered = now;
    ui.panel.classList.toggle('keys', now);
    const el = root.activeElement;
    if (!now || !el?.matches('input,textarea') || ui.dialog.contains(el)) return;
    ui.panel.scrollTop += (el.closest('.find,label') || el).getBoundingClientRect().top - ui.panel.getBoundingClientRect().top - 12;
  }
  for (const t of ['resize', 'scroll']) seen?.addEventListener(t, keyboard);

  const isOpen = () => !!host && ui.wrap.classList.contains('is-open');

  // The first opening of a day starts at home. Later that day it continues from the last screen, and a phone always starts at home.
  const remember = () => { const day = new Date().toDateString(); prefs.last = { day, view: ENTRIES.some((e) => e.view === view) ? view : prefs.last.day === day ? prefs.last.view : 'today' }; store({ last: prefs.last }); };
  function begin() {
    const { day, view: at } = prefs.last;
    if (day !== new Date().toDateString()) { if (host) return go('today', true); view = 'today'; }
    else if (!host && !mobile.small.matches && ENTRIES.some((e) => e.view === at) && custom.fits(at)) view = at;
    remember();
  }
  // Whoever used CrackPie before the tour existed is not new.
  const tour = CrackPieTour({ h, move, studies, small: mobile.small, words, setLanguage, go: (to) => go(to), places: () => ({ nav: mobile.small.matches ? ui.tabs : ui.nav, find: find.input.parentElement, meters: mobile.small.matches ? ui.tabs.querySelectorAll('.tab')[custom.tabs().findIndex((e) => e.view === 'degree')] : ui.meters }) });
  let newcomer = false;
  function welcome() {
    if (!(newcomer || tour.midway()) || ui.wrap.hidden || !isOpen()) return;
    newcomer = false;
    prefs.toured = true; store({ toured: true });
    ui.panel.scrollTop = 0;
    tour.start(ui.panel);
  }
  function show() {
    if (stale) return; // the page is about to start over
    newcomer ||= !prefs.toured && !prefs.last.day && !prefs.owner;
    begin();
    readName();
    doodle = line = null;
    if (!host) build();
    if (isPicking()) endPick();
    if (web && !isOpen()) { trail = []; history.pushState(history.state, ''); }
    sessionStorage.removeItem(STATE);
    refresh(true);
    setOpen(true);
    count.opened();
    cloud.sync();
    ui.panel.focus({ preventScroll: true });
    if (view === 'marks') marks.enter();
    if (view === 'bookme') book?.enter(); if (view === 'projects') projects.enter(); if (view === 'rooms') free.enter();
    if (sems) sync();
    else loadSemesters();
    welcome();
  }
  function hide() {
    if (sending) return; // the answer to an action is still on its way
    tour.end();
    ui.dialog.close();
    sessionStorage.setItem(STATE, '1');
    notice = '';
    forgetUndo();
    setOpen(false);
  }

  // Escape first leaves the field, so that what was typed does not take CrackPie with it.
  function leaveField() {
    const el = root.activeElement;
    if (!el?.matches('input:not([type=checkbox]),select,textarea')) return false;
    if (el === ui.search && el.value) { el.value = ''; render(); } else if (el === find.input && el.value) find.clear(); else ui.panel.focus({ preventScroll: true });
    return true;
  }
  function handleKey(e) {
    if (e.key === 'Escape' && isOpen() && tour.end()) { /* the first Escape only ends the tour */ }
    else if (e.key === 'Escape' && isPicking()) stopPick();
    else if (e.key === 'Escape' && isOpen()) { if (!ui.dialog.open) { if (!leaveField()) hide(); } else if (!sending) ui.dialog.close(); }
    else if (e.altKey && e.code === 'KeyS' && (host || data.signedIn)) isOpen() ? hide() : show();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  function refresh(force) {
    data = CrackPieScan.scan();
    const next = String(!!data.logoff);
    if (!host || (!force && next === signature)) return;
    signature = next;
    if (force) render();
    else ui.logoff.hidden = !data.logoff;
  }

  function check() {
    refresh(false);
    if (data.login) { // login screen: get out of the way, and re-arm auto-open
      sessionStorage.removeItem(STATE);
      handled = false;
      if (host) { setOpen(false); host.remove(); host = null; }
      if (web && !told) { told = true; web.login(); }
      stale ||= !!sems;
      return;
    }
    // Whoever signed in now may be someone else, and the grades and the details of the one before are still in the memory of this page.
    if (stale) { if (stale === true) { stale = 'going'; location.reload(); } return; }
    if (!web && !data.signedIn && !data.app) return;
    if (handled) return;
    handled = true;
    if (sessionStorage.getItem(CrackPieLinks.PICKING) && data.signedIn) { if (!host) build(); startPick(); } // the page was replaced while choosing
    else if (web || (prefs.auto && data.signedIn && !closed())) show();
    else { if (!host) build(); setOpen(isOpen()); if (data.signedIn && !sems) loadSemesters(); } // ready also for whoever opens it later
  }

  chrome.runtime.onMessage.addListener((m) => {
    if (m.type === 'crackpie:toggle') isOpen() ? hide() : show();
  });
  if (web) web.show = () => (CrackPieScan.scan().login ? web.login() : show());
  // Another SAP tab changed them. What this page writes is announced here too, a moment later, and would take back what
  // was changed since. So nothing is taken while something is on its way, and then it is read as it is by now.
  async function changed(c) {
    // Someone else signed in, in another tab: this one still shows what it read of the student before.
    if (c.owner?.newValue && prefs.owner && c.owner.newValue !== prefs.owner) { if (stale !== 'going') { stale = 'going'; location.reload(); } return; }
    const keys = ['plans', 'auto', 'theme', 'kinds', 'needs', 'sorted', 'layout', 'links', 'cheese', 'cheeseDone', 'cheeseAuto', 'lang', 'count', 'catalogue', 'same', 'role'].filter((k) => c[k]?.newValue !== undefined);
    if (!keys.length) return;
    // null: Chrome would mix a default that is an object into what is stored
    const now = saving ? null : await chrome.storage.local.get(Object.fromEntries(keys.map((k) => [k, null])));
    if (!now || saving) { setTimeout(() => changed(c).catch(() => {}), 50); return; }
    // This page's own changes come back here as well, and are on the screen already. The storage orders the names inside by itself.
    const steady = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
    const other = ['plans', 'sorted', 'needs', 'catalogue'].some((k) => k in now && steady(now[k]) !== steady(prefs[k]));
    const { role: chosen, ...others } = now;
    Object.assign(prefs, others);
    if (chosen !== undefined && chosen !== prefs.role) become({ role: chosen });
    paint();
    if (c.lang && prefs.lang !== words.lang()) { speak(); inLanguage(); if (host) soft(); } else if (other && host && sems) soft();
    if (c.cheese && sems) { soft(); cheese.auto(); }
  }
  chrome.storage.onChanged.addListener((c) => { changed(c).catch(() => {}); });
  document.addEventListener('keydown', handleKey, true);
  // "Back" may bring this page from the memory of the browser as it was, after the student signed out. Read again, the page
  // of the web version is without CrackPie, so there only after a sign-out.
  window.addEventListener('pageshow', (e) => { if (e.persisted && (signedOut || !web)) location.reload(); });

  // Sign-in happens on Microsoft's site, so the portal's own password field is never
  // seen: arriving from another site counts as a new sign-in and re-arms auto-open.
  const arrival = performance.getEntriesByType('navigation')[0]?.type;
  if (arrival === 'navigate' && document.referrer && !document.referrer.startsWith(`${location.origin}/`)) sessionStorage.removeItem(STATE);

  chrome.storage.local.remove(['favorites', 'recent', 'seen']); // left over from earlier versions
  chrome.storage.local.get(prefs).then((stored) => {
    prefs = stored;
    custom.migrate();
    sapWords.start({ known: prefs.english, onchange: reword, onkeep: note });
    words.use(prefs.lang); sapWords.use(words.lang());
    check();
    let timer;
    new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(check, 400); })
      .observe(document.documentElement, { childList: true, subtree: true });
    setInterval(() => { if (!document.hidden && isOpen()) cloud.sync(); }, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && isOpen()) cloud.sync(); });
    // Changes inside the portal's frames are not seen above, so look again now and then.
    setInterval(() => {
      if (document.hidden) return;
      if (alive()) {
        check();
        // A registration window can be published while the page stays open.
        if (isOpen() && sems && Date.now() - looked > 10 * 60e3) { looked = Date.now(); if (needsTests()) loadTests(); if (studies()) api.windows().then((w) => { periods = w; soft(); }, () => {}); }
      }
      else trouble('התוסף עודכן, והדף הזה עדיין מריץ את הגרסה הקודמת. צריך לרענן אותו.');
    }, 5000);
  });
})();
