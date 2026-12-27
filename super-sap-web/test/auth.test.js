'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createAuthManager } = require('../lib/auth');
const { decrypt } = require('../lib/crypto');
const { deferred, waitFor, sleep } = require('./helpers');

test('pending login becomes ready, stores cookies encrypted and returns an opaque token', async () => {
  const gate = deferred();
  let signal;
  let clock = 5000;
  const auth = createAuthManager({
    secret: 's3cret', ttlMs: 1000, now: () => clock,
    login: (opts) => { signal = opts.signal; return gate.promise; },
  });
  const id = auth.startLogin();
  assert.match(id, /^[0-9a-f]{64}$/);
  assert.deepEqual(auth.getLoginStatus(id), { state: 'pending' });
  await waitFor(() => signal);
  assert.ok(signal instanceof AbortSignal);
  assert.equal(signal.aborted, false);

  gate.resolve({ cookies: 'SAP_SESSION=abc; MYSAPSSO2=xyz', user: { name: 'דנה' } });
  const st = await waitFor(() => { const s = auth.getLoginStatus(id); return s.state === 'ready' ? s : null; });
  assert.equal(st.user.name, 'דנה');
  assert.match(st.token, /^[0-9a-f]{64}$/);
  assert.equal(auth.count(), 1);

  const session = auth.validate(st.token);
  assert.ok(session);
  assert.equal(session.cookies, 'SAP_SESSION=abc; MYSAPSSO2=xyz');
  assert.equal(session.user.name, 'דנה');
  assert.ok(!session.cookiesEnc.includes('MYSAPSSO2'));
  assert.ok(!session.cookiesEnc.includes('abc'));
  assert.equal(decrypt(session.cookiesEnc, 's3cret'), session.cookies);
  assert.equal(session.expiresAt, 6000);

  assert.equal(auth.validate('unknown-token'), null);
  assert.equal(auth.validate(''), null);
  assert.equal(auth.validate(undefined), null);
});

test('expiration slides with use and drops the session after ttl of inactivity', async () => {
  let clock = 1000;
  const auth = createAuthManager({
    secret: 'k', ttlMs: 1000, now: () => clock,
    login: async () => ({ cookies: 'A=1', user: {} }),
  });
  const id = auth.startLogin();
  const st = await waitFor(() => { const s = auth.getLoginStatus(id); return s.state === 'ready' ? s : null; });
  assert.equal(auth.validate(st.token).expiresAt, 2000);

  clock = 1999;
  assert.ok(auth.validate(st.token));
  assert.equal(auth.validate(st.token).expiresAt, 2999); // sliding

  clock = 2998;
  assert.ok(auth.validate(st.token));

  clock = 3999;
  assert.equal(auth.validate(st.token), null);
  assert.equal(auth.count(), 0);
});

test('updateCookies re-encrypts rotated cookies and logout deletes the session', async () => {
  const auth = createAuthManager({ secret: 'k', ttlMs: 60000, login: async () => ({ cookies: 'A=1', user: {} }) });
  const id = auth.startLogin();
  const st = await waitFor(() => { const s = auth.getLoginStatus(id); return s.state === 'ready' ? s : null; });

  auth.updateCookies(st.token, 'A=2; B=3');
  const session = auth.validate(st.token);
  assert.equal(session.cookies, 'A=2; B=3');
  assert.equal(decrypt(session.cookiesEnc, 'k'), 'A=2; B=3');
  auth.updateCookies('unknown', 'Z=9'); // ignored
  auth.updateCookies(st.token, ''); // ignored
  assert.equal(auth.validate(st.token).cookies, 'A=2; B=3');

  auth.logout(st.token);
  assert.equal(auth.count(), 0);
  assert.equal(auth.validate(st.token), null);
  assert.deepEqual(auth.getLoginStatus(id).state, 'ready'); // status still readable once, token dead
});

test('cancelling aborts the login and a late result is ignored', async () => {
  const gate = deferred();
  let signal;
  const auth = createAuthManager({
    secret: 'k', login: (opts) => { signal = opts.signal; return gate.promise; }, now: () => 0,
  });
  const id = auth.startLogin();
  await waitFor(() => signal);
  assert.equal(auth.cancelLogin(id), true);
  assert.equal(signal.aborted, true);
  assert.deepEqual(auth.getLoginStatus(id), { state: 'cancelled' });

  gate.resolve({ cookies: 'A=1', user: {} });
  await sleep(10);
  assert.deepEqual(auth.getLoginStatus(id), { state: 'cancelled' });
  assert.equal(auth.count(), 0);

  assert.equal(auth.cancelLogin('missing'), false);
  assert.equal(auth.cancelLogin(id), true); // cancelling again is harmless
  assert.deepEqual(auth.getLoginStatus('missing'), { state: 'unknown' });
});

