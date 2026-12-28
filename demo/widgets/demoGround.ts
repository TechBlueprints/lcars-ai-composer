/**
 * A stand-in for an aerial picture, for the demos of the map widgets: a
 * campground of our own invention, drawn here, in greys. It is a picture
 * and so it is data, as a photograph would be: nothing in a widget takes
 * a colour from it.
 */

const drawing = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <rect width="1200" height="800" fill="#2b2f2c"/>
  <g fill="#353a36">
    <ellipse cx="180" cy="140" rx="210" ry="120"/><ellipse cx="930" cy="110" rx="260" ry="130"/>
    <ellipse cx="1060" cy="640" rx="200" ry="170"/><ellipse cx="520" cy="420" rx="160" ry="90"/>
  </g>
  <path d="M90 560 C150 470 330 470 400 560 C460 640 420 760 290 770 C150 780 40 690 90 560Z" fill="#1c2329"/>
  <path d="M110 575 C170 500 310 500 370 570" fill="none" stroke="#262f37" stroke-width="10"/>
  <g fill="none" stroke="#5b605b" stroke-width="14" stroke-linecap="round">
    <path d="M0 470 C200 440 330 400 480 330 C640 260 760 250 1200 300"/>
    <path d="M480 330 C470 230 420 150 300 130 C190 115 130 190 170 260 C210 330 380 340 480 330"/>
    <path d="M700 262 C720 180 820 120 940 150 C1050 180 1060 290 960 310"/>
    <path d="M620 290 C640 420 700 520 860 560 C960 590 1040 560 1090 500"/>
  </g>
  <g fill="#494f4a">
    <rect x="250" y="180" width="44" height="22"/><rect x="330" y="215" width="44" height="22"/><rect x="215" y="250" width="44" height="22"/>
    <rect x="800" y="180" width="44" height="22"/><rect x="880" y="205" width="44" height="22"/><rect x="960" y="225" width="44" height="22"/>
    <rect x="560" y="345" width="60" height="34"/><rect x="60" y="430" width="40" height="26"/>
  </g>
  <g fill="#3f463f">
    ${Array.from({ length: 90 }, (_, i) => `<circle cx="${(i * 197) % 1200}" cy="${(i * 331) % 800}" r="${9 + (i % 5) * 3}"/>`).join("")}
  </g>
</svg>`;

/** The picture, as an address an `img` can show. */
export const demoGround = `data:image/svg+xml,${encodeURIComponent(drawing.replace(/\n\s*/g, ""))}`;
