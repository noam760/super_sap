// Shows the sign-in browser, which runs on the server, inside the site: pictures of the page
// go out, and mouse, touch and keyboard come in. What is typed passes through here on its way
// to Microsoft's page. It is never logged and never kept.
const SIZE = { width: [320, 1180], height: [440, 900] };
const KEYS = {
  Enter: { code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }, Tab: { code: 'Tab', windowsVirtualKeyCode: 9 },
  Backspace: { code: 'Backspace', windowsVirtualKeyCode: 8 }, Delete: { code: 'Delete', windowsVirtualKeyCode: 46 },
  Escape: { code: 'Escape', windowsVirtualKeyCode: 27 }, Home: { code: 'Home', windowsVirtualKeyCode: 36 }, End: { code: 'End', windowsVirtualKeyCode: 35 },
  ArrowLeft: { code: 'ArrowLeft', windowsVirtualKeyCode: 37 }, ArrowUp: { code: 'ArrowUp', windowsVirtualKeyCode: 38 },
  ArrowRight: { code: 'ArrowRight', windowsVirtualKeyCode: 39 }, ArrowDown: { code: 'ArrowDown', windowsVirtualKeyCode: 40 },
};
const clamp = (n, [low, high]) => Math.min(high, Math.max(low, Math.round(Number(n)) || low));
const viewport = (size = {}) => ({ width: clamp(size.width, SIZE.width), height: clamp(size.height, SIZE.height) });

// The browser is for signing in only. Pages open only on these sites, and nothing reaches the server's own network.
const SITES = ['technion.ac.il', 'microsoftonline.com', 'microsoft.com', 'live.com', 'windowsazure.com', 'windows.net', 'msauth.net', 'msftauth.net', 'office.com'];
function allowed(url, document) {
  let u;
  try { u = new URL(url); } catch { return false; }
  if (/^(data|blob|about):$/.test(u.protocol)) return true;
  if (u.protocol !== 'https:' || (u.port && u.port !== '443')) return false;
  if (document) return SITES.some((s) => u.hostname === s || u.hostname.endsWith(`.${s}`));
  return /[a-z]$/i.test(u.hostname) && u.hostname.includes('.') && !/\.(local|internal)$/i.test(u.hostname);
}

function createView({ context, size, isAllowed = allowed, note = () => {} }) {
  const watchers = new Set();
  let page = null, cdp = null, last = null, where = '', closed = false, seen = Date.now(), chain = Promise.resolve();
  const tell = (event, data) => { for (const w of watchers) w(event, data); };
  const address = () => { try { const { protocol, hostname } = new URL(page.url()); return protocol === 'https:' ? hostname : ''; } catch { return ''; } };
  const moved = () => { const now = address(); if (now !== where) { where = now; tell('host', { host: where }); } };

  // The browser sends a picture when something is drawn, and sometimes none for a page that stands still.
  let asked = 0;
  function ensure() {
    const mine = cdp, turn = ++asked, before = last;
    setTimeout(async () => {
      if (closed || !mine || cdp !== mine || turn !== asked || last !== before) return;
      const shot = await mine.send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }).catch(() => null);
      if (!shot) { if (!closed && cdp === mine) ensure(); return; }
      if (cdp === mine && last === before) { last = { data: shot.data, width: size.width, height: size.height }; tell('frame', last); }
    }, 700).unref();
  }

  async function follow(next) {
    if (closed || !next || next === page || next.isClosed()) return;
    const old = cdp;
    page = next;
    const mine = await context.newCDPSession(next);
    if (page !== next) return mine.detach().catch(() => {});
    cdp = mine;
    last = null;
    old?.detach().catch(() => {});
    mine.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      mine.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
      if (cdp !== mine) return;
      last = { data, width: metadata.deviceWidth, height: metadata.deviceHeight };
      tell('frame', last);
    });
    await mine.send('Page.startScreencast', { format: 'jpeg', quality: 75, everyNthFrame: 2 });
    moved();
    ensure();
  }
  function track(p) {
    p.on('framenavigated', (f) => { if (p === page && f === p.mainFrame()) { moved(); ensure(); } });
    // Microsoft may open a window of its own. When it closes, the one before it is shown again.
    p.on('close', () => { if (p === page && !closed) { page = null; follow(context.pages().filter((x) => !x.isClosed()).pop()).catch(() => {}); } });
    return follow(p);
  }

  async function act(e) {
    if (!cdp) return;
    const x = clamp(e.x, [0, size.width]), y = clamp(e.y, [0, size.height]);
    const mouse = (type, more) => cdp.send('Input.dispatchMouseEvent', { type, x, y, ...more });
    if (e.type === 'move') await mouse('mouseMoved');
    else if (e.type === 'down') await mouse('mousePressed', { button: 'left', buttons: 1, clickCount: clamp(e.count, [1, 3]) });
    else if (e.type === 'up') await mouse('mouseReleased', { button: 'left', clickCount: clamp(e.count, [1, 3]) });
    else if (e.type === 'wheel') await mouse('mouseWheel', { deltaX: 0, deltaY: Math.max(-2000, Math.min(2000, Number(e.dy) || 0)) });
    else if (e.type === 'text' && typeof e.text === 'string') await cdp.send('Input.insertText', { text: e.text.slice(0, 500) });
    else if (e.type === 'key' && Object.hasOwn(KEYS, e.key)) {
      const key = { key: e.key, ...KEYS[e.key], modifiers: e.shift ? 8 : 0 };
      await cdp.send('Input.dispatchKeyEvent', { type: key.text ? 'keyDown' : 'rawKeyDown', ...key });
      await cdp.send('Input.dispatchKeyEvent', { ...key, type: 'keyUp', text: undefined });
    }
  }

  return {
    size,
    async start(first) {
      await context.route('**/*', (route) => {
        const r = route.request(), top = r.isNavigationRequest() && !r.frame().parentFrame();
        if (isAllowed(r.url(), top)) return route.continue();
        try { note(`[login] blocked ${top ? 'page' : 'request'}: ${new URL(r.url()).hostname}`); } catch { /* not an address */ }
        return route.abort('blockedbyclient');
      });
      context.on('page', (p) => { track(p).catch(() => {}); });
      await track(first);
    },
    watch(fn) {
      watchers.add(fn); seen = Date.now();
      fn('host', { host: where });
      if (last) fn('frame', last);
      return () => { watchers.delete(fn); seen = Date.now(); };
    },
    // In the order they were made. A failure (the page was replaced meanwhile) does not stop the next.
    input(events) {
      for (const e of events.slice(0, 100)) chain = chain.then(() => act(e || {})).catch(() => {});
      return chain;
    },
    alone: () => (watchers.size ? 0 : Date.now() - seen), // how long nobody has been looking
    close() { closed = true; watchers.clear(); last = null; },
  };
}

module.exports = { createView, viewport, allowed };
