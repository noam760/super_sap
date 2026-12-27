// Real Technion authentication: the portal redirects to Microsoft Entra ID (SAML).
// We open the real portal in a Chrome/Edge window on the user's machine, let them
// sign in with the Technion account (including MFA), let the portal's own Fiori
// launchpad create the SAP back-end session, then capture only the session cookies.
// The password never passes through our server.
const { chromium } = require('playwright-core');
const { createView, viewport } = require('./remote-view');

const DEFAULT_POLL_MS = 1500;
const WAKE_EVERY_MS = 8000;     // re-try booting the launchpad at most this often
const WAKE_SETTLE_MS = 3000;    // time the launchpad iframe gets to create the SAP session
const PROBE_TIMEOUT_MS = 8000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function withTimeout(promise, ms, fallback) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
    if (timer.unref) timer.unref();
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function defaultLaunch(options) {
  if (process.env.LOGIN_BROWSER_PATH) return chromium.launch({ ...options, executablePath: process.env.LOGIN_BROWSER_PATH });
  let lastErr;
  // On a server only the browser that came with playwright-core is there (scripts/install-browser.js).
  for (const channel of options.headless ? [undefined, 'chrome', 'msedge'] : ['chrome', 'msedge', undefined]) {
    try {
      return await chromium.launch({ ...options, ...(channel ? { channel } : {}) });
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('לא נמצא דפדפן Chrome או Edge להפעלת ההתחברות');
}

function userFromStartUp(j) {
  if (!j || typeof j !== 'object') return null;
  const name = j.firstName && j.lastName
    ? `${j.firstName} ${j.lastName}`
    : (j.fullName || j.firstName || j.lastName || '');
  if (!j.userId && !name) return null;
  return { name: String(name).trim(), username: j.userId || '' };
}

function isOpen(page) {
  try { return !(typeof page.isClosed === 'function' && page.isClosed()); } catch { return false; }
}

function onOrigin(page, origin) {
  try {
    const u = String(page.url() || '');
    return u === origin || u.startsWith(`${origin}/`);
  } catch { return false; }
}

function findPortalPage(pages, origin) {
  for (const p of pages) {
    if (isOpen(p) && onOrigin(p, origin)) return p;
  }
  return null;
}

function hostOf(page) {
  try { return new URL(page.url()).hostname; } catch { return 'unknown'; }
}

// Ask SAP's own start-up service from inside the real portal page: this uses the
// browser's cookies and network stack, exactly like the SuperSap extension does.
async function pageProbe(page, url) {
  const call = page.evaluate(async (u) => {
    try {
      const r = await fetch(u, { credentials: 'include', headers: { Accept: 'application/json' }, cache: 'no-store' });
      const text = await r.text();
      let json = null;
      try { json = JSON.parse(text); } catch { /* HTML logon page or error page */ }
      return {
        ok: r.ok, status: r.status, type: r.headers.get('content-type') || '', json,
        ...(json ? { keys: Object.keys(json).slice(0, 12) } : { snippet: text.replace(/\s+/g, ' ').trim().slice(0, 140) }),
      };
    } catch (e) { return { error: String((e && e.message) || e) }; }
  }, url).catch((e) => ({ error: String((e && e.message) || e) }));
  return withTimeout(call, PROBE_TIMEOUT_MS, { error: 'timeout' });
}

// Fallback if the page's own fetch is blocked (e.g. by a page CSP): Playwright's
// request context shares the browser context's cookie jar.
async function apiProbe(context, url) {
  try {
    const r = await context.request.get(url, {
      headers: { Accept: 'application/json' }, timeout: PROBE_TIMEOUT_MS, maxRedirects: 0,
    });
    if (!r.ok() || !/json/i.test(r.headers()['content-type'] || '')) {
      return { ok: false, status: r.status(), type: r.headers()['content-type'] || '', json: null };
    }
    const json = await r.json().catch(() => null);
    return { ok: true, status: r.status(), type: r.headers()['content-type'] || '', json };
  } catch (e) {
    return { error: String((e && e.message) || e) };
  }
}

// Right after SSO the portal may have no session with the SAP back end yet.
// Loading the launchpad out of sight, like the portal's Campus tab does, creates
// it. This has to run in the browser: the launchpad's JavaScript is what boots
// the SAP session, so a plain HTTP request for the HTML is not enough.
async function wake(portal, launchpad) {
  return portal.evaluate((src) => {
    try {
      const old = document.getElementById('__supersap_login_wake');
      if (old) old.remove();
      const frame = document.createElement('iframe');
      frame.id = '__supersap_login_wake';
      frame.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;border:0';
      frame.tabIndex = -1;
      frame.setAttribute('aria-hidden', 'true');
      frame.src = src;
      const finish = () => { try { frame.remove(); } catch { /* gone */ } };
      frame.addEventListener('load', () => setTimeout(finish, 2500));
      setTimeout(finish, 15000);
      document.documentElement.append(frame);
      return true;
    } catch { return false; }
  }, launchpad);
}

// Capture every live cookie that the browser would send to the SAP portal,
// including cookies scoped to sub-paths or to the parent .technion.ac.il domain.
async function captureCookies(context, sapOrigin) {
  let host = '';
  try { host = new URL(sapOrigin).hostname.toLowerCase(); } catch { host = ''; }
  let all = [];
  try { all = await context.cookies(); } catch { all = []; }
  const now = Date.now();
  const domainMatches = (domain) => {
    const d = String(domain || '').replace(/^\./, '').toLowerCase();
    return !!d && (host === d || host.endsWith(`.${d}`));
  };
  const live = (c) => !(c.expires && c.expires > 0 && c.expires * 1000 <= now);
  let cookies = (all || []).filter((c) => domainMatches(c.domain) && live(c));
  if (!cookies.length) {
    try { cookies = ((await context.cookies(sapOrigin)) || []).filter(live); } catch { cookies = []; }
  }
  const seen = new Set();
  return cookies.filter((c) => {
    const key = `${c.name}\u0000${c.domain || ''}\u0000${c.path || '/'}`;
    if (seen.has(key) || !c.name) return false;
    seen.add(key);
    return true;
  });
}

function createBrowserLogin({
  loginUrl,
  sapOrigin,
  timeoutMs = 5 * 60 * 1000,
  pollMs = DEFAULT_POLL_MS,
  wakeSettleMs = WAKE_SETTLE_MS,
  headless = false,
  launchImpl = defaultLaunch,
  log = () => {},
  remote = false,          // shown inside the site and not in a window of this computer
  isAllowed,               // which addresses the remote browser may open (tests)
  aloneMs = 30 * 1000,     // the student closed the page: the browser is not kept for nobody
}) {
  const LAUNCHPAD = `${sapOrigin}/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sap-client=700&sap-language=HE`;
  const START_UP = `${sapOrigin}/sap/bc/ui2/start_up?sap-client=700&sap-language=HE`;
  const note = (msg) => { try { log(msg); } catch { /* logging must never break login */ } };

  const login = async function login({ signal, size, onView } = {}) {
    note('[login] opening sign-in window');
    const browser = await launchImpl(remote ? { headless: true, args: ['--disable-dev-shm-usage', '--disable-gpu'] } : { headless });
    let view = null;
    let closedByUser = false;
    browser.on('disconnected', () => { closedByUser = true; });
    try {
      const seen = remote ? viewport(size) : { width: 1180, height: 820 };
      const context = await browser.newContext({ locale: 'he-IL', viewport: seen, ...(remote && { serviceWorkers: 'block', acceptDownloads: false, deviceScaleFactor: seen.width < 600 ? 2 : 1 }) });
      const page = await context.newPage();
      if (remote) {
        view = createView({ context, size: seen, isAllowed, note });
        await view.start(page);
        onView?.(view);
      }
      await page.goto(loginUrl, { waitUntil: 'domcontentloaded' }).catch((e) => note(`[login] portal navigation: ${String((e && e.message) || e).split('\n')[0]}`));
      if (typeof page.bringToFront === 'function') await page.bringToFront().catch(() => {});

      const started = Date.now();
      const loggedHosts = new Set();
      let user = null;
      let lastWake = 0;

      const check = async (portal) => {
        let st = await pageProbe(portal, START_UP);
        if (st && st.error) {
          note(`[login] in-page start_up failed (${st.error}); trying request context`);
          const alt = await apiProbe(context, START_UP);
          note(`[login] request-context start_up: ${alt && alt.error ? alt.error : `${alt.status || ''} ${alt.type || ''}`.trim()}`);
          if (alt && !alt.error) st = alt;
        }
        if (!st) return null;
        const summary = st.error
          ? st.error
          : `${st.status || ''} ${st.type || ''}${st.json ? ` keys=${(st.keys || []).join(',')}` : st.snippet ? ` body="${st.snippet}"` : ''}`;
        note(`[login] start_up: ${summary.trim()}`);
        return st.ok ? userFromStartUp(st.json) : null;
      };

      const currentPages = () => (typeof context.pages === 'function' ? context.pages() : [page]).filter(isOpen);
      // Only act on a portal page that has stayed on the same URL for a moment: the
      // pre-login /irj/portal/external page redirects to Microsoft almost at once, and
      // we must not inject anything (or fetch from JavaScript) on Microsoft's page.
      let candidate = null;
      let candidateUrl = '';
      let candidateSince = 0;

      while (Date.now() - started < timeoutMs) {
        if (signal?.aborted) throw Object.assign(new Error('ההתחברות בוטלה'), { code: 'CANCELLED' });
        if (view && view.alone() > aloneMs) throw Object.assign(new Error('ההתחברות בוטלה'), { code: 'CANCELLED' });
        if (closedByUser) throw new Error('חלון ההתחברות נסגר לפני שההתחברות הושלמה');

        const open = currentPages();
        if (typeof context.pages === 'function' && !open.length) {
          throw new Error('חלון ההתחברות נסגר לפני שההתחברות הושלמה');
        }

        const lead = open[0] || page;
        const host = hostOf(lead);
        if (host && !loggedHosts.has(host)) {
          loggedHosts.add(host);
          note(`[login] window at ${host}`);
        }

        const portal = findPortalPage(open, sapOrigin);
        if (portal) {
          const url = String(portal.url() || '');
          if (candidate !== portal || candidateUrl !== url) {
            candidate = portal; candidateUrl = url; candidateSince = Date.now();
          }
        } else {
          candidate = null; candidateUrl = ''; candidateSince = 0;
        }
        const settled = portal && candidate === portal && Date.now() - candidateSince >= Math.min(pollMs, 1000);
        if (settled) {
          // The window is back on the Technion portal (usually the old SAP home page).
          // Check whether SAP already reports a signed-in user.
          user = await check(portal);
          if (user) break;

          // Not yet: boot the Fiori launchpad in a hidden iframe of the portal page
          // (what the portal's Campus tab and the SuperSap extension do), then re-check.
          if (Date.now() - lastWake > WAKE_EVERY_MS) {
            lastWake = Date.now();
            note('[login] loading the launchpad in a hidden frame to create the SAP session');
            const woke = await wake(portal, LAUNCHPAD).catch((e) => {
              note(`[login] launchpad frame failed: ${String((e && e.message) || e).split('\n')[0]}`);
              return false;
            });
            const left = timeoutMs - (Date.now() - started);
            if (left > 0) await sleep(Math.min(wakeSettleMs, left));
            if (woke && Date.now() - started < timeoutMs) {
              const again = findPortalPage(currentPages(), sapOrigin);
              if (again) {
                user = await check(again);
                if (user) break;
              }
            }
          }
        }
        await sleep(pollMs);
      }

      if (!user) {
        const where = (typeof context.pages === 'function' ? context.pages() : [page])
          .filter(isOpen).map(hostOf).filter(Boolean);
        note(`[login] timed out; open window hosts: ${where.join(', ') || 'none'}`);
        throw new Error('ההתחברות לא הושלמה בפרק הזמן שהוקצה. אפשר לנסות שוב.');
      }

      const cookies = await captureCookies(context, sapOrigin);
      note(`[login] signed in; cookies: ${cookies.map((c) => c.name).join(', ') || 'none'}`);
      const header = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
      if (!header) throw new Error('לא התקבלו עוגיות סשן מהטכניון');
      return { cookies: header, user };
    } catch (err) {
      note(`[login] failed: ${(err && err.message) || err}`);
      throw err;
    } finally {
      view?.close();
      await browser.close().catch(() => {});
    }
  };
  login.remote = remote;
  return login;
}

module.exports = { createBrowserLogin };
