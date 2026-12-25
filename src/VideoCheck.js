/**
 * Video check: keeps every move playing a clip that works.
 *
 * How it works:
 *  1. The app asks YouTube's player to report errors. When a clip can't play (removed, private or blocked from other sites),
 *     the app swaps in that move's backup clip on the spot (VIDEO_BACKUPS in Stretch.js).
 *  2. It also marks the broken clip "broken" in the "Video check" tab of the Sheet (reportBrokenVideo), so from then on the
 *     backup plays straight away.
 *  3. listVideos() (run from the editor) fills the tab with every main and backup clip and clears old marks.
 *     To clear one mark by hand, empty its Status cell.
 * No emails or pop-ups: the tab is the only record.
 *
 * Not set up: an automatic weekly check from Google's servers. Asking YouTube from there needs the extra
 * "connect to an external service" permission, which only the owner can approve. A free sheet-formula version was tried on
 * Dec 24 2026 and doesn't work: YouTube never answers the Sheet's request, so every clip looked broken.
 */
const VIDEO_CHECK_TAB = 'Video check';

/** Every clip: [move, 'main' or 'backup', video ID]. */
function videoRows_() {
  const rows = [];
  Object.keys(VIDEOS).forEach(n => {
    rows.push([n, 'main', VIDEOS[n]]);
    if (VIDEO_BACKUPS[n]) rows.push([n, 'backup', VIDEO_BACKUPS[n]]);
  });
  return rows;
}

function videoTab_(ss) {
  return ss.getSheetByName(VIDEO_CHECK_TAB) || ss.insertSheet(VIDEO_CHECK_TAB);
}

/** Run from the editor: list every clip with an empty Status, and remove the old weekly trigger if one is left. */
function listVideos() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'checkVideos').forEach(t => ScriptApp.deleteTrigger(t));
  const sh = videoTab_(ss_()), rows = videoRows_();
  sh.clearContents();
  sh.getRange(1, 1, 1, 5).setValues([['Move', 'Clip', 'Video ID', 'Status', 'Checked']]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange(2, 1, rows.length, 5).setValues(rows.map(r => r.concat(['', ''])));
  bumpCache_();
  console.log('Video check: listed ' + rows.length + ' clips');
}

/** IDs marked broken in the tab, for getAppData. */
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
