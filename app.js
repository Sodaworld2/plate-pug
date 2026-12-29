// ===== Plate Pug (2026-12-29): a food tracker with a pug. Layout + features modelled on the user's BitePal recording
// (home with pet + Today cards, challenges, statistics, settings, + button: scan / describe / search / barcode).
// Everything runs on the phone and is saved in localStorage. Food data: food-db.json (USDA, via FoodBrain), photo
// reader: FoodAI (on-device MobileCLIP), barcodes: Open Food Facts (free, no account).
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r0 = (n) => Math.round(n || 0), r1 = (n) => Math.round((n || 0) * 10) / 10;
const num = (n) => r0(n).toLocaleString('en-US');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dkey = (d = new Date()) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const addDays = (k, n) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return dkey(d); };
const today = () => dkey();
const weekStart = (k) => { const d = new Date(k + 'T12:00'); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dkey(d); };
const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const uid = () => Math.random().toString(36).slice(2, 9);

// ---------- icons (hand-drawn SVG) ----------
const IC = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
  chal: '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z" fill="currentColor"/><path d="m12 7 1.5 3.2 3.5.4-2.6 2.4.7 3.5L12 14.8 8.9 16.5l.7-3.5L7 10.6l3.5-.4z" fill="#fff"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><rect x="3" y="12" width="4" height="9" rx="1.5" fill="currentColor"/><rect x="10" y="4" width="4" height="17" rx="1.5" fill="currentColor"/><rect x="17" y="9" width="4" height="12" rx="1.5" fill="currentColor"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path d="M12 2.5l1.6 2.2 2.7-.6.6 2.7 2.4 1.3-1 2.5 1 2.5-2.4 1.3-.6 2.7-2.7-.6L12 21.5l-1.6-2.2-2.7.6-.6-2.7-2.4-1.3 1-2.5-1-2.5 2.4-1.3.6-2.7 2.7.6z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="#6B9BEA"/></svg>',
  heart: (on) => `<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${on ? '#FF3B47' : 'rgba(255,255,255,.35)'}" stroke="#fff" stroke-width="2"/></svg>`,
  cal: '<svg class="cal" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="4" fill="#fff"/><rect x="3" y="5" width="18" height="6" rx="3" fill="#FF5A5F"/><g fill="#FF5A5F"><circle cx="8" cy="15" r="1.4"/><circle cx="12" cy="15" r="1.4"/><circle cx="16" cy="15" r="1.4"/><circle cx="8" cy="18.5" r="1.4"/><circle cx="12" cy="18.5" r="1.4"/></g></svg>',
  lock: '🔒', glass: (fill) => `<svg viewBox="0 0 30 40"><path d="M3 3h24l-3 33a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="${fill ? '#3B82F6' : '#EEF3FC'}" stroke="${fill ? '#2563EB' : '#DCE6F7'}" stroke-width="2"/>${fill ? '<path d="M6 9h18" stroke="#93B8F6" stroke-width="2"/>' : ''}</svg>`,
};
const ring = (pct, color, size = 56, w = 5) => { const r = (size - w) / 2, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#EEF0F2" stroke-width="${w}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamp(pct, 0, 1))}"/></svg>`; };

// ---------- state ----------
const KEY = 'platepug-v1';
const DEF = () => ({ v: 1, onboarded: false, start: today(), user: { name: '', sex: 'female', age: 25, height: 165, weight: 65, goalWeight: 65, activity: 'moderate', diet: 'balanced' },
  pugName: 'Waffles', hat: '', owned: [], coins: 0, freezes: 1, frozen: [], freezeCheck: '', giftAt: Date.now() + 3 * 864e5,
  goals: null, days: {}, weights: [], fast: { start: null, goal: 16, done: [] }, claimed: {}, awards: [], recentText: [], recentFoods: [],
  settings: { sound: true, units: 'metric', addBurn: false, order: ['eaten', 'burn', 'plan', 'water', 'score', 'fiber', 'weight', 'fast'], hidden: [] }, ui: { eatenLeft: false, burnLeft: true } });
let S;
try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEF(); }
S.settings = Object.assign(DEF().settings, S.settings); S.ui = Object.assign(DEF().ui, S.ui);
for (const k of DEF().settings.order) if (!S.settings.order.includes(k)) S.settings.order.push(k);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const day = (k = today()) => (S.days[k] ||= { meals: [], water: 0, steps: 0, workouts: [] });
const peekDay = (k) => S.days[k] || { meals: [], water: 0, steps: 0, workouts: [] };

// ---------- goals ----------
// 2026-12-29 (user: "work out calories the official way, research it"): calories = National Academies 2023 Estimated Energy
// Requirement equations (EER in data.js). Macros stay inside the Acceptable Macronutrient Distribution Ranges (carbs 45-65%;
// fat 25-35% ages 4-18, 20-35% adults; protein 10-30% ages 4-18, 10-35% adults), with at least the protein RDA
// (0.95 g/kg ages 4-13, 0.85 g/kg 14-18, 0.8 g/kg adults). Fiber 14 g per 1,000 kcal; added sugar + saturated fat under 10%
// of calories (Dietary Guidelines; FDA label values are the same at 2,000 kcal); sodium limit by age; water = National Academies
// adequate intake from drinks. Under 18: never a calorie cut, and no keto / low carb.
const isKid = (u = S.user) => u.age < 18;
const ACT_I = { low: 0, light: 1, moderate: 2, very: 3 };
function eer(u = S.user) {
  const male = u.sex === 'male', grp = u.age < 19 ? (male ? 'boy' : 'girl') : male ? 'man' : 'woman', [c, a, h, w] = EER[grp][ACT_I[u.activity] ?? 1];
  return c + a * u.age + h * u.height + w * u.weight + GROW(male, u.age);
}
function calcGoals(u = S.user) {
  const kid = isKid(u), male = u.sex === 'male', need = eer(u);
  let kcal = need, change = 0;
  if (!kid) { if (u.goalWeight < u.weight - .5) change = -500; else if (u.goalWeight > u.weight + .5) change = 300; }   // ~0.5 kg a week down / slow gain
  kcal = Math.max(kid ? 0 : male ? 1500 : 1200, need + change);
  kcal = Math.round(kcal / 10) * 10;
  let diet = u.diet; if (kid && (diet === 'keto' || diet === 'lowcarb')) diet = 'balanced';
  let [, cp, fp, pp] = DIETS[diet];
  if (kid) pp = Math.min(pp, .15);   // growing bodies: plenty of protein at 15% (always at least the RDA, below)
  if (diet !== 'keto' && diet !== 'lowcarb') { const [f0, f1] = kid ? [.25, .35] : [.20, .35], [p0, p1] = kid ? [.10, .30] : [.10, .35]; fp = clamp(fp, f0, f1); pp = clamp(pp, p0, p1); cp = 1 - fp - pp; }
  const rda = (u.age < 14 ? .95 : u.age < 19 ? .85 : .8) * u.weight;     // protein RDA in grams
  let protein = Math.max(r0(kcal * pp / 4), r0(rda)), fat = r0(kcal * fp / 9), carbs = Math.max(0, r0((kcal - protein * 4 - fat * 9) / 4));
  const water = u.age < 9 ? 1200 : u.age < 14 ? (male ? 2400 : 2100) : u.age < 19 ? (male ? 3300 : 2300) : male ? 3000 : 2200;
  const sodium = u.age < 9 ? 1500 : u.age < 14 ? 1800 : 2300;
  return { kcal, need: r0(need), change, carbs, fat, protein, fiber: r0(kcal / 1000 * 14), sugar: r0(kcal * .10 / 4), satFat: r0(kcal * .10 / 9), sodium, water, steps: kid ? 12000 : 8500, burn: kid ? 300 : 500, diet };
}
S.goals ||= calcGoals();
if (S.onboarded && S.goals.need == null) { const keep = { steps: S.goals.steps, burn: S.goals.burn }; S.goals = { ...calcGoals(), ...keep }; }
const G = () => S.goals;

// ---------- units ----------
const imp = () => S.settings.units === 'imperial';
const wFmt = (kg) => imp() ? `${r1(kg * 2.20462)}` : `${r1(kg)}`, wUnit = () => imp() ? 'lb' : 'kg';
const wIn = (v) => imp() ? v / 2.20462 : v;
const mlFmt = (ml) => imp() ? `${r0(ml / 29.574)}` : num(ml), mlUnit = () => imp() ? 'oz' : 'ml';

// ---------- nutrition math ----------
const itemNut = (it) => { const k = (it.grams || 0) / 100; return { kcal: it.kcal * k, c: it.c * k, f: it.f * k, p: it.p * k, fib: (it.fib || 0) * k, sug: (it.sug || 0) * k, salt: (it.salt || 0) * k }; };
function mealTotals(m) {
  if (!m.items) return { kcal: m.kcal, c: m.c, f: m.f, p: m.p, fib: m.fib || 0, sug: m.sug || 0, salt: 0 };
  return m.items.reduce((a, it) => { const n = itemNut(it); for (const k in a) a[k] += n[k]; return a; }, { kcal: 0, c: 0, f: 0, p: 0, fib: 0, sug: 0, salt: 0 });
}
function mealScore(m) {
  const t = mealTotals(m); if (t.kcal < 5) return 50;
  const fv = m.items ? m.items.some((it) => it.fv || /fruit|veg/i.test(it.cat || '')) : (m.fib || 0) >= 4;
  let s = 55 + Math.min(20, (t.p * 4 / t.kcal) / .25 * 20) + Math.min(15, (t.fib / (t.kcal / 1000)) / 14 * 15) + (fv ? 10 : 0);
  s -= Math.min(25, Math.max(0, t.sug * 4 / t.kcal - .12) * 60);
  if (t.salt / (t.kcal / 1000) > 2.5) s -= 10;
  if (t.kcal > 1200) s -= 5;
  return clamp(r0(s), 5, 99);
}
function totals(k = today()) {
  const d = peekDay(k), t = { kcal: 0, c: 0, f: 0, p: 0, fib: 0, sug: 0 };
  for (const m of d.meals) { const x = mealTotals(m); for (const q in t) t[q] += x[q]; }
  const stepsK = (d.steps || 0) * .04 * (S.user.weight / 70), workK = d.workouts.reduce((a, w) => a + w.kcal, 0);
  t.burned = stepsK + workK; t.workMin = d.workouts.reduce((a, w) => a + w.min, 0);
  t.goal = G().kcal + (S.settings.addBurn ? t.burned : 0);
  return t;
}
function dayScore(k = today()) {
  const d = peekDay(k); if (!d.meals.length) return null;
  let w = 0, s = 0; for (const m of d.meals) { const kc = Math.max(50, mealTotals(m).kcal); w += kc; s += mealScore(m) * kc; }
  let sc = s / w; const t = totals(k); if (t.kcal > t.goal * 1.15) sc -= 10;
  return clamp(r0(sc), 1, 99);
}
const scoreWord = (s) => s == null ? 'No meals yet' : s >= 85 ? 'Excellent' : s >= 70 ? 'Good' : s >= 50 ? 'Fair' : 'Needs work';
const scoreColor = (s) => s == null ? '#C7C7CC' : s >= 70 ? '#34C759' : s >= 50 ? '#FF9F0A' : '#FF3B30';

// ---------- streak, hearts, freezes ----------
const active = (k) => peekDay(k).meals.length > 0 || S.frozen.includes(k);
function streak() { let k = active(today()) ? today() : addDays(today(), -1), n = 0; while (active(k) && n < 3650) { n++; k = addDays(k, -1); } return n; }
function bestStreak() { const ks = Object.keys(S.days).concat(S.frozen).sort(); let best = 0, run = 0, prev = null; for (const k of [...new Set(ks)]) { if (!active(k)) continue; run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; } return best; }
function hearts() { let h = 4; for (let i = 1; i <= 3; i++) { const k = addDays(today(), -i); if (k < S.start) break; if (!active(k)) h--; } return Math.max(0, h); }
function checkFreeze() {
  if (S.freezeCheck === today()) return; S.freezeCheck = today();
  const y = addDays(today(), -1), y2 = addDays(today(), -2);
  if (y >= S.start && !active(y) && active(y2) && S.freezes > 0) { S.freezes--; S.frozen.push(y); setTimeout(() => toast(`A streak freeze saved your ${streak()} day streak ❄️`), 900); }
  save();
}
function pugMood() { const d = peekDay(today()), last = d.meals.at(-1); if (last && Date.now() - last.at < 120000) return 'yum';
  if (hearts() <= 1) return 'sad'; const h = new Date().getHours(); if ((h >= 22 || h < 6) && !d.meals.length) return 'sleepy'; return 'happy'; }