test('failed logins and empty cookies become an error status without a session', async () => {
  const auth = createAuthManager({
    secret: 'k',
    login: async () => { throw new Error('החלון נסגר לפני שההתחברות הושלמה'); },
    now: () => 0,
  });
  const id = auth.startLogin();
  const st = await waitFor(() => { const s = auth.getLoginStatus(id); return s.state === 'error' ? s : null; });
  assert.equal(st.error, 'החלון נסגר לפני שההתחברות הושלמה');
  assert.equal(st.token, undefined);
  assert.equal(auth.count(), 0);

  const auth2 = createAuthManager({ secret: 'k', login: async () => ({ cookies: '', user: {} }), now: () => 0 });
  const id2 = auth2.startLogin();
  const st2 = await waitFor(() => { const s = auth2.getLoginStatus(id2); return s.state === 'error' ? s : null; });
  assert.match(st2.error, /עוגיות/);
  assert.equal(auth2.count(), 0);
});

test('a login rejected after cancel stays cancelled', async () => {
  const gate = deferred();
  const auth = createAuthManager({ secret: 'k', login: () => gate.promise, now: () => 0 });
  const id = auth.startLogin();
  await sleep(0);
  auth.cancelLogin(id);
  gate.reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
  await sleep(10);
  assert.deepEqual(auth.getLoginStatus(id), { state: 'cancelled' });
});

test('agent login: a one-time code lets a local connector complete the sign-in and open an encrypted session', () => {
  let clock = 1000;
  const auth = createAuthManager({
    secret: 's3cret', ttlMs: 1000, now: () => clock, agentTtlMs: 5000,
    login: async () => ({ cookies: 'unused=1', user: {} }),
  });
  const { loginId, code, expiresIn } = auth.startAgentLogin();
  assert.match(loginId, /^[0-9a-f]{64}$/);
  assert.match(code, /^[0-9a-f]{24}$/);
  assert.equal(expiresIn, 5000);
  assert.deepEqual(auth.getLoginStatus(loginId), { state: 'pending' });
  assert.equal(auth.verifyAgentCode(code), true);
  assert.equal(auth.verifyAgentCode('nope'), false);

  const done = auth.completeAgentLogin(code, { cookies: 'SAP_SESSION=abc; MYSAPSSO2=xyz', user: { name: 'דנה' } });
  assert.deepEqual(done, { ok: true });
  // the pairing code is single-use
  assert.equal(auth.verifyAgentCode(code), false);
  const st = auth.getLoginStatus(loginId);
  assert.equal(st.state, 'ready');
  assert.equal(st.user.name, 'דנה');
  assert.match(st.token, /^[0-9a-f]{64}$/);
  assert.equal(auth.count(), 1);

  const session = auth.validate(st.token);
  assert.equal(session.cookies, 'SAP_SESSION=abc; MYSAPSSO2=xyz');
  assert.equal(session.user.name, 'דנה');
  assert.equal(decrypt(session.cookiesEnc, 's3cret'), session.cookies);
  assert.equal(session.expiresAt, 2000);

  const replay = auth.completeAgentLogin(code, { cookies: 'OTHER=1' });
  assert.equal(replay.ok, false);
  assert.equal(replay.status, 404);
  assert.equal(auth.count(), 1);
});

