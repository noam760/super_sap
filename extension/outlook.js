// Runs only in Outlook's own window for writing an email, and does nothing unless CrackPie opened that window to send
// files to print (life.js). The student approved the email in CrackPie: here it gets its subject and files, and
// it is sent only if it is exactly what was approved. Otherwise it is left open, for the student to look at and send.
// Nothing else in the mailbox is read. The parts are found by what does not depend on the language of Outlook.
(async () => {
  const ask = (what, more) => chrome.runtime.sendMessage({ type: `crackpie:mail-${what}`, ...more }).catch(() => null);
  if (!(await ask('mine'))?.mine) return;
  const until = async (test, ms) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise((done) => setTimeout(done, 250))) { const x = test(); if (x) return x; } return null; };
  const all = (x) => [...document.querySelectorAll(x)];
  const subject = () => document.querySelector('input[id$="_SUBJECT"]');
  const place = () => all('input[type="file"][data-testid="local-computer-filein"]').find((x) => !x.accept);
  const press = () => { const found = all('button[id^="splitButton"][id$="__primaryActionButton"]'); return found.length === 1 && !found[0].disabled ? found[0] : null; };
  const stuck = () => ask('state', { state: 'stuck' });

  if (!(await until(() => subject() && place() && press(), 90e3))) { stuck(); return; }
  const job = await ask('files');
  if (!job?.files?.length) { stuck(); return; }
  await ask('state', { state: 'filling' });
  // The field belongs to Outlook's own code, which hears of a change only this way.
  const write = subject();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(write, job.subject);
  for (const kind of ['input', 'change']) write.dispatchEvent(new Event(kind, { bubbles: true }));
  const carry = new DataTransfer();
  for (const f of job.files) carry.items.add(new File([Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))], f.name, { type: f.type }));
  const input = place();
  input.files = carry.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));

  const attached = () => {
    const names = all('[role="listbox"] [role="option"]').map((x) => x.getAttribute('aria-label') || '');
    return job.files.every((f) => { const at = names.findIndex((x) => x.startsWith(f.name)); return at >= 0 && names.splice(at, 1); }) && !names.length && !all('[role="progressbar"]').length;
  };
  const right = () => { const to = all('[class*="RECIPIENT_ENTITY"]').map((x) => x.getAttribute('aria-label') || x.textContent); return to.length === 1 && to[0].toLowerCase().includes(job.to.toLowerCase()) && subject()?.value === job.subject && attached(); };
  if (!(await until(right, 120e3))) { stuck(); return; }
  await new Promise((done) => setTimeout(done, 1500)); // an upload that has only started shows no progress yet
  if (!(await until(right, 120e3)) || !press()) { stuck(); return; }
  await ask('state', { state: 'pressed' });
  press().click();
  // The window closes by itself when the email is on its way. A question of Outlook's stays for the student.
  const over = await until(() => (all('[role="dialog"],[role="alertdialog"]').length ? 'asks' : !subject() && 'gone'), 20e3);
  if (over !== 'gone') { stuck(); return; }
  await ask('state', { state: 'sent' });
  await new Promise((done) => setTimeout(done, 15e3)); // Outlook may hold an email for a few seconds, to let it be undone
  ask('close');
})();
