// Unit tests for the common-food guesses (src/Foods.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Foods.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { guessFood, COMMON_FOODS } = ctx.globalThis;

test('every entry has sane numbers', () => {
  COMMON_FOODS.forEach(r => { assert.ok(r[2] >= 0 && r[2] < 1500, r[0]); assert.ok(r[3] + r[4] + r[5] >= 0, r[0]); });
});
test('longest match wins: sweet potato is not a potato', () => {
  assert.equal(guessFood('sweet potato').name, 'Sweet potato');
  assert.equal(guessFood('sweet potato fries').name, 'Sweet potato fries');
  assert.equal(guessFood('a baked potato').name, 'Baked potato');
});
test('plurals and keywords', () => {
  assert.equal(guessFood('strawberry').name, 'Strawberries');
  assert.equal(guessFood('chicken caesar salad').name, 'Caesar salad');
  assert.equal(guessFood('big burger').name, 'Hamburger');
});
test('nothing for nonsense', () => { assert.equal(guessFood('zzz qqq'), null); });
