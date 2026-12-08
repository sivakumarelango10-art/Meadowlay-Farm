import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { initCart } from "./cart";
import { dustField, magnetic, pointerParallax, splitChars, strawBurst } from "./vfx";

import arrowRight from "@phosphor-icons/core/assets/regular/arrow-right.svg?raw";
import arrowUp from "@phosphor-icons/core/assets/regular/arrow-up.svg?raw";
import plus from "@phosphor-icons/core/assets/regular/plus.svg?raw";
import minus from "@phosphor-icons/core/assets/regular/minus.svg?raw";
import check from "@phosphor-icons/core/assets/regular/check.svg?raw";
import xIcon from "@phosphor-icons/core/assets/regular/x.svg?raw";

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];

export const ICONS: Record<string, string> = { "arrow-right": arrowRight, "arrow-up": arrowUp, plus, minus, check, x: xIcon };
export function paintIcons(root: ParentNode = document) {
  $$("[data-icon]", root).forEach((el) => {
    if (!el.firstElementChild) el.innerHTML = ICONS[el.dataset.icon!] ?? "";
    el.setAttribute("aria-hidden", "true");
  });
}

/**
 * The hen cards still use single photographs, so their walk is sold the way the eye reads it from a distance:
 * the body rises on each step and rocks a little from foot to foot.
 */
function stepPose(el: Element, phase: number, amount: number) {
  gsap.set(el, { y: -Math.abs(Math.sin(phase)) * 7 * amount, rotation: Math.sin(phase) * 1.8 * amount });
}

/**
 * The hero and footer hen is real footage: one full stride (32 frames) cut from a 4K clip, plus a standing frame.
 * Frames are picked from the distance she has travelled, so her feet stay planted instead of sliding.
 */
const STRIDE_FRAMES = 32;
const SPRITE_COLS = 8;
const SPRITE_ROWS = 5;
const FEET_TOGETHER = 28; // the stride frame she comes to rest on
function setHenFrame(el: HTMLElement, frame: number) {
  const c = frame % SPRITE_COLS;
  const r = Math.floor(frame / SPRITE_COLS);
  el.style.backgroundPosition = `${(c / (SPRITE_COLS - 1)) * 100}% ${(r / (SPRITE_ROWS - 1)) * 100}%`;
}
/** `dist` is how far she still has to go (0 = arrived), `stride` the distance covered by one full stride. */
function walkHen(el: HTMLElement, dist: number, stride: number) {
  const n = Math.floor((dist / stride) * STRIDE_FRAMES);
  setHenFrame(el, 1 + ((((FEET_TOGETHER - 1 - n) % STRIDE_FRAMES) + STRIDE_FRAMES) % STRIDE_FRAMES));
}

/* ------------------------------------------------------------------ build */

// The farm: one card per bird
type Bird = { name: string; breed: string; photo: string; egg: "brown" | "white" | null; eggLabel: string; fact: string; tint: string };
const BIRDS: Bird[] = [
  { name: "Marigold", breed: "Rhode Island Red", photo: "breed-red", egg: "brown", eggLabel: "Brown eggs", fact: "First out of the coop every morning and last back in.", tint: "#F2DCC3" },
  { name: "Pip", breed: "White Leghorn", photo: "breed-white", egg: "white", eggLabel: "White eggs", fact: "Lays almost every day and tells the whole yard about it.", tint: "#DFE6D6" },
  { name: "Dorothy", breed: "Buff Orpington", photo: "breed-buff", egg: "brown", eggLabel: "Light brown eggs", fact: "Would rather sit on a nest than leave it. We let her.", tint: "#F4E4BC" },
  { name: "Juniper", breed: "Australorp", photo: "breed-black", egg: "brown", eggLabel: "Brown eggs", fact: "A green sheen in the sun and the calmest bird on the farm.", tint: "#D9E0CC" },
  { name: "Big Red", breed: "Rhode Island Red rooster", photo: "breed-rooster", egg: null, eggLabel: "No eggs", fact: "Crows at 5:40 every morning, half an hour before anyone asked him to.", tint: "#EBD3C0" },
];
const track = $("[data-hens-track]");
BIRDS.forEach((b) => {
  const card = document.createElement("article");
  card.className = "hen-card";
  card.style.setProperty("--tint", b.tint);
  const chip = b.egg
    ? `<span class="egg-chip"><img src="/img/egg-${b.egg}-sm.webp" alt="" width="120" height="160" />${b.eggLabel}</span>`
    : `<span class="egg-chip">${b.eggLabel}</span>`;
  card.innerHTML = `
    <div class="hen-card-art"><img class="hen-card-photo" src="/img/${b.photo}.webp" alt="${b.name}, a ${b.breed}" loading="lazy" /></div>
    <div class="hen-card-body">
      <div class="hen-card-top"><h3>${b.name}</h3>${chip}</div>
      <p class="breed">${b.breed}</p>
      <p class="fact">${b.fact}</p>
    </div>`;
  track.appendChild(card);
});
const cardPhotos = $$(".hen-card-photo");

