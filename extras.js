// ===== Plate Pug extras (2026-12-29, from the second BitePal recording): Plus paywall, the dark + menu, workout search,
// streak screen + streak goal, 9-piece puzzle event, "enter kcal", BitePal-style toasts.
// Plus is FREE here: no payments exist in the app, so "Start Plus" just unlocks it (S.plus). Nothing is ever charged.
'use strict';
const PLUS_SLIDES = [['Track calories', 'img/food/chicken-quinoa.webp', 'Snap a photo and see calories + macros in seconds'], ['See every stat', 'img/food/salmon-sweet-potato.webp', 'Macro balance, protein, fiber, food diversity and weight trends'],
  ['Your meal plan', 'img/food/yogurt-berry.webp', 'Recipes picked for your diet and calorie budget'], ['Win awards', 'img/food/pineapple.webp', 'Unlock all awards and keep your streak alive']];
function paywallHTML(inOb) {
  return `<div class="pw"><button class="pw-x" data-pwx aria-label="close">✕</button><div class="pw-hero"><div class="pw-bowl"><img data-pwimg src="${PLUS_SLIDES[0][1]}" alt=""></div><span class="pw-chip c1">🍳 120 kcal<br><small>110 g</small></span><span class="pw-chip c2">🥑 100 kcal<br><small>55 g</small></span><span class="pw-chip c3">🥚 80 kcal<br><small>64 g</small></span><div class="pw-pug">${imgOrPug('img/pug-love.webp', 'yum')}</div></div>
    <h1 class="pw-t" data-pwt>${PLUS_SLIDES[0][0]}</h1><p class="pw-s" data-pws>${PLUS_SLIDES[0][2]}</p><div class="pw-dots">${PLUS_SLIDES.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <div class="pw-plans"><div class="pw-plan on"><span class="pw-best">Free while we test</span><b>Plate Pug Plus</b><s>everything unlocked</s><big>Free <small>while in beta</small></big><i class="pw-tick">✓</i></div></div>
    <button class="ob-btn" data-pwgo>Start Plus free</button><p class="ob-fine">No payment, no card, nothing to cancel. Plus is free for everyone while Plate Pug is in testing.</p></div>`;
}
const imgOrPug = (src, mood) => `<img src="${src}" alt="" onerror="this.outerHTML=pugSVG('${mood}')">`;
function paywallWire(f, done, inOb) {
  let n = 0; const tk = setInterval(() => { if (!f.isConnected) { clearInterval(tk); return; } n = (n + 1) % PLUS_SLIDES.length; const [t, img, s2] = PLUS_SLIDES[n];
    const pt = $('[data-pwt]', f); if (!pt) { clearInterval(tk); return; } pt.textContent = t; $('[data-pws]', f).textContent = s2; $('[data-pwimg]', f).src = img; $$('.pw-dots i', f).forEach((d, i) => d.className = i === n ? 'on' : ''); }, 2600);
  $('[data-pwgo]', f).onclick = () => { S.plus = true; save(); sfx('coin'); confetti(); toast('Plus unlocked! Everything is open 🎉'); clearInterval(tk); done(); };
  $('[data-pwx]', f).onclick = () => { clearInterval(tk); done(); };
}
function openPaywall(after) {
  const f = document.createElement('div'); f.className = 'obw white'; f.innerHTML = paywallHTML(false); app.appendChild(f);
  paywallWire(f, () => { f.remove(); render(); after?.(); });
}
// a locked "Plus" card, like BitePal's blurred stats
function lockCard(title, sub, fake) {
  return `<div class="card lockc"><div class="lbl">${title} <span style="margin-left:auto">🔒</span></div><div class="lock-blur">${fake || '<div class="fake"><i></i><i></i><i></i><i></i></div>'}</div>
    <div class="lock-mid"><b>${title} <span class="plusb">Plus</span></b><span>${sub}</span><button class="lock-btn" data-act="plus">🔒 Unlock now</button></div></div>`;
}

