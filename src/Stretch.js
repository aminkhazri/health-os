/**
 * Health OS — stretching routines and demo videos.
 * Everything here is plain data, so changing a routine or swapping a video is a one-line edit.
 */

// Each stretch: a one-line cue shown on the guided screen.
const STRETCHES = {
  'Cat-cow': 'On hands and knees. Round your back up, then let it sink. Slow, with your breath.',
  "Child's pose": 'Knees wide, sit back on your heels, arms long in front. Let your forehead rest.',
  "World's greatest stretch": 'Long lunge, both hands inside the front foot. Reach the inside arm to the ceiling and look at it.',
  'Downward dog': 'Hands and feet on the floor, hips high. Bend your knees as much as you need; press the floor away.',
  'Thread the needle': 'On hands and knees. Slide one arm under the other until the shoulder rests down. Breathe into your upper back.',
  'Half-kneeling hip flexor stretch': 'One knee down, other foot forward. Squeeze the glute of the down leg and shift forward. Stay tall.',
  'Lying hamstring stretch': 'On your back. Hold behind one thigh and straighten that knee until you feel the back of the leg.',
  'Figure-four stretch': 'On your back. Cross one ankle over the other knee and pull both legs toward your chest.',
  'Standing calf stretch': 'Hands on a wall, one leg back with the heel down and knee straight. Lean in.',
  'Butterfly stretch': 'Sit tall, soles of the feet together. Let the knees fall open; hinge forward a little from the hips.',
  'Doorway chest stretch': 'Forearm on a door frame, elbow at shoulder height. Step through until the chest opens.',
  'Supine spinal twist': 'On your back. Drop one knee across your body, arms wide, both shoulders heavy on the floor.',
  // Cool-down stretches (the cool-down is built from the day's workout; see Cooldown.html)
  'Walk it off': 'Walk slowly around the room or in place, shoulders loose, breathing through your nose. Let your heart rate come down before you stretch.',
  'Cool-down breathing': 'Lie on your back, knees bent, one hand on your belly. Breathe in through the nose for 4, out slowly for 6. Let the floor take your weight.',
  'Side-lying quad stretch': 'Lie on your side. Hold the top ankle and gently pull the heel toward your glute, knees together, hips pushed slightly forward.',
  'Bent-knee calf stretch': 'Hands on a wall, one foot back, heel down. Bend the back knee a little until you feel it low in the calf, above the heel.',
  'Kneeling shin stretch': 'Kneel with the tops of your feet flat on the floor and sit back toward your heels. Lift the knees a little to feel more along the shins.',
  'Cross-body shoulder stretch': 'Bring one arm straight across your chest and hug it in just above the elbow with the other arm. Keep the shoulder down, away from your ear.',
  'Overhead triceps stretch': 'Reach one hand down between your shoulder blades. With the other hand, gently press that elbow back and down.',
  'Wall biceps stretch': 'Palm flat on a wall at shoulder height, fingers pointing back, arm straight. Slowly turn your chest away from the wall.',
  'Wrist flexor stretch': 'Arm straight in front, palm up. With the other hand, gently pull the fingers down and back toward you.',
  "Child's pose side reach": "Child's pose, then walk both hands over to one side until you feel the opposite side of your back and armpit open. Breathe into the ribs.",
  'Neck side stretch': 'Sit or stand tall. Tilt one ear toward the shoulder and rest that hand lightly on your head. Let the other shoulder drop.',
  'Cobra stretch': 'Lie face down, hands under your shoulders. Press up gently, hips staying on the floor, until you feel the front of your stomach stretch.',
  'Standing side bend': 'Stand tall, feet together. Reach one arm overhead and lean to the opposite side, without twisting or leaning forward.',
  'Knees-to-chest': 'On your back, hug both knees to your chest and let your lower back sink into the floor. Rock gently side to side.',
  // Hip mobility project
  '90/90 hip switch': 'Sit with both knees bent at 90°, one in front, one to the side. Rotate both knees to the other side and back. Sit tall; use your hands behind you at first.',
  'Hip CARs': 'On hands and knees. Lift one knee out to the side and draw the biggest slow circle you can with it, keeping the rest of your body still.',
  'Pigeon pose': 'Front shin across the mat, back leg long. Square your hips and fold forward until you feel the outer hip. Pad under the hip if needed.',
  'Frog stretch': 'On hands and knees, slide your knees wide with feet out to the sides. Rock your hips slowly back toward your heels.',
  'Deep squat hold': 'Feet a bit wider than hips, sink as low as you can with heels down. Hold a door frame or a light dumbbell at your chest. Push knees out with your elbows.',
  'Cossack squat': 'Wide stance. Shift down into one leg, keeping the other straight with toes up, then switch sides slowly. Only go as deep as is comfortable.',
  // Soccer armor project (strength moves: these cues show in their Demo panel)
  'Nordic hamstring curl': 'Kneel on a cushion with your heels hooked under a heavy couch (or someone holding your ankles). Keep a straight line from knees to head and lower forward as slowly as you can, then catch yourself with your hands and push back up. Never bend at the hips.',
  'Copenhagen plank': 'Side plank on your forearm with your top knee (easier) or ankle (harder) resting on a couch or chair. Lift your hips so your body is straight; the bottom leg can hang. The inside of the top thigh does the work.',
  'Skater hop and stick': 'Hop sideways from one foot to the other like a speed skater. Land softly on the ball of the foot, knee over the toes and never caving inward, and hold the landing still for 2 seconds.',
  'Single-leg squat to chair': 'Stand on one leg in front of a chair. Sit back slowly until you touch the seat, then stand up on the same leg. Keep the knee in line with your toes. Use a higher seat if it is too hard.',
  'Single-leg balance reach': 'Stand on one leg with the knee slightly bent. Reach the other foot forward, out to the side and behind, touching the floor lightly, without losing balance. Barefoot is harder.',
  // Anywhere 15 project (busy weeks): cues show in their Demo panel
  'Bodyweight squat': 'Feet shoulder-width, toes slightly out. Sit your hips back and down until thighs are about parallel, chest up, knees over the toes. Stand up tall.',
  'Reverse lunge': 'Step one foot back and lower until both knees are bent about 90°, back knee just off the floor. Push through the front heel to stand. Alternate legs.',
  'Glute bridge': 'On your back, knees bent, feet flat near your hips. Drive through the heels and lift your hips until your body is straight from knees to shoulders. Squeeze 2 s, lower slowly.',
  // Soccer warm-up routine (a short version of FIFA's "11+" warm-up)
  'Easy jog': 'Jog at an easy pace back and forth over about 15–20 steps. Loosen up the arms.',
  'Jog with hip out': 'Jog, and every few steps lift one knee forward and open it out to the side, then put the foot down. Alternate legs.',
  'Jog with hip in': 'Jog, and every few steps lift one knee out to the side and bring it round to the front, then put the foot down. Alternate legs.',
  'Side shuffle': 'Low, quick side steps, feet never crossing, then back the other way. Stay on the balls of your feet.',
  'Quick forward and back runs': 'Sprint 2–3 steps forward, then quickly backpedal 1–2 steps, and repeat. Short, quick steps.',
  'Side plank': 'On one forearm, elbow under the shoulder, feet stacked. Lift your hips so your body is a straight line and hold. Don\'t let the hips drop.',
  'Plank': 'Forearms and toes, body straight from head to heels. Squeeze glutes and stomach; don\'t let the hips sag or lift.',
  'Squat to calf raise': 'Squat down to thighs about parallel, stand up, and rise onto your toes at the top. Knees over the toes, never caving in.',
  'Vertical jumps': 'Squat a little and jump straight up. Land softly on the balls of your feet with knees bent and in line with the toes.',
  'Bounding run': 'Run with long, springy strides: drive the knee of the front leg up high and swing the opposite arm. Land on the ball of the foot.',
  'Plant and cut': 'Jog 4–5 steps, plant the outside foot and cut sharply to the other side, then accelerate away. Knee over the toes when you plant.',
};

