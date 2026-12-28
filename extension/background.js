// Toolbar button: toggle the overlay in the current tab.
chrome.action.onClicked.addListener((tab) => {
  // Rejects on tabs without our content script, where there is nothing to toggle.
  chrome.tabs.sendMessage(tab.id, { type: 'crackpie:toggle' }).catch(() => {});
});

// Which page a message came from. Only CrackPie in the portal may ask for what is below, and only Outlook's window
// for the files of an email. The web version answers itself, from the portal as well.
const fromPortal = (sender) => /^https:\/\/portalex\.technion\.ac\.il\//.test(sender.url || '');
const fromOutlook = (sender) => /^https:\/\/outlook\.(office\.com|cloud\.microsoft)\/mail\//.test(sender.url || '');

// Make and colour of a car, from the Ministry of Transport's open data. Only the number is sent.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'crackpie:car' || !fromPortal(sender) || !/^\d{5,8}$/.test(m.number)) return;
  const query = new URLSearchParams({ resource_id: '053cea08-09bc-40ec-8f7a-156f0677aff3', filters: JSON.stringify({ mispar_rechev: Number(m.number) }), fields: 'tozeret_nm,kinuy_mishari,tzeva_rechev', limit: '1' });
  fetch(`https://data.gov.il/api/3/action/datastore_search?${query}`, { credentials: 'omit' })
    .then(async (r) => {
      const j = await r.json();
      if (!r.ok || !j.success) throw new Error(r.status);
      return { data: j.result.records[0] || null };
    })
    .catch(() => ({ error: true }))
    .then(reply);
  return true;
});

// "Pull from CheeseFork": asks every open CheeseFork tab for the courses in it,
// and the CheeseFork that is open inside CrackPie, in the tab that asked.
// A tab that does not answer was open before the extension was installed or updated.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'crackpie:cheese' || !fromPortal(sender)) return;
  const late = () => new Promise((done) => setTimeout(done, 12e3, { silent: true }));
  const read = (id, silent, ...frame) => Promise.race([chrome.tabs.sendMessage(id, { type: 'crackpie:cheese-read' }, ...frame).then((x) => x || silent, () => silent), late()]);
  chrome.tabs.query({ url: 'https://cheesefork.cf/*' })
    .then((tabs) => Promise.all([...tabs.map((t) => read(t.id, { silent: true }, { frameId: 0 })), sender.tab ? read(sender.tab.id, null) : null]))
    .then((tabs) => ({ tabs: tabs.filter(Boolean) }), () => ({ error: true }))
    .then(reply);
  return true;
});

// Grade averages live on another site, so they are fetched here.
// Only the course number leaves the browser.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'crackpie:grades' || !fromPortal(sender) || !/^\d{8}$/.test(m.id)) return;
  fetch(`https://michael-maltsev.github.io/technion-histograms/${m.id}/index.min.json`, { credentials: 'omit' })
    .then(async (r) => {
      if (r.status === 404) return { data: {} };
      if (!r.ok) throw new Error(r.status);
      return { data: await r.json() };
    })
    .catch(() => ({ error: true }))
    .then(reply);
  return true; // reply asynchronously
});

