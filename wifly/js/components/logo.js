/* Reusable logo component. Returns the wifly logo as inline SVG markup. */
window.WiflyLogo = {
  markup: function () {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="172 172 680 680" aria-hidden="true">
  <defs>
    <linearGradient id="tile-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a2130"/>
      <stop offset="0.45" stop-color="#121722"/>
      <stop offset="1" stop-color="#0d1017"/>
    </linearGradient>
    <filter id="tile-shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="24" stdDeviation="28" flood-color="#000" flood-opacity="0.55"/>
    </filter>
    <path id="plane-shape" d="M0 -172 C14 -172 22 -150 22 -120 L22 -28 L134 60 Q140 66 135 78 L22 38 L22 112 L68 146 Q72 152 66 162 L14 140 Q8 175 0 178 Q-8 175 -14 140 L-66 162 Q-72 152 -68 146 L-22 112 L-22 38 L-135 78 Q-140 66 -134 60 L-22 -28 L-22 -120 C-22 -150 -14 -172 0 -172 Z"/>
    <mask id="plane-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <rect width="1024" height="1024" fill="#fff"/>
      <use id="cut-use" href="#plane-shape" fill="#000" stroke="#000" stroke-width="22" stroke-linejoin="round" opacity="0"/>
    </mask>
  </defs>

  <g class="tile">
    <g filter="url(#tile-shadow)">
      <rect x="172" y="172" width="680" height="680" rx="165" ry="165" fill="url(#tile-grad)"/>
    </g>
    <rect x="173" y="173" width="678" height="678" rx="164" ry="164" fill="none" stroke="#2a3243" stroke-width="2"/>
  </g>

  <use id="plane" class="plane" href="#plane-shape" fill="#fff"/>

  <g id="arcs" mask="url(#plane-cut)" fill="none" stroke="#fff" stroke-linecap="round">
    <path class="arc a3" d="M276 396 A265 265 0 0 1 625 356" stroke-width="46"/>
    <path class="arc a2" d="M339 453 A180 180 0 0 1 612 440" stroke-width="44"/>
    <path class="arc a1" d="M399 506 A100 100 0 0 1 545 500" stroke-width="42"/>
  </g>

  <circle class="dot" cx="473" cy="578" r="36" fill="#fff"/>

  <text class="wordmark" x="512" y="779" text-anchor="middle"
        font-family="Inter, 'Helvetica Neue', Arial, sans-serif"
        font-weight="700" font-size="138" fill="#fff" letter-spacing="-2">wifly</text>
</svg>`;
  }
};