// Order: eggs that drop into each carton
$$("[data-cartons]").forEach((art) => {
  const shell = art.dataset.shell!;
  const drop = $(".drop", art);
  drop.innerHTML = Array.from({ length: 3 * Number(art.dataset.cartons) }, (_, i) =>
    `<img class="drop-egg" style="--i:${i}" src="/img/egg-${shell}-sm.webp" alt="" width="120" height="160" />`,
  ).join("");
});

// Split text
$$("[data-words]").forEach((el) => {
  el.innerHTML = el.textContent!.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
});
const wordmark = $("[data-wordmark]");
wordmark.innerHTML = [...wordmark.textContent!].map((c) => `<span class="ch">${c === " " ? "&nbsp;" : c}</span>`).join("");

paintIcons();

// Size the footer wordmark so it spans the footer exactly.
function fitWordmark() {
  wordmark.style.fontSize = "100px";
  const avail = wordmark.parentElement!.clientWidth - parseFloat(getComputedStyle(wordmark.parentElement!).paddingLeft) * 2;
  wordmark.style.fontSize = `${Math.floor((100 * avail) / wordmark.scrollWidth * 0.99)}px`;
}
fitWordmark();
document.fonts.ready.then(() => { fitWordmark(); ScrollTrigger.refresh(); });
window.addEventListener("resize", fitWordmark);

/* ------------------------------------------------------------------ cart */

const toast = $("[data-toast]");
let toastTimer = 0;
function showToast(msg: string) {
  toast.textContent = msg;
  toast.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-on"), 2400);
}

let lenis: Lenis | null = null;
const cart = initCart({
  onOpen: () => lenis?.stop(),
  onClose: () => lenis?.start(),
  onCountChange: (count) => {
    const badge = $("[data-cart-count]");
    badge.hidden = count === 0;
    badge.textContent = String(count);
    $("[data-cart-label]").textContent = count === 0 ? "Order eggs" : "Cart";
    if (count > 0) gsap.fromTo(badge, { scale: 0.6 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
  },
  paintIcons,
});

/* ------------------------------------------------------------------ nav + anchors */

// The story starts with the hen walking onto an empty page, so always open at the top.
// ScrollTrigger keeps its own scroll memory and reapplies it on refresh; clear both it and the browser's.
ScrollTrigger.clearScrollMemory("manual");
if (!location.hash) window.scrollTo(0, 0);

const nav = $("[data-nav]");
const navState = (self: ScrollTrigger) => nav.classList.toggle("is-scrolled", self.scroll() > 12);
ScrollTrigger.create({ start: 0, end: "max", onUpdate: navState, onRefresh: navState });

document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href")!;
  const target = id === "#top" ? document.body : document.querySelector(id);
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target as HTMLElement, { offset: id === "#top" ? 0 : -8, duration: 1.4 });
  else (target as HTMLElement).scrollIntoView({ behavior: "auto" });
  if (id !== "#top") history.replaceState(null, "", id);
});

/* ------------------------------------------------------------------ products */

let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Eggs fall into the carton while it rises into place; each egg vanishes into its cup as it lands. */
function fillCarton(art: Element) {
  const stack = $(".carton-stack", art);
  const eggs = $$(".drop-egg", art);
  const tl = gsap.timeline();
  tl.fromTo(stack, { y: 46, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: "expo.out" }, 0);
  eggs.forEach((egg, i) => {
    const land = 0.25 + i * 0.09;
    tl.fromTo(egg, { y: -gsap.utils.random(180, 300), x: gsap.utils.random(-30, 30), rotation: gsap.utils.random(-60, 60), opacity: 1, scale: 1 }, {
      y: 0, x: 0, rotation: 0, duration: 0.55, ease: "power2.in",
    }, land - 0.4)
      .to(egg, { opacity: 0, scale: 0.7, duration: 0.12, ease: "none" }, land + 0.15);
  });
  return tl;
}

