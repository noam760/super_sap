// Real Technion authentication: the portal redirects to Microsoft Entra ID (SAML).
// We open the real portal in a browser, let it sign in through Microsoft (including
// MFA), let the portal's own Fiori launchpad create the SAP back-end session, then
// capture only the session cookies.
//
// Two ways to sign in:
//  - interactive: the student types the credentials on Microsoft's page, either in
//    a window on this machine or through the remote sign-in view embedded in the
//    site (lib/remote-view.js).
//  - credential: fills Microsoft's email/password form in a (usually headless)
//    browser, relays the MFA Number Matching code through onMfa, waits for the
//    phone approval, then captures the session cookies. The password lives only
//    in local variables for the few milliseconds it takes to fill the form and is
//    cleared right after; it is never logged, stored or put on the login entry.
const { chromium } = require('playwright-core');
const { createView, viewport } = require('./remote-view');

const DEFAULT_POLL_MS = 1500;
const WAKE_EVERY_MS = 8000;     // re-try booting the launchpad at most this often
const WAKE_SETTLE_MS = 3000;    // time the launchpad iframe gets to create the SAP session
const PROBE_TIMEOUT_MS = 8000;

// Container-safe Chromium flags (Render, Docker, small memory limits).
// --single-process is skipped on Windows: Chrome's Windows build disconnects with it.
const DEFAULT_LAUNCH_ARGS = Object.freeze([
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--disable-gpu',
  '--single-process',
]);

