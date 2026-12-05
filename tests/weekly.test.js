// Unit tests for the Sunday coach (src/Weekly.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Weekly.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { reviewWeek, weekReview } = ctx.globalThis;
const plain = x => JSON.parse(JSON.stringify(x));
const days = (start, n) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(+start.slice(0, 4), start.slice(5, 7) - 1, +start.slice(8, 10) + i)).toISOString().slice(0, 10));
const T = { workouts: 3, low: 0.25, high: 0.5 };

test('Sunday reviews the week ending today; other days the last finished week', () => {
  assert.deepEqual(plain(reviewWeek('2026-12-06')), { start: '2026-11-30', end: '2026-12-06', current: true });
  assert.deepEqual(plain(reviewWeek('2026-12-05')), { start: '2026-11-23', end: '2026-11-29', current: false });
  assert.deepEqual(plain(reviewWeek('2026-12-07')), { start: '2026-11-30', end: '2026-12-06', current: false });
});

test('a great week: wins and "repeat this week"', () => {
  const series = days('2026-11-23', 14).map((d, i) => ({ d, s: 7.5, p: 150, w: 150 + i * 0.05, k: 2400, m: 10, f: 5 }));
  const wlog = ['2026-11-30', '2026-12-02', '2026-12-04'].map((d, i) => [d, 'ABC'[i], 'x']).concat([['2026-11-24', 'A', 'x']]);
  const r = plain(weekReview({ series, wlog, targets: T, proteinGoal: 150 }, '2026-12-06'));
  assert.equal(r.now.workouts, 3); assert.equal(r.focus.area, 'keep');
  assert.ok(r.wins.some(w => /All 3 workouts/.test(w)), r.wins.join('|'));
  assert.ok(r.wins.length <= 4);
});

test('low protein is the focus when it is the biggest gap', () => {
  const series = days('2026-11-30', 7).map(d => ({ d, s: 7.4, p: 65, w: 150 }));
  const wlog = ['2026-11-30', '2026-12-02', '2026-12-04'].map((d, i) => [d, 'ABC'[i], 'x']);
  const r = weekReview({ series, wlog, targets: T, proteinGoal: 150 }, '2026-12-06');
  assert.equal(r.focus.area, 'protein'); assert.match(r.focus.why, /65 g/);
});

test('missed workouts outrank a small sleep gap; projects do not count as main workouts', () => {
  const series = days('2026-11-30', 7).map(d => ({ d, s: 6.8, p: 150 }));
  const wlog = [['2026-12-01', 'A', 'x'], ['2026-12-03', 'Armor', 'y']];
  const r = weekReview({ series, wlog, projects: { Armor: {} }, targets: T, proteinGoal: 150 }, '2026-12-06');
  assert.equal(r.now.workouts, 1); assert.equal(r.now.projects, 1);
  assert.equal(r.focus.area, 'workouts');
});

test('a training spike comes first', () => {
  const series = days('2026-11-30', 7).map(d => ({ d, s: 5.5, p: 60 }));
  const r = weekReview({ series, wlog: [], targets: T, loadZone: 'spike' }, '2026-12-06');
  assert.equal(r.focus.area, 'load');
});

test('weight change compares the two weeks and flags slow gain', () => {
  const series = days('2026-11-23', 14).map(d => ({ d, w: 150, s: 7.5, p: 150 }));
  const wlog = ['2026-11-30', '2026-12-02', '2026-12-04'].map((d, i) => [d, 'ABC'[i], 'x']);
  const r = weekReview({ series, wlog, targets: T, proteinGoal: 150 }, '2026-12-06');
  assert.equal(r.change, 0); assert.equal(r.focus.area, 'weight');
});

test('sport sessions are counted and shown as a win', () => {
  const r = weekReview({ series: [], sport: [['2026-12-05', 'Soccer game', 90, 8]], targets: T }, '2026-12-06');
  assert.equal(r.now.sportMin, 90);
  assert.ok(r.wins.some(w => /90 min/.test(w)));
});
