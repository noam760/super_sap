#!/usr/bin/env node
'use strict';
/* Local connector for SuperSap sites running on a hosted server (Render and the like).
 *
 *   npm run connect -- https://my-super-sap.onrender.com <pairing-code>
 *
 * Opens a real Chrome/Edge window on THIS computer, lets the student sign in with
 * the Technion account (SAML + MFA) on the portal itself, captures only the SAP
 * session cookies and posts them to the hosted site for that one pairing code.
 * The password never leaves the Technion/Microsoft page in this browser. */
const { createBrowserLogin } = require('../lib/browser-login');

function usage() {
  console.log('שימוש: npm run connect -- <כתובת האתר> <קוד ההתחברות>');
  console.log('לדוגמה: npm run connect -- https://super-sap.onrender.com a1b2c3d4e5f6a1b2c3d4e5f6');
  console.log('את הקוד מקבלים מהאתר עצמו אחרי לחיצה על "התחברות עם החשבון הטכניוני".');
}

async function post(site, path, body) {
  let r;
  try {
    r = await fetch(`${site}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (e) {
    const why = (e && e.cause && e.cause.code) || (e && e.message) || 'שגיאת רשת';
    throw new Error(`לא ניתן להתחבר לאתר ${site}: ${why}`);
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `האתר החזיר HTTP ${r.status}`);
  return data;
}

async function main() {
  const args = process.argv.slice(2).filter((a) => a !== '--');
  if (args.includes('--help') || args.includes('-h')) { usage(); return; }
  const [rawSite, code] = args;
  if (!rawSite || !code) { usage(); process.exitCode = 1; return; }

  let site;
  try { site = new URL(rawSite).origin; } catch {
    throw new Error(`כתובת אתר לא תקינה: ${rawSite}`);
  }

  const info = await post(site, '/api/auth/agent/verify', { code });
  if (!info.ok) throw new Error(info.error || 'קוד ההתחברות אינו תקין');
  const sapOrigin = info.sapOrigin || 'https://portalex.technion.ac.il';
  const loginUrl = info.loginUrl || `${sapOrigin}/`;

  console.log('מתחבר לטכניון דרך דפדפן במחשב הזה.');
  console.log('משלימים את ההתחברות בחלון שייפתח (חשבון טכניוני + אימות דו־שלבי אם צריך)...');

  const controller = new AbortController();
  process.once('SIGINT', () => controller.abort());
  const login = createBrowserLogin({
    loginUrl, sapOrigin,
    log: (line) => console.log(`  ${String(line).replace(/^\[login\]\s*/, '')}`),
  });

  let result;
  try {
    result = await login({ signal: controller.signal });
  } catch (err) {
    const message = controller.signal.aborted ? 'ההתחברות בוטלה' : ((err && err.message) || 'ההתחברות נכשלה');
    await post(site, '/api/auth/agent/fail', { code, error: message }).catch(() => {});
    throw new Error(message);
  }

  await post(site, '/api/auth/agent/complete', { code, cookies: result.cookies, user: result.user });
  const who = result.user && result.user.name ? ` (${result.user.name})` : '';
  console.log(`ההתחברות הושלמה${who}. האתר מחובר עכשיו – אפשר לחזור לחלון של SuperSap.`);
}

main().catch((err) => {
  console.error((err && err.message) || err);
  process.exitCode = 1;
});
