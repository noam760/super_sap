// What SAP itself writes (names of courses, sections, faculties, statuses), in the other languages.
// The screens go on working with SAP's Hebrew, because hours, statuses and the study plan are understood from it. When
// another language is chosen, the same lists are read from SAP in English too, and here each Hebrew text is matched with
// the English one of the same row. words.js asks here for whatever it does not know. What SAP has only in Hebrew stays so.
// Arabic, Russian and French are translated from the English by the browser's own translator, on the device, where there
// is one. Nothing is sent to a translation service. Without it the English is shown. The names of people are not translated.
// Exposes globalThis.CrackPieTongue.
globalThis.CrackPieTongue = (() => {
  const HEBREW = /[א-ת]/, LETTER = /[A-Za-z]/, MOST = 6000;
  const english = new Map(), asked = new Set(), people = new Set(); // people: the English names, which are not translated
  let lang = 'he', lasting = new Set(), changed = () => {}, keep = () => {};

  const ALSO = ' (או מילואים)'; // what sap.js adds to the name of two courses
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  const lines = (s) => s.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const bare = (s) => s.replace(/[\u0591-\u05C7]/g, '');
  const person = (p) => [(p.Title || '').trim() === '-' ? '' : p.Title, p.FirstName, p.LastName].map((s) => (s || '').trim()).filter(Boolean).join(' ');
  const isPerson = (x) => 'FirstName' in x && 'LastName' in x;
  const SKIP = new Set(['__metadata', 'ScheduleSummary']); // the days and hours are written by the screens themselves

  // SAP writes some of the names, and whole descriptions, in capitals only: "INTRODUCTION TO SYSTEMS PROGRAMMING".
  const SMALL = /^(a|an|and|as|at|by|for|from|in|of|on|or|the|to|with)$/, SHORT = /^([IVX]+|[A-Z]|DNA|RNA|AI|IT|VLSI|MRI|NMR|CAD|GIS|SQL|MATLAB|MOS|CMOS|RF|MBA|ODE|PDE|IOT)$/;
  function calm(en) {
    if (/[a-z]/.test(en) || !/[A-Z]{4}/.test(en)) return en;
    const long = en.length > 120; // a description is sentences, a name is a title
    let opens = true;
    return en.replace(/[A-Z][A-Z\d']*|[.!?:]/g, (w, at) => {
      if (!/[A-Z]/.test(w)) { opens = true; return w; }
      const first = opens, low = w.toLowerCase(); opens = false;
      if (/\d/.test(w) || /\d/.test(en[at - 1] || '') || (SHORT.test(w) && !(low === 'a' && !first))) return w;
      return first || (!long && !SMALL.test(low)) ? low[0].toUpperCase() + low.slice(1) : low;
    });
  }

  // ---- matching ----
  function learn(he, en, { lasts = false, human = false } = {}) {
    if (typeof he !== 'string' || typeof en !== 'string' || he.trim().length < 2 || !HEBREW.test(he) || !LETTER.test(en) || HEBREW.test(en)) return false;
    if (!human) en = calm(en);
    let fresh = false;
    for (const [from, to] of [[flat(he), flat(en)], [flat(bare(he)), flat(en)], ...(he.includes('\n') ? [[lines(he), lines(en)], [lines(bare(he)), lines(en)]] : [])]) {
      if (english.has(from)) continue; // the same Hebrew with two translations: the first one
      english.set(from, to); fresh = true;
      if (human) people.add(to);
      if (lasts && !human && from.length <= 120 && lasting.size < MOST) lasting.add(from);
    }
    return fresh;
  }
  const rowsOf = (x) => (Array.isArray(x) ? x : Array.isArray(x?.results) ? x.results : null);
  const uri = (x) => /[^/]*\(.*\)$/.exec((x?.__metadata?.uri || x?.__metadata?.id || '').split('?')[0])?.[0] || '';
  // The rows of two lists that are the same row. SAP may order them by their names, so the place in the list says nothing.
  function couples(a, b) {
    if (a.length === 1 && b.length === 1) return [[a[0], b[0]]];
    const by = (sign) => {
      const count = (all) => { const m = new Map(); for (const x of all) { const k = sign(x); m.set(k, m.has(k) ? null : x); } return m; }, there = count(b);
      return [...count(a)].filter(([k, x]) => k && x && there.get(k)).map(([k, x]) => [x, there.get(k)]);
    };
    if (a.every(uri) && b.every(uri)) { const found = by(uri); if (found.length) return found; }
    const values = (all, k) => [...new Set(all.map((x) => String(x?.[k])))].sort().join('\n');
    const ids = Object.keys(a[0] || {}).filter((k) => a.every((x) => typeof x?.[k] !== 'object' && !/[א-ת\s]/.test(String(x?.[k]))) && values(a, k) === values(b, k));
    return ids.length ? by((x) => ids.map((k) => x[k]).join('\n')) : [];
  }
  function match(he, en, how) {
    const a = rowsOf(he), b = rowsOf(en);
    if (a && b) return couples(a, b).map(([x, y]) => match(x, y, how)).some(Boolean);
    if (!he || !en || typeof he !== 'object' || typeof en !== 'object') return false;
    const human = isPerson(he);
    let fresh = human && learn(person(he), person(en), { human });
    for (const k of Object.keys(he)) {
      if (k === '__metadata' || (human && /^(Title|FirstName|LastName)$/.test(k))) continue;
      if (typeof he[k] === 'string' ? learn(he[k], en[k], how) : match(he[k], en[k], how)) fresh = true;
    }
    return fresh;
  }
  // The Hebrew that was not looked for yet. Each text is looked for once, also when SAP had no English for it.
  function unknown(x, out = []) {
    const rows = rowsOf(x);
    if (rows) rows.forEach((r) => unknown(r, out));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!SKIP.has(k)) { if (typeof v === 'string') { if (HEBREW.test(v) && !asked.has(v)) out.push(v); } else unknown(v, out); }
    return out;
  }
  function both(he, en, how) {
    unknown(he).forEach((x) => asked.add(x));
    if (!match(he, en, how)) return;
    if (how?.lasts) keep(Object.fromEntries([...lasting].map((k) => [k, english.get(k)])));
    changed();
  }

  // ---- from English to the others, by the browser ----
  let engine = null, turn = 0, busy = false, state = '';
  const done = new Map(), queue = new Set(); // English -> the chosen language
  async function prepare() {
    const mine = ++turn;
    engine?.destroy?.(); engine = null; state = ''; done.clear(); queue.clear();
    if (lang === 'he' || lang === 'en') return;
    if (!globalThis.Translator?.create) { state = 'none'; return; }
    const pair = { sourceLanguage: 'en', targetLanguage: lang };
    try {
      if ((await globalThis.Translator.availability(pair)) === 'unavailable') { if (mine === turn) state = 'none'; return; }
      const made = await globalThis.Translator.create(pair);
      if (mine !== turn) { made.destroy?.(); return; }
      engine = made; state = 'ready';
      changed(); // what is on the screen already, in English, is asked for again
      pump();
    } catch (e) {
      if (mine !== turn) return;
      state = 'none';
      // The browser brings the language for the first time only right after a press.
      if (e?.name === 'NotAllowedError' && globalThis.addEventListener) {
        const again = () => { globalThis.removeEventListener('click', again, true); if (mine === turn) prepare(); };
        globalThis.addEventListener('click', again, true);
      }
    }
  }
  async function pump() {
    if (busy || !engine) return;
    busy = true;
    try {
      while (engine && queue.size) {
        const [next] = queue, by = engine, mine = turn;
        let out = next;
        try { out = await by.translate(next); } catch { /* this one stays in English */ }
        if (mine !== turn) continue; // another language was chosen meanwhile
        queue.delete(next); done.set(next, out || next);
        if (out && out !== next) changed();
      }
    } finally { busy = false; }
  }

  // What to show for a text of SAP, or undefined. Only what is really shown is translated.
  function say(he) {
    if (lang === 'he') return undefined;
    const base = he.endsWith(ALSO) && english.get(he.slice(0, -ALSO.length)), en = base ? `${base} (or reserve duty)` : english.get(he) ?? english.get(flat(he));
    if (en === undefined || lang === 'en' || people.has(en)) return en;
    if (done.has(en)) return done.get(en);
    if (state !== 'none') { queue.add(en); pump(); }
    return en;
  }
  // The same text in the other languages, for a search. Asks for nothing.
  const also = (he) => { const en = lang === 'he' ? undefined : english.get(flat(he || '')); return en === undefined ? '' : [en, done.get(en)].filter(Boolean).join(' '); };

  function use(next) {
    if (next === lang) return;
    lang = next;
    prepare();
  }
  function start({ known = {}, onchange, onkeep }) {
    for (const [he, en] of Object.entries(known)) learn(he, en, { lasts: true });
    if (onkeep) keep = onkeep;
    if (onchange) changed = onchange;
  }
  return { use, start, say, also, both, learn, person, unknown, want: () => lang !== 'he' };
})();