// Each step: [stretch, seconds, eachSide]. eachSide = the timer runs once for the left and once for the right.
const STRETCH_ROUTINES = [
  { id: 'wake', icon: '🌅', name: 'Wake-up', when: 'Mornings, after you weigh in', steps: [
    ['Cat-cow', 60, false], ["Child's pose", 45, false], ["World's greatest stretch", 40, true],
    ['Downward dog', 45, false], ['Thread the needle', 35, true]] },
  { id: 'legs', icon: '⚽', name: 'Legs + hips', when: 'After a workout, or any time your legs feel tight', steps: [
    ['Half-kneeling hip flexor stretch', 40, true], ['Lying hamstring stretch', 40, true], ['Figure-four stretch', 40, true],
    ['Standing calf stretch', 30, true], ['Butterfly stretch', 60, false]] },
  { id: 'unwind', icon: '🌙', name: 'Unwind', when: 'After UPS, before bed', steps: [
    ["Child's pose", 60, false], ['Doorway chest stretch', 30, true], ['Supine spinal twist', 45, true],
    ['Figure-four stretch', 30, true], ['Cat-cow', 30, false]] },
  // Project routine: shown under "Projects" in the Stretch tab. Counts toward the Flex bar like the others.
  { id: 'hips', icon: '🦋', name: 'Hip mobility', project: true, when: 'Daily for 4 weeks, then 4 times a week. Evenings or after workouts.',
    why: 'Tight hips limit squat depth, stride length and kicking range, and pull on the lower back. Daily practice loosens them faster than occasional long sessions.',
    steps: [['90/90 hip switch', 60, false], ['Hip CARs', 30, true], ['Half-kneeling hip flexor stretch', 45, true],
      ['Pigeon pose', 45, true], ['Frog stretch', 60, false], ['Deep squat hold', 60, false], ['Cossack squat', 60, false]] },
  // Soccer armor project: an 8-minute version of FIFA's "11+" warm-up (running, then strength and balance, then fast running).
  // The full program takes about 20 minutes; this keeps one or two moves from each part.
  { id: 'soccer', icon: '🥅', name: 'Soccer warm-up', project: true, when: 'Before every game, practice or run. Outside, or anywhere with 15–20 steps of space.',
    why: "Based on FIFA's 11+ warm-up, which was built to prevent soccer injuries. It wakes up the muscles and joints you use to sprint, land, cut and change direction.",
    steps: [['Easy jog', 60, false], ['Jog with hip out', 30, false], ['Jog with hip in', 30, false], ['Side shuffle', 30, false], ['Quick forward and back runs', 30, false],
      ['Plank', 30, false], ['Side plank', 20, true], ['Nordic hamstring curl', 40, false], ['Single-leg balance reach', 30, true],
      ['Squat to calf raise', 30, false], ['Vertical jumps', 30, false], ['Bounding run', 30, false], ['Plant and cut', 40, false]] },
];

