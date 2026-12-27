// Runs after "npm install". On Render it brings the browser that the sign-in needs into node_modules
// and opens it once: if it cannot run there, the build stops and the site that is already up stays.
// On any other computer it does nothing; there: node scripts/install-browser.js --force
const { execFileSync } = require('child_process');
const path = require('path');
if (process.env.RENDER || process.argv.includes('--force')) {
  const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: '0' };
  const root = path.dirname(require.resolve('playwright-core/package.json'));
  execFileSync(process.execPath, [path.join(root, 'cli.js'), 'install', 'chromium', '--only-shell', '--no-progress'], { stdio: 'inherit', env });
  execFileSync(process.execPath, ['-e', "require('playwright-core').chromium.launch().then(async (b) => { console.log('Chromium', b.version()); await b.close(); })"], { stdio: 'inherit', env, cwd: path.join(__dirname, '..') });
}
