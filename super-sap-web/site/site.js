// Signing in to the Technion from the site, and then SuperSap itself (supersap.js).
(() => {
  const main = document.getElementById('main');
  const h = (tag, props = {}, ...kids) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k in el) el[k] = v; else el.setAttribute(k, v); el.append(...kids.filter((x) => x != null && x !== '')); return el; };
  const post = (url, body = {}) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'השרת לא ענה. אפשר לנסות שוב.'); return j; };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let run = 0;

  // ---- before signing in ----
  function welcome(message = '', problem = false) {
    run++;
    document.body.className = '';
    const go = h('button', { className: 'primary', onclick: signIn }, 'התחברות עם החשבון הטכניוני');
    main.className = 'welcome';
    main.replaceChildren(h('img', { src: 'icons/192.png', alt: '', width: 72, height: 72 }), h('h1', {}, 'SuperSap'),
      h('p', { className: 'about' }, 'SAP של הטכניון, מסודר ונוח: מערכת שעות, רישום, נק"ז, מבחנים, בקשות ואורחים.'),
      h('p', { role: 'status', className: problem ? 'notice' : 'soft', hidden: !message }, message), go,
      h('div', { className: 'know' }, h('h2', {}, 'לפני שמתחברים'),
        h('p', {}, 'דף ההתחברות של הטכניון נפתח בדפדפן שרץ על השרת של האתר, ומוצג לך כאן. לכן הסיסמה וקוד האימות שמקלידים עוברים דרך השרת הזה. הם לא נשמרים ולא נרשמים.'),
        h('p', {}, 'אחרי ההתחברות השרת פונה ל-SAP בשמך, עד שמתנתקים. זה אתר עצמאי ולא של הטכניון, ולכן מתחברים רק אם סומכים על מי שמפעיל אותו.'),
        h('a', { href: 'privacy.html' }, 'מדיניות הפרטיות')));
  }

  // ---- the Technion's sign-in page ----
  async function signIn() {
    const mine = ++run, gone = () => mine !== run;
    const small = innerWidth < 600, size = { width: Math.min(1000, innerWidth - (small ? 0 : 48)), height: Math.min(760, innerHeight - (small ? 118 : 150)) };
    let id = '', feed = null;
    const status = h('p', { role: 'status' }, 'פותח את דף ההתחברות...');
    const where = h('bdi', { dir: 'ltr' });
    const picture = h('img', { alt: 'דף ההתחברות של הטכניון', draggable: false, hidden: true });
    const field = h('input', { type: 'text', inputMode: 'email', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, 'aria-label': 'הקלדה בדף ההתחברות', 'data-lpignore': 'true' });
    const stage = h('div', { className: 'stage', dir: 'ltr' }, picture, field);
    const stop = (message, problem) => { feed?.close(); if (id) post('/api/auth/login/cancel', { loginId: id }).catch(() => {}); id = ''; welcome(message, problem); };
    main.className = 'signing';
    document.body.className = 'busy';
    main.replaceChildren(h('header', {}, h('div', {}, status, where), h('button', { onclick: () => stop('ההתחברות בוטלה.') }, 'ביטול')), stage);

    // What is pressed goes out in order, one request at a time.
    let queue = [], sending = false;
    const send = async (...events) => {
      for (const e of events) if (e.type === 'move' && queue.at(-1)?.type === 'move') queue[queue.length - 1] = e; else queue.push(e);
      if (sending) return;
      sending = true;
      while (queue.length && id && !gone()) { const events2 = queue.splice(0, 100); await post('/api/auth/login/input', { loginId: id, events: events2 }).catch(() => {}); }
      sending = false;
    };
    let view = size;
    const at = (e) => { const r = picture.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * view.width, y: (e.clientY - r.top) / r.height * view.height }; };
    let touch = null, last = 0, count = 1;
    picture.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (e.pointerType === 'mouse' && e.button) return;
      count = e.timeStamp - last < 400 ? Math.min(3, count + 1) : 1; last = e.timeStamp;
      picture.setPointerCapture(e.pointerId);
      if (e.pointerType === 'mouse') send({ type: 'down', count, ...at(e) }); else touch = { y: e.clientY, moved: false };
    });
    picture.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') return send({ type: 'move', ...at(e) });
      if (!touch || (!touch.moved && Math.abs(e.clientY - touch.y) < 8)) return;
      send({ type: 'wheel', dy: touch.y - e.clientY, ...at(e) }); touch = { y: e.clientY, moved: true };
    });
    picture.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') { if (!e.button) send({ type: 'up', count, ...at(e) }); } else if (touch && !touch.moved) send({ type: 'move', ...at(e) }, { type: 'down', count, ...at(e) }, { type: 'up', count, ...at(e) });
      touch = null;
      field.focus({ preventScroll: true }); // also brings up the keyboard of a phone
    });
    picture.addEventListener('wheel', (e) => { e.preventDefault(); send({ type: 'wheel', dy: e.deltaY, ...at(e) }); }, { passive: false });

    // A phone's keyboard rewrites whole words, so what changed in the field is what is sent.
    // One hidden letter always stays, so that deleting is noticed too.
    const REST = '\u2060'; let had = REST;
    const rest = () => { field.value = had = REST; };
    rest();
    field.addEventListener('input', (e) => {
      const now = field.value; let same = 0;
      while (same < had.length && same < now.length && had[same] === now[same]) same++;
      const out = Array.from({ length: had.length - same }, () => ({ type: 'key', key: 'Backspace' })), added = now.slice(same).replaceAll(REST, '');
      if (added) out.push({ type: 'text', text: added });
      had = now;
      if (!e.isComposing) rest();
      if (out.length) send(...out);
    });
    field.addEventListener('compositionend', rest);
    field.addEventListener('keydown', (e) => {
      if (e.isComposing || !/^(Enter|Tab|Backspace|Delete|Escape|Home|End|Arrow(Left|Right|Up|Down))$/.test(e.key)) return;
      e.preventDefault(); rest(); send({ type: 'key', key: e.key, shift: e.shiftKey });
    });
    field.addEventListener('blur', rest);

    try {
      ({ loginId: id } = await json(await post('/api/auth/login/start', { size })));
      if (gone()) { post('/api/auth/login/cancel', { loginId: id }).catch(() => {}); return; }
      for (let failed = 0; !gone(); await wait(900)) {
        let s;
        try { s = await json(await fetch(`/api/auth/login/status?loginId=${id}`, { cache: 'no-store' })); failed = 0; } catch (e) { if (++failed > 5) throw e; continue; }
        if (gone()) return;
        if (s.state === 'ready') { id = ''; feed?.close(); return start(); }
        if (s.state === 'error') throw new Error(/^[\u0590-\u05ff]/.test(s.error || '') ? s.error : 'דף ההתחברות לא נפתח בשרת. אפשר לנסות שוב.');
        if (s.state !== 'pending') throw new Error('ההתחברות נסגרה. אפשר לנסות שוב.');
        if (!feed || feed.readyState === 2) {
          feed = new EventSource(`/api/auth/login/view?loginId=${id}`);
          feed.addEventListener('size', (e) => { view = JSON.parse(e.data); stage.style.aspectRatio = `${view.width}/${view.height}`; stage.style.width = `${view.width}px`; });
          feed.addEventListener('host', (e) => {
            const { host } = JSON.parse(e.data), back = host === 'portalex.technion.ac.il';
            where.textContent = host; status.textContent = back ? 'נכנסים ל-SAP. זה לוקח כמה שניות...' : 'מתחברים בדף של הטכניון';
          });
          feed.addEventListener('frame', (e) => { picture.src = `data:image/jpeg;base64,${JSON.parse(e.data).data}`; picture.hidden = false; });
        }
      }
    } catch (e) { if (!gone()) stop(e.message === 'Failed to fetch' ? 'אין חיבור לשרת. אפשר לנסות שוב.' : e.message, true); }
  }

  // ---- signed in: the same SuperSap as in the extension ----
  let started = false;
  function start() {
    run++;
    if (started) return;
    started = true;
    const real = window.fetch;
    window.fetch = async (...all) => { // the session with SAP is over
      const r = await real.apply(window, all);
      if (r.headers.get('X-SuperSap-Signed-Out')) { sessionStorage.setItem('supersap:over', '1'); location.reload(); }
      return r;
    };
    // This page lies under SuperSap. SuperSap finds its button for signing out, as it does in the portal.
    const sap = h('div', { className: 'sap' });
    main.className = 'under';
    document.body.className = '';
    main.replaceChildren(h('header', {}, h('b', {}, 'SAP'), h('button', { onclick: signOut }, 'התנתקות')), sap);
    const script = h('script', { src: 'supersap.js' });
    script.onerror = () => { started = false; welcome('SuperSap לא נטען. אפשר לרענן את הדף ולנסות שוב.', true); };
    document.body.append(script);
    // SAP's own screens, only once SuperSap was moved aside ("to the regular SAP", or choosing a shortcut).
    let covered = false;
    const look = setInterval(() => {
      if (document.body.inert) covered = true;
      else if (covered) { clearInterval(look); sap.append(h('iframe', { title: 'SAP', src: '/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sap-client=700&sap-language=HE' })); }
    }, 400);
  }
  async function signOut() {
    await post('/api/auth/logout').catch(() => {});
    location.reload();
  }

  // The site used to keep copies of its pages in the browser.
  navigator.serviceWorker?.getRegistrations().then((all) => all.forEach((r) => r.unregister())).catch(() => {});
  const over = sessionStorage.getItem('supersap:over');
  sessionStorage.removeItem('supersap:over');
  fetch('/api/auth/me', { cache: 'no-store' }).then((r) => (r.ok ? start() : welcome(over ? 'ההתחברות ל-SAP הסתיימה. צריך להתחבר שוב.' : '')), () => welcome('אין חיבור לשרת. אפשר לרענן ולנסות שוב.', true));
})();
