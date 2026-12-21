/**
 * Weekly video check. Free: it runs inside your own Google account and needs no new permission.
 *
 * How it works:
 *  1. installVideoCheck() (run once from the editor) adds a time-driven trigger that calls checkVideos() every Saturday morning.
 *  2. checkVideos() lists every main and backup demo clip in the "Video check" tab of the Sheet and gives each row a formula that
 *     asks YouTube's public oEmbed address about the clip (IMPORTDATA). YouTube answers with an error when a clip was removed,
 *     made private or blocked from playing on other sites, so the row reads "broken"; otherwise "ok".
 *  3. Once the answers are in, they are saved as plain values (so the Sheet doesn't keep asking) and the app's cache is cleared.
 *     The app then plays a move's backup clip whenever its main clip is marked broken.
 *  4. In between checks, if a clip fails to play on your phone, the app switches to the backup on the spot and marks it here too.
 * No emails or pop-ups: the tab is the only record.
 */
const VIDEO_CHECK_TAB = 'Video check';

/** Every clip to check: [move, 'main' or 'backup', video ID]. */
function videoRows_() {
  const rows = [];
  Object.keys(VIDEOS).forEach(n => {
    rows.push([n, 'main', VIDEOS[n]]);
    if (VIDEO_BACKUPS[n]) rows.push([n, 'backup', VIDEO_BACKUPS[n]]);
  });
  return rows;
}

function videoTab_(ss) {
  const sh = ss.getSheetByName(VIDEO_CHECK_TAB) || ss.insertSheet(VIDEO_CHECK_TAB);
  return sh;
}

/** WEEKLY: check every clip and record the result in the "Video check" tab. */
function checkVideos() {
  const ss = ss_(), sh = videoTab_(ss), rows = videoRows_(), n = rows.length;
  const stamp = Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyyMMddHH');   // changes the address each run, so Sheets fetches fresh answers
  sh.clearContents();
  sh.getRange(1, 1, 1, 5).setValues([['Move', 'Clip', 'Video ID', 'Status', 'Checked']]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange(2, 1, n, 3).setValues(rows);
  sh.getRange(2, 4, n, 1).setFormulas(rows.map(r => ['=IF(ISERROR(INDEX(IMPORTDATA("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=' +
    r[2] + '&cb=' + stamp + '"),1,1)),"broken","ok")']));
  let vals = [];
  for (let i = 0; i < 24; i++) {                       // up to about 2 minutes for all the answers to arrive
    SpreadsheetApp.flush(); Utilities.sleep(5000);
    vals = sh.getRange(2, 4, n, 1).getDisplayValues();
    if (vals.every(v => v[0] === 'ok' || v[0] === 'broken')) break;
  }
  const when = Utilities.formatDate(new Date(), CONFIG.TZ, 'MMM d, yyyy h:mm a');
  sh.getRange(2, 4, n, 2).setValues(vals.map(v => [v[0] === 'ok' || v[0] === 'broken' ? v[0] : 'not checked', when]));
  bumpCache_();
  console.log('Video check: ' + vals.filter(v => v[0] === 'broken').length + ' broken of ' + n);
}

/** Run once from the editor: adds the Saturday 9 AM trigger (if missing) and does a first check right away. */
function installVideoCheck() {
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'checkVideos'))
    ScriptApp.newTrigger('checkVideos').timeBased().onWeekDay(ScriptApp.WeekDay.SATURDAY).atHour(9).inTimezone(CONFIG.TZ).create();
  checkVideos();
}

/** IDs the last check (or the app) marked broken, for getAppData. */
function brokenVideos_(ss) {
  const sh = ss.getSheetByName(VIDEO_CHECK_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 3, sh.getLastRow() - 1, 2).getValues().filter(r => r[1] === 'broken').map(r => String(r[0]));
}

/** Called by the app when a clip fails to play on the phone: mark it broken so the backup is used from now on. */
function reportBrokenVideo(id) {
  id = String(id || '');
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return false;
  const sh = videoTab_(ss_());
  const when = 'failed in app ' + Utilities.formatDate(new Date(), CONFIG.TZ, 'MMM d, yyyy h:mm a');
  const last = sh.getLastRow();
  const ids = last >= 2 ? sh.getRange(2, 3, last - 1, 1).getValues().map(r => String(r[0])) : [];
  let hit = false;
  ids.forEach((v, i) => { if (v === id) { sh.getRange(i + 2, 4, 1, 2).setValues([['broken', when]]); hit = true; } });
  if (!hit) {
    if (last < 1) sh.getRange(1, 1, 1, 5).setValues([['Move', 'Clip', 'Video ID', 'Status', 'Checked']]);
    sh.appendRow(['', '', id, 'broken', when]);
  }
  bumpCache_();
  return true;
}
