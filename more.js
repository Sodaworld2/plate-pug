// ===== Plate Pug v9 (2026-12-29): screens from the 4th BitePal recording.
// Wardrobe (tabs: scenes, hats, glasses, neck, fur, extras), BitePal-style settings pages (macro balance ring, fasting plans,
// water slider, weight-goal wheel, number pages, activity, food exclusions, meals a day, eating window, reminder, name),
// water-intake sheet, edit a meal's calories, and the "Total" ring on Statistics. Loaded last: it replaces a few app.js functions.
// Rules kept: Plus is free (beta), no fake discounts, fasting stays adults-only, kids' macros stay inside the AMDR.

const range = (a, b, s = 1) => { const r = []; for (let v = a; v <= b + 1e-9; v += s) r.push(Math.round(v * 10) / 10); return r; };
// ---------- state ----------
if (!S.wear) { S.wear = {}; if (S.hat && WEAR[S.hat]) S.wear[WEAR[S.hat].slot] = S.hat; }
S.user.exclude ||= []; S.settings.remind ||= { on: false, at: '19:00', last: '' }; S.settings.window ||= ['08:00', '20:00'];
const owns = (id) => id === 'fawn' || id === 'sunny' || S.owned.includes(id) || (S.plus && (WEAR[id]?.plus || FUR[id]?.[4] || BACKS[id]?.[6]));

// ---------- home scene ----------
function applyTheme() {
  const b = BACKS[S.wear.bg] || BACKS.sunny, st = app.style;
  st.setProperty('--sky1', b[2]); st.setProperty('--sky2', b[3]); st.setProperty('--gnd', b[4]); st.setProperty('--bump', b[5]);
}
const _render = render;
render = function () { _render(); applyTheme(); };
applyTheme();

// ---------- full-screen settings page (grey, back arrow, title, black button at the bottom) ----------
function subpage(title, html, mount) {
  const pg = document.createElement('div'); pg.className = 'subpg';
  pg.innerHTML = `<div class="sp-top"><button class="sp-b" data-back aria-label="back">‹</button><b>${esc(title)}</b><span></span></div><div class="sp-body">${html}</div>`;
  app.appendChild(pg); $('[data-back]', pg).onclick = () => { sfx(); pg.remove(); };
  if (mount) mount(pg); return pg;
}
const planToast = () => toast('Personal plan limits have been updated');
// big number page (steps, burned calories, calories, name)
function numPage(title, label, ic, val, unit, btn, min, max, cb, text) {
  subpage(title, `<div class="np"><label>${esc(label)}</label><div class="np-v">${ic ? `<span class="np-ic">${ic}</span>` : ''}<input ${text ? 'maxlength="24"' : 'inputmode="numeric" type="number"'} value="${esc(val)}" aria-label="${esc(label)}">${unit ? `<small>${esc(unit)}</small>` : ''}</div><p class="np-err"></p></div><button class="btn sp-save">${esc(btn)}</button>`, (pg) => {
    const inp = $('input', pg), err = $('.np-err', pg), sz = () => { inp.style.width = `${Math.max(2, String(inp.value).length + .6)}ch`; };
    sz(); inp.oninput = sz; setTimeout(() => inp.focus(), 250);
    const go = () => { const v = text ? inp.value.trim() : +inp.value; if (text ? !v : (!v || v < min || v > max)) { err.textContent = text ? 'Type a name' : `Pick a number from ${num(min)} to ${num(max)}`; sfx('no'); return; } cb(v); save(); pg.remove(); render(); };
    $('.sp-save', pg).onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  });
}
// scroll wheel (same look as onboarding): rows 54 px, list padded so row k is centred at scrollTop = k*54
function wheelHTML(vals, fmt, unit) { return `<div class="wheel"><div class="wheel-list">${vals.map((v) => `<div class="wv" data-v="${v}">${fmt(v)}</div>`).join('')}</div>${unit ? `<div class="wheel-unit">${unit}</div>` : ''}<div class="wheel-band"></div></div>`; }
function wireWheel(w, start, onPick) {
  const list = $('.wheel-list', w), items = $$('.wv', w), H = 54; let idx = Math.max(0, items.findIndex((x) => +x.dataset.v >= start - 1e-6)), live = false, t = 0;
  const set = (j) => { idx = clamp(j, 0, items.length - 1); items.forEach((x, k) => x.className = 'wv' + (k === idx ? ' sel' : Math.abs(k - idx) === 1 ? ' near' : '')); onPick(+items[idx].dataset.v); };
  set(idx); const place = () => { list.scrollTop = idx * H; }; place(); requestAnimationFrame(place); setTimeout(() => { if (!w.isConnected) return; place(); live = true; }, 350);
  list.onscroll = () => { if (!live || !w.isConnected) return; const j = Math.round(list.scrollTop / H); if (j !== idx) set(j); clearTimeout(t); t = setTimeout(() => list.scrollTo({ top: idx * H, behavior: 'smooth' }), 120); };
  items.forEach((x, k) => x.onclick = () => list.scrollTo({ top: k * H, behavior: 'smooth' }));
}
function wheelSheet(title, vals, cur, fmt, unit, cb) {
  let v = cur; sheet(`<h3 style="text-align:center">${esc(title)}</h3>${wheelHTML(vals, fmt, unit)}<button class="btn">Save</button>`, (sh) => {
    wireWheel($('.wheel', sh), cur, (x) => { v = x; }); $('.btn', sh).onclick = () => { closeSheet(); cb(v); save(); render(); }; });
}

