// Server-side port of the SuperSap extension's SAP access (sap.js + the booking
// parts of actions.js). It runs with the student's own SAP session cookies that
// were captured after the real Technion/Microsoft sign-in. No password is used.
const { facultyOf } = require('./programmes');

const ODATA = '/sap/opu/odata/';
const CATALOG = 'sap/Z_CM_EV_CDIR_DATA_SRV/';
const BOOKING = 'sap/z_cm_mb_module_booking_srv/';
const USER = 'nvias/cdir_user_srv/';
const REQUESTS = 'sap/PIQ_REQUEST_SRV/';
const LAUNCHPAD = '/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sap-client=700&sap-language=HE';
const HEADERS = { 'Accept-Language': 'he', 'X-Requested-With': 'X', DataServiceVersion: '2.0', MaxDataServiceVersion: '2.0' };
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
const LIVE = 60e3; // registrations and free places change: keep them for a minute only
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/* ---------------------------- cookie jar ---------------------------- */
function createCookieJar(initialHeader, onChange) {
  const jar = new Map();
  let last = '';

  const put = (name, value) => {
    if (!name) return;
    if (value === '') jar.delete(name);
    else jar.set(name, value);
  };
  const absorb = (text) => {
    for (const pair of String(text || '').split(';')) {
      const at = pair.indexOf('=');
      if (at > 0) put(pair.slice(0, at).trim(), pair.slice(at + 1).trim());
    }
  };
  if (initialHeader) absorb(initialHeader);

  function header() {
    return [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  }
  function changed() {
    const h = header();
    if (h !== last) {
      last = h;
      if (onChange) onChange(h);
    }
  }
  function absorbResponse(res) {
    const list = typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : []);
    for (const raw of list || []) {
      const parts = String(raw).split(';');
      const at = parts[0].indexOf('=');
      if (at <= 0) continue;
      const name = parts[0].slice(0, at).trim();
      const value = parts[0].slice(at + 1).trim();
      const attrs = parts.slice(1).join(';').toLowerCase();
      if (/max-age\s*=\s*0/.test(attrs) || /expires\s*=\s*thu, 01 jan 1970/.test(attrs) || value === '') jar.delete(name);
      else put(name, value);
    }
    changed();
  }
  changed();
  return { header, absorb, absorbResponse };
}

/* ----------------------------- helpers ------------------------------ */
const query = (params) => Object.entries({ 'sap-client': '700', 'sap-language': 'HE', ...params })
  .map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
const date = (s) => new Date(Number(/\d+/.exec(s || '')?.[0] || 0));
const points = (s) => Number.parseFloat(s) || 0;
const list = (x) => x?.results || [];
const title = (s) => (s || '').replace(/\s+/g, ' ').trim().replace(/^פעילות חברתית [12]$/, '$& (או מילואים)');
const bare = (s) => (s || '').replace(/[\u0591-\u05C7]/g, '').trim();

function semesterName(year, session) {
  const y = Number(year);
  return { 200: `חורף ${y}-${String(y + 1).slice(2)}`, 201: `אביב ${y + 1}`, 202: `קיץ ${y + 1}` }[session];
}

// "יום ראשון 14:30-16:30, יום שלישי 10:30-11:30" -> meetings
function times(summary) {
  const text = (summary || '').replace(/[\u0591-\u05C7]/g, '').replace(/יוצא מן הכלל:.*/, '');
  return [...text.matchAll(/יום (\S+?) (\d\d:\d\d)\s*-\s*(\d\d:\d\d)/g)].map(([, d, from, to]) => ({
    day: DAYS.findIndex((name) => name === d || (d.length > 2 && name.startsWith(d))), from, to,
  })).filter((t) => t.day >= 0 && t.from < t.to);
}

const people = (x) => list(x).map((p) => [p.Title === '-' ? '' : p.Title, p.FirstName, p.LastName]
  .map((s) => (s || '').trim()).filter(Boolean).join(' ')).filter(Boolean);

// SAP builds these links itself, sometimes with an internal host name.
function sameOrigin(url) {
  const at = (url || '').indexOf(ODATA);
  return at < 0 ? '' : url.slice(at);
}