// ---------- feedback ----------
let actx = null;
function sfx(kind = 'tap') {
  if (!S.settings.sound) return;
  try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination);
    const f = { tap: [520, 660], add: [660, 990], coin: [880, 1320], water: [300, 520], no: [300, 200] }[kind] || [500, 700];
    o.frequency.setValueAtTime(f[0], actx.currentTime); o.frequency.exponentialRampToValueAtTime(f[1], actx.currentTime + .12);
    g.gain.setValueAtTime(.08, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .25); o.start(); o.stop(actx.currentTime + .26); } catch (e) {}
  try { navigator.vibrate?.(kind === 'no' ? [30, 40, 30] : 12); } catch (e) {}
}
function toast(msg) { $$('.toast').forEach((t) => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; app.appendChild(t); setTimeout(() => t.remove(), 2600); }
function confetti() { const c = document.createElement('div'); c.className = 'confetti'; const cols = ['#FFCF33', '#34C759', '#3B82F6', '#FF5A5F', '#8B5CF6'];
  c.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.random() * 5 | 0]};animation-delay:${Math.random() * .5}s;animation-duration:${1.2 + Math.random()}s"></i>`).join('');
  app.appendChild(c); setTimeout(() => c.remove(), 2600); }
function sheet(html, mount) {
  closeSheet(); const dim = document.createElement('div'); dim.className = 'dim'; const sh = document.createElement('div'); sh.className = 'sheet';
  sh.innerHTML = '<div class="grab"></div>' + html; dim.onclick = closeSheet; app.append(dim, sh);
  let y0 = null; sh.addEventListener('touchstart', (e) => { if (sh.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener('touchend', (e) => { if (y0 != null && e.changedTouches[0].clientY - y0 > 90) closeSheet(); y0 = null; });
  mount?.(sh); return sh;
}
function closeSheet() { $$('.dim, .sheet').forEach((e) => e.remove()); }
function askNumber(title, value, unit, cb, step = 1) {
  const sh = sheet(`<h3>${esc(title)}</h3><input class="field" type="number" inputmode="decimal" step="${step}" value="${esc(value)}"><p style="color:var(--mute)">${esc(unit)}</p><button class="btn">Save</button>`);
  const inp = $('input', sh); setTimeout(() => { inp.focus(); inp.select(); }, 250);
  const go = () => { const v = parseFloat(inp.value); if (!isFinite(v) || v < 0) { inp.style.borderColor = 'var(--red)'; return; } closeSheet(); cb(v); };
  $('.btn', sh).onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
}
function askText(title, value, cb, ph = '') {
  const sh = sheet(`<h3>${esc(title)}</h3><input class="field" maxlength="24" value="${esc(value)}" placeholder="${esc(ph)}"><button class="btn">Save</button>`);
  const inp = $('input', sh); setTimeout(() => inp.focus(), 250);
  const go = () => { const v = inp.value.trim(); if (!v) return; closeSheet(); cb(v); };
  $('.btn', sh).onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
}
function pick(title, opts, cur, cb) {
  const sh = sheet(`<h3>${esc(title)}</h3><div class="opts">${opts.map(([v, l]) => `<button class="opt${v === cur ? ' on' : ''}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`);
  $$('.opt', sh).forEach((b) => b.onclick = () => { closeSheet(); cb(b.dataset.v); });
}
function confirmSheet(title, text, yes, cb, danger) {
  const sh = sheet(`<h3>${esc(title)}</h3><p>${esc(text)}</p><button class="btn${danger ? '' : ' green'}" style="${danger ? 'background:var(--red)' : ''}">${esc(yes)}</button><button class="btn light">Cancel</button>`);
  $('.btn', sh).onclick = () => { closeSheet(); cb(); }; $('.btn.light', sh).onclick = closeSheet;
}

// ---------- pages ----------
let page = 'home', viewDay = today(), statWeek = 0;
function go(p) { page = p; closeSheet(); render(); $('.page')?.scrollTo(0, 0); }
function render() {
  checkFreeze(); checkAwards();
  const html = page === 'home' ? homeHTML() : page === 'day' ? dayHTML() : page === 'chal' ? chalHTML() : page === 'stats' ? statsHTML() : settingsHTML();
  const keep = $('.page')?.scrollTop || 0, same = app.dataset.page === page;
  $$('.page, .nav').forEach((e) => e.remove());
  const pg = document.createElement('div'); pg.className = 'page' + (page === 'home' || page === 'chal' ? ' yellow' : ''); pg.innerHTML = html; app.prepend(pg);
  if (same) pg.scrollTop = keep; app.dataset.page = page;
  if (page !== 'settings') app.insertAdjacentHTML('beforeend', `<div class="nav"><div class="pill"><button data-go="home" class="${page === 'home' || page === 'day' ? 'on' : ''}" aria-label="home">${IC.home}</button><button data-go="chal" class="${page === 'chal' ? 'on' : ''}" aria-label="challenges">${IC.chal}</button><button data-go="stats" class="${page === 'stats' ? 'on' : ''}" aria-label="statistics">${IC.stats}</button></div><button class="fab" aria-label="add food">${IC.plus}</button></div>`);
  wire();
}
function cardsFor(k) { return S.settings.order.filter((c) => !S.settings.hidden.includes(c)).map((c) => CARD[c](k)).join(''); }

function homeHTML() {
  const g = S.giftAt - Date.now(), gl = g <= 0 ? 'open!' : g > 864e5 ? `${Math.floor(g / 864e5)}d ${Math.floor(g % 864e5 / 36e5)}h` : `${Math.floor(g / 36e5)}h ${Math.floor(g % 36e5 / 6e4)}m`;
  const stars = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 23) % 30}%;animation-delay:${i * .3}s"></i>`).join('');
  return `<div class="hero"><div class="stars">${stars}</div><h1>${esc(S.pugName)}</h1><div class="hearts">${[0, 1, 2, 3].map((i) => IC.heart(i < hearts())).join('')}</div>
    <button class="gear" data-go="settings" aria-label="settings">${IC.gear}</button>
    <div class="side"><button class="tile gift${g <= 0 ? ' ready' : ''}" data-act="gift"><div class="ic">🎁</div>${gl}</button><button class="tile freeze" data-act="freeze"><div class="ic">❄️</div>${S.freezes} / 9</button></div>
    <div class="pugwrap" data-act="pug">${pugSVG(pugMood(), S.hat)}</div>
    <div class="bar-row"><button class="chip-y" data-act="today">${IC.cal} Today</button><span class="flame">🔥 ${streak()}</span><button class="chip-y" data-act="shop" aria-label="dress up">👕</button></div></div>
    <div class="cards">${cardsFor(today())}<button class="btn-ghost" data-act="order">⇅ Change order</button></div>`;
}
function dayHTML() {
  const ws = weekStart(viewDay), t = today();
  const label = viewDay === t ? 'Today' : viewDay === addDays(t, -1) ? 'Yesterday' : new Date(viewDay + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  return `<div class="top"><h2>${label}</h2><div class="nav-arrows"><button data-act="wk-" aria-label="last week">‹</button><button data-act="wk+" ${addDays(ws, 7) > t ? 'disabled' : ''} aria-label="next week">›</button></div></div>
    <div class="week">${[0, 1, 2, 3, 4, 5, 6].map((i) => { const k = addDays(ws, i); return `<button data-day="${k}" class="${k === viewDay ? 'on' : ''}${peekDay(k).meals.length ? ' has' : ''}" ${k > t ? 'disabled' : ''}>${DOW[i]}<b>${+k.slice(8)}</b><i></i></button>`; }).join('')}</div>
    <div class="cards">${cardsFor(viewDay)}</div>`;
}

// ---------- cards ----------
const dots = (act) => `<button class="dots" data-act="${act}" aria-label="more">•••</button>`;
const CARD = {
  eaten(k) {
    const t = totals(k), g = G(), left = S.ui.eatenLeft, d = peekDay(k), pct = t.kcal / t.goal;
    const bar = (v, gv, col) => `<div class="track"><i style="width:${clamp(v / gv, 0, 1) * 100}%;background:${col}"></i></div>`;
    return `<div class="card" data-k="${k}"><button class="lbl" data-act="eaten-mode">${left ? 'Calories left' : 'Calories eaten'} <span class="sw">⇅</span></button>
      <div class="big">${num(left ? Math.max(0, t.goal - t.kcal) : t.kcal)}</div>
      <div class="ring">${ring(pct, pct > 1.1 ? '#FF9F0A' : '#34C759')}<button data-act="add" aria-label="add food">+</button></div>
      <div class="macros"><div class="m">Carbs<b>${r0(t.c)} / ${g.carbs} g</b>${bar(t.c, g.carbs, '#FFB020')}</div><div class="m">Fats<b>${r0(t.f)} / ${g.fat} g</b>${bar(t.f, g.fat, '#3B82F6')}</div><div class="m">Proteins<b>${r0(t.p)} / ${g.protein} g</b>${bar(t.p, g.protein, '#FF5A5F')}</div></div>
      <div class="thumbs">${d.meals.length ? d.meals.slice(-7).map((m) => `<button class="th" data-meal="${m.id}" aria-label="${esc(m.name)}">${m.photo ? `<img src="${m.photo}" alt="">` : esc(m.em || '🍽️')}</button>`).join('') : '<span style="color:var(--mute);font-size:13px;align-self:center">Tap + to log your first meal</span>'}</div>
      <div class="foot">${pct >= .9 ? '<span class="ok">✓ Goal reached</span>' : `<span>${num(t.goal - t.kcal)} kcal to go</span>`}${dots('eaten-more')}</div></div>`;
  },
  burn(k) {
    const t = totals(k), g = G(), d = peekDay(k), left = S.ui.burnLeft, reached = t.burned >= g.burn;
    return `<div class="card" data-k="${k}"><button class="lbl" data-act="burn-mode">${left ? 'Calories left to burn' : 'Calories burned'} <span class="sw">⇅</span></button>
      <div class="big">${num(left ? Math.max(0, g.burn - t.burned) : t.burned)}</div><button class="plus" data-act="workout" aria-label="add workout">+</button>
      <div class="burn-row"><button class="stat2" data-act="steps" style="text-align:left">Steps<b>${num(d.steps)}</b></button><div class="circ" style="background:#E8F8EC">👟</div></div>
      <div class="burn-row"><button class="stat2" data-act="workouts" style="text-align:left">Workouts<b>${Math.floor(t.workMin / 60)}h ${String(t.workMin % 60).padStart(2, '0')}m</b></button><div class="circ" style="background:#FFEDEF">${d.workouts.at(-1)?.em || '🏋️'}</div></div>
      <div class="foot">${reached ? `<span class="ok">✓ Goal reached: ${num(t.burned)} kcal</span>` : `<span>${num(t.burned)} of ${num(g.burn)} kcal</span>`}${dots('burn-more')}</div></div>`;
  },
  plan(k) {
    return `<div class="card"><div class="lbl">Meal plan</div><div class="meal-list">${planFor(k).map((r) => `<button class="mi" data-recipe="${esc(r.n)}"><div class="th"><img src="${r.pic}" alt=""></div><div><b>${esc(r.n)}</b><small>${r.kcal} kcal • ${r.min} min</small></div></button>`).join('')}</div>
      <button class="linkrow" data-act="plan">View your personalized meal plan ›</button></div>`;
  },
  water(k) {
    const d = peekDay(k), g = G().water, n = Math.min(12, Math.ceil(g / 250)), full = Math.floor(d.water / 250);
    return `<div class="card" data-k="${k}"><div class="lbl">Water</div><div class="big">${mlFmt(d.water)} <small>${mlUnit()}</small></div>
      <div class="ring">${ring(d.water / g, '#FF8A3D')}<button data-act="water+" aria-label="add a glass">+</button></div>
      <div class="glasses">${Array.from({ length: Math.max(n, full + 1) }, (_, i) => `<button class="glass" data-glass="${i}" aria-label="glass ${i + 1}">${IC.glass(i < full)}${i === full ? '<span>+</span>' : ''}</button>`).join('')}</div>
      <div class="foot"><span>Goal: ${mlFmt(g)} ${mlUnit()}</span>${dots('water-more')}</div></div>`;
  },
  score(k) {
    const s = dayScore(k);
    return `<div class="card"><div class="lbl">Nutrition score</div><div class="level">${scoreWord(s)}</div>
      <div class="score-ring">${ring((s || 0) / 100, scoreColor(s), 62, 6)}<b>${s ?? '–'}</b></div>
      <div class="hexes">${AWARDS.slice(0, 4).map((a) => `<div class="hex${S.awards.includes(a.id) ? ' on' : ''}">${S.awards.includes(a.id) ? a.ic : IC.lock}</div>`).join('')}</div>
      <button class="linkrow" data-act="awards">🏅 View awards (${S.awards.length}/${AWARDS.length})</button></div>`;
  },
  fiber(k) {
    const t = totals(k), g = G().fiber, p = t.fib / g, lv = !peekDay(k).meals.length ? 'Daily level' : p >= 1 ? 'Great' : p >= .6 ? 'Good' : p >= .3 ? 'Low' : 'Very low';
    return `<div class="card"><div class="lbl">Fiber</div><div class="level${peekDay(k).meals.length ? '' : ' dim'}">${lv}</div><div class="stat2" style="margin-top:2px">${r0(t.fib)} / ${g} g</div>
      <div class="mini-ring">${ring(p, '#34C759', 48, 5)}</div><button class="linkrow" data-act="fiber" data-k="${k}">View your fiber intake ›</button></div>`;
  },
  weight() {
    const w = S.user.weight, gw = S.user.goalWeight, diff = w - gw;
    return `<div class="card"><div class="lbl">Weight</div><div class="big">${wFmt(w)} <small>${wUnit()}</small></div><button class="plus" data-act="weigh" aria-label="log weight">+</button>
      <div class="foot"><span>${Math.abs(diff) < .5 ? '🎯 At your goal' : `${wFmt(Math.abs(diff))} ${wUnit()} ${diff > 0 ? 'above' : 'below'} goal: ${wFmt(gw)} ${wUnit()}`}</span>${dots('weight-more')}</div></div>`;
  },
  fast() {
    const f = S.fast, on = !!f.start, el = on ? (Date.now() - f.start) / 36e5 : 0;
    const hh = Math.floor(el), mm = Math.floor((el - hh) * 60);
    return `<div class="card"><div class="lbl">Fasting · ${f.goal}:${24 - f.goal}</div>
      <div class="fast-time" data-fast>${on ? `${hh}h ${String(mm).padStart(2, '0')}m` : 'Not fasting'}</div>
      <div class="mini-ring">${ring(el / f.goal, '#8B5CF6', 48, 5)}</div>
      <div class="stat2">${on ? (el >= f.goal ? 'Goal reached! End whenever you like 🎉' : `${r1(f.goal - el)} h to go`) : `${f.done.length} fasts finished`}</div>
      <button class="btn ${on ? 'light' : ''}" data-act="fast">${on ? 'End fast' : 'Start fasting'}</button></div>`;
  },
};
function planFor(k) {
  const diet = S.user.diet, ok = RECIPES.filter((r) => r.diets.includes(diet)), seed = [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) + (S.planShuffle || 0);
  const pickOne = (slot, i) => { const l = ok.filter((r) => r.slot === slot); return l.length ? l[(seed + i * 7) % l.length] : null; };
  return [pickOne('breakfast', 0), pickOne('lunch', 1), pickOne('dinner', 2), pickOne('snack', 3), pickOne('snack', 5)].filter((r, i, a) => r && a.indexOf(r) === i);
}

// ---------- challenges ----------
function dayStats(k) { const d = peekDay(k), t = totals(k); return { meals: d.meals.length, kcalPct: t.kcal / t.goal, good: d.meals.filter((m) => mealScore(m) >= 70).length, waterPct: d.water / G().water }; }
function weekStats(ws) {
  const w = { waterDays: 0, weighIns: 0, fasts: 0, fiberDays: 0, workouts: 0, logDays: 0 }, we = addDays(ws, 7);
  for (let i = 0; i < 7; i++) { const k = addDays(ws, i), d = peekDay(k); if (d.water >= G().water) w.waterDays++; if (totals(k).fib >= G().fiber) w.fiberDays++; w.workouts += d.workouts.length; if (d.meals.length) w.logDays++; }
  w.weighIns = S.weights.filter(([k]) => k >= ws && k < we).length;
  w.fasts = S.fast.done.filter((f) => dkey(f.end) >= ws && dkey(f.end) < we && (f.end - f.start) / 36e5 >= f.goal).length;
  return w;
}
function chalHTML() {
  const k = today(), ds = dayStats(k), ws = weekStart(k), wst = weekStats(ws);
  const cl = (key) => (S.claimed[key] ||= []);
  const row = (c, done, goal, key) => { const fin = done >= goal, got = cl(key).includes(c.id);
    return `<div class="ch${got ? ' claimed' : fin ? ' done' : ''}"><div class="hx">${got ? '✓' : c.ic}</div><div style="flex:1;min-width:0"><b>${esc(c.n)}</b><small>${esc(c.d)}</small>
      <div class="prog"><div class="track"><i style="width:${done / goal * 100}%;background:${fin ? '#34C759' : '#FFCF33'}"></i><span>${done} / ${goal}</span></div></div></div>
      ${fin && !got ? `<button class="claim" data-claim="${c.id}" data-key="${key}" data-coins="${c.coins}">+${c.coins}</button>` : `<span class="reward">${c.coins} <span class="coin">P</span></span>`}</div>`; };
  const dDone = DAILY.filter((c) => c.t(ds)[0] >= c.t(ds)[1]).length, wDone = WEEKLY.filter((c) => c.t(wst)[0] >= c.t(wst)[1]).length;
  const now = new Date(), mid = new Date(now); mid.setHours(24, 0, 0, 0); const hl = Math.ceil((mid - now) / 36e5), dl = 7 - ((now.getDay() + 6) % 7);
  return `<div class="top y"><h2>Challenges</h2><button class="coins" data-act="shop"><span class="coin">P</span>${num(S.coins)}</button></div>
    <div class="cards"><div class="card"><div class="sec"><span>Daily <span class="badge">${dDone}/${DAILY.length}</span></span><span>${hl}h left</span></div>${DAILY.map((c) => row(c, ...c.t(ds), 'd' + k)).join('')}</div>
    <div class="card"><div class="sec"><span>Weekly <span class="badge">${wDone}/${WEEKLY.length}</span></span><span>${dl}d left</span></div>${WEEKLY.map((c) => row(c, ...c.t(wst), 'w' + ws)).join('')}</div>
    <div class="card"><div class="sec"><span>Spend your coins</span></div><p style="margin:4px 0 0;color:var(--mute)">Dress up ${esc(S.pugName)} or buy streak freezes in the shop.</p><button class="btn" data-act="shop">Open the shop</button></div></div>`;
}

// ---------- statistics ----------
function barChart(vals, goal, color, fmt = num) {
  const W = 320, H = 150, max = Math.max(goal || 0, ...vals, 1) * 1.15, bw = 28, gap = (W - 7 * bw) / 8;
  const gy = goal ? H - 22 - (goal / max) * (H - 34) : null;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}">${gy != null ? `<line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="#C7C7CC" stroke-dasharray="4 4"/><text x="${W}" y="${gy - 4}" text-anchor="end" font-size="10" fill="#8E8E93">goal ${fmt(goal)}</text>` : ''}
    ${vals.map((v, i) => { const h = (v / max) * (H - 34), x = gap + i * (bw + gap); return `<rect x="${x}" y="${H - 22 - h}" width="${bw}" height="${Math.max(h, v ? 3 : 0)}" rx="7" fill="${color}"/><text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#8E8E93">${DOW[i]}</text>${v ? `<text x="${x + bw / 2}" y="${H - 26 - h}" text-anchor="middle" font-size="9" fill="#555">${fmt(v)}</text>` : ''}`; }).join('')}</svg>`;
}
function statsHTML() {
  const ws = addDays(weekStart(today()), statWeek * 7), ks = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(ws, i)), T = ks.map(totals), g = G();
  const label = statWeek === 0 ? 'This week' : statWeek === -1 ? 'Last week' : `${new Date(ws + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${new Date(ks[6] + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  const logged = T.filter((t) => t.kcal > 0), avg = (f) => logged.length ? logged.reduce((a, t) => a + f(t), 0) / logged.length : 0;
  const mc = avg((t) => t.c * 4), mf = avg((t) => t.f * 9), mp = avg((t) => t.p * 4), mt = mc + mf + mp || 1;
  const scores = ks.map(dayScore), foods = {}; ks.forEach((k) => peekDay(k).meals.forEach((m) => (m.items || [{ name: m.name, em: m.em }]).forEach((it) => { const n = (it.name || '').split(',')[0]; foods[n] = foods[n] || { n, em: it.em, c: 0 }; foods[n].c++; })));
  const topFoods = Object.values(foods).sort((a, b) => b.c - a.c);
  const wts = S.weights.filter(([k]) => k >= addDays(ws, -28) && k <= ks[6]);
  const wChart = () => { if (wts.length < 2) return '<p style="color:var(--mute);margin:10px 0 0">Log your weight on 2 or more days to see the line.</p>';
    const vs = wts.map((x) => x[1]), mn = Math.min(...vs, S.user.goalWeight) - 1, mx = Math.max(...vs, S.user.goalWeight) + 1, W = 320, H = 150;
    const pts = wts.map(([, v], i) => `${10 + i * (W - 20) / (wts.length - 1)},${H - 15 - (v - mn) / (mx - mn) * (H - 30)}`).join(' '), gy = H - 15 - (S.user.goalWeight - mn) / (mx - mn) * (H - 30);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}"><line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="#34C759" stroke-dasharray="4 4"/><polyline points="${pts}" fill="none" stroke="#FF5A5F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.split(' ').map((p) => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="4" fill="#FF5A5F"/>`).join('')}</svg><div class="legend"><span><i style="background:#FF5A5F"></i>weight</span><span><i style="background:#34C759"></i>goal ${wFmt(S.user.goalWeight)} ${wUnit()}</span></div>`; };
  return `<div class="top"><div><h2>Statistics</h2><div class="sub">${label}</div></div><div class="nav-arrows"><button data-act="sw-" aria-label="previous week">‹</button><button data-act="sw+" ${statWeek >= 0 ? 'disabled' : ''} aria-label="next week">›</button></div></div>
  <div class="cards">
    <div class="card"><div class="lbl">Nutrition score</div>${barChart(scores.map((s) => s || 0), 70, '#34C759')}<div class="kv"><div>average<b>${logged.length ? r0(scores.filter((s) => s != null).reduce((a, b) => a + b, 0) / Math.max(1, scores.filter((s) => s != null).length)) : '–'}</b></div><div>best day<b>${Math.max(0, ...scores.map((s) => s || 0)) || '–'}</b></div><div>days logged<b>${logged.length}/7</b></div></div></div>
    <div class="card"><div class="lbl">Macro balance</div>
      ${[['Carbs', mc, DIETS[S.user.diet][1], '#FFB020'], ['Fats', mf, DIETS[S.user.diet][2], '#3B82F6'], ['Proteins', mp, DIETS[S.user.diet][3], '#FF5A5F']].map(([n, v, tg, col]) => `<div style="margin-top:12px"><div class="sec" style="color:var(--ink)"><b style="font-weight:600">${n}</b><span>${r0(v / mt * 100)}% · goal ${r0(tg * 100)}%</span></div><div class="track" style="height:10px;border-radius:5px;position:relative"><i style="width:${v / mt * 100}%;background:${col}"></i><b style="position:absolute;top:-2px;bottom:-2px;left:${tg * 100}%;width:2px;background:#1C1C1E"></b></div></div>`).join('')}
      <p style="color:var(--mute);font-size:12px;margin:10px 0 0">Average of the days you logged. The black mark is your goal.</p></div>
    <div class="card"><div class="lbl">Calories</div>${barChart(T.map((t) => t.kcal), g.kcal, '#FFB020')}<div class="kv"><div>daily average<b>${num(avg((t) => t.kcal))}</b></div><div>goal<b>${num(g.kcal)}</b></div><div>burned<b>${num(T.reduce((a, t) => a + t.burned, 0))}</b></div></div></div>
    <div class="card"><div class="lbl">Proteins</div>${barChart(T.map((t) => r0(t.p)), g.protein, '#FF5A5F')}</div>
    <div class="card"><div class="lbl">Water</div>${barChart(ks.map((k) => peekDay(k).water), g.water, '#3B82F6')}</div>
    <div class="card"><div class="lbl">Fiber</div>${barChart(T.map((t) => r0(t.fib)), g.fiber, '#34C759')}</div>
    <div class="card"><div class="lbl">Food diversity</div><div class="big">${topFoods.length} <small>different foods</small></div><p style="color:var(--mute);margin:4px 0 8px">Aim for 30 a week. Different foods feed different good gut bacteria.</p>
      <div class="meal-list">${topFoods.slice(0, 5).map((f) => `<div class="mi"><div class="th">${esc(f.em || '🍽️')}</div><div><b>${esc(f.n)}</b><small>${f.c}× this week</small></div></div>`).join('') || '<p style="color:var(--mute)">Nothing logged this week yet.</p>'}</div></div>
    <div class="card"><div class="lbl">Weight</div>${wChart()}</div>
  </div>`;
}

// ---------- settings ----------
function settingsHTML() {
  const g = G(), u = S.user, row = (ic, l, v, act, cls = '') => `<button class="row ${cls}" data-act="${act}"><span class="ri">${ic}</span>${esc(l)}<span class="rv">${esc(v)}</span></button>`;
  const tog = (ic, l, on, act) => `<button class="row" data-act="${act}"><span class="ri">${ic}</span>${esc(l)}<span class="toggle${on ? ' on' : ''}"></span></button>`;
  const sec = (title, inner) => `<div class="set"><h4>${title}</h4>${inner}</div>`;
  return `<div class="top"><button class="back" data-go="home" aria-label="back">‹</button><h2 style="font-size:18px;flex:1;text-align:center;margin-right:26px">Settings</h2></div>
  <div class="promo"><div style="width:84px;flex:none">${pugSVG('happy', S.hat)}</div><div><b>Dress up ${esc(S.pugName)}</b><p style="margin:4px 0 8px;color:#5c4a00;font-size:13px">Spend coins from challenges on hats and more</p><button class="btn" style="margin:0;padding:9px 16px;width:auto;display:inline-block" data-act="shop">Open shop</button></div></div>
  ${sec('Goals', `${row('🔥', 'Calories', `${num(g.kcal)} kcal`, 'g-kcal')}${row('🥑', 'Macros', `${g.carbs}/${g.fat}/${g.protein} g`, 'g-macros')}${row('🌙', 'Fasting', `${S.fast.goal}:${24 - S.fast.goal}`, 'g-fast')}
    ${row('💧', 'Water', `${mlFmt(g.water)} ${mlUnit()}`, 'g-water')}${row('⚖️', 'Weight', `${wFmt(u.goalWeight)} ${wUnit()}`, 'g-weight')}${row('👟', 'Steps', num(g.steps), 'g-steps')}${row('💜', 'Burned calories', `${num(g.burn)} kcal`, 'g-burn')}
    ${tog('➕', 'Add burned calories to my daily calories', S.settings.addBurn, 't-addburn')}${row('🌾', 'Fiber', `${g.fiber} g`, 'g-fiber')}${row('🍬', 'Added sugar under', `${g.sugar ?? 50} g`, 'g-sugar')}${row('🧈', 'Saturated fat under', `${g.satFat ?? 20} g`, 'g-satfat')}${row('🧂', 'Sodium under', `${num(g.sodium ?? 2300)} mg`, 'g-sodium')}
    ${row('🔄', 'Recalculate plan', '', 'recalc', 'nochev')}`)}
  <button class="banner" data-act="homescreen"><div><b>Track your progress on the Home Screen</b><span class="pill">Add to Home Screen →</span></div><div class="mini">${pugSVG('happy')}</div></button>
  ${sec('Activity', `${row('⚡', 'Activity level', ACTIVITY[u.activity][0], 'u-act')}`)}
  ${sec('Eating preferences', `${row('🥗', 'Diet', DIETS[u.diet][0], 'u-diet')}`)}
  ${sec('Application', `${tog('🎵', 'Sound effects', S.settings.sound, 't-sound')}${row('🧩', 'Home layout', '', 'order')}${row('📐', 'Measurement system', imp() ? 'Imperial' : 'Metric', 'units')}${row('🐶', "Pug's name", S.pugName, 'pugname')}`)}
  <button class="redo" data-act="redo"><img src="img/pug-clipboard.webp" alt=""><div><b>Start over with ${esc(S.pugName)}</b><span>Answer the setup questions again and get a fresh plan. Your meals and coins stay.</span><span class="pill dark">Redo setup →</span></div></button>
  ${sec('Support', `${row('❤️', 'Feedback & Help', '', 'help')}${row('📖', 'How my plan is worked out', '', 'howplan')}`)}
  ${sec('Account', `${row('🧑', 'Your name', u.name || 'add', 'u-name')}${row('🎂', 'Age', u.age, 'u-age')}${row('⚧', 'Sex', u.sex === 'male' ? 'Male' : 'Female', 'u-sex')}${row('📏', 'Height', imp() ? `${Math.floor(u.height / 30.48)}'${r0(u.height % 30.48 / 2.54)}"` : `${u.height} cm`, 'u-height')}`)}
  ${sec('Other', `${row('🔒', 'Privacy Notice', '', 'privacy')}${row('ℹ️', 'Nutrition advice sources', '', 'sources')}${row('📤', 'Export my data', '', 'export')}${row('📥', 'Import data', '', 'import')}${row('📱', 'App version', '1.0.0', 'noop', 'nochev')}${row('🗑️', 'Delete my data', '', 'wipe', 'danger nochev')}`)}
  <input type="file" accept="application/json" id="importfile" class="hide">`;
}

// ---------- wiring ----------
function wire() {
  $$('[data-go]').forEach((b) => b.onclick = () => { sfx(); if (b.dataset.go === 'home') viewDay = today(); go(b.dataset.go); });
  $('.fab') && ($('.fab').onclick = () => { sfx(); openAdd(page === 'day' ? viewDay : today()); });
  $$('[data-act]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); act(b.dataset.act, b); });
  $$('[data-meal]').forEach((b) => b.onclick = () => mealSheet(b.closest('[data-k]')?.dataset.k || today(), b.dataset.meal));
  $$('[data-recipe]').forEach((b) => b.onclick = () => recipeSheet(RECIPES.find((r) => r.n === b.dataset.recipe), page === 'day' ? viewDay : today()));
  $$('[data-glass]').forEach((b) => b.onclick = () => { const k = b.closest('[data-k]').dataset.k, d = day(k), i = +b.dataset.glass, full = Math.floor(d.water / 250);
    d.water = i < full ? i * 250 : (i + 1) * 250; sfx('water'); waterCheer(k); save(); render(); });
  $$('[data-day]').forEach((b) => b.onclick = () => { viewDay = b.dataset.day; render(); });
  $$('[data-claim]').forEach((b) => b.onclick = () => { const c = +b.dataset.coins; (S.claimed[b.dataset.key] ||= []).push(b.dataset.claim); S.coins += c; sfx('coin'); confetti(); toast(`+${c} coins`); save(); render(); });
  const f = $('#importfile'); if (f) f.onchange = () => { const file = f.files[0]; if (!file) return; file.text().then((t) => { const d = JSON.parse(t); if (!d.days) throw 0; S = Object.assign(DEF(), d); save(); toast('Data imported'); go('home'); }).catch(() => toast('That file is not a Plate Pug export')); };
}
function waterCheer(k) { if (k === today() && day(k).water >= G().water && !day(k).waterCheered) { day(k).waterCheered = 1; confetti(); toast('Water goal reached! 💧'); } else if (k === today()) toast('More water? That’s the spirit!'); }
function act(a, el) {
  const k = el.closest('[data-k]')?.dataset.k || el.dataset.k || (page === 'day' ? viewDay : today()), g = G(), u = S.user;
  const setG = (key, label, unit) => askNumber(label, g[key], unit, (v) => { g[key] = r0(v); save(); render(); toast('Goal saved'); });
  switch (a) {
    case 'add': sfx(); openAdd(k); break;
    case 'eaten-mode': S.ui.eatenLeft = !S.ui.eatenLeft; save(); render(); break;
    case 'burn-mode': S.ui.burnLeft = !S.ui.burnLeft; save(); render(); break;
    case 'eaten-more': mealsListSheet(k); break;
    case 'burn-more': case 'workouts': workoutsSheet(k); break;
    case 'workout': workoutSheet(k); break;
    case 'steps': askNumber('Steps today', peekDay(k).steps, `goal ${num(g.steps)} steps`, (v) => { day(k).steps = r0(v); save(); render(); if (v >= g.steps) { confetti(); toast('Step goal smashed! 👟'); } }); break;
    case 'water+': { const d = day(k); d.water += 250; sfx('water'); waterCheer(k); save(); render(); break; }
    case 'water-more': sheet(`<h3>Water</h3><p>Each glass is 250 ml. Tap a glass to fill up to it, tap a full one to undo.</p><button class="btn" data-w="-250">Remove a glass</button><button class="btn light" data-w="goal">Change goal</button>`, (sh) => {
      $('[data-w="-250"]', sh).onclick = () => { const d = day(k); d.water = Math.max(0, d.water - 250); save(); closeSheet(); render(); };
      $('[data-w="goal"]', sh).onclick = () => setG('water', 'Water goal', 'ml a day'); }); break;
    case 'plan': planSheet(k); break;
    case 'awards': awardsSheet(); break;
    case 'fiber': fiberSheet(k); break;
    case 'weigh': askNumber('Your weight today', wFmt(u.weight), wUnit(), (v) => logWeight(wIn(v)), .1); break;
    case 'weight-more': weightSheet(); break;
    case 'fast': if (S.fast.start) { const el2 = (Date.now() - S.fast.start) / 36e5; S.fast.done.push({ start: S.fast.start, end: Date.now(), goal: S.fast.goal }); S.fast.start = null; if (el2 >= S.fast.goal) { confetti(); toast(`Fast complete: ${r1(el2)} h 🌙`); } else toast(`Fast ended at ${r1(el2)} h`); }
      else { S.fast.start = Date.now(); toast('Fast started. You got this!'); } sfx(); save(); render(); break;
    case 'gift': openGift(); break;
    case 'freeze': sheet(`<h3>Streak freezes ❄️</h3><p>You have <b>${S.freezes}</b> of 9. If you miss a day, a freeze keeps your streak alive automatically.</p><p>Get more in the shop for 200 coins, or from gifts.</p><button class="btn" data-x>Open shop</button>`, (sh) => { $('[data-x]', sh).onclick = () => shopSheet(); }); break;
    case 'pug': { const p = $('.pugwrap .pug'); p.classList.remove('jump'); void p.getBoundingClientRect(); p.classList.add('jump'); sfx('tap');
      const t = totals(today()), lines = [`${S.pugName} wants a snack!`, `Streak: ${streak()} days 🔥`, t.kcal ? `${num(t.kcal)} kcal so far today` : 'Log a meal and I get happy!', 'Drink some water 💧', 'Woof! 🐾']; toast(lines[Math.random() * lines.length | 0]); break; }
    case 'today': viewDay = today(); go('day'); break;
    case 'wk-': viewDay = addDays(viewDay, -7); render(); break;
    case 'wk+': viewDay = addDays(viewDay, 7) > today() ? today() : addDays(viewDay, 7); render(); break;
    case 'sw-': statWeek--; render(); break;
    case 'sw+': statWeek = Math.min(0, statWeek + 1); render(); break;
    case 'shop': shopSheet(); break;
    case 'order': orderSheet(); break;
    case 'g-kcal': setG('kcal', 'Daily calories', 'kcal'); break;
    case 'g-macros': macroSheet(); break;
    case 'g-fast': pick('Fasting plan', [['12', '12:12'], ['14', '14:10'], ['16', '16:8 (most popular)'], ['18', '18:6'], ['20', '20:4']], String(S.fast.goal), (v) => { S.fast.goal = +v; save(); render(); }); break;
    case 'g-water': setG('water', 'Water goal', 'ml a day'); break;
    case 'g-weight': askNumber('Goal weight', wFmt(u.goalWeight), wUnit(), (v) => { u.goalWeight = wIn(v); save(); render(); }, .1); break;
    case 'g-steps': setG('steps', 'Daily steps', 'steps'); break;
    case 'g-burn': setG('burn', 'Calories to burn a day', 'kcal'); break;
    case 'g-fiber': setG('fiber', 'Daily fiber', 'g'); break;
    case 'g-sugar': setG('sugar', 'Added sugar limit', 'g a day'); break;
    case 'g-satfat': setG('satFat', 'Saturated fat limit', 'g a day'); break;
    case 'g-sodium': setG('sodium', 'Sodium limit', 'mg a day'); break;
    case 'howplan': sheet(`<h3>Your plan</h3>${planHTML(calcGoals(), u)}${sourcesHTML()}<button class="btn" data-use>Use these numbers</button>`, (sh) => { $('[data-use]', sh).onclick = () => { const keep = { steps: g.steps, burn: g.burn }; S.goals = { ...calcGoals(), ...keep }; save(); closeSheet(); render(); toast('Plan updated'); }; }); break;
    case 't-addburn': S.settings.addBurn = !S.settings.addBurn; save(); render(); break;
    case 't-sound': S.settings.sound = !S.settings.sound; save(); render(); sfx(); break;
    case 'recalc': confirmSheet('Recalculate your plan?', 'Your calorie, macro, water and fiber goals are worked out again from your details.', 'Recalculate', () => { const st = g.steps, b = g.burn; S.goals = { ...calcGoals(), steps: st, burn: b }; save(); render(); toast('Plan updated'); }); break;
    case 'u-name': askText('Your name', u.name, (v) => { u.name = v; save(); render(); }); break;
    case 'u-age': askNumber('Age', u.age, 'years', (v) => { u.age = clamp(r0(v), 8, 100); save(); render(); }); break;
    case 'u-sex': pick('Sex', [['female', 'Female'], ['male', 'Male']], u.sex, (v) => { u.sex = v; save(); render(); }); break;
    case 'u-height': askNumber('Height', imp() ? r1(u.height / 2.54) : u.height, imp() ? 'inches' : 'cm', (v) => { u.height = r0(imp() ? v * 2.54 : v); save(); render(); }); break;
    case 'u-act': pick('Activity level', Object.entries(ACTIVITY).map(([k2, v]) => [k2, `${v[0]} · ${v[1]}`]), u.activity, (v) => { u.activity = v; save(); render(); toast('Tap "Recalculate plan" to update your goals'); }); break;
    case 'u-diet': pick('Diet', Object.entries(DIETS).filter(([k2]) => !isKid() || (k2 !== 'keto' && k2 !== 'lowcarb')).map(([k2, v]) => [k2, v[0]]), u.diet, (v) => { u.diet = v; const n = calcGoals(); Object.assign(g, { carbs: n.carbs, fat: n.fat, protein: n.protein }); save(); render(); toast('Macros + meal plan updated'); }); break;
    case 'units': pick('Measurement system', [['metric', 'Metric · kg, cm, ml'], ['imperial', 'Imperial · lb, in, oz']], S.settings.units, (v) => { S.settings.units = v; save(); render(); }); break;
    case 'pugname': askText("Your pug's name", S.pugName, (v) => { S.pugName = v; save(); render(); }); break;
    case 'export': { const b = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), a2 = document.createElement('a'); a2.href = URL.createObjectURL(b); a2.download = `plate-pug-${today()}.json`; a2.click(); toast('Exported'); break; }
    case 'import': $('#importfile').click(); break;
    case 'privacy': sheet('<h3>Privacy</h3><p>Everything you log stays on this phone. Photos are read by a small AI that runs on the phone itself, so nothing is uploaded. Barcode lookups ask Open Food Facts for that one product number.</p>'); break;
    case 'sources': sheet(`<h3>Food data</h3><p>Foods and nutrients: USDA FoodData Central (public domain). Packaged foods: Open Food Facts (open database).</p>${sourcesHTML()}`); break;
    case 'redo': sheet(`<img src="img/pug-clipboard.webp" alt="" style="display:block;height:170px;margin:0 auto 6px"><h3 style="text-align:center">Redo your setup?</h3><p style="text-align:center">${esc(S.pugName)} asks the questions again and makes you a fresh plan. Meals, coins, streak and outfits all stay.</p><button class="btn" data-go3>Let's do it</button><button class="btn light" data-no>Not now</button>`, (sh) => {
      $('[data-no]', sh).onclick = closeSheet; $('[data-go3]', sh).onclick = () => { closeSheet(); onboarding(true); }; }); break;
    case 'homescreen': sheet(`<h3>Add Plate Pug to your Home Screen</h3><p><b>iPhone (Safari):</b> tap the Share button, then <b>Add to Home Screen</b>.</p><p><b>Android (Chrome):</b> tap ⋮, then <b>Add to Home screen</b>.</p><p>It opens full screen like an app, with ${esc(S.pugName)} as the icon. Using the TestFlight app? It's already on your Home Screen.</p>`); break;
    case 'help': sheet(`<h3>Feedback & Help</h3><p><b>How do I log food?</b> Tap the black + and take a photo, or tap the keyboard to type what you ate.</p><p><b>The photo guess is wrong.</b> Remove it with ✕ and use “Add another food”, or type it instead.</p><p><b>Why are my calories this number?</b> Settings → How my plan is worked out.</p><p><b>Can't find a food?</b> Search also looks online for packaged foods, and you can type a barcode number.</p>`); break;
    case 'wipe': confirmSheet('Delete all your data?', 'Every meal, weight, coin and setting is removed from this phone. This cannot be undone.', 'Delete everything', () => { localStorage.removeItem(KEY); location.reload(); }, true); break;
  }
}

// ---------- sheets ----------
function mealsListSheet(k) {
  const d = peekDay(k);
  sheet(`<h3>Meals${k === today() ? ' today' : ''}</h3><div class="meal-list">${d.meals.map((m) => { const t = mealTotals(m); return `<button class="mi" data-m="${m.id}"><div class="th">${m.photo ? `<img src="${m.photo}" alt="">` : esc(m.em || '🍽️')}</div><div><b>${esc(m.name)}</b><small>${esc(m.slot)} • ${num(t.kcal)} kcal • score ${mealScore(m)}</small></div></button>`; }).join('') || '<p>No meals yet.</p>'}</div><button class="btn" data-add>Add food</button>`, (sh) => {
    $$('[data-m]', sh).forEach((b) => b.onclick = () => mealSheet(k, b.dataset.m)); $('[data-add]', sh).onclick = () => openAdd(k); });
}
function mealSheet(k, id) {
  const d = day(k), m = d.meals.find((x) => x.id === id); if (!m) return; const t = mealTotals(m), s = mealScore(m);
  sheet(`${m.photo ? `<img src="${m.photo}" alt="" style="width:100%;height:180px;object-fit:cover;border-radius:20px">` : `<div style="font-size:64px;text-align:center">${esc(m.em || '🍽️')}</div>`}
    <h3 style="margin-top:12px">${esc(m.name)}</h3><div style="display:flex;align-items:center;gap:10px"><div style="width:46px;height:46px;position:relative" class="score-ring">${ring(s / 100, scoreColor(s), 46, 5)}<b style="font-size:15px">${s}</b></div><span>${scoreWord(s)} meal</span></div>
    <div class="sumrow"><div><b>${num(t.kcal)}</b>kcal</div><div><b>${r0(t.c)}g</b>carbs</div><div><b>${r0(t.f)}g</b>fat</div><div><b>${r0(t.p)}g</b>protein</div></div>
    ${m.items ? `<div class="items">${m.items.map((it) => `<div class="it"><span class="em">${esc(it.em || '🍽️')}</span><span class="nm">${esc(it.name)}<small>${r0(it.grams)} g • ${num(itemNut(it).kcal)} kcal</small></span></div>`).join('')}</div>` : ''}
    <div class="slots">${['breakfast', 'lunch', 'dinner', 'snack'].map((sl) => `<button data-sl="${sl}" class="${m.slot === sl ? 'on' : ''}">${sl}</button>`).join('')}</div>
    <button class="btn light" data-again>Log it again</button><button class="btn" style="background:var(--red)" data-del>Delete meal</button>`, (sh) => {
    $$('[data-sl]', sh).forEach((b) => b.onclick = () => { m.slot = b.dataset.sl; save(); mealSheet(k, id); render(); });
    $('[data-again]', sh).onclick = () => { addMeal({ ...JSON.parse(JSON.stringify(m)), id: uid(), at: Date.now(), slot: slotNow() }, today()); };
    $('[data-del]', sh).onclick = () => { d.meals = d.meals.filter((x) => x.id !== id); save(); closeSheet(); render(); toast('Meal deleted'); };
  });
}
function workoutSheet(k) {
  const sh = sheet(`<h3>Add a workout</h3><div class="grid2">${WORKOUTS.map(([n, , em], i) => `<button class="opt" data-w="${i}">${em} ${n}</button>`).join('')}</div><input class="field" type="number" inputmode="numeric" placeholder="minutes" value="30"><button class="btn" disabled>Add workout</button>`);
  let sel = null; $$('[data-w]', sh).forEach((b) => b.onclick = () => { $$('[data-w]', sh).forEach((x) => x.classList.remove('on')); b.classList.add('on'); sel = +b.dataset.w; $('.btn', sh).disabled = false; });
  $('.btn', sh).onclick = () => { const min = r0(+$('input', sh).value); if (!sel && sel !== 0 || !min) return; const [n, met, em] = WORKOUTS[sel]; const kcal = r0(met * S.user.weight * min / 60);
    day(k).workouts.push({ id: uid(), name: n, em, min, kcal }); save(); closeSheet(); render(); sfx('add'); toast(`${n}: ${kcal} kcal burned`); };
}
function workoutsSheet(k) {
  const d = peekDay(k);
  sheet(`<h3>Workouts</h3><div class="meal-list">${d.workouts.map((w) => `<div class="mi"><div class="th">${w.em}</div><div><b>${esc(w.name)}</b><small>${w.min} min • ${w.kcal} kcal</small></div><button class="add" data-rm="${w.id}" aria-label="remove">✕</button></div>`).join('') || '<p>No workouts yet.</p>'}</div>
    <p style="color:var(--mute);font-size:13px">Steps: ${num(d.steps)} ≈ ${num(d.steps * .04 * S.user.weight / 70)} kcal</p><button class="btn" data-add>Add a workout</button><button class="btn light" data-steps>Set steps</button>`, (sh) => {
    $$('[data-rm]', sh).forEach((b) => b.onclick = () => { day(k).workouts = d.workouts.filter((w) => w.id !== b.dataset.rm); save(); render(); workoutsSheet(k); });
    $('[data-add]', sh).onclick = () => workoutSheet(k); $('[data-steps]', sh).onclick = () => act('steps', { closest: () => ({ dataset: { k } }), dataset: {} });
  });
}
function planSheet(k) {
  const ok = RECIPES.filter((r) => r.diets.includes(S.user.diet)), today5 = planFor(k), sum = today5.reduce((a, r) => a + r.kcal, 0);
  sheet(`<h3>Your meal plan</h3><p>${DIETS[S.user.diet][0]} • today's plan is ${num(sum)} of your ${num(G().kcal)} kcal</p>
    ${['breakfast', 'lunch', 'dinner', 'snack'].map((sl) => `<div class="sec" style="margin-top:14px;text-transform:capitalize">${sl}</div><div class="meal-list">${ok.filter((r) => r.slot === sl).map((r) => `<button class="mi" data-r="${esc(r.n)}"><div class="th"><img src="${r.pic}" alt=""></div><div><b>${esc(r.n)}</b><small>${r.kcal} kcal • ${r.min} min • ${r.p} g protein</small></div>${today5.includes(r) ? '<span style="margin-left:auto;color:var(--green);font-weight:700">today</span>' : ''}</button>`).join('')}</div>`).join('')}
    <button class="btn light" data-shuffle>🔀 New plan for today</button>`, (sh) => {
    $$('[data-r]', sh).forEach((b) => b.onclick = () => recipeSheet(RECIPES.find((r) => r.n === b.dataset.r), k));
    $('[data-shuffle]', sh).onclick = () => { S.planShuffle = (S.planShuffle || 0) + 1; save(); render(); planSheet(k); };
  });
}
function recipeSheet(r, k) {
  if (!r) return; const s = mealScore(r);
  sheet(`<img src="${r.pic}" alt="" style="display:block;width:180px;height:180px;margin:0 auto"><h3>${esc(r.n)}</h3><p>${r.min} min • ${r.slot} • score ${s}</p>
    <div class="sumrow"><div><b>${r.kcal}</b>kcal</div><div><b>${r.c}g</b>carbs</div><div><b>${r.f}g</b>fat</div><div><b>${r.p}g</b>protein</div></div>
    <div class="sec" style="margin-top:12px">Ingredients</div><ul style="margin:4px 0;padding-left:20px">${r.ing.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
    <div class="sec" style="margin-top:12px">Steps</div><ol style="margin:4px 0;padding-left:20px">${r.steps.map((i) => `<li style="margin-bottom:4px">${esc(i)}</li>`).join('')}</ol>
    <button class="btn green" data-log>I ate this · log it</button>`, (sh) => {
    $('[data-log]', sh).onclick = () => addMeal({ id: uid(), at: Date.now(), name: r.n, em: r.em, photo: r.pic, slot: r.slot, kcal: r.kcal, c: r.c, f: r.f, p: r.p, fib: r.fib, sug: r.sug }, k);
  });
}
function awardsSheet() {
  sheet(`<h3>Awards</h3><div class="hexes" style="grid-template-columns:repeat(4,1fr)">${AWARDS.map((a) => `<div style="text-align:center"><div class="hex${S.awards.includes(a.id) ? ' on' : ''}">${S.awards.includes(a.id) ? a.ic : IC.lock}</div><div style="font-size:11px;font-weight:700;margin-top:4px">${esc(a.n)}</div><div style="font-size:10px;color:var(--mute)">${esc(a.d)}</div></div>`).join('')}</div>`);
}
function fiberSheet(k) {
  const d = peekDay(k), rows = []; d.meals.forEach((m) => (m.items || [{ name: m.name, em: m.em, fibTotal: m.fib || 0 }]).forEach((it) => rows.push([it.em, it.name.split(',')[0], it.fibTotal ?? itemNut(it).fib])));
  rows.sort((a, b) => b[2] - a[2]); const t = totals(k);
  sheet(`<h3>Fiber</h3><p>${r0(t.fib)} g of your ${G().fiber} g goal. Fiber keeps you full and your gut happy: beans, oats, berries, veg and whole grains are great sources.</p>
    <div class="meal-list">${rows.map(([em, n, f]) => `<div class="mi"><div class="th">${esc(em || '🍽️')}</div><div><b>${esc(n)}</b><small>${r1(f)} g fiber</small></div></div>`).join('') || '<p>No food logged yet.</p>'}</div>`);
}
function logWeight(kg) {
  kg = r1(kg); if (kg < 20 || kg > 400) { toast('That weight looks off'); return; }
  S.user.weight = kg; S.weights = S.weights.filter(([k]) => k !== today()); S.weights.push([today(), kg]); S.weights.sort(); save(); render(); sfx('add'); toast(`Weight logged: ${wFmt(kg)} ${wUnit()}`);
}
function weightSheet() {
  sheet(`<h3>Weight history</h3><div class="meal-list">${[...S.weights].reverse().slice(0, 30).map(([k, v], i, a) => { const prev = a[i + 1]?.[1]; return `<div class="mi"><div class="th">⚖️</div><div><b>${wFmt(v)} ${wUnit()}</b><small>${new Date(k + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${prev != null ? ` • ${v - prev >= 0 ? '+' : ''}${wFmt(v - prev)}` : ''}</small></div></div>`; }).join('') || '<p>No weigh-ins yet.</p>'}</div>
    <button class="btn" data-w>Log weight</button><button class="btn light" data-g>Change goal</button>`, (sh) => { $('[data-w]', sh).onclick = () => act('weigh', { closest: () => null, dataset: {} }); $('[data-g]', sh).onclick = () => act('g-weight', { closest: () => null, dataset: {} }); });
}
function macroSheet() {
  const g = G();
  const sh = sheet(`<h3>Macros</h3><p>Grams a day. Your calories are ${num(g.kcal)} kcal.</p><label>Carbs (g)<input class="field" data-m="carbs" type="number" value="${g.carbs}"></label><label>Fats (g)<input class="field" data-m="fat" type="number" value="${g.fat}"></label><label>Proteins (g)<input class="field" data-m="protein" type="number" value="${g.protein}"></label><p data-sum></p><button class="btn">Save</button>`);
  const upd = () => { const v = Object.fromEntries($$('[data-m]', sh).map((i) => [i.dataset.m, +i.value || 0])); $('[data-sum]', sh).textContent = `= ${num(v.carbs * 4 + v.fat * 9 + v.protein * 4)} kcal`; return v; };
  $$('[data-m]', sh).forEach((i) => i.oninput = upd); upd(); $('.btn', sh).onclick = () => { Object.assign(g, upd()); save(); closeSheet(); render(); toast('Macros saved'); };
}
function orderSheet() {
  const NAMES = { eaten: 'Calories eaten', burn: 'Calories burned', plan: 'Meal plan', water: 'Water', score: 'Nutrition score', fiber: 'Fiber', weight: 'Weight', fast: 'Fasting' };
  const draw = (sh) => { $('.reorder', sh).innerHTML = S.settings.order.map((c, i) => `<div class="row"><span style="flex:1">${NAMES[c]}</span><button data-up="${i}" aria-label="move up">↑</button><button data-dn="${i}" aria-label="move down">↓</button><button class="toggle${S.settings.hidden.includes(c) ? '' : ' on'}" data-h="${c}" aria-label="show"></button></div>`).join('');
    $$('[data-up]', sh).forEach((b) => b.onclick = () => { const i = +b.dataset.up; if (i) { const o = S.settings.order; [o[i - 1], o[i]] = [o[i], o[i - 1]]; save(); draw(sh); render(); } });
    $$('[data-dn]', sh).forEach((b) => b.onclick = () => { const i = +b.dataset.dn, o = S.settings.order; if (i < o.length - 1) { [o[i + 1], o[i]] = [o[i], o[i + 1]]; save(); draw(sh); render(); } });
    $$('[data-h]', sh).forEach((b) => b.onclick = () => { const c = b.dataset.h, h = S.settings.hidden; S.settings.hidden = h.includes(c) ? h.filter((x) => x !== c) : [...h, c]; save(); draw(sh); render(); }); };
  sheet('<h3>Home layout</h3><p>Move cards up and down, or hide the ones you don’t need.</p><div class="reorder"></div>', draw);
}
function shopSheet() {
  const items = Object.entries(HATS);
  sheet(`<h3>Shop</h3><p>You have <b>${num(S.coins)}</b> coins. Earn more from challenges.</p><div class="shopgrid"><button data-hat="" class="${!S.hat ? 'on' : ''}"><div class="pv">${pugSVG('happy', '')}</div>none</button>
    ${items.map(([id, h]) => `<button data-hat="${id}" class="${S.hat === id ? 'on' : ''}"><div class="pv">${pugSVG('happy', id)}</div>${esc(h.name)}<br>${S.owned.includes(id) ? '<span style="color:var(--green)">owned</span>' : `${h.price} coins`}</button>`).join('')}</div>
    <button class="btn" data-fz ${S.freezes >= 9 ? 'disabled' : ''}>❄️ Buy a streak freeze · 200 coins</button>`, (sh) => {
    $$('[data-hat]', sh).forEach((b) => b.onclick = () => { const id = b.dataset.hat;
      if (id && !S.owned.includes(id)) { if (S.coins < HATS[id].price) { sfx('no'); toast(`You need ${HATS[id].price - S.coins} more coins`); return; } S.coins -= HATS[id].price; S.owned.push(id); sfx('coin'); confetti(); }
      S.hat = id; save(); render(); shopSheet(); });
    $('[data-fz]', sh).onclick = () => { if (S.coins < 200) { sfx('no'); toast(`You need ${200 - S.coins} more coins`); return; } S.coins -= 200; S.freezes = Math.min(9, S.freezes + 1); sfx('coin'); save(); render(); shopSheet(); toast('Streak freeze added ❄️'); };
  });
}
function openGift() {
  const left = S.giftAt - Date.now();
  if (left > 0) { sheet(`<h3>Gift 🎁</h3><p>${esc(S.pugName)} is wrapping a surprise. It opens in ${Math.floor(left / 864e5)}d ${Math.floor(left % 864e5 / 36e5)}h ${Math.floor(left % 36e5 / 6e4)}m.</p><p>Keep logging to keep your pug happy while you wait!</p>`); return; }
  const r = Math.random(), prize = r < .25 ? 'freeze' : 'coins', amt = prize === 'coins' ? 50 + (Math.random() * 6 | 0) * 25 : 1;
  if (prize === 'coins') S.coins += amt; else S.freezes = Math.min(9, S.freezes + 1);
  S.giftAt = Date.now() + 3 * 864e5; save(); sfx('coin'); confetti(); render();
  sheet(`<div style="font-size:80px;text-align:center">${prize === 'coins' ? '🪙' : '❄️'}</div><h3 style="text-align:center">${prize === 'coins' ? `${amt} coins!` : 'A streak freeze!'}</h3><p style="text-align:center">The next gift is ready in 3 days.</p><button class="btn" onclick="closeSheet()">Yay!</button>`);
}

// ---------- awards ----------
function checkAwards() {
  const got = (id) => { if (!S.awards.includes(id)) { S.awards.push(id); save(); setTimeout(() => { confetti(); toast(`New award: ${AWARDS.find((a) => a.id === id).n} 🏅`); }, 600); } };
  const ks = Object.keys(S.days);
  if (ks.some((k) => S.days[k].meals.length)) got('first');
  if (ks.some((k) => (dayScore(k) || 0) >= 80)) got('score80');
  if (bestStreak() >= 7) got('streak7');
  if (ks.filter((k) => S.days[k].water >= G().water).length >= 7) got('water7');
  if (ks.filter((k) => totals(k).fib >= G().fiber).length >= 5) got('fiber');
  if (S.fast.done.some((f) => (f.end - f.start) / 36e5 >= f.goal)) got('fast');
  if (S.weights.length >= 3) got('weight');
  const foods = new Set(); ks.forEach((k) => S.days[k].meals.forEach((m) => (m.items || [{ name: m.name }]).forEach((it) => foods.add((it.name || '').split(',')[0]))));
  if (foods.size >= 20) got('diverse');
}

// ---------- logging food ----------
const slotNow = () => { const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 21 ? 'dinner' : 'snack'; };
function addMeal(m, k = today()) {
  m.slot ||= slotNow(); m.at ||= Date.now(); m.id ||= uid(); day(k).meals.push(m);
  if (m.items) { for (const it of m.items) { S.recentFoods = [it, ...S.recentFoods.filter((x) => x.name !== it.name)].slice(0, 15); } }
  save(); closeSheet(); $$('.full').forEach((f) => f.remove()); stopCam();
  if (page !== 'day' || viewDay !== k) { page = k === today() ? 'home' : 'day'; viewDay = k; } render(); sfx('add');
  toast(`Logged! ${scoreWord(mealScore(m))} meal · ${mealScore(m)}`);
}
function openAdd(k) { openCam(k); }   // 2026-12-29 (user: "make it simpler, like BitePal"): + opens the camera straight away
function myMealsSheet(k) {
  const seen = new Set(), list = []; Object.keys(S.days).sort().reverse().forEach((d) => [...S.days[d].meals].reverse().forEach((m) => { if (!seen.has(m.name)) { seen.add(m.name); list.push(m); } }));
  sheet(`<h3>My meals</h3><div class="meal-list">${list.slice(0, 25).map((m, i) => `<button class="mi" data-i="${i}"><div class="th">${m.photo ? `<img src="${m.photo}" alt="">` : esc(m.em || '🍽️')}</div><div><b>${esc(m.name)}</b><small>${num(mealTotals(m).kcal)} kcal</small></div><span class="add">+</span></button>`).join('') || '<p>Meals you log show up here so you can log them again in one tap.</p>'}</div><button class="btn light" data-srch>🔍 Search food</button>`, (sh) => {
    $('[data-srch]', sh).onclick = () => { closeSheet(); openSearch(k); };
    $$('[data-i]', sh).forEach((b) => b.onclick = () => { const m = list[+b.dataset.i]; addMeal({ ...JSON.parse(JSON.stringify(m)), id: uid(), at: Date.now(), slot: slotNow() }, k); }); });
}
// food item from FoodBrain (per 100 g) → our item
const fromDB = (item, grams) => ({ name: item.name, em: item.em || '🍽️', cat: item.cat, kcal: item.kcal, c: item.c, f: item.f, p: item.p, fib: item.fib || 0, sug: item.sug || 0, salt: item.salt || 0, fv: item.fv, grams: r0(grams || item.serving?.[0]?.[1] || 100) });
function resultSheet(items, k, opts = {}) {
  const st = { items: items.map((i) => ({ ...i })), slot: slotNow(), name: opts.name || '' };
  const autoName = () => st.items.map((i) => i.name.split(',')[0]).slice(0, 3).join(', ') || 'Meal';
  const draw = (sh) => {
    const m = { items: st.items }, t = mealTotals(m), s = mealScore(m);
    sh.innerHTML = `<div class="grab"></div>${opts.photo ? `<img src="${opts.photo}" alt="" style="width:100%;height:160px;object-fit:cover;border-radius:20px;margin-bottom:8px">` : ''}
      <h3>${esc(opts.title || 'Here’s what I found')}</h3>${opts.note ? `<p>${esc(opts.note)}</p>` : ''}
      <div class="items">${st.items.map((it, i) => `<div class="it"><span class="em">${esc(it.em)}</span><span class="nm">${esc(it.name)}<small>${num(itemNut(it).kcal)} kcal</small></span><input type="number" inputmode="numeric" value="${r0(it.grams)}" data-g="${i}" aria-label="grams"> g<button class="rm" data-rm="${i}" aria-label="remove">✕</button></div>`).join('')}</div>
      <button class="linkrow" data-more>＋ Add another food</button>
      <div class="sumrow"><div><b>${num(t.kcal)}</b>kcal</div><div><b>${r0(t.c)}g</b>carbs</div><div><b>${r0(t.f)}g</b>fat</div><div><b>${r0(t.p)}g</b>protein</div></div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:8px"><div style="width:46px;height:46px;position:relative" class="score-ring">${ring(s / 100, scoreColor(s), 46, 5)}<b style="font-size:15px">${st.items.length ? s : '–'}</b></div><span>${st.items.length ? `${scoreWord(s)} choice` : 'Add a food'}</span></div>
      <input class="field" data-name placeholder="${esc(autoName())}" value="${esc(st.name)}" maxlength="40" aria-label="meal name">
      <div class="slots">${['breakfast', 'lunch', 'dinner', 'snack'].map((sl) => `<button data-sl="${sl}" class="${st.slot === sl ? 'on' : ''}">${sl}</button>`).join('')}</div>
      <button class="btn green" data-ok ${st.items.length ? '' : 'disabled'}>Add to ${k === today() ? 'today' : new Date(k + 'T12:00').toLocaleDateString('en-US', { weekday: 'long' })}</button>`;
    $$('[data-g]', sh).forEach((inp) => inp.onchange = () => { st.items[+inp.dataset.g].grams = Math.max(1, +inp.value || 1); draw(sh); });
    $$('[data-rm]', sh).forEach((b) => b.onclick = () => { st.items.splice(+b.dataset.rm, 1); draw(sh); });
    $$('[data-sl]', sh).forEach((b) => b.onclick = () => { st.slot = b.dataset.sl; draw(sh); });
    $('[data-name]', sh).oninput = (e) => { st.name = e.target.value; };
    $('[data-more]', sh).onclick = () => openSearch(k, (it) => { st.items.push(it); const s2 = sheet(''); draw(s2); });
    $('[data-ok]', sh).onclick = () => addMeal({ name: st.name.trim() || autoName(), em: st.items[0].em, items: st.items, slot: st.slot, photo: opts.photo }, k);
  };
  const sh = sheet(''); draw(sh);
}

// the dock at the bottom of the camera, describe and search screens (same 3 buttons everywhere, like BitePal)
function dock(f, k, here) {
  const d = document.createElement('div'); d.className = 'dock';
  d.innerHTML = `<button class="camside${here === 'search' ? ' on' : ''}" data-dk="search" aria-label="search food">🔍</button><button class="shutter small" data-dk="cam" aria-label="camera"></button><button class="camside${here === 'describe' ? ' on' : ''}" data-dk="describe" aria-label="describe"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="2.5" y="6" width="19" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><g fill="currentColor"><rect x="5.5" y="9" width="2" height="2" rx=".5"/><rect x="9" y="9" width="2" height="2" rx=".5"/><rect x="12.5" y="9" width="2" height="2" rx=".5"/><rect x="16" y="9" width="2" height="2" rx=".5"/><rect x="7" y="13.5" width="10" height="2" rx="1"/></g></svg></button>`;
  f.appendChild(d);
  $('[data-dk="search"]', d).onclick = () => { if (here !== 'search') { f.remove(); openSearch(k); } };
  $('[data-dk="describe"]', d).onclick = () => { if (here !== 'describe') { f.remove(); openDescribe(k); } };
  $('[data-dk="cam"]', d).onclick = () => { f.remove(); openCam(k); };
}
// describe
function openDescribe(k, preset = '') {
  const f = document.createElement('div'); f.className = 'full describe';
  f.innerHTML = `<div style="padding:calc(14px + var(--sat)) 18px 0;display:flex;justify-content:space-between"><button class="x" aria-label="close">✕</button><button class="btn" style="width:auto;margin:0;padding:10px 18px" data-go2>Add</button></div>
    <div style="padding:14px 18px 110px;flex:1;overflow-y:auto"><div style="display:flex;gap:8px"><textarea placeholder="Describe what you ate (e.g. 2 boiled eggs and avocado toast)">${esc(preset)}</textarea>${'webkitSpeechRecognition' in window || 'SpeechRecognition' in window ? '<button class="mic" aria-label="say it">🎙️</button>' : ''}</div>
    <div class="rec"><span>Recents</span><button data-clear>Clear all</button></div><div class="recents">${S.recentText.map((t, i) => `<button class="recent" data-i="${i}"><span class="spark">✦</span><span class="t">${esc(t)}</span><span>↖</span></button>`).join('') || '<p style="color:var(--mute)">What you describe shows up here.</p>'}</div></div>`;
  app.appendChild(f); dock(f, k, 'describe'); const ta = $('textarea', f); setTimeout(() => ta.focus(), 300);
  $('.x', f).onclick = () => f.remove();
  $('[data-clear]', f).onclick = () => { S.recentText = []; save(); $('.recents', f).innerHTML = ''; };
  $$('[data-i]', f).forEach((b) => b.onclick = () => { ta.value = S.recentText[+b.dataset.i]; ta.focus(); });
  const mic = $('.mic', f); if (mic) mic.onclick = () => { const R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(); r.lang = 'en-US'; r.interimResults = true; mic.classList.add('on');
    r.onresult = (e) => { ta.value = [...e.results].map((x) => x[0].transcript).join(' '); }; r.onend = () => mic.classList.remove('on'); r.onerror = () => { mic.classList.remove('on'); toast('Could not hear you, try typing'); }; r.start(); };
  $('[data-go2]', f).onclick = async () => {
    const text = ta.value.trim(); if (!text) { ta.focus(); return; }
    S.recentText = [text, ...S.recentText.filter((t) => t !== text)].slice(0, 12); save();
    const b = $('[data-go2]', f); b.disabled = true; b.textContent = 'Thinking…';
    try { await FoodBrain.load(); } catch (e) { b.disabled = false; b.textContent = 'Add'; toast('Could not load the food list. Check your internet once.'); return; }
    const res = FoodBrain.parse(text), items = res.filter((r) => !r.unknown).map((r) => fromDB(r.item, r.grams)), miss = [];
    for (const r of res.filter((x) => x.unknown)) { const hit = (await offSearch(r.text, 1))[0]; if (hit) items.push(hit); else miss.push(r.text); }   // not in the USDA list: try packaged foods online
    b.disabled = false; b.textContent = 'Add';
    if (!items.length) { toast('I couldn’t find those foods. Try simpler words like "2 eggs and toast".'); return; }
    f.remove(); resultSheet(items, k, { title: 'Your meal', note: miss.length ? `Couldn’t find: ${miss.join(', ')}. Add it with “Add another food”.` : 'Check the amounts, then add it.' });
  };
}
// Open Food Facts search (packaged + branded foods, free, no key). Values per 100 g.
async function offSearch(q, n = 12) {
  try {
    const r = await fetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=${n + 6}&fields=product_name,brands,nutriments,serving_quantity,code`).then((x) => x.json());
    return (r.hits || []).filter((p) => p.product_name && p.nutriments && p.nutriments['energy-kcal_100g'] != null).slice(0, n).map((p) => {
      const nu = p.nutriments, br = (Array.isArray(p.brands) ? p.brands[0] : p.brands || '').replace(/^xx:/, '').replace(/-/g, ' ');
      return { name: [p.product_name, br].filter(Boolean).join(', '), em: '🛒', kcal: +nu['energy-kcal_100g'] || 0, c: +nu.carbohydrates_100g || 0, f: +nu.fat_100g || 0, p: +nu.proteins_100g || 0,
        fib: +nu.fiber_100g || 0, sug: +nu.sugars_100g || 0, salt: +nu.salt_100g || 0, grams: r0(+p.serving_quantity || 100), amt: p.serving_quantity ? '1 serving' : '100 g', online: true };
    });
  } catch (e) { return []; }
}
// search
function openSearch(k, onPick) {
  const f = document.createElement('div'); f.className = 'full';
  f.innerHTML = `<div style="padding:calc(14px + var(--sat)) 18px 8px"><button class="x" aria-label="close">✕</button></div>
    <div style="padding:0 18px"><input class="field" style="margin:0;border:0;font-size:24px;font-weight:600;padding:6px 0" placeholder="Search food…" autocomplete="off" enterkeyhint="search"></div>
    <div style="padding:0 18px 110px;flex:1;overflow-y:auto" class="res"></div>`;
  app.appendChild(f); if (!onPick) dock(f, k, 'search');
  const inp = $('input', f), res = $('.res', f); setTimeout(() => inp.focus(), 300); $('.x', f).onclick = () => f.remove();
  const row = (it, i) => `<div class="recent" data-i="${i}"><span class="th" style="width:40px;height:40px;border-radius:50%;background:#FFF4D6;display:grid;place-items:center;font-size:22px;flex:none">${esc(it.em)}</span><span class="t">${esc(it.name.split(',').slice(0, 2).join(','))}${it.online ? '' : ' <span style="color:var(--green)">●</span>'}<small>⌄ ${esc(it.amt || '1 serving')} (${r0(it.grams)} g) · ${num(itemNut(it).kcal)} kcal</small></span><button class="mic" data-add="${i}" aria-label="add">+</button></div>`;
  let cur = [], q0 = '';
  const pickIt = (it, quick) => { f.remove(); if (onPick) onPick({ ...it }); else if (quick) addMeal({ name: it.name.split(',')[0], em: it.em, items: [{ ...it }] }, k); else resultSheet([it], k, { title: 'How much?' }); };
  const show = (groups) => { cur = groups.flatMap((g) => g[1]); let i = 0;
    res.innerHTML = groups.map(([head, list, extra]) => `<div class="rec"><span>${head}</span>${extra || ''}</div>` + (list.length ? list.map((it) => row(it, i++)).join('') : `<p style="color:var(--mute);font-size:13px">${head === 'Recent' ? 'Foods you add show up here.' : head.startsWith('Packaged') ? 'Looking online…' : 'No foods found. Try another word.'}</p>`)).join('');
    $$('[data-i]', res).forEach((r) => r.onclick = () => pickIt(cur[+r.dataset.i]));
    $$('[data-add]', res).forEach((b) => b.onclick = (e) => { e.stopPropagation(); pickIt(cur[+b.dataset.add], true); });
    const clr = $('[data-clr]', res); if (clr) clr.onclick = () => { S.recentFoods = []; save(); show([['Recent', []]]); }; };
  show([['Recent', S.recentFoods, S.recentFoods.length ? '<button data-clr>Clear all</button>' : '']]);
  let t = 0; inp.oninput = () => { clearTimeout(t); t = setTimeout(async () => { const q = inp.value.trim(); q0 = q;
    if (!q) { show([['Recent', S.recentFoods, S.recentFoods.length ? '<button data-clr>Clear all</button>' : '']]); return; }
    if (/^\d{8,14}$/.test(q)) { res.innerHTML = '<p style="color:var(--mute)">Looking up this barcode…</p>'; f.remove(); lookupBarcode(q, k, null); return; }   // typed a barcode number
    if (!FoodBrain.ready) { res.innerHTML = '<div style="text-align:center;padding:30px"><div class="spin dark"></div>Loading 7,000 foods…</div>'; try { await FoodBrain.load(); } catch (e) {} }
    const local = FoodBrain.ready ? FoodBrain.search(q, 15).map((r) => ({ ...fromDB(r.item, r.grams), amt: r.amount || '1 serving' })) : [];
    show([['Foods', local], ['Packaged foods', []]]);
    if (q.length < 3) return;
    const online = await offSearch(q, 12); if (q0 !== q) return;   // typed more meanwhile
    show([['Foods', local], ['Packaged foods', online]]); }, 250); };
}
// camera: meal photos + barcodes (always both, like BitePal: "Scan meal, barcode or nutrition label")
let camStream = null, camLoop = 0;
function stopCam() { clearInterval(camLoop); camLoop = 0; camStream?.getTracks().forEach((t) => t.stop()); camStream = null; }
async function openCam(k) {
  const f = document.createElement('div'); f.className = 'full cam';
  f.innerHTML = `<video playsinline muted autoplay></video><div class="topbar"><button class="x" aria-label="close">✕</button><button class="x" data-torch aria-label="flash">⚡</button></div>
    <div class="hint">Scan meal, barcode or nutrition label</div><div class="frame"><i></i><i></i><i></i><i></i></div>
    <button class="mymeals" data-mine>🔖 My meals</button>
    <div class="shutterbar"><label class="camside" aria-label="photo from library">🖼️<input type="file" accept="image/*"></label><button class="shutter" aria-label="take photo"></button><button class="camside" data-kb aria-label="describe instead"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="2.5" y="6" width="19" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><g fill="currentColor"><rect x="5.5" y="9" width="2" height="2" rx=".5"/><rect x="9" y="9" width="2" height="2" rx=".5"/><rect x="12.5" y="9" width="2" height="2" rx=".5"/><rect x="16" y="9" width="2" height="2" rx=".5"/><rect x="7" y="13.5" width="10" height="2" rx="1"/></g></svg></button></div>`;
  app.appendChild(f); const video = $('video', f);
  const close = () => { stopCam(); f.remove(); };
  $('.x', f).onclick = close;
  $('[data-kb]', f).onclick = () => { close(); openDescribe(k); };
  $('[data-mine]', f).onclick = () => { close(); myMealsSheet(k); };
  $('input', f).onchange = (e) => { const file = e.target.files[0]; if (!file) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), s = Math.min(1, 900 / Math.max(img.width, img.height)); c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); readMeal(c, k, f); }; img.src = URL.createObjectURL(file); };
  $('.shutter', f).onclick = () => { if (!camStream) { $('input', f).click(); return; } const c = document.createElement('canvas'), s = Math.min(1, 900 / Math.max(video.videoWidth, video.videoHeight)); c.width = video.videoWidth * s; c.height = video.videoHeight * s; c.getContext('2d').drawImage(video, 0, 0, c.width, c.height); readMeal(c, k, f); };
  try { camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }); video.srcObject = camStream; await video.play().catch(() => {}); }
  catch (e) { $('.hint', f).textContent = 'No camera access: pick a photo instead 🖼️'; return; }
  $('[data-torch]', f).onclick = () => { const tr = camStream?.getVideoTracks()[0]; const on = !tr?._torch; tr?.applyConstraints({ advanced: [{ torch: on }] }).then(() => { tr._torch = on; }).catch(() => toast('No flash on this camera')); };
  startBarcode(video, k, close);
}
async function startBarcode(video, k, close) {
  let detect = null;
  if ('BarcodeDetector' in window) { try { const bd = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); detect = async () => (await bd.detect(video))[0]?.rawValue; } catch (e) {} }
  if (!detect) { try { if (!window.ZXing) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const Z = window.ZXing, hints = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]]]), rd = new Z.MultiFormatReader(); rd.setHints(hints);
    const c = document.createElement('canvas');
    detect = async () => { if (!video.videoWidth) return null; c.width = 640; c.height = Math.round(640 * video.videoHeight / video.videoWidth); c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      try { return rd.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c)))).getText(); } catch (e) { return null; } }; } catch (e) { return; } }
  let busy = false;
  camLoop = setInterval(async () => { if (busy || !camStream) return; busy = true; try { const code = await detect(); if (code) { clearInterval(camLoop); sfx('add'); lookupBarcode(code, k, close); } } catch (e) {} busy = false; }, 650);
}
async function lookupBarcode(code, k, close) {
  if (!code || code.length < 6) { toast('That barcode looks too short'); return; }
  toast(`Looking up ${code}…`);
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_quantity,categories_tags`).then((x) => x.json());
    const p = r.product, n = p?.nutriments; if (!p || !n || n['energy-kcal_100g'] == null) throw new Error('missing');
    close?.();
    const it = { name: [p.product_name || 'Product', p.brands?.split(',')[0]].filter(Boolean).join(', '), em: '🛒', kcal: +n['energy-kcal_100g'] || 0, c: +n.carbohydrates_100g || 0, f: +n.fat_100g || 0, p: +n.proteins_100g || 0,
      fib: +n.fiber_100g || 0, sug: +n.sugars_100g || 0, salt: +n.salt_100g || 0, grams: r0(+p.serving_quantity || 100), fv: (p.categories_tags || []).some((c) => /fruit|vegetable/.test(c)) };
    resultSheet([it], k, { title: it.name.split(',')[0], note: `Barcode ${code} · from Open Food Facts. Set how many grams you had.` });
  } catch (e) { sfx('no'); toast('Product not found. Try searching for it instead.'); }
}
async function readMeal(canvas, k, f) {
  stopCam(); const photo = (() => { const c = document.createElement('canvas'), s = 160 / Math.max(canvas.width, canvas.height); c.width = canvas.width * s; c.height = canvas.height * s; c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .7); })();
  const busy = document.createElement('div'); busy.className = 'busy'; busy.innerHTML = `<div><div class="spin"></div><div data-msg>${esc(S.pugName)} is sniffing your plate…</div><small style="opacity:.7;display:block;margin-top:6px">the first time it downloads its food eyes (~20 MB)</small></div>`; f.appendChild(busy);
  try {
    await Promise.all([FoodAI.load(), FoodBrain.load()]);
    const seen = await FoodAI.read(canvas), top = seen.filter((s, i) => i === 0 || s.sure > .15).slice(0, 3);
    const items = top.map((s) => { const hit = FoodBrain.search(s.name, 1)[0]; return hit ? fromDB(hit.item, hit.grams) : null; }).filter(Boolean);
    f.remove();
    if (!items.length) { sheet(`<h3>Hmm, no food spotted 🐶</h3><p>Try a closer photo in good light, or tell me what it is.</p><button class="btn" data-d>Describe it instead</button>`, (sh) => { $('[data-d]', sh).onclick = () => { closeSheet(); openDescribe(k); }; }); return; }
    resultSheet(items, k, { photo, title: 'Here’s what I see', note: 'Photo guesses can be off: fix names with ✕ and “Add another food”, and check the grams.' });
  } catch (e) { busy.remove(); toast('The food reader needs internet the first time. Try describing it instead.'); }
}

// ---------- onboarding ----------
// 2026-12-29: big sliders for age / height / weight (with "I don't know" = typical for your age), activity with examples,
// then "how many calories you need": the official equation's answer, macros, limits, and where every number comes from.
function sourcesHTML() {
  return `<p style="font-size:13px;color:var(--mute)">Calories: <a href="https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html" target="_blank">National Academies 2023 energy equations</a> (age, sex, height, weight, activity).
    Macros: the <a href="https://nap.nationalacademies.org/read/10490/chapter/13" target="_blank">Acceptable Macronutrient Distribution Ranges</a>, with at least the protein RDA for your weight.
    Fiber, sugar, saturated fat, sodium: <a href="https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels" target="_blank">FDA Daily Values</a> and the Dietary Guidelines, scaled to your calories.
    These are estimates for healthy people, not medical advice. A doctor or dietitian can set exact numbers.</p>`;
}
function planHTML(g, u) {
  const pct = (x, k) => r0(x * k / g.kcal * 100);
  return `<div class="card" style="margin-top:6px;text-align:left"><div class="lbl">Your body uses about</div><div class="big" data-count="${g.need}">${num(g.need)} <small>kcal a day</small></div>
    ${g.change ? `<p style="margin:2px 0 6px;color:var(--mute)">${g.change < 0 ? `minus 500 to lose about 0.5 ${wUnit() === 'kg' ? 'kg' : 'lb'} a week` : 'plus 300 to gain slowly'} → your goal is <b style="color:var(--ink)">${num(g.kcal)} kcal</b></p>` : `<p style="margin:2px 0 6px;color:var(--mute)">${isKid(u) ? 'You are growing, so your goal is all of it' : 'Your goal keeps your weight steady'}</p>`}
    <div class="sumrow" style="margin:8px 0 0"><div><b>${g.carbs}g</b>carbs ${pct(g.carbs, 4)}%</div><div><b>${g.fat}g</b>fat ${pct(g.fat, 9)}%</div><div><b>${g.protein}g</b>protein ${pct(g.protein, 4)}%</div><div><b>${g.fiber}g</b>fiber</div></div>
    <div class="kv" style="margin-top:8px"><div>added sugar<b>&lt; ${g.sugar} g</b></div><div>sat. fat<b>&lt; ${g.satFat} g</b></div><div>sodium<b>&lt; ${num(g.sodium)} mg</b></div></div>
    <p style="margin:10px 0 0;color:var(--mute)">Water: ${mlFmt(g.water)} ${mlUnit()} a day from drinks.</p></div>`;
}
function slider(key, val, min, max, step, show) {
  return `<div class="dial"><button class="dial-b" data-d="-${step}" aria-label="less">−</button><div class="dial-v" data-show>${show(val)}</div><button class="dial-b" data-d="${step}" aria-label="more">+</button></div>
    <input class="range" type="range" data-r="${key}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${key}">`;
}
function onboarding(redo = false) {
  const u = S.user; let step = 0; const ob = document.createElement('div'); ob.className = 'ob'; app.appendChild(ob);
  const typical = () => { const t = TYPICAL[u.sex === 'male' ? 'male' : 'female'][clamp(u.age, 8, 19)]; return t; };
  const ftin = (cm) => { const i = Math.round(cm / 2.54); return `${Math.floor(i / 12)}′ ${i % 12}″`; };
  const steps = [
    () => `<div class="pugwrap">${pugSVG('happy')}</div><h2>Hi! I'm your food buddy</h2><p>Log what you eat and I stay happy. What should you call me?</p><input class="field" data-f="pug" value="${esc(S.pugName)}" maxlength="16">`,
    () => `<h2>What's your name?</h2><p>So ${esc(S.pugName)} can cheer you on.</p><input class="field" data-f="name" value="${esc(u.name)}" maxlength="20" placeholder="your name">`,
    () => `<h2>Are you a boy or a girl?</h2><p>Bodies use energy a bit differently, so the calorie formula needs this.</p><div class="opts"><button class="opt${u.sex === 'female' ? ' on' : ''}" data-sex="female">👧 Girl / woman</button><button class="opt${u.sex === 'male' ? ' on' : ''}" data-sex="male">👦 Boy / man</button></div>`,
    () => `<h2>How old are you?</h2><p>Your age changes how much energy you need.</p>${slider('age', u.age, 8, 90, 1, (v) => `${v} <small>years</small>`)}`,
    () => `<h2>How tall are you?</h2><div class="grid2" style="margin-bottom:6px"><button class="opt${!imp() ? ' on' : ''}" data-u="metric">cm · kg</button><button class="opt${imp() ? ' on' : ''}" data-u="imperial">ft · lb</button></div>
      ${slider('height', u.height, 100, 220, 1, (v) => imp() ? ftin(v) : `${v} <small>cm</small>`)}<p style="margin-top:10px">Tip: stand against a wall without shoes, put a book flat on your head, mark it, and measure to the floor.</p>
      <button class="linkrow" data-typ="height">I don't know · use typical for my age</button>`,
    () => `<h2>How much do you weigh?</h2>${slider('weight', u.weight, 20, 200, .5, (v) => `${wFmt(v)} <small>${wUnit()}</small>`)}<p style="margin-top:10px">Tip: step on a scale in the morning, before breakfast, without shoes. ${isKid() ? 'Ask a grown-up to help.' : ''}</p>
      <button class="linkrow" data-typ="weight">I don't know · use typical for my age</button>`,
    () => isKid() ? `<div class="pugwrap">${pugSVG('happy')}</div><h2>Growing strong 💪</h2><p>You're still growing, so ${esc(S.pugName)} will never give you a calorie cut. Your plan is about eating well, drinking water and moving. Weight goals are something to talk about with a doctor and your family.</p>`
      : `<h2>Your goal weight</h2><p>Same as now = keep it steady.</p>${slider('goal', u.goalWeight, 30, 200, .5, (v) => `${wFmt(v)} <small>${wUnit()}</small>`)}`,
    () => `<h2>How active are you?</h2><div class="opts">${Object.entries(ACTIVITY).map(([k, v]) => `<button class="opt${u.activity === k ? ' on' : ''}" data-act2="${k}">${v[0]}<small style="display:block;font-weight:500;color:var(--mute);margin-top:2px">${v[1]}</small></button>`).join('')}</div>`,
    () => `<h2>How do you like to eat?</h2><div class="opts">${Object.entries(DIETS).filter(([k]) => !isKid() || (k !== 'keto' && k !== 'lowcarb')).map(([k, v]) => `<button class="opt${u.diet === k ? ' on' : ''}" data-diet="${k}">${v[0]}</button>`).join('')}</div>${isKid() ? '<p style="margin-top:10px">Keto and low carb are hidden: growing bodies need carbs for energy.</p>' : ''}`,
    () => `<div class="pugwrap" style="width:120px">${pugSVG('yum')}</div><h2>How many calories you need</h2>${planHTML(calcGoals(), u)}<button class="linkrow" data-src>How we worked this out ›</button>`,
  ];
  const read = () => $$('[data-f]', ob).forEach((i) => { const v = i.value.trim(); if (i.dataset.f === 'pug' && v) S.pugName = v; if (i.dataset.f === 'name') u.name = v; });
  const draw = () => {
    ob.innerHTML = `<div class="stepdots">${steps.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>${step ? '<button class="back" data-b style="align-self:flex-start">‹</button>' : redo ? '<button class="back" data-x style="align-self:flex-start">✕</button>' : ''}${steps[step]()}<div class="spacer"></div><button class="btn" data-n>${step === steps.length - 1 ? "Let's go!" : 'Continue'}</button>`;
    $$('[data-sex]', ob).forEach((b) => b.onclick = () => { u.sex = b.dataset.sex; draw(); });
    $$('[data-u]', ob).forEach((b) => b.onclick = () => { S.settings.units = b.dataset.u; draw(); });
    $$('[data-act2]', ob).forEach((b) => b.onclick = () => { u.activity = b.dataset.act2; draw(); });
    $$('[data-diet]', ob).forEach((b) => b.onclick = () => { u.diet = b.dataset.diet; draw(); });
    const r = $('[data-r]', ob); if (r) {
      const key = r.dataset.r, set = (v) => { v = clamp(+v, +r.min, +r.max); if (key === 'age') { u.age = r0(v); } else if (key === 'height') u.height = r0(v); else if (key === 'weight') { u.weight = r1(v); u.goalWeight = u.weight; } else u.goalWeight = r1(v);
        r.value = v; $('[data-show]', ob).innerHTML = steps[step]().match(/data-show>([\s\S]*?)<\/div>/)[1]; };
      r.oninput = () => set(r.value);
      $$('[data-d]', ob).forEach((b) => b.onclick = () => { set(+r.value + +b.dataset.d); sfx(); });
    }
    const typ = $('[data-typ]', ob); if (typ) typ.onclick = () => { const [h, w] = typical(); if (typ.dataset.typ === 'height') u.height = h; else { u.weight = w; u.goalWeight = w; } draw(); toast('Using a typical value for your age. You can change it later in settings.'); };
    const src = $('[data-src]', ob); if (src) src.onclick = () => sheet(`<h3>How we worked this out</h3>${sourcesHTML()}`);
    const cnt = $('[data-count]', ob); if (cnt) { const end = +cnt.dataset.count, t0 = performance.now(); const tick = (t) => { const p = Math.min(1, (t - t0) / 900); cnt.firstChild.textContent = num(end * (1 - Math.pow(1 - p, 3))) + ' '; if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    const bk = $('[data-b]', ob); if (bk) bk.onclick = () => { read(); step--; draw(); };
    const xx = $('[data-x]', ob); if (xx) xx.onclick = () => { ob.remove(); render(); };
    $('[data-n]', ob).onclick = () => { read(); sfx(); if (step < steps.length - 1) { step++; draw(); return; }
      if (isKid() && (u.diet === 'keto' || u.diet === 'lowcarb')) u.diet = 'balanced';
      const keep = redo ? { steps: G().steps, burn: G().burn } : {};
      S.goals = { ...calcGoals(), ...keep }; S.weights = S.weights.filter(([k]) => k !== today()).concat([[today(), u.weight]]).sort();
      if (!redo) { S.onboarded = true; S.start = today(); S.coins = 50; }
      save(); ob.remove(); render(); confetti(); toast(redo ? 'Fresh plan ready!' : `Welcome! ${S.pugName} gave you 50 coins`); };
  };
  draw();
}

// ---------- start ----------
render();
if (!S.onboarded) onboarding();
setInterval(() => { if (page === 'home' || page === 'day') { const el = $('[data-fast]'); if (el && S.fast.start) { const e = (Date.now() - S.fast.start) / 36e5; el.textContent = `${Math.floor(e)}h ${String(Math.floor((e % 1) * 60)).padStart(2, '0')}m`; } } }, 30000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !$('.sheet, .full, .ob')) render(); });
// for automated tests (tools/test): read the state from outside
Object.defineProperty(window, 'S', { get: () => S }); window.dkey = dkey;
