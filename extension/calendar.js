// Lessons and exams as an .ics file, which every calendar opens. The file is made in the
// browser and goes nowhere by itself.
globalThis.CrackPieCalendar = (() => {
  const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const digits = (s) => s.replace(/\D/g, '');
  const pad = (n) => String(n).padStart(2, '0');
  const utc = (day) => new Date(`${day}T00:00:00Z`);
  const iso = (d) => d.toISOString().slice(0, 10);
  const add = (day, n) => iso(new Date(utc(day).getTime() + n * 864e5));
  const local = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // the day as the clock on the wall has it

  // A line of the file is at most 75 bytes; the rest goes on in the next, after a space. No letter is cut.
  function fold(line) {
    const size = (c) => new TextEncoder().encode(c).length, out = [];
    let part = '', bytes = 0;
    for (const c of line) {
      if (bytes + size(c) > 73) { out.push(part); part = ''; bytes = 0; }
      part += c; bytes += size(c);
    }
    return [...out, part].join('\r\n ');
  }
  // Israel's clock: summer time from the Friday before the last Sunday of March to the last Sunday of October.
  const ZONE = ['BEGIN:VTIMEZONE', 'TZID:Asia/Jerusalem',
    'BEGIN:DAYLIGHT', 'DTSTART:20130329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=FR;BYMONTHDAY=23,24,25,26,27,28,29', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0300', 'TZNAME:IDT', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'DTSTART:20131027T020000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0200', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE'];

  // events: { uid, title, place, text, day: '2026-12-31', from: '09:00', to: '12:00', until: a day }. Without hours it lasts the whole day.
  function file(events) {
    const now = `${digits(new Date().toISOString().slice(0, 19)).replace(/^(\d{8})/, '$1T')}Z`;
    const at = (day, time) => `;TZID=Asia/Jerusalem:${digits(day)}T${digits(time)}00`;
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CrackPie//CrackPie//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ZONE,
      ...events.flatMap((e) => ['BEGIN:VEVENT', `UID:${e.uid}@supersap`, `DTSTAMP:${now}`,
        ...(e.from ? [`DTSTART${at(e.day, e.from)}`, `DTEND${at(e.day, e.to)}`] : [`DTSTART;VALUE=DATE:${digits(e.day)}`, `DTEND;VALUE=DATE:${digits(add(e.day, 1))}`]),
        ...(e.until ? [`RRULE:FREQ=WEEKLY;UNTIL=${digits(e.until)}T215959Z`] : []), ...(e.except || []).map((d) => `EXDATE${at(d, e.from)}`),
        `SUMMARY:${esc(e.title)}`, ...(e.place ? [`LOCATION:${esc(e.place)}`] : []), ...(e.text ? [`DESCRIPTION:${esc(e.text)}`] : []), 'END:VEVENT']),
      'END:VCALENDAR', ''].map(fold).join('\r\n');
  }

  // Every weekly meeting, from its first day in the range to its last. meeting: { id, day: 0 for Sunday, from, to, ... }
  // weekday(day): the day of the week whose lessons are held on a day, or -1 when there are none. A day that follows
  // the timetable of another gets its lessons one by one.
  function lessons(meetings, start, end, weekday = (d) => utc(d).getUTCDay()) {
    const seen = new Map(), days = [];
    for (let d = start; d <= end; d = add(d, 1)) days.push(d);
    return meetings.flatMap(({ id, day, ...m }) => {
      const usual = days.filter((d) => utc(d).getUTCDay() === day), first = usual.find((d) => weekday(d) === day), key = `${id}-${day}-${digits(m.from)}`;
      seen.set(key, (seen.get(key) || 0) + 1);
      const uid = seen.get(key) > 1 ? `${key}-${seen.get(key)}` : key;
      return [...(first ? [{ ...m, uid, day: first, until: end, except: usual.filter((d) => d > first && weekday(d) !== day) }] : []),
        ...days.filter((d) => weekday(d) === day && !usual.includes(d)).map((d) => ({ ...m, uid: `${uid}-${digits(d)}`, day: d }))];
    });
  }

  // SAP's semester goes on until the last exam, and nowhere says when the lessons end. This is a first
  // guess, for a semester that the academic calendar (year.js) does not cover yet, for the student to correct: fourteen weeks (eight in the summer), and before the first exam.
  function teaching(sem, exams = []) {
    const start = iso(sem.begin), long = add(start, (sem.session === '202' ? 8 : 14) * 7 - 1);
    return { start, end: [long, iso(sem.end), ...exams.filter((d) => d > start).map((d) => add(d, -1))].sort()[0] };
  }

  function save(name, events) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([file(events)], { type: 'text/calendar;charset=utf-8' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
  }
  return { file, lessons, teaching, save, local };
})();
