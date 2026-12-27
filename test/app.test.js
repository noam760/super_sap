'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../lib/app');
const { startServer, cookieFrom, waitFor, jsonResponse } = require('./helpers');

const SECRET = 'test-secret';
const COOKIES = 'SAP_SESSION=secret-cookie; MYSAPSSO2=token-123';
const USER = { name: 'דנה כהן', username: 'DANA' };

function makeClient(overrides = {}) {
  const calls = [];
  return {
    calls,
    semesters: async () => { calls.push(['semesters']); return { current: '2026-200', list: [{ id: '2026-200', name: 'חורף 2026-27' }] }; },
    wake: async () => { calls.push(['wake']); },
    forget: async () => { calls.push(['forget']); return 'forgotten'; },
    rawFetch: async (path, opts) => { calls.push(['rawFetch', path, opts]); return new Response('raw-body', { status: 200, headers: { 'content-type': 'text/plain' } }); },
    ...overrides,
  };
}

async function boot(t, { client, factory, appOptions = {}, login } = {}) {
  const pending = [];
  const created = [];
  const loginFn = login || ((opts) => new Promise((resolve, reject) => pending.push({ resolve, reject, opts })));
  const app = createApp({
    secret: SECRET,
    login: loginFn,
    ttlMs: 60_000,
    ...(factory === null ? {} : {
      sapClientFactory: factory || ((options) => {
        const base = client || makeClient();
        const c = typeof base === 'function' ? base(options) : { ...base };
        created.push({ client: c, options });
        return c;
      }),
    }),
    ...appOptions,
  });
  const server = await startServer(app);
  t.after(() => server.close());
  return { app, base: server.url, pending, created };
}

async function startLogin(ctx) {
  const r = await fetch(`${ctx.base}/api/auth/login/start`, { method: 'POST' });
  assert.equal(r.status, 200);
  const { loginId } = await r.json();
  return loginId;
}

async function signIn(ctx, { cookies = COOKIES, user = USER } = {}) {
  const loginId = await startLogin(ctx);
  const entry = await waitFor(() => ctx.pending[ctx.pending.length - 1]);
  entry.resolve({ cookies, user });
  let token = '';
  await waitFor(async () => {
    const r = await fetch(`${ctx.base}/api/auth/login/status?loginId=${loginId}`);
    const body = await r.json();
    if (body.state !== 'ready') return false;
    token = cookieFrom(r)?.value || '';
    return !!token;
  });
  return token;
}

const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });

