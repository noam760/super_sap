// The planned timetable and the division of the credits, the same on every device of the student. The computer shows a code, the phone or the
// tablet scans it once, and from then on a change on one arrives at the others.
// What goes out: the category chosen for a course (by its number), corrected amounts of credits, the chosen catalogue, and
// the courses that were planned here and are not booked, with the group chosen for each. Their hours come from SAP on each
// device. Never grades, the name of the student or what is booked in SAP. It is encrypted here, with a key that is only in the scanned code,
// so whoever keeps the copy (Supabase) cannot read it, and it has no sign of whose it is.
globalThis.CrackPieCloud = ({ h, icon, prefs, store, clean, current: now, merge, known, moved, dialog, small, site, redraw: soft }) => {
  const RPC = 'https://fideturuefzpyovlnpiw.supabase.co/rest/v1/rpc/';
  const API = 'sb_publishable_uAsAz07wuc2lKMFYYJip4g_5sEZgTO0'; // a public key. A copy is reached only by whoever has its own secret
  const HOME = site || 'https://crackpie.vercel.app/';
  const LINK = /#same=([\w-]{22})(?![\w-])/;
  const encoder = new TextEncoder();
  const base64 = (b) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

  // ---- the secret of 128 bits gives both the name of the copy and the key that opens it ----
  let opened = { secret: '' };
  async function keys(secret) {
    if (opened.secret === secret) return opened;
    const root = await crypto.subtle.importKey('raw', bytes(secret), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const way = (info) => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: encoder.encode(info) });
    const id = Array.from(new Uint8Array(await crypto.subtle.deriveBits(way('crackpie id'), root, 128)), (b) => b.toString(16).padStart(2, '0')).join('');
    const key = await crypto.subtle.deriveKey(way('crackpie key'), root, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return (opened = { secret, id, key });
  }
  async function lock({ id, key }, data) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: encoder.encode(id) }, key, encoder.encode(JSON.stringify(data))));
    return base64(new Uint8Array([...iv, ...body]));
  }
  async function unlock({ id, key }, text) {
    const all = bytes(text);
    return clean(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12), additionalData: encoder.encode(id) }, key, all.slice(12)))));
  }
  async function ask(name, body) {
    const r = await fetch(RPC + name, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { apikey: API, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20e3) });
    if (!r.ok) throw new Error(`${name} ${r.status}`);
    return r.status === 204 ? null : r.json();
  }

  // ---- joining: every course and every number by itself, so that changes on two devices do not cancel each other ----
  const flat = (x) => new Map([...Object.entries(x.sorted).map(([k, v]) => [`s${k}`, v]), ...Object.entries(x.needs).map(([k, v]) => [`n${k}`, v]), ...(x.catalogue ? [['c', x.catalogue]] : []),
    ...Object.entries(x.plans || {}).flatMap(([s, list]) => list.map((c) => [`p${s} ${c.id}`, c]))]);
  const text = (x) => (x?.id ? `group ${x.group}` : JSON.stringify(x)); // of a planned course only the group is a choice
  const equal = (a, b) => { const x = flat(a), y = flat(b); return x.size === y.size && [...x].every(([k, v]) => text(v) === text(y.get(k))); };
  // What changed here since the last time wins, and the rest is as it arrived. Without a last time, what arrived wins.
  function join(last, mine, theirs) {
    const [a, b, c] = [last && flat(last), flat(mine), flat(theirs)], out = { sorted: {}, needs: {}, catalogue: '', plans: {} };
    for (const k of new Set([...b.keys(), ...c.keys()])) {
      const v = !a ? c.get(k) ?? b.get(k) : text(b.get(k)) === text(a.get(k)) ? c.get(k) : b.get(k);
      if (v === undefined) continue;
      if (k === 'c') out.catalogue = v; else if (k[0] === 'p') (out.plans[k.slice(1).split(' ')[0]] ||= []).push(v); else out[k[0] === 's' ? 'sorted' : 'needs'][k.slice(1)] = v;
    }
    return out;
  }

  const on = () => !!prefs().same?.key;
  function keep(same, data) { // together, so that another tab never sees one without the other
    const next = { same, ...(data || {}) };
    Object.assign(prefs(), next);
    store(next, true);
  }
  // Takes what was joined, and gives what there is here now: a course that is booked here is not a planned one any more,
  // whatever the other device still thinks.
  function take(same, all) {
    const before = now(), plans = merge(all.plans);
    keep(same, { sorted: all.sorted, needs: all.needs, catalogue: all.catalogue, plans });
    const p = (x) => flat({ sorted: {}, needs: {}, plans: x.plans }), a = p(before), b = p(all);
    if (a.size !== b.size || [...a].some(([k, v]) => text(v) !== text(b.get(k)))) moved(); // SAP has the hours, and what became of a course that is gone
    return now();
  }
  let running = null, again = false, failed = false, timer, pushes = 0; // how many times this page saved. Each adds one to the version
  async function round(force) {
    for (let i = 0; i < 6; i++) {
      const { key: secret, version, base } = prefs().same || {};
      if (!secret) return;
      const mine = () => prefs().same?.key === secret; // disconnected meanwhile, or another student signed in
      const k = await keys(secret), got = await ask('same_pull', { p_id: k.id, p_have: version });
      if (!mine()) return;
      if (!got) { keep({ gone: true }); redraw(); return; } // every device was disconnected from one of them
      const theirs = got.body ? await unlock(k, got.body) : base;
      if (!mine()) return;
      if (prefs().same.version !== version) continue; // another tab was faster
      const bare = !theirs.plans; // written by a version that did not know of plans: it did not delete them
      if (bare) theirs.plans = base?.plans || {};
      const here = now();
      let all = join(base, here, theirs);
      const same = { key: secret, version: got.version, base: theirs };
      if (!equal(all, here)) { all = take(same, all); redraw(); } else if (got.body) keep(same);
      if (equal(all, theirs) && !force && !(bare && Object.keys(all.plans).length)) return;
      const sent = await ask('same_push', { p_id: k.id, p_body: await lock(k, all), p_base: got.version });
      if (!mine()) return;
      if (!sent.conflict) pushes++;
      if (sent.conflict) continue; // another device was faster: read it and join again
      force = false;
      keep({ key: secret, version: sent.version, base: all });
      if (equal(now(), all)) return;
    }
  }
  function sync(force) {
    if (!on() || !known()) return Promise.resolve(); // not before it is known whose data is here
    if (running) { again = true; return running; }
    running = round(force).then(() => { if (failed) { failed = false; redraw(); } }, (e) => { if (!failed) { failed = true; redraw(); } throw e; }).finally(() => { running = null; if (again) { again = false; quiet(); } });
    return running;
  }
  const quiet = () => { sync().catch(() => { /* offline: the next time brings it */ }); };
  // After a change here. What only arrived from another device is not a change.
  const touch = () => { if (!on() || equal(now(), prefs().same.base)) return; clearTimeout(timer); timer = setTimeout(quiet, 1200); };

  // ---- the screens ----
  const button = (name, onclick, className = 'pill soft-fill') => h('button', { className, onclick }, name);
  function sheet(title, ...parts) {
    const box = dialog();
    box.className = 'sheet';
    box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), ...parts);
    if (!box.open) box.showModal();
    return box;
  }
  const close = () => dialog().close();
  const NS = 'http://www.w3.org/2000/svg';
  function drawing(link) {
    const code = CrackPieQr(0, 'M'); code.addData(link); code.make();
    const n = code.getModuleCount(), svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    svg.setAttribute('viewBox', `0 0 ${n + 8} ${n + 8}`); svg.setAttribute('class', 'qr'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'קוד לסריקה'); svg.setAttribute('shape-rendering', 'crispEdges');
    path.setAttribute('d', d); svg.append(path);
    return svg;
  }

  async function show() { // on the computer
    const status = h('div', { 'aria-live': 'polite' }, h('p', { className: 'soft' }, 'מכין את הקוד...'));
    const box = sheet('חיבור נייד או טאבלט', status, h('div', { className: 'buttons' }, button('סגירה', close, 'pill')));
    try {
      if (!known()) throw new Error('not known whose data is here'); // the code would open what the student before keeps
      if (on()) await sync();
      if (!on()) {
        const secret = base64(crypto.getRandomValues(new Uint8Array(16))), k = await keys(secret), mine = now();
        const made = await ask('same_push', { p_id: k.id, p_body: await lock(k, mine), p_base: 0 });
        if (!made.version) throw new Error('not made');
        keep({ key: secret, version: made.version, base: mine });
        redraw(); touch();
      }
    } catch (e) {
      console.error('CrackPie', e);
      status.replaceChildren(h('p', { className: 'problem' }, 'לא הצלחתי להכין קוד. בודקים את החיבור לאינטרנט ומנסים שוב.'), button('ניסיון נוסף', show));
      return;
    }
    const link = `${HOME}#same=${prefs().same.key}`, qr = drawing(link), said = h('p', { role: 'status', className: 'soft' });
    status.replaceChildren(h('p', {}, 'בנייד או בטאבלט פותחים את CrackPie, נכנסים ל"הגדרות", לוחצים "חיבור למחשב" וסורקים:'), qr, said,
      h('p', { className: 'soft' }, 'הקוד פותח את מערכת השעות וחלוקת הנק"ז שלך, לכן לא שולחים אותו לאחרים.'));
    box.querySelector('.buttons').prepend(button('העתקת הקישור', async () => { try { await navigator.clipboard.writeText(link); said.textContent = 'הקישור הועתק.'; } catch { said.textContent = 'ההעתקה נחסמה. סורקים את הקוד.'; } }));
    // The device that scans saves once, and that is how it is known here
    const { version } = prefs().same, own = pushes;
    const wait = setInterval(() => {
      if (!box.open || !qr.isConnected) return clearInterval(wait);
      if (prefs().same?.version > version + pushes - own) { clearInterval(wait); status.replaceChildren(h('p', { className: 'notice' }, 'המכשיר חובר. מעכשיו מערכת השעות וחלוקת הנק"ז מתעדכנות לבד בכל המכשירים.')); return; }
      quiet();
    }, 2500);
  }

  async function connect(secret) {
    const k = await keys(secret), got = await ask('same_pull', { p_id: k.id, p_have: 0 });
    if (!got) return false;
    const theirs = await unlock(k, got.body);
    theirs.plans ||= {};
    take({ key: secret, version: got.version, base: theirs }, join(null, now(), theirs));
    redraw();
    await sync(true).catch(() => {}); // connected already: what is left goes out the next time
    return true;
  }

  let reader = null;
  const scanner = () => (reader ||= (site ? import(`${site}qr/jsqr.mjs`).then((m) => m.default) : Promise.reject(new Error('no site to bring the reader from'))).catch((e) => { reader = null; throw e; }));
  function find(read, picture, width, height) {
    const canvas = document.createElement('canvas'), scale = Math.min(1, 900 / Math.max(width, height));
    canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
    const pen = canvas.getContext('2d', { willReadFrequently: true });
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
    return LINK.exec(read(data, canvas.width, canvas.height)?.data || '')?.[1];
  }

  function scan() { // on the phone and the tablet
    const said = h('p', { role: 'status', className: 'soft' }), video = h('video', { className: 'camera', muted: true, playsInline: true, hidden: true, 'aria-label': 'המצלמה' });
    let stream = null, busy = false;
    const stop = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; video.hidden = true; };
    const take = async (secret) => {
      if (busy) return;
      busy = true; stop(); said.textContent = 'מחבר...';
      try {
        if (!(await connect(secret))) { said.textContent = 'הקוד הזה כבר לא בתוקף. פותחים קוד חדש במחשב.'; return; }
        sheet('חיבור למחשב', h('p', { className: 'notice', role: 'status' }, 'המכשיר חובר. מעכשיו מערכת השעות וחלוקת הנק"ז מתעדכנות לבד בכל המכשירים.'), h('div', { className: 'buttons' }, button('סגירה', close, 'pill primary')));
      } catch (e) { console.error('CrackPie', e); said.textContent = 'החיבור נכשל. בודקים את החיבור לאינטרנט ומנסים שוב.'; } finally { busy = false; }
    };
    const field = h('textarea', { 'aria-label': 'הקישור מהמחשב', placeholder: 'מדביקים כאן את הקישור', dir: 'ltr', hidden: true, autocomplete: 'off', spellcheck: false, oninput: () => { const [, s] = LINK.exec(field.value) || []; if (s) return take(s); } });
    const paste = async () => {
      let copied = '';
      try { copied = await navigator.clipboard.readText(); } catch { /* refused: by hand */ }
      const [, s] = LINK.exec(copied) || [];
      if (s) return take(s);
      field.hidden = false; field.focus(); said.textContent = 'לא נמצא קישור בלוח. אפשר להדביק אותו בתיבה.';
    };
    const photo = h('input', { type: 'file', accept: 'image/*', capture: 'environment', 'aria-label': 'צילום הקוד', onchange: async () => {
      const [file] = photo.files; photo.value = '';
      if (!file) return;
      said.textContent = 'קורא את הקוד...';
      const url = URL.createObjectURL(file), image = new Image();
      try {
        image.src = url; await image.decode();
        const s = find(await scanner(), image, image.naturalWidth, image.naturalHeight);
        if (s) await take(s); else said.textContent = 'לא מצאתי את הקוד בתמונה. מצלמים מקרוב, כשכל הקוד בפנים.';
      } catch (e) { console.error('CrackPie', e); said.textContent = 'לא הצלחתי לקרוא את התמונה. אפשר להעתיק את הקישור במחשב ולהדביק אותו כאן.'; } finally { URL.revokeObjectURL(url); }
    } });
    const box = sheet('חיבור למחשב', h('p', {}, 'במחשב פותחים את "הנק"ז שלי", לוחצים "חיבור נייד או טאבלט", ומכוונים את המצלמה לקוד.'), video, said, field,
      h('div', { className: 'buttons' }, h('label', { className: 'pill soft-fill photo' }, photo, 'צילום הקוד'), button('הדבקת הקישור', paste), button('סגירה', close, 'pill')));
    box.addEventListener('close', stop, { once: true });
    (async () => {
      const read = await scanner(), live = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (!box.open || !video.isConnected || busy) return live.getTracks().forEach((t) => t.stop());
      stream = live; video.srcObject = live; video.hidden = false; await video.play();
      while (stream && video.isConnected) {
        const s = video.videoWidth && find(read, video, video.videoWidth, video.videoHeight);
        if (s) return take(s);
        await new Promise((next) => setTimeout(next, 200));
      }
    })().catch((e) => { stop(); if (!busy && box.open && video.isConnected) { console.warn('CrackPie', e); said.textContent = 'המצלמה לא נפתחה כאן. אפשר לצלם את הקוד, או להעתיק את הקישור במחשב ולהדביק אותו.'; } });
  }

  function leave() {
    const said = h('p', { role: 'status', className: 'soft' });
    const alone = () => { keep({}); close(); redraw(); };
    const all = async () => {
      try { if (!known()) throw new Error('not known whose copy it is'); await ask('same_drop', { p_id: (await keys(prefs().same.key)).id }); } catch (e) { console.error('CrackPie', e); said.textContent = 'המחיקה נכשלה. בודקים את החיבור לאינטרנט ומנסים שוב.'; return; }
      alone();
    };
    sheet('ניתוק הסנכרון', h('p', {}, 'מערכת השעות וחלוקת הנק"ז שבמכשיר הזה נשארות בכל מקרה.'), said,
      h('div', { className: 'buttons' }, button('ניתוק המכשיר הזה', alone), button('ניתוק כולם ומחיקת העותק', all), button('ביטול', close, 'pill')));
  }

  const start = () => (small() ? scan() : show());
  const name = () => (small() ? 'חיבור למחשב' : on() ? 'חיבור מכשיר נוסף' : 'חיבור נייד או טאבלט');
  // The card changes by itself: the screen is not drawn again while the focus is in it, as after closing a window.
  let shown = null;
  function redraw() {
    if (shown?.isConnected) { const old = shown, inside = old.contains(old.getRootNode().activeElement); old.replaceWith(card()); if (inside) shown.querySelector('button')?.focus({ preventScroll: true }); }
    soft();
  }
  const card = () => (shown = h('div', { className: 'linked' }, h('h3', { className: 'section' }, 'אותם נתונים בכל המכשירים'),
    h('p', { className: 'soft' }, on() ? (failed ? 'השינויים האחרונים עוד לא הועברו. זה ימשיך לבד כשיהיה חיבור.' : 'המכשיר מחובר, ומערכת השעות וחלוקת הנק"ז מתעדכנות לבד.')
      : prefs().same?.gone ? 'המכשירים נותקו. מערכת השעות וחלוקת הנק"ז שכאן נשארו, ואפשר לחבר שוב.' : 'סורקים קוד פעם אחת, ומאז מערכת השעות שתכננת וחלוקת הנק"ז מתעדכנות לבד במחשב, בנייד ובטאבלט. ציונים ופרטים אישיים לא עוברים.'),
    h('div', { className: 'actions' }, on() && small() ? '' : button(name(), start), on() ? button('ניתוק', leave, 'pill') : '')));
  return { card, start, on, touch, sync: quiet };
};