// The grades site writes in windows-1255, and Response.text() reads everything as UTF-8.
async function decoded(r) {
  const bytes = await r.arrayBuffer(), named = (x) => /charset\s*=\s*["']?([\w-]+)/i.exec(x || '')?.[1];
  const charset = named(r.headers.get('content-type')) || named(new TextDecoder('latin1').decode(bytes.slice(0, 2048)));
  try { return new TextDecoder(charset || 'utf-8', { fatal: !charset }).decode(bytes); } catch { return new TextDecoder('windows-1255').decode(bytes); }
}

async function gradesPage(id = '') {
  const r = await fetch(`https://grades.technion.ac.il/${id ? `content.aspx?cID=${id}` : 'index.aspx'}`, { credentials: 'include', cache: 'no-store' });
  const page = await decoded(r);
  if (/\/login/i.test(new URL(r.url).pathname) || /name=["']?Passwordtxt/i.test(page)) return { signin: true };
  if (!r.ok) throw new Error(r.status);
  return { page };
}

// Signing in to the grades site, to BookMe or to the labs' site: the site itself in a small window, which closes when the student is in.
const SITES = {
  marks: { url: 'https://grades.technion.ac.il/index.aspx', home: 'https://grades.technion.ac.il/', inside: async () => !!(await gradesPage()).page },
  book: { url: 'https://bookme.technion.ac.il/booked/Web/dashboard.php', home: 'https://bookme.technion.ac.il/booked/Web/', inside: async () => !!(await bookme('dashboard')).page },
  labs: { url: 'https://labadmin.ece.technion.ac.il/api/auth/login/sso?return=%2Fapp%2Fstudents%2Fprojects%2Fproposed', home: 'https://labadmin.ece.technion.ac.il/', inside: async () => !!(await labs('allProjects/query?limit=1&offset=0', PROPOSED)).data },
};
// marksWindow, bookWindow, labsWindow: { id, tab }, kept for the session, because this worker may be stopped meanwhile
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  const name = /^crackpie:(marks|book|labs)-signin$/.exec(m.type)?.[1], key = `${name}Window`;
  if (!name || !sender.tab || !fromPortal(sender)) return;
  (async () => {
    const { [key]: old } = await chrome.storage.session.get(key);
    if (old && await chrome.windows.update(old.id, { focused: true }).catch(() => null)) return;
    const size = { width: 520, height: 680 };
    const at = await chrome.windows.get(sender.tab.windowId).catch(() => ({}));
    const place = at.width > size.width && at.height > size.height ? { left: Math.round(at.left + (at.width - size.width) / 2), top: Math.round(at.top + (at.height - size.height) / 2) } : {};
    const made = await chrome.windows.create({ url: SITES[name].url, type: 'popup', ...size, ...place });
    await chrome.storage.session.set({ [key]: { id: made.id, tab: sender.tab.id } });
    const [tab] = await chrome.tabs.query({ windowId: made.id }); // it may have loaded before this was kept
    if (tab) await keepPass(tab);
    if (tab?.status === 'complete') await signedIn(tab);
  })().then(() => reply({}), () => reply({ error: true }));
  return true;
});
async function signedIn(tab) {
  for (const [name, site] of Object.entries(SITES)) {
    if (!tab.url?.startsWith(site.home) || /\/login/i.test(new URL(tab.url).pathname)) continue;
    const key = `${name}Window`, { [key]: open } = await chrome.storage.session.get(key);
    if (!open || tab.windowId !== open.id || !(await site.inside().catch(() => false))) continue; // the site itself says who is in
    await chrome.storage.session.remove(key);
    await chrome.windows.remove(open.id).catch(() => {});
    chrome.tabs.sendMessage(open.tab, { type: `crackpie:${name}-ready` }).catch(() => {});
  }
}
chrome.tabs.onUpdated.addListener((id, change, tab) => { keepPass(tab).then(() => { if (change.status === 'complete') return signedIn(tab); }).catch(() => {}); });

// The labs of Electrical and Computer Engineering: the projects they offer. Their site does not use a cookie: after the
// Technion's sign-in it gets a pass in its address and keeps it until its tab is closed. The pass is taken only from the
// window that CrackPie opened for signing in, stays in the memory of the browser until it is closed, and goes only to that
// site. No password passes here, and only these two things are read.
const LABS = 'https://labadmin.ece.technion.ac.il/';
const PROPOSED = { query: { relatedToMe: false, search: '', project: { status: 'proposed' } } };
async function keepPass(tab) {
  const pass = tab.url?.startsWith(LABS) && new URL(tab.url).searchParams.get('access_token');
  if (!pass) return;
  const { labsWindow } = await chrome.storage.session.get('labsWindow');
  if (labsWindow?.id === tab.windowId) await chrome.storage.session.set({ labsPass: pass });
}
async function labs(path, query) {
  const { labsPass } = await chrome.storage.session.get('labsPass');
  let r;
  try {
    r = await fetch(`${LABS}api/${path}`, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(20e3), headers: { ...(labsPass && { Authorization: `Bearer ${labsPass}` }), ...(query && { 'Content-Type': 'application/json' }) }, ...(query && { method: 'POST', body: JSON.stringify(query) }) });
  } catch { return { away: true }; } // no answer at all
  if (r.status === 401) { await chrome.storage.session.remove('labsPass'); return { signin: true }; }
  if (!r.ok) throw new Error(r.status);
  return { data: await r.json() };
}
// Only what the screen shows goes on from here. Whatever else the site says about a project, such as who takes it, stays behind.
const person = (x) => ({ name: String(x?.name || ''), email: /^[^\s@]+@[^\s@]+$/.test(x?.email) ? x.email : '' });
const project = (p) => ({ id: String(p.id), sequence: p.sequence ?? '', name: String(p.name || ''), description: p.description || '', lab: { id: String(p.lab?.id ?? ''), name: p.lab?.name || '', fullName: p.lab?.fullName || '' }, supervisor: person(p.supervisor),
  ...('prerequisites' in p && { prerequisites: p.prerequisites || '' }), ...(Array.isArray(p.engineers) && { engineers: p.engineers.map(person).filter((x) => x.name || x.email) }) });