// ---------- macro balance ----------
function macroPage() {
  const g = G(), kid = isKid(), R = kid ? { carbs: [45, 65], fat: [25, 35], protein: [10, 30] } : { carbs: [5, 75], fat: [15, 75], protein: [10, 40] };
  const AM = { carbs: [45, 65], fat: [20, 35], protein: [10, 35] }, NAME = { carbs: 'Carbs', fat: 'Fats', protein: 'Proteins' }, COL = { carbs: '#F5B400', fat: '#3B82F6', protein: '#34C759' }, KC = { carbs: 4, fat: 9, protein: 4 };
  const pc = {}; for (const m of ['fat', 'protein']) pc[m] = clamp(Math.round(g[m] * KC[m] / g.kcal * 20) * 5, ...R[m]); pc.carbs = clamp(100 - pc.fat - pc.protein, ...R.carbs);
  subpage('Macro balance', `<div class="mb-ring"><div class="mb-donut"></div><div class="mb-mid"><b></b><small>Macronutrients must equal 100%</small></div></div><div class="mb-rows"></div><p class="mb-note"></p><button class="btn sp-save">Save</button>`, (pg) => {
    const draw = () => {
      const sum = pc.carbs + pc.fat + pc.protein, a = pc.carbs, b = a + pc.fat;
      $('.mb-donut', pg).style.background = `conic-gradient(${COL.carbs} 0 ${a}%, #fff 0 ${a + .6}%, ${COL.fat} 0 ${b}%, #fff 0 ${b + .6}%, ${COL.protein} 0 ${Math.min(100, sum)}%, #E5E5EA 0)`;
      $('.mb-mid b', pg).textContent = `${sum}%`; $('.mb-mid b', pg).style.color = sum === 100 ? '' : 'var(--red)';
      $('.mb-rows', pg).innerHTML = Object.keys(NAME).map((m) => { const gr = r0(g.kcal * pc[m] / 100 / KC[m]); return `<div class="mb-row"><div class="mb-h"><span>${NAME[m]}</span><small>${pc[m]}% · ${gr}g · ${num(gr * KC[m])} kcal</small></div>
        <div class="mb-ctl"><button data-m="${m}" data-d="-5" aria-label="less ${NAME[m]}">−</button><input type="range" min="${R[m][0]}" max="${R[m][1]}" step="5" value="${pc[m]}" data-r="${m}" style="--c:${COL[m]};--p:${(pc[m] - R[m][0]) / (R[m][1] - R[m][0]) * 100}%" aria-label="${NAME[m]} percent"><button data-m="${m}" data-d="5" aria-label="more ${NAME[m]}">+</button></div></div>`; }).join('');
      const out = Object.keys(AM).filter((m) => pc[m] < AM[m][0] || pc[m] > AM[m][1]);
      $('.mb-note', pg).innerHTML = sum !== 100 ? `Add up to 100% to save (now ${sum}%).` : out.length ? `${out.map((m) => NAME[m]).join(' and ')} ${out.length > 1 ? 'are' : 'is'} outside the usual healthy range (carbs 45–65%, fats 20–35%, proteins 10–35%). That's fine for diets like keto, but check with a doctor if you're not sure.` : kid ? 'For kids these stay inside the official healthy ranges.' : 'Inside the official healthy ranges.';
      $('.sp-save', pg).disabled = sum !== 100;
      $$('[data-m]', pg).forEach((x) => x.onclick = () => { const m = x.dataset.m; pc[m] = clamp(pc[m] + +x.dataset.d, ...R[m]); sfx('tap'); draw(); });
      $$('[data-r]', pg).forEach((x) => x.oninput = () => { pc[x.dataset.r] = +x.value; draw(); });
    };
    draw();
    $('.sp-save', pg).onclick = () => { for (const m of Object.keys(KC)) g[m] = r0(g.kcal * pc[m] / 100 / KC[m]); save(); pg.remove(); render(); planToast(); };
  });
}

