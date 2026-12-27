'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createSapClient, createCookieJar } = require('../lib/sap-client');
const { jsonResponse } = require('./helpers');

const ORIGIN = 'https://sap.test';
const SEM = { id: '2026-200', year: '2026', session: '200', begin: new Date(Date.UTC(2026, 9, 18)), end: new Date(Date.UTC(2027, 0, 22)) };

function mockFetch(handler) {
  const calls = [];
  const fn = async (url, opts = {}) => {
    const brief = {
      url: String(url), method: (opts.method || 'GET').toUpperCase(), headers: { ...(opts.headers || {}) },
      body: opts.body, redirect: opts.redirect,
    };
    calls.push(brief);
    const out = await handler(brief, calls);
    return out instanceof Response ? out : new Response('', { status: 404 });
  };
  fn.calls = calls;
  return fn;
}

function hdr(brief, name) {
  const key = Object.keys(brief.headers).find((k) => k.toLowerCase() === name.toLowerCase());
  return key ? brief.headers[key] : undefined;
}

/* ------------------------------ cookie jar ------------------------------ */

test('cookie jar absorbs, rotates and drops cookies and reports changes', () => {
  const changes = [];
  const jar = createCookieJar('A=1; B=2', (h) => changes.push(h));
  assert.equal(jar.header(), 'A=1; B=2');
  assert.deepEqual(changes, ['A=1; B=2']);

  jar.absorb('C=3');
  assert.equal(jar.header(), 'A=1; B=2; C=3');
  changes.length = 0;

  const res = new Response('', { headers: [
    ['set-cookie', 'A=10; Path=/; HttpOnly'],
    ['set-cookie', 'B=; Max-Age=0; Path=/'],
    ['set-cookie', 'D=4; Path=/'],
  ] });
  jar.absorbResponse(res);
  assert.equal(jar.header(), 'A=10; C=3; D=4');
  assert.deepEqual(changes, ['A=10; C=3; D=4']);

  jar.absorb('A=10'); // no change → no callback
  assert.equal(changes.length, 1);
});

test('client sends stored cookies and hands rotated cookies to onCookies', async () => {
  const rotated = [];
  const fetcher = mockFetch(async (brief, calls) => {
    if (calls.length === 1) {
      return new Response('ok', { headers: [
        ['set-cookie', 'SAP_SESSION=new; Path=/; HttpOnly'],
        ['set-cookie', 'EXTRA=1; Path=/'],
      ] });
    }
    return new Response('ok');
  });
  const client = createSapClient({
    origin: ORIGIN, cookies: 'SAP_SESSION=old; OTHER=x', fetchImpl: fetcher,
    onCookies: (c) => rotated.push(c),
  });
  assert.deepEqual(rotated, ['SAP_SESSION=old; OTHER=x']);

  const r = await client.rawFetch('/sap/test', { headers: { Accept: 'text/plain' } });
  assert.equal(r.status, 200);
  assert.equal(fetcher.calls[0].url, `${ORIGIN}/sap/test`);
  assert.equal(fetcher.calls[0].method, 'GET');
  assert.equal(hdr(fetcher.calls[0], 'Cookie'), 'SAP_SESSION=old; OTHER=x');
  assert.equal(hdr(fetcher.calls[0], 'Accept'), 'text/plain');
  assert.equal(fetcher.calls[0].redirect, 'manual');
  assert.match(hdr(fetcher.calls[0], 'User-Agent'), /Chrome/);
  assert.equal(rotated.at(-1), 'SAP_SESSION=new; OTHER=x; EXTRA=1');

  await client.rawFetch('/sap/test2');
  assert.equal(hdr(fetcher.calls[1], 'Cookie'), 'SAP_SESSION=new; OTHER=x; EXTRA=1');
});

/* --------------------------------- reads -------------------------------- */