async function rpc(base, token, fn, args) {
  const r = await fetch(`${base}/api/sap/rpc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? authHeaders(token) : {}) },
    body: JSON.stringify(args === undefined ? { fn } : { fn, args }),
  });
  return { status: r.status, body: await r.json() };
}

/* ------------------------------ static / health ------------------------- */

test('health, security headers, static frontend and API 404', async (t) => {
  const ctx = await boot(t);
  const health = await fetch(`${ctx.base}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(health.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(health.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(health.headers.get('x-powered-by'), null);

  const page = await fetch(`${ctx.base}/classic/`);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /<html lang="he" dir="rtl">/);
  assert.match(html, /SuperSap/);
  for (const script of ['js/core.js', 'js/screens.js', 'js/views.js', 'js/app.js']) assert.ok(html.includes(`src="${script}"`), script);

  const css = await fetch(`${ctx.base}/classic/overlay.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /text\/css/);
  const font = await fetch(`${ctx.base}/classic/fonts/OHYaelLeibushor2.0-Regular.woff2`);
  assert.equal(font.status, 200);

  const missing = await fetch(`${ctx.base}/api/nope`);
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'לא נמצא' });
});

test('createApp requires a login function', () => {
  assert.throws(() => createApp({}), /login function/);
});

/* --------------------------------- auth --------------------------------- */

test('login flow: pending → ready, httpOnly cookie, /api/auth/me with cookie or Bearer', async (t) => {
  const ctx = await boot(t);
  const loginId = await startLogin(ctx);
  const pending = await (await fetch(`${ctx.base}/api/auth/login/status?loginId=${loginId}`)).json();
  assert.deepEqual(pending, { state: 'pending' });

  const entry = await waitFor(() => ctx.pending[0]);
  assert.ok(entry.opts.signal instanceof AbortSignal);
  entry.resolve({ cookies: COOKIES, user: USER });

  let res;
  let ready;
  await waitFor(async () => {
    res = await fetch(`${ctx.base}/api/auth/login/status?loginId=${loginId}`);
    ready = await res.json();
    return ready.state === 'ready';
  });
  assert.deepEqual(ready.user, USER);
  assert.match(ready.token, /^[0-9a-f]{64}$/);
  // the SAP cookies never travel to the browser, only the opaque token
  assert.ok(!JSON.stringify(ready).includes('secret-cookie'));
  assert.ok(!JSON.stringify(ready).includes('token-123'));
  assert.ok(!JSON.stringify(ready).includes('MYSAPSSO2'));

  const cookie = cookieFrom(res);
  assert.ok(cookie, 'sap_token cookie is set');
  assert.equal(cookie.value, ready.token);
  assert.match(cookie.raw, /HttpOnly/i);
  assert.match(cookie.raw, /SameSite=Lax/i);
  assert.match(cookie.raw, /Path=\//i);
  assert.match(cookie.raw, /Max-Age=60(;|$)/i);

  const meCookie = await fetch(`${ctx.base}/api/auth/me`, { headers: { Cookie: `sap_token=${cookie.value}` } });
  assert.equal(meCookie.status, 200);
  const me = await meCookie.json();
  assert.deepEqual(me.user, USER);
  assert.ok(me.expiresIn > 0 && me.expiresIn <= 60_000);

  const meBearer = await fetch(`${ctx.base}/api/auth/me`, { headers: authHeaders(ready.token) });
  assert.equal(meBearer.status, 200);
  assert.deepEqual((await meBearer.json()).user, USER);

  assert.deepEqual(await (await fetch(`${ctx.base}/api/auth/login/status?loginId=nope`)).json(), { state: 'unknown' });
  assert.equal((await fetch(`${ctx.base}/api/auth/login/status`)).status, 400);
  assert.deepEqual(await (await fetch(`${ctx.base}/api/auth/login/status`)).json(), { error: 'חסר מזהה התחברות' });

  const anon = await fetch(`${ctx.base}/api/auth/me`);
  assert.equal(anon.status, 401);
  assert.deepEqual(await anon.json(), { error: 'לא מחובר, יש להתחבר קודם' });
  const forged = await fetch(`${ctx.base}/api/auth/me`, { headers: authHeaders('not-a-real-token') });
  assert.equal(forged.status, 401);
});

test('login failures and cancelled logins are reported through the status endpoint', async (t) => {
  const ctx = await boot(t);
  const id1 = await startLogin(ctx);
  await waitFor(() => ctx.pending[0]);
  ctx.pending[0].reject(new Error('חלון ההתחברות נסגר לפני שההתחברות הושלמה'));
  let status;
  await waitFor(async () => {
    status = await (await fetch(`${ctx.base}/api/auth/login/status?loginId=${id1}`)).json();
    return status.state === 'error';
  });
  assert.deepEqual(status, { state: 'error', error: 'חלון ההתחברות נסגר לפני שההתחברות הושלמה' });
  assert.equal(ctx.app.locals.auth.count(), 0);

  // cancel a pending login: aborts the browser flow and ignores a late success
  const id2 = await startLogin(ctx);
  const entry = await waitFor(() => ctx.pending[1]);
  const cancel = await fetch(`${ctx.base}/api/auth/login/cancel`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ loginId: id2 }),
  });
  assert.deepEqual(await cancel.json(), { ok: true });
  assert.equal(entry.opts.signal.aborted, true);
  assert.deepEqual(await (await fetch(`${ctx.base}/api/auth/login/status?loginId=${id2}`)).json(), { state: 'cancelled' });
  entry.resolve({ cookies: COOKIES, user: USER });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(ctx.app.locals.auth.count(), 0);
  assert.deepEqual(await (await fetch(`${ctx.base}/api/auth/login/status?loginId=${id2}`)).json(), { state: 'cancelled' });
});

test('logout deletes the server session and clears the cookie', async (t) => {
  const ctx = await boot(t);
  const token = await signIn(ctx);
  assert.equal(ctx.app.locals.auth.count(), 1);
  assert.equal((await fetch(`${ctx.base}/api/auth/me`, { headers: authHeaders(token) })).status, 200);

  const out = await fetch(`${ctx.base}/api/auth/logout`, { method: 'POST', headers: authHeaders(token) });
  assert.equal(out.status, 200);
  assert.deepEqual(await out.json(), { ok: true });
  const cleared = cookieFrom(out);
  assert.ok(cleared);
  assert.equal(cleared.value, '');
  assert.equal(ctx.app.locals.auth.count(), 0);

  assert.equal((await fetch(`${ctx.base}/api/auth/me`, { headers: authHeaders(token) })).status, 401);
  assert.equal((await fetch(`${ctx.base}/api/auth/me`, { headers: { Cookie: `sap_token=${token}` } })).status, 401);
  // logging out an unknown token is harmless
  assert.equal((await fetch(`${ctx.base}/api/auth/logout`, { method: 'POST' })).status, 200);
});

/* ---------------------------------- RPC --------------------------------- */

test('RPC requires auth and only allows whitelisted methods', async (t) => {
  const client = makeClient();
  const ctx = await boot(t, { client });

  const anon = await rpc(ctx.base, '', 'semesters');
  assert.equal(anon.status, 401);
  assert.deepEqual(anon.body, { error: 'לא מחובר, יש להתחבר קודם' });
  assert.equal(client.calls.length, 0);

  const token = await signIn(ctx);
  for (const bad of ['not-whitelisted', 'constructor', 'toString', '__proto__', 'wake', 'rawFetch', '']) {
    const r = await rpc(ctx.base, token, bad);
    assert.equal(r.status, 400, bad);
    assert.deepEqual(r.body, { error: 'פעולה לא מוכרת' });
  }
  const missing = await rpc(ctx.base, token, undefined);
  assert.equal(missing.status, 400);
  assert.deepEqual(missing.body, { error: 'חסר שם פעולה' });
  const numeric = await rpc(ctx.base, token, 42);
  assert.equal(numeric.status, 400);
  assert.equal(client.calls.length, 0);
});

test('RPC forwards whitelisted calls to one per-session SAP client and handles required locally', async (t) => {
  const client = makeClient({
    studentName: async (...args) => ['שם', args],
    credits: async () => null,
  });
  const ctx = await boot(t, { client });
  const token = await signIn(ctx, { cookies: COOKIES, user: USER });

  const sems = await rpc(ctx.base, token, 'semesters');
  assert.equal(sems.status, 200);
  assert.deepEqual(sems.body, { ok: true, result: { current: '2026-200', list: [{ id: '2026-200', name: 'חורף 2026-27' }] } });
  assert.equal(ctx.created.length, 1);
  const { options } = ctx.created[0];
  assert.equal(options.cookies, COOKIES);
  assert.equal(options.origin, 'https://portalex.technion.ac.il');
  assert.equal(typeof options.onCookies, 'function');
  assert.equal(typeof options.fetchImpl, 'function');

  // a second call reuses the same client and its (possibly rotated) cookie jar
  const name = await rpc(ctx.base, token, 'studentName', ['HE']);
  assert.equal(name.status, 200);
  assert.deepEqual(name.body, { ok: true, result: ['שם', ['HE']] });
  assert.equal(ctx.created.length, 1);

  // non-array args are ignored; undefined results become null
  const credits = await rpc(ctx.base, token, 'credits', 'oops');
  assert.equal(credits.status, 200);
  assert.deepEqual(credits.body, { ok: true, result: null });

  // 'required' is computed from the local Technion catalogue, not sent to SAP
  const required = await rpc(ctx.base, token, 'required', [{ code: '001101-1-000' }, '']);
  assert.equal(required.status, 200);
  assert.equal(required.body.ok, true);
  assert.equal(required.body.result.year, 'תשפ"ז');
  assert.equal(required.body.result.needs.total, 156.5);
  assert.equal(ctx.created.length, 1);

  // forget passes through
  const forget = await rpc(ctx.base, token, 'forget');
  assert.deepEqual(forget.body, { ok: true, result: 'forgotten' });
  assert.deepEqual(client.calls, [['semesters'], ['forget']]);

  // a different login gets its own client
  const token2 = await signIn(ctx, { cookies: 'OTHER=1', user: { name: 'אחר' } });
  await rpc(ctx.base, token2, 'semesters');
  assert.equal(ctx.created.length, 2);
  assert.equal(ctx.created[1].options.cookies, 'OTHER=1');
  assert.notEqual(ctx.created[0].client, ctx.created[1].client);
});

test('RPC maps SAP refusals, HTTP errors and generic failures to proper status codes', async (t) => {
  const client = makeClient({
    courses: async () => { throw Object.assign(new Error('SAP סירב'), { sap: true }); },
    registered: async () => { throw Object.assign(new Error('אסור'), { status: 403 }); },
    pinned: async () => { throw Object.assign(new Error('לא נמצא'), { status: 404 }); },
    groups: async () => { throw new Error('תקלה זמנית'); },
  });
  const ctx = await boot(t, { client });
  const token = await signIn(ctx);

  assert.deepEqual(await rpc(ctx.base, token, 'courses'), { status: 400, body: { error: 'SAP סירב', sap: true } });
  assert.deepEqual(await rpc(ctx.base, token, 'registered'), { status: 403, body: { error: 'אסור', sap: false } });
  assert.deepEqual(await rpc(ctx.base, token, 'pinned'), { status: 404, body: { error: 'לא נמצא', sap: false } });
  assert.deepEqual(await rpc(ctx.base, token, 'groups'), { status: 502, body: { error: 'תקלה זמנית', sap: false } });
});

test('an expired SAP session reported by RPC logs the user out of SuperSap too', async (t) => {
  const client = makeClient({
    semesters: async () => {
      throw Object.assign(new Error('פג תוקף החיבור ל-SAP. יש להתחבר שוב.'), { status: 401, sessionExpired: true });
    },
  });
  const ctx = await boot(t, { client });
  const token = await signIn(ctx);
  const r = await rpc(ctx.base, token, 'semesters');
  assert.equal(r.status, 401);
  assert.deepEqual(r.body, { error: 'פג תוקף החיבור ל-SAP. יש להתחבר שוב.', sessionExpired: true });
  assert.equal(ctx.app.locals.auth.count(), 0);
  assert.equal((await fetch(`${ctx.base}/api/auth/me`, { headers: authHeaders(token) })).status, 401);
});

test('wake endpoint uses the session client and reports failures as 502', async (t) => {
  const ctx = await boot(t);
  const token = await signIn(ctx);
  const ok = await fetch(`${ctx.base}/api/sap/wake`, { method: 'POST', headers: authHeaders(token) });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true });
  assert.deepEqual(ctx.created[0].client.calls, [['wake']]);
  assert.equal((await fetch(`${ctx.base}/api/sap/wake`, { method: 'POST' })).status, 401);

  const broken = await boot(t, { client: makeClient({ wake: async () => { throw new Error('אין רשת'); } }) });
  const token2 = await signIn(broken);
  const fail = await fetch(`${broken.base}/api/sap/wake`, { method: 'POST', headers: authHeaders(token2) });
  assert.equal(fail.status, 502);
  assert.match((await fail.json()).error, /שגיאה בהפעלת סשן סאפ: אין רשת/);
});

/* ------------------------------ raw proxy ------------------------------- */

test('raw proxy passes GET requests and responses through, hiding cookies and hop-by-hop headers', async (t) => {
  const client = makeClient({
    rawFetch: async (path, opts) => {
      client.calls.push(['rawFetch', path, opts]);
      return new Response('raw-body', {
        status: 200, headers: [
          ['content-type', 'application/pdf'],
          ['set-cookie', 'SAP_SESSION=evil; Path=/'],
          ['x-custom', 'yes'],
          ['connection', 'close'],
        ],
      });
    },
  });
  const ctx = await boot(t, { client });
  const token = await signIn(ctx);
  const r = await fetch(`${ctx.base}/api/sap/raw/sap/opu/odata/sap/X/File?x=1`, { headers: { ...authHeaders(token), Accept: 'application/pdf' } });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), 'raw-body');
  assert.equal(r.headers.get('content-type'), 'application/pdf');
  assert.equal(r.headers.get('x-custom'), 'yes');
  assert.equal(r.headers.get('set-cookie'), null);
  assert.equal(client.calls.length, 1);
  assert.equal(client.calls[0][1], '/sap/opu/odata/sap/X/File?x=1');
  assert.equal(client.calls[0][2].method, 'GET');
  assert.equal(client.calls[0][2].headers.Accept, 'application/pdf');
  assert.equal(client.calls[0][2].body, undefined);

  assert.equal((await fetch(`${ctx.base}/api/sap/raw/sap/x`)).status, 401);
});

test('raw proxy validates the upstream path and HTTP method', async (t) => {
  const client = makeClient();
  const ctx = await boot(t, { client });
  const token = await signIn(ctx);
  const bad = await fetch(`${ctx.base}/api/sap/raw//evil.example/x`, { headers: authHeaders(token) });
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { error: 'נתיב לא תקין' });

  const weird = await fetch(`${ctx.base}/api/sap/raw/sap/x`, { method: 'PROPFIND', headers: authHeaders(token) });
  assert.equal(weird.status, 405);
  assert.deepEqual(await weird.json(), { error: 'method not allowed' });
  assert.equal(client.calls.length, 0);
});

test('raw proxy 401/redirect from SAP ends the SuperSap session', async (t) => {
  for (const upstream of [401, 302]) {
    const client = makeClient({
      rawFetch: async () => new Response(null, { status: upstream, headers: upstream === 302 ? { location: 'https://sso.test/' } : {} }),
    });
    const ctx = await boot(t, { client });
    const token = await signIn(ctx);
    const r = await fetch(`${ctx.base}/api/sap/raw/sap/opu/odata/sap/X/Thing`, { headers: authHeaders(token) });
    assert.equal(r.status, 401, `upstream ${upstream}`);
    assert.deepEqual(await r.json(), { error: 'פג תוקף החיבור ל-SAP. יש להתחבר שוב.', sessionExpired: true });
    assert.equal(ctx.app.locals.auth.count(), 0);
    assert.equal((await fetch(`${ctx.base}/api/auth/me`, { headers: authHeaders(token) })).status, 401);
  }
});

test('raw proxy writes fetch a CSRF token when needed and forward body, method override and conditional headers', async (t) => {
  const raw = [];
  const client = makeClient({
    rawFetch: async (path, opts) => {
      raw.push({ path, opts });
      if (opts.headers['X-CSRF-Token'] === 'Fetch') {
        return jsonResponse({ d: { ok: true } }, { headers: { 'x-csrf-token': 'TOKEN-X' } });
      }
      return new Response('{"d":{"done":true}}', { status: 200, headers: { 'content-type': 'application/json', 'x-csrf-token': 'NEXT-TOKEN' } });
    },
  });
  const ctx = await boot(t, { client });
  const token = await signIn(ctx);
  const r = await fetch(`${ctx.base}/api/sap/raw/sap/opu/odata/sap/Z_TEST/Thing?sap-client=700`, {
    method: 'POST',
    headers: { ...authHeaders(token), 'Content-Type': 'application/json', 'X-HTTP-Method': 'MERGE', 'If-Match': 'W/"1"' },
    body: JSON.stringify({ a: 1 }),
  });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('x-csrf-token'), 'NEXT-TOKEN');
  assert.deepEqual(await r.json(), { d: { done: true } });
  assert.equal(raw.length, 2);
  assert.equal(raw[0].path, '/sap/opu/odata/sap/Z_CM_EV_CDIR_DATA_SRV/?sap-client=700&sap-language=HE');
  assert.equal(raw[0].opts.headers['X-CSRF-Token'], 'Fetch');
  assert.equal(raw[0].opts.headers['X-Requested-With'], 'X');
  const send = raw[1];
  assert.equal(send.path, '/sap/opu/odata/sap/Z_TEST/Thing?sap-client=700');
  assert.equal(send.opts.method, 'POST');
  assert.equal(send.opts.headers['X-CSRF-Token'], 'TOKEN-X');
  assert.equal(send.opts.headers['X-HTTP-Method'], 'MERGE');
  assert.equal(send.opts.headers['If-Match'], 'W/"1"');
  assert.equal(send.opts.body, JSON.stringify({ a: 1 }));

  // when the caller already has a CSRF token, no extra token request is made
  raw.length = 0;
  const r2 = await fetch(`${ctx.base}/api/sap/raw/sap/opu/odata/sap/Z_TEST/Thing`, {
    method: 'DELETE', headers: { ...authHeaders(token), 'X-CSRF-Token': 'CLIENT-TOKEN', 'If-None-Match': 'W/"0"' },
  });
  assert.equal(r2.status, 200);
  assert.equal(raw.length, 1);
  assert.equal(raw[0].opts.headers['X-CSRF-Token'], 'CLIENT-TOKEN');
  assert.equal(raw[0].opts.headers['If-None-Match'], 'W/"0"');
  assert.equal(raw[0].opts.method, 'DELETE');
  assert.equal(raw[0].opts.body, undefined);
});

