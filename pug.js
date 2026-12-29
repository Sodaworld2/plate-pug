// ===== Plate Pug: the pug, drawn by hand as SVG (2026-12-29). pugSVG(mood, hat) → svg string.
// mood: 'happy' | 'sad' | 'yum' | 'sleepy'. hat: '' or an accessory id from HATS. CSS (app.css .pug) bobs, blinks and wags.
const HATS = {
  bandana: { name: 'red bandana', price: 150, svg: '<path d="M62 150 Q100 172 138 150 L128 166 Q100 186 72 166 Z" fill="#E5484D" stroke="#2B1A12" stroke-width="3" stroke-linejoin="round"/><circle cx="88" cy="162" r="2.5" fill="#fff"/><circle cx="104" cy="168" r="2.5" fill="#fff"/><circle cx="118" cy="160" r="2.5" fill="#fff"/>' },
  bow: { name: 'pink bow', price: 120, svg: '<g transform="translate(128 40) rotate(18)"><path d="M0 0 L-18 -12 L-18 12 Z M0 0 L18 -12 L18 12 Z" fill="#F76B9A" stroke="#2B1A12" stroke-width="3" stroke-linejoin="round"/><circle r="6" fill="#F76B9A" stroke="#2B1A12" stroke-width="3"/></g>' },
  chef: { name: 'chef hat', price: 250, svg: '<path d="M70 52 Q62 22 84 22 Q92 6 108 14 Q126 6 132 24 Q148 26 132 52 Z" fill="#fff" stroke="#2B1A12" stroke-width="3" stroke-linejoin="round"/><rect x="72" y="46" width="58" height="12" rx="4" fill="#fff" stroke="#2B1A12" stroke-width="3"/>' },
  crown: { name: 'gold crown', price: 400, svg: '<path d="M72 50 L76 22 L90 38 L101 16 L112 38 L126 22 L130 50 Z" fill="#FFC53D" stroke="#2B1A12" stroke-width="3" stroke-linejoin="round"/><circle cx="101" cy="40" r="4" fill="#E5484D"/>' },
  cap: { name: 'blue cap', price: 200, svg: '<path d="M68 52 Q70 20 101 20 Q132 20 134 52 Z" fill="#3E63DD" stroke="#2B1A12" stroke-width="3" stroke-linejoin="round"/><path d="M128 50 Q156 48 160 58 L130 58 Z" fill="#3E63DD" stroke="#2B1A12" stroke-width="3" stroke-linejoin="round"/><circle cx="101" cy="20" r="4" fill="#fff" stroke="#2B1A12" stroke-width="2"/>' },
  glasses: { name: 'round glasses', price: 180, svg: '<g fill="none" stroke="#2B1A12" stroke-width="4"><circle cx="82" cy="92" r="15"/><circle cx="120" cy="92" r="15"/><path d="M97 92 h8"/></g>' },
};
// 2026-12-29: the pug is now Gemini art (img/pug-<mood>.webp, cut out from one 4-mood sheet). Hats are still SVG,
// drawn on top in the same 200x230 box (moved + scaled to sit on the new, bigger head).
function pugSVG(mood = 'happy', hat = '') {
  if (!['happy', 'sad', 'yum', 'sleepy'].includes(mood)) mood = 'happy';
  return `<div class="pug" role="img" aria-label="your pug"><img class="pug-pic" src="img/pug-${mood}.webp" alt="" draggable="false">${hat && HATS[hat]
    ? `<svg class="pug-hats" viewBox="0 0 200 230"><g transform="translate(101 12) scale(1.15) translate(-101 -44)">${HATS[hat].svg}</g></svg>` : ''}</div>`;
}
