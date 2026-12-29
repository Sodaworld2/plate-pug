// ===== Plate Pug meal flow, BitePal-style (2026-12-29, from the user's 3rd BitePal recording, 08:44):
// "Analyzing" → "My meal ×1" sheet (Log N kcal) → "Food added!" → "Preparing insights… Almost ready" → pink meal page
// (pug comment, Daily progress, My meal, Nutrition score bar, Awards & highlights, Protein + Fiber level, Nutrition tips, Done).
// Back on a just-logged meal asks "Discard meal?". Plus parts are locked until Plus (free) is started.
'use strict';
const timeLabel = (ts) => { const d = new Date(ts); return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
const dayLabel = (k) => k === today() ? 'Today' : k === addDays(today(), -1) ? 'Yesterday' : new Date(k + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const pic = (x, cls = '') => x.photo ? `<img class="${cls}" src="${x.photo}" alt="">` : `<span class="${cls} em">${esc(x.em || '🍽️')}</span>`;

// "Analyzing" overlay with the pug (describe + photo flows)
function analyzing(ms = 1100) {
  return new Promise((done) => {
    const a = document.createElement('div'); a.className = 'analyzing';
    a.innerHTML = `<div class="an-pug">${imgOrPug('img/pug-clipboard.webp', 'happy')}</div><div class="an-pill"><b>✦ Analyzing</b><button aria-label="cancel">✕</button></div>`;
    app.appendChild(a); let off = false; $('button', a).onclick = () => { off = true; a.remove(); };
    setTimeout(() => { if (!off) { a.remove(); done(); } }, ms);
  });
}

// the "My meal" sheet (BitePal): items with amount + kcal, + to add more, black "Log N kcal" pill
function resultSheet(items, k, opts = {}) {
  const st = { items: items.map((i) => ({ ...i })), slot: opts.slot || slotNow(), name: opts.name || '', at: opts.at || Date.now() };
  const autoName = () => st.items.map((i) => i.name.split(',')[0]).slice(0, 3).join(', ') || 'Meal';
  const amount = (it) => it.amt && !/^\d+(\.\d+)? ?g$/.test(it.amt) ? `${it.amt} (${r0(it.grams)} g)` : `${r0(it.grams)} g`;
  const draw = (sh) => {
    const t = mealTotals({ items: st.items });
    sh.innerHTML = `<div class="grab"></div>${opts.photo ? `<img src="${opts.photo}" alt="" class="mm-photo">` : ''}
      <div class="mm-head"><h3>${esc(st.name || 'My meal')} <span class="mm-x">×${st.items.length}</span></h3><button class="mm-trash" data-trash aria-label="discard">🗑</button></div>
      <button class="mm-when" data-when>${dayLabel(k)} at ${timeLabel(st.at)} · ${st.slot} ⌄</button>${opts.note ? `<p class="mm-note">${esc(opts.note)}</p>` : ''}
      <div class="mm-items">${st.items.map((it, i) => `<div class="mm-it"><span class="mm-th">${esc(it.em || '🍽️')}</span><span class="mm-nm"><b>${esc(it.name.split(',').slice(0, 2).join(','))}${it.ai ? ' <i>✦</i>' : ''}</b><small data-g="${i}">⌄ ${amount(it)} · ${num(itemNut(it).kcal)} kcal</small></span><button class="mm-ed" data-ed="${i}" aria-label="change amount">✎</button></div>`).join('') || '<p class="mm-note">No foods yet. Tap + to add one.</p>'}</div>
      <div class="mm-foot"><button class="mm-add" data-more aria-label="add another food">+</button><button class="mm-log" data-ok ${st.items.length ? '' : 'disabled'}>${opts.editId ? 'Save' : 'Log'} <span>${num(t.kcal)} kcal</span></button></div>`;
    const grams = (i) => askNumber(`How much ${st.items[i].name.split(',')[0]}?`, r0(st.items[i].grams), 'grams', (v) => { st.items[i].grams = Math.max(1, v); const s2 = sheet(''); draw(s2); });
    $$('[data-g]', sh).forEach((b) => b.onclick = () => grams(+b.dataset.g));
    $$('[data-ed]', sh).forEach((b) => b.onclick = () => { const i = +b.dataset.ed;
      sheet(`<h3>${esc(st.items[i].name.split(',')[0])}</h3><button class="btn light" data-a="g">Change amount</button><button class="btn" style="background:var(--red)" data-a="rm">Remove from meal</button>`, (s3) => {
        $('[data-a="g"]', s3).onclick = () => grams(i); $('[data-a="rm"]', s3).onclick = () => { st.items.splice(i, 1); const s2 = sheet(''); draw(s2); }; }); });
    $('[data-when]', sh).onclick = () => pick('Which meal?', [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snack', 'Snack']], st.slot, (v) => { st.slot = v; const s2 = sheet(''); draw(s2); });
    $('[data-trash]', sh).onclick = () => sheet(`<h3 style="text-align:center">${opts.editId ? 'Delete meal?' : 'Discard meal?'}</h3><p style="text-align:center">You’ll lose the whole meal including changes you’ve made.</p><button class="btn" style="background:var(--red)" data-d>${opts.editId ? 'Delete' : 'Discard'}</button><button class="btn light" data-c>Cancel</button>`, (s3) => {
      $('[data-c]', s3).onclick = () => { const s2 = sheet(''); draw(s2); };
      $('[data-d]', s3).onclick = () => { closeSheet(); if (opts.editId) { day(k).meals = day(k).meals.filter((x) => x.id !== opts.editId); save(); $$('.mealpg').forEach((x) => x.remove()); render(); toast('Meal deleted'); } }; });
    $('[data-more]', sh).onclick = () => openSearch(k, (it) => { st.items.push(it); const s2 = sheet(''); draw(s2); });
    $('[data-ok]', sh).onclick = () => {
      if (opts.editId) { const m = day(k).meals.find((x) => x.id === opts.editId); if (m) { Object.assign(m, { items: st.items, slot: st.slot, name: st.name || autoName(), em: st.items[0]?.em || m.em }); save(); } closeSheet(); render(); mealPage(k, opts.editId, false); return; }
      addMeal({ name: st.name.trim() || autoName(), em: st.items[0].em, items: st.items, slot: st.slot, photo: opts.photo, at: st.at }, k);
    };
  };
  const sh = sheet(''); draw(sh);
}

// after logging: "Food added!" → preparing insights → meal page
function afterMeal(m, k) {
  toast('Food added!');
  const p = document.createElement('div'); p.className = 'prep';
  p.innerHTML = `<div class="prep-bowl"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="none" stroke="#F7B8BF" stroke-width="6" stroke-dasharray="352" stroke-dashoffset="352" class="prep-ring"/></svg>${pic(m, 'prep-pic')}<span class="prep-tick">✓</span></div><b data-pt>Preparing insights</b><div class="prep-pug">${imgOrPug('img/pug-yum.webp', 'yum')}</div>`;
  app.appendChild(p);
  setTimeout(() => { const t = $('[data-pt]', p); if (t) t.textContent = 'Almost ready...'; p.classList.add('half'); }, 900);
  setTimeout(() => { p.classList.add('done'); }, 1600);
  setTimeout(() => { p.remove(); mealPage(k, m.id, true); }, 2100);
}

function mealComment(m) {
  const t = mealTotals(m), kc = Math.max(1, t.kcal), fv = (m.items || []).some((it) => it.fv || /fruit|veg/i.test(it.cat || ''));
  if (t.sug * 4 / kc > .25) return 'That sugary goodness makes my tummy happy!';
  if (t.kcal > 900) return 'That was a feast! Fancy a walk together later?';
  if (t.p * 4 / kc > .28) return 'Protein power! My little muscles are flexing 💪';
  if (fv) return 'Veggies and fruit! I feel like a superhero pug 🥦';
  if (t.fib / (kc / 1000) > 14) return 'So much fiber, my tummy says thank you!';
  return 'Yum! Thanks for sharing your meal with me.';
}
function mealHighlights(m) {
  const t = mealTotals(m), kc = Math.max(1, t.kcal), out = [];
  if (t.p * 4 / kc >= .25) out.push(['💪', 'High protein']); if (t.fib >= 5) out.push(['🌾', 'Fiber boost']);
  if ((m.items || []).some((it) => it.fv || /fruit|veg/i.test(it.cat || ''))) out.push(['🥦', 'Fruit & veg']); if (t.sug * 4 / kc < .1) out.push(['🍬', 'Low sugar']);
  return out;
}
function mealTips(m) {
  const t = mealTotals(m), kc = Math.max(1, t.kcal), keep = [], fix = [];
  if (t.p * 4 / kc >= .2) keep.push('Getting protein in this meal'); if (t.fib >= 5) keep.push('Eating fiber-rich food');
  if ((m.items || []).some((it) => it.fv || /fruit|veg/i.test(it.cat || ''))) keep.push('Adding fruit and veg'); if (t.sug * 4 / kc < .1) keep.push('Keeping sugar low');
  if (!keep.length) keep.push('Logging your meal. That’s step one!');
  if (t.sug * 4 / kc > .25) fix.push('Swap some sweets for fruit next time'); if (t.p * 4 / kc < .15) fix.push('Add protein: eggs, yogurt, beans or chicken');
  if (t.fib < 3) fix.push('Add fiber: veg, oats, beans or whole grains'); if (t.kcal > 900) fix.push('Try a smaller portion, or share it');
  if (!fix.length) fix.push('Have a glass of water with it');
  return [keep.slice(0, 2), fix.slice(0, 2)];
}

function mealPage(k, id, fresh) {
  const d = day(k), m = d.meals.find((x) => x.id === id); if (!m) return;
  closeSheet(); $$('.mealpg').forEach((x) => x.remove());
  const t = mealTotals(m), tt = totals(k), g = G(), s = mealScore(m), perMeal = (gv) => gv / Math.max(2, g.meals || 3);
  const lvl = (v, gv) => { const p = v / perMeal(gv); return [p >= 1.2 ? 'High' : p >= .7 ? 'Good' : p >= .35 ? 'Fair' : 'Low', clamp(p / 1.5, 0, 1)]; };
  const [pW, pP] = lvl(t.p, g.protein), [fW, fP] = lvl(t.fib, g.fiber), [keep, fix] = mealTips(m), hl = mealHighlights(m);
  const lock = (txt, act = 'plus') => `<button class="mp-lock" data-act="${act}">🔒 ${txt}</button>`;
  const pg = document.createElement('div'); pg.className = 'mealpg';
  pg.innerHTML = `<div class="mp-top"><button class="mp-b" data-back aria-label="back">‹</button><div><b>${esc(m.name)}</b><small>${dayLabel(k)}, ${timeLabel(m.at)}</small></div><button class="mp-b" data-edit aria-label="edit">✎</button></div>
  <div class="mp-scroll">
    <div class="mp-hero">${pic(m, 'mp-pic')}</div>
    <div class="mp-say"><div class="mp-ava">${imgOrPug(s >= 70 ? 'img/pug-love.webp' : 'img/pug-yum.webp', 'yum')}</div><div class="mp-bubble">${esc(mealComment(m))}</div><button class="mp-share" data-share aria-label="share">⇪</button></div>
    <div class="mp-card"><div class="mp-h">Daily progress<button data-edit2>Edit</button></div><div class="mp-row"><b>🔥 +${num(t.kcal)} kcal</b><small>${num(tt.kcal)} / ${num(tt.goal)} kcal</small></div>
      <div class="track mp-tr"><i style="width:${clamp((tt.kcal - t.kcal) / tt.goal, 0, 1) * 100}%;background:#F7B8BF"></i><i style="width:${clamp(t.kcal / tt.goal, 0, 1) * 100}%;background:#FF5A5F"></i></div>
      <div class="${S.plus ? '' : 'mp-blur'}">${[['Carbs', t.c, g.carbs, '#FFB020'], ['Fat', t.f, g.fat, '#3B82F6'], ['Protein', t.p, g.protein, '#34C759']].map(([n, v, gv, c]) => `<div class="mp-mac"><i style="background:${c}"></i><span>${n}</span><b>+${r0(v)} g</b><small>${r0(tt[n === 'Carbs' ? 'c' : n === 'Fat' ? 'f' : 'p'])} / ${gv} g</small></div>`).join('')}</div>${S.plus ? '' : lock('View macros breakdown')}</div>
    <div class="mp-card"><div class="mp-h">My meal<button data-edit3>Edit</button></div>${(m.items || [{ name: m.name, em: m.em, kcal: 0, grams: 0, _k: t.kcal }]).map((it) => `<div class="mp-item"><span class="em">${esc(it.em || '🍽️')}</span><span><b>${esc(it.name.split(',')[0])}${mealTotals({ items: [it] }).sug * 4 / Math.max(1, itemNut(it).kcal) > .3 && it.kcal ? ' <i class="warn">!</i>' : ''}</b><small>${num(it._k ?? itemNut(it).kcal)} kcal${it.grams ? ` · ${r0(it.grams)} g` : ''}</small></span></div>`).join('')}</div>
    <div class="mp-card"><div class="mp-h">Nutrition score</div><div class="mp-word">${scoreWord(s).replace('Excellent', 'Great')}</div>
      <div class="mp-seg">${[0, 1, 2, 3, 4].map((i) => `<i class="${s >= i * 20 ? 'on' : ''}" style="--c:${['#FF5A5F', '#FF9F0A', '#FFCF33', '#8FD694', '#34C759'][i]}"></i>`).join('')}<b style="left:${s}%"></b></div><div class="mp-sv" style="left:${s}%;color:${scoreColor(s)}">${s}</div>
      <div class="mp-h" style="margin-top:14px">Awards & highlights <span class="badge">${hl.length}</span></div>
      <div class="hexes" style="grid-template-columns:repeat(4,1fr)">${(S.plus ? hl : []).concat(Array(Math.max(0, 4 - (S.plus ? hl.length : 0))).fill(null)).slice(0, 4).map((h) => `<div class="hex${h ? ' on' : ''}" title="${h ? h[1] : ''}">${h ? h[0] : IC.lock}</div>`).join('')}</div>
      ${S.plus ? `<p class="mp-hl">${hl.map((h) => h[1]).join(' · ') || 'No highlights this time'}</p>` : lock('Unlock awards & highlights')}</div>
    <div class="mp-card"><div class="mp-h">Proteins</div><div class="mp-word">${S.plus ? `Protein ${pW}` : 'Protein Level'}</div><div class="track"><i style="width:${S.plus ? pP * 100 : 3}%;background:#34C759"></i></div>${S.plus ? `<p class="mp-hl">${r0(t.p)} g in this meal · about ${r0(perMeal(g.protein))} g a meal fits your goal</p>` : lock('View your protein intake')}</div>
    <div class="mp-card"><div class="mp-h">Fiber</div><div class="mp-word">${S.plus ? `Fiber ${fW}` : 'Fiber level'}</div><div class="track"><i style="width:${S.plus ? fP * 100 : 3}%;background:#8B5CF6"></i></div>${S.plus ? `<p class="mp-hl">${r1(t.fib)} g in this meal · about ${r0(perMeal(g.fiber))} g a meal fits your goal</p>` : lock('View your fiber intake')}</div>
    <div class="mp-card"><div class="mp-h">Nutrition tips</div><div class="${S.plus ? '' : 'mp-blur'}"><div class="mp-tip"><b>✅ Keep doing</b>${keep.map((x) => `<span>${esc(x)}</span>`).join('')}</div><div class="mp-tip"><b>⚠️ How to improve</b>${fix.map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>${S.plus ? '' : lock('Get tips to improve your meals')}</div>
  </div><button class="mp-done" data-done>✓ Done</button>`;
  app.appendChild(pg);
  const close = () => { pg.remove(); render(); };
  const done = () => { close(); const first = fresh && k === today() && d.meals.length === 1; if (first) setTimeout(() => streakPage(true), 250); if (fresh && k === today()) puzzleTick(); };
  $('[data-done]', pg).onclick = done;
  $('[data-back]', pg).onclick = () => fresh ? confirmSheet('Discard meal?', 'You’ll lose the whole meal including changes you’ve made.', 'Discard', () => { d.meals = d.meals.filter((x) => x.id !== id); save(); close(); toast('Meal discarded'); }, true) : close();
  const edit = () => { if (!m.items) { toast('This meal came from the meal plan, so it can’t be split into foods'); return; } resultSheet(m.items, k, { editId: id, slot: m.slot, name: m.name, at: m.at }); };
  $('[data-edit]', pg).onclick = edit; $('[data-edit2]', pg).onclick = () => mealKcalSheet(k, id); $('[data-edit3]', pg).onclick = edit;
  $('[data-share]', pg).onclick = () => { const txt = `${S.pugName} says: "${mealComment(m)}" (${m.name}, ${num(t.kcal)} kcal, score ${s}) via Plate Pug`; if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else { navigator.clipboard?.writeText(txt); toast('Copied to share'); } };
  $$('[data-act="plus"]', pg).forEach((b) => b.onclick = () => openPaywall(() => mealPage(k, id, fresh)));
  sfx('add');
}