test('semesters parses OData dates, names them and picks the current one', async () => {
  const row = (year, session, begin, end) => ({
    PiqYear: String(year), PiqSession: String(session), Begda: `/Date(${begin})/`, Endda: `/Date(${end})/`,
  });
  const fetcher = mockFetch(async (brief) => {
    assert.match(brief.url, /\/sap\/opu\/odata\/sap\/Z_CM_EV_CDIR_DATA_SRV\/SemesterSet\?/);
    return jsonResponse({ d: { results: [
      row(2025, 200, Date.UTC(2025, 9, 1), Date.UTC(2026, 0, 20)),
      row(2026, 200, Date.UTC(2026, 9, 18), Date.UTC(2027, 0, 22)),
      row(2026, 201, Date.UTC(2027, 1, 15), Date.UTC(2027, 5, 20)),
    ] } });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher, now: () => Date.UTC(2026, 10, 1) });
  const sems = await client.semesters();
  assert.deepEqual(sems.list.map((s) => [s.id, s.name]), [
    ['2025-200', 'חורף 2025-26'], ['2026-200', 'חורף 2026-27'], ['2026-201', 'אביב 2027'],
  ]);
  assert.equal(sems.current, '2026-200');
  assert.equal(sems.list[0].begin.getTime(), Date.UTC(2025, 9, 1));

  const before = fetcher.calls.length;
  await client.semesters();
  assert.equal(fetcher.calls.length, before, 'catalogue reads are cached');
});

