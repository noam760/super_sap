// The student's grades. The grade of each course comes from SAP, with no other sign-in. The Technion's grades
// site (grades.technion.ac.il) adds the parts of the grade and the scans, for whoever signs in there. It does not
// open inside another page, so background.js reads its pages with the sign-in the student made there. The web
// version shows only the grades of SAP. The grades stay in the memory of this page: they are not stored and not sent anywhere.
globalThis.CrackPieMarks = ({ h, icon, ltr, num, head, render: drawAll, here, stamp, advanced = () => false }) => {
  let sim = null; // the simulation, while it is open: { base: the grades it began with, values, target, cap }
  const render = () => { if (!sim) drawAll(); }; // what arrives meanwhile does not take the field from under the fingers
  const standing = CrackPieStanding, one = (n) => n.toFixed(1);
  const site = !globalThis.CrackPieWeb; // whether its pages can be read from here
  let taken = null, takenFailed = false, averages = null; // what SAP says, and the averages that come out of it
  const SITE = 'https://grades.technion.ac.il/';
  let list = null, state = '', busy = false, tried = 0; // state: '', 'signin' or 'failed'
  let marks = new Map(); // course id there: its rows, 'loading' or 'failed'
  const opened = new Set(), cards = new Map(); // course id: its card on the screen

  async function page(id = '') {
    const answer = await chrome.runtime.sendMessage({ type: 'crackpie:marks', id });
    if (answer?.page) return new DOMParser().parseFromString(answer.page, 'text/html'); // inert: nothing in it runs
    throw Object.assign(new Error('grades'), { signin: !!answer?.signin });
  }
  const clean = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  // "01/2026" is winter 2026-27: the year is the one in which the academic year begins.
  function semester(code) {
    const [, n, year] = /^0?([123])\/(\d{4})$/.exec(code || '') || [], y = Number(year);
    return n ? { at: y * 10 + Number(n), name: { 1: `חורף ${y}-${String(y + 1).slice(2)}`, 2: `אביב ${y + 1}`, 3: `קיץ ${y + 1}` }[n] } : { at: 0, name: code || '' };
  }
  function courses(doc) {
    return [...doc.querySelectorAll('li[data-sem]')].map((li) => ({ ...semester(li.dataset.sem),
      courses: [...li.querySelectorAll('a[href*="cID="]')].map((a) => {
        const text = clean(a), [, , number, name] = /^(\d+)\s+(\d+)\s+(.+)$/.exec(text) || [];
        return { id: /cID=(\d+)/.exec(a.getAttribute('href'))?.[1], number: number ? number.padStart(8, '0') : '', name: name || text };
      }).filter((c) => c.id) })).filter((s) => s.courses.length).sort((a, b) => b.at - a.at);
  }
  // The grade that counts: the one in the central computer, and without it the last of the finals:
  // A, then B, then the special one for reservists. "Exam A" is the exam alone, not a course grade.
  const given = (r) => /[\p{L}\d]/u.test(r.mark);
  function counts(list) {
    const central = list.find((r) => r.central && given(r));
    if (central) return central;
    const finals = list.filter((r) => r.turn && given(r)), dated = finals.every((r) => r.exam);
    return finals.sort((a, b) => (dated ? a.exam - b.exam : 0) || a.turn - b.turn).at(-1) || null;
  }
  const date = (text) => { const [, d, m, y] = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(text) || []; return y ? new Date(y, m - 1, d) : null; };
  // Columns are found by their titles, without spaces and vowel points.
  function rows(doc, id) {
    const table = doc.querySelector('table[id$="GV_StudentGrade"]');
    if (!table) return [];
    const all = [...table.rows], titles = [...(all.find((r) => r.querySelector('th'))?.cells || [])].map((c) => c.textContent.replace(/[\s\u0591-\u05c7]/g, ''));
    return all.filter((r) => !r.querySelector('th') && r.cells.length === titles.length).map((r) => {
      const get = (title) => clean(r.cells[titles.indexOf(title)]);
      const name = get('משימה'), kind = get('קטגוריה');
      const [, turn] = [name, kind].map((x) => /^final[\s_-]*(a|b|c|special)(?![a-z])/i.exec(x)).find(Boolean) || [];
      // The scan is a link to a page of the site. Anything else, such as a script, leads to the course there.
      const a = r.querySelector('a[href*="scan" i]') || (titles.includes('Scan') ? r.cells[titles.indexOf('Scan')].querySelector('a') : null);
      let scan = '';
      if (a) { try { const to = new URL(a.getAttribute('href'), SITE); if (to.href.startsWith(SITE)) scan = to.href; } catch { /* below */ } scan ||= `${SITE}content.aspx?cID=${id}`; }
      return { name, scan, mark: get('ציון'), central: /מחשב המרכזי/.test(name) || (!turn && /^finals?$/i.test(kind)),
        turn: turn ? { a: 1, b: 2, c: 3, special: 4 }[turn.toLowerCase()] : 0, exam: date(get('תאריךהבחינה')), at: date(get('תאריךפרסוםציון')) };
    }).filter((r) => r.name || r.mark);
  }

  async function load() {
    if (busy) return;
    busy = true; tried = Date.now();
    try {
      const found = courses(await page());
      list = found; state = ''; marks = new Map();
    } catch (e) { state = e.signin ? 'signin' : 'failed'; if (e.signin) list = null; }
    busy = false;
    render();
    const mine = marks;
    for (const c of (list || []).flatMap((s) => s.courses)) { if (mine !== marks || state) return; await open(c.id); } // the newest first, one course after another
  }
  async function open(id) {
    if (!site || state || Array.isArray(marks.get(id)) || marks.get(id) === 'loading') return;
    const mine = marks; // a refresh starts over
    mine.set(id, 'loading');
    try { mine.set(id, rows(await page(id), id)); } catch (e) { mine.set(id, 'failed'); if (e.signin && mine === marks) { state = 'signin'; list = null; } }
    if (mine !== marks) return;
    const old = cards.get(id), c = list?.flatMap((s) => s.courses).find((x) => x.id === id);
    if (state || !c || !old?.isConnected) { render(); return; }
    const held = old.contains(old.getRootNode().activeElement); // only this card is drawn again
    old.replaceWith(card(shown.get(id)));
    if (held) cards.get(id).firstChild.focus({ preventScroll: true });
  }
  function enter(again = false) {
    CrackPieApi.results().then((x) => { taken = x; takenFailed = false; stamp(true); }, () => { takenFailed = true; stamp(false); }).then(render);
    if (site && (again || !list || state)) load();
  }
  async function signin() {
    const answer = await chrome.runtime.sendMessage({ type: 'crackpie:marks-signin' }).catch(() => null);
    if (!answer || answer.error) window.open(SITE, '_blank', 'noopener');
  }
  if (site) chrome.runtime.onMessage.addListener((m) => { if (m.type === 'crackpie:marks-ready') load(); });
  // Coming back from signing in on the other tab.
  const back = () => { if (!document.hidden && here() && state === 'signin' && Date.now() - tried > 1500) load(); };
  window.addEventListener('focus', back);
  document.addEventListener('visibilitychange', back);

  const link = (href, name, className = 'pill soft-fill') => h('a', { className, href, target: '_blank', rel: 'noopener noreferrer' }, name);
  function body(c) {
    const found = marks.get(c.id);
    if (found === 'failed') return h('p', {}, 'הציונים של הקורס לא נטענו. ', h('button', { className: 'pill', onclick: () => open(c.id) }, 'ניסיון נוסף'));
    if (!Array.isArray(found)) return h('p', { className: 'soft' }, 'מביא את הציונים...');
    const final = counts(found);
    return h('div', {}, found.length ? h('ul', { className: 'asks' }, ...found.map((r) => h('li', {}, h('span', { className: 'name' }, r.name, r.at ? h('small', {}, `פורסם ב-${r.at.toLocaleDateString(CrackPieWords.locale(), { day: 'numeric', month: 'long', year: 'numeric' })}`) : ''), r === final ? h('span', { className: 'tag mark' }, 'הציון הקובע') : '',
      r.scan ? link(r.scan, 'סריקת מבחן') : '',
      r.mark ? h('b', { className: 'mark' }, ltr(r.mark)) : h('span', { className: 'points' }, 'עוד אין ציון'))))
      : h('p', { className: 'soft' }, 'עוד לא פורסמו ציונים בקורס הזה.'),
    h('div', { className: 'actions' }, link(`${SITE}content.aspx?cID=${c.id}`, 'פתיחה באתר הציונים')));
  }
  // One list of both: SAP's courses, and with each what the grades site has about it.
  const shown = new Map(); // course id on the site: the course as it is on the screen
  function semesters() {
    const all = new Map();
    const at = (key, name) => { if (!all.has(key)) all.set(key, { at: key, name, courses: [] }); return all.get(key).courses; };
    const rest = new Map((list || []).flatMap((x) => x.courses.map((c) => [`${x.at} ${c.number}`, { ...c, sem: x }])));
    for (const c of taken || []) {
      const [year, session] = c.sem.split('-').map(Number), when = year ? year * 10 + session - 199 : 0, key = `${when} ${c.id}`;
      at(when, c.semester || 'בלי סמסטר').push({ sem: c.sem, number: c.id, name: c.name, points: c.points, mark: c.mark, status: c.code === '01' ? 'בלימודים' : c.status, failed: c.code === '03', id: rest.get(key)?.id || '' });
      rest.delete(key);
    }
    for (const c of rest.values()) at(c.sem.at, c.sem.name).push({ number: c.number, name: c.name, points: 0, mark: '', status: '', id: c.id });
    shown.clear();
    const sorted = [...all.values()].sort((a, b) => b.at - a.at);
    for (const c of sorted.flatMap((x) => x.courses)) if (c.id) shown.set(c.id, c);
    return sorted;
  }
  // What a course does to the average, in words.
  function effect(c, from = averages) {
    const e = c.sem && from?.of({ id: c.number, sem: c.sem });
    if (!e) return '';
    if (e.replaced) return ', לא נספר בממוצע: יש ציון מאוחר יותר';
    return Math.abs(e.by) < 0.05 ? '' : e.by > 0 ? `, מעלה את הממוצע ב-${one(e.by)}` : `, מוריד את הממוצע ב-${one(-e.by)}`;
  }
  const near = (n, least) => (n < least && Number(one(n)) >= least ? (Math.floor(n * 100) / 100).toFixed(2) : one(n)); // 64.97 is not shown as 65.0
  const CHECKS = { average: ['ממוצע מצטבר', near], success: ['קורסים שהושלמו בהצלחה', (n, least) => `${near(n, least)}%`], lowest: ['הציון הנמוך ביותר שנספר', near], first: ['נק"ז בשני הסמסטרים הראשונים', (n) => num(n)] };
  // The notice on the home screen. It has no numbers, because others may be looking at the screen too.
  const isLow = (courses) => standing.checks(courses || [], advanced()).some((x) => x.low);
  const warning = (courses, go) => (isLow(courses) ? h('div', { className: 'window' }, h('div', {}, h('b', {}, 'כדאי לבדוק את המצב האקדמי'), h('small', {}, 'לפי חישוב של CrackPie מהציונים ב-SAP. ההתראה מוצגת רק לך.')), h('button', { className: 'pill primary', onclick: go }, 'לפרטים')) : '');
  // The academic standing. It opens by itself only when something is under a condition.
  let folded = null; // what the student chose
  function academic() {
    const list = standing.checks(taken || [], advanced()), low = list.some((x) => x.low);
    if (!list.length) return '';
    return h('details', { className: `course standing${low ? ' low' : ''}`, open: folded === null ? low : !folded, ontoggle: (e) => { if (e.currentTarget.isConnected) folded = !e.currentTarget.open; } }, h('summary', {}, h('span', { className: 'name' }, 'מצב אקדמי', h('small', {}, low ? 'לפי הציונים ב-SAP, המצב האקדמי עלול להיחשב לא תקין' : 'לא נמצאה בעיה במה שאפשר לבדוק לפי הציונים')), low ? h('span', { className: 'tag warn' }, 'כדאי לבדוק') : '', icon('M6 9l6 6 6-6')),
      h('div', { className: 'body' }, h('ul', { className: 'asks' }, ...list.map((x) => { const [name, show] = CHECKS[x.key]; return h('li', {}, h('span', { className: 'name' }, name, h('small', {}, `הסף: ${show(x.least, 0).replace('.0', '')}`)), h('b', { className: 'mark' }, ltr(show(x.value, x.least))), h('span', { className: x.low ? 'tag warn' : 'tag mark' }, x.low ? 'מתחת לסף' : 'עומד בסף')); })),
        h('p', { className: 'soft' }, advanced() ? 'זה חישוב של CrackPie ולא הודעה של הטכניון, וההחלטה היא של בית הספר לתארים מתקדמים ושל הפקולטה. לא נבדקים כאן קורסי השלמה, אנגלית, לוחות זמנים והתקדמות המחקר.' : 'זה חישוב של CrackPie ולא הודעה של הטכניון, וההחלטה היא של הפקולטה. לא נבדקים כאן החובות בפיזיקה, באנגלית ובעברית, משך הלימודים ותוכנית שנקבעה בסמסטר קודם. למי שפטור מאנגלית, או שאין לו אנגלית בשנה הראשונה, הסף בשני הסמסטרים הראשונים הוא 24 נק"ז.'),
        h('div', { className: 'actions' }, link(advanced() ? CrackPieApi.advanced().source : standing.LINK, 'איך זה עובד בטכניון'))));
  }
  function summary() {
    if (averages?.all == null) return '';
    return h('div', { className: 'window averages' }, h('div', {}, h('small', {}, 'ממוצע מצטבר'), h('b', { className: 'big' }, ltr(one(averages.all))), h('small', {}, averages.binary ? `${num(averages.earned)} נק"ז, מתוכם ${num(averages.binary)} עובר בינארי` : `${num(averages.earned)} נק"ז`)),
      h('small', { className: 'how' }, 'חישוב של CrackPie: ממוצע משוקלל בנק"ז. ציון נכשל נספר, "עבר" לא, ובקורס שחזרו עליו קובע הציון האחרון.'));
  }
  function title(x) {
    const mine = averages?.semesters.get(x.courses.find((c) => c.sem)?.sem);
    return h('div', { className: 'semester' }, h('h3', { className: 'section' }, x.name), mine ? h('span', { className: 'points' }, h('span', {}, `ממוצע הסמסטר: ${one(mine.average)}`), h('span', {}, `מצטבר עד סופו: ${one(mine.sofar)}`)) : '');
  }
  function card(c) {
    const found = marks.get(c.id), final = Array.isArray(found) ? counts(found) : null, mark = c.mark || final?.mark;
    const top = [h('span', { className: 'name' }, c.name, c.number ? h('small', {}, ltr(c.number), c.points ? `, ${num(c.points)} נק"ז` : '', c.failed ? `, ${c.status}` : '', effect(c)) : ''),
      mark ? h('span', { className: 'tag mark' }, /\d/.test(mark) ? `ציון ${mark}` : mark) : c.status || Array.isArray(found) ? h('span', { className: 'points' }, c.status || 'עוד אין ציון סופי') : ''];
    if (!c.id) return h('div', { className: 'course flat' }, ...top);
    const el = h('details', { className: 'course', open: opened.has(c.id), ontoggle: () => { if (el.open) { opened.add(c.id); if (!marks.has(c.id)) open(c.id); } else opened.delete(c.id); } },
      h('summary', {}, ...top, icon('M6 9l6 6 6-6')),
      h('div', { className: 'body' }, body(c)));
    cards.set(c.id, el);
    return el;
  }
  // ---- the simulation: other grades, and what they do to the average. It changes nothing outside this screen ----
  function simulation() {
    const { base, values } = sim, now = standing.averages(base), courses = standing.playable(base), fields = new Map(), written = [], titles = [];
    head('סימולציה', false, h('button', { className: 'pill primary', onclick: () => { sim = null; drawAll(); } }, 'סיום הסימולציה'));
    const big = h('b', { className: 'big' }), change = h('small'), answer = h('div', { role: 'status' });
    const reset = h('button', { className: 'pill soft-fill', onclick: () => { values.clear(); for (const [key, { input, course }] of fields) { input.value = course.mark; input.removeAttribute('aria-invalid'); } draw(); } }, 'איפוס הציונים');
    const number = (props) => h('input', { type: 'number', min: 0, max: 100, step: 'any', inputMode: 'decimal', ...props });
    const read = (input) => { const n = Number(input.value), bad = input.validity.badInput || (input.value !== '' && !(n >= 0 && n <= 100)); if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); return bad || input.value === '' ? null : Math.round(n * 100) / 100; };
    const put = (key, mark) => { const { course } = fields.get(key); if (mark === null || (course.mark !== '' && mark === Number(course.mark))) values.delete(key); else values.set(key, String(mark)); };
    const place = (list) => { for (const { course, to } of list) { const key = standing.key(course); fields.get(key).input.value = to; fields.get(key).input.removeAttribute('aria-invalid'); put(key, to); } draw(); };
    function result(list) {
      const x = standing.reach(list, sim.target, sim.cap);
      if (x.state === 'none') return [h('p', {}, 'אין עדיין ציון שנספר בממוצע. אפשר לכתוב ציון צפוי בקורס שבלימודים.')];
      if (x.state === 'there') return [h('p', {}, 'הממוצע בסימולציה כבר מגיע לזה.')];
      if (x.state === 'far') return [h('p', {}, `גם אם כל הציונים יעלו ל-${num(sim.cap)}, הממוצע יהיה ${near(x.most, sim.target)}.`)];
      const row = ({ course, to }, ...more) => h('li', {}, h('span', { className: 'name' }, course.name, h('small', {}, `${num(course.points)} נק"ז`)), h('b', { className: 'mark' }, ltr(`${num(Number(course.mark))} → ${to}`)), ...more);
      const several = x.courses.length > 1, few = x.alone.length > 6 ? x.alone.slice(0, 5) : x.alone;
      return [h('p', {}, h('b', {}, several ? `צריך לשפר לפחות ${x.courses.length} קורסים. זו דרך אחת:` : few.length > 1 ? 'מספיק לשפר קורס אחד. כל אחד מאלה מספיק לבדו:' : 'מספיק לשפר קורס אחד:')),
        h('ul', { className: 'asks' }, ...(several ? x.courses.map((c) => row(c)) : few.map((c) => row(c, h('button', { className: 'pill soft-fill', 'aria-label': `הצבה בסימולציה: ${c.course.name}`, onclick: () => place([c]) }, 'הצבה בסימולציה'))))),
        few.length < x.alone.length ? h('p', { className: 'soft' }, `ועוד ${x.alone.length - few.length} אפשרויות.`) : '',
        several ? h('div', { className: 'actions' }, h('button', { className: 'pill soft-fill', onclick: () => place(x.courses) }, 'הצבה בסימולציה')) : '',
        h('p', { className: 'soft' }, 'בקורס שחוזרים עליו קובע הציון האחרון. לא נבדק כאן אם אפשר לחזור על הקורס.')];
    }
    function draw() {
      const list = standing.simulate(base, values), then = standing.averages(list), by = then.all === null || now.all === null ? null : Number(one(then.all)) - Number(one(now.all));
      big.replaceChildren(then.all === null ? '-' : ltr(one(then.all)));
      change.textContent = now.all === null ? '' : [`עכשיו: ${one(now.all)}`, ...(by === null ? [] : [Math.abs(by) < 0.05 ? 'בלי שינוי' : by > 0 ? `עלייה של ${one(by)}` : `ירידה של ${one(-by)}`])].join(', '); // in one piece: a comma of its own lands on the wrong side after a translation
      reset.hidden = !values.size;
      for (const { course, small, row, input, pass } of written) { const passed = values.get(standing.key(course)) === standing.PASS; pass.setAttribute('aria-pressed', passed); input.disabled = passed; small.lastChild.textContent = effect({ number: course.id, sem: course.sem }, then); row.classList.toggle('changed', values.has(standing.key(course))); }
      for (const { sem, el } of titles) { const mine = then.semesters.get(sem); el.replaceChildren(...(mine ? [h('span', {}, `ממוצע הסמסטר: ${one(mine.average)}`), h('span', {}, `מצטבר עד סופו: ${one(mine.sofar)}`)] : [])); }
      answer.replaceChildren(...(sim.target === null ? [] : result(list).filter(Boolean)));
    }
    const line = (course) => {
      const key = standing.key(course), small = h('small', {}, ltr(course.id), `, ${num(course.points)} נק"ז`, h('span'));
      const input = number({ value: values.has(key) && values.get(key) !== standing.PASS ? values.get(key) : course.mark, placeholder: 'ציון', 'aria-label': `ציון בסימולציה: ${course.name}`, oninput: () => { put(key, read(input)); draw(); } });
      // The grade stays written while the course is a pass, and counts again when that is taken back.
      const pass = h('button', { className: 'pill soft-fill', 'aria-pressed': 'false', 'aria-label': `עובר בינארי: ${course.name}`, onclick: () => { if (values.get(key) === standing.PASS) put(key, read(input)); else values.set(key, standing.PASS); draw(); } }, 'עובר בינארי');
      const row = h('li', {}, h('span', { className: 'name' }, course.name, small), h('span', { className: 'points' }, course.code === '01' ? 'בלימודים' : `ציון ${course.mark}`), pass, input);
      fields.set(key, { input, course }); written.push({ course, small, row, input, pass });
      return row;
    };
    const target = number({ value: sim.target ?? '', step: 0.1, oninput: () => { sim.target = read(target); draw(); } });
    const cap = number({ value: sim.cap, step: 1, oninput: () => { const n = read(cap); sim.cap = n === null ? 100 : Math.floor(n); draw(); } });
    const sems = [...new Set(courses.map((c) => c.sem))].sort().reverse();
    const lists = sems.flatMap((sem) => { const el = h('span', { className: 'points' }), mine = courses.filter((c) => c.sem === sem); titles.push({ sem, el });
      return [h('div', { className: 'semester' }, h('h3', { className: 'section' }, mine[0].semester || 'בלי סמסטר'), el), h('ul', { className: 'asks played' }, ...mine.map(line))]; });
    draw();
    return [h('p', { className: 'soft' }, 'משנים ציונים ורואים מה קורה לממוצע. הציונים ב-SAP לא משתנים, ושום דבר לא נשמר ולא נשלח.', ' ', h('span', {}, 'קורס שמסומן "עובר בינארי" לא נכנס לממוצע. לא נבדק כאן אם אפשר לקבל בו עובר בינארי.')),
      h('div', { className: 'window averages playing' }, h('div', { 'aria-live': 'polite' }, h('small', {}, 'ממוצע בסימולציה'), big, change), reset),
      h('section', { className: 'where goal' }, h('h3', { className: 'section' }, 'לאיזה ממוצע להגיע?'), h('div', { className: 'form' }, h('label', { className: 'field' }, 'הממוצע הרצוי', target), h('label', { className: 'field' }, 'הציון הגבוה ביותר בקורס שמשפרים', cap)), answer),
      ...lists];
  }
  const start = () => { sim = { base: taken, values: new Map(), target: null, cap: 100 }; drawAll(); };

  function screen() {
    if (sim) return simulation();
    head('הציונים שלי', false, taken && standing.playable(taken).length ? h('button', { className: 'pill primary', onclick: start }, 'סימולציה') : '');
    const again = (name, onclick) => h('button', { className: 'pill', onclick }, name);
    const offer = !site ? '' : state === 'signin' ? h('div', { className: 'window' }, h('div', {}, h('b', {}, 'גם ציוני מטלות, מבחנים וסריקות'), h('small', {}, 'הם נמצאים באתר הציונים, שדורש התחברות משלו. ייפתח חלון קטן של האתר, והוא ייסגר לבד אחרי ההתחברות.')),
      h('div', { className: 'actions' }, h('button', { className: 'pill primary', onclick: signin }, 'התחברות לאתר הציונים'), h('button', { className: 'pill soft-fill', onclick: load }, 'ניסיון נוסף')))
      : state === 'failed' && !busy ? h('p', { className: 'notice' }, 'אתר הציונים לא ענה, ולכן חסרים כאן ציוני המטלות והסריקות. ', again('ניסיון נוסף', load), link(SITE, 'פתיחת אתר הציונים', 'pill')) : '';
    const failed = takenFailed ? h('p', { className: 'notice' }, taken ? 'העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם. ' : 'לא הצלחתי לקבל את הציונים מ-SAP. ', again('ניסיון נוסף', () => { takenFailed = false; enter(); render(); })) : '';
    if (!taken && !takenFailed) return [offer, h('p', { className: 'soft' }, 'מביא את הציונים...')];
    const all = semesters();
    averages = taken && standing.averages(taken);
    return [failed, summary(), academic(), h('p', { className: 'soft' }, list ? 'הציון הסופי מגיע מ-SAP. אתר הציונים מוסיף את מה שאין שם: ציוני מטלות ומבחנים, תאריכי פרסום וסריקות. הם לא נשמרים ולא נשלחים לשום מקום.' : 'הציונים מגיעים מ-SAP, בלי התחברות נוספת. הם לא נשמרים ולא נשלחים לשום מקום.'), offer,
      ...(all.length ? all.flatMap((x) => [title(x), h('div', { className: 'list' }, ...x.courses.map(card))]) : taken ? [h('p', { className: 'empty' }, 'עוד אין ציונים ב-SAP.')] : [])];
  }
  // In advance, without a window: whoever is not signed in there is asked only on the screen itself.
  const ahead = () => { if (site && !list && !state) load(); };
  return { screen, enter, ahead, warning };
};
