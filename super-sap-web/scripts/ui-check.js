'use strict';
/* Runtime check of the frontend: runs the real server + static files with a fake
   Microsoft/SAP login and a fake SAP client, drives Chrome with Playwright, saves
   screenshots and fails on any console error / uncaught exception. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { once } = require('node:events');
const { chromium } = require('playwright-core');
const { createApp } = require('../lib/app');

const SHOTS = path.join(__dirname, '..', '.ui-check');
fs.mkdirSync(SHOTS, { recursive: true });

/* ----------------------------- fake data ------------------------------ */
const pad = (n) => String(n).padStart(2, '0');
const day = (offset, h = 0, m = 0) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const DAY = 864e5;
const SEM_A = { year: '2026', session: '200' };
const SEM_B = { year: '2025', session: '200' };
const SEM_C = { year: '2026', session: '201' };

const KIND_PLAN = {
  '01040001': 'מקצועות חובה / מדעי המחשב',
  '00440101': 'מקצועות חובה / מתמטיקה',
  '01040002': 'מקצועות חובה / מערכות',
  '02340001': 'קורסי חובה / פיזיקה',
  '00990003': 'קורסי חובה / אלגוריתמים',
  '01040003': 'קורסי חובה / מערכות',
  '00640001': 'בחירה פקולטית / התמחות',
  '03210001': 'בחירה פקולטית / התמחות',
  '00440123': 'קורסי חובה / מתמטיקה',
  '08880001': 'מל"ג / קורסי העשרה',
  '09990001': 'ספורט / חוגים',
  '07770001': 'בחירה חופשית / כללי',
  '06660001': 'אנגלית / מתקדמים',
};
const planFor = (sem) => {
  if (sem.year === '2025') return { '01040001': { '001': ['מקצועות חובה / מדעי המחשב'] } };
  const out = {};
  for (const [id, heading] of Object.entries(KIND_PLAN)) out[id] = { '001': [heading] };
  return out;
};

const COURSES = [
  ['01040001', 'מבוא למדעי המחשב', 5.5, 'הנדסת חשמל ומחשבים'],
  ['01040002', 'מערכות הפעלה', 3.5, 'הנדסת חשמל ומחשבים'],
  ['01040003', 'מבני נתונים', 4, 'הנדסת חשמל ומחשבים'],
  ['00990003', 'אלגוריתמים', 5, 'הנדסת חשמל ומחשבים'],
  ['00440101', 'מבנים אלגבריים', 4, 'מתמטיקה'],
  ['00440123', 'מבוא לתורת הקבוצות', 3.5, 'מתמטיקה'],
  ['02340001', 'פיזיקה 1', 4.5, 'פיזיקה'],
  ['02020001', 'חשמל ומגנטיות', 4, 'פיזיקה'],
  ['02020002', 'מכניקה', 4, 'פיזיקה'],
  ['00640001', 'מכניקת מוצקים', 3, 'הנדסה אזרחית וסביבתית'],
  ['03210001', 'סטטיסטיקה', 3.5, 'הנדסה אזרחית וסביבתית'],
  ['08880001', 'מבוא לפילוסופיה', 4, 'מדעי הרוח'],
  ['09990001', 'ספורט', 2, 'ספורט'],
  ['07770001', 'יזמות', 4, 'הנדסת תעשייה'],
  ['06660001', 'אנגלית טכנית', 2, 'שפות'],
  ['05550001', 'קורס לא מסווג', 2.5, 'בין־תחומי'],
].map(([id, name, points, faculty]) => ({ id, name, points, faculty }));