// ---------- the dark + menu (BitePal) ----------
function plusMenu(k) {
  closePlus(); const t = totals(k), g = G(), d = peekDay(k), left = Math.max(0, r0(g.burn - t.burned)), kLeft = Math.max(0, r0(t.goal - t.kcal));
  const m = document.createElement('div'); m.className = 'pmenu-wrap';
  m.innerHTML = `<div class="pmenu"><button class="pm-row" data-pm="workout"><span><b>Workout</b><small>${num(left)} kcal left</small></span><i>🏋️</i></button>
    <button class="pm-row" data-pm="weight"><span><b>Weight</b><small>${wFmt(S.user.weight)} ${wUnit()}</small></span><i>⚖️</i></button>
    <button class="pm-row" data-pm="water"><span><b>Water</b><small>${mlFmt(d.water)} ${mlUnit()}</small></span><i>💧</i></button>
    <div class="pm-sep"></div><div class="pm-four"><button data-pm="saved"><i>🔖</i>Saved</button><button data-pm="search"><i>🔍</i>Search</button><button data-pm="describe"><i>Aı</i>Describe</button><button data-pm="kcal"><i>🔥</i>Enter kcal</button></div>
    <button class="pm-row pm-scan" data-pm="scan"><span><b>Scan food</b><small>${num(kLeft)} kcal left</small></span><i class="cam">📷</i></button></div>`;
  m.onclick = (e) => { if (e.target === m) closePlus(); };
  app.appendChild(m); $('.fab')?.classList.add('open'); sfx('tap');
  $$('[data-pm]', m).forEach((b) => b.onclick = () => { const a = b.dataset.pm; closePlus();
    if (a === 'workout') workoutSearch(k); else if (a === 'weight') act('weigh', { closest: () => null, dataset: {} }); else if (a === 'water') { day(k).water += 250; sfx('water'); waterCheer(k); save(); render(); }
    else if (a === 'saved') myMealsSheet(k); else if (a === 'search') openSearch(k); else if (a === 'describe') openDescribe(k); else if (a === 'kcal') enterKcal(k); else openCam(k); });
}
function closePlus() { $$('.pmenu-wrap').forEach((x) => x.remove()); $('.fab')?.classList.remove('open'); }
function enterKcal(k) {
  const sh = sheet(`<h3>Enter calories</h3><input class="field" data-n placeholder="What was it? (e.g. birthday cake)" maxlength="40"><input class="field" data-k type="number" inputmode="numeric" placeholder="kcal"><div class="grid2" style="grid-template-columns:1fr 1fr 1fr;gap:6px"><input class="field" data-c type="number" placeholder="carbs g"><input class="field" data-f type="number" placeholder="fat g"><input class="field" data-p type="number" placeholder="protein g"></div><button class="btn">Add</button>`);
  setTimeout(() => $('[data-k]', sh).focus(), 250);
  $('.btn', sh).onclick = () => { const kc = +$('[data-k]', sh).value; if (!kc) { $('[data-k]', sh).style.borderColor = 'var(--red)'; return; }
    addMeal({ name: $('[data-n]', sh).value.trim() || 'Quick add', em: '🔥', kcal: kc, c: +$('[data-c]', sh).value || 0, f: +$('[data-f]', sh).value || 0, p: +$('[data-p]', sh).value || 0, fib: 0, sug: 0 }, k); };
}

// ---------- workout search (Compendium of Physical Activities MET values) ----------
const ACTS = [['Casual walk', 3, '🚶'], ['Brisk walk', 4.3, '🚶'], ['Power walk', 5, '🚶'], ['Walking uphill', 6, '⛰️'], ['Walking with load / stroller', 4, '🛒'], ['Hiking', 6, '🥾'], ['Jogging', 7, '🏃'], ['Running (10 km/h)', 9.8, '🏃'], ['Running (12 km/h)', 11.8, '🏃'],
  ['Cycling, easy', 4, '🚲'], ['Cycling, moderate', 6.8, '🚴'], ['Cycling, fast', 10, '🚴'], ['Swimming, easy', 6, '🏊'], ['Swimming laps, fast', 9.8, '🏊'], ['Skipping rope', 11, '🪢'], ['Dancing', 5.5, '💃'], ['Yoga', 2.5, '🧘'], ['Pilates', 3, '🧘'],
  ['Weight training', 5, '🏋️'], ['HIIT / circuit', 8, '🔥'], ['Football / soccer', 7, '⚽'], ['Basketball', 6.5, '🏀'], ['Tennis', 7.3, '🎾'], ['Netball', 7, '🏐'], ['Rugby', 8.3, '🏉'], ['Cricket', 4.8, '🏏'], ['Martial arts', 10.3, '🥋'], ['Climbing', 8, '🧗'],
  ['Skateboarding', 5, '🛹'], ['Trampoline', 3.5, '🤸'], ['Gardening', 3.8, '🌱'], ['Cleaning the house', 3.3, '🧹'], ['Playing outside', 5, '🛝']];
