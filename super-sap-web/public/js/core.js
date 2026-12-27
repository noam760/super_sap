/* SuperSap Web – shared helpers, state, data loading and degree calculations.
   Loaded first; screens.js and app.js build on window.SS. */
(() => {
  'use strict';

  const SS = (window.SS = {});
  const SVG = 'http://www.w3.org/2000/svg';
  const EASE = 'cubic-bezier(.32,.72,0,1)';
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
  const SECTIONS = ['חובה', 'בחירה פקולטית', 'מל"ג', 'ספורט', 'בחירה חופשית'];
  const UNSORTED = 'לא מסווג ב-SAP';
  const DEPENDS = 'תלוי בגרסת התוכנית';
  const FREE = 'בחירה חופשית';
  const HUES = [212, 28, 150, 330, 268, 185, 48, 0];
  const LS_PREFS = 'supersap:web:prefs:v1';

  /* ----------------------------- prefs ------------------------------ */
  const DEFAULT_PREFS = { theme: 'auto', catalogue: '', needs: {}, sorted: {}, averages: {} };
  let prefs = { ...DEFAULT_PREFS };
  try {
    const raw = JSON.parse(localStorage.getItem(LS_PREFS) || 'null');
    if (raw && typeof raw === 'object') prefs = { ...DEFAULT_PREFS, ...raw, needs: raw.needs || {}, averages: raw.averages || {}, sorted: raw.sorted || {} };
  } catch { /* private mode or bad JSON */ }
  function savePrefs() {
    try {
      const keys = Object.keys(prefs.averages || {});
      if (keys.length > 400) for (const k of keys.slice(0, keys.length - 400)) delete prefs.averages[k];
      localStorage.setItem(LS_PREFS, JSON.stringify(prefs));
    } catch { /* ignore */ }
  }

  /* ----------------------------- state ------------------------------ */
  const state = {
    loggedIn: false,
    user: null,
    view: 'today',
    viewTitle: '',
    semId: '',
    sems: null,
    semError: false,
    semLoading: new Set(),
    semLoaded: new Set(),
    semErrorById: {},
    semJobs: {},
    plans: {},
    pins: {},
    pinnedLoaded: new Set(),
    pinnedError: {},
    pinJobs: {},
    kinds: {}, // semId -> plan map, null when loading it failed
    kindsLoading: new Set(),
    kindJobs: {},
    credits: null,
    creditsError: false,
    creditJob: null,
    required: null,
    requiredLoading: false,
    requiredError: false,
    _reqSeq: 0,
    windows: null,
    windowsError: false,
    rooms: {},
    tests: null,
    testsError: false,
    testsLoading: false,
    testsJob: null,
    name: '',
    requests: null,
    requestsError: false,
    requestsLoading: false,
    requestsJob: null,
    reqDetails: new Map(),
    courses: {}, // semId -> { loading, items, error }
    ttData: {}, // `${semId}:${courseId}` -> { loading, groups, places, error }
    searching: false,
    query: '',
    catalog: { faculty: '', only: '', order: '', shown: 40, avgProgress: null, avgRun: 0 },
    picking: '',
    notice: '',
    openCards: new Set(),
    syncing: false,
    again: false,
    renewing: false,
    refreshedAt: 0,
    refreshFailed: false,
    animate: false,
    requestsOpen: new Set(),
  };

  /* ----------------------------- DOM utils -------------------------- */
  function appendKids(el, kids) {
    for (const kid of kids) {
      if (kid === null || kid === undefined || kid === false || kid === '') continue;
      if (Array.isArray(kid)) appendKids(el, kid);
      else if (kid instanceof Node) el.appendChild(kid);
      else el.appendChild(document.createTextNode(String(kid)));
    }
  }

  function handleError(err) {
    if (err && err.sessionExpired) return;
    console.error('SuperSap', err);
    if (SS.showAlert) SS.showAlert('הפעולה נכשלה: ' + ((err && err.message) || 'שגיאה לא צפויה'));
  }

  const guarded = (fn) => function (event) {
    try {
      const out = fn.call(this, event);
      if (out && typeof out.catch === 'function') out.catch(handleError);
      return out;
    } catch (err) { handleError(err); }
  };

  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), guarded(v));
      else if (k === 'class' || k === 'className') el.className = v;
      else if (k === 'style') {
        if (typeof v === 'string') el.style.cssText = v;
        else Object.assign(el.style, v);
      }
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (['value', 'checked', 'disabled', 'hidden', 'open', 'selected', 'readOnly', 'multiple', 'required'].includes(k)) el[k] = v;
      else if (k === 'text') el.textContent = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
    appendKids(el, kids);
    return el;
  }

  function icon(d, box = '0 0 24 24') {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', box);
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }

  const ltr = (text) => h('bdi', { dir: 'ltr' }, text);
  const num = (n) => String(Math.round(Number(n || 0) * 10) / 10);
  const pad = (n) => String(n).padStart(2, '0');
  const D = (x) => (x instanceof Date ? x : new Date(x));
  const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const clock = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const longDate = (d) => D(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });
  const shortDate = (d) => D(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });

  function whenText(d) {
    d = D(d);
    return `${d.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })} בשעה ${d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`;
  }

  function rawUrl(url) {
    if (!url) return '#';
    if (/^https?:\/\//i.test(url)) return url;
    return '/api/sap/raw' + (url.startsWith('/') ? url : '/' + url);
  }

  /* ----------------------------- toasts / dialog -------------------- */
  let toastTimer = 0;
  let alertTimer = 0;
  function showToast(text) {
    const box = document.getElementById('undo');
    if (!box) return;
    clearTimeout(toastTimer);
    box.replaceChildren(h('span', {}, text));
    box.hidden = false;
    toastTimer = setTimeout(() => { box.hidden = true; }, 6500);
  }
  function showAlert(text) {
    const box = document.getElementById('alert');
    if (!box) return;
    clearTimeout(alertTimer);
    box.replaceChildren(h('span', {}, text), h('button', { class: 'pill', type: 'button', onclick: () => { box.hidden = true; } }, 'סגירה'));
    box.hidden = false;
    alertTimer = setTimeout(() => { box.hidden = true; }, 12000);
  }

  function closeDialog() {
    const dialog = document.getElementById('dialog');
    if (dialog && dialog.open) dialog.close();
  }

  function showInfo(title, rows) {
    const dialog = document.getElementById('dialog');
    dialog.className = 'sheet';
    dialog.setAttribute('aria-label', title);
    dialog.oncancel = null;
    const dl = h('dl', {}, ...rows.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
    dialog.replaceChildren(
      h('h2', {}, title),
      dl,
      h('div', { class: 'buttons' }, h('button', { class: 'pill primary', type: 'button', onclick: closeDialog }, 'סגירה'))
    );
    dialog.showModal();
  }

  // A confirmation window that first checks SAP (prepare), shows its warnings,
  // and only then lets the student send the action (run). Nothing is retried.
  function actionSheet({ title, intro = [], confirmLabel = 'אישור', danger = false, prepare, run, done, after }) {
    const dialog = document.getElementById('dialog');
    dialog.className = 'sheet';
    dialog.setAttribute('aria-label', title);
    let busy = false;
    let cancelled = false;
    dialog.oncancel = (e) => { if (busy) e.preventDefault(); else cancelled = true; };

    const notesBox = h('div');
    const status = h('div', { role: 'status', 'aria-live': 'polite' });
    const goBtn = h('button', { class: 'pill ' + (danger ? 'danger' : 'primary'), type: 'button', hidden: true }, confirmLabel);
    const cancelBtn = h('button', { class: 'pill', type: 'button' }, 'ביטול');
    cancelBtn.addEventListener('click', () => { cancelled = true; dialog.close(); });

    dialog.replaceChildren(
      h('h2', {}, title),
      ...intro,
      notesBox,
      status,
      h('div', { class: 'buttons' }, goBtn, cancelBtn)
    );
    dialog.showModal();

    let prepared = false;
    function enable() {
      if (cancelled || !dialog.open) return;
      prepared = true;
      goBtn.hidden = false;
      status.replaceChildren();
      goBtn.focus();
    }
    if (prepare) {
      status.replaceChildren(h('p', { class: 'soft' }, h('span', { class: 'spinner' }), 'בודק מול SAP...'));
      Promise.resolve().then(prepare).then((warnings) => {
        if (cancelled || !dialog.open) return;
        notesBox.replaceChildren(...(warnings || []).filter(Boolean).map((w) => h('p', { class: 'notice' }, w)));
        enable();
      }).catch((err) => {
        if (cancelled || !dialog.open) return;
        status.replaceChildren(h('p', { class: 'problem' }, (err && err.message) || 'הבדיקה נכשלה'));
        cancelBtn.textContent = 'סגירה';
      });
    } else enable();

    goBtn.addEventListener('click', async () => {
      if (busy || !prepared) return;
      busy = true;
      goBtn.disabled = true;
      cancelBtn.disabled = true;
      goBtn.textContent = 'שולח...';
      status.replaceChildren(h('p', { class: 'soft' }, h('span', { class: 'spinner' }), 'שולח ל-SAP...'));
      try {
        const message = await run();
        busy = false;
        dialog.oncancel = null;
        dialog.close();
        showToast(message || done || 'הפעולה נשלחה.');
        if (after) { try { Promise.resolve(after()).catch(handleError); } catch (err) { handleError(err); } }
      } catch (err) {
        busy = false;
        goBtn.disabled = false;
        cancelBtn.disabled = false;
        goBtn.textContent = confirmLabel;
        cancelBtn.textContent = 'סגירה';
        status.replaceChildren(h('p', { class: 'problem' }, (err && err.message) || 'הפעולה נכשלה'));
        if (err && err.sessionExpired) { dialog.close(); }
      }
    });
  }

  /* ----------------------------- RPC -------------------------------- */
  async function rpc(fn, args = []) {
    let res;
    try {
      res = await fetch('/api/sap/rpc', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ fn, args }),
      });
    } catch {
      throw new Error('אין חיבור לשרת SuperSap. בדקו שהוא פועל ונסו שוב.');
    }
    let data = {};
    try { data = await res.json(); } catch { /* non-JSON */ }
    if (!res.ok) {
      const err = new Error(data.error || `הפעולה נכשלה (${res.status})`);
      err.status = res.status;
      err.sap = !!data.sap;
      err.sessionExpired = res.status === 401;
      if (res.status === 401 && typeof SS.onAuthLost === 'function') SS.onAuthLost(err);
      throw err;
    }
    return data.result;
  }
  SS.rpc = rpc;

  /* ----------------------------- semesters / helpers ---------------- */
  const sem = () => (state.sems ? state.sems.list.find((s) => s.id === state.semId) : null);
  const currentSem = () => (state.sems ? state.sems.list.find((s) => s.id === state.sems.current) : null);
  const plan = (id = state.semId) => state.plans[id] || [];
  const isPast = (s = sem()) => !!s && D(s.end).getTime() + 864e5 < Date.now();
  const semArg = (s = sem()) => (s ? {
    id: s.id, name: s.name, year: String(s.year), session: String(s.session),
    begin: D(s.begin).toISOString(), end: D(s.end).toISOString(),
  } : null);
  const hue = (id, at = state.semId) => `--hue:${HUES[Math.max(0, plan(at).findIndex((c) => c.id === id)) % 8]}`;
  const waitingCourses = (at = state.semId) => plan(at).filter((c) => !c.fromSap).length;

  function openSemester() {
    const now = Date.now();
    const open = (state.windows || []).filter((w) => D(w.from).getTime() <= now && D(w.to).getTime() > now && state.sems.list.some((s) => s.id === w.sem)).sort((a, b) => D(a.from) - D(b.from));
    return (open.find((w) => w.sem === state.semId) || open[0])?.sem || '';
  }

  function meetings(c) {
    return (c.events || []).flatMap((e) => (e.times || []).map((t) => ({
      ...t, type: e.type || '', room: e.room || '', staff: Array.isArray(e.staff) ? e.staff : [], course: c,
    })));
  }
  function place(code) {
    if (!code) return '';
    const p = state.rooms[code];
    if (p) return `${p.building}, חדר ${p.room}`;
    return code;
  }
  function clashes(id, events) {
    const mine = (events || []).flatMap((e) => e.times || []);
    const out = new Set();
    for (const other of plan()) {
      if (other.id === id) continue;
      for (const m of meetings(other)) {
        for (const t of mine) {
          if (m.day === t.day && m.from < t.to && t.from < m.to) out.add(other.name);
        }
      }
    }
    return [...out];
  }
  function hourNotes(c, others = []) {
    const mine = meetings(c);
    const notes = [];
    for (const other of others) {
      for (const om of meetings(other)) {
        for (const m of mine) {
          if (om.day === m.day && om.from < m.to && m.from < om.to) {
            notes.push(`השעות של ${c.name} חופפות ל${other.name} (יום ${DAYS[m.day]}, ${m.from}-${m.to}).`);
            break;
          }
        }
      }
    }
    return [...new Set(notes)];
  }
  async function examNotes(s, c, others = []) {
    try {
      const mine = await rpc('examTimes', [semArg(s), c.id]);
      if (!mine || !mine.length) return [];
      const notes = [];
      for (const other of others) {
        const theirs = await rpc('examTimes', [semArg(s), other.id]).catch(() => []);
        for (const a of mine) {
          for (const b of theirs || []) {
            if (a.name !== b.name || a.day !== b.day) continue;
            const overlap = !a.time || !b.time || (a.time.from < b.time.to && b.time.from < a.time.to);
            if (overlap) { notes.push(`המבחן של ${c.name} (${a.name}) חופף ל${other.name} בתאריך ${a.day}.`); }
          }
        }
      }
      return [...new Set(notes)];
    } catch { return []; }
  }

  /* ----------------------------- course kinds (study plan) -------- */
  function kindNames(entry) {
    if (!entry || typeof entry !== 'object') return [];
    return [...new Set(Object.values(entry).map((sections) => {
      const heads = (Array.isArray(sections) ? sections : []).map((s) => String(s).split(' / ').filter((x) => !/^(מבנה|בחירה כלל טכניונית)$/.test(x))[0] || s);
      const known = [['חובה', /^(מקצועות|קורסי) חובה/], ['אנגלית', /אנגלית/], ['ספורט', /ספורט/], ['מל"ג', /מל["״]ג/], ['בחירה פקולטית', /בחירה ב|התמחות/]];
      return known.find(([, re]) => heads.some((x) => re.test(x)))?.[0] || heads[0] || '';
    }))];
  }
  function kindNamesFor(courseId, semId = state.semId) {
    const map = state.kinds[semId];
    return map && typeof map === 'object' ? kindNames(map[courseId]) : [];
  }
  function kindOf(courseId, semId = state.semId) {
    const names = kindNamesFor(courseId, semId);
    return names.length > 1 ? DEPENDS : (names[0] || '');
  }
  function kindOfCourse(c) {
    if (c && state.kinds[state.semId]) {
      const names = kindNamesFor(c.id, state.semId);
      if (names.length) return names;
    }
    return c && c.kind ? [c.kind] : [];
  }

  // SAP's classification is the default. A manual choice (prefs.sorted) wins:
  // either one section name, or { kind, to, n } to move n credits to another section.
  function sortedAs(c) {
    const own = c && prefs.sorted[c.id];
    if (!own) return null;
    const { kind, to, n = 0 } = typeof own === 'string' ? { kind: own } : own;
    const moved = Math.min(Number(n) || 0, Number(c.points) || 0);
    return [[kind, (Number(c.points) || 0) - moved], [to, moved]].filter(([name, sum], i) => name && (sum || !i));
  }

  function progress() {
    if (!state.credits) return null;
    const earned = state.credits;
    const currentId = state.sems?.current;
    const kindsKnown = !!(currentId && state.kinds[currentId] && typeof state.kinds[currentId] === 'object');
    const kindsFailed = !!(currentId && state.kinds[currentId] === null);
    const catalogue = state.required || null;
    const rows = new Map(SECTIONS.map((name) => [name, { name, done: 0, now: 0 }]));
    const unsure = [];
    if (kindsKnown) {
      for (const field of ['done', 'now']) {
        for (const c of earned[field] || []) {
          let parts = sortedAs(c);
          if (!parts) {
            const names = kindNamesFor(c.id, currentId);
            let name = names.length > 1 ? DEPENDS : (names[0] || c.kind || UNSORTED);
            if (name === UNSORTED || name === DEPENDS) {
              if (!unsure.some((x) => x.id === c.id)) unsure.push({ ...c, field, id: c.id });
              continue;
            }
            parts = [[name, Number(c.points) || 0]];
          }
          for (let [name, sum] of parts) {
            if (!name || name === UNSORTED || name === DEPENDS) {
              if (!unsure.some((x) => x.id === c.id)) unsure.push({ ...c, field, id: c.id });
              if (!rows.has(UNSORTED)) rows.set(UNSORTED, { name: UNSORTED, done: 0, now: 0 });
              rows.get(UNSORTED)[field] += Number(sum) || 0;
              continue;
            }
            if (name === 'אנגלית' && catalogue) name = 'חובה';
            if (!rows.has(name)) rows.set(name, { name, done: 0, now: 0 });
            rows.get(name)[field] += Number(sum) || 0;
          }
        }
      }
    }
    const sum = (list) => (list || []).reduce((n, c) => n + (Number(c.points) || 0), 0);
    const need = (key) => {
      if (Object.prototype.hasOwnProperty.call(prefs.needs, key)) return Number(prefs.needs[key]) || 0;
      return Number(catalogue?.needs?.[key] || 0);
    };
    const order = (r) => (r.name === UNSORTED ? 99 : (SECTIONS.indexOf(r.name) + 1 || 50));
    const list = [...rows.values()].map((r) => ({ ...r, need: need(r.name) })).sort((a, b) => order(a) - order(b));
    return {
      sorted: kindsKnown, kindsFailed, catalogue, unsure,
      total: { name: 'לתואר', done: sum(earned.done), now: sum(earned.now), need: need('total') },
      rows: list,
    };
  }

  const share = (n, r) => `${Math.max(0, Math.min(100, r.need ? (n / r.need) * 100 : 0))}%`;

  /* ----------------------------- data loading ----------------------- */
  function resetData() {
    Object.assign(state, {
      sems: null, semError: false, semId: '', viewTitle: '', view: 'today',
      plans: {}, pins: {}, pinnedLoaded: new Set(), pinnedError: {}, semLoaded: new Set(), semErrorById: {},
      kinds: {}, kindsLoading: new Set(), kindJobs: {}, semJobs: {}, semLoading: new Set(), pinJobs: {},
      credits: null, creditsError: false, creditJob: null, required: null, requiredLoading: false, requiredError: false,
      windows: null, windowsError: false, rooms: {}, tests: null, testsError: false, testsLoading: false, testsJob: null,
      name: '', requests: null, requestsError: false, requestsLoading: false, requestsJob: null, reqDetails: new Map(),
      courses: {}, ttData: {}, picking: '', notice: '', openCards: new Set(), requestsOpen: new Set(),
      syncing: false, again: false, renewing: false, refreshedAt: 0, refreshFailed: false, searching: false, query: '',
      catalog: { faculty: '', only: '', order: '', shown: 40, avgProgress: null, avgRun: 0 },
    });
  }

  async function loadSemesters() {
    if (!state.loggedIn) return false;
    state.semError = false;
    if (SS.render) SS.render();
    try {
      const data = await rpc('semesters');
      state.sems = {
        current: data.current,
        list: (data.list || []).map((s) => ({ ...s, begin: D(s.begin), end: D(s.end) })),
      };
      if (!state.semId || !state.sems.list.some((s) => s.id === state.semId)) state.semId = state.sems.current;
      state.semError = false;
      if (SS.render) SS.render();
      syncAll({ force: true });
      return true;
    } catch (err) {
      if (err && err.sessionExpired) return false;
      state.semError = true;
      if (SS.render) SS.render();
      return false;
    }
  }

  async function loadCredits(force = false) {
    if (state.credits && !force) return true;
    if (state.creditJob) return state.creditJob;
    state.creditJob = (async () => {
      try {
        const credits = await rpc('credits');
        state.credits = credits;
        state.creditsError = false;
        loadRequired();
        return true;
      } catch (err) {
        if (!err.sessionExpired) state.creditsError = true;
        return false;
      } finally {
        state.creditJob = null;
        if (state.loggedIn && state.view === 'degree' && SS.render) SS.render();
      }
    })();
    return state.creditJob;
  }

  async function loadRequired() {
    const credits = state.credits;
    if (!credits) return;
    const seq = ++state._reqSeq;
    state.requiredLoading = true;
    state.requiredError = false;
    try {
      const result = await rpc('required', [credits.programme || {}, prefs.catalogue || '']);
      if (seq !== state._reqSeq) return;
      state.required = result || null;
      if (result && result.year && prefs.catalogue !== result.year) {
        prefs.catalogue = result.year;
        savePrefs();
      }
    } catch (err) {
      if (seq === state._reqSeq && !err.sessionExpired) state.requiredError = true;
    } finally {
      if (seq === state._reqSeq) {
        state.requiredLoading = false;
        if (state.loggedIn && (state.view === 'degree' || state.view === 'home') && SS.render) SS.render();
      }
    }
  }

  async function loadWindows() {
    try {
      const rows = await rpc('windows');
      state.windows = Array.isArray(rows) ? rows : [];
      state.windowsError = false;
      return true;
    } catch (err) {
      if (!err.sessionExpired) state.windowsError = true;
      return false;
    }
  }

  async function loadRooms(s) {
    if (!s) return true;
    try {
      const rooms = await rpc('rooms', [semArg(s)]);
      state.rooms = rooms && typeof rooms === 'object' ? rooms : {};
    } catch { /* optional */ }
    return true;
  }

  async function loadName() {
    try {
      const name = await rpc('studentName');
      if (name) state.name = name;
    } catch { /* the login name is good enough */ }
    return true;
  }

  async function loadKinds(s, force = false) {
    if (!s) return null;
    const id = s.id;
    if (!force && Object.prototype.hasOwnProperty.call(state.kinds, id)) return state.kinds[id];
    if (state.kindJobs[id]) return state.kindJobs[id];
    state.kindsLoading.add(id);
    const job = (async () => {
      try {
        const map = await rpc('plan', [semArg(s)]);
        state.kinds[id] = map && typeof map === 'object' ? map : {};
      } catch (err) {
        if (!err.sessionExpired) state.kinds[id] = null;
      } finally {
        state.kindsLoading.delete(id);
        state.kindJobs[id] = null;
      }
      if (state.loggedIn && SS.render && ['home', 'register', 'catalog', 'timetable', 'degree', 'today'].includes(state.view)) SS.render();
      return state.kinds[id];
    })();
    state.kindJobs[id] = job;
    return job;
  }

  function applySemesterData(s, rows, groupsList) {
    const id = s.id;
    const old = state.plans[id] || [];
    const active = (rows || []).filter((c) => c.active);
    const activeIds = new Set(active.map((c) => c.id));
    const sapCourses = active.map((c, i) => {
      const oldCourse = old.find((x) => x.id === c.id);
      const groups = Array.isArray(groupsList[i]) ? groupsList[i] : [];
      const found = groups.find((g) => g.key === c.key) || null;
      const sapGroup = found?.group || (oldCourse?.fromSap ? oldCourse.sapGroup : '') || '';
      const switching = !!(oldCourse?.fromSap && oldCourse.sapGroup && oldCourse.group && oldCourse.group !== oldCourse.sapGroup);
      const extra = {
        name: c.name, points: c.points, fromSap: true, status: c.status || '', request: c.request || '', groupRequest: c.groupRequest || '',
        sapGroup, sapKey: found?.key || oldCourse?.sapKey || c.key || '',
        sapEvents: found?.events || (oldCourse?.fromSap && oldCourse.sapGroup === sapGroup ? oldCourse.sapEvents : []) || [],
      };
      if (found && (!switching || oldCourse.group === found.group)) Object.assign(extra, { group: found.group, key: found.key, events: found.events });
      else if (switching) Object.assign(extra, { group: oldCourse.group, key: oldCourse.key, events: oldCourse.events || [] });
      else if (oldCourse?.fromSap && oldCourse.sapGroup === sapGroup && oldCourse.group === oldCourse.sapGroup) Object.assign(extra, { group: oldCourse.group, key: oldCourse.key, events: oldCourse.events || [] });
      else Object.assign(extra, { group: '', key: '', events: [] });
      return { id: c.id, ...extra };
    });
    const manual = old.filter((c) => !c.fromSap && !activeIds.has(c.id));
    state.plans[id] = [...sapCourses, ...manual].sort((a, b) => String(a.id).localeCompare(String(b.id)));
    state.ttData = {};
  }

  async function loadSemester(s, { force = false } = {}) {
    if (!s) return false;
    const id = s.id;
    if (!force && state.semLoaded.has(id)) return true;
    if (state.semJobs[id]) return state.semJobs[id];
    state.semLoading.add(id);
    state.semErrorById[id] = false;
    const job = (async () => {
      let ok = false;
      try {
        const [rows, pins] = await Promise.all([rpc('registered', [semArg(s)]), rpc('pinned', [semArg(s)])]);
        const mine = (rows || []).filter((c) => c.active);
        const groupsList = await Promise.all(mine.map((c) => rpc('groups', [semArg(s), c.id]).catch((err) => {
          if (err && err.sessionExpired) throw err;
          return null;
        })));
        applySemesterData(s, rows, groupsList);
        state.pins[id] = Array.isArray(pins) ? pins : [];
        state.pinnedLoaded.add(id);
        state.pinnedError[id] = false;
        state.semLoaded.add(id);
        ok = true;
      } catch (err) {
        if (!err.sessionExpired) state.semErrorById[id] = true;
      } finally {
        state.semLoading.delete(id);
        state.semJobs[id] = null;
      }
      if (state.loggedIn && SS.render && (state.semId === id || state.sems?.current === id)) {
        if (state.view !== 'catalog' || state.semId === id) SS.render();
      }
      return ok;
    })();
    state.semJobs[id] = job;
    return job;
  }

  function ensureSemester(s = sem()) {
    if (!s) return;
    if (!state.semLoaded.has(s.id) && !state.semLoading.has(s.id) && !state.semErrorById[s.id]) loadSemester(s);
    if (!Object.prototype.hasOwnProperty.call(state.kinds, s.id) && !state.kindsLoading.has(s.id)) loadKinds(s);
  }

  async function loadPinned(s, { force = false } = {}) {
    if (!s) return [];
    if (!force && state.pinnedLoaded.has(s.id)) return state.pins[s.id] || [];
    if (state.pinJobs[s.id]) return state.pinJobs[s.id];
    const job = (async () => {
      try {
        const pins = await rpc('pinned', [semArg(s)]);
        state.pins[s.id] = Array.isArray(pins) ? pins : [];
        state.pinnedLoaded.add(s.id);
        state.pinnedError[s.id] = false;
      } catch (err) {
        if (!err.sessionExpired) state.pinnedError[s.id] = true;
      } finally {
        state.pinJobs[s.id] = null;
        if (state.loggedIn && state.view === 'pinned' && state.semId === s.id && SS.render) SS.render();
      }
      return state.pins[s.id] || [];
    })();
    state.pinJobs[s.id] = job;
    return job;
  }

  async function loadTests(force = false) {
    if (!state.sems) return true;
    if (state.tests && !force && !state.testsError) return true;
    if (state.testsJob) return state.testsJob;
    state.testsLoading = true;
    state.testsError = false;
    state.testsJob = (async () => {
      try {
        const idx = Math.max(0, state.sems.list.findIndex((s) => s.id === state.sems.current));
        const sems = state.sems.list.slice(idx).map((s) => semArg(s));
        const rows = await rpc('myExams', [sems]);
        state.tests = (Array.isArray(rows) ? rows : []).map((x) => ({
          ...x, day: D(x.day), end: D(x.end),
          signup: x.signup ? { from: D(x.signup.from), to: D(x.signup.to) } : null,
        })).filter((x) => !Number.isNaN(x.day.getTime()));
        state.testsError = false;
        return true;
      } catch (err) {
        if (!err.sessionExpired) state.testsError = true;
        return false;
      } finally {
        state.testsLoading = false;
        state.testsJob = null;
        if (state.loggedIn && (state.view === 'today' || state.view === 'exams') && SS.render) SS.render();
      }
    })();
    return state.testsJob;
  }

  async function loadRequests(force = false) {
    if (state.requests && !force) return true;
    if (state.requestsJob) return state.requestsJob;
    state.requestsLoading = true;
    state.requestsError = false;
    state.requestsJob = (async () => {
      try {
        const rows = await rpc('requests');
        state.requests = (Array.isArray(rows) ? rows : []).map((r) => ({ ...r, at: D(r.at) })).sort((a, b) => b.at - a.at);
        state.requestsError = false;
        if (force) { state.reqDetails = new Map(); state.requestsOpen = new Set(); }
        return true;
      } catch (err) {
        if (!err.sessionExpired) state.requestsError = true;
        return false;
      } finally {
        state.requestsLoading = false;
        state.requestsJob = null;
        if (state.loggedIn && state.view === 'requests' && SS.render) SS.render();
      }
    })();
    return state.requestsJob;
  }

  async function loadCourses(s, force = false) {
    if (!s) return false;
    const id = s.id;
    if (!force) {
      const hit = state.courses[id];
      if (hit && (hit.items || hit.loading)) return true;
      if (hit && hit.error) return false;
    }
    state.courses[id] = { loading: true, items: null, error: false };
    try {
      const rows = await rpc('courses', [semArg(s)]);
      state.courses[id] = { loading: false, items: Array.isArray(rows) ? rows : [], error: false };
      return true;
    } catch (err) {
      if (err && err.sessionExpired) return false;
      state.courses[id] = { loading: false, items: null, error: true };
      return false;
    } finally {
      if (state.loggedIn && state.view === 'catalog' && state.semId === id && SS.render) SS.render();
    }
  }

  function ensureCourses(s = sem()) {
    if (!s) return;
    const hit = state.courses[s.id];
    if (!hit) loadCourses(s);
  }

  function loadTTData(c, force = false) {
    const s = sem();
    if (!s || !c) return null;
    const key = `${s.id}:${c.id}`;
    if (!force && state.ttData[key]) return state.ttData[key];
    state.ttData[key] = { loading: true, groups: [], places: {}, error: false };
    const entry = state.ttData[key];
    Promise.all([
      rpc('groups', [semArg(s), c.id]),
      rpc('places', [semArg(s), c.id]).catch(() => ({})),
    ]).then(([groups, places]) => {
      const target = state.ttData[key];
      if (target !== entry) return;
      state.ttData[key] = { loading: false, groups: Array.isArray(groups) ? groups : [], places: places || {}, error: false };
    }).catch((err) => {
      if (err && err.sessionExpired) return;
      if (state.ttData[key] === entry) state.ttData[key] = { loading: false, groups: [], places: {}, error: true };
    }).finally(() => {
      if (state.loggedIn && state.view === 'timetable' && state.semId === s.id && state.picking === c.id && SS.render) SS.render();
    });
    return entry;
  }

  async function syncAll({ force = true } = {}) {
    if (!state.sems) return false;
    if (state.syncing) { state.again = true; return false; }
    state.syncing = true;
    state.again = false;
    state.refreshFailed = false;
    if (SS.renderFresh) SS.renderFresh();
    const cur = currentSem();
    const sel = sem();
    const sems = [cur, sel].filter(Boolean).filter((s, i, a) => a.findIndex((x) => x.id === s.id) === i);
    const jobs = [loadCredits(), loadWindows(), loadName(), loadRooms(cur), loadTests(true), ...sems.map((s) => loadSemester(s, { force }))];
    for (const s of sems) loadKinds(s);
    const results = await Promise.allSettled(jobs);
    const failed = results.some((r) => r.status === 'rejected' || r.value === false);
    state.syncing = false;
    state.refreshedAt = Date.now();
    state.refreshFailed = failed;
    if (state.again) {
      state.again = false;
      setTimeout(() => { if (state.loggedIn) syncAll({ force }); }, 0);
    } else if (state.loggedIn && SS.render) SS.render();
    return !failed;
  }

  async function renew() {
    if (!state.loggedIn || state.syncing || state.renewing) return;
    state.renewing = true;
    state.refreshedAt = 0;
    state.refreshFailed = false;
    if (SS.renderFresh) SS.renderFresh();
    try { await rpc('forget'); } catch { /* still refresh what we can */ }
    try {
      if (state.view === 'requests') {
        await loadRequests(true);
        state.refreshedAt = Date.now();
      } else if (state.view === 'catalog') {
        const s = sem();
        await loadCourses(s, true);
        state.refreshedAt = Date.now();
        if (SS.render) SS.render();
      } else {
        state.syncing = false;
        await syncAll({ force: true });
      }
    } finally {
      state.renewing = false;
      if (state.loggedIn && SS.renderFresh) SS.renderFresh();
    }
  }

  /* ----------------------------- shared helpers for actions -------- */
  function putCourse(course, extra, at = state.semId) {
    const all = state.plans[at] || [];
    const rest = all.filter((c) => c.id !== course.id);
    const old = all.find((c) => c.id === course.id);
    state.plans[at] = [...rest, {
      id: course.id, name: course.name, points: course.points, group: '', key: '', events: [], fromSap: false, status: '', ...old, ...extra,
    }].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  }

  function addToPlan(course, extra = {}) {
    const s = sem();
    if (!s || isPast(s)) return;
    putCourse(course, extra);
    if (SS.render) SS.render();
  }

  function selectGroup(course, g) {
    const s = sem();
    if (!s || isPast(s)) return;
    const existing = plan().find((c) => c.id === course.id);
    if (existing && existing.fromSap && existing.sapGroup && g.group === existing.sapGroup) {
      putCourse(course, { group: existing.sapGroup, key: existing.sapKey || g.key, events: existing.sapEvents || g.events });
    } else {
      putCourse(course, { group: g.group, key: g.key, events: g.events || [] });
    }
    if (SS.render) SS.render();
  }

  function removeFromPlan(id) {
    const s = sem();
    if (!s || isPast(s)) return;
    const p = plan().find((c) => c.id === id);
    if (!p || p.fromSap) return;
    state.plans[state.semId] = plan().filter((c) => c.id !== id);
    if (state.picking === id) state.picking = '';
    if (SS.render) SS.render();
    showToast(`${p.name} הוסר מהתכנון.`);
  }

  function setCatalog(patch) {
    Object.assign(state.catalog, patch);
  }

  /* ----------------------------- exports ---------------------------- */
  Object.assign(SS, {
    SVG, EASE, DAYS, SECTIONS, UNSORTED, DEPENDS, FREE, HUES,
    state, prefs, savePrefs, resetData,
    h, icon, ltr, num, pad, D, minutes, clock, longDate, shortDate, whenText, rawUrl,
    appendKids, showToast, showAlert, closeDialog, showInfo, actionSheet,
    rpc, sem, currentSem, plan, isPast, semArg, hue, waitingCourses, openSemester,
    meetings, place, clashes, hourNotes, examNotes, kindNames, kindNamesFor, kindOf, kindOfCourse, sortedAs, progress, share,
    loadSemesters, loadCredits, loadRequired, loadWindows, loadRooms, loadName, loadKinds, loadSemester, ensureSemester,
    loadPinned, loadTests, loadRequests, loadCourses, ensureCourses, loadTTData, syncAll, renew,
    putCourse, addToPlan, selectGroup, removeFromPlan, setCatalog, applySemesterData,
  });
})();
