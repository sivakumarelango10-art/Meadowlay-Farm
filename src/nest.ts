// Straw nest built from seeded random strands, split into a back layer
// (behind the hen and egg) and a front lip (in front of them).

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const STRAW = ["#C99A45", "#DDB467", "#B4823A", "#E8C98A", "#A8783A", "#F0D9A4"];

function strands(rand: () => number, count: number, cy: number, ry: number, rx: number) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    const x = 200 + Math.cos(a) * rx * r;
    const y = cy + Math.sin(a) * ry * r;
    const len = 26 + rand() * 54;
    const ang = (rand() - 0.5) * 0.9 + (rand() < 0.5 ? 0 : Math.PI);
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len * 0.35;
    const cx = (x + x2) / 2 + (rand() - 0.5) * 24;
    const cyy = (y + y2) / 2 - rand() * 14;
    const w = (0.9 + rand() * 1.8).toFixed(2);
    const c = STRAW[Math.floor(rand() * STRAW.length)];
    out += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cyy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`;
  }
  return out;
}

export function nestLayers(seed = 7, density = 1): { back: string; front: string } {
  const rand = rng(seed);
  const back = `
<svg class="nest nest-back" viewBox="0 0 400 130" aria-hidden="true" overflow="visible">
  <ellipse cx="200" cy="74" rx="168" ry="30" fill="#8A6430" opacity="0.45"/>
  <g fill="none" stroke-linecap="round">${strands(rand, Math.round(170 * density), 66, 26, 170)}</g>
</svg>`;
  const front = `
<svg class="nest nest-front" viewBox="0 0 400 130" aria-hidden="true" overflow="visible">
  <g fill="none" stroke-linecap="round">${strands(rand, Math.round(150 * density), 96, 18, 182)}</g>
</svg>`;
  return { back, front };
}
