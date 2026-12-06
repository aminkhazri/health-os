// Unit tests for career mode (src/Career.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { globalThis: {} };
const load = f => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8').replace(/<\/?script>/g, ''), ctx);
load('Career.html'); load('Lasting.html');
const { careerSeason, playerCard, seasonXP, testSummary } = ctx.globalThis;
const plain = x => JSON.parse(JSON.stringify(x));
const T = '2026-12-05';
const day = n => new Date(Date.UTC(2026, 11, 5 - n)).toISOString().slice(0, 10);

test('season 1 week 3 on Dec 5; season 2 starts Feb 8', () => {
  const s = plain(careerSeason(T));
  assert.equal(s.n, 1); assert.equal(s.week, 3); assert.equal(s.end, '2027-02-07');
  assert.equal(careerSeason('2027-02-08').n, 2); assert.equal(careerSeason('2027-02-08').week, 1);
});

test('empty data: six attributes, all in range, untested ones capped', () => {
  const c = plain(playerCard({}, T));
  assert.equal(c.attrs.length, 6);
  c.attrs.forEach(a => assert.ok(a.v >= 40 && a.v <= 99, a.k + ' ' + a.v));
  assert.equal(c.untested, 5);
});

test('consistent training raises attributes', () => {
  const series = Array.from({ length: 28 }, (_, i) => ({ d: day(i), s: 7.5, f: 5, m: 5 }));
  const wlog = Array.from({ length: 12 }, (_, i) => [day(i * 2), 'ABC'[i % 3], 'x']);
  const lazy = plain(playerCard({}, T)), busy = plain(playerCard({ series, wlog }, T));
  ['STR', 'MOB', 'REC'].forEach(k => assert.ok(busy.attrs.find(a => a.k === k).v > lazy.attrs.find(a => a.k === k).v, k));
  assert.ok(busy.ovr > lazy.ovr);
  assert.ok(busy.attrs.find(a => a.k === 'STR').v <= 75, 'untested strength stays capped');
});

test('a test result unlocks a higher rating', () => {
  const tests = testSummary([[day(1), 'Push-ups', 35], [day(1), 'Dead hang', 125]], T);
  const c = plain(playerCard({ tests }, T));
  const s = c.attrs.find(a => a.k === 'STR');
  assert.equal(s.tested, true); assert.ok(s.v >= 86, String(s.v));
});

test('XP adds up within the season and gives a level', () => {
  const series = [{ d: T, s: 7.2, p: 140, m: 3, f: 5 }, { d: day(1), s: 6 }];
  const x = plain(seasonXP({ series, wlog: [[T, 'B', 'Squat'], [T, 'B', 'Row'], [day(1), 'Armor', 'Nordic']], projects: { Armor: {} },
    sport: [[day(2), 'Soccer game', 90, 8]], testRows: [[day(3), 'Push-ups', 20]], proteinGoal: 150 }, T));
  // today: 20 + 20 + 40 + 16 + 20 + 100 = 216; yesterday 20 + 50; game 75; test 250
  assert.equal(x.today, 216);
  assert.equal(x.xp, 216 + 70 + 75 + 250);
  assert.equal(x.level, 5);   // 500 ≤ 611 < 750
  assert.equal(x.into, 111); assert.equal(x.span, 250);
});

test('last season does not count', () => {
  const x = seasonXP({ series: [{ d: '2026-11-10', s: 8 }] }, T);
  assert.equal(x.xp, 0); assert.equal(x.level, 1);
});

test('bonus days add XP', () => {
  const x = plain(seasonXP({ series: [], bonus: [{ d: T, pts: 40, what: 'Busy-week minimum' }] }, T));
  assert.equal(x.xp, 40); assert.equal(x.todayItems[0][0], 'Busy-week minimum');
});
