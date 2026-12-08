// Illustrated hen, drawn as layered SVG so its parts can be animated:
// .hen-body (everything above the legs), .hen-head, .leg-back, .leg-front.
// Colors come from the breed so one drawing serves every hen on the page.

export interface Breed {
  plumage: string;
  light: string;
  dark: string;
  comb?: string;
  leg?: string;
}

export const BREEDS = {
  red: { plumage: "#B5541F", light: "#E0893F", dark: "#6E2A10" },
  white: { plumage: "#EFE9DC", light: "#FFFFFF", dark: "#B9AE98" },
  buff: { plumage: "#D9A24E", light: "#F2CB82", dark: "#9C6524" },
  black: { plumage: "#2A2A26", light: "#4F5A4A", dark: "#121410", leg: "#4A463E" },
} satisfies Record<string, Breed>;

let uid = 0;

export function henSVG(breed: Breed, label = "A hen"): string {
  const id = `hen${uid++}`;
  const comb = breed.comb ?? "#C8322B";
  const leg = breed.leg ?? "#E2A23B";

  const legPath = (front: boolean) => `
    <path d="M0 0 L0 46" stroke="${leg}" stroke-width="8" stroke-linecap="round"/>
    <path d="M0 46 L${front ? 22 : 18} 54 M0 46 L${front ? 12 : 9} 58 M0 46 L-11 52"
      stroke="${leg}" stroke-width="5" stroke-linecap="round" fill="none"/>`;

  return `
<svg class="hen" viewBox="0 0 360 330" role="img" aria-label="${label}" overflow="visible">
  <defs>
    <linearGradient id="${id}-body" x1="0" y1="0" x2="0.15" y2="1">
      <stop offset="0" stop-color="${breed.light}"/>
      <stop offset="0.45" stop-color="${breed.plumage}"/>
      <stop offset="1" stop-color="${breed.dark}"/>
    </linearGradient>
    <linearGradient id="${id}-tail" x1="1" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="${breed.plumage}"/>
      <stop offset="1" stop-color="${breed.dark}"/>
    </linearGradient>
    <radialGradient id="${id}-head" cx="0.4" cy="0.3" r="0.8">
      <stop offset="0" stop-color="${breed.light}"/>
      <stop offset="1" stop-color="${breed.plumage}"/>
    </radialGradient>
    <pattern id="${id}-scale" width="14" height="11" patternUnits="userSpaceOnUse">
      <path d="M0 11 Q7 1 14 11" fill="none" stroke="${breed.dark}" stroke-width="1.3" opacity="0.32"/>
    </pattern>
  </defs>

  <g class="leg-back" transform="translate(178 264)">${legPath(false)}</g>
  <g class="leg-front" transform="translate(222 264)">${legPath(true)}</g>

  <g class="hen-body">
    <g class="hen-tail">
      <path d="M96 190 C60 178 40 150 34 116 C60 140 88 152 118 158 Z" fill="url(#${id}-tail)"/>
      <path d="M100 176 C70 150 50 110 56 64 C78 96 100 118 126 132 Z" fill="url(#${id}-tail)"/>
      <path d="M108 168 C88 132 84 96 98 58 C110 96 128 122 150 136 Z" fill="${breed.dark}" opacity="0.85"/>
    </g>

    <path d="M262 128 C300 140 318 185 300 225 C284 262 236 280 186 278 C132 276 96 252 84 212 C76 184 84 150 104 134 C140 150 170 150 205 140 C228 134 246 126 262 128 Z"
      fill="url(#${id}-body)"/>
    <path d="M262 128 C300 140 318 185 300 225 C284 262 236 280 186 278 C132 276 96 252 84 212 C76 184 84 150 104 134 C140 150 170 150 205 140 C228 134 246 126 262 128 Z"
      fill="url(#${id}-scale)"/>

    <path d="M150 190 C180 168 236 166 266 196 C256 226 214 246 166 242 C140 236 128 212 150 190 Z"
      fill="${breed.plumage}" stroke="${breed.dark}" stroke-opacity="0.35" stroke-width="1.5"/>
    <path d="M168 207 C196 198 228 200 252 210 M164 223 C192 216 222 218 242 227 M170 236 C190 232 210 232 226 236"
      fill="none" stroke="${breed.dark}" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>

    <g class="hen-head">
      <path d="M226 160 C228 124 240 96 260 82 C280 68 306 72 318 90 C328 106 324 122 314 136 C306 152 300 170 296 190 C272 186 244 176 226 160 Z"
        fill="url(#${id}-head)"/>
      <path d="M238 150 C246 140 254 136 262 136 M246 166 C256 154 266 150 276 150 M258 178 C266 168 276 164 286 164"
        fill="none" stroke="${breed.dark}" stroke-opacity="0.3" stroke-width="2" stroke-linecap="round"/>
      <path d="M276 80 C272 68 280 58 288 66 C288 52 300 50 302 62 C306 50 318 54 314 68 C324 64 328 76 318 82 C306 78 290 78 276 80 Z"
        fill="${comb}"/>
      <path d="M320 96 C330 98 338 102 342 106 C334 110 326 112 318 112 Z" fill="#E8B04A"/>
      <path d="M318 104 L340 106" stroke="#B9812A" stroke-width="1"/>
      <path d="M316 114 C326 118 326 136 315 137 C305 136 306 118 316 114 Z" fill="${comb}"/>
      <ellipse cx="296" cy="111" rx="5" ry="4" fill="${comb}" opacity="0.55"/>
      <circle cx="306" cy="96" r="4.2" fill="#24140A"/>
      <circle cx="307.4" cy="94.6" r="1.3" fill="#FFF7E6"/>
    </g>
  </g>
</svg>`;
}

/** Sets the walk-cycle pose. phase is in radians; amount 0..1 scales the stride. */
export function walkPose(root: Element, phase: number, amount = 1) {
  const swing = Math.sin(phase) * 26 * amount;
  const back = root.querySelector<SVGGElement>(".leg-back");
  const front = root.querySelector<SVGGElement>(".leg-front");
  const head = root.querySelector<SVGGElement>(".hen-head");
  back?.setAttribute("transform", `translate(178 264) rotate(${swing})`);
  front?.setAttribute("transform", `translate(222 264) rotate(${-swing})`);
  head?.setAttribute("transform", `translate(${Math.max(0, Math.sin(phase * 2)) * 6 * amount} ${Math.abs(Math.sin(phase)) * -3 * amount})`);
}
