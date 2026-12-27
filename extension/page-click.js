// Runs in the page's own world: "javascript:" links, common in SAP portals,
// are blocked by the extension's CSP when clicked from the content script.
(() => {
  const ATTR = 'data-supersap-click';
  const find = (doc) => {
    const el = doc.querySelector(`[${ATTR}]`);
    if (el) return el;
    for (const frame of doc.querySelectorAll('iframe, frame')) {
      try {
        const hit = frame.contentDocument && find(frame.contentDocument);
        if (hit) return hit;
      } catch { /* cross-origin frame */ }
    }
    return null;
  };
  document.addEventListener('supersap:click', () => {
    const el = find(document);
    if (!el) return;
    el.removeAttribute(ATTR);
    // SAP controls may listen to the mouse events rather than to the click.
    const view = el.ownerDocument.defaultView;
    for (const type of ['mousedown', 'mouseup']) {
      el.dispatchEvent(new view.MouseEvent(type, { bubbles: true, cancelable: true, view }));
    }
    el.click();
  });
})();
