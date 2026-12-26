/**
 * Health OS — mobile web app (served by this same Apps Script project).
 * Deployed as a web app: "Execute as: Me", "Who has access: Only myself".
 * The page calls these functions with google.script.run; all data lives in the tracker Sheet.
 */

// Phase 1 "Build" (8 weeks): home workouts with dumbbells, bands and a mat. 3 sets, stop 1-2 reps short of failure.
// Each workout ends with two isometric holds (no movement, ~8/10 effort): mostly at long muscle lengths, plus
// the Copenhagen plank, which protects the groin in soccer.
const WORKOUTS = {
  A: ['Goblet squat', 'Dumbbell floor press', 'One-arm dumbbell row', 'Dumbbell Romanian deadlift', 'Dumbbell shoulder press', 'Bent-over rear delt raise',
      'Copenhagen plank', 'Side plank'],
  B: ['Bulgarian split squat', 'Single-leg Romanian deadlift', 'Dumbbell hip thrust', 'Heel-raised goblet squat', 'Standing calf raise', 'Dead bug',
      'Split squat bottom hold', 'Single-leg glute bridge hold'],
  C: ['Push-up', 'Band row', 'Incline dumbbell press', 'Dumbbell lateral raise', 'Dumbbell curl', 'Overhead triceps extension',
      'Push-up bottom hold', "Dumbbell farmer's hold"],
};
const WORKOUT_INFO = {
  names: { A: 'Full body', B: 'Legs + core', C: 'Upper body' },
  day: { 3: 'C', 4: 'B', 6: 'A' },                 // ISO weekday -> planned workout: Wed upper, Thu legs, Sat full body (Dec 2026: UPS moved to Sunday evenings)
  targets: {
    'Goblet squat': '3 × 8–12', 'Dumbbell floor press': '3 × 8–12', 'One-arm dumbbell row': '3 × 10–12 each arm',
    'Dumbbell Romanian deadlift': '3 × 10–12', 'Dumbbell shoulder press': '3 × 8–12', 'Bent-over rear delt raise': '2 × 12–15',
    'Bulgarian split squat': '3 × 8–10 each leg', 'Single-leg Romanian deadlift': '3 × 8–10 each leg', 'Dumbbell hip thrust': '3 × 10–15',
    'Heel-raised goblet squat': '2 × 12–15', 'Standing calf raise': '3 × 12–20', 'Dead bug': '2 × 8 each side, slow',
    'Push-up': '3 × as many as you can, minus 2', 'Band row': '3 × 12–15', 'Incline dumbbell press': '3 × 8–12',
    'Dumbbell lateral raise': '3 × 12–15', 'Dumbbell curl': '3 × 10–12', 'Overhead triceps extension': '3 × 10–12',
    // Isometric finishers (hold times in seconds)
    'Copenhagen plank': '3 × 15–20 s each side, knee on a couch or chair', 'Side plank': '2 × 30–45 s each side',
    'Split squat bottom hold': '3 × 30 s each leg, back knee just off the floor', 'Single-leg glute bridge hold': '2 × 30 s each leg',
    'Push-up bottom hold': '3 × 20–30 s, chest 2 inches off the floor', "Dumbbell farmer's hold": '3 × 30–45 s, heaviest pair you can grip',
  },
};

