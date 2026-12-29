// ===== Plate Pug onboarding, BitePal-style (2026-12-29, from the user's second BitePal recording).
// White screens, back arrow + green segmented progress bar, the pug "talks" in a chat bubble that types itself,
// one question per screen, big black Continue button that wakes up once you answer.
// Kept honest: no made-up user numbers, no BMI for under 18s (doctors use growth charts), no calorie cut for kids,
// fasting only offered to adults, no fake discount countdowns. All numbers come from calcGoals() (official formulas).
'use strict';
const PERSONAS = [['cheer', 'Cheerleader', 'img/pug-cheer.webp'], ['gentle', 'Gentle & kind', 'img/pug-gentle.webp'], ['straight', 'Straight talker', 'img/pug-straight.webp'], ['mindful', 'Mindful guide', 'img/pug-mindful.webp']];
const EXTRA_GOALS = [['stress', '😌', 'Reduce stress'], ['energy', '🔋', 'Boost daily energy'], ['relationship', '🥦', 'Build a healthy relationship with food'], ['gut', '🫃', 'Improve gut health'], ['self', '🥰', 'Feel better about myself'], ['wellbeing', '❤️', 'Improve overall wellbeing']];
const RESTRICT = [['vegetarian', '🥕', 'Vegetarian'], ['vegan', '🌱', 'Vegan'], ['dairy', '🥛', 'No dairy'], ['gluten', '🌾', 'No gluten'], ['nuts', '🥜', 'No nuts'], ['halal', '🌙', 'Halal'], ['kosher', '✡️', 'Kosher']];
const SOUNDS = ['After overeating I feel like I’ve ruined all my progress.', 'I start strong, then lose motivation after a week or two.', 'I snack without noticing how much I ate.'];
const REMINDERS = [['breakfast', '🍳', 'Breakfast', '08:00'], ['lunch', '🥗', 'Lunch', '12:30'], ['dinner', '🍝', 'Dinner', '18:30'], ['evening', '🌙', 'Evening check-in', '20:30']];
const imgOr = (src, fallback) => `<img src="${src}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{innerHTML:${JSON.stringify(fallback).replace(/"/g, '&quot;')}}))">`;