async function proposed() {
  const all = new Map();
  for (let offset = 0, page = 0; page < 30; page++) {
    const answer = await labs(`allProjects/query?orderBy=project.sequence&order=desc&limit=100&offset=${offset}`, PROPOSED);
    if (!answer.data) return answer;
    const { items, _meta } = answer.data;
    for (const p of items) all.set(String(p.id), project(p));
    offset += items.length;
    if (!items.length || offset >= (_meta?.total ?? 0)) break;
  }
  return { data: [...all.values()] };
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'crackpie:labs' || !fromPortal(sender)) return;
  const one = m.what === 'project' && /^[\w-]{1,64}$/.test(m.id);
  if (!one && m.what !== 'list') return;
  (one ? labs(`projects/${m.id}`).then((x) => (x.data ? { data: project(x.data) } : x)) : proposed()).catch(() => ({ error: true })).then(reply);
  return true;
});

// The student's own grades, from the Technion's grades site. The browser adds the sign-in that the
// student made there. No password passes here, and nothing is kept.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'crackpie:marks' || !fromPortal(sender) || !/^\d{0,12}$/.test(m.id)) return;
  gradesPage(m.id).catch(() => ({ error: true })).then(reply);
  return true;
});

// BookMe (Booked Scheduler), with the sign-in that the student made there. No password passes here, and nothing is kept.
// Only these pages are read, and only these four things are sent.
const BOOKME = 'https://bookme.technion.ac.il/booked/Web/';
const BOOK_READS = { dashboard: 'dashboard.php', calendar: 'my-calendar.php', details: 'ajax/resource_details.php', form: 'reservation.php' };
const BOOK_SENDS = { search: 'search-availability.php?action=search', save: 'ajax/reservation_save.php', delete: 'ajax/reservation_delete.php', checkin: 'ajax/reservation_checkin.php?action=checkin' };
async function bookme(what, query = {}, fields = null) {
  let url = BOOKME + (fields ? BOOK_SENDS : BOOK_READS)[what], body;
  if (fields) { body = new FormData(); for (const [name, value] of fields) body.append(name, value); if (what === 'save') body.append('reservationFile[]', new File([], '')); } else url += `?${new URLSearchParams(query)}`;
  let r;
  // Whoever is not signed in is sent to the sign-in, which is on another site: the redirect itself is the answer.
  try { r = await fetch(url, { credentials: 'include', cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(30e3), ...(fields && { method: 'POST', body }) }); } catch { return { away: true }; } // no answer at all
  if (r.type === 'opaqueredirect') return { signin: true };
  if (!r.ok) throw new Error(r.status);
  return { page: await r.text() };
}
// The rooms of one BookMe schedule and when they are taken. Read as anyone inside the Technion's network may, without
// cookies. Only the times go on from here: whatever else BookMe says about a booking stays behind.
async function rooms(id, from) {
  const get = (url, more) => fetch(url, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(12e3), ...more });
  let r;
  try { r = await get(`${BOOKME}view-schedule.php?${new URLSearchParams({ sid: id, ...(from && { sd: from }) })}`); } catch { return { away: true }; }
  if (!r.ok) throw new Error(r.status);
  const page = await r.text(), date = (name) => new RegExp(`name=["']${name}["'] value="(\\d{4}-\\d\\d-\\d\\d)"`).exec(page)[1];
  const taken = await get(`${BOOKME}view-schedule.php?dr=reservations`, { method: 'POST', body: new URLSearchParams({ beginDate: date('beginDate'), endDate: date('endDate'), scheduleId: id, MIN_CAPACITY: '', RESOURCE_TYPE_ID: '', userId: '', PARTICIPANT_ID: '', CSRF_TOKEN: '' }) });
  if (!taken.ok) throw new Error(taken.status);
  return { page, busy: (await taken.json()).map((x) => ({ room: String(x.ResourceId), from: Number(x.BufferedStartDate || x.StartDate), to: Number(x.BufferedEndDate || x.EndDate) })) };
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'crackpie:book' || !fromPortal(sender)) return;
  let answer;
  if (m.what === 'schedule') { if (/^\d{1,6}$/.test(m.id) && /^(\d{4}-\d\d-\d\d)?$/.test(m.from)) answer = rooms(m.id, m.from); }
  else if (Object.hasOwn(m.fields ? BOOK_SENDS : BOOK_READS, m.what)) answer = bookme(m.what, m.query, m.fields);
  if (!answer) return;
  answer.catch(() => ({ error: true })).then(reply);
  return true;
});

