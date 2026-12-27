// Reads the portal's own page: sign-in state and the log-off control.
// Exposes globalThis.SuperSapScan.
(() => {
  const CLICKABLE = 'a, button, [role=tab], [role=menuitem], [role=link], [role=button], [onclick]';
  const LOGOFF = /^(log ?off|log ?out|sign ?out|התנתק(ות)?|יציאה( מהמערכת)?|ניתוק)$/i;

  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const visible = (el) => {
    if (!el.getClientRects().length) return false;
    const s = el.ownerDocument.defaultView.getComputedStyle(el);
    return s.visibility !== 'hidden' && s.opacity !== '0';
  };

  function documents(doc = document, out = []) {
    out.push(doc);
    for (const f of doc.querySelectorAll('iframe, frame')) {
      try {
        if (f.contentDocument?.body) documents(f.contentDocument, out);
      } catch { /* cross-origin frame */ }
    }
    return out;
  }

  function* texts(doc) {
    const walker = doc.createTreeWalker(doc.body || doc, 4 /* SHOW_TEXT */);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.data.trim() && !/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION)$/.test(n.parentElement?.tagName)) yield n;
    }
  }

  function scan() {
    let logoff = null;
    let login = false;
    let content = false;
    for (const doc of documents()) {
      if ([...doc.querySelectorAll('input[type=password]')].some(visible)) login = true;
      const check = (text, el) => {
        if (!logoff && text.length <= 40 && LOGOFF.test(text) && visible(el)) logoff = el.closest(CLICKABLE) || el;
      };
      for (const n of texts(doc)) { content = true; check(clean(n.data), n.parentElement); }
      for (const el of doc.querySelectorAll('[title], [aria-label], input[type=button], input[type=submit]')) {
        check(clean(el.getAttribute('aria-label') || el.title || el.value), el);
      }
    }
    return {
      logoff, login,
      // Signed in = no password field, plus a log-off control or the portal path.
      signedIn: !login && content && (!!logoff || location.pathname.startsWith('/irj/')),
      // SAP screens opened in their own tab get the button, not the full overlay.
      app: !login && /^\/(ovv|sap)\//.test(location.pathname),
    };
  }

  globalThis.SuperSapScan = { scan };
})();