const EV = (dayIndex, from, to, type, room, staff) => ({ type, room, staff, times: [{ day: dayIndex, from, to }], text: `יום ${dayIndex} ${from}-${to}` });
const GROUPS = {
  '01040001': [
    { group: '1', key: 'G1', events: [EV(0, '10:30', '12:30', 'הרצאה', '001-1', ['ד"ר דנה כהן']), EV(2, '12:30', '13:30', 'תרגול', '014-0704', ['מיכל לוי'])] },
    { group: '2', key: 'G2', events: [EV(1, '14:30', '16:30', 'הרצאה', '001-2', ['פרופ׳ אבי כהן']), EV(3, '10:30', '11:30', 'תרגול', '014-0704', ['מיכל לוי'])] },
    { group: '3', key: 'G3', events: [EV(3, '08:30', '10:30', 'הרצאה', '001-3', ['ד"ר דנה כהן'])] },
  ],
  '00440101': [
    { group: '1', key: 'G1', events: [EV(0, '08:30', '10:30', 'הרצאה', '014-0201', ['פרופ׳ יוסי לוי'])] },
    { group: '2', key: 'G2', events: [EV(1, '08:30', '10:30', 'הרצאה', '014-0202', ['פרופ׳ יוסי לוי'])] },
  ],
  '01040002': [
    { group: '1', key: 'G1', events: [EV(3, '12:30', '14:30', 'הרצאה', '014-0704', ['ד"ר רון ברק'])] },
    // clashes with 01040001 group 1 on Sunday
    { group: '2', key: 'G2', events: [EV(0, '11:30', '13:30', 'הרצאה', '014-0705', ['ד"ר רון ברק'])] },
  ],
  '01040003': [
    { group: '1', key: 'G1', events: [EV(1, '10:30', '12:30', 'הרצאה', '001-4', ['ד"ר ענת שגב'])] },
    { group: '2', key: 'G2', events: [EV(2, '10:30', '12:30', 'הרצאה', '001-5', ['ד"ר ענת שגב'])] },
  ],
  '02340001': [
    { group: '1', key: 'G1', events: [EV(1, '08:30', '10:30', 'הרצאה', '087-1', ['פרופ׳ מירי דגן'])] },
    { group: '2', key: 'G2', events: [EV(2, '08:30', '10:30', 'הרצאה', '087-2', ['פרופ׳ מירי דגן'])] },
  ],
  '00440123': [
    { group: '1', key: 'G1', events: [EV(1, '14:30', '16:30', 'הרצאה', '014-0301', ['ד"ר יעל גולן'])] },
    { group: '2', key: 'G2', events: [EV(2, '14:30', '16:30', 'הרצאה', '014-0302', ['ד"ר יעל גולן'])] },
  ],
};
const genericGroups = (id) => [
  { group: '1', key: 'G1', events: [EV(0, '16:30', '18:30', 'הרצאה', '001-1', ['סגל הקורס'])] },
  { group: '2', key: 'G2', events: [EV(2, '16:30', '18:30', 'הרצאה', '001-2', ['סגל הקורס'])] },
].map((g) => ({ ...g, events: g.events.map((e) => ({ ...e, text: '' })) }));
const groupsFor = (id) => GROUPS[id] || genericGroups(id);

const REGISTERED = {
  '2026-200': [
    { id: '01040001', name: 'מבוא למדעי המחשב', points: 5.5, status: 'נרשם', active: true, key: 'G1', request: 'REQ-1001', groupRequest: '11111111-2222-3333-4444-555555555551' },
    { id: '00440101', name: 'מבנים אלגבריים', points: 4, status: 'נרשם', active: true, key: 'G1', request: 'REQ-1002', groupRequest: '11111111-2222-3333-4444-555555555552' },
    { id: '01040002', name: 'מערכות הפעלה', points: 3.5, status: 'נרשם', active: true, key: 'G1', request: 'REQ-1003', groupRequest: '11111111-2222-3333-4444-555555555553' },
  ],
  '2025-200': [
    { id: '01040001', name: 'מבוא למדעי המחשב', points: 5.5, status: 'נרשם', active: true, key: 'G1', request: 'REQ-OLD', groupRequest: '11111111-2222-3333-4444-555555555554' },
  ],
  '2026-201': [],
};

const CREDIT = (id, name, points) => ({ id, name, points });
const CREDITS = {
  done: [
    CREDIT('02340001', 'פיזיקה 1', 4.5), CREDIT('00990003', 'אלגוריתמים', 5), CREDIT('00640001', 'מכניקת מוצקים', 3),
    CREDIT('03210001', 'סטטיסטיקה', 3.5), CREDIT('08880001', 'מבוא לפילוסופיה', 4), CREDIT('09990001', 'ספורט', 2),
    CREDIT('07770001', 'יזמות', 4), CREDIT('06660001', 'אנגלית טכנית', 2), CREDIT('05550001', 'קורס לא מסווג', 2.5),
  ],
  now: [CREDIT('01040001', 'מבוא למדעי המחשב', 5.5), CREDIT('00440101', 'מבנים אלגבריים', 4), CREDIT('01040002', 'מערכות הפעלה', 3.5)],
  tracks: ['הנדסה אזרחית וסביבתית'],
  programme: { code: '001101-1-000', name: 'הנדסה אזרחית', degree: 'מוסמך' },
  faculties: ['הנדסה אזרחית וסביבתית'],
};

