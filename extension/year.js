// The academic calendar of the Technion as a screen. The dates were read from the wall calendar of the senate's
// secretariat (FILE below). When it publishes a new one, DAYS and FILE are replaced together, and so are the lines
// of the names in words.js.
globalThis.CrackPieYear = ({ h, head, tools }) => {
  const { button, soft } = tools;
  const FILE = 'https://senatesecretariat.net.technion.ac.il/files/2026/08/%D7%9C%D7%95%D7%97-%D7%A7%D7%99%D7%A8-2026-27-%D7%AA%D7%A9%D7%A4%D7%96.pdf';
  const FIRST = '2026-10', LAST = '2027-11';
  // from[/to] | kind | day | name | about. Kind: s semesters and exams, h holidays and breaks, c ceremonies and events.
  // Day, as the calendar colours it: x no activity at the Technion, n no classes. With e there are no exams.
  const DAYS = `2026-10-01|h|x|חול המועד סוכות
2026-10-02|h|x|הושענא רבא
2026-10-03|h|x|שמיני עצרת ושמחת תורה
2026-10-04|h|e|אסרו חג
2026-10-05|c||יום הזיכרון לאירועי 7 באוקטובר ולמלחמת חרבות ברזל|הפסקת לימודים 09:30-11:00
2026-10-22|c||יום הזיכרון ליצחק רבין|הפסקת לימודים 12:30-13:30
2026-10-26|s||סיום סמסטר קיץ
2026-10-26|c||יום הכוון וטקס פתיחת השנה
2026-10-27|h|x|יום הבחירות לכנסת
2026-10-28|s||פתיחת שנת הלימודים תשפ"ז
2026-10-30|s||יום בחינות מועד א' סמסטר קיץ
2026-11-03|c||טקס מצטייני נשיא חורף תשפ"ו
2026-11-06|s||יום בחינות מועד א' סמסטר קיץ
2026-11-09|h||חג הסיגד
2026-11-10|c||טקס מתרגלים מצטיינים תשפ"ו
2026-11-20|s||יום בחינות מועד ב' סמסטר קיץ
2026-11-27|s||יום בחינות מועד ב' סמסטר קיץ
2026-12-04|h||ערב נר ראשון של חנוכה
2026-12-05/2026-12-12|h||חנוכה
2026-12-09/2026-12-11|h|ne|חופשת חנוכה
2026-12-20|h|e|צום י' בטבת
2026-12-22|c||טקס קבלת פנים לסגל חדש
2026-12-23|c||יריד תעסוקה
2026-12-24|h||ערב חג המולד|לא יתקיימו מבחנים אחרי 16:30
2026-12-25|h|ne|חג המולד
2026-12-31|h||ערב ראש השנה האזרחית|לא יתקיימו מבחנים אחרי 16:30
2027-01-01|h|e|ראש השנה האזרחית
2027-01-23|h||ט"ו בשבט
2027-01-25|c||טקס מצטייני נשיא אביב תשפ"ו
2027-01-28|s||סיום סמסטר חורף
2027-01-28|c||יום פתוח
2027-01-29|h|n|אין לימודים
2027-01-31|h|n|אין לימודים
2027-02-01|s||תחילת בחינות מועד א' סמסטר חורף
2027-02-07|h||תחילת רמדאן (משוער)
2027-02-24|c||פרידה מחברי סגל פורשים
2027-02-25|s||סיום בחינות מועד א' סמסטר חורף
2027-02-26|h|n|חופשה בין הסמסטרים
2027-02-28/2027-03-02|h|n|חופשה בין הסמסטרים
2027-03-03|s||תחילת בחינות מועד ב' סמסטר חורף
2027-03-04|c||יום פתוח
2027-03-08|h||ערב עיד אלפיטר, סיום רמדאן (משוער)|לא יתקיימו מבחנים אחרי 16:30
2027-03-09|h|ne|עיד אלפיטר
2027-03-17|c||טקס מרצים מצטיינים
2027-03-21|s||סיום בחינות מועד ב' סמסטר חורף
2027-03-22|h|e|תענית אסתר|סיום לימודים בשעה 16:30
2027-03-23|h|x|פורים
2027-03-24|s||תחילת סמסטר אביב
2027-03-24|h||שושן פורים
2027-03-24|c||יום הכוון וטקס פתיחת סמסטר
2027-03-26|s||יום בחינות נוסף למועד ב' סמסטר חורף
2027-04-07|c||מרוץ הטכניון
2027-04-21|h|x|ערב פסח
2027-04-22|h|x|פסח
2027-04-23/2027-04-27|h|x|חול המועד פסח
2027-04-25/2027-04-28|h||חג הנביא שועייב
2027-04-28|h|x|שביעי של פסח
2027-04-29|h|x|אסרו חג
2027-05-02|h|e|חג פסחא
2027-05-03|c||ערב יום השואה
2027-05-04|c|e|יום השואה והגבורה|עצרת והפסקת לימודים 09:45-11:30
2027-05-10|c||ערב יום הזיכרון|טקס 11:00-12:00, לא יתקיימו מבחנים אחרי 16:30, סיום לימודים בשעה 18:30
2027-05-11|h|x|יום הזיכרון לחללי מערכות ישראל
2027-05-12|h|x|יום העצמאות
2027-05-16|h|e|ערב עיד אלאדחא
2027-05-17|h|e|עיד אלאדחא
2027-05-19|c||ערב יום הסטודנט|לא יתקיימו מבחנים אחרי 14:30, סיום לימודים בשעה 18:30
2027-05-20|c|ne|יום הסטודנט
2027-05-21|h|ne|אין לימודים
2027-05-25|h||ל"ג בעומר
2027-05-27|c||יום פתוח
2027-05-31|s||לימודים במתכונת יום ד'
2027-06-02|c|ne|יום יזמות, קריירה וחברה ויריד תעסוקה
2027-06-04|c||יום ירושלים ויום הזיכרון ליהודי אתיופיה
2027-06-04|c||פרה-קורטוריון
2027-06-06|s||לימודים במתכונת יום ה'
2027-06-06/2027-06-09|c||מושב הקורטוריון
2027-06-10|h|x|ערב שבועות
2027-06-11|h|x|שבועות
2027-06-12|h|x|אסרו חג
2027-06-21|c||טקס הענקת תוארי MD
2027-06-22|c||טקס מתרגלים מצטיינים
2027-06-29|c||טקס מצטייני נשיא חורף תשפ"ז
2027-07-08|s||סיום סמסטר אביב
2027-07-09|h|n|אין לימודים
2027-07-11|h|n|אין לימודים
2027-07-12|s||תחילת בחינות מועד א' סמסטר אביב
2027-07-22|h|e|צום י"ז בתמוז
2027-08-04|s||סיום בחינות מועד א' סמסטר אביב
2027-08-05/2027-08-06|h|n|חופשה בין הסמסטרים
2027-08-08/2027-08-09|h|n|חופשה בין הסמסטרים
2027-08-10|s||תחילת בחינות מועד ב' סמסטר אביב
2027-08-11|h||ערב ט' באב|לא יתקיימו מבחנים אחרי 16:30
2027-08-12|h|ne|צום ט' באב
2027-08-27|s||סיום בחינות מועד ב' סמסטר אביב
2027-08-29|s||תחילת סמסטר קיץ
2027-09-06|c||טקס הענקת תוארי דוקטור
2027-09-14|c||טקס הענקת תעודות לבוגרים
2027-09-20|c||טקס הענקת תוארי מגיסטר
2027-10-01|h|x|ערב ראש השנה
2027-10-02/2027-10-03|h|x|ראש השנה
2027-10-04|h|e|צום גדליה
2027-10-10|h|x|ערב יום כיפור
2027-10-11|h|x|יום כיפור
2027-10-12|s|e|לא יתקיימו מבחנים
2027-10-15|h|x|ערב סוכות
2027-10-16|h|x|סוכות
2027-10-17/2027-10-21|h|x|חול המועד סוכות
2027-10-22|h|x|הושענא רבא
2027-10-23|h|x|שמיני עצרת ושמחת תורה
2027-10-24|h|e|אסרו חג
2027-10-25|s||סיום סמסטר קיץ
2027-10-25|c||יום הזיכרון לאירועי 7 באוקטובר ולמלחמת חרבות ברזל
2027-10-26|s||פתיחת שנת הלימודים תשפ"ח
2027-10-29|s||יום בחינות מועד א' סמסטר קיץ
2027-11-05|s||יום בחינות מועד א' סמסטר קיץ
2027-11-11|c||יום הזיכרון ליצחק רבין|הפסקת לימודים 12:30-13:30
2027-11-19|s||יום בחינות מועד ב' סמסטר קיץ
2027-11-26|s||יום בחינות מועד ב' סמסטר קיץ`.split('\n').map((line) => {
    const [days, kind, day, name, about = ''] = line.split('|'), [from, to = from] = days.split('/');
    return { from, to, kind, off: day.includes('x'), free: day.includes('n'), exams: !day.includes('e'), name, about };
  });
  // The drawing beside the greeting on each of these days (seasons.js). When two fall on one day the first here wins:
  // remembrance, fasts, holidays, the semesters, the campus. A number is for how many days from the first.
  const FASTING = [[/^צום י' בטבת/, 'tevet'], [/^תענית אסתר/, 'esther'], [/^צום י"ז בתמוז/, 'tammuz'], [/^צום ט' באב/, 'av']];
  const DRAWINGS = [[/^יום הזיכרון לאירועי 7 באוקטובר/, 'october'], [/^יום הזיכרון ליצחק רבין/, 'rabin'], [/יום השואה/, 'shoah'], [/^(ערב יום הזיכרון|יום הזיכרון לחללי)/, 'fallen'],
    [/^חג הנביא שועייב/, 'shuaib', 1], [/^(ערב )?ראש השנה$/, 'rosh'], [/יום כיפור$/, 'kippur'], [/סוכות$|^הושענא/, 'sukkot'], [/שמחת תורה/, 'torah'], [/הסיגד/, 'sigd'], [/^(ערב נר ראשון של )?חנוכה$/, 'hanukkah'],
    [/^ט"ו בשבט/, 'tubishvat'], [/פורים$/, 'purim'], [/פסח$/, 'pesach'], [/^ל"ג בעומר/, 'lag'], [/שבועות$/, 'shavuot'], [/^יום העצמאות/, 'independence'], [/^יום ירושלים/, 'jerusalem'],
    [/חג המולד$/, 'christmas'], [/ראש השנה האזרחית$/, 'newyear'], [/^תחילת רמדאן/, 'ramadan'], [/עיד אלפיטר/, 'fitr'], [/פסחא$/, 'easter'], [/עיד אלאדחא$/, 'adha'],
    [/^(פתיחת שנת הלימודים|תחילת סמסטר)/, 'start'], [/^סיום סמסטר/, 'end'], [/^תחילת בחינות/, 'exams', 7], [/^חופשה בין הסמסטרים/, 'rest'], [/^מרוץ הטכניון/, 'race'], [/^יום הסטודנט/, 'student']];
  // When the fasts end in Haifa, from hebcal.com, and when the one that begins in the evening before begins.
  const FASTS = { '2026-12-20': ['16:52'], '2027-03-22': ['18:08'], '2027-07-22': ['20:01'], '2027-08-12': ['19:57', '19:30'] };
  const VIEWS = [['', 'לפי חודש'], ['s', 'סמסטרים ובחינות'], ['h', 'חגים וחופשות'], ['c', 'טקסים ואירועים']];
  const WEEK = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

  const utc = (day) => new Date(`${day}T12:00:00Z`), iso = (d) => d.toISOString().slice(0, 10), add = (day, n) => iso(new Date(utc(day).getTime() + n * 864e5));
  const today = () => CrackPieCalendar.local(new Date());
  const show = (day, form) => utc(day).toLocaleDateString(CrackPieWords.locale(), { timeZone: 'UTC', ...form });
  const apart = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
  const on = (day) => DAYS.filter((e) => e.from <= day && day <= e.to);
  const step = (at, n) => { const [y, m] = at.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1, 12)).toISOString().slice(0, 7); };
  const within = (at) => (at < FIRST ? FIRST : at > LAST ? LAST : at);
  // The day in the Hebrew calendar, in letters. 15 and 16 are written as 9 and 6, 9 and 7.
  function hebrew(day) {
    const n = Number(new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', timeZone: 'UTC' }).format(utc(day)).replace(/\D/g, ''));
    return n === 15 || n === 16 ? `ט"${'וז'[n - 15]}` : [' יכל'[Math.floor(n / 10)], ' אבגדהוזחט'[n % 10]].join('').replace(/ /g, '').replace(/^(.)(.)$/, '$1"$2').replace(/^(.)$/, "$1'");
  }
  // Whether lessons are held on a day. After the last day of this calendar nothing is known, and then they are.
  const PERIODS = DAYS.filter((e) => e.kind === 's' && /^(סיום סמסטר|תחילת סמסטר|פתיחת שנת הלימודים)/.test(e.name));
  function lessons(day) {
    const last = PERIODS.findLast((e) => (e.name.startsWith('סיום') ? e.from < day : e.from <= day));
    return !on(day).some((e) => e.off || e.free) && !(last?.name.startsWith('סיום') && day <= DAYS.at(-1).to);
  }
  // What a day is for the classrooms: whether the Technion is closed, whether there are lessons, and the day of the week
  // whose lessons are held on it. On a few days those of another day are.
  function kindOf(day) {
    const as = on(day).map((e) => /^לימודים במתכונת יום ([א-ו])'/.exec(e.name)?.[1]).find(Boolean), weekday = utc(day).getUTCDay();
    return { closed: weekday === 6 || on(day).some((e) => e.off), lessons: lessons(day), weekday: as ? WEEK.indexOf(as) : weekday };
  }
  // The lessons of a semester, { start, end }, or null when this calendar does not cover it. SAP knows only when its exams end.
  function term(sem) {
    const name = { 200: 'חורף', 201: 'אביב', 202: 'קיץ' }[sem.session], from = iso(sem.begin), to = iso(sem.end);
    const at = PERIODS.findIndex((e) => e.name === `סיום סמסטר ${name}` && from <= e.from && e.from <= to), first = PERIODS[at - 1];
    return first && !first.name.startsWith('סיום') ? { start: first.from, end: PERIODS[at].from } : null;
  }
  let month = '', only = '';

  // { kind, name, fast } of this moment, or nothing on an ordinary day. name: the reason, as in the calendar.
  // fast: when it ends, and whether that is tomorrow.
  function drawing(now = new Date()) {
    const day = CrackPieCalendar.local(now), time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    for (const eve of [false, true]) {
      const at = eve ? add(day, 1) : day, [end, begin] = FASTS[at] || [];
      if (!end || (eve ? !begin || time < begin : time >= end)) continue;
      for (const [like, kind] of FASTING) { const e = on(at).find((x) => like.test(x.name)); if (e) return { kind, name: e.name, fast: { end, eve } }; }
    }
    for (const [like, kind, days] of DRAWINGS) {
      const e = DAYS.find((x) => like.test(x.name) && x.from <= day && day <= (days ? add(x.from, days - 1) : x.to));
      if (!e) continue;
      if (kind !== 'hanukkah') return { kind, name: e.name };
      const nights = apart(DAYS.find((x) => x.name.startsWith('ערב נר ראשון')).from, day) + (now.getHours() >= 16 ? 1 : 0); // a candle more from the evening
      return { kind: `hanukkah${Math.min(8, Math.max(1, nights))}`, name: e.name };
    }
    return null;
  }

  // What the day means for a student, in words: a colour alone does not say it.
  const marks = (e) => [e.off ? 'אין פעילות בטכניון' : e.free ? 'אין לימודים' : '', !e.exams && !e.off ? 'אין מבחנים' : ''].filter((x) => x && x !== e.name);
  function row(e) {
    const same = e.from.slice(0, 7) === e.to.slice(0, 7), one = e.from === e.to;
    const days = one ? show(e.from, { day: 'numeric', month: 'long' }) : same ? `${Number(e.from.slice(8))}-${show(e.to, { day: 'numeric', month: 'long' })}` : `${show(e.from, { day: 'numeric', month: 'numeric' })}-${show(e.to, { day: 'numeric', month: 'numeric' })}`;
    return h('li', { className: `${e.to < today() ? 'cal-past ' : ''}kind-${e.kind}` }, h('span', { className: 'cal-on' }, h('b', {}, days), h('small', {}, one ? show(e.from, { weekday: 'long' }) : `${show(e.from, { weekday: 'short' })} - ${show(e.to, { weekday: 'short' })}`)),
      h('span', { className: 'name' }, e.name, e.about ? h('small', {}, e.about) : ''),
      h('span', { className: 'cal-marks' }, ...marks(e).map((x) => h('span', { className: e.off || e.free ? 'cal-mark idle' : 'cal-mark' }, x))));
  }
  const list = (events) => h('ul', { className: 'asks cal-dates' }, ...events.map(row));

  function grid(at) {
    const start = `${at}-01`, lead = utc(start).getUTCDay(), now = today();
    const cells = Array.from({ length: 42 }, (_, i) => add(start, i - lead)), last = cells.findLastIndex((d) => d.startsWith(at));
    // The list under it says the same in full, so a screen reader does not go through it twice.
    return h('div', { className: 'cal', ariaHidden: 'true' }, ...WEEK.map((d) => h('b', { className: 'cal-week' }, d)),
      ...cells.slice(0, Math.ceil((last + 1) / 7) * 7).map((day) => {
        if (!day.startsWith(at)) return h('div', { className: 'cal-day out' });
        const all = on(day), off = all.some((e) => e.off) || utc(day).getUTCDay() === 6, free = all.some((e) => e.free);
        return h('div', { className: `cal-day${off ? ' shut' : free ? ' idle' : ''}${day === now ? ' now' : ''}` }, h('span', { className: 'cal-number' }, h('b', {}, String(Number(day.slice(8)))),
          h('small', {}, hebrew(day))),
          ...all.slice(0, 3).map((e) => h('span', { className: `cal-event kind-${e.kind}` }, e.name)));
      }));
  }

  function year() {
    head('לוח השנה', false, h('a', { className: 'pill soft-fill', href: FILE, target: '_blank', rel: 'noopener noreferrer' }, 'הלוח המקורי'));
    const now = today(), body = h('div');
    month ||= within(now.slice(0, 7));
    const next = DAYS.filter((e) => e.from > now && (e.kind === 's' || e.off || e.free)).filter((e, i, all) => all.findIndex((x) => x.name === e.name) === i).slice(0, 3), here = on(now);
    const far = (day) => { const n = apart(now, day); return n === 1 ? 'מחר' : `בעוד ${n} ימים`; };
    const card = h('div', { className: 'window cal-soon' }, h('div', {}, h('small', {}, 'היום'), h('b', {}, show(now, { weekday: 'long', day: 'numeric', month: 'long' })), ...here.map((e) => h('small', {}, e.name))),
      ...next.map((e) => h('div', {}, h('small', {}, far(e.from)), h('b', {}, e.name), h('small', {}, show(e.from, { weekday: 'long', day: 'numeric', month: 'long' })))));
    const chips = h('div', { className: 'chips sift', role: 'group', 'aria-label': 'מה להציג' }, ...VIEWS.map(([key, name]) => h('button', { className: 'chip', 'aria-pressed': String(key === only), onclick: (e) => {
      only = key; for (const b of chips.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); draw(); } }, h('b', {}, name))));
    function draw() {
      if (only) {
        const all = DAYS.filter((e) => e.kind === only), past = all.filter((e) => e.to < now), rest = all.filter((e) => e.to >= now);
        body.replaceChildren(rest.length ? list(rest) : soft('הלוח הזה הסתיים.'), past.length ? h('details', { className: 'more' }, h('summary', {}, 'מה שכבר עבר'), list(past)) : '');
        return;
      }
      const events = DAYS.filter((e) => e.from.slice(0, 7) <= month && month <= e.to.slice(0, 7)), move = (n) => { month = within(step(month, n)); draw(); body.querySelector(n < 0 ? '[data-back]' : '[data-next]').focus({ preventScroll: true }); };
      body.replaceChildren(h('div', { className: 'cal-turn' }, button('החודש הקודם', () => move(-1), 'pill soft-fill', { 'data-back': '', 'aria-disabled': String(month === FIRST) }),
        h('h3', { ariaLive: 'polite' }, show(`${month}-01`, { month: 'long', year: 'numeric' })), button('החודש הבא', () => move(1), 'pill soft-fill', { 'data-next': '', 'aria-disabled': String(month === LAST) })),
      grid(month),
      h('p', { className: 'cal-legend' }, h('span', { className: 'idle' }, 'אין לימודים'), h('span', { className: 'shut' }, 'אין פעילות בטכניון')),
      events.length ? list(events) : soft('אין אירועים בחודש הזה.'));
    }
    draw();
    return [card, chips, body, soft('לפי לוח השנה האקדמית תשפ"ז של מזכירות הסנט. אם פורסם שינוי, הלוח המקורי קובע.')];
  }
  return { year, drawing, lessons, kindOf, term };
};
