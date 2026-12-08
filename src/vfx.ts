// Visual effects layer: intro crack, sunlit dust, straw and shell particles,
// magnetic buttons, split-text reveals. Everything here is skipped under reduced motion.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/* ---------------------------------------------------------------- zigzag shell halves */

const ZIG = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((y, i) => [i % 2 ? 53 : 47, y]);
const pct = (pts: number[][]) => pts.map(([x, y]) => `${x}% ${y}%`).join(", ");
export const SHELL = {
  leftFull: `polygon(0% 0%, ${pct(ZIG.map(([, y]) => [100, y]))}, 0% 100%)`,
  leftHalf: `polygon(0% 0%, ${pct(ZIG)}, 0% 100%)`,
  rightFull: `polygon(${pct(ZIG.map(([, y]) => [0, y]))}, 100% 100%, 100% 0%)`,
  rightHalf: `polygon(${pct(ZIG)}, 100% 100%, 100% 0%)`,
};

/* ---------------------------------------------------------------- intro: an egg cracks open on the page */

export function playIntro(onDone: () => void) {
  const intro = document.querySelector<HTMLElement>("[data-intro]");
  if (!intro) return onDone();
  const [l, r] = intro.querySelectorAll<HTMLElement>(".intro-half");
  const yolk = intro.querySelector<HTMLElement>(".intro-yolk")!;
  gsap.set(l, { clipPath: SHELL.leftHalf });
  gsap.set(r, { clipPath: SHELL.rightHalf });

  gsap.timeline({ onComplete: () => { intro.remove(); } })
    .from(".intro-egg", { scale: 0.6, opacity: 0, duration: 0.5, ease: "back.out(2)" })
    .to(".intro-egg", { rotation: 7, duration: 0.09, yoyo: true, repeat: 5, ease: "sine.inOut", transformOrigin: "50% 90%" }, "+=0.05")
    .to(l, { xPercent: -70, rotation: -28, duration: 0.7, ease: "expo.out" }, "crack")
    .to(r, { xPercent: 70, rotation: 28, duration: 0.7, ease: "expo.out" }, "crack")
    .fromTo(yolk, { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(2.4)" }, "crack+=0.05")
    .to(yolk, { scale: 60, duration: 0.8, ease: "expo.in" }, "crack+=0.45")
    .to([l, r], { opacity: 0, scale: 0.8, duration: 0.4, ease: "power2.in" }, "crack+=0.5")
    .add(onDone, "crack+=1.05")
    .to(intro, { opacity: 0, duration: 0.45, ease: "power2.out" }, "crack+=1.05");
}

/* ---------------------------------------------------------------- sunlit dust motes (canvas) */

export function dustField(canvas: HTMLCanvasElement, area: HTMLElement) {
  const ctx = canvas.getContext("2d")!;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let w = 0, h = 0;
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), r: rand(0.6, 2.4), s: rand(0.004, 0.018), a: rand(0.15, 0.6), p: rand(0, Math.PI * 2),
  }));
  const size = () => {
    w = area.clientWidth; h = area.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  window.addEventListener("resize", size);

  let active = true;
  let drift = 0;
  ScrollTrigger.create({ trigger: area, start: "top bottom", end: "bottom top", onToggle: (s) => (active = s.isActive), onUpdate: (s) => (drift = s.getVelocity() / 4000) });
  const tick = (t: number) => {
    if (!active) return;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const m of motes) {
      m.y -= m.s * 0.02 + drift * 0.002;
      m.x += Math.sin(t * 0.5 + m.p) * 0.0003;
      if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
      if (m.y > 1.05) m.y = -0.05;
      const tw = 0.6 + 0.4 * Math.sin(t * 2 + m.p);
      const x = m.x * w, y = m.y * h, r = m.r * 3;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255, 214, 120, ${m.a * tw})`);
      g.addColorStop(1, "rgba(255, 214, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  };
  gsap.ticker.add(tick);
  return () => { gsap.ticker.remove(tick); window.removeEventListener("resize", size); };
}

/* ---------------------------------------------------------------- particles, built once and driven by a timeline */

const STRAW = ["#C99A45", "#DDB467", "#B4823A", "#E8C98A"];

/** Straw bits that flick out of the nest. Returns a function that adds the burst to a timeline. */
export function strawBurst(host: HTMLElement, count = 18) {
  const bits = Array.from({ length: count }, () => {
    const b = document.createElement("i");
    b.className = "straw-bit";
    b.style.background = STRAW[Math.floor(Math.random() * STRAW.length)];
    b.style.width = `${rand(10, 26)}px`;
    host.appendChild(b);
    return b;
  });
  gsap.set(bits, { opacity: 0, rotation: () => rand(0, 180) });
  return (tl: gsap.core.Timeline, at: string | number) => {
    bits.forEach((b) => {
      const dx = rand(-160, 160), up = rand(40, 140), fall = rand(30, 90);
      tl.fromTo(b, { x: 0, y: 0, opacity: 0 }, {
        keyframes: [
          { x: dx * 0.6, y: -up, opacity: 1, rotation: `+=${rand(-160, 160)}`, duration: 0.35, ease: "power2.out" },
          { x: dx, y: fall, opacity: 0, rotation: `+=${rand(-120, 120)}`, duration: 0.45, ease: "power1.in" },
        ],
      }, at);
    });
  };
}

/** Shell fragments for the crack. Brown on the left, white on the right. */
export function shellShards(host: HTMLElement, count = 14) {
  const shards = Array.from({ length: count }, (_, i) => {
    const s = document.createElement("i");
    s.className = `shard ${i % 2 ? "shard--white" : "shard--brown"}`;
    const n = 3 + Math.floor(Math.random() * 3);
    s.style.clipPath = `polygon(${Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2 + rand(-0.3, 0.3);
      const r = rand(30, 50);
      return `${50 + Math.cos(a) * r}% ${50 + Math.sin(a) * r}%`;
    }).join(", ")})`;
    s.style.width = s.style.height = `${rand(8, 20)}px`;
    host.appendChild(s);
    return s;
  });
  gsap.set(shards, { opacity: 0 });
  return (tl: gsap.core.Timeline, at: string | number) => {
    shards.forEach((s, i) => {
      const dir = i % 2 ? 1 : -1;
      tl.fromTo(s, { x: 0, y: 0, opacity: 0, rotation: 0, scale: 1 }, {
        keyframes: [
          { x: dir * rand(40, 140), y: rand(-160, -40), opacity: 1, rotation: rand(-200, 200), duration: 0.4, ease: "power2.out" },
          { x: `+=${dir * rand(20, 80)}`, y: rand(60, 180), opacity: 0, scale: 0.6, rotation: `+=${rand(-120, 120)}`, duration: 0.6, ease: "power1.in" },
        ],
      }, at);
    });
  };
}

/* ---------------------------------------------------------------- pointer physics */

export function magnetic(els: HTMLElement[], strength = 0.28) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const offs = els.map((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => { gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" }); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); gsap.set(el, { x: 0, y: 0 }); };
  });
  return () => offs.forEach((f) => f());
}

/** Depth parallax: each layer follows the pointer by its own amount. */
export function pointerParallax(area: HTMLElement, layers: [HTMLElement | null, number][]) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const tos = layers.filter(([el]) => el).map(([el, depth]) => ({
    x: gsap.quickTo(el!, "x", { duration: 1.2, ease: "power3.out" }),
    y: gsap.quickTo(el!, "y", { duration: 1.2, ease: "power3.out" }),
    depth,
  }));
  const move = (e: PointerEvent) => {
    const r = area.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    tos.forEach((t) => { t.x(nx * t.depth); t.y(ny * t.depth * 0.6); });
  };
  area.addEventListener("pointermove", move);
  return () => area.removeEventListener("pointermove", move);
}

/* ---------------------------------------------------------------- split text */

/** Wraps each word in a mask and each character in a span. Keeps an aria-label with the full text. */
export function splitChars(el: HTMLElement) {
  if (el.dataset.split) return [...el.querySelectorAll<HTMLElement>(".ch")];
  const text = el.textContent!.trim();
  el.setAttribute("aria-label", text);
  el.innerHTML = text.split(/\s+/).map((word) =>
    `<span class="word" aria-hidden="true">${[...word].map((c) => `<span class="ch">${c}</span>`).join("")}</span>`,
  ).join(" ");
  el.dataset.split = "1";
  return [...el.querySelectorAll<HTMLElement>(".ch")];
}