$$("[data-product]").forEach((product) => {
  const name = Number(product.dataset.size) === 12 ? "A dozen" : "Two dozen";
  $$(".variant", product).forEach((variant) => {
    const shell = variant.dataset.shell!;
    const btn = $<HTMLButtonElement>("[data-add]", variant);
    const label = $("[data-add-label]", btn);
    const icon = $("[data-icon]", btn);
    let resetTimer = 0;
    btn.addEventListener("click", () => {
      cart.add({ id: `${product.dataset.product}-${shell}`, name, shell, price: Number(product.dataset.price) });
      label.textContent = "Added";
      icon.innerHTML = ICONS.check;
      btn.classList.add("is-added");
      showToast(`${name} ${shell} eggs added to your cart`);
      if (!reduceMotion) fillCarton($("[data-cartons]", variant));
      clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        label.textContent = "Add to cart";
        icon.innerHTML = ICONS.plus;
        btn.classList.remove("is-added");
      }, 1800);
    });
  });
});

/* ------------------------------------------------------------------ journey (state, not motion) */

const steps = $$("[data-step]");
const vigs = $$("[data-vig]");
function setStep(i: number) {
  steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
  vigs.forEach((v, j) => v.classList.toggle("is-on", j === i));
}
setStep(0);
ScrollTrigger.create({
  trigger: "[data-steps]", start: "top 62%", end: "bottom 62%",
  refreshPriority: -1,
  onUpdate: (self) => setStep(Math.min(steps.length - 1, Math.floor(self.progress * steps.length))),
});

/* ------------------------------------------------------------------ particles (built once) */

const burstStraw = strawBurst($("[data-straw-burst]"));

/* ------------------------------------------------------------------ motion */

const mm = gsap.matchMedia();

