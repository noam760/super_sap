'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../lib/app');
const { allowed } = require('../lib/remote-view');

// The site in front of an SAP that is a function, with one student signed in.
async function site(t, sap) {
  const asked = [];
  const app = createApp({ secret: 'x', sapOrigin: 'https://sap.example', login: async () => ({ cookies: 'S=1', user: { name: 'x' } }),
    fetchImpl: async (url, o) => { asked.push({ url: String(url), ...o }); return sap(new URL(url), o); } });
  const server = app.listen(0); t.after(() => server.close()); await new Promise((d) => server.once('listening', d));
  const base = `http://127.0.0.1:${server.address().port}`;
  const { loginId } = await (await fetch(`${base}/api/auth/login/start`, { method: 'POST' })).json();
  let token; for (let i = 0; !token && i < 50; i++) { await new Promise((d) => setTimeout(d, 10)); ({ token } = await (await fetch(`${base}/api/auth/login/status?loginId=${loginId}`)).json()); }
  asked.length = 0;
  return { asked, get: (path, o = {}) => fetch(base + path, { redirect: 'manual', ...o, headers: { cookie: `sap_token=${token}`, ...o.headers } }) };
}
const json = (x, headers) => new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json', ...headers } });

test('a request goes to SAP with the session of the student, and only safe headers come back', async (t) => {
  const { get, asked } = await site(t, () => json({ d: 1 }, { 'set-cookie': 'S=2', 'x-frame-options': 'DENY', 'x-csrf-token': 'T', 'cache-control': 'public, max-age=60' }));
  const r = await get('/sap/opu/odata/X?a=1', { headers: { 'x-csrf-token': 'Fetch', 'x-forwarded-for': '1.2.3.4' } });
  assert.deepEqual(await r.json(), { d: 1 });
  assert.equal(asked[0].url, 'https://sap.example/sap/opu/odata/X?a=1');
  assert.equal(asked[0].headers['x-csrf-token'], 'Fetch'); assert.equal(asked[0].headers['x-forwarded-for'], undefined);
  assert.equal(asked[0].headers.Cookie, 'S=1'); // the token of the site is not sent on
  assert.equal(r.headers.get('set-cookie'), null); assert.equal(r.headers.get('x-frame-options'), 'SAMEORIGIN'); // of the site, not of SAP
  assert.equal(r.headers.get('x-csrf-token'), 'T');
  assert.equal(r.headers.get('cache-control'), 'private, max-age=60');
});

test('what is written arrives as it is', async (t) => {
  const { get, asked } = await site(t, () => json({}));
  await get('/sap/opu/odata/$batch', { method: 'POST', body: '{"a": "א"}', headers: { 'content-type': 'application/json' } });
  assert.equal(Buffer.from(asked[0].body).toString(), '{"a": "א"}'); assert.equal(asked[0].headers.Origin, 'https://sap.example');
});

test('another site cannot act through a student who is signed in', async (t) => {
  const { get, asked } = await site(t, () => json({}));
  for (const from of ['cross-site', 'same-site', 'none']) assert.equal((await get('/sap/opu/x', { headers: { 'sec-fetch-site': from } })).status, 403);
  assert.equal(asked.length, 0);
});

test('without a session nothing reaches SAP', async (t) => {
  const { get, asked } = await site(t, () => json({}));
  const r = await get('/sap/opu/x', { headers: { cookie: '' } });
  assert.equal(r.status, 401); assert.equal(r.headers.get('x-supersap-signed-out'), '1'); assert.equal(asked.length, 0);
});

test('one refusal keeps the student signed in, and a session that ended does not', async (t) => {
  let user = { id: 'X' };
  const { get } = await site(t, (u) => (u.pathname.endsWith('start_up') ? json(user) : new Response('', { status: 401 })));
  const r = await get('/sap/opu/x'); assert.equal(r.status, 401); assert.equal(r.headers.get('x-supersap-signed-out'), null);
  user = {};
  const other = await site(t, (u) => (u.pathname.endsWith('start_up') ? json(user) : new Response('', { status: 302, headers: { location: 'https://login.example/' } })));
  assert.equal((await other.get('/sap/opu/x')).headers.get('x-supersap-signed-out'), '1');
});

test('the browser of the sign-in goes only to the pages of the sign-in', () => {
  assert(allowed('https://portalex.technion.ac.il/x', true)); assert(allowed('https://login.microsoftonline.com/x', true));
  for (const u of ['https://example.com/', 'http://portalex.technion.ac.il/', 'https://technion.ac.il.example.com/', 'file:///etc/passwd', 'https://xtechnion.ac.il/']) assert(!allowed(u, true), u);
  for (const u of ['https://127.0.0.1/', 'https://169.254.169.254/', 'https://localhost/', 'http://example.com/', 'file:///etc/passwd']) assert(!allowed(u, false), u);
});
