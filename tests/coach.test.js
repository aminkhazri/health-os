// Unit tests for the next-session suggestions (src/Coach.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Coach.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { coachNext, historyOf } = ctx.globalThis;
const go = (ex, tg, hist, hold) => JSON.parse(JSON.stringify(coachNext(ex, tg, hist, hold)));
const s = (reps, weight, date = '2026-12-01', sets = 3) => ({ date, sets, reps, weight });

test('top of the range on every set: up one step', () => {
  const r = go('Goblet squat', '3 × 8–12', [s('12,12,12', 40)]);
  assert.equal(r.kind, 'up'); assert.equal(r.w, 45); assert.deepEqual(r.aim, [8, 8, 8]);
});

test('in the range: same weight, one more rep per set', () => {
  const r = go('Dumbbell floor press', '3 × 8–12', [s('10,9,8', 35)]);
  assert.equal(r.kind, 'same'); assert.equal(r.w, 35); assert.deepEqual(r.aim, [11, 10, 9]);
});

test('short once: keep the weight; short twice at the same weight: drop a step', () => {
  assert.equal(go('One-arm dumbbell row', '3 × 8–12', [s('8,7,6', 50)]).kind, 'same');
  const r = go('One-arm dumbbell row', '3 × 8–12', [s('8,7,6', 50, '2026-11-28'), s('8,7,7', 50)]);
  assert.equal(r.kind, 'down'); assert.equal(r.w, 45);
});

test('heaviest dumbbell reached: make it harder instead', () => {
  const r = go('Bulgarian split squat', '3 × 8–10 each leg', [s('10,10,10', 50)]);
  assert.equal(r.kind, 'maxed'); assert.equal(r.w, 50);
});

test('weighted move with no weight logged asks for it', () => {
  assert.equal(go('Goblet squat', '3 × 8–12', [s('12,12,12', null)]).kind, 'logw');
});

test('bodyweight at the top: harder version; holds add seconds', () => {
  assert.equal(go('Push-up', '3 × 8–15', [s('15,15,15', null)]).kind, 'harder');
  const h = go('Plank', '2 × 30–45 s', [s('30,35', null, '2026-12-01', 2)], true);
  assert.deepEqual(h.aim, [35, 40]);
});

test('single number of reps counts for every set; first time has advice', () => {
  assert.equal(go('Goblet squat', '3 × 8–12', [s('12', 40)]).kind, 'up');
  assert.equal(go('Goblet squat', '3 × 8–12', []).kind, 'first');
  assert.equal(go('Band row', '3 × 12–15', [s('', null)]).kind, 'nodata');
});

test('history comes out oldest first for one exercise', () => {
  const h = JSON.parse(JSON.stringify(historyOf('Push-up', [['2026-12-03', 'A', 'Push-up', 3, '10', null], ['2026-11-15', 'C', 'Push-up', 3, '8', null], ['2026-12-03', 'A', 'Plank', 2, '30', null]])));
  assert.deepEqual(h.map(x => x.date), ['2026-11-15', '2026-12-03']);
});
