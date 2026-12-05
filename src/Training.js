/**
 * Health OS — "Body that lasts" test results (every 3 months).
 *
 * One tab in the tracker Sheet, created the first time results are saved:
 *   Body Tests:  Date | Test | Result | Unit | Notes      (one row per test; the run is stored in minutes, e.g. 12.5 = 12:30)
 * The app reads every row and works out levels, changes and the next test date itself (see Lasting.html).
 */

const TESTS_SHEET = 'Body Tests';
const TESTS_HEADERS = ['Date', 'Test', 'Result', 'Unit', 'Notes'];
// Must match the names in Lasting.html. Anything else is refused, so a typo can't create a stray test.
const TEST_UNITS = { 'Push-ups': 'reps', 'Dead hang': 's', '30-second sit-to-stand': 'reps', 'Standing broad jump': 'in',
  'One-leg balance, eyes closed': 's', 'Sit-to-rise': '/10', '1.5-mile run': 'min' };

function testsSheet_(ss, create) {
  let sh = ss.getSheetByName(TESTS_SHEET);
  if (!sh && create) {
    sh = ss.insertSheet(TESTS_SHEET);
    sh.getRange(1, 1, 1, TESTS_HEADERS.length).setValues([TESTS_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('ddd mmm d, yyyy');
    sh.setColumnWidths(1, 5, 150);
  }
  return sh;
}

/** All results as [dateKey, test, value]. An empty list when the tab doesn't exist yet. */
function getTests_(ss, tz) {
  const sh = testsSheet_(ss, false);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .filter(r => r[0] instanceof Date && r[1] !== '' && r[2] !== '')
    .map(r => [key_(r[0], tz), String(r[1]), Number(r[2])]);
}

/** Save one test day. o = { date: 'yyyy-MM-dd', items: [{ name, value }] }. */
function saveTests(o) {
  const items = (o && o.items || []).filter(it => TEST_UNITS[it.name] && num_(it.value) !== null);
  if (!items.length) throw new Error('Enter at least one result.');
  const ss = ss_(), sh = testsSheet_(ss, true);
  const date = Utilities.parseDate(o.date, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const r = sh.getLastRow() + 1;
    sh.getRange(r, 1, items.length, 5).setValues(items.map(it => [date, it.name, num_(it.value), TEST_UNITS[it.name], String(it.notes || '').slice(0, 200)]));
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return freshAppData_(o.date);
}