// Projects: short add-on sessions for specific goals. They log to the Workout Log like any session but don't count
// toward the 3 main workouts a week, don't change which main workout is next, and don't affect Workout/Recovery on the chart.
const PROJECTS = {
  Neck: {
    icon: '🛡️', name: 'Neck strength', order: 1,
    why: 'A strong neck supports the spine and helps absorb contact and headers in soccer.',
    how: '3 times a week, about 8 minutes: right after Workouts A, B and C. Slow and controlled: never jerk your head. Start with no extra weight. Stop if you feel sharp pain, numbness, tingling or a headache.',
    ex: ['Supine chin tuck', 'Neck isometric hold', 'Prone neck extension', 'Side-lying neck raise', 'Dumbbell shrug'],
    targets: { 'Supine chin tuck': '2 × 10, hold 3 s', 'Neck isometric hold': '2 rounds × 10 s each way (front, back, left, right)',
      'Prone neck extension': '2 × 12, slow', 'Side-lying neck raise': '2 × 12 each side', 'Dumbbell shrug': '3 × 12–15, 1 s squeeze' },
  },
  Calves: {
    icon: '🦵', name: 'Calf size', order: 2,
    why: 'Strong calves that need more size: more weekly sets, a full stretch at the bottom and steady added weight.',
    how: '3 times a week on rest days (Mon, Wed, Fri), about 10 minutes. Every rep: 3 s down, 2 s paused in the deepest stretch, then up and squeeze 1 s. When every set hits the top of the range, add weight. Size also needs the calorie surplus you are already eating.',
    ex: ['Single-leg deficit calf raise', 'Seated dumbbell calf raise', 'Tibialis raise', 'Single-leg calf raise hold'],
    targets: { 'Single-leg deficit calf raise': '3 × 10–15 each leg', 'Seated dumbbell calf raise': '3 × 15–20', 'Tibialis raise': '2 × 15–20',
      'Single-leg calf raise hold': '2 × 30 s each leg, halfway up, holding a dumbbell' },
  },
  Quick: {
    icon: '⚡', name: 'Anywhere 15', order: 0,
    why: 'For busy weeks, moving days and travel: no equipment, about 15 minutes, enough to keep strength and the habit alive.',
    how: '3 rounds of the 5 moves, back to back, resting about 60 seconds after each round. Any floor works. On a busy-week day this is your workout; on normal weeks it can replace a missed session.',
    ex: ['Bodyweight squat', 'Push-up', 'Reverse lunge', 'Glute bridge', 'Plank'],
    targets: { 'Bodyweight squat': '3 × 15–20', 'Push-up': '3 × 8–15', 'Reverse lunge': '3 × 8–12 each leg', 'Glute bridge': '3 × 15–20, squeeze 2 s at the top',
      'Plank': '3 × 30–45 s' },
  },
  Armor: {
    icon: '🥅', name: 'Soccer armor', order: 3,
    why: 'The injuries that stop people playing are mostly hamstring strains, groin pulls, ankle sprains and knee ligament tears. These five moves target exactly those: Nordic curls for the hamstrings, Copenhagen planks for the groin, and landing, balance and single-leg control for the ankles and knees.',
    how: 'Twice a week, about 12 minutes, at least 2 days apart: after Workout B and on a rest day. Nordic curls make the hamstrings very sore for the first 2 weeks, so start at the low numbers and lower as slowly as you can. Before every game, practice or run, do the "Soccer warm-up" routine in the Stretch tab.',
    ex: ['Nordic hamstring curl', 'Copenhagen plank', 'Skater hop and stick', 'Single-leg squat to chair', 'Single-leg balance reach'],
    targets: { 'Nordic hamstring curl': '2 × 3–6, lower as slowly as you can', 'Copenhagen plank': '3 × 15–20 s each side, knee on a couch or chair',
      'Skater hop and stick': '3 × 5–8 each side, hold each landing 2 s', 'Single-leg squat to chair': '3 × 5–8 each leg',
      'Single-leg balance reach': '2 × 30–45 s each leg' },
  },
};

/** Pure: which workout is next. A planned day (Wed/Thu/Sat) wins; otherwise rotate A -> B -> C after the last one logged. */
function nextWorkout_(isoDow, lastLetter) {
  if (WORKOUT_INFO.day[isoDow]) return WORKOUT_INFO.day[isoDow];
  const order = Object.keys(WORKOUTS), i = order.indexOf(lastLetter);
  return order[(i + 1) % order.length];
}