// The order of a parking permit, at the security unit's own form. With no fields the form is read. With them, one page of
// it is sent as the site's own page sends it. Only this address, and nothing is kept.
const PERMIT = 'https://bitachon.web.technion.ac.il/';
const file = ({ name, type, data }) => new File([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], name, { type });
async function permit(fields) {
  let body, r;
  if (fields) { body = new FormData(); for (const [name, value] of fields) body.append(name, typeof value === 'string' ? value : file(value)); }
  try { r = await fetch(PERMIT, { credentials: 'include', cache: 'no-store', signal: AbortSignal.timeout(fields ? 150e3 : 30e3), ...(fields && { method: 'POST', body }) }); } catch { return { away: true }; }
  if (!r.ok || !r.url.startsWith(PERMIT)) throw new Error(r.status);
  return { page: await r.text() };
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'crackpie:permit' || !fromPortal(sender)) return;
  permit(m.fields).catch(() => ({ error: true })).then(reply);
  return true;
});

// Files to print, by email from the student's own Outlook: its window for writing an email is opened with the address,
// and outlook.js fills it there. The files wait in the tab of CrackPie and are never stored.
// mailWindow: { id, tab, to, state, again }, kept for the session, because this worker may be stopped meanwhile
const COMPOSE = 'https://outlook.office.com/mail/deeplink/compose';
const mailWindow = async () => (await chrome.storage.session.get('mailWindow')).mailWindow;
async function mailState(open, state) {
  if (state) await chrome.storage.session.set({ mailWindow: { ...open, state } }); else await chrome.storage.session.remove('mailWindow');
}
const tellMail = (open, state) => chrome.tabs.sendMessage(open.tab, { type: 'crackpie:mail-now', state }).catch(() => {});
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  const what = /^crackpie:mail-(open|mine|files|state|close)$/.exec(m.type)?.[1];
  if (!what || !sender.tab || !(what === 'open' ? fromPortal : fromOutlook)(sender)) return;
  (async () => {
    const open = await mailWindow();
    if (what === 'open') {
      if (!/^print\.\w+@campus\.technion\.ac\.il$/.test(m.to)) return { error: true };
      if (open) { await mailState(open); await chrome.windows.remove(open.id).catch(() => {}); }
      const made = await chrome.windows.create({ url: `${COMPOSE}?${new URLSearchParams({ to: m.to })}`, type: 'popup', width: 960, height: 760 });
      await mailState({ id: made.id, tab: sender.tab.id, to: m.to }, 'open');
      return {};
    }
    if (open?.id !== sender.tab.windowId) return {};
    if (what === 'mine') return { mine: open.state === 'open' };
    if (what === 'files') return chrome.tabs.sendMessage(open.tab, { type: 'crackpie:mail-files' });
    if (what === 'close') { await chrome.windows.remove(open.id); return {}; }
    if (/^(filling|pressed|sent|stuck)$/.test(m.state)) { await mailState(open, m.state); await tellMail(open, m.state); }
    return {};
  })().then(reply, () => reply({ error: true }));
  return true;
});
chrome.windows.onRemoved.addListener(async (id) => {
  const open = await mailWindow();
  if (open?.id !== id) return;
  await mailState(open);
  // It closes by itself after sending. Closed at any other time, nobody knows what became of the email.
  if (open.state !== 'sent') tellMail(open, open.state === 'pressed' ? 'sent' : 'closed');
});
// After signing in, Microsoft may lead to the mailbox and not to the email. It is opened again, once.
chrome.tabs.onUpdated.addListener(async (id, change, tab) => {
  if (change.status !== 'complete' || !/^https:\/\/outlook\.(office\.com|cloud\.microsoft)\/mail\//.test(tab.url || '') || tab.url.includes('/deeplink/compose')) return;
  const open = await mailWindow();
  if (open?.id !== tab.windowId || open.again || open.state !== 'open') return;
  await mailState({ ...open, again: true }, 'open');
  chrome.tabs.update(id, { url: `${COMPOSE}?${new URLSearchParams({ to: open.to })}` }).catch(() => {});
});
