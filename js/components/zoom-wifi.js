/* Reusable markup for the post login wifi zoom scene */
window.WiflyZoom = {
  // Centre line the plane follows: outer bar left to right, middle bar right to left, inner bar left to right
  pathD:
    "M276 396 A265 265 0 0 1 625 356 " +
    "C665 380 662 428 612 440 " +
    "A180 180 0 0 0 339 453 " +
    "C312 470 352 506 399 506 " +
    "A100 100 0 0 1 545 500",

  markup: function (w, h) {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">
  <defs>
    <path id="portal-plane-shape" d="M0 -172 C14 -172 22 -150 22 -120 L22 -28 L134 60 Q140 66 135 78 L22 38 L22 112 L68 146 Q72 152 66 162 L14 140 Q8 175 0 178 Q-8 175 -14 140 L-66 162 Q-72 152 -68 146 L-22 112 L-22 38 L-135 78 Q-140 66 -134 60 L-22 -28 L-22 -120 C-22 -150 -14 -172 0 -172 Z"/>
  </defs>
  <g id="portal-world">
    <g fill="none" stroke="#0a1633" stroke-linecap="round">
      <path d="M276 396 A265 265 0 0 1 625 356" stroke-width="46"/>
      <path d="M339 453 A180 180 0 0 1 612 440" stroke-width="44"/>
      <path d="M399 506 A100 100 0 0 1 545 500" stroke-width="42"/>
    </g>
    <circle cx="473" cy="578" r="36" fill="#0a1633"/>
    <path id="portal-path" d="${this.pathD}" fill="none" stroke="none"/>
    <use id="portal-plane" href="#portal-plane-shape" fill="#fff" stroke="#0a1633" stroke-width="12" stroke-linejoin="round" opacity="0"/>
  </g>
</svg>`;
  }
};
