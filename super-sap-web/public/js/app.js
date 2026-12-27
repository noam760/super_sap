/* SuperSap Web – shell, login flow and rendering. Loaded last, after core.js, screens.js and views.js. */
(() => {
  'use strict';

  const SS = window.SS;
  const { h, icon, state, prefs, savePrefs } = SS;
  const $ = (id) => document.getElementById(id);

  // Screens whose data can be refreshed from SAP while they are open.
  const TIMED = ['today', 'home', 'register', 'pinned', 'timetable', 'exams', 'degree', 'requests'];

  // One button, a press moves to the next. Automatic is a screen with a sun, a slash and a moon.
  const THEMES = {
    auto: ['אוטומטי, לפי המחשב', 'M5 2h34a3 3 0 013 3v17a3 3 0 01-3 3H5a3 3 0 01-3-3V5a3 3 0 013-3zM22 25v5M15 30h14M31 10.7a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6zM31 6.6v1M31 19.4v1M24.1 13.5h1M36.9 13.5h1M26.1 8.6l.7.7M35.2 17.7l.7.7M35.9 8.6l-.7.7M26.8 17.7l-.7.7M23.5 7l-4 13M15.3 15.7A5.2 5.2 0 119.6 8.7a4.2 4.2 0 005.7 7z', '0 0 44 32'],
    light: ['בהיר', 'M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4'],
    dark: ['כהה', 'M20.5 14.5A8.5 8.5 0 119.5 3.5a7 7 0 0011 11z'],
  };
  const system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false, addEventListener() {} };

  function paintTheme() {
    const key = THEMES[prefs.theme] ? prefs.theme : 'auto';
    document.body.dataset.theme = key === 'auto' ? (system.matches ? 'dark' : 'light') : key;
    const [name, d, box] = THEMES[key];
    for (const id of ['theme', 'login-theme']) {
      const b = $(id);
      if (!b) continue;
      b.replaceChildren(icon(d, box || '0 0 24 24'));
      b.title = `מראה: ${name}. לחיצה מחליפה`;
      b.setAttribute('aria-label', `מראה: ${name}`);
    }
  }
  function nextTheme() {
    const keys = Object.keys(THEMES);
    prefs.theme = keys[(keys.indexOf(prefs.theme) + 1) % keys.length];
    savePrefs();
    paintTheme();
  }

  /* ----------------------------- navigation ------------------------- */
  // Every entry is a screen. The order matches the extension's side bar.
  const ENTRIES = [
    { view: 'today', name: 'בית', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', about: 'הקיצורים שלך, השיעור הבא והמבחן הבא' },
    { view: 'home', name: 'הקורסים שלי', icon: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5', about: 'הקורסים, הסטטוס והנק"ז' },
    { view: 'register', name: 'רישום', icon: 'M4 12l5 5L20 6', about: 'מה שממתין לרישום או להחלפת קבוצה' },
    { view: 'pinned', name: 'הנעוצים שלי', icon: 'M9 3h6l-1 7 4 4H6l4-4zM12 14v7', about: 'קורסים ששמרת לקראת הרישום' },
    { view: 'catalog', name: 'קטלוג קורסים', icon: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', about: 'חיפוש קורס, קבוצות, מקומות וממוצעים' },
    { view: 'timetable', name: 'מערכת השעות שלי', icon: 'M4 6h16v16H4zM4 11h16M9 3v5M15 3v5M9 11v11M15 11v11', about: 'שיבוץ קבוצות, שיעורים ומבחנים' },
    { view: 'exams', name: 'חדרי בחינה', icon: 'M6 21V4l9-1v18M3 21h18M15 6h4v15M12 12v1', about: 'מתי ואיפה המבחנים שלך' },
    { view: 'requests', name: 'הבקשות שלי', icon: 'M4 13l3-9h10l3 9v7H4zM4 13h5l1 3h4l1-3h5', about: 'בקשות, אישורים ותדפיסים' },
    { view: 'degree', name: 'הנק"ז שלי', icon: 'M5 20v-7M12 20V4M19 20v-10', about: 'כמה הושלם וכמה נדרש, לפי סיווג' },
  ];
  const known = new Set(ENTRIES.map((e) => e.view));
  let lastNotDegree = 'today';

  function buildNav() {
    const nav = $('nav');
    if (!nav) return;
    nav.replaceChildren(...ENTRIES.map((e) => h('button', {
      className: 'entry', type: 'button', title: e.about || e.name, dataset: { view: e.view },
      onclick: () => navigate(e.view),
    }, icon(e.icon), h('span', {}, e.name))));
  }
  function paintNav() {
    const nav = $('nav');
    if (!nav) return;
    for (const b of nav.children) {
      if (b.dataset.view === state.view) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    }
  }

  /* ----------------------------- meters / freshness ----------------- */
  function meterNode(r) {
    return h('span', { className: 'meter' },
      h('span', { className: 'name' }, r.name), ' ',
      h('bdi', { dir: 'ltr', className: 'amount' }, h('b', {}, SS.num(r.done)), r.need ? `/${SS.num(r.need)}` : ''), ' ',
      h('span', { className: 'track', 'aria-hidden': 'true' }, ...(r.need ? [
        h('span', { className: 'now', style: `width:${SS.share(r.done + r.now, r)}` }),
        h('span', { style: `width:${SS.share(r.done, r)}` }),
      ] : [])),
      r.now ? h('small', {}, SS.ltr(`+${SS.num(r.now)}`), ' בלימודים') : '');
  }

  function renderMeters() {
    const el = $('meters');
    if (!el) return;
    el.setAttribute('aria-pressed', String(state.view === 'degree'));
    const p = SS.progress();
    if (!p) {
      el.replaceChildren(h('span', { className: 'soft' }, state.creditsError ? 'הנק"ז לא נטען מ-SAP' : 'מביא את הנק"ז שלך...'));
      return;
    }
    const list = [p.total, ...p.rows.filter((r) => p.sorted && r.name !== SS.UNSORTED && (r.done || r.now || r.need))];
    const unsure = p.rows.find((r) => r.name === SS.UNSORTED);
    const kids = list.map(meterNode);
    if (unsure && (unsure.done || unsure.now)) {
      kids.push(h('span', { className: 'meter unsure' },
        h('span', { className: 'name' }, 'לסיווג'), ' ',
        h('bdi', { dir: 'ltr', className: 'amount' }, h('b', {}, SS.num(unsure.done + unsure.now))), ' ',
        h('small', {}, 'לחיצה לסיווג')));
    }
    el.replaceChildren(...kids);
  }

  function renderFresh() {
    const box = $('fresh');
    if (!box) return;
    box.hidden = !(state.loggedIn && TIMED.includes(state.view));
    const busy = state.renewing || state.syncing || !state.refreshedAt;
    const failed = !busy && !!state.refreshFailed;
    const at = state.refreshedAt ? new Date(state.refreshedAt) : null;
    const hhmm = at ? `${SS.pad(at.getHours())}:${SS.pad(at.getMinutes())}` : '';
    const day = at && at.toDateString() !== new Date().toDateString() ? `${at.getDate()}.${at.getMonth() + 1} ` : '';
    const text = busy ? 'מתעדכן...' : failed ? 'חלק מהנתונים לא התעדכנו' : `עודכן ב-${day}${hhmm}`;
    if (box.dataset.text !== text) {
      box.dataset.text = text;
      box.firstChild.textContent = text;
    }
    box.classList.toggle('failed', failed);
    box.lastChild.setAttribute('aria-busy', String(busy));
  }

  /* ----------------------------- render ----------------------------- */
  function ensureForView(s) {
    if (!s) return;
    if (['today', 'home', 'register', 'pinned', 'timetable', 'catalog'].includes(state.view)) SS.ensureSemester(s);
    if (state.view === 'catalog') {
      SS.ensureCourses(s);
      SS.loadKinds(s);
    }
    if (state.view === 'degree') {
      const cur = SS.currentSem();
      if (cur) SS.loadKinds(cur);
    }
  }

  function render() {
    if (!state.loggedIn || !SS.screens) return;
    const main = $('main');
    if (!main) return;
    ensureForView(SS.sem());
    const out = SS.screens.renderView();
    const head = out.head || {};

    const h2 = $('title');
    if (h2) h2.textContent = head.title || '';
    state.viewTitle = head.title || '';

    const semSel = $('sem');
    if (semSel) {
      semSel.hidden = !(head.semester && state.sems);
      if (state.sems) {
        const names = [...state.sems.list].reverse().map((s) => [s.id, s.name + (s.id === state.sems.current ? ' (נוכחי)' : '')]);
        const sig = JSON.stringify(names);
        if (semSel.dataset.list !== sig) {
          semSel.dataset.list = sig;
          semSel.replaceChildren(...names.map(([value, text]) => h('option', { value }, text)));
        }
        if (semSel.value !== state.semId) semSel.value = state.semId;
      }
    }

    const extra = $('extra');
    if (extra) extra.replaceChildren(...(head.extra || []).filter(Boolean));

    const find = $('find');
    if (find) find.hidden = !head.find;

    main.replaceChildren(...out.nodes);
    document.title = head.title && head.title !== 'בית' ? `${head.title} · SuperSap` : 'SuperSap';

    paintNav();
    renderMeters();
    renderFresh();
  }

  /* ----------------------------- navigate --------------------------- */
  function navigate(view, semId) {
    if (!known.has(view)) view = 'today';
    let switched = false;
    // Registration opens where registration is open. From the timetable it stays with the semester planned there.
    if (view === 'register' && state.view !== 'timetable' && state.sems) {
      const open = SS.openSemester();
      if (open && open !== state.semId) { state.semId = open; switched = true; }
    }
    if (semId && state.sems && state.sems.list.some((s) => s.id === semId) && semId !== state.semId) {
      state.semId = semId;
      switched = true;
    }
    const changed = state.view !== view || switched;
    if (view !== 'degree') lastNotDegree = view;
    state.view = view;
    if (view !== 'timetable') state.picking = '';
    if (changed) {
      state.notice = '';
      const panel = $('panel');
      if (panel) panel.scrollTop = 0;
    }
    render();
    if (view === 'catalog') {
      const input = $('search');
      if (input && !(window.matchMedia && window.matchMedia('(hover: none)').matches)) {
        try { input.focus({ preventScroll: true }); } catch { /* old browser */ }
      }
    }
    if (switched) SS.syncAll({ force: true });
  }

  /* ----------------------------- login flow ------------------------- */
  let loginId = '';
  let loginMode = 'browser';
  let loginUi = 'idle';
  let mfaNumber = '';
  let pollTimer = 0;
  let pollToken = 0;
  let netFails = 0;

  const NO_SERVER_MESSAGE = 'אין חיבור לשרת SuperSap. בדקו שהוא פועל ונסו שוב.';

  function setLoginStatus(text, kind) {
    const el = $('login-status');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('error', kind === 'error');
  }
  function setMfaNumber(value) {
    mfaNumber = value ? String(value) : '';
    const el = $('login-mfa-number');
    if (el) el.textContent = mfaNumber || '--';
  }
  function clearCredentials() {
    const pass = $('login-password');
    if (pass) pass.value = '';
    setMfaNumber('');
  }
  function applyLoginUi() {
    const idle = loginUi === 'idle';
    const pending = loginUi === 'pending';
    const mfa = loginUi === 'mfa';
    const agent = loginUi === 'agent';
    const form = $('login-form'); const agentStart = $('login-agent-start');
    const cancel = $('login-cancel'); const steps = $('login-steps');
    const agentBox = $('login-agent'); const mfaBox = $('login-mfa');
    if (form) form.hidden = !(idle && loginMode === 'browser');
    if (agentStart) agentStart.hidden = !(idle && loginMode === 'agent');
    if (cancel) cancel.hidden = idle;
    if (steps) steps.hidden = !(pending && loginMode !== 'agent');
    if (mfaBox) mfaBox.hidden = !mfa;
    if (agentBox) agentBox.hidden = !(agent && loginMode === 'agent');
  }
  function setLoginUi(name) {
    loginUi = name;
    if (name === 'idle') clearCredentials();
    else if (name !== 'mfa') setMfaNumber('');
    applyLoginUi();
  }
  function setAgentCommand(data) {
    const cmd = $('agent-cmd');
    if (!cmd) return;
    cmd.textContent = data && data.mode === 'agent'
      ? `npm run connect -- ${location.origin} ${data.code || ''}`.trim()
      : '';
  }
  async function loadAuthConfig() {
    try {
      const r = await fetch('/api/auth/config', {
        credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' },
      });
      if (!r.ok) return;
      const data = await r.json().catch(() => ({}));
      const next = data && data.loginMode === 'agent' ? 'agent' : 'browser';
      if (next !== loginMode) {
        loginMode = next;
        if (loginUi === 'idle') applyLoginUi();
      }
    } catch { /* keep the default browser mode */ }
  }
  function stopPolling() {
    clearTimeout(pollTimer);
    pollTimer = 0;
    pollToken++;
  }

  async function startLogin(options = {}) {
    stopPolling();
    const my = ++pollToken;
    loginId = '';
    netFails = 0;
    const agentOnly = options.agent === true || loginMode === 'agent';
    let email = '';
    let password = '';
    if (!agentOnly) {
      const emailEl = $('login-email'); const passEl = $('login-password');
      email = emailEl ? emailEl.value.trim() : '';
      password = passEl ? passEl.value : '';
      if (passEl) passEl.value = '';
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
        password = '';
        setLoginStatus('יש להזין כתובת מייל טכניונית וסיסמה תקינים.', 'error');
        return;
      }
    }
    setLoginUi('pending');
    setLoginStatus(agentOnly ? 'מכין קוד התחברות...' : 'מתחבר לחשבון הטכניוני...');
    let data;
    let body = '';
    try {
      body = agentOnly ? '{}' : JSON.stringify({ email, password });
      email = '';
      password = '';
      const r = await fetch('/api/auth/login/start', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body,
      });
      data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || `השרת החזיר שגיאה (${r.status})`);
    } catch (e) {
      email = ''; password = ''; body = '';
      if (my !== pollToken) return;
      setLoginUi('idle');
      setLoginStatus((e && e.message && !/fetch/i.test(e.message)) ? e.message : NO_SERVER_MESSAGE, 'error');
      return;
    }
    body = '';
    if (my !== pollToken) return;
    loginId = data.loginId || '';
    if (!loginId) {
      setLoginUi('idle');
      setLoginStatus('תשובה לא צפויה מהשרת. נסו שוב.', 'error');
      return;
    }
    if (data.mode === 'agent') {
      // Optional fallback: the local connector signs in on the student's computer.
      loginMode = 'agent';
      setAgentCommand(data);
      loginUi = 'agent';
      applyLoginUi();
      setLoginStatus('כדי להתחבר, הריצו את הפקודה שמופיעה כאן במחשב שלכם.');
    } else {
      loginMode = 'browser';
      setLoginUi('pending');
      setLoginStatus('מתחבר לחשבון הטכניוני... אם יידרש אימות דו־שלבי, המספר יופיע כאן.');
    }
    pollLogin(my);
  }

  async function pollLogin(my) {
    if (my !== pollToken) return;
    try {
      const r = await fetch(`/api/auth/login/status?loginId=${encodeURIComponent(loginId)}`, {
        credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' },
      });
      const data = await r.json().catch(() => ({}));
      if (my !== pollToken) return;
      if (!r.ok) throw new Error(data.error || 'שגיאה');
      netFails = 0;
      if (data.state === 'ready') {
        loginId = '';
        setLoginUi('idle');
        setLoginStatus('');
        enterApp(data.user);
        return;
      }
      if (data.state === 'pending') {
        pollTimer = setTimeout(() => pollLogin(my), 1000);
        return;
      }
      if (data.state === 'mfa') {
        const code = String(data.mfaNumber || '').trim();
        if (code) {
          setMfaNumber(code);
          if (loginUi !== 'mfa') {
            loginUi = 'mfa';
            applyLoginUi();
          }
          setLoginStatus('אשרו את ההתחברות בטלפון ובחרו את המספר שמופיע כאן.');
        } else {
          setLoginStatus('ממתין לאימות דו־שלבי בטלפון...');
        }
        pollTimer = setTimeout(() => pollLogin(my), 900);
        return;
      }
      loginId = '';
      setLoginUi('idle');
      if (data.state === 'cancelled') setLoginStatus('ההתחברות בוטלה.');
      else if (data.state === 'error') setLoginStatus(data.error || 'ההתחברות נכשלה. אפשר לנסות שוב.', 'error');
      else setLoginStatus('ההתחברות כבר לא זמינה. אפשר לנסות שוב.', 'error');
    } catch (e) {
      if (my !== pollToken) return;
      netFails++;
      if (netFails >= 4) {
        setLoginUi('idle');
        setLoginStatus(NO_SERVER_MESSAGE, 'error');
        return;
      }
      pollTimer = setTimeout(() => pollLogin(my), 1500);
    }
  }

  async function cancelLogin() {
    const id = loginId;
    stopPolling();
    loginId = '';
    netFails = 0;
    setLoginUi('idle');
    setLoginStatus('ההתחברות בוטלה.');
    if (!id) return;
    try {
      await fetch('/api/auth/login/cancel', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ loginId: id }),
      });
    } catch { /* the server will time the pending login out anyway */ }
  }

  function enterApp(user) {
    stopPolling();
    SS.resetData();
    state.loggedIn = true;
    state.user = user || null;
    state.view = 'today';
    lastNotDegree = 'today';
    const lv = $('login-view'); const wrap = $('wrap'); const lo = $('logoff');
    if (lv) lv.hidden = true;
    if (wrap) wrap.hidden = false;
    if (lo) lo.hidden = false;
    const search = $('search'); if (search) search.value = '';
    setLoginUi('idle');
    setLoginStatus('');
    render();
    SS.loadSemesters();
  }

  function leaveApp(message, isError) {
    stopPolling();
    loginId = '';
    state.loggedIn = false;
    state.user = null;
    try { SS.closeDialog(); } catch { /* no dialog */ }
    const dialog = $('dialog');
    if (dialog && dialog.open) dialog.close();
    SS.resetData();
    const wrap = $('wrap'); const lv = $('login-view'); const lo = $('logoff');
    if (wrap) wrap.hidden = true;
    if (lv) lv.hidden = false;
    if (lo) lo.hidden = true;
    const main = $('main'); if (main) main.replaceChildren();
    const search = $('search'); if (search) search.value = '';
    setLoginUi('idle');
    setLoginStatus(message || '', isError ? 'error' : '');
  }

  let losing = false;
  function onAuthLost(err) {
    if (!state.loggedIn || losing) return;
    losing = true;
    setTimeout(() => {
      losing = false;
      if (!state.loggedIn) return;
      leaveApp((err && err.message) || 'פג תוקף החיבור ל-SAP. יש להתחבר שוב.', true);
    }, 0);
  }

  async function logout() {
    stopPolling();
    try {
      const r = await fetch('/api/auth/logout', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: '{}',
      });
      await r.text().catch(() => {});
    } catch { /* clear the view anyway */ }
    leaveApp('התנתקת מהחשבון. הסשן נמחק מהשרת.');
  }

  async function restore() {
    let networkError = false;
    try {
      const r = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } });
      const data = await r.json().catch(() => ({}));
      if (r.ok) {
        enterApp(data.user);
        return;
      }
    } catch { networkError = true; }
    const lv = $('login-view'); const wrap = $('wrap');
    if (lv) lv.hidden = false;
    if (wrap) wrap.hidden = true;
    if (networkError) setLoginStatus('אין חיבור לשרת SuperSap. בדקו שהוא פועל ואז נסו שוב.', 'error');
  }

  /* ----------------------------- bindings --------------------------- */
  let typing = 0;
  function found() {
    const input = $('search');
    if (!input) return;
    const q = input.value;
    if (q === state.query && state.view === 'catalog') return;
    state.query = q;
    if (state.view !== 'catalog') {
      if (!q.trim()) return;
      navigate('catalog');
    } else {
      render();
    }
  }

  function bind() {
    const on = (id, fn, ev = 'click') => { const el = $(id); if (el) el.addEventListener(ev, fn); };
    const loginForm = $('login-form');
    if (loginForm) loginForm.addEventListener('submit', (e) => { e.preventDefault(); startLogin(); });
    on('login-agent-btn', () => startLogin({ agent: true }));
    on('login-cancel', cancelLogin);
    on('agent-copy', async () => {
      const cmd = $('agent-cmd'); const btn = $('agent-copy');
      if (!cmd || !btn) return;
      const text = cmd.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'הפקודה הועתקה';
      } catch {
        try {
          const range = document.createRange();
          range.selectNodeContents(cmd);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          btn.textContent = 'סמנו והעתיקו (Ctrl+C)';
        } catch { btn.textContent = 'אפשר לסמן ולהעתיק את הפקודה'; }
      }
      setTimeout(() => { btn.textContent = 'העתקת הפקודה'; }, 2500);
    });
    on('theme', nextTheme);
    on('login-theme', nextTheme);
    on('brand', () => navigate('today'));
    on('logoff', logout);
    on('meters', () => {
      if (state.view === 'degree') navigate(lastNotDegree || 'home');
      else navigate('degree');
    });
    on('renew', () => { SS.renew(); });
    on('sem', () => {
      const sel = $('sem');
      const s = state.sems && state.sems.list.find((x) => x.id === sel.value);
      if (!s) return;
      state.semId = s.id;
      state.picking = '';
      state.notice = '';
      const panel = $('panel'); if (panel) panel.scrollTop = 0;
      render();
      SS.syncAll({ force: true });
    }, 'change');
    on('search', () => {
      clearTimeout(typing);
      typing = setTimeout(found, 200);
    }, 'input');
    on('search', () => { clearTimeout(typing); found(); }, 'search');
    // Escape in a field leaves the field first, so what was typed is not lost by accident.
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !state.loggedIn) return;
      const dialog = $('dialog');
      if (dialog && dialog.open) return;
      const active = document.activeElement;
      if (!active || !active.matches || !active.matches('input:not([type=checkbox]),select,textarea')) return;
      if (active === $('search') && active.value) { active.value = ''; state.query = ''; render(); }
      else active.blur();
    });
    if (system.addEventListener) system.addEventListener('change', paintTheme);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tickRefresh(true); });
  }

  // Refresh data that has gone stale while the site sits open in a tab.
  const STALE_MS = 5 * 60 * 1000;
  function tickRefresh(visibleAgain = false) {
    if (!state.loggedIn || state.syncing || state.renewing) return;
    if (document.visibilityState === 'hidden') return;
    const dialog = $('dialog'); if (dialog && dialog.open) return;
    if (!visibleAgain && Date.now() - (state.refreshedAt || 0) < STALE_MS) return;
    if (visibleAgain && Date.now() - (state.refreshedAt || 0) < STALE_MS) return;
    if (state.view === 'catalog' || state.view === 'requests') SS.renew();
    else SS.syncAll();
  }

  function init() {
    paintTheme();
    buildNav();
    bind();
    SS.render = render;
    SS.renderMeters = renderMeters;
    SS.renderFresh = renderFresh;
    SS.navigate = navigate;
    SS.onAuthLost = onAuthLost;
    setLoginUi('idle');
    loadAuthConfig();
    setInterval(tickRefresh, 30000);
    restore();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