const REQUESTS = [
  { id: '1001', name: 'בקשת אישור מילואים', status: 'בטיפול', code: 'IP', detail: 'מילואים, תשפ"ז', at: day(-2, 10, 15), context: 'C1', form: 'F1', missing: 2, ref: "RequestSet(AppId='1',ContextId='C1',DecisionId='D1',FormSubmId='1001')" },
  { id: '1002', name: 'בקשת פטור מקורס', status: 'אושר', code: 'AP', detail: 'פטור, תשפ"ז', at: day(-9, 9, 0), context: 'C2', form: 'F2', missing: 0, ref: "RequestSet(AppId='1',ContextId='C2',DecisionId='D2',FormSubmId='1002')" },
  { id: '0998', name: 'בקשת אישור מילואים', status: 'אושר', code: 'AP', detail: 'מילואים, תשפ"ו', at: day(-60, 9, 0), context: 'C3', form: 'F1', missing: 0, ref: "RequestSet(AppId='1',ContextId='C3',DecisionId='D3',FormSubmId='0998')" },
  { id: '0997', name: 'בקשת אישור מילואים', status: 'נדחה', code: 'RJ', detail: 'מילואים, תשפ"ו', at: day(-70, 9, 0), context: 'C4', form: 'F1', missing: 0, ref: "RequestSet(AppId='1',ContextId='C4',DecisionId='D4',FormSubmId='0997')" },
];