// A normal desktop Chrome UA: Playwright's default headless UA says "HeadlessChrome",
// which some login pages (and Microsoft's risk engine) reject.
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const SELECTORS = Object.freeze({
  email: '#i0116',
  password: '#i0118',
  next: '#idSIButton9',
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function launchArgsFor(platform = process.platform) {
  return platform === 'win32'
    ? DEFAULT_LAUNCH_ARGS.filter((arg) => arg !== '--single-process')
    : [...DEFAULT_LAUNCH_ARGS];
}

function loginError(code, message) {
  return Object.assign(new Error(message), { code });
}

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
  // On a server (headless) the Playwright-bundled Chromium is tried first; locally
  // fall back to an installed Chrome/Edge channel when no bundled browser exists.
  const channels = options.headless ? [undefined, 'chrome', 'msedge'] : ['chrome', 'msedge', undefined];
  let lastErr;
  for (const channel of channels) {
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

function isMicrosoftHost(host) {
  return /(^|\.)(login\.microsoftonline\.com|login\.live\.com|login\.microsoft\.com|microsoftonline\.com)$/i.test(String(host || ''));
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

// Read the state of a Microsoft sign-in page (email step, password step, MFA
// number matching, CAPTCHA, error message...). Runs entirely inside the page so
// nothing from the page (tokens, inputs) except the small shape below is returned.
async function inspectLoginPage(page) {
  try {
    return await page.evaluate(() => {
      /* __supersap_login_state */
      const shown = (el) => {
        if (!el) return false;
        const cs = window.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
        if (el.getAttribute('aria-hidden') === 'true') return false;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return false;
        return !!el.offsetParent || cs.position === 'fixed';
      };
      const firstShown = (selector) => {
        for (const el of document.querySelectorAll(selector)) if (shown(el)) return el;
        return null;
      };
      const textOf = (selector) => {
        const el = firstShown(selector);
        return el ? (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 300) : '';
      };
      let mfaNumber = '';
      for (const sel of ['#idRichContext_DisplaySign', '[id*="DisplaySign"]', '[data-testid="displaySign"]']) {
        const el = firstShown(sel);
        if (!el) continue;
        const m = (el.textContent || '').trim().match(/\b(\d{1,2})\b/);
        if (m) { mfaNumber = m[1]; break; }
      }
      const errors = [];
      for (const sel of ['#passwordError', '#usernameError', '#errorMessage', '#idSpan_SAOTCC_ErrorMsg', '#loginMessage']) {
        const t = textOf(sel);
        if (t) errors.push(t);
      }
      for (const el of document.querySelectorAll('[role="alert"]')) {
        if (!shown(el)) continue;
        const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 300);
        if (t) errors.push(t);
      }
      const bodyText = document.body && document.body.innerText
        ? document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500)
        : '';
      const captcha = !!firstShown('iframe[src*="arkose"], iframe[title*="Challenge"], iframe[title*="human"], #ArkoseFrame, #hipErrorContainer, [id*="captcha" i], [class*="captcha" i]');
      const captchaText = /captcha|are you a robot|prove you.re human|אני לא רובוט|אימות אנושי|בדיקת אנושיות/i.test(bodyText);
      const btn = firstShown('#idSIButton9');
      const btnLabel = btn ? String(btn.value || btn.textContent || '').replace(/\s+/g, ' ').trim() : '';
      const stayPrompt = !!firstShown('#KmsiCheckboxField') || /השאר אותי מחובר|להישאר מחובר|stay signed in/i.test(bodyText);
      const staySignedIn = stayPrompt && /^(כן|yes|אישור)$/i.test(btnLabel);
      const otpVisible = !!firstShown('#idTxtBx_SAOTCC_OTC, input[name="otc"]');
      return {
        url: location.href,
        host: location.hostname,
        emailVisible: !!firstShown('#i0116, input[name="loginfmt"]'),
        passwordVisible: !!firstShown('#i0118, input[name="passwd"]'),
        signInVisible: !!btn,
        mfaNumber,
        errors: Array.from(new Set(errors)),
        captcha: captcha || captchaText,
        captchaText: captchaText ? bodyText.slice(0, 400) : '',
        staySignedIn,
        otpVisible,
      };
    });
  } catch {
    return null; // page navigating / closed
  }
}

function errorFromLoginState(state) {
  const errText = (state.errors || []).join(' ');
  const body = state.captchaText || '';
  if (state.captcha || /captcha|robot|human|אנושי|רובוט/i.test(`${errText} ${body}`)) {
    return loginError('CAPTCHA', 'Microsoft דרשה אימות אנושי (CAPTCHA), ולכן לא ניתן להשלים את ההתחברות אוטומטית. נסו שוב או התחברו דרך דפדפן במחשב.');
  }
  if (/denied|declined|rejected|נדחה|נדחתה|סירב|סירבה|סורב/i.test(errText)) {
    return loginError('MFA_DENIED', 'הבקשה לאימות הדו־שלבי נדחתה בטלפון. נסו שוב ואשרו את ההתחברות.');
  }
  if (/timed out|timeout|תם הזמן|פג תוקף|הזמן עבר/i.test(errText)) {
    return loginError('MFA_TIMEOUT', 'הבקשה לאימות הדו־שלבי פגה בזמן. נסו שוב.');
  }
  if (/password|passwd|username|loginfmt|incorrect|wrong|doesn.t exist|סיסמ|סיסמה|שם המשתמש|שגוי|שגויה|לא נכון|לא נכונה|לא קיים|אינו מזוהה/i.test(errText)) {
    return loginError('INVALID_CREDENTIALS', 'שם המשתמש או הסיסמה שגויים. בדקו ונסו שוב.');
  }
  return loginError('LOGIN_FAILED', 'ההתחברות ל-Microsoft לא הושלמה. בדקו את הפרטים ונסו שוב.');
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

  const login = async function login(opts = {}) {
    let { signal, size, onView, email, password, onMfa, timeoutMs: overrideTimeoutMs } = opts || {};
    const limitMs = Number.isFinite(overrideTimeoutMs) && overrideTimeoutMs > 0 ? overrideTimeoutMs : timeoutMs;
    const deadline = Date.now() + limitMs;
    const credentialFlow = email !== undefined || password !== undefined;
    let pendingEmail = credentialFlow && email != null ? String(email) : '';
    let pendingPassword = credentialFlow && password != null ? String(password) : '';
    // Drop the references from the arguments object right away; only the local
    // pending variables hold them until they are typed into the Microsoft form.
    email = null;
    password = null;

    const closedError = () => new Error('חלון ההתחברות נסגר לפני שההתחברות הושלמה');
    let browser = null;
    let context = null;
    let page = null;
    let view = null;

    try {
      if (signal?.aborted) throw loginError('CANCELLED', 'ההתחברות בוטלה');
      if (credentialFlow && (!pendingEmail.trim() || !pendingPassword)) {
        throw loginError('INVALID_INPUT', 'יש להזין כתובת מייל וסיסמה');
      }
      note(credentialFlow ? '[login] opening sign-in browser' : '[login] opening sign-in window');
      // The remote view needs a headless browser on the server; the credential flow
      // follows HEADLESS exactly (headed locally, headless on Render/production).
      const launchHeadless = credentialFlow ? headless : (remote ? true : headless);
      browser = await launchImpl({ headless: launchHeadless, args: launchArgsFor() });
      if (signal?.aborted) throw loginError('CANCELLED', 'ההתחברות בוטלה');
      let closedByUser = false;
      browser.on('disconnected', () => { closedByUser = true; });

      let userAgent = USER_AGENT;
      try {
        const ver = typeof browser.version === 'function' ? browser.version() : '';
        const major = /^(\d+)/.exec(String(ver || ''));
        if (major) userAgent = USER_AGENT.replace(/Chrome\/\d+/, `Chrome/${major[1]}`);
      } catch { /* keep the static UA */ }

      const showRemote = remote && !credentialFlow;
      const seen = showRemote ? viewport(size) : { width: 1180, height: 820 };
      context = await browser.newContext({
        locale: 'he-IL', viewport: seen, userAgent,
        ...(showRemote && { serviceWorkers: 'block', acceptDownloads: false, deviceScaleFactor: seen.width < 600 ? 2 : 1 }),
      });
      page = await context.newPage();
      if (signal?.aborted) throw loginError('CANCELLED', 'ההתחברות בוטלה');
      if (showRemote) {
        view = createView({ context, size: seen, isAllowed, note });
        await view.start(page);
        onView?.(view);
      }
      let navError = null;
      const gotoTimeout = Math.max(1000, Math.min(30000, deadline - Date.now()));
      await page.goto(loginUrl, { waitUntil: 'domcontentloaded', timeout: gotoTimeout }).catch((e) => {
        navError = e;
        note(`[login] portal navigation: ${String((e && e.message) || e).split('\n')[0]}`);
      });
      if (!credentialFlow && typeof page.bringToFront === 'function') await page.bringToFront().catch(() => {});

      const started = Date.now();
      const loggedHosts = new Set();
      let user = null;
      let lastWake = 0;
      let sawMicrosoft = false;
      let lastMfa = '';
      let lastYesClick = 0;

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

      while (Date.now() < deadline) {
        if (signal?.aborted) throw loginError('CANCELLED', 'ההתחברות בוטלה');
        if (showRemote && view && view.alone() > aloneMs) throw loginError('CANCELLED', 'ההתחברות בוטלה');
        if (closedByUser) throw closedError();

        const open = currentPages();
        if (typeof context.pages === 'function' && !open.length) throw closedError();

        const lead = open[0] || page;
        const host = hostOf(lead);
        if (host && !loggedHosts.has(host)) {
          loggedHosts.add(host);
          note(`[login] window at ${host}`);
        }

        let handledStep = false;
        if (credentialFlow) {
          const msPages = open.filter((p) => isMicrosoftHost(hostOf(p)));
          for (const mp of msPages) {
            const st = await inspectLoginPage(mp);
            if (!st) continue;
            sawMicrosoft = true;
            const mfaNumber = st.mfaNumber || '';
            if (mfaNumber && mfaNumber !== lastMfa) {
              lastMfa = mfaNumber;
              note('[login] MFA number matching challenge displayed');
              try { if (typeof onMfa === 'function') onMfa(mfaNumber); } catch (e) {
                note(`[login] MFA callback failed: ${String((e && e.message) || e).split('\n')[0]}`);
              }
            }
            if (st.captcha) throw errorFromLoginState(st);
            if (st.otpVisible) {
              throw loginError('MFA_METHOD', 'Microsoft דרשה שיטת אימות שאינה אישור עם מספר בטלפון (Number Matching). לא ניתן להשלים אותה אוטומטית.');
            }
            const errText = (st.errors || []).join(' ');
            if (errText) {
              if (mfaNumber) {
                if (/denied|declined|rejected|נדח|סירב|סורב|timed out|timeout|תם הזמן|פג תוקף/i.test(errText)) {
                  throw errorFromLoginState({ ...st, captcha: false, captchaText: '' });
                }
              } else {
                throw errorFromLoginState(st);
              }
            }
            if (st.staySignedIn && Date.now() - lastYesClick > 1500) {
              lastYesClick = Date.now();
              await mp.click(SELECTORS.next).catch((e) => note(`[login] keep-signed-in click failed: ${String((e && e.message) || e).split('\n')[0]}`));
              note('[login] accepted keep-me-signed-in prompt');
              handledStep = true;
              break;
            }
            if (pendingEmail && st.emailVisible) {
              try {
                await mp.fill(SELECTORS.email, pendingEmail);
              } catch {
                throw loginError('LOGIN_FAILED', 'ההתחברות ל-Microsoft לא הושלמה. בדקו את הפרטים ונסו שוב.');
              } finally {
                pendingEmail = '';
              }
              await mp.click(SELECTORS.next);
              note('[login] email submitted');
              handledStep = true;
              break;
            }
            if (pendingPassword && st.passwordVisible) {
              try {
                await mp.fill(SELECTORS.password, pendingPassword);
              } catch {
                throw loginError('LOGIN_FAILED', 'ההתחברות ל-Microsoft לא הושלמה. בדקו את הפרטים ונסו שוב.');
              } finally {
                // The password has been typed into Microsoft's own form; drop our copy.
                pendingPassword = '';
              }
              await mp.click(SELECTORS.next);
              note('[login] password submitted');
              handledStep = true;
              break;
            }
          }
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
        const portalAllowed = !credentialFlow || (sawMicrosoft && !handledStep && !pendingEmail && !pendingPassword);
        const settled = portal && portalAllowed && candidate === portal && Date.now() - candidateSince >= Math.min(pollMs, 1000);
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
            const left = deadline - Date.now();
            if (left > 0) await sleep(Math.min(wakeSettleMs, left));
            if (woke && Date.now() < deadline) {
              const again = findPortalPage(currentPages(), sapOrigin);
              if (again) {
                user = await check(again);
                if (user) break;
              }
            }
          }
        }
        let stepDelay = pollMs;
        if (handledStep) stepDelay = Math.min(pollMs, 250);
        else if (credentialFlow && !sawMicrosoft) stepDelay = Math.min(pollMs, 400);
        const remaining = deadline - Date.now();
        if (remaining > 0) await sleep(Math.min(stepDelay, remaining));
      }

      if (!user) {
        const where = (typeof context.pages === 'function' ? context.pages() : [page])
          .filter(isOpen).map(hostOf).filter(Boolean);
        note(`[login] timed out; open window hosts: ${where.join(', ') || 'none'}`);
        if (credentialFlow) {
          if (lastMfa) {
            throw loginError('TIMEOUT', 'ההתחברות לא הושלמה: בקשת האימות הדו־שלבי לא אושרה בטלפון בזמן שהוקצה. אשרו את הבקשה ונסו שוב.');
          }
          if (navError && !sawMicrosoft) {
            throw loginError('NAVIGATION', 'לא ניתן להגיע לעמוד ההתחברות של הטכניון. בדקו את החיבור ונסו שוב.');
          }
          throw loginError('TIMEOUT', 'ההתחברות לא הושלמה בפרק הזמן שהוקצה. אפשר לנסות שוב.');
        }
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
      pendingEmail = '';
      pendingPassword = '';
      try { view?.close(); } catch { /* already gone */ }
      try { await page?.close?.(); } catch { /* already gone */ }
      try { await context?.close?.(); } catch { /* already gone */ }
      try { await browser?.close?.(); } catch { /* already gone */ }
    }
  };
  login.remote = remote;
  return login;
}

module.exports = {
  createBrowserLogin,
  DEFAULT_LAUNCH_ARGS,
  launchArgsFor,
  USER_AGENT,
};
