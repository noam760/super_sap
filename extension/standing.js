// Averages and the academic standing, worked out here from the grades SAP gives. Nothing is stored or sent.
// By the regulations of undergraduate studies: a grade in numbers counts, also a failed one; pass or fail does not
// (2.3.1); and of a course that was taken again the last grade decides (3.1.3). The conditions of the standing are in 3.1.5.
globalThis.CrackPieStanding = (() => {
  const LINK = 'https://ugportal.technion.ac.il/academic-integrity-procedure/';
  const AVERAGE = 65, SUCCESS = 66, FIRST = 27;
  const isGrade = (mark) => /^\d{1,3}(\.\d+)?$/.test(mark) && Number(mark) <= 100;
  const mean = (list) => { const points = list.reduce((n, c) => n + c.points, 0); return points ? list.reduce((n, c) => n + c.points * Number(c.mark), 0) / points : null; };
  const order = (a, b) => a.sem.localeCompare(b.sem);

  // The courses of the degree that is studied now: an earlier degree of another kind has an average of its own.
  function own(taken) {
    const sorted = [...taken].sort(order), kind = sorted.findLast((c) => c.kind)?.kind; // SAP leaves it empty in some rows, and those belong to it too
    return sorted.filter((c, i) => (!c.kind || c.kind === kind) && sorted.findIndex((x) => x.id === c.id && x.sem === c.sem && x.mark === c.mark && x.code === c.code) === i);
  }
  // { all, courses, points, semesters: Map of semester: { average, sofar }, of(course) }. all is null when there is no grade yet.
  function averages(taken) {
    const graded = own(taken).filter((c) => c.code !== '01' && c.points > 0 && isGrade(c.mark));
    const last = (list) => [...new Map(list.map((c) => [c.id, c])).values()]; // sorted by time, so the last one stays
    const counted = last(graded), all = mean(counted), semesters = new Map();
    for (const sem of new Set(graded.map((c) => c.sem))) semesters.set(sem, { average: mean(graded.filter((c) => c.sem === sem)), sofar: mean(last(graded.filter((c) => c.sem <= sem))) });
    // What one course does to the average: { replaced } when a later grade took its place, or by how much it moves it.
    function of({ id, sem }) {
      if (!graded.some((c) => c.id === id && c.sem === sem)) return null;
      if (!counted.some((c) => c.id === id && c.sem === sem)) return { replaced: true };
      const rest = mean(counted.filter((c) => c.id !== id));
      return { by: rest === null ? 0 : all - rest };
    }
    return { all, courses: counted.length, points: counted.reduce((n, c) => n + c.points, 0), semesters, of };
  }
  // The conditions that can be worked out from the grades: [{ key, value, least, low }]. Only for a first degree, whose
  // regulations these are. A condition without enough to go by is left out.
  function checks(taken) {
    const mine = own(taken);
    if (mine.findLast((c) => c.kind)?.kind !== 'UG') return [];
    const out = [], { all } = averages(taken), add = (key, value, least) => out.push({ key, value, least, low: value < least });
    if (all !== null) add('average', all, AVERAGE);
    const over = mine.filter((c) => /^0[23]$/.test(c.code) && !/פטור/.test(c.status));
    if (over.length) add('success', 100 * over.filter((c) => c.code === '02').length / over.length, SUCCESS);
    // The first two semesters, without the summer: from the end of the second and until the third is over.
    const regular = [...new Set(mine.map((c) => c.sem))].filter((s) => /^\d{4}-20[01]$/.test(s)), first = mine.filter((c) => regular.slice(0, 2).includes(c.sem));
    const third = regular[2] && mine.some((c) => c.sem === regular[2] && c.code !== '01');
    if (regular.length >= 2 && regular.length <= 3 && !third && first.every((c) => c.code !== '01')) add('first', [...new Map(first.filter((c) => c.code === '02').map((c) => [c.id, c.points])).values()].reduce((n, x) => n + x, 0), FIRST); // a course passed twice gives its credits once
    return out;
  }
  return { averages, checks, LINK };
})();
