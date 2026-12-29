// Courses from CheeseFork, pinned in SAP. cheesefork.js notes them, and here they are offered.
// The first time the student confirms, and can choose there that new ones are pinned by themselves.
//  prefs.cheese      what CheeseFork shows, by semester
//  prefs.cheeseDone  what was already handled: never sent again by itself, so a course that
//                    the student unpinned stays unpinned
//  prefs.cheeseAuto  the student's choice
globalThis.CrackPieCheese = ({ h, act, store, prefs, sure, pins, setPins, semesters, say, redraw, choose }) => {
  const api = CrackPieApi;
  const count = (n) => (n === 1 ? 'קורס אחד' : `${n} קורסים`);
  const listed = (s) => prefs().cheese[s.id]?.ids || [];
  const booked = (s, id) => (prefs().plans[s.id] || []).some((c) => c.id === id && c.fromSap);
  const missing = (s, pinned = pins(s.id)) => (pinned ? listed(s).filter((id) => !pinned.some((p) => p.id === id) && !booked(s, id)) : []);
  const unhandled = (s, ids) => ids.filter((id) => !(prefs().cheeseDone[s.id] || []).includes(id));
  // A course that SAP does not offer in the semester cannot be pinned in it.
  async function known(s, ids) {
    const all = new Map((await api.courses(s)).map((c) => [c.id, c]));
    return { found: ids.filter((id) => all.has(id)).map((id) => all.get(id)), absent: ids.filter((id) => !all.has(id)) };
  }
  // Marked before sending: a lost answer must not lead to a second try.
  async function mark(s, ids) {
    const { cheeseDone = {} } = await chrome.storage.local.get('cheeseDone');
    prefs().cheeseDone = { ...cheeseDone, [s.id]: [...new Set([...(cheeseDone[s.id] || []), ...ids])] };
    await chrome.storage.local.set({ cheeseDone: prefs().cheeseDone });
  }
  // One after the other. Without an answer from SAP it stops rather than keep sending.
  async function send(s, list) {
    const sent = [], failed = [];
    for (const c of list) {
      try { await api.pin(s, c.id); sent.push(c); } catch (e) { failed.push(`${c.name}: ${e.message}`); if (!e.sap) break; }
    }
    if (sent.length) setPins(s.id, [...(pins(s.id) || []).filter((p) => !sent.some((c) => c.id === p.id)), ...sent.map((c) => ({ id: c.id, name: c.name, points: c.points, refs: [] }))]);
    return { sent, failed };
  }
  // Two SAP tabs must not pin the same course twice.
  const alone = (run) => navigator.locks.request('crackpie:cheese', run);

  function ask(s) {
    const names = h('ul', { className: 'plain' });
    const auto = h('input', { type: 'checkbox', checked: true });
    let ready = [];
    act({
      title: 'נעיצת הקורסים מצ\'יזפורק', button: 'נעיצת כולם',
      text: [names, `הקורסים יישמרו ברשימת הפריטים שנבחרו ב-SAP, ל${s.name}. נעיצה היא לא רישום.`,
        prefs().cheeseAuto ? '' : h('label', { className: 'tick' }, auto, 'מעכשיו לנעוץ לבד כל קורס חדש מצ\'יזפורק')],
      prepare: async () => {
        const { found, absent } = await known(s, missing(s, await api.pinned(s)));
        ready = found;
        names.replaceChildren(...found.map((c) => h('li', {}, h('b', {}, c.name))));
        const note = absent.length ? `לא נמצאו ב-SAP בסמסטר הזה, ולכן לא יינעצו: ${absent.join(', ')}.` : '';
        if (!found.length) throw new Error(note || 'כל הקורסים כבר נעוצים.');
        return note;
      },
      run: () => alone(async () => {
        if (!prefs().cheeseAuto && auto.checked) { prefs().cheeseAuto = true; store({ cheeseAuto: true }); }
        await mark(s, listed(s));
        const { sent, failed } = await send(s, ready);
        if (failed.length) throw new Error([sent.length ? `ננעצו ${sent.length} מתוך ${ready.length}.` : '', ...failed].filter(Boolean).join('\n'));
        return sent.length === 1 ? `${sent[0].name} ננעץ.` : `${count(sent.length)} מצ'יזפורק ננעצו.`;
      }),
    });
  }

  // New courses, once the student chose that they are pinned by themselves. Not before it is sure whose choice and courses
  // these are: on a shared computer they may be of the student before, and would be pinned in the SAP of this one.
  let running = false, again = false;
  async function auto() {
    if (!prefs().cheeseAuto || !sure()) return;
    if (running) { again = true; return; }
    running = true;
    try {
      do {
        again = false;
        for (const s of semesters()) {
          if (!unhandled(s, listed(s)).length) continue;
          await alone(async () => {
            const stored = await chrome.storage.local.get({ cheeseAuto: false, cheeseDone: {} });
            Object.assign(prefs(), stored);
            if (!stored.cheeseAuto) return;
            const fresh = unhandled(s, missing(s, await api.pinned(s)));
            if (!fresh.length) return;
            const { found } = await known(s, fresh);
            if (!found.length) return;
            await mark(s, found.map((c) => c.id));
            const { sent, failed } = await send(s, found);
            say([sent.length ? `נוספו לנעוצים מצ'יזפורק, ל${s.name}: ${sent.map((c) => c.name).join(', ')}.` : '',
              failed.length ? `חלק מהקורסים מצ'יזפורק לא ננעצו. ${failed.join(' ')}` : ''].filter(Boolean).join(' '));
          });
        }
      } while (again);
    } catch (e) { console.warn('CrackPie', e); /* nothing was sent: the next reading tries again */ } finally { running = false; }
  }

  const offer = (s, ids) => h('div', { className: 'window' }, h('div', {}, h('b', {}, `${count(ids.length)} מצ'יזפורק עוד לא ${ids.length === 1 ? 'נעוץ' : 'נעוצים'}`), h('p', {}, `מהמערכת שבנית ל${s.name}`)),
    h('button', { className: 'pill primary', onclick: () => ask(s) }, ids.length === 1 ? 'נעיצה' : 'נעיצת כולם'));
  // On the home page: only what is new, for each semester.
  function home() {
    if (prefs().cheeseAuto) return '';
    const offers = semesters().map((s) => [s, unhandled(s, missing(s))]).filter(([, ids]) => ids.length);
    return offers.length ? h('div', {}, ...offers.map(([s, ids]) => offer(s, ids))) : '';
  }

  // ---- "pull from CheeseFork": the press itself is the student's consent ----
  const SITE = 'https://cheesefork.cf/';
  const web = !!globalThis.CrackPieWeb; // on a phone the list arrives through the clipboard
  const HOW = 'בצ\'יזפורק, כשמחוברים אליו, לוחצים "שיתוף מערכת" ואז "העתק קישור". מדביקים כאן את הקישור פעם אחת, ומאז לחיצה אחת מספיקה.';
  // A phone has no tabs to read from. The student's own share link opens the schedule to anyone
  // who has it, so it is read the way CheeseFork's page reads it: the numbers of the courses only.
  const linked = (text) => /^https:\/\/cheesefork\.cf\/\S*[?&]uid=([\w-]{10,128})(?:[&#]|$)/.exec((text || '').trim())?.[1] || '';
  const STORE = 'https://firestore.googleapis.com/v1/projects/cheesefork-de9af/databases/(default)/documents/users/';
  const KEY = 'AIzaSyAfKPyTM83mkLgdQTdx9YS9UXywiswwIYI'; // printed in CheeseFork's own page
  async function shared(uid) {
    return Promise.all(semesters().map(async (s) => {
      const at = `${s.id.slice(0, 4)}0${Number(s.id.slice(5)) - 199}`; // 2026-200 is 202601 there
      const r = await fetch(`${STORE}${uid}/semesters/${at}?key=${KEY}&mask.fieldPaths=${encodeURIComponent(`\`${at}_courses\``)}`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (r.status === 404) return { none: true }; // nothing was built for this semester
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const values = (await r.json()).fields?.[`${at}_courses`]?.arrayValue?.values || [];
      return { semester: s.id, ids: values.map((v) => v.stringValue).filter((id) => /^\d{8}$/.test(id)) };
    }));
  }
  let typed = '';
  let busy = false, note = null; // { text, open } under the button
  async function take(tabs) {
    if (tabs.length && tabs.every((t) => t.none)) return { text: 'בקישור הזה אין מערכת לסמסטר הנוכחי או לסמסטר שאחריו. בודקים בצ\'יזפורק שמחוברים לחשבון שלך, ומעתיקים שוב את הקישור.', open: true };
    if (tabs.some((t) => t.none)) tabs = tabs.filter((t) => t.semester);
    if (!tabs.length) return { open: true, text: web ? 'לא הודבק קישור מצ\'יזפורק. מעתיקים אותו שם, מדביקים אותו בתיבה, ולוחצים שוב.' : 'צ\'יזפורק לא פתוח. פותחים אותו בדפדפן הזה, מוודאים שהמערכת שלך מופיעה בו, ולוחצים שוב על המשיכה.' };
    const schedules = new Map();
    for (const t of tabs) if (t.semester) schedules.set(t.semester, [...new Set([...(schedules.get(t.semester) || []), ...t.ids])]);
    if (!schedules.size) {
      return tabs.some((t) => t.other) ? { text: 'בצ\'יזפורק לא פתוחה המערכת שלך, אלא מערכת ששיתפו איתך או דף אחר. עוברים שם למערכת שלך ולוחצים שוב.', open: true }
        : { text: 'צ\'יזפורק פתוח, אבל הוא לא ענה. מרעננים את הלשונית שלו ולוחצים שוב.' };
    }
    const mine = semesters().filter((s) => schedules.has(s.id));
    if (!mine.length) return { text: 'המערכת שפתוחה בצ\'יזפורק היא לסמסטר שהסתיים או שעוד לא פורסם ב-SAP. בוחרים שם סמסטר אחר ולוחצים שוב.' };
    const lines = [];
    for (const s of mine) await alone(async () => {
      const ids = schedules.get(s.id);
      if (!ids.length) { lines.push(`אין קורסים במערכת ל${s.name}.`); return; }
      api.internal.forget(); // another tab may have pinned a moment ago
      const pinned = await api.pinned(s);
      setPins(s.id, pinned);
      const { found, absent } = await known(s, ids.filter((id) => !pinned.some((p) => p.id === id) && !booked(s, id)));
      await mark(s, ids);
      const { sent, failed } = await send(s, found);
      if (sent.length) {
        lines.push(`${sent.length === 1 ? 'ננעץ קורס אחד' : `ננעצו ${sent.length} קורסים`} ל${s.name}: ${sent.map((c) => c.name).join(', ')}.`);
        await api.pinned(s).then((p) => setPins(s.id, p), () => {});
      } else if (!failed.length && !absent.length) lines.push(`כל הקורסים מהמערכת ל${s.name} כבר נעוצים או רשומים.`);
      if (absent.length) lines.push(`לא נמצאו ב-SAP ל${s.name}: ${absent.join(', ')}.`);
      if (failed.length) lines.push(`לא ננעצו: ${failed.join(' ')}`);
    });
    if (mine.length === 1) choose(mine[0].id); // so that what was pinned is in sight
    return { text: lines.join('\n') };
  }
  async function pull() {
    if (busy) return;
    busy = true; note = null; redraw();
    try {
      let uid = linked(typed) || (typed.trim() ? '' : prefs().cheeseLink), tabs = [];
      if (web && typed.trim() && !uid) { busy = false; note = { text: 'זה לא קישור השיתוף מצ\'יזפורק. הוא מתחיל ב-https://cheesefork.cf ויש בו uid.', open: true }; redraw(); return; }
      if (!uid) {
        const answer = await chrome.runtime.sendMessage({ type: 'crackpie:cheese' });
        if (answer.error) throw new Error('tabs');
        tabs = answer.tabs;
        uid = web ? linked(tabs.find((t) => t.link)?.link) : ''; // the link was still in the clipboard
      }
      if (web && uid) {
        tabs = await shared(uid);
        if (tabs.some((t) => t.semester) && uid !== prefs().cheeseLink) { prefs().cheeseLink = uid; store({ cheeseLink: uid }); }
        typed = '';
      }
      note = await take(tabs);
    } catch (e) {
      console.warn('CrackPie', e);
      note = { text: 'המשיכה נכשלה. אפשר ללחוץ שוב.' };
    }
    busy = false; redraw();
  }
  function status(s) {
    if (!semesters().some((x) => x.id === s.id)) return [];
    const auto = h('input', { type: 'checkbox', checked: prefs().cheeseAuto, onchange: () => { prefs().cheeseAuto = auto.checked; store({ cheeseAuto: auto.checked }); if (auto.checked) run(); } });
    return [h('div', { className: 'window pull' },
      h('div', {}, h('b', {}, 'המערכת שלך מצ\'יזפורק'), h('p', {}, web ? (prefs().cheeseLink ? 'הקישור שלך שמור במכשיר הזה. הלחיצה נועצת ב-SAP את כל הקורסים מהמערכת שלך.' : `${HOW} הלחיצה נועצת את הקורסים ב-SAP.`) : 'פותחים את צ\'יזפורק מסרגל הצד או בלשונית נוספת, ולוחצים. כל הקורסים מהמערכת שלך יינעצו ב-SAP.')),
      h('button', { className: 'pill primary', 'data-pull': '', 'aria-busy': String(busy), onclick: pull }, busy ? 'מושך ונועץ...' : 'משיכה מ-cheesefork'),
      web && !prefs().cheeseLink ? h('div', { className: 'field link' }, h('input', { type: 'url', dir: 'ltr', value: typed, placeholder: 'https://cheesefork.cf/?...', 'aria-label': 'קישור השיתוף מצ\'יזפורק', autocomplete: 'off', oninput: (e) => { typed = e.target.value; } })) : '',
      web && prefs().cheeseLink ? h('button', { className: 'pill soft-fill', onclick: () => { prefs().cheeseLink = ''; store({ cheeseLink: '' }); note = null; redraw(); } }, 'החלפת הקישור') : '',
      h('div', { className: 'note', role: 'status' }, note ? h('p', {}, note.text) : '', note?.open ? h('a', { className: 'pill soft-fill', href: SITE, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחת צ\'יזפורק') : ''),
      h('label', { className: 'tick', hidden: web }, auto, 'לנעוץ לבד כל קורס חדש שאוסיף בצ\'יזפורק'))];
  }
  const run = () => auto();
  const clear = () => { if (!busy) note = null; };
  return { auto, home, status, clear, pull };
};