mm.add(
  { desktop: "(min-width: 901px)", mobile: "(max-width: 900px)", reduce: "(prefers-reduced-motion: reduce)" },
  (ctx) => {
    const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
    reduceMotion = reduce;

    if (reduce) {
      // Final states, no smooth scroll, no pinning.
      gsap.set("[data-hen-shift]", { xPercent: 52 });
      gsap.set("[data-scene-egg]", { scale: 1, opacity: 1 });
      gsap.set("[data-hero-stamp]", { opacity: 1 });
      gsap.set("[data-rail]", { scaleY: 1 });
      gsap.set("[data-footer-hen]", { x: 40 });
      $$<HTMLElement>(".hen-sprite").forEach((el) => setHenFrame(el, 0));
      return;
    }

    lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    /* --- Hero: the page opens on an empty nest, then she walks in --- */
    const walker = $("[data-hen-walk]");
    const scene = $("[data-scene]");
    const bob = $("[data-hen-bob]");
    const photo = $<HTMLElement>("[data-hen-photo]");
    gsap.set([bob, photo], { transformOrigin: "50% 100%" });
    // one full stride covers a little under her own width
    const stride = () => walker.offsetWidth * 0.85;
    walkHen(photo, scene.getBoundingClientRect().right + 80, stride());
    gsap.set("[data-scene-egg]", { scale: 0, opacity: 0, transformOrigin: "50% 100%" });
    gsap.set("[data-hero-stamp]", { opacity: 0, y: 10 });

    const startX = -(scene.getBoundingClientRect().right + 80);
    gsap.timeline({ delay: 0.25 })
      .fromTo(walker, { x: startX }, {
        x: 0, duration: 3.6, ease: "power1.out",
        onUpdate: () => walkHen(photo, -Number(gsap.getProperty(walker, "x")), stride()),
      })
      .fromTo(nav, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out" }, 0.9)
      .fromTo(".hero-title .line", { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.12 }, 1.5)
      .fromTo("[data-hero-fade]", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.1 }, 2.0);

    /* --- Hero: scroll to sit, lay, and step aside --- */
    const aside = { s: 0 };
    const shift = $("[data-hen-shift]");
    const heroTl = gsap.timeline({
      scrollTrigger: { trigger: "[data-hero]", start: "top top", end: desktop ? "+=160%" : "+=120%", pin: true, scrub: 0.7 },
    })
      // she settles down into the straw: the front of the nest swallows her legs
      .to(bob, { yPercent: 15, scaleY: 0.965, duration: 1, ease: "power2.inOut" })
      .to(photo, { rotation: -2.2, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 3 }, ">0.15")
      .addLabel("lay", ">0.1")
      .to("[data-scene-egg]", { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2.2)" }, "lay")
      .fromTo("[data-lay-glow]", { scale: 0.3, opacity: 0 }, { keyframes: [{ scale: 1.2, opacity: 1, duration: 0.3 }, { scale: 1.8, opacity: 0, duration: 0.6 }] }, "lay")
      .to(bob, { yPercent: 0, scaleY: 1, duration: 0.6, ease: "power2.out" }, "lay+=0.35")
      .to(aside, {
        s: 1, duration: 1.4, ease: "power1.inOut",
        onUpdate: () => {
          gsap.set(shift, { xPercent: aside.s * 52 });
          walkHen(photo, (1 - aside.s) * shift.offsetWidth * 0.52, stride() * 0.6);
        },
      }, ">-0.1")
      .to("[data-hero-stamp]", { opacity: 1, y: 0, duration: 0.5 }, "<0.6")
      .to({}, { duration: 0.6 });
    burstStraw(heroTl, "lay");

    // Hero recedes as the next chapter slides over it.
    gsap.to([".hero-copy", "[data-scene]"], {
      y: -70, scale: 0.93, opacity: 0.25, ease: "none", stagger: 0.04,
      scrollTrigger: { trigger: "[data-eggs]", start: "top bottom", end: "top 20%", scrub: true },
    });

    const stopDust = dustField($<HTMLCanvasElement>("[data-dust]"), $("[data-hero]"));
    const stopParallax = pointerParallax($("[data-hero]"), [
      [$("[data-nest-back]"), 8], [$("[data-nest-front]"), 18], [$("[data-scene-egg]"), 12],
      [$(".hero-copy"), -10], [$("[data-dust]"), -26],
    ]);
    const stopMagnetic = magnetic($$(".btn"));

    /* --- White or brown: two real eggs slide together into one, half and half --- */
    const brown = $("[data-egg-brown]");
    const white = $("[data-egg-white]");
    const brownImg = $(".egg-photo img", brown);
    const whiteImg = $(".egg-photo img", white);
    const stage = $(".eggs-stage");
    // where the two meet: a little right of centre, as in the reference
    const meet = () => stage.getBoundingClientRect().left + stage.clientWidth * (desktop ? 0.6 : 0.5);
    const centre = (el: Element) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
    let bx = 0, wx = 0;
    const measure = () => {
      gsap.set([brown, white], { x: 0 });
      bx = meet() - centre(brown);
      wx = meet() - centre(white);
    };

    const eggsTl = gsap.timeline({
      scrollTrigger: {
        trigger: "[data-eggs]", start: "top top", end: "+=170%", pin: true, scrub: 0.8, invalidateOnRefresh: true,
        onRefreshInit: measure,
      },
    });
    measure();
    eggsTl
      .fromTo("[data-eggs-line2]", { yPercent: 110 }, { yPercent: 0, duration: 0.6 }, 0)
      .to(".egg-fig figcaption", { opacity: 0, y: 10, duration: 0.4 }, 0.25)
      .to(brown, { x: () => bx, duration: 1, ease: "power2.inOut" }, 0.2)
      .to(white, { x: () => wx, duration: 1, ease: "power2.inOut" }, 0.2)
      .fromTo(brownImg, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 50% 0% 0%)", duration: 0.45, ease: "power1.inOut" }, 0.72)
      .fromTo(whiteImg, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 50%)", duration: 0.45, ease: "power1.inOut" }, 0.72)
      .fromTo("[data-words] .w", { opacity: 0.14 }, { opacity: 1, duration: 0.3, stagger: 0.05 }, 1.1)
      .to({}, { duration: 0.4 });

    /* --- The farm: horizontal pan; the birds step with scroll speed --- */
    let henStride = 0;
    let henPhase = 0;
    let skew = 0;
    const skewTo = gsap.quickTo(".hen-card", "skewX", { duration: 0.5, ease: "power3.out" });
    gsap.set(cardPhotos, { transformOrigin: "50% 100%" });
    if (desktop) {
      const distance = () => track.scrollWidth - window.innerWidth;
      const pan = gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: {
          trigger: "[data-hens]", start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: (self) => {
            const v = self.getVelocity();
            henStride = Math.min(1, Math.abs(v) / 500);
            henPhase = self.progress * 46;
            skew = gsap.utils.clamp(-7, 7, -v / 260);
          },
        },
      });
      $$(".hen-card").forEach((card) => {
        gsap.fromTo($(".hen-card-art", card), { xPercent: 12 }, {
          xPercent: -12, ease: "none",
          scrollTrigger: { trigger: card, containerAnimation: pan, start: "left right", end: "right left", scrub: true },
        });
      });
    }
    const henTick = () => {
      if (Math.abs(skew) > 0.02) { skew *= 0.88; skewTo(skew); }
      if (henStride < 0.01) return;
      henStride *= 0.92;
      cardPhotos.forEach((p, i) => stepPose(p, henPhase + i * 0.9, henStride));
    };
    gsap.ticker.add(henTick);

    /* --- Pasture tint while the flock is on screen --- */
    const tint = (on: boolean) => gsap.to("body", { backgroundColor: on ? "#EDF0DE" : "#FBF6EA", duration: 0.9, ease: "power2.out", overwrite: true });
    ScrollTrigger.create({
      trigger: "[data-hens]", start: "top 55%", end: "bottom 45%",
      onEnter: () => tint(true), onEnterBack: () => tint(true), onLeave: () => tint(false), onLeaveBack: () => tint(false),
    });

    /* --- Order: eggs drop into the cartons as they arrive --- */
    $$("[data-cartons]").forEach((art, i) => {
      gsap.set($(".carton-stack", art), { opacity: 0 });
      ScrollTrigger.create({ trigger: art, start: "top 78%", once: true, onEnter: () => fillCarton(art).delay((i % 2) * 0.18) });
    });
    $$(".product").forEach((p) => {
      gsap.fromTo(p, { y: 70 }, { y: 0, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "top 55%", scrub: true } });
    });
    [".hens-head h2", ".order-title", ".journey-title"].forEach((sel) => {
      const el = $(sel);
      gsap.fromTo(splitChars(el), { yPercent: 115, rotation: 8 }, {
        yPercent: 0, rotation: 0, ease: "power3.out", stagger: 0.025,
        scrollTrigger: { trigger: el, start: "top 92%", end: "top 58%", scrub: 0.6 },
      });
    });

    /* --- Journey: rail fills with scroll --- */
    gsap.fromTo("[data-rail]", { scaleY: 0 }, {
      scaleY: 1, ease: "none",
      scrollTrigger: { trigger: "[data-steps]", start: "top 62%", end: "bottom 62%", scrub: true },
    });
    gsap.fromTo(".journey", { clipPath: "inset(0% 6% 0% 6% round 56px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
      scrollTrigger: { trigger: ".journey", start: "top bottom", end: "top top", scrub: true },
    });

    gsap.to("[data-progress]", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

    /* --- Footer: she walks the straw, wordmark rises --- */
    const fHen = $<HTMLElement>("[data-footer-hen]");
    const fEnd = () => $(".footer-walk").clientWidth * 0.62;
    gsap.fromTo(fHen, { x: -180 }, {
      x: fEnd, ease: "none",
      onUpdate: () => walkHen(fHen, fEnd() - Number(gsap.getProperty(fHen, "x")), fHen.offsetWidth * 0.85),
      scrollTrigger: { trigger: "[data-footer]", start: "top bottom", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
    });
    gsap.fromTo("[data-wordmark] .ch", { yPercent: 105 }, {
      yPercent: 0, ease: "power2.out", stagger: 0.04,
      scrollTrigger: { trigger: "[data-wordmark]", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
    });

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.remove(henTick);
      stopDust(); stopParallax(); stopMagnetic();
      lenis?.destroy();
      lenis = null;
    };
  },
);

window.addEventListener("load", () => {
  if (!location.hash) { lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0); }
  ScrollTrigger.clearScrollMemory("manual");
  ScrollTrigger.refresh();
});
