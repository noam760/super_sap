// Projects: what the labs of Electrical and Computer Engineering offer (labadmin.ece.technion.ac.il), in a screen of
// CrackPie's own, and links to the pages where other faculties offer theirs. The student signs in once, in a small window of
// the labs' site that closes by itself, and from there background.js reads the list. Nothing is sent: a project is taken by
// writing to whoever guides it. The site answers only inside the Technion's network, like BookMe. The web version cannot
// read another site, so there it is only a link. Exposes globalThis.CrackPieProjects.
globalThis.CrackPieProjects = ({ h, icon, head, web, here, tools }) => {
  const { button, soft, field } = tools;
  const SITE = 'https://labadmin.ece.technion.ac.il/', LIST = `${SITE}app/students/projects/proposed`;
  const VPN = 'https://library.technion.ac.il/off-campus-access/', HOW = 'https://ece.technion.ac.il/eelabs/specialization-laboratories-projects/';
  const STEP = 20; // how many are drawn at a time
  // No other faculty has a site for choosing. These are the public pages on which they write about projects.
  const OTHERS = [
    ['הנדסת חשמל ומחשבים', 'פרויקטים מחקריים בהנחיית חברי סגל', [['לרשימה', 'https://ece.technion.ac.il/faculty-research-projects/']]],
    ['מדעי המחשב', 'לכל מעבדה רשימה משלה', [['גרפיקה וגאומטריה (CGGC)', 'https://cggc.cs.technion.ac.il/projects-proposed.php'], ['עיבוד תמונה (GIP)', 'https://gip.cs.technion.ac.il/prop-projects.php'], ['רובוטיקה (CRL)', 'https://crl.cs.technion.ac.il/projects/'],
      ['נתונים וידע (TD&K)', 'https://tdk.cs.technion.ac.il/projects/'], ['ראייה ולמידה (VISTA)', 'https://vista.cs.technion.ac.il/projects/']]],
    ['כימיה', 'פרויקטי מחקר, גם לסטודנטים מפקולטות אחרות', [['לרשימה', 'https://chemistry.technion.ac.il/en/projects-opportunities/']]],
    ['מדע והנדסה של חומרים', 'נושאים לפרויקט גמר, לפי מנחה', [['לרשימה', 'https://materials.technion.ac.il/en/undergraduates/undergraduate-final-project-topics/']]],
    ['רפואה', 'פרויקט סטודנט חוקר, לפי מנחה', [['לרשימה', 'https://md.technion.ac.il/%D7%A4%D7%A8%D7%95%D7%99%D7%99%D7%A7%D7%98-%D7%A1%D7%98%D7%95%D7%93%D7%A0%D7%98-%D7%99%D7%AA-%D7%97%D7%95%D7%A7%D7%A8-%D7%AA/']]],
    ['הנדסת אווירונוטיקה וחלל', 'פרויקטים מהשנים האחרונות, לרעיונות ולמנחים', [['פרויקטי מחקר', 'https://aerospace.technion.ac.il/studies/ug-studies/student-research-projects/'], ['פרויקטי תכן', 'https://aerospace.technion.ac.il/studies/ug-studies/student-design-projects/']]],
    ['פיזיקה', 'תנאים, הרשמה ודוגמאות לפרויקטים', [['להסבר', 'https://phys.technion.ac.il/en/?view=article&id=152%3Aprojects&catid=15']]],
    ['הנדסת מכונות', 'הנושאים נשלחים במייל ממזכירות לימודי הסמכה', [['להסבר', 'https://meeng.technion.ac.il/undergraduate-studies-2/our-studies-2/projects/']]],
  ];
  let list = null, at = 0, state = '', busy = false, retry = 0, turn = 0; // state: '', 'signin', 'away' or 'failed'
  let typed = '', lab = '', shown = STEP, box = null;
  const more = new Map(); // project id: the rest of what its page says, or 'loading' or 'failed'

  const out = (name, href, className = 'pill soft-fill') => h('a', { className, href, target: '_blank', rel: 'noopener noreferrer' }, name);
  const labName = (l) => [l?.fullName, l?.name].filter((x, i, all) => x && all.indexOf(x) === i).join(' - ');
  const mail = (p, ...to) => `mailto:${to.map((x) => encodeURIComponent(x).replace('%40', '@')).join()}?subject=${encodeURIComponent(`${p.sequence ? `${p.sequence}. ` : ''}${p.name}`)}`;

  // The labs write in an editor of rich text. Only its words, lines and links are taken, and nothing in it runs.
  function prose(html) {
    const lines = []; let line = null;
    const put = (x) => { if (!line) lines.push(line = h('p', { dir: 'auto' })); line.append(x); };
    (function walk(parent, href, strong) {
      for (const node of parent.childNodes) {
        if (node.nodeType === 3) {
          const text = node.data.replace(/\s+/g, ' ');
          if (text.trim() || line) put(href ? h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text) : strong ? h('b', {}, text) : text);
        } else if (node.nodeType === 1 && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(node.nodeName)) {
          const link = node.nodeName === 'A' && /^(https?:\/\/|mailto:)/i.test(node.getAttribute('href') || '') ? node.getAttribute('href') : href;
          const block = /^(P|DIV|LI|UL|OL|H[1-6]|TR|TABLE|BLOCKQUOTE|PRE|FIGURE|BR)$/.test(node.nodeName);
          if (block) line = null;
          if (node.nodeName === 'LI') put('• ');
          if (node.nodeName === 'SUP' && line && /^\s*[-−+]?\d+\s*$/.test(node.textContent)) put('^'); // 10 to the power of 6 is not 106
          walk(node, link, strong || /^(H[1-6]|STRONG|B)$/.test(node.nodeName));
          if (block) line = null;
        }
      }
    })(new DOMParser().parseFromString(html || '', 'text/html').body, '', false);
    return lines.filter((p) => p.textContent.replace('•', '').trim());
  }

  // ---- reading, through background.js ----
  async function ask(what, id) {
    const answer = await chrome.runtime.sendMessage({ type: 'crackpie:labs', what, ...(id && { id }) }).catch(() => null);
    if (answer?.data) return answer.data;
    throw Object.assign(new Error('labs'), { state: answer?.signin ? 'signin' : answer?.away ? 'away' : 'failed' });
  }
  function fail(e) {
    state = e.state || 'failed';
    if (state === 'signin') { list = null; more.clear(); }
    clearTimeout(retry);
    if (state === 'away') retry = setTimeout(() => { if (here() && !document.hidden) load(); }, 6000); // goes on by itself once there is a connection
  }
  async function load() {
    const mine = ++turn;
    clearTimeout(retry); busy = true; show();
    try {
      const all = await ask('list');
      if (mine !== turn) return;
      list = all.map((p) => ({ ...p, words: [p.sequence, p.name, labName(p.lab), p.supervisor?.name, ...prose(p.description).map((x) => x.textContent)].join(' ').toLowerCase() }));
      at = Date.now(); state = ''; more.clear();
      if (!list.some((p) => p.lab?.id === lab)) lab = '';
    } catch (e) { if (mine !== turn) return; fail(e); }
    busy = false; show();
  }
  const coming = new Map(); // project -> its answer, which is on the way
  async function open(p, body) {
    const known = more.get(p.id);
    if (!known || known === 'failed') {
      more.set(p.id, 'loading');
      coming.set(p.id, ask('project', p.id).then((x) => { more.set(p.id, x); }, (e) => { more.set(p.id, 'failed'); if (e.state === 'signin') { fail(e); show(); } }));
    }
    body.replaceChildren(...inside(p));
    if (more.get(p.id) !== 'loading') return;
    await coming.get(p.id); // also for a card that was drawn again meanwhile
    body.replaceChildren(...inside(p));
  }
  const enter = () => { if (!web && !busy && (!list || state || Date.now() - at > 10 * 60e3)) load(); };
  if (!web) {
    const back = () => { if (!document.hidden && here() && !busy && (state === 'away' || state === 'signin')) load(); };
    window.addEventListener('focus', back);
    window.addEventListener('online', back);
    document.addEventListener('visibilitychange', back);
    chrome.runtime.onMessage.addListener((m) => { if (m.type === 'crackpie:labs-ready') load(); });
  }
  async function signin() {
    const answer = await chrome.runtime.sendMessage({ type: 'crackpie:labs-signin' }).catch(() => null);
    if (!answer || answer.error) window.open(LIST, '_blank', 'noopener');
  }

  // ---- the screen ----
  function inside(p) {
    const rest = more.get(p.id), all = typeof rest === 'object' ? { ...p, ...rest } : p, need = prose(all.prerequisites), about = prose(all.description), staff = (all.engineers || []).map((x) => x.email).filter(Boolean);
    const person = (x) => h('span', { dir: 'auto' }, x.email ? h('a', { href: mail(p, x.email) }, x.name || x.email) : x.name);
    const people = (name, who) => (who.length ? h('p', {}, h('b', {}, name), ' ', ...who.flatMap((x, i) => (i ? [', ', person(x)] : [person(x)]))) : '');
    return [...(about.length ? about : [soft('אין תיאור לפרויקט הזה.')]),
      ...(need.length ? [h('h4', {}, 'דרישות קדם'), ...need] : []),
      people('מנחה:', [all.supervisor].filter((x) => x?.name || x?.email)), people('מהנדסי המעבדה:', all.engineers || []),
      rest === 'loading' ? soft('מביא את שאר הפרטים...') : rest === 'failed' ? h('p', { className: 'soft' }, 'לא הצלחתי להביא את שאר הפרטים. הם מופיעים בעמוד הפרויקט.') : '',
      h('div', { className: 'actions' }, all.supervisor?.email ? h('a', { className: 'pill primary', href: mail(p, all.supervisor.email) }, 'מייל למנחה') : staff.length ? h('a', { className: 'pill primary', href: mail(p, ...staff) }, 'מייל למהנדסי המעבדה') : '', out('עמוד הפרויקט', `${LIST}/${encodeURIComponent(p.id)}`))].filter(Boolean);
  }
  function card(p) {
    const body = h('div', { className: 'project' });
    const el = h('details', { className: 'course', ontoggle: () => { if (el.open) open(p, body); } },
      h('summary', {}, h('span', { className: 'name' }, h('span', { dir: 'auto' }, p.name), h('small', {}, ...[p.sequence, labName(p.lab), p.supervisor?.name].filter(Boolean).flatMap((x, i) => [i ? ' · ' : '', h('bdi', {}, String(x))]))), icon('M6 9l6 6 6-6')), body);
    return el;
  }
  function draw() {
    const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = list.filter((p) => (!lab || p.lab?.id === lab) && words.every((w) => p.words.includes(w)));
    box.count.textContent = hits.length === 1 ? 'פרויקט אחד' : `${hits.length} פרויקטים`;
    box.list.replaceChildren(...(hits.length ? [h('div', { className: 'list' }, ...hits.slice(0, shown).map(card))] : [h('p', { className: 'empty' }, list.length ? 'אין פרויקט שמתאים לחיפוש.' : 'אין כרגע פרויקטים מוצעים באתר.')]),
      hits.length > shown ? h('div', { className: 'actions' }, button('הצגת עוד', () => { shown += STEP; draw(); box.list.querySelectorAll('summary')[shown - STEP]?.focus(); })) : '');
  }
  function filters() {
    const labs = [...new Map(list.filter((p) => p.lab?.id).map((p) => [p.lab.id, labName(p.lab)]))].sort((a, b) => a[1].localeCompare(b[1], 'he', { numeric: true }));
    const search = h('input', { type: 'search', value: typed, autocomplete: 'off', placeholder: 'נושא, מנחה או מספר', oninput: () => { typed = search.value; shown = STEP; draw(); } });
    const which = h('select', { onchange: () => { lab = which.value; shown = STEP; draw(); } }, h('option', { value: '' }, 'כל המעבדות'), ...labs.map(([id, name]) => h('option', { value: id }, name)));
    which.value = lab;
    box.form.replaceChildren(field('חיפוש פרויקט', search), field('לפי מעבדה', which));
    box.for = list;
  }
  const windowed = (title, text, ...actions) => h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('small', {}, text)), h('div', { className: 'actions' }, ...actions));
  function show() {
    if (!box || web) return;
    box.fresh.setAttribute('aria-busy', String(busy));
    box.said.replaceChildren(...(state === 'away' ? [windowed('אתר המעבדות זמין רק מהרשת של הטכניון', 'מתחברים ל-Wi-Fi בקמפוס או ל-VPN של הטכניון, וחוזרים לכאן. המסך ימשיך לבד ברגע שיש חיבור.', out('איך מתחברים ל-VPN', VPN, 'pill primary'))]
      : state === 'signin' ? [windowed('מתחברים פעם אחת לאתר המעבדות', 'ייפתח חלון קטן עם ההתחברות של הטכניון, והוא ייסגר לבד. אחר כך כל הפרויקטים מופיעים כאן.', button('התחברות לאתר המעבדות', signin, 'pill primary'))]
        : state === 'failed' && !busy ? [h('p', { className: 'notice' }, 'לא הצלחתי לקרוא את הפרויקטים מאתר המעבדות. ', button('ניסיון נוסף', load, 'pill'))]
          : busy && !list ? [soft('מביא את הפרויקטים מאתר המעבדות...')] : []));
    box.form.hidden = box.count.hidden = !list;
    if (!list) { box.list.replaceChildren(); box.form.replaceChildren(); box.for = null; return; }
    if (box.for !== list) { filters(); draw(); } // drawing again would fold what the student opened
  }
  const others = () => h('section', { className: 'where' }, h('h3', {}, 'עוד עמודי פרויקטים, לפי פקולטה'), soft('אלה עמודים עם רשימה או הסבר, בלי מערכת לבחירת פרויקט. הם נפתחים בלשונית חדשה.'),
    h('ul', { className: 'asks' }, ...OTHERS.map(([name, about, links]) => h('li', {}, h('div', { className: 'name' }, h('span', {}, name), h('small', {}, about)), h('div', { className: 'ranges' }, ...links.map(([text, url]) => { const a = out(text, url); a.setAttribute('aria-label', `${name}: ${text}`); return a; }))))));
  function screen() {
    const fresh = button('רענון', () => load());
    head('פרויקטים', false, web ? '' : fresh, out('פתיחת אתר המעבדות', LIST));
    box = { fresh, said: h('div', { role: 'status', className: 'said' }), form: h('div', { className: 'form' }), count: h('p', { className: 'soft', role: 'status' }), list: h('div'), for: null };
    const how = h('p', { className: 'soft' }, 'פרויקטים א\', ב\' ומיוחד במעבדות ההתמחות. כדי לקחת פרויקט כותבים למנחה, והמעבדה רושמת אותך. ', h('a', { href: HOW, target: '_blank', rel: 'noopener noreferrer' }, 'איך זה עובד'));
    if (web) box.said.append(windowed('הפרויקטים נמצאים באתר המעבדות', 'האתר נפתח בלשונית חדשה, עם ההתחברות של הטכניון, ורק מהרשת של הטכניון או מה-VPN. במחשב, עם התוסף, הפרויקטים מופיעים כאן.', out('פתיחת אתר המעבדות', LIST, 'pill primary'), out('איך מתחברים ל-VPN', VPN)));
    show();
    return [h('section', { className: 'where' }, h('h3', {}, 'מעבדות הנדסת חשמל ומחשבים'), how, box.said, ...(web ? [] : [box.form, box.count, box.list])), others()];
  }
  return { screen, enter };
};
