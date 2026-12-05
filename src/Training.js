/**
 * Health OS — "Body that lasts" test results (every 3 months) and the soccer and cardio log.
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

/* ---------- Soccer and cardio log ----------
 * Sport Log:  Date | Type | Minutes | Effort | Distance (mi) | Notes   (one row per session, created on the first save)
 * Effort is 1–10, how hard the whole session felt. The app multiplies minutes × effort for training load (Load.html).
 */
const SPORT_SHEET = 'Sport Log';
const SPORT_HEADERS = ['Date', 'Type', 'Minutes', 'Effort (1-10)', 'Distance (mi)', 'Notes'];
const SPORT_TYPES = ['Soccer game', 'Soccer practice', 'Run', 'Bike', 'Walk or hike', 'Swim', 'Other'];

function sportSheet_(ss, create) {
  let sh = ss.getSheetByName(SPORT_SHEET);
  if (!sh && create) {
    sh = ss.insertSheet(SPORT_SHEET);
    sh.getRange(1, 1, 1, SPORT_HEADERS.length).setValues([SPORT_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('ddd mmm d, yyyy');
    sh.setColumnWidths(1, 6, 130);
  }
  return sh;
}

/** Sessions from the last 120 days as [dateKey, type, minutes, effort, distance, notes, rowNumber]. */
function getSport_(ss, tz) {
  const sh = sportSheet_(ss, false);
  if (!sh || sh.getLastRow() < 2) return [];
  const since = Utilities.formatDate(new Date(Date.now() - 120 * 86400000), tz, 'yyyy-MM-dd');
  return sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues()
    .map((r, i) => r[0] instanceof Date ? [key_(r[0], tz), String(r[1]), num_(r[2]), num_(r[3]), num_(r[4]), String(r[5] || ''), i + 2] : null)
    .filter(r => r && r[0] >= since && r[2] > 0);
}

/** Save one session. o = { date, type, minutes, effort, distance, notes }. */
function saveSport(o) {
  const min = num_(o && o.minutes), eff = num_(o && o.effort), dist = num_(o && o.distance);
  if (!SPORT_TYPES.includes(o.type)) throw new Error('Pick a type.');
  if (!(min > 0 && min <= 600)) throw new Error('Minutes should be between 1 and 600.');
  if (!(eff >= 1 && eff <= 10)) throw new Error('Effort should be 1 to 10.');
  const ss = ss_(), sh = sportSheet_(ss, true);
  const date = Utilities.parseDate(o.date, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    sh.getRange(sh.getLastRow() + 1, 1, 1, 6).setValues([[date, o.type, Math.round(min), Math.round(eff),
      dist !== null && dist > 0 && dist < 200 ? Math.round(dist * 100) / 100 : '', String(o.notes || '').slice(0, 200)]]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return freshAppData_(o.date);
}

/** Remove one session you entered by mistake. Checks the row still holds that date and type before deleting it. */
function deleteSport(row, dateKey, type) {
  const ss = ss_(), tz = ss.getSpreadsheetTimeZone(), sh = sportSheet_(ss, false);
  if (!sh || !(row >= 2) || row > sh.getLastRow()) throw new Error('That entry is gone already.');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const r = sh.getRange(row, 1, 1, 2).getValues()[0];
    if (!(r[0] instanceof Date) || key_(r[0], tz) !== dateKey || String(r[1]) !== type) throw new Error('The log changed; reload and try again.');
    sh.deleteRow(row);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return freshAppData_(dateKey);
}
