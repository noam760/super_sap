require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { createApp } = require('./lib/app');
const { createBrowserLogin } = require('./lib/browser-login');

// Diagnostic trail for the real sign-in window (URLs, HTTP statuses, cookie names —
// never passwords, cookie values or tokens). Written to login.log next to the server.
const LOGIN_LOG = path.join(__dirname, 'login.log');
const loginLog = (msg) => {
  const line = `[${new Date().toISOString()}] ${msg}`;
  try { fs.appendFileSync(LOGIN_LOG, `${line}\n`); } catch { /* diagnostics are best-effort */ }
  console.log(line);
};

const PORT = Number(process.env.PORT) || 3000;
const SAP_ORIGIN = (process.env.SAP_ORIGIN || 'https://portalex.technion.ac.il').replace(/\/+$/, '');
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-me-in-production';
const LOGIN_URL = process.env.LOGIN_URL || `${SAP_ORIGIN}/`;
const TTL_HOURS = Number(process.env.TOKEN_TTL_HOURS) || 12;
// Headless by default on Render / production; HEADLESS=true|false overrides it.
const isProd = Boolean(process.env.RENDER) || process.env.NODE_ENV === 'production';
const headless = process.env.HEADLESS === 'true' ? true : process.env.HEADLESS === 'false' ? false : isProd;
// Default: run the sign-in browser on the server (headless on Render, visible locally).
// LOGIN_MODE=agent is an optional fallback that uses the local connector (npm run connect).
const LOGIN_MODE = String(process.env.LOGIN_MODE || 'browser').trim().toLowerCase() === 'agent'
  ? 'agent' : 'browser';

if (!process.env.SESSION_SECRET || SESSION_SECRET === 'change-me-in-production') {
  console.warn('[SuperSap] SESSION_SECRET is not configured. Set a long random value in .env.');
}

const login = createBrowserLogin({ loginUrl: LOGIN_URL, sapOrigin: SAP_ORIGIN, headless, log: loginLog });

const app = createApp({
  sapOrigin: SAP_ORIGIN,
  loginUrl: LOGIN_URL,
  loginMode: LOGIN_MODE,
  secret: SESSION_SECRET,
  login,
  ttlMs: TTL_HOURS * 60 * 60 * 1000,
  publicDir: path.join(__dirname, 'public'),
});

if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`SuperSap Web רץ בכתובת http://localhost:${PORT}`);
    console.log(`מפנה בקשות לסאפ ב: ${SAP_ORIGIN}`);
    console.log(`זמן תוקף סשן: ${TTL_HOURS} שעות (מתחדש בשימוש)`);
    console.log(LOGIN_MODE === 'agent'
      ? 'מצב התחברות: סוכן מקומי (npm run connect) – השרת הזה לא מפעיל דפדפן'
      : `מצב התחברות: דפדפן על המכונה של השרת (${headless ? 'headless' : 'עם חלון'})`);
  });
  server.on('error', (err) => {
    console.error('לא ניתן להפעיל את השרת:', err.message);
    process.exit(1);
  });
}

module.exports = { app };
