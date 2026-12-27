// Signing in through the site, against a pretend portal: a real browser on the server side, and
// another as the student. node scripts/signin-check.js [folder for screenshots]
const http = require('http'), assert = require('assert'), path = require('path'), fs = require('fs');
const { chromium } = require('playwright-core');
const { createApp } = require('../lib/app');
const { createBrowserLogin } = require('../lib/browser-login');
const { allowed } = require('../lib/remote-view');
const shots = process.argv[2], listen = (server) => new Promise((done) => server.listen(0, '127.0.0.1', () => done(`http://127.0.0.1:${server.address().port}`)));
const PASSWORD = 'pa55-Word!', got = [], seen = [], logs = [];
let over = false;

(async () => {
  const portal = http.createServer((req, res) => {
    const inside = /SAP_SESSION=ok/.test(req.headers.cookie || '') && !over, html = (body, more = {}) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ...more }); res.end(`<!doctype html><meta name=viewport content="width=device-width"><body style="font:18px Arial;margin:40px">${body}`); };
    const u = new URL(req.url, 'http://x');
    if (req.method === 'POST' && u.pathname === '/signin') { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { got.push(Object.fromEntries(new URLSearchParams(b))); res.writeHead(302, { Location: '/irj/portal', 'Set-Cookie': 'SAP_SESSION=ok; Path=/; HttpOnly' }); res.end(); }); return; }
    if (u.pathname.startsWith('/sap/')) {
      seen.push({ url: req.url, method: req.method, headers: req.headers });
      if (!inside) { res.writeHead(302, { Location: 'https://login.microsoftonline.com/saml2' }); return res.end(); }
      if (u.pathname.endsWith('/start_up')) { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ id: 'X', firstName: 'פלונית', lastName: 'אלמונית' })); }
      if (u.pathname.startsWith('/sap/bc/')) return html('SAP');
      res.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': 'inner=1', 'Cache-Control': 'public, max-age=60' }); return res.end('{"d":{"results":[]}}');
    }
    if (inside) return html('portal');
    html('<h2>Sign in</h2><form method=post action=/signin><p><input name=user placeholder="someone@campus" style="font:inherit;width:240px"><p><input name=pass type=password placeholder=Password style="font:inherit;width:240px"><p><button style="font:inherit">Sign in</button></form><div style="height:1500px"></div>');
  });
  const SAP = await listen(portal), mine = (url, top) => url.startsWith(`${SAP}/`) || allowed(url, top);
  const login = createBrowserLogin({ loginUrl: `${SAP}/`, sapOrigin: SAP, remote: true, isAllowed: mine, pollMs: 300, wakeSettleMs: 200, aloneMs: 2500, log: (l) => logs.push(l) });
  const server = http.createServer(createApp({ login, sapOrigin: SAP, secret: 'x' })), SITE = await listen(server);
  const browser = await chromium.launch({ executablePath: process.env.LOGIN_BROWSER_PATH || undefined }), errors = [];
  try {
    for (const phone of [false, true]) {
      over = false;
      const ctx = await browser.newContext(phone ? { viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
      const page = await ctx.newPage(), shot = async (n) => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${phone ? 'phone' : 'computer'}-${n}.png`) }); } };
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(SITE); await page.getByRole('button', { name: 'התחברות עם החשבון הטכניוני' }).waitFor(); await shot('welcome');
      await page.getByRole('button', { name: 'התחברות עם החשבון הטכניוני' }).click();
      const picture = page.getByAltText('דף ההתחברות של הטכניון'); await picture.waitFor(); await page.waitForTimeout(500);
      const view = await page.evaluate(() => { const r = document.querySelector('.stage img').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width }; });
      const press = (x, y) => (phone ? page.touchscreen.tap(view.x + x, view.y + y) : page.mouse.click(view.x + x, view.y + y));
      // Someone else, meanwhile: is told to wait, and cannot see this sign-in
      const other = await fetch(`${SITE}/api/auth/login/start`, { method: 'POST' }); assert.equal(other.status, 503);
      await press(120, 110); await page.keyboard.type('someone@campusX'); await page.keyboard.press('Backspace');
      await page.keyboard.press('Tab'); await page.keyboard.type(PASSWORD); await page.waitForTimeout(500); await shot('signin');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.body.inert, null, { timeout: 15e3 }); // SuperSap covers the page
      assert.deepEqual(got.pop(), { user: 'someone@campus', pass: PASSWORD });
      await page.waitForTimeout(700); await shot('inside');
      const cookies = await ctx.cookies(); assert(cookies.every((c) => c.httpOnly && c.sameSite === 'Strict')); assert(!cookies.some((c) => /SAP_SESSION|inner/.test(c.name)), 'the cookies of SAP stay on the server');
      const inner = seen.filter((x) => x.url.startsWith('/sap/opu/')); assert(inner.length && inner.every((x) => /SAP_SESSION=ok/.test(x.headers.cookie) && !/sap_token/.test(x.headers.cookie)));
      // A link on another site cannot act in SAP, and the answers are for this browser only
      const token = cookies.find((c) => c.name === 'sap_token').value, ask = (more) => fetch(`${SITE}/sap/opu/odata/x`, { headers: { cookie: `sap_token=${token}`, ...more } });
      assert.equal((await ask({ 'sec-fetch-site': 'cross-site' })).status, 403); const own = await ask({ 'sec-fetch-site': 'same-origin' }); assert.equal(own.status, 200); assert.equal(own.headers.get('cache-control'), 'private, max-age=60'); assert.equal(own.headers.get('set-cookie'), null);
      // Coming back does not ask to sign in again. When SAP ends the session, it does
      await page.reload(); await page.waitForFunction(() => document.body.inert);
      over = true; await page.evaluate(() => fetch('/sap/opu/odata/x', { headers: { Accept: 'application/json' } }).catch(() => {})).catch(() => {}); await page.getByText('ההתחברות ל-SAP הסתיימה').waitFor({ timeout: 15e3 });
      assert.equal((await ask({})).status, 401);
      // Leaving in the middle gives the place to the next one
      over = false; await page.getByRole('button', { name: 'התחברות עם החשבון הטכניוני' }).click(); await picture.waitFor(); await ctx.close();
      let free = false; for (let i = 0; i < 30 && !free; i++) { await new Promise((r) => setTimeout(r, 300)); const r = await fetch(`${SITE}/api/auth/login/start`, { method: 'POST' }); free = r.ok; if (r.ok) await fetch(`${SITE}/api/auth/login/cancel`, { method: 'POST', headers: { 'content-type': 'application/json', cookie: r.headers.get('set-cookie').split(';')[0] }, body: JSON.stringify({ loginId: (await r.json()).loginId }) }); }
      assert(free, 'the place is free again'); await new Promise((r) => setTimeout(r, 900));
      console.log(phone ? 'phone: passed' : 'computer: passed');
    }
    assert.deepEqual(errors, []); assert(!logs.join().includes(PASSWORD) && !logs.join().includes('someone'), 'nothing typed is in the log');
    for (const [url, top, yes] of [['https://login.microsoftonline.com/x', true, true], ['https://example.com/', true, false], ['https://technion.ac.il.example.com/', true, false], ['http://127.0.0.1/', false, false], ['https://10.0.0.1/', false, false], ['https://169.254.169.254/', false, false], ['https://db.internal/', false, false], ['file:///etc/passwd', true, false], ['https://aadcdn.msauth.net/a.js', false, true]]) assert.equal(allowed(url, top), yes, url);
    console.log('sign-in: passed');
  } catch (e) { console.error(e); console.error(logs.slice(-15).join('\n'), errors); process.exitCode = 1; } finally { await browser.close(); server.closeAllConnections(); server.close(); portal.closeAllConnections(); portal.close(); }
})();
