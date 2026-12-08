// Visual effects layer: sunlit dust, straw particles,
// magnetic buttons, split-text reveals. Everything here is skipped under reduced motion.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const rand = (a: number, b: number) => a + Math.random() * (b - a);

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
