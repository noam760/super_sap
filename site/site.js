// The site on the home screen: the last copy of the timetable, the exams and the credits.
// The copy arrives after "#" in the address or by pasting, and stays in this browser only.
(() => {
  const KEY = 'supersap:copy', DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
  const PORTAL = 'portalex.technion.ac.il';
  const main = document.getElementById('main'), tabs = document.getElementById('tabs');
  // Text from the copy only ever goes in as text.
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'hue') el.style.setProperty('--hue', v); else if (k === 'width') el.style.width = v; else if (k in el) el[k] = v; else el.setAttribute(k, v); }
    el.append(...kids.filter((x) => x != null && x !== ''));
    return el;
  };
  const ltr = (t) => h('bdi', { dir: 'ltr' }, t);

  // ---- reading a copy: every field is checked, because an address can be made by anyone ----
  const str = (x) => String(x ?? '').slice(0, 300), n = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0), arr = (x) => (Array.isArray(x) ? x.slice(0, 200) : []);
  const hour = (x) => (/^\d\d:\d\d$/.test(x) ? x : '');
  function unpack(code) {
    try {
      const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
      if (d.v !== 1 || !Array.isArray(d.courses)) return null;
      return { v: 1, at: n(d.at), sem: str(d.sem), begin: n(d.begin), end: n(d.end),
        courses: arr(d.courses).map((c) => ({ name: str(c.name), points: n(c.points), group: str(c.group), sap: !!c.sap, status: str(c.status), hue: n(c.hue) % 360,
          times: arr(c.times).map((t) => ({ day: n(t.day), from: hour(t.from), to: hour(t.to), type: str(t.type), room: str(t.room), staff: str(t.staff) })).filter((t) => DAYS[t.day] && t.from && t.to) })),
        exams: arr(d.exams).map((x) => ({ name: str(x.name), kind: str(x.kind), day: n(x.day), end: n(x.end), from: hour(x.from), to: hour(x.to), room: str(x.room) })),
        credits: arr(d.credits).map((x) => ({ name: str(x.name), done: n(x.done), now: n(x.now), need: n(x.need) })) };
    } catch { return null; }
  }
  let copy = null, message = '', view = 'today', day = null;
  try { copy = JSON.parse(localStorage.getItem(KEY)); } catch { /* no copy */ }
  function take(code) {
    const found = unpack(code);
    if (!found) return false;
    copy = found;
    try { localStorage.setItem(KEY, JSON.stringify(found)); message = 'העותק נשמר במכשיר.'; } catch { message = 'הדפדפן לא מאפשר לשמור, ולכן העותק יוצג רק עכשיו.'; }
    return true;
  }
  function arrived() {
    const [, code] = /^#data=([\w-]+)$/.exec(location.hash) || [];
    if (!code) return;
    if (!take(code)) message = 'העותק שהגיע לא תקין. אפשר לשמור שוב מ-SuperSap.';
    history.replaceState(null, '', location.pathname); // not left in the history
  }

  // ---- the bookmark ----
  const site = new URL('.', location.href).href;
  const bookmark = "javascript:(()=>{if(!/(^|\\.)(technion\\.ac\\.il|cheesefork\\.cf)$/.test(location.hostname)){location.href='https://portalex.technion.ac.il/';return}const s=document.createElement('script');s.src='SITE/supersap.js';s.dataset.v='2';s.onerror=()=>alert('SuperSap לא נטען. בודקים את החיבור לאינטרנט ומנסים שוב.');document.documentElement.append(s);s.remove()})();void 0".replace('SITE/', () => site); // web/bookmark.txt
  // Which way of installing is shown first. An iPad calls itself a Mac, but has a touch screen.
  const apple = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // From an iPhone's home screen an ordinary link opens without the bookmarks; this one opens Chrome.
  const portal = apple && standalone ? `googlechromes://${PORTAL}/` : `https://${PORTAL}/`;
  const openPortal = (name = 'פתיחת SAP') => h('a', { className: 'button primary', href: portal, target: apple && standalone ? '_self' : '_blank', rel: 'noopener' }, name);

  const DEVICES = [['computer', 'מחשב'], ['apple', 'אייפון ואייפד'], ['android', 'אנדרואיד']];
  let device = apple ? 'apple' : /Android/.test(navigator.userAgent) ? 'android' : 'computer';
  const mac = /Macintosh/.test(navigator.userAgent);

  const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const lessons = () => copy.courses.flatMap((c) => c.times.map((t) => ({ ...t, course: c }))).sort((a, b) => a.day - b.day || a.from.localeCompare(b.from));
  const row = (m, note = '') => h('li', { hue: m.course.hue }, h('span', { className: 'side' }, h('b', {}, ltr(m.from)), ltr(m.to)),
    h('span', {}, h('strong', {}, m.course.name), h('small', {}, [m.type, m.room].filter(Boolean).join(', ')), m.staff ? h('small', {}, m.staff) : '', m.course.sap ? '' : h('small', {}, 'בתכנון, לא רשום'), note ? h('span', { className: 'now' }, note) : ''));
  const exam = (x) => {
    const left = Math.round((x.day - new Date().setHours(0, 0, 0, 0)) / 864e5), d = new Date(x.day);
    return h('li', {}, h('span', { className: 'side' }, h('b', {}, String(d.getDate())), d.toLocaleDateString('he-IL', { month: 'short' })),
      h('span', {}, h('strong', {}, x.name), h('small', {}, `${x.kind}, ${d.toLocaleDateString('he-IL', { weekday: 'long' })}`, x.from ? ', ' : '', x.from ? ltr(`${x.from}-${x.to}`) : ''), h('small', {}, x.room || 'החדר לא היה ידוע בזמן השמירה'), h('span', { className: 'now' }, left > 1 ? `בעוד ${left} ימים` : left === 1 ? 'מחר' : 'היום')));
  };
  const exams = () => copy.exams.filter((x) => x.end > Date.now());
  const age = () => { const d = new Date(copy.at); return `עודכן ב-${d.toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })} בשעה ${d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`; };

  // The whole week side by side, on a screen that has room for it. Lessons at the same time share the width.
  function board(all, days) {
    const first = Math.floor(Math.min(...all.map((m) => minutes(m.from))) / 60), last = Math.ceil(Math.max(...all.map((m) => minutes(m.to))) / 60), HOUR = 64;
    const column = (d) => {
      const mine = all.filter((m) => m.day === d), meets = (a, b) => a.from < b.to && b.from < a.to;
      for (const [i, m] of mine.entries()) { const taken = mine.slice(0, i).filter((x) => meets(x, m)).map((x) => x.lane); m.lane = 0; while (taken.includes(m.lane)) m.lane++; }
      return h('ul', { className: 'column', 'aria-label': `יום ${DAYS[d]}` }, ...mine.map((m) => {
        const lanes = 1 + Math.max(...mine.filter((x) => meets(x, m)).map((x) => x.lane));
        const el = h('li', { className: 'lesson', hue: m.course.hue }, h('strong', {}, m.course.name), h('span', {}, ltr(`${m.from}-${m.to}`)), h('span', {}, [m.type, m.room].filter(Boolean).join(', ')), m.course.sap ? '' : h('span', {}, 'בתכנון, לא רשום'));
        Object.assign(el.style, { top: `${(minutes(m.from) - first * 60) / 60 * HOUR}px`, minHeight: `${(minutes(m.to) - minutes(m.from)) / 60 * HOUR - 3}px`, insetInlineStart: `${m.lane / lanes * 100}%`, width: `${100 / lanes}%` });
        return el;
      }));
    };
    const el = h('div', { className: 'board' }, h('span'), ...DAYS.slice(0, days).map((name) => h('b', {}, name)),
      h('div', { className: 'clock' }, ...Array.from({ length: last - first }, (_, i) => h('span', {}, ltr(`${String(first + i).padStart(2, '0')}:00`)))), ...DAYS.slice(0, days).map((_, d) => column(d)));
    el.style.setProperty('--days', days); el.style.setProperty('--hours', last - first);
    return el;
  }

  const VIEWS = {
    today() {
      const now = new Date(), clock = now.getHours() * 60 + now.getMinutes(), all = lessons().filter((m) => m.course.sap);
      let next = null, when = '';
      for (let i = 0; i <= 7 && !next; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        if (d.getTime() + 864e5 <= copy.begin || d.getTime() > copy.end + 864e5) continue;
        next = all.find((m) => m.day === d.getDay() && (i || minutes(m.to) > clock));
        if (next) when = i ? (i === 1 ? 'מחר' : `יום ${DAYS[next.day]}`) : minutes(next.from) <= clock ? 'עכשיו' : 'היום';
      }
      return [h('h1', {}, 'בית'), h('p', { className: 'soft' }, age()),
        h('div', { className: 'columns' }, h('section', {}, h('h2', {}, 'השיעור הבא'), next ? h('ul', { className: 'rows' }, row(next, when)) : h('p', { className: 'soft' }, 'אין שיעורים בשבוע הקרוב.')),
        h('section', {}, h('h2', {}, 'המבחן הבא'), exams()[0] ? h('ul', { className: 'rows' }, exam(exams()[0])) : h('p', { className: 'soft' }, 'אין מבחנים קרובים בעותק הזה.'))),
        h('h2', {}, 'רישום, אורחים ובקשות'), h('p', { className: 'soft' }, 'נכנסים ל-SAP ומפעילים את הסימנייה.'),
        h('div', { className: 'buttons' }, openPortal(), h('button', { onclick: () => { view = 'week'; draw(); } }, 'מערכת השעות'))];
    },
    week() {
      const all = lessons(), today = new Date().getDay(), at = day ?? (today < 5 ? today : 0), busy = new Set(all.map((m) => m.day)), mine = all.filter((m) => m.day === at);
      return [h('h1', {}, 'מערכת'), h('p', { className: 'soft' }, `${copy.sem}. ${age()}`),
        h('div', { className: 'days narrow', role: 'group', 'aria-label': 'בחירת יום' }, ...DAYS.slice(0, busy.has(5) ? 6 : 5).map((name, i) => h('button', { className: busy.has(i) ? 'busy' : '', 'aria-pressed': String(i === at), 'aria-label': `יום ${name}`, onclick: () => { day = i; draw(); } }, 'אבגדהו'[i]))),
        h('div', { className: 'narrow' }, mine.length ? h('ul', { className: 'rows' }, ...mine.map((m) => row(m))) : h('p', { className: 'notice' }, `אין שיעורים ביום ${DAYS[at]}.`)), all.length ? board(all, busy.has(5) ? 6 : 5) : ''];
    },
    exams: () => [h('h1', {}, 'מבחנים'), h('p', { className: 'soft' }, `${age()}. החדרים יכולים להשתנות, ולכן בודקים ב-SAP ביום המבחן.`), exams().length ? h('ul', { className: 'rows' }, ...exams().map(exam)) : h('p', { className: 'notice' }, 'אין מבחנים קרובים בעותק הזה.')],
    credits: () => [h('h1', {}, 'נק"ז'), h('p', { className: 'soft' }, age()), ...(copy.credits.length ? copy.credits.map((c) => {
      const share = (x) => `${Math.min(100, c.need ? x / c.need * 100 : 100)}%`;
      return h('div', { className: 'credit' }, h('div', {}, h('span', {}, c.name), ltr(c.need ? `${c.done}/${c.need}` : String(c.done))), h('span', { className: 'soft' }, c.now ? `ועוד ${c.now} בלימודים` : ''), c.need ? h('div', { className: 'track' }, h('i', { className: 'taking', width: share(c.done + c.now) }), h('i', { width: share(c.done) })) : '');
    }) : [h('p', { className: 'notice' }, 'הנק"ז לא היה בעותק. אפשר לשמור שוב מ-SuperSap.')])],
    sap: () => [h('h1', {}, copy ? 'עדכון ו-SAP' : 'SuperSap'), ...setup()],
  };

  const status = h('p', { role: 'status', className: 'soft' });
  async function paste() {
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch { return byHand(); }
    accept(text);
  }
  function accept(text) {
    const [, code] = /(?:supersap-data:|#data=)([\w-]+)/.exec(text) || [];
    if (code && take(code)) { view = 'today'; return draw(); }
    status.textContent = 'לא נמצא עותק בלוח. ב-SuperSap לוחצים "שמירה למכשיר" ואז "העתקה לאייקון". בטלפון זה נמצא בסוף הסרגל שלמטה, תחת "הגדרות".';
  }
  function byHand() {
    const field = h('textarea', { 'aria-label': 'העותק שהועתק', placeholder: 'מדביקים כאן', oninput: () => accept(field.value) });
    status.replaceChildren('מדביקים כאן את העותק:', field);
    field.focus();
  }
  function setup() {
    const note = h('p', { role: 'status', className: 'soft' });
    const code = h('code', { hidden: true }, bookmark);
    const copyIt = h('button', { className: 'primary', onclick: async () => { try { await navigator.clipboard.writeText(bookmark); note.textContent = 'הקוד הועתק.'; } catch { code.hidden = false; note.textContent = 'מסמנים את כל הקוד ומעתיקים אותו:'; } } }, 'העתקת הקוד של הסימנייה');
    const step = (name, about, ...more) => h('li', {}, h('strong', {}, name), about ? h('small', {}, about) : '', ...more);
    const copying = [h('div', { className: 'buttons' }, copyIt), note, code], enter = h('div', { className: 'buttons' }, openPortal());
    const home = 'האייקון מציג את העותק האחרון של המערכת, המבחנים והנק"ז, גם בלי אינטרנט.';
    // On this page the link itself does nothing: it is there to be dragged.
    const hint = h('p', { role: 'status', className: 'soft' });
    const drag = h('a', { className: 'button primary drag', href: bookmark, draggable: true, onclick: (e) => { e.preventDefault(); hint.textContent = 'את הכפתור הזה גוררים לסרגל הסימניות. לחיצה עליו כאן לא עושה כלום.'; } }, 'SuperSap');
    copyIt.className = device === 'computer' ? '' : 'primary';
    const WAYS = {
      computer: () => [
        step('מציגים את סרגל הסימניות', '', h('small', {}, 'אם הוא לא מופיע מתחת לשורת הכתובת, לוחצים ', ltr(mac ? '⌘ Shift B' : 'Ctrl+Shift+B'), '.')),
        step('גוררים את הכפתור לסרגל הסימניות', '', h('div', { className: 'buttons' }, drag), hint),
        step('מתחברים ל-SAP', '', enter),
        step('לוחצים על SuperSap בסרגל הסימניות', 'לוחצים בכרטיסייה של SAP, בכל פעם אחרי ההתחברות.')],
      apple: () => [
        step('מעתיקים את הקוד', '', ...copying),
        step('יוצרים סימנייה ב-Chrome', 'שומרים דף כלשהו בסימניות, פותחים את הסימנייה לעריכה, כותבים בשם supersap, ובכתובת מוחקים הכול ומדביקים את הקוד.'),
        step('מתחברים ל-SAP', '', enter),
        step('מפעילים את הסימנייה', 'בכרטיסייה של SAP מקלידים supersap בשורת הכתובת, ובוחרים בסימנייה ולא בחיפוש.'),
        step('מוסיפים למסך הבית', `בדף הזה לוחצים על שיתוף, ואז "הוספה למסך הבית". ${home}`)],
      android: () => [
        step('מעתיקים את הקוד', '', ...copying),
        step('יוצרים סימנייה ב-Chrome', 'בתפריט של Chrome לוחצים על הכוכב, פותחים את הסימנייה לעריכה, כותבים בשם supersap, ובכתובת מוחקים הכול ומדביקים את הקוד.'),
        step('מתחברים ל-SAP', '', enter),
        step('מפעילים את הסימנייה', 'בכרטיסייה של SAP מקלידים supersap בשורת הכתובת, ובוחרים בסימנייה עם הכוכב ולא בחיפוש.'),
        step('מוסיפים למסך הבית', `בדף הזה פותחים את תפריט Chrome, ואז "הוספה למסך הבית". ${home}`)],
    };
    const choose = h('div', { className: 'days ways', role: 'group', 'aria-label': 'באיזה מכשיר מתקינים' }, ...DEVICES.map(([id, name]) => h('button', { 'aria-pressed': String(id === device), onclick: () => { device = id; draw(); main.querySelector('.ways [aria-pressed=true]').focus({ preventScroll: true }); } }, name)));
    const steps = h('div', {}, choose, h('ol', { className: 'steps' }, ...WAYS[device]()),
      device === 'computer' ? h('details', {}, h('summary', {}, 'אי אפשר לגרור?'), h('small', {}, 'מעתיקים את הקוד, מוסיפים סימנייה חדשה בשם SuperSap, ומדביקים אותו במקום הכתובת.'), ...copying) : '');
    const update = [h('p', {}, 'כדי לעדכן: נכנסים ל-SAP, מפעילים את הסימנייה, ולוחצים "שמירה למכשיר". בטלפון זה נמצא בסוף הסרגל שלמטה, תחת "הגדרות".'),
      h('div', { className: 'buttons' }, openPortal(), h('button', { onclick: paste }, 'הדבקה')), status];
    const safe = [h('h2', {}, 'פרטיות'), h('p', { className: 'soft' }, 'העותק נשמר במכשיר הזה בלבד, ולא נשלח לשרת. SuperSap לא רואה את הסיסמה שלך. הסימנייה מפעילה קוד מהאתר הזה בתוך SAP, לכן מתקינים אותה רק מכתובת שסומכים עליה.')];
    const pasted = [h('h2', {}, 'כבר מותקן?'), h('p', { className: 'soft' }, 'ב-SuperSap לוחצים "שמירה למכשיר", והמערכת, המבחנים והנק"ז נפתחים כאן גם בלי אינטרנט.'), h('div', { className: 'buttons' }, h('button', { onclick: paste }, 'הדבקת עותק')), status];
    if (!copy) return [h('p', { className: 'about' }, 'SAP של הטכניון, מסודר ונוח: מערכת שעות, רישום, נק"ז, מבחנים, בקשות ואורחים. מתאים למחשב, לטלפון ולטאבלט, ומתקינים פעם אחת בכל מכשיר.'), h('div', { className: 'columns setup' }, h('section', {}, h('h2', {}, 'התקנה'), steps), h('section', {}, ...pasted, ...safe))];
    return [h('div', { className: 'columns setup' }, h('section', {}, h('h2', {}, 'עדכון העותק'), ...update, h('div', { className: 'buttons' }, h('button', { onclick: () => { if (confirm('למחוק את העותק מהמכשיר?')) { localStorage.removeItem(KEY); copy = null; draw(); } } }, 'מחיקת העותק')), ...safe), h('section', {}, h('h2', {}, 'התקנה'), steps))];
  }

  const TABS = [['today', 'בית'], ['exams', 'מבחנים'], ['credits', 'נק"ז'], ['sap', 'SAP']];
  function draw() {
    if (!copy) view = 'sap';
    status.textContent = '';
    main.replaceChildren(...(message ? [h('p', { className: 'notice', role: 'status' }, message)] : []), ...VIEWS[view]());
    message = '';
    tabs.hidden = !copy;
    tabs.replaceChildren(...TABS.map(([id, name]) => h('button', { 'aria-current': id === (view === 'week' ? 'today' : view) ? 'page' : 'false', onclick: () => { view = id; day = null; scrollTo(0, 0); draw(); } }, name)));
  }
  arrived();
  draw();
  addEventListener('hashchange', () => { arrived(); view = 'today'; draw(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && view === 'today') draw(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
