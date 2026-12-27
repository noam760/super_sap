// The SuperSap extension reads /sap/... of the site it runs in. Here these requests go on to
// SAP with the session of whoever is signed in, so that its code works as it is.
const { Readable } = require('node:stream');

const PREFIX = /^\/(sap|irj|ovv)\//;
const SEND = /^(accept|accept-language|content-type|content-language|dataserviceversion|maxdataserviceversion|slug|if-match|if-none-match|if-modified-since|range|x-csrf-token|x-requested-with|x-http-method|x-http-method-override|x-sap-.*|sap-.*)$/;
const DROP = new Set(['connection', 'keep-alive', 'transfer-encoding', 'content-encoding', 'content-length', 'set-cookie', 'strict-transport-security',
  'x-frame-options', 'content-security-policy', 'clear-site-data', 'access-control-allow-origin', 'access-control-allow-credentials', 'server', 'alt-svc', 'www-authenticate']);
const START_UP = '/sap/bc/ui2/start_up?sap-client=700&sap-language=HE';
const MAX = 25 * 1024 * 1024;

// Some of SAP's actions are a plain GET, so a link on another site must not reach here.
const foreign = (req) => { const site = req.headers['sec-fetch-site']; return !!site && site !== 'same-origin'; };

function read(req) {
  return new Promise((resolve, reject) => {
    const parts = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > MAX) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts))); req.on('error', reject);
  });
}

function createSapProxy({ sapOrigin, clientFor, expire, now = () => Date.now() }) {
  // One refusal may be about one screen. SAP itself says whether anyone is still signed in.
  async function alive(session, client) {
    if (session.asked && now() - session.asked.at < 10e3) return session.asked.answer;
    const answer = (async () => {
      try {
        const r = await client.rawFetch(START_UP, { headers: { Accept: 'application/json' } });
        if (r.status >= 500) return true; // SAP is not well: says nothing about the student
        const user = r.ok ? await r.json().catch(() => null) : null;
        return !!(user && (user.userId || user.id || user.fullName || user.firstName));
      } catch { return true; }
    })();
    session.asked = { at: now(), answer };
    return answer;
  }

  return async function sapProxy(req, res, next) {
    if (!PREFIX.test(req.path)) return next();
    if (foreign(req)) return res.status(403).type('text').send('Forbidden');
    const gone = () => { expire(req); res.setHeader('X-SuperSap-Signed-Out', '1'); return res.status(401).json({ error: 'פג תוקף ההתחברות. צריך להתחבר שוב.', sessionExpired: true }); };
    if (!req.session) return gone();
    const { session } = req, client = clientFor(session), reading = ['GET', 'HEAD'].includes(req.method);
    try {
      const headers = {};
      for (const [k, v] of Object.entries(req.headers)) if (SEND.test(k)) headers[k] = v;
      if (!reading) headers.Origin = sapOrigin;
      headers.Accept = headers.accept || '*/*'; delete headers.accept;
      const body = reading ? undefined : await read(req);
      const r = await client.rawFetch(req.originalUrl, { method: req.method, headers, body: body?.length ? body : undefined });
      const type = r.headers.get('content-type') || '';
      let to = r.headers.get('location');
      if (to) { const u = new URL(to, sapOrigin + req.originalUrl); to = u.origin === new URL(sapOrigin).origin ? u.pathname + u.search + u.hash : ''; }
      // SAP asks to sign in: with 401, by leading to another site, or with a page where data was expected.
      const doubt = r.status === 401 || to === '' || (/json/.test(headers.Accept) && /text\/html/.test(type));
      if (doubt && !(await alive(session, client))) { r.body?.cancel().catch(() => {}); return gone(); }
      if (to === '') { r.body?.cancel().catch(() => {}); return res.status(502).type('text').send('SAP leads to another site'); }
      res.status(r.status);
      for (const [k, v] of r.headers) if (!DROP.has(k) && k !== 'location') { try { res.setHeader(k, v); } catch { /* a header Node does not accept */ } }
      if (to) res.setHeader('Location', to);
      // One student's answers must never be kept by anything between SAP and this browser.
      const cache = r.headers.get('cache-control');
      res.setHeader('Cache-Control', !cache ? 'private, no-cache' : `private, ${cache.replace(/\b(public|private|s-maxage=\d+)\b\s*,?\s*/gi, '')}`.replace(/,\s*$/, ''));
      if (!r.body || req.method === 'HEAD') return res.end();
      Readable.fromWeb(r.body).on('error', () => res.destroy()).pipe(res);
    } catch (e) {
      if (!res.headersSent) res.status(e.status || 502).json({ error: 'אין תשובה מ-SAP.' }); else res.destroy();
    }
  };
}

module.exports = { createSapProxy };
