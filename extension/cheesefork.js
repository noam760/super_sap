// Runs on cheesefork.cf only, in a tab or inside SuperSap. Notes the numbers of the courses in the student's own schedule,
// so that SuperSap can pin them in SAP. Nothing on the site is changed, and nothing is sent to it.
// The list is read from the page: for a signed-in student CheeseFork keeps the schedule in
// its own cloud, for a guest in the browser, and the page shows both the same way.
(() => {
  // SuperSap asks when the student presses "pull". Until the page is ready, the answer waits.
  let answer = async () => ({ other: true });
  chrome.runtime.onMessage.addListener((m, sender, reply) => {
    if (m.type !== 'supersap:cheese-read') return;
    answer().then(reply, () => reply({ silent: true }));
    return true;
  });
  const params = new URLSearchParams(location.search);
  // Someone else's shared schedule, or a page about a course, a lecturer or a room.
  if (['uid', 'course', 'staff', 'room'].some((k) => params.has(k))) return;
  // CheeseFork writes here which semester it shows. Another tab may change it later, so read once.
  // 202601 is winter 2026-27, which SAP calls 2026-200.
  const [, year, n] = /^(\d{4})0([1-3])$/.exec(localStorage.getItem('lastSelectedSemester') || '') || [];
  const list = document.getElementById('course-button-list');
  if (!year || !list) return;
  const semester = `${year}-${199 + Number(n)}`;

  // While CheeseFork loads, its list is empty although the schedule is not.
  const loading = () => { const el = document.getElementById('page-loader'); return !el || getComputedStyle(el).display !== 'none'; };
  // Courses that were clicked off stay in the list without "active".
  const read = () => [...new Set([...list.querySelectorAll('li.active[data-course-number]')].map((x) => x.dataset.courseNumber).filter((id) => /^\d{8}$/.test(id)))].sort();

  async function save() {
    if (!chrome.runtime?.id) return watch.disconnect(); // the extension was updated: this page needs a refresh
    if (loading()) return later();
    const ids = read();
    // Inside SuperSap CheeseFork starts empty, and that says nothing about the schedule in its own tab.
    if (window.top !== window && !ids.length) return;
    const { cheese = {} } = await chrome.storage.local.get('cheese');
    if (String(cheese[semester]?.ids || []) === String(ids)) return;
    await chrome.storage.local.set({ cheese: { ...cheese, [semester]: { ids, at: Date.now() } } });
  }
  answer = async () => {
    for (let i = 0; loading(); i++) { if (i > 30) return { silent: true }; await new Promise((done) => setTimeout(done, 300)); }
    return { semester, ids: read() };
  };
  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(() => save().catch(() => {}), 1500); };
  const watch = new MutationObserver(later);
  watch.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  later();
})();
