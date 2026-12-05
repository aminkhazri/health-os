// Unit tests for the morning readiness signal (src/Ready.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Ready.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { readiness, easeCoach } = ctx.globalThis;
const go = (t, h) => JSON.parse(JSON.stringify(readiness(t, h, '2026-12-05')));
const hist = (n, f) => Array.from({ length: n }, (_, i) => Object.assign({ d: '2026-11-' + String(10 + i).padStart(2, '0') }, f(i)));

test('nothing logged gives no reading', () => { assert.equal(readiness({}, [], '2026-12-05'), null); });

test('good sleep, high energy, usual heart rate: go', () => {
  const r = go({ sleep: 8, energy: 5, hr: 58 }, hist(14, () => ({ s: 7.5, hr: 58 })));
  assert.equal(r.level, 'go'); assert.ok(r.score >= 90);
});

test('short sleep and low energy: easy', () => {
  assert.equal(go({ sleep: 5, energy: 2 }, []).level, 'easy');
});

test('three short nights lower the sleep score', () => {
  const a = go({ sleep: 6 }, hist(3, () => ({ s: 7.5 }))).score, b = go({ sleep: 6 }, hist(3, () => ({ s: 5 }))).score;
  assert.ok(b < a, a + ' vs ' + b);
});

test('heart rate well above usual lowers the score and raises a flag', () => {
  const h = hist(14, () => ({ s: 7, hr: 56 }));
  const calm = go({ sleep: 7, energy: 4, hr: 56 }, h), high = go({ sleep: 7, energy: 4, hr: 70 }, h), highTired = go({ sleep: 7, energy: 2, hr: 70 }, h);
  assert.ok(high.score < calm.score); assert.equal(calm.flag, null);
  assert.equal(high.flag, null, 'one high reading alone only asks for a re-check'); assert.ok(/re-check/.test(high.parts.join(' ')));
  assert.ok(highTired.flag, 'high heart rate and low energy together raise the warning');
});

test('heart rate is ignored until there are 5 mornings to compare with', () => {
  const r = go({ hr: 90 }, hist(3, () => ({ hr: 55 })));
  assert.equal(r, null);
});

test('easy day holds the weight instead of going up', () => {
  const c = JSON.parse(JSON.stringify(easeCoach({ kind: 'up', w: 45, aim: [8, 8, 8], text: '' }, 'easy')));
  assert.equal(c.kind, 'same'); assert.equal(c.w, 40);
  assert.equal(easeCoach({ kind: 'up', w: 45 }, 'go').w, 45);
});
