// Original SVG art drawn from code: the Spider Queen and the ant soldier.
// Palette only: #1B1A2E background, #F2E9D8 cream, #E4572E orange, #3DB5A6 teal.
export function spiderQueenSVG() {
  return `<svg viewBox="0 0 340 240" role="img" aria-label="Ratu Laba-laba">
    <g stroke="#F2E9D8" stroke-width="3" opacity="0.3">
      <path d="M170 120 L10 10 M170 120 L330 10 M170 120 L10 230 M170 120 L330 230"/>
      <circle cx="170" cy="120" r="54" fill="none"/><circle cx="170" cy="120" r="94" fill="none"/>
    </g>
    <g stroke="#E4572E" stroke-width="11" stroke-linecap="round" fill="none">
      <path d="M120 110 L52 58 L22 96"/><path d="M112 140 L40 128 L14 168"/>
      <path d="M118 168 L58 202 L30 188"/><path d="M138 188 L104 226 L72 220"/>
      <path d="M220 110 L288 58 L318 96"/><path d="M228 140 L300 128 L326 168"/>
      <path d="M222 168 L282 202 L310 188"/><path d="M202 188 L236 226 L268 220"/>
    </g>
    <ellipse cx="170" cy="154" rx="62" ry="54" fill="#E4572E"/>
    <ellipse cx="170" cy="162" rx="40" ry="36" fill="#1B1A2E" opacity="0.28"/>
    <circle cx="170" cy="92" r="42" fill="#E4572E"/>
    <path d="M138 60 L148 34 L164 54 L176 30 L190 54 L204 36 L206 64 Z" fill="#F2E9D8"/>
    <circle cx="152" cy="90" r="8" fill="#F2E9D8"/><circle cx="188" cy="90" r="8" fill="#F2E9D8"/>
    <circle cx="152" cy="92" r="4" fill="#1B1A2E"/><circle cx="188" cy="92" r="4" fill="#1B1A2E"/>
    <circle cx="136" cy="106" r="5" fill="#F2E9D8"/><circle cx="204" cy="106" r="5" fill="#F2E9D8"/>
    <path d="M150 116 L160 134 L168 118 M192 116 L182 134 L174 118" fill="#F2E9D8"/>
    <path d="M146 150 q24 16 48 0" stroke="#F2E9D8" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function antSoldierSVG() {
  return `<svg viewBox="0 0 160 120" role="img" aria-label="Semut Prajurit">
    <g stroke="#3DB5A6" stroke-width="7" stroke-linecap="round" fill="none">
      <path d="M58 78 L34 104"/><path d="M76 84 L66 112"/><path d="M96 84 L108 112"/><path d="M112 76 L136 100"/>
    </g>
    <ellipse cx="44" cy="64" rx="28" ry="22" fill="#3DB5A6"/>
    <ellipse cx="82" cy="66" rx="20" ry="17" fill="#3DB5A6"/>
    <circle cx="116" cy="54" r="19" fill="#3DB5A6"/>
    <path d="M108 38 q-8-18-24-20 M122 36 q2-18 16-24" stroke="#F2E9D8" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="84" cy="20" r="5" fill="#E4572E"/><circle cx="138" cy="12" r="5" fill="#E4572E"/>
    <circle cx="122" cy="50" r="4.5" fill="#1B1A2E"/>
    <path d="M132 62 q10 4 16-4" stroke="#F2E9D8" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function cardArtSVG(card) {
  const color = card.suit === 'serang' ? '#E4572E' : '#3DB5A6';
  const glyph = { hit: '⚔', multi: '⚔⚔', block: '🛡', heal: '✚', draw: '✨', poison: '☠', trick: '🎭' }[card.kind];
  return `<svg viewBox="0 0 160 84" aria-hidden="true">
    <circle cx="80" cy="42" r="36" fill="${color}" opacity="0.16"/>
    <circle cx="80" cy="42" r="28" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="6 5"/>
    <text x="80" y="56" text-anchor="middle" font-size="34">${glyph}</text>
  </svg>`;
}