test('groups parses events, meeting times, rooms and staff; exceptions are ignored', async () => {
  const fetcher = mockFetch(async (brief) => {
    assert.match(brief.url, /SmObjectSet\(Otjid='SM010400',Peryr='2026',Perid='200',ZzCgOtjid='',ZzPoVersion='',ZzScOtjid=''\)\/SeObjectSet\?/);
    return jsonResponse({ d: { results: [
      {
        Otjid: 'SE20001', ZzSeSeqnr: '02',
        EObjectSet: { results: [
          {
            CategoryText: 'הרצאה', Name: '', RoomText: '001-2',
            ScheduleSummary: 'יום שני 10:30-12:30, יום רביעי 10:30-11:30',
            Persons: { results: [{ Title: 'ד"ר', FirstName: 'דנה', LastName: 'כהן' }, { Title: '-', FirstName: '', LastName: '' }] },
          },
          { CategoryText: 'תרגול', RoomText: '010-3', ScheduleSummary: 'יום חמישי 14:30-15:30', Persons: { results: [] } },
        ] },
      },
      {
        Otjid: 'SE10001', ZzSeSeqnr: '1',
        EObjectSet: { results: [{ CategoryText: 'הרצאה', RoomText: '', ScheduleSummary: 'יוצא מן הכלל: יום שישי 08:30-10:30', Persons: { results: [] } }] },
      },
    ] } });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const groups = await client.groups(SEM, '010400');
  assert.deepEqual(groups.map((g) => [g.group, g.key]), [['1', '10001'], ['2', '20001']]);

  const g2 = groups[1];
  assert.equal(g2.events.length, 2);
  assert.equal(g2.events[0].type, 'הרצאה');
  assert.equal(g2.events[0].room, '001-2');
  assert.deepEqual(g2.events[0].staff, ['ד"ר דנה כהן']);
  assert.deepEqual(g2.events[0].times, [
    { day: 1, from: '10:30', to: '12:30' },
    { day: 3, from: '10:30', to: '11:30' },
  ]);
  assert.deepEqual(groups[0].events[0].times, []);
});

test('exams and examTimes parse dates, hours, midterms and skip parent offer rows', async () => {
  const day = (ms) => new Date(ms).toLocaleDateString('he-IL', { timeZone: 'UTC' });
  const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const rows = [
    { Otjid: 'E1', CategoryCode: 'FI', Category: 'מועד א', ExamDate: '/Date(1790000000000)/', ExamBegTime: 'PT09H00M00S', ExamEndTime: 'PT12H00M00S' },
    { Otjid: 'E2', CategoryCode: 'FB', Category: 'מועד ב', ExamDate: '/Date(1795000000000)/', ExamBegTime: 'PT09H00M00S', ExamEndTime: 'PT09H00M00S' },
    { Otjid: 'E3', CategoryCode: 'M1', Category: 'בוחן אמצע', ExamDate: '/Date(1780000000000)/', ExamBegTime: 'PT14H30M00S', ExamEndTime: 'PT16H00M00S' },
    // a room offer that belongs to another exam: not a separate exam
    { Otjid: 'E4', CategoryCode: 'FI', Category: 'מועד א', ExamDate: '/Date(1790000000000)/', ZzExamOfferParentGuid: 'P1', ExamBegTime: 'PT09H00M00S', ExamEndTime: 'PT12H00M00S' },
  ];
  const fetcher = mockFetch(async (brief) => {
    assert.match(brief.url, /Z_CM_EV_CDIR_DATA_SRV\/SmObjectSet\?/);
    return jsonResponse({ d: { results: [{ Exams: { results: rows } }] } });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });

  const times = await client.examTimes(SEM, '010400');
  assert.deepEqual(times, [
    { name: 'מועד א', day: iso(1790000000000), time: { from: '9:00', to: '12:00' } },
    { name: 'מועד ב', day: iso(1795000000000), time: null },
    { name: 'בוחן אמצע', day: iso(1780000000000), time: { from: '14:30', to: '16:00' } },
  ]);

  const ex = await client.exams(SEM, '010400');
  assert.deepEqual(ex, {
    a: day(1790000000000),
    b: day(1795000000000),
    mid: [{ name: 'בוחן אמצע', day: day(1780000000000) }],
  });
});

test('registered and places map bookings and free seats', async () => {
  const fetcher = mockFetch(async (brief) => {
    if (brief.url.includes('ZCM_MB_C_RequestModuleStudent')) {
      assert.match(brief.url, /\/z_cm_mb_module_booking_srv\/ZCM_MB_C_RequestModuleStudent\('20261018'\)\/Set\?/);
      return jsonResponse({ d: { results: [
        {
          SMObjid: '010400', ModuleName: 'מבוא למדעי המחשב', CreditOpt: '5.5', StatusText: 'נרשם', RequestId: 'REQ1',
          to_RequestEVPackStudent: { results: [
            { SEBookingStatus: '01', SEObjid: 'G0', EventReqId: 'ev-0' },
            { SEBookingStatus: '02', SEObjid: 'G1', EventReqId: 'ev-1' },
          ] },
        },
        { SMObjid: '010401', ModuleName: 'קורס שבוטל', CreditOpt: '3', StatusText: 'בוטל', RequestId: 'REQ2', to_RequestEVPackStudent: { results: [] } },
      ] } });
    }
    if (brief.url.includes('ZCM_MB_C_EVPackOffered')) {
      return jsonResponse({ d: { results: [
        { SEObjid: 'G1', EventPackageCapacity: '30', TotalBookingsCount: '30', TotalWaitlistBookingsCount: '4' },
        { SEObjid: 'G2', EventPackageCapacity: '25', TotalBookingsCount: '22', TotalWaitlistBookingsCount: '0' },
      ] } });
    }
    return new Response('', { status: 404 });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const rows = await client.registered(SEM);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], {
    id: '010400', name: 'מבוא למדעי המחשב', points: 5.5, status: 'נרשם', active: true,
    key: 'G1', request: 'REQ1', groupRequest: 'ev-1',
  });
  assert.equal(rows[1].active, false);

  const places = await client.places(SEM, '010400');
  assert.deepEqual(places, {
    G1: { total: 30, free: 0, waiting: 4 },
    G2: { total: 25, free: 3, waiting: 0 },
  });
});

test('requests and request() parse rows, documents, required files and allowed actions', async () => {
  const fetcher = mockFetch(async (brief) => {
    if (/PIQ_REQUEST_SRV\/RequestSet\?/.test(brief.url)) {
      return jsonResponse({ d: { results: [
        {
          FormSubmId: '1001', ContextDesc: 'בקשת אישור', StatusDesc: 'בטיפול', Status: 'IP', Field05: 'מילואים', Field01: 'תשפ"ז',
          Field03: '2025-10-09T10:00:00.000Z', ContextId: 'C1', FormId: 'F1', DocumentCount: '2', AppId: '1', DecisionId: 'D1',
        },
        {
          FormSubmId: '1000', ContextDesc: 'ישנה', StatusDesc: 'אושר', Status: 'AP', Field03: '2025-09-01T10:00:00.000Z',
          ContextId: 'C0', FormId: 'F0', DocumentCount: '0', AppId: '1', DecisionId: 'D0',
        },
      ] } });
    }
    if (/PIQ_REQUEST_SRV\/RequestSet\(AppId='1',ContextId='C1',DecisionId='D1',FormSubmId='1001'\)\?/.test(brief.url)) {
      assert.match(brief.url, /expand=AllowedActionSet%2CGenDocSet%2CRequiredDocSet%2CGeneralSet/);
      return jsonResponse({ d: {
        GeneralSet: { results: [{ Note_Text: 'הערה כללית' }] },
        AllowedActionSet: { results: [
          { Allowed: true, Action: 'IADHB', ActionDesc: 'ביטול' },
          { Allowed: false, Action: 'IADHA', ActionDesc: 'אישור' },
          { Allowed: true, Action: 'IADH4', ActionDesc: 'שליחת השלמה' },
        ] },
        GenDocSet: { results: [
          { ContextId: 'C1', DocumentName: 'אישור.pdf', __metadata: { media_src: 'https://internal.host:443/sap/opu/odata/sap/PIQ_REQUEST_SRV/GenDocSet(...)/$value' } },
          { ContextId: '', DocumentName: 'לא משויך' },
        ] },
        RequiredDocSet: { results: [
          { ContextId: 'C1', QuestionId: 'Q1', QuestionText: 'אישור מילואים', FileName: 'miluim.pdf', FileNumber: 'F-9', DocType: 'D', FileType: 'pdf', DocVer: '1', MandatoryInd: true, Status: 'OK', Note: '' },
          { ContextId: 'C1', QuestionId: 'Q2', QuestionText: 'טופס חסר', FileName: '', FileNumber: '', Note: 'חסר', MandatoryInd: true, Status: 'NO' },
          { ContextId: '', QuestionId: 'Q3', QuestionText: 'לא משויך' },
        ] },
      } });
    }
    return new Response('', { status: 404 });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const rows = await client.requests();
  assert.deepEqual(rows.map((r) => r.id), ['1001', '1000']);
  assert.equal(rows[0].at.getTime(), Date.parse('2025-10-09T10:00:00.000Z'));
  assert.equal(rows[0].detail, 'מילואים, תשפ"ז');
  assert.equal(rows[0].ref, "RequestSet(AppId='1',ContextId='C1',DecisionId='D1',FormSubmId='1001')");
  assert.equal(rows[0].missing, 2);

  const d = await client.request(rows[0]);
  assert.equal(d.note, 'הערה כללית');
  assert.deepEqual(d.actions, [
    { code: 'IADHB', name: 'ביטול' },
    { code: 'IADH4', name: 'שליחת השלמה' },
  ]);
  assert.deepEqual(d.documents, [{ name: 'אישור.pdf', url: '/sap/opu/odata/sap/PIQ_REQUEST_SRV/GenDocSet(...)/$value' }]);
  assert.equal(d.required.length, 2);
  assert.equal(d.required[0].name, 'אישור מילואים');
  assert.equal(d.required[0].url, ''); // no media link from SAP → cannot preview
  assert.equal(d.required[1].note, 'חסר');
  assert.equal(d.required[0].must, true);
});

test('grades parses the histograms site, caches answers and skips invalid ids', async () => {
  const fetcher = mockFetch(async (brief) => {
    if (brief.url === 'https://michael-maltsev.github.io/technion-histograms/01040001/index.min.json') {
      return jsonResponse({
        '202301': { Final_A: { average: 80 } },
        '202501': { Finals: { average: '72.5' }, Staff: [{ title: 'מרצה', name: 'דנה כהן' }, { title: 'מתרגל', name: 'מישהו אחר' }] },
        '202201': {},
      });
    }
    return new Response('', { status: 404 });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const g = await client.grades('01040001');
  assert.deepEqual(g, [
    { semester: 'חורף 2025-26', average: 72.5, staff: 'דנה כהן', kind: '' },
    { semester: 'חורף 2023-24', average: 80, staff: '', kind: 'סופי מועד א' },
  ]);
  const before = fetcher.calls.length;
  await client.grades('01040001');
  assert.equal(fetcher.calls.length, before, 'grades are cached');

  assert.deepEqual(await client.grades('abc'), []);
  assert.deepEqual(await client.grades('010400'), [], 'only 8-digit course ids exist');
  assert.equal(fetcher.calls.length, before, 'invalid ids never hit the network');
  assert.deepEqual(await client.grades('01040002'), [], '404 from the histograms site means no data');
});

/* -------------------------------- actions ------------------------------- */

function bookingFetcher({ rule = 'OK', message = '', createHeaders = {}, createStatus = 200, tokenStatus = 200, tokenHeader = true } = {}) {
  let tokenCalls = 0;
  const fetcher = mockFetch(async (brief) => {
    if (brief.url.includes('ZCM_MB_C_STUDENT_REGISTRATION')) {
      assert.match(brief.url, /AcadYear%20eq%20'2026'%20and%20AcadSession%20eq%20'200'/);
      return jsonResponse({ d: { results: [{ STObjid: 'ST1', SCObjid: 'SC004' }] } });
    }
    // A CSRF token request: any service root fetched with X-CSRF-Token: Fetch.
    if (hdr(brief, 'X-CSRF-Token') === 'Fetch' && /[?&]sap-client=700&sap-language=HE$/.test(brief.url)) {
      tokenCalls++;
      if (tokenStatus !== 200) return new Response('', { status: tokenStatus });
      return new Response('{}', { status: 200, headers: { ...(tokenHeader ? { 'x-csrf-token': 'CSRF-1' } : {}), 'content-type': 'application/json' } });
    }
    if (brief.url.includes('CheckRequestWarningRules')) {
      return jsonResponse({ d: { CheckRequestWarningRules: { Rule_Result: rule, Messages: message } } });
    }
    if (brief.url.includes('CreateBookingRequest')) {
      if (createStatus !== 200) return new Response('', { status: createStatus });
      return new Response(JSON.stringify({ d: {} }), {
        status: 200, headers: { 'content-type': 'application/json', ...createHeaders },
      });
    }
    return new Response('', { status: 404 });
  });
  fetcher.tokenCalls = () => tokenCalls;
  return fetcher;
}

test('checkRegister reads the registration rules and reports warnings and refusals', async () => {
  const fetcher = bookingFetcher({ rule: 'W', message: 'הקבוצה כמעט מלאה' });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const warning = await client.checkRegister(SEM, '010400');
  assert.equal(warning, 'הקבוצה כמעט מלאה');

  const check = fetcher.calls.find((c) => c.url.includes('CheckRequestWarningRules'));
  assert.ok(check);
  assert.equal(check.method, 'GET');
  assert.equal(fetcher.tokenCalls(), 0, 'reading rules is a plain GET, like the extension');
  assert.match(check.url, /sm_id='010400'/);
  assert.match(check.url, /peryr='2026'/);
  assert.match(check.url, /perid='200'/);
  assert.match(check.url, /st_id='ST1'/);
  assert.match(check.url, /sc_id='004'/);
  // the student registration lookup is always fresh (never cached across attempts)
  const who = fetcher.calls.find((c) => c.url.includes('ZCM_MB_C_STUDENT_REGISTRATION'));
  assert.ok(who);
  assert.match(who.url, /AcadYear%20eq%20'2026'%20and%20AcadSession%20eq%20'200'/);

  const ok = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ rule: 'OK' }) });
  assert.equal(await ok.checkRegister(SEM, '010400'), '');

  const blocked = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ rule: 'E', message: 'אין לך את הדרישות' }) });
  await assert.rejects(blocked.checkRegister(SEM, '010400'), (err) => err.sap === true && err.message === 'אין לך את הדרישות');
});