test('agent login errors: bad code, missing cookies, reported failure, expiry and cancellation', () => {
  let clock = 1000;
  const auth = createAuthManager({ secret: 'k', now: () => clock, agentTtlMs: 1000 });
  const bad = auth.completeAgentLogin('not-a-code', { cookies: 'A=1' });
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 404);

  // missing cookies surfaces an error and burns the code
  const a = auth.startAgentLogin();
  const empty = auth.completeAgentLogin(a.code, { cookies: '' });
  assert.equal(empty.ok, false);
  assert.match(empty.error, /עוגיות/);
  assert.equal(auth.getLoginStatus(a.loginId).state, 'error');
  assert.equal(auth.verifyAgentCode(a.code), false);

  // the connector can report its own failure so the site shows it right away
  const b = auth.startAgentLogin();
  assert.equal(auth.failAgentLogin(b.code, 'חלון ההתחברות נסגר לפני שההתחברות הושלמה'), true);
  assert.deepEqual(auth.getLoginStatus(b.loginId), { state: 'error', error: 'חלון ההתחברות נסגר לפני שההתחברות הושלמה' });
  assert.equal(auth.failAgentLogin(b.code, 'again'), false);

  // unused codes expire
  const c = auth.startAgentLogin();
  clock += 1001;
  assert.equal(auth.verifyAgentCode(c.code), false);
  const expired = auth.getLoginStatus(c.loginId);
  assert.equal(expired.state, 'error');
  assert.match(expired.error, /פג הזמן/);
  assert.equal(auth.completeAgentLogin(c.code, { cookies: 'A=1' }).ok, false);

  // cancelling from the site invalidates the code too
  const d = auth.startAgentLogin();
  assert.equal(auth.verifyAgentCode(d.code), true);
  assert.equal(auth.cancelLogin(d.loginId), true);
  assert.equal(auth.verifyAgentCode(d.code), false);
  assert.deepEqual(auth.getLoginStatus(d.loginId), { state: 'cancelled' });
  assert.equal(auth.completeAgentLogin(d.code, { cookies: 'A=1' }).ok, false);
});

test('expired pending logins do not block new ones and finished logins are garbage collected', async () => {
  let clock = 0;
  const auth = createAuthManager({ secret: 'k', login: async () => ({ cookies: 'A=1', user: {} }), now: () => clock });
  const oldId = auth.startLogin();
  await waitFor(() => auth.getLoginStatus(oldId).state === 'ready');
  clock += 31 * 60 * 1000;
  const newId = auth.startLogin();
  assert.deepEqual(auth.getLoginStatus(oldId), { state: 'unknown' });
  assert.deepEqual(auth.getLoginStatus(newId), { state: 'pending' });
});

/* --------------------------- password login --------------------------- */

test('password login: passes transient credentials, exposes MFA number, then opens an encrypted session', async () => {
  const gate = deferred();
  let received = null;
  let clock = 1000;
  const auth = createAuthManager({
    secret: 's3cret', ttlMs: 1000, now: () => clock, passwordTimeoutMs: 12345,
    login: (opts) => { received = opts; return gate.promise; },
  });
  const start = auth.startPasswordLogin({ email: '  student@technion.ac.il ', password: 'pw-secret-123' });
  assert.equal(start.ok, true);
  assert.match(start.loginId, /^[0-9a-f]{64}$/);
  assert.equal(auth.isBusy(), true);
  assert.deepEqual(auth.getLoginStatus(start.loginId), { state: 'pending' });
  await waitFor(() => received);
  assert.equal(received.email, 'student@technion.ac.il');
  assert.equal(received.password, 'pw-secret-123');
  assert.equal(received.timeoutMs, 12345);
  assert.ok(received.signal instanceof AbortSignal);
  assert.equal(typeof received.onMfa, 'function');

  // invalid MFA values are ignored, a 1-2 digit number switches to the mfa state
  received.onMfa('nope');
  assert.deepEqual(auth.getLoginStatus(start.loginId), { state: 'pending' });
  received.onMfa('42');
  assert.deepEqual(auth.getLoginStatus(start.loginId), { state: 'mfa', mfaNumber: '42' });
  assert.ok(!JSON.stringify(auth.getLoginStatus(start.loginId)).includes('pw-secret-123'));

  gate.resolve({ cookies: 'SAP_SESSION=abc; MYSAPSSO2=xyz', user: { name: 'דנה' } });
  const st = await waitFor(() => { const s = auth.getLoginStatus(start.loginId); return s.state === 'ready' ? s : null; });
  assert.equal(st.user.name, 'דנה');
  assert.equal(st.mfaNumber, undefined);
  assert.match(st.token, /^[0-9a-f]{64}$/);
  assert.equal(st.expiresAt, undefined);
  const session = auth.validate(st.token);
  assert.equal(session.cookies, 'SAP_SESSION=abc; MYSAPSSO2=xyz');
  assert.equal(decrypt(session.cookiesEnc, 's3cret'), session.cookies);
  await waitFor(() => !auth.isBusy());
  assert.ok(!JSON.stringify(st).includes('pw-secret-123'));
});

