// Finding the way on campus: a place is looked for by its name, faculty or number, and shown on Google Maps and on a
// map drawn here from the Technion's own data (campus-data.js), with building numbers, parking and shelters.
// What is typed is looked for here and goes nowhere. Google gets a place only after it was chosen, or the words
// themselves when the student presses to look for them there.
globalThis.CrackPiePlaces = ({ h, head, tools }) => {
  const { soft } = tools, data = CrackPieCampusData, words = CrackPieWords;
  const SVG = 'http://www.w3.org/2000/svg', OFFICIAL = 'https://experience.arcgis.com/experience/27fc08af23f646b396852c7b5b287e69/';
  const [LNG, LAT, EAST, SOUTH] = data.corner, AREA = { x: 40, y: 60, w: 1700, h: 1240 }; // metres
  const PARKING = { green: 'תווית ירוקה', both: 'תווית ירוקה או אדומה', red: 'תווית אדומה', dorm: 'חניית מעונות', far: 'חניון פריפריה', other: 'חניה אחרת או לא מסומנת' };
  const SHOW = [['parking', 'כל החניות'], ['green', 'תווית ירוקה'], ['red', 'תווית אדומה'], ['dorm', 'חניית מעונות'], ['far', 'חניון פריפריה'], ['disabled', 'חניית נכים'], ['safe', 'מקלטים ומיגוניות'], ['', 'רק בניינים']];
  const fits = (kind, want) => want === 'parking' || kind === want || (kind === 'both' && (want === 'green' || want === 'red'));

  const named = (he, en) => (words.lang() === 'he' || !en ? he : en); // the Technion gives the names in Hebrew and in English
  const about = ({ n, faculty }) => [...(n < 1000 ? [h('span', {}, 'בניין'), ` ${n}`] : []), faculty && words.lang() === 'he' ? `${n < 1000 ? ', ' : ''}${faculty}` : ''];
  const metres = (n) => new Intl.NumberFormat(words.locale(), { style: 'unit', unit: 'meter' }).format(Math.round(n / 10) * 10);
  const mark = (zone) => `\u200e${zone}`; // some are a single Hebrew letter, which alone is the name of a day in words.js
  const PLACES = [
    ...data.buildings.filter((b) => b[1]).map(([n, name, short, faculty, en, x, y, , , shelters]) => ({ id: `b${n}`, n, name, en, x, y, shelters, faculty: faculty === name ? '' : faculty, also: `${short} ${faculty}` })),
    ...data.points.map(([name, en, , x, y], i) => ({ id: `p${i}`, name, en, x, y, shelters: [], also: '' })),
    ...data.gates.map(([name, en, cars, x, y], i) => ({ id: `g${i}`, name, en, x, y, shelters: [], also: 'שער כניסה gate', gate: true, cars })),
  ];
  // Marks inside a word fall away (צ'רצ'יל is צרציל) and any other is a space. ספרייה and ספריה are the same.
  const plain = (s) => (s || '').toLowerCase().replace(/["'`׳״‘’“”]|\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/([וי])\1/g, '$1').replace(/פיזיק/g, 'פיסיק').trim();
  // A word by its sound: without the silent letters after the first one, and with one letter for those that sound the same. סנט and סנאט are the same.
  const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ', 'ט': 'ת', 'ק': 'כ', 'ז': 'ס' };
  const same = (w) => w.replace(/[ךםןףץטקז]/g, (c) => FINAL[c]), sound = (w) => same(w[0] + w.slice(1).replace(/[אהוי]/g, ''));
  const bare = (w) => (w.length > 3 && /^[הבלמוכש]/.test(w) ? w.slice(1) : ''); // "למדעי", "הסנט"
  // How many letters were missed, added, changed or swapped between two words.
  function apart(a, b) {
    let before = [], row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) {
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
      }
      before = row; row = next;
    }
    return row[b.length];
  }
  const index = PLACES.map((p) => {
    const whole = [p.name, p.en, p.also, p.n || ''].join(' '), joined = plain(whole.replace(/[-–]/g, '')); // ביו-רפואית is also one word
    const all = [...new Set(`${plain(whole)} ${joined}`.split(' '))].filter(Boolean), words = [...new Set([...all, ...all.map(bare)])].filter((w) => w.length > 2 && !/\d/.test(w));
    return { p, name: ` ${plain(`${p.name} ${p.en}`)} `, more: ` ${plain(`${p.also} ${p.n || ''}`)} ${joined} `, sounds: words.map(sound), words: words.map(same) };
  });
  const dorm = (p) => Number(/^מעו(ן|נות)( |$)/.test(p.name)); // the same word is in the names of many of them, so of equals they come last
  const literal = ({ name, more }, w) => (name.includes(` ${w}`) ? 4 : more.includes(` ${w}`) ? 3 : w.length > 2 && name.includes(w) ? 2 : w.length > 2 && more.includes(w) ? 1 : 0);
  const alike = ({ sounds }, w) => { const s = sound(w); return s.length > 2 && sounds.includes(s) ? 0.8 : s.length > 3 && sounds.some((x) => x.startsWith(s)) ? 0.6 : 0; };
  function mistyped({ words }, w) {
    if (w.length < 4 || /\d/.test(w)) return 0;
    const typed = same(w), most = w.length > 6 ? 2 : 1; // the last word may still be in the middle, so from five letters the beginning is enough
    const least = Math.min(...words.map((x) => (x.length < 3 ? 9 : Math.min(apart(typed, x), ...(w.length > 4 && x.length > w.length ? [apart(typed, x.slice(0, w.length))] : [])))));
    return least > most ? 0 : 0.5 - least / 10;
  }
  function search(typed) {
    const room = /^\s*(?:בניין\s*)?(\d{3,4})(?:\s*[-/]\s*[\wא-ת]+|\s+\d+)?\s*$/.exec(typed); // 840, or a room as SAP writes it: 840-0119
    if (room) return PLACES.filter((p) => p.n === Number(room[1]));
    const all = plain(typed).split(' ').filter(Boolean), own = all.filter((w) => !/^(בנין|הפקולטה|פקולטה|פקולטת)$/.test(w));
    const parts = own.length ? own : all; // "בניין" says nothing beside a name, but alone it is what is looked for
    if (!parts.length) return [];
    const by = (...ways) => index.map((x) => {
      let sum = x.name.startsWith(` ${parts[0]}`) ? 1 : 0;
      for (const w of parts) { const n = ways.reduce((found, way) => found || way(x, w) || (bare(w) && !(way === mistyped && /^[מוכש]/.test(w)) && way(x, bare(w)) ? Math.min(1, way(x, bare(w))) : 0), 0); if (!n) return null; sum += n; }
      return { p: x.p, sum };
    }).filter(Boolean).sort((a, b) => b.sum - a.sum || dorm(a.p) - dorm(b.p)).map((x) => x.p);
    const found = by(literal, alike);
    return found.length ? found : by(literal, alike, mistyped); // mistakes are forgiven only when nothing else was found
  }

  // ---- Google ----
  const spot = ({ x, y }) => `${(LAT - y / SOUTH).toFixed(6)},${(LNG + x / EAST).toFixed(6)}`;
  const tongue = () => ({ he: 'iw' }[words.lang()] || words.lang());
  const google = (q, form) => `https://www.google.com/maps${form === 'inside' ? `?${new URLSearchParams({ q, z: 18, hl: tongue(), output: 'embed' })}` : form === 'way' ? `/dir/?${new URLSearchParams({ api: 1, destination: q })}` : `/search/?${new URLSearchParams({ api: 1, query: q })}`}`;
  const link = (href, name, className = 'pill soft-fill') => h('a', { className, href, target: '_blank', rel: 'noopener noreferrer' }, name);

  // ---- the drawn map ----
  const shape = (tag, props = {}, ...kids) => { const el = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(props)) el.setAttribute(k, v); el.append(...kids); return el; };
  const inside = (p) => p.x > AREA.x && p.x < AREA.x + AREA.w && p.y > AREA.y && p.y < AREA.y + AREA.h; // some buildings are in the city
  let chosen = null, asked = '', typed = '', map = 'technion', layer = 'parking', box = { ...AREA, w: 1e6 }; // as wide as there is

  function drawing(choose) {
    const lots = shape('g'), marks = shape('g'), pin = shape('g', { class: 'pin' }), names = shape('g', { class: 'names' });
    const blocks = data.buildings.map((b) => shape('path', { d: b[7], class: 'block', 'data-n': b[0] }));
    const svg = shape('svg', { class: 'campus', role: 'img', 'aria-label': 'מפת הטכניון', direction: 'ltr', preserveAspectRatio: 'xMidYMid meet' },
      shape('path', { d: data.green, class: 'green' }), shape('path', { d: data.roads, class: 'road' }), lots, shape('g', {}, ...blocks), marks, names, pin);
    const label = (text, x, y, size, cls) => { const t = shape('text', { x, y, 'font-size': size, class: cls }); t.textContent = text; return t; };
    // The letters keep their size on the screen, so they are written again when the map comes closer.
    function letters() {
      const unit = box.w / (svg.clientWidth || 800), close = unit < 0.75, put = [];
      // The chosen one and then the large ones first. A number that would cover another waits until the map is closer.
      const numbers = data.buildings.filter((b) => b[1] && b[0] < 1000).sort((a, b) => (b[0] === chosen?.n) - (a[0] === chosen?.n) || b[8] - a[8])
        .filter(([, , , , , x, y]) => !put.some((p) => Math.abs(p[0] - x) < 27 * unit && Math.abs(p[1] - y) < 14 * unit) && put.push([x, y]));
      names.replaceChildren(...numbers.map((b) => label(b[0], b[5], b[6] + 4 * unit, 11 * unit, 'number')),
        ...(close ? data.parking.filter((p) => p[1] && fits(p[0], layer)).map((p) => label(mark(p[1]), p[2], p[3] + 4 * unit, 10 * unit, 'zone')) : []));
      const dot = (x, y, cls) => shape('circle', { cx: x, cy: y, r: 5 * unit, class: cls });
      marks.replaceChildren(...data.gates.map((g) => shape('rect', { x: g[3] - 6 * unit, y: g[4] - 6 * unit, width: 12 * unit, height: 12 * unit, rx: 3 * unit, class: 'gate' }, Object.assign(shape('title'), { textContent: named(g[0], g[1]) }))),
        ...(layer === 'safe' ? data.shelters.map(([x, y]) => dot(x, y, 'safe')) : layer === 'disabled' || (layer === 'parking' && close) ? data.disabled.map(([x, y]) => dot(x, y, 'disabled')) : []));
      pin.replaceChildren(...(chosen && inside(chosen) ? [shape('circle', { cx: chosen.x, cy: chosen.y, r: 16 * unit, class: 'ring' }), ...(chosen.n ? [] : [dot(chosen.x, chosen.y, 'here')])] : []));
    }
    const widest = () => Math.max(AREA.w, AREA.h * (svg.clientWidth || 800) / (svg.clientHeight || 600)); // all of it is in view
    function place() {
      const tall = (svg.clientHeight || 600) / (svg.clientWidth || 800), keep = (at, size, from, all) => (size > all ? from + (all - size) / 2 : Math.min(from + all - size, Math.max(from, at)));
      box.w = Math.min(widest(), Math.max(180, box.w)); box.h = box.w * tall;
      box.x = keep(box.x, box.w, AREA.x, AREA.w); box.y = keep(box.y, box.h, AREA.y, AREA.h);
      svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`); letters();
    }
    function zoom(by, x = box.x + box.w / 2, y = box.y + box.h / 2) { const w = Math.min(widest(), Math.max(180, box.w * by)), k = w / box.w; box.x = x - (x - box.x) * k; box.y = y - (y - box.y) * k; box.w = w; place(); }
    const point = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
    const held = new Map(); let moved = 0, start = null;
    svg.addEventListener('pointerdown', (e) => { if (e.button) return; held.set(e.pointerId, [e.clientX, e.clientY]); if (held.size === 1) { moved = 0; start = e.target; } });
    svg.addEventListener('pointermove', (e) => {
      const was = held.get(e.pointerId); if (!was) return;
      if (!e.buttons) { held.delete(e.pointerId); return; } // it was let go outside the map
      const now = [e.clientX, e.clientY], other = [...held].find(([id]) => id !== e.pointerId)?.[1];
      moved += Math.hypot(now[0] - was[0], now[1] - was[1]); held.set(e.pointerId, now);
      if (moved < 6) return;
      if (!svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId);
      if (other) { const far = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1, m = point({ clientX: (now[0] + other[0]) / 2, clientY: (now[1] + other[1]) / 2 }); zoom(far(was) / far(now), ...m); return; }
      const k = 1 / svg.getScreenCTM().a; box.x -= (now[0] - was[0]) * k; box.y -= (now[1] - was[1]) * k; place();
    });
    const drop = (e) => { if (!held.delete(e.pointerId) || e.type !== 'pointerup' || moved >= 6) return; const n = Number(start?.dataset?.n), p = n && PLACES.find((x) => x.n === n); if (p) choose(p, true); };
    svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
    svg.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, ...point(e)); }, { passive: false }); // without Ctrl the page scrolls
    function paint() {
      lots.replaceChildren(...(layer && !['disabled', 'safe'].includes(layer) ? data.parking.filter((p) => fits(p[0], layer)).map((p) => shape('path', { d: p[4], class: `lot ${p[0]}` }, Object.assign(shape('title'), { textContent: words.t(PARKING[p[0]]) + (p[1] ? ` ${p[1]}` : '') }))) : []));
      blocks.forEach((b, i) => b.classList.toggle('chosen', data.buildings[i][0] === chosen?.n)); place();
    }
    const near = (p) => { if (inside(p)) { box.w = Math.min(box.w, 480); box.h = box.w * (svg.clientHeight || 600) / (svg.clientWidth || 800); box.x = p.x - box.w / 2; box.y = p.y - box.h / 2; } paint(); };
    new ResizeObserver(() => { if (svg.isConnected && svg.clientWidth) place(); }).observe(svg);
    return { svg, paint, near, zoom, whole: () => { box = { ...AREA, w: 1e6 }; place(); } };
  }

  // The parking of each kind that is closest, in a straight line.
  function parkingNear(p) {
    const best = {};
    for (const [kind, zone, x, y] of data.parking) { if (kind === 'other') continue; const far = Math.hypot(x - p.x, y - p.y); if (far < 400 && !(best[kind]?.far <= far)) best[kind] = { kind, zone, far }; }
    return Object.values(best).sort((a, b) => a.far - b.far);
  }

  function places() {
    head('ניווט בטכניון', false, link(OFFICIAL, 'המפה של הטכניון'));
    const found = h('div', { className: 'found' }), said = h('p', { className: 'soft', role: 'status' }), card = h('div'), stage = h('div', { className: 'stage' }), under = h('div');
    const input = h('input', { type: 'search', placeholder: 'חיפוש: שם, פקולטה או מספר בניין', 'aria-label': 'חיפוש מקום בטכניון', autocomplete: 'off', enterKeyHint: 'go', value: typed, oninput: () => { typed = input.value; look(); },
      onkeydown: (e) => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); found.querySelector('.hit')?.click(); } });
    const drawn = drawing((p, stay) => choose(p, stay));
    function look() {
      const list = search(typed), text = typed.trim();
      if (!text) { found.replaceChildren(); said.textContent = ''; return; }
      said.textContent = list.length ? '' : 'המקום לא נמצא במפה של הטכניון. אפשר לחפש אותו בגוגל מפות.';
      found.replaceChildren(...list.slice(0, 7).map((p) => h('button', { className: 'hit', onclick: () => choose(p) }, h('span', {}, h('b', {}, named(p.name, p.en)), h('small', {}, ...about(p))))),
        h('button', { className: list.length ? 'pill soft-fill' : 'hit', onclick: () => { chosen = null; asked = text; map = 'google'; close(); } }, 'חיפוש בגוגל מפות: ', h('bdi', {}, text)));
    }
    function close() { typed = input.value = ''; look(); draw(); }
    function choose(p, stay) { chosen = p; asked = ''; if (!stay) map = 'google'; close(); if (map === 'technion' && !stay) drawn.near(p); }
    const pressed = (list, now, run) => list.map(([key, name]) => h('button', { className: 'chip', 'aria-pressed': String(key === now()), onclick: (e) => { for (const b of e.currentTarget.parentElement.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); run(key); } }, ['parking', 'safe', ''].includes(key) || !SHOW.some(([k]) => k === key) ? '' : h('i', { className: `lot ${key}` }), h('b', {}, name)));
    const target = () => (chosen ? spot(chosen) : `${asked}, הטכניון, חיפה`);
    function draw() {
      if (chosen) {
        const lots = parkingNear(chosen);
        card.replaceChildren(h('div', { className: 'window' }, h('div', {}, h('b', {}, named(chosen.name, chosen.en)), h('small', {}, ...about(chosen)),
          lots.length ? h('small', {}, 'חניה קרובה: ', ...lots.flatMap(({ kind, zone, far }, i) => [i ? ', ' : '', h('span', {}, PARKING[kind]), ...(zone ? [' ', h('bdi', {}, mark(zone))] : []), ` (${metres(far)})`])) : '',
          ...chosen.shelters.map(([he, en]) => h('small', {}, 'מקלט: ', h('span', {}, named(he, en))))),
        h('div', { className: 'actions' }, link(google(target(), 'way'), 'הוראות הגעה', 'pill primary'), link(google(target()), 'פתיחה בגוגל מפות'))));
      } else card.replaceChildren(asked ? h('div', { className: 'window' }, h('div', {}, h('small', {}, 'חיפוש בגוגל מפות'), h('b', {}, h('bdi', {}, asked))), h('div', { className: 'actions' }, link(google(target()), 'פתיחה בגוגל מפות', 'pill primary'))) : '');
      const outside = chosen && !inside(chosen), any = chosen || asked;
      if (map === 'google' && !any) map = 'technion';
      which.hidden = !any;
      which.replaceChildren(...pressed([['google', 'גוגל מפות'], ['technion', 'מפת הטכניון']], () => map, (key) => { map = key; draw(); if (key === 'technion' && chosen) drawn.near(chosen); which.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }));
      if (map === 'google') {
        const src = google(target(), 'inside');
        if (stage.firstChild?.src !== src) stage.replaceChildren(h('iframe', { src, title: 'גוגל מפות', referrerPolicy: 'no-referrer', allowFullscreen: true }));
        under.replaceChildren(); return;
      }
      if (stage.firstChild !== drawn.svg) stage.replaceChildren(drawn.svg, h('div', { className: 'zooms' }, h('button', { 'aria-label': 'הגדלת המפה', onclick: () => drawn.zoom(1 / 1.5) }, '+'), h('button', { 'aria-label': 'הקטנת המפה', onclick: () => drawn.zoom(1.5) }, '−'), h('button', { className: 'all', onclick: drawn.whole }, 'כל הקמפוס')));
      under.replaceChildren(h('div', { className: 'chips sift layers', role: 'group', 'aria-label': 'מה להציג' }, ...pressed(SHOW, () => layer, (key) => { layer = key; drawn.paint(); })),
        outside ? soft('הבניין הזה נמצא מחוץ לקמפוס, ולכן הוא מופיע רק בגוגל מפות.') : soft('לוחצים על בניין כדי לראות את שמו ואת החניה הקרובה. גוררים כדי לזוז.'),
        soft('נתוני החניה הם מהמפות הציבוריות של הטכניון, ועודכנו שם ב-2023. השילוט בשטח קובע.'));
      drawn.paint();
    }
    const which = h('div', { className: 'chips sift', role: 'group', 'aria-label': 'איזו מפה להציג' });
    draw(); if (typed) look();
    if (map === 'technion' && chosen) queueMicrotask(() => drawn.near(chosen));
    return [h('div', { className: 'seek' }, input), said, found, card, which, stage, under];
  }
  return { places, search };
};
