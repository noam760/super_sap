// Brings a new version of the extension: node scripts/update-site.js <the extension's repository>/dist
// (after "node tools/build-web.js" there). The extension's web version is made for a bookmark
// inside the portal; here the same code runs in this site, and SAP is reached through /sap.
const fs = require('fs'), path = require('path');
const from = process.argv[2], site = path.join(__dirname, '..', 'site');
if (!from) { console.error('node scripts/update-site.js <dist>'); process.exit(1); }
let code = fs.readFileSync(path.join(from, 'supersap.js'), 'utf8');
const change = (what, into, times = 1) => {
  const found = code.split(what).length - 1;
  if (found !== times) throw new Error(`Expected ${times} of this in supersap.js, found ${found}: ${what}`);
  code = code.split(what).join(into);
};
change("if (location.origin + '/' !== PORTAL) { location.href = PORTAL; return; }", '');
change("alert('קודם מתחברים לפורטל, ואז מפעילים שוב את הסימנייה של SuperSap.');", 'location.reload();');
change(", web ? ' אחרי הרענון מפעילים שוב את הסימנייה.' : ''", '');
change("exportable = chrome.runtime.id !== 'web'", 'exportable = true'); // the calendar file
change("web ? item('שמירה למכשיר', SAVE, keep) : '',", ''); // the copy for a phone belonged to the page with the bookmark
change("web ? h('button', { className: 'entry', onclick: keep }, icon(SAVE), h('span', {}, 'שמירה למכשיר')) : ''", "''");
// Every language has its own letters, as in the extension. The bookmark had to carry them inside, and so had only two.
change("(web && lang !== 'he')", 'false');
change('const bytes = web ? web.font : ', "const bytes = web && lang === 'he' ? web.font : ");
change("(web && !web.plex[script])", 'false');
change('const bytes = web ? web.plex[script][weight] : await (await fetch(chrome.runtime.getURL(`fonts/Plex', 'const bytes = web && web.plex[script] ? web.plex[script][weight] : await (await fetch(chrome.runtime.getURL(`fonts/Plex');
change("getURL: () => URL.createObjectURL(new Blob([CSS_TEXT], { type: 'text/css' }))", "getURL: (file) => (file.startsWith('fonts/') ? `/${file}` : URL.createObjectURL(new Blob([CSS_TEXT], { type: 'text/css' })))");
change("/^https:/.test(document.currentScript?.src) ? new URL('.', document.currentScript.src).href : ''", "new URL('/', location.href).href");
new Function(code);
fs.writeFileSync(path.join(site, 'supersap.js'), code);
fs.cpSync(path.join(from, '../extension/fonts'), path.join(site, 'fonts'), { recursive: true });
for (const dir of ['pdf', 'fonts', 'icons']) fs.cpSync(path.join(from, dir), path.join(site, dir), { recursive: true });
console.log(code.split('\n', 1)[0]);
