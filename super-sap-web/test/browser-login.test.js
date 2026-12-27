'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createBrowserLogin, DEFAULT_LAUNCH_ARGS, launchArgsFor } = require('../lib/browser-login');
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
  getLoginState = null,
  onFill = null,
  onClick = null,
} = {}) {
  const state = {
    closed: false, pageClosed: false, contextClosed: false,
    goto: [], probes: [], wakes: [], apiCalls: [], cookiesCalls: [], fills: [], clicks: [],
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
    async fill(selector, value) {
      state.fills.push({ page: def.name, selector, value });
      if (onFill) await onFill({ page: this, selector, value, state });
    },
    async click(selector) {
      state.clicks.push({ page: def.name, selector });
      if (onClick) await onClick({ page: this, selector, state });
    },
    async close() { this._closed = true; state.pageClosed = true; },
    async evaluate(fn, arg) {
      const src = String(fn);
      if (src.includes('__supersap_login_wake')) {
        state.wakes.push({ page: def.name, src: arg });
        return wakeResult;
      }
      if (src.includes('__supersap_login_state')) {
        return getLoginState ? getLoginState({ page: this, state }) : null;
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
    async close() { state.contextClosed = true; },
  };
  const browser = {
    on(event, cb) { if (event === 'disconnected') state.disconnectCb = cb; },
    async newContext(opts) { state.contextOptions = opts; return context; },
    async close() { state.closed = true; },
  };
  return { browser, state, pages };
}

// A fake Microsoft Entra sign-in: email step → password step → MFA Number Matching
// → (approval) back to the portal. `behavior` can force wrong password, CAPTCHA,
// OTP method, denied push or a never-approved MFA.
function fakeCredentialBrowser({ behavior = 'success', mfaNumber = '42', ...opts } = {}) {
  const flow = {
    phase: behavior === 'captcha' ? 'captcha' : 'email',
    email: '', password: '', emailFilled: false, passwordFilled: false,
    errorText: behavior === 'wrong-password' ? 'הסיסמה או שם המשתמש שלך שגויים' : '',
    mfaPolls: 0,
  };
  const base = (extra = {}) => ({
    url: MS_LOGIN, host: 'login.microsoftonline.com',
    emailVisible: false, passwordVisible: false, signInVisible: false,
    mfaNumber: '', errors: [], captcha: false, captchaText: '',
    staySignedIn: false, otpVisible: false, ...extra,
  });
  let fake;
  const stateFor = () => {
    if (flow.phase === 'portal') return base({ url: `${SAP}/irj/portal`, host: 'portalex.technion.ac.il' });
    if (flow.phase === 'email') return base({ emailVisible: true, signInVisible: true });
    if (flow.phase === 'password') return base({ passwordVisible: true, signInVisible: true });
    if (flow.phase === 'error') return base({ passwordVisible: true, signInVisible: true, errors: [flow.errorText] });
    if (flow.phase === 'captcha') return base({ captcha: true, captchaText: 'captcha' });
    if (flow.phase === 'otp') return base({ otpVisible: true, signInVisible: true });
    if (flow.phase === 'kmsi') return base({ signInVisible: true, staySignedIn: true });
    if (flow.phase === 'mfa') {
      flow.mfaPolls++;
      if (behavior === 'denied') {
        if (flow.mfaPolls >= 2) { flow.phase = 'error'; flow.errorText = 'Sign-in was denied'; return stateFor(); }
      } else if (behavior === 'success' && flow.mfaPolls >= 2) {
        flow.phase = 'portal';
        fake.pages[0]._url = `${SAP}/irj/portal`;
        return base({ url: `${SAP}/irj/portal`, host: 'portalex.technion.ac.il' });
      }
      return base({ mfaNumber });
    }
    return base();
  };
  fake = fakeBrowser({
    startUrl: MS_LOGIN,
    cookies: opts.cookies,
    startResponse: opts.startResponse || (() => jsonResponse({ firstName: 'דנה', lastName: 'כהן', userId: 'DANA' })),
    getLoginState: () => stateFor(),
    onFill: ({ selector, value }) => {
      if (selector === '#i0116') { flow.email = value; flow.emailFilled = true; }
      if (selector === '#i0118') { flow.password = value; flow.passwordFilled = true; }
    },
    onClick: ({ selector }) => {
      if (selector !== '#idSIButton9') return;
      if (flow.phase === 'email') flow.phase = 'password';
      else if (flow.phase === 'password') {
        if (behavior === 'wrong-password') flow.phase = 'error';
        else if (behavior === 'otp') flow.phase = 'otp';
        else if (behavior === 'kmsi') flow.phase = 'kmsi';
        else flow.phase = 'mfa';
      } else if (flow.phase === 'kmsi') flow.phase = 'mfa';
    },
  });
  return { ...fake, flow };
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
  assert.equal(launchOpts().headless, false);
  assert.deepEqual(launchOpts().args, launchArgsFor());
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

/* ---------------------- headless credential login ---------------------- */

test('launch flags: full container-safe list on Linux, --single-process skipped on Windows', () => {
  assert.deepEqual([...DEFAULT_LAUNCH_ARGS], [
    '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process',
  ]);
  assert.deepEqual(launchArgsFor('linux'), [...DEFAULT_LAUNCH_ARGS]);
  assert.deepEqual(launchArgsFor('win32'), [
    '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
  ]);
});

test('credential flow: fills Microsoft email/password, relays MFA number, captures cookies and cleans up', async () => {
  const fake = fakeCredentialBrowser();
  const { login, launchOpts, logs } = makeLogin(fake, { headless: true, timeoutMs: 2000, pollMs: 5, wakeSettleMs: 5 });
  const mfaSeen = [];
  const email = 'student@campus.technion.ac.il';
  const password = 'Sup3r!Secret#42';
  const out = await login({ email, password, onMfa: (n) => mfaSeen.push(n) });

  assert.equal(launchOpts().headless, true);
  assert.deepEqual(out.cookies, 'SAP_SESSION=abc; MYSAPSSO2=sso');
  assert.equal(out.user.username, 'DANA');
  assert.deepEqual(mfaSeen, ['42']);
  assert.equal(fake.flow.emailFilled, true);
  assert.equal(fake.flow.passwordFilled, true);
  assert.deepEqual(fake.state.fills.map((f) => [f.selector, f.value]), [
    ['#i0116', email], ['#i0118', password],
  ]);
  // Password was submitted once, then the browser/page/context were closed.
  assert.equal(fake.state.clicks.filter((c) => c.selector === '#idSIButton9').length, 2);
  assert.equal(fake.state.closed, true);
  assert.equal(fake.state.contextClosed, true);
  assert.equal(fake.state.pageClosed, true);
  // Diagnostics never contain the password, the MFA digits or cookie values.
  assert.ok(logs.some((l) => /MFA number matching challenge displayed/.test(l)));
  assert.ok(logs.some((l) => /password submitted/.test(l)));
  assert.ok(!logs.some((l) => l.includes(password) || l.includes('Sup3r') || l.includes('42')));
  assert.ok(!logs.some((l) => /abc|sso/.test(l)));
});

test('credential flow: wrong password fails with a clear error and closes the browser', async () => {
  const fake = fakeCredentialBrowser({ behavior: 'wrong-password' });
  const { login, logs } = makeLogin(fake, { headless: true, timeoutMs: 2000, pollMs: 5 });
  const password = 'WrongPass!123';
  await assert.rejects(
    login({ email: 'student@technion.ac.il', password }),
    (err) => err.code === 'INVALID_CREDENTIALS' && /סיסמה/.test(err.message),
  );
  assert.equal(fake.state.closed, true);
  assert.equal(fake.state.contextClosed, true);
  assert.ok(!logs.some((l) => l.includes(password)));
});

test('credential flow: CAPTCHA challenge is reported cleanly instead of hanging', async () => {
  const fake = fakeCredentialBrowser({ behavior: 'captcha' });
  const { login } = makeLogin(fake, { headless: true, timeoutMs: 2000, pollMs: 5 });
  await assert.rejects(
    login({ email: 'student@technion.ac.il', password: 'pw' }),
    (err) => err.code === 'CAPTCHA' && /CAPTCHA|אנושי/.test(err.message),
  );
  assert.equal(fake.state.closed, true);
  assert.equal(fake.state.fills.length, 0);
});

test('credential flow: unsupported OTP method fails fast with a clear error', async () => {
  const fake = fakeCredentialBrowser({ behavior: 'otp' });
  const { login } = makeLogin(fake, { headless: true, timeoutMs: 2000, pollMs: 5 });
  await assert.rejects(
    login({ email: 'student@technion.ac.il', password: 'pw' }),
    (err) => err.code === 'MFA_METHOD' && /Number Matching/.test(err.message),
  );
  assert.equal(fake.state.closed, true);
});

test('credential flow: MFA denial from the phone is reported', async () => {
  const fake = fakeCredentialBrowser({ behavior: 'denied' });
  const { login } = makeLogin(fake, { headless: true, timeoutMs: 2000, pollMs: 5 });
  await assert.rejects(
    login({ email: 'student@technion.ac.il', password: 'pw' }),
    (err) => err.code === 'MFA_DENIED' && /נדחתה/.test(err.message),
  );
  assert.equal(fake.state.closed, true);
});

test('credential flow: times out if MFA is never approved, and closes the browser', async () => {
  const fake = fakeCredentialBrowser({ behavior: 'mfa-timeout' });
  const { login } = makeLogin(fake, { headless: true, timeoutMs: 80, pollMs: 5, wakeSettleMs: 5 });
  const mfaSeen = [];
  await assert.rejects(
    login({ email: 'student@technion.ac.il', password: 'pw', onMfa: (n) => mfaSeen.push(n) }),
    (err) => err.code === 'TIMEOUT' && /לא הושלמה/.test(err.message) && /אימות הדו־שלבי/.test(err.message),
  );
  assert.deepEqual(mfaSeen, ['42']);
  assert.equal(fake.state.closed, true);
  assert.equal(fake.state.contextClosed, true);
});

test('credential flow: times out when the Microsoft form never appears', async () => {
  const fake = fakeBrowser({ startUrl: 'about:blank', startResponse: () => new Response('', { status: 401 }) });
  const { login } = makeLogin(fake, { headless: true, timeoutMs: 60, pollMs: 5 });
  await assert.rejects(
    login({ email: 'student@technion.ac.il', password: 'pw' }),
    (err) => err.code === 'TIMEOUT' && /לא הושלמה/.test(err.message),
  );
  assert.equal(fake.state.closed, true);
});

test('credential flow: aborting while waiting for MFA cancels and cleans up', async () => {
  const fake = fakeCredentialBrowser({ behavior: 'mfa-timeout' });
  const { login } = makeLogin(fake, { headless: true, timeoutMs: 5000, pollMs: 5 });
  const controller = new AbortController();
  const p = login({
    email: 'student@technion.ac.il', password: 'pw', signal: controller.signal,
    onMfa: () => controller.abort(),
  });
  await assert.rejects(p, (err) => err.code === 'CANCELLED');
  assert.equal(fake.state.closed, true);
});

test('credential flow: missing email or password is rejected before launching a browser', async () => {
  let launched = false;
  const login = createBrowserLogin({
    loginUrl: LOGIN_URL, sapOrigin: SAP, timeoutMs: 1000, pollMs: 5,
    headless: true,
    launchImpl: async () => { launched = true; throw new Error('should not launch'); },
  });
  await assert.rejects(login({ email: 'student@technion.ac.il' }), (err) => err.code === 'INVALID_INPUT');
  assert.equal(launched, false);
});

test('null-safe finally: a failure after launch still closes the context and browser', async () => {
  let closed = false;
  let contextClosed = false;
  const login = createBrowserLogin({
    loginUrl: LOGIN_URL, sapOrigin: SAP, timeoutMs: 1000, pollMs: 5, headless: true,
    launchImpl: async () => ({
      on() {},
      async version() { return '143.0.0.0'; },
      async newContext() {
        return {
          async newPage() { throw new Error('boom'); },
          async close() { contextClosed = true; },
        };
      },
      async close() { closed = true; },
    }),
  });
  await assert.rejects(login({}), /boom/);
  assert.equal(closed, true);
  assert.equal(contextClosed, true);
});

test('null-safe finally: launch failure propagates without throwing in cleanup', async () => {
  const login = createBrowserLogin({
    loginUrl: LOGIN_URL, sapOrigin: SAP, timeoutMs: 1000, pollMs: 5, headless: true,
    launchImpl: async () => { throw new Error('browser missing'); },
  });
  await assert.rejects(login({}), /browser missing/);
});