// SAP sends header text as single bytes when it does not escape its Hebrew.
const latin1 = (s) => Buffer.from(s, 'utf8').toString('latin1');

test('register registers the chosen group and returns SAP warnings', async () => {
  const msg = latin1(JSON.stringify({ severity: 'warning', message: 'שים לב: הקבוצה מלאה' }));
  const fetcher = bookingFetcher({ createHeaders: { 'sap-message': msg } });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const warning = await client.register(SEM, '010400', 'G1');
  assert.equal(warning, 'שים לב: הקבוצה מלאה');

  const create = fetcher.calls.find((c) => c.url.includes('CreateBookingRequest'));
  assert.ok(create);
  assert.equal(create.method, 'GET');
  assert.match(create.url, /sm_id='010400'/);
  assert.match(create.url, /se_id='G1'/);
  assert.match(create.url, /peryr='2026'/);
  assert.match(create.url, /perid='200'/);
  assert.match(create.url, /st_id='ST1'/);
  assert.match(create.url, /sc_id='004'/);
  assert.match(create.url, /reason_id=''/);
  assert.match(create.url, /sel_as_el=false/);
  assert.match(create.url, /start_date=datetime'\d{4}-\d\d-\d\dT\d\d(%3A|:)\d\d(%3A|:)\d\d'/);
  assert.match(create.url, /end_date=datetime'\d{4}-\d\d-\d\dT\d\d(%3A|:)\d\d(%3A|:)\d\d'/);
});

