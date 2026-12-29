// The requests and guest screens. Nothing typed here is stored: a form lives in memory
// until it is sent, deleted or the page is closed. Moving between screens keeps it.
globalThis.CrackPieScreens = ({ h, ltr, head, act, peek, go, render, turn, arrive, stamp }) => {
  const api = CrackPieApi;
  const CERTIFICATES = 'PIQ_DUPLICATE'; // SAP's one form for every certificate and transcript
  let rows = null, sheets = null, types = null, visit = null;
  let guest = null, cars = [], sought = '';
  let draft = null; // { type, period, periods, form, lists, error }

  const day = (d) => (Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(CrackPieWords.locale(), { day: 'numeric', month: 'long', year: 'numeric' }));
  const button = (name, onclick, className = 'pill soft-fill', more = {}) => h('button', { className, onclick, ...more }, name);
  const problem = (text, retry) => h('p', { className: 'notice' }, `${text} `, retry ? h('button', { className: 'pill', onclick: retry }, 'ניסיון נוסף') : '');
  const soft = (text) => h('p', { className: 'soft' }, text);

  // Shows what is already known at once, and again when SAP answers.
  function live(load, draw, failed, known, key) {
    const box = h('div', { 'aria-live': 'polite' }, ...(known ? draw(known) : [soft('מביא מ-SAP...')]));
    const mine = turn(), same = (x) => known && JSON.stringify(x) === JSON.stringify(known); // drawing it again would only close what was opened meanwhile
    const fail = (e) => { if (key && mine === turn()) stamp(key, false); if (mine === turn() && !known) box.replaceChildren(problem(e.sap ? e.message : failed, render)); };
    load().then((x) => {
      if (mine !== turn()) return;
      try { if (!same(x)) box.replaceChildren(...draw(x)); } catch (e) { fail(e); throw e; } // an answer that cannot be shown: said, instead of waiting without end
      if (!known) arrive(box, mine); if (key) stamp(key, true);
    }, fail);
    return box;
  }

  // The details that must be filled. When one is missing the screen goes to the first of them, and
  // each is marked until it is filled. By touch the field is only shown: focus would open a list.
  function required(between) {
    const list = [], warn = h('div', { role: 'alert' });
    const mark = (x, bad) => {
      if (bad === !!x.note) return;
      x.el.classList.toggle('bad', bad);
      const control = x.el.querySelector('input:not([hidden]),select,textarea,button'); // none while its list is on the way from SAP
      if (bad) { control?.setAttribute('aria-invalid', 'true'); x.el.append(x.note = h('small', { className: 'why' }, x.why)); } else { control?.removeAttribute('aria-invalid'); x.note.remove(); x.note = null; }
    };
    const missing = () => list.filter((x) => x.note).sort((a, b) => (a.el.isConnected && a.el.compareDocumentPosition(b.el) & 2 ? 1 : a.el.isConnected ? -1 : 0)); // from the top down
    const say = () => { const bad = missing(); warn.replaceChildren(...(bad.length ? [h('p', { className: 'notice' }, `חסר: ${bad.map((x) => x.name).join(between)}.`)] : [])); };
    const refresh = () => { for (const x of list) if (x.ok()) mark(x, false); say(); };
    return {
      warn, refresh,
      add(el, name, ok, why = 'שדה חובה, וצריך למלא אותו.') {
        list.push({ el, name, ok, why });
        for (const t of ['input', 'change']) el.addEventListener(t, refresh);
        return el;
      },
      check(jump = true) {
        for (const x of list) mark(x, !x.ok());
        say();
        const [first] = missing();
        if (first && jump) {
          first.el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          if (!matchMedia('(pointer:coarse)').matches) first.el.querySelector('[aria-invalid]')?.focus({ preventScroll: true });
        }
        return !first;
      },
    };
  }

  // Forms that were started and not sent: offered again on their own screen.
  const begun = new Set(), invites = new Set();
  const unsent = (title, all, name, resume) => (all.length ? h('section', {}, h('h3', { className: 'section' }, title), h('ul', { className: 'asks unsent' }, ...all.map((x) => {
    const row = h('li', {}, h('span', { className: 'name' }, name(x), h('small', {}, 'המילוי התחיל, ועוד לא נשלח')), button('המשך', () => resume(x), 'pill primary', { 'aria-label': `המשך: ${name(x)}` }),
      button('מחיקה', () => { begun.delete(x); invites.delete(x); if (draft === x) draft = null; if (guest === x) guest = null; if (row.parentElement.children.length > 1) row.remove(); else row.closest('section').remove(); }, undefined, { 'aria-label': `מחיקה: ${name(x)}` }));
    return row;
  }))) : '');

  // ---- requests ----
  const closed = (r) => /אושר|בוטל|נדח|הסתיי|נסגר/.test(r.status);

  function requests() {
    head('הבקשות שלי', false, button('בקשה אחרת', () => { draft = null; go('newRequest'); }));
    return [unsent('בקשות שלא הוגשו', [...begun], (at) => at.type.name, (at) => { draft = at; go('newRequest'); }), live(() => api.requests().then((x) => (rows = x)), drawRequests, 'לא הצלחתי לקבל את הבקשות מ-SAP.', rows, 'requests')];
  }

  function drawRequests(all) {
    const open = all.filter((r) => !closed(r) || r.code === 'IADH4');
    const kinds = new Map();
    for (const r of all.filter((x) => !open.includes(x))) kinds.set(r.name, [...(kinds.get(r.name) || []), r]);
    return [
      shelf(all.find((r) => r.context === CERTIFICATES && r.form)),
      ready(all),
      ...(open.length ? [h('h3', { className: 'section' }, 'בטיפול'), h('div', { className: 'list open' }, ...open.map((r) => requestRow(r, r.name)))] : []),
      ...(kinds.size ? [h('h3', { className: 'section' }, 'הסתיימו'), h('div', { className: 'list' }, ...[...kinds].map(([name, list]) => (list.length === 1 ? requestRow(list[0], name) : kindRow(name, list))))] : []),
      all.length ? '' : soft('עוד לא הגשת בקשות.'),
    ].filter(Boolean);
  }

  // Documents of approved requests, brought here without opening each request.
  const details = new Map();
  const detail = (r) => {
    if (!details.has(r.id + r.code)) details.set(r.id + r.code, api.request(r).then((x) => {
      if (!x.documents.length) details.delete(r.id + r.code); // they may still arrive
      return x;
    }, (e) => { details.delete(r.id + r.code); throw e; }));
    return details.get(r.id + r.code);
  };
  const LATEST = 9, FEW = 4;
  function ready(all) {
    const approved = all.filter((r) => /אושר/.test(r.status)).slice(0, LATEST);
    if (!approved.length) return null;
    const mine = turn();
    const box = h('div', { 'aria-live': 'polite' }, soft('מביא את המסמכים מ-SAP...'));
    const found = new Map();
    const queue = [...approved];
    let failed = 0;
    Promise.all(Array.from({ length: 3 }, async () => {
      for (let r = queue.shift(); r && mine === turn(); r = queue.shift()) {
        try { found.set(r, (await detail(r)).documents); } catch (e) { if (e.status !== 403) failed++; }
      }
    })).then(() => {
      if (mine !== turn()) return;
      const rows = approved.flatMap((r) => (found.get(r) || []).map((d) => h('li', {}, h('span', { className: 'name' }, d.name, h('small', {}, `${r.name}, ${day(r.at)}`)),
        button('צפייה', () => peek(d.name, d.url), undefined, { 'aria-label': `צפייה ב${d.name}` }))));
      const show = (n) => box.replaceChildren(rows.length ? h('ul', { className: 'asks files' }, ...rows.slice(0, n)) : soft('לבקשות האחרונות שאושרו עוד לא צורפו מסמכים.'),
        rows.length > n ? button(`הצגת כל ${rows.length} המסמכים`, () => turnTo(rows.length)) : n > FEW && rows.length > FEW ? button('הצגת פחות מסמכים', () => turnTo(FEW)) : '', failed ? soft('חלק מהמסמכים לא נטענו.') : '');
      const turnTo = (n) => { show(n); box.querySelector(':scope > button')?.focus(); };
      show(FEW);
    });
    return h('section', {}, h('h3', { className: 'section' }, 'מסמכים שאושרו'), box);
  }

  // Certificates are what students file again and again: each is a sheet, one press away.
  function shelf(last) {
    if (!last) return null;
    const form = { context: CERTIFICATES, id: last.form };
    const box = h('div', { className: 'shelf', role: 'group', 'aria-label': 'אישורים ותדפיסים' });
    const show = (list) => box.replaceChildren(...list.map((d) => {
      const [, name, language] = /^(.*?)\s*\((ב[^)]*)\)$/.exec(d.name) || [null, d.name, ''];
      return h('button', { className: 'paper', onclick: () => order(d), 'aria-label': `הזמנת ${d.name}` }, h('b', {}, name), h('span', {}, language));
    }));
    if (sheets) show(sheets);
    else {
      box.append(soft('מביא את רשימת האישורים...'));
      const field = (FieldName) => ({ F4availabl: 'X', TabName: 'ZCM_SA_ST_DOC_REQ_GENERAL', FieldName });
      api.options(form, field('PROGRAM_OBJID_SOURCE')).then(async (programmes) => {
        const lists = await Promise.all(programmes.map((p) => api.options(form, field('DOC_TYPE'), { FieldName: 'PROGRAM_OBJID_SOURCE', value: p.key })));
        sheets = [...new Map(lists.flat().map((d) => [d.key, d])).values()];
        if (sheets.length) show(sheets); else box.replaceChildren(soft('SAP לא מציע כרגע אישורים להזמנה.'));
      }).catch(() => box.replaceChildren(soft('רשימת האישורים לא נטענה. אפשר להגיש דרך "בקשה אחרת".')));
    }
    return h('section', {}, h('h3', { className: 'lead' }, 'איזה אישור צריך?'), box);
  }

  // Fills the certificate form alone. If SAP needs one more answer, the form opens.
  function order(d) {
    const type = { context: CERTIFICATES, name: d.name, files: false };
    let mine = null; // the form of this window alone: an earlier one may still be on its way from SAP
    act({
      title: `הזמנת ${d.name}`, button: 'הזמנה', text: ['הבקשה תוגש ל-SAP. כשהיא תאושר, המסמך יופיע כאן תחת "מסמכים שאושרו".'],
      prepare: async () => {
        const next = { type, form: await api.openForm(type), lists: new Map() };
        await fillLists(next);
        const programme = next.form.questions.find((q) => q.FieldName === 'PROGRAM_OBJID_SOURCE');
        const kind = next.form.questions.find((q) => q.FieldName === 'DOC_TYPE');
        const only = programme && next.lists.get(programme.id);
        if (programme && only?.length === 1) await answer(next, programme, only[0].key);
        if (kind && next.lists.get(kind.id)?.some((o) => o.key === d.key)) await answer(next, kind, d.key);
        const asks = next.form.questions.some((q) => q.visible === true && !locked(q) && !q.value && q.type !== 'FT' && (q.mandatory || next.lists.get(q.id)?.length));
        mine = next;
        if (asks || !kind) return () => { draft = next; go('newRequest'); };
        if (String(kind.value) !== String(d.key)) throw new Error('הטופס של SAP לא קיבל את האישור שנבחר, ולכן לא הוזמן דבר. אפשר להגיש דרך "בקשה אחרת".');
        return '';
      },
      run: async () => { const { d: a } = await api.submitForm(mine.form); rows = null; return a.FormSubmId && a.FormSubmId !== 'NEW' ? `מספר הבקשה: ${a.FormSubmId}.` : ''; },
      done: 'הבקשה הוגשה.',
    });
  }

  function kindRow(name, list) {
    const body = h('div', { className: 'body nested' });
    const show = (n) => body.replaceChildren(...list.slice(0, n).map((r) => requestRow(r, day(r.at))),
      list.length > n ? button(`הצגת כל ${list.length} הבקשות`, () => show(list.length)) : '');
    const row = h('details', { className: 'course', ontoggle: () => { if (row.open && !body.firstChild) show(6); } },
      h('summary', {}, h('span', { className: 'name' }, name, h('small', {}, `${list.length} בקשות, האחרונה ב-${day(list[0].at)}`))), body);
    return row;
  }

  function requestRow(r, title) {
    const body = h('div', { className: 'body' });
    const load = () => {
      body.replaceChildren(soft('מביא מ-SAP...'));
      detail(r).then((x) => body.replaceChildren(...drawRequest(r, x)), (e) => body.replaceChildren(e.status === 403 ? soft('SAP לא מאפשר לצפות בפרטי הבקשה הזאת.') : problem('לא הצלחתי לקבל את פרטי הבקשה מ-SAP.', load)));
    };
    const row = h('details', { className: 'course', ontoggle: () => { if (row.open && !body.firstChild) load(); } },
      h('summary', {}, h('span', { className: 'name' }, title, h('small', {}, [r.detail, title === day(r.at) ? '' : day(r.at)].filter(Boolean).join(', ') || `מספר ${r.id}`)),
        h('span', { className: /נדח|בוטל/.test(r.status) ? 'state off' : 'state' }, r.status)), body);
    return row;
  }

  function drawRequest(r, x) {
    const waiting = r.code === 'IADH4';
    const files = x.required.map((f) => {
      const state = h('small', {}, f.file || 'עוד לא צורף קובץ');
      const pick = h('input', { type: 'file', hidden: true, onchange: () => {
        const file = pick.files[0];
        pick.value = ''; // or choosing the same file again would do nothing
        if (file) act({ title: `צירוף קובץ: ${f.name}`, button: 'צירוף הקובץ', text: [`${file.name} יישלח ל-SAP.`], run: () => api.uploadMissing(r, f, file).then(() => ''), done: 'הקובץ צורף. אחרי שכל הקבצים צורפו, צריך לשלוח את ההשלמה.' });
      } });
      return h('li', {}, h('span', { className: 'name' }, f.name, state, f.note ? h('small', {}, f.note) : ''), pick, f.url ? button('צפייה', () => peek(f.file || f.name, f.url), undefined, { 'aria-label': `צפייה ב${f.name}` }) : '', waiting ? button(f.file ? 'החלפת הקובץ' : 'בחירת קובץ', () => pick.click()) : '');
    });
    const actions = x.actions.map((a) => {
      if (a.code === 'IADHB') return button('ביטול הבקשה', () => act({ title: `ביטול הבקשה: ${r.name}`, button: 'ביטול הבקשה', danger: true, text: [`בקשה מספר ${r.id} תבוטל ב-SAP.`], run: () => api.decide(r, a.code).then(() => { rows = null; return ''; }), done: 'הבקשה בוטלה.' }), 'pill soft-fill danger-text');
      if (a.code === 'IADHA') return button(a.name || 'אישור ההחלטה', () => act({ title: a.name || 'אישור ההחלטה', button: 'אישור', text: [`האישור של בקשה מספר ${r.id} יישלח ל-SAP.`], run: () => api.decide(r, a.code).then(() => { rows = null; return ''; }), done: 'האישור נשלח.' }), 'pill primary');
      if (a.code === 'IADH4') return button('שליחת ההשלמה', () => act({ title: 'שליחת ההשלמה', button: 'שליחת ההשלמה', text: [`הקבצים שצורפו לבקשה מספר ${r.id} יישלחו לבדיקה.`], run: () => api.sendMissing(r, x.required).then(() => { rows = null; return ''; }), done: 'ההשלמה נשלחה.' }), 'pill primary');
      return ''; // an action CrackPie does not know is not offered
    });
    return [
      x.note ? h('p', {}, x.note) : '',
      x.documents.length ? h('ul', { className: 'asks files' }, ...x.documents.map((f) => h('li', {}, h('span', { className: 'name' }, f.name), button('צפייה', () => peek(f.name, f.url), undefined, { 'aria-label': `צפייה ב${f.name}` })))) : /אושר/.test(r.status) ? soft('SAP לא צירף מסמכים לבקשה הזאת.') : '',
      files.length ? h('h4', {}, 'מסמכים נדרשים') : '',
      files.length ? h('ul', { className: 'asks' }, ...files) : '',
      actions.some(Boolean) ? h('div', { className: 'actions' }, ...actions) : '',
      soft(`מספר הבקשה ${r.id}`),
    ].filter(Boolean);
  }

  // ---- a new request: SAP's own form, drawn from its description ----
  const locked = (q) => q.DisableInd === true || q.DisableInd === 'X';
  const listed = (q) => /^(DD|RB2?)$/.test(q.type);
  const parentOf = (form, q) => q.DependentField && form.questions.find((p) => p.FieldName === q.DependentField && p.TabName === q.TabName);

  async function fillLists(at, only) {
    await Promise.all(at.form.questions.filter((q) => listed(q) && (!only || only.includes(q))).map(async (q) => {
      const parent = parentOf(at.form, q);
      if (parent && !parent.value) { at.lists.set(q.id, []); return; }
      const of = parent?.value, list = await api.options(at.form, q, parent);
      if (parent?.value === of) at.lists.set(q.id, list); // else another one was chosen meanwhile, and its own list is on the way
    }));
    for (const q of at.form.questions) if (listed(q)) reveal(at.form, q);
  }
  const hide = (form, id) => form.questions.filter((c) => c.parentQid === id).forEach((c) => { c.visible = false; hide(form, c.id); });
  // Some answers open further questions.
  function reveal(form, q) {
    const own = form.questions.filter((c) => c.parentQid === q.id);
    if (!own.length || !(q.domain || []).some((o) => o.hasChildQuestion)) return;
    hide(form, q.id);
    if (q.visible !== true) return;
    const chosen = q.domain.find((o) => (o.key ?? o.id) === q.value);
    for (const c of chosen?.childObj || []) {
      const child = own.find((x) => x.id === c.childQid);
      if (child) { child.visible = true; if (listed(child)) reveal(form, child); }
    }
  }
  async function answer(at, q, value) {
    q.value = value;
    reveal(at.form, q);
    const below = at.form.questions.filter((c) => c !== q && parentOf(at.form, c) === q);
    for (const c of below) c.value = '';
    if (below.length) await fillLists(at, below);
  }

  // From a form back to the kinds of requests: a step inside the same screen.
  const up = () => { if (!draft) return false; draft = null; render(); return true; };
  const begin = async (kind) => { const list = types || (types = await api.requestTypes()); draft = null; go('newRequest'); const t = list.find((x) => x.name === kind.name); if (t) start(t); };
  function newRequest() {
    head(draft?.type?.name || 'בקשה חדשה', false, button(draft ? 'לכל סוגי הבקשות' : 'לבקשות שלי', () => { if (!up()) go('requests'); }, 'pill soft-fill upward'));
    if (!draft) {
      return [live(() => api.requestTypes().then((x) => (types = x)), (list) => (list.length ? [h('div', { className: 'faculties' }, ...list.map((t) => h('button', { onclick: () => start(t) }, h('span', {}, t.name))))]
        : [soft('SAP לא מציע כרגע בקשות להגשה.')]), 'לא הצלחתי לקבל את סוגי הבקשות מ-SAP.', types)];
    }
    if (draft.error) return [problem(draft.error)];
    if (draft.periods && !draft.form && !draft.loading) {
      return [soft('לאיזו תקופה הבקשה?'), h('div', { className: 'faculties' }, ...draft.periods.map((p) => h('button', { onclick: () => load(draft, p.key) }, h('span', {}, p.name))))];
    }
    if (!draft.form) return [soft('פותח את הטופס...')];
    return drawForm(draft);
  }

  async function start(type) {
    const mine = draft = { type, lists: new Map() };
    render();
    if (!type.period) return load(mine);
    try {
      mine.periods = await api.periods(type.context);
      if (!mine.periods.length) mine.error = 'SAP לא פתח כרגע תקופה להגשת הבקשה הזאת.';
    } catch { mine.error = 'לא הצלחתי לקבל את התקופות מ-SAP.'; }
    if (draft === mine) render();
  }
  async function load(mine, period) {
    mine.loading = true;
    render();
    try {
      const form = await api.openForm(mine.type, period);
      mine.form = form;
      await fillLists(mine);
    } catch (e) { mine.error = e.sap ? e.message : 'לא הצלחתי לפתוח את הטופס. אפשר לנסות שוב.'; }
    if (draft === mine) render();
  }

  // SAP's explanations are HTML. Only their text and web links are kept.
  function plainHtml(html) {
    const out = h('p', { className: 'explain' });
    const walk = (node) => {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) out.append(n.data.replace(/\s+/g, ' '));
        else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName)) {
          const href = n.tagName === 'A' ? n.getAttribute('href') || '' : '';
          if (/^https?:\/\//i.test(href)) out.append(h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, n.textContent.trim() || href));
          else walk(n);
          if (/^(P|DIV|LI|BR|TR)$/.test(n.tagName) && out.lastChild && out.lastChild.nodeName !== 'BR') out.append(h('br'));
        }
      }
    };
    walk(new DOMParser().parseFromString(html || '', 'text/html').body);
    while (out.lastChild?.nodeName === 'BR' || (out.lastChild?.nodeType === 3 && !out.lastChild.data.trim())) out.lastChild.remove();
    return out.textContent.trim() ? out : '';
  }

  const field = (name, control, { must, wide } = {}) => h('label', { className: wide ? 'field wide' : 'field' }, h('span', {}, name, must ? h('i', {}, ' חובה') : ''), control);
  const select = (list, value, onchange, more = {}) => {
    const el = h('select', { onchange: () => onchange(el.value), ...more }, h('option', { value: '' }, list.length ? 'בחירה' : 'אין אפשרויות'), ...list.map((o) => h('option', { value: o.key }, o.name)));
    el.value = value || '';
    return el;
  };

  function drawForm(at) {
    const { form } = at, must = required(', ');
    const strange = form.questions.some((q) => q.visible === true && (q.fieldType === 'table' || !/^(FT|DD|RB2?|TB|TA|DF)$/.test(q.type)));
    if (strange) return [h('p', { className: 'notice' }, 'בטופס הזה יש שדה ש-CrackPie עוד לא יודע להציג, ולכן אי אפשר להגיש אותו מכאן.')];
    const draw = (q) => {
      if (q.visible !== true) return '';
      if (q.type === 'FT') return plainHtml(q.questionText);
      const name = new DOMParser().parseFromString(q.questionText || '', 'text/html').body.textContent.trim();
      const off = { disabled: locked(q) }, touched = () => begun.add(at);
      let control;
      if (listed(q)) control = select(at.lists.get(q.id) || [], q.value, async (v) => {
        // Redraw only when other questions change, so the keyboard focus stays in place.
        const linked = form.questions.some((c) => c.parentQid === q.id || parentOf(form, c) === q);
        let failed = false;
        touched();
        try { await answer(at, q, v); } catch { failed = true; at.warn = 'אחת הרשימות לא נטענה. אפשר לבחור שוב.'; }
        if (draft === at && (linked || failed)) render();
      }, off);
      else if (q.type === 'DF') control = h('input', { type: 'date', value: (q.value || '').replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3'), onchange: (e) => { touched(); q.value = e.target.value.replaceAll('-', ''); }, ...off });
      else {
        control = h(q.type === 'TA' ? 'textarea' : 'input', { value: q.value || '', oninput: (e) => { touched(); q.value = e.target.value; }, ...off });
        if (Number(q.Length)) control.maxLength = Number(q.Length);
        if (/^(NUMC|INT\d|DEC|CURR)$/.test(q.Datatype)) control.inputMode = 'numeric';
      }
      const whole = field(name, control, { must: q.mandatory, wide: q.type === 'TA' });
      return q.mandatory ? must.add(whole, name, () => !!q.value) : whole;
    };
    const files = form.files.map((f) => {
      const pick = h('input', { type: 'file', onchange: () => { begun.add(at); f.file = pick.files[0] || null; f.name = f.file?.name || ''; f.number = ''; render(); }, hidden: true });
      const row = h('li', {}, h('span', { className: 'name' }, f.text, f.must ? h('i', {}, ' חובה') : '', h('small', {}, f.name || 'עוד לא צורף קובץ')), pick, button(f.name ? 'החלפת הקובץ' : 'בחירת קובץ', () => pick.click(), undefined, { 'aria-label': `בחירת קובץ: ${f.text}` }));
      return f.must ? must.add(row, f.text, () => !!f.name, 'חובה לצרף קובץ.') : row;
    });
    if (at.tried) must.check(false);
    return [
      must.warn,
      at.warn ? h('p', { className: 'notice', role: 'alert' }, at.warn) : '',
      ...form.groups.map((g) => {
        const fields = g.questions.map(draw).filter(Boolean);
        return fields.length ? h('section', { className: 'form' }, g.title ? h('h3', {}, g.title) : '', ...fields) : '';
      }),
      h('h3', { className: 'section' }, 'מסמכים נדרשים'),
      files.length ? soft('הקבצים יישלחו ל-SAP יחד עם הבקשה, אחרי האישור שלך.') : soft('לבקשה הזאת לא צריך לצרף מסמכים.'),
      files.length ? h('ul', { className: 'asks' }, ...files) : '',
      h('div', { className: 'actions' }, button('הגשת הבקשה', () => { at.tried = true; if (must.check()) submit(at); }, 'pill primary')),
    ];
  }

  function submit(at) {
    const { form } = at;
    const text = (q) => new DOMParser().parseFromString(q.questionText || '', 'text/html').body.textContent.trim();
    const asked = form.questions.filter((q) => q.visible === true && q.type !== 'FT');
    at.warn = '';
    const said = (q) => (listed(q) ? at.lists.get(q.id)?.find((o) => o.key === q.value)?.name : '') || q.value;
    act({
      title: `הגשת הבקשה: ${at.type.name}`, button: 'הגשת הבקשה',
      text: [h('ul', { className: 'plain' }, ...asked.filter((q) => q.value).map((q) => h('li', {}, `${text(q)}: `, h('b', {}, h('bdi', {}, said(q))))), ...form.files.filter((f) => f.name).map((f) => h('li', {}, `${f.text}: `, h('b', {}, h('bdi', {}, f.name))))), 'הבקשה תישלח ל-SAP.'],
      run: async () => {
        for (const f of form.files) if (f.file && !f.number) await api.upload(form, f, f.file);
        const { d } = await api.submitForm(form);
        begun.delete(at); draft = null; rows = null;
        go('requests');
        return d.FormSubmId && d.FormSubmId !== 'NEW' ? `מספר הבקשה: ${d.FormSubmId}.` : '';
      },
      done: 'הבקשה הוגשה.',
    });
  }

  // ---- guests ----
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const blank = () => ({ name: '', phone: '', car: '', type: '', color: '', day: '', time: '', place: '', note: '', mail: '', sendMail: false, sendAppointment: false });

  function guests() {
    const open = (g) => { guest = g; go('guest'); };
    head('הזמנת אורח', false, !visit?.blocked ? button('הזמנת אורח חדש', () => open(blank()), 'pill primary') : '');
    const waiting = visit?.blocked ? '' : unsent('הזמנות שלא נשלחו', [...invites], (g) => g.name || 'אורח בלי שם', open);
    const today = iso(new Date());
    // The field stays outside the list, so typing goes on while SAP answers.
    let filter = () => {};
    const search = h('input', { type: 'search', value: sought, placeholder: 'חיפוש לפי שם אורח', 'aria-label': 'חיפוש אורח', oninput: () => { sought = search.value; filter(); } });
    const plain = (s) => s.toLowerCase().replace(/["'`׳״’-]/g, ' ').split(/\s+/).filter(Boolean);
    return [waiting, visit?.blocked ? '' : h('div', { className: 'seek' }, search), live(() => api.guests().then((x) => (visit = x)), (x) => {
      search.parentElement?.toggleAttribute('hidden', !!x.blocked || !x.list.length);
      if (x.blocked) return [problem(x.blocked)];
      const row = (g) => h('li', {}, h('span', { className: 'name' }, g.name, h('small', {}, [[g.type, g.color].filter(Boolean).join(' '), g.car && `רכב ${g.car}`].filter(Boolean).join(', '))),
        h('span', {}, `${g.at.toLocaleDateString(CrackPieWords.locale(), { weekday: 'long', day: 'numeric', month: 'numeric' })} `, g.time ? ltr(g.time) : ''),
        iso(g.at) >= today ? button('עריכה', () => open({ ...blank(), ...g, day: iso(g.at) }), undefined, { 'aria-label': `עריכת ההזמנה של ${g.name}` })
          : button('הזמנה חוזרת', () => open({ ...blank(), ...g, number: '', day: '', time: '' }), undefined, { 'aria-label': `הזמנה חוזרת של ${g.name}` }));
      const lists = h('div');
      filter = () => {
        const words = plain(sought), hits = x.list.filter((g) => { const name = plain(g.name).join(' '); return words.every((w) => name.includes(w)); });
        const next = hits.filter((g) => iso(g.at) >= today).reverse(), before = hits.filter((g) => iso(g.at) < today);
        lists.replaceChildren(
          ...(words.length ? [soft(!hits.length ? 'לא נמצא אורח בשם הזה בחצי השנה האחרונה.' : hits.length === 1 ? 'הזמנה אחת' : `${hits.length} הזמנות`)] : []),
          ...(next.length ? [h('h3', { className: 'section' }, 'ביקורים קרובים'), h('ul', { className: 'asks visits' }, ...next.map(row))] : []),
          ...(before.length ? [h('h3', { className: 'section' }, 'ביקורים קודמים'), h('ul', { className: 'asks visits' }, ...before.map(row))] : []));
      };
      filter();
      return [
        x.hours ? h('p', { className: 'notice' }, 'בימים א-ה אורחים נכנסים בין 15:30 ל-24:00. בסופי שבוע ובחגים אין הגבלת שעה.') : '',
        x.list.length ? lists : soft('אין הזמנות מחצי השנה האחרונה.'),
      ].filter(Boolean);
    }, 'לא הצלחתי לקבל את ההזמנות מ-SAP.', visit, 'guests')];
  }

  function guestForm() {
    const g = guest ||= blank(), must = required('; ');
    head(g.number ? 'עריכת הזמנה' : 'הזמנת אורח חדש', false, button('לכל ההזמנות', () => { guest = null; go('guests'); }, 'pill soft-fill upward'));
    if (!cars.length) api.carTypes().then((x) => { cars = x; models.replaceChildren(...x.map((value) => h('option', { value }))); }, () => {});
    const models = h('datalist', { id: 'cars' }, ...cars.map((value) => h('option', { value })));
    const input = (name, key, more = {}, options = {}) => field(name, h('input', { value: g[key] || '', oninput: (e) => { invites.add(g); g[key] = e.target.value.trim(); }, ...more }), options);
    const tick = (name, key) => h('label', { className: 'tick' }, h('input', { type: 'checkbox', checked: g[key], onchange: (e) => { invites.add(g); g[key] = e.target.checked; must.refresh(); } }), name);
    const found = h('p', { className: 'soft wide', role: 'status' });
    const plate = input('מספר רכב', 'car', { inputMode: 'numeric', maxLength: 15 }, { must: true });
    const plain = () => (g.car || '').replace(/\D/g, '');
    if (g.of === undefined) g.of = g.type || g.color ? plain() : null; // the number that the make and the colour belong to
    let looking;
    // The registry knows the make and colour by the number. Both stay editable.
    plate.querySelector('input').addEventListener('input', () => {
      clearTimeout(looking);
      const number = plain();
      found.textContent = '';
      hint('אוטומטי');
      if (g.of !== null && g.of !== number) set({ type: '', color: '' }, null); // those of another car are not sent with this one
      if (number.length < 7 || number.length > 8) return;
      looking = setTimeout(async () => {
        found.replaceChildren(h('span', { className: 'soft' }, 'מחפש את הרכב במאגר הרישוי...'));
        const x = await api.car(number, cars).catch(() => undefined);
        if (plain() !== number) return;
        if (!x) { hint(''); found.textContent = x === null ? 'הרכב לא נמצא במאגר הרישוי. צריך למלא סוג וצבע ידנית.' : 'מאגר הרישוי לא ענה. צריך למלא סוג וצבע ידנית.'; return; }
        set({ type: x.type, color: x.color }, number);
        found.textContent = `מולא לפי מאגר הרישוי: ${[x.type, x.model, x.color].filter(Boolean).join(', ')}. כדאי לוודא שזה הרכב הנכון.`;
      }, 400);
    });
    const colour = input('צבע הרכב', 'color', { maxLength: 10 }, { must: true });
    const car = input('סוג הרכב', 'type', { maxLength: 20 }, { must: true });
    const set = (x, of) => { Object.assign(g, x, { of }); car.querySelector('input').value = x.type; colour.querySelector('input').value = x.color; must.refresh(); };
    for (const el of [car, colour]) el.addEventListener('input', () => { g.of = plain().length >= 7 ? plain() : null; }); // typed before the number, they wait for it
    // Empty until the number is known, and says that nothing has to be typed.
    const hint = (text) => { for (const f of [car, colour]) { const box = f.querySelector('input'); box.className = 'auto'; box.placeholder = text; } };
    hint('אוטומטי');
    car.querySelector('input').setAttribute('list', 'cars');
    const today = iso(new Date());
    const digits = () => (g.phone || '').replace(/\D/g, '');
    must.add(plate, 'מספר רכב', () => !!g.car); must.add(car, 'סוג הרכב', () => !!g.type); must.add(colour, 'צבע הרכב', () => !!g.color);
    return [must.warn, h('section', { className: 'form' },
      must.add(input('שם האורח', 'name', { maxLength: 35 }, { must: true }), 'שם האורח', () => !!g.name),
      must.add(input('טלפון', 'phone', { type: 'tel', placeholder: '050-1234567', dir: 'ltr', maxLength: 16 }, { must: true }), 'טלפון בן 10 ספרות', () => digits().length === 10, 'שדה חובה, מספר בן 10 ספרות.'),
      must.add(input('תאריך הגעה', 'day', { type: 'date', min: today }, { must: true }), 'תאריך הגעה', () => !!g.day && g.day >= today, 'שדה חובה, מהיום והלאה.'),
      must.add(input('שעת הגעה', 'time', { type: 'time', step: 300 }, { must: true }), 'שעת הגעה', () => !!g.time),
      plate, car, models, colour,
      must.add(input('מיקום', 'place', { maxLength: 30 }), 'מיקום, כדי ליצור פגישה', () => !g.sendAppointment || !!g.place, 'חובה כשיוצרים פגישה.'), found,
      must.add(input('דוא"ל', 'mail', { type: 'email', maxLength: 60, dir: 'ltr' }), 'דוא"ל, כדי לשלוח אותו לאורח', () => !g.sendMail || !!g.mail, 'חובה כששולחים לאורח דוא"ל.'), input('הערות', 'note', { maxLength: 60 }),
      tick('לשלוח לאורח דוא"ל', 'sendMail'), tick('ליצור פגישה ב-Outlook', 'sendAppointment')),
    h('div', { className: 'actions' }, button(g.number ? 'שמירת השינויים' : 'שליחת ההזמנה', () => {
      if (!must.check()) return;
      act({
        title: g.number ? `עדכון ההזמנה של ${g.name}` : `הזמנת ${g.name}`, button: g.number ? 'שמירת השינויים' : 'שליחת ההזמנה',
        text: [`הגעה ב-${new Date(`${g.day}T12:00`).toLocaleDateString(CrackPieWords.locale(), { weekday: 'long', day: 'numeric', month: 'long' })} בשעה ${g.time}, רכב ${g.car}.`, g.sendMail ? `דוא"ל יישלח אל ${g.mail}.` : ''].filter(Boolean),
        run: async () => { await api.invite({ ...g, phone: `${digits().slice(0, 3)}-${digits().slice(3)}` }); invites.delete(g); guest = null; sought = ''; go('guests'); return ''; },
        done: g.number ? 'השינויים נשמרו.' : 'ההזמנה נשלחה.',
      });
    }, 'pill primary'))];
  }

  // Read in advance, so that the screens open with what is already known.
  const ahead = [() => api.requests().then((x) => { rows ||= x; }), () => api.requestTypes().then((x) => { types ||= x; }), () => api.guests().then((x) => { visit ||= x; })];
  const tools = { live, button, soft, field, select, required }; // for campus.js
  return { ahead, tools, up, begin, requests, newRequest, guests, guest: guestForm };
};
