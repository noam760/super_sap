// The calls that change something in SAP, taken from the source of SAP's own screens.
// Rules for this file:
//  - each function is called only after the student confirmed that exact action;
//  - nothing is retried, because a lost answer does not mean the action failed;
//  - SAP's own refusal is passed on word for word.
// Adds to globalThis.CrackPieApi: register, cancel, switchGroup, pin, unpin,
// requestTypes, openForm, options, submitForm, upload, uploadMissing, sendMissing,
// decide, guests, carTypes, invite, fileDegree.
(() => {
  const { ODATA, BOOKING, USER, REQUESTS, DEGREE, HEADERS, query, get, one, forget, list, moment } = CrackPieApi.internal;
  const FORMS = 'sap/GFD_CONFIG_SRV/';
  const GUESTS = 'sap/ZPM_CAR_VISITORS_SRV/';

  const LOST = 'לא התקבלה תשובה מ-SAP. ייתכן שהפעולה בוצעה, לכן כדאי לבדוק את המצב לפני ניסיון נוסף.';
  // `sap` marks a refusal by SAP; without it we do not know whether the action went through.
  const refusal = (text) => Object.assign(new Error(text || 'SAP דחה את הפעולה בלי הסבר.'), { sap: true });
  // Header text arrives as single bytes when SAP does not escape its Hebrew.
  const header = (text) => (/[\x80-\xff]/.test(text) && !/[^\0-\xff]/.test(text) ? new TextDecoder().decode(Uint8Array.from(text, (c) => c.charCodeAt(0))) : text);
  const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };

  // What is read before anything is sent. When SAP does not answer, it is certain that nothing changed.
  const before = (load) => load.catch((e) => { throw e.sap ? e : refusal('SAP לא ענה, ולכן לא נשלח דבר. אפשר לנסות שוב.'); });
  async function token(base) {
    const r = await before(fetch(`${ODATA}${base}?sap-client=700`, { headers: { ...HEADERS, Accept: 'application/json', 'X-CSRF-Token': 'Fetch' }, signal: AbortSignal.timeout(90e3) }));
    const value = r.headers.get('x-csrf-token');
    if (!r.ok || !value) throw refusal('SAP לא אישר לשלוח פעולות כרגע. אפשר לרענן את הפורטל ולנסות שוב. לא נשלח דבר.');
    return value;
  }

  async function send(method, base, path, { body, headers = {}, csrf = method !== 'GET' } = {}) {
    if (csrf) headers = { ...headers, 'X-CSRF-Token': await token(base) };
    if (body && !(body instanceof Blob)) { body = JSON.stringify(body); headers = { 'Content-Type': 'application/json', ...headers }; }
    let r, text;
    try {
      r = await fetch(ODATA + base + path, { method, body, cache: 'no-store', headers: { ...HEADERS, Accept: 'application/json', ...headers }, signal: AbortSignal.timeout(180e3) });
      text = await r.text();
    } catch {
      throw new Error(LOST);
    } finally { forget(); }
    // The Technion's firewall answers with a page of its own, marked as a success.
    if (/Request Rejected/i.test(text)) throw refusal('חומת האש של הטכניון חסמה את הפעולה, והיא לא הגיעה ל-SAP. לא השתנה דבר.');
    const json = parse(text);
    const why = json?.error?.message?.value;
    if (r.status >= 500 && !why) throw new Error(LOST); // a server on the way gave up waiting, and SAP itself said nothing
    if (!r.ok) throw refusal(why);
    if (/text\/html/.test(r.headers.get('content-type'))) throw new Error('התקבל דף במקום תשובה מ-SAP. ייתכן שהחיבור פג, לכן כדאי לרענן ולבדוק את המצב לפני ניסיון נוסף.');
    // SAP reports refusals of bookings in a header of a successful answer.
    const message = parse(header(r.headers.get('sap-message') || ''));
    const all = message ? [message, ...(message.details || [])] : [];
    const failed = all.filter((m) => m.severity === 'error').map((m) => m.message);
    if (failed.length) throw refusal([...new Set(failed)].join('\n'));
    const d = json?.d || {};
    if (d.ErrorType === 'E') throw refusal(d.ErrorMsg || d.ErrorMessage);
    return { d, text, warning: [...new Set(all.filter((m) => m.severity === 'warning').map((m) => m.message))].join('\n') };
  }

  const quoted = (o) => query(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : v.raw])));
  const raw = (text) => ({ raw: text });
  const guid = (id) => {
    if (!/^[0-9a-f-]{32,36}$/i.test(id || '')) throw refusal('חסר מזהה של הרישום ב-SAP. אפשר לרענן ולנסות שוב. לא נשלח דבר.');
    return `guid'${id}'`;
  };

  // ---- course registration ----
  async function student(sem) {
    const rows = await before(get(`ZCM_MB_C_STUDENT_REGISTRATION?${query({ $filter: `AcadYear eq '${sem.year}' and AcadSession eq '${sem.session}'` })}`, BOOKING, 0));
    // SAP's screen asks which programme to register in. Never guess it.
    const programmes = [...new Map(rows.map((r) => [r.SCObjid, r])).values()];
    if (!programmes.length) throw refusal('לפי SAP אין לך תוכנית לימודים פעילה בסמסטר הזה, ולכן אי אפשר להירשם. לא נשלח דבר.');
    if (programmes.length > 1) throw refusal('יש לך יותר מתוכנית לימודים אחת, והרישום דורש לבחור ביניהן. CrackPie עוד לא תומך בזה. לא נשלח דבר.');
    return { st_id: programmes[0].STObjid, sc_id: programmes[0].SCObjid.trim().replace(/^SC/, '') };
  }

  // The same rule check SAP runs before a registration. Returns a warning to confirm, or ''.
  async function checkRegister(sem, id) {
    const who = await student(sem);
    const { d } = await before(send('GET', BOOKING, `CheckRequestWarningRules?${quoted({ sm_id: id, peryr: sem.year, perid: sem.session, ...who })}`));
    const rule = d.CheckRequestWarningRules || d.results?.[0] || d;
    if (rule.Rule_Result === 'E') throw refusal(rule.Messages);
    return rule.Rule_Result === 'W' ? rule.Messages : '';
  }

  async function register(sem, id, key) {
    const who = await student(sem);
    const now = raw(`datetime'${new Date().toISOString().slice(0, 19)}'`);
    const { warning } = await send('GET', BOOKING, `CreateBookingRequest?${quoted({
      ...who, sm_id: id, se_id: key, peryr: sem.year, perid: sem.session, reason_id: '', start_date: now, end_date: now,
      hospital_code: '', department_code: '', sel_as_el: raw('false'), non_aff_hospital: '', duration: '', clinical_round: '',
    })}`);
    return warning;
  }

  const cancel = async (request) => (await send('GET', BOOKING, `CancelModuleBookingStudent?${quoted({ request_id: raw(guid(request)) })}`)).warning;

  async function switchGroup(groupRequest, key) {
    const path = `ZCM_MB_C_EVENT_T(${guid(groupRequest)})`;
    const now = await before(one(`${path}?${query({})}`, BOOKING));
    const etag = now.__metadata?.etag;
    return (await send('POST', BOOKING, `${path}?sap-client=700`, { body: { smoffer_otjid: `SE${key}` }, headers: { 'X-HTTP-Method': 'MERGE', ...(etag ? { 'If-Match': etag } : {}) } })).warning;
  }

  // ---- "פריטים שנבחרו" ----
  const pin = (sem, id) => send('POST', USER, 'MerklistSet?sap-client=700', { body: { Peryr: sem.year, Perid: sem.session, SmOtjid: `SM${id}`, EOtjid: '0', CeOtjid: '0', CeOfferno: '' } });
  // The Technion's firewall blocks DELETE requests. SAP's own page wraps them in a $batch, and so do we.
  async function remove(base, refs) {
    const part = (ref) => ['--change', 'Content-Type: application/http', 'Content-Transfer-Encoding: binary', '', `DELETE ${ref}?sap-client=700 HTTP/1.1`, 'Accept: application/json', 'Accept-Language: he', '', ''];
    const body = ['--batch', 'Content-Type: multipart/mixed; boundary=change', '', ...refs.flatMap(part), '--change--', '', '--batch--', ''].join('\r\n');
    const { text } = await send('POST', base, '$batch?sap-client=700', { body: new Blob([body]), headers: { Accept: 'multipart/mixed', 'Content-Type': 'multipart/mixed; boundary=batch' } });
    const answers = [...text.matchAll(/HTTP\/1\.1 (\d{3})/g)].map((m) => Number(m[1]));
    if (answers.some((status) => status >= 400)) throw refusal(parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))?.error?.message?.value);
    if (!answers.length) throw new Error('SAP לא אישר את הפעולה. כדאי לבדוק את המצב לפני ניסיון נוסף.');
  }
  async function unpin(sem, id) {
    const find = async () => { forget(); return (await CrackPieApi.pinned(sem)).find((p) => p.id === id)?.refs || []; };
    const refs = await before(find());
    if (refs.length) await remove(USER, refs);
    if ((await find().catch(() => { throw new Error(LOST); })).length) throw refusal('SAP קיבל את הבקשה, אבל הקורס עדיין נעוץ.');
  }

  // ---- requests: SAP describes each form as data, so it can be drawn here ----
  async function requestTypes() {
    const rows = await get(`ReqConfigSet?${query({ $filter: "AppId eq '01'" })}`, REQUESTS);
    return rows.filter((r) => r.CreateOptionInd === 'X').map((r) => ({ context: r.ContextId, name: r.ContextDesc.trim(), files: r.AttachmentRequired === 'X', period: r.IntermedPageRequired === 'X' }))
      .sort((a, b) => a.name.localeCompare(b.name, 'he'));
  }
  const periods = async (context) => (await get(`AcademicPeriodSet?${query({ $filter: `ContextId eq '${context}'` })}`, REQUESTS))
    .map((p) => ({ key: p.YearSession, name: p.YearSessionText.replaceAll('|', ' ').replace(/\s+/g, ' ') }));

  // Reading a form is a POST in SAP, but nothing is filed by it, so a lost answer is harmless.
  const reading = (load) => load.catch((e) => { throw e.sap ? e : refusal('SAP לא ענה כשפתחתי את הטופס. לא הוגש דבר, ואפשר לנסות שוב.'); });
  const submission = (body) => send('POST', FORMS, 'GFD_FormSubmissionCollection?sap-client=700&sap-language=HE', { body });

  // Opening a form asks SAP which form applies to the student, as its own screen does.
  // Nothing is filed until submitForm.
  async function openForm(type, period) {
    const context = type.context;
    const { d } = await reading(submission({ ContextId: context, Action: 'REDIR', FormSubmId: 'NEW',
      ...(period ? { ExtendedId: '', Content: JSON.stringify([{ CONFIG_MAPPING: '', PARAM: 'YearSession', PARAMVALUE: period, PARAMTYPE: 'DD' }]) } : {}) }));
    const id = (d.RedirectUrl || '').split('#')[1]?.split('/').pop();
    if (!id) throw refusal(d.ErrorMsg || 'SAP לא מציע לך כרגע טופס לבקשה הזאת.');
    const [form, start] = await Promise.all([
      one(`GFD_ApplicantFormSet(FormId='${id}',ExtendedId='NEW',ContextId='${context}',Objectid='${id}',UserRole='AP',VersionNum='')?${query({})}`, FORMS),
      one(`GFD_FormSubmissionCollection(ContextId='${context}',ExtendedId='',FormSubmId='NEW')?${query({})}`, FORMS)]);
    if (start.ErrorType === 'E') throw refusal(start.ErrorMsg);
    const content = parse(form.FormContent) || {};
    const sections = (content.HE || content.EN || Object.values(content)[0])?.section || [];
    if (content.HE && content.EN) globalThis.CrackPieTongue?.both(content.HE, content.EN); // SAP keeps the form in both languages
    const groups = sections.flatMap((s) => s.groups || []).map((g) => ({ title: g.title || '', questions: g.question || [] }));
    const questions = groups.flatMap((g) => g.questions);
    for (const [field, values] of [['fieldName', parse(start.Content)], ['id', parse(start.CustomContent)]]) {
      for (const v of values || []) {
        const q = questions.find((x) => x[field] === v.PARAM && (field === 'id' || x.ConfigMapping === v.CONFIG_MAPPING));
        if (q && v.PARAMVALUE) q.value = String(v.PARAMVALUE).trim();
      }
    }
    const files = type.files ? parse((await reading(submission({ ContextId: context, FormId: id, ExtendedId: ' ', FormSubmId: 'NEW', Action: '07' }))).d.DocQuestion) || [] : [];
    return { context, id, name: type.name, groups, questions, files: files.map((f) => ({ id: f.DOC_TYPE, text: f.TEXT, must: f.MANDATORY === 'X', number: f.DOC_ID || '', name: f.FILE_NAME || '', version: f.DOC_VERSION || '' })) };
  }

  // Values of a list. Some lists depend on what was chosen in another one.
  async function options(form, q, parent) {
    if (q.F4availabl !== 'X') return (q.domain || []).map((x) => ({ key: x.key ?? x.id, name: x.value || x.key }));
    const on = parent ? ` and DependentField eq '${parent.FieldName}' and DependFieldValue eq '${String(parent.value).replaceAll("'", "''")}'` : '';
    const rows = await get(`GFD_DomainCollection?${query({ $filter: `TabName eq '${q.TabName}' and FieldName eq '${q.FieldName}' and ContextId eq '${form.context}'${on} and FormId eq '${form.id}'` })}`, FORMS, 0);
    return rows.map((r) => ({ key: r.Key, name: r.Value || r.Key })).filter((o) => o.key);
  }

  const seen = (q) => q.visible === true;
  function submitForm(form) {
    const content = [], custom = [];
    for (const q of form.questions.filter(seen)) {
      if (!q.brandNewQuestion) content.push({ CONFIG_MAPPING: q.ConfigMapping, PARAM: q.fieldName, PARAMVALUE: q.value, PARAMTYPE: q.type });
      else if (/^(TB|TA|DF|DD)$/.test(q.type)) custom.push({ PARAM: q.id, PARAMVALUE: q.value, PARAMTYPE: q.type });
      else if (/^RB2?$/.test(q.type)) for (const o of q.domain || []) if ((o.key ?? o.id) === q.value) custom.push({ PARAM: q.id, PARAMVALUE: o.id, PARAMTYPE: q.type });
    }
    return submission({
      ProcedureId: '', CourseOffering: '', ObjectIds: '', PrevDecisionid: '', ContextId: form.context, FormId: form.id, ExtendedId: '', FormSubmId: 'NEW', Action: 'IADH2',
      CustomContent: JSON.stringify(custom), Content: JSON.stringify(content), ReuseContent: '[]',
      DocContent: JSON.stringify(form.files.map((f) => ({ QUESTION: f.id, DOC_TYPE: f.id, DOC_ID: f.number, DOC_VERSION: f.version, TEXT: f.text, FILE_NAME: f.name }))),
    });
  }

  const slug = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join('||');
  async function store(base, set, file, about) {
    const { d } = await send('POST', base, `${set}?sap-client=700`, { body: file, headers: { 'Content-Type': file.type || 'application/octet-stream', slug: slug({ FileName: encodeURIComponent(file.name), ...about }) } });
    if (!d.FileNumber) throw refusal(d.ErrorMessage || 'SAP לא קיבל את הקובץ.');
    return { number: d.FileNumber, name: d.FileName || file.name, version: d.DocVer || '' };
  }
  const upload = async (form, f, file) => Object.assign(f, await store(FORMS, 'GFD_FileSet', file,
    { FormSubmId: '', ContextId: form.context, QuestionId: f.id, DocType: f.id, FileNumber: f.number, DocVer: f.version, Scenario: 'Upload' }));

  // Documents SAP still waits for in a request that was already filed.
  const uploadMissing = async (row, f, file) => Object.assign(f, await store(REQUESTS, 'RequiredDocSet', file,
    { FormSubmId: row.id, ContextId: row.context, QuestionId: f.fileType, DocType: f.fileType, FileNumber: f.number, DocVer: f.version, Scenario: f.fileType ? 'R' : 'Upload' }), { status: '03', file: file.name });
  const sendMissing = (row, files) => submission({ ContextId: row.context, FormId: row.form, FormSubmId: row.id, ExtendedId: '', Action: row.code, CustomContent: '', Content: '',
    DocContent: JSON.stringify(files.filter((f) => f.number && f.status !== '02').map((f) => ({ QUESTION: f.id, DOC_TYPE: f.fileType, DOC_ID: f.number, DOC_ID2: f.decision, DOC_VERSION: f.version, DOC_PART: '', TEXT: f.name, FILE_NAME: f.file }))) });

  // IADHB withdraws a request, IADHA accepts SAP's decision.
  const decide = (row, action) => send('PUT', FORMS, `GFD_FormSubmissionCollection(ContextId='${row.context}',ExtendedId='',FormSubmId='${row.id}')?sap-client=700`,
    { body: { ContextId: row.context, FormSubmId: row.id, FormId: row.form, ExtendedId: '', Action: action } });

  // ---- requests to add or substitute courses in the degree ----
  // As in SAP's own screens: with a file the request travels in its "slug" header, and without one in CreateRequest.
  // Each item is { from: [courses to be replaced], to: [courses] }; only 'substitute' has a "from".
  function fileDegree(kind, { programme, comment, items, file }) {
    const keys = (all) => all.map((c) => c.key), add = kind === 'add';
    const about = JSON.stringify({ decisionId: '', fileName: file?.name || '', scObjid: programme, comment, ...(add ? { modules: items.flatMap((i) => keys(i.to)) }
      : { items: items.map((i) => ({ substitutionRelationType: i.from.length > 1 ? 'N1' : i.to.length > 1 ? '1N' : '11', modulesFrom: keys(i.from), modulesTo: keys(i.to) })) }) });
    if (!file) return send('POST', DEGREE[kind], `CreateRequest?${quoted({ [add ? 'Additions' : 'Substitutions']: about })}`);
    return send('POST', DEGREE[kind], `${add ? 'Consideration' : 'Substitution'}DocumentSet?sap-client=700`, { body: file, headers: { 'Content-Type': file.type || 'application/octet-stream', slug: encodeURI(about) } });
  }

  // ---- guests ----
  async function guests() {
    const day = (offset) => `${new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10)}T02:00:00`;
    const [host, rows] = await Promise.all([get(`CarStartEntitySet?${query({})}`, GUESTS, 0),
      get(`CarShowVisitorEntitySet?${query({ $filter: `FromDate eq datetime'${day(-180)}' and ToDate eq datetime'${day(90)}'` })}`, GUESTS, 0)]);
    const time = (t) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?/.exec(t || ''); return m ? `${(m[1] || '0').padStart(2, '0')}:${(m[2] || '0').padStart(2, '0')}` : ''; };
    return {
      blocked: (host[0]?.Message || '').trim(), kind: host[0]?.EmpType || '', hours: host[0]?.EmpType === 'S' && /UG|DM/.test(host[0]?.PopType) && host[0]?.HostOrgCode !== '00000027',
      list: rows.map((r) => ({ number: r.NotifNumber, name: r.VisitorName || r.VisitName || '', phone: r.VisitorPhone, mail: r.VisitorMail, car: r.CarNumber, type: r.CarType, color: r.CarColor,
        note: r.Note, place: r.Location, at: moment(r.ArrivalDate) || new Date(0), time: time(r.ArrivalTime), status: r.Status || '', parking: r.ParkingCode || '', medical: r.Qmart === 'YM' })).sort((a, b) => b.at - a.at),
    };
  }
  const carTypes = async () => (await get(`CarTypeListEntitySet?${query({ $filter: "Spras eq 'B'" })}`, GUESTS)).map((r) => r.TypeName);

  // The registry adds the country and spells some makes differently from SAP's list.
  const MAKES = { 'אאודי': 'אודי', 'מזדה': 'מאזדה', 'וולבו': 'וולוו', 'קיה': 'קאיה', 'ניסאן': 'ניסן', 'ב מ וו': 'ב.מ.וו', 'קאדילאק': 'קאדילק', 'סאנגיונג': 'סאניונג', 'אלפא רומיאו': 'אלפא רומאו', "ג'ילי": 'גיילי' };
  function make(text, known) {
    const name = (text || '').trim();
    const alias = Object.keys(MAKES).find((k) => name.startsWith(k));
    if (alias) return MAKES[alias];
    const listed = known.filter((k) => k && name.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    return (listed || name.split(' ').slice(0, -1).join(' ') || name).slice(0, 20);
  }
  // Resolves to null when the car is not in the registry.
  async function car(number, known) {
    const { data, error } = await chrome.runtime.sendMessage({ type: 'crackpie:car', number });
    if (error) throw new Error('car');
    if (!data) return null;
    const colour = /לא ידוע/.test(data.tzeva_rechev || '') ? '' : (data.tzeva_rechev || '').trim();
    return { type: make(data.tozeret_nm, known), model: (data.kinuy_mishari || '').trim(), color: colour.length > 10 ? colour.slice(0, 11).replace(/\s+\S*$/, '').slice(0, 10) : colour };
  }

  async function invite(g) {
    const [y, m, d] = g.day.split('-').map(Number);
    const [hour, minute] = g.time.split(':');
    const body = { CarNumber: g.car, VisitorName: g.name, CarType: g.type, CarColor: g.color, VisitorPhone: g.phone, VisitorMail: g.mail, Note: g.note, Location: g.place,
      SendMail: g.sendMail, SendAppointment: g.sendAppointment, ArrivalDate: `/Date(${Date.UTC(y, m - 1, d, 16)})/`, ArrivalTime: `PT${hour}H${minute}M00S`, ParkingCode: g.number && g.medical ? g.parking : '' };
    const { d: answer } = await (g.number
      ? send('POST', GUESTS, 'CarUpdateVisitorEntitySet?sap-client=700', { body: { ...body, NotifNumber: g.number } })
      : send('POST', GUESTS, 'CarAddNewVisitorEntitySet?sap-client=700', { body: { ...body, SelectionType: 'T', DaysRange: 1 } }));
    if (answer.Message) throw refusal(answer.Message);
  }

  Object.assign(CrackPieApi, { checkRegister, register, cancel, switchGroup, pin, unpin, requestTypes, periods, openForm, options, submitForm, upload, uploadMissing, sendMissing, decide, guests, carTypes, car, invite, fileDegree });
})();