test('SAP refusals surface as sap errors and expired sessions as sessionExpired', async () => {
  const msg = latin1(JSON.stringify({ severity: 'error', message: 'הקבוצה מלאה', details: [{ severity: 'error', message: 'אין מקום' }] }));
  const refused = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ createHeaders: { 'sap-message': msg } }) });
  await assert.rejects(refused.register(SEM, '010400', 'G1'),
    (err) => err.sap === true && err.message.includes('הקבוצה מלאה') && err.message.includes('אין מקום'));

  // a failed action reports SAP's error message as a refusal
  const badRequest = createSapClient({ origin: ORIGIN, fetchImpl: mockFetch(async (brief) => {
    if (brief.url.includes('ZCM_MB_C_STUDENT_REGISTRATION')) return jsonResponse({ d: { results: [{ STObjid: 'ST1', SCObjid: 'SC004' }] } });
    if (brief.url.includes('CreateBookingRequest')) return jsonResponse({ error: { message: { value: 'הקורס אינו פתוח להרשמה' } } }, { status: 400 });
    return new Response('', { status: 404 });
  }) });
  await assert.rejects(badRequest.register(SEM, '010400', 'G1'), (err) => err.sap === true && err.message === 'הקורס אינו פתוח להרשמה');

  // the Technion firewall page, sent as a success, is a refusal and not an unknown result
  const firewall = createSapClient({ origin: ORIGIN, fetchImpl: mockFetch(async (brief) => {
    if (brief.url.includes('ZCM_MB_C_STUDENT_REGISTRATION')) return jsonResponse({ d: { results: [{ STObjid: 'ST1', SCObjid: 'SC004' }] } });
    if (brief.url.includes('CreateBookingRequest')) return new Response('<html><title>Request Rejected</title></html>', { status: 200, headers: { 'content-type': 'text/html' } });
    return new Response('', { status: 404 });
  }) });
  await assert.rejects(firewall.register(SEM, '010400', 'G1'), (err) => err.sap === true && /חומת האש/.test(err.message) && /לא השתנה דבר/.test(err.message));

  // an HTML page instead of an OData answer is an unknown result, not a refusal
  const htmlPage = createSapClient({ origin: ORIGIN, fetchImpl: mockFetch(async (brief) => {
    if (brief.url.includes('ZCM_MB_C_STUDENT_REGISTRATION')) return jsonResponse({ d: { results: [{ STObjid: 'ST1', SCObjid: 'SC004' }] } });
    if (brief.url.includes('CreateBookingRequest')) return new Response('<html>login</html>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
    return new Response('', { status: 404 });
  }) });
  await assert.rejects(htmlPage.register(SEM, '010400', 'G1'), (err) => !err.sap && /דף במקום תשובה/.test(err.message));

  const rejected = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ createStatus: 401 }) });
  await assert.rejects(rejected.register(SEM, '010400', 'G1'), (err) => err.status === 401 && err.sessionExpired === true);

  const redirect = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ createStatus: 302 }) });
  await assert.rejects(redirect.register(SEM, '010400', 'G1'), (err) => err.sessionExpired === true);

  // an action that needs a CSRF token reports 401/redirect as an expired session and a missing token as a refusal
  const rejectedToken = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ tokenStatus: 401 }) });
  await assert.rejects(rejectedToken.pin(SEM, '01040001'), (err) => err.status === 401 && err.sessionExpired === true);
  const redirectToken = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ tokenStatus: 302 }) });
  await assert.rejects(redirectToken.pin(SEM, '01040001'), (err) => err.sessionExpired === true);
  const noToken = createSapClient({ origin: ORIGIN, fetchImpl: bookingFetcher({ tokenHeader: false }) });
  await assert.rejects(noToken.pin(SEM, '01040001'), (err) => err.sap === true && /לא אישר/.test(err.message));
});