// ---------- fasting ----------
function fastPage() {
  if (isKid()) { subpage('Fasting settings', `<div class="sp-card"><p>Fasting isn't recommended for kids and teens, who need regular meals to grow. Plate Pug keeps it switched off for under-18s.</p></div>`); return; }
  const P = [[12, 'Light', 'You probably already follow this rhythm. It\'s a great way to start and build the habit.'], [14, 'Moderate', '14:10 plan — fast for 14 hours and eat within 10 to support fat burning and balance.'], [16, 'Classic', 'The classic 16:8 plan. Fast for 16 hours, eat within an 8-hour window.']];
  subpage('Fasting settings', '<div class="fp"></div>', (pg) => {
    const draw = () => {
      const on = !S.settings.hidden.includes('fast'), cust = !P.some(([h]) => h === S.fast.goal);
      $('.fp', pg).innerHTML = `<button class="sp-card sp-tog" data-on>Enable fasting<span class="toggle${on ? ' on' : ''}"></span></button>
        ${P.map(([h, t, d]) => `<button class="sp-card fp-c${on && S.fast.goal === h ? ' on' : ''}" data-h="${h}" ${on ? '' : 'disabled'}><span class="tag t${h}">${t}</span><b>${h}h</b><p>${d}</p></button>`).join('')}
        <button class="sp-card fp-c${on && cust ? ' on' : ''}" data-cust ${on ? '' : 'disabled'}><span class="plusb">Plus</span>${S.plus ? '' : '<span class="lk">🔒</span>'}<b>Custom${cust ? ` · ${S.fast.goal}h` : ''}</b><p>Create your own fasting plan to fit your unique rhythm and lifestyle.</p></button>
        <a class="ob-src" href="https://www.nejm.org/doi/full/10.1056/NEJMra1905136" target="_blank">Source: NEJM review of intermittent fasting</a>`;
      $('[data-on]', pg).onclick = () => { const h = S.settings.hidden; S.settings.hidden = on ? [...h, 'fast'] : h.filter((x) => x !== 'fast'); if (on && S.fast.start) S.fast.start = null; save(); render(); draw(); sfx('tap'); };
      $$('[data-h]', pg).forEach((b) => b.onclick = () => { S.fast.goal = +b.dataset.h; save(); render(); draw(); sfx('tap'); });
      $('[data-cust]', pg).onclick = () => { if (!S.plus) { openPaywall(); return; } wheelSheet('Fasting hours', range(12, 20), S.fast.goal, (v) => `${v}:${24 - v}`, '', (v) => { S.fast.goal = v; draw(); }); };
    };
    draw();
  });
}

// ---------- water goal ----------
function waterPage() {
  const g = G(), kid = isKid(), lo = kid ? 1000 : 1500, hi = kid ? 3000 : 4000; let v = clamp(Math.round(g.water / 250) * 250, lo, hi);
  const L = (ml) => imp() ? `${r0(ml / 29.57)}` : num(ml);
  subpage('Water', `<div class="wp"><div class="wp-v"><b></b><small>${mlUnit()}</small></div><p class="wp-g"></p><input type="range" min="${lo}" max="${hi}" step="250" value="${v}" aria-label="water goal"><div class="wp-ticks">${[lo, (lo + hi) / 2, hi].map((x) => `<span>${imp() ? `${r0(x / 29.57)} oz` : `${x / 1000} L`}</span>`).join('')}</div>
    <p class="wp-src">Official guidance (US National Academies) is about 2.7 L a day for women and 3.7 L for men from all drinks and food, so a drinks goal of 2–3 L suits most adults.</p></div><button class="btn sp-save">Save</button>`, (pg) => {
    const r = $('input', pg), draw = () => { $('.wp-v b', pg).textContent = L(v); $('.wp-g', pg).textContent = `${v / 250} glasses`; r.style.setProperty('--p', `${(v - lo) / (hi - lo) * 100}%`); };
    r.oninput = () => { v = +r.value; draw(); }; draw();
    $('.sp-save', pg).onclick = () => { g.water = v; save(); pg.remove(); render(); planToast(); };
  });
}

