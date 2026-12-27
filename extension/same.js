// The same data on the computer and on the phone. What comes from SAP is the same by itself.
// What the student decided is kept in each browser, and SuperSap has no server, so it is
// carried by a code that the student copies here and pastes there.
// The arrangement of the screens is not in it: each device keeps its own.
globalThis.SuperSapSame = ({ h, icon, prefs, store, pack, done }) => {
  const MARK = 'supersap-mine:';
  const text = (x, max = 200) => (typeof x === 'string' ? x.slice(0, max) : '');
  const amount = (x) => (Number.isFinite(x) && x >= 0 && x <= 400 ? x : null);
  const own = (c) => !c.fromSap || (c.sapGroup && c.group !== c.sapGroup); // added here, or a switch that was not sent
  const keep = (c) => ({ id: c.id, name: c.name, points: c.points, group: c.group, key: c.key, events: c.events, sap: !!c.fromSap });

  function code() {
    const p = prefs();
    const plans = Object.fromEntries(Object.entries(p.plans).map(([s, list]) => [s, list.filter(own).map(keep)]));
    return MARK + pack({ v: 1, sorted: p.sorted, needs: p.needs, catalogue: p.catalogue, plans });
  }

  // Everything is checked: a code may arrive cut, or from someone else.
  function read(typed) {
    const [, body] = /supersap-mine:([\w-]+)/.exec(typed.replace(/\s+/g, '')) || [];
    if (!body) return null;
    let x;
    try { x = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch { return null; }
    if (x?.v !== 1) return null;
    const pairs = (o, key, value) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => key.test(k)).map(([k, v]) => [k, value(v)]).filter(([, v]) => v !== null && v !== ''));
    const course = (c) => (/^\d{8}$/.test(c?.id) ? { id: c.id, name: text(c.name), points: amount(c.points) ?? 0, group: text(c.group, 20), key: text(c.key, 60), sap: !!c.sap,
      events: (Array.isArray(c.events) ? c.events : []).map((e) => ({ type: text(e?.type), room: text(e?.room), staff: (Array.isArray(e?.staff) ? e.staff : []).map((n) => text(n)),
        times: (Array.isArray(e?.times) ? e.times : []).filter((t) => t?.day >= 0 && t.day <= 6 && /^\d\d:\d\d$/.test(t.from) && /^\d\d:\d\d$/.test(t.to)).map(({ day, from, to }) => ({ day, from, to })) })) } : null);
    return {
      sorted: pairs(x.sorted, /^\d{8}$/, (v) => (typeof v === 'string' ? text(v, 60) : v?.kind ? { kind: text(v.kind, 60), to: text(v.to, 60), n: amount(v.n) ?? 0 } : null)),
      needs: pairs(x.needs, /^.{1,60}$/, amount), catalogue: text(x.catalogue, 10),
      plans: pairs(x.plans, /^\d{4}-20[0-2]$/, (list) => (Array.isArray(list) ? list.map(course).filter(Boolean) : null)),
    };
  }

  let updated = false; // said until the student leaves the screen, whatever SAP brings meanwhile
  function take(x) {
    const p = prefs(), plans = { ...p.plans };
    for (const s of new Set([...Object.keys(plans), ...Object.keys(x.plans)])) {
      const booked = (plans[s] || []).filter((c) => c.fromSap), sent = x.plans[s] || [];
      plans[s] = [...booked.map((c) => { const w = sent.find((y) => y.id === c.id && y.sap); return w ? { ...c, group: w.group, key: w.key, events: w.events } : c; }),
        ...sent.filter((y) => !y.sap && !booked.some((c) => c.id === y.id)).map(({ sap, ...c }) => ({ ...c, fromSap: false, status: '' }))].sort((a, b) => a.id.localeCompare(b.id));
    }
    const next = { sorted: x.sorted, needs: x.needs, catalogue: x.catalogue, plans };
    Object.assign(p, next);
    store(next);
    updated = true;
    done();
  }

  function card() {
    const status = h('p', { role: 'status', className: 'soft' });
    const box = h('textarea', { 'aria-label': 'הקוד מהמכשיר השני', placeholder: 'מדביקים כאן את הקוד', dir: 'ltr', autocomplete: 'off', spellcheck: false });
    const copy = async () => {
      const mine = code();
      try { await navigator.clipboard.writeText(mine); status.textContent = 'הקוד הועתק. שולחים אותו לעצמך, ופותחים את המסך הזה במכשיר השני.'; } catch { box.value = mine; box.select(); status.textContent = 'הקוד מופיע בתיבה. מעתיקים אותו משם.'; }
    };
    const paste = () => {
      const x = read(box.value);
      if (x) take(x); else status.textContent = 'זה לא קוד שלם של SuperSap. מעתיקים אותו שוב במכשיר השני.';
    };
    return h('div', {}, updated ? h('p', { className: 'notice', role: 'status' }, 'הנתונים עודכנו לפי המכשיר השני.') : '', h('details', { className: 'more same' }, h('summary', {}, h('span', { className: 'name' }, 'אותם נתונים במחשב ובנייד'), icon('M6 9l6 6 6-6')),
      h('p', { className: 'soft' }, 'מה שמגיע מ-SAP זהה בשניהם. סיווגים, תיקוני מספרים, בחירת הקטלוג והקורסים שבתכנון נשמרים בכל מכשיר לחוד, ומעבירים אותם בקוד. הקוד לא נשלח לשום שרת של SuperSap.'),
      h('button', { className: 'pill soft-fill', onclick: copy }, 'העתקת הקוד מכאן'), box,
      h('p', { className: 'soft' }, 'העדכון מחליף את מה ששמור במכשיר הזה. סידור המסכים לא משתנה.'),
      h('button', { className: 'pill primary', onclick: paste }, 'עדכון המכשיר הזה'), status));
  }
  return { card, clear: () => { updated = false; } };
};
