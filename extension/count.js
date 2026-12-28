// How many browsers open CrackPie on a day: the first opening of the day adds one to a number.
// Only the kind of device, and whether it is the extension or the web version, are sent. Never who, and no mark
// that could tell two days of the same browser. The student can turn it off in the customize screen.
globalThis.CrackPieCount = ({ prefs, store, site }) => {
  const URL_ = 'https://fideturuefzpyovlnpiw.supabase.co/rest/v1/rpc/tick';
  const KEY = 'sb_publishable_uAsAz07wuc2lKMFYYJip4g_5sEZgTO0'; // a public key: it can only add one, and reads nothing
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
  function device() {
    const agent = navigator.userAgent;
    const mobile = /iPhone|iPad|iPod|Android/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1); // an iPad says that it is a Mac
    return !mobile ? 'computer' : Math.min(screen.width, screen.height) >= 600 ? 'tablet' : 'phone';
  }
  let busy = false;
  async function opened() {
    const day = today();
    if (busy || !prefs().count || prefs().counted === day) return;
    busy = true;
    try {
      const now = await chrome.storage.local.get({ count: true, counted: '' }); // another tab may have counted, or turned it off
      if (!now.count || now.counted === day) return;
      const r = await fetch(URL_, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ device: device(), source: site ? 'site' : 'extension' }) });
      if (r.ok) { prefs().counted = day; store({ counted: day }); }
    } catch { /* offline or blocked: not counted, and nothing else depends on it */ } finally { busy = false; }
  }
  return { opened };
};
