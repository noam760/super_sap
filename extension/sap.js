// Reads from the SAP services behind the student's own screens, called from the
// portal's origin with the session the student is already signed in to.
// Everything here may be repeated and cached. Calls that change something in SAP
// belong in actions.js, including those that SAP exposes as a plain GET.
// Exposes globalThis.CrackPieApi.
(() => {
  const ODATA = '/sap/opu/odata/';
  const CATALOG = 'sap/Z_CM_EV_CDIR_DATA_SRV/';
  const BOOKING = 'sap/z_cm_mb_module_booking_srv/';
  const USER = 'nvias/cdir_user_srv/';
  const REQUESTS = 'sap/PIQ_REQUEST_SRV/';
  const LAUNCHPAD = '/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sap-client=700&sap-language=HE';
  const HEADERS = { 'Accept-Language': 'he', 'X-Requested-With': 'X', DataServiceVersion: '2.0', MaxDataServiceVersion: '2.0' };
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
  const LIVE = 60e3; // registrations and free places change: keep them for a minute only
  const cache = new Map();

  const query = (params) => Object.entries({ 'sap-client': '700', 'sap-language': 'HE', ...params })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

  // A read that SAP never answers ends as a failure, and can be tried again. The longest lists take it many seconds.
  const PATIENCE = 90e3;
  async function plain(base, path, language = 'he') {
    const r = await fetch(ODATA + base + path, { headers: { ...HEADERS, 'Accept-Language': language, Accept: 'application/json' }, signal: AbortSignal.timeout(PATIENCE) });
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    return r.json();
  }

  // SAP's own pages send their reads inside a $batch request.
  async function batch(base, path, language = 'he') {
    const id = 'batch_crackpie';
    const body = [`--${id}`, 'Content-Type: application/http', 'Content-Transfer-Encoding: binary', '',
      `GET ${path} HTTP/1.1`, 'Accept: application/json', `Accept-Language: ${language}`, 'DataServiceVersion: 2.0',
      'MaxDataServiceVersion: 2.0', '', '', `--${id}--`, ''].join('\r\n');
    const r = await fetch(`${ODATA}${base}$batch?sap-client=700`, {
      method: 'POST', body, headers: { ...HEADERS, 'Accept-Language': language, Accept: 'multipart/mixed', 'Content-Type': `multipart/mixed;boundary=${id}` }, signal: AbortSignal.timeout(PATIENCE),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const text = await r.text();
    return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  }

  // Right after sign-in the portal may not have a session with the SAP back end yet.
  // Loading the launchpad out of sight, as the portal's Campus tab does, creates it.
  // Once is usually enough. When it came too early, before the sign-in was complete, it is done again later.
  let waking, woke = 0;
  const wake = () => (waking && Date.now() - woke < 25e3 ? waking : ((woke = Date.now()), waking = new Promise((done) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;border:0';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.src = LAUNCHPAD;
    const finish = () => { frame.remove(); done(); };
    frame.addEventListener('load', () => setTimeout(finish, 2500));
    setTimeout(finish, 15e3);
    document.documentElement.append(frame);
  })));

  // ---- the same in English, for the other languages (tongue.js) ----
  // Read after the Hebrew, a few at a time, so nothing waits for it. What fails is asked for with the next reading.
  const tongue = globalThis.CrackPieTongue, waits = [], onway = new Set();
  let runs = 0;
  function twin(path, base, he) {
    const key = base + path;
    if (!tongue?.want() || onway.has(key) || !path.includes('sap-language=HE') || /^EObjectSet\?/.test(path) || !tongue.unknown(he).length) return; // the lessons of all the rooms are only hours
    onway.add(key); waits.push({ path, base, he, key });
    run();
  }
  async function run() {
    if (runs >= 3) return;
    runs++;
    for (let x = waits.shift(); x; x = waits.shift()) {
      try {
        const path = x.path.replace('sap-language=HE', 'sap-language=EN'), { d } = await plain(x.base, path, 'en').catch(() => batch(x.base, path, 'en'));
        const en = d?.results || d;
        if (/^GObjectSet\?/.test(path)) for (const r of en) tongue.learn(BUILDINGS[(r.Short || '').split('-')[0]], r.Building, { lasts: true });
        tongue.both(x.he, en, { lasts: x.base === CATALOG || /^TreeOnUserDemandSet/.test(path) });
      } catch { /* stays in Hebrew */ }
      onway.delete(x.key);
    }
    runs--;
    if (!runs) studentName().catch(() => {}); // SAP remembers the last language it was asked in: back to Hebrew
  }
  // Another language was chosen: also what was already read.
  const english = () => { for (const x of cache.values()) x.load.then((he) => twin(x.path, x.base, he), () => {}); };

  function get(path, base = CATALOG, ttl = Infinity) {
    const key = base + path;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < ttl) return hit.load;
    const load = plain(base, path).catch(() => batch(base, path))
      .catch(() => wake().then(() => plain(base, path)))
      .then((j) => {
        if (!Array.isArray(j?.d?.results)) throw new Error('unexpected answer');
        twin(path, base, j.d.results);
        return j.d.results;
      });
    cache.set(key, { at: Date.now(), load, path, base });
    load.catch(() => { if (cache.get(key)?.load === load) cache.delete(key); }); // let the user retry
    return load;
  }

  // A single entity, always fresh. 403 and 404 are answers about the entity, not a missing session.
  const one = async (path, base) => (await plain(base, path).catch((e) => { if (e.status === 403 || e.status === 404) throw e; }).then((j) => j || wake().then(() => plain(base, path)))).d;
  // The catalogue is kept, except for the sets in it that are named here.
  const forget = (...sets) => { for (const key of cache.keys()) if (!key.startsWith(CATALOG) || sets.some((s) => key.startsWith(`${CATALOG}${s}?`) || key.startsWith(`${CATALOG}${s}(`))) cache.delete(key); };

  const date = (s) => new Date(Number(/\d+/.exec(s || '')?.[0] || 0));
  // SAP writes a moment as "20270321235959" in some answers and as /Date(..)/ in others. null when there is none.
  function moment(s) {
    const [, y, m, d, hh, mm] = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)\d\d(?:\.|$)/.exec(s || '') || [];
    if (y) return Number(y) ? new Date(y, m - 1, d, hh, mm) : null;
    const t = Number(/^\/Date\((\d+)/.exec(s || '')?.[1]), u = new Date(t);
    return t ? new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()) : null;
  }
  const points = (s) => Number.parseFloat(s) || 0;
  const list = (x) => x?.results || [];
  // SAP gives the same two courses for reserve duty, without saying so.
  const title = (s) => (s || '').replace(/\s+/g, ' ').trim().replace(/^פעילות חברתית [12]$/, '$& (או מילואים)');

  function semesterName(year, session) {
    const y = Number(year);
    return { 200: `חורף ${y}-${String(y + 1).slice(2)}`, 201: `אביב ${y + 1}`, 202: `קיץ ${y + 1}` }[session];
  }

  // Every semester SAP has published, oldest first.
  async function semesters() {
    const rows = await get(`SemesterSet?${query({ $select: 'PiqYear,PiqSession,Begda,Endda' })}`);
    const all = rows.map((r) => ({ year: String(Number(r.PiqYear)), session: String(Number(r.PiqSession)), begin: date(r.Begda), end: date(r.Endda) }))
      .filter((s) => semesterName(s.year, s.session))
      .map((s) => ({ ...s, id: `${s.year}-${s.session}`, name: semesterName(s.year, s.session) }))
      .sort((a, b) => a.id.localeCompare(b.id));
    if (!all.length) throw new Error('no semesters');
    // A semester goes on until its last exam, a few days into the next one. The current one is the last that has begun.
    const now = Date.now(), open = all.filter((s) => s.end.getTime() + 864e5 > now), begun = open.filter((s) => s.begin.getTime() <= now);
    const current = begun.reduce((a, b) => (b.begin > a.begin ? b : a), begun[0]) || open[0] || all.at(-1);
    return { list: all, current: current.id };
  }

  async function courses(sem) {
    const rows = await get(`SmObjectSet?${query({
      $skip: 0, $top: 10000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,Name,Points,OrgText',
    })}`);
    return rows.map((r) => ({
      id: r.Otjid.replace(/^SM/, ''), name: title(r.Name), points: points(r.Points), faculty: r.OrgText || '',
    }));
  }

  const person = tongue?.person || ((p) => [(p.Title || '').trim() === '-' ? '' : p.Title, p.FirstName, p.LastName].map((s) => (s || '').trim()).filter(Boolean).join(' '));
  const people = (x) => list(x).map(person).filter(Boolean);

  // "יום ראשון 14:30-16:30, יום שלישי 10:30-11:30" -> meetings. After them may come those that are held at another time.
  const bareText = (summary) => (summary || '').replace(/[\u0591-\u05C7]/g, '');
  const except = (summary) => /יוצא מן הכלל:([^]*)/.exec(bareText(summary))?.[1].trim() || '';
  function times(summary) {
    const text = bareText(summary).replace(/יוצא מן הכלל:[^]*/, '');
    return [...text.matchAll(/יום (\S+?) (\d\d:\d\d)\s*-\s*(\d\d:\d\d)/g)].map(([, d, from, to]) => ({
      day: DAYS.findIndex((name) => name === d || (d.length > 2 && name.startsWith(d))), from, to,
    })).filter((t) => t.day >= 0 && t.from < t.to);
  }

  async function groups(sem, id) {
    const rows = await get(`SmObjectSet(Otjid='SM${id}',Peryr='${sem.year}',Perid='${sem.session}',ZzCgOtjid='',ZzPoVersion='',ZzScOtjid='')/SeObjectSet?${query({
      $select: ['Otjid', 'ZzSeSeqnr', 'Name', ...['Otjid', 'CategoryText', 'Name', 'RoomText', 'ScheduleSummary',
        'Persons/Title', 'Persons/FirstName', 'Persons/LastName'].map((f) => `EObjectSet/${f}`)].join(),
      $expand: 'EObjectSet,EObjectSet/Persons',
    })}`, CATALOG, 10 * LIVE); // groups appear and change when a registration opens
    return rows.map((g) => ({
      group: String(Number(g.ZzSeSeqnr)), key: (g.Otjid || '').replace(/^SE/, ''),
      events: list(g.EObjectSet).map((e) => ({
        type: e.CategoryText || e.Name || '', room: e.RoomText || '', staff: people(e.Persons),
        times: times(e.ScheduleSummary), text: e.ScheduleSummary || '',
      })),
    })).sort((a, b) => a.group - b.group);
  }

  const examRows = async (sem, id) => list((await get(`SmObjectSet?${query({
      $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}' and Otjid eq 'SM${id}'`, $select: 'Otjid,Exams', $expand: 'Exams',
  })}`, CATALOG, 10 * LIVE))[0]?.Exams);
  const clock = (t) => { const [, h, m] = /PT(\d+)H(\d+)M/.exec(t || '') || []; return h ? `${h}:${m}` : ''; };
  const hours = (r) => { const from = clock(r.ExamBegTime), to = clock(r.ExamEndTime); return from && from !== to ? { from, to } : null; };
  // The exams of a course one by one, to compare with those of another. Hours only when SAP published them.
  async function examTimes(sem, id) {
    const rows = (await examRows(sem, id)).filter((r) => !r.ZzExamOfferParentGuid && Number(r.ExamDate?.match(/\d+/)?.[0]) && /^(FI|FB|M)/.test(r.CategoryCode));
    return rows.map((r) => ({ name: { FI: 'מועד א', FB: 'מועד ב' }[r.CategoryCode] || r.Category || 'בוחן', day: date(r.ExamDate).toISOString().slice(0, 10), time: hours(r) }))
      .filter((x, i, all) => all.findIndex((y) => y.name === x.name && y.day === x.day && y.time?.from === x.time?.from) === i);
  }
  async function exams(sem, id) {
    const rows = await examRows(sem, id);
    const day = (code) => [...new Set(rows.filter((e) => e.CategoryCode === code && e.ExamDate)
      .map((e) => date(e.ExamDate).toLocaleDateString('he-IL', { timeZone: 'UTC' })))].join(', ');
    const mid = new Map(rows.filter((e) => /^M/.test(e.CategoryCode)).map((e) => [e.CategoryCode, e.Category]));
    const own = rows.filter((e) => !e.ZzExamOfferParentGuid).map((e) => ({ name: { FI: 'מועד א', FB: 'מועד ב' }[e.CategoryCode] || e.Category, ...signup(e) })).filter((e) => e.to);
    return { a: day('FI'), b: day('FB'), mid: [...mid].sort().map(([code, name]) => ({ name, day: day(code) })), signup: own.filter((x, i) => own.findIndex((y) => y.name === x.name) === i) };
  }
  // The days in which SAP lets students sign up for an exam. null when it does not ask for that.
  function signup(r) {
    const from = r.ZzOnlineRegPossible && moment(r.RegisDateStart), to = r.ZzOnlineRegPossible && moment(r.RegisDateEnd);
    if (!from || !to) return null;
    to.setHours(23, 59);
    return { from, to };
  }

  // ---- what the catalogue tells about a course, besides its hours ----
  // SAP fills the name of the language only when its code is asked for too. A course without one is in Hebrew.
  const HEBREW = 'עברית';
  async function details(sem, id) {
    const [r] = await get(`SmObjectSet?${query({
      $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}' and Otjid eq 'SM${id}'`,
      $select: 'Otjid,StudyContentDescription,ZzSemesterNote,ModuleChoicesDescription,ZzSmLanguage,ZzSmLanguageText,SmPrereq,Responsible', $expand: 'SmPrereq,Responsible',
    })}`, CATALOG, 10 * LIVE);
    if (!r) throw new Error('no course');
    const text = (s) => (s || '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    return { syllabus: text(r.StudyContentDescription), semesterNote: text(r.ZzSemesterNote), note: text(r.ModuleChoicesDescription), language: text(r.ZzSmLanguageText) || HEBREW,
      staff: [...new Set(people(r.Responsible))], needs: prerequisites(list(r.SmPrereq)) };
  }

  // The language of every course of the semester, as a function of its number.
  async function languages(sem) {
    const rows = await get(`SmObjectSet?${query({ $skip: 0, $top: 10000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,ZzSmLanguage,ZzSmLanguageText' })}`);
    const all = new Map(rows.map((r) => [r.Otjid.replace(/^SM/, ''), title(r.ZzSmLanguageText)]));
    return (id) => all.get(id) || HEBREW;
  }

  // SAP writes the prerequisites as rows: a bracket, a course and an operator, each of which may be missing.
  // Returns the ways to meet them, each a list of courses. [] when nothing is required, null when it is not understood.
  function prerequisites(rows) {
    const tokens = [...rows].sort((a, b) => String(a.LineNumber).localeCompare(String(b.LineNumber))).flatMap((r) => {
      const brackets = [...(r.Bracket || '').trim()], op = (r.Operator || '').trim().toUpperCase();
      return [...brackets.filter((b) => b === '('), Number(r.ModuleId) ? { id: r.ModuleId, name: title(r.ModuleName) } : '', ...brackets.filter((b) => b === ')'), op].filter(Boolean);
    });
    if (!tokens.length) return [];
    let at = 0;
    const cross = (a, b) => { const all = a.flatMap((x) => b.map((y) => [...x, ...y.filter((c) => !x.some((d) => d.id === c.id))])); if (all.length > 200) throw new Error('too many'); return all; };
    const any = () => { let ways = all(); while (tokens[at] === 'OR') { at++; ways = [...ways, ...all()]; } return ways; };
    const all = () => { let ways = part(); while (tokens[at] === 'AND') { at++; ways = cross(ways, part()); } return ways; };
    const part = () => {
      const t = tokens[at++];
      if (t?.id) return [[t]];
      if (t !== '(') throw new Error('unexpected');
      const ways = any();
      if (tokens[at++] !== ')') throw new Error('unexpected');
      return ways;
    };
    try { const ways = any(); return at === tokens.length ? ways : null; } catch { return null; }
  }

  // Every course the student took or takes, in any programme, with the grade and how it ended.
  async function results() {
    const rows = await get(`CourseResultSet?${query({})}`, USER, LIVE);
    return rows.filter((r) => Number(r.CourseID)).map((r) => {
      const year = String(Number(r.AcadYearID) || ''), session = String(Number(r.SessionID) || ''), mark = (r.Results || '').trim();
      return { id: r.CourseID, name: title(r.CourseName), points: points(r.AttemptedCredits) || points(r.Credits), earned: points(r.Credits), code: r.StatusCode, status: bare(r.Status),
        mark: { P: 'עבר', F: 'נכשל' }[mark] || mark, kind: r.ProgramType || '', sem: `${year}-${session}`, semester: semesterName(year, session) || '' };
    });
  }

  // The prerequisites the student still misses, as the shortest ways to complete them. A course that is studied
  // now counts only for later semesters. [] when nothing is missing, or when SAP already accepted the course.
  // null when SAP's rows were not understood.
  async function missing(sem, id) {
    const [{ needs }, taken] = await Promise.all([details(sem, id), results()]);
    if (taken.some((c) => c.id === id && /^0[12]$/.test(c.code))) return [];
    if (!needs?.length) return needs;
    const have = new Set(taken.filter((c) => c.code === '02' || (c.code === '01' && c.sem < sem.id)).map((c) => c.id));
    const left = needs.map((way) => way.filter((c) => !have.has(c.id)));
    if (left.some((way) => !way.length)) return [];
    const inside = (a, b) => a.every((c) => b.some((d) => d.id === c.id));
    return left.filter((way, i) => !left.some((other, j) => i !== j && inside(other, way) && (other.length < way.length || j < i))).sort((a, b) => a.length - b.length);
  }

  // What students call the buildings. SAP's names are long, and some are cut in the middle.
  const BUILDINGS = {
    '001': 'בורוביץ', '003': 'הנדסת חומרים', '004': 'פישבך', '006': 'הנדסת מזון וביוטכנולוגיה', '007': 'הנדסה חקלאית', '008': 'הנדסה אווירונאוטית', '009': 'קופר',
    '010': "צ'רצ'יל", '014': 'אולמן', '015': 'שרמן (מרכז לחינוך)', '018': 'ליידי דייוס (אווירונאוטיקה)', '019': 'בלומפילד', '020': 'רבין', '021': 'שרמן', '022': 'אמדו', '023': 'מאייר',
    '024': 'אמדו', '027': 'רפפורט', '030': 'ליידי דייוס (מכונות)', '031': 'מידן', '032': 'טאוב (הומניסטים)', '033': 'הנדסה ביו-רפואית', '034': 'ביולוגיה', '036': 'סגו', '037': 'נאמן',
    '067': 'ננו-אלקטרוניקה', '069': 'טאוב', '070': 'קנדה', '073': 'אמרסון', '087': 'דן קאהן', '090': 'הנדסת קרקע', 101: 'קרסו', 102: 'אולמן (מרכז נגישות)',
  };
  // Every room with the name of its building: '014-0704' -> 'אולמן', room 704.
  async function rooms(sem) {
    const rows = await get(`GObjectSet?${query({ $top: 5000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,Short,Building' })}`);
    return new Map(rows.filter((r) => r.Building?.trim() && /^\d+-./.test(r.Short)).map((r) => [r.Short, {
      building: BUILDINGS[r.Short.split('-')[0]] || r.Building.replace(/\s+/g, ' ').trim().replace(/^בניי?ן (עש )?/, ''), room: r.Short.replace(/^\d+-0*(?=.)/, ''),
    }]));
  }

  // The rooms where lessons are held, and the lessons of the whole semester in them: { rooms, lessons, whole }.
  // A lesson in more than one room does not say which is when, so it takes all of its rooms. whole: whether every room is known.
  const day = (s) => (Number(/\d+/.exec(s || '')?.[0]) ? date(s).toISOString().slice(0, 10) : '');
  async function classrooms(sem) {
    const filter = `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`;
    const [all, events, names] = await Promise.all([get(`GObjectSet?${query({ $top: 5000, $filter: filter, $select: 'Otjid,Short,Building,Capacity,RId,RName' })}`),
      get(`EObjectSet?${query({ $skip: 0, $top: 10000, $filter: filter, $select: 'Otjid,RoomText,ScheduleSummary,FirstDate,LastDate' })}`, CATALOG, 30 * LIVE), rooms(sem)]);
    let whole = true;
    const lessons = [], queue = events.filter((e) => e.RoomText?.trim());
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let e = queue.shift(); e; e = queue.shift()) {
        let where = [e.RoomText.trim()];
        if (!/^\d+-\S+$/.test(where[0])) {
          try { where = (await get(`EObjectSet(Otjid='${encodeURIComponent(e.Otjid)}',Peryr='${sem.year}',Perid='${sem.session}')/Rooms?${query({ $select: 'Otjid,Short' })}`)).map((r) => r.Short); } catch { whole = false; continue; }
        }
        lessons.push({ rooms: where, times: times(e.ScheduleSummary), except: except(e.ScheduleSummary), from: day(e.FirstDate), to: day(e.LastDate) });
      }
    }));
    const used = new Set(lessons.flatMap((l) => l.rooms));
    return { lessons, whole, rooms: all.filter((r) => used.has(r.Short) && /^(כתה לשיעור|אודיטוריום)$/.test(r.RName) && names.has(r.Short))
      .map((r) => ({ id: r.Otjid.replace(/^G\s*/, ''), code: r.Short, ...names.get(r.Short), seats: Number(r.Capacity) || 0, hall: r.RName === 'אודיטוריום' })) };
  }
  // The exams in one room. Without hours, SAP has not published them yet.
  const roomExams = async (sem, id) => (await get(`RessourceExamSet?${query({ $filter: `ROtype eq 'G' and RObjid eq '${id}' and Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'RObjid,CeOtjid,CeOfferno,ExamDate,ExamBegTime,ExamEndTime' })}`, CATALOG, 30 * LIVE))
    .filter((r) => day(r.ExamDate)).map((r) => ({ day: day(r.ExamDate), time: hours(r) }));

  // The student's coming exams, midterms included, with the room SAP assigned. An exam is a
  // row without a parent; its rooms are the rows under it, and only a row with a booking
  // status is this student's. Exams SAP has not put on the student's list yet are taken
  // from the catalogue, without a room.
  async function myExams(semesters) {
    const [rows, ...booked] = await Promise.all([get(`ZCM_MB_C_ST_EXAMDATA?${query({})}`, BOOKING, LIVE), ...semesters.map(async (s) => (await registered(s)).filter((c) => c.active).map((c) => ({ ...c, sem: s })))]);
    const mine = booked.flat();
    const known = new Set(rows.map((r) => r.Otjid));
    const extra = (await Promise.all(mine.map((c) => examRows(c.sem, c.id).then((x) => x.map((r) => ({ ...r, SMObjid: c.id })), () => [])))).flat().filter((r) => !known.has(r.Otjid));
    const at = (d, time) => new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), ...time.split(':').map(Number));
    return [...rows, ...extra].filter((r) => !r.ZzExamOfferParentGuid && Number(r.ExamDate?.match(/\d+/)?.[0])).map((r) => {
      const rooms = rows.filter((x) => r.ZzExamOfferGuid && x.ZzExamOfferParentGuid === r.ZzExamOfferGuid && x.RoomName && x.ExamBookingStatus);
      const time = (rooms[0] && hours(rooms[0])) || hours(r);
      const day = date(r.ExamDate);
      return {
        id: r.Otjid, course: r.SMObjid, name: mine.find((c) => c.id === r.SMObjid)?.name || title(r.ZzSmName || r.Name), kind: r.Category, time,
        day: at(day, '00:00'), end: at(day, time?.to || '23:59'), rooms: rooms.map((x) => ({ name: x.RoomName, extra: x.ZzExclusiveExtraTimeSt === 'X' })),
        signup: r.ExamBookingStatus !== 'D' ? signup(r) : null,
      };
    }).filter((x, i, all) => x.end > Date.now() && all.findIndex((y) => y.id === x.id) === i).sort((a, b) => a.day - b.day || (a.time?.from || '').localeCompare(b.time?.from || ''));
  }

  // Final-grade averages by semester, newest first.
  async function grades(id) {
    const { data, error } = await chrome.runtime.sendMessage({ type: 'crackpie:grades', id });
    if (error) throw new Error('grades');
    const season = { '01': 200, '02': 201, '03': 202 };
    return Object.keys(data).filter((k) => /^\d{6}$/.test(k)).sort().reverse().flatMap((k) => {
      const kind = ['Finals', 'Final_A', 'Exam_A'].find((c) => Number.parseFloat(data[k][c]?.average));
      if (!kind) return [];
      return [{
        semester: semesterName(k.slice(0, 4), season[k.slice(4)]) || k, average: Number.parseFloat(data[k][kind].average),
        staff: (data[k].Staff || []).filter((p) => /מרצה/.test(p.title) && !/מתרגל/.test(p.title)).slice(0, 2).map((p) => p.name).join(' / '),
        kind: { Finals: '', Final_A: 'סופי מועד א', Exam_A: 'מבחן מועד א' }[kind],
      }];
    });
  }

  // ---- the student's own data ----
  const bare = (s) => (s || '').replace(/[\u0591-\u05C7]/g, '').trim();
  const inSemester = (sem, year = 'AcadYear', session = 'AcadSession') => `${year} eq '${sem.year}' and ${session} eq '${sem.session}'`;

  // "המקצועות שלי": every booking of the semester with its status and booked group.
  async function registered(sem) {
    const day = sem.begin.toISOString().slice(0, 10).replaceAll('-', '');
    const rows = await get(`ZCM_MB_C_RequestModuleStudent('${day}')/Set?${query({
      $filter: inSemester(sem), $expand: 'to_RequestEVPackStudent',
    })}`, BOOKING, LIVE);
    return rows.map((r) => {
      const packs = list(r.to_RequestEVPackStudent);
      const status = bare(r.StatusText);
      const pack = packs.find((p) => p.SEBookingStatus === '02') || packs[0];
      return {
        id: r.SMObjid, name: title(r.ModuleName), points: points(r.CreditOpt), status,
        active: !/בוטל|ביטול|נדחה|נמחק|הוסר|ללא הצלחה/.test(status),
        reason: bare(r.CancelReason) || bare(r.CancelReasonFreeText), at: moment(r.BookDate),
        key: pack?.SEObjid || '', request: r.RequestId, groupRequest: pack?.EventReqId || '',
      };
    });
  }

  // Free places per group, by the same capacity and count SAP's screen shows.
  async function places(sem, id) {
    const rows = await get(`ZCM_MB_C_EVPackOffered?${query({ $filter: `${inSemester(sem)} and SMObjid eq '${id}'` })}`, BOOKING, LIVE);
    return new Map(rows.map((r) => {
      const total = Number(r.EventPackageCapacity) || 0;
      return [r.SEObjid, { total, free: Math.max(0, total - (Number(r.TotalBookingsCount) || 0)), waiting: Number(r.TotalWaitlistBookingsCount) || 0 }];
    }));
  }

  // "פריטים שנבחרו": courses pinned in SAP's catalogue.
  async function pinned(sem) {
    const rows = await get(`MerklistSet?${query({})}`, USER, LIVE);
    const mine = rows.filter((r) => r.Peryr === sem.year && r.Perid === sem.session && /^\d{8}$/.test(r.SmObjid) && Number(r.SmObjid));
    // A course can be pinned more than once, for example with and without a group.
    const ref = (r) => /MerklistSet\(.*\)$/.exec(r.__metadata?.uri || '')?.[0];
    return [...new Map(mine.map((r) => [r.SmObjid, { id: r.SmObjid, name: title(r.SmTxt), points: points(r.Cpopt), refs: mine.filter((x) => x.SmObjid === r.SmObjid).map(ref).filter(Boolean) }])).values()];
  }

  async function windows() {
    const rows = await get(`ZCM_MB_C_BookingWindowST?${query({})}`, BOOKING, LIVE);
    return rows.map((r) => ({ sem: `${Number(r.Peryr)}-${Number(r.Perid)}`, name: r.BookingPeriodText, from: date(r.StartDateTime), to: date(r.EndDateTime) }))
      .sort((a, b) => a.from - b.from);
  }

  async function requests() {
    // Without this filter the service answers with an empty list.
    const rows = await get(`RequestSet?${query({ $filter: "AppId eq '1'" })}`, REQUESTS, LIVE);
    return rows.map((r) => ({
      id: r.FormSubmId, name: r.ContextDesc || r.Field06, status: bare(r.StatusDesc), code: r.Status, detail: [r.Field05, r.Field01].filter(Boolean).join(', '),
      at: new Date(r.Field03), context: r.ContextId, form: r.FormId, missing: Number(r.DocumentCount) || 0,
      ref: `RequestSet(AppId='${r.AppId}',ContextId='${r.ContextId}',DecisionId='${r.DecisionId}',FormSubmId='${r.FormSubmId}')`,
    })).sort((a, b) => b.at - a.at);
  }

  // One request with its documents and with what SAP lets the student do about it.
  async function request(row) {
    const path = `${row.ref}?${query({ $expand: 'AllowedActionSet,GenDocSet,RequiredDocSet,GeneralSet' })}`, d = await one(path, REQUESTS);
    twin(path, REQUESTS, d);
    const general = list(d.GeneralSet)[0] || d.GeneralSet || {};
    return {
      note: general.Note_Text || general.Reason || '',
      actions: list(d.AllowedActionSet).filter((a) => a.Allowed).map((a) => ({ code: a.Action, name: a.ActionDesc })),
      documents: list(d.GenDocSet).filter((x) => x.ContextId).map((x) => ({ name: x.DocumentName, url: sameOrigin(x.__metadata?.media_src) })).filter((x) => x.url),
      required: list(d.RequiredDocSet).filter((x) => x.ContextId).map((x) => ({
        id: x.QuestionId, name: x.QuestionText, file: x.FileName, number: x.FileNumber, type: x.DocType, fileType: x.FileType, version: x.DocVer, url: x.FileNumber ? sameOrigin(x.__metadata?.media_src) : '',
        status: x.Status, must: !!x.MandatoryInd, note: x.Note || x.StatusReason || '', decision: x.DecisionId,
      })),
    };
  }

  // Everything the student ever took in the current programme. SAP says how much was
  // earned, but not how much each section of the plan requires.
  async function credits() {
    const [rows, programmes] = await Promise.all([get(`CourseResultSet?${query({})}`, USER, LIVE), get(`ProgramOfStudySet?${query({})}`, USER, LIVE)]);
    const mine = rows.filter((r) => programmes.some((p) => p.ProgramOfStudyID === r.ProgramOfStudyID));
    const taken = (code, field) => mine.filter((r) => Number(r.CourseID) && r.StatusCode === code)
      .map((r) => ({ id: r.CourseID, name: title(r.CourseName), points: points(r[field]), advanced: !!levels[programmes.findIndex((p) => p.ProgramOfStudyID === r.ProgramOfStudyID)] })).filter((c) => c.points);
    // The code of the programme, as the Technion's catalogue prints it. With more than one
    // programme the credits are counted together, so no single requirement fits.
    const { list: all, current } = await semesters();
    const s = all.find((x) => x.id === current);
    const known = await Promise.all(programmes.map((p) => {
      const path = `ScObjectSet(Otjid='SC${p.ProgramOfStudyID}',Peryr='${s.year}',Perid='${s.session}')?${query({})}`;
      return one(path, CATALOG).then((d) => { twin(path, CATALOG, d); return d; }, () => null);
    }));
    const own = programmes.length === 1 ? known[0] : null, levels = known.map((x) => globalThis.CrackPieApi.advancedLevel(x?.Name, x?.ZzQualifications));
    return { done: taken('02', 'Credits'), now: taken('01', 'AttemptedCredits'), tracks: [...new Set(known.map((x) => (x?.Name || '').trim()).filter(Boolean))], programme: own ? { code: own.Short, name: own.Name, degree: own.ZzQualifications } : null,
      level: levels.length && levels.every(Boolean) ? levels.includes('doctor') ? 'doctor' : 'master' : '', // with a first degree beside it, the first degree is shown
      faculties: [...new Set(known.flatMap((x) => globalThis.CrackPieApi.facultiesOf({ code: x?.Short, name: x?.Name, degree: x?.ZzQualifications })))] };
  }

  // ---- screens that the student may add (campus.js) ----
  // One entity from a service that the firewall may close to a plain request.
  async function single(path, base) {
    const j = await plain(base, path).catch(() => batch(base, path)).catch(() => wake().then(() => plain(base, path)));
    if (!j?.d) throw new Error('unexpected answer');
    twin(path, base, j.d);
    return j.d;
  }
  const files = (x) => list(x).map((d) => ({ name: (d.FileName || d.DocTypeText || d.ComponentText || '').trim(), kind: (d.DocTypeText || '').trim(), status: bare(d.StatusT), url: d.FileName ? sameOrigin(d.__metadata?.media_src) : '' })).filter((d) => d.name);

  // What the student was charged, by semester. SAP keeps it under the yearly registration requests.
  async function fees() {
    const rows = await get(`RequestSet?${query({ $filter: "AppId eq '1'", $expand: 'FeeSet' })}`, REQUESTS, LIVE);
    const money = (s) => { const n = Number.parseFloat(String(s).replace(/^(.*)-$/, '-$1')) || 0; return Math.abs(n) < 0.005 ? 0 : n; };
    return rows.filter((r) => list(r.FeeSet).length && !/בוטל|נדח/.test(bare(r.StatusDesc))).map((r) => {
      const [, year, season] = /^(\d{4})-(\S+)$/.exec((r.Field01 || '').trim()) || [];
      const items = list(r.FeeSet).map((f) => {
        const [, from, to, rest] = /^\*?\s*(\d\d\.\d\d\.\d{4})-(\d\d\.\d\d\.\d{4})-(.+)$/.exec((f.FeeTypeText || '').trim()) || [];
        return { name: (rest || f.FeeTypeText || '').replace(/^\*/, '').trim(), range: from ? `${from}-${to}` : '', amount: money(f.Amount), pending: money(f.PendingAmt), currency: f.Currency || 'ILS', status: bare(f.StatusText), due: moment(f.DueDate) };
      });
      const sum = (key) => Math.round(items.reduce((n, x) => n + x[key], 0) * 100) / 100;
      return { id: r.FormSubmId, at: (Number(year) || 0) * 10 + ['חורף', 'אביב', 'קיץ'].indexOf(season), name: semesterName(year, { 'חורף': 200, 'אביב': 201, 'קיץ': 202 }[season]) || r.Field01 || r.ContextDesc, programme: r.Field05 || '',
        items: items.sort((a, b) => (b.due || 0) - (a.due || 0)), total: sum('amount'), pending: sum('pending'), currency: items[0].currency };
    }).sort((a, b) => b.at - a.at);
  }

  // "הפרטים שלי"
  const DETAILS = 'sap/PIQ_STUDENT_PERSONAL_DETAILS_SRV/';
  const validId = (x) => /^\d{9}$/.test(x) && [...x].reduce((n, d, i) => { const v = d * (i % 2 + 1); return n + (v > 9 ? v - 9 : v); }, 0) % 10 === 0; // the check digit
  async function personal() {
    const [me, home] = await Promise.all([single(`HeaderDetailsSet(StudentObjid='')?${query({})}`, DETAILS),
      single(`AddressListSet(guid'00000000-0000-0000-0000-000000000000')?${query({ $expand: 'AddressListSet' })}`, DETAILS).catch(() => null)]);
    const phone = (code, number) => [(code || '').trim(), (number || '').trim()].filter(Boolean).join(' ');
    return {
      name: title(me.Name), number: (me.StudentNumber || '').replace(/^0+/, ''), faculty: title(me.Faculty), advisor: title(me.Advisor), mail: (me.UniversityEmail || '').trim(), ownMail: (me.PrimaryEmail || '').trim(),
      mobile: phone('', me.MobNumber), phone: phone('', me.TelNumber), addressesFailed: !home,
      addresses: list(home?.AddressListSet).map((a) => ({ kind: title(a.MappedTypeText || a.Addresstypetext), text: title(a.AddressDescription) || [[a.Street, a.HouseNo].filter(Boolean).join(' '), a.City, a.PostlCod1].map(title).filter(Boolean).join(', '),
        country: title(a.CountryName), phone: phone('', a.MobileNo || a.Telephone || a.TelNo) })),
    };
  }

  // The student number alone, to tell whether what is kept in this browser belongs to whoever signed in.
  const studentNumber = async () => ((await single(`HeaderDetailsSet(StudentObjid='')?${query({})}`, DETAILS)).StudentNumber || '').replace(/^0+/, '');

  // "בדיקת גמר תואר": SAP's own check of the degree, one per programme.
  const AUDIT = 'sap/ZCM_PM_STUDENT_DEGREE_AUDIT_SRV/';
  async function audit() {
    const rows = await get(`StudySet?${query({})}`, AUDIT, LIVE);
    return Promise.all(rows.map(async (r) => ({
      name: title(r.ScName), degree: title(r.CqName), achieved: points(r.CpAchieved), needed: points(r.CpNeeded), average: points(r.Gpa), status: bare(r.RunstatusText),
      rules: (await get(`StudySet('${encodeURIComponent(r.CsObjid)}')/Requirements?${query({})}`, AUDIT, LIVE)).map((x) => ({ name: title(x.Title), about: title(x.Description), result: bare(x.ResultText) || bare(x.RcStext) })).filter((x) => x.name || x.about),
    })));
  }

  // The student's ID number. SAP sends it only with the programmes of the degree check. '' when it has none.
  async function identity() {
    const rows = await get(`StudySet?${query({})}`, AUDIT, LIVE);
    return rows.map((r) => String(r.Israeliid ?? '').trim()).filter((x) => /^\d{1,9}$/.test(x) && Number(x)).map((x) => x.padStart(9, '0'))[0] || '';
  }

  // The student's name in Latin letters, which SAP sends in the same place only. start_up has it in Hebrew in every language.
  async function latinName() {
    const rows = await get(`StudySet?${query({})}`, AUDIT, LIVE);
    return rows.map((r) => [r.Firstnamelatin, r.Lastnamelatin].map(title)).filter(([first, last]) => first && last).map((x) => x.join(' '))[0] || '';
  }

  // "גמר לימודים"
  const GRADUATION = 'sap/Z_CM_GD_MY_GRAD_DEC_SRV/';
  const graduation = async () => (await get(`GraduationSet?${query({ $expand: 'GraduationRuleSet,GraduationDocumentSet' })}`, GRADUATION, LIVE)).map((r) => ({
    name: title(r.GraduationScText), status: bare(r.GraduationStatusText), at: moment(r.GraduationChangedAt) || moment(r.GraduationCreatedAt), confirm: [true, 'X', 'true'].includes(r.GraduationConfirmNeeded),
    rules: list(r.GraduationRuleSet).map((x) => ({ name: title(x.GraduationRuleLabel), value: title(String(x.GraduationRuleValue ?? '')), ok: [true, 'X', 'true'].includes(x.GraduationRuleIsValid) })).filter((x) => x.name),
    documents: files(r.GraduationDocumentSet),
  }));

  // "התזה שלי"
  const THESIS = 'sap/Z_CM_CI_STUDENT_THESIS_SRV/';
  const thesis = async () => (await get(`ThesisProcessSet?${query({ $expand: 'ProposalDocumentSet,ThesisDocumentSet' })}`, THESIS, LIVE)).map((r) => {
    const stage = (hebrew, english, kind, language, status, due, sent, documents) => ({ title: title(hebrew) || title(english), other: title(hebrew) && title(english), kind: title(kind), language: title(language), status: bare(status), due: moment(due), sent: moment(sent), documents: files(documents) });
    return { name: title(r.Shortname || r.Name), status: bare(r.SyStemStatusName),
      proposal: stage(r.ProposalTitleHebrew, r.ProposalTitleEnglish, r.ProposalType, r.ProposalLanguage, r.ProposalStatus, r.ProposalDueDate, r.ProposalSubmDate, r.ProposalDocumentSet),
      thesis: stage(r.ThesisTitleHebrew, r.ThesisTitleEnglish, r.ThesisType, r.ThesisLanguage, r.ThesisStatusText, r.ThesisDueDate, r.ThesisSubmissionDate, r.ThesisDocumentSet) };
  });

  // "גיליון השעות שלי": the hours of a month, in every job that has a sheet of its own.
  const HOURS = 'sap/HCMFAB_TIMESHEET_MAINT_SRV/', STAFF = 'sap/HCMFAB_COMMON_SRV/';
  const ENTRY = { 10: 'טיוטה', 20: 'ממתין לאישור', 30: 'אושר', 40: 'נדחה' }; // the codes of SAP's timesheet
  async function timesheet(year, month) {
    const day = (d) => `datetime'${d.toISOString().slice(0, 10)}T00:00:00'`, first = new Date(Date.UTC(year, month, 1)), last = new Date(Date.UTC(year, month + 1, 0));
    const jobs = await get(`ConcurrentEmploymentSet?${query({ $filter: "ApplicationId eq 'MYTIMESHEET'" })}`, STAFF, LIVE);
    const all = await Promise.all(jobs.map(async (job) => {
      const sheets = await get(`MultipleProfilesSet?${query({ $filter: `Pernr eq '${job.EmployeeId}'` })}`, HOURS, LIVE);
      return Promise.all(sheets.map(async (p) => {
        const days = await get(`WorkCalendarCollection?${query({ $expand: 'TimeEntries', $filter: `StartDate eq ${day(first)} and EndDate eq ${day(last)} and Pernr eq '${job.EmployeeId}' and ProfileId eq '${p.ProfileId}'` })}`, HOURS, LIVE);
        const time = (t) => { const [, hh, mm] = /^(\d\d):?(\d\d)/.exec(t || '') || []; return hh && Number(hh + mm) ? `${hh}:${mm}` : ''; };
        const entries = days.flatMap((d) => list(d.TimeEntries).map((e) => {
          const x = e.TimeEntryDataFields || {}, [, y, m, dd] = /^(\d{4})(\d\d)(\d\d)$/.exec(d.CaleDate || '') || [];
          return { at: y ? new Date(y, m - 1, dd) : null, hours: points(x.CATSHOURS), from: time(x.BEGUZ), to: time(x.ENDUZ), text: title(e.AssignmentName || x.LTXA1), status: ENTRY[Number(e.Status || x.STATUS)] || '', reason: title(e.RejReasondesc) };
        })).filter((e) => e.at && (e.hours || e.from)).sort((a, b) => a.at - b.at || a.from.localeCompare(b.from));
        return { name: title(p.ProfileDescription), entries, total: entries.filter((e) => e.status !== 'נדחה').reduce((n, e) => n + e.hours, 0) };
      }));
    }));
    return all.flat();
  }
  const employments = async () => (await get(`ConcurrentEmploymentSet?${query({ $filter: "ApplicationId eq 'MYTIMESHEET'" })}`, STAFF, LIVE)).map((r) => r.EmployeeId).filter((x) => Number(x)).sort();

  // Whether whoever signed in studies here or is of the staff: { role: 'student' | 'staff', employee }.
  // Staff is only someone for whom SAP has a job and no programme of study. Many students work here too, and they stay
  // students. When SAP does not answer nothing is decided, and when it knows neither, the screens stay those of a student.
  async function role() {
    let refused = false;
    const none = (e) => { if (e.status === 403 || e.status === 404) { refused = true; return []; } throw e; }; // SAP's answer to whom this is not meant for
    const studies = async () => (await get(`ProgramOfStudySet?${query({})}`, USER, LIVE).catch(none)).length > 0, student = { role: 'student', employee: '' };
    if (await studies()) return student;
    const early = refused, [jobs, offered] = await Promise.all([employments().catch(none), tiles().catch(() => [])]);
    if (early && await studies()) return student; // right after a sign-in SAP refuses everyone, so it is asked again once it has answered something else
    return { role: jobs.length || offered.some((t) => /#TimeEntry-/.test(t.url)) ? 'staff' : 'student', employee: jobs[0] || '' };
  }

  const approvals = async () => (await get(`ApprovalListSet?${query({})}`, 'sap/HCMFAB_APR_TIMESHEET_SRV/', LIVE)).map((r) => ({ name: title(r.EmployeeName), job: title(r.EmployeePosition), entries: Number(r.NoOfEntries) || 0 }));

  // Requests to change what counts for the degree: 'add' courses, or 'substitute' one for another.
  const DEGREE = { add: 'sap/Z_CM_SU_MODULE_ADD_SRV/', substitute: 'sap/Z_CM_SU_MODULE_SUB_SRV/' };
  async function degreeRequests(kind) {
    if (kind === 'add') {
      return (await get(`ConsiderationRequestSet?${query({ $expand: 'to_Modules,ConsiderationDocumentSet' })}`, DEGREE.add, LIVE)).map((r) => ({
        id: r.ConsReqId, name: title(r.ConsReqScText), status: bare(r.ConsReqStatusText), at: moment(String(r.ConsReqCreatedAt || '')), comment: (r.ConsReqComment || '').trim(), documents: files(r.ConsiderationDocumentSet),
        items: list(r.to_Modules).map((m) => ({ to: [title(m.ConsReqModuleText)], from: [], status: bare(m.ConsReqModuleStatusText), reason: bare(m.ConsReqModuleStatusReasont) || bare(m.ConsReqModuleRejectReason) })),
      })).sort((a, b) => (b.at || 0) - (a.at || 0));
    }
    return (await get(`SubstitutionRequestSet?${query({ $expand: 'to_Items/to_Substitutions,SubstitutionDocumentSet' })}`, DEGREE.substitute, LIVE)).map((r) => ({
      id: r.SubReqId, name: title(r.SubReqScText), status: bare(r.SubReqStatusText), at: moment(String(r.SubReqCreatedAt || '')), comment: (r.SubReqComment || '').trim(), documents: files(r.SubstitutionDocumentSet),
      items: list(r.to_Items).map((m) => ({ from: [...new Set(list(m.to_Substitutions).map((x) => title(x.SubReqModuleFromText)).filter(Boolean))], to: [...new Set(list(m.to_Substitutions).map((x) => title(x.SubReqModuleToText)).filter(Boolean))],
        status: bare(m.SubReqItemStatusText), reason: bare(m.SubReqItemStatusReasonT) || bare(m.SubReqItemReasonFreeText) })),
    })).sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  const degreeProgrammes = async (kind) => (await get(`SCSet?${query({ $expand: 'DocType' })}`, DEGREE[kind], LIVE)).map((r) => ({ key: r.ScObjid, name: title(r.ScText), file: list(r.DocType).some((d) => d.Doctype === 'Z9L' && d.Mandatory) }));
  const degreeCourses = async (kind, text) => (await get(`SMSet?${query({ $top: 12, $filter: `substringof('${text.toUpperCase().replaceAll("'", "''")}',SmSearch)` })}`, DEGREE[kind], LIVE)).map((r) => ({ key: r.SmOtjid, id: r.SmOtjid.replace(/^SM/, ''), name: title(r.SmName) }));

  // The student's first and last name, from the service every SAP home screen starts with.
  async function studentName(language = 'HE') {
    const r = await fetch(`/sap/bc/ui2/start_up?sap-client=700&sap-language=${language}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(PATIENCE) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const { firstName: first, lastName: last, fullName } = await r.json();
    return title(first && last ? `${first} ${last}` : fullName || first || '');
  }

  // SAP builds these links itself, sometimes with an internal host name.
  function sameOrigin(url) {
    const at = (url || '').indexOf(ODATA);
    return at < 0 ? '' : url.slice(at);
  }

  // "הלימודים שלי": the study plan as SAP arranges it. Returns, per course and plan
  // version, the sections it is listed in. A course outside the plan is simply absent.
  async function plan(sem) {
    const children = (parent) => get(`TreeOnUserDemandSet?${query({
      $filter: `${parent ? `ParentOtjid eq '${parent}' and ` : ''}Peryr eq '${sem.year}' and Perid eq '${sem.session}'`,
    })}`, USER);
    const out = {};
    // Several requests at a time: a plan has around fifty sections.
    let level = (await children('')).map((n) => ({ id: n.Otjid, open: n.HasChildren, version: n.Otjid, path: [] }));
    const seen = new Set();
    for (let depth = 0; level.length && depth < 7; depth++) {
      const next = [];
      const queue = level.filter((n) => n.open && !seen.has(n.version + n.id + n.path));
      queue.forEach((n) => seen.add(n.version + n.id + n.path));
      await Promise.all(Array.from({ length: 6 }, async () => {
        for (let n = queue.shift(); n; n = queue.shift()) {
          for (const c of await children(n.id)) {
            const name = (c.Stext || '').replace(/\s+/g, ' ').trim();
            if (c.Otype === 'SM') {
              if (n.path.length) ((out[c.Objid] ||= {})[n.version] ||= []).push(n.path.join(' / '));
            } else next.push({ id: c.Otjid, open: c.HasChildren, version: n.version, path: [...n.path, name] });
          }
        }
      }));
      level = next;
    }
    return out;
  }

  // The sections of a course's entry in plan(), one per version. Empty when SAP does not list it.
  function kinds(entry = {}) {
    return [...new Set(Object.values(entry).map((sections) => {
      // Deeper names such as "בחירה בחובה" describe a specialisation, not the course.
      // The list of Hebrew courses says nothing about credits: the language is shown by itself.
      const heads = sections.map((s) => s.split(' / ').filter((x) => !/^(מבנה|בחירה כלל טכניונית)$/.test(x))[0] || s).filter((x) => !/^רשימת קורסי עברית$/.test(x));
      const known = [['חובה', /^(מקצועות|קורסי) חובה/], ['אנגלית', /אנגלית/], ['ספורט', /ספורט/], ['מל"ג', /מל["״]ג/], ['בחירה פקולטית', /בחירה ב|התמחות/]];
      return known.find(([, re]) => heads.some((h) => re.test(h)))?.[0] || heads[0];
    }))].filter(Boolean);
  }
  // Short name for the entry. '' when SAP does not list the course.
  function kind(entry) {
    const names = kinds(entry);
    // SAP lists every version of the plan without saying which one is the student's.
    return names.length > 1 ? 'תלוי בגרסת התוכנית' : names[0] || '';
  }

  // The tiles on the student's own SAP home screen: [{ name, url }]
  async function tiles() {
    const d = await one(`PageSets('%2FUI2%2FFiori2LaunchpadHome')?${query({ $expand: 'AssignedPages/PageChipInstances/Chip', $format: 'json' })}`, 'UI2/PAGE_BUILDER_PERS/');
    const parse = (s) => { try { return JSON.parse(s || '{}'); } catch { return {}; } };
    const found = list(d.AssignedPages).flatMap((p) => list(p.PageChipInstances)).map((c) => {
      const tile = { ...parse(parse(c.Chip?.configuration).tileConfiguration), ...parse(parse(c.configuration).tileConfiguration) };
      return { name: (tile.display_title_text || c.title || c.Chip?.title || '').trim(), url: (tile.navigation_target_url || '').replace(/^#/, `${LAUNCHPAD}#`) };
    });
    return found.filter((t) => t.name && t.url);
  }

  globalThis.CrackPieApi = { DAYS, english, LAUNCHPAD, tiles, role, semesters, courses, groups, exams, examTimes, myExams, rooms, classrooms, roomExams, grades, languages, registered, places, pinned, windows, requests, request, credits, details, prerequisites, results, missing, fees, personal, studentNumber, identity, latinName, validId, audit, graduation, thesis, timesheet, approvals, degreeRequests, degreeProgrammes, degreeCourses, studentName, plan, kind, kinds,
    internal: { ODATA, BOOKING, USER, REQUESTS, DEGREE, HEADERS, query, get, one, wake, forget, list, moment } };
})();