test('password login: requires email and password and does not launch a browser for blanks', async () => {
  let calls = 0;
  const auth = createAuthManager({ secret: 'k', login: async () => { calls++; return { cookies: 'A=1', user: {} }; }, now: () => 0 });
  for (const bad of [{}, { email: '' , password: 'x' }, { email: 'a@b.c', password: '' }, { email: '   ', password: 'x' }]) {
    const out = auth.startPasswordLogin(bad);
    assert.equal(out.ok, false);
    assert.equal(out.status, 400);
    assert.match(out.error, /מייל וסיסמה/);
  }
  await sleep(10);
  assert.equal(calls, 0);
  assert.equal(auth.isBusy(), false);
});

test('mutex: only one Playwright login (password or interactive) can run at a time', async () => {
  const gates = [];
  const auth = createAuthManager({
    secret: 'k', now: () => 0,
    login: () => { const d = deferred(); gates.push(d); return d.promise; },
  });
  const first = auth.startPasswordLogin({ email: 'a@technion.ac.il', password: 'pw1' });
  assert.equal(first.ok, true);
  await waitFor(() => gates.length === 1);
  assert.equal(auth.isBusy(), true);

  // a second password login is rejected with a clear busy status
  const second = auth.startPasswordLogin({ email: 'b@technion.ac.il', password: 'pw2' });
  assert.equal(second.ok, false);
  assert.equal(second.busy, true);
  assert.equal(second.status, 429);
  assert.match(second.error, /התחברות אחרת/);
  // and so is an interactive browser login; no second browser is launched
  assert.equal(auth.startLogin(), null);
  await sleep(10);
  assert.equal(gates.length, 1);
  assert.deepEqual(auth.startAgentLogin().expiresIn > 0, true); // agent pairing does not launch a browser

  gates[0].resolve({ cookies: 'A=1', user: {} });
  await waitFor(() => auth.getLoginStatus(first.loginId).state === 'ready');
  await waitFor(() => !auth.isBusy());

  // the lock is released after completion
  const third = auth.startLogin();
  assert.match(third, /^[0-9a-f]{64}$/);
  await waitFor(() => gates.length === 2);
  assert.equal(auth.startPasswordLogin({ email: 'c@technion.ac.il', password: 'pw3' }).ok, false);
  gates[1].reject(Object.assign(new Error('failed'), {}));
  await waitFor(() => auth.getLoginStatus(third).state === 'error');
  await waitFor(() => !auth.isBusy());
});

test('password login: cancelling during MFA aborts, ignores late results and releases the mutex', async () => {
  const gate = deferred();
  let received = null;
  const auth = createAuthManager({
    secret: 'k', now: () => 0,
    login: (opts) => { received = opts; return gate.promise; },
  });
  const { loginId } = auth.startPasswordLogin({ email: 'a@technion.ac.il', password: 'pw' });
  await waitFor(() => received);
  received.onMfa('07');
  assert.deepEqual(auth.getLoginStatus(loginId), { state: 'mfa', mfaNumber: '07' });
  assert.equal(auth.cancelLogin(loginId), true);
  assert.equal(received.signal.aborted, true);
  assert.deepEqual(auth.getLoginStatus(loginId), { state: 'cancelled' });
  // callbacks after cancel are ignored
  received.onMfa('99');
  assert.deepEqual(auth.getLoginStatus(loginId), { state: 'cancelled' });
  gate.resolve({ cookies: 'A=1', user: {} });
  await sleep(10);
  assert.deepEqual(auth.getLoginStatus(loginId), { state: 'cancelled' });
  assert.equal(auth.count(), 0);
  assert.equal(auth.isBusy(), false);
});

test('password login: errors after MFA clear the code, create no session and release the mutex', async () => {
  const gate = deferred();
  let received = null;
  const auth = createAuthManager({
    secret: 'k', now: () => 0,
    login: (opts) => { received = opts; return gate.promise; },
  });
  const { loginId } = auth.startPasswordLogin({ email: 'a@technion.ac.il', password: 'pw' });
  await waitFor(() => received);
  received.onMfa('42');
  gate.reject(Object.assign(new Error('ההתחברות לא הושלמה בפרק הזמן שהוקצה. אפשר לנסות שוב.'), { code: 'TIMEOUT' }));
  const st = await waitFor(() => { const s = auth.getLoginStatus(loginId); return s.state === 'error' ? s : null; });
  assert.match(st.error, /לא הושלמה/);
  assert.equal(st.mfaNumber, undefined);
  assert.equal(auth.count(), 0);
  assert.equal(auth.isBusy(), false);
});
