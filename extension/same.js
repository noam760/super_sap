// The same data on the computer and on the phone. What comes from SAP is the same by itself.
// Here is what the student decided (the division of the credits and the planned timetable), as cloud.js carries it between
// devices that were connected by scanning the code. The arrangement of the screens is not in it: each device keeps its own.
globalThis.CrackPieSame = ({ prefs }) => {
  const text = (x, max = 200) => (typeof x === 'string' ? x.slice(0, max) : '');
  const amount = (x) => (Number.isFinite(x) && x >= 0 && x <= 400 ? x : null);
  // Added here, or a switch of group that was not sent. swap: such a switch that arrived before SAP told this device of the booking.
  const own = (c) => !c.fromSap || c.swap || (c.sapGroup && c.group !== c.sapGroup);
  const keep = (c) => ({ id: c.id, name: c.name, points: c.points, group: c.group, key: c.key, sap: !!(c.fromSap || c.swap) });

  // The division of the credits, checked.
  const pairs = (o, key, value) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => key.test(k)).map(([k, v]) => [k, value(v)]).filter(([, v]) => v !== null && v !== ''));
  const clean = (x) => ({
      sorted: pairs(x.sorted, /^\d{8}$/, (v) => (typeof v === 'string' ? text(v, 60) : v?.kind ? { kind: text(v.kind, 60), to: text(v.to, 60), n: amount(v.n) ?? 0 } : null)),
      needs: pairs(x.needs, /^.{1,60}$/, amount), catalogue: text(x.catalogue, 10),
  });

  const SEMESTER = /^\d{4}-20[0-2]$/;
  const course = (c) => (/^\d{8}$/.test(c?.id) ? { id: c.id, name: text(c.name), points: amount(c.points) ?? 0, group: text(c.group, 20), key: text(c.key, 60), sap: !!c.sap } : null);
  const courses = (list) => (Array.isArray(list) ? list.map(course).filter(Boolean) : null);

  // What cloud.js sends and receives: the planned courses without their hours, which every device reads from SAP, and
  // without old semesters. A copy from before 0.47.0 has no plans at all, which is not the same as having none.
  const recent = (s) => SEMESTER.test(s) && Number(s.slice(0, 4)) >= new Date().getFullYear() - 1;
  const light = (x) => ({ ...clean(x), ...(x.plans && typeof x.plans === 'object' ? { plans: Object.fromEntries(Object.entries(pairs(x.plans, SEMESTER, courses))
    .filter(([s, list]) => recent(s) && list.length)) } : {}) });
  const mine = () => { const p = prefs(); return light({ ...p, plans: Object.fromEntries(Object.entries(p.plans).map(([s, list]) => [s, list.filter(own).map(keep)])) }); };

  // The planned courses as they are on the other device. What is booked in SAP is known here from SAP.
  function merge(sent) {
    const { plans } = prefs(), next = { ...plans };
    for (const s of new Set([...Object.keys(plans), ...Object.keys(sent)].filter(recent))) {
      const here = plans[s] || [], there = new Map((sent[s] || []).map((c) => [c.id, c]));
      const booked = here.filter((c) => c.fromSap).map((c) => {
        const w = there.get(c.id);
        if (own(c) && w?.group === c.group) return c;
        if (w?.sap) return { ...c, group: w.group, key: w.key, events: [], swap: !c.sapGroup };
        return own(c) ? { ...c, group: c.sapGroup || '', key: '', events: [], swap: false } : c; // the switch was taken back there
      });
      const planned = [...there.values()].filter((w) => !booked.some((c) => c.id === w.id)).map(({ sap, ...w }) => {
        const old = here.find((c) => c.id === w.id);
        return old && old.group === w.group ? { ...old, swap: sap } : { ...w, events: [], fromSap: false, status: '', swap: sap };
      });
      next[s] = [...booked, ...planned].sort((a, b) => a.id.localeCompare(b.id));
    }
    return next;
  }
  return { light, mine, merge };
};
