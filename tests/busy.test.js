// Unit tests for busy-week mode (src/Busy.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Busy.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { busyState, inBusy, minimumDay } = ctx.globalThis;
const plain = x => JSON.parse(JSON.stringify(x));
const B = { since: '2026-12-10', until: '2026-12-20' };

test('off when nothing is set', () => { assert.equal(busyState(null, '2026-12-05').active, false); });

test('active inside the window, with days left counting today', () => {
  const s = plain(busyState(B, '2026-12-18'));
  assert.equal(s.active, true); assert.equal(s.daysLeft, 3); assert.equal(s.returning, false);
  assert.equal(busyState(B, '2026-12-09').active, false);
});

test('a week of easing back after the end date', () => {
  const s = plain(busyState(B, '2026-12-21'));
  assert.equal(s.active, false); assert.equal(s.returning, true); assert.equal(s.easeLeft, 7);
  assert.equal(busyState(B, '2026-12-27').easeLeft, 1);
  assert.equal(busyState(B, '2026-12-28').returning, false);
});

test('ending early starts the ease-back week that day', () => {
  const E = Object.assign({}, B, { ended: '2026-12-14' });
  assert.equal(busyState(E, '2026-12-14').active, false);
  assert.equal(busyState(E, '2026-12-14').returning, true);
  assert.equal(inBusy(E, '2026-12-13'), true); assert.equal(inBusy(E, '2026-12-14'), false);
});

test('minimum day: all four met', () => {
  const m = plain(minimumDay({ logged: true, sleep: 7.2, protein: 125, sessionMin: 0, steps: 8000 }));
  assert.equal(m.met, true); assert.equal(m.done, 4);
});

test('minimum day: movement can be a session, and protein is counted', () => {
  const m = plain(minimumDay({ logged: true, sleep: 6, protein: 90, sessionMin: 15, steps: 2000 }));
  assert.equal(m.done, 2); assert.equal(m.met, false);
  assert.equal(m.items.find(i => i.k === 'move').done, true);
  assert.match(m.items.find(i => i.k === 'protein').sub, /90 g/);
});
