// Unit tests for the "Body that lasts" tests (src/Lasting.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Lasting.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { LASTING_TESTS, vo2FromRun, parseResult, fmtResult, levelOf, testSummary } = ctx.globalThis;
const plain = x => JSON.parse(JSON.stringify(x));

test('seven tests, each with a how-to, a reason and four bands', () => {
  assert.equal(LASTING_TESTS.length, 7);
  LASTING_TESTS.forEach(t => { assert.ok(t.how && t.why, t.id); assert.equal(t.bands.length, 4, t.id); });
});

test('run time parses as m:ss or minutes, and silly values are refused', () => {
  assert.equal(parseResult('run', '12:30'), 12.5);
  assert.equal(parseResult('run', '11.25'), 11.25);
  assert.equal(parseResult('run', '12:75'), null);
  assert.equal(parseResult('run', '3:00'), null);
  assert.equal(parseResult('pushups', '25'), 25);
  assert.equal(parseResult('pushups', ''), null);
  assert.equal(parseResult('pushups', 'abc'), null);
  assert.equal(parseResult('balance', '75'), null);
  assert.equal(parseResult('sitrise', '7.5'), 7.5);
  assert.equal(parseResult('sitrise', '0'), 0);
});

test('VO2max from a 1.5-mile run', () => {
  assert.equal(vo2FromRun(12), 43.8);
  assert.equal(vo2FromRun(0), null);
});

test('levels follow the bands; the run uses VO2max, so faster is better', () => {
  assert.equal(levelOf('pushups', 11).label, 'Needs work');
  assert.equal(levelOf('pushups', 22).label, 'Great');
  assert.equal(levelOf('pushups', 45).label, 'Elite');
  assert.equal(levelOf('run', 16).label, 'Needs work');   // 33.7
  assert.equal(levelOf('run', 10).label, 'Elite');       // 51.8
});

test('results are shown readably', () => {
  assert.equal(fmtResult('run', 12.5), '12:30');
  assert.equal(fmtResult('sitrise', 8), '8/10');
  assert.equal(fmtResult('jump', 84), '84 in');
  assert.equal(fmtResult('jump', null), '—');
});

test('nothing logged: due now', () => {
  const s = testSummary([], '2026-12-05');
  assert.equal(s.due, true); assert.equal(s.last, null); assert.equal(s.overall, null);
});

test('summary compares with the previous result and works out the next test date', () => {
  const s = plain(testSummary([
    ['2026-09-01', 'Push-ups', 18], ['2026-12-01', 'Push-ups', 24],
    ['2026-09-01', '1.5-mile run', 13.5], ['2026-12-01', '1.5-mile run', 12.75],
    ['2026-12-01', 'Dead hang', 40], ['2026-12-01', 'Nonsense', 5]
  ], '2026-12-05'));
  assert.equal(s.last, '2026-12-01');
  assert.equal(s.next, '2027-03-02');
  assert.equal(s.daysLeft, 87);
  assert.equal(s.due, false);
  assert.equal(s.sessions, 2);
  assert.equal(s.tests.pushups.change, 6); assert.equal(s.tests.pushups.better, true);
  assert.equal(s.tests.run.change, -0.75); assert.equal(s.tests.run.better, true);
  assert.equal(s.tests.hang.prev, null); assert.equal(s.tests.hang.better, null);
  assert.equal(s.tests.run.best.v, 12.75);
  assert.equal(s.overall.n, 3);
});

test('due again from 12 weeks after the last test', () => {
  assert.equal(testSummary([['2026-09-01', 'pushups', 20]], '2026-11-23').due, false);
  assert.equal(testSummary([['2026-09-01', 'pushups', 20]], '2026-11-24').due, true);
});