test('read requests report an expired SAP session on 401 and redirects', async () => {
  for (const status of [401, 302]) {
    const fetcher = mockFetch(async () => new Response('', { status }));
    const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
    await assert.rejects(client.semesters(), (err) => err.status === 401 && err.sessionExpired === true);
  }
});

test('decide sends the decisive action as a JSON PUT with a CSRF token', async () => {
  const fetcher = mockFetch(async (brief) => {
    if (/GFD_CONFIG_SRV\/\?sap-client=700&sap-language=HE$/.test(brief.url)) {
      return new Response('{}', { status: 200, headers: { 'x-csrf-token': 'TOK-PUT' } });
    }
    if (brief.url.includes('GFD_FormSubmissionCollection')) {
      return new Response(null, { status: 204 });
    }
    return new Response('', { status: 404 });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const row = { id: '1001', context: 'C1', form: 'F1' };
  const out = await client.decide(row, 'IADHB');
  assert.equal(out.warning, '');
  const put = fetcher.calls.find((c) => c.url.includes('GFD_FormSubmissionCollection'));
  assert.ok(put);
  assert.equal(put.method, 'PUT');
  assert.match(put.url, /\/sap\/opu\/odata\/sap\/GFD_CONFIG_SRV\/GFD_FormSubmissionCollection\(ContextId='C1',ExtendedId='',FormSubmId='1001'\)\?sap-client=700$/);
  assert.equal(hdr(put, 'X-CSRF-Token'), 'TOK-PUT');
  assert.equal(hdr(put, 'Content-Type'), 'application/json');
  assert.deepEqual(JSON.parse(put.body), { ContextId: 'C1', FormSubmId: '1001', FormId: 'F1', ExtendedId: '', Action: 'IADHB' });
});

test('switchGroup needs a valid booking guid and merges into the event resource', async () => {
  const fetcher = mockFetch(async (brief) => {
    if (/z_cm_mb_module_booking_srv\/\?sap-client=700&sap-language=HE$/.test(brief.url)) {
      return new Response('{}', { status: 200, headers: { 'x-csrf-token': 'TOK-SW' } });
    }
    if (/ZCM_MB_C_EVENT_T\(guid'/.test(brief.url) && brief.method === 'GET') {
      return jsonResponse({ d: { __metadata: { etag: 'W/"etag-1"' } } });
    }
    if (/ZCM_MB_C_EVENT_T\(guid'/.test(brief.url) && brief.method === 'POST') {
      return new Response(JSON.stringify({ d: {} }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response('', { status: 404 });
  });
  const client = createSapClient({ origin: ORIGIN, fetchImpl: fetcher });
  const guid = '11111111-2222-3333-4444-555555555555';
  assert.equal(await client.switchGroup(guid, 'G2'), '');
  const post = fetcher.calls.find((c) => c.method === 'POST' && c.url.includes('ZCM_MB_C_EVENT_T'));
  assert.ok(post);
  assert.match(post.url, new RegExp(`ZCM_MB_C_EVENT_T\\(guid'${guid}'\\)\\?sap-client=700$`));
  assert.equal(hdr(post, 'X-HTTP-Method'), 'MERGE');
  assert.equal(hdr(post, 'If-Match'), 'W/"etag-1"');
  assert.deepEqual(JSON.parse(post.body), { smoffer_otjid: 'SEG2' });

  await assert.rejects(client.switchGroup('not-a-guid', 'G2'), (err) => err.sap === true && /מזהה/.test(err.message));
});
