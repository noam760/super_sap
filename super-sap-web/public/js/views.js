/* SuperSap Web – the screens themselves. Each view returns DOM nodes and sets the title row. */
(() => {
  'use strict';

  const SS = window.SS;
  const { h, icon, ltr, num, D, DAYS, SECTIONS, state, prefs } = SS;
  const P = SS.parts;
  const { button, problem, soft } = P;

  let headInfo = null;
  function head(title, semester = true, ...extra) {
    headInfo = { title, semester, extra, find: state.view === 'catalog' };
  }

  function retry(fn) {
    return () => { const out = fn(); if (out && typeof out.then === 'function') out.then(() => SS.render && SS.render(), () => {}); else if (SS.render) SS.render(); };
  }

  function retrySemester(s) {
    return retry(() => {
      state.semErrorById[s.id] = false;
      SS.loadKinds(s, true);
      return SS.loadSemester(s, { force: true });
    });
  }

  /* ----------------------------- today ------------------------------ */
  const SHORT_TILES = [
    { id: 'register', name: 'רישום לקורסים', about: 'הרשמה והחלפת קבוצה', icon: 'M9 5h6M9 3h6v4H9zM6 5H5v16h14V5h-1M8 12l3 3 5-6' },
    { id: 'catalog', name: 'חיפוש קורס', about: 'קבוצות, מקומות וממוצעים', icon: 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21' },
    { id: 'timetable', name: 'מערכת השעות', about: 'שיבוץ קבוצות וחדרים', icon: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5' },
    { id: 'pinned', name: 'הנעוצים שלי', about: 'קורסים ששמרתי ב-SAP', icon: 'M7 4h10l-2 6 3 3H6l3-3zM12 13v7' },
    { id: 'exams', name: 'חדרי בחינה', about: 'מועדים וחדרי בחינה', icon: 'M5 21V5l7-3 7 3v16M9 21v-6h6v6M9 9h.01M15 9h.01' },
    { id: 'requests', name: 'בקשות ואישורים', about: 'אישורים, תדפיסים ובקשות', icon: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7' },
    { id: 'degree', name: 'הנק"ז שלי', about: 'התקדמות לתואר', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  ];

  function quickTiles(s) {
    const waitSem = SS.openSemester() || (state.sems && state.sems.current);
    const waiting = SS.waitingCourses(waitSem);
    const count = waiting ? (waiting === 1 ? 'קורס אחד ממתין' : `${waiting} קורסים ממתינים`) : '';
    return h('div', { className: 'doing' }, ...SHORT_TILES.map((t) => {
      const about = t.id === 'register' ? (count || t.about) : t.about;
      return h('button', {
        className: 'action', type: 'button', 'aria-label': t.name,
        onclick: () => SS.navigate(t.id, t.id === 'register' ? (SS.openSemester() || undefined) : undefined),
      }, icon(t.icon), h('b', {}, t.name), h('small', {}, about));
    }));
  }

  function lessonInfo(m) {
    const rows = [
      ['מתי', `יום ${DAYS[m.day]}, ${m.from}-${m.to}`],
      ['סוג', m.type || ''],
      ['איפה', SS.place(m.room) || ''],
      ['סגל', (m.staff || []).join(', ') || ''],
      ['קבוצה', m.course.group || ''],
    ].filter(([, v]) => v);
    SS.showInfo(m.course.name, rows);
  }

  function nextLesson(s) {
    const now = new Date();
    const clock = now.getHours() * 60 + now.getMinutes();
    const all = SS.plan(s.id).filter((c) => c.fromSap).flatMap((c) => SS.meetings(c)).sort((a, b) => a.from.localeCompare(b.from));
    for (let i = 0; i <= 7; i++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (date.getTime() + 864e5 <= D(s.begin).getTime() || date.getTime() > D(s.end).getTime() + 864e5) continue;
      const m = all.find((x) => x.day === date.getDay() && (i || SS.minutes(x.to) > clock));
      if (!m) continue;
      const left = SS.minutes(m.from) - clock;
      return { ...m, when: i === 0 ? (left <= 0 ? 'עכשיו' : left < 90 ? `בעוד ${left} דקות` : 'היום') : i === 1 ? 'מחר' : `יום ${DAYS[m.day]}` };
    }
    return null;
  }

  function nextLessonSection(s) {
    const m = nextLesson(s);
    return h('div', {},
      h('h3', { className: 'section' }, 'השיעור הבא'),
      m ? h('button', { className: 'nextexam mine', type: 'button', style: SS.hue(m.course.id, s.id), onclick: () => lessonInfo(m) },
        h('span', { className: 'hours' }, h('b', {}, ltr(m.from)), h('small', {}, ltr(m.to))),
        h('span', { className: 'what' },
          h('span', { className: 'name' }, m.course.name),
          h('span', {}, `${m.when}, ${m.type || 'שיעור'}`),
          h('span', {}, SS.place(m.room) || 'החדר עוד לא פורסם')))
        : soft(state.syncing ? 'מביא את השיעורים שלך מ-SAP...' : 'אין שיעורים בשבוע הקרוב.'));
  }

  function nextExamSection() {
    const tests = state.tests;
    const x = tests && tests.find((t) => D(t.end).getTime() > Date.now());
    const today = new Date().setHours(0, 0, 0, 0);
    const days = x ? Math.round((D(x.day).getTime() - today) / 864e5) : 0;
    let body = null;
    if (x) {
      body = h('button', { className: 'nextexam mine', type: 'button', style: SS.hue(x.course), onclick: () => SS.navigate('exams') },
        h('span', { className: 'big' }, days ? String(days) : 'היום', days ? h('small', {}, days === 1 ? 'יום' : 'ימים') : ''),
        h('span', { className: 'what' },
          h('span', { className: 'name' }, x.name),
          h('span', {}, `${x.kind || 'מבחן'}, ${D(x.day).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })}`, x.time ? ', ' : '', x.time ? ltr(x.time.from) : ''),
          h('span', {}, (x.rooms || []).map((r) => SS.place(r.name)).join(', ') || 'החדר עוד לא פורסם')));
    } else {
      body = soft(tests ? 'אין מבחנים קרובים.' : state.testsError ? 'המבחנים לא נטענו מ-SAP.' : 'מביא את המבחנים...');
    }
    return h('div', {}, h('h3', { className: 'section' }, 'המבחן הבא'), body);
  }

  function today() {
    head('בית', false);
    const greet = P.hello();
    if (!state.sems || state.semError) return [greet, P.semesterStatus()];
    const s = SS.currentSem();
    if (!s) return [greet, P.semesterStatus()];
    return [
      greet,
      P.period(true),
      state.semErrorById[s.id] && !state.semLoaded.has(s.id)
        ? problem('לא הצלחתי לקבל את הקורסים שלך מ-SAP.', retrySemester(s)) : '',
      quickTiles(s),
      nextLessonSection(s),
      nextExamSection(),
    ];
  }

  /* ----------------------------- home ------------------------------- */
  function home() {
    head('הקורסים שלי', true);
    const s = SS.sem();
    if (!s || !state.sems) return [P.semesterStatus()];
    if (!state.semLoaded.has(s.id)) {
      return [state.semErrorById[s.id]
        ? problem('לא הצלחתי לקבל את הקורסים שלך מ-SAP.', retrySemester(s))
        : soft('מביא את הקורסים שלך מ-SAP...')];
    }
    const mine = SS.plan(s.id);
    if (mine.length) {
      return [
        P.creditBar(),
        h('div', { className: 'list' }, ...mine.map((c) => P.courseCard(c))),
      ];
    }
    if (SS.isPast(s)) return [h('p', { className: 'empty' }, 'לא היית רשום לקורסים בסמסטר הזה.')];
    return [h('div', { className: 'empty' },
      h('h3', {}, 'עוד אין קורסים בסמסטר הזה'),
      h('p', {}, 'חיפוש קורס מראה שעות, מרצים, מקומות פנויים וממוצעים, ומשם אפשר להוסיף אותו למערכת.'),
      button('חיפוש קורס', () => SS.navigate('catalog'), 'pill primary'))];
  }

  /* ----------------------------- registration ----------------------- */
  function registerView() {
    head('רישום', true);
    const s = SS.sem();
    if (!s || !state.sems) return [P.semesterStatus()];
    if (SS.isPast(s)) return [h('p', { className: 'empty' }, 'הסמסטר הזה הסתיים, ואין בו רישום.')];
    if (!state.semLoaded.has(s.id)) {
      return [state.semErrorById[s.id]
        ? problem('לא הצלחתי לקבל את הקורסים שלך מ-SAP.', retrySemester(s))
        : soft('מביא את הקורסים שלך מ-SAP...')];
    }
    const all = SS.plan(s.id);
    const waiting = all.filter((c) => !c.fromSap);
    const ready = waiting.filter((c) => c.group);
    const switching = all.filter((c) => c.fromSap && c.sapGroup && c.group && c.group !== c.sapGroup && c.groupRequest);
    if (!state.pinnedLoaded.has(s.id) && !state.pinnedError[s.id] && !state.pinJobs[s.id]) {
      SS.loadPinned(s).then(() => { if (state.view === 'register' && SS.render) SS.render(); }, () => {});
    }
    const pinned = (state.pins[s.id] || []).filter((p) => !all.some((c) => c.id === p.id));

    const pickGroup = (id) => {
      SS.navigate('timetable');
      state.picking = id;
      if (SS.render) SS.render();
    };
    const row = (c, label, action) => h('li', { className: 'mine', style: SS.hue(c.id, s.id) },
      h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`)),
      h('span', {}, label), action);

    const out = [P.period(false)];
    if (waiting.length || switching.length) {
      out.push(h('ul', { className: 'asks courses' },
        ...waiting.map((c) => row(c, c.group ? `קבוצה ${c.group}` : 'לא נבחרה קבוצה', c.group
          ? button('הרשמה', () => P.registerCourse([c]), 'pill soft-fill', { 'aria-label': `הרשמה ל${c.name}` })
          : button('בחירת קבוצה', () => pickGroup(c.id), 'pill soft-fill', { 'aria-label': `בחירת קבוצה ל${c.name}` }))),
        ...switching.map((c) => row(c, `מקבוצה ${c.sapGroup} לקבוצה ${c.group}`,
          button('החלפת קבוצה', () => P.switchCourse(c), 'pill soft-fill', { 'aria-label': `החלפת קבוצה ב${c.name}` })))));
      if (ready.length > 1) out.push(button(`הרשמה לכל ${ready.length} הקורסים`, () => P.registerCourse(ready), 'pill primary'));
    } else {
      out.push(h('div', { className: 'empty' },
        h('h3', {}, 'אין קורסים שממתינים לרישום'),
        h('p', {}, 'קורס שמוסיפים למערכת השעות מופיע כאן, עם הקבוצה שנבחרה.'),
        button('לקטלוג הקורסים', () => SS.navigate('catalog'), 'pill primary')));
    }
    if (pinned.length) out.push(h('h3', { className: 'section' }, 'נעוצים ב-SAP'), h('div', { className: 'list' }, ...pinned.map((c) => P.courseCard(c))));
    return out;
  }

  /* ----------------------------- pinned ----------------------------- */
  function pinnedView() {
    head('הנעוצים שלי', true);
    const s = SS.sem();
    if (!s || !state.sems) return [P.semesterStatus()];
    if (!state.pinnedLoaded.has(s.id)) {
      if (state.pinnedError[s.id] && !state.pinJobs[s.id]) {
        return [problem('לא הצלחתי לקבל את הקורסים הנעוצים מ-SAP.', retry(() => {
          state.pinnedError[s.id] = false;
          return SS.loadPinned(s, { force: true });
        }))];
      }
      if (!state.pinJobs[s.id]) SS.loadPinned(s);
      return [soft('מביא את הקורסים הנעוצים מ-SAP...')];
    }
    const list = state.pins[s.id] || [];
    if (!list.length) {
      return [h('div', { className: 'empty' },
        h('h3', {}, 'אין קורסים נעוצים בסמסטר הזה'),
        h('p', {}, 'בקטלוג פותחים קורס ולוחצים "נעיצה ב-SAP", והוא נשמר כאן לקראת הרישום.'),
        button('לקטלוג הקורסים', () => SS.navigate('catalog'), 'pill primary'))];
    }
    return [
      soft(SS.isPast(s) ? 'הסמסטר הזה הסתיים.' : 'פותחים קורס כדי לבחור קבוצה, להירשם או להסיר את הנעיצה.'),
      h('div', { className: 'list' }, ...list.map((c) => P.courseCard(c))),
    ];
  }

  /* ----------------------------- catalogue -------------------------- */
  const AVG_TTL = 14 * 864e5;
  const avgJobs = new Set();
  function average(id) {
    const x = prefs.averages[id];
    return x && Date.now() - x[1] < AVG_TTL ? x[0] : undefined;
  }

  // The grades site has one file per course, so only courses on screen are asked for,
  // and answers are kept for two weeks in this browser.
  function loadMissingAverages(list, onProgress) {
    const queue = list.filter((c) => average(c.id) === undefined && !avgJobs.has(c.id));
    const total = queue.length;
    if (!total) return Promise.resolve(0);
    for (const c of queue) avgJobs.add(c.id);
    let done = 0; let failed = 0;
    if (onProgress) onProgress(0, total);
    return Promise.all(Array.from({ length: 8 }, async () => {
      for (let c = queue.shift(); c; c = queue.shift()) {
        try {
          const g = await SS.rpc('grades', [c.id]);
          prefs.averages[c.id] = [(g && g[0] && Number(g[0].average)) || 0, Date.now()];
        } catch { failed++; }
        finally { avgJobs.delete(c.id); }
        done++;
        if (onProgress) onProgress(done, total);
      }
    })).then(() => { SS.savePrefs(); return failed; });
  }

  function kindsOf(c) {
    const parts = SS.sortedAs(c);
    if (parts) return parts.map(([name]) => name);
    const names = SS.kindNamesFor(c.id);
    return names.length ? names : [SS.FREE];
  }

  function filters(all) {
    const ready = !!(state.kinds[state.semId] && typeof state.kinds[state.semId] === 'object');
    if (!ready && state.kinds[state.semId] !== null && !state.kindsLoading.has(state.semId) && SS.sem()) SS.loadKinds(SS.sem());
    const set = (patch) => { SS.setCatalog({ ...patch, shown: 40 }); if (SS.render) SS.render(); };
    const choice = (label, value, options, key) => {
      const el = h('select', { 'aria-label': label, onchange: (e) => set({ [key]: e.target.value }) },
        ...options.map(([v, text]) => h('option', { value: v }, text)));
      el.value = value;
      return h('label', {}, label, el);
    };
    const inPlan = new Set();
    if (ready) {
      for (const entry of Object.values(state.kinds[state.semId])) {
        for (const kind of SS.kindNames(entry)) inPlan.add(kind);
      }
    }
    const kinds = [...SECTIONS, ...[...inPlan].filter((k) => k !== 'אנגלית' && !SECTIONS.includes(k))];
    const faculties = [...new Set(all.map((c) => c.faculty).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'he'));
    return h('div', { className: 'filters' },
      choice('פקולטה', state.catalog.faculty, [['', 'כל הפקולטות'], ...faculties.map((f) => [f, f])], 'faculty'),
      choice('סיווג', state.catalog.only, ready ? [['', 'כל הסיווגים'], ...kinds.map((k) => [k, k])] : [['', 'הסיווגים נטענים...']], 'only'),
      choice('מיון', state.catalog.order, [['', 'ללא מיון'], ['up', 'ממוצע מנמוך לגבוה'], ['down', 'ממוצע מגבוה לנמוך']], 'order'));
  }

  function listing(hits) {
    const cat = state.catalog;
    const notes = [];
    if (cat.only === SS.FREE) notes.push(soft('SAP לא מסמן קורסי בחירה חופשית. אלה הקורסים שלא מופיעים בתוכנית הלימודים שלך, ואלה שסיווגת כך.'));
    let list = hits;
    if (cat.order) {
      const missing = hits.filter((c) => average(c.id) === undefined && !avgJobs.has(c.id));
      const base = hits.length - missing.length;
      if (missing.length) {
        const bar = h('progress', { max: 1, value: base / Math.max(1, hits.length), 'aria-label': 'טעינת ממוצעים' });
        const text = h('span', {}, `מביא ממוצעים: ${base} מתוך ${hits.length}`);
        notes.push(h('div', { className: 'loading' }, text, bar));
        loadMissingAverages(hits, (n, total) => {
          const nowDone = Math.min(hits.length, base + n);
          bar.value = nowDone / Math.max(1, hits.length);
          text.textContent = `מביא ממוצעים: ${nowDone} מתוך ${hits.length}`;
        }).then((failed) => {
          if (failed) SS.showAlert(`${failed === 1 ? 'ממוצע אחד לא נטען' : `${failed} ממוצעים לא נטענו`}. אפשר לרענן ולנסות שוב.`);
          if (state.view === 'catalog' && SS.render) SS.render();
        });
      }
      const known = hits.filter((c) => average(c.id) !== undefined);
      const rest = hits.filter((c) => average(c.id) === undefined);
      known.sort((a, b) => (average(a.id) - average(b.id)) * (cat.order === 'up' ? 1 : -1));
      list = [...known, ...rest];
      if (known.length) {
        notes.push(soft('לפי הממוצע בסמסטר האחרון שיש עליו נתונים.' + (rest.length
          ? ` ${rest.length === 1 ? 'קורס אחד בלי ממוצע מופיע' : `${rest.length} קורסים בלי ממוצע מופיעים`} בסוף.` : '')));
      }
    }
    const shown = Math.min(cat.shown || 40, list.length);
    return [
      ...notes,
      soft(list.length === 1 ? 'תוצאה אחת' : `${list.length} תוצאות`),
      list.length ? h('div', { className: 'list' },
        ...list.slice(0, shown).map((c) => P.courseCard(c, { showAverage: !!cat.order, average: average(c.id) }))) : '',
      list.length > shown ? button('הצגת עוד קורסים', () => {
        SS.setCatalog({ shown: (state.catalog.shown || 40) + 80 });
        if (SS.render) SS.render();
      }) : '',
    ];
  }

  function catalog() {
    const q = (state.query || '').trim();
    const cat = state.catalog;
    const filtering = !!(cat.faculty || cat.only || cat.order || q);
    const clear = filtering ? button('ניקוי החיפוש והסינון', () => {
      state.query = '';
      const input = document.getElementById('search');
      if (input) input.value = '';
      SS.setCatalog({ faculty: '', only: '', order: '', shown: 40 });
      if (SS.render) SS.render();
    }, 'pill soft-fill') : '';
    head(q.length > 1 ? 'תוצאות חיפוש' : (cat.faculty || 'קטלוג קורסים'), true, clear);
    const s = SS.sem();
    if (!s || !state.sems) return [P.semesterStatus()];
    const data = state.courses[s.id];
    if (!data || data.loading) return [soft('טוען קורסים מ-SAP...')];
    if (data.error) {
      return [problem('לא הצלחתי לקבל את הקורסים מ-SAP.', retry(() => {
        data.error = false;
        return SS.loadCourses(s, true);
      }))];
    }
    const all = data.items || [];
    const ready = !!(state.kinds[s.id] && typeof state.kinds[s.id] === 'object');
    if (!ready && state.kinds[s.id] !== null && !state.kindsLoading.has(s.id)) SS.loadKinds(s);

    if (q.length > 1) {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = all.filter((c) => words.every((w) => `${c.id} ${c.name}`.toLowerCase().includes(w)));
      return [filters(all), ...listing(hits)];
    }

    if (!cat.faculty && !cat.only && !cat.order) {
      const count = new Map();
      for (const c of all) if (c.faculty) count.set(c.faculty, (count.get(c.faculty) || 0) + 1);
      if (count.size) {
        const buttons = [...count]
          .sort((a, b) => a[0].localeCompare(b[0], 'he'))
          .map(([name, n]) => h('button', {
            type: 'button',
            onclick: () => { SS.setCatalog({ faculty: name, only: '', order: '', shown: 40 }); if (SS.render) SS.render(); },
          }, h('span', {}, name), h('span', { className: 'points' }, n === 1 ? 'קורס אחד' : `${n} קורסים`)));
        return [
          soft(`${all.length} קורסים בקטלוג. אפשר לבחור פקולטה, או לחפש לפי שם או מספר.`),
          h('div', { className: 'faculties' }, ...buttons),
        ];
      }
    }
    return [filters(all), ...listing(all)];
  }

  /* ----------------------------- timetable -------------------------- */
  function showLesson(m) {
    const rows = [
      ['מתי', `יום ${DAYS[m.day]}, ${m.from}-${m.to}`],
      ['סוג', m.type || ''],
      ['איפה', SS.place(m.room) || ''],
      ['סגל', (m.staff || []).join(', ') || ''],
      ['קבוצה', m.course.group || ''],
    ].filter(([, v]) => v);
    SS.showInfo(m.course.name, rows);
  }

  function timetable() {
    head('מערכת השעות שלי', true);
    const s = SS.sem();
    if (!s || !state.sems) return [P.semesterStatus()];
    if (!state.semLoaded.has(s.id)) {
      return [state.semErrorById[s.id]
        ? problem('לא הצלחתי לקבל את הקורסים שלך מ-SAP.', retrySemester(s))
        : soft('מביא את המערכת שלך מ-SAP...')];
    }
    const mine = SS.plan(s.id);
    if (!mine.length) {
      return [h('div', { className: 'empty' },
        h('h3', {}, 'המערכת לסמסטר הזה ריקה'),
        h('p', {}, SS.isPast(s) ? 'לא היו קורסים בסמסטר הזה.' : 'בוחרים קורסים בקטלוג, ואז מתאימים לכל אחד קבוצה.'),
        SS.isPast(s) ? '' : button('לקטלוג הקורסים', () => SS.navigate('catalog'), 'pill primary'))];
    }
    const past = SS.isPast(s);
    const course = !past ? mine.find((c) => c.id === state.picking) : null;
    const entry = course ? SS.loadTTData(course) : null;
    const groups = entry && !entry.loading && !entry.error ? entry.groups : [];
    const places = entry && !entry.loading && !entry.error ? entry.places : {};

    const nextPick = () => {
      const current = SS.plan().find((c) => c.id === state.picking);
      const left = SS.plan().find((c) => !c.group && c.id !== state.picking);
      state.picking = left && !(current && current.fromSap) ? left.id : '';
      if (SS.render) SS.render();
    };

    const done = mine.filter((c) => c.group).length;
    const missing = mine.filter((c) => !SS.meetings(c).length && c.group);
    return [
      past ? '' : h('div', { className: 'builder' },
        soft(done === mine.length ? 'לכל הקורסים נבחרה קבוצה. לחיצה על קורס מציגה את הקבוצות האחרות שלו.' : `נבחרה קבוצה ל-${done} מתוך ${mine.length} קורסים. לחיצה על קורס מציגה את כל הקבוצות שלו.`),
        h('div', { className: 'chips' }, ...mine.map((c) => h('button', {
          className: 'chip mine', type: 'button', style: SS.hue(c.id, s.id), 'aria-pressed': String(c.id === state.picking),
          onclick: () => { state.picking = state.picking === c.id ? '' : c.id; if (SS.render) SS.render(); },
        }, h('b', {}, c.name), h('span', {}, c.group ? `קבוצה ${c.group}` : 'לא נבחרה קבוצה')))),
        mine.some((c) => !c.fromSap && c.group) ? button('לרישום', () => SS.navigate('register'), 'pill primary') : ''),
      missing.length ? h('p', { className: 'notice' }, `בלי שעות קבועות: ${missing.map((c) => c.name).join(', ')}.`) : '',
      h('div', {}, table(course, groups, places, nextPick)),
      course ? h('h3', { className: 'section' }, `הקבוצות של ${course.name}`) : '',
      course ? (entry.error
        ? problem('לא הצלחתי לטעון את הקבוצות מ-SAP.', retry(() => { SS.loadTTData(course, true); }))
        : entry.loading ? soft('טוען קבוצות...') : P.groupList(course, { groups: entry.groups, places: entry.places, chosen: nextPick })) : '',
    ];
  }

  function table(course, groups = [], places = {}, onPick = null) {
    const slots = new Map();
    for (const g of groups) {
      for (const e of (g.events || [])) {
        for (const t of (e.times || [])) {
          const id = `${t.day} ${t.from} ${t.to} ${e.type || ''}`;
          if (!slots.has(id)) slots.set(id, { ...t, type: e.type || '', course, groups: [] });
          const slot = slots.get(id);
          if (!slot.groups.includes(g)) slot.groups.push(g);
        }
      }
    }
    const base = SS.plan().filter((c) => c.id !== (course && course.id) || !groups.length).flatMap((c) => SS.meetings(c));
    const all = [...base, ...slots.values()];
    const first = Math.min(8, ...all.map((m) => Math.floor(SS.minutes(m.from) / 60)));
    const last = Math.max(18, ...all.map((m) => Math.ceil(SS.minutes(m.to) / 60)));
    const hours = Math.max(1, last - first);
    const pct = (t) => ((SS.minutes(t) - first * 60) / (hours * 60)) * 100;
    const days = DAYS.slice(0, all.some((m) => m.day === 5) ? 6 : 5);
    let root;

    const mark = (key, on) => {
      if (!root) return;
      const safe = window.CSS && CSS.escape ? CSS.escape(String(key)) : String(key);
      root.querySelectorAll(`[data-group="${safe}"]`).forEach((b) => b.classList.toggle('lit', on));
    };
    const pick = (g) => {
      const full = places && places[g.key] && places[g.key].free === 0;
      const chosen = SS.plan().find((c) => c.id === course.id)?.group === g.group;
      return h('button', {
        className: `pick${full ? ' full' : ''}`, type: 'button', 'data-group': g.key, 'aria-pressed': String(!!chosen),
        'aria-label': `בחירת קבוצה ${g.group}${full ? ', אין מקום פנוי' : ''}`, title: full ? 'אין מקום פנוי' : '',
        onclick: () => { SS.selectGroup(course, g); if (onPick) onPick(); },
        onmouseenter: () => mark(g.key, true), onmouseleave: () => mark(g.key, false),
      }, String(g.group));
    };

    const column = (d) => {
      const list = all.filter((m) => m.day === d).sort((a, b) => a.from.localeCompare(b.from));
      const lanes = [];
      for (const m of list) {
        m.lane = lanes.findIndex((end) => end <= m.from);
        if (m.lane < 0) m.lane = lanes.length;
        lanes[m.lane] = m.to;
      }
      return h('div', { className: 'day' }, ...list.map((m) => {
        const beside = list.filter((o) => o !== m && o.from < m.to && m.from < o.to);
        const wide = beside.length ? lanes.length : 1;
        const style = `top:${pct(m.from)}%;height:${pct(m.to) - pct(m.from)}%;width:${100 / wide}%;inset-inline-start:${wide > 1 ? (m.lane * 100) / wide : 0}%;${SS.hue(m.course.id, state.semId)}`;
        const isSlot = !!m.groups;
        const className = `meeting${wide > 1 ? ' narrow' : ''}${!isSlot && beside.some((o) => !o.groups) ? ' overlap' : ''}${isSlot ? ' slot' : ''}`;
        if (isSlot) {
          return h('div', { className, style, title: '' },
            h('span', {}, `${m.type} `, ltr(`${m.from}-${m.to}`)),
            h('div', { className: 'picks' }, ...m.groups.map(pick)));
        }
        return h('button', {
          className, style, type: 'button',
          title: [m.course.name, m.type, `${m.from}-${m.to}`, (m.staff || []).join(', '), SS.place(m.room)].filter(Boolean).join('\n'),
          onclick: () => showLesson(m),
        },
          h('b', {}, m.course.name),
          h('span', {}, `${m.type} `, ltr(`${m.from}-${m.to}`)),
          h('span', {}, (m.staff || []).join(', ')),
          h('span', {}, SS.place(m.room)));
      }));
    };

    root = h('div', { className: 'table', style: `--hours:${hours};--days:${days.length}` },
      h('span'), ...days.map((d) => h('b', { className: 'head' }, d)),
      h('div', { className: 'hours' }, ...Array.from({ length: hours }, (_, i) => h('span', {}, ltr(`${String(first + i).padStart(2, '0')}:00`)))),
      ...days.map((_, d) => column(d)));
    return root;
  }

  /* ----------------------------- exams ------------------------------ */
  function examsView() {
    head('חדרי בחינה', false);
    if (!state.tests && !state.testsLoading && !state.testsError && state.sems) SS.loadTests();
    if (!state.tests) {
      if (state.testsError) {
        return [problem('לא הצלחתי לקבל את המבחנים מ-SAP.', retry(() => { state.testsError = false; return SS.loadTests(true); }))];
      }
      return [state.sems ? soft('מביא את המבחנים שלך מ-SAP...') : P.semesterStatus()];
    }
    const next = state.tests.filter((x) => D(x.end).getTime() > Date.now());
    const updatedNote = state.testsError ? soft('העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם.') : '';
    if (!next.length) {
      return [updatedNote, h('div', { className: 'empty' },
        h('h3', {}, 'אין מבחנים קרובים'),
        h('p', {}, 'מבחנים ובחני אמצע של הקורסים שלך יופיעו כאן כשיפורסמו ב-SAP.'))];
    }
    const today = new Date().setHours(0, 0, 0, 0);
    return [
      updatedNote,
      soft('החדר מופיע כאן ברגע ש-SAP משבץ אותו, והוא עוד יכול להשתנות. כדאי לבדוק שוב ביום המבחן.'),
      h('ul', { className: 'exams' }, ...next.map((x) => {
        const day = D(x.day);
        const days = Math.round((day.getTime() - today) / 864e5);
        const rooms = x.rooms || [];
        return h('li', { className: 'mine', style: SS.hue(x.course) },
          h('div', { className: 'date' }, h('b', {}, String(day.getDate())), h('span', {}, day.toLocaleDateString('he-IL', { month: 'long' }))),
          h('div', { className: 'what' },
            h('span', { className: 'name' }, x.name),
            h('span', {}, x.kind || 'מבחן'),
            h('span', {}, `${day.toLocaleDateString('he-IL', { weekday: 'long' })}, `,
              x.time ? ltr(`${x.time.from}-${x.time.to}`) : 'השעה עוד לא פורסמה',
              `, ${days ? (days === 1 ? 'מחר' : `בעוד ${days} ימים`) : 'היום'}`),
            x.signup && D(x.signup.to).getTime() > Date.now()
              ? h('small', {}, `ההרשמה למבחן ב-SAP: ${SS.shortDate(x.signup.from)} עד ${SS.shortDate(x.signup.to)}`) : ''),
          h('div', { className: rooms.length ? 'room' : 'room none' }, ...(rooms.length ? rooms.flatMap((r) => {
            const p = state.rooms[r.name];
            return [
              h('b', {}, p ? p.building : ltr(String(r.name || ''))),
              p ? h('span', {}, 'חדר ', ltr(p.room)) : '',
              r.extra ? h('small', {}, 'עם תוספת זמן') : '',
            ];
          }) : ['החדר עוד לא פורסם'])));
      })),
    ];
  }

  /* ----------------------------- requests --------------------------- */
  function kindRow(name, list) {
    const key = `kind:${name}`;
    const body = h('div', { className: 'body nested' });
    const show = (n = 6) => {
      body.replaceChildren(...list.slice(0, n).map((r) => P.requestRow(r, SS.longDate(r.at))),
        list.length > n ? button(`הצגת כל ${list.length} הבקשות`, () => show(list.length)) : '');
    };
    const row = h('details', {
      className: 'course', open: state.requestsOpen.has(key),
      ontoggle: () => {
        if (row.open) { state.requestsOpen.add(key); if (!body.firstChild) show(6); }
        else state.requestsOpen.delete(key);
      },
    }, h('summary', {}, h('span', { className: 'name' }, name,
      h('small', {}, `${list.length} בקשות, האחרונה ב-${SS.longDate(list[0].at)}`))), body);
    if (row.open && !body.firstChild) show(6);
    return row;
  }

  function requestsView() {
    head('הבקשות שלי', false);
    if (!state.requests && !state.requestsLoading && !state.requestsError) SS.loadRequests();
    if (!state.requests) {
      return [state.requestsError
        ? problem('לא הצלחתי לקבל את הבקשות מ-SAP.', retry(() => { state.requestsError = false; return SS.loadRequests(true); }))
        : soft('מביא את הבקשות שלך מ-SAP...')];
    }
    const all = state.requests;
    if (!all.length) {
      return [h('div', { className: 'empty' },
        h('h3', {}, 'עוד לא הגשת בקשות'),
        h('p', {}, 'בקשות, אישורים ותדפיסים שתגיש ב-SAP יופיעו כאן.'))];
    }
    const open = all.filter((r) => !P.requestClosed(r) || r.code === 'IADH4');
    const done = all.filter((r) => !open.includes(r));
    const groups = new Map();
    for (const r of done) groups.set(r.name, [...(groups.get(r.name) || []), r]);
    const out = [];
    if (state.requestsError) out.push(soft('העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם.'));
    if (open.length) out.push(h('h3', { className: 'section' }, 'בטיפול'), h('div', { className: 'list open' }, ...open.map((r) => P.requestRow(r, r.name))));
    if (groups.size) {
      out.push(h('h3', { className: 'section' }, 'הסתיימו'), h('div', { className: 'list' },
        ...[...groups].map(([name, list]) => (list.length === 1 ? P.requestRow(list[0], name) : kindRow(name, list)))));
    }
    return out;
  }

  /* ----------------------------- degree ----------------------------- */
  function degree() {
    head('הנק"ז שלי', false);
    if (!state.credits && !state.creditJob && !state.creditsError) SS.loadCredits();
    const p = SS.progress();
    if (!p) {
      return [state.creditsError
        ? problem('לא הצלחתי לקבל את הנק"ז מ-SAP.', retry(() => { state.creditsError = false; return SS.loadCredits(true); }))
        : soft('מביא את הנק"ז והסיווג מ-SAP...')];
    }
    if (state.credits && !state.required && !state.requiredLoading && !state.requiredError) SS.loadRequired();
    const currentId = state.sems && state.sems.current;

    const reset = button('חזרה למספרים של הקטלוג', () => {
      prefs.needs = {};
      SS.savePrefs();
      if (SS.render) SS.render();
    }, 'pill soft-fill');
    reset.hidden = !p.catalogue || !Object.keys(prefs.needs).length;

    const amount = (r) => h('bdi', { dir: 'ltr', className: 'amount' }, h('b', {}, num(r.done)), r.need ? `/${num(r.need)}` : '');
    const track = (r) => h('span', { className: 'track', 'aria-hidden': 'true' },
      ...(r.need ? [
        h('span', { className: 'now', style: `width:${SS.share(r.done + r.now, r)}` }),
        h('span', { style: `width:${SS.share(r.done, r)}` }),
      ] : []));

    const line = (r, key) => {
      const shown = h('span', { className: 'sum' });
      const bar = h('span');
      const draw = () => {
        shown.replaceChildren(amount(r), r.now ? h('small', {}, `ועוד ${num(r.now)} בלימודים`) : '');
        bar.replaceChildren(track(r));
      };
      draw();
      const need = h('input', {
        type: 'number', min: '0', max: '400', step: '0.5', value: r.need ? String(r.need) : '', placeholder: 'כמה?',
        'aria-label': `נדרש: ${r.name}`,
        oninput: () => {
          const raw = need.value;
          const catalogNeed = p.catalogue && p.catalogue.needs ? p.catalogue.needs[key] : undefined;
          const val = Math.max(0, Number(raw) || 0);
          if (raw === '' || (catalogNeed !== undefined && val === Number(catalogNeed))) {
            delete prefs.needs[key];
            r.need = Number(catalogNeed || 0);
          } else {
            prefs.needs[key] = val;
            r.need = val;
          }
          SS.savePrefs();
          reset.hidden = !p.catalogue || !Object.keys(prefs.needs).length;
          draw();
          if (SS.renderMeters) SS.renderMeters();
        },
      });
      return h('li', { className: key === 'total' ? 'whole' : '' },
        h('b', { className: 'name' }, r.name), bar, shown, h('label', {}, 'נדרש', need));
    };

    const rows = p.sorted
      ? [line(p.total, 'total'), ...p.rows.filter((r) => r.name !== SS.UNSORTED && (SECTIONS.includes(r.name) || r.done || r.now || r.need)).map((r) => line(r, r.name))]
      : [line(p.total, 'total')];

    const catalogueInfo = p.catalogue
      ? h('span', {}, 'הנדרש לפי ', h('a', { href: p.catalogue.source, target: '_blank', rel: 'noreferrer' }, `קטלוג הטכניון ${p.catalogue.year}`),
        state.credits && state.credits.programme && state.credits.programme.name ? `, ${state.credits.programme.name}` : '',
        '. אפשר לבחור קטלוג אחר, ואם המספרים שונים אצלך מתקנים אותם כאן.')
      : (state.requiredLoading ? 'טוען את דרישות הקטלוג...'
        : state.requiredError ? 'לא הצלחתי לטעון את דרישות הקטלוג, אז אפשר לכתוב כאן את הנדרש וזה יישמר בדפדפן.'
          : 'את הנדרש בתוכנית שלך לא מצאתי בקטלוג, אז כותבים אותו כאן פעם אחת והוא נשמר.');

    const cataloguePicker = p.catalogue && Array.isArray(p.catalogue.years) && p.catalogue.years.length
      ? (() => {
        const sel = h('select', { 'aria-label': 'לפי איזה קטלוג', onchange: (e) => {
          prefs.catalogue = e.target.value;
          SS.savePrefs();
          if (state.required) state.required = null;
          SS.loadRequired();
          if (SS.render) SS.render();
        } }, ...p.catalogue.years.map((y, i) => h('option', { value: y }, i ? String(y) : `${y} (החדש ביותר)`)));
        sel.value = p.catalogue.year;
        return h('label', { className: 'choice' }, 'לפי איזה קטלוג', sel);
      })() : '';

    const unsure = [...new Map((p.unsure || []).map((c) => [c.id, c])).values()];
    const unsureIds = new Set(unsure.map((c) => c.id));
    const sureAll = [];
    if (state.credits) {
      for (const c of [...(state.credits.done || []), ...(state.credits.now || [])]) {
        if (!unsureIds.has(c.id) && !sureAll.some((x) => x.id === c.id) && !SS.sortedAs(c)) sureAll.push(c);
      }
    }
    const pickKind = (c) => h('li', {},
      h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`)),
      P.sorter(c, () => { if (SS.render) SS.render(); }, currentId));

    const out = [
      h('p', { className: 'soft' }, 'מה שהושלם מגיע מ-SAP. ', catalogueInfo),
      cataloguePicker,
      h('ul', { className: 'degree' }, ...rows),
      reset,
      h('p', { className: 'key' }, h('span', { className: 'full' }), 'הושלם', h('span', { className: 'part' }), 'בלימודים עכשיו'),
    ];
    if (!p.sorted) {
      out.push(p.kindsFailed
        ? problem('לא הצלחתי לקבל את הסיווג מ-SAP.', retry(() => { state.kinds[currentId] = undefined; return SS.loadKinds(SS.currentSem(), true); }))
        : soft('מביא את הסיווג מ-SAP...'));
    }
    if (p.sorted && p.rows.length) {
      out[0] = out[0];
    }
    if (unsure.length) {
      out.push(
        h('h3', { className: 'section' }, 'קורסים ש-SAP לא מסווג'),
        soft('בוחרים סיווג ולוחצים "שמור". הוא נשמר בדפדפן שלך ונספר בסרגל.'),
        h('ul', { className: 'asks' }, ...unsure.map(pickKind))
      );
    }
    if (sureAll.length) {
      out.push(h('details', { className: 'more' },
        h('summary', {}, h('span', { className: 'name' }, 'שינוי הסיווג של שאר הקורסים'), icon('M6 9l6 6 6-6')),
        soft('ברירת המחדל היא הסיווג של SAP. אם קורס נחשב לך אחרת, בוחרים כאן ולוחצים "שמור".'),
        h('ul', { className: 'asks' }, ...sureAll.map(pickKind))));
    }
    return out;
  }

  /* ----------------------------- dispatch --------------------------- */
  const views = { today, home, register: registerView, pinned: pinnedView, catalog, timetable, exams: examsView, requests: requestsView, degree };

  function renderView() {
    headInfo = null;
    const fn = views[state.view] || today;
    let result;
    try { result = fn(); }
    catch (err) {
      console.error('SuperSap view error', err);
      result = [problem('לא הצלחתי להציג את המסך: ' + ((err && err.message) || 'שגיאה לא צפויה'), () => { if (SS.render) SS.render(); })];
    }
    const nodes = [];
    const push = (v) => {
      if (v === null || v === undefined || v === false || v === '') return;
      if (Array.isArray(v)) { for (const x of v) push(x); return; }
      nodes.push(v instanceof Node ? v : document.createTextNode(String(v)));
    };
    push(result);
    return { nodes, head: headInfo || { title: state.viewTitle || '', semester: true, extra: [], find: state.view === 'catalog' } };
  }

  SS.screens = { renderView, views };
})();
