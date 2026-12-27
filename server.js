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
const HEADLESS = /^(1|true|yes)$/i.test(process.env.LOGIN_HEADLESS || '');

if (!process.env.SESSION_SECRET || SESSION_SECRET === 'change-me-in-production') {
  console.warn('[SuperSap] SESSION_SECRET is not configured. Set a long random value in .env.');
}

const login = createBrowserLogin({ loginUrl: LOGIN_URL, sapOrigin: SAP_ORIGIN, headless: HEADLESS, log: loginLog });

const app = createApp({
  sapOrigin: SAP_ORIGIN,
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
  });
  server.on('error', (err) => {
    console.error('לא ניתן להפעיל את השרת:', err.message);
    process.exit(1);
  });
}

module.exports = { app };