/* A real (minimal) PNG so the document viewer's <img> path renders something visible. */
function crc32(buf) {
  let crc = 0xffffffff;
  for (const byte of buf) {
    let c = (crc ^ byte) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function makePng(w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    const row = y * (w * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < w; x++) {
      const o = row + 1 + x * 3;
      const wave = Math.round(14 * Math.sin((x + y) / 34));
      raw[o] = 226 + wave; raw[o + 1] = 237 + wave; raw[o + 2] = 250;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr), pngChunk('IDAT', zlib.deflateSync(raw)), pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
const FAKE_DOC = makePng(640, 420);

function makeFakeClient() {
  return {
    async semesters() {
      return {
        current: '2026-200',
        list: [
          { id: '2025-200', name: 'חורף 2025-26', year: '2025', session: '200', begin: day(-400), end: day(-220) },
          { id: '2026-200', name: 'חורף 2026-27', year: '2026', session: '200', begin: day(-70), end: day(45) },
          { id: '2026-201', name: 'אביב 2027', year: '2026', session: '201', begin: day(60), end: day(160) },
        ],
      };
    },
    async windows() {
      return [
        { sem: '2026-200', name: 'רישום לקורסים', from: day(-1, 9), to: day(3, 23, 59) },
        { sem: '2026-200', name: 'תקופת שינויים', from: day(10, 9), to: day(14, 23, 59) },
        { sem: '2026-201', name: 'רישום לקורסים', from: day(30, 9), to: day(36, 23, 59) },
      ].map((w) => ({ ...w, from: new Date(w.from), to: new Date(w.to) }));
    },
    async studentName() { return 'דנה כהן'; },
    async credits() { return CREDITS; },
    async registered(sem) { return REGISTERED[`${sem.year}-${sem.session}`] || []; },
    async pinned(sem) {
      if (sem.year === '2026') return [{ id: '00440123', name: 'מבוא לתורת הקבוצות', points: 3.5, refs: ['MerklistSet(1)'] }];
      return [];
    },
    async groups(sem, id) { return groupsFor(id); },
    async places(sem, id) {
      const out = {};
      for (const g of groupsFor(id)) {
        out[g.key] = { total: 40, free: g.key === 'G1' && id === '01040001' ? 0 : 8 + Number(g.key.slice(1)), waiting: g.key === 'G1' && id === '01040001' ? 5 : 0 };
      }
      return out;
    },
    async plan(sem) { return planFor(sem); },
    async courses(sem) { return sem.year === '2025' ? COURSES.slice(0, 6) : COURSES; },
    async exams(sem, id) {
      return { a: '12.01.2027', b: '02.02.2027', mid: id === '01040001' ? [{ name: 'בוחן אמצע', day: '20.12.2026' }] : [] };
    },
    async examTimes(sem, id) {
      return [{ name: 'מועד א', day: '2027-01-12', time: { from: '9:00', to: '12:00' } }];
    },
    async grades(id) {
      const avg = 60 + (Number(id.slice(-1)) || 0) * 3;
      return [
        { semester: 'חורף 2025-26', average: avg, staff: 'ד"ר דנה כהן', kind: '' },
        { semester: 'חורף 2024-25', average: avg - 4.2, staff: 'פרופ׳ אבי כהן', kind: 'סופי מועד א' },
      ];
    },
    async myExams() {
      return [
        { id: 'EX1', course: '01040001', name: 'מבוא למדעי המחשב', kind: 'מועד א', time: { from: '9:00', to: '12:00' }, day: day(9, 9), end: day(9, 12), rooms: [{ name: '001-1', extra: false }], signup: { from: day(-1), to: day(2, 23, 59) } },
        { id: 'EX2', course: '00440101', name: 'מבנים אלגבריים', kind: 'בוחן אמצע', time: { from: '14:00', to: '15:30' }, day: day(20, 14), end: day(20, 15, 30), rooms: [], signup: null },
      ];
    },
    async rooms() {
      return { '001-1': { building: 'בורוביץ', room: '1' }, '014-0704': { building: 'אולמן', room: '704' } };
    },
    async requests() { return REQUESTS; },
    async request(row) {
      if (row.id === '1001') {
        return {
          note: 'נא לצרף אישור מילואים מעודכן.',
          actions: [{ code: 'IADHB', name: 'ביטול' }, { code: 'IADHA', name: 'אישור' }, { code: 'IADH4', name: 'שליחת השלמה' }],
          documents: [{ name: 'אישור.pdf', url: '/sap/opu/odata/sap/PIQ_REQUEST_SRV/GenDocSet(1)/$value' }],
          required: [{ id: 'Q1', name: 'אישור מילואים', file: 'miluim.pdf', url: '', note: 'הקובץ טרם צורף', must: true }, { id: 'Q2', name: 'טופס 101', file: '', url: '', note: '', must: true }],
        };
      }
      return {
        note: '',
        actions: [],
        documents: row.id === '1002' ? [{ name: 'מכתב אישור.pdf', url: '/sap/opu/odata/sap/PIQ_REQUEST_SRV/GenDocSet(2)/$value' }] : [],
        required: [],
      };
    },
    async checkRegister() { return ''; },
    async register(sem, id, key) { return id === '01040003' ? 'שים לב: הקבוצה כמעט מלאה.' : ''; },
    async cancel() { return 'הביטול נשלח.'; },
    async switchGroup() { return 'הבקשה להחלפה נשלחה.'; },
    async pin() { return ''; },
    async unpin() { return ''; },
    async decide() { return ''; },
    async forget() { return 'forgotten'; },
    async wake() { return ''; },
    async rawFetch(urlPath) {
      return new Response(FAKE_DOC, { status: 200, headers: { 'content-type': 'image/png' } });
    },
  };
}

/* ------------------------------- runner -------------------------------- */
async function main() {
  const app = createApp({
    secret: 'ui-check-secret',
    login: (opts = {}) => new Promise((resolve) => {
      if (typeof opts.onMfa === 'function') {
        setTimeout(() => opts.onMfa('42'), 300);
        setTimeout(() => resolve({
          cookies: 'SAP_SESSION=fake-session-cookie', user: { name: 'דנה כהן', username: 'DANA' },
        }), 1100);
      } else {
        setTimeout(() => resolve({
          cookies: 'SAP_SESSION=fake-session-cookie', user: { name: 'דנה כהן', username: 'DANA' },
        }), 350);
      }
    }),
    sapClientFactory: () => makeFakeClient(),
  });
  const server = http.createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ locale: 'he-IL', viewport: { width: 1440, height: 1000 }, timezoneId: 'Asia/Jerusalem' });
  const page = await context.newPage();
  const errors = [];
  // The very first /api/auth/me is expected to answer 401 for an anonymous visitor: not an error.
  const expected = (url, status) => /\/api\/auth\/me(\?|$)/.test(url || '') && status === 401;
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const loc = msg.location()?.url || '';
    if (expected(loc, 401)) return;
    errors.push(`console.error: ${msg.text()} ${loc}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => {
    if (!/favicon/.test(req.url())) errors.push(`requestfailed: ${req.method()} ${req.url()} ${req.failure()?.errorText} @ ${page.url()}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !/favicon/.test(res.url()) && !expected(res.url(), res.status())) {
      errors.push(`http ${res.status()}: ${res.request().method()} ${res.url()}`);
    }
  });

  let shot = 0;
  const snap = async (name) => {
    shot++;
    const file = path.join(SHOTS, `${String(shot).padStart(2, '0')}-${name}.png`);
    await page.screenshot({ path: file, fullPage: false });
    console.log('shot', path.basename(file));
  };
  const wait = (ms) => page.waitForTimeout(ms);
  const settle = async () => {
    // wait until the freshness label is no longer "מתעדכן..." (data sync finished)
    await page.waitForFunction(() => {
      const el = document.querySelector('#fresh > span');
      return el && /עודכן ב-/.test(el.textContent || '');
    }, null, { timeout: 15000 }).catch(() => {});
    await wait(150);
  };
  const setTheme = async (want) => {
    for (let i = 0; i < 4; i++) {
      const cur = await page.evaluate(() => document.body.dataset.theme);
      if (cur === want) return;
      await page.click('#theme');
      await wait(350);
    }
    throw new Error('could not switch theme to ' + want);
  };

  try {
    await page.goto(`${base}/classic/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#login-view:not([hidden])');
    await page.waitForSelector('#login-form:not([hidden])');
    await wait(300);
    await snap('login-light');

    // log-in theme toggle → dark
    await page.click('#login-theme'); // auto → light
    await page.click('#login-theme'); // light → dark
    await wait(150);
    await snap('login-dark');
    await page.click('#login-theme'); // dark → auto
    await wait(100);

    // start login with email/password: pending state, MFA number, then the shell
    await page.fill('#login-email', 'student@campus.technion.ac.il');
    await page.fill('#login-password', 'demo-password');
    // the password field is cleared right after submitting
    await page.click('#login-btn');
    const clearedPass = await page.inputValue('#login-password').catch(() => '');
    await page.waitForSelector('#login-steps:not([hidden])');
    await snap('login-pending');
    await page.waitForSelector('#login-mfa:not([hidden])', { timeout: 10000 });
    const shownMfa = (await page.textContent('#login-mfa-number') || '').trim();
    if (shownMfa !== '42') throw new Error('unexpected MFA number: ' + shownMfa);
    await wait(150);
    await snap('login-mfa');
    if (clearedPass !== '') {
      // the form is hidden while pending, but make sure the value was cleared
      const still = await page.evaluate(() => document.getElementById('login-password')?.value || '');
      if (still !== '') throw new Error('password field was not cleared on submit');
    }
    await page.waitForSelector('#wrap:not([hidden])', { state: 'attached', timeout: 10000 });
    await page.waitForSelector('#panel', { state: 'visible', timeout: 10000 });
    await page.waitForSelector('#meters .meter', { state: 'attached', timeout: 10000 });
    await settle();
    await snap('today-light');

    const views = ['home', 'register', 'pinned', 'catalog', 'timetable', 'exams', 'requests', 'degree'];
    const viewWait = {
      today: '#main .hello', home: '#main .course', register: '#main .window, #main .empty, #main .asks', pinned: '#main .course',
      catalog: '#main .faculties button', timetable: '#main .table', exams: '#main ul.exams li',
      requests: '#main details.course', degree: '#main ul.degree .whole',
    };
    for (const v of views) {
      await page.click(`#nav .entry[data-view="${v}"]`);
      await page.waitForSelector(viewWait[v], { timeout: 10000 });
      await settle();
      await wait(250);
      await snap(`${v}-light`);
    }

    // ------------------------- dark theme -------------------------
    await setTheme('dark');
    for (const v of ['today', 'home', 'catalog', 'timetable', 'degree']) {
      await page.click(`#nav .entry[data-view="${v}"]`);
      await page.waitForSelector(viewWait[v], { timeout: 10000 });
      await settle();
      await wait(250);
      await snap(`${v}-dark`);
    }
    await setTheme('light');

    // ------------------------- catalog: faculty + open card + add to plan -------------------------
    await page.click('#nav .entry[data-view="catalog"]');
    await page.waitForSelector('#main .faculties button');
    await page.click('#main .faculties button');
    await page.waitForSelector('#main .list .course');
    // open the חדש course card (מבני נתונים) to add it to the plan
    const card = page.locator('#main .list .course', { hasText: 'מבני נתונים' }).first();
    await card.locator('summary').click();
    await card.locator('.groups .group').first().waitFor({ timeout: 10000 });
    await wait(400);
    await snap('catalog-course-open');
    const addBtn = card.locator('.groups .group button', { hasText: 'הוספה למערכת' }).first();
    await addBtn.click();
    await wait(300);
    await snap('catalog-added-to-plan');

    // ------------------------- register: waiting course → register sheet -------------------------
    await page.click('#nav .entry[data-view="register"]');
    await page.waitForSelector('#main .asks.courses li');
    await settle();
    await snap('register-waiting');
    await page.locator('#main .asks.courses li button', { hasText: 'הרשמה' }).first().click();
    await page.waitForSelector('#dialog[open]');
    await page.waitForSelector('#dialog .buttons .pill.primary:not([hidden])', { timeout: 10000 });
    await wait(350);
    await snap('register-sheet');
    await page.click('#dialog .buttons .pill.primary');
    await page.waitForSelector('#dialog:not([open])', { timeout: 10000 });
    await wait(600);
    await snap('register-after-send');

    // ------------------------- timetable: pick group for the planned course -------------------------
    await page.click('#nav .entry[data-view="timetable"]');
    await page.waitForSelector('#main .builder .chip');
    // click the chip of the planned (not-from-SAP) course
    await page.locator('#main .builder .chip', { hasText: 'מבני נתונים' }).click();
    await page.waitForSelector('#main .table .meeting.slot .picks button', { timeout: 10000 });
    await wait(300);
    await snap('timetable-picking');
    await page.locator('#main .table .meeting.slot .picks button').first().click();
    await wait(500);
    await settle();
    await snap('timetable-after-pick');

    // ------------------------- home: open a course card (grades, exams, groups) -------------------------
    await page.click('#nav .entry[data-view="home"]');
    await page.waitForSelector('#main .list .course');
    const homeCard = page.locator('#main .list .course').first();
    await homeCard.locator('summary').click();
    await homeCard.locator('.groups .group').first().waitFor({ timeout: 10000 });
    await wait(500);
    await snap('home-course-open');
    // switch group: pick another group then send "החלפה"
    const otherGroup = homeCard.locator('.groups .group').nth(1);
    await otherGroup.locator('button', { hasText: 'הוספה למערכת' }).click();
    await wait(300);
    await homeCard.locator('button.send', { hasText: 'החלפה' }).waitFor({ timeout: 5000 });
    await snap('home-switch-group');
    await homeCard.locator('button.send', { hasText: 'החלפה' }).click();
    await page.waitForSelector('#dialog[open]');
    await page.waitForSelector('#dialog .buttons .pill.primary:not([hidden])', { timeout: 10000 });
    await wait(350);
    await snap('switch-sheet');
    await page.click('#dialog .buttons .pill.danger, #dialog .buttons .pill.primary');
    await page.waitForSelector('#dialog:not([open])', { timeout: 10000 });
    await wait(600);

    // ------------------------- requests: open details, peek at a document -------------------------
    await page.click('#nav .entry[data-view="requests"]');
    await page.waitForSelector('#main details.course');
    await settle();
    await page.locator('#main .list.open details.course summary').first().click();
    await page.waitForSelector('#main .list.open details.course[open] .body .asks.files button', { timeout: 10000 });
    await wait(300);
    await snap('requests-open');
    await page.locator('#main .list.open details.course[open] .body .asks.files button', { hasText: 'צפייה' }).first().click();
    await page.waitForSelector('#dialog[open].wide', { timeout: 10000 });
    await wait(500);
    await snap('document-peek');
    await page.click('#dialog .row button.pill');
    await page.waitForSelector('#dialog:not([open])', { timeout: 5000 });

    // ------------------------- search in the catalog -------------------------
    await page.click('#nav .entry[data-view="catalog"]');
    await page.waitForSelector('#search', { state: 'visible' });
    await page.fill('#search', 'מערכות');
    await page.waitForSelector('#main .filters', { timeout: 5000 });
    await page.waitForFunction(() => document.querySelectorAll('#main .list .course').length > 0, null, { timeout: 5000 }).catch(() => {});
    await wait(500);
    await snap('search-results');
    const searched = await page.evaluate(() => document.querySelectorAll('#main .list .course').length);
    console.log('search results:', searched);
    await page.fill('#search', '');
    await page.waitForTimeout(350);

    // ------------------------- logout -------------------------
    await page.click('#logoff');
    await page.waitForSelector('#login-view:not([hidden])', { timeout: 5000 });
    await wait(200);
    await snap('logged-out');

    // ------------------------- hosted (Render) agent login -------------------------
    // Same frontend served by an app in agent mode: the login card must show the
    // pairing code and local connector command, then enter the app once the
    // connector posts the captured SAP cookies.
    const agentApp = createApp({
      secret: 'ui-check-agent-secret',
      loginMode: 'agent',
      login: () => { throw new Error('server-side browser login must not run in agent mode'); },
      sapClientFactory: () => makeFakeClient(),
    });
    const agentServer = http.createServer(agentApp);
    agentServer.listen(0, '127.0.0.1');
    await once(agentServer, 'listening');
    try {
      const agentBase = `http://127.0.0.1:${agentServer.address().port}`;
      await page.goto(`${agentBase}/classic/`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#login-view:not([hidden])');
      await page.waitForSelector('#login-agent-start:not([hidden])', { timeout: 10000 });
      if (await page.isVisible('#login-form')) throw new Error('password form should be hidden in agent mode');
      await page.click('#login-agent-btn');
      await page.waitForSelector('#login-agent:not([hidden])', { timeout: 10000 });
      const cmd = (await page.textContent('#agent-cmd') || '').trim();
      const expectedPrefix = `npm run connect -- ${agentBase} `;
      if (!cmd.startsWith(expectedPrefix) || !/^[0-9a-f]{24}$/.test(cmd.slice(expectedPrefix.length))) {
        throw new Error('unexpected agent command: ' + cmd);
      }
      if (await page.isVisible('#login-steps')) throw new Error('browser steps should be hidden in agent mode');
      if (!(await page.isVisible('#login-cancel'))) throw new Error('cancel button should be visible in agent mode');
      await wait(200);
      await snap('login-agent');
      const code = cmd.slice(expectedPrefix.length);
      const done = await fetch(`${agentBase}/api/auth/agent/complete`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, cookies: 'SAP_SESSION=fake-agent-session', user: { name: 'דנה כהן', username: 'DANA' } }),
      });
      if (!done.ok) throw new Error('agent complete failed: HTTP ' + done.status);
      await page.waitForSelector('#wrap:not([hidden])', { state: 'attached', timeout: 10000 });
      await page.waitForSelector('#panel', { state: 'visible', timeout: 10000 });
      await page.waitForSelector('#meters .meter', { state: 'attached', timeout: 10000 });
      await settle();
      await snap('login-agent-connected');
    } finally {
      agentServer.closeAllConnections?.();
      await new Promise((resolve) => agentServer.close(resolve));
    }

    console.log('\nconsole/network errors:', errors.length);
    for (const e of errors) console.log('  -', e);
    if (errors.length) process.exitCode = 1;
  } catch (err) {
    console.error('UI CHECK FAILED:', err.message);
    for (const e of errors) console.error('  -', e);
    errors.push('fatal: ' + err.message);
    const state = await page.evaluate(() => ({
      view: window.SS?.state?.view, loggedIn: window.SS?.state?.loggedIn, sems: !!window.SS?.state?.sems,
      semError: window.SS?.state?.semError, creditsError: window.SS?.state?.creditsError, testsError: window.SS?.state?.testsError,
      main: (document.getElementById('main')?.innerText || '').slice(0, 300),
      meters: (document.getElementById('meters')?.innerText || '').slice(0, 200),
      alert: document.getElementById('alert')?.innerText || '',
    })).catch((e) => ({ evalError: e.message }));
    console.error('  state:', JSON.stringify(state));
    try { await page.screenshot({ path: path.join(SHOTS, 'failure.png') }); } catch {}
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    console.log(errors.length ? `\nFAILED with ${errors.length} problem(s)` : `\nOK: ${shot} screenshots, no console errors`);
  }
}

main();