function doGet() {
  return HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle('Health OS')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/** Lets Index.html pull in other HTML files: <?!= include('Parser'); ?> */
function include(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }

function ss_() { return SpreadsheetApp.openById(CONFIG.SHEET_ID); }
function key_(d, tz) { return Utilities.formatDate(d, tz, 'yyyy-MM-dd'); }
function num_(v) { return (v === '' || v === null || isNaN(v)) ? null : Number(v); }

// ---------- Speed: a server-side copy of the page data ----------
// Reading eight Sheet tabs takes about 3 seconds, so the result is kept in Apps Script's free cache for up to 6 hours.
// Every save in the app starts a new "generation", so the next read rebuilds from the Sheet. The 15-minute nudge trigger
// also rebuilds it, which keeps it warm and picks up edits made straight in the Sheet. Steps and heart rate come from a
// separate inbox project, so that one part is always read fresh.
const CACHE_TTL = 21600;            // seconds (6 hours, the most CacheService allows)
const CACHE_CHUNK = 30000;
const CACHE_SHAPE = 'app14';          // change this whenever getAppData starts returning new fields, so old copies aren't served          // characters per cache entry; entries are capped at 100 KB
function cache_() { return CacheService.getScriptCache(); }
function bumpCache_() { cache_().put('gen', String(Date.now()), CACHE_TTL); }
function cacheGet_(key) {
  const c = cache_(), n = Number(c.get(key + '#n'));
  if (!n) return null;
  const keys = Array.from({ length: n }, (_, i) => key + '#' + i), got = c.getAll(keys);
  if (keys.some(k => got[k] == null)) return null;
  try { return JSON.parse(keys.map(k => got[k]).join('')); } catch (e) { return null; }
}
function cachePut_(key, obj) {
  const s = JSON.stringify(obj), parts = {}, n = Math.ceil(s.length / CACHE_CHUNK);
  for (let i = 0; i < n; i++) parts[key + '#' + i] = s.slice(i * CACHE_CHUNK, (i + 1) * CACHE_CHUNK);
  parts[key + '#n'] = String(n);
  try { cache_().putAll(parts, CACHE_TTL); } catch (e) { console.warn('cache put skipped: ' + e); }
}

/** Everything the page needs in one round trip. dateKey = 'yyyy-MM-dd' (defaults to today). */
function getAppData(dateKey) {
  const t0 = Date.now(), today = Utilities.formatDate(new Date(), CONFIG.TZ || Session.getScriptTimeZone(), 'yyyy-MM-dd');
  dateKey = dateKey || today;
  const key = [CACHE_SHAPE, cache_().get('gen') || '0', today, dateKey].join('|');
  const hit = cacheGet_(key);
  if (hit) {
    const ss = ss_();
    hit.activity = getActivityData_(ss, dateKey, ss.getSpreadsheetTimeZone());   // steps arrive from outside the app, so always fresh
    console.log('getAppData: cache hit, ' + (Date.now() - t0) + ' ms');
    return hit;
  }
  const d = buildAppData_(dateKey);
  cachePut_(key, d);
  return d;
}
/** After a save: start a new cache generation, then rebuild from the Sheet. */
function freshAppData_(dateKey) { bumpCache_(); return getAppData(dateKey); }

/**
 * Set a new daily calorie target from the app (the weight-trend estimate on the Progress tab).
 * Writes Start Here!B7 and adds a row to the Calorie history table below it, as the sheet asks for.
 */
function setCalorieTarget(kcal, dateKey) {
  kcal = Math.round(Number(kcal));
  if (!(kcal >= 1200 && kcal <= 5000)) throw new Error('Target must be between 1,200 and 5,000 kcal');
  const sh = ss_().getSheetByName('Start Here');
  sh.getRange('B7').setValue(kcal);
  // The history table runs from row 19 down to the next section's heading; add a row to it if it is full.
  const col = sh.getRange('A19:A80').getValues().map(x => x[0]);
  let stop = col.findIndex((x, i) => i > 0 && typeof x === 'string' && x.trim() !== ''); if (stop < 0) stop = col.length;
  let r = col.slice(0, stop).findIndex(x => x === '');
  if (r < 0) { sh.insertRowBefore(19 + stop); r = stop; }
  sh.getRange(19 + r, 1, 1, 3).setValues([[new Date(), kcal, 'From the weight-trend estimate in the app']]);
  return freshAppData_(dateKey);
}
/** Called by the 15-minute trigger so the next app open is fast and reflects edits made in the Sheet. */
function warmCache_() { bumpCache_(); getAppData(null); }

function buildAppData_(dateKey) {
  try { fillMissingMacros_(); } catch (e) { console.warn('macro fill: ' + e); }   // one time only; does nothing afterwards
  const t0 = Date.now(), lap = [], mark = n => lap.push(n + ' ' + (Date.now() - t0));   // timing, shown in Executions logs
  const ss = ss_(), tz = ss.getSpreadsheetTimeZone(); mark('open');
  const today = key_(new Date(), tz);
  dateKey = dateKey || today;

  const daily = ss.getSheetByName('Daily Log');
  const dv = daily.getRange(2, 1, daily.getLastRow() - 1, Math.min(20, daily.getMaxColumns())).getValues();
  let entry = null;
  const series = [], creaDays = [];
  dv.forEach(r => {
    if (!(r[0] instanceof Date)) return;
    const k = key_(r[0], tz);
    if (k === dateKey) entry = { date: k, weight: num_(r[1]), sleep: num_(r[2]), energy: num_(r[3]),
      protein: r[4], meals: num_(r[5]), water: r[6], notes: r[7], mealsDetail: String(r[11] || ''), hr: num_(r[16]), mind: num_(r[17]) || 0, stretch: num_(r[18]) || 0, creatine: num_(r[19]) || 0 };
    if (k <= today && num_(r[19]) > 0) creaDays.push(k);
    if (k <= today && (r[1] !== '' || r[2] !== '' || num_(r[12]) > 0 || r[16] !== '' || num_(r[17]) > 0 || num_(r[18]) > 0)) series.push({ m: num_(r[17]) || null, f: num_(r[18]) || null, p: num_(r[13]) || null, wo: num_(r[14]) || null, d: k, w: num_(r[1]), s: num_(r[2]), wa: num_(r[8]), k: num_(r[12]) || null, hr: num_(r[16]) });
  });

  mark('daily');
  const weekly = ss.getSheetByName('Weekly Summary').getRange(2, 1, 52, 12).getValues()
    .filter(r => r[0] instanceof Date && key_(r[0], tz) <= today)
    .map(r => ({ wk: key_(r[0], tz), avg: num_(r[1]), chg: num_(r[2]), toGoal: num_(r[3]), workouts: num_(r[4]) || 0,
      sleep: num_(r[5]), protein: num_(r[6]) || 0, trend: String(r[7] || ''), rate2: num_(r[8]), cal: String(r[9] || ''), kcal: num_(r[11]) }));

  mark('weekly');
  const sh = ss.getSheetByName('Start Here');
  const targets = { start: num_(sh.getRange('B5').getValue()), goal: num_(sh.getRange('B6').getValue()),
    calories: num_(sh.getRange('B7').getValue()), workouts: CONFIG.WEEKLY_WORKOUT_TARGET || 3, mindful: CONFIG.MINDFUL_GOAL_MIN || 10, stretch: CONFIG.STRETCH_GOAL_MIN || 5, low: num_(sh.getRange('B12').getValue()),
    high: num_(sh.getRange('B13').getValue()), phase: String(sh.getRange('B14').getValue()) };

  mark('targets');
  const wl = ss.getSheetByName('Workout Log');
  const wv = wl.getRange(2, 1, Math.max(wl.getLastRow() - 1, 1), 7).getValues().filter(r => r[0] instanceof Date && r[2] !== '');
  const last = {}, lastSession = {};
  let lastLetter = null, lastDate = null;
  wv.forEach(r => {
    last[r[2]] = { date: key_(r[0], tz), sets: num_(r[3]), reps: String(r[4]), weight: num_(r[5]) };
    const l = String(r[1] || '');
    if (l) lastSession[l] = key_(r[0], tz);
    if (WORKOUTS[l]) { lastLetter = l; lastDate = key_(r[0], tz); }   // projects don't move the main rotation
  });

  mark('workouts');
  const cal = weekly.filter(w => w.cal).pop() || null;
  const food = getFoodData_(ss, dateKey, tz); mark('food');
  const activity = getActivityData_(ss, dateKey, tz); mark('activity');
  const chores = getChores_(ss, today); mark('chores');
  const tests = getTests_(ss, tz); mark('tests');
  const sport = getSport_(ss, tz); mark('sport');
  const busy = getBusy_(), trophies = getTrophies_();
  console.log('getAppData: built from the Sheet, ms: ' + lap.join(', '));
  // Workout history for the Body tab (recovery, weekly sets, strength): [date, session, exercise, sets, reps, weight], last 16 weeks.
  const since = Utilities.formatDate(new Date(Date.now() - 112 * 86400000), tz, 'yyyy-MM-dd');
  const wlog = wv.map(r => [key_(r[0], tz), String(r[1] || ''), String(r[2]), num_(r[3]), String(r[4] || ''), num_(r[5])]).filter(r => r[0] >= since);
  return { today, dateKey, entry, series: series.slice(-120), weekly, targets, last, wlog,
    next: nextWorkout_(Number(Utilities.formatDate(new Date(), tz, 'u')), lastLetter), workoutInfo: WORKOUT_INFO, lastLetter, lastWorkoutDate: lastDate, lastSession, workouts: WORKOUTS, projects: PROJECTS, calCheck: cal, profile: CONFIG.PROFILE || null, food, activity, chores, tests, sport, busy, trophies, creatine: { days: creaDays.slice(-120), dose: CONFIG.CREATINE_G || 5 }, stretches: STRETCHES, routines: STRETCH_ROUTINES, videos: VIDEOS, videoBackups: VIDEO_BACKUPS, videoBroken: brokenVideos_(ss), name: CONFIG.NAME || '' };
}

/* ---------- Busy-week mode: { since, until, ended } in the script properties (one small value, no Sheet needed) ---------- */
function getBusy_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('BUSY') || 'null'); } catch (e) { return null; }
}
/** Turn busy-week mode on until a date ('yyyy-MM-dd'), or off when until is empty. */
function setBusy(until, dateKey) {
  const props = PropertiesService.getScriptProperties(), cur = getBusy_() || {};
  const today = key_(new Date(), ss_().getSpreadsheetTimeZone());
  if (until) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(until) || until < today) throw new Error('Pick a date from today on.');
    const running = cur.since && !cur.ended && cur.until >= today;
    props.setProperty('BUSY', JSON.stringify({ since: running ? cur.since : today, until }));
  } else {
    if (!cur.since) return freshAppData_(dateKey);
    props.setProperty('BUSY', JSON.stringify({ since: cur.since, until: cur.until, ended: today }));
  }
  return freshAppData_(dateKey);
}

