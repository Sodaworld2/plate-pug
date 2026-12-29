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
// 2026-12-29 (v9): BitePal-style wardrobe. Every item sits in one slot (head / eyes / neck), drawn as SVG in the old
// 200x230 pug box and moved onto the Gemini pug by one transform. FUR recolours the picture with a CSS filter; BACKS are home scenes.
const W = (slot, name, price, svg, plus) => ({ slot, name, price, svg, plus: !!plus });
const SK = 'stroke="#2B1A12" stroke-width="3" stroke-linejoin="round"';
const WEAR = {
  // head
  bow: W('head', 'Pink bow', 120, HATS.bow.svg), cap: W('head', 'Blue cap', 200, HATS.cap.svg), chef: W('head', 'Chef hat', 250, HATS.chef.svg), crown: W('head', 'Gold crown', 400, HATS.crown.svg),
  beanie: W('head', 'Winter beanie', 220, `<path d="M70 52 Q70 18 101 18 Q132 18 132 52 Z" fill="#5BB5E8" ${SK}/><path d="M80 28 L84 48 M92 22 L94 48 M110 22 L108 48 M122 28 L118 48" stroke="#fff" stroke-width="3"/><rect x="66" y="46" width="70" height="12" rx="6" fill="#fff" ${SK}/><circle cx="101" cy="14" r="8" fill="#fff" ${SK}/>`),
  party: W('head', 'Party hat', 150, `<path d="M84 52 L101 8 L118 52 Z" fill="#F76B9A" ${SK}/><path d="M90 38 L112 38 M95 26 L107 26" stroke="#FFD43B" stroke-width="4"/><circle cx="101" cy="8" r="6" fill="#FFD43B" ${SK}/>`),
  flowers: W('head', 'Flower crown', 260, `<path d="M70 48 Q101 36 132 48" fill="none" stroke="#3F9142" stroke-width="5"/>${[[74, 46, '#FF7AA8'], [88, 41, '#FFD43B'], [101, 39, '#fff'], [114, 41, '#9B7BFF'], [128, 46, '#FF7AA8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" ${SK}/><circle cx="${x}" cy="${y}" r="2.5" fill="#F59F00"/>`).join('')}`),
  cowboy: W('head', 'Cowboy hat', 300, `<path d="M56 50 Q101 62 146 50 Q140 58 101 60 Q62 58 56 50 Z" fill="#A0673A" ${SK}/><path d="M78 50 Q76 22 90 22 Q101 30 112 22 Q126 22 124 50 Z" fill="#A0673A" ${SK}/><path d="M79 44 Q101 50 123 44" stroke="#5C3A1E" stroke-width="5" fill="none"/>`),
  phones: W('head', 'Headphones', 350, `<path d="M66 70 Q66 22 101 22 Q136 22 136 70" fill="none" stroke="#1C1C1E" stroke-width="7"/><rect x="56" y="62" width="18" height="28" rx="8" fill="#FF5A5F" ${SK}/><rect x="128" y="62" width="18" height="28" rx="8" fill="#FF5A5F" ${SK}/>`, true),
  // eyes
  glasses: W('eyes', 'Round glasses', 180, HATS.glasses.svg),
  shades: W('eyes', 'Cool shades', 200, `<path d="M64 84 H140 L136 92 Q132 106 118 106 Q106 106 103 94 H99 Q96 106 84 106 Q70 106 66 92 Z" fill="#1C1C1E" ${SK}/><path d="M72 88 L80 88" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  hearts: W('eyes', 'Heart glasses', 250, `${[82, 120].map((x) => `<path d="M${x} 104 L${x - 14} 90 Q${x - 18} 80 ${x - 8} 79 Q${x - 2} 79 ${x} 85 Q${x + 2} 79 ${x + 8} 79 Q${x + 18} 80 ${x + 14} 90 Z" fill="#FF4D6D" ${SK}/>`).join('')}<path d="M95 88 h12" stroke="#2B1A12" stroke-width="3"/>`),
  stars: W('eyes', 'Star glasses', 280, `${[82, 120].map((x) => `<path d="M${x} 76 L${x + 5} 87 L${x + 16} 88 L${x + 8} 96 L${x + 10} 107 L${x} 101 L${x - 10} 107 L${x - 8} 96 L${x - 16} 88 L${x - 5} 87 Z" fill="#FFD43B" ${SK}/>`).join('')}<path d="M97 90 h8" stroke="#2B1A12" stroke-width="3"/>`),
  catEye: W('eyes', 'Red cat-eye', 300, `<path d="M64 84 Q82 80 98 88 Q96 104 82 104 Q66 102 64 84 Z M138 84 Q120 80 104 88 Q106 104 120 104 Q136 102 138 84 Z" fill="#E5484D" ${SK}/><path d="M74 90 Q82 88 90 92 M112 92 Q120 88 128 90" stroke="#fff" stroke-width="2.5" fill="none"/>`, true),
  // neck
  bandana: W('neck', 'Red bandana', 150, HATS.bandana.svg),
  scarf: W('neck', 'Blue scarf', 200, `<path d="M64 150 Q101 170 138 150 L136 164 Q101 182 66 164 Z" fill="#3E7BFA" ${SK}/><path d="M118 166 L124 198 L110 198 L108 170 Z" fill="#3E7BFA" ${SK}/><path d="M112 186 h12 M111 192 h12" stroke="#fff" stroke-width="2.5"/>`),
  bowtie: W('neck', 'Bow tie', 160, `<path d="M101 166 L80 154 L80 178 Z M101 166 L122 154 L122 178 Z" fill="#7C3AED" ${SK}/><circle cx="101" cy="166" r="6" fill="#7C3AED" ${SK}/>`),
  pearls: W('neck', 'Pearl necklace', 280, `${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.12 + i * 0.095); return `<circle cx="${101 - Math.cos(a) * 38}" cy="${150 + Math.sin(a) * 22}" r="5" fill="#FFF8EC" ${SK.replace('3', '2')}/>`; }).join('')}`),
  lei: W('neck', 'Flower lei', 240, `${Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (0.1 + i * 0.114); return `<circle cx="${101 - Math.cos(a) * 40}" cy="${150 + Math.sin(a) * 24}" r="7" fill="${['#FF7AA8', '#FFD43B', '#FF8A3D', '#9B7BFF'][i % 4]}" ${SK}/>`; }).join('')}`),
  medal: W('neck', 'Gold medal', 400, `<path d="M84 146 L101 178 L118 146" fill="none" stroke="#3E63DD" stroke-width="7"/><circle cx="101" cy="184" r="12" fill="#FFC53D" ${SK}/><path d="M101 177 l2.5 5 5.5 .8 -4 3.8 1 5.4 -5 -2.6 -5 2.6 1 -5.4 -4 -3.8 5.5 -.8 Z" fill="#E8A200"/>`, true),
};
const FUR = { fawn: ['Fawn', 0, 'none', '#E9C49A'], cream: ['Cream', 200, 'saturate(.45) brightness(1.12)', '#F3E3C7'], apricot: ['Apricot', 250, 'saturate(1.7) hue-rotate(-6deg)', '#E8A25E'],
  silver: ['Silver', 300, 'grayscale(1) brightness(1.06)', '#C9C9CC'], choc: ['Chocolate', 300, 'sepia(.7) saturate(1.8) hue-rotate(-18deg) brightness(.58)', '#8A5A3C'], black: ['Black', 350, 'grayscale(.8) brightness(.42) contrast(1.25)', '#3A3A3C'],
  lilac: ['Lilac', 400, 'hue-rotate(235deg) saturate(.75)', '#C5B3E6', 1], mint: ['Mint', 400, 'hue-rotate(110deg) saturate(.7)', '#A8DCC0', 1] };
