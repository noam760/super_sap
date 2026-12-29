// The search on the home screen: one field that leads straight to a screen, a course, an exam, a request, a grade
// or a charge. It looks only in what CrackPie already read or reads from SAP by itself, and nothing that is typed is
// sent anywhere. Exposes globalThis.CrackPieFind.
globalThis.CrackPieFind = ({ h, icon, ltr, num, phone, screens, open, actions, sources, today, studies }) => {
  const LOOK = 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21';
  // Other words that students use for the same screen.
  const ALSO = {
    home: 'קורסים מקצועות הלימודים שלי courses', register: 'הרשמה להירשם ביטול רישום החלפת קבוצה ממתינים registration', pinned: 'שמורים מועדפים', catalog: 'חיפוש קורס מקצוע פקולטה סילבוס catalog',
    requests: 'אישור לימודים אישור סטודנט תדפיס גיליון ציונים טופס טפסים מסמכים בקשה requests', guests: 'רכב כניסה מבקר אורחים שער guest', exams: 'מבחן מבחנים בחינות מועד א מועד ב בוחן חדר exams', projects: 'פרויקט מעבדה מעבדות התמחות פרויקט א פרויקט ב פרויקט גמר מחקר מנחה labadmin project projects lab labs', bookme: 'ספריה ספרייה חדר לימוד חדרים מקום ללמוד חדר נגינה מוזיקה עורך דין ציוד מעבדה bookme', rooms: 'כיתה ריקה חדר פנוי כיתה פנויה מקום ללמוד אודיטוריום classroom free room',
    cheesefork: 'cheesefork מערכת', marks: 'ציון ממוצע מצטבר סמסטריאלי מצב אקדמי תקין לא תקין סריקה grades average', timetable: 'שיעורים לוח שעות מערכת שבוע timetable schedule', degree: 'נקז נקודות זכות התקדמות credits', print: 'מדפסת להדפיס print', parking: 'חנייה חניון רכב תו parking',
    year: 'לוח שנה אקדמי חופשה חופש חג חגים מתי מתחיל נגמר סמסטר calendar holidays', places: 'מפה מפת קמפוס איפה בניין בניינים חניה חנייה מקלט מיגונית שער הגעה גוגל map maps parking building',
    payments: 'תשלום לשלם שכר לימוד שכל חוב כסף מעונות שכר דירה מלגה זיכוי payments', personal: 'כתובת טלפון מייל פרטים אישיים עדכון', audit: 'סיום תואר השלמות', graduation: 'סגירת תואר דיפלומה', thesis: 'מחקר מנחה thesis', hours: 'שעות עבודה משכורת מתרגל', approvals: 'שעות עובדים', substitutions: 'המרת קורס החלפה', additions: 'הוספת מקצוע',
  };
  const plain = (s) => (s || '').toLowerCase().replace(/[\u0591-\u05c7"'׳״.\-־,()]/g, ' ').replace(/\s+/g, ' ').trim();
  const tight = (s) => (s || '').toLowerCase().replace(/[\u0591-\u05c7"'׳״.]/g, '');
  let typed = '', data = null, asked = 0, shown = 6;

  // How well a text answers what was typed: 0 is not at all. The beginning of a word is worth more than its middle.
  function score(words, name, more = '') {
    const other = CrackPieTongue.also(name), a = ` ${plain(name)} ${tight(name)} ${plain(other)}`, b = ` ${plain(more)} ${tight(more)}`;
    let sum = 0;
    for (const w of words) {
      const at = a.startsWith(` ${w}`) ? 8 : a.includes(` ${w}`) ? 6 : b.includes(` ${w}`) ? 4 : w.length > 2 && a.includes(w) ? 2 : w.length > 2 && b.includes(w) ? 1
        : w.length > 3 && /^[הבלמוכש]/.test(w) && `${a}${b}`.includes(` ${w.slice(1)}`) ? 1 : 0; // "למבחנים", "הציונים"
      if (!at) return 0;
      sum += at;
    }
    return sum;
  }
  const best = (list, words, text) => list.map((x) => [score(words, ...text(x)), x]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).map(([, x]) => x);

  // Whatever is not here yet is asked of SAP once the field is used. What fails is only missing from the results.
  function gather() {
    if (data) return;
    const mine = data = {};
    for (const [key, load] of Object.entries(sources())) Promise.resolve().then(load).then((x) => { mine[key] = x; if (mine === data) draw(); }, () => { mine[key] ??= []; if (mine === data) draw(); });
  }

  const date = (d) => d.toLocaleDateString(CrackPieWords.locale(), { day: 'numeric', month: 'long' });
  function groups(words) {
    const d = data || {}, one = (name, list) => ({ name, list });
    const seen = new Set((d.mine || []).map((c) => c.id));
    return [
      one('מסכים', [...best(screens(), words, (e) => [e.name, `${e.about || ''} ${ALSO[e.view] || ''}`]).map((e) => ({ name: e.name, about: e.about, icon: e.icon, run: () => open.entry(e), href: e.outside })),
        ...best(actions(), words, (a) => [a.name, a.also]).map((a) => ({ name: a.name, icon: a.icon, run: a.run }))]),
      one('הקורסים שלי', best(d.mine || [], words, (c) => [c.name, c.id]).map((c) => ({ name: c.name, about: [ltr(c.id), c.group ? `, קבוצה ${c.group}` : ''], run: () => open.course(c.id) }))),
      one('מבחנים', best((d.exams || []).filter((x) => x.end > Date.now()), words, (x) => [x.name, `${x.course} ${x.kind} מבחן`]).map((x) => ({ name: x.name, about: `${x.kind}, ${date(x.day)}`, run: () => open.view('exams') }))),
      one('הגשת בקשה', best(d.kinds || [], words, (t) => [t.name, 'בקשה טופס']).map((t) => ({ name: t.name, run: () => open.kind(t) }))),
      one('הבקשות שלי', best(d.requests || [], words, (r) => [r.name, `${r.status} ${r.detail}`]).map((r) => ({ name: r.name, about: [r.status, isNaN(r.at) ? '' : date(r.at)].filter(Boolean).join(', '), run: () => open.view('requests') }))),
      one('ציונים', best((d.marks || []).filter((c) => c.mark), words, (c) => [c.name, `${c.id} ציון`]).map((c) => ({ name: c.name, about: [c.semester, c.semester ? ', ' : '', /\d/.test(c.mark) ? `ציון ${c.mark}` : c.mark], run: () => open.view('marks') }))),
      one('חיובים ותשלומים', best((d.fees || []).flatMap((s) => s.items.map((x) => ({ ...x, semester: s.name }))), words, (x) => [x.name, `${x.semester} חיוב`]).map((x) => ({ name: x.name, about: x.semester, run: () => open.view('payments') }))),
      one('קטלוג קורסים', best((d.catalogue || []).filter((c) => !seen.has(c.id)), words, (c) => [c.name, `${c.id}`]).map((c) => ({ name: c.name, about: [ltr(c.id), c.points ? `, ${num(c.points)} נק"ז` : '', c.faculty ? `, ${c.faculty}` : ''], run: () => open.course(c.id) }))),
    ].filter((g) => g.list.length);
  }

  const input = h('input', { type: 'search', 'aria-label': 'חיפוש ב-CrackPie', autocomplete: 'off', enterKeyHint: 'go',
    onfocus: gather, oninput: () => { typed = input.value; asked++; shown = 6; gather(); draw(); } });
  const box = h('div', { className: 'found' }), status = h('p', { className: 'soft', role: 'status' });
  const whole = h('div', { className: 'seekall', role: 'search', onkeydown: keys }, h('div', { className: 'find' }, icon(LOOK), input), status, box);
  const rows = () => [...box.querySelectorAll('.hit')];
  function row(x) {
    const inner = [x.icon ? icon(x.icon) : '', h('span', {}, h('b', {}, x.name), x.about?.length ? h('small', {}, ...[x.about].flat()) : '')];
    return x.href ? h('a', { className: 'hit', href: x.href, target: '_blank', rel: 'noopener noreferrer' }, ...inner) : h('button', { className: 'hit', onclick: () => { clear(); x.run(); } }, ...inner);
  }
  function draw() {
    const words = plain(typed).split(' ').filter(Boolean), root = box.getRootNode(), held = rows().indexOf(root.activeElement);
    today()?.classList.toggle('seeking', !!words.length);
    if (!words.length) { box.replaceChildren(); status.textContent = ''; return; }
    const all = groups(words), n = all.reduce((sum, g) => sum + g.list.length, 0), waiting = Object.keys(sources()).some((k) => !data?.[k]);
    if (!n && waiting) { if (!status.querySelector('.waiting')) status.replaceChildren(h('span', { className: 'soft' }, 'מחפש...')); } else status.textContent = n ? '' : 'לא נמצאו תוצאות. אפשר לנסות מילה אחרת, או מספר קורס.';
    box.replaceChildren(...all.map((g) => h('section', {}, h('h3', { className: 'section' }, g.name), ...g.list.slice(0, shown).map(row),
      g.list.length > shown ? h('button', { className: 'pill soft-fill', onclick: () => { shown += 30; draw(); } }, `עוד ${g.list.length - shown}`) : '')));
    if (held >= 0) rows()[held]?.focus({ preventScroll: true });
  }
  // Enter opens the first result, and the arrows move between them.
  function keys(e) {
    if (e.defaultPrevented || e.isComposing) return;
    const list = rows(), at = list.indexOf(box.getRootNode().activeElement);
    if (e.key === 'Enter' && e.target === input) { e.preventDefault(); list[0]?.click(); }
    else if (e.key === 'ArrowDown' && list.length) { e.preventDefault(); list[Math.min(at + 1, list.length - 1)].focus(); }
    else if (e.key === 'ArrowUp' && at >= 0) { e.preventDefault(); (list[at - 1] || input).focus(); }
  }
  function clear() { typed = input.value = ''; shown = 6; data = null; draw(); }
  // Kept between drawings of the screen, so what was typed stays.
  function field() {
    input.placeholder = phone() ? 'חיפוש' : studies() ? 'חיפוש: קורס, מבחן, בקשה, ציון או מסך' : 'חיפוש: קורס או מסך';
    if (typed) queueMicrotask(draw);
    return whole;
  }
  // SAP answered with something newer: what was found is looked for again.
  const fresh = () => { if (!data) return; data = null; if (typed) gather(); };
  return { field, clear, input, fresh };
};
