/* fitrak: weekly plan, daily pop-up, streak and exercise library.
   Everything is stored in localStorage under one key. */
(() => {
  'use strict';

  /* ================= Static data ================= */

  const DAYS = [
    { short: 'Mon', jp: '月', long: 'Monday' },
    { short: 'Tue', jp: '火', long: 'Tuesday' },
    { short: 'Wed', jp: '水', long: 'Wednesday' },
    { short: 'Thu', jp: '木', long: 'Thursday' },
    { short: 'Fri', jp: '金', long: 'Friday' },
    { short: 'Sat', jp: '土', long: 'Saturday' },
    { short: 'Sun', jp: '日', long: 'Sunday' }
  ];

  const GROUPS = {
    chest: ['Chest', '胸'],
    back: ['Back', '背中'],
    legs: ['Legs', '脚'],
    shoulders: ['Shoulders', '肩'],
    arms: ['Arms', '腕'],
    core: ['Core', '体幹'],
    cardio: ['Cardio', '有酸素'],
    mobility: ['Mobility', '柔軟'],
    other: ['Other', 'その他']
  };

  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  // name, Japanese name, group, equipment, level, sets, reps, steps, tip
  const LIB = [
    ['Push-up', '腕立て伏せ', 'chest', 'Bodyweight', 'Beginner', 3, '12',
      ['Place your hands just wider than your shoulders and hold a straight line from head to heels.', 'Lower your chest to a fist above the floor, elbows about 45° from your body.', 'Press the floor away until your arms are straight.'],
      'Squeeze your glutes so your hips do not sag.'],
    ['Bench Press', 'ベンチプレス', 'chest', 'Barbell', 'Intermediate', 4, '8',
      ['Lie with your eyes under the bar, feet flat, shoulder blades pulled together.', 'Unrack the bar and lower it to your mid-chest, elbows about 45° out.', 'Press up and slightly back until your arms are straight.'],
      'Keep your wrists stacked over your elbows, and use a spotter for heavy sets.'],
    ['Incline Dumbbell Press', 'インクラインダンベルプレス', 'chest', 'Dumbbells', 'Intermediate', 3, '10',
      ['Set the bench to about 30° and rest the dumbbells on your thighs, then lean back.', 'Lower the weights beside your upper chest.', 'Press up until your arms are straight without clanging the dumbbells.'],
      'A low incline loads the upper chest without handing the work to your shoulders.'],
    ['Dumbbell Fly', 'ダンベルフライ', 'chest', 'Dumbbells', 'Intermediate', 3, '12',
      ['Lie flat with your arms above your chest and a soft bend in your elbows.', 'Open your arms in a wide arc until you feel a stretch across your chest.', 'Bring the weights back together along the same arc.'],
      'Pick a light weight. This is a stretch movement, not a press.'],
    ['Pull-up', '懸垂', 'back', 'Pull-up bar', 'Advanced', 3, '6',
      ['Hang from the bar with palms facing away, hands just wider than your shoulders.', 'Pull your shoulder blades down, then bring your chin over the bar.', 'Lower slowly until your arms are fully straight.'],
      'Cannot do one yet? Use a band, or practice slow lowering from the top.'],
    ['Bent-over Row', 'ベントオーバーロウ', 'back', 'Barbell', 'Intermediate', 4, '8',
      ['Hinge at the hips with a flat back until your torso is near parallel to the floor.', 'Pull the bar toward your lower ribs, leading with your elbows.', 'Lower under control without rounding your back.'],
      'If your torso swings, the weight is too heavy.'],
    ['Lat Pulldown', 'ラットプルダウン', 'back', 'Cable machine', 'Beginner', 3, '10',
      ['Sit with your thighs secured and grip the bar just wider than your shoulders.', 'Pull the bar to your upper chest, driving your elbows down.', 'Let the bar rise slowly until your arms are straight.'],
      'Think of pulling your elbows into your back pockets.'],
    ['Deadlift', 'デッドリフト', 'back', 'Barbell', 'Advanced', 3, '5',
      ['Stand with the bar over mid-foot, hinge down and grip just outside your knees.', 'Brace your core, keep your back flat and push the floor away.', 'Stand tall, then lower the bar back along your legs.'],
      'Start light and learn the hip hinge before adding weight.'],
    ['Back Squat', 'スクワット', 'legs', 'Barbell', 'Intermediate', 4, '8',
      ['Set the bar across your upper back, feet about shoulder width, toes slightly out.', 'Sit down and back until your thighs are at least parallel to the floor.', 'Drive through your whole foot to stand up.'],
      'Keep your knees tracking over your toes.'],
    ['Goblet Squat', 'ゴブレットスクワット', 'legs', 'Dumbbell', 'Beginner', 3, '10',
      ['Hold one dumbbell against your chest with both hands.', 'Squat down between your knees, keeping your chest tall.', 'Push up through your heels to stand.'],
      'A friendly way to learn squat depth and posture.'],
    ['Lunge', 'ランジ', 'legs', 'Bodyweight', 'Beginner', 3, '10 each leg',
      ['Stand tall and step forward into a long stride.', 'Lower until both knees are about 90°, torso upright.', 'Push through your front foot to return and switch legs.'],
      'Keep your front heel down and your hips level.'],
    ['Romanian Deadlift', 'ルーマニアンデッドリフト', 'legs', 'Barbell', 'Intermediate', 3, '10',
      ['Hold the bar at your hips with a soft bend in your knees.', 'Push your hips back and slide the bar down your thighs until your hamstrings stretch.', 'Squeeze your glutes to stand back up.'],
      'The bar stays close to your legs the entire time.'],
    ['Glute Bridge', 'ヒップリフト', 'legs', 'Bodyweight', 'Beginner', 3, '15',
      ['Lie on your back with knees bent and feet flat, hip width apart.', 'Press through your heels and lift your hips until your body forms a line.', 'Pause for a second at the top, then lower.'],
      'Do not arch your lower back. Finish the lift with your glutes.'],
    ['Calf Raise', 'カーフレイズ', 'legs', 'Bodyweight', 'Beginner', 3, '15',
      ['Stand with the balls of your feet on a step, heels hanging off.', 'Rise as high as you can onto your toes.', 'Lower slowly below the step for a full stretch.'],
      'Hold the top position for one second.'],
    ['Overhead Press', 'ショルダープレス', 'shoulders', 'Dumbbells', 'Intermediate', 3, '10',
      ['Hold the dumbbells at shoulder height, palms forward, ribs down.', 'Press straight up until your arms are fully extended.', 'Lower to your shoulders under control.'],
      'Squeeze your glutes so you do not lean back.'],
    ['Lateral Raise', 'サイドレイズ', 'shoulders', 'Dumbbells', 'Beginner', 3, '12',
      ['Stand with a light dumbbell in each hand at your sides.', 'Raise your arms out to shoulder height with a slight bend in your elbows.', 'Lower slowly. Do not swing.'],
      'Lead with your elbows, not your hands.'],
    ['Face Pull', 'フェイスプル', 'shoulders', 'Cable machine', 'Beginner', 3, '15',
      ['Set a rope at upper-chest height and step back with your arms extended.', 'Pull the rope toward your face, elbows high and wide.', 'Pause, then return slowly.'],
      'Great for posture and shoulder health. Keep the weight light.'],
    ['Bicep Curl', 'アームカール', 'arms', 'Dumbbells', 'Beginner', 3, '12',
      ['Stand with a dumbbell in each hand, palms forward, elbows by your sides.', 'Curl the weights up toward your shoulders.', 'Lower slowly until your arms are straight.'],
      'Keep your elbows pinned. Swinging takes the load off the muscle.'],
    ['Hammer Curl', 'ハンマーカール', 'arms', 'Dumbbells', 'Beginner', 3, '12',
      ['Hold the dumbbells with palms facing each other.', 'Curl up without rotating your wrists.', 'Lower under control.'],
      'Works the forearms along with the biceps.'],
    ['Tricep Dip', 'ディップス', 'arms', 'Bench', 'Intermediate', 3, '10',
      ['Sit on a bench edge, hands beside your hips, then slide your hips off the front.', 'Lower until your elbows reach about 90°.', 'Press back up until your arms are straight.'],
      'Keep your shoulders away from your ears.'],
    ['Tricep Extension', 'トライセプスエクステンション', 'arms', 'Dumbbell', 'Beginner', 3, '12',
      ['Hold one dumbbell overhead with both hands.', 'Bend your elbows to lower it behind your head.', 'Extend your arms to return.'],
      'Keep your upper arms close to your ears.'],
    ['Plank', 'プランク', 'core', 'Bodyweight', 'Beginner', 3, '40 sec',
      ['Rest on your forearms with elbows under your shoulders.', 'Lift your hips so your body is one straight line.', 'Breathe steadily and hold.'],
      'Tuck your tailbone slightly and squeeze your glutes.'],
    ['Crunch', 'クランチ', 'core', 'Bodyweight', 'Beginner', 3, '15',
      ['Lie on your back, knees bent, hands by your temples.', 'Curl your shoulders off the floor by drawing your ribs toward your hips.', 'Lower slowly.'],
      'Small, controlled movements beat big, fast ones.'],
    ['Russian Twist', 'ロシアンツイスト', 'core', 'Bodyweight', 'Intermediate', 3, '20 total',
      ['Sit with knees bent and lean back slightly, chest tall.', 'Rotate your torso to one side, then the other.', 'Keep your feet down or lift them for more challenge.'],
      'Turn through your ribcage, not just your arms.'],
    ['Leg Raise', 'レッグレイズ', 'core', 'Bodyweight', 'Intermediate', 3, '12',
      ['Lie on your back with your legs straight and hands under your hips.', 'Raise your legs until they point at the ceiling.', 'Lower slowly without letting your back arch.'],
      'Bend your knees if your lower back lifts.'],
    ['Mountain Climber', 'マウンテンクライマー', 'cardio', 'Bodyweight', 'Beginner', 3, '30 sec',
      ['Start in a high plank with your hands under your shoulders.', 'Drive one knee toward your chest, then switch quickly.', 'Keep your hips low and your core tight.'],
      'Slow it down if your hips start bouncing.'],
    ['Burpee', 'バーピー', 'cardio', 'Bodyweight', 'Intermediate', 3, '10',
      ['From standing, squat and place your hands on the floor.', 'Jump your feet back to a plank, then return them to your hands.', 'Jump up with your arms overhead.'],
      'Step instead of jumping if you need a lower-impact version.'],
    ['Jump Rope', '縄跳び', 'cardio', 'Rope', 'Beginner', 3, '60 sec',
      ['Hold the handles at hip height, elbows close to your body.', 'Turn the rope with your wrists, not your arms.', 'Hop lightly on the balls of your feet.'],
      'Small hops. The rope only needs an inch of clearance.'],
    ['Running', 'ランニング', 'cardio', 'None', 'Beginner', 1, '20 min',
      ['Start with a five-minute easy walk or jog.', 'Hold a pace where you can still speak in short sentences.', 'Finish with a slow walk.'],
      'Increase time before you increase speed.'],
    ['Kettlebell Swing', 'ケトルベルスイング', 'cardio', 'Kettlebell', 'Intermediate', 4, '15',
      ['Stand with feet wider than your hips and hinge to grip the kettlebell.', 'Snap your hips forward so the bell floats to chest height.', 'Let it fall back and hinge again.'],
      'The power comes from your hips. Your arms only guide it.'],
    ['Cat-Cow', 'キャットカウ', 'mobility', 'Bodyweight', 'Beginner', 2, '10',
      ['Start on hands and knees, wrists under shoulders, knees under hips.', 'Inhale, drop your belly and lift your gaze.', 'Exhale, round your spine toward the ceiling.'],
      'Move with your breath, slowly.'],
    ['Hip Flexor Stretch', '腸腰筋ストレッチ', 'mobility', 'Bodyweight', 'Beginner', 2, '30 sec each side',
      ['Kneel on one knee with the other foot forward.', 'Tuck your pelvis and shift your weight forward gently.', 'Hold, then switch sides.'],
      'You should feel the stretch at the front of the hip, not in your lower back.'],
    ["Child's Pose", '子供のポーズ', 'mobility', 'Bodyweight', 'Beginner', 2, '45 sec',
      ['Kneel with your big toes together and knees apart.', 'Sit your hips back toward your heels and reach your arms forward.', 'Rest your forehead down and breathe slowly.'],
      'A good way to finish a session.']
  ].map(([name, jp, group, equip, level, sets, reps, steps, tip]) =>
    ({ id: slug(name), name, jp, group, equip, level, sets, reps, steps, tip }));

  const libByName = (name) => LIB.find(l => l.name.toLowerCase() === String(name).trim().toLowerCase());

  /* ================= Utilities ================= */

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      n.append(kid.nodeType ? kid : document.createTextNode(kid));
    }
    return n;
  }

  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dowIdx = (d) => (d.getDay() + 6) % 7; // Monday = 0
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
  const mondayOf = (d) => addDays(d, -dowIdx(d));
  const fmtWeight = (w) => (/^\d+(\.\d+)?$/.test(w) ? `${w} kg` : w);

  /* ================= State ================= */

  const STORE_KEY = 'fitrak:v1';

  function starterPlan() {
    const mk = (name, sets, reps) => {
      const l = libByName(name);
      return { id: uid(), name, group: l ? l.group : 'other', sets, reps, weight: '', note: '' };
    };
    return [
      [mk('Push-up', 3, '12'), mk('Overhead Press', 3, '10'), mk('Lateral Raise', 3, '12')],
      [mk('Lat Pulldown', 3, '10'), mk('Bent-over Row', 3, '10'), mk('Bicep Curl', 3, '12')],
      [],
      [mk('Goblet Squat', 3, '10'), mk('Lunge', 3, '10 each leg'), mk('Glute Bridge', 3, '15'), mk('Calf Raise', 3, '15')],
      [mk('Burpee', 3, '10'), mk('Mountain Climber', 3, '30 sec'), mk('Plank', 3, '40 sec')],
      [mk('Running', 1, '20 min'), mk('Hip Flexor Stretch', 2, '30 sec each side')],
      []
    ];
  }

  function fresh() {
    const plan = starterPlan();
    const t = keyOf(new Date());
    return { plan, log: {}, best: 0, start: t, hist: [{ from: t, counts: plan.map(d => d.length) }], popupDate: null, theme: null, starterNote: true };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && Array.isArray(s.plan) && s.plan.length === 7) {
          s.log = s.log || {};
          s.best = s.best || 0;
          s.start = s.start || keyOf(new Date());
          s.hist = Array.isArray(s.hist) && s.hist.length ? s.hist : [{ from: s.start, counts: s.plan.map(d => d.length) }];
          return s;
        }
      }
    } catch (e) { /* ignore and start fresh */ }
    return fresh();
  }

  let S = load();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* storage may be blocked */ } }

  /* ================= Plan history and streak ================= */

  // The plan in effect on a past date, so editing the plan today never rewrites old days.
  function plannedCountOn(d) {
    const key = keyOf(d);
    let h = S.hist[0];
    for (const entry of S.hist) { if (entry.from <= key) h = entry; }
    return h.counts[dowIdx(d)] || 0;
  }

  function recordPlan() {
    const t = keyOf(new Date());
    const counts = S.plan.map(d => d.length);
    const last = S.hist[S.hist.length - 1];
    if (last.from === t) last.counts = counts;
    else if (last.counts.join() !== counts.join()) S.hist.push({ from: t, counts });
    // keep today's log consistent with the plan
    const rec = S.log[t];
    if (rec) {
      const planned = S.plan[dowIdx(new Date())];
      rec.done = rec.done.filter(id => planned.some(e => e.id === id));
      rec.total = planned.length;
      if (!rec.done.length && !planned.length) delete S.log[t];
    }
  }

  function doneIdsToday() {
    const rec = S.log[keyOf(new Date())];
    return new Set(rec ? rec.done : []);
  }

  // Returns one of: none, rest, upcoming, pending, partial, missed, done
  function dayStatus(d) {
    const key = keyOf(d);
    const tk = keyOf(new Date());
    if (key < S.start) return 'none';
    if (key > tk) return plannedCountOn(d) ? 'upcoming' : 'rest';
    if (key === tk) {
      const planned = S.plan[dowIdx(d)];
      if (!planned.length) return 'rest';
      const ids = doneIdsToday();
      const done = planned.filter(e => ids.has(e.id)).length;
      if (done === planned.length) return 'done';
      return done > 0 ? 'partial' : 'pending';
    }
    const rec = S.log[key];
    const total = (rec && rec.total) || plannedCountOn(d);
    if (!total) return 'rest';
    const done = rec ? rec.done.length : 0;
    if (done >= total) return 'done';
    return done > 0 ? 'partial' : 'missed';
  }

  // Consecutive completed training days. Rest days are skipped; today never breaks the streak.
  function calcStreak() {
    let n = 0;
    let d = new Date();
    const tk = keyOf(d);
    for (let i = 0; i < 800; i++) {
      const st = dayStatus(d);
      if (st === 'none') break;
      if (st === 'done') n++;
      else if (st === 'rest') { /* skip */ }
      else if (keyOf(d) === tk) { /* today still in progress */ }
      else break;
      d = addDays(d, -1);
    }
    return n;
  }

  function totalWorkouts() {
    let n = 0;
    for (const [key, rec] of Object.entries(S.log)) {
      if (rec.total > 0 && rec.done.length >= rec.total && key <= keyOf(new Date())) n++;
    }
    return n;
  }

  /* ================= UI state ================= */

  const VIEWS = ['today', 'plan', 'library'];
  let planDay = dowIdx(new Date());
  let libGroup = 'all';
  let libQuery = '';
  let formCtx = null;
  let lastStreak = null;

  /* ================= Toast ================= */

  let toastTimer = null;
  function toast(msg, actionLabel, action) {
    const box = $('#toast');
    $('#toastText').textContent = msg;
    const btn = $('#toastAction');
    btn.hidden = !actionLabel;
    btn.textContent = actionLabel || '';
    btn.onclick = () => { if (action) action(); box.hidden = true; };
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.hidden = true; }, actionLabel ? 7000 : 3800);
  }

  /* ================= Rendering ================= */

  function exMeta(ex) {
    const bits = [el('span', {}, `${ex.sets} × ${ex.reps}`)];
    if (ex.weight) bits.push(el('span', {}, fmtWeight(ex.weight)));
    bits.push(el('span', { class: 'tag' }, GROUPS[ex.group] ? GROUPS[ex.group][0] : 'Other'));
    return el('div', { class: 'ex-meta' }, bits);
  }

  function checkRow(ex, done) {
    const box = el('input', { type: 'checkbox', class: 'tick', 'aria-label': `Mark ${ex.name} as done` });
    box.checked = done;
    box.addEventListener('change', () => toggleDone(ex.id));
    return el('label', { class: 'ex-row' + (done ? ' is-done' : '') },
      box,
      el('div', { class: 'ex-main' },
        el('div', { class: 'ex-name' }, ex.name),
        exMeta(ex),
        ex.note ? el('div', { class: 'ex-note' }, ex.note) : null));
  }

  function renderHeader(streak) {
    $('#chipNum').textContent = streak;
    $('#chipStreak').title = `Current streak: ${streak} day${streak === 1 ? '' : 's'}`;
  }

  function renderHero(streak) {
    const now = new Date();
    const idx = dowIdx(now);
    const planned = S.plan[idx];
    const ids = doneIdsToday();
    const done = planned.filter(e => ids.has(e.id)).length;
    const month = now.getMonth() + 1;

    $('#heroJp').textContent = `${month}月${now.getDate()}日 ${DAYS[idx].jp}曜日`;
    $('#heroDate').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#sealNum').textContent = streak;
    $('#seal').setAttribute('aria-label', `Current streak: ${streak} days`);

    const prog = $('#heroProgress');
    const btn = $('#heroPrimary');

    if (!planned.length) {
      $('#heroTitle').textContent = 'Rest day. Let the tea steep.';
      $('#heroSub').textContent = 'Nothing is planned for today, so your streak is safe. Add an exercise if you feel like moving.';
      prog.hidden = true;
      btn.textContent = 'Plan this day';
      btn.onclick = () => { planDay = idx; location.hash = 'plan'; };
      return;
    }

    prog.hidden = false;
    const pct = Math.round((done / planned.length) * 100);
    $('#barFill').style.width = pct + '%';
    $('#barTrack').setAttribute('aria-valuenow', pct);
    $('#barLabel').textContent = `${done} of ${planned.length} done`;

    const groups = [...new Set(planned.map(e => (GROUPS[e.group] || GROUPS.other)[0]))];
    if (done === planned.length) {
      $('#heroTitle').textContent = 'Workout complete. Well done.';
      $('#heroSub').textContent = `Today is stamped. Your streak stands at ${streak} day${streak === 1 ? '' : 's'}.`;
      btn.textContent = 'Review today\'s menu';
    } else {
      $('#heroTitle').textContent = `${planned.length} exercise${planned.length === 1 ? '' : 's'} on today's menu`;
      $('#heroSub').textContent = groups.join(' · ') + '. Finish them all to add a day to your streak.';
      btn.textContent = 'Start workout';
    }
    btn.onclick = () => openMenu();
  }

  function renderTodayList() {
    const idx = dowIdx(new Date());
    const planned = S.plan[idx];
    const ids = doneIdsToday();
    const list = $('#todayList');
    list.replaceChildren();
    $('#todayCount').textContent = planned.length ? `${planned.filter(e => ids.has(e.id)).length}/${planned.length}` : '';

    if (!planned.length) {
      list.append(el('li', { class: 'empty' },
        el('strong', {}, 'Nothing planned for today'),
        el('p', {}, 'Rest is part of training. Or add an exercise and make today count.'),
        el('button', { class: 'btn btn-small', type: 'button', onclick: () => { planDay = idx; location.hash = 'plan'; } }, 'Open plan')));
      return;
    }
    planned.forEach(ex => list.append(el('li', {}, checkRow(ex, ids.has(ex.id)))));
  }

  function renderStats(streak) {
    const now = new Date();
    const mon = mondayOf(now);
    let planned = 0, done = 0;
    for (let i = 0; i < 7; i++) {
      const st = dayStatus(addDays(mon, i));
      if (st === 'done') { planned++; done++; }
      else if (st !== 'rest' && st !== 'none') planned++;
    }
    const stat = (label, value, unit) => el('div', {}, el('dt', {}, label), el('dd', {}, String(value), unit ? el('small', {}, unit) : null));
    $('#stats').replaceChildren(
      stat('Current streak', streak, 'days'),
      stat('Best streak', Math.max(S.best, streak), 'days'),
      stat('Workouts done', totalWorkouts()),
      stat('This week', `${done}/${planned}`)
    );
  }

  const STATUS_LABEL = { done: 'Completed', partial: 'Partly done', missed: 'Missed', rest: 'Rest day', upcoming: 'Planned', pending: 'Planned for today', none: 'Before you started' };

  function renderWeek() {
    const now = new Date();
    const mon = mondayOf(now);
    const items = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i);
      const st = dayStatus(d);
      const isToday = keyOf(d) === keyOf(now);
      const mark = st === 'done' ? '✓' : st === 'missed' ? '×' : '';
      items.push(el('li', { class: isToday ? 'is-today' : '' },
        el('span', { class: 'dot ' + st, title: `${DAYS[i].long}: ${STATUS_LABEL[st]}`, 'aria-label': `${DAYS[i].long}: ${STATUS_LABEL[st]}` }, mark),
        el('span', { class: 'wd', lang: 'ja' }, DAYS[i].jp)));
    }
    $('#weekStrip').replaceChildren(...items);
  }

  function renderHeat() {
    const now = new Date();
    const first = addDays(mondayOf(now), -11 * 7);
    const cells = [];
    for (let i = 0; i < 84; i++) {
      const d = addDays(first, i);
      const st = dayStatus(d);
      const label = `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: ${STATUS_LABEL[st]}`;
      cells.push(el('i', { class: `cell ${st}${keyOf(d) === keyOf(now) ? ' today' : ''}`, title: label }));
    }
    $('#heat').replaceChildren(...cells);
  }

  function renderToday() {
    const streak = calcStreak();
    if (streak > S.best) { S.best = streak; save(); }
    renderHeader(streak);
    renderHero(streak);
    renderTodayList();
    renderStats(streak);
    renderWeek();
    renderHeat();
    if (lastStreak !== null && streak > lastStreak) {
      const seal = $('#seal');
      seal.classList.remove('stamped');
      void seal.offsetWidth;
      seal.classList.add('stamped');
    }
    lastStreak = streak;
  }

  function renderPlan() {
    const tabs = $('#dayTabs');
    const todayIdx = dowIdx(new Date());
    tabs.replaceChildren(...DAYS.map((d, i) => el('button', {
      type: 'button',
      class: 'day-tab' + (i === todayIdx ? ' is-today' : ''),
      'aria-pressed': String(i === planDay),
      'aria-label': `${d.long}, ${S.plan[i].length} exercises`,
      onclick: () => { planDay = i; renderPlan(); }
    },
      el('span', { class: 'dj', lang: 'ja' }, d.jp),
      el('span', { class: 'ds' }, d.short),
      el('span', { class: 'dc' }, S.plan[i].length ? `${S.plan[i].length} ex` : 'rest'))));

    $('#planDayTitle').textContent = DAYS[planDay].long + (planDay === todayIdx ? ' (today)' : '');
    const list = $('#planList');
    list.replaceChildren();
    const items = S.plan[planDay];
    $('#planDayCount').textContent = items.length ? `${items.length} exercise${items.length === 1 ? '' : 's'}` : 'Rest day';
    $('#starterNote').hidden = !S.starterNote;

    if (!items.length) {
      list.append(el('li', { class: 'empty' },
        el('strong', {}, 'Rest day'),
        el('p', {}, 'Nothing is planned. Add an exercise to turn this into a training day.'),
        el('button', { class: 'btn btn-small', type: 'button', onclick: () => openForm({ mode: 'add' }) }, 'Add exercise')));
      return;
    }

    items.forEach((ex, i) => {
      list.append(el('li', {}, el('div', { class: 'ex-row' },
        el('div', { class: 'ex-main' },
          el('div', { class: 'ex-name' }, ex.name),
          exMeta(ex),
          ex.note ? el('div', { class: 'ex-note' }, ex.note) : null),
        el('div', { class: 'ex-actions' },
          el('button', { class: 'btn btn-quiet btn-small', type: 'button', 'aria-label': `Edit ${ex.name}`, onclick: () => openForm({ mode: 'edit', ex }) }, 'Edit'),
          el('button', { class: 'btn btn-quiet btn-small btn-danger', type: 'button', 'aria-label': `Remove ${ex.name}`, onclick: () => removeExercise(planDay, i) }, 'Remove')))));
    });
  }

  function renderLibrary() {
    const chips = $('#libChips');
    const defs = [['all', 'All', '']].concat(Object.entries(GROUPS).filter(([k]) => k !== 'other').map(([k, v]) => [k, v[0], v[1]]));
    chips.replaceChildren(...defs.map(([k, label, jp]) => el('button', {
      type: 'button', class: 'chip', 'aria-pressed': String(libGroup === k),
      onclick: () => { libGroup = k; renderLibrary(); }
    }, jp ? el('span', { lang: 'ja' }, jp) : null, label)));

    const q = libQuery.trim().toLowerCase();
    const found = LIB.filter(l =>
      (libGroup === 'all' || l.group === libGroup) &&
      (!q || `${l.name} ${l.jp} ${l.equip} ${GROUPS[l.group][0]}`.toLowerCase().includes(q)));

    $('#libCount').textContent = `${found.length} exercise${found.length === 1 ? '' : 's'}`;
    const grid = $('#libGrid');
    if (!found.length) {
      grid.replaceChildren(el('div', { class: 'empty' }, el('strong', {}, 'No match'), el('p', {}, 'Try another name or clear the filter.')));
      return;
    }
    grid.replaceChildren(...found.map(l => el('article', { class: 'card' },
      el('div', {}, el('h3', {}, l.name), el('p', { class: 'jp', lang: 'ja' }, l.jp)),
      el('div', { class: 'card-tags' },
        el('span', { class: 'tag' }, GROUPS[l.group][0]),
        el('span', { class: 'tag' }, l.equip),
        el('span', { class: 'tag' }, l.level)),
      el('p', { class: 'card-meta' }, `Suggested: ${l.sets} × ${l.reps}`),
      el('div', { class: 'card-actions' },
        el('button', { class: 'btn btn-quiet btn-small', type: 'button', onclick: () => openDetail(l) }, 'How to'),
        el('button', { class: 'btn btn-small', type: 'button', onclick: () => openForm({ mode: 'add', lib: l }) }, 'Add to plan')))));
  }

  function renderMenuDialog() {
    const dlg = $('#menuDialog');
    if (!dlg.open) return;
    const now = new Date();
    const idx = dowIdx(now);
    const planned = S.plan[idx];
    const ids = doneIdsToday();
    $('#menuEyebrow').textContent = `今日のメニュー · ${DAYS[idx].long}`;
    $('#menuTitle').textContent = planned.length ? "Today's menu" : 'Rest day';
    const list = $('#menuList');
    list.replaceChildren();
    if (!planned.length) {
      $('#menuSub').textContent = 'Nothing is planned for today. Your streak is safe.';
      $('#menuGo').textContent = 'Plan this day';
      return;
    }
    const done = planned.filter(e => ids.has(e.id)).length;
    $('#menuSub').textContent = done === planned.length
      ? 'Everything is checked off. Nicely done.'
      : `${planned.length} exercise${planned.length === 1 ? '' : 's'} planned. Tick each one as you finish it.`;
    $('#menuGo').textContent = 'Open tracker';
    planned.forEach(ex => list.append(el('li', {}, checkRow(ex, ids.has(ex.id)))));
  }

  function renderAll() {
    renderToday();
    renderPlan();
    renderMenuDialog();
  }

  /* ================= Actions ================= */

  function toggleDone(id) {
    const now = new Date();
    const tk = keyOf(now);
    const planned = S.plan[dowIdx(now)];
    const rec = S.log[tk] || (S.log[tk] = { done: [], total: planned.length });
    const wasComplete = dayStatus(now) === 'done';
    const i = rec.done.indexOf(id);
    if (i >= 0) rec.done.splice(i, 1); else rec.done.push(id);
    rec.total = planned.length;
    if (!rec.done.length) delete S.log[tk];
    save();
    renderAll();
    if (!wasComplete && dayStatus(now) === 'done') {
      const n = calcStreak();
      toast(`Workout complete. ${n} day streak.`);
    }
  }

  function removeExercise(dayIdx, i) {
    const [removed] = S.plan[dayIdx].splice(i, 1);
    S.starterNote = false;
    recordPlan(); save(); renderAll();
    toast(`Removed ${removed.name}`, 'Undo', () => {
      S.plan[dayIdx].splice(Math.min(i, S.plan[dayIdx].length), 0, removed);
      recordPlan(); save(); renderAll();
    });
  }

  /* ================= Dialogs ================= */

  function openMenu() {
    const dlg = $('#menuDialog');
    if (!dlg.open) dlg.showModal();
    renderMenuDialog();
  }

  function openDetail(l) {
    $('#detailJp').textContent = l.jp;
    $('#detailTitle').textContent = l.name;
    $('#detailBody').replaceChildren(
      el('div', { class: 'card-tags' },
        el('span', { class: 'tag' }, GROUPS[l.group][0]),
        el('span', { class: 'tag' }, l.equip),
        el('span', { class: 'tag' }, l.level),
        el('span', { class: 'tag' }, `${l.sets} × ${l.reps}`)),
      el('ol', { class: 'steps' }, l.steps.map(s => el('li', {}, s))),
      el('p', { class: 'tip' }, el('strong', {}, 'Tip'), l.tip));
    $('#detailAdd').onclick = () => { $('#detailDialog').close(); openForm({ mode: 'add', lib: l }); };
    $('#detailDialog').showModal();
  }

  function openForm({ mode, ex, lib }) {
    formCtx = { mode, ex, dirty: false };
    const form = $('#exForm');
    form.reset();
    $('#fNameErr').hidden = true;
    $('#fDaysErr').hidden = true;
    $('#fName').removeAttribute('aria-invalid');

    const edit = mode === 'edit';
    $('#exTitle').textContent = edit ? 'Edit exercise' : 'Add exercise';
    $('#fSubmit').textContent = edit ? 'Save changes' : 'Add to plan';
    $('#fDaysWrap').hidden = edit;

    const src = edit ? ex : lib ? { name: lib.name, group: lib.group, sets: lib.sets, reps: lib.reps, weight: '', note: '' } : { name: '', group: 'chest', sets: 3, reps: '10', weight: '', note: '' };
    $('#fName').value = src.name;
    $('#fGroup').value = src.group;
    $('#fSets').value = src.sets;
    $('#fReps').value = src.reps;
    $('#fWeight').value = src.weight || '';
    $('#fNote').value = src.note || '';

    $$('#fDays input').forEach((cb, i) => { cb.checked = i === planDay; });
    $('#exDialog').showModal();
    $('#fName').focus();
  }

  function submitForm(e) {
    e.preventDefault();
    const name = $('#fName').value.trim();
    const edit = formCtx.mode === 'edit';
    const days = $$('#fDays input').filter(cb => cb.checked).map(cb => Number(cb.value));
    let bad = false;

    $('#fNameErr').hidden = !!name;
    $('#fName').setAttribute('aria-invalid', name ? 'false' : 'true');
    if (!name) bad = true;
    if (!edit) { $('#fDaysErr').hidden = days.length > 0; if (!days.length) bad = true; }
    if (bad) { if (!name) $('#fName').focus(); return; }

    const sets = Math.min(20, Math.max(1, parseInt($('#fSets').value, 10) || 1));
    const data = {
      name,
      group: $('#fGroup').value,
      sets,
      reps: $('#fReps').value.trim() || '10',
      weight: $('#fWeight').value.trim(),
      note: $('#fNote').value.trim()
    };

    if (edit) {
      Object.assign(formCtx.ex, data);
      toast(`Saved ${name}`);
    } else {
      days.forEach(d => S.plan[d].push({ id: uid(), ...data }));
      planDay = days.includes(planDay) ? planDay : days[0];
      toast(days.length === 1 ? `Added ${name} to ${DAYS[days[0]].long}` : `Added ${name} to ${days.length} days`);
    }
    S.starterNote = false;
    recordPlan(); save();
    $('#exDialog').close();
    renderAll();
  }

  /* ================= Routing and theme ================= */

  function showView() {
    const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today';
    $$('main > section[data-view]').forEach(s => { s.hidden = s.dataset.view !== v; });
    $$('.tabs a').forEach(a => {
      if (a.dataset.view === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (v === 'plan') renderPlan();
    window.scrollTo(0, 0);
  }

  function currentTheme() {
    const t = document.documentElement.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /* ================= Daily pop-up ================= */

  function maybePopup() {
    const tk = keyOf(new Date());
    if (S.popupDate === tk) return;
    S.popupDate = tk;
    save();
    setTimeout(() => {
      if (!$$('dialog').some(d => d.open)) openMenu();
    }, 700);
  }

  /* ================= Init ================= */

  function init() {
    // form scaffolding
    $('#fGroup').replaceChildren(...Object.entries(GROUPS).map(([k, v]) => el('option', { value: k }, `${v[0]} (${v[1]})`)));
    $('#libNames').replaceChildren(...LIB.map(l => el('option', { value: l.name })));
    $('#fDays').replaceChildren(...DAYS.map((d, i) => el('label', {},
      el('input', { type: 'checkbox', value: String(i) }),
      el('span', {}, d.short))));

    $('#fName').addEventListener('change', () => {
      const l = libByName($('#fName').value);
      if (!l) return;
      $('#fGroup').value = l.group;
      if (formCtx && formCtx.mode === 'add' && !formCtx.dirty) { $('#fSets').value = l.sets; $('#fReps').value = l.reps; }
    });
    ['#fSets', '#fReps'].forEach(s => $(s).addEventListener('input', () => { if (formCtx) formCtx.dirty = true; }));
    $('#exForm').addEventListener('submit', submitForm);

    // dialogs: close buttons and backdrop click
    $$('dialog').forEach(dlg => {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
      });
    });
    $('#menuGo').addEventListener('click', () => {
      $('#menuDialog').close();
      const rest = !S.plan[dowIdx(new Date())].length;
      if (rest) { planDay = dowIdx(new Date()); location.hash = 'plan'; }
      else if (location.hash !== '#today') location.hash = 'today';
    });

    // header and plan buttons
    $('#btnMenu').addEventListener('click', openMenu);
    $('#btnAdd').addEventListener('click', () => openForm({ mode: 'add' }));
    $('#dismissStarter').addEventListener('click', () => { S.starterNote = false; save(); renderPlan(); });
    $('#btnTheme').addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      S.theme = next; save();
    });
    $('#libSearch').addEventListener('input', (e) => { libQuery = e.target.value; renderLibrary(); });

    window.addEventListener('hashchange', showView);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { renderAll(); maybePopup(); }
    });

    recordPlan();
    save();
    showView();
    renderAll();
    renderLibrary();
    maybePopup();
  }

  init();
})();
