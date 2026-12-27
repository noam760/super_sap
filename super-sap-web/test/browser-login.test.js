'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createBrowserLogin } = require('../lib/browser-login');
const { jsonResponse } = require('./helpers');

const SAP = 'https://portalex.technion.ac.il';
const LOGIN_URL = `${SAP}/irj/portal`;
const MS_LOGIN = 'https://login.microsoftonline.com/f1502c4c-ee2e-411c-9715-c855f6753b84/saml2';

const PORTAL_COOKIES = [
  { name: 'SAP_SESSION', value: 'abc', domain: 'portalex.technion.ac.il', path: '/' },
  { name: 'MYSAPSSO2', value: 'sso', domain: '.technion.ac.il', path: '/' },
  { name: 'ESTSAUTH', value: 'ms', domain: '.login.microsoftonline.com', path: '/' },
  { name: 'EXPIRED', value: 'old', domain: 'portalex.technion.ac.il', path: '/', expires: 1 },
];

function fakeBrowser({
  startUrl = `${SAP}/irj/portal`,
  extraPages = [],
  startResponse = () => new Response('', { status: 404 }),
  cookies = PORTAL_COOKIES,
  wakeResult = true,
} = {}) {
  const state = {
    closed: false, goto: [], probes: [], wakes: [], apiCalls: [], cookiesCalls: [],
    contextOptions: null, disconnectCb: null,
  };
  const defs = [{ name: 'main', url: startUrl }, ...extraPages];
  const pages = defs.map((def) => ({
    _name: def.name,
    _url: def.url,
    _closed: false,
    url() { return this._url; },
    isClosed() { return this._closed; },
    async goto(url, opts) { state.goto.push([url, opts]); },
    async bringToFront() {},
    async evaluate(fn, arg) {
      const src = String(fn);
      if (src.includes('__supersap_login_wake')) {
        state.wakes.push({ page: def.name, src: arg });
        return wakeResult;
      }
      state.probes.push({ page: def.name, url: arg });
      const out = await startResponse(arg, { page: def.name });
      if (out instanceof Response) {
        const text = await out.text();
        let json = null;
        try { json = JSON.parse(text); } catch { /* not JSON */ }
        return { ok: out.ok, status: out.status, type: out.headers.get('content-type') || '', json };
      }
      return out; // { error } or a pre-shaped probe result
    },
  }));

  const context = {
    async newPage() { return pages[0]; },
    pages() { return pages.filter((p) => !p._closed); },
    request: {
      async get(url, opts) {
        state.apiCalls.push([url, opts]);
        const out = await startResponse(url, opts);
        if (out instanceof Response) {
          const body = await out.clone().text();
          return {
            ok: () => out.ok,
            status: () => out.status,
            headers: () => Object.fromEntries(out.headers),
            json: async () => JSON.parse(body),
            text: async () => body,
          };
        }
        return out;
      },
    },
    async cookies(origin) {
      state.cookiesCalls.push(origin === undefined ? null : origin);
      return cookies;
    },
  };
  const browser = {
    on(event, cb) { if (event === 'disconnected') state.disconnectCb = cb; },
    async newContext(opts) { state.contextOptions = opts; return context; },
    async close() { state.closed = true; },
  };
  return { browser, state, pages };
}

function makeLogin(fake, extra = {}) {
  let launchOpts = null;
  const logs = [];
  const login = createBrowserLogin({
    loginUrl: LOGIN_URL, sapOrigin: SAP, pollMs: 5, timeoutMs: 400, wakeSettleMs: 5, headless: false,
    launchImpl: async (opts) => { launchOpts = opts; return fake.browser; },
    log: (line) => logs.push(line),
    ...extra,
  });
  return { login, launchOpts: () => launchOpts, logs };
}

test('real login flow: checks start_up from inside the portal page and captures only portal cookies', async () => {
  const fake = fakeBrowser({
    startResponse: () => jsonResponse({ firstName: 'דנה', lastName: 'כהן', userId: 'DANA' }),
  });
  const { login, launchOpts, logs } = makeLogin(fake);
  const out = await login({});
  assert.deepEqual(launchOpts(), { headless: false });
  assert.deepEqual(out, { cookies: 'SAP_SESSION=abc; MYSAPSSO2=sso', user: { name: 'דנה כהן', username: 'DANA' } });
  assert.equal(fake.state.closed, true);
  assert.deepEqual(fake.state.goto.map(([u]) => u), [LOGIN_URL]);
  assert.equal(fake.state.contextOptions.locale, 'he-IL');
  // The probe runs as a same-origin fetch inside the real portal page (browser cookies + network stack).
  assert.equal(fake.state.probes.length, 1);
  assert.equal(fake.state.probes[0].page, 'main');
  assert.ok(fake.state.probes[0].url.includes('/sap/bc/ui2/start_up?sap-client=700&sap-language=HE'));
  // No launchpad needed when start_up already reports a user.
  assert.equal(fake.state.wakes.length, 0);
  assert.equal(fake.state.apiCalls.length, 0);
  // Cookies are read from the whole browser context, then filtered to the Technion portal.
  assert.deepEqual(fake.state.cookiesCalls, [null]);
  // Diagnostics mention statuses/cookie names, never cookie values.
  assert.ok(logs.some((l) => /start_up: 200/.test(l)));
  assert.ok(logs.some((l) => /cookies: SAP_SESSION, MYSAPSSO2/.test(l)));
  assert.ok(!logs.some((l) => /abc|sso/.test(l)));
});

