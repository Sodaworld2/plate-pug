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
function pugSVG(mood = 'happy', hat = '') {
  const ink = '#2B1A12', fur = '#E9C38E', furD = '#D3A56A', mask = '#3B2A22';
  const eyes = mood === 'sleepy'
    ? `<path d="M72 92 Q82 98 92 92 M110 92 Q120 98 130 92" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<g class="pug-eyes"><circle cx="82" cy="92" r="11" fill="${ink}"/><circle cx="120" cy="92" r="11" fill="${ink}"/>
       <circle cx="86" cy="88" r="3.6" fill="#fff"/><circle cx="124" cy="88" r="3.6" fill="#fff"/></g>`;
  const mouth = mood === 'sad'
    ? `<path d="M90 132 Q101 124 112 132" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    : mood === 'yum'
      ? `<path d="M88 124 Q101 140 114 124 Z" fill="#B3262E" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M95 131 Q101 140 107 131" fill="#F76B9A"/>`
      : `<path d="M88 124 Q94 132 101 124 Q108 132 114 124" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M97 129 Q101 142 105 129 Z" fill="#F76B9A" stroke="${ink}" stroke-width="2"/>`;
  const brows = mood === 'sad' ? `<path d="M70 74 L90 80 M132 74 L112 80" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>` : '';
  return `<svg class="pug" viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" aria-label="your pug">
  <ellipse cx="100" cy="222" rx="58" ry="7" fill="rgba(0,0,0,.12)"/>
  <g class="pug-tail"><path d="M150 176 Q178 168 170 150 Q162 138 152 150 Q160 152 158 160" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>
  <path d="M150 176 Q178 168 170 150 Q162 138 152 150 Q160 152 158 160" fill="none" stroke="${fur}" stroke-width="6" stroke-linecap="round"/></g>
  <g class="pug-body">
    <path d="M58 150 Q50 210 66 216 L84 216 Q86 200 101 200 Q116 200 118 216 L136 216 Q152 210 144 150 Z" fill="${fur}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M80 168 Q101 184 122 168 Q118 200 101 200 Q84 200 80 168 Z" fill="#F6DDB6"/>
    <path d="M64 214 h22 M116 214 h22" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
  </g>
  <g class="pug-head">
    <path d="M52 70 Q30 56 34 86 Q38 102 54 98 Z" fill="${mask}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" class="pug-ear-l"/>
    <path d="M150 70 Q172 56 168 86 Q164 102 148 98 Z" fill="${mask}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" class="pug-ear-r"/>
    <path d="M101 44 Q156 44 158 100 Q160 156 101 158 Q42 156 44 100 Q46 44 101 44 Z" fill="${fur}" stroke="${ink}" stroke-width="3.5"/>
    <path d="M86 58 Q101 52 116 58 M90 66 Q101 62 112 66" stroke="${furD}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M70 108 Q72 92 101 94 Q130 92 132 108 Q134 146 101 148 Q68 146 70 108 Z" fill="${mask}"/>
    <path d="M78 108 Q101 100 124 108" stroke="#5A4236" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${eyes}${brows}
    <path d="M92 110 Q101 104 110 110 Q110 118 101 120 Q92 118 92 110 Z" fill="${ink}"/>
    <path d="M101 120 V124" stroke="${ink}" stroke-width="3"/>
    ${mouth}
    ${mood === 'happy' || mood === 'yum' ? '<ellipse cx="64" cy="122" rx="8" ry="5" fill="#F7A8A0" opacity=".7"/><ellipse cx="138" cy="122" rx="8" ry="5" fill="#F7A8A0" opacity=".7"/>' : ''}
  </g>
  ${hat && HATS[hat] ? `<g class="pug-hat">${HATS[hat].svg}</g>` : ''}
</svg>`;
}