function onboarding(redo = false) {
  const u = S.user; S.ob ||= {}; const o = S.ob;
  o.extra ||= []; o.restrict ||= []; o.reminders ||= []; o.sounds ||= []; o.meals ||= 3; o.voice ||= 'cheer'; o.goal ||= '';
  const f = document.createElement('div'); f.className = 'obw'; app.appendChild(f);
  const kid = () => u.age < 18, bmi = () => u.weight / Math.pow(u.height / 100, 2);
  const avatar = `<div class="ob-ava">${imgOr('img/pug-clipboard.webp', pugSVG('happy'))}</div>`;
  const chat = (text) => `<div class="ob-chat">${avatar}<div class="ob-bubble" data-type="${esc(text)}"></div></div>`;
  const wheel = (key, vals, cur, fmt, unit) => `<div class="wheel" data-wheel="${key}"><div class="wheel-list">${vals.map((v) => `<div class="wv" data-v="${v}">${fmt(v)}</div>`).join('')}</div>${unit ? `<div class="wheel-unit">${unit}</div>` : ''}<div class="wheel-band"></div></div>`;
  const opt = (k, on, ic, title, sub = '') => `<button class="obo${on ? ' on' : ''}" data-o="${k}"><span class="obo-ic">${ic}</span><span class="obo-t">${title}${sub ? `<small>${sub}</small>` : ''}</span><span class="obo-tick"></span></button>`;
  const actLevel = (lv) => `<span class="bars">${[0, 1, 2, 3].map((i) => `<i class="${i <= lv ? 'on' : ''}" style="height:${6 + i * 4}px"></i>`).join('')}</span>`;
  const range = (a, b, s = 1) => { const r = []; for (let v = a; v <= b + 1e-9; v += s) r.push(Math.round(v * 10) / 10); return r; };
  const g = () => calcGoals();
  const goalWord = () => ({ lose: 'losing', gain: 'gaining' }[o.goal] || '');
  const diffKg = () => Math.abs(u.weight - u.goalWeight);
  const goalDate = () => { const weeks = diffKg() / (o.goal === 'gain' ? .25 : .5); const d = new Date(); d.setDate(d.getDate() + Math.round(weeks * 7)); return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };

  // every screen: { id, sec (progress section 0-3, or null = no bar), html, ready(): can continue, btn, next(), skip() }
  const SCREENS = [
    { id: 'welcome', sec: null, cls: 'obhero', html: () => `<div class="ob-collage"><div class="ob-pic p1">${imgOr('img/food/yogurt-berry.webp', '')}<b>380 kcal</b></div><div class="ob-pic p2">${imgOr('img/food/salmon-sweet-potato.webp', '')}</div><div class="ob-ring">16:8</div><div class="ob-pugbadge">${pugSVG('happy')}</div><i class="hrt h1">❤</i><i class="hrt h2">❤</i></div>
        <h1 class="ob-huge">Reach your<br>goals with<br>a cute pug</h1>`, btn: 'Get started', foot: '<p class="ob-fine">Everything stays on your phone. By continuing you agree to use Plate Pug for healthy habits, not medical advice.</p>' },
    { id: 'meet', sec: null, html: () => `<div class="ob-center"><div class="paws">🐾</div><h1 class="ob-title">Let's meet your<br>food buddy!</h1><div class="paws p2">🐾</div></div><div class="ob-fact"><b>🎮</b><span>Little daily wins make healthy habits stick. Your pug turns logging into a game.</span></div>`, btn: "Let's go" },
    { id: 'box', sec: null, html: () => `<h1 class="ob-title">Open to see<br>who is there</h1><div class="ob-box" data-box><div class="lid"></div><div class="crate"></div><span class="knock">knock knock</span></div>`, btn: 'Open', next: (go) => { const b = $('[data-box]', f); b.classList.add('open'); sfx('coin'); confetti(); setTimeout(go, 700); } },
    { id: 'reveal', sec: null, html: () => `<h1 class="ob-title">This pug is now<br>your food buddy</h1><div class="ob-hero-pug pop">${imgOr('img/pug-box.webp', pugSVG('happy'))}</div><div class="ob-crumbs">🍌 🥦 🍎 🐟</div>` },
    { id: 'petname', sec: null, html: () => `${chat('Woof! What do you want to call me?')}<div class="ob-input"><label>My name</label><input data-in="pet" value="${esc(S.pugName === 'Waffles' && !redo ? '' : S.pugName)}" placeholder="Waffles" maxlength="16" autocomplete="off"></div>`, ready: () => true,
      next: (go) => { S.pugName = ($('[data-in="pet"]', f).value.trim() || 'Waffles'); go(); } },
    { id: 'yourname', sec: null, html: () => `${chat(`${S.pugName}! I like it. And what's your name?`)}<div class="ob-input"><label>Your name</label><input data-in="me" value="${esc(u.name)}" placeholder="your name" maxlength="20" autocomplete="off"></div>`,
      ready: () => !!$('[data-in="me"]', f)?.value.trim(), next: (go) => { u.name = $('[data-in="me"]', f).value.trim(); go(); } },
    { id: 'love', sec: null, html: () => `<div class="ob-say big">${esc(u.name)}! My new favorite hooman!</div><div class="ob-hero-pug pop">${imgOr('img/pug-love.webp', pugSVG('yum'))}</div>`, auto: 2600 },
    { id: 'voice', sec: null, html: () => `${chat('How should I talk to you?')}<div class="ob-grid">${PERSONAS.map(([k, n, src]) => `<button class="obp${o.voice === k ? ' on' : ''}" data-v="${k}">${imgOr(src, pugSVG('happy'))}<b>${n}</b></button>`).join('')}</div>`, ready: () => !!o.voice },
    { id: 'start', sec: 0, html: () => `<div class="ob-say">First, let's talk about you</div><div class="ob-hero-pug">${imgOr('img/pug-clipboard.webp', pugSVG('happy'))}</div>`, btn: "Let's go!" },
    { id: 'sex', sec: 0, html: () => `${chat('Are you a boy or a girl?')}<div class="ob-list">${opt('female', u.sex === 'female', '👧', 'Girl / woman')}${opt('male', u.sex === 'male', '👦', 'Boy / man')}</div><p class="ob-note">Bodies use energy a little differently, so the calorie formula needs this.</p>` },
    { id: 'age', sec: 0, html: () => `${chat('How old are you?')}${wheel('age', range(8, 90), u.age, (v) => v, 'years')}` },
    { id: 'goal', sec: 0, html: () => `${chat("What's your main goal?")}<div class="ob-list">${(kid() ? [['healthy', '🥦', 'Eat healthier'], ['energy', '⚡', 'Have more energy'], ['strong', '💪', 'Grow strong'], ['sport', '⚽', 'Fuel my sport']]
      : [['lose', '⬇️', 'Lose weight'], ['keep', '⚖️', 'Keep my weight'], ['gain', '⬆️', 'Gain weight'], ['healthy', '🥦', 'Eat healthier'], ['muscle', '💪', 'Build muscle']]).map(([k, ic, t]) => opt(k, o.goal === k, ic, t)).join('')}</div>`, ready: () => !!o.goal },
    { id: 'extra', sec: 0, html: () => `${chat('Any additional goals?')}<div class="ob-list">${EXTRA_GOALS.map(([k, ic, t]) => opt(k, o.extra.includes(k), ic, t)).join('')}</div>`, btn: () => o.extra.length ? 'Continue' : 'No additional goals', ready: () => true },
    { id: 'track', sec: 0, html: () => `<h1 class="ob-title">Plate Pug keeps<br>you on track</h1><div class="ob-chart"><b>Your progress</b><svg viewBox="0 0 260 120"><path d="M10 30 C70 34 90 70 140 78 S220 86 250 88" fill="none" stroke="#34C759" stroke-width="4" stroke-linecap="round" class="draw"/><circle cx="10" cy="30" r="6" fill="#fff" stroke="#8E8E93" stroke-width="3"/><circle cx="250" cy="88" r="7" fill="#34C759"/></svg><small>time →</small></div><div class="ob-fact green"><b>✓</b><span>Logging what you eat is one of the most studied habits for reaching food goals.</span></div>` },
    { id: 'why', sec: 0, html: () => `<h1 class="ob-title">Why Plate Pug works</h1><div class="ob-cards"><div class="oc c1">${imgOr('img/food/cauli-pizza.webp', '')}<span>Just take a photo of your food</span></div><div class="oc c2"><b>Total<br><big>${num(g().kcal)}</big> kcal</b><span>Track your daily progress</span></div><div class="oc c3">${imgOr('img/pug-love.webp', pugSVG('yum'))}<span>Get support from your pug</span></div></div>`, btn: "Let's go!" },
    { id: 'remind', sec: 1, html: () => `<div class="ob-say">I'll remind you to stay consistent</div><div class="ob-rainbow"><div class="ob-hero-pug">${pugSVG('happy')}</div></div><div class="ob-notif"><div class="ni">${pugSVG('happy')}</div><div><b>${esc(S.pugName)}: lunch time! 🍽️</b><span>Snap your plate so I can see what you ate</span></div></div>`,
      btn: 'Set up reminders', foot: '<button class="ob-link" data-skip>Set up later</button>', skip: 2 },
    { id: 'when', sec: 1, html: () => `${chat('When would you like to receive reminders?')}<div class="ob-list">${REMINDERS.map(([k, ic, t, tm]) => opt(k, o.reminders.includes(k), ic, t, tm)).join('')}</div><div class="ob-fact"><b>💡</b><span>Reminders at meal times make it much easier to remember to log.</span></div>`,
      ready: () => o.reminders.length > 0, next: (go) => { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); } catch (e) {} go(); } },   // ask, but never wait: an unanswered prompt froze onboarding
    { id: 'meals', sec: 1, html: () => `${chat('How many meals per day do you usually have?')}${wheel('meals', [1, 2, 3, 4, 5, 6], o.meals, (v) => v, 'meals')}` },
    { id: 'fast', sec: 1, adult: true, html: () => `<div class="ob-clock">🍴🌙</div><h1 class="ob-title">Want to try<br>fasting?</h1><p class="ob-sub">Some people like eating inside a time window. It's optional, and not for kids, pregnancy or anyone with diabetes or an eating disorder.</p>
        <div class="ob-list">${[['0', 'No thanks'], ['12', '12:12 · gentle'], ['14', '14:10'], ['16', '16:8 · most popular']].map(([k, t]) => opt('f' + k, String(o.fast ?? '0') === k, k === '0' ? '🙅' : '⏱️', t)).join('')}</div>
        <a class="ob-src" href="https://www.nejm.org/doi/full/10.1056/NEJMra1905136" target="_blank">Source: NEJM review of intermittent fasting</a>` },
    { id: 'restrict', sec: 1, html: () => `${chat('Do you have any food restrictions?')}<div class="ob-list">${RESTRICT.map(([k, ic, t]) => opt(k, o.restrict.includes(k), ic, t)).join('')}</div>`, btn: () => o.restrict.length ? 'Continue' : '✓ I eat everything', ready: () => true },
    { id: 'activity', sec: 2, html: () => `${chat("What's your activity level?")}<div class="ob-list">${Object.entries(ACTIVITY).map(([k, v], i) => opt(k, u.activity === k, actLevel(i), v[0], v[1])).join('')}</div>` },
    { id: 'burnmode', sec: 2, html: () => `${chat('How should your activity affect your daily calories?')}<div class="ob-list">${opt('smart', S.settings.burnMode !== 'all', '🎯', 'Smart mode <em>Recommended</em>', 'Only calories burned above your usual day add to your budget')}${opt('all', S.settings.burnMode === 'all', '🔥', 'Add all calories', 'Every calorie you burn adds to your calorie budget')}</div>` },
    { id: 'height', sec: 2, html: () => `${chat('How tall are you?')}${imp() ? wheel('height', range(100, 220), u.height, (v) => { const i = Math.round(v / 2.54); return `${Math.floor(i / 12)}′${i % 12}″`; }, '') : wheel('height', range(100, 220), u.height, (v) => v, 'cm')}
        <div class="ob-units"><button class="${!imp() ? 'on' : ''}" data-units="metric">cm</button><button class="${imp() ? 'on' : ''}" data-units="imperial">ft</button></div>` },
    { id: 'weight', sec: 2, html: () => `${chat("What's your current weight?")}${wheel('weight', range(20, 200, .5), u.weight, (v) => wFmt(v), wUnit())}${kid() ? '<div class="ob-fact"><b>📏</b><span>For kids, doctors check growth on growth charts, not BMI. Ask a grown-up if you are not sure of your weight.</span></div>' : '<div class="ob-bmi" data-bmi></div>'}` },
    { id: 'summary', sec: 2, adult: true, html: () => { const b = bmi(), pos = clamp((b - 15) / 25, 0, 1) * 100, cat = b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy' : b < 30 ? 'Overweight' : 'Obese';
      return `<div class="ob-say">Your personal summary</div><div class="ob-hero-pug small">${pugSVG('happy')}</div><div class="ob-scale"><label>Body Mass Index (BMI)</label><div class="sc-bar"><i style="left:${pos}%"><b>You: ${r1(b)}</b></i></div><div class="sc-l"><span>Underweight</span><span>Healthy</span><span>Overweight</span><span>Obese</span></div></div>
        ${b >= 25 || b < 18.5 ? `<div class="ob-warn"><b>⚠️ About this range</b><span>The CDC links BMI outside the healthy range to more health risks. Small steps make a big difference, and a doctor can help.</span></div>` : '<div class="ob-fact green"><b>✓</b><span>You are in a healthy range. Let\'s focus on what matters most to you.</span></div>'}
        <div class="ob-mini">${actLevel(Object.keys(ACTIVITY).indexOf(u.activity))}<span>Activity level<b>${ACTIVITY[u.activity][0]}</b></span></div><a class="ob-src" href="https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html" target="_blank">Source of recommendations (CDC)</a>`; } },
    { id: 'target', sec: 3, adult: true, when: () => o.goal === 'lose' || o.goal === 'gain', html: () => `${chat("What's your target weight?")}${wheel('goal', range(30, 200, .5), u.goalWeight === u.weight ? r1(u.weight + (o.goal === 'lose' ? -5 : 3)) : u.goalWeight, (v) => wFmt(v), wUnit())}` },
    { id: 'realistic', sec: 3, adult: true, when: () => (o.goal === 'lose' || o.goal === 'gain') && diffKg() >= .5, html: () => `<div class="ob-say big">${esc(u.name || 'Hey')}, ${goalWord()} <span class="grn">${wFmt(diffKg())} ${wUnit()}</span> is a realistic goal${o.goal === 'lose' && diffKg() > u.weight * .15 ? ' if we take it step by step' : ''}!</div><div class="ob-hero-pug pop">${pugSVG('happy')}</div>`, btn: "Let's go!" },
    { id: 'sounds', sec: 3, html: () => `<p class="ob-q">Does this sound like you?</p><div class="ob-swipe">${SOUNDS.map((t, i) => `<div class="sw-card c${i}" data-card="${i}">❝<b>${t}</b></div>`).join('')}</div><div class="ob-yn"><button data-yn="no">✕ No</button><button data-yn="yes">✓ Yes</button></div>`, nobtn: true },
    { id: 'personal', sec: null, html: () => `<h1 class="ob-title">Personalizing<br>your plan</h1><div class="ob-steps">${['Analyzing your profile', 'Calculating your energy needs', 'Setting your nutrition', 'Building your meal plan'].map((t, i) => `<div class="st" data-st="${i}"><span>${t}</span><em>0%</em><div class="track"><i></i></div></div>`).join('')}</div><div class="ob-hero-pug small">${imgOr('img/pug-clipboard.webp', pugSVG('happy'))}</div>`, nobtn: true },
    { id: 'ready', sec: null, html: () => `<div class="ob-center"><div class="ob-check">✓</div><h1 class="ob-title">Your personal<br>plan is ready!</h1></div><div class="ob-hero-pug small">${pugSVG('yum')}</div>`, auto: 1800 },
    { id: 'plan', sec: null, story: true, html: () => storyHTML() },
    { id: 'plus', sec: null, html: () => paywallHTML(true), nobtn: true },
    { id: 'gift', sec: null, cls: 'sky', html: () => `<h1 class="ob-title">Woof woof,<br>a gift for you!</h1><div class="ob-gift" data-gift>🎁</div>`, btn: 'Open now',
      next: (go) => { const gEl = $('[data-gift]', f); gEl.classList.add('open'); gEl.textContent = '🎀'; sfx('coin'); confetti(); if (!redo) { S.coins = (S.coins || 0) + 100; if (!S.owned.includes('bow')) S.owned.push('bow'); S.hat = 'bow'; } toast(redo ? 'Woof!' : '+100 coins and a pink bow for ' + S.pugName + '!'); setTimeout(go, 1300); } },
    { id: 'event', sec: null, cls: 'night', html: () => `<div class="ob-hero-pug">${pugSVG('happy', 'crown')}</div><span class="ob-tag">Special event</span><h1 class="ob-title light">Log daily to get<br>a royal look!</h1><p class="ob-sub light">Log meals on 9 days to win ${esc(S.pugName)} a golden crown. Every day you log = one puzzle piece.</p>`, btn: "I'm in!", next: (go) => { S.puzzle ||= { joined: today(), days: [] }; go(); } },
  ];
  const list = () => SCREENS.filter((s) => (!s.adult || !kid()) && (!s.when || s.when()) && (!redo || !['welcome', 'meet', 'box', 'reveal', 'plus', 'gift', 'event'].includes(s.id)));
  let i = 0;
  const finish = () => {
    if (kid() && (u.diet === 'keto' || u.diet === 'lowcarb')) u.diet = 'balanced';
    if (o.restrict.includes('vegan') || o.restrict.includes('vegetarian')) u.diet = 'veggie';
    else if (o.goal === 'muscle') u.diet = 'protein';
    u.exclude = [...new Set([...(u.exclude || []), ...o.restrict.filter((x) => ['dairy', 'gluten', 'nuts'].includes(x)), ...(o.restrict.includes('vegan') ? ['animal'] : o.restrict.includes('vegetarian') ? ['meat', 'fish', 'seafood'] : [])])];
    if (o.goal === 'keep' || kid() || o.goal === 'healthy' || o.goal === 'muscle') u.goalWeight = u.weight;
    if (o.fast) S.fast.goal = +o.fast;
    S.settings.burnMode ||= 'smart'; S.settings.addBurn = true;
    const keep = redo ? { steps: G().steps, burn: G().burn } : {};
    S.goals = { ...calcGoals(), ...keep, meals: o.meals };
    S.weights = S.weights.filter(([k]) => k !== today()).concat([[today(), u.weight]]).sort();
    if (!redo) { S.onboarded = true; S.start = today(); S.coins = (S.coins || 0) + 50; }
    save(); f.remove(); render(); confetti();
    if (!redo && S.puzzle) setTimeout(() => puzzleSheet(true), 700); else toast(redo ? 'Fresh plan ready!' : `Welcome! ${S.pugName} is so happy to meet you`);
  };
  const draw = (dir = 1) => {
    const L = list(), s = L[i]; if (!s) { finish(); return; }
    const secs = [0, 1, 2, 3].map((k) => { const inSec = L.filter((x) => x.sec === k), at = inSec.indexOf(s), past = L.indexOf(inSec[0]) < i; return !inSec.length ? 0 : s.sec === k ? (at + 1) / inSec.length : past ? 1 : 0; });
    const btn = typeof s.btn === 'function' ? s.btn() : s.btn || 'Continue';
    f.className = 'obw ' + (s.cls || '') + (dir < 0 ? ' back' : '');
    f.innerHTML = `<div class="ob-top">${i || redo ? '<button class="ob-back" data-back aria-label="back">‹</button>' : '<span></span>'}${s.sec != null ? `<div class="ob-prog">${secs.map((p) => `<i><b style="width:${p * 100}%"></b></i>`).join('')}</div>` : '<span></span>'}${redo ? '<button class="ob-back" data-close aria-label="close">✕</button>' : '<span></span>'}</div>
      <div class="ob-body">${s.html()}</div>${s.nobtn ? '' : `<div class="ob-foot"><button class="ob-btn" data-next>${btn}${/Continue/.test(btn) ? ' ›' : ''}</button>${s.foot || ''}</div>`}`;
    const nextBtn = $('[data-next]', f), ready = () => !s.ready || s.ready(), upd = () => { if (nextBtn) nextBtn.disabled = !ready(); };
    const go = () => { i++; sfx('tap'); draw(1); };
    if (nextBtn) nextBtn.onclick = () => { if (!ready()) return; s.next ? s.next(go) : go(); };
    upd();
    const bk = $('[data-back]', f); if (bk) bk.onclick = () => { if (i === 0) { f.remove(); render(); return; } i--; draw(-1); };
    const cl = $('[data-close]', f); if (cl) cl.onclick = () => { f.remove(); render(); };
    const sk = $('[data-skip]', f); if (sk) sk.onclick = () => { i += s.skip || 1; draw(1); };
    // typing bubbles
    $$('[data-type]', f).forEach((b) => { const t = b.dataset.type; let n = 0; const tick = () => { b.textContent = t.slice(0, ++n); if (n < t.length) setTimeout(tick, 18); }; tick(); });
    $$('input[data-in]', f).forEach((inp) => { inp.oninput = upd; inp.onkeydown = (e) => { if (e.key === 'Enter') nextBtn?.click(); }; setTimeout(() => inp.focus(), 350); });
    // options
    $$('[data-o]', f).forEach((b) => b.onclick = () => { const k = b.dataset.o; sfx('tap');
      if (s.id === 'sex') u.sex = k; else if (s.id === 'goal') o.goal = k; else if (s.id === 'activity') u.activity = k; else if (s.id === 'burnmode') S.settings.burnMode = k;
      else if (s.id === 'fast') o.fast = k.slice(1) === '0' ? 0 : +k.slice(1);
      else { const arr = s.id === 'extra' ? o.extra : s.id === 'restrict' ? o.restrict : o.reminders; const at = arr.indexOf(k); if (at >= 0) arr.splice(at, 1); else arr.push(k); }
      draw(0); });
    $$('[data-v]', f).forEach((b) => { if (b.classList.contains('obp')) b.onclick = () => { o.voice = b.dataset.v; sfx('tap'); draw(0); }; });
    $$('[data-units]', f).forEach((b) => b.onclick = () => { S.settings.units = b.dataset.units; draw(0); });
    // wheels
    $$('[data-wheel]', f).forEach((w) => {
      const key = w.dataset.wheel, list2 = $('.wheel-list', w), items = $$('.wv', w), H = 54;
      const cur = { age: u.age, meals: o.meals, height: u.height, weight: u.weight, goal: $('.wv.sel', w)?.dataset.v }[key];
      const start = key === 'goal' ? (u.goalWeight === u.weight ? r1(u.weight + (o.goal === 'lose' ? -5 : 3)) : u.goalWeight) : cur;
      let idx = Math.max(0, items.findIndex((x) => +x.dataset.v >= start - 1e-6));
      const set = (j, quiet) => { if (!w.isConnected && !quiet) return; idx = clamp(j, 0, items.length - 1); const v = +items[idx].dataset.v; items.forEach((x, k) => x.className = 'wv' + (k === idx ? ' sel' : Math.abs(k - idx) === 1 ? ' near' : ''));
        if (key === 'age') u.age = v; else if (key === 'meals') o.meals = v; else if (key === 'height') u.height = v; else if (key === 'weight') { u.weight = v; if (o.goal !== 'lose' && o.goal !== 'gain') u.goalWeight = v; } else u.goalWeight = v;
        const bm = $('[data-bmi]', f); if (bm) { const b2 = bmi(), ok = b2 >= 18.5 && b2 < 25; bm.innerHTML = `<b>Your BMI: <span class="${ok ? 'grn' : 'org'}">${r1(b2)}</span> <em class="${ok ? 'ok' : 'hi'}">${b2 < 18.5 ? 'Underweight' : ok ? 'Healthy' : b2 < 30 ? 'Overweight' : 'Obese'}</em></b><span>${ok ? 'You\'re in a healthy range. Let\'s focus on what matters most to you.' : 'Every small step counts. Your plan is built to be gentle and steady.'}</span><a class="ob-src" href="https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html" target="_blank">Source of recommendations</a>`; }
        if (!quiet) { try { navigator.vibrate?.(5); } catch (e) {} } };
      // the list has fixed top/bottom padding in CSS (wheel 270 px tall, rows 54 px), so row k sits in the middle at scrollTop = k * 54
      set(idx, true); let live = false; const place = () => { list2.scrollTop = idx * H; };
      place(); requestAnimationFrame(place); setTimeout(() => { if (!w.isConnected) return; place(); live = true; }, 350);   // ignore the scroll events of placing it
      let t = 0; list2.onscroll = () => { if (!live || !w.isConnected) return; const j = Math.round(list2.scrollTop / H); if (j !== idx) set(j); clearTimeout(t); t = setTimeout(() => list2.scrollTo({ top: idx * H, behavior: 'smooth' }), 120); };
      items.forEach((x, k) => x.onclick = () => list2.scrollTo({ top: k * H, behavior: 'smooth' }));
    });
    // swipe cards (does this sound like you?)
    if (s.id === 'sounds') { let n = 0; const cards = $$('[data-card]', f).reverse();
      const vote = (yes) => { const c = cards[n]; if (!c) return; if (yes) o.sounds.push(n); c.classList.add(yes ? 'yes' : 'no'); n++; sfx('tap'); if (n >= cards.length) setTimeout(go, 450); };
      $$('[data-yn]', f).forEach((b) => b.onclick = () => vote(b.dataset.yn === 'yes'));
      cards.forEach((c) => { let x0 = null; c.onpointerdown = (e) => { x0 = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = (e) => { if (x0 != null) c.style.transform = `translateX(${e.clientX - x0}px) rotate(${(e.clientX - x0) / 20}deg)`; };
        c.onpointerup = (e) => { const dx = e.clientX - x0; x0 = null; c.style.transform = ''; if (Math.abs(dx) > 80) vote(dx > 0); }; }); }
    // personalizing progress
    if (s.id === 'personal') { let k = 0; const run = () => { const st = $$('[data-st]', f)[k]; if (!st) { setTimeout(go, 400); return; } st.classList.add('on'); let p = 0; const tk = () => { p = Math.min(100, p + 4 + Math.random() * 6); $('em', st).textContent = r0(p) + '%'; $('i', st).style.width = p + '%'; if (p < 100) setTimeout(tk, 45); else { st.classList.add('done'); k++; run(); } }; tk(); }; run(); }
    if (s.auto) setTimeout(() => { if (f.isConnected && list()[i] === s) go(); }, s.auto);
    if (s.story) storyWire(f, go);
    if (s.id === 'plus') paywallWire(f, go, true);
    $('.ob-body', f).scrollTop = 0;
  };
  function storyHTML() {
    const G2 = g(), pages = [
      [`${esc(u.name || 'Hey')}, here's your daily calorie budget. Snacks fit in!`, `<div class="st-big">${num(G2.kcal)} <small>kcal</small></div><div class="st-chips"><span>Carbs <b>${G2.carbs} g</b></span><span>Fat <b>${G2.fat} g</b></span><span>Protein <b>${G2.protein} g</b></span></div>`],
      ['No more guessing what to eat. I plan your meals!', `<div class="st-big">${RECIPES.filter((r) => r.diets.includes(u.diet)).length}+ <small>recipes</small></div><div class="st-foods">${RECIPES.slice(4, 9).map((r, j) => `<img class="sf${j}" src="${r.pic}" alt="">`).join('')}</div>`],
      ...(o.fast ? [[`Eat for ${24 - o.fast} hours and rest for ${o.fast}.`, `<div class="st-big">${o.fast}:${24 - o.fast} <small>fasting</small></div><div class="st-fast"><i style="left:${(24 - o.fast) / 24 * 100 - 2}%">🍴</i><i style="left:96%">🌙</i></div>`]] : []),
      [`Drink ${Math.round(G2.water / 250)} glasses a day to stay energized.`, `<div class="st-big">${mlFmt(G2.water)} <small>${mlUnit()}</small></div><div class="st-glasses">${Array.from({ length: Math.min(12, Math.round(G2.water / 250)) }, () => IC.glass(true)).join('')}</div>`],
      [`Walk ${num(G2.steps)} steps a day to stay active.`, `<div class="st-big">${num(G2.steps)} <small>steps</small></div><div class="st-steps">${[2, 1, 6, 9, 4, 1, 7, 3].map((h) => `<i style="height:${h * 9}px"></i>`).join('')}</div>`],
      ...((o.goal === 'lose' || o.goal === 'gain') && !kid() && diffKg() >= .5 ? [[`Stick to the plan and you could reach ${wFmt(u.goalWeight)} ${wUnit()} by ${goalDate()}.`, `<div class="st-chart"><b>${wFmt(u.weight)} ${wUnit()}</b><svg viewBox="0 0 260 110"><path d="M10 ${o.goal === 'lose' ? 15 : 90} C90 ${o.goal === 'lose' ? 15 : 90} 130 ${o.goal === 'lose' ? 80 : 25} 180 ${o.goal === 'lose' ? 82 : 22} L250 ${o.goal === 'lose' ? 82 : 22}" fill="none" stroke="#34C759" stroke-width="4" stroke-linecap="round" class="draw"/></svg><em>${wFmt(u.goalWeight)} ${wUnit()}</em><small>You can change your plan anytime.</small></div>`]] : []),
    ];
    return `<div class="st-dots">${pages.map((_, j) => `<i data-d="${j}"></i>`).join('')}</div>${pages.map(([t, body], j) => `<div class="st-page" data-p="${j}"><p class="st-t">${t}</p>${body}</div>`).join('')}<div class="ob-hero-pug small st-pug">${imgOr('img/pug-clipboard.webp', pugSVG('happy'))}</div>`;
  }
  function storyWire(fr, go) {
    const pages = $$('[data-p]', fr), dots = $$('[data-d]', fr); let p = -1, t = 0;
    const show = (j) => { if (j >= pages.length) { clearTimeout(t); go(); return; } p = j; pages.forEach((x, k) => x.classList.toggle('on', k === j)); dots.forEach((x, k) => x.className = k < j ? 'done' : k === j ? 'on' : ''); clearTimeout(t); t = setTimeout(() => fr.isConnected && show(p + 1), 3200); };
    $('.ob-body', fr).onclick = (e) => { if (e.clientX < innerWidth / 3) show(Math.max(0, p - 1)); else show(p + 1); };
    show(0);
  }
  draw();
}

// start: first visit = onboarding (this file loads after app.js)
if (!S.onboarded) onboarding();