/** Pure: total seconds in a routine (a step done on each side counts twice). */
function routineSeconds_(routine) {
  return routine.steps.reduce((sum, s) => sum + s[1] * (s[2] ? 2 : 1), 0);
}

// Demo videos: exercise or stretch name -> YouTube video ID (the part after "watch?v=" or "/shorts/").
// Most are portrait YouTube Shorts; some FIFA 11+ warm-up drills and a few stretches only exist as landscape clips. The dumbbell moves
// used to come from the DEMIC channel (3D-animated form clips) until DEMIC took those clips down in Dec 2026; see the note below.
// Dec 17 2026: three clips stopped playing (hip thrust, heel-raised goblet squat, split squat hold) and were swapped for working ones.
// Dec 20 2026: DEMIC took down almost its whole library, so all 12 of its clips (14 moves) were swapped for Shorts from other
// channels, and every move got a backup clip (VIDEO_BACKUPS below). VideoCheck.js keeps a list of them and records any that fail to play.
// Dec 24 2026: two of those new clips (standing calf raise, dumbbell shrug) were removed by their channel; their backups became
// the main clips and new backups were added.
// Dec 26 2026: Band pull-apart (Workout A) became the Bent-over rear delt raise with dumbbells, since there's no band at home.
// These are other people's videos; the app only plays them from YouTube, it doesn't copy them. To swap one, change its ID here.
const VIDEOS = {
  // Added Dec 2026; each checked with YouTube's embed check (exists, can be played in the app). Warm-up drills: FIFA's official 11+ series.
  'Bodyweight squat': 'ZLJBfYF_oO0',
  'Reverse lunge': '-HjB2x75haE',
  'Glute bridge': 'bcnun1NjZ1E',
  'Plank': 'A2b2EmIg0dA',
  'Cross-body shoulder stretch': 'q1QZ3h8HVtw',
  'Overhead triceps stretch': 'tIWf-FL_Etk',
  'Side-lying quad stretch': 'tlG6A8CqClk',
  'Bent-knee calf stretch': 'v9k8lKIntJ8',
  'Kneeling shin stretch': 'wLnYZRHLhnY',
  'Wall biceps stretch': 'aCc029Q7OQw',
  'Wrist flexor stretch': 'RRM63cEPGa8',
  "Child's pose side reach": 'YTAwpiX2Dsg',
  'Neck side stretch': 'z1h3rWViXKs',
  'Cobra stretch': '9Z7IO95Np2g',
  'Standing side bend': 'Vko-SJok-fk',
  'Knees-to-chest': '5R7eWaNWO3U',
  'Skater hop and stick': 'Ng4Xq_nND90',
  'Single-leg squat to chair': 'cLZynTHQ15c',
  'Single-leg balance reach': 'kpavPDJcDnE',
  'Jog with hip out': 'rPugh9vf9Hg',
  'Jog with hip in': 'dyeV-K5wmQA',
  'Side shuffle': '67FEXBx_G6g',
  'Quick forward and back runs': '-qLxW9S1CoM',
  'Squat to calf raise': '_zYjf23XcRU',
  'Vertical jumps': 'MY-IC4ptlhU',
  'Bounding run': '1FTBApO6WWI',
  'Plant and cut': 'mFpOPRUohgA',

  // Workout A
  'Goblet squat': 'lRYBbchqxtI', 'Dumbbell floor press': 'UBmpZ7l5Nlk', 'One-arm dumbbell row': 'WOnc1kTERm8',
  'Dumbbell Romanian deadlift': 'hu3jRvTc_po', 'Dumbbell shoulder press': 'k6tzKisR3NY', 'Bent-over rear delt raise': 'LsT-bR_zxLo',
  // Workout B
  'Bulgarian split squat': 'or1frhkjBDc', 'Single-leg Romanian deadlift': 'R_fJ6H3FlVw', 'Dumbbell hip thrust': 'QqtLsnNthbA',
  'Heel-raised goblet squat': 'whLoBR-2QJg', 'Standing calf raise': 'fZYTVO9-Ggk', 'Dead bug': 'DqLL45uk2Tk',
  // Workout C
  'Push-up': 'UBSR9UHfVbc', 'Band row': 'bBpK36TAQww', 'Incline dumbbell press': '8fXfwG4ftaQ',
  'Dumbbell lateral raise': 'xyK8UiC-BUw', 'Dumbbell curl': 'ZD0a8BK_0hQ', 'Overhead triceps extension': 'b_r_LW4HEcM',
  // Stretches
  'Cat-cow': '2of247Kt0tU', "Child's pose": '0KCP6cIzWoc', "World's greatest stretch": '7XheaZERvBQ',
  'Downward dog': 'M-3LOTCxLLw', 'Thread the needle': 'h6_v-dZGLjY', 'Half-kneeling hip flexor stretch': 'k9kK6su9F1c',
  'Lying hamstring stretch': 'U3Y84oBe8fc', 'Figure-four stretch': 'ckHZyA99Das', 'Standing calf stretch': 'tUA4MO1kXV8',
  'Butterfly stretch': 'kSHtwLxEEHw', 'Doorway chest stretch': 'O8rJw_TmC1Y', 'Supine spinal twist': 'ElKoMMaTPCM',
  // Neck project
  'Supine chin tuck': 'SCR25jcSVnU', 'Neck isometric hold': '-6ImdM-JmUU', 'Prone neck extension': 'G46gkrfa0NU',
  'Side-lying neck raise': 'QzDNcfVBS3U', 'Dumbbell shrug': 'VkZQsM7ZfsI',
  // Calves project
  'Single-leg deficit calf raise': 'E1mG5L9rpFc', 'Seated dumbbell calf raise': 'ar8nav0jGoE', 'Tibialis raise': 'pQcvW08rnAk',
  // Hip mobility project
  '90/90 hip switch': 'GC7YJ217uoU', 'Hip CARs': '5hPHUGoVCI4', 'Pigeon pose': 'AI5A1PRYX7E', 'Frog stretch': 'orMZYFWo9P0',
  'Deep squat hold': 'poKi7JPfuxE', 'Cossack squat': 'MJvazUpmdZU',
  // Isometric holds
  'Copenhagen plank': 'IXjQrC45D7s', 'Side plank': 'BFOyHDlY2UE', 'Split squat bottom hold': 'RHAnkjpxgDA',
  'Single-leg glute bridge hold': 'n1IZ168x2Bw', 'Push-up bottom hold': 'RTwLwjltBk8', "Dumbbell farmer's hold": 'Ozp9nI_w4xo',
  'Single-leg calf raise hold': 'We-HwkZJJPE',
  // Soccer armor project and warm-up
  'Nordic hamstring curl': 'glgjhCwJIIY',   // at-home setup with no partner
  'Easy jog': 'OEvZHDRK9Xs',                // an overview of the whole FIFA 11+ warm-up, shown at the start of the routine
};

