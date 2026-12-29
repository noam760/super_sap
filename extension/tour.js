// Five short steps for whoever opens CrackPie for the first time, and never again in this browser.
// Each step points at the thing itself on the screen. The rest waits behind until the end, or until it is skipped.
globalThis.CrackPieTour = ({ h, move, small, words, setLanguage, places, go, studies }) => {
  const HERE = 'crackpie:tour'; // the step of this tab: a page that SAP replaces in the middle goes on from it
  let box = null, at = 0, timer = 0;
  const ALL = [
    ['', 'ברוכים הבאים ל-CrackPie', () => ['כל מה שיש ל-SAP להציע לסטודנט, במקום אחד. באיזו שפה נוח לך?',
      h('div', { className: 'buttons', role: 'group', 'aria-label': 'שפה' }, ...Object.entries(words.LANGS).map(([id, [name]]) => h('button', { className: 'pill soft-fill', lang: id, 'aria-pressed': String(words.lang() === id), onclick: () => { setLanguage(id); draw(); } }, name)))]],
    ['nav', 'כל המסכים כאן', () => [small.matches ? 'הסרגל נגלל לצדדים, ובסופו "הגדרות". שם גם משנים מה מופיע בו.' : 'מה שלא מופיע בסרגל נמצא תחת "עוד". הסדר נתון לבחירתך, בכפתור "להתאמה אישית" למעלה.']],
    ['find', 'חיפוש אחד לכול', () => ['כותבים שם של קורס, מבחן, בקשה או מסך, ומגיעים ישר אליו.']],
    ['meters', 'כמה נשאר לתואר', () => [small.matches ? 'הנק"ז שהושלם מול מה שנדרש, לפי סיווג, תמיד במרחק לחיצה בסרגל.' : 'הנק"ז שהושלם מול מה שנדרש, לפי סיווג. לחיצה פותחת את הפירוט.']],
    ['', 'שום דבר לא נשלח בלי אישור', () => ['לפני רישום, ביטול או בקשה מופיע סיכום, והם נשלחים ל-SAP רק אחרי אישור. בחירת קבוצה במערכת היא תכנון בלבד.']],
  ];
  let STEPS = ALL;
  const button = (name, press, look = '') => h('button', { className: `pill ${look}`, onclick: press }, name);
  function draw() {
    STEPS = ALL.filter(([where]) => where !== 'meters' || studies()); at = Math.min(at, STEPS.length - 1); // the staff has no degree to complete
    const [, title, body] = STEPS[at], last = at === STEPS.length - 1, [first, ...more] = body();
    sessionStorage.setItem(HERE, String(at));
    const next = last ? (studies() ? button('לקורסים שלי', () => { end(); go('home'); }, 'primary') : button('סיום', end, 'primary')) : button('הבא', () => step(1), 'primary');
    box.card.replaceChildren(h('div', { 'aria-live': 'polite' }, h('small', {}, `שלב ${at + 1} מתוך ${STEPS.length}`), h('h2', {}, title), h('p', {}, first)), ...more,
      h('div', { className: 'steps' }, next, at ? button('הקודם', () => step(-1)) : '', last && !studies() ? '' : button(last ? 'סיום' : 'דילוג', end, 'later')));
    const el = places()[STEPS[at][0]];
    if (STEPS[at][0] === 'meters') el?.scrollIntoView({ block: 'nearest', inline: 'center' }); else rewind(); // a tab at the far end of the bar
    place();
    next.focus({ preventScroll: true });
  }
  const rewind = () => places().nav.querySelector('.tab')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  function step(by) { at += by; draw(); move(box.card, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); }
  // Beside what it points at, wherever there is room. The numbers of the credits come later and change the place.
  function place() {
    const el = places()[STEPS[at][0]], r = el?.getBoundingClientRect(), W = innerWidth, H = innerHeight, w = box.card.offsetWidth, tall = box.card.offsetHeight, GAP = 16;
    const seen = r && r.width && r.bottom > 0 && r.top < H, set = (x, y) => Object.assign(box.card.style, { left: `${Math.max(GAP, Math.min(x, W - w - GAP))}px`, top: `${Math.max(GAP, Math.min(y, H - tall - GAP))}px` });
    box.classList.toggle('pointing', !!seen);
    if (!seen) { set((W - w) / 2, (H - tall) / 2); return; }
    const top = Math.max(r.top, 4), bottom = Math.min(r.bottom, H - 4), left = Math.max(r.left, 4), right = Math.min(r.right, W - 4);
    Object.assign(box.ring.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
    const middle = (left + right - w) / 2;
    if (bottom + GAP + tall < H) set(middle, bottom + GAP);
    else if (top - GAP - tall > 0) set(middle, top - GAP - tall);
    else set(left > W - right ? left - GAP - w : right + GAP, top + 40);
  }
  // In every frame, so that a press never lands where the card was a moment ago.
  function follow() { if (!box?.isConnected) return; place(); timer = requestAnimationFrame(follow); }
  function start(panel) {
    if (box) return;
    at = Math.min(Number(sessionStorage.getItem(HERE)) || 0, STEPS.length - 1);
    box = h('dialog', { className: 'tour', 'aria-label': 'היכרות עם CrackPie', oncancel: (e) => { e.preventDefault(); end(); } });
    box.ring = h('div', { className: 'ring' }); box.card = h('div', { className: 'card' });
    box.append(box.ring, box.card); panel.append(box);
    box.showModal(); draw();
    follow();
  }
  function end() {
    if (!box) return false;
    cancelAnimationFrame(timer); sessionStorage.removeItem(HERE);
    rewind();
    box.close(); box.remove(); box = null;
    return true;
  }
  return { start, end, midway: () => sessionStorage.getItem(HERE) !== null };
};