// ---------- activity ----------
function activityPage() {
  let cur = S.user.activity; const keys = Object.keys(ACTIVITY);
  subpage('', `<div class="ob-chat"><div class="ob-ava"><img src="img/pug-clipboard.webp" alt=""></div><div class="ob-bubble">What's your activity level?</div></div><div class="ap"></div><button class="btn sp-save">Save</button>`, (pg) => {
    const draw = () => { $('.ap', pg).innerHTML = keys.map((k, i) => `<button class="sp-card ap-c${k === cur ? ' on' : ''}" data-k="${k}"><span class="bars">${[0, 1, 2, 3].map((j) => `<i class="${j <= i ? 'f' : ''}" style="height:${8 + j * 5}px"></i>`).join('')}</span><span><b>${esc(ACTIVITY[k][0])}</b><small>${esc(ACTIVITY[k][1])}</small></span></button>`).join('');
      $$('[data-k]', pg).forEach((b) => b.onclick = () => { cur = b.dataset.k; sfx('tap'); draw(); }); };
    draw();
    $('.sp-save', pg).onclick = () => { S.user.activity = cur; const g = G(), n = calcGoals(); Object.assign(g, { kcal: n.kcal, carbs: n.carbs, fat: n.fat, protein: n.protein, fiber: n.fiber, water: n.water }); save(); pg.remove(); render(); planToast(); };
  });
}

// ---------- food exclusions (they also steer the meal plan) ----------
function exclPage() {
  const sel = [...S.user.exclude];
  subpage('', `<div class="ob-chat"><div class="ob-ava"><img src="img/pug-clipboard.webp" alt=""></div><div class="ob-bubble">Choose products you don't eat.</div></div><div class="chips"></div><p class="mb-note">Your meal plan leaves these out.</p><button class="btn sp-save">Save</button>`, (pg) => {
    const draw = () => { const custom = sel.filter((x) => !EXCL[x]);
      $('.chips', pg).innerHTML = Object.entries(EXCL).map(([k, [n]]) => `<button class="chip${sel.includes(k) ? ' on' : ''}" data-x="${k}">${n}</button>`).join('') + custom.map((x) => `<button class="chip on" data-x="${esc(x)}">${esc(x)} ✕</button>`).join('') + '<button class="chip add" data-new aria-label="add your own">+</button>';
      $$('[data-x]', pg).forEach((b) => b.onclick = () => { const k = b.dataset.x, i = sel.indexOf(k); if (i >= 0) sel.splice(i, 1); else sel.push(k); sfx('tap'); draw(); });
      $('[data-new]', pg).onclick = () => askText('Add a food you don\'t eat', '', (v) => { if (!sel.includes(v.toLowerCase())) sel.push(v.toLowerCase()); draw(); }, 'e.g. mushrooms'); };
    draw();
    $('.sp-save', pg).onclick = () => { S.user.exclude = sel; S.planShuffle = (S.planShuffle || 0) + 1; save(); pg.remove(); render(); toast('Meal plan updated'); };
  });
}

// ---------- eating window ----------
function windowPage() {
  const [a, b] = S.settings.window;
  subpage('Eating window', `<div class="sp-card ew"><label>First meal<input type="time" data-a value="${a}"></label><label>Last meal<input type="time" data-b value="${b}"></label></div><p class="mb-note" data-len></p><button class="btn sp-save">Save</button>`, (pg) => {
    const len = () => { const [h1, m1] = $('[data-a]', pg).value.split(':').map(Number), [h2, m2] = $('[data-b]', pg).value.split(':').map(Number); let d = (h2 * 60 + m2) - (h1 * 60 + m1); if (d <= 0) d += 1440; $('[data-len]', pg).textContent = `You eat across ${Math.floor(d / 60)}h${d % 60 ? ` ${d % 60}m` : ''} of the day.`; };
    $$('input', pg).forEach((i) => i.oninput = len); len();
    $('.sp-save', pg).onclick = () => { S.settings.window = [$('[data-a]', pg).value || a, $('[data-b]', pg).value || b]; save(); pg.remove(); render(); };
  });
}

