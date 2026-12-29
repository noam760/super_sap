// Averages and the academic standing, worked out here from the grades SAP gives. Nothing is stored or sent.
// By the regulations of undergraduate studies: a grade in numbers counts, also a failed one; pass or fail does not
// (2.3.1); and of a course that was taken again the last grade decides (3.1.3). The conditions of the standing are in 3.1.5.
globalThis.CrackPieStanding = (() => {
  const LINK = 'https://ugportal.technion.ac.il/academic-integrity-procedure/';
  const AVERAGE = 65, SUCCESS = 66, FIRST = 27, ADVANCED = 75, EACH = 65;
  const PASS = 'עבר';
  const isGrade = (mark) => /^\d{1,3}(\.\d+)?$/.test(mark) && Number(mark) <= 100;
  const mean = (list) => { const points = list.reduce((n, c) => n + c.points, 0); return points ? list.reduce((n, c) => n + c.points * Number(c.mark), 0) / points : null; };
  const order = (a, b) => a.sem.localeCompare(b.sem);

  // The courses of the degree that is studied now: an earlier degree of another kind has an average of its own.
  function own(taken) {
    const sorted = [...taken].sort(order), kind = sorted.findLast((c) => c.kind)?.kind; // SAP leaves it empty in some rows, and those belong to it too
    return sorted.filter((c, i) => (!c.kind || c.kind === kind) && sorted.findIndex((x) => x.id === c.id && x.sem === c.sem && x.mark === c.mark && x.code === c.code) === i);
  }
  // { all, courses, points, earned, binary, semesters: Map of semester: { average, sofar }, of(course) }. all is null when there is no grade yet.
  // earned is every credit that was completed, as in the bar at the top, and binary is the part of it that was only passed.
  function averages(taken) {
    // A pass that is tried in the simulation takes the whole course out, so an earlier grade of it does not come back.
    const tried = own(taken).filter((c) => c.code !== '01' && c.points > 0 && (isGrade(c.mark) || c.out)), graded = tried.filter((c) => !c.out);
    const last = (list) => [...new Map(list.map((c) => [c.id, c])).values()].filter((c) => !c.out); // sorted by time, so the last one stays
    const counted = last(tried), all = mean(counted), semesters = new Map();
    for (const sem of new Set(graded.map((c) => c.sem))) semesters.set(sem, { average: mean(graded.filter((c) => c.sem === sem)), sofar: mean(last(tried.filter((c) => c.sem <= sem))) });
    // What one course does to the average: { replaced } when a later grade took its place, or by how much it moves it.
    function of({ id, sem }) {
      if (!graded.some((c) => c.id === id && c.sem === sem)) return null;
      if (!counted.some((c) => c.id === id && c.sem === sem)) return { replaced: true };
      const rest = mean(counted.filter((c) => c.id !== id));
      return { by: rest === null ? 0 : all - rest };
    }
    const done = own(taken).filter((c) => c.code === '02'), credits = (list) => list.reduce((n, c) => n + (c.earned || 0), 0);
    return { all, lowest: counted.length ? Math.min(...counted.map((c) => Number(c.mark))) : null, courses: counted.length, points: counted.reduce((n, c) => n + c.points, 0), earned: credits(done), binary: credits(done.filter((c) => c.mark === PASS)), semesters, of };
  }
  // The conditions that can be worked out from the grades: [{ key, value, least, low }]. By the regulations of a first degree,
  // or, when advanced, of the graduate school. A condition without enough to go by is left out.
  function checks(taken, advanced = false) {
    const mine = own(taken), kind = mine.findLast((c) => c.kind)?.kind;
    if (advanced ? kind === 'UG' : kind !== 'UG') return []; // no grade of the advanced degree yet: those of the first one say nothing about it
    const out = [], { all, lowest } = averages(taken), add = (key, value, least) => out.push({ key, value, least, low: value < least });
    if (advanced) { if (all !== null) { add('average', all, ADVANCED); add('lowest', lowest, EACH); } return out; }
    if (all !== null) add('average', all, AVERAGE);
    const over = mine.filter((c) => /^0[23]$/.test(c.code) && !/פטור/.test(c.status));
    if (over.length) add('success', 100 * over.filter((c) => c.code === '02').length / over.length, SUCCESS);
    // The first two semesters, without the summer: from the end of the second and until the third is over.
    const regular = [...new Set(mine.map((c) => c.sem))].filter((s) => /^\d{4}-20[01]$/.test(s)), first = mine.filter((c) => regular.slice(0, 2).includes(c.sem));
    const third = regular[2] && mine.some((c) => c.sem === regular[2] && c.code !== '01');
    if (regular.length >= 2 && regular.length <= 3 && !third && first.every((c) => c.code !== '01')) add('first', [...new Map(first.filter((c) => c.code === '02').map((c) => [c.id, c.points])).values()].reduce((n, x) => n + x, 0), FIRST); // a course passed twice gives its credits once
    return out;
  }
  // ---- the simulation: what the average would be with other grades ----
  // A grade belongs to a course in a semester. The values are a Map of such a key to the grade that is tried, or to PASS.
  const key = (c) => `${c.sem} ${c.id}`;
  // The courses that can be played with: those whose grade counts now, and those that are studied and have none yet.
  function playable(taken) {
    const { of } = averages(taken), seen = new Set();
    return own(taken).filter((c) => c.points > 0 && (c.code === '01' || (isGrade(c.mark) && of(c)?.by !== undefined)) && !seen.has(key(c)) && seen.add(key(c)));
  }
  const simulate = (taken, values) => taken.map((c) => {
    const mark = values.get(key(c));
    return mark === undefined ? c : mark === PASS ? { ...c, mark, code: '02', out: true } : { ...c, mark, code: Number(mark) >= 55 ? '02' : '03' };
  });
  // The fewest courses to improve so that the average gets to the target, when an improved grade is cap at most.
  // Raising a grade moves the average by its credits, and no course depends on another, so the courses with the most to
  // gain come first, and no smaller number can do it. All of them are then given the same grade, the lowest that is enough.
  // { state: 'none' | 'there' | 'far', most } or { state: 'way', courses: [{ course, to }], alone }. alone: every course that is enough by itself.
  function reach(taken, target, cap = 100) {
    const { of, all } = averages(taken), counted = playable(taken).filter((c) => isGrade(c.mark) && of(c)?.by !== undefined);
    if (all === null) return { state: 'none' };
    const total = counted.reduce((n, c) => n + c.points, 0), missing = (target - all) * total, gain = (c, to = cap) => c.points * Math.max(0, to - Number(c.mark)), enough = (sum) => sum >= missing - 1e-6;
    if (enough(0)) return { state: 'there' };
    const by = counted.filter((c) => gain(c) > 0).sort((a, b) => gain(b) - gain(a)), chosen = [];
    let sum = 0;
    for (const c of by) { if (enough(sum)) break; chosen.push(c); sum += gain(c); }
    if (!enough(sum)) return { state: 'far', most: all + sum / total };
    const lowest = (list) => { for (let to = 0; to < cap; to++) if (enough(list.reduce((n, c) => n + gain(c, to), 0))) return to; return cap; };
    const to = lowest(chosen);
    return { state: 'way', courses: chosen.map((course) => ({ course, to })), alone: chosen.length > 1 ? [] : by.filter((c) => enough(gain(c))).map((course) => ({ course, to: lowest([course]) })) };
  }
  return { averages, checks, key, playable, simulate, reach, PASS, LINK };
})();