const BUILDINGS = {
  '001': 'בורוביץ', '003': 'הנדסת חומרים', '004': 'פישבך', '006': 'הנדסת מזון וביוטכנולוגיה', '007': 'הנדסה חקלאית', '008': 'הנדסה אווירונאוטית', '009': 'קופר',
  '010': "צ'רצ'יל", '014': 'אולמן', '015': 'שרמן (מרכז לחינוך)', '018': 'ליידי דייוס (אווירונאוטיקה)', '019': 'בלומפילד', '020': 'רבין', '021': 'שרמן', '022': 'אמדו', '023': 'מאייר',
  '024': 'אמדו', '027': 'רפפורט', '030': 'ליידי דייוס (מכונות)', '031': 'מידן', '032': 'טאוב (הומניסטים)', '033': 'הנדסה ביו-רפואית', '034': 'ביולוגיה', '036': 'סגו', '037': 'נאמן',
  '067': 'ננו-אלקטרוניקה', '069': 'טאוב', '070': 'קנדה', '073': 'אמרסון', '087': 'דן קאהן', '090': 'הנדסת קרקע', 101: 'קרסו', 102: 'אולמן (מרכז נגישות)',
};

const refusal = (text) => Object.assign(new Error(text || 'SAP דחה את הפעולה בלי הסבר.'), { sap: true });
const headerText = (text) => (/[\x80-\xff]/.test(text) && !/[^\0-\xff]/.test(text) ? Buffer.from(text, 'latin1').toString('utf8') : text);
const parseJson = (text) => { try { return JSON.parse(text); } catch { return null; } };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SEASON = { '01': 200, '02': 201, '03': 202 };

