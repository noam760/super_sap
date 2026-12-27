const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const { createAuthManager } = require('./auth');
const { createSapClient } = require('./sap-client');
const programmes = require('./programmes');

const DEFAULT_TTL_MS = 12 * 60 * 60 * 1000;
const RAW_METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'MERGE']);

function createApp({
  sapOrigin = 'https://portalex.technion.ac.il',
  loginUrl = `${sapOrigin}/`,
  loginMode = 'browser', // 'browser': launch Chrome on this machine; 'agent': pair with a local connector
  secret = 'change-me-in-production',
  login,
  ttlMs = DEFAULT_TTL_MS,
  passwordTimeoutMs = 100_000,
  now = () => Date.now(),
  fetchImpl = fetch,
  publicDir = path.join(__dirname, '..', 'public'),
  sapClientFactory = createSapClient,
} = {}) {
  if (typeof login !== 'function') throw new Error('createApp requires a login function');
  if (loginMode !== 'browser' && loginMode !== 'agent') throw new Error('loginMode must be "browser" or "agent"');

  const app = express();
  app.set('trust proxy', 1);
  const auth = createAuthManager({ secret, login, ttlMs, passwordTimeoutMs, now });
  const BUSY = 'התחברות אחרת כבר מתבצעת כרגע. המתינו שתסתיים ונסו שוב.';

  app.disable('x-powered-by');
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  // Security headers for the site itself (the SAP proxy responses are passed through separately).
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  /* ----------------------------- tokens ----------------------------- */
  function getToken(req) {
    const h = req.headers.authorization;
    if (h && /^Bearer\s+/i.test(h)) return h.replace(/^Bearer\s+/i, '').trim();
    return req.cookies?.sap_token || '';
  }

  app.use((req, res, next) => {
    req.token = getToken(req);
    req.session = auth.validate(req.token);
    next();
  });

  function requireAuth(req, res, next) {
    if (!req.session) {
      const expired = req.token && !auth.validate(req.token);
      return res.status(401).json({ error: expired ? 'פג תוקף ההתחברות, אנא התחבר שוב' : 'לא מחובר, יש להתחבר קודם' });
    }
    next();
  }

  function clientFor(session) {
    if (!session.client) {
      session.client = sapClientFactory({
        origin: sapOrigin,
        cookies: session.cookies,
        fetchImpl,
        now,
        onCookies: (cookies) => auth.updateCookies(session.token, cookies),
      });
    }
    return session.client;
  }

  /* ------------------------------ auth ------------------------------ */
  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.use('/api/auth', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/auth/config', (req, res) => {
    res.json({ loginMode, passwordTimeoutMs });
  });

  app.post('/api/auth/login/start', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (loginMode === 'agent') {
      const { loginId, code, expiresIn } = auth.startAgentLogin();
      return res.json({ loginId, mode: 'agent', code, expiresIn });
    }
    const hasCredentials = body.email !== undefined || body.password !== undefined;
    if (hasCredentials) {
      // Transient credentials: passed straight into the login job and never logged.
      const out = auth.startPasswordLogin({ email: body.email, password: body.password });
      if (!out.ok) {
        const status = out.status || 429;
        return res.status(status).json(out.busy ? { error: out.error, busy: true } : { error: out.error });
      }
      return res.json({ loginId: out.loginId, mode: 'password' });
    }
    const loginId = auth.startLogin();
    if (!loginId) return res.status(429).json({ error: BUSY, busy: true });
    res.json({ loginId, mode: 'browser' });
  });

  app.get('/api/auth/login/status', (req, res) => {
    const loginId = String(req.query.loginId || '');
    if (!loginId) return res.status(400).json({ error: 'חסר מזהה התחברות' });
    const status = auth.getLoginStatus(loginId);
    if (status.state === 'ready') {
      res.cookie('sap_token', status.token, {
        httpOnly: true, sameSite: 'lax', secure: !!req.secure, maxAge: ttlMs, path: '/',
      });
    }
    res.json(status);
  });

  app.post('/api/auth/login/cancel', (req, res) => {
    const loginId = String(req.body?.loginId || '');
    res.json({ ok: auth.cancelLogin(loginId) });
  });

  /* ------------------- local connector (agent) login ------------------ */
  // Used when the site runs on a server without a desktop (Render, a VPS...).
  // The student runs `npm run connect -- <site> <code>` on their own computer:
  // the local browser signs in with the Technion/Microsoft page there, and only
  // the captured SAP session cookies are posted back here, encrypted at rest.
  const cleanUser = (u) => (u && typeof u === 'object'
    ? { name: String(u.name || '').slice(0, 200), username: String(u.username || '').slice(0, 100) }
    : {});

  app.post('/api/auth/agent/verify', (req, res) => {
    const code = String(req.body?.code || '').trim();
    if (!auth.verifyAgentCode(code)) {
      return res.status(404).json({ ok: false, error: 'קוד ההתחברות שגוי או שפג תוקפו' });
    }
    res.json({ ok: true, sapOrigin, loginUrl });
  });

  app.post('/api/auth/agent/complete', (req, res) => {
    const { code, cookies, user } = req.body || {};
    const jar = typeof cookies === 'string' ? cookies.trim() : '';
    const out = auth.completeAgentLogin(String(code || '').trim(), { cookies: jar, user: cleanUser(user) });
    if (!out.ok) return res.status(out.status || 400).json({ ok: false, error: out.error });
    res.json({ ok: true });
  });

  app.post('/api/auth/agent/fail', (req, res) => {
    const ok = auth.failAgentLogin(String(req.body?.code || '').trim(), req.body?.error);
    res.json({ ok });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ user: req.session.user, expiresIn: Math.max(0, (req.session.expiresAt || 0) - now()) });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (req.token) auth.logout(req.token);
    res.clearCookie('sap_token', { path: '/' });
    res.json({ ok: true });
  });

  /* --------------------------- SAP actions -------------------------- */
  // Explicit whitelist: only the operations the UI uses can be called through RPC.
  const CLIENT_METHODS = [
    'semesters', 'courses', 'groups', 'exams', 'examTimes', 'myExams', 'rooms', 'grades',
    'registered', 'places', 'pinned', 'windows', 'requests', 'request', 'credits', 'studentName',
    'plan', 'checkRegister', 'register', 'cancel', 'switchGroup', 'pin', 'unpin', 'decide', 'forget',
  ];

  const expireSession = (req) => {
    if (req.token) auth.logout(req.token);
  };

  app.post('/api/sap/rpc', requireAuth, async (req, res) => {
    const { fn, args } = req.body || {};
    if (typeof fn !== 'string') return res.status(400).json({ error: 'חסר שם פעולה' });
    try {
      let result;
      if (fn === 'required') {
        result = programmes.required(args?.[0] || {}, args?.[1]);
      } else if (CLIENT_METHODS.includes(fn)) {
        const client = clientFor(req.session);
        const list = Array.isArray(args) ? args : [];
        result = await client[fn](...list);
      } else {
        return res.status(400).json({ error: 'פעולה לא מוכרת' });
      }
      res.json({ ok: true, result: result === undefined ? null : result });
    } catch (err) {
      if (err && err.sessionExpired) {
        expireSession(req);
        return res.status(401).json({ error: err.message, sessionExpired: true });
      }
      const status = err && err.sap ? 400 : (err && [403, 404].includes(err.status) ? err.status : 502);
      res.status(status).json({ error: (err && err.message) || 'שגיאה בפעולה מול SAP', sap: !!(err && err.sap) });
    }
  });

  app.post('/api/sap/wake', requireAuth, async (req, res) => {
    try {
      await clientFor(req.session).wake();
      res.json({ ok: true });
    } catch (err) {
      res.status(502).json({ error: 'שגיאה בהפעלת סשן סאפ: ' + ((err && err.message) || '') });
    }
  });

  // Raw reverse proxy for reading SAP resources (documents, $value, debugging).
  // Path: /api/sap/raw/<sap path>?<query> -> SAP_ORIGIN/<sap path>?<query>
  app.all('/api/sap/raw/*', requireAuth, async (req, res) => {
    const client = clientFor(req.session);
    const method = req.method.toUpperCase();
    if (!RAW_METHODS.has(method)) return res.status(405).json({ error: 'method not allowed' });
    const sapPath = req.originalUrl.replace(/^\/api\/sap\/raw/, '') || '/';
    if (!sapPath.startsWith('/') || sapPath.startsWith('//')) return res.status(400).json({ error: 'נתיב לא תקין' });
    try {
      const headers = { Accept: req.headers.accept || '*/*' };
      if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];
      if (req.headers['x-csrf-token']) headers['X-CSRF-Token'] = req.headers['x-csrf-token'];
      if (req.headers['x-http-method']) headers['X-HTTP-Method'] = req.headers['x-http-method'];
      if (req.headers['if-match']) headers['If-Match'] = req.headers['if-match'];
      else if (req.headers['if-none-match']) headers['If-None-Match'] = req.headers['if-none-match'];
      let body;
      if (!['GET', 'HEAD'].includes(method)) {
        if (!headers['X-CSRF-Token']) {
          // SAP requires a CSRF token for writes; fetch a fresh one for this session.
          const t = await client.rawFetch('/sap/opu/odata/sap/Z_CM_EV_CDIR_DATA_SRV/?sap-client=700&sap-language=HE', {
            headers: { Accept: 'application/json', 'X-Requested-With': 'X', 'X-CSRF-Token': 'Fetch', 'Accept-Language': 'he' },
          });
          const token = t.headers.get('x-csrf-token');
          if (token) headers['X-CSRF-Token'] = token;
        }
        if (req.body !== undefined && req.body !== null && Object.keys(req.body).length) {
          body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
        } else if (Buffer.isBuffer(req.body)) body = req.body;
      }
      const r = await client.rawFetch(sapPath, { method, headers, body });
      if (r.status === 401 || (r.status >= 300 && r.status < 400)) {
        expireSession(req);
        return res.status(401).json({ error: 'פג תוקף החיבור ל-SAP. יש להתחבר שוב.', sessionExpired: true });
      }
      res.status(r.status);
      for (const [k, v] of r.headers.entries()) {
        const key = k.toLowerCase();
        if (['connection', 'transfer-encoding', 'content-encoding', 'content-length', 'set-cookie'].includes(key)) continue;
        res.setHeader(k, v);
      }
      const buf = Buffer.from(await r.arrayBuffer());
      res.send(buf);
    } catch (err) {
      if (err && err.sessionExpired) return res.status(401).json({ error: err.message, sessionExpired: true });
      res.status(502).json({ error: 'שגיאה בפרוקסי לסאפ: ' + ((err && err.message) || '') });
    }
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'לא נמצא' }));

  app.use(express.static(publicDir));

  app.use((err, req, res, next) => {
    if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON לא תקין' });
    // Log only the error message/type — never the request body (it may hold a password).
    console.error('Server error:', (err && (err.code || err.type || err.message)) || 'unknown');
    res.status(500).json({ error: 'שגיאת שרת' });
  });

  app.locals.auth = auth;
  return app;
}

module.exports = { createApp, DEFAULT_TTL_MS };
