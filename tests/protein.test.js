// Unit tests for protein help (src/Protein.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Protein.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { proteinPace, proteinPicks, proteinFirst } = ctx.globalThis;
const plain = x => JSON.parse(JSON.stringify(x));
const LIB = [
  { name: 'Chicken breast', p: 35, kcal: 185, cat: 'Protein' }, { name: 'Greek yogurt', p: 17, kcal: 100, cat: 'Dairy' },
  { name: 'Eggs', p: 6, kcal: 72, cat: 'Protein' }, { name: 'Protein shake', p: 24, kcal: 120, cat: 'Drinks' },
  { name: 'Tuna', p: 33, kcal: 150, cat: 'Protein' }, { name: 'Cottage cheese', p: 12, kcal: 110, cat: 'Dairy' }, { name: 'Rice', p: 4, kcal: 205, cat: 'Carbs' },
  { name: 'Burrito', p: 45, kcal: 1050, cat: 'Meals' }, { name: 'Chipotle bowl', p: 40, kcal: 900, cat: 'Meals' }
];

test('pace: behind, on, ahead and done', () => {
  assert.equal(proteinPace(30, 150, 14).status, 'behind');    // expected 75 by 2 pm
  assert.equal(proteinPace(70, 150, 14).status, 'on');
  assert.equal(proteinPace(90, 150, 14).status, 'ahead');
  assert.equal(proteinPace(150, 150, 14).status, 'done');
  assert.equal(proteinPace(10, 150, 7).expected, 0);
  assert.equal(proteinPace(54, 150, 20).left, 96);
});

test('picks land near what is left, never repeat a food, and skip low-protein foods', () => {
  const p = plain(proteinPicks(LIB, ['Greek yogurt'], 50, 3));
  assert.ok(p.length >= 2);
  const all = p.flatMap(x => x.foods);
  assert.equal(new Set(all).size, all.length);
  assert.ok(!all.includes('Rice') && !all.includes('Eggs'));
  assert.ok(!all.includes('Burrito') && !all.includes('Chipotle bowl'), 'big low-density meals are not protein picks');
  p.forEach(x => assert.ok(x.kcal <= 800, JSON.stringify(x)));
  assert.ok(Math.abs(p[0].p - 50) <= 15, JSON.stringify(p[0]));
});

test('nothing to suggest when the goal is met', () => { assert.equal(proteinPicks(LIB, [], 0).length, 0); });

test('protein-first quick add', () => {
  const f = plain(proteinFirst(LIB, ['Greek yogurt'], 3)).map(x => x.name);
  assert.deepEqual(f, ['Greek yogurt', 'Chicken breast', 'Tuna']);
});
