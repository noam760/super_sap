// The parking permit, ordered from CrackPie. The security unit has a form of its own (bitachon.web.technion.ac.il, made
// with Gravity Forms): six pages, and what each of them asks depends on the answers before it. Nothing of it is copied
// here. The form is read every time, with its questions, its rules and its terms, and shown as one form of CrackPie.
// Once the student approves, it is sent the way the site itself sends it: page after page, where the site may
// refuse each one and says why. Only the last page is the order. The web version cannot read another site, so it
// shows the links to the security unit instead (parking() in life.js).
globalThis.CrackPiePermit = ({ h, ltr, head, here, links, tools }) => {
  const { button, soft, field } = tools;
  const SITE = 'https://bitachon.web.technion.ac.il/', OFFICE = 'securitytav@technion.ac.il';
  const clean = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const parsed = (page) => new DOMParser().parseFromString(page, 'text/html'); // inert: nothing in it runs

  // ---- reading the form ----
  // The rules are in a script of the page, as an object whose names have no quotes. It is read as text and never run.
  function objectAt(text, from) {
    let out = '', depth = 0, quoted = false;
    for (let i = text.indexOf('{', from); i < text.length; i++) {
      const c = text[i];
      if (quoted) { out += c; if (c === '\\') out += text[++i]; else if (c === '"') quoted = false; continue; }
      const name = /[{,]\s*$/.test(out.slice(-3)) && /^\w+(?=\s*:)/.exec(text.slice(i, i + 40));
      if (name) { out += `"${name[0]}"`; i += name[0].length - 1; continue; }
      out += c;
      if (c === '"') quoted = true; else if (c === '{') depth++; else if (c === '}' && !--depth) return JSON.parse(out);
    }
    throw new Error('the rules of the form');
  }
  const formIn = (doc) => [...doc.querySelectorAll('form[id^="gform_"]')].find((f) => f.querySelector('.gform_page'));
  const kindOf = (el) => /gfield--input-type-(\w+)/.exec(el.className)?.[1] || '';
  const number = (el) => el.id.split('_').pop();
  function read(page) {
    const doc = parsed(page), form = formIn(doc), id = form.dataset.formid || form.id.split('_').pop();
    const from = page.indexOf(`gf_form_conditional_logic'][${id}]`), rules = objectAt(page, page.indexOf('logic:', from)), parts = objectAt(page, page.indexOf('dependents:', from));
    if (from < 0) throw new Error('the rules of the form');
    const masks = Object.fromEntries([...page.matchAll(/#input_\d+_(\d+)'\)\.mask\('([9?]+)'\)/g)].map(([, field, mask]) => [field, { min: mask.split('?')[0].length, max: mask.replace('?', '').length }]));
    const inside = new Map(); // a field: the section it is in, which hides it too
    for (const [section, all] of Object.entries(parts)) for (const x of all) if (String(x) !== section) inside.set(String(x), section);
    const fields = [...form.querySelectorAll('.gform_page')].flatMap((p, at) => [...p.querySelectorAll('.gfield')].map((el) => {
      const kind = kindOf(el), f = { id: number(el), page: at + 1, kind, hidden: /gfield_visibility_(hidden|administrative)|field_admin_only/.test(el.className), must: el.classList.contains('gfield_contains_required') };
      const label = el.querySelector('.gfield_label,.gsection_title')?.cloneNode(true);
      label?.querySelectorAll('.gfield_required').forEach((x) => x.remove());
      f.name = clean(label);
      if (kind === 'radio' || kind === 'checkbox') f.choices = [...el.querySelectorAll(`input[type=${kind}]`)].map((x) => ({ key: x.name, value: x.value, name: clean(el.querySelector(`label[for="${x.id}"]`)) || x.value }));
      const select = el.querySelector('select'), control = el.querySelector('input:not([name="MAX_FILE_SIZE"]),select,textarea');
      f.key = control?.name || '';
      if (select) f.choices = [...select.options].filter((o) => o.value && !o.classList.contains('gf_placeholder')).map((o) => ({ value: o.value, name: clean(o) }));
      f.initial = kind === 'radio' || kind === 'checkbox' || kind === 'consent' ? '' : control?.value || ''; // as the site counts a question that is not asked
      if (kind === 'date') f.order = /\b(dmy|mdy)/.exec(control.className)?.[1] || 'ymd';
      if (kind === 'consent') f.text = [el.querySelector('.gfield_consent_label'), el.querySelector('.gfield_consent_description')].filter((x) => x && (x.querySelectorAll('.gfield_required').forEach((r) => r.remove()), clean(x)));
      if (kind === 'html') f.text = [el];
      if (masks[f.id]) Object.assign(f, masks[f.id]);
      return f;
    }));
    const about = [...doc.querySelectorAll('.fl-rich-text li')].filter((x) => !form.contains(x)).map((x) => x);
    if (!fields.some((f) => f.kind === 'radio' && !f.hidden)) throw new Error('an empty form');
    return { id, doc, form, fields, byId: new Map(fields.map((f) => [f.id, f])), rules, inside, about, print: JSON.stringify([fields.map((f) => [f.id, f.page, f.kind, f.hidden, f.must, f.name, f.choices?.map((c) => [c.value, c.name]), f.text?.map(clean)]), about.map(clean)]) }; // all that the student read and agreed to
  }

  // Which questions are asked, by the rules of the site and the answers so far.
  function asked(info, answers) {
    const known = new Map();
    const value = (f) => (f.hidden || !shown(f.id) ? f.initial : answers[f.id] ?? '');
    const holds = ({ fieldId, operator, value: want }) => {
      const f = info.byId.get(String(fieldId)), a = String(f ? value(f) : '').toLowerCase(), b = String(want).toLowerCase();
      if (operator === 'is') return a === b;
      if (operator === 'isnot') return a !== b;
      if (operator === 'contains') return !!b && a.includes(b);
      if (operator === 'starts_with') return !!b && a.startsWith(b);
      if (operator === 'ends_with') return !!b && a.endsWith(b);
      throw new Error(`a rule of another kind: ${operator}`);
    };
    const own = (id) => {
      const rule = info.rules[id]?.field;
      if (!rule?.rules?.length || rule.enabled === false) return true;
      const met = rule.logicType === 'all' ? rule.rules.every(holds) : rule.rules.some(holds);
      return (rule.actionType === 'show') === met;
    };
    function shown(id) {
      if (known.has(id)) return known.get(id);
      known.set(id, false); // two that depend on each other
      const section = info.inside.get(id), is = own(id) && (!section || shown(section));
      known.set(id, is);
      return is;
    }
    return Object.assign((f) => !f.hidden && shown(f.id), { holds: (f) => shown(f.id) }); // holds: also for what the site itself fills in
  }

  // ---- what is on the screen ----
  let info = null, state = '', turn = 0; // state: '', 'loading', 'away' or 'failed'
  let answers = {}, files = {}, wrong = {}; // by the number of the question, in the memory of the page only
  let stage = 'form', step = '', said = null, box = null, nodes = new Map(); // stage: 'form', 'approve' or 'sending'
  let car = { number: '', text: '' }, sure = ''; // sure: an ID number that was warned about once
  const MAX = 15, ALL = 40; // megabytes. The site allows more, but a message inside Chrome does not
  const is = (f, words) => words.test(f.name);
  const isId = (f) => f.kind === 'text' && is(f, /^מס(פר|['׳])? ?(ת["״]?ז|תעודת)/), isCar = (f) => f.kind === 'text' && is(f, /^מספר רכב/);

  async function ask(fields) {
    const answer = await chrome.runtime.sendMessage({ type: 'crackpie:permit', ...(fields && { fields }) }).catch(() => null);
    if (answer?.page !== undefined) return answer.page;
    throw Object.assign(new Error('permit'), { state: answer?.away ? 'away' : 'failed' });
  }
  async function load() {
    const mine = ++turn;
    state = 'loading'; show();
    try {
      const next = read(await ask());
      asked(next, answers); // a rule that is not known is found now and not while filling
      if (mine !== turn) return;
      info = next; state = ''; nodes = new Map();
      about();
    } catch (e) { if (mine !== turn) return; console.warn('CrackPie', e); state = e.state || 'failed'; }
    show();
  }
  // The form is read at every opening. The one that was shown stays, with its answers, unless the site changed it.
  async function again() {
    const mine = turn, old = info;
    if (!old || stage !== 'form') return;
    try {
      const next = read(await ask());
      if (mine !== turn || info !== old || stage !== 'form' || next.print === old.print) return;
      asked(next, answers);
      info = next; nodes = new Map();
      said = { ok: false, text: 'הטופס של יחידת הביטחון השתנה בינתיים, ולא נשלח כלום. התשובות שלך נשארו, וכדאי לעבור עליהן שוב.' };
      show();
    } catch { /* it is read once more before anything is sent */ }
  }
  // What SAP knows about the student is filled in, and stays editable.
  let me = null;
  async function about() {
    me ||= CrackPieApi.personal().catch(() => { me = null; });
    const put = (test, value) => { const f = value && info.fields.find((q) => !q.hidden && test(q)); if (f && !answers[f.id]) { answers[f.id] = value; const el = nodes.get(f.id)?.querySelector('input'); if (el) el.value = value; } };
    CrackPieApi.identity().then((id) => { if (info) put(isId, id); }, () => {}); // by itself: neither waits for the other
    const x = await me;
    if (!x || !info) return;
    const words = x.name.split(' ');
    put((f) => is(f, /^שם פרטי$/), words.slice(0, -1).join(' ')); put((f) => is(f, /^שם משפחה$/), words.at(-1));
    put((f) => f.kind === 'email', x.mail || x.ownMail); put((f) => is(f, /נייד/), x.mobile.replace(/\D/g, '').replace(/^972/, '0'));
  }

  // The words of the site as they are, without anything that could run or lead astray.
  const KEPT = { P: 'p', OL: 'ol', UL: 'ul', LI: 'li', STRONG: 'strong', B: 'strong', U: 'u', BR: 'br' };
  function rich(node) {
    return [...node.childNodes].flatMap((n) => {
      if (n.nodeType === 3) return n.data.trim() ? [n.data.replace(/\s+/g, ' ')] : n.data ? [' '] : [];
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|INPUT)$/.test(n.tagName)) return [];
      const kids = rich(n);
      if (n.tagName === 'A') return /^https:/.test(n.getAttribute('href') || '') ? [h('a', { href: n.getAttribute('href'), target: '_blank', rel: 'noopener noreferrer' }, ...kids)] : kids;
      if (!KEPT[n.tagName] || (!kids.length && n.tagName !== 'BR')) return kids;
      return [h(KEPT[n.tagName], n.tagName === 'OL' && Number(n.getAttribute('start')) ? { start: Number(n.getAttribute('start')) } : {}, ...kids)];
    });
  }

  const digits = (f) => isId(f) || isCar(f) || !!f.max;
  function control(f) {
    const set = (value) => { answers[f.id] = value; delete wrong[f.id]; stage = 'form'; show(); };
    const quiet = (value) => { answers[f.id] = value; if (wrong[f.id] || stage === 'approve') { delete wrong[f.id]; stage = 'form'; show(); } };
    const must = f.must;
    if (f.kind === 'radio' || f.kind === 'select') {
      const el = h('select', { 'aria-label': f.name, onchange: () => { if (el.closest('[data-auto]')) delete el.closest('[data-auto]').dataset.auto; set(el.value); } }, h('option', { value: '' }, 'בחירה'), ...f.choices.map((c) => h('option', { value: c.value }, c.name)));
      el.value = answers[f.id] || '';
      return field(f.name, el, { must, wide: f.choices.some((c) => c.name.length > 40) });
    }
    if (f.kind === 'checkbox') {
      const [c] = f.choices;
      return h('div', { className: 'wide' }, f.name ? h('b', {}, f.name) : '', h('label', { className: 'tick' }, h('input', { type: 'checkbox', checked: !!answers[f.id], onchange: (e) => set(e.target.checked ? c.value : '') }), h('span', {}, c.name)));
    }
    if (f.kind === 'consent') return h('div', { className: 'wide' }, h('label', { className: 'tick' }, h('input', { type: 'checkbox', 'aria-label': f.text.length ? clean(f.text[0]) : f.name, checked: !!answers[f.id], onchange: (e) => set(e.target.checked ? '1' : '') }), h('span', {}, ...(f.text.length ? f.text.flatMap(rich) : [f.name]))));
    if (f.kind === 'fileupload') {
      const chosen = h('span', { className: 'soft' }), pick = button('בחירת קובץ', () => input.click(), undefined, { 'aria-label': `בחירת קובץ: ${f.name}` });
      const draw = () => chosen.replaceChildren(files[f.id] ? h('bdi', {}, files[f.id].name) : 'עוד לא נבחר קובץ');
      const input = h('input', { type: 'file', hidden: true, 'data-question': f.id, onchange: () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        if (file.size > MAX * 2 ** 20) { wrong[f.id] = `הקובץ גדול מדי. אפשר עד ${MAX} מגה-בייט.`; show(); return; }
        files[f.id] = file; delete wrong[f.id]; stage = 'form'; draw(); show();
      } });
      draw();
      return h('div', { className: 'field wide' }, h('span', {}, f.name, must ? h('i', {}, ' חובה') : ''), h('div', { className: 'filed' }, pick, input, chosen));
    }
    const kind = f.kind === 'date' ? 'date' : f.kind === 'email' ? 'email' : 'text';
    const input = h('input', { type: kind, value: answers[f.id] || '', autocomplete: 'off', ...(digits(f) && { inputMode: 'numeric', dir: 'ltr', maxLength: (f.max || 9) + 4 }), ...(kind === 'email' && { dir: 'ltr' }), oninput: () => {
      const value = digits(f) ? input.value.replace(/\D/g, '').slice(0, f.max || 9) : input.value; // pasted with dashes too
      if (value !== input.value) input.value = value;
      quiet(value);
      if (isCar(f)) known(f, value);
    } });
    return field(f.name, input, { must });
  }
  // The number of the car is asked twice from whoever renews, and tells its make and colour. Only the number is looked up.
  const bare = (text) => text.replace(/[^א-תa-z\d]/gi, '').replace(/(.)\1+/g, '$1').replace(/^א(?=א)/, '').toLowerCase();
  let looking = 0;
  function known(from, value) {
    clearTimeout(looking);
    const visible = asked(info, answers), put = (f, x) => { if (!answers[f.id] || nodes.get(f.id)?.dataset.auto) { answers[f.id] = x; delete wrong[f.id]; const node = nodes.get(f.id), el = node?.querySelector('input,select'); if (el) { el.value = x; node.dataset.auto = '1'; } } };
    const plate = from.page === 5 ? from : info.fields.find((f) => visible(f) && isCar(f) && f.page === 5), beside = (f) => visible(f) && f.kind === 'select' && info.inside.get(f.id) === info.inside.get(plate?.id);
    if (plate && plate !== from) put(plate, value);
    const make = info.fields.find((f) => beside(f) && is(f, /^יצרן/)), colour = info.fields.find((f) => beside(f) && is(f, /^צבע/));
    if (car.text && car.number !== value) { // what was filled in is of another car
      car = { number: '', text: '' };
      for (const f of [make, colour]) if (f && nodes.get(f.id)?.dataset.auto) put(f, '');
      show();
    }
    if (value.length < 7) return;
    looking = setTimeout(async () => {
      const x = await CrackPieApi.car(value, (make?.choices || []).map((c) => c.name)).catch(() => null);
      if (!x || !info || answers[from.id] !== value) return; // the number changed meanwhile
      const best = (f, text) => text && f?.choices.filter((c) => bare(c.name).length > 1 && bare(text).startsWith(bare(c.name))).sort((a, b) => b.name.length - a.name.length)[0];
      const m = best(make, x.type), c = best(colour, x.color);
      if (m) put(make, m.value);
      if (c) put(colour, c.value);
      car = { number: value, text: [x.type, x.model, x.color].filter(Boolean).join(', ') };
      show();
    }, 400);
  }

  // ---- checking and sending ----
  function check() {
    const visible = asked(info, answers);
    wrong = {};
    for (const f of info.fields.filter(visible)) {
      const value = String(answers[f.id] || '').trim();
      if (f.kind === 'fileupload') { if (f.must && !files[f.id]) wrong[f.id] = 'צריך לצרף קובץ.'; }
      else if (/^(html|section)$/.test(f.kind)) continue;
      else if (f.must && !value) wrong[f.id] = /^(consent|checkbox)$/.test(f.kind) ? 'צריך לסמן כדי להמשיך.' : 'צריך למלא.';
      else if (value && isId(f) && !/^\d{9}$/.test(value)) wrong[f.id] = 'מספר תעודת הזהות הוא 9 ספרות, כולל ספרת הביקורת.';
      else if (value && isId(f) && !CrackPieApi.validId(value) && sure !== value) { sure = value; wrong[f.id] = 'ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על המשך.'; }
      else if (value && f.max && (value.length < f.min || value.length > f.max)) wrong[f.id] = 'המספר לא שלם.';
      else if (value && f.kind === 'email' && !/^\S+@\S+\.\S+$/.test(value)) wrong[f.id] = 'הכתובת לא תקינה.';
    }
    const size = info.fields.filter((f) => visible(f) && files[f.id]).reduce((n, f) => n + files[f.id].size, 0);
    if (!Object.keys(wrong).length && size > ALL * 2 ** 20) { said = { ok: false, text: `הקבצים גדולים מדי יחד. אפשר עד ${ALL} מגה-בייט.` }; return false; }
    return !Object.keys(wrong).length;
  }
  function onward() {
    said = null;
    stage = check() ? 'approve' : 'form';
    show();
    const first = stage === 'approve' ? box.end : box.form.querySelector('.bad'); // the first on the screen, which is not the order of the site
    first?.scrollIntoView({ block: 'center' });
    first?.querySelector('input:not([hidden]),select,button')?.focus({ preventScroll: true });
  }
  const packed = (file) => new Promise((done, failed) => { const r = new FileReader(); r.onload = () => done({ name: file.name, type: file.type, data: r.result.slice(r.result.indexOf(',') + 1) }); r.onerror = () => failed(r.error); r.readAsDataURL(file); });
  const written = (f, value) => { if (f.kind !== 'date' || f.order === 'ymd') return value; const [y, m, d] = value.split('-'); return (f.order === 'dmy' ? [d, m, y] : [m, d, y]).join('/'); };
  // One page as the site's own page would send it: what the site put in the form, and the answers up to this page.
  async function compose(form, page, visible) {
    const out = [];
    for (const el of form.querySelectorAll('input,select,textarea')) {
      if (!el.name || /^(submit|button|image)$/.test(el.type) || el.name === 'MAX_FILE_SIZE') continue;
      const holder = el.closest('.gfield'), f = holder && info.byId.get(number(holder));
      if (!holder) { out.push([el.name, el.value]); continue; }
      if (!f || f.page > page) continue;
      if (f.hidden) { if (visible.holds(f) && el.type !== 'file' && (!/^(radio|checkbox)$/.test(el.type) || el.checked)) out.push([el.name, el.value]); continue; }
      if (!visible(f)) continue;
      const value = answers[f.id] || '';
      if (el.type === 'file') { if (f.page === page && files[f.id]) out.push([el.name, await packed(files[f.id])]); }
      else if (el.type === 'radio' || el.type === 'checkbox') { if (value && el.value === value) out.push([el.name, el.value]); }
      else out.push([el.name, el.type === 'hidden' ? el.value : written(f, value)]);
    }
    return out;
  }
  const hiddenOf = (form, name) => form.querySelector(`input[name^="gform_${name}_page_number_"]`)?.value;
  function outcome(page) {
    const doc = parsed(page), done = doc.querySelector('[id^="gform_confirmation_wrapper"],[id^="gform_confirmation_message"]'), form = formIn(doc);
    if (done) return { done: clean(done) };
    const to = /gformRedirect\(\)\s*\{\s*document\.location\.href\s*=\s*(["'])(.*?)\1/.exec(page)?.[2]?.replace(/\\\//g, '/');
    if (to) return { done: '', to: /^https:\/\/([\w-]+\.)*technion\.ac\.il\//.test(to) ? to : '' };
    if (!form) return {};
    const errors = {};
    for (const el of form.querySelectorAll('.gfield_error')) errors[number(el)] = clean(el.querySelector('.validation_message')) || 'צריך לתקן.';
    const text = clean(doc.querySelector('.gform_validation_errors'));
    return { form, page: Number(hiddenOf(form, 'source')), refused: !!text || !!Object.keys(errors).length, errors, text };
  }
  const PLACE = ` אפשר לשאול במשרד אישורי הכניסה: ${OFFICE}`;
  async function send() {
    if (stage === 'sending') return;
    stage = 'sending'; said = null; step = 'פותח את הטופס של יחידת הביטחון...'; show();
    let last = false;
    try {
      const page = await ask(), fresh = read(page);
      if (fresh.print !== info.print) { info = fresh; nodes = new Map(); throw Object.assign(new Error('changed'), { changed: true }); }
      const visible = asked(info, answers), pages = Math.max(...info.fields.map((f) => f.page));
      for (let form = fresh.form, at = 1; ;) {
        const end = hiddenOf(form, 'target') === '0';
        if (end !== (at === pages)) throw new Error('not the page that was expected');
        const fields = await compose(form, at, visible);
        step = `שולח שלב ${at} מתוך ${pages}...`; show();
        last = end;
        const answer = outcome(await ask(fields));
        if (last && answer.done !== undefined) { said = { ok: true, text: 'הבקשה נשלחה ליחידת הביטחון.', more: answer.done, to: answer.to }; answers = {}; files = {}; nodes = new Map(); car = { number: '', text: '' }; about(); break; }
        if (answer.refused) { wrong = Object.fromEntries(Object.entries(answer.errors).filter(([id]) => visible(info.byId.get(id) || { hidden: true }))); said = { ok: false, text: 'יחידת הביטחון לא קיבלה את הטופס, והבקשה לא נשלחה.', more: Object.keys(wrong).length ? '' : [answer.text, ...Object.values(answer.errors)].join(' ') }; break; }
        if (!answer.form || !(answer.page > at)) throw new Error('not the next page');
        ({ form, page: at } = answer);
      }
    } catch (e) {
      console.warn('CrackPie', e);
      said = e.changed ? { ok: false, text: 'הטופס של יחידת הביטחון השתנה בינתיים, ולא נשלח כלום. התשובות שלך נשארו, וכדאי לעבור עליהן שוב.' }
        : last ? { ok: false, text: 'יחידת הביטחון לא ענתה אם הבקשה התקבלה. לפני ששולחים שוב, כדאי לבדוק אם הגיע מייל.', more: PLACE.trim() }
          : { ok: false, text: 'לא הצלחתי להשלים את הטופס מול יחידת הביטחון, והבקשה לא נשלחה. אפשר לנסות שוב.' };
    }
    stage = 'form'; step = ''; show();
    if (here()) box.said.scrollIntoView({ block: 'nearest' });
  }

  // ---- the screen ----
  const PARTS = { 3: 'מה צריך להכין', 4: 'הפרטים שלך', 5: 'הרכב', 6: 'מסמכים והערות' };
  const node = (f) => { if (!nodes.has(f.id)) { const el = control(f); el.dataset.field = f.id; nodes.set(f.id, el); } return nodes.get(f.id); };
  function marked(f) {
    const el = node(f), text = wrong[f.id];
    el.querySelector('.why')?.remove(); el.classList.toggle('bad', !!text);
    for (const x of el.querySelectorAll('input,select')) { x.setAttribute('aria-invalid', String(!!text)); x.disabled = stage === 'sending'; }
    if (text) el.append(h('small', { className: 'why' }, text));
    return el;
  }
  const FILLED = /^(radio|select|checkbox|consent|fileupload|text|email|date|html|section|textarea)$/;
  function drawForm() {
    const visible = asked(info, answers), all = info.fields.filter(visible), odd = all.find((f) => !FILLED.test(f.kind));
    if (odd) return [h('p', { className: 'notice' }, 'בטופס יש שאלה ש-CrackPie עוד לא יודע להציג, ולכן צריך למלא אותו באתר. ', h('a', { href: SITE, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחת הטופס'))];
    const consent = (f) => f.kind === 'consent' && f.page === 1, kinds = all.filter((f) => f.page < 3 && !consent(f)), out = [];
    out.push(h('section', { className: 'where' }, h('h3', {}, 'איזה תו'), h('div', { className: 'form permit' }, ...kinds.map(marked))));
    if (kinds.some((f) => f.must && !answers[f.id]) || !kinds.some((f) => f.page === 2)) return out; // everything after this depends on it
    const words = (f) => h('div', { className: 'wide words' }, ...rich(f.text[0]));
    for (const [page, name] of Object.entries(PARTS)) {
      const mine = all.filter((f) => f.page === Number(page)), last = page === '6';
      const parts = mine.filter((f) => !(last && /^(html|checkbox)$/.test(f.kind)));
      // The number of a car comes before the make and the colour, because it fills them in
      for (const plate of page === '5' ? parts.filter(isCar) : []) { parts.splice(parts.indexOf(plate), 1); parts.splice(parts.findIndex((f) => f.kind !== 'section' && info.inside.get(f.id) === info.inside.get(plate.id)), 0, plate); }
      if (parts.length) out.push(h('section', { className: 'where' }, h('h3', {}, name), page === '5' ? h('p', { className: 'soft', role: 'status' }, car.text ? `מולא לפי מאגר הרישוי: ${car.text}. כדאי לוודא שזה הרכב הנכון.` : 'היצרן והצבע מתמלאים לפי מספר הרכב, ממאגר הרישוי של משרד התחבורה.') : '',
        h('div', { className: 'form permit' }, ...parts.map((f) => (f.kind === 'html' ? words(f) : f.kind === 'section' ? h('b', { className: 'wide' }, f.name) : marked(f))))));
      if (last) out.push(h('section', { className: 'where' }, h('h3', {}, 'התנאים של יחידת הביטחון'), h('div', { className: 'terms', tabIndex: 0, role: 'group', 'aria-label': 'התנאים של יחידת הביטחון' }, ...(info.about.length ? [h('ul', {}, ...info.about.map((x) => h('li', {}, ...rich(x))))] : []), ...mine.filter((f) => f.kind === 'html').map(words)),
        h('div', { className: 'form permit' }, ...mine.filter((f) => f.kind === 'checkbox').map(marked), ...all.filter(consent).map(marked))));
    }
    const kind = kinds.at(-1), plate = all.find((f) => isCar(f) && f.page === 5), papers = all.filter((f) => files[f.id]).length;
    out.push(stage === 'form' ? h('div', { className: 'actions' }, button('המשך לאישור', onward, 'pill primary'))
      : h('div', { className: 'window' }, h('div', {}, h('b', {}, 'לשלוח את הבקשה ליחידת הביטחון?'), h('small', { dir: 'auto' }, kind.choices?.find((c) => c.value === answers[kind.id])?.name || ''),
        plate && answers[plate.id] ? h('small', {}, 'מספר רכב: ', ltr(answers[plate.id])) : '', h('small', {}, papers === 1 ? 'קובץ אחד' : `${papers} קבצים`), h('small', {}, 'הבקשה יוצאת בשמך, עם הפרטים וההתחייבויות שסימנת.')),
      h('div', { className: 'actions' }, button(stage === 'sending' ? step : 'אישור ושליחה', send, 'pill primary', { disabled: stage === 'sending', 'aria-busy': String(stage === 'sending') }), button('חזרה לעריכה', () => { stage = 'form'; show(); }, undefined, { disabled: stage === 'sending' }))));
    return out;
  }
  function show() {
    if (!box) return;
    const root = box.form.getRootNode(), was = root.activeElement, link = (name) => h('a', { className: 'pill soft-fill', href: SITE, target: '_blank', rel: 'noopener noreferrer' }, name);
    box.said.replaceChildren(...(said ? [h('div', { className: said.ok ? 'notice done' : 'notice' }, h('b', {}, said.text), said.more ? h('p', { dir: 'auto' }, said.more) : '', said.to ? h('p', {}, h('a', { href: said.to, target: '_blank', rel: 'noopener noreferrer' }, 'להמשך באתר של יחידת הביטחון')) : '')] : []));
    if (!info) {
      box.form.replaceChildren(...(state === 'loading' ? [soft('מביא את הטופס מיחידת הביטחון...')]
        : [h('p', { className: 'notice' }, state === 'away' ? 'האתר של יחידת הביטחון לא ענה. ' : 'לא הצלחתי לקרוא את הטופס של יחידת הביטחון. ', button('ניסיון נוסף', load, 'pill'), ' ', link('פתיחת הטופס'))]));
      return;
    }
    const kids = drawForm();
    box.form.replaceChildren(...kids);
    box.end = kids.at(-1);
    if (was && was !== root.activeElement && box.form.contains(was)) was.focus({ preventScroll: true });
  }
  function screen() {
    head('תו חניה', false, h('a', { className: 'pill soft-fill', href: SITE, target: '_blank', rel: 'noopener noreferrer' }, 'הטופס באתר'));
    box = { said: h('div', { role: 'status', className: 'said' }), form: h('div'), end: null };
    if (info || state === 'loading') { show(); again(); } else load();
    return [box.said, box.form, links()];
  }
  return { screen, read, asked };
};