/* -------------------------- real client integration --------------------- */

test('real SAP client: login cookies are sent, rotated cookies are re-encrypted and reused', async (t) => {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const u = String(url);
    calls.push({ u, headers: { ...(init.headers || {}) } });
    if (u.includes('/SemesterSet?')) {
      return jsonResponse({
        d: { results: [{ PiqYear: '2026', PiqSession: '200', Begda: `/Date(${Date.UTC(2026, 9, 18)})/`, Endda: `/Date(${Date.UTC(2027, 0, 22)})/` }] },
      }, { headers: { 'set-cookie': 'SAP_SESSION=rotated; Path=/; HttpOnly' } });
    }
    if (u.includes('RequestModuleStudent')) return jsonResponse({ d: { results: [] } });
    return jsonResponse({ d: { results: [] } });
  };
  const ctx = await boot(t, {
    factory: null,
    appOptions: { fetchImpl, sapOrigin: 'https://sap.test', now: () => Date.UTC(2026, 10, 1) },
  });
  const token = await signIn(ctx, { cookies: 'SAP_SESSION=initial' });

  const first = await rpc(ctx.base, token, 'semesters');
  assert.equal(first.status, 200);
  assert.deepEqual(first.body, {
    ok: true,
    result: {
      list: [{
        year: '2026', session: '200',
        begin: new Date(Date.UTC(2026, 9, 18)).toISOString(), end: new Date(Date.UTC(2027, 0, 22)).toISOString(),
        id: '2026-200', name: 'חורף 2026-27',
      }],
      current: '2026-200',
    },
  });
  assert.match(calls[0].u, /^https:\/\/sap\.test\/sap\/opu\/odata\/sap\/Z_CM_EV_CDIR_DATA_SRV\/SemesterSet\?/);
  assert.equal(calls[0].headers.Cookie, 'SAP_SESSION=initial');

  // SAP rotated the session cookie: the server session re-encrypted it and keeps the same client
  const session = ctx.app.locals.auth.validate(token);
  assert.equal(session.cookies, 'SAP_SESSION=rotated');
  assert.ok(!session.cookiesEnc.includes('rotated'));
  assert.ok(session.client);

  // a later read reuses the rotated cookie
  const sem = { id: '2026-200', name: 'חורף 2026-27', year: '2026', session: '200', begin: new Date(Date.UTC(2026, 9, 18)).toISOString(), end: new Date(Date.UTC(2027, 0, 22)).toISOString() };
  const second = await rpc(ctx.base, token, 'registered', [sem]);
  assert.equal(second.status, 200);
  assert.deepEqual(second.body, { ok: true, result: [] });
  const regCall = calls.find((c) => c.u.includes('RequestModuleStudent'));
  assert.ok(regCall);
  assert.match(regCall.u, /ZCM_MB_C_RequestModuleStudent\('20261018'\)\/Set\?/);
  assert.equal(regCall.headers.Cookie, 'SAP_SESSION=rotated');
  assert.equal(ctx.app.locals.auth.validate(token).client, session.client);
});

