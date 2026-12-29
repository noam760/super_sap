// Making CrackPie one's own: the order of the side bar, the credit bar and the main screen,
// more screens in the side bar, and shortcuts to any screen of SAP.
// Everything is kept in this browser only: prefs.layout and prefs.links.
globalThis.CrackPieCustom = ({ h, icon, head, go, render, store, prefs, entries, sections, small, phone, parts, say, forgetFrame, startPick, studies, staff, about }) => {
  const api = CrackPieApi, links = CrackPieLinks;
  const LINK = 'M7 4h10v16l-5-4-5 4z';
  let tiles = null, tilesError = false, undo = null;
  const button = (name, onclick, className = 'pill soft-fill', more = {}) => h('button', { className, onclick, ...more }, name);

  // ---- order: the student's own first, then whatever is new since. In the main screens a new part goes to its own place ----
  const PLACED = ['home', 'start', 'today'];
  const zone = (name) => prefs().layout[name] || {};
  function arrange(name, ids, extra = []) {
    const { order = [], off = [] } = zone(name);
    const out = order.filter((id) => ids.includes(id)), fresh = ids.filter((id) => !order.includes(id) && !extra.includes(id));
    if (!out.length || !PLACED.includes(name)) out.push(...fresh);
    else for (const id of fresh) out.splice(out.indexOf(ids.slice(0, ids.indexOf(id)).findLast((x) => out.includes(x))) + 1, 0, id); // after the part that is before it
    return out.filter((id) => !off.includes(id));
  }
  function change(name, values) {
    undo = null;
    prefs().layout = { ...prefs().layout, [name]: { ...zone(name), ...values } };
    store({ layout: prefs().layout });
  }
  const without = (list = [], id) => list.filter((x) => x !== id);
  const hide = (name, id) => change(name, { off: [...without(zone(name).off, id), id], order: without(zone(name).order, id) });
  const reveal = (name, id, shown) => change(name, { off: without(zone(name).off, id), order: [...without(shown, id), id] });

  // Screens that are added only by whoever wants them. One with a tile is offered when SAP gives the student that tile.
  // Whoever does not study has only the entries that are for the staff too. Those that depend on a tile, and every screen
  // that SAP gives and CrackPie has none of its own for, are in the bars by themselves.
  const tileOf = (e) => e.tile || (!studies() && e.staffTile);
  const offered = (e) => { const tile = tileOf(e); return !tile || (tiles || []).some((t) => tile.test(t.url)); };
  const mine = () => (studies() ? entries : entries.filter((e) => e.staff && offered(e)));
  const extra = () => mine().filter((e) => e.extra && !(staff() && e.tile && offered(e))).map((e) => e.view);
  const optional = () => mine().filter((e) => e.optional && !(staff() && e.tile && offered(e))).map((e) => e.view);
  const ofStaff = () => (staff() ? offers().map((t) => ({ ...t, id: `sap:${t.url}`, icon: LINK, link: true })) : []);
  const all = () => {
    const own = mine().map((e) => ({ ...e, id: e.view })), at = studies() ? own.length : own.findIndex((e) => e.id === 'today') + 1;
    return [...own.slice(0, at), ...ofStaff(), ...own.slice(at), ...prefs().links.map((l) => ({ ...l, icon: LINK, link: true }))];
  };
  const nav = () => {
    const list = all(), ids = arrange('nav', list.map((e) => e.id), extra());
    if (ids.includes('today') && !zone('nav').order?.includes('today')) ids.unshift(...ids.splice(ids.indexOf('today'), 1)); // an order from before it was here
    return ids.map((id) => list.find((e) => e.id === id));
  };
  // The home screen: its parts, and the shortcuts in it. A small screen has an arrangement of its own.
  const QUICK = ['register', 'guests', 'requests', 'catalog'];
  const startZone = () => (small() ? 'today' : 'start'), quickZone = () => (small() ? 'quickSmall' : 'quick');
  const PARTS = () => Object.keys(parts).filter((id) => studies() || id === 'actions');
  const start = () => arrange(startZone(), PARTS());
  function quick() {
    const ids = all().map((e) => e.id), first = (studies() ? QUICK : [...ofStaff().slice(0, 6).map((e) => e.id), 'hours', 'approvals', 'guests', 'catalog', 'rooms', 'places']).filter((id) => ids.includes(id));
    const rest = ids.filter((id) => id !== 'today' && !first.includes(id));
    return pickFrom(arrange(quickZone(), [...first, ...rest], rest));
  }

  // On a small screen: a bar of its own with every screen in it, which scrolls sideways. Kept apart
  // from the side bar, so that arranging one never changes the other.
  const BAR = ['today', 'pinned', 'home', 'guests', 'register', 'catalog', 'requests', 'timetable', 'exams', 'degree'];
  const pickFrom = (ids) => { const list = all(); return ids.map((id) => list.find((e) => e.id === id)); };
  const tabs = () => { const ids = all().map((e) => e.id); return pickFrom(arrange('bar', studies() ? [...BAR, ...ids.filter((id) => !BAR.includes(id))] : ids, optional())); };
  // Until 0.29 the bar held four, and "more" the rest. Both become the one bar, in the same order.
  function joinBar() {
    const { tabs: four, menu, ...layout } = prefs().layout;
    if (!four && !menu) return;
    const ids = all().map((e) => e.id), rest = ids.filter((id) => !BAR.slice(0, 4).includes(id));
    prefs().layout = { ...layout, old: four || {} };
    const first = arrange('old', [...BAR.slice(0, 4), ...rest], rest).slice(0, 4), off = (menu?.off || []).filter((id) => !first.includes(id));
    const order = [...new Set([...first, ...(menu?.order || [])])].filter((id) => !off.includes(id));
    prefs().layout = { ...layout, bar: layout.bar || { order, off } };
    store({ layout: prefs().layout });
  }

  // ---- moving: by dragging, or with the arrow keys on the handle ----
  function movable(box, name) {
    const items = () => [...box.children].filter((x) => x.dataset.id);
    const save = () => {
      const order = items().map((x) => x.dataset.id), at = name === startZone() ? start().indexOf('actions') : -1;
      if (at >= 0) order.splice(at, 0, 'actions'); // not in the list, and it keeps its place
      change(name, { order }); if (name === 'bar') redrawNav();
    };
    box.onpointerdown = (e) => {
      const item = e.target.closest('[data-id]');
      if (!item || e.button || e.target.closest('button:not(.grip)') || (small() && !e.target.closest('.grip'))) return; // a finger on the row scrolls
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      item.classList.add('held');
      const move = (m) => {
        const over = items().find((x) => { const r = x.getBoundingClientRect(); return x !== item && m.clientX >= r.left && m.clientX <= r.right && m.clientY >= r.top && m.clientY <= r.bottom; });
        if (!over) return;
        const a = item.getBoundingClientRect(), b = over.getBoundingClientRect(), list = items();
        const later = list.indexOf(item) < list.indexOf(over);
        const beside = a.top < b.bottom - 4 && b.top < a.bottom - 4; 
        const flow = getComputedStyle(box).direction === 'rtl' ? 1 : -1, x = (m.clientX - b.left - b.width / 2) * flow;
        const past = beside ? (later ? x < 0 : x > 0) : (later ? m.clientY > b.top + b.height / 2 : m.clientY < b.top + b.height / 2);
        if (!past || over.getAnimations().length) return; // still on its way
        over[later ? 'after' : 'before'](item);
        const c = over.getBoundingClientRect(); // the neighbour glides to its new place
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) over.animate([{ transform: `translate(${b.left - c.left}px,${b.top - c.top}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.32,.72,0,1)' });
      };
      const end = () => {
        box.removeEventListener('pointermove', move);
        for (const t of ['pointerup', 'pointercancel']) box.removeEventListener(t, end);
        item.classList.remove('held');
        item.querySelector('.grip').focus({ preventScroll: true });
        save();
      };
      box.addEventListener('pointermove', move);
      for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, end);
    };
    box.onkeydown = (e) => {
      const flow = getComputedStyle(box).direction === 'rtl' ? 1 : -1;
      const step = { ArrowUp: -1, ArrowRight: -flow, ArrowDown: 1, ArrowLeft: flow }[e.key], item = e.target.closest('[data-id]');
      if (!step || !item || !e.target.classList.contains('grip')) return;
      e.preventDefault();
      const next = items()[items().indexOf(item) + step];
      if (!next) return;
      next[step > 0 ? 'after' : 'before'](item);
      e.target.focus();
      save();
    };
  }
  const grip = (name, where = '') => h('button', { className: 'grip', 'aria-label': `הזזת ${name}${where}`, title: 'גרירה, או מקשי החיצים' }, icon('M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01'));
  const drop = (name, from, onclick) => h('button', { className: 'drop', 'aria-label': `הסרת ${name} ${from}`, title: 'הסרה', onclick }, icon('M7 7l10 10M17 7L7 17'));

  function removeLink(id) {
    prefs().links = prefs().links.filter((l) => l.id !== id);
    store({ links: prefs().links });
    for (const name of ['nav', 'bar', 'quick', 'quickSmall']) if (zone(name).order) change(name, { order: without(zone(name).order, id) });
    forgetFrame(id);
  }
  const editNav = () => nav().map((e) => h('div', { className: 'entry moving', 'data-id': e.id }, grip(e.name), h('span', {}, e.name),
    drop(e.name, 'מסרגל הצד', () => { take('nav', e.id); render(); })));
  const take = (name, id) => { if (prefs().links.some((l) => l.id === id)) removeLink(id); else hide(name, id); };
  const editMeter = (name, ...inside) => h('div', { className: 'meter moving', 'data-id': name }, h('span', { className: 'tools' }, grip(name), drop(name, 'מהסרגל העליון', () => { hide('meters', name); render(); })), ...inside);

  // ---- shortcuts ----
  function addLink({ name, url }) {
    url = links.tidy(url) || url;
    if (!/^https?:\/\//i.test(url)) return false;
    const own = mine().find((e) => e.tile?.test(url)); // CrackPie has a screen of its own for it
    if (own) {
      const [name, shown] = small() ? ['bar', tabs()] : ['nav', nav()], ids = shown.map((e) => e.id);
      if (ids.includes(own.view)) return false;
      reveal(name, own.view, ids);
      return true;
    }
    if (prefs().links.some((l) => l.url === url)) return false;
    undo = null;
    prefs().links = [...prefs().links, { id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name, url }];
    store({ links: prefs().links });
    return true;
  }
  // A shortcut from before CrackPie had a screen of its own for it becomes that screen, where it was.
  function migrate() {
    joinBar();
    const old = prefs().links.map((l) => [l.id, mine().find((e) => e.tile?.test(l.url))?.view]).filter(([, to]) => to);
    if (!old.length) return;
    const to = new Map(old), layout = { ...prefs().layout }, swap = (ids) => [...new Set(ids.map((id) => to.get(id) || id))];
    const side = nav().map((e) => e.id), under = tabs().map((e) => e.id);
    for (const [name, z] of Object.entries(layout)) layout[name] = { ...z, order: swap(z.order || []), off: (z.off || []).filter((id) => !to.has(id)) };
    layout.nav = { ...layout.nav, order: swap(side) };
    layout.bar = { ...layout.bar, order: swap(under) };
    Object.assign(prefs(), { layout, links: prefs().links.filter((l) => !to.has(l.id)) });
    store({ layout, links: prefs().links });
  }
  // The application form refuses to be shown inside another page.
  const inside = (url) => new URL(url).origin === location.origin && !/\/zher_formrt/.test(url);

  // What SAP offers this student and CrackPie has no screen for. The application for studies
  // (zher_formrt) is left out: for someone who already studies it opens and closes at once.
  const COVERED = /#Modules-manage|#AcademicCourse-display|#GuestsApprovals-display|\/her_myrequest\/|\/zher_formrt/;
  // For the staff only what has a screen here is left out: a student's screen that SAP gives them is opened in SAP itself.
  const COVERED_STAFF = /#AcademicCourse-display|#GuestsApprovals-display|\/zher_formrt/;
  function offers() {
    const seen = new Set(prefs().links.map((l) => l.url));
    return (tiles || []).map((t) => ({ ...t, url: links.tidy(t.url) })).filter((t) => t.url && !(studies() ? COVERED : COVERED_STAFF).test(t.url) && !mine().some((e) => e.tile?.test(t.url)) && !seen.has(t.url) && seen.add(t.url))
      .map((t) => ({ url: t.url, name: t.name, about: 'מסך של SAP' }));
  }

  // Everything that can be in the side bar and is not: under "more" at its end, ready to open.
  function rest() {
    const ids = nav().map((e) => e.id);
    return [...all().filter((e) => !ids.includes(e.id) && offered(e)), ...(staff() ? [] : offers().map((t) => ({ ...t, id: `sap:${t.url}`, icon: LINK, link: true })))];
  }
  const link = (id) => prefs().links.find((l) => l.id === id) || [...all(), ...rest()].find((e) => e.link && e.id === id);
  const waiting = () => (tilesError ? h('button', { className: 'entry', onclick: () => { tilesError = false; askTiles(); redrawNav(); } }, 'רשימת המסכים של SAP לא נטענה. ', 'ניסיון נוסף') : tiles ? '' : h('p', { className: 'soft' }, 'מביא את רשימת המסכים מ-SAP...'));

  function homeParts() {
    const name = startZone(), off = (zone(name).off || []).filter((id) => PARTS().includes(id)), shown = quick(), ids = shown.map((e) => e.id);
    const where = quickZone(), rest = all().filter((e) => e.id !== 'today' && !ids.includes(e.id) && offered(e));
    const row = (id, title, suffix, remove) => h('li', { className: 'moving', 'data-id': id }, grip(title, suffix), h('span', { className: 'name' }, title), remove);
    const list = h('ul', { className: 'asks parts' }, ...start().filter((id) => id !== 'actions').map((id) => row(id, parts[id], small() ? '' : ' במסך הבית', drop(parts[id], 'ממסך הבית', () => { hide(name, id); render(); }))));
    const keys = h('ul', { className: 'asks parts' }, ...shown.map((e) => row(e.id, e.name, ' בקיצורים', drop(e.name, 'מהקיצורים', () => { hide(where, e.id); render(); }))));
    movable(list, name); movable(keys, where);
    return [...(PARTS().length > 1 ? [h('h3', { className: 'section' }, 'מסך הבית'), list] : []),
      off.length ? h('ul', { className: 'asks' }, ...off.map((id) => h('li', {}, h('span', { className: 'name' }, parts[id]), button('החזרה', () => { change(name, { off: without(off, id) }); render(); }, undefined, { 'aria-label': `החזרת ${parts[id]} למסך הבית` })))) : '',
      h('h3', { className: 'section', 'data-part': 'quick' }, 'עריכת הקיצורים במסך הפתיחה'), keys,
      rest.length ? h('div', { className: 'chips' }, ...rest.map((e) => button(`+ ${e.name}`, () => { reveal(where, e.id, ids); render(); }, undefined, { 'aria-label': `הוספת ${e.name} לקיצורים` }))) : ''];
  }

  // ---- the screen, on a phone ----
  const askTiles = () => { if (!tiles && !tilesError) return api.tiles().then((t) => { tiles = t; }, () => { tilesError = true; }).then(() => { if (here()) render(); else redrawNav(); }); return Promise.resolve(); };
  function customizeSmall() {
    head('התאמה אישית', false, button('סיום', () => go('today'), 'pill primary'));
    askTiles();
    const p = prefs(), bar = tabs(), off = (name) => zone(name).off || [];
    const list = (name, rows) => { const box = h('ul', { className: 'asks parts' }, ...rows); movable(box, name); return box; };
    const row = (id, name, ...more) => h('li', { className: 'moving', 'data-id': id }, grip(name), h('span', { className: 'name' }, name), ...more);
    const back = (name, id, title, where) => h('li', {}, h('span', { className: 'name' }, title), button('החזרה', () => { change(name, { off: without(off(name), id) }); render(); }, undefined, { 'aria-label': `החזרת ${title} ${where}` }));
    const inBar = bar.map((e) => e.id), hidden = all().filter((e) => off('bar').includes(e.id) && !e.optional);
    const own = mine().filter((e) => e.optional && !inBar.includes(e.view) && offered(e));
    return [
      h('p', { className: 'soft' }, phone ? 'גוררים לפי הנקודות. הכול נשמר לבד במכשיר הזה. הסידור של מסך רחב נשמר בנפרד.' : 'גוררים לפי הנקודות. הכול נשמר לבד, ולא משנה את התצוגה במסך רחב.'),
      h('h3', { className: 'section' }, 'הסרגל למטה'),
      h('p', { className: 'soft' }, 'הסרגל נגלל לצדדים. מה שלמעלה ברשימה מופיע בו ראשון.'),
      list('bar', bar.map((e) => row(e.id, e.name, drop(e.name, 'מהסרגל למטה', () => { take('bar', e.id); render(); })))),
      hidden.length ? h('ul', { className: 'asks' }, ...hidden.map((e) => back('bar', e.id, e.name, 'לסרגל למטה'))) : '',
      ...homeParts(),
      h('h3', { className: 'section' }, 'מסכים נוספים'),
      h('ul', { className: 'asks' }, ...own.map((e) => h('li', {}, h('span', { className: 'name' }, e.name, h('small', {}, e.about)), button('הוספה', () => { reveal('bar', e.view, inBar); render(); }, undefined, { 'aria-label': `הוספת ${e.name} לסרגל למטה` }))), ...(staff() ? [] : offers()).map((t) => h('li', {}, h('span', { className: 'name' }, t.name, h('small', {}, t.about)), button('הוספה', () => { addLink(t); render(); }, undefined, { 'aria-label': `הוספת ${t.name} לסרגל למטה` })))),
      tilesError ? h('p', { className: 'notice' }, 'רשימת המסכים של SAP לא נטענה. ', button('ניסיון נוסף', () => { tilesError = false; render(); }, 'pill')) : !tiles ? h('p', { className: 'soft' }, 'מביא את רשימת המסכים מ-SAP...') : '',
      h('div', { className: 'actions' }, button('בחירת קיצור מתוך SAP', startPick)),
      ...names(p),
      about(),
      counting(),
      h('div', { className: 'actions end' }, undo ? button('ביטול האיפוס', restore) : button('חזרה לברירת המחדל', () => reset(['bar', 'today', 'quickSmall'], phone))),
    ];
  }
  const counting = () => h('div', {}, h('label', { className: 'tick' }, h('input', { type: 'checkbox', checked: prefs().count, onchange: (e) => { prefs().count = e.target.checked; store({ count: e.target.checked }); } }), 'להיספר במונה היומי'),
    h('p', { className: 'soft' }, 'פעם ביום נשלח למפתחים שמישהו פתח את CrackPie, ובאיזה סוג מכשיר. לא נשלח מי, ולא שום דבר מ-SAP.'));
  const names = (p) => (p.links.length ? [h('h3', { className: 'section' }, 'שמות הקיצורים'), h('ul', { className: 'asks names' }, ...p.links.map((l) => h('li', {}, h('input', { type: 'text', value: l.name, maxLength: 60, 'aria-label': `שם הקיצור ${l.name}`,
    onchange: (e) => { l.name = e.target.value.trim() || l.name; e.target.value = l.name; store({ links: p.links }); redrawNav(); } }), h('small', {}, inside(l.url) ? 'נפתח בתוך CrackPie' : 'נפתח בלשונית חדשה'))))] : []);
  // Only the arrangement of the kind of screen in use is reset.
  function reset(zones, links) {
    const p = prefs(), old = { layout: p.layout, links: p.links };
    const next = { layout: Object.fromEntries(Object.entries(p.layout).filter(([name]) => !zones.includes(name))), links: links ? [] : p.links };
    Object.assign(p, next);
    store(next);
    undo = old;
    say('הכול חזר לברירת המחדל.');
  }
  function restore() { if (!undo) return render(); Object.assign(prefs(), undo); store(undo); undo = null; say('ההתאמה שלך חזרה.'); }

  // ---- the screen ----
  function customize() {
    if (small()) return customizeSmall();
    head('התאמה אישית', false, button('סיום', () => leave(), 'pill primary'));
    askTiles();
    const p = prefs(), shown = nav().map((e) => e.id);
    const add = (name, about, onclick, where = 'לסרגל הצד') => h('li', {}, h('span', { className: 'name' }, name, about ? h('small', {}, about) : ''), button('הוספה', onclick, undefined, { 'aria-label': `הוספת ${name} ${where}` }));
    const own = all().filter((e) => !shown.includes(e.id) && offered(e)), others = staff() ? [] : offers(); // of the staff they are all in the bar, or in own
    const rows = h('ul', { className: 'asks parts' }, ...arrange('home', Object.keys(sections)).map((id) => h('li', { className: 'moving', 'data-id': id }, grip(sections[id]), h('span', { className: 'name' }, sections[id]),
      id === 'courses' ? '' : drop(sections[id], 'ממסך הקורסים', () => { hide('home', id); render(); }))));
    movable(rows, 'home');
    const off = (name) => zone(name).off || [];
    return [
      h('p', { className: 'soft' }, 'גוררים את הכפתורים בסרגל הצד ואת הסיווגים בסרגל העליון למקום שנוח לך. איקס מסיר, ומכאן אפשר להחזיר. הכול נשמר לבד, בדפדפן הזה בלבד.'),
      h('div', { className: 'window' }, h('div', {}, h('b', {}, 'חסר לך משהו מ-SAP?'), h('small', {}, matchMedia('(pointer:coarse)').matches ? 'CrackPie יזוז הצידה. לוחצים ב-SAP על מה שרוצים, והוא יתווסף לסרגל הצד.' : 'CrackPie יזוז הצידה. ב-SAP מחזיקים Shift או Ctrl ולוחצים על מה שרוצים, והוא יתווסף לסרגל הצד בעיצוב של CrackPie.')),
        button('בחירת קיצור מ-SAP', startPick, 'pill primary')),
      ...homeParts(),
      h('h3', { className: 'section' }, 'אפשר להוסיף לסרגל הצד'),
      h('ul', { className: 'asks' }, ...own.map((e) => add(e.name, e.about || '', () => { reveal('nav', e.id, shown); render(); })),
        ...others.map((t) => add(t.name, t.about, () => { addLink(t); render(); }))),
      tilesError ? h('p', { className: 'notice' }, 'רשימת המסכים של SAP לא נטענה. ', h('button', { className: 'pill', onclick: () => { tilesError = false; render(); } }, 'ניסיון נוסף'))
        : !tiles ? h('p', { className: 'soft' }, 'מביא את רשימת המסכים מ-SAP...') : !own.length && !others.length ? h('p', { className: 'soft' }, 'הכול כבר בסרגל הצד.') : '',
      ...names(p),
      ...(studies() && off('meters').length ? [h('h3', { className: 'section' }, 'אפשר להחזיר לסרגל העליון'), h('ul', { className: 'asks' }, ...off('meters').map((name) => add(name, '', () => { change('meters', { off: without(off('meters'), name) }); render(); }, 'לסרגל העליון')))] : []),
      ...(studies() ? [h('h3', { className: 'section' }, 'מסך הקורסים'), rows] : []),
      studies() && off('home').length ? h('ul', { className: 'asks' }, ...off('home').map((id) => add(sections[id], '', () => { change('home', { off: without(off('home'), id) }); render(); }, 'למסך הקורסים'))) : '',
      about(),
      counting(),
      h('div', { className: 'actions end' }, undo ? button('ביטול האיפוס', restore) : button('חזרה לברירת המחדל', () => reset(['nav', 'meters', 'home', 'start', 'quick'], true))),
    ];
  }
  let here = () => false, redrawNav = () => {}, leave = () => go('today');
  const connect = (hooks) => { ({ here, redrawNav, leave } = hooks); };
  // Whether SAP gives this student the screen. null: not known yet.
  const fits = (view) => studies() || !entries.some((e) => e.view === view) || entries.some((e) => e.view === view && e.staff);
  const given = (view) => { const e = entries.find((x) => x.view === view); if (!fits(view)) return false; return !e?.tile || (tiles ? offered(e) : null); };
  const again = () => { if (!tiles) tilesError = false; return askTiles(); };
  return { fits, given, again, arrange, start, quick, nav, rest, link, waiting, askTiles, tabs, movable, editNav, editMeter, customize, addLink, migrate, inside, connect };
};
