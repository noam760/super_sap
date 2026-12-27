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
