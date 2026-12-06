// Unit tests for the cool-down builder (src/Cooldown.html).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'Cooldown.html'), 'utf8').replace(/<\/?script>/g, ''), ctx);
const { buildCooldown, COOLDOWN_STRETCHES } = ctx.globalThis;
const { STRETCHES, WORKOUTS, PROJECTS } = require('../src/Stretch.js') && Object.assign({}, require('../src/Stretch.js'), require('../src/WebApp.js'));
const plain = x => JSON.parse(JSON.stringify(x));
// The Body tab's exercise map lives in Body.html; pull it out the same way the app has it.
const body = fs.readFileSync(path.join(__dirname, '..', 'src', 'Body.html'), 'utf8');
const BD_EX = vm.runInNewContext('(' + body.slice(body.indexOf('const BD_EX = {') + 'const BD_EX = '.length, body.indexOf('};', body.indexOf('const BD_EX = {')) + 1) + ')');

test('every stretch the cool-down can pick has a cue', () => {
  Object.values(COOLDOWN_STRETCHES).forEach(list => list.forEach(([n]) => assert.ok(STRETCHES[n], n)));
  assert.ok(STRETCHES['Walk it off'] && STRETCHES['Cool-down breathing']);
});

test('every workout gets a 5–8 minute cool-down (short projects 3+), opening with a walk and ending with breathing', () => {
  const sets = Object.values(WORKOUTS).map(e => [e, 300]).concat(Object.values(PROJECTS).map(p => [p.ex, 180]));
  sets.forEach(([ex, min]) => {
    const c = plain(buildCooldown(ex, BD_EX));
    assert.ok(c, ex.join(','));
    assert.ok(c.seconds >= min && c.seconds <= 480, ex[0] + ' ' + c.seconds);
    assert.equal(c.steps[0][0], 'Walk it off'); assert.equal(c.steps[c.steps.length - 1][0], 'Cool-down breathing');
    assert.equal(new Set(c.steps.map(s => s[0])).size, c.steps.length, 'no stretch twice');
  });
});

test('full-body day still stretches the big leg muscles', () => {
  const n = plain(buildCooldown(WORKOUTS.A, BD_EX)).steps.map(s => s[0]);
  assert.ok(n.includes('Lying hamstring stretch') && n.includes('Side-lying quad stretch') && n.includes('Doorway chest stretch'), n.join());
});

test('leg day stretches legs; upper day stretches upper body', () => {
  const legs = plain(buildCooldown(WORKOUTS.B, BD_EX)), upper = plain(buildCooldown(WORKOUTS.C, BD_EX));
  assert.equal(legs.focus, 'legs'); assert.equal(upper.focus, 'upper');
  const ln = legs.steps.map(s => s[0]), un = upper.steps.map(s => s[0]);
  assert.ok(ln.includes('Side-lying quad stretch') && ln.includes('Figure-four stretch') && ln.includes('Lying hamstring stretch'), ln.join());
  assert.ok(un.includes('Doorway chest stretch') && !un.includes('Lying hamstring stretch'), un.join());
});

test('unknown exercises give nothing', () => { assert.equal(buildCooldown(['Juggling'], BD_EX), null); });