/* ---------- Trophies: { id: 'yyyy-MM-dd' } saved the first time each is earned, so they never disappear ---------- */
function getTrophies_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('TROPHIES') || '{}'); } catch (e) { return {}; }
}
/** Add newly earned trophies. Existing ones keep their first date. Returns everything saved. */
function saveTrophies(earned) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const cur = getTrophies_();
    Object.keys(earned || {}).forEach(id => {
      if (/^[a-z0-9]{2,20}$/.test(id) && /^\d{4}-\d{2}-\d{2}$/.test(String(earned[id])) && !cur[id]) cur[id] = String(earned[id]);
    });
    PropertiesService.getScriptProperties().setProperty('TROPHIES', JSON.stringify(cur));
    bumpCache_();
    return cur;
  } finally { lock.releaseLock(); }
}

/** Write one Daily Log row (finds the row by date). */
function saveDaily(o) {
  const ss = ss_(), tz = ss.getSpreadsheetTimeZone(), sh = ss.getSheetByName('Daily Log');
  const col = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  const i = col.findIndex(r => r[0] instanceof Date && key_(r[0], tz) === o.date);
  if (i < 0) throw new Error('That date is not in the Daily Log: ' + o.date);
  const row = i + 2;
  const v = x => (x === null || x === undefined) ? '' : x;
  sh.getRange(row, 2, 1, 7).setValues([[v(o.weight), v(o.sleep), v(o.energy), v(o.protein), v(o.meals), v(o.water), v(o.notes)]]);
  if (sh.getRange(1, 12).getValue() === '') sh.getRange(1, 12).setValue('Meals detail (app)');
  sh.getRange(row, 12).setValue(o.mealsDetail || '');
  // Resting heart rate (bpm), entered by hand from the watch. Ignore anything outside a human range.
  if (sh.getRange(1, 17).getValue() === '') sh.getRange(1, 17).setValue('Resting HR').setFontWeight('bold');
  const hr = num_(o.hr);
  sh.getRange(row, 17).setValue(hr !== null && hr >= 30 && hr <= 220 ? Math.round(hr) : '');
  SpreadsheetApp.flush();
  return freshAppData_(o.date);
}

