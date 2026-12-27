const { randomToken, encrypt, decrypt } = require('./crypto');

// Keeps pending browser logins and issued opaque tokens mapped (in memory) to
// encrypted SAP session cookies. Student passwords never reach this layer.
function createAuthManager({ secret, login, ttlMs = 12 * 60 * 60 * 1000, now = () => Date.now(), maxLogins = Infinity }) {
  const sessions = new Map(); // token -> { token, cookiesEnc, cookies, user, expiresAt, cache, client }
  const logins = new Map(); // loginId -> { state, token, user, error, createdAt, controller }

  function gc() {
    const cutoff = now() - 30 * 60 * 1000;
    for (const [id, e] of logins) {
      if (e.state !== 'pending' && e.createdAt < cutoff) logins.delete(id);
    }
  }

  // key: known only to the browser that started, so that nobody else can see or finish its sign-in.
  function startLogin({ size, key = '' } = {}) {
    gc();
    if ([...logins.values()].filter((e) => e.busy).length >= maxLogins) return null;
    const loginId = randomToken();
    const entry = { state: 'pending', createdAt: now(), controller: new AbortController(), key, view: null, busy: true };
    logins.set(loginId, entry);
    Promise.resolve()
      .then(() => login({ signal: entry.controller.signal, size, onView: (view) => { entry.view = view; } }))
      .then(({ cookies, user }) => {
        if (entry.state === 'cancelled') return;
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
        entry.state = 'ready';
        entry.token = token;
        entry.user = user || {};
      })
      .catch((err) => {
        if (entry.state === 'cancelled') return;
        entry.state = err && err.code === 'CANCELLED' ? 'cancelled' : 'error';
        entry.error = (err && err.message) || 'ההתחברות נכשלה';
      })
      .finally(() => { entry.busy = false; entry.view = null; });
    return loginId;
  }

  function getLoginStatus(loginId) {
    const e = logins.get(loginId);
    if (!e) return { state: 'unknown' };
    if (e.state === 'ready') return { state: 'ready', token: e.token, user: e.user };
    if (e.state === 'error') return { state: 'error', error: e.error };
    return { state: e.state };
  }

  const ownsLogin = (loginId, key) => !!key && logins.get(loginId)?.key === key;
  const viewOf = (loginId) => logins.get(loginId)?.view || null;

  function cancelLogin(loginId) {
    const e = logins.get(loginId);
    if (!e) return false;
    if (e.state === 'pending') {
      e.state = 'cancelled';
      try { e.controller.abort(); } catch {}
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

  return { startLogin, getLoginStatus, cancelLogin, ownsLogin, viewOf, validate, updateCookies, logout, count };
}

module.exports = { createAuthManager };