// Backup clip for every move. The app plays it when the main clip is marked broken in the "Video check" tab, or when the main clip
// fails to play on the phone. Picked Dec 2026 from YouTube Shorts with the move in the title, checked by sight and by real embedded playback.
const VIDEO_BACKUPS = {
  'Bodyweight squat': '-5LhNSMBrEs',
  'Reverse lunge': 'b_2qgdXT_QQ',
  'Glute bridge': 'LORVjN2bg5o',
  'Plank': 'Nh4gKKqBbAo',
  'Cross-body shoulder stretch': 'FF_D0ysodVo',
  'Overhead triceps stretch': '-WFQhIRimnw',
  'Side-lying quad stretch': 'nUoSkE8eJO8',
  'Bent-knee calf stretch': 'Uxgkn4QWSZc',
  'Kneeling shin stretch': 'rxI3tuqUfNQ',
  'Wall biceps stretch': 'gamhEpBd5rU',
  'Wrist flexor stretch': 'terw732ixVo',
  "Child's pose side reach": '08hDppgS370',
  'Neck side stretch': 'TJp7Y7zdVgQ',
  'Cobra stretch': 'NP4PrPHpQIE',
  'Standing side bend': 'H5bjGU7hUeA',
  'Knees-to-chest': 'iAaLLSALFMg',
  'Skater hop and stick': 'AYMVfVLRhFk',
  'Single-leg squat to chair': 'NxJz1BTiSnQ',
  'Single-leg balance reach': '3sYSk-aVFac',
  'Jog with hip out': 'OEvZHDRK9Xs',
  'Jog with hip in': 'OEvZHDRK9Xs',
  'Side shuffle': 'OOoU9Ym7O1c',
  'Quick forward and back runs': 'DM_MiqLcEWI',
  'Squat to calf raise': 'k_j0U4mzDX0',
  'Vertical jumps': 'y0_Xz6eeuiY',
  'Bounding run': 'p6-_F8K886o',
  'Plant and cut': 'wJtKgDRNDbQ',
  'Goblet squat': '7-80HiXX1K8',
  'Dumbbell floor press': 'k8fvMnz42-g',
  'One-arm dumbbell row': 'zsqDaduikEU',
  'Dumbbell Romanian deadlift': 'fW8-0VV13w4',
  'Dumbbell shoulder press': 'e_R-s8Yw-B4',
  'Bent-over rear delt raise': '3icYcehmnsY',
  'Bulgarian split squat': 'UwiKYIBPy-Y',
  'Single-leg Romanian deadlift': 's32cCgmRV3I',
  'Dumbbell hip thrust': 'wYT_Ru0yGD0',
  'Heel-raised goblet squat': '8_6qdQ-TaNY',
  'Standing calf raise': 'hiufVkeXz3Y',
  'Dead bug': 'ZfZnirOwTcU',
  'Push-up': 'HHRDXEG1YCU',
  'Band row': 'yzCxAbfKImQ',
  'Incline dumbbell press': '5orOHJL2qS4',
  'Dumbbell lateral raise': 'JMt_uxE8bBc',
  'Dumbbell curl': 'iui51E31sX8',
  'Overhead triceps extension': 'mZ2Dfvwp2iI',
  'Cat-cow': 'FyCuSE3mDcc',
  "Child's pose": '3ML1-_K8cWQ',
  "World's greatest stretch": '4ikX8CvfeAI',
  'Downward dog': 'T9ZA30LL-kY',
  'Thread the needle': 'gyew25Vaqj8',
  'Half-kneeling hip flexor stretch': 'V01aVqxOhbU',
  'Lying hamstring stretch': 'GgQ_BjstYJc',
  'Figure-four stretch': '9xTQrtMcytM',
  'Standing calf stretch': '7SO6QzfBRaE',
  'Butterfly stretch': '6ki_Im1jFBI',
  'Doorway chest stretch': 'PWGuI3rTRx0',
  'Supine spinal twist': 'lyhWPzuGUHc',
  'Supine chin tuck': 'Jv6WlMVta0Q',
  'Neck isometric hold': 'j5X4NYI0PXA',
  'Prone neck extension': 'NfAT1cChMww',
  'Side-lying neck raise': '_zsfu6_MT8A',
  'Dumbbell shrug': 'j2-RccWDhDo',
  'Single-leg deficit calf raise': 'Gib5N2U6gDM',
  'Seated dumbbell calf raise': 'E7ks2N1SJ5M',
  'Tibialis raise': '-rP_9ZVBf9M',
  '90/90 hip switch': 'F5owFeKgpoc',
  'Hip CARs': 'C4MDREc9ERg',
  'Pigeon pose': 'pjmR5Kacu1w',
  'Frog stretch': '1wpyPsr0Rx0',
  'Deep squat hold': 'LPa3LKlQ7eU',
  'Cossack squat': 'rA_cC0Y6TWI',
  'Copenhagen plank': 'Rwap0_j5i5A',
  'Side plank': 'BtM0a9x1F5o',
  'Split squat bottom hold': 'egByzktIWZo',
  'Single-leg glute bridge hold': 'wGyDZHJZ18M',
  'Push-up bottom hold': 'vOFLX1TcFw4',
  "Dumbbell farmer's hold": '3CYMg06AGt0',
  'Single-leg calf raise hold': 'RHJIiWflo_s',
  'Nordic hamstring curl': 'GzxNzNRy9T0',
  'Easy jog': 'j2wj7-5ZHI0',
};

// Moves with no demo clip yet: their cue text is shown instead. Add a clip to VIDEOS and remove the name here.
const VIDEO_PENDING = ['Walk it off', 'Cool-down breathing'];   // no demo needed: the cue says it all

if (typeof module !== 'undefined') module.exports = { STRETCHES, STRETCH_ROUTINES, VIDEOS, VIDEO_BACKUPS, VIDEO_PENDING, routineSeconds_ }; // Node tests only