/** Add (or with a negative number, remove) mindful minutes for a day. Stored in Daily Log column R. */
function addMindful(dateKey, minutes) { return addMinutes_(dateKey, minutes, 18, 'Mindful min'); }

/** Add (or remove) stretching minutes for a day. Stored in Daily Log column S. */
function addStretch(dateKey, minutes) { return addMinutes_(dateKey, minutes, 19, 'Stretch min'); }

/** Log (grams > 0) or clear (0) the day's creatine. Stored in Daily Log column T, in grams. */
function setCreatine(dateKey, grams) {
  const g = num_(grams);
  if (g === null || g < 0 || g > 20) throw new Error('Creatine should be between 0 and 20 g');
  const ss = ss_(), tz = ss.getSpreadsheetTimeZone(), sh = ss.getSheetByName('Daily Log');
  const col = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  const i = col.findIndex(r => r[0] instanceof Date && key_(r[0], tz) === dateKey);
  if (i < 0) throw new Error('That date is not in the Daily Log: ' + dateKey);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (sh.getMaxColumns() < 20) sh.insertColumnsAfter(sh.getMaxColumns(), 20 - sh.getMaxColumns());
    const head = String(sh.getRange(1, 20).getValue()).trim();
    if (head && head !== 'Creatine g') throw new Error('Daily Log column T is already used for "' + head + '", so creatine was not saved');
    if (!head) sh.getRange(1, 20).setValue('Creatine g').setFontWeight('bold');
    sh.getRange(i + 2, 20).setValue(g > 0 ? g : '');
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return freshAppData_(dateKey);
}

