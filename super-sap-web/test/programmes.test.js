'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { required, facultyOf } = require('../lib/programmes');

test('required returns the newest catalogue requirements for a known programme', () => {
  const r = required({ code: '001101-1-000', name: 'הנדסה אזרחית' }, '');
  assert.ok(r);
  assert.equal(r.year, 'תשפ"ז');
  assert.equal(r.years[0], 'תשפ"ז');
  assert.ok(r.years.includes('תשפ"ו'));
  assert.match(r.source, /^https:\/\//);
  assert.deepEqual(r.needs, {
    total: 156.5, 'חובה': 114.5, 'בחירה פקולטית': 30, 'מל"ג': 6, 'ספורט': 2, 'בחירה חופשית': 4,
  });
  // the sections add up to the stated total
  const sum = Object.entries(r.needs).filter(([k]) => k !== 'total').reduce((n, [, v]) => n + v, 0);
  assert.equal(sum, r.needs.total);
});

test('required honours an explicit catalogue year and reflects yearly changes', () => {
  const newer = required({ code: '009216-1-000' }, 'תשפ"ז');
  const older = required({ code: '009216-1-000' }, 'תשפ"ו');
  assert.equal(newer.year, 'תשפ"ז');
  assert.equal(older.year, 'תשפ"ו');
  assert.equal(newer.needs['חובה'], 108.5);
  assert.equal(newer.needs['בחירה פקולטית'], 34.5);
  assert.equal(older.needs['חובה'], 108);
  assert.equal(older.needs['בחירה פקולטית'], 35);
  assert.equal(newer.needs.total, 155);
  assert.equal(older.needs.total, 155);
});

test('required falls back or returns null for unknown / empty programmes', () => {
  assert.equal(required({}, ''), null);
  assert.equal(required(undefined, ''), null);
  assert.equal(required({ code: '999999-1-000' }, ''), null);
  const fallback = required({ code: '009216-1-000' }, 'תשפ"א');
  assert.equal(fallback.year, 'תשפ"א');
  assert.equal(fallback.needs['חובה'], 114);
  assert.equal(fallback.needs['בחירה פקולטית'], 29);
  // an unknown year falls back to the newest catalogue that lists the programme
  assert.equal(required({ code: '001101-1-000' }, 'תשע"ט').year, 'תשפ"ז');
});

test('facultyOf maps programme codes to faculties and is blank for unknown', () => {
  assert.equal(facultyOf('001101-1-000'), 'הנדסה אזרחית וסביבתית');
  assert.equal(facultyOf('004004-1-000'), 'הנדסת חשמל ומחשבים');
  assert.equal(facultyOf('009216-1-000'), 'מדעי הנתונים וההחלטות');
  assert.equal(facultyOf('031131-1-000'), 'מדע והנדסה של חומרים');
  assert.equal(facultyOf(''), '');
  assert.equal(facultyOf('nope'), '');
  assert.equal(facultyOf('999999-1-000'), '');
});
