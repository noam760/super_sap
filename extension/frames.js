// Runs in the portal's page and in every SAP frame inside it.
// 1. Choosing a shortcut: while the student chooses, a press on a SAP link is not followed.
//    Its name and address are handed to the overlay instead.
//    With a mouse it is a press while Shift or Ctrl is held, and every other press works in SAP as always.
// 2. SAP screens shown inside CrackPie: SAP's own top bar is hidden, and dress.js gives them CrackPie's design.
// The frames and the top page share sessionStorage, so no message passes through SAP's code.
// Exposes globalThis.CrackPieLinks.
(() => {
  const PICKING = 'crackpie:picking', PICKED = 'crackpie:picked', SCREEN = 'crackpie:screen', BACK = 'crackpie:back', BLANK = 'crackpie:blank', LOOK = 'crackpie:look';
  const FRAME = 'crackpie-app:'; // the name of a frame that CrackPie opened, followed by the shortcut's id
  const SHELL = '/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html';
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const read = (key) => { try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; } };
  const picking = () => sessionStorage.getItem(PICKING) === '1';

  // One lasting address per screen, or '' for what is not a screen of its own.
  function tidy(href, base = location.href) {
    let u;
    try { u = new URL(clean(href), base); } catch { return ''; }
    if (!/^https?:$/.test(u.protocol) || u.username || /log-?(off|out)/i.test(u.pathname)) return '';
    if (u.origin !== location.origin) return u.href;
    u.pathname = u.pathname.replace(/;jsessionid=[^/]*/i, '');
    if (u.pathname === SHELL) return /^#[A-Za-z]\w*-\w+/.test(u.hash) && !u.hash.startsWith('#Shell-') ? `${u.origin}${SHELL}?sap-client=700&sap-language=HE&p-ushell-config=headerless${u.hash}` : '';
    const here = new URL(location.href);
    if (u.pathname === here.pathname && u.search === here.search) return ''; // a place in the same page
    return u.href;
  }
  globalThis.CrackPieLinks = { PICKING, PICKED, SCREEN, BACK, BLANK, LOOK, FRAME, tidy, read, picked: null };

  const top = window.top === window;
  const ours = !top && window.name.startsWith(FRAME);
  if (ours) return inside();
  // A frame of SAP's own within such a screen: only its look.
  const within = () => { try { for (let w = window.parent; w !== window.top; w = w.parent) if (w.name.startsWith(FRAME)) return true; } catch { /* another site */ } return false; };
  if (!top && within()) return dress();

  // ---- choosing ----
  function hand(item) {
    if (top) globalThis.CrackPieLinks.picked?.(item);
    else sessionStorage.setItem(PICKED, JSON.stringify({ ...item, at: Date.now() }));
  }
  // By touch, what only moves between SAP's screens stays usable, so that every screen can be reached.
  const MOVES = '[id^=tabIndex],[id^=subTabIndex],[class*=sapUshellAnchor],[class*=AnchorNavigationBar]';
  function meant(el) {
    const tile = el.closest('.sapUshellTile,.sapUshellLinkTile');
    const link = tile?.querySelector('a[href]') || el.closest('a[href]');
    const label = tile?.querySelector('.sapMGTTitle') || tile?.querySelector('[aria-label]') || link || el.closest('button,[role=button],[title],[aria-label]') || el;
    const name = clean(label.innerText || label.getAttribute('aria-label') || label.title).slice(0, 60);
    const url = link ? tidy(link.getAttribute('href')) : '';
    return url ? { name: name || 'קיצור', url } : { none: true };
  }
  // The screen of SAP that this frame shows, if it is one.
  function screen() {
    if (top || innerWidth < 300 || innerHeight < 300 || !location.pathname.startsWith('/sap/bc/')) return null;
    const url = tidy(location.href) || (location.pathname === SHELL ? '' : location.href);
    return url ? { name: clean(document.title).slice(0, 60) || 'מסך מ-SAP', url } : null;
  }
  const touch = matchMedia('(pointer:coarse)'); // no keys to hold: there every press is a choice
  const held = (e) => e.shiftKey || e.ctrlKey || e.metaKey;
  function caught(e) {
    if (!picking() || !(e.target instanceof Element) || e.target.id === 'crackpie-host') return;
    const key = e.type.startsWith('key');
    if (key && e.key === 'Escape') { if (!top && e.type === 'keydown') hand({ cancel: true }); return; }
    if (e.type === 'pointerdown') byTouch = e.pointerType === 'touch';
    if (key && e.key !== 'Enter' && e.key !== ' ') return;
    if (!held(e) && (!(byTouch || touch.matches) || e.target.closest(MOVES))) return;
    if (e.type === 'contextmenu' && e.button) return; // on a Mac, Ctrl and a press ask for the menu
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'click' || e.type === 'contextmenu' || (e.type === 'keydown' && !e.repeat)) {
      const it = meant(e.target);
      mark(null);
      hand(it.none && held(e) ? screen() || it : it);
    }
  }
  let byTouch = false;
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'auxclick', 'dblclick', 'contextmenu', 'keydown', 'keyup']) {
    window.addEventListener(type, caught, { capture: true, passive: false });
  }

  // While the key is held, a frame around what the press would add, with its name.
  let ring = null, over = null;
  function mark(el) {
    const it = el && meant(el), what = it && (it.none ? screen() : it);
    if (!what) { ring?.remove(); ring = null; return; }
    const box = (it.none ? document.documentElement : el.closest('.sapUshellTile,.sapUshellLinkTile') || el.closest('a[href]') || el).getBoundingClientRect(), css = 'all:initial;position:fixed;pointer-events:none;box-sizing:border-box;';
    if (!ring) { ring = document.createElement('div'); ring.append(document.createElement('div')); document.documentElement.append(ring); }
    const y = Math.max(0, box.top - 4), x = Math.max(0, box.left - 4);
    ring.style.cssText = `${css}z-index:2147483646;top:${y}px;left:${x}px;width:${Math.min(innerWidth - x, box.right + 4 - x)}px;height:${Math.min(innerHeight - y, box.bottom + 4 - y)}px;border:3px solid #303d59;border-radius:10px;box-shadow:0 0 0 2px #fff,inset 0 0 0 2px #fff`;
    ring.firstChild.style.cssText = `${css}position:absolute;inset:${box.height < 70 && box.bottom + 40 < innerHeight ? 'calc(100% + 4px) 0 auto 0;border-radius:8px' : 'auto 0 0 0'};padding:4px 10px;background:#303d59;color:#fff3dc;font:600 14px/1.4 "Segoe UI",Arial,sans-serif;direction:rtl;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap`;
    ring.firstChild.textContent = `+ ${what.name}`;
  }
  const follow = (e) => {
    if (e.type === 'mousemove') over = e.target instanceof Element && e.target.id !== 'crackpie-host' ? e.target : null;
    if (ring || held(e)) mark(picking() && held(e) && over?.isConnected ? over : null);
  };
  for (const type of ['mousemove', 'keydown', 'keyup']) window.addEventListener(type, follow, { capture: true, passive: true });
  for (const type of ['blur', 'scroll', 'mouseout']) window.addEventListener(type, (e) => { if (ring && (type !== 'mouseout' || !e.relatedTarget)) mark(null); }, { capture: true, passive: true });

  // The screen that is open now can be added as it is.
  if (!top) setInterval(() => {
    const now = picking() && !document.hidden && screen();
    if (now) sessionStorage.setItem(SCREEN, JSON.stringify({ ...now, at: Date.now() }));
  }, 700);

  // ---- a SAP screen inside CrackPie ----
  function inside() {
    dress();
    // Some SAP screens stay empty inside another page. The overlay then offers a tab of their own.
    // Only time in which the student sees the screen counts: one that is read in advance may be slow.
    let waited = 0;
    const seen = () => { try { return !document.hidden && innerWidth > 0 && (window.frameElement?.checkVisibility?.({ checkVisibilityCSS: true, visibilityProperty: true }) ?? true); } catch { return true; } };
    const look = setInterval(() => {
      if (document.body?.innerText.trim()) clearInterval(look);
      else if (seen() && ++waited >= 15) { clearInterval(look); sessionStorage.setItem(BLANK, JSON.stringify({ name: window.name, at: Date.now() })); }
    }, 1000);
    const start = location.hash;
    window.addEventListener('hashchange', () => { // SAP's home screen would open here: show the chosen screen again
      if (location.pathname === SHELL && start && (!location.hash || location.hash.startsWith('#Shell-'))) location.replace(start);
    });
    window.addEventListener('storage', (e) => {
      if (e.key === BACK && read(BACK)?.name === window.name && window.navigation?.canGoBack) window.navigation.back();
    });
  }

  // ---- CrackPie's design, and its font ----
  function dress() {
    const go = () => {
      if (!globalThis.CrackPieDress) return;
      const { paint } = CrackPieDress(() => (sessionStorage.getItem(LOOK) === 'dark' ? 'dark' : 'light'));
      window.addEventListener('storage', (e) => { if (e.key === LOOK) paint(); });
    };
    if (document.documentElement) go(); else document.addEventListener('readystatechange', go, { once: true });
    const RANGE = { hebrew: 'U+0590-05FF,U+20AA,U+FB1D-FB4F', latin: 'U+0000-02FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212' };
    for (const script of ['hebrew', 'latin']) for (const weight of ['400', '600']) (async () => {
      const web = window.top.CrackPieWeb, bytes = web ? web.plex[script][weight] : await (await fetch(chrome.runtime.getURL(`fonts/Plex-${script}-${weight}.woff2`))).arrayBuffer();
      document.fonts.add(await new FontFace('CrackPie Plex', bytes, { weight, unicodeRange: RANGE[script] }).load());
    })().catch(() => { /* the font of the system */ });
  }
})();