/** Shared by Calm and Flexibility: add minutes to one Daily Log cell. The lock stops two quick taps from overwriting each other. */
function addMinutes_(dateKey, minutes, colNo, header) {
  const ss = ss_(), tz = ss.getSpreadsheetTimeZone(), sh = ss.getSheetByName('Daily Log');
  const col = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  const i = col.findIndex(r => r[0] instanceof Date && key_(r[0], tz) === dateKey);
  if (i < 0) throw new Error('That date is not in the Daily Log: ' + dateKey);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (sh.getMaxColumns() < colNo) sh.insertColumnsAfter(sh.getMaxColumns(), colNo - sh.getMaxColumns());
    if (sh.getRange(1, colNo).getValue() === '') sh.getRange(1, colNo).setValue(header).setFontWeight('bold');
    const cell = sh.getRange(i + 2, colNo);
    const total = Math.max(0, Math.min(240, (num_(cell.getValue()) || 0) + (num_(minutes) || 0)));
    cell.setValue(total || '');
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return freshAppData_(dateKey);
}

/** Append one workout session (one row per exercise) to the Workout Log. */
function saveWorkout(o) {
  if (!o.items || !o.items.length) throw new Error('No exercises marked done.');
  const ss = ss_(), sh = ss.getSheetByName('Workout Log');
  const a = sh.getRange(2, 1, sh.getMaxRows() - 1, 1).getValues();
  let r = a.findIndex(x => x[0] === '') + 2;
  if (r < 2) r = sh.getMaxRows() + 1;
  const needEnd = r + o.items.length - 1;
  if (needEnd > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), needEnd - sh.getMaxRows() + 50);
  // Build the date in the Sheet's own time zone so it never shifts to the previous day.
  const date = Utilities.parseDate(o.date, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  sh.getRange(r, 1, o.items.length, 7).setValues(o.items.map(it =>
    [date, o.letter, it.ex, num_(it.sets), String(it.reps || ''), num_(it.weight), it.notes || '']));
  sh.getRange(r, 1, o.items.length, 1).setNumberFormat('ddd mmm d');
  // Column H counts sessions for the weekly total: 1 on the first row of a main session, 0 for project rows.
  // Comparing the letter too means a main workout logged after a project on the same day still counts.
  if (PROJECTS[o.letter]) sh.getRange(r, 8, o.items.length, 1).setValue(0);
  else sh.getRange(r, 8, o.items.length, 1).setFormulaR1C1('=IF(R[0]C1="","",IF(OR(R[0]C1<>R[-1]C1,R[0]C2<>R[-1]C2),1,0))');
  SpreadsheetApp.flush();
  return freshAppData_(o.date);
}