const BACKS = { sunny: ['Sunny day', 0, '#2F6FE0', '#4D8DF0', '#FFCF33', '#FFE07A'], night: ['Starry night', 250, '#0B1640', '#23307A', '#5B4BB7', '#7464D6'],
  beach: ['Beach', 300, '#4FC3F7', '#9BE3FF', '#F7D79A', '#3FB6E0'], snow: ['Snow day', 300, '#8FB0D6', '#BFD3EC', '#EEF4FF', '#FFFFFF'],
  forest: ['Forest', 300, '#4CAF50', '#8BC34A', '#7CB342', '#9CCC65'], candy: ['Candy land', 350, '#FF8FBF', '#FFC1DC', '#FFE3F0', '#FFB3D1'],
  sunset: ['Sunset', 350, '#FF6B6B', '#FFA36C', '#FFC857', '#FFDD8A', 1], space: ['Outer space', 450, '#000814', '#1B1F3B', '#3A3F5C', '#555B80', 1] };
// look: an outfit {head, eyes, neck, fur}, or just one item id (old calls: pugSVG('happy', 'crown'))
function pugSVG(mood = 'happy', look = '') {
  if (!['happy', 'sad', 'yum', 'sleepy'].includes(mood)) mood = 'happy';
  const L = typeof look === 'string' ? (WEAR[look] ? { [WEAR[look].slot]: look } : {}) : (look || {});
  const parts = ['neck', 'head', 'eyes'].map((s) => (L[s] && WEAR[L[s]] ? WEAR[L[s]].svg : '')).join(''), fur = FUR[L.fur]?.[2];
  return `<div class="pug" role="img" aria-label="your pug"><img class="pug-pic" src="img/pug-${mood}.webp" alt="" draggable="false"${fur && fur !== 'none' ? ` style="filter:${fur}"` : ''}>${parts
    ? `<svg class="pug-hats" viewBox="0 0 200 230"><g transform="translate(101 12) scale(1.15) translate(-101 -44)">${parts}</g></svg>` : ''}</div>`;
}
