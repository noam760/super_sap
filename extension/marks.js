// The student's grades. The grade of each course comes from SAP, with no other sign-in. The Technion's grades
// site (grades.technion.ac.il) adds the parts of the grade and the scans, for whoever signs in there. It does not
// open inside another page, so background.js reads its pages with the sign-in the student made there. The web
// version shows only the grades of SAP. The grades stay in the memory of this page: they are not stored and not sent anywhere.
globalThis.SuperSapMarks = ({ h, icon, ltr, num, head, render, here, stamp }) => {
  const site = !globalThis.SuperSapWeb; // whether its pages can be read from here
  let taken = null, takenFailed = false; // what SAP says
  const SITE = 'https://grades.technion.ac.il/';
  let list = null, state = '', busy = false, tried = 0; // state: '', 'signin' or 'failed'
  let marks = new Map(); // course id there: its rows, 'loading' or 'failed'
  const opened = new Set(), cards = new Map(); // course id: its card on the screen

  async function page(id = '') {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:marks', id });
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
    SuperSapApi.results().then((x) => { taken = x; takenFailed = false; stamp(true); }, () => { takenFailed = true; stamp(false); }).then(render);
    if (site && (again || !list || state)) load();
  }
  async function signin() {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:marks-signin' }).catch(() => null);
    if (!answer || answer.error) window.open(SITE, '_blank', 'noopener');
  }
  if (site) chrome.runtime.onMessage.addListener((m) => { if (m.type === 'supersap:marks-ready') load(); });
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
    return h('div', {}, found.length ? h('ul', { className: 'asks' }, ...found.map((r) => h('li', {}, h('span', { className: 'name' }, r.name, r.at ? h('small', {}, `פורסם ב-${r.at.toLocaleDateString(SuperSapWords.locale(), { day: 'numeric', month: 'long', year: 'numeric' })}`) : ''), r === final ? h('span', { className: 'tag mark' }, 'הציון הקובע') : '',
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
      at(when, c.semester || 'בלי סמסטר').push({ number: c.id, name: c.name, points: c.points, mark: c.mark, status: c.code === '01' ? 'בלימודים' : c.status, failed: c.code === '03', id: rest.get(key)?.id || '' });
      rest.delete(key);
    }
    for (const c of rest.values()) at(c.sem.at, c.sem.name).push({ number: c.number, name: c.name, points: 0, mark: '', status: '', id: c.id });
    shown.clear();
    const sorted = [...all.values()].sort((a, b) => b.at - a.at);
    for (const c of sorted.flatMap((x) => x.courses)) if (c.id) shown.set(c.id, c);
    return sorted;
  }
  function card(c) {
    const found = marks.get(c.id), final = Array.isArray(found) ? counts(found) : null, mark = c.mark || final?.mark;
    const top = [h('span', { className: 'name' }, c.name, c.number ? h('small', {}, ltr(c.number), c.points ? `, ${num(c.points)} נק"ז` : '', c.failed ? `, ${c.status}` : '') : ''),
      mark ? h('span', { className: 'tag mark' }, /\d/.test(mark) ? `ציון ${mark}` : mark) : c.status || Array.isArray(found) ? h('span', { className: 'points' }, c.status || 'עוד אין ציון סופי') : ''];
    if (!c.id) return h('div', { className: 'course flat' }, ...top);
    const el = h('details', { className: 'course', open: opened.has(c.id), ontoggle: () => { if (el.open) { opened.add(c.id); if (!marks.has(c.id)) open(c.id); } else opened.delete(c.id); } },
      h('summary', {}, ...top, icon('M6 9l6 6 6-6')),
      h('div', { className: 'body' }, body(c)));
    cards.set(c.id, el);
    return el;
  }
  function screen() {
    head('הציונים שלי', false);
    const again = (name, onclick) => h('button', { className: 'pill', onclick }, name);
    const offer = !site ? '' : state === 'signin' ? h('div', { className: 'window' }, h('div', {}, h('b', {}, 'גם ציוני מטלות, מבחנים וסריקות'), h('small', {}, 'הם נמצאים באתר הציונים, שדורש התחברות משלו. ייפתח חלון קטן של האתר, והוא ייסגר לבד אחרי ההתחברות.')),
      h('div', { className: 'actions' }, h('button', { className: 'pill primary', onclick: signin }, 'התחברות לאתר הציונים'), h('button', { className: 'pill soft-fill', onclick: load }, 'ניסיון נוסף')))
      : state === 'failed' && !busy ? h('p', { className: 'notice' }, 'אתר הציונים לא ענה, ולכן חסרים כאן ציוני המטלות והסריקות. ', again('ניסיון נוסף', load), link(SITE, 'פתיחת אתר הציונים', 'pill')) : '';
    const failed = takenFailed ? h('p', { className: 'notice' }, taken ? 'העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם. ' : 'לא הצלחתי לקבל את הציונים מ-SAP. ', again('ניסיון נוסף', () => { takenFailed = false; enter(); render(); })) : '';
    if (!taken && !takenFailed) return [offer, h('p', { className: 'soft' }, 'מביא את הציונים...')];
    const all = semesters();
    return [failed, h('p', { className: 'soft' }, list ? 'הציון הסופי מגיע מ-SAP. אתר הציונים מוסיף את מה שאין שם: ציוני מטלות ומבחנים, תאריכי פרסום וסריקות. הם לא נשמרים ולא נשלחים לשום מקום.' : 'הציונים מגיעים מ-SAP, בלי התחברות נוספת. הם לא נשמרים ולא נשלחים לשום מקום.'), offer,
      ...(all.length ? all.flatMap((x) => [h('h3', { className: 'section' }, x.name), h('div', { className: 'list' }, ...x.courses.map(card))]) : taken ? [h('p', { className: 'empty' }, 'עוד אין ציונים ב-SAP.')] : [])];
  }
  // In advance, without a window: whoever is not signed in there is asked only on the screen itself.
  const ahead = () => { if (site && !list && !state) load(); };
  return { screen, enter, ahead };
};