/** One-time: make Weekly Summary workout counts use whole columns so the log can grow past row 401. */
function widenWorkoutRanges() {
  const sh = ss_().getSheetByName('Weekly Summary');
  const f = [];
  for (let r = 2; r <= 53; r++) f.push([`=SUMIFS('Workout Log'!H:H,'Workout Log'!A:A,">="&A${r},'Workout Log'!A:A,"<"&A${r}+7)`]);
  sh.getRange(2, 5, f.length, 1).setFormulas(f);
}

/** One-time maintenance: align the Sheet's time zone with CONFIG.TZ and remove rows whose note is TEST. */
function maintenance() {
  const ss = ss_();
  ss.setSpreadsheetTimeZone(CONFIG.TZ);
  const dl = ss.getSheetByName('Daily Log');
  const dv = dl.getRange(2, 8, dl.getLastRow() - 1, 1).getValues();
  dv.forEach((r, i) => { if (r[0] === 'TEST') { dl.getRange(i + 2, 2, 1, 7).clearContent(); dl.getRange(i + 2, 12).clearContent(); } });
  mark('targets');
  const wl = ss.getSheetByName('Workout Log');
  const wv = wl.getRange(2, 7, wl.getLastRow() - 1, 1).getValues();
  wv.forEach((r, i) => { if (r[0] === 'TEST') wl.getRange(i + 2, 1, 1, 7).clearContent(); });
  console.log('Sheet time zone: ' + ss.getSpreadsheetTimeZone());
}

// ---------- Weekly quest: household chores, ticked off once a week ----------
// Two tabs in the tracker Sheet hold it. "Chores" is the list (one chore per row; edit it there or in the app).
// "Chore Log" is the record: one row each time a chore is ticked, tagged with the Monday of its week. A week runs Monday to Sunday,
// so the list starts fresh every Monday and the weekend is the last chance to finish it.
const CHORE_SEED = ['Clean the bathrooms', "Kibby's litter"];

