// Unit tests for trophies (src/Trophies.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Trophies.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { computeTrophies, mergeTrophies, TROPHY_DEFS } = ctx.globalThis;
const plain = x => JSON.parse(JSON.stringify(x));
const day = n => new Date(Date.UTC(2026, 10, 1 + n)).toISOString().slice(0, 10);
const T = id => list => list.find(t => t.id === id);

test('unique ids, every trophy has an icon, name, description and tier', () => {
  assert.equal(new Set(TROPHY_DEFS.map(d => d[0])).size, TROPHY_DEFS.length);
  TROPHY_DEFS.forEach(d => { assert.ok(d[1] && d[2] && d[3]); assert.ok([1, 2, 3].includes(d[4])); });
});

test('streak: earned on the 7th day in a row; a gap resets the run', () => {
  const series = [0, 1, 2, 3, 4, 5, 6, 8, 9].map(n => ({ d: day(n) }));
  const t = T('streak7')(plain(computeTrophies({ series, todayKey: day(9) })));
  assert.equal(t.earned, day(6));
  const g = T('streak7')(plain(computeTrophies({ series: [0, 1, 2, 4, 5, 6, 7].map(n => ({ d: day(n) })), todayKey: day(9) })));
  assert.equal(g.earned, null); assert.equal(g.have, 4);
});

test('workouts count main sessions once per day and letter, not projects', () => {
  const wlog = [[day(0), 'A', 'Squat'], [day(0), 'A', 'Row'], [day(0), 'Neck', 'Chin tuck'], [day(2), 'B', 'Lunge']];
  const L = plain(computeTrophies({ wlog, projects: { Neck: {} }, todayKey: day(3) }));
  assert.equal(T('wk1')(L).earned, day(0)); assert.equal(T('wk10')(L).have, 2);
});

test('personal bests: only weights above every earlier weight count', () => {
  const wlog = [[day(0), 'A', 'Squat', 3, '10', 30], [day(3), 'A', 'Squat', 3, '10', 30], [day(6), 'A', 'Squat', 3, '10', 35], [day(9), 'A', 'Row', 3, '10', 40]];
  const L = plain(computeTrophies({ wlog, todayKey: day(9) }));
  assert.equal(T('pr1')(L).earned, day(6)); assert.equal(T('pr5')(L).have, 1);
});

test('protein, +5 lb and levels', () => {
  const series = [{ d: day(0), p: 150, w: 150 }, { d: day(1), p: 100, w: 154 }, { d: day(2), w: 155 }, { d: day(3), w: 156 }, { d: day(4), w: 156 }];
  const L = plain(computeTrophies({ series, startWeight: 150, proteinGoal: 150, level: 6, todayKey: day(4) }));
  assert.equal(T('prot1')(L).earned, day(0));
  assert.equal(T('bulk5')(L).earned, day(3));   // (154 + 155 + 156) / 3 = 155
  assert.equal(T('lvl5')(L).earned, day(4)); assert.equal(T('lvl10')(L).earned, null);
});

test('saved trophies stay earned; new ones are reported once', () => {
  const L = plain(computeTrophies({ series: [{ d: day(0), p: 160 }], proteinGoal: 150, todayKey: day(0) }));
  const m = plain(mergeTrophies(L, { wk1: '2026-10-01' }));
  assert.equal(T('wk1')(m.list).earned, '2026-10-01');
  assert.deepEqual(m.fresh, ['prot1']);
  assert.deepEqual(plain(mergeTrophies(L, { wk1: '2026-10-01', prot1: day(0) })).fresh, []);
});
