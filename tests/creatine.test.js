// Unit tests for the creatine log (src/Creatine.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Creatine.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { creatineStreak } = ctx.globalThis;
const plain = x => JSON.parse(JSON.stringify(x));

test('nothing logged', () => {
  assert.deepEqual(plain(creatineStreak([], '2026-12-05')), { streak: 0, today: false, last7: 0, last30: 0 });
});

test('counts days in a row including today', () => {
  const s = creatineStreak(['2026-12-03', '2026-12-04', '2026-12-05'], '2026-12-05');
  assert.equal(s.streak, 3); assert.equal(s.today, true);
});

test('not taken yet today: the streak still counts up to yesterday', () => {
  const s = creatineStreak(['2026-12-03', '2026-12-04'], '2026-12-05');
  assert.equal(s.streak, 2); assert.equal(s.today, false);
});

test('a missed day breaks the streak', () => {
  assert.equal(creatineStreak(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05'], '2026-12-05').streak, 2);
  assert.equal(creatineStreak(['2026-12-02', '2026-12-03'], '2026-12-05').streak, 0);
});

test('streak crosses month ends', () => {
  assert.equal(creatineStreak(['2026-11-29', '2026-11-30', '2026-12-01'], '2026-12-01').streak, 3);
});

test('7 and 30 day counts', () => {
  const s = creatineStreak(['2026-12-05', '2026-12-01', '2026-11-29', '2026-11-06', '2026-11-05'], '2026-12-05');
  assert.equal(s.last7, 3); assert.equal(s.last30, 4);
});