function workoutSearch(k) {
  const f = document.createElement('div'); f.className = 'full';
  f.innerHTML = `<div style="padding:calc(14px + var(--sat)) 18px 8px"><button class="x" aria-label="close">✕</button></div><div style="padding:0 18px"><input class="field" style="margin:0;border:0;font-size:24px;font-weight:600;padding:6px 0" placeholder="Search workout" autocomplete="off"></div><div class="res" style="padding:0 18px 40px;flex:1;overflow-y:auto"></div>`;
  app.appendChild(f); const inp = $('input', f), res = $('.res', f); $('.x', f).onclick = () => f.remove();
  const show = () => { const q = inp.value.trim().toLowerCase(), L = ACTS.filter(([n]) => !q || n.toLowerCase().includes(q));
    res.innerHTML = L.map(([n, met, em], i) => `<button class="recent" data-i="${ACTS.indexOf(L[i])}"><span class="th" style="width:40px;height:40px;border-radius:50%;background:#FFEDEF;display:grid;place-items:center;font-size:20px;flex:none">${em}</span><span class="t">${esc(n)}<small>about ${r0(met * S.user.weight / 2)} kcal in 30 min</small></span></button>`).join('') || `<p style="color:var(--mute)">No suggestions found.</p>`;
    $$('[data-i]', res).forEach((b) => b.onclick = () => { const [n, met, em] = ACTS[+b.dataset.i]; f.remove();
      askNumber(`${n}: how many minutes?`, 30, 'minutes', (min) => { const kcal = r0(met * S.user.weight * min / 60); day(k).workouts.push({ id: uid(), name: n, em, min: r0(min), kcal }); save(); render(); sfx('add'); toast(`${n}: ${kcal} kcal burned. ${S.pugName} is proud!`); challengeToast(); }); }); };
  inp.oninput = show; show(); setTimeout(() => inp.focus(), 300);
}

// ---------- streak ----------
const STREAK_GOALS = [[7, 'Super'], [14, 'Great'], [30, 'Awesome'], [50, 'Legendary']];
function streakPage(celebrate) {
  const n = streak(), f = document.createElement('div'); f.className = 'obw white';
  const commit = () => { f.innerHTML = `<div class="ob-top"><button class="ob-back" data-x>✕</button><span></span><span></span></div><div class="ob-body"><h1 class="ob-title">Commit to build<br>a lasting habit!</h1>
      <div class="ob-list">${STREAK_GOALS.map(([d, w]) => `<button class="obo sg${(S.streakGoal || 14) === d ? ' on' : ''}" data-sg="${d}"><span class="obo-t">${d} day streak</span><em>${w}</em></button>`).join('')}</div>
      <div class="ob-chat" style="margin-top:14px"><div class="ob-ava">${pugSVG('happy', 'glasses')}</div><div class="ob-bubble">People who set a streak goal keep logging longer. I'll cheer you on every day!</div></div>
      <p class="ob-note">Freezes: ${S.freezes} / 9 · a freeze saves your streak if you miss a day.</p></div><div class="ob-foot"><button class="ob-btn" data-commit>Commit to this goal</button></div>`;
    $$('[data-sg]', f).forEach((b) => b.onclick = () => { S.streakGoal = +b.dataset.sg; save(); commit(); });
    $('[data-x]', f).onclick = () => f.remove(); $('[data-commit]', f).onclick = () => { S.streakGoal ||= 14; save(); f.remove(); confetti(); sfx('coin'); toast(`Goal: ${S.streakGoal} day streak. Let's go! 🔥`); render(); }; };
  f.innerHTML = `<div class="ob-top"><button class="ob-back" data-x>✕</button><span></span><span></span></div><div class="ob-body ob-center"><div class="streak-flame">🔥<b>${n}</b></div><h1 class="ob-title">${n === 1 ? 'day' : 'day'} streak!</h1>
    <div class="week-row">${[6, 5, 4, 3, 2, 1, 0].map((b) => { const k2 = addDays(today(), -b); return `<span class="${active(k2) ? 'on' : ''}">${'MTWTFSS'[(new Date(k2 + 'T12:00').getDay() + 6) % 7]}</span>`; }).join('')}</div>
    <p class="ob-sub">Best streak: ${bestStreak()} days${S.streakGoal ? ` · goal ${S.streakGoal} days` : ''}</p></div><div class="ob-foot"><button class="ob-btn" data-next>${S.streakGoal ? 'Change my goal' : 'Set a streak goal'}</button></div>`;
  app.appendChild(f); if (celebrate) { confetti(); sfx('coin'); }
  $('[data-x]', f).onclick = () => f.remove(); $('[data-next]', f).onclick = commit;
}