// ---------- daily reminder (a phone notification while the app is open or in the background tab) ----------
function remindTick() {
  const r = S.settings.remind; if (!r.on || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = new Date(), hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (hm >= r.at && r.last !== today() && !peekDay(today()).meals.length) { r.last = today(); save(); try { new Notification('Plate Pug', { body: `${S.pugName} is hungry for an update! Log what you ate today 🐶`, icon: 'icon-180.png' }); } catch (e) {} }
}
setInterval(remindTick, 60000);
function remindPage() {
  const r = S.settings.remind;
  subpage('Daily reminder', `<button class="sp-card sp-tog" data-on>Daily reminder<span class="toggle${r.on ? ' on' : ''}"></span></button><div class="sp-card ew"><label>Remind me at<input type="time" value="${r.at}"></label></div><p class="mb-note">${esc(S.pugName)} sends one reminder if you haven't logged anything by then.</p>`, (pg) => {
    $('[data-on]', pg).onclick = async () => { if (!r.on && 'Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) {} }
      if (!r.on && (!('Notification' in window) || Notification.permission === 'denied')) { toast('Notifications are off for Plate Pug in your phone settings'); return; }
      r.on = !r.on; save(); render(); $('[data-on] .toggle', pg).classList.toggle('on', r.on); sfx('tap'); };
    $('input', pg).onchange = (e) => { r.at = e.target.value || r.at; r.last = ''; save(); render(); };
  });
}

// ---------- water intake sheet (the + on the water card) ----------
function waterSheet(k) {
  sheet(`<h3 style="text-align:center">Water intake</h3><div class="np-v" style="justify-content:center"><input type="number" inputmode="numeric" placeholder="0" aria-label="amount of water"><small>${mlUnit()}</small></div>
    <div class="wq">${(imp() ? [8, 12, 16] : [250, 330, 500]).map((x) => `<button class="chip" data-q="${x}">${x} ${mlUnit()}</button>`).join('')}</div><button class="btn" data-log>Log water</button>`, (sh) => {
    const inp = $('input', sh); setTimeout(() => inp.focus(), 250);
    $$('[data-q]', sh).forEach((b) => b.onclick = () => { inp.value = b.dataset.q; });
    const go = () => { const v = +inp.value; if (!v || v <= 0) { sfx('no'); return; } const ml = r0(imp() ? v * 29.57 : v); if (ml > 3000) { toast('That\'s a lot at once! Max 3,000 ml'); return; }
      day(k).water += ml; save(); closeSheet(); render(); sfx('water'); waterCheer(k); };
    $('[data-log]', sh).onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  });
}

// ---------- edit a meal's calories (meal page → Daily progress → Edit) ----------
function mealKcalSheet(k, id) {
  const m = day(k).meals.find((x) => x.id === id); if (!m) return;
  if (!m.items) { toast('This meal came from the meal plan, so its calories are fixed'); return; }
  const cur = mealTotals(m);
  sheet(`<h3 style="text-align:center">Edit</h3><div class="np-v" style="justify-content:center"><span class="np-ic">🔥</span><input type="number" inputmode="numeric" value="${r0(cur.kcal)}" aria-label="calories"><small>kcal</small></div>
    <div class="mk"><div><span>Carbs</span><b data-c></b></div><div><span>Fats</span><b data-f></b></div><div><span>Proteins</span><b data-p></b></div></div><p style="text-align:center;font-size:13px">Auto-adjust macros: they change to match the new calories.</p><button class="btn">Update</button>`, (sh) => {
    const inp = $('input', sh), show = () => { const f = (+inp.value || 0) / Math.max(1, cur.kcal); $('[data-c]', sh).textContent = `${r0(cur.c * f)} g`; $('[data-f]', sh).textContent = `${r0(cur.f * f)} g`; $('[data-p]', sh).textContent = `${r0(cur.p * f)} g`; };
    inp.oninput = show; show(); setTimeout(() => inp.focus(), 250);
    $('.btn', sh).onclick = () => { const v = +inp.value; if (!v || v < 1 || v > 5000) { sfx('no'); toast('Pick 1 to 5,000 kcal'); return; } const f = v / Math.max(1, cur.kcal);
      m.items.forEach((it) => { it.grams = it.grams * f; }); save(); closeSheet(); $$('.mealpg').forEach((x) => x.remove()); render(); mealPage(k, id, false); toast('Meal updated'); };
  });
}

// ---------- wardrobe ----------
let wTab = 'head', wTry = null;
function shopSheet() {
  const TABS = [['bg', '🖼️', 'Scenes'], ['head', '🎩', 'Hats'], ['eyes', '🕶️', 'Glasses'], ['neck', '🧣', 'Neck'], ['fur', '🎨', 'Fur'], ['extra', '❄️', 'Extras']];
  const look = { ...S.wear, ...(wTry ? { [wTry.slot]: wTry.id } : {}) }, b = BACKS[look.bg] || BACKS.sunny;
  const BOX = { head: '52 2 98 64', eyes: '58 72 86 40', neck: '52 140 98 66' };
  const tile = (id, name, price, plus, art, slot) => { const own = owns(id), on = (S.wear[slot] || (slot === 'fur' ? 'fawn' : slot === 'bg' ? 'sunny' : '')) === id, tr = wTry?.id === id;
    return `<button class="wt${on ? ' on' : ''}${tr ? ' try' : ''}" data-id="${id}" data-slot="${slot}" aria-label="${esc(name)}">${plus ? '<span class="rib">Plus</span>' : ''}<div class="wa">${art}</div><span class="wpr">${on ? '✓ Wearing' : own ? 'Owned' : plus && !S.plus ? 'Plus' : `🪙 ${price}`}</span></button>`; };
  let grid;
  if (wTab === 'bg') grid = Object.entries(BACKS).map(([id, x]) => tile(id, x[0], x[1], x[6], `<i class="sw-bg" style="background:linear-gradient(${x[2]},${x[3]} 55%,${x[4]} 55%)"></i>`, 'bg')).join('');
  else if (wTab === 'fur') grid = Object.entries(FUR).map(([id, x]) => tile(id, x[0], x[1], x[4], `<img src="img/pug-happy.webp" alt="" style="filter:${x[2]}">`, 'fur')).join('');
  else if (wTab === 'extra') grid = `<button class="wt" data-fz aria-label="streak freeze"><div class="wa" style="font-size:44px">❄️</div><span class="wpr">🪙 200</span></button>`;
  else grid = `<button class="wt${!S.wear[wTab] ? ' on' : ''}" data-none aria-label="nothing"><div class="wa" style="font-size:30px;color:#C7C7CC">⊘</div><span class="wpr">None</span></button>` + Object.entries(WEAR).filter(([, w]) => w.slot === wTab).map(([id, w]) => tile(id, w.name, w.price, w.plus, `<svg viewBox="${BOX[wTab]}">${w.svg}</svg>`, wTab)).join('');
  const t = wTry, need = t && !owns(t.id), plusOnly = t && (WEAR[t.id]?.plus || FUR[t.id]?.[4] || BACKS[t.id]?.[6]);
  const sh = sheet(`<div class="wr-prev" style="background:linear-gradient(${b[2]},${b[3]} 62%,${b[4]} 62%)"><div class="wr-coin">🪙 ${num(S.coins)}</div><div class="wr-pug">${pugSVG('happy', look)}</div></div>
    <div class="wr-tabs">${TABS.map(([id, ic, n]) => `<button class="${wTab === id ? 'on' : ''}" data-tab="${id}" aria-label="${n}">${ic}</button>`).join('')}</div>
    <div class="wr-grid">${grid}</div>
    ${need ? `<button class="btn" data-buy>${plusOnly && !S.plus ? 'Get Plus to unlock' : `Buy ${esc(WEAR[t.id]?.name || FUR[t.id]?.[0] || BACKS[t.id]?.[0])} · 🪙 ${t.price}`}</button>` : '<p class="wr-hint">Earn coins from challenges, gifts and streaks.</p>'}`);
  sh.classList.add('wr');
  $$('[data-tab]', sh).forEach((x) => x.onclick = () => { wTab = x.dataset.tab; wTry = null; sfx('tap'); closeSheet(); shopSheet(); });
  $$('[data-id]', sh).forEach((x) => x.onclick = () => { const id = x.dataset.id, slot = x.dataset.slot, price = WEAR[id]?.price ?? FUR[id]?.[1] ?? BACKS[id]?.[1];
    if (owns(id)) { const def = slot === 'fur' ? 'fawn' : slot === 'bg' ? 'sunny' : ''; S.wear[slot] = S.wear[slot] === id && slot !== 'fur' && slot !== 'bg' ? '' : id; if (S.wear[slot] === def) delete S.wear[slot]; wTry = null; save(); render(); sfx('tap'); }
    else wTry = wTry?.id === id ? null : { id, slot, price };
    closeSheet(); shopSheet(); });
  const none = $('[data-none]', sh); if (none) none.onclick = () => { delete S.wear[wTab]; wTry = null; save(); render(); closeSheet(); shopSheet(); };
  const fz = $('[data-fz]', sh); if (fz) fz.onclick = () => { if (S.freezes >= 9) { toast('You already have 9 freezes'); return; } if (S.coins < 200) { sfx('no'); toast(`You need ${200 - S.coins} more coins`); return; } S.coins -= 200; S.freezes = Math.min(9, S.freezes + 1); sfx('coin'); save(); render(); closeSheet(); shopSheet(); toast('Streak freeze added ❄️'); };
  const buy = $('[data-buy]', sh); if (buy) buy.onclick = () => {
    if (plusOnly && !S.plus) { openPaywall(); return; }
    if (S.coins < t.price) { sfx('no'); toast(`You need ${t.price - S.coins} more coins`); return; }
    S.coins -= t.price; S.owned.push(t.id); S.wear[t.slot] = t.id; wTry = null; save(); render(); sfx('coin'); confetti(); closeSheet(); shopSheet(); };
}

// ---------- statistics: "Total" ring + meals / desserts / snacks / beverages ----------
const DRINK = /\b(juice|soda|cola|coke|milk ?shake|smoothie|coffee|latte|cappuccino|tea|lemonade|drink|water|milk|beer|wine|kombucha)\b/i;
function kindOf(m) {
  const t = mealTotals(m), nm = (m.items || [{ name: m.name }]).map((i) => i.name).join(' ');
  if (m.items && m.items.every((i) => DRINK.test(i.name || ''))) return 'drink';
  if (t.kcal > 0 && t.sug * 4 / t.kcal > .3) return 'dessert';
  if (m.slot === 'snack' || /snack/i.test(nm)) return 'snack';
  return 'meal';
}
function statTotalsHTML(ks) {
  const c = { meal: 0, dessert: 0, snack: 0, drink: 0 }; ks.forEach((k) => peekDay(k).meals.forEach((m) => c[kindOf(m)]++));
  const n = c.meal + c.dessert + c.snack + c.drink, seg = n ? [['meal', '#3B82F6'], ['dessert', '#FF5A5F'], ['snack', '#F5B400'], ['drink', '#34C759']] : [];
  let acc = 0; const grad = seg.map(([k2, col]) => { const a = acc; acc += c[k2] / n * 100; return `${col} ${a}% ${acc}%`; }).join(',');
  return `<div class="card st-tot"><div class="st-ring" style="background:${n ? `conic-gradient(${grad})` : '#ECECEF'}"><div><b>${n}</b><small>Total</small></div></div>
    <div class="st-k">${[['meal', '🍽️', 'Meals'], ['dessert', '🍰', 'Desserts'], ['snack', '🍎', 'Snacks'], ['drink', '🥤', 'Beverages']].map(([k2, ic, l]) => `<div><span>${ic} <b>${c[k2]}</b></span><small>${l}</small></div>`).join('')}</div></div>`;
}

// ---------- actions ----------
const _act = act;
act = function (a, el) {
  const k = el?.closest?.('[data-k]')?.dataset.k || today();
  switch (a) {
    case 'g-macros': return macroPage();
    case 'g-fast': return fastPage();
    case 'g-water': return waterPage();
    case 'g-weight': return wheelSheet('Edit weight goal', imp() ? range(66, 440).map((x) => r1(x / 2.2046)) : range(30, 200, .5), S.user.goalWeight, (v) => wFmt(v), wUnit(), (v) => { S.user.goalWeight = v; planToast(); });
    case 'g-steps': return numPage('Steps', 'Enter steps goal', '👟', G().steps, 'steps', 'Update steps', 1000, 50000, (v) => { G().steps = r0(v); planToast(); });
    case 'g-burn': return numPage('Burned calories', 'Enter burned calories goal', '💜', G().burn, 'kcal', 'Update calories', 50, 3000, (v) => { G().burn = r0(v); planToast(); });
    case 'g-kcal': { const lo = isKid() ? 1200 : S.user.sex === 'male' ? 1500 : 1200;
      return numPage('Calories', 'Enter daily calories goal', '🔥', G().kcal, 'kcal', 'Update calories', lo, 5000, (v) => { const g = G(), f = r0(v) / g.kcal; g.kcal = r0(v); g.carbs = r0(g.carbs * f); g.fat = r0(g.fat * f); g.protein = r0(g.protein * f); planToast(); }); }
    case 'u-act': return activityPage();
    case 'u-excl': return exclPage();
    case 'u-meals': return wheelSheet('Meals per day', [1, 2, 3, 4, 5, 6], G().meals || 3, (v) => v, 'meals', (v) => { G().meals = v; });
    case 'u-window': return windowPage();
    case 'remind': return remindPage();
    case 'u-name': return numPage('', 'Your name', '', S.user.name || '', '', 'Save', 0, 0, (v) => { S.user.name = v; }, true);
    case 'pugname': return numPage('', "Your pug's name", '', S.pugName, '', 'Save', 0, 0, (v) => { S.pugName = v; }, true);
    case 'water+': return waterSheet(k);
    case 'shop': wTry = null; return shopSheet();
  }
  return _act(a, el);
};

// ---------- settings (BitePal order) ----------
function settingsHTML() {
  const g = G(), u = S.user, row = (ic, l, v, act2, cls = '') => `<button class="row ${cls}" data-act="${act2}"><span class="ri">${ic}</span>${esc(l)}<span class="rv">${esc(v)}</span></button>`;
  const tog = (ic, l, on, act2) => `<button class="row" data-act="${act2}"><span class="ri">${ic}</span>${esc(l)}<span class="toggle${on ? ' on' : ''}"></span></button>`;
  const sec = (title, inner) => `<div class="set"><h4>${title}</h4>${inner}</div>`, r = S.settings.remind, [wa, wb] = S.settings.window;
  return `<div class="top"><button class="back" data-go="home" aria-label="back">‹</button><h2 style="font-size:18px;flex:1;text-align:center;margin-right:26px">Settings</h2></div>
  ${S.plus ? `<div class="promo"><div style="width:84px;flex:none">${pugSVG('happy', S.wear)}</div><div><b>Dress up ${esc(S.pugName)}</b><p style="margin:4px 0 8px;color:#5c4a00;font-size:13px">Spend coins on scenes, hats, glasses and fur colours</p><button class="btn" style="margin:0;padding:9px 16px;width:auto;display:inline-block" data-act="shop">Open wardrobe</button></div></div>`
    : `<button class="trypl" data-act="plus"><div><b>Try Plate Pug Plus</b><span class="pill dark">Get Plus</span></div><img src="img/food/yogurt-berry.webp" alt=""></button>`}
  ${sec('Goals', `${row('🔥', 'Calories', `${num(g.kcal)} kcal`, 'g-kcal')}${row('🥑', 'Macros', `${g.carbs}/${g.fat}/${g.protein} g`, 'g-macros')}${isKid() ? '' : row('🌙', 'Fasting', S.settings.hidden.includes('fast') ? 'Off' : `${S.fast.goal}:${24 - S.fast.goal}`, 'g-fast')}
    ${row('💧', 'Water', `${mlFmt(g.water)} ${mlUnit()}`, 'g-water')}${row('⚖️', 'Weight', `${wFmt(u.goalWeight)} ${wUnit()}`, 'g-weight')}${row('👟', 'Steps', num(g.steps), 'g-steps')}${row('💜', 'Burned calories', `${num(g.burn)} kcal`, 'g-burn')}
    ${tog('➕', 'Add burned calories to my daily calories', S.settings.addBurn, 't-addburn')}${row('🌾', 'Fiber', `${g.fiber} g`, 'g-fiber')}${row('🍬', 'Added sugar under', `${g.sugar ?? 50} g`, 'g-sugar')}${row('🧈', 'Saturated fat under', `${g.satFat ?? 20} g`, 'g-satfat')}${row('🧂', 'Sodium under', `${num(g.sodium ?? 2300)} mg`, 'g-sodium')}
    ${row('🔄', 'Recalculate plan', '', 'recalc', 'nochev')}`)}
  <button class="banner" data-act="homescreen"><div><b>Track your progress on the Home Screen</b><span class="pill">Add to Home Screen →</span></div><div class="mini">${pugSVG('happy', S.wear)}</div></button>
  ${sec('Activity', `${row('⚡', 'Activity level', ACTIVITY[u.activity][0], 'u-act')}`)}
  ${sec('Eating preferences', `${row('🥗', 'Diet', DIETS[u.diet][0], 'u-diet')}${row('🚫', 'Food exclusions', u.exclude.length ? `${u.exclude.length} selected` : 'None', 'u-excl')}${row('🍽️', 'Meals per day', g.meals || 3, 'u-meals')}${row('🕘', 'Eating window', `${wa} – ${wb}`, 'u-window')}`)}
  ${sec('Application', `${row('🔔', 'Daily reminder', r.on ? r.at : 'Off', 'remind')}${tog('🎵', 'Sound effects', S.settings.sound, 't-sound')}${row('🧩', 'Home layout', '', 'order')}${row('📐', 'Measurement system', imp() ? 'Imperial' : 'Metric', 'units')}${row('🐶', "Pug's name", S.pugName, 'pugname')}${row('👕', 'Wardrobe', `🪙 ${num(S.coins)}`, 'shop')}`)}
  <button class="redo" data-act="redo"><img src="img/pug-clipboard.webp" alt=""><div><b>Start over with ${esc(S.pugName)}</b><span>Answer the setup questions again and get a fresh plan. Your meals and coins stay.</span><span class="pill dark">Redo setup →</span></div></button>
  ${sec('Plate Pug Plus', `${row('⭐', 'Plus', S.plus ? 'Active · free' : 'Start free', S.plus ? 'noop' : 'plus', S.plus ? 'nochev' : '')}`)}
  ${sec('Support', `${row('❤️', 'Feedback & Help', '', 'help')}${row('📖', 'How my plan is worked out', '', 'howplan')}`)}
  ${sec('Account', `${row('🧑', 'Your name', u.name || 'add', 'u-name')}${row('🎂', 'Age', u.age, 'u-age')}${row('⚧', 'Sex', u.sex === 'male' ? 'Male' : 'Female', 'u-sex')}${row('📏', 'Height', imp() ? `${Math.floor(u.height / 30.48)}'${r0(u.height % 30.48 / 2.54)}"` : `${u.height} cm`, 'u-height')}`)}
  ${sec('Other', `${row('🔒', 'Privacy Notice', '', 'privacy')}${row('ℹ️', 'Nutrition advice sources', '', 'sources')}${row('📤', 'Export my data', '', 'export')}${row('📥', 'Import data', '', 'import')}${row('📱', 'App version', `1.0.${window.BUILD || ''}`, 'noop', 'nochev')}${row('🗑️', 'Delete my data', '', 'wipe', 'danger nochev')}`)}
  <input type="file" accept="application/json" id="importfile" class="hide">`;
}
if (page === 'settings' || page === 'stats') render();