function createSapClient({
  origin,
  cookies = '',
  fetchImpl = fetch,
  onCookies,
  now = () => Date.now(),
  cacheTtl = {},
  clientVersion = '700',
}) {
  const jar = createCookieJar(cookies, onCookies);
  const cache = new Map();
  const gradeCache = new Map();
  const local = { waking: null };

  async function rawFetch(path, { method = 'GET', headers = {}, body, redirect = 'manual' } = {}) {
    const url = /^https?:\/\//i.test(path) ? path : `${origin}${path}`;
    const all = { 'User-Agent': USER_AGENT, Accept: 'application/json', ...headers };
    const cookie = jar.header();
    if (cookie) all.Cookie = cookie;
    const r = await fetchImpl(url, { method, headers: all, body, redirect });
    try { jar.absorbResponse(r); } catch { /* ignore */ }
    return r;
  }

  function cacheKey(base, path) { return base + path; }
  function cached(base, path, ttl) {
    const key = cacheKey(base, path);
    const hit = cache.get(key);
    if (hit && now() - hit.at < ttl) return hit.load;
    return null;
  }

  async function plain(base, path) {
    const r = await rawFetch(ODATA + base + path, { headers: { ...HEADERS, Accept: 'application/json' } });
    if (r.status === 401 || (r.status >= 300 && r.status < 400)) {
      throw Object.assign(new Error('פג תוקף החיבור ל-SAP. יש להתחבר שוב.'), { status: 401, sessionExpired: true });
    }
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    const text = await r.text();
    try { return JSON.parse(text); } catch { throw Object.assign(new Error('תשובה לא צפויה מ-SAP'), { status: r.status, badBody: true }); }
  }

  // SAP's own pages send their reads inside a $batch request.
  async function batch(base, path) {
    const id = 'batch_supersap';
    const body = [`--${id}`, 'Content-Type: application/http', 'Content-Transfer-Encoding: binary', '',
      `GET ${path} HTTP/1.1`, 'Accept: application/json', 'Accept-Language: he', 'DataServiceVersion: 2.0',
      'MaxDataServiceVersion: 2.0', '', '', `--${id}--`, ''].join('\r\n');
    const r = await rawFetch(`${ODATA}${base}$batch?sap-client=700&sap-language=HE`, {
      method: 'POST', body,
      headers: { ...HEADERS, Accept: 'multipart/mixed', 'Content-Type': `multipart/mixed;boundary=${id}` },
    });
    if (r.status === 401 || (r.status >= 300 && r.status < 400)) {
      throw Object.assign(new Error('פג תוקף החיבור ל-SAP. יש להתחבר שוב.'), { status: 401, sessionExpired: true });
    }
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const text = await r.text();
    return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  }

  // Right after sign-in the portal may not have a session with the SAP back end yet.
  // Loading the launchpad out of sight, as the portal's Campus tab does, creates it.
  function wake() {
    if (!local.waking) {
      local.waking = (async () => {
        await rawFetch(LAUNCHPAD, { headers: { Accept: 'text/html,application/xhtml+xml' } }).catch(() => {});
        await sleep(1200);
        await rawFetch('/sap/bc/ui2/start_up?sap-client=700&sap-language=HE', { headers: { Accept: 'application/json' } }).catch(() => {});
      })().finally(() => { local.waking = null; });
    }
    return local.waking;
  }

  async function get(path, base = CATALOG, ttl = Infinity) {
    const hit = cached(base, path, ttl);
    if (hit) return hit;
    const load = plain(base, path).catch(() => batch(base, path))
      .catch(() => wake().then(() => plain(base, path)))
      .then((j) => {
        if (!Array.isArray(j?.d?.results)) throw new Error('תשובה לא צפויה מ-SAP');
        return j.d.results;
      });
    cache.set(cacheKey(base, path), { at: now(), load });
    load.catch(() => { if (cache.get(cacheKey(base, path))?.load === load) cache.delete(cacheKey(base, path)); });
    return load;
  }

  // A single entity, always fresh.
  const one = async (path, base) => {
    let j;
    try {
      j = await plain(base, path);
    } catch (e) {
      if (e.status === 403 || e.status === 404 || e.sessionExpired) throw e;
      j = null;
    }
    if (!j) { await wake(); j = await plain(base, path); }
    return j.d;
  };
  const forget = () => { for (const key of cache.keys()) if (!key.startsWith(CATALOG)) cache.delete(key); };

  /* ------------------------------ reads ------------------------------ */

  // Every semester SAP has published, oldest first.
  async function semesters() {
    const rows = await get(`SemesterSet?${query({ $select: 'PiqYear,PiqSession,Begda,Endda' })}`);
    const all = rows.map((r) => ({ year: String(Number(r.PiqYear)), session: String(Number(r.PiqSession)), begin: date(r.Begda), end: date(r.Endda) }))
      .filter((s) => semesterName(s.year, s.session))
      .map((s) => ({ ...s, id: `${s.year}-${s.session}`, name: semesterName(s.year, s.session) }))
      .sort((a, b) => a.id.localeCompare(b.id));
    if (!all.length) throw new Error('SAP לא החזיר סמסטרים');
    const t = now();
    let current = all.findIndex((s) => s.end.getTime() + 864e5 > t);
    if (current < 0) current = all.length - 1;
    return { list: all, current: all[current].id };
  }

  async function courses(sem) {
    const rows = await get(`SmObjectSet?${query({
      $skip: 0, $top: 10000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,Name,Points,OrgText',
    })}`);
    return rows.map((r) => ({
      id: String(r.Otjid || '').replace(/^SM/, ''), name: title(r.Name), points: points(r.Points), faculty: r.OrgText || '',
    }));
  }

  async function groups(sem, id) {
    const rows = await get(`SmObjectSet(Otjid='SM${id}',Peryr='${sem.year}',Perid='${sem.session}',ZzCgOtjid='',ZzPoVersion='',ZzScOtjid='')/SeObjectSet?${query({
      $select: ['Otjid', 'ZzSeSeqnr', 'Name', ...['Otjid', 'CategoryText', 'Name', 'RoomText', 'ScheduleSummary',
        'Persons/Title', 'Persons/FirstName', 'Persons/LastName'].map((f) => `EObjectSet/${f}`)].join(),
      $expand: 'EObjectSet,EObjectSet/Persons',
    })}`, CATALOG, 10 * LIVE);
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

  const clock = (t) => { const [, h, m] = /PT(\d+)H(\d+)M/.exec(t || '') || []; return h !== undefined ? `${Number(h)}:${m}` : ''; };
  const hours = (r) => { const from = clock(r.ExamBegTime), to = clock(r.ExamEndTime); return from && from !== to ? { from, to } : null; };

  const localDate = (d) => {
    try { return d.toLocaleDateString('he-IL', { timeZone: 'UTC' }); } catch { return d.toISOString().slice(0, 10); }
  };

  // The exams of a course one by one, to compare with those of another.
  async function examTimes(sem, id) {
    const rows = (await examRows(sem, id)).filter((r) => !r.ZzExamOfferParentGuid && Number(r.ExamDate?.match(/\d+/)?.[0]) && /^(FI|FB|M)/.test(r.CategoryCode));
    return rows.map((r) => ({
      name: { FI: 'מועד א', FB: 'מועד ב' }[r.CategoryCode] || r.Category || 'בוחן',
      day: date(r.ExamDate).toISOString().slice(0, 10), time: hours(r),
    })).filter((x, i, all) => all.findIndex((y) => y.name === x.name && y.day === x.day && y.time?.from === x.time?.from) === i);
  }

  async function exams(sem, id) {
    const rows = await examRows(sem, id);
    const day = (code) => [...new Set(rows.filter((e) => e.CategoryCode === code && e.ExamDate).map((e) => localDate(date(e.ExamDate))))].join(', ');
    const mid = new Map(rows.filter((e) => /^M/.test(e.CategoryCode)).map((e) => [e.CategoryCode, e.Category]));
    return { a: day('FI'), b: day('FB'), mid: [...mid].sort().map(([code, name]) => ({ name, day: day(code) })) };
  }

  async function rooms(sem) {
    const rows = await get(`GObjectSet?${query({ $top: 5000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,Short,Building' })}`);
    const out = {};
    for (const r of rows) {
      if (!(r.Building?.trim() && /^\d+-./.test(r.Short || ''))) continue;
      out[r.Short] = {
        building: BUILDINGS[r.Short.split('-')[0]] || r.Building.replace(/\s+/g, ' ').trim().replace(/^בניי?ן (עש )?/, ''),
        room: r.Short.replace(/^\d+-0*(?=.)/, ''),
      };
    }
    return out;
  }

  const normSem = (s) => ({ ...s, year: String(s.year), session: String(s.session), begin: new Date(s.begin), end: new Date(s.end) });
  const inSemester = (sem, year = 'AcadYear', session = 'AcadSession') => `${year} eq '${sem.year}' and ${session} eq '${sem.session}'`;

  // "המקצועות שלי": every booking of the semester with its status and booked group.
  async function registered(sem) {
    sem = normSem(sem);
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
        active: !/בוטל|ביטול|נדחה|נמחק|הוסר/.test(status),
        key: pack?.SEObjid || '', request: r.RequestId, groupRequest: pack?.EventReqId || '',
      };
    });
  }

  // Free places per group, by the same capacity and count SAP's screen shows.
  async function places(sem, id) {
    sem = normSem(sem);
    const rows = await get(`ZCM_MB_C_EVPackOffered?${query({ $filter: `${inSemester(sem)} and SMObjid eq '${id}'` })}`, BOOKING, LIVE);
    const out = {};
    for (const r of rows) {
      const total = Number(r.EventPackageCapacity) || 0;
      out[r.SEObjid] = { total, free: Math.max(0, total - (Number(r.TotalBookingsCount) || 0)), waiting: Number(r.TotalWaitlistBookingsCount) || 0 };
    }
    return out;
  }

  // "פריטים שנבחרו": courses pinned in SAP's catalogue.
  async function pinned(sem) {
    sem = normSem(sem);
    const rows = await get(`MerklistSet?${query({})}`, USER, LIVE);
    const mine = rows.filter((r) => r.Peryr === sem.year && r.Perid === sem.session && /^\d{8}$/.test(r.SmObjid) && Number(r.SmObjid));
    const ref = (r) => /MerklistSet\(.*\)$/.exec(r.__metadata?.uri || '')?.[0];
    return [...new Map(mine.map((r) => [r.SmObjid, {
      id: r.SmObjid, name: title(r.SmTxt), points: points(r.Cpopt),
      refs: mine.filter((x) => x.SmObjid === r.SmObjid).map(ref).filter(Boolean),
    }])).values()];
  }

  async function windows() {
    const rows = await get(`ZCM_MB_C_BookingWindowST?${query({})}`, BOOKING, LIVE);
    return rows.map((r) => ({ sem: `${Number(r.Peryr)}-${Number(r.Perid)}`, name: r.BookingPeriodText, from: date(r.StartDateTime), to: date(r.EndDateTime) }))
      .sort((a, b) => a.from - b.from);
  }

  async function requests() {
    const rows = await get(`RequestSet?${query({ $filter: "AppId eq '1'" })}`, REQUESTS, LIVE);
    return rows.map((r) => ({
      id: r.FormSubmId, name: r.ContextDesc || r.Field06, status: bare(r.StatusDesc), code: r.Status,
      detail: [r.Field05, r.Field01].filter(Boolean).join(', '), at: new Date(r.Field03),
      context: r.ContextId, form: r.FormId, missing: Number(r.DocumentCount) || 0,
      ref: `RequestSet(AppId='${r.AppId}',ContextId='${r.ContextId}',DecisionId='${r.DecisionId}',FormSubmId='${r.FormSubmId}')`,
    })).sort((a, b) => b.at - a.at);
  }

  async function request(row) {
    const d = await one(`${row.ref}?${query({ $expand: 'AllowedActionSet,GenDocSet,RequiredDocSet,GeneralSet' })}`, REQUESTS);
    const general = list(d.GeneralSet)[0] || d.GeneralSet || {};
    return {
      note: general.Note_Text || general.Reason || '',
      actions: list(d.AllowedActionSet).filter((a) => a.Allowed).map((a) => ({ code: a.Action, name: a.ActionDesc })),
      documents: list(d.GenDocSet).filter((x) => x.ContextId).map((x) => ({ name: x.DocumentName, url: sameOrigin(x.__metadata?.media_src) })).filter((x) => x.url),
      required: list(d.RequiredDocSet).filter((x) => x.ContextId).map((x) => ({
        id: x.QuestionId, name: x.QuestionText, file: x.FileName, number: x.FileNumber, type: x.DocType, fileType: x.FileType, version: x.DocVer,
        url: x.FileNumber ? sameOrigin(x.__metadata?.media_src) : '', status: x.Status, must: !!x.MandatoryInd,
        note: x.Note || x.StatusReason || '', decision: x.DecisionId,
      })),
    };
  }

  // Everything the student ever took in the current programme.
  async function credits() {
    const [rows, programmes] = await Promise.all([
      get(`CourseResultSet?${query({})}`, USER, LIVE),
      get(`ProgramOfStudySet?${query({})}`, USER, LIVE),
    ]);
    const mine = rows.filter((r) => programmes.some((p) => p.ProgramOfStudyID === r.ProgramOfStudyID));
    const taken = (code, field) => mine.filter((r) => Number(r.CourseID) && r.StatusCode === code)
      .map((r) => ({ id: r.CourseID, name: title(r.CourseName), points: points(r[field]) })).filter((c) => c.points);
    const { list: all, current } = await semesters();
    const s = all.find((x) => x.id === current);
    const known = await Promise.all(programmes.map((p) => one(`ScObjectSet(Otjid='SC${p.ProgramOfStudyID}',Peryr='${s.year}',Perid='${s.session}')?${query({})}`, CATALOG).catch(() => null)));
    const own = programmes.length === 1 ? known[0] : null;
    return {
      done: taken('02', 'Credits'), now: taken('01', 'AttemptedCredits'),
      tracks: [...new Set(known.map((x) => (x?.Name || '').trim()).filter(Boolean))],
      programme: own ? { code: own.Short, name: own.Name, degree: own.ZzQualifications } : null,
      faculties: [...new Set(known.map((x) => facultyOf(x?.Short)).filter(Boolean))],
    };
  }

  async function studentName(language = 'HE') {
    const r = await rawFetch(`/sap/bc/ui2/start_up?sap-client=700&sap-language=${encodeURIComponent(language)}`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const { firstName: first, lastName: last, fullName } = await r.json();
    return title(first && last ? `${first} ${last}` : fullName || first || '');
  }

  // "הלימודים שלי": the study plan as SAP arranges it, per course and plan version.
  async function plan(sem) {
    sem = normSem(sem);
    const children = (parent) => get(`TreeOnUserDemandSet?${query({
      $filter: `${parent ? `ParentOtjid eq '${parent}' and ` : ''}Peryr eq '${sem.year}' and Perid eq '${sem.session}'`,
    })}`, USER);
    const out = {};
    let level = (await children('')).map((n) => ({ id: n.Otjid, open: n.HasChildren, version: n.Otjid, path: [] }));
    const seen = new Set();
    for (let depth = 0; level.length && depth < 7; depth++) {
      const next = [];
      const queue = level.filter((n) => n.open && !seen.has(n.version + n.id + n.path));
      queue.forEach((n) => seen.add(n.version + n.id + n.path));
      await Promise.all(Array.from({ length: 6 }, async () => {
        for (let n = queue.shift(); n; n = queue.shift()) {
          for (const c of await children(n.id)) {
            const name = String(c.Stext || '').replace(/\s+/g, ' ').trim();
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

  // The student's coming exams, midterms included, with the room SAP assigned.
  async function myExams(semesters) {
    const sems = (semesters || []).map(normSem);
    const [rows, ...booked] = await Promise.all([
      get(`ZCM_MB_C_ST_EXAMDATA?${query({})}`, BOOKING, LIVE),
      ...sems.map(async (s) => (await registered(s)).filter((c) => c.active).map((c) => ({ ...c, sem: s }))),
    ]);
    const mine = booked.flat();
    const known = new Set(rows.map((r) => r.Otjid));
    const extra = (await Promise.all(mine.map((c) => examRows(c.sem, c.id).then((x) => x.map((r) => ({ ...r, SMObjid: c.id })), () => [])))).flat()
      .filter((r) => !known.has(r.Otjid));
    const at = (d, time) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), ...time.split(':').map(Number));
    const today = now();
    return [...rows, ...extra].filter((r) => !r.ZzExamOfferParentGuid && Number(r.ExamDate?.match(/\d+/)?.[0])).map((r) => {
      const bookedRooms = rows.filter((x) => r.ZzExamOfferGuid && x.ZzExamOfferParentGuid === r.ZzExamOfferGuid && x.RoomName && x.ExamBookingStatus);
      const time = (bookedRooms[0] && hours(bookedRooms[0])) || hours(r);
      const day = date(r.ExamDate);
      return {
        id: r.Otjid, course: r.SMObjid, name: mine.find((c) => c.id === r.SMObjid)?.name || title(r.ZzSmName || r.Name),
        kind: r.Category, time, day: at(day, '00:00'), end: at(day, time?.to || '23:59'),
        rooms: bookedRooms.map((x) => ({ name: x.RoomName, extra: x.ZzExclusiveExtraTimeSt === 'X' })),
        signup: r.ZzOnlineRegPossible && r.ExamBookingStatus !== 'D' && Number(r.RegisDateEnd?.match(/\d+/)?.[0])
          ? { from: at(date(r.RegisDateStart), '00:00'), to: at(date(r.RegisDateEnd), '23:59') } : null,
      };
    }).filter((x, i, all) => x.end > today && all.findIndex((y) => y.id === x.id) === i)
      .sort((a, b) => a.day - b.day || (a.time?.from || '').localeCompare(b.time?.from || ''));
  }

  // Final-grade averages from the public histograms site the extension uses.
  async function grades(id) {
    if (!/^\d{8}$/.test(String(id))) return [];
    const hit = gradeCache.get(id);
    if (hit && now() - hit.at < 12 * 3600e3) return hit.value;
    let data = {};
    try {
      const r = await fetchImpl(`https://michael-maltsev.github.io/technion-histograms/${id}/index.min.json`, { headers: { Accept: 'application/json' } });
      if (r.status === 404) data = {};
      else if (!r.ok) throw new Error(`HTTP ${r.status}`);
      else data = await r.json();
    } catch { throw new Error('grades'); }
    const value = parseGrades(data);
    gradeCache.set(id, { at: now(), value });
    return value;
  }

  function parseGrades(data) {
    return Object.keys(data || {}).filter((k) => /^\d{6}$/.test(k)).sort().reverse().flatMap((k) => {
      const kind = ['Finals', 'Final_A', 'Exam_A'].find((c) => Number.parseFloat(data[k][c]?.average));
      if (!kind) return [];
      return [{
        semester: semesterName(k.slice(0, 4), SEASON[k.slice(4)]) || k, average: Number.parseFloat(data[k][kind].average),
        staff: (data[k].Staff || []).filter((p) => /מרצה/.test(p.title) && !/מתרגל/.test(p.title)).slice(0, 2).map((p) => p.name).join(' / '),
        kind: { Finals: '', Final_A: 'סופי מועד א', Exam_A: 'מבחן מועד א' }[kind],
      }];
    });
  }

  /* ----------------------------- actions ----------------------------- */

  async function token(base) {
    const r = await rawFetch(`${ODATA}${base}?sap-client=700&sap-language=HE`, { headers: { ...HEADERS, Accept: 'application/json', 'X-CSRF-Token': 'Fetch' } });
    const value = r.headers.get('x-csrf-token');
    if (!r.ok || !value) {
      if (r.status === 401 || (r.status >= 300 && r.status < 400)) {
        throw Object.assign(new Error('פג תוקף החיבור ל-SAP. יש להתחבר שוב.'), { status: 401, sessionExpired: true });
      }
      throw refusal('SAP לא אישר לשלוח פעולות כרגע. אפשר לרענן ולנסות שוב. לא נשלח דבר.');
    }
    return value;
  }

  async function send(method, base, path, { body, headers = {}, csrf = method !== 'GET' } = {}) {
    if (csrf) headers = { ...headers, 'X-CSRF-Token': await token(base) };
    if (body && typeof body !== 'string' && !Buffer.isBuffer(body)) {
      body = JSON.stringify(body);
      headers = { 'Content-Type': 'application/json', ...headers };
    }
    let r, text;
    try {
      r = await rawFetch(ODATA + base + path, { method, body, headers: { ...HEADERS, Accept: 'application/json', ...headers } });
      text = await r.text();
    } catch (e) {
      if (e.sessionExpired) throw e;
      throw new Error('לא התקבלה תשובה מ-SAP. ייתכן שהפעולה בוצעה, לכן כדאי לבדוק את המצב לפני ניסיון נוסף.');
    } finally { forget(); }
    // The Technion's firewall answers with a page of its own, marked as a success.
    if (/Request Rejected/i.test(text)) throw refusal('חומת האש של הטכניון חסמה את הפעולה, והיא לא הגיעה ל-SAP. לא השתנה דבר.');
    const json = parseJson(text);
    if (r.status === 401 || (r.status >= 300 && r.status < 400)) {
      throw Object.assign(new Error('פג תוקף החיבור ל-SAP. יש להתחבר שוב.'), { status: 401, sessionExpired: true });
    }
    if (!r.ok) throw refusal(json?.error?.message?.value);
    if (/text\/html/.test(r.headers.get('content-type') || '')) {
      throw new Error('התקבל דף במקום תשובה מ-SAP. ייתכן שהחיבור פג, לכן כדאי לרענן ולבדוק את המצב לפני ניסיון נוסף.');
    }
    // SAP reports refusals of bookings in a header of a successful answer.
    const rawMsg = headerText(r.headers.get('sap-message') || '');
    const message = parseJson(rawMsg);
    const all = message ? [message, ...(message.details || [])] : [];
    const failed = all.filter((m) => m.severity === 'error').map((m) => m.message);
    if (failed.length) throw refusal([...new Set(failed)].join('\n'));
    const d = json?.d || {};
    if (d.ErrorType === 'E') throw refusal(d.ErrorMsg || d.ErrorMessage);
    return {
      d, text,
      warning: [...new Set(all.filter((m) => m.severity === 'warning').map((m) => m.message))].join('\n'),
    };
  }

  const quoted = (o) => query(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : v.raw])));
  const raw = (text) => ({ raw: text });
  const guid = (id) => {
    if (!/^[0-9a-f-]{32,36}$/i.test(id || '')) throw refusal('חסר מזהה של הרישום ב-SAP. אפשר לרענן ולנסות שוב. לא נשלח דבר.');
    return `guid'${id}'`;
  };

  async function student(sem) {
    sem = normSem(sem);
    const rows = await get(`ZCM_MB_C_STUDENT_REGISTRATION?${query({ $filter: `AcadYear eq '${sem.year}' and AcadSession eq '${sem.session}'` })}`, BOOKING, 0);
    // SAP's screen asks which programme to register in. Never guess it.
    const programmes = [...new Map(rows.map((r) => [r.SCObjid, r])).values()];
    if (!programmes.length) throw refusal('לפי SAP אין לך תוכנית לימודים פעילה בסמסטר הזה, ולכן אי אפשר להירשם. לא נשלח דבר.');
    if (programmes.length > 1) throw refusal('יש לך יותר מתוכנית לימודים אחת, והרישום דורש לבחור ביניהן. SuperSap עוד לא תומך בזה. לא נשלח דבר.');
    return { st_id: programmes[0].STObjid, sc_id: programmes[0].SCObjid.trim().replace(/^SC/, '') };
  }

  // The same rule check SAP runs before a registration. Returns a warning to confirm, or ''.
  async function checkRegister(sem, id) {
    sem = normSem(sem);
    const who = await student(sem);
    const { d } = await send('GET', BOOKING, `CheckRequestWarningRules?${quoted({ sm_id: id, peryr: sem.year, perid: sem.session, ...who })}`);
    const rule = d.CheckRequestWarningRules || d.results?.[0] || d;
    if (rule.Rule_Result === 'E') throw refusal(rule.Messages);
    return rule.Rule_Result === 'W' ? rule.Messages : '';
  }

  async function register(sem, id, key) {
    sem = normSem(sem);
    const who = await student(sem);
    const stamp = raw(`datetime'${new Date().toISOString().slice(0, 19)}'`);
    const { warning } = await send('GET', BOOKING, `CreateBookingRequest?${quoted({
      ...who, sm_id: id, se_id: key, peryr: sem.year, perid: sem.session, reason_id: '', start_date: stamp, end_date: stamp,
      hospital_code: '', department_code: '', sel_as_el: raw('false'), non_aff_hospital: '', duration: '', clinical_round: '',
    })}`);
    return warning;
  }

  const cancel = async (request) => (await send('GET', BOOKING, `CancelModuleBookingStudent?${quoted({ request_id: raw(guid(request)) })}`)).warning;

  async function switchGroup(groupRequest, key) {
    const path = `ZCM_MB_C_EVENT_T(${guid(groupRequest)})`;
    const current = await one(`${path}?${query({})}`, BOOKING);
    const etag = current.__metadata?.etag;
    return (await send('POST', BOOKING, `${path}?sap-client=700`, {
      body: { smoffer_otjid: `SE${key}` },
      headers: { 'X-HTTP-Method': 'MERGE', ...(etag ? { 'If-Match': etag } : {}) },
    })).warning;
  }

  // ---- "פריטים שנבחרו" ----
  const pin = (sem, id) => send('POST', USER, 'MerklistSet?sap-client=700', {
    body: { Peryr: String(sem.year), Perid: String(sem.session), SmOtjid: `SM${id}`, EOtjid: '0', CeOtjid: '0', CeOfferno: '' },
  });

  async function remove(base, refs) {
    const part = (ref) => ['--change', 'Content-Type: application/http', 'Content-Transfer-Encoding: binary', '', `DELETE ${ref}?sap-client=700 HTTP/1.1`, 'Accept: application/json', 'Accept-Language: he', '', ''];
    const body = ['--batch', 'Content-Type: multipart/mixed; boundary=change', '', ...refs.flatMap(part), '--change--', '', '--batch--', ''].join('\r\n');
    const { text } = await send('POST', base, '$batch?sap-client=700', {
      body, headers: { Accept: 'multipart/mixed', 'Content-Type': 'multipart/mixed; boundary=batch' },
    });
    const answers = [...text.matchAll(/HTTP\/1\.1 (\d{3})/g)].map((m) => Number(m[1]));
    if (answers.some((status) => status >= 400)) throw refusal(parseJson(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))?.error?.message?.value);
    if (!answers.length) throw new Error('SAP לא אישר את הפעולה. כדאי לבדוק את המצב לפני ניסיון נוסף.');
  }

  async function unpin(sem, id) {
    sem = normSem(sem);
    const find = async () => { forget(); return (await pinned(sem)).find((p) => p.id === id)?.refs || []; };
    const refs = await find();
    if (refs.length) await remove(USER, refs);
    if ((await find()).length) throw refusal('SAP קיבל את הבקשה, אבל הקורס עדיין נעוץ.');
  }

  // IADHB withdraws a request, IADHA accepts SAP's decision.
  const decide = (row, action) => send('PUT', 'sap/GFD_CONFIG_SRV/', `GFD_FormSubmissionCollection(ContextId='${row.context}',ExtendedId='',FormSubmId='${row.id}')?sap-client=700`,
    { body: { ContextId: row.context, FormSubmId: row.id, FormId: row.form, ExtendedId: '', Action: action } });

  return {
    semesters, courses, groups, exams, examTimes, myExams, rooms, grades, registered, places, pinned, windows,
    requests, request, credits, studentName, plan, checkRegister, register, cancel, switchGroup, pin, unpin, decide,
    wake, forget, rawFetch, jar,
  };
}

module.exports = { createSapClient, createCookieJar, query, times, semesterName, DAYS, LIVE };
