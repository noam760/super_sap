const { randomToken, encrypt, decrypt } = require('./crypto');

// Keeps pending browser logins and issued opaque tokens mapped (in memory) to
// encrypted SAP session cookies. In the headless credential flow the email and
// password are passed straight to the login function for that one attempt and
// are never stored on the login entry, logged or persisted.
function createAuthManager({
  secret,
  login,
  ttlMs = 12 * 60 * 60 * 1000,
  agentTtlMs = 15 * 60 * 1000,
  passwordTimeoutMs = 100_000,
  now = () => Date.now(),
  maxLogins = Infinity,
}) {
  const sessions = new Map(); // token -> { token, cookiesEnc, cookies, user, expiresAt, cache, client }
  const logins = new Map(); // loginId -> { state, method, token, user, error, mfaNumber, key, view, busy, createdAt, controller }
  const agentCodes = new Map(); // one-time pairing code -> loginId
  const AGENT_EXPIRED = 'פג הזמן להשלמת ההתחברות מהמחשב. נסו שוב.';
  const BUSY = 'התחברות אחרת כבר מתבצעת כרגע. המתינו שתסתיים ונסו שוב.';
  let activePlaywright = null; // loginId of the single Chrome/Chromium login currently running

  const busyCount = () => [...logins.values()].filter((e) => e.busy).length;

  function gc() {
    const nowMs = now();
    const cutoff = nowMs - 30 * 60 * 1000;
    for (const [id, e] of logins) {
      if (e.state === 'pending' && e.method === 'agent' && e.expiresAt <= nowMs) {
        e.state = 'error';
        e.error = AGENT_EXPIRED;
        if (e.code) agentCodes.delete(e.code);
      }
      const running = e.state === 'pending' || e.state === 'mfa';
      if (!running && e.createdAt < cutoff) logins.delete(id);
    }
  }

  function release(id) {
    if (activePlaywright === id) activePlaywright = null;
  }

  function openSession(cookies, user) {
    if (!cookies) throw new Error('לא התקבלו עוגיות סשן מהטכניון');
    const token = randomToken();
    sessions.set(token, {
      token,
      cookiesEnc: encrypt(cookies, secret),
      cookies,
      user: user || {},
      expiresAt: now() + ttlMs,
      cache: new Map(),
      client: null,
    });
    return token;
  }

  // Interactive browser login (the student types the credentials in the window
  // or in the remote sign-in view). Only one Playwright login may run at a time.
  // key: known only to the browser that started, so that nobody else can see or
  // finish its sign-in.
  function startLogin({ size, key = '' } = {}) {
    gc();
    if (activePlaywright) return null;
    if (busyCount() >= maxLogins) return null;
    const loginId = randomToken();
    const entry = {
      state: 'pending', method: 'browser', key, view: null, busy: true,
      createdAt: now(), controller: new AbortController(),
    };
    logins.set(loginId, entry);
    activePlaywright = loginId;
    Promise.resolve()
      .then(() => login({
        signal: entry.controller.signal,
        size,
        onView: (view) => { entry.view = view; },
      }))
      .then(({ cookies, user }) => {
        if (entry.state === 'cancelled') return;
        entry.token = openSession(cookies, user);
        entry.state = 'ready';
        entry.user = user || {};
      })
      .catch((err) => {
        if (entry.state === 'cancelled') return;
        entry.state = err && err.code === 'CANCELLED' ? 'cancelled' : 'error';
        entry.error = (err && err.message) || 'ההתחברות נכשלה';
      })
      .finally(() => {
        entry.busy = false;
        entry.view = null;
        release(loginId);
      });
    return loginId;
  }

  // Headless credential login: the password is handed straight to the login
  // function and never stored on the login entry or exposed by getLoginStatus.
  // Only one Playwright login may run at a time (mutex via activePlaywright).
  function startPasswordLogin({ email, password, key = '', size } = {}) {
    gc();
    if (activePlaywright || busyCount() >= maxLogins) {
      return { ok: false, status: 429, busy: true, error: BUSY };
    }
    const mail = typeof email === 'string' ? email.trim() : '';
    const pwd = typeof password === 'string' ? password : '';
    if (!mail || !pwd) return { ok: false, status: 400, error: 'יש להזין כתובת מייל וסיסמה' };

    const loginId = randomToken();
    const entry = {
      state: 'pending', method: 'password', key, view: null, busy: true, mfaNumber: '',
      createdAt: now(), controller: new AbortController(),
    };
    logins.set(loginId, entry);
    activePlaywright = loginId;
    const creds = { email: mail, password: pwd };

    Promise.resolve()
      .then(() => {
        // Move the credentials out of the holder object so it no longer holds them.
        const mailToUse = creds.email;
        const passToUse = creds.password;
        creds.email = '';
        creds.password = '';
        return login({
          signal: entry.controller.signal,
          email: mailToUse,
          password: passToUse,
          size,
          timeoutMs: passwordTimeoutMs,
          onView: (view) => { entry.view = view; },
          onMfa: (number) => {
            if (entry.state !== 'pending' && entry.state !== 'mfa') return;
            const code = String(number == null ? '' : number).trim();
            if (!/^\d{1,2}$/.test(code)) return;
            entry.mfaNumber = code;
            entry.state = 'mfa';
          },
        });
      })
      .then(({ cookies, user }) => {
        if (entry.state === 'cancelled') return;
        entry.token = openSession(cookies, user);
        entry.user = user || {};
        entry.mfaNumber = '';
        entry.state = 'ready';
      })
      .catch((err) => {
        if (entry.state === 'cancelled') return;
        entry.mfaNumber = '';
        entry.state = err && err.code === 'CANCELLED' ? 'cancelled' : 'error';
        entry.error = (err && err.message) || 'ההתחברות נכשלה';
      })
      .finally(() => {
        creds.email = '';
        creds.password = '';
        entry.mfaNumber = '';
        entry.busy = false;
        entry.view = null;
        release(loginId);
      });
    return { ok: true, loginId };
  }

  // For servers without a visible desktop (e.g. Render) or as an explicit
  // fallback: the site shows a one-time pairing code, a small connector on the
  // student's own computer signs in with the local Chrome/Edge and posts only
  // the captured SAP cookies back to the site.
  function startAgentLogin({ key = '' } = {}) {
    gc();
    const loginId = randomToken();
    const code = randomToken().slice(0, 24); // 96 bits, copy/paste friendly
    logins.set(loginId, {
      state: 'pending', method: 'agent', code, key, createdAt: now(), expiresAt: now() + agentTtlMs,
    });
    agentCodes.set(code, loginId);
    return { loginId, code, expiresIn: agentTtlMs };
  }

  function agentEntry(code) {
    const key = typeof code === 'string' ? code.trim() : '';
    if (!key) return null;
    const id = agentCodes.get(key);
    if (!id) return null;
    const e = logins.get(id);
    if (!e || e.method !== 'agent' || e.state !== 'pending') {
      agentCodes.delete(key);
      return null;
    }
    if (e.expiresAt <= now()) {
      e.state = 'error';
      e.error = AGENT_EXPIRED;
      agentCodes.delete(key);
      return null;
    }
    return e;
  }

  function verifyAgentCode(code) {
    return !!agentEntry(code);
  }

  function completeAgentLogin(code, { cookies, user } = {}) {
    const e = agentEntry(code);
    if (!e) return { ok: false, status: 404, error: 'קוד ההתחברות שגוי או שפג תוקפו' };
    agentCodes.delete(e.code);
    try {
      if (!cookies) throw new Error('לא התקבלו עוגיות סשן מהטכניון');
      e.token = openSession(cookies, user || {});
      e.user = user || {};
      e.state = 'ready';
      return { ok: true };
    } catch (err) {
      e.state = 'error';
      e.error = (err && err.message) || 'ההתחברות נכשלה';
      return { ok: false, status: 400, error: e.error };
    }
  }

  function failAgentLogin(code, error) {
    const e = agentEntry(code);
    if (!e) return false;
    agentCodes.delete(e.code);
    e.state = 'error';
    e.error = String(error || 'ההתחברות נכשלה').trim().slice(0, 300) || 'ההתחברות נכשלה';
    return true;
  }

  function getLoginStatus(loginId) {
    const e = logins.get(loginId);
    if (!e) return { state: 'unknown' };
    if (e.state === 'pending' && e.method === 'agent' && e.expiresAt <= now()) {
      e.state = 'error';
      e.error = AGENT_EXPIRED;
      agentCodes.delete(e.code);
    }
    if (e.state === 'ready') return { state: 'ready', token: e.token, user: e.user };
    if (e.state === 'error') return { state: 'error', error: e.error };
    if (e.state === 'mfa') return { state: 'mfa', mfaNumber: e.mfaNumber || '' };
    return { state: e.state };
  }

  const ownsLogin = (loginId, key) => !!key && logins.get(loginId)?.key === key;
  const viewOf = (loginId) => logins.get(loginId)?.view || null;

  function cancelLogin(loginId) {
    const e = logins.get(loginId);
    if (!e) return false;
    if (e.code) agentCodes.delete(e.code);
    if (e.state === 'pending' || e.state === 'mfa') {
      e.state = 'cancelled';
      e.mfaNumber = '';
      try { e.controller?.abort(); } catch { /* agent logins have no controller */ }
    }
    return true;
  }

  // Returns the live session or null. Tokens expire after ttlMs without use.
  function validate(token) {
    if (!token) return null;
    const s = sessions.get(token);
    if (!s) return null;
    if (s.expiresAt <= now()) {
      sessions.delete(token);
      return null;
    }
    s.expiresAt = now() + ttlMs; // sliding expiration
    // Make sure the encrypted copy is still readable (detects a changed secret
    // or tampered storage) and refresh the in-memory cookies from it if needed.
    try {
      const cookies = decrypt(s.cookiesEnc, secret);
      if (cookies !== s.cookies) s.cookies = cookies;
    } catch {
      sessions.delete(token);
      return null;
    }
    return s;
  }

  // SAP sometimes rotates cookies; keep the encrypted copy current.
  function updateCookies(token, cookies) {
    const s = sessions.get(token);
    if (!s || !cookies) return;
    s.cookies = cookies;
    s.cookiesEnc = encrypt(cookies, secret);
  }

  function logout(token) {
    sessions.delete(token);
  }

  function count() { return sessions.size; }

  return {
    startLogin, startPasswordLogin, startAgentLogin, verifyAgentCode, completeAgentLogin, failAgentLogin,
    getLoginStatus, cancelLogin, ownsLogin, viewOf, validate, updateCookies, logout, count,
    isBusy: () => !!activePlaywright,
  };
}

module.exports = { createAuthManager };