/** The Monday of the week a date falls in. Works on 'yyyy-MM-dd' text only, so time zones and clock changes can't shift it. */
function weekOf_(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number), noon = new Date(Date.UTC(y, m - 1, d, 12));
  return new Date(noon.getTime() - ((noon.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
}
function choreSheets_(ss) {
  let list = ss.getSheetByName('Chores'), log = ss.getSheetByName('Chore Log');
  if (!list) {
    list = ss.insertSheet('Chores'); list.getRange(1, 1).setValue('Chore').setFontWeight('bold'); list.setFrozenRows(1);
    list.getRange(2, 1, CHORE_SEED.length, 1).setValues(CHORE_SEED.map(c => [c])); list.setColumnWidth(1, 260);
  }
  if (!log) {
    log = ss.insertSheet('Chore Log'); log.getRange('A:C').setNumberFormat('@');   // keep dates as plain text so they read back exactly as written
    log.getRange(1, 1, 1, 4).setValues([['Week of (Monday)', 'Chore', 'Done on', 'Out of']]).setFontWeight('bold'); log.setFrozenRows(1);
  }
  return { list, log };
}
/** Rows as text. getDisplayValues reads what the cell shows, so a date Sheets converted on its own still comes back as 'yyyy-MM-dd'. */
function choreRows_(sh, cols) { const n = sh.getLastRow() - 1; return n > 0 ? sh.getRange(2, 1, n, cols).getDisplayValues() : []; }
function getChores_(ss, today) {
  const { list, log } = choreSheets_(ss), week = weekOf_(today);
  const names = choreRows_(list, 1).map(r => String(r[0]).trim()).filter(Boolean), done = {}, past = {};
  choreRows_(log, 4).forEach(r => {
    const wk = String(r[0]), name = String(r[1]);
    if (wk === week) { if (names.includes(name)) done[name] = String(r[2]); return; }
    const h = past[wk] = past[wk] || { wk, done: 0, of: 0 }; h.done++; h.of = Math.max(h.of, Number(r[3]) || 0);
  });
  const history = Object.values(past).filter(h => h.wk < week).sort((a, b) => a.wk < b.wk ? 1 : -1).slice(0, 4);
  return { week, list: names, done, history };
}
/** Tick or untick one chore for the current week. */
function toggleChore(name, on, dateKey) {
  const ss = ss_(), tz = ss.getSpreadsheetTimeZone(), today = key_(new Date(), tz), week = weekOf_(today);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const { list, log } = choreSheets_(ss), rows = choreRows_(log, 2);
    const hits = rows.map((r, i) => String(r[0]) === week && String(r[1]) === name ? i + 2 : 0).filter(Boolean);
    if (on && !hits.length) {
      const row = log.getLastRow() + 1, cells = log.getRange(row, 1, 1, 4);
      log.getRange(row, 1, 1, 3).setNumberFormat('@');   // text first, then the values, so the dates are stored exactly as written
      cells.setValues([[week, name, today, choreRows_(list, 1).filter(r => String(r[0]).trim()).length]]);
    }
    if (!on) hits.reverse().forEach(r => log.deleteRow(r));   // bottom-up so row numbers stay valid
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return freshAppData_(dateKey);
}
/** Add a chore to the list, or remove one. Removing it keeps its past weeks in the log. */
function editChore(name, add, dateKey) {
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!name) throw new Error('Type a name for the chore first.');
  const ss = ss_(), lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const { list } = choreSheets_(ss), rows = choreRows_(list, 1), at = rows.findIndex(r => String(r[0]).trim().toLowerCase() === name.toLowerCase());
    if (add && at < 0) list.appendRow([name]);
    if (!add && at >= 0) list.deleteRow(at + 2);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return freshAppData_(dateKey);
}

if (typeof module !== 'undefined') module.exports = { nextWorkout_, WORKOUTS, WORKOUT_INFO, PROJECTS, weekOf_ }; // Node tests only