// ---------- 9-piece puzzle event: log on 9 different days to win the crown ----------
const PUZZLE_ART = ['❄️', '⭐', '🎄', '🎁', '👑', '🍪', '🔔', '🧣', '🎉'];
function puzzleSheet(first) {
  const p = S.puzzle; if (!p) { sheet(`<h3>Special event</h3><p>Log meals on 9 days to win ${esc(S.pugName)} a golden crown.</p><button class="btn" data-j>I'm in!</button>`, (sh) => { $('[data-j]', sh).onclick = () => { S.puzzle = { joined: today(), days: [] }; save(); render(); puzzleSheet(true); }; }); return; }
  const n = p.days.length;
  sheet(`<div class="puzzle">${PUZZLE_ART.map((a, i) => `<div class="pz${i < n ? ' on' : ''}">${i < n ? a : '❄️'}</div>`).join('')}</div>
    <div class="pz-bar"><i style="width:${n / 9 * 100}%"></i></div><p style="text-align:center;color:var(--mute);margin:4px 0 0">${n} / 9</p>
    <h3 style="text-align:center">${n >= 9 ? 'Puzzle complete! 👑' : first || n <= 1 ? 'Your first puzzle piece!' : `${9 - n} pieces to go!`}</h3>
    <p style="text-align:center">${n >= 9 ? `${esc(S.pugName)} won the golden crown. Wear it from the shop.` : 'Log a meal tomorrow to get the next piece.'}</p><button class="btn" data-ok>Got it</button>`, (sh) => { $('[data-ok]', sh).onclick = closeSheet; });
}
function puzzleTick() {
  const p = S.puzzle; if (!p || p.days.includes(today()) || p.days.length >= 9) return;
  p.days.push(today()); if (p.days.length >= 9 && !S.owned.includes('crown')) S.owned.push('crown'); save();
  setTimeout(() => puzzleSheet(false), 900);
}

// ---------- BitePal-style toasts: the pug talks, challenges show progress ----------
const SAY = { water: ['You give water. I do sparkle.', 'Glug glug! Thank you!', 'Hydrated pug = happy pug 💧'], weight: ['Weight was updated!'], meal: ['Yum! Logged.', 'Nom nom, thanks for sharing!', 'Another one in the diary!'] };
const pugSays = (kind) => { const l = SAY[kind]; return l[Math.random() * l.length | 0]; };
let lastWeek = null;
function challengeToast() {
  const ws = weekStart(today()), w = weekStats(ws), prev = lastWeek; lastWeek = w; if (!prev) return;
  const c = WEEKLY.find((x) => x.t(w)[0] > x.t(prev)[0]); if (!c) return; const [d, gl] = c.t(w);
  $$('.ctoast').forEach((t) => t.remove()); const t = document.createElement('div'); t.className = 'ctoast';
  t.innerHTML = `<span class="ci">${c.ic}</span><span><b>${esc(c.n)}</b><small>${esc(c.d)} (${d} / ${gl})</small></span><span class="cr">${ring(d / gl, '#FF9F0A', 34, 4)}</span>`;
  app.appendChild(t); setTimeout(() => t.remove(), 3200);
}
setTimeout(() => { try { lastWeek = weekStats(weekStart(today())); } catch (e) {} }, 0);
