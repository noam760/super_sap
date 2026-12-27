// Life on campus, outside SAP: printing and the parking permit. The facts about printing are from the students'
// association (asat.org.il), and the printers are from its list, read in December 2026. Nothing here is
// stored: a file goes to the printers from the student's own mail. In the extension that is an email in the student's
// Outlook, which outlook.js fills and sends after an approval here. Anywhere else it is the system's share window.
// The permit is ordered in permit.js, and the web version only leads to the security unit.
globalThis.SuperSapLife = ({ h, ltr, head, web, here, tools }) => {
  const { button, soft, field } = tools;
  const section = (title) => h('h3', { className: 'section' }, title);
  const link = (href, name, className = 'pill soft-fill') => h('a', { className, href, target: '_blank', rel: 'noopener noreferrer' }, name);

  // ---- printing ----
  const PRINT = 'https://www.asat.org.il/academic/contents/print/%D7%A6%D7%99%D7%9C%D7%95%D7%9D_%D7%95%D7%94%D7%93%D7%A4%D7%A1%D7%94';
  const DRIVE = 'https://technionmail-my.sharepoint.com/';
  // The address a file is sent to decides how it is printed: [address, how, agorot for a sheet]
  const WAYS = [['bws', 'A4, שחור-לבן, צד אחד', 14], ['bwd', 'A4, שחור-לבן, דו-צדדי', 14], ['color', 'A4, צבעוני, צד אחד', 120],
    ['2pbws', 'A4, שחור-לבן, 2 שקופיות בדף, צד אחד', 14], ['2pbwd', 'A4, שחור-לבן, 2 שקופיות בדף, דו-צדדי', 14], ['4pbws', 'A4, שחור-לבן, 4 שקופיות בדף, צד אחד', 14], ['4pbwd', 'A4, שחור-לבן, 4 שקופיות בדף, דו-צדדי', 14],
    ['A3bws', 'A3, שחור-לבן, צד אחד', 28], ['A3bwd', 'A3, שחור-לבן, דו-צדדי', 28], ['A3color', 'A3, צבעוני, צד אחד', 240]];
  // Place|name, by kind. The places are written as in the list, with its typing slips corrected; the names are exact.
  const PRINTERS = [['A4, שחור-לבן', '', `אווירונאוטיקה|HP9_M7S042
ארכיטקטורה, ספריה, קומה 2|HP16_M7S01Z
ארכיטקטורה, ספריה, קומה 3|HP15_M7S16C
ביו רפואה, חווה|HP26_M7S044
ביולוגיה, חווה|HP31_M7S16T
בית הסטודנט, קומה 1|HP01_M7S013
בית הסטודנט, קומה 4|HP03_M7S16F
בניין אולמן, חוות המחשבים|HP23_M7S171
בניין אולמן, נגישות|HP21_M7R1B7
בניין אולמן, פרוזדור|HP22_M7S172
בניין פיסיקה, ספריה|HP27_M7S16R
הנדסה אזרחית, בורוביץ, קומה 2|HP32_M7S139
הנדסה אזרחית, בניין רבין, ספריה, קומה 3|HP41_M7S02P
הנדסה אזרחית, בניין רבין, ספריה, קומה 3|HP33_M7S136
הנדסה כימית, חוות מחשבים|HP40_M950DC
הנדסת חשמל, בניין פישבך, קומה 4|HP13_M7S04F
הנדסת מזון, קומה 4|HP29_M7S047
הנדסה אזרחית, בניין בורוביץ, קומה 4|HP04_M7S04J
מדעי המחשב, חווה, קומה 0|HP25_M7S03N
מדעי המחשב, חווה, קומה 0|HP35_M950DK
מדעי המחשב, ספריה|HP08_M7S03B
מדעי המחשב, ספריה|HP05_M7S03X
מכונות|HP19_M7S03R
מכונות|Ricoh04_503006
מכונות, ליידי דייויס, קומה 2, חוות מחשבים|HP02_M7S03Z
ספריה ראשית, חדר צילום|HP07_M7S13P
ספריית כימיה|HP14_M7S16N
רפופורט, ספריה|HP38_M950F3
רפופורט, ספריה|HP39_M950DZ
רפופורט, פרוזדור, קומה מינוס 1|HP37_M950D4
תעשיה וניהול|HP17_M7S03G
הנדסת חשמל, ספריה|HP-12 - M7S174
הנדסת חשמל, ספריה|HP-11 - M7S173
הנדסת חשמל, מרחב לימוד|HP-30-M7S049
תעשיה וניהול, ספריה|HP18 - M7S03H
מעונות הלר|HP-36-M950DJ
מעונות מקק|HP-34-M950DT
הנדסה כימית, ספריה|HP-20-M7S16P
הנדסה כימית, ספריה|HP-28-M7S16L`],
  ['A4, צבע', 'c', 'אווירונאוטיקה|Ricoh28_A00301'],
  ['A4, משולבת, שחור-לבן', 's', `בית הסטודנט, קומה 4|RICOH02_600379
בניין אולמן, מרכז תמיכה לנגישות לימודית|RICOH05_606686
בניין אולמן, קומה 3, פרוזדור|RICOH06_605517
בניין הנדסה כימית, פרוזדור מול הספריה|RICOH11_502900
בניין פיסיקה, פרוזדור, קומה 3|RICOH09_502846
הוראת מדעים|RICOH14_605504
הנדסה אזרחית, בורוביץ, קומה 2|Ricoh33_605435
הנדסה אזרחית, בורוביץ, קומה 4|RICOH18_600402
הנדסה אזרחית, בניין רבין, ספריה, קומה 3|Ricoh20_600378
הנדסה כימית, ספריה|RICOH12_605557
חומרים|RICOH16_605898
מדעי המחשב, מול הספריה|Ricoh22_605563
מכונות, בניין קאן, קומה א, חדר ממ"ד מול הספריה|RICHO10_502996
מכונות, ליידי דייויס, קומה 4|RICOH21_605516
מעונות הלר|RICOH27_502897
מרכז גסטר|RICOH29_606077
ספריה ראשית, חדר צילום|Ricoh01_400040
ספריית כימיה|Ricoh24_606745
קדם אקדמי|RICOH15_502997
רפופורט, ספריה|RICOH25_502941
הנדסת חשמל, ספריה|RICOH-07-502946
ביו רפואה, מסדרון|RICOH 31-503004`],
  ['A4, משולבת, צבע', 'sc', `רפופורט, חוות מחשבים|RICOH23_A00243
תעשיה וניהול|RICOH 19 -A00302`],
  ['A3, משולבת, שחור-לבן', 's3', `מכונות, בניין ליידי דייויס, חוות מחשבים|TOSHIBA3_J53809
רפופורט, לובי, ליד האולם הכחול|TOSHIBA7_D18971
ארכיטקטורה, בניין אמדו, קומה 1|TOSHIBA6_J49549`],
  ['A3, משולבת, צבע', 'sc3', `הדריון|Toshiba
מכונות, ליידי דייויס, קומה 2, חוות מחשבים|TOSHIBA2_J50350
הנדסה אזרחית, בניין בורוביץ, קומה 4|TOSHIBA4_J50315
ספריה ראשית, חדר צילום|TOSHIBA1_J50320
ארכיטקטורה, חוות מחשבים|TOSHIBA5_J50308`]]
    .flatMap(([kind, can, list]) => list.split('\n').map((line) => { const [place, name] = line.split('|'); return { kind, can, place, name }; }))
    .sort((a, b) => a.place.localeCompare(b.place, 'he'));
  const CAN = [['', 'הכול'], ['c', 'צבע'], ['s', 'סריקה וצילום'], ['3', 'A3']];
  let way = WAYS[0][0], id = '', sought = '', can = '', files = [], asked = false, sure = '', field9 = null; // in the memory of the page only
  let approving = false, mail = null, redraw = () => {}; // mail: { to, subject, files, state }, the last one that was approved
  const MOST = 20; // megabytes. Above this Outlook turns attachments into links
  const NOW = {
    open: 'Outlook נפתח בחלון קטן. אם הוא מבקש להתחבר, מתחברים שם, והמייל ימשיך לבד.', filling: 'מצרף את הקבצים ב-Outlook...', pressed: 'שולח...',
    sent: 'המייל נשלח. עכשיו אפשר לשחרר את ההדפסה במדפסת.', stuck: 'לא הצלחתי לשלוח לבד. המייל פתוח בחלון של Outlook: בודקים שם את הנמען, הנושא והקבצים, ולוחצים על "שלח".',
    closed: 'החלון של Outlook נסגר לפני שהמייל יצא. אם לא שלחת אותו שם, הוא לא נשלח.', failed: 'לא הצלחתי לפתוח את Outlook, ולא נשלח כלום.',
  };
  const packed = (f) => new Promise((done, failed) => { const r = new FileReader(); r.onload = () => done({ name: f.name, type: f.type, data: r.result.slice(r.result.indexOf(',') + 1) }); r.onerror = () => failed(r.error); r.readAsDataURL(f); });
  if (!web) chrome.runtime.onMessage.addListener((m, sender, reply) => {
    if (m.type === 'supersap:mail-now' && mail) { mail.state = m.state; if (m.state === 'sent') { files = []; mail.files = []; } if (here()) redraw(); }
    if (m.type !== 'supersap:mail-files' || !mail) return;
    Promise.all(mail.files.map(packed)).then((all) => reply({ to: mail.to, subject: mail.subject, files: all }), () => reply(null));
    return true;
  });
  const same = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

  function print() {
    head('הדפסות', false);
    const about = h('div', { className: 'window' }), list = h('div'), chosen = h('div'), said = h('p', { role: 'status', className: 'soft' });
    const address = () => `print.${way}@campus.technion.ac.il`;
    const copy = async (text, done, still = () => true) => { let note = done; try { await navigator.clipboard.writeText(text); } catch { note = 'ההעתקה נחסמה. אפשר לסמן ולהעתיק.'; } if (still()) said.textContent = note; };
    // The share window of the phone or the computer opens the mail with the files in it. It cannot be told the address,
    // so that is copied. A mail that is opened by a link has the address and the subject, and cannot have files.
    // On a phone there is no third way. An iPhone or an iPad has only the mail with the address, and the files are added in it;
    // elsewhere the student chooses between the two, and reads what is left to do before the mail covers it.
    const apple = web && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)); // an iPad says it is a Mac
    const carries = () => !!navigator.canShare?.({ files: files.length ? files : [new File(['x'], 'x.pdf', { type: 'application/pdf' })] });
    const ready = (bare) => {
      if (!bare && !files.length) { said.textContent = 'קודם מצרפים קובץ.'; pick.focus(); return false; }
      if (!/^\d{9}$/.test(id)) { said.textContent = 'מספר תעודת הזהות הוא 9 ספרות, כולל ספרת הביקורת.'; number.focus(); return false; }
      // A number that the Technion gave in place of an ID may fail the check, so it only warns, once.
      if (!SuperSapApi.validId(id) && sure !== id) { sure = id; said.textContent = 'ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על שליחה.'; number.focus(); return false; }
      return true;
    };
    const byMail = () => { location.href = `mailto:${address()}?subject=${id}`; said.textContent = 'אם נפתח מייל, הכתובת והנושא כבר בו, ונשאר לצרף את הקבצים ולשלוח. אם לא נפתח, שולחים מהתיבה שלך אל הכתובת שלמעלה, ובנושא רק תעודת הזהות.'; };
    const share = () => {
      if (!ready()) return;
      const what = { files, title: id };
      if (!navigator.canShare?.(what)) { byMail(); return; }
      let refused = false;
      copy(address(), 'הכתובת הועתקה. בוחרים את אפליקציית המייל, מדביקים בשדה "אל", מוודאים שבנושא כתוב רק מספר תעודת הזהות, ושולחים.', () => !refused);
      navigator.share(what).catch((e) => { if (e.name !== 'AbortError') { refused = true; byMail(); } });
    };
    const send = () => {
      if (!ready()) return;
      if (files.reduce((n, f) => n + f.size, 0) > MOST * 2 ** 20) { said.textContent = `הקבצים גדולים מדי למייל אחד. אפשר עד ${MOST} מגה-בייט.`; return; }
      approving = true; mail = null; show(); about.querySelector('button').focus();
    };
    const approve = async () => {
      approving = false; mail = { to: address(), subject: id, files: [...files], state: 'open' }; show();
      const answer = await chrome.runtime.sendMessage({ type: 'supersap:mail-open', to: mail.to }).catch(() => null);
      if (!answer || answer.error) { mail.state = 'failed'; show(); }
    };
    const back = () => { if (approving) { approving = false; show(); } };
    const show = redraw = () => {
      if (mail) said.textContent = NOW[mail.state];
      const price = WAYS.find(([x]) => x === way)[2];
      if (approving) about.replaceChildren(h('div', {}, h('b', {}, 'לשלוח את המייל להדפסה?'), h('small', {}, 'מ: ', 'התיבה שלך ב-Outlook של הטכניון'), h('small', {}, 'אל: ', ltr(address())), h('small', {}, 'נושא: ', ltr(id)), h('small', {}, files.length === 1 ? 'קובץ אחד' : `${files.length} קבצים`)),
        h('div', { className: 'actions' }, button('אישור ושליחה', approve, 'pill primary'), button('חזרה לעריכה', back)));
      else about.replaceChildren(h('div', {}, h('small', {}, 'אל'), h('b', {}, ltr(address())), h('small', {}, price < 100 ? `${price} אגורות לדף` : `${(price / 100).toFixed(2)} ש"ח לדף`)),
        apple ? h('div', { className: 'ways' }, button('פתיחת מייל להדפסה', () => { if (ready(true)) byMail(); }, 'pill primary'), h('small', {}, 'המייל נפתח עם הנמען והנושא. אחרי שהוא נפתח, מוסיפים בו את הקבצים להדפסה ושולחים.'))
          : web ? h('div', { className: 'ways' }, button('מייל עם הנמען', () => { if (ready(true)) byMail(); }, 'pill primary'), h('small', {}, 'הנמען והנושא כבר כתובים. את הקובץ מצרפים במייל עצמו.'),
          ...(carries() ? [button('מייל עם הקובץ', share), h('small', {}, 'הקובץ כבר מצורף. הכתובת מועתקת, ובמייל מדביקים אותה בשדה "אל".'), h('small', {}, 'הטלפון לא מאפשר לאתר לפתוח מייל שיש בו גם נמען וגם קובץ.')] : [])) : '',
        h('div', { className: 'actions' }, ...(web ? [] : [button('שליחה להדפסה', send, 'pill primary'), button('שליחה ממייל אחר', share)]), button('העתקת הכתובת', () => copy(address(), 'הכתובת הועתקה.'))));
      chosen.replaceChildren(files.length ? h('ul', { className: 'asks attached' }, ...files.map((f) => h('li', {}, h('span', { className: 'name' }, h('bdi', {}, f.name)), button('הסרה', () => { files = files.filter((x) => x !== f); approving = false; mail = null; said.textContent = ''; show(); pick.focus(); }, undefined, { 'aria-label': `הסרת ${f.name}` })))) : '');
    };
    const input = h('input', { type: 'file', multiple: true, hidden: true, onchange: () => { files = [...files, ...[...input.files].filter((f) => !files.some((x) => same(x, f)))]; input.value = ''; said.textContent = ''; approving = false; mail = null; show(); } });
    const pick = button('צירוף קבצים', () => input.click());
    const number = h('input', { type: 'text', inputMode: 'numeric', maxLength: 12, autocomplete: 'off', dir: 'ltr', value: id, 'aria-label': 'מספר תעודת זהות', oninput: () => { id = number.value.replace(/\D/g, ''); said.textContent = ''; mail = null; back(); } });
    field9 = number; // the one that is on the screen when SAP answers
    // SAP usually has it. If not, it is typed.
    if (!id && !asked) { asked = true; SuperSapApi.identity().then((x) => { if (!id && x) { id = x; field9.value = id; } }, () => { asked = false; }); }
    const draw = () => {
      const words = sought.trim().toLowerCase().split(/\s+/).filter(Boolean), found = PRINTERS.filter((p) => p.can.includes(can) && words.every((w) => `${p.place} ${p.name}`.toLowerCase().includes(w)));
      list.replaceChildren(h('p', { className: 'soft', role: 'status' }, found.length === 1 ? 'מדפסת אחת' : `${found.length} מדפסות`),
        found.length ? h('ul', { className: 'asks' }, ...found.map((p) => h('li', {}, h('span', { className: 'name' }, h('bdi', {}, p.place), h('small', {}, ltr(p.name))), h('span', { className: 'state' }, p.kind)))) : '');
    };
    const kinds = h('div', { className: 'chips sift', role: 'group', 'aria-label': 'סוג המדפסת' }, ...CAN.map(([key, name]) => h('button', { className: 'chip', 'aria-pressed': String(key === can), onclick: (e) => {
      can = key; for (const b of kinds.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); draw(); } }, h('b', {}, name))));
    const choice = h('select', { 'aria-label': 'איך להדפיס', onchange: () => { way = choice.value; approving = false; mail = null; said.textContent = ''; show(); } }, ...WAYS.map(([key, name]) => h('option', { value: key }, name)));
    choice.value = way;
    show(); draw();
    return [
      h('div', { className: 'form' }, field('איך להדפיס', choice),
        field('מספר תעודת זהות', number)),
      ...(apple ? [] : [h('div', { className: 'actions' }, pick, input), chosen]),
      about, said,
      soft('המייל יוצא מהתיבה שלך, ובמדפסת מזהים אותו לפי תעודת הזהות שבנושא. SuperSap לא שומר אותה ולא את הקבצים.'),
      section('במדפסת'),
      h('ol', { className: 'howto' }, h('li', {}, 'בוחרים בשחרור להדפסה.'), h('li', {}, 'מקלידים את מספר תעודת הזהות, ובוחרים את הקובץ.'), h('li', {}, 'משלמים במדפסת, בכרטיס הסטודנט או בכרטיס אשראי.')),
      h('div', { className: 'actions' }, link('https://campus-print.cc.technion.ac.il:7181', 'טעינת כרטיס הסטודנט'), link(`${DRIVE}:b:/g/personal/campus_asat_technion_ac_il/EYTte5k73mVCuyfdo9hUncYBO0Qz8WsPwjCFndVg_3ENxA?e=V4zVXp`, 'הדפסה מאפליקציית הטכניון'), link(PRINT, 'הדף של אס"ט')),
      section('איפה מדפיסים'),
      h('div', { className: 'seek' }, h('input', { type: 'search', placeholder: 'חיפוש לפי בניין או פקולטה', 'aria-label': 'חיפוש מדפסת', value: sought, oninput: (e) => { sought = e.target.value; draw(); } })),
      kinds, list,
      section('משהו לא עובד?'),
      soft('נגמר הנייר, חיוב שגוי או בעיה בטעינה: פונים לחברת מפעיל.'),
      h('div', { className: 'actions' }, h('a', { className: 'pill soft-fill', href: 'tel:039183355' }, ltr('03-9183355')), h('a', { className: 'pill soft-fill', href: 'mailto:info@mafil.co.il' }, ltr('info@mafil.co.il'))),
    ];
  }

  // ---- the parking permit ----
  // For the web version, which cannot send the form of the security unit: only the way to it.
  const SECURITY = 'https://bitahon.technion.ac.il/', SERVICES = `${SECURITY}%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D/`;
  const links = () => h('ul', { className: 'asks' },
    ...[['איזה תו מגיע לי?', 'לבדוק לפני שמזמינים', `${SERVICES}%D7%90%D7%99%D7%96%D7%94-%D7%AA%D7%95-%D7%9E%D7%92%D7%99%D7%A2-%D7%9C%D7%99/`],
      ['יצירת קשר', 'טלפון, דוא"ל ושעות קבלה', `${SECURITY}%D7%A6%D7%95%D7%A8-%D7%A7%D7%A9%D7%A8/`]]
      .map(([name, about, href]) => h('li', {}, h('span', { className: 'name' }, name, h('small', {}, about)), h('a', { className: 'pill soft-fill', href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `פתיחה: ${name}` }, 'פתיחה'))));
  function parking() {
    head('תו חניה', false);
    return [
      h('div', { className: 'window' }, h('div', {}, h('b', {}, 'הזמנת תו חניה'), h('small', {}, 'ההזמנה נעשית באתר של יחידת הביטחון, ולא ב-SAP. שם מופיעים גם המחיר, המועדים והמסמכים שצריך לצרף.')),
        h('div', { className: 'actions' }, link('https://bitachon.web.technion.ac.il/', 'להזמנת תו חניה', 'pill primary'))),
      links(),
      soft('תו חניה הוא לרכב שלך. לרכב של מי שבא לבקר, משתמשים ב"הזמנת אורח".'),
    ];
  }
  return { print, parking, links };
};
