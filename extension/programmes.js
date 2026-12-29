// How many credits each study programme requires, from the Technion's undergraduate
// catalogues (SOURCES). A student may finish by the catalogue of the year they started in or
// by any later one (regulation 1.1.9), so the newest is the default and the student may choose. SAP shows the same programme code but not the amounts.
// Only programmes whose sections are stated plainly and add up to the stated total are
// listed; in the others the student writes the numbers.
(() => {
  const NEW = 'תשפ"ז', OLD = 'תשפ"ו';
  const SOURCES = {
    [NEW]: 'https://ugportal.technion.ac.il/wp-content/uploads/2026/10/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%96-2026.2027.pdf',
    [OLD]: 'https://ugportal.technion.ac.il/wp-content/uploads/2025/11/catalog2025-26.pdf',
  };
  // code: [total, compulsory, faculty electives]. The rest are credits outside the faculty.
  const FOUR_YEARS = { 'מל"ג': 6, 'ספורט': 2, 'בחירה חופשית': 4 }; // 12
  const THREE_YEARS = { 'מל"ג': 6, 'ספורט': 2, 'בחירה חופשית': 2 }; // 10
  const four = {
    '001101-1-000': [156.5, 114.5, 30], '004004-1-000': [157.5, 106, 39.5], '004414-1-000': [162, 125, 25], '004114-1-000': [159.5, 106.5, 41],
    '004141-1-000': [178, 136, 30], '005005-1-000': [158, 116.5, 29.5], '009216-1-000': [155, 108, 35], '009009-1-000': [155, 103, 40],
    '009118-1-000': [155, 107.5, 35.5], '011142-1-000': [159, 126, 21], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5],
    '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30],
  };
  const three = {
    '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '010119-1-000': [124, 82, 32],
    '011087-1-000': [124, 98, 16], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17], '013043-1-000': [124, 94, 20], '013135-1-000': [124, 97, 17],
  };

  // What 2026-27 changed; all the rest is the same in both. null: its sections (121) do not add
  // up to its total (124) there, so 2025-26 is used.
  const changed = {
    '009216-1-000': [155, 108.5, 34.5], '009009-1-000': [155, 106, 37], '009118-1-000': [155, 106, 37], '023023-1-000': [155, 91.5, 51.5],
    '031131-1-000': [160, 124.5, 23.5], '031286-1-000': [179.5, 140, 27.5], '012124-1-000': [124, 98.5, 15.5], '013135-1-000': [124, 98.5, 15.5],
    '010089-1-000': null,
    '009217-1-000': [169, 127, 30], '010187-1-000': [169, 127, 30], '010019-1-000': [157, 118, 27], // new
  };

  // Before 2025-26. A programme is missing from a year when its numbers are a range there, do not
  // add up, or could not be matched to the code with certainty. Until 2020-21 sport (2 credits)
  // was counted inside the compulsory ones. Here it is taken out, as in the later years.
  // Electrical engineering with physics (004141) states a range: a student with the shorter fields
  // course takes 1.5 more electives in physics. The numbers here are those of the longer course.
  const older = {
    'תשפ"ה': { '004141-1-000': [178, 136, 30], '004004-1-000': [157.5, 104, 41.5], '004114-1-000': [159.5, 106.5, 41], '005005-1-000': [158, 116.5, 29.5], '009009-1-000': [155, 102.5, 40.5], '009118-1-000': [155, 111, 32], '009216-1-000': [155, 108.5, 34.5],
      '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '010119-1-000': [124, 82, 32], '011087-1-000': [124, 98, 16], '011142-1-000': [159, 126, 21], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17],
      '013043-1-000': [124, 96, 18], '013135-1-000': [124, 97, 17], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30] },
    'תשפ"ד': { '004141-1-000': [178, 133.5, 32.5], '004004-1-000': [157.5, 104, 41.5], '004114-1-000': [159.5, 106.5, 41], '005005-1-000': [158, 116.5, 29.5], '009009-1-000': [155, 102.5, 40.5], '009118-1-000': [155, 111, 32], '009216-1-000': [155, 108.5, 34.5],
      '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '010119-1-000': [124, 82, 32], '011087-1-000': [124, 98, 16], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17],
      '013043-1-000': [124, 96, 18], '013135-1-000': [124, 97, 17], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30] },
    'תשפ"ג': { '004141-1-000': [180, 137, 31], '004004-1-000': [159.5, 107.5, 40], '004114-1-000': [159.5, 106, 41.5], '005005-1-000': [156, 114.5, 29.5], '009009-1-000': [155, 102, 41], '009118-1-000': [155, 110.5, 32.5], '009216-1-000': [155, 108.5, 34.5],
      '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '011087-1-000': [124, 98, 16], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17],
      '013043-1-000': [124, 93, 21], '013135-1-000': [124, 97, 17], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30] },
    'תשפ"ב': { '004141-1-000': [179.5, 136.5, 31], '004004-1-000': [159, 107, 40], '004114-1-000': [159, 105.5, 41.5], '005005-1-000': [156, 114.5, 29.5], '009009-1-000': [155, 99, 44], '009118-1-000': [155, 110.5, 32.5], '009216-1-000': [155, 114, 29],
      '010040-1-000': [120.5, 73.5, 37], '010089-1-000': [124, 92.5, 21.5], '012042-1-000': [124, 94, 20], '012124-1-000': [124, 97, 17], '013043-1-000': [124, 93, 21], '013135-1-000': [124, 97, 17],
      '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 129, 19], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 121, 27] },
    'תשפ"א': { '004141-1-000': [179.5, 136.5, 31], '004004-1-000': [159, 107, 40], '004114-1-000': [159, 105.5, 41.5], '005005-1-000': [156, 114.5, 29.5], '009009-1-000': [155, 99, 44], '009118-1-000': [155, 110.5, 32.5], '009216-1-000': [155, 114, 29],
      '010040-1-000': [120.5, 73.5, 37], '010089-1-000': [124, 92.5, 21.5], '012042-1-000': [124, 94, 20], '012124-1-000': [124, 97, 17], '013043-1-000': [124, 93, 21], '013135-1-000': [124, 97, 17],
      '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 129, 19], '031286-1-000': [179.5, 141, 26.5] },
    'תש"ף': { '010040-1-000': [120.5, 73.5, 37], '010089-1-000': [124, 92.5, 21.5], '013043-1-000': [124, 93, 21], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5] },
  };
  const OLD_SITE = 'https://ugportal.net.technion.ac.il/files/';
  Object.assign(SOURCES, {
    'תשפ"ה': 'https://meeng.technion.ac.il/wp-content/uploads/2025/04/mechanichal-engineering-2024-2025-full.pdf',
    'תשפ"ד': 'https://ugportal.technion.ac.il/wp-content/uploads/2024/02/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%93-%D7%99%D7%A0%D7%95%D7%90%D7%A8-28-2023.2024.pdf', // opens from Israel only
    'תשפ"ג': `${OLD_SITE}2022/11/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%B4%D7%92.pdf`,
    'תשפ"ב': `${OLD_SITE}2021/12/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%91-%D7%9E%D7%A2%D7%95%D7%93%D7%9B%D7%9F-18.11.2021-1.pdf`,
    'תשפ"א': 'https://architecture.technion.ac.il/wp-content/uploads/sites/41/2020/12/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%90-2021.pdf',
    'תש"ף': { '010': `${OLD_SITE}2019/11/10-Mathematics-2020.pdf`, '013': `${OLD_SITE}2019/10/13-Biology-2020.pdf`, '023': 'https://www.cs.technion.ac.il/he/undergraduate/programs/catalogs/cs_catalog_2019_2020.pdf' }, // by faculty
  });

  // year: the catalogue the student chose. years: all those that state this programme, newest first.
  CrackPieApi.required = ({ code, name, degree } = {}, year) => {
    // Two programmes share this code. Only the double degree also names physics.
    const old = code === '004141-1-000' && !/פי[זס]יקה/.test(degree || '') ? [162, 124.5, 25.5] : four[code] || three[code];
    const rows = { [NEW]: code in changed ? changed[code] : old, [OLD]: old };
    // Materials with chemistry and materials with physics look alike: SAP has to name it.
    const unsure = (code === '031286-1-000' && !/כימי/.test(`${name} ${degree}`)) || (code === '004141-1-000' && old !== four[code]);
    if (!unsure) for (const [y, list] of Object.entries(older)) rows[y] = list[code];
    const years = Object.keys(rows).filter((y) => rows[y]);
    if (!years.length) return null;
    if (!years.includes(year)) year = years[0];
    const [total, must, electives] = rows[year], source = SOURCES[year];
    return { year, years, source: typeof source === 'string' ? source : source[code.slice(0, 3)], needs: { total, 'חובה': must, 'בחירה פקולטית': electives, ...(three[code] ? THREE_YEARS : FOUR_YEARS) } };
  };

  // The number of the faculty, as the catalogue numbers its chapters, opens the programme's code.
  const FACULTIES = { '001': 'הנדסה אזרחית וסביבתית', '003': 'הנדסת מכונות', '004': 'הנדסת חשמל ומחשבים', '005': 'הנדסה כימית', '006': 'הנדסת ביוטכנולוגיה ומזון', '008': 'הנדסת אווירונוטיקה וחלל', '009': 'מדעי הנתונים וההחלטות',
    '010': 'מתמטיקה', '011': 'פיזיקה', '012': 'כימיה', '013': 'ביולוגיה', '020': 'ארכיטקטורה ובינוי ערים', '021': 'חינוך למדע וטכנולוגיה', '023': 'מדעי המחשב', '027': 'רפואה', '031': 'מדע והנדסה של חומרים', '033': 'הנדסה ביו-רפואית' };
  CrackPieApi.facultyOf = (code) => FACULTIES[/^(\d{3})\d{3}-/.exec(code || '')?.[1]] || '';
  // A combined programme has electives of two faculties: SAP writes both in the name of the programme or of the degree, such as
  // "מדעי המחשב ופיזיקה" or "מתמטיקה-פיזיקה". "מתמטיקה עם מדעי המחשב" is one subject, and so is a word like ביוכימית.
  const SUBJECTS = { '004': 'חשמל', '008': 'או?וירונ?א?וטיקה', '010': 'מתמטיקה', '011': 'פי[זס]יקה', '012': 'כימיה', '013': 'ביולוגיה', '023': 'מדעי המחשב', '031': 'חומרים', '033': 'ביו-?רפואית' };
  // Data engineering with mathematics: the same programme, by the faculty the student belongs to
  const TWINS = { '009217-1-000': '010', '010187-1-000': '009' };
  CrackPieApi.facultiesOf = ({ code = '', name = '', degree = '' } = {}) => {
    const own = /^(\d{3})\d{3}-/.exec(code || '')?.[1], found = own ? [own] : [];
    if (!FACULTIES[own]) return [];
    if (TWINS[code]) found.push(TWINS[code]);
    // Joined by "ו" or by a dash, before it or after it. Teaching mathematics is of the faculty of education alone.
    else if (own !== '021') for (const text of [name, degree]) for (const [number, word] of Object.entries(SUBJECTS)) {
      if (new RegExp(`(^|[\\s-])ו-?(בוגר |מוסמך )?ב?(מדעי ה|הנדסת |הנדסה )?${word}(?![א-ת])|[א-ת]\\s*[-–]\\s*${word}(?![א-ת])|(^|\\s)ב?(הנדסת |הנדסה )?${word}(\\s*[-–]\\s*(${Object.values(SUBJECTS).join('|')})|\\s+ו-?ב?(${Object.values(SUBJECTS).join('|')})(?![א-ת]))`).test(text || '') && !found.includes(number)) found.push(number);
    }
    return found.slice(0, 2).map((x) => FACULTIES[x]);
  };

  // ---- advanced degrees ----
  // 'master', 'doctor' or '' for a first degree, by the words of SAP. A doctor of medicine is a first degree here.
  CrackPieApi.advancedLevel = (...texts) => {
    const text = texts.filter(Boolean).join(' ');
    return /דוקטור(?!\s+ל?ב?רפואה)|\bPh\.?\s?D\b|\bdoctor of (philosophy|science)/i.test(text) ? 'doctor' : /מגיסטר|\bmaster\b|\bM\.?\s?Sc\b/i.test(text) ? 'master' : '';
  };
  const ADVANCED = ['קורסים מתקדמים', 'מחקר', 'אנגלית', 'השלמות'];
  // Where a course counts, by its name. SAP does not say it, and the student may choose otherwise.
  CrackPieApi.advancedKind = (name = '') => (/אנגלית/.test(name) ? 'אנגלית' : /^(תזה|עבודת (גמר|מחקר|תזה)|חיבור על מחקר)/.test(name) ? 'מחקר' : 'קורסים מתקדמים');
  // The rules of the graduate school (graduate.technion.ac.il, December 2026) are a least amount, and a faculty may ask for more.
  // faculty: the courses it asks for, where its own catalogue states them plainly.
  const GRADUATE = 'https://graduate.technion.ac.il/', MASTER = `${GRADUATE}%D7%93%D7%A8%D7%99%D7%A9%D7%95%D7%AA-%D7%94%D7%9C%D7%99%D7%9E%D7%95%D7%93-%D7%9C%D7%9E%D7%92%D7%99%D7%A1%D7%98%D7%A8/`, DOCTOR = `${GRADUATE}%D7%93%D7%A8%D7%99%D7%A9%D7%95%D7%AA-%D7%94%D7%9C%D7%99%D7%9E%D7%95%D7%93-%D7%93%D7%A8/`;
  const MARKS = 'ממוצע של 75 לפחות, וציון של 65 לפחות בכל קורס', ETHICS = 'הקורס "אתיקה של המחקר", לפני הגשת נושא המחקר', EXAM = 'הרצאה סמינריונית, הגשת החיבור ובחינת גמר';
  const WRITING = 'כתיבה מדעית באנגלית, בשלושת הסמסטרים הראשונים', PROJECT = 'קורס פרויקט או סמינריון בתוך תוכנית הלימודים', CANDIDATE = 'בחינת מועמדות, עד חודש אחרי הגשת התיאור התמציתי';
  const ROUTES = {
    master: {
      research4: { name: 'עם מחקר, אחרי תואר ראשון של 4 שנים', courses: 16, research: 20, english: 2, faculty: { '004': 19, '023': 18 }, steps: [MARKS, ETHICS, EXAM] },
      research3: { name: 'עם מחקר, אחרי תואר ראשון של 3 שנים', courses: 30, research: 20, english: 2, steps: [MARKS, ETHICS, EXAM] },
      final: { name: 'עם עבודת גמר', research: 12, english: 2, faculty: { '023': 26 }, steps: [MARKS, EXAM] },
      courses4: { name: 'ללא תזה, אחרי תואר ראשון של 4 שנים', courses: 40, english: 2, steps: [MARKS, PROJECT] },
      courses3: { name: 'ללא תזה, אחרי תואר ראשון של 3 שנים', courses: 40, english: 2, more: 20, steps: [MARKS, PROJECT] },
    },
    doctor: {
      doctor: { name: 'מסלול רגיל', courses: 5, faculty: { '011': 8, '023': 14 }, steps: [MARKS, ETHICS, WRITING, 'תיאור תמציתי של המחקר, בתוך 11 חודשים מתחילת הלימודים', CANDIDATE] },
      direct: { name: 'מסלול ישיר, במעבר ממגיסטר', courses: 5, faculty: { '023': 8 }, steps: [MARKS, ETHICS, WRITING, 'תיאור תמציתי של המחקר, בתוך 5 חודשים מהמעבר', CANDIDATE] },
      special4: { name: 'מסלול מיוחד, אחרי תואר ראשון של 4 שנים', courses: 25, steps: [MARKS, ETHICS, WRITING, 'לפחות 15 נק"ז לפני בחינת המועמדות'] },
      special3: { name: 'מסלול מיוחד, אחרי תואר ראשון של 3 שנים', courses: 36, steps: [MARKS, ETHICS, WRITING, 'לפחות 18 נק"ז לפני בחינת המועמדות'] },
    },
  };
  // Every route of both degrees may be chosen, because SAP does not say which one it is. route: what the student chose.
  CrackPieApi.advanced = (level, faculty, route) => {
    const all = { ...ROUTES.master, ...ROUTES.doctor }, id = Object.hasOwn(all, route || '') ? route : level === 'doctor' ? 'doctor' : 'research4', x = all[id], number = Object.keys(FACULTIES).find((n) => FACULTIES[n] === faculty);
    const own = x.faculty?.[number], courses = own ?? x.courses ?? 0, parts = [courses, x.research || 0, x.english || 0, x.more || 0];
    return { id, own: own !== undefined, sections: ADVANCED, steps: x.steps, source: id in ROUTES.doctor ? DOCTOR : MASTER,
      routes: [['מגיסטר', ROUTES.master], ['דוקטורט', ROUTES.doctor]].map(([name, list]) => [name, Object.entries(list).map(([key, r]) => [key, r.name])]),
      needs: { ...Object.fromEntries(ADVANCED.map((name, i) => [name, parts[i]])), total: courses ? parts.reduce((n, p) => n + p, 0) : 0 } };
  };

  // The site of each faculty, from the Technion's own list (www.technion.ac.il/en/all-faculties, December 2026), and
  // after a space where its Hebrew first page is, on the sites that open in English.
  const SITES = { '001': 'cee', '003': 'meeng', '004': 'ece ?lang=he', '005': 'chemeng', '006': 'biotech', '008': 'aerospace he/', '009': 'dds he/', '010': 'math', '011': 'phys he/', '012': 'chemistry', '013': 'biology',
    '020': 'architecture he/', '021': 'edu', '023': 'www.cs he/', '027': 'md %D7%91%D7%99%D7%AA/', '031': 'materials he/', '033': 'bme' };
  // The tiny drawing of each faculty (badges.js)
  const DRAWINGS = { '001': 'bridge', '003': 'gear', '004': 'bolt', '005': 'tank', '006': 'apple', '008': 'rocket', '009': 'chart', '010': 'pi', '011': 'atom', '012': 'flask', '013': 'helix',
    '020': 'house', '021': 'board', '023': 'laptop', '027': 'scope', '031': 'crystal', '033': 'heart' };
  CrackPieApi.facultyDrawing = (name) => DRAWINGS[Object.keys(FACULTIES).find((x) => FACULTIES[x] === name)] || 'building';
  CrackPieApi.facultySite = (name) => { const [number] = Object.entries(FACULTIES).find(([, x]) => x === name) || []; if (!number) return ''; const [site, hebrew = ''] = SITES[number].split(' '); return `https://${site}.technion.ac.il/${hebrew}`; };
})();