test('when start_up has no user yet, loads the Fiori launchpad in a hidden browser frame and retries', async () => {
  let n = 0;
  const fake = fakeBrowser({
    startResponse: (url) => {
      n++;
      if (n === 1) return new Response('<html><body>login</body></html>', { status: 401, headers: { 'content-type': 'text/html' } });
      if (n === 2) return new Response('<html>still starting</html>', { status: 200, headers: { 'content-type': 'text/html' } });
      return jsonResponse({ fullName: 'רק שם', userId: 'X1' });
    },
  });
  const { login } = makeLogin(fake);
  const out = await login({});
  assert.deepEqual(out, { cookies: 'SAP_SESSION=abc; MYSAPSSO2=sso', user: { name: 'רק שם', username: 'X1' } });
  assert.equal(fake.state.wakes.length, 1);
  assert.ok(fake.state.wakes[0].src.includes('/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sap-client=700&sap-language=HE'));
  // The launchpad must run as a page in the browser (its JS creates the SAP session), not as a plain API fetch.
  assert.equal(fake.state.apiCalls.length, 0);
  assert.equal(fake.state.probes.length, 3);
  assert.ok(fake.state.probes[0].url.includes('/start_up'));
  assert.ok(fake.state.probes[1].url.includes('/start_up'));
});

test('login keeps polling across a popup/new tab that lands on the old SAP portal', async () => {
  let calls = 0;
  const fake = fakeBrowser({
    startUrl: MS_LOGIN,
    extraPages: [{ name: 'portal', url: `${SAP}/irj/portal` }],
    startResponse: () => {
      calls++;
      return calls < 2 ? new Response('', { status: 401 }) : jsonResponse({ firstName: 'א', lastName: 'ב', userId: 'AB' });
    },
  });
  const { login } = makeLogin(fake);
  const out = await login({});
  assert.equal(out.user.username, 'AB');
  assert.equal(fake.state.probes[0].page, 'portal');
  assert.ok(fake.state.probes.every((p) => p.page === 'portal'));
});

test('falls back to the request context when the page fetch is blocked', async () => {
  let pageCalls = 0;
  const fake = fakeBrowser({
    startResponse: (url, opts) => {
      if (opts && opts.timeout) return jsonResponse({ fullName: 'גיבוי', userId: 'BAK' }); // API request context call
      pageCalls++;
      return { error: 'Refused to connect (CSP)' };
    },
  });
  const { login } = makeLogin(fake);
  const out = await login({});
  assert.deepEqual(out, { cookies: 'SAP_SESSION=abc; MYSAPSSO2=sso', user: { name: 'גיבוי', username: 'BAK' } });
  assert.equal(pageCalls, 1);
  assert.equal(fake.state.apiCalls.length, 1);
  assert.equal(fake.state.apiCalls[0][1].maxRedirects, 0);
});

test('times out when the student never finishes signing in, and closes the browser', async () => {
  const fake = fakeBrowser({ startResponse: () => new Response('', { status: 401 }) });
  const { login } = makeLogin(fake, { timeoutMs: 40, pollMs: 5 });
  await assert.rejects(login({}), /לא הושלמה/);
  assert.equal(fake.state.closed, true);
});

test('closing the sign-in window early stops the flow with a clear error', async () => {
  const fake = fakeBrowser({
    startResponse: () => { fake.state.disconnectCb?.(); return new Response('', { status: 404 }); },
  });
  const { login } = makeLogin(fake);
  await assert.rejects(login({}), /חלון ההתחברות נסגר/);
  assert.equal(fake.state.closed, true);
});

test('closing every tab stops the flow with a clear error even without a browser disconnect event', async () => {
  const fake = fakeBrowser({
    startResponse: () => { fake.pages.forEach((p) => { p._closed = true; }); return new Response('', { status: 401 }); },
  });
  const { login } = makeLogin(fake);
  await assert.rejects(login({}), /חלון ההתחברות נסגר/);
  assert.equal(fake.state.closed, true);
});

test('aborting the login cancels it', async () => {
  const fake = fakeBrowser({ startResponse: () => new Response('', { status: 404 }) });
  const { login } = makeLogin(fake, { timeoutMs: 5000, pollMs: 20, wakeSettleMs: 20 });
  const controller = new AbortController();
  const p = login({ signal: controller.signal });
  setTimeout(() => controller.abort(), 10);
  await assert.rejects(p, (err) => err.code === 'CANCELLED');
  assert.equal(fake.state.closed, true);
});

test('no session cookies means no session', async () => {
  const fake = fakeBrowser({
    cookies: [],
    startResponse: () => jsonResponse({ fullName: 'רק שם', userId: 'X' }),
  });
  const { login } = makeLogin(fake);
  await assert.rejects(login({}), /עוגיות/);
  assert.equal(fake.state.closed, true);
});
