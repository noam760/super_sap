// Screens that the student may add in "התאמה אישית": what SAP offers in screens of its own, drawn here.
// They read through sap.js, and only the form of a degree request sends something, after a confirmation.
// Nothing here is stored: it stays in the memory of the page.
globalThis.CrackPieCampus = ({ h, ltr, icon, num, head, act, peek, go, render, tools }) => {
  const api = CrackPieApi, { live, button, soft, field, select, required } = tools;
  const known = new Map(); // screen: what SAP answered last, shown until the new answer arrives
  const day = (d, more = {}) => (d ? d.toLocaleDateString(CrackPieWords.locale(), { day: 'numeric', month: 'long', year: 'numeric', ...more }) : '');
  const money = (n, currency = 'ILS') => ltr(new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n || 0));
  const inSap = (hash, name = 'פתיחה ב-SAP', className = 'pill soft-fill') => h('a', { className, href: `${api.LAUNCHPAD}#${hash}`, target: '_blank', rel: 'noopener noreferrer' }, name);
  const empty = (title, text, ...more) => h('div', { className: 'empty' }, h('h3', {}, title), h('p', {}, text), ...more);
  const facts = (...rows) => h('dl', { className: 'sheetlike' }, ...rows.filter(([, value]) => value).flatMap(([name, value]) => [h('dt', {}, name), h('dd', {}, value)]));
  const section = (title) => h('h3', { className: 'section' }, title);
  const screen = (key, load, draw, failed = 'לא הצלחתי לקבל את המידע מ-SAP.') => live(() => load().then((x) => { known.set(key, x); return x; }), draw, failed, known.get(key), key);
  const documents = (all) => (all.length ? h('ul', { className: 'asks files' }, ...all.map((d) => h('li', {}, h('span', { className: 'name' }, d.name, d.kind && d.kind !== d.name || d.status ? h('small', {}, [d.kind !== d.name && d.kind, d.status].filter(Boolean).join(', ')) : ''),
    d.url ? button('צפייה', () => peek(d.name, d.url), undefined, { 'aria-label': `צפייה ב${d.name}` }) : ''))) : '');

  // ---- charges and payments ----
  // What is charged is red with a minus, and what comes back to the student is green with a plus.
  const charged = (n, currency, className = '') => h('b', { className: `${className}${n > 0 ? ' charge' : n < 0 ? ' credit' : ''}`.trim() }, n < 0 ? h('bdi', { dir: 'ltr' }, '+', money(-n, currency)) : money(-n, currency));
  const balance = (n, currency) => (n > 0 ? [h('small', {}, 'נשאר לתשלום'), charged(n, currency, 'big')] : n < 0 ? [h('small', {}, 'יתרה לזכותך'), charged(n, currency, 'big')] : [h('b', { className: 'big' }, 'הכול שולם')]);
  const state = (x) => (x.pending > 0 ? x.pending < x.amount ? 'שולם חלקית' : 'לתשלום' : x.amount < 0 ? x.pending < 0 ? 'זיכוי שעוד לא נוצל' : 'זיכוי' : 'שולם');
  // SAP lists all the charges together. What belongs to the dormitories is known by the name of the charge only;
  // "electrical engineering" is not an electricity bill, and ח.כ.הסמכה (also with הפח. or הוס. before it) belongs to them too.
  const DORMS = /ח\.?\s*כ\.?\s*הסמכה|מעונ|מעון|שכירות|שכר[ -]?דירה|שכ["״]ד|דירה|דיור|ארנונה|חשמל|(^|[^א-ת])ה?ו?מים(?![א-ת])|(^|[^א-ת])גז(?![א-ת])|dorm|\brent\b|electricity|\bwater\b/i;
  const isDorms = (name) => DORMS.test(name.replace(/הנדסת חשמל|electrical/gi, ''));
  const of = (all, dorms) => all.map((s) => { const items = s.items.filter((x) => isDorms(x.name) === dorms), sum = (key) => Math.round(items.reduce((n, x) => n + x[key], 0) * 100) / 100; return { ...s, items, total: sum('amount'), pending: sum('pending') }; }).filter((s) => s.items.length);
  let dorms = false; // which of the two is open
  function payments() {
    head('חיובים ותשלומים', false);
    return [screen('payments', api.fees, (all) => {
      if (!all.length) return [empty('אין חיובים להצגה', 'חיובים שקשורים לרישום לסמסטר יופיעו כאן כשיפורסמו ב-SAP.')];
      const both = [of(all, false), of(all, true)], split = both.every((x) => x.length);
      if (!split) dorms = !both[0].length;
      const side = (name, about, mine, which) => { const sum = (list) => Math.round(list.reduce((n, s) => n + s.pending, 0) * 100) / 100, owed = mine.filter((s) => s.pending > 0), left = sum(owed.length ? owed : mine); /* a credit in one semester does not hide a debt in another */ return h('button', { className: 'side-of', 'aria-pressed': String(dorms === which), onclick: () => { dorms = which; render(); } }, h('b', {}, name), h('small', {}, about), ...balance(left, mine[0].currency)); };
      return [
        split ? h('div', { className: 'sides', role: 'group', 'aria-label': 'סוג החיובים' }, side('טכניון', 'שכר לימוד ואגרות', both[0], false), side('מעונות', 'שכר דירה, מים וחשמל', both[1], true)) : '',
        soft('אלה החיובים שצמודים לרישום שלך לכל סמסטר, כמו ש-SAP מציג אותם. ייתכן שיש חיובים שמנוהלים במקום אחר ולא מופיעים כאן. אי אפשר לשלם מכאן.'),
        ...both[Number(dorms)].map((s, i) => h('section', {}, section(s.name),
          h('div', { className: 'window money' }, h('div', {}, ...balance(s.pending, s.currency)), h('div', {}, h('small', {}, 'סך הכול, אחרי זיכויים'), charged(s.total, s.currency))),
          h('details', { className: 'more', open: !i }, h('summary', {}, h('span', { className: 'name' }, s.items.length === 1 ? 'פירוט: שורה אחת' : `פירוט: ${s.items.length} שורות`), icon('M6 9l6 6 6-6')),
            h('ul', { className: 'asks charges' }, ...s.items.map((x) => h('li', {}, h('span', { className: 'name' }, h('bdi', {}, x.name), h('small', {}, x.range ? ltr(x.range) : '', x.range && x.due ? ', ' : '', x.due ? `לתשלום עד ${day(x.due)}` : '')),
              h('span', { className: x.pending > 0 ? 'state owed' : x.amount < 0 ? 'state credit' : 'state' }, state(x)), charged(x.amount, x.currency, 'sum'))))))),
      ];
    }, 'לא הצלחתי לקבל את החיובים מ-SAP.')];
  }

  // ---- the student's own details ----
  function personal() {
    head('הפרטים שלי', false, inSap('Student-manage', 'עדכון הפרטים ב-SAP'));
    return [screen('personal', api.personal, (x) => [
      facts(['שם', x.name], ['מספר סטודנט', x.number && ltr(x.number)], ['פקולטה', x.faculty], ['יועץ אקדמי', x.advisor], ['דוא"ל טכניוני', x.mail && ltr(x.mail)], ['דוא"ל פרטי', x.ownMail && ltr(x.ownMail)], ['טלפון נייד', x.mobile && ltr(x.mobile)], ['טלפון', x.phone && ltr(x.phone)]),
      section('כתובות'),
      x.addressesFailed ? h('p', { className: 'notice' }, 'הכתובות לא נטענו.') : x.addresses.length ? h('ul', { className: 'asks' }, ...x.addresses.map((a) => h('li', {}, h('span', { className: 'name' }, a.text || 'הכתובת לא מולאה', h('small', {}, [a.kind, a.country].filter(Boolean).join(', '))), a.phone ? ltr(a.phone) : ''))) : soft('אין כתובות ב-SAP.'),
      soft('הפרטים מוצגים לך בלבד, ולא נשמרים בדפדפן.'),
    ], 'לא הצלחתי לקבל את הפרטים שלך מ-SAP.')];
  }

  // ---- the end of the degree ----
  function audit() {
    head('בדיקת גמר תואר', false);
    return [screen('audit', api.audit, (all) => (all.length ? all.map((p) => h('section', {}, section(p.name), soft(p.degree),
      p.needed || p.achieved ? h('div', { className: 'window' }, h('div', {}, h('b', {}, `${num(p.achieved)} מתוך ${num(p.needed)} נק"ז`), p.status ? h('small', {}, p.status) : ''), p.average ? h('div', {}, h('small', {}, 'ממוצע'), h('b', {}, num(p.average))) : '') : '',
      p.rules.length ? h('ul', { className: 'asks' }, ...p.rules.map((r) => h('li', {}, h('span', { className: 'name' }, r.name || r.about, r.name && r.about ? h('small', {}, r.about) : ''), r.result ? h('span', { className: 'state' }, r.result) : '')))
        : h('p', { className: 'notice' }, 'SAP עוד לא הריץ בדיקה לתוכנית הזאת, ולכן אין לו מה להציג. הרצה נעשית ב-SAP עצמו.')))
      : [empty('אין תוכנית לבדיקה', 'SAP לא מציג לך כרגע תוכנית לימודים לבדיקת גמר תואר.')]).concat(
      h('div', { className: 'actions' }, button('הנק"ז שלי, לפי הקטלוג', () => go('degree'), 'pill primary'), inSap('DegreeAudit-display', 'הרצת בדיקה ב-SAP'))), 'לא הצלחתי לקבל את הבדיקה מ-SAP.')];
  }
  function graduation() {
    head('גמר לימודים', false);
    return [screen('graduation', api.graduation, (all) => (all.length ? all.map((g) => h('section', {}, section(g.name),
      h('div', { className: 'window' }, h('div', {}, h('b', {}, g.status || 'בטיפול'), g.at ? h('small', {}, `עודכן ב-${day(g.at)}`) : ''), g.confirm ? inSap('Graduation-display', 'אישור הפרטים ב-SAP', 'pill primary') : ''),
      g.rules.length ? h('ul', { className: 'asks' }, ...g.rules.map((r) => h('li', {}, h('span', { className: 'name' }, r.name, r.value ? h('small', {}, r.value) : ''), h('span', { className: r.ok ? 'state' : 'state owed' }, r.ok ? 'הושלם' : 'עוד לא הושלם')))) : '',
      documents(g.documents))) : [empty('עוד לא התחיל תהליך סיום', 'כשהטכניון יפתח לך תהליך של סיום לימודים, המצב שלו יופיע כאן.', button('הנק"ז שלי', () => go('degree')))]), 'לא הצלחתי לקבל את תהליך הסיום מ-SAP.')];
  }
  function thesis() {
    head('התזה שלי', false);
    const stage = (title, x) => (x.title || x.status || x.documents.length ? [h('h4', {}, title), facts(['כותרת', x.title && h('bdi', {}, x.title)], ['כותרת באנגלית', x.other && h('bdi', {}, x.other)], ['סוג', x.kind], ['שפה', x.language], ['סטטוס', x.status], ['להגשה עד', day(x.due)], ['תאריך ההגשה', day(x.sent)]), documents(x.documents)] : []);
    return [screen('thesis', api.thesis, (all) => (all.length ? [...all.map((t) => h('section', {}, section(t.name || 'תזה'), t.status ? soft(t.status) : '', ...stage('הצעת המחקר', t.proposal), ...stage('התזה', t.thesis))),
      h('div', { className: 'actions' }, inSap('Thesis-display', 'הגשת מסמכים ב-SAP'))] : [empty('אין תזה ב-SAP', 'הצעת המחקר, התזה והסטטוס שלהן יופיעו כאן, למי שלומדים לתואר עם תזה.')]), 'לא הצלחתי לקבל את התזה מ-SAP.')];
  }

  // ---- working hours ----
  let month = null;
  function hours() {
    month ||= new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const shown = month, move = (n) => { month = new Date(shown.getFullYear(), shown.getMonth() + n, 1); render(); };
    head('גיליון השעות שלי', false, inSap('TimeEntry-manageTimesheet', 'דיווח שעות ב-SAP'));
    const key = `hours ${shown.getFullYear()}-${shown.getMonth()}`;
    return [h('div', { className: 'actions month' }, button('החודש הקודם', () => move(-1)), h('b', {}, shown.toLocaleDateString(CrackPieWords.locale(), { month: 'long', year: 'numeric' })), button('החודש הבא', () => move(1))),
      live(() => api.timesheet(shown.getFullYear(), shown.getMonth()).then((x) => { known.set(key, x); return x; }), (all) => (all.length ? all.map((job) => h('section', {}, section(job.name), job.entries.length ? h('div', { className: 'window' }, h('div', {}, h('small', {}, 'סך הכול החודש'), h('b', { className: 'big' }, `${num(job.total)} שעות`))) : soft('לא דווחו שעות בחודש הזה.'),
        job.entries.length ? h('ul', { className: 'asks' }, ...job.entries.map((e) => h('li', {}, h('span', { className: 'name' }, day(e.at, { weekday: 'long', month: 'numeric', year: undefined }), h('small', {}, e.from ? ltr(`${e.from}-${e.to}`) : '', e.from && e.text ? ', ' : '', e.text ? h('bdi', {}, e.text) : '', e.reason ? h('bdi', {}, ` (${e.reason})`) : '')),
          e.status ? h('span', { className: e.status === 'נדחה' ? 'state owed' : 'state' }, e.status) : '', h('b', {}, `${num(e.hours)} שעות`)))) : ''))
        : [empty('אין לך גיליון שעות', 'גיליון שעות יש רק לסטודנטים שעובדים בטכניון ומדווחים ב-SAP.')]), 'לא הצלחתי לקבל את גיליון השעות מ-SAP.', known.get(key), 'hours')];
  }
  function approvals() {
    head('אישור גיליונות שעות', false);
    return [screen('approvals', api.approvals, (all) => (all.length ? [h('ul', { className: 'asks' }, ...all.map((x) => h('li', {}, h('span', { className: 'name' }, x.name, x.job ? h('small', {}, x.job) : ''), h('span', { className: 'state' }, x.entries === 1 ? 'דיווח אחד ממתין' : `${x.entries} דיווחים ממתינים`)))),
      h('div', { className: 'actions' }, inSap('TimeEntry-approveTimesheet', 'בדיקה ואישור ב-SAP', 'pill primary'))] : [empty('אין גיליונות שממתינים לך', 'דיווחי שעות שמחכים לאישור שלך יופיעו כאן.')]), 'לא הצלחתי לקבל את הגיליונות מ-SAP.')];
  }

  // ---- requests to add courses to the degree, or to substitute them ----
  const KINDS = {
    add: { view: 'additions', title: 'הוספת קורסים לתואר', one: 'בקשה להוספת קורסים', about: 'בקשה שקורסים שלמדת ייספרו לתואר, גם אם SAP לא סופר אותם לבד.' },
    substitute: { view: 'substitutions', title: 'החלפת מקצועות', one: 'בקשה להחלפת מקצועות', about: 'בקשה שקורס אחד ייחשב במקום קורס אחר שנדרש בתואר.' },
  };
  const MOST = 10; // SAP's own limit
  const drafts = {}; // kept while the page is open, like the other forms
  const blank = () => ({ programme: '', comment: '', file: null, items: [{ from: [], to: [] }] });
  let filing = 'add';
  function degreeList(kind) {
    const { view, title, one, about } = KINDS[kind];
    head(title, false, button(drafts[kind] ? 'המשך הבקשה שהתחלת' : 'בקשה חדשה', () => { filing = kind; drafts[kind] ||= blank(); go('degreeForm'); }, 'pill primary'));
    return [soft(about), screen(view, () => api.degreeRequests(kind), (all) => (all.length ? [h('div', { className: 'list' }, ...all.map((r) => h('details', { className: 'course' },
      h('summary', {}, h('span', { className: 'name' }, r.name || one, h('small', {}, [day(r.at), r.id && `מספר ${r.id.replace(/^0+/, '')}`].filter(Boolean).join(', '))), r.status ? h('span', { className: 'state' }, r.status) : '', icon('M6 9l6 6 6-6')),
      h('div', { className: 'body' }, r.comment ? h('p', { className: 'soft lines' }, r.comment) : '',
        h('ul', { className: 'asks' }, ...r.items.map((i) => h('li', {}, h('span', { className: 'name' }, i.to.join(', '), i.from.length ? h('small', {}, `במקום ${i.from.join(', ')}`) : ''), h('span', { className: 'state' }, [i.status, i.reason].filter(Boolean).join(': '))))),
        documents(r.documents)))))] : [empty('עוד לא הגשת בקשות', 'בקשות שיוגשו יופיעו כאן עם הסטטוס שלהן.')]), 'לא הצלחתי לקבל את הבקשות מ-SAP.')];
  }

  // Choosing courses from SAP's list, by name or number.
  let boxes = 0;
  function picker(kind, name, chosen, refuse, changed) {
    const list = h('div', { className: 'chips' }), hits = h('div', { className: 'chips hits' }), status = h('small', { role: 'status' }), id = `pick${++boxes}`;
    const input = h('input', { type: 'search', id, placeholder: 'שם או מספר קורס', autocomplete: 'off', oninput: () => { clearTimeout(timer); timer = setTimeout(look, 300); } });
    let timer, asked = 0;
    const draw = () => list.replaceChildren(...chosen.map((c) => button(`${c.id} ${c.name}`, () => { chosen.splice(chosen.indexOf(c), 1); draw(); changed(); input.focus(); }, 'pill chosen', { 'aria-label': `הסרת ${c.name}`, title: 'הסרה' })));
    async function look() {
      const text = input.value.trim(), mine = ++asked;
      hits.replaceChildren(); status.textContent = '';
      if (text.length < 2) return;
      status.replaceChildren(h('span', { className: 'soft' }, 'מחפש...'));
      const found = await api.degreeCourses(kind, text).catch(() => null);
      if (mine !== asked) return;
      status.textContent = !found ? 'החיפוש ב-SAP נכשל. אפשר לנסות שוב.' : found.length ? '' : 'לא נמצא קורס כזה.';
      hits.replaceChildren(...(found || []).map((c) => button(`${c.id} ${c.name}`, () => {
        const no = refuse(c);
        if (no) { status.textContent = no; return; }
        chosen.push(c); input.value = ''; hits.replaceChildren(); status.textContent = ''; draw(); changed(); input.focus();
      }, undefined, { 'aria-label': `בחירת ${c.name}` })));
    }
    draw();
    return h('div', { className: 'field wide' }, h('label', { htmlFor: id }, name, h('i', {}, ' חובה')), list, input, status, hits);
  }

  function degreeForm() {
    const kind = filing, { view, title, one } = KINDS[kind], at = drafts[kind] ||= blank(), must = required(', ');
    head(one, false, button('לכל הבקשות', () => go(view)));
    const programmes = h('span', {}, soft('מביא מ-SAP...')), needs = h('i');
    let list = [];
    const mandatory = () => !!list.find((p) => p.key === at.programme)?.file;
    const say = () => { needs.textContent = mandatory() ? ' חובה' : ''; };
    api.degreeProgrammes(kind).then((x) => {
      list = x;
      if (x.length === 1) at.programme = x[0].key;
      programmes.replaceChildren(x.length ? select(x, at.programme, (value) => { at.programme = value; say(); must.refresh(); }) : soft('SAP לא מציג לך כרגע תוכנית לימודים, ולכן אי אפשר להגיש.'));
      say(); must.refresh();
    }, () => programmes.replaceChildren(h('p', { className: 'notice' }, 'רשימת התוכניות לא נטענה. ', button('ניסיון נוסף', render, 'pill'))));
    const all = () => at.items.flatMap((i) => [...i.from, ...i.to]);
    const twice = (c) => (all().some((x) => x.key === c.key) ? 'הקורס הזה כבר נבחר.' : '');
    const several = (mine, others) => (mine.length && others.length > 1 ? 'אפשר להחליף קורס אחד בכמה, או כמה קורסים באחד, אבל לא כמה בכמה.' : '');
    const items = at.items.map((i, n) => (kind === 'add'
      ? must.add(picker(kind, 'הקורסים להוספה', i.to, (c) => twice(c) || (i.to.length >= MOST ? `אפשר לבחור עד ${MOST} קורסים.` : ''), must.refresh), 'קורס אחד לפחות', () => i.to.length)
      : h('section', { className: 'form swap' }, at.items.length > 1 ? h('div', { className: 'row' }, h('h3', {}, `החלפה ${n + 1}`), button('הסרה', () => { at.items.splice(n, 1); render(); }, undefined, { 'aria-label': `הסרת החלפה ${n + 1}` })) : '',
        must.add(picker(kind, 'הקורס שנדרש בתואר', i.from, (c) => twice(c) || several(i.from, i.to), must.refresh), 'הקורס שנדרש בתואר', () => i.from.length),
        must.add(picker(kind, 'הקורס שייחשב במקומו', i.to, (c) => twice(c) || several(i.to, i.from), must.refresh), 'הקורס שייחשב במקומו', () => i.to.length))));
    const comment = h('textarea', { rows: 3, maxLength: 255, value: at.comment, oninput: () => { at.comment = comment.value; } });
    const picked = h('small', {}, at.file ? at.file.name : '');
    const file = h('input', { type: 'file', hidden: true, onchange: () => { if (file.files[0]) { at.file = file.files[0]; picked.textContent = at.file.name; } must.refresh(); } });
    return [must.warn, h('section', { className: 'form' }, must.add(h('label', { className: 'field wide' }, h('span', {}, 'תוכנית הלימודים', h('i', {}, ' חובה')), programmes), 'תוכנית הלימודים', () => !!at.programme)),
      ...(kind === 'add' ? [h('section', { className: 'form' }, ...items)] : items),
      kind === 'substitute' && at.items.length < MOST ? h('div', { className: 'actions' }, button('החלפה נוספת באותה בקשה', () => { at.items.push({ from: [], to: [] }); render(); })) : '',
      h('section', { className: 'form' }, field('הסבר לבקשה', comment, { wide: true }),
        must.add(h('div', { className: 'field wide' }, h('span', {}, 'אישור של היועץ האקדמי', needs), file, h('div', { className: 'chips' }, button('בחירת קובץ', () => file.click()), picked)), 'אישור של היועץ האקדמי', () => !!at.file || !mandatory(), 'התוכנית הזאת דורשת לצרף אישור.')),
      h('div', { className: 'actions' }, button('הגשת הבקשה', () => {
        if (!must.check()) return;
        const names = (x) => x.map((c) => `${c.id} ${c.name}`).join(', ');
        act({
          title: one, button: 'הגשה',
          text: [h('ul', { className: 'plain' }, ...at.items.map((i) => h('li', {}, h('b', {}, names(i.to)), i.from.length ? `, במקום ${names(i.from)}` : ''))), list.find((p) => p.key === at.programme)?.name || '', at.file ? `הקובץ ${at.file.name} יצורף.` : '', 'הבקשה תישלח ל-SAP לטיפול הטכניון.'].filter(Boolean),
          run: async () => { await api.fileDegree(kind, at); delete drafts[kind]; known.delete(view); api.internal.forget(); go(view); return ''; },
          done: 'הבקשה הוגשה.',
        });
      }, 'pill primary'), button('מחיקת הטיוטה', () => { delete drafts[kind]; go(view); }))];
  }

  // Read in advance, one after another, so that each opens with what is already known. A screen that SAP does not offer
  // this student is not asked for.
  const keep = (view, key, load) => ({ view, read: () => load().then((x) => { if (!known.has(key)) known.set(key, x); }) });
  const now = new Date(), early = [keep('payments', 'payments', api.fees), keep('personal', 'personal', api.personal), keep('audit', 'audit', api.audit), keep('graduation', 'graduation', api.graduation), keep('thesis', 'thesis', api.thesis),
    keep('hours', `hours ${now.getFullYear()}-${now.getMonth()}`, () => api.timesheet(now.getFullYear(), now.getMonth())), keep('approvals', 'approvals', api.approvals),
    keep('additions', 'additions', () => api.degreeRequests('add')), keep('substitutions', 'substitutions', () => api.degreeRequests('substitute'))];
  return { early, payments, personal, audit, graduation, thesis, hours, approvals, additions: () => degreeList('add'), substitutions: () => degreeList('substitute'), degreeForm };
};
