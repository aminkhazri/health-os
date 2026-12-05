// Unit tests for the calorie-needs estimator (src/Energy.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Energy.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { estimateNeeds, typicalBurn, planNeeds } = ctx.globalThis;
const plain = v => JSON.parse(JSON.stringify(v));

// n days ending on `end`, built by f(i) -> { w, k }
function days(n, end, f) {
  const out = [], e = new Date(end + 'T12:00:00Z');
  for (let i = 0; i < n; i++) { const d = new Date(e - (n - 1 - i) * 86400000).toISOString().slice(0, 10); out.push(Object.assign({ d }, f(i))); }
  return out;
}

test('not enough data yet says what is missing', () => {
  const r = plain(estimateNeeds(days(10, '2026-12-05', () => ({ w: 150, k: 2000 })), '2026-12-05'));
  assert.equal(r.ok, false);
  assert.equal(r.need.days, 4);
});

test('steady weight: maintenance equals what you log', () => {
  const r = estimateNeeds(days(28, '2026-12-05', i => ({ w: 150 + (i % 2 ? 0.8 : -0.8), k: 1800 })), '2026-12-05');
  assert.equal(r.ok, true);
  assert.ok(Math.abs(r.maintLog - 1800) <= 40, r.maintLog);
  assert.ok(Math.abs(r.rateWk) < 0.1, r.rateWk);
});

test('steady gain lowers maintenance by about 500 kcal per lb a week', () => {
  // gaining 0.75 lb a week for 8 weeks; the last 4 weeks are measured
  const r = estimateNeeds(days(56, '2026-12-05', i => ({ w: 150 + i * 0.75 / 7, k: 2500 })), '2026-12-05');
  assert.ok(Math.abs(r.rateWk - 0.75) < 0.1, r.rateWk);
  assert.ok(Math.abs(r.maintLog - 2125) < 60, r.maintLog);
});

test('a sudden water-weight jump moves the trend only a little', () => {
  const r = estimateNeeds(days(28, '2026-12-05', i => ({ w: i >= 24 ? 156.5 : 150, k: 1800 })), '2026-12-05');
  assert.ok(r.trendNow < 151, r.trendNow);
});

test('missing weigh-ins and unlogged days are skipped, and today does not count toward the average', () => {
  const s = days(28, '2026-12-05', i => ({ w: i % 3 ? null : 150, k: i % 2 ? 0 : 2000 }));
  s[s.length - 1].k = 300;   // today, only breakfast logged so far
  const r = estimateNeeds(s, '2026-12-05');
  assert.equal(r.ok, true);
  assert.equal(r.avgLogged, 2000);
});

test('typical burn and plan', () => {
  const burn = typicalBurn({ heightIn: 69, age: 33, sex: 'M', activity: 1.55 }, 151);
  assert.ok(burn > 2400 && burn < 2600, burn);
  const p = plain(planNeeds({ ok: true, maintLog: 1650, trendNow: 151 }, { heightIn: 69, age: 33, sex: 'M', activity: 1.55 }, { low: 0.25, high: 0.5 }));
  assert.ok(p.coverage > 0.6 && p.coverage < 0.7, p.coverage);
  assert.equal(p.targetLog % 50, 0);
  assert.ok(p.targetLog > 1650 && p.targetLog < 1900, p.targetLog);
});
