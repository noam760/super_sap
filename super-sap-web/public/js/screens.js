/* SuperSap Web – shared screen pieces and SAP actions.
   Loaded after core.js and before views.js. */
(() => {
  'use strict';

  const SS = window.SS;
  const { h, icon, ltr, num, D, DAYS, SECTIONS, state, prefs } = SS;

  const button = (name, onclick, className = 'pill soft-fill', more = {}) => h('button', { className, type: 'button', onclick, ...more }, name);
  const problem = (text, retry) => h('p', { className: 'notice' }, `${text} `, retry ? button('ניסיון נוסף', retry, 'pill') : '');
  const soft = (text) => h('p', { className: 'soft' }, text);

  /* ----------------------------- greeting --------------------------- */
  function svg(tag, attrs = {}, ...kids) {
    const el = document.createElementNS(SS.SVG, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    SS.appendKids(el, kids);
    return el;
  }

  // A small drawing in the same ink as the handwriting beside it.
  function doodle(kind) {
    const root = svg('svg', { class: 'doodle', viewBox: '0 0 124 100', 'aria-hidden': 'true' });
    if (kind === 'night') {
      root.append(
        svg('path', { class: 'moon', d: 'M80 18a31 31 0 100 58 25 25 0 010-58z' }),
        svg('path', { class: 'star', d: 'M24 24l3 7 7 3-7 3-3 7-3-7-7-3 7-3z' }),
        svg('path', { class: 'star', d: 'M101 58l2 5 5 2-5 2-2 5-2-5-5-2 5-2z' }),
        svg('path', { class: 'ray', d: 'M18 72h76' }),
        svg('path', { class: 'face', d: 'M65 40h.01M79 40h.01M68 50c4 4 9 4 13 0' })
      );
    } else {
      const low = kind === 'evening';
      const cy = low ? 60 : 43;
      root.append(
        svg('path', { class: 'ray', d: low ? 'M20 76h84' : 'M48 8v11M22 20l8 8M74 20l-8 8M12 44h11M84 44H73M26 67l8-8M70 67l-8-8' }),
        svg('circle', { class: low ? 'low' : 'sun', cx: 48, cy, r: 22 }),
        svg('path', { class: 'face', d: `M39 ${cy - 3}h.01M57 ${cy - 3}h.01M40 ${cy + 7}c5 5 11 5 16 0` }),
        low ? svg('path', { class: 'thin', d: 'M96 30c6-4 11-4 16 0M90 42c5-3 9-3 13 0' }) : svg('path', { class: 'thin', d: 'M92 31c6-5 13-5 19 0M86 44c5-4 10-4 14 0' })
      );
    }
    return root;
  }

  function hello() {
    const hour = new Date().getHours();
    const [text, kind] = hour >= 5 && hour < 12 ? ['בוקר טוב', 'morning']
      : hour >= 12 && hour < 17 ? ['צהריים טובים', 'noon']
        : hour >= 17 && hour < 21 ? ['ערב טוב', 'evening'] : ['לילה טוב', 'night'];
    const name = state.name || (state.user && (state.user.name || state.user.username)) || '';
    const { faculties = [], tracks = [] } = state.credits || {};
    return h('div', { className: 'hello' },
      h('div', { className: 'greeting' }, doodle(kind), h('b', {}, name ? `${text}, ${name}` : text)),
      faculties.length ? h('span', {}, `הפקולטה: ${faculties.join(', ')}`) : '',
      tracks.length ? h('span', {}, `מסלול הלימודים: ${tracks.join(', ')}`) : '',
      h('small', {}, 'באתר נעשה שימוש בגופן "יעל לייבושור" מתוך ',
        h('a', { href: 'https://www.ot-hayim.co.il/', target: '_blank', rel: 'noreferrer' }, 'אות.חיים'), ' מיזם הנצחה בכתב ידם.')
    );
  }

  /* ----------------------------- semesters / windows ---------------- */
  function semesterStatus() {
    return state.semError
      ? problem('לא הצלחתי לקבל את הסמסטרים מ-SAP.', () => SS.loadSemesters())
      : soft('טוען סמסטרים...');
  }

  const isChanges = (w) => /שינויים/.test(w.name || '');
  const when = (d) => SS.whenText(D(d));

  function countdown(to) {
    const box = h('span', { className: 'clock', role: 'timer', 'aria-label': 'הזמן שנותר' });
    const tick = () => {
      const left = Math.max(0, Math.floor((D(to).getTime() - Date.now()) / 1000));
      const parts = [[Math.floor(left / 86400), 'ימים'], [Math.floor(left / 3600) % 24, 'שעות'], [Math.floor(left / 60) % 60, 'דקות'], [left % 60, 'שניות']];
      box.replaceChildren(...parts.map(([n, unit]) => h('span', {}, h('b', {}, String(n).padStart(2, '0')), h('small', {}, unit))));
      if (left) return;
      clearInterval(timer);
      setTimeout(() => { if (box.isConnected && SS.render) SS.render(); }, 1200);
    };
    const timer = setInterval(() => { if (box.isConnected) tick(); else clearInterval(timer); }, 1000);
    tick();
    return box;
  }

  // The registration window that matters now: an open one, or the next.
  function period(anywhere = false) {
    if (!state.windows) return '';
    const now = Date.now();
    const mine = state.windows
      .filter((w) => anywhere || w.sem === state.semId)
      .map((w) => ({ ...w, from: D(w.from), to: D(w.to) }));
    const next = mine.filter((w) => w.to.getTime() > now)
      .sort((a, b) => (a.from.getTime() > now) - (b.from.getTime() > now) || a.from - b.from)[0];
    const semesterName = (w) => (state.sems ? (state.sems.list.find((s) => s.id === w.sem)?.name || '') : '');
    if (next) {
      const open = next.from.getTime() <= now;
      const title = [next.name, semesterName(next)].filter(Boolean).join(', ');
      if (isChanges(next) && !open) {
        return h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('p', {}, `נפתחת ב${when(next.from)}`)));
      }
      return h('div', { className: 'window' },
        h('div', {}, h('b', {}, title), h('p', {}, open ? `פתוח עד ${when(next.to)}` : `נפתח ב${when(next.from)}`)),
        h('div', {}, h('small', {}, open ? 'נסגר בעוד' : 'נפתח בעוד'), countdown(open ? next.to : next.from)),
        open && anywhere && state.sems && state.sems.list.some((s) => s.id === next.sem)
          ? button('לרישום', () => SS.navigate('register', next.sem), 'pill primary') : ''
      );
    }
    const last = mine.filter((w) => state.sems && state.sems.list.some((s) => s.id === w.sem && D(s.end).getTime() > now)).sort((a, b) => b.to - a.to)[0];
    if (!anywhere && last && !isChanges(last)) {
      return h('p', { className: 'notice' }, `הרישום${semesterName(last) ? ` ל${semesterName(last)}` : ''} נסגר. מועד תקופת השינויים עוד לא פורסם ב-SAP, וכשיפורסם הוא יופיע כאן.`);
    }
    return h('p', { className: 'notice' }, anywhere
      ? 'אין כרגע חלון רישום מתוכנן ב-SAP. כשיפורסם, תופיע כאן ספירה לאחור.'
      : 'SAP לא מציג כרגע חלון רישום לסמסטר הזה. אפשר לבנות מערכת ולשמור אותה, ולשלוח כשהרישום ייפתח.');
  }

  /* ----------------------------- credits ---------------------------- */
  function kindSummary(mine) {
    if (!state.kinds[state.semId]) return soft('מביא את סיווג הנק"ז מ-SAP...');
    const sums = new Map();
    const add = (kind, sum) => sums.set(kind, (sums.get(kind) || 0) + (Number(sum) || 0));
    for (const c of mine) {
      const parts = SS.sortedAs(c);
      if (parts) { for (const [kind, sum] of parts) add(kind, sum); continue; }
      const names = SS.kindNamesFor(c.id, state.semId);
      const kind = names.length > 1 ? SS.DEPENDS : (names[0] || c.kind || SS.UNSORTED);
      add(kind, c.points);
    }
    if (!sums.size) return '';
    return h('ul', { className: 'kinds', 'aria-label': 'נקודות זכות לפי סיווג' },
      ...[...sums].sort((a, b) => b[1] - a[1]).map(([kind, sum]) => h('li', {}, h('bdi', {}, kind), ' ', h('b', {}, h('bdi', {}, num(sum))))));
  }

  function creditBar() {
    const mine = SS.plan();
    const total = mine.reduce((n, c) => n + (Number(c.points) || 0), 0);
    return h('div', { className: 'credits' },
      h('p', {}, h('b', {}, num(total)), ' נקודות זכות'),
      h('div', { className: 'bar' }, ...mine.filter((c) => c.points).map((c) => h('span', {
        style: `flex-grow:${c.points};${SS.hue(c.id)}`, title: `${c.name}: ${num(c.points)} נק"ז`,
      }, num(c.points)))),
      kindSummary(mine));
  }

  /* ----------------------------- classification --------------------- */
  // A small form for correcting SAP's classification. A manual choice is saved in this browser.
  function sorter(c, changed, at = state.semId) {
    const box = h('div', { className: 'sorter' });
    const status = h('span', { className: 'saved', role: 'status' });
    let draft; // undefined: untouched; '' : SAP default; string or { kind, to, n }: pending
    const own = () => (draft !== undefined ? draft : prefs.sorted[c.id]);
    const sap = SS.kindOf(c.id, at);
    const othersOf = (k) => SECTIONS.filter((s) => s !== k);

    function draw() {
      const cur = own();
      const split = cur && typeof cur === 'object' ? cur : null;
      const kind = split ? split.kind : (cur || '');
      const select = h('select', { 'aria-label': `סיווג: ${c.name}`, onchange: (e) => {
        const v = e.target.value;
        if (!v) draft = '';
        else if (split) draft = { ...split, kind: v, to: split.to === v ? othersOf(v).at(-1) : split.to };
        else draft = v;
        draw();
      } }, h('option', { value: '' }, sap && sap !== SS.DEPENDS ? `${sap} (לפי SAP)` : 'בחירת סיווג'),
        ...SECTIONS.map((s) => h('option', { value: s }, s)));
      select.value = kind;

      const children = [select];
      if (draft !== undefined) {
        children.push(h('button', { className: 'pill primary', type: 'button', 'aria-label': `שמור: ${c.name}`, onclick: () => {
          const v = draft;
          if (v === '' || v === undefined) delete prefs.sorted[c.id]; else prefs.sorted[c.id] = v;
          draft = undefined;
          SS.savePrefs();
          draw();
          if (changed) changed();
        } }, 'שמור'));
      }
      children.push(status);

      if (split) {
        const rest = h('small', { className: 'rest' });
        const left = () => { rest.textContent = `היתר, ${num((Number(c.points) || 0) - (Number(split.n) || 0))} נק"ז: ${split.kind}`; };
        left();
        const max = Math.max(0.5, (Number(c.points) || 1) - 0.5);
        const nInput = h('input', { type: 'number', min: '0.5', max: String(max), step: '0.5', value: String(split.n),
          'aria-label': `נק"ז בסיווג הנוסף: ${c.name}`, oninput: (e) => {
            const n = Math.min(max, Math.max(0.5, Number(e.target.value) || 0.5));
            draft = { ...split, n };
            left();
          } });
        const toSel = h('select', { 'aria-label': `סיווג נוסף: ${c.name}`, onchange: (e) => { draft = { ...split, to: e.target.value }; draw(); } },
          ...othersOf(split.kind).map((s) => h('option', { value: s }, s)));
        toSel.value = split.to;
        children.push(
          h('button', { className: 'pill', type: 'button', 'aria-label': `ביטול הפיצול: ${c.name}`, onclick: () => {
            draft = typeof draft === 'object' ? draft.kind : (typeof prefs.sorted[c.id] === 'object' ? prefs.sorted[c.id].kind : (prefs.sorted[c.id] || ''));
            draw();
          } }, 'ביטול הפיצול'),
          h('span', { className: 'split' }, 'מתוכו', nInput, 'נק"ז', toSel, rest)
        );
      } else if (kind && (Number(c.points) || 0) > 0.5) {
        children.push(h('button', { className: 'pill', type: 'button', 'aria-label': `פיצול הנק"ז: ${c.name}`, onclick: () => {
          draft = { kind, to: othersOf(kind).at(-1), n: Math.max(0.5, Math.floor((Number(c.points) || 0) / 2)) };
          draw();
        } }, 'פיצול הנק"ז'));
      }
      status.textContent = draft === undefined && prefs.sorted[c.id] ? 'נשמר' : '';
      box.replaceChildren(...children);
    }
    draw();
    return box;
  }

  /* ----------------------------- actions ---------------------------- */
  async function refreshAfter(s = SS.sem()) {
    if (!s) return;
    await Promise.allSettled([SS.loadSemester(s, { force: true }), SS.loadKinds(s, true), SS.loadCredits(true)]);
    if (SS.render) SS.render();
  }

  const keyOf = async (s, c) => c.key || (await SS.rpc('groups', [SS.semArg(s), c.id])).find((g) => g.group === c.group)?.key;

  function registerCourse(list) {
    const s = SS.sem();
    if (!s || !list.length) return;
    const ready = [];
    const order = (notes) => {
      const look = new Set(); const out = [];
      for (const n of notes) if (n && !look.has(n)) { look.add(n); out.push(n); }
      return out;
    };
    SS.actionSheet({
      title: list.length === 1 ? `הרשמה ל${list[0].name}` : `הרשמה ל-${list.length} קורסים`,
      confirmLabel: 'הרשמה',
      intro: [
        h('ul', { className: 'plain' }, ...list.map((c) => h('li', {}, h('b', {}, c.name), `, קבוצה ${c.group || '?'}`))),
        h('p', {}, `הבקשה תישלח ל-SAP לסמסטר ${s.name}.`),
      ],
      prepare: async () => {
        ready.length = 0;
        const notes = [];
        for (const c of list) {
          try {
            const key = await keyOf(s, c);
            if (!key) throw new Error(`קבוצה ${c.group} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.`);
            const [warning, places] = await Promise.all([
              SS.rpc('checkRegister', [SS.semArg(s), c.id]),
              SS.rpc('places', [SS.semArg(s), c.id]).catch(() => ({})),
            ]);
            ready.push({ ...c, key });
            if (warning) notes.push(`${c.name}: ${warning}`);
            if (places && places[key] && places[key].free === 0) notes.push(`${c.name}: אין כרגע מקום פנוי בקבוצה ${c.group}.`);
          } catch (e) {
            if (list.length === 1) throw e;
            notes.push(`${c.name} לא יישלח: ${e.message}`);
          }
        }
        if (!ready.length) throw new Error(notes.join('\n'));
        const checks = await Promise.all(ready.map(async (c, i) => {
          const others = SS.plan().filter((o) => o.id !== c.id && !ready.slice(0, i).some((r) => r.id === o.id));
          return [...SS.hourNotes(c, others), ...(await SS.examNotes(s, c, others))];
        }));
        return order([...notes, ...checks.flat()]);
      },
      run: async () => {
        const failed = []; const notes = []; let sent = 0;
        for (const c of ready) {
          try {
            const warning = await SS.rpc('register', [SS.semArg(s), c.id, c.key]);
            sent++;
            if (warning) notes.push(`${c.name}: ${warning}`);
          } catch (e) {
            failed.push(`${c.name}: ${e.message}`);
            if (!e.sap) break; // no answer from SAP: stop instead of sending more
          }
        }
        if (failed.length) throw new Error([sent ? `נשלחו ${sent} מתוך ${ready.length}.` : '', ...failed].filter(Boolean).join('\n'));
        return notes.join(' ');
      },
      done: list.length === 1 ? `הבקשה להרשמה ל${list[0].name} נשלחה. הסטטוס מתעדכן מ-SAP.` : 'הבקשות להרשמה נשלחו. הסטטוס מתעדכן מ-SAP.',
      after: () => refreshAfter(s),
    });
  }

  function cancelCourse(c) {
    SS.actionSheet({
      title: `ביטול הרישום ל${c.name}`, confirmLabel: 'ביטול הרישום', danger: true,
      intro: [h('p', {}, `הרישום ב-SAP${c.sapGroup ? ` לקבוצה ${c.sapGroup}` : ''} יבוטל. המקום בקבוצה עלול להיתפס, ולא בטוח שאפשר יהיה לחזור.`)],
      run: () => SS.rpc('cancel', [c.request]),
      done: `הביטול של ${c.name} נשלח ל-SAP.`,
      after: () => refreshAfter(),
    });
  }

  function switchCourse(c) {
    const s = SS.sem();
    if (!s) return;
    let key = '';
    SS.actionSheet({
      title: `החלפת קבוצה ב${c.name}`, confirmLabel: 'החלפת קבוצה',
      intro: [h('p', {}, `מקבוצה ${c.sapGroup} לקבוצה ${c.group}.`)],
      prepare: async () => {
        key = await keyOf(s, c);
        if (!key) throw new Error(`קבוצה ${c.group} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.`);
        const places = await SS.rpc('places', [SS.semArg(s), c.id]).catch(() => ({}));
        const full = places && places[key] && places[key].free === 0;
        return [...(full ? [`אין כרגע מקום פנוי בקבוצה ${c.group}.`] : []),
          ...SS.hourNotes(c, SS.plan().filter((o) => o.id !== c.id))];
      },
      run: () => SS.rpc('switchGroup', [c.groupRequest, key]),
      done: `הבקשה להחלפת קבוצה ב${c.name} נשלחה ל-SAP.`,
      after: () => refreshAfter(s),
    });
  }

  function togglePin(c) {
    const s = SS.sem();
    if (!s) return;
    const old = (state.pins[s.id] || []).find((p) => p.id === c.id);
    if (old) {
      SS.actionSheet({
        title: `הסרת הנעיצה של ${c.name}`, confirmLabel: 'הסרת הנעיצה',
        intro: [h('p', {}, 'הקורס יוסר מרשימת הפריטים שנבחרו ב-SAP. הרישום לא משתנה.')],
        run: async () => { await SS.rpc('unpin', [SS.semArg(s), c.id]); return ''; },
        done: 'הנעיצה הוסרה.',
        after: () => refreshAfter(s),
      });
    } else {
      SS.actionSheet({
        title: `נעיצת ${c.name}`, confirmLabel: 'נעיצה',
        intro: [h('p', {}, 'הקורס יישמר ברשימת הפריטים שנבחרו ב-SAP. נעיצה היא לא רישום.')],
        run: async () => { await SS.rpc('pin', [SS.semArg(s), c.id]); return ''; },
        done: 'הקורס ננעץ.',
        after: () => refreshAfter(s),
      });
    }
  }

  function courseActions(c) {
    if (SS.isPast()) return '';
    const p = SS.plan().find((x) => x.id === c.id);
    const pinned = (state.pins[state.semId] || []).find((x) => x.id === c.id);
    return h('div', { className: 'actions' },
      p && p.fromSap && p.request ? button('ביטול הרישום', () => cancelCourse(p), 'pill soft-fill danger-text') : '',
      !pinned || (pinned.refs && pinned.refs.length) ? button(pinned ? 'הסרת הנעיצה' : 'נעיצה ב-SAP', () => togglePin(c)) : '',
      p && !p.fromSap ? button('הסרה מהתכנון', () => SS.removeFromPlan(c.id)) : ''
    );
  }

  // Sending the group that was chosen: a registration, or a change of the booked group.
  function sendGroup(p) {
    const make = (name, onclick) => h('button', { className: 'pill primary send', type: 'button', 'aria-label': `${name} לקבוצה ${p.group}`, onclick }, name);
    if (!p.fromSap) return make('הרשמה', () => registerCourse([p]));
    return p.sapGroup && p.group && p.group !== p.sapGroup && p.groupRequest ? make('החלפה', () => switchCourse(p)) : '';
  }

  /* ----------------------------- groups ----------------------------- */
  function groupList(c, opts = {}) {
    const semester = SS.sem();
    const past = SS.isPast(semester);
    const box = h('div', { className: 'groups' });
    let places = opts.places || {};

    const row = (g) => {
      const mine = SS.plan().find((x) => x.id === c.id);
      const chosen = mine && mine.group === g.group;
      const clash = past ? [] : SS.clashes(c.id, g.events);
      const p = places[g.key];
      const seats = h('span', { className: 'seats' });
      if (!past && p) {
        seats.classList.toggle('full', !p.free);
        seats.append(p.free ? h('b', {}, p.free === 1 ? 'מקום פנוי אחד' : `${p.free} מקומות פנויים`) : h('b', {}, 'אין מקום פנוי'), ` מתוך ${p.total}`,
          p.waiting ? `, ${p.waiting} בהמתנה` : '');
      }
      return h('div', { className: 'group' },
        h('h3', {}, `קבוצה ${g.group}`, mine && mine.fromSap && mine.sapGroup === g.group ? h('small', {}, 'רשום ב-SAP') : ''),
        h('div', { className: 'events' }, ...(g.events || []).map((e) => h('div', { className: 'event' },
          h('b', {}, e.type || ''),
          h('span', {}, ...((e.times && e.times.length) ? e.times.flatMap((t, i) => [i ? ', ' : '', `${DAYS[t.day]} `, ltr(`${t.from}-${t.to}`)]) : [e.text || 'אין שעות'])),
          h('span', {}, (e.staff || []).join(', ') || 'סגל לא פורסם')
        ))),
        clash.length ? h('span', { className: 'clash' }, `חופף עם ${clash.join(', ')}`) : '',
        past ? '' : seats,
        past ? '' : h('div', { className: 'take' },
          h('button', {
            className: chosen ? 'pill' : 'pill primary', type: 'button', disabled: chosen,
            'aria-label': `קבוצה ${g.group}: ${chosen ? 'במערכת' : 'הוספה למערכת'}`,
            onclick: () => { SS.selectGroup(c, g); if (opts.chosen) opts.chosen(); },
          }, chosen ? 'במערכת' : 'הוספה למערכת'),
          chosen ? sendGroup(mine) : ''
        )
      );
    };

    const fill = (groups) => {
      if (!groups || !groups.length) {
        box.replaceChildren(
          soft('SAP לא פרסם עדיין קבוצות לקורס בסמסטר הזה.'),
          !past && !SS.plan().some((x) => x.id === c.id)
            ? button('שמירה בתכנון', () => { SS.addToPlan(c); if (opts.chosen) opts.chosen(); })
            : ''
        );
        return;
      }
      box.replaceChildren(...groups.map(row));
    };

    const load = () => {
      if (!semester) { box.replaceChildren(soft('אין סמסטר נבחר.')); return; }
      box.replaceChildren(soft('טוען קבוצות...'));
      Promise.all([
        SS.rpc('groups', [SS.semArg(semester), c.id]),
        SS.rpc('places', [SS.semArg(semester), c.id]).catch(() => ({})),
      ]).then(([groups, found]) => {
        places = found || {};
        fill(Array.isArray(groups) ? groups : []);
      }).catch(() => {
        box.replaceChildren(h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הקבוצות מ-SAP. ',
          h('button', { className: 'pill', type: 'button', onclick: load }, 'ניסיון נוסף')));
      });
    };

    if (opts.groups) fill(opts.groups); else load();
    return box;
  }

  /* ----------------------------- course card ------------------------ */
  function kindLabelOf(c) {
    const parts = SS.sortedAs(c);
    if (parts) return parts.map(([kind, sum], i, all) => (all.length > 1 ? `${num(sum)} ${kind}` : kind)).join(' + ');
    const names = SS.kindNamesFor(c.id, state.semId);
    return names.length > 1 ? SS.DEPENDS : (names[0] || c.kind || '');
  }

  const gradeText = (list) => {
    if (!list || !list.length) return [h('span', {}, 'אין נתונים במאגר')];
    return [
      h('b', { className: 'big' }, Number(list[0].average).toFixed(1)), ` ${list[0].semester || ''}`,
      h('ul', {}, ...list.slice(0, 6).map((x) => h('li', {}, h('b', {}, Number(x.average).toFixed(1)),
        ` ${x.semester || ''}${x.kind ? `, ${x.kind}` : ''}${x.staff ? `, ${x.staff}` : ''}`))),
    ];
  };

  function courseCard(c, opts = {}) {
    const semester = SS.sem();
    const open = state.openCards.has(c.id);
    const body = h('div', { className: 'body' });
    const tag = h('span', { className: 'tag', hidden: true });
    const about = h('small');
    let loaded = false;

    const describe = () => {
      const kind = kindLabelOf(c);
      about.replaceChildren(ltr(c.id), kind ? `, ${kind}` : '', c.faculty ? `, ${c.faculty}` : '');
    };
    describe();

    const card = h('details', {
      className: 'course', open,
      ontoggle: () => {
        if (card.open) { state.openCards.add(c.id); if (!loaded) fill(); }
        else state.openCards.delete(c.id);
      },
    });

    const label = () => {
      const p = SS.plan().find((x) => x.id === c.id);
      tag.hidden = !p;
      card.classList.toggle('mine', !!p);
      card.style.cssText = p ? SS.hue(c.id) : '';
      const switching = !!(p && p.fromSap && p.sapGroup && p.group && p.group !== p.sapGroup);
      tag.textContent = p ? [
        p.fromSap ? (p.status || 'מ-SAP') : 'בתכנון',
        p.fromSap && p.sapGroup ? `קבוצה ${p.sapGroup}` : (p.group ? `קבוצה ${p.group}` : (p.fromSap && state.syncing ? 'הקבוצה נטענת' : 'לא נבחרה קבוצה')),
        switching ? `בתכנון ${p.group}` : '',
      ].filter(Boolean).join(', ') : '';
    };
    label();

    const average = opts.showAverage
      ? h('span', { className: 'avg' }, ...(typeof opts.average === 'number' ? ['ממוצע ', h('b', {}, opts.average.toFixed(1))] : ['אין ממוצע']))
      : '';

    card.append(
      h('summary', {}, h('span', { className: 'name' }, c.name, about), tag, average, h('span', { className: 'points' }, `${num(c.points)} נק"ז`), icon('M6 9l6 6 6-6')),
      body
    );

    function fill() {
      loaded = true;
      const grades = h('div', { className: 'fact' }, h('h3', {}, 'ממוצע הקורס'), 'טוען...');
      const examBox = h('div', { className: 'fact' }, h('h3', {}, 'מבחנים'), 'טוען...');
      const kindBox = h('div', { className: 'fact' }, h('h3', {}, 'סיווג הנק"ז'),
        sorter(c, () => { describe(); label(); if (SS.render) SS.render(); }, state.semId));
      body.replaceChildren(
        h('div', {}, courseActions(c)),
        h('div', { className: 'facts' }, grades, examBox, kindBox),
        h('h4', {}, 'קבוצות ושעות'),
        groupList(c, { chosen: () => { label(); if (SS.render) SS.render(); } })
      );
      const set = (el, ...kids) => el.replaceChildren(el.firstChild, ...kids);
      const failed = (el) => () => set(el, 'לא הצלחתי לטעון');
      SS.rpc('grades', [c.id]).then((g) => set(grades, ...gradeText(g))).catch(failed(grades));
      if (semester) {
        SS.rpc('exams', [SS.semArg(semester), c.id]).then((x) => {
          const data = x || {};
          set(examBox, h('ul', {},
            ...((data.mid || []).map((m) => h('li', {}, `${m.name}: `, m.day || 'לא פורסם'))),
            h('li', {}, 'מועד א: ', data.a || 'לא פורסם'),
            h('li', {}, 'מועד ב: ', data.b || 'לא פורסם')));
        }).catch(failed(examBox));
      } else {
        set(examBox, 'אין סמסטר');
      }
    }

    if (open) fill();
    return card;
  }

  /* ----------------------------- documents -------------------------- */
  function peek(name, url) {
    const dialog = document.getElementById('dialog');
    if (!dialog) return;
    const body = h('div', { className: 'page' }, soft('פותח את המסמך...'));
    const save = h('a', { className: 'pill primary', hidden: true, download: name, href: '#' }, 'הורדה');
    let blob = '';
    dialog.className = 'sheet wide';
    dialog.setAttribute('aria-label', name);
    dialog.oncancel = null;
    dialog.replaceChildren(
      h('div', { className: 'row' }, h('h2', {}, name), save, button('סגירה', SS.closeDialog, 'pill soft-fill')),
      body
    );
    dialog.showModal();
    dialog.addEventListener('close', () => {
      if (blob) URL.revokeObjectURL(blob);
      setTimeout(() => { if (body.isConnected && !dialog.open) dialog.replaceChildren(); }, 250);
    }, { once: true });
    fetch(SS.rawUrl(url), { credentials: 'same-origin' }).then(async (r) => {
      if (r.status === 401) { if (SS.onAuthLost) SS.onAuthLost(new Error('פג תוקף החיבור ל-SAP. יש להתחבר שוב.')); return; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const file = await r.blob();
      if (!dialog.open || !body.isConnected) return;
      blob = URL.createObjectURL(file);
      const kind = (file.type || '').split(';')[0];
      save.href = blob;
      save.hidden = false;
      if (kind === 'application/pdf') body.replaceChildren(h('iframe', { src: blob, title: name }));
      else if (/^image\/(png|jpeg|gif|webp)$/.test(kind)) body.replaceChildren(h('img', { src: blob, alt: name }));
      else body.replaceChildren(h('p', {}, 'אי אפשר להציג כאן קובץ מהסוג הזה, אבל אפשר להוריד אותו.'));
    }).catch(() => {
      if (dialog.open && body.isConnected) body.replaceChildren(h('p', { className: 'problem' }, 'לא הצלחתי לקבל את המסמך מ-SAP. אפשר לסגור ולנסות שוב.'));
    });
  }

  /* ----------------------------- requests --------------------------- */
  const requestClosed = (r) => /אושר|בוטל|נדח|הסתיי|נסגר/.test(r.status || '');
  const reqKey = (r) => `${r.id}:${r.code}`;

  function requestDetail(r) {
    const key = reqKey(r);
    if (!state.reqDetails.has(key)) {
      const job = SS.rpc('request', [r]).then((x) => {
        if (!x.documents || !x.documents.length) state.reqDetails.delete(key); // they may still arrive
        return x;
      }, (e) => { state.reqDetails.delete(key); throw e; });
      state.reqDetails.set(key, job);
    }
    return state.reqDetails.get(key);
  }

  function decideRequest(r, action) {
    const danger = action.code === 'IADHB';
    const isSend = action.code === 'IADH4';
    const label = isSend ? 'שליחת ההשלמה' : (action.code === 'IADHA' ? 'אישור' : (danger ? 'ביטול הבקשה' : action.name || 'שליחה'));
    const title = danger ? `ביטול הבקשה: ${r.name}` : (isSend ? 'שליחת ההשלמה' : (action.name || label));
    const text = danger ? `בקשה מספר ${r.id} תבוטל ב-SAP.`
      : isSend ? `הפעולה תישלח ל-SAP עבור בקשה מספר ${r.id}. צירוף קבצים חדשים אינו זמין בגרסת האתר.`
        : `האישור של בקשה מספר ${r.id} יישלח ל-SAP.`;
    SS.actionSheet({
      title, confirmLabel: label, danger,
      intro: [h('p', {}, text)],
      run: async () => { await SS.rpc('decide', [r, action.code]); return ''; },
      done: danger ? 'הבקשה בוטלה.' : (isSend ? 'ההשלמה נשלחה.' : 'האישור נשלח.'),
      after: async () => {
        state.reqDetails.delete(reqKey(r));
        state.requests = null;
        state.requestsError = false;
        await SS.loadRequests(true);
        if (SS.render) SS.render();
      },
    });
  }

  function requestRow(r, title) {
    const key = reqKey(r);
    const body = h('div', { className: 'body' });
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      body.replaceChildren(soft('מביא מ-SAP...'));
      requestDetail(r).then((x) => body.replaceChildren(...drawRequest(r, x)), (e) => {
        loaded = false;
        body.replaceChildren(e && e.status === 403
          ? soft('SAP לא מאפשר לצפות בפרטי הבקשה הזאת.')
          : problem('לא הצלחתי לקבל את פרטי הבקשה מ-SAP.', load));
      });
    };
    const row = h('details', {
      className: 'course', open: state.requestsOpen.has(key),
      ontoggle: () => {
        if (row.open) { state.requestsOpen.add(key); if (!body.firstChild) load(); }
        else state.requestsOpen.delete(key);
      },
    }, h('summary', {},
      h('span', { className: 'name' }, title, h('small', {},
        [r.detail, title === SS.longDate(r.at) ? '' : SS.longDate(r.at)].filter(Boolean).join(', ') || `מספר ${r.id}`)),
      h('span', { className: /נדח|בוטל/.test(r.status) ? 'state off' : 'state' }, r.status || '')), body);
    if (row.open) load();
    return row;
  }

  function drawRequest(r, x) {
    const waiting = r.code === 'IADH4';
    const docs = (x.documents || []).map((f) => h('li', {},
      h('span', { className: 'name' }, f.name),
      button('צפייה', () => peek(f.name, f.url), 'pill soft-fill', { 'aria-label': `צפייה ב${f.name}` })));
    const required = (x.required || []).map((f) => h('li', {},
      h('span', { className: 'name' }, f.name, h('small', {}, f.file || 'עוד לא צורף קובץ'), f.note ? h('small', {}, f.note) : ''),
      f.url ? button('צפייה', () => peek(f.file || f.name, f.url), 'pill soft-fill', { 'aria-label': `צפייה ב${f.name}` }) : ''));
    const actions = (x.actions || []).filter((a) => ['IADHB', 'IADHA', 'IADH4'].includes(a.code)).map((a) => {
      if (a.code === 'IADHB') return button('ביטול הבקשה', () => decideRequest(r, a), 'pill soft-fill danger-text');
      if (a.code === 'IADHA') return button(a.name || 'אישור ההחלטה', () => decideRequest(r, a), 'pill primary');
      return button('שליחת ההשלמה', () => decideRequest(r, a), 'pill primary');
    });
    return [
      x.note ? h('p', {}, x.note) : '',
      docs.length ? h('ul', { className: 'asks files' }, ...docs)
        : /אושר/.test(r.status || '') ? soft('SAP לא צירף מסמכים לבקשה הזאת.') : '',
      required.length ? h('h4', {}, 'מסמכים נדרשים') : '',
      required.length ? h('ul', { className: 'asks' }, ...required) : '',
      waiting && !required.length ? soft('אין קבצים חסרים לפי SAP.') : '',
      actions.length ? h('div', { className: 'actions' }, ...actions) : '',
      soft(`מספר הבקשה ${r.id}`),
    ].filter(Boolean);
  }

  SS.parts = {
    button, problem, soft, hello, semesterStatus, countdown, period, creditBar, kindSummary,
    sorter, courseCard, groupList, courseActions, sendGroup, requestRow, requestClosed, reqKey, peek,
    registerCourse, switchCourse,
  };
})();
