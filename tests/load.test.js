// Unit tests for training load (src/Load.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Load.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { trainingLoad, gymSessions } = ctx.globalThis;
const T = '2026-12-05';
const day = n => new Date(Date.UTC(2026, 11, 5 - n)).toISOString().slice(0, 10);
// one session every other day for n days, each min × rpe
const steady = (n, min, rpe) => Array.from({ length: Math.ceil(n / 2) }, (_, i) => ({ d: day(i * 2), min, rpe }));

test('no sessions: building', () => {
  const r = trainingLoad([], T);
  assert.equal(r.zone, 'building'); assert.equal(r.acute, 0); assert.equal(r.cap, null);
});

test('session load is minutes × effort; future days ignored', () => {
  const r = trainingLoad([{ d: T, min: 60, rpe: 7 }, { d: '2026-12-09', min: 90, rpe: 9 }], T);
  assert.equal(r.acute, 420);
});

test('under 4 weeks of history is still building', () => {
  assert.equal(trainingLoad(steady(24, 60, 6), T).zone, 'building');
});

test('steady training is in the sweet spot', () => {
  const r = trainingLoad(steady(42, 60, 6), T);
  assert.equal(r.zone, 'sweet'); assert.ok(r.ratio > 0.8 && r.ratio <= 1.3, String(r.ratio));
  assert.equal(r.weeks.length, 6);
});

test('doubling this week is a spike with a cap for next week', () => {
  const s = steady(42, 60, 6).concat([{ d: day(1), min: 90, rpe: 8 }, { d: day(3), min: 90, rpe: 8 }, { d: day(5), min: 60, rpe: 7 }]);
  const r = trainingLoad(s, T);
  assert.equal(r.zone, 'spike'); assert.ok(r.cap > 0); assert.match(r.advice, /under about/);
});

test('a normal week right after you start logging is not a spike', () => {
  const s = [{ d: day(27), min: 30, rpe: 5 }, { d: day(10), min: 60, rpe: 6 }, { d: day(8), min: 60, rpe: 6 }, { d: day(3), min: 60, rpe: 6 }, { d: day(1), min: 60, rpe: 7 }];
  assert.equal(trainingLoad(s, T).zone, 'building');
});

test('a small week is never flagged as a spike', () => {
  const s = steady(42, 20, 3).concat([{ d: day(1), min: 45, rpe: 6 }]);
  const r = trainingLoad(s, T);
  assert.ok(r.acute <= 600); assert.equal(r.zone, 'sweet');
});

test('a quiet week after steady training is low', () => {
  const s = steady(42, 60, 6).filter(x => x.d < day(6));
  assert.equal(trainingLoad(s, T).zone, 'low');
});

test('hard days in a row are counted', () => {
  const s = steady(42, 30, 4).concat([{ d: day(0), min: 60, rpe: 8 }, { d: day(1), min: 60, rpe: 7 }]);
  const r = trainingLoad(s, T);
  assert.equal(r.hardStreak, 2); assert.match(r.advice, /hard days in a row/);
});

test('gym sessions become one estimate per session', () => {
  const g = gymSessions([[T, 'A', 'Squat'], [T, 'A', 'Row'], [T, 'Armor', 'Nordic'], [day(2), 'B', 'Press']], { Armor: {} });
  assert.equal(g.length, 3);
  assert.equal(g.find(x => x.project).load, 100);
  assert.equal(trainingLoad(g, T).acute, 640);
});