test('real client session expiry surfaces as 401 and expires the SuperSap session', async (t) => {
  const fetchImpl = async () => new Response('', { status: 401 });
  const ctx = await boot(t, { factory: null, appOptions: { fetchImpl, sapOrigin: 'https://sap.test' } });
  const token = await signIn(ctx, { cookies: 'SAP_SESSION=initial' });
  const r = await rpc(ctx.base, token, 'semesters');
  assert.equal(r.status, 401);
  assert.equal(r.body.sessionExpired, true);
  assert.match(r.body.error, /פג תוקף החיבור/);
  assert.equal(ctx.app.locals.auth.count(), 0);
});

/* ------------------------------- bad input ------------------------------ */

test('malformed JSON bodies are rejected with 400', async (t) => {
  const ctx = await boot(t);
  const r = await fetch(`${ctx.base}/api/sap/rpc`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken',
  });
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), { error: 'JSON לא תקין' });
});

test('the web version is served at / and the original interface at /classic/', async (t) => {
  const ctx = await boot(t);
  const page = async (path) => { const r = await fetch(ctx.base + path); return { r, body: await r.text() }; };
  assert.match((await page('/')).body, /<script src="site\.js">/);
  assert.match((await page('/classic/')).body, /js\/core\.js/);
  const bundle = await page('/supersap.js');
  assert.equal(bundle.r.status, 200);
  assert.match(bundle.body, /^\/\/ SuperSap \d+\.\d+\.\d+\./);
  // The portal imports the viewer from here: another origin, as a module.
  const pdf = await page('/pdf/pdf.min.mjs');
  assert.match(pdf.r.headers.get('content-type'), /javascript/);
  assert.equal(pdf.r.headers.get('access-control-allow-origin'), '*');
  assert.equal((await page('/api/nope')).r.status, 404);
  assert.equal((await page('/api/health')).r.headers.get('access-control-allow-origin'), null);
});
