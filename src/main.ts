import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { BREEDS, henSVG, walkPose, type Breed } from "./hen";
import { nestLayers } from "./nest";
import { initCart } from "./cart";
import { SHELL, dustField, magnetic, playIntro, pointerParallax, shellShards, splitChars, strawBurst } from "./vfx";

import arrowRight from "@phosphor-icons/core/assets/regular/arrow-right.svg?raw";
import arrowUp from "@phosphor-icons/core/assets/regular/arrow-up.svg?raw";
import plus from "@phosphor-icons/core/assets/regular/plus.svg?raw";
import minus from "@phosphor-icons/core/assets/regular/minus.svg?raw";
import check from "@phosphor-icons/core/assets/regular/check.svg?raw";
import xIcon from "@phosphor-icons/core/assets/regular/x.svg?raw";
import playIcon from "@phosphor-icons/core/assets/regular/play.svg?raw";
import pauseIcon from "@phosphor-icons/core/assets/regular/pause.svg?raw";

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];

export const ICONS: Record<string, string> = { "arrow-right": arrowRight, "arrow-up": arrowUp, plus, minus, check, x: xIcon, play: playIcon, pause: pauseIcon };
export function paintIcons(root: ParentNode = document) {
  $$("[data-icon]", root).forEach((el) => {
    if (!el.firstElementChild) el.innerHTML = ICONS[el.dataset.icon!] ?? "";
    el.setAttribute("aria-hidden", "true");
  });
}

/* ------------------------------------------------------------------ build */

// Hero scene
const heroNest = nestLayers(11);
$("[data-nest-back]").innerHTML = heroNest.back;
$("[data-nest-front]").innerHTML = heroNest.front;
$("[data-hen-shift]").innerHTML = henSVG(BREEDS.red, "A Rhode Island Red hen");
const heroHen = $("[data-hen-shift] .hen");

// Hens
const HENS: { name: string; breed: string; colors: Breed; egg: "brown" | "white"; eggLabel: string; fact: string; tint: string }[] = [
  { name: "Marigold", breed: "Rhode Island Red", colors: BREEDS.red, egg: "brown", eggLabel: "Brown eggs", fact: "First out of the coop every morning and last back in.", tint: "#F2DCC3" },
  { name: "Pip", breed: "White Leghorn", colors: BREEDS.white, egg: "white", eggLabel: "White eggs", fact: "Lays almost every day and tells the whole yard about it.", tint: "#DFE6D6" },
  { name: "Dorothy", breed: "Buff Orpington", colors: BREEDS.buff, egg: "brown", eggLabel: "Light brown eggs", fact: "Would rather sit on a nest than leave it. We let her.", tint: "#F4E4BC" },
  { name: "Juniper", breed: "Australorp", colors: BREEDS.black, egg: "brown", eggLabel: "Brown eggs", fact: "A green sheen in the sun and the calmest bird on the farm.", tint: "#D9E0CC" },
];
const track = $("[data-hens-track]");
HENS.forEach((h) => {
  const card = document.createElement("article");
  card.className = "hen-card";
  card.style.setProperty("--tint", h.tint);
  card.innerHTML = `
    <div class="hen-card-art">${henSVG(h.colors, `${h.name}, a ${h.breed}`)}</div>
    <div class="hen-card-body">
      <div class="hen-card-top"><h3>${h.name}</h3><span class="egg-chip"><span class="egg egg--${h.egg}" aria-hidden="true"></span>${h.eggLabel}</span></div>
      <p class="breed">${h.breed}</p>
      <p class="fact">${h.fact}</p>
    </div>`;
  track.appendChild(card);
});
const cardHens = $$<SVGSVGElement>(".hen-card .hen");

// Cartons
function cartonHTML(shell: string) {
  const cups = Array.from({ length: 12 }, () => `<div class="cup"><div class="egg egg--${shell}"></div></div>`).join("");
  return `<div class="carton"><div class="tray"><div class="lid"></div>${cups}</div></div>`;
}
$$("[data-cartons]").forEach((art) => {
  const n = Number(art.dataset.cartons);
  art.innerHTML = `<div class="cartons ${n === 2 ? "cartons--two" : ""}">${Array.from({ length: n }, () => cartonHTML("brown")).join("")}</div>`;
});

// Journey vignette nest
const smallNest = nestLayers(4, 0.6);
$("[data-vig-nest]").innerHTML = `${smallNest.back}<div class="egg egg--brown"></div>${smallNest.front}`;

// Footer hen
$("[data-footer-hen]").innerHTML = henSVG(BREEDS.buff, "");
const footerHen = $("[data-footer-hen] .hen");
footerHen.setAttribute("aria-hidden", "true");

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

const nav = $("[data-nav]");
ScrollTrigger.create({
  start: 0, end: "max",
  onUpdate: (self) => nav.classList.toggle("is-scrolled", self.scroll() > 12),
});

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

function eggsIn(art: Element, immediate = false) {
  const eggs = $$(".cup .egg", art);
  if (immediate) return gsap.set(eggs, { rotationX: -58, z: 0, opacity: 1 });
  return gsap.fromTo(eggs, { rotationX: -58, z: 240, opacity: 0 }, {
    z: 0, opacity: 1, duration: 0.8, ease: "bounce.out",
    stagger: { each: 0.035, from: "random" },
  });
}

let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

$$("[data-product]").forEach((product) => {
  const art = $("[data-cartons]", product);
  const btn = $<HTMLButtonElement>("[data-add]", product);
  const label = $("[data-add-label]", btn);
  const icon = $("[data-icon]", btn);
  let shell = "brown";

  $$<HTMLInputElement>('input[type="radio"]', product).forEach((input) =>
    input.addEventListener("change", () => {
      shell = input.value;
      const eggs = $$(".cup .egg", art);
      const swap = () => eggs.forEach((egg) => { egg.classList.toggle("egg--brown", shell === "brown"); egg.classList.toggle("egg--white", shell === "white"); });
      if (reduceMotion) return swap();
      gsap.timeline()
        .to(eggs, { z: 160, opacity: 0, duration: 0.3, ease: "power2.in", stagger: { each: 0.015, from: "random" } })
        .add(swap)
        .add(() => { eggsIn(art); });
    }),
  );

  let resetTimer = 0;
  btn.addEventListener("click", () => {
    const size = Number(product.dataset.size);
    const name = size === 12 ? "A dozen" : "Two dozen";
    cart.add({ id: `${product.dataset.product}-${shell}`, name, shell, price: Number(product.dataset.price) });
    label.textContent = "Added";
    icon.innerHTML = ICONS.check;
    btn.classList.add("is-added");
    showToast(`${name} ${shell} eggs added to your cart`);
    clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      label.textContent = "Add to cart";
      icon.innerHTML = ICONS.plus;
      btn.classList.remove("is-added");
    }, 1800);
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

/* ------------------------------------------------------------------ demo video */

// Plays only while on screen. A pause from the visitor sticks until they press play again.
// With reduced motion it never starts on its own.
const video = $<HTMLVideoElement>("[data-demo-video]");
const toggle = $<HTMLButtonElement>("[data-demo-toggle]");
const toggleLabel = $("[data-demo-toggle-label]", toggle);
let userPaused = false;
let demoInView = false;

function syncToggle() {
  const playing = !video.paused;
  $("[data-icon]", toggle).innerHTML = playing ? ICONS.pause : ICONS.play;
  toggle.setAttribute("aria-pressed", String(playing));
  toggleLabel.textContent = playing ? "Pause the demo" : "Play the demo";
}
video.addEventListener("play", syncToggle);
video.addEventListener("pause", syncToggle);
toggle.addEventListener("click", () => {
  if (video.paused) {
    userPaused = false;
    video.play().catch(() => syncToggle());
  } else {
    userPaused = true;
    video.pause();
  }
});
ScrollTrigger.create({
  trigger: "[data-demo-frame]", start: "top 85%", end: "bottom 15%",
  refreshPriority: -1,
  onToggle: (self) => {
    demoInView = self.isActive;
    if (demoInView && !userPaused && !reduceMotion) video.play().catch(() => syncToggle());
    if (!demoInView && !video.paused) video.pause();
  },
});

/* ------------------------------------------------------------------ particles (built once) */

const burstStraw = strawBurst($("[data-straw-burst]"));
const burstShards = shellShards($("[data-shards]"));

/* ------------------------------------------------------------------ motion */

const mm = gsap.matchMedia();

mm.add(
  { desktop: "(min-width: 901px)", mobile: "(max-width: 900px)", reduce: "(prefers-reduced-motion: reduce)" },
  (ctx) => {
    const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
    reduceMotion = reduce;

    if (reduce) {
      // Final states, no smooth scroll, no pinning.
      gsap.set(heroHen.querySelector(".hen-body"), { y: 0 });
      gsap.set("[data-hen-shift]", { xPercent: 32 });
      gsap.set("[data-scene-egg]", { scale: 1, opacity: 1 });
      gsap.set("[data-hero-stamp]", { opacity: 1 });
      $$("[data-cartons]").forEach((art) => eggsIn(art, true));
      gsap.set("[data-rail]", { scaleY: 1 });
      gsap.set(footerHen.parentElement, { x: 40 });
      document.querySelector("[data-intro]")?.remove();
      return;
    }

    lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    /* --- Hero: walk in on load --- */
    const walker = $("[data-hen-walk]");
    const scene = $("[data-scene]");
    const body = heroHen.querySelector(".hen-body")!;
    gsap.set("[data-scene-egg]", { scale: 0, opacity: 0, transformOrigin: "50% 100%" });
    gsap.set("[data-hero-stamp]", { opacity: 0, y: 10 });

    const startX = -(scene.getBoundingClientRect().right + 60);
    const intro = gsap.timeline({ paused: true });
    document.documentElement.classList.add("is-intro");
    lenis.stop();
    playIntro(() => {
      document.documentElement.classList.remove("is-intro");
      lenis?.start();
      intro.play();
    });
    intro
      .fromTo(walker, { x: startX }, {
        x: 0, duration: 2.6, ease: "power2.out",
        onUpdate: () => {
          const x = Number(gsap.getProperty(walker, "x"));
          walkPose(heroHen, x / 34, Math.min(1, Math.abs(x) / 90));
        },
      })
      .fromTo(".hero-title .line", { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.12 }, 0.5)
      .fromTo("[data-hero-fade]", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.1 }, 1.0);

    /* --- Hero: scroll to settle, lay, and step aside --- */
    const stride = { s: 0 };
    const shift = $("[data-hen-shift]");
    const heroTl = gsap.timeline({
      scrollTrigger: { trigger: "[data-hero]", start: "top top", end: desktop ? "+=150%" : "+=110%", pin: true, scrub: 0.7 },
    })
      .to(body, { y: 40, duration: 1, ease: "power2.inOut" })
      .to(body, { rotation: -3, svgOrigin: "190 270", duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 3 }, ">0.2")
      .to(body, { y: 0, duration: 0.6, ease: "power2.out" })
      .to(stride, {
        s: 1, duration: 1.4, ease: "power1.inOut",
        onUpdate: () => {
          gsap.set(shift, { xPercent: stride.s * 32 });
          walkPose(heroHen, stride.s * Math.PI * 5, Math.sin(stride.s * Math.PI));
        },
      }, "<0.2")
      .to("[data-scene-egg]", { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2.2)" }, "<0.45")
      .addLabel("lay", "<")
      .fromTo("[data-lay-glow]", { scale: 0.3, opacity: 0 }, { keyframes: [{ scale: 1.2, opacity: 1, duration: 0.3 }, { scale: 1.8, opacity: 0, duration: 0.6 }] }, "lay")
      .to("[data-hero-stamp]", { opacity: 1, y: 0, duration: 0.5 }, "<0.3")
      .to({}, { duration: 0.6 });
    burstStraw(heroTl, "lay");

    // Hero recedes as the next chapter slides over it.
    gsap.to([".hero-copy", "[data-scene]"], {
      y: -70, scale: 0.93, opacity: 0.25, ease: "none", stagger: 0.04,
      scrollTrigger: { trigger: "[data-eggs]", start: "top bottom", end: "top 20%", scrub: true },
    });

    const stopDust = dustField($<HTMLCanvasElement>("[data-dust]"), $("[data-hero]"));
    const stopParallax = pointerParallax($("[data-hero]"), [
      [$("[data-nest-back]"), 10], [$("[data-nest-front]"), 24], [$("[data-hen-shift]"), 16],
      [$(".hero-copy"), -10], [$("[data-dust]"), -26],
    ]);
    const stopMagnetic = magnetic($$(".btn, .demo-toggle"));

    /* --- White or brown: close in, fuse, crack open --- */
    const brown = $("[data-egg-brown]");
    const white = $("[data-egg-white]");
    const { leftFull: brownFull, leftHalf: brownHalf, rightFull: whiteFull, rightHalf: whiteHalf } = SHELL;
    const gap = () => (white.getBoundingClientRect().left - brown.getBoundingClientRect().left) / 2;
    const brownEgg = $(".egg", brown);
    const whiteEgg = $(".egg", white);

    gsap.set(brownEgg, { clipPath: brownFull });
    gsap.set(whiteEgg, { clipPath: whiteFull });
    gsap.set("[data-yolk]", { scale: 0.4, opacity: 0 });
    gsap.set([brown, white], { transformOrigin: "50% 80%" });

    const eggsTl = gsap.timeline({
      scrollTrigger: { trigger: "[data-eggs]", start: "top top", end: "+=230%", pin: true, scrub: 0.8, invalidateOnRefresh: true },
    });
    eggsTl
      .fromTo("[data-eggs-line2]", { yPercent: 110 }, { yPercent: 0, duration: 0.6 }, 0)
      .to(brown, { x: () => gap(), duration: 1, ease: "power2.inOut" }, 0.2)
      .to(white, { x: () => -gap(), duration: 1, ease: "power2.inOut" }, 0.2)
      .to([brownEgg, whiteEgg], { clipPath: (i) => (i === 0 ? brownHalf : whiteHalf), duration: 0.6, ease: "power1.inOut" }, 0.55)
      .to(".egg-fig figcaption", { opacity: 0, y: 10, duration: 0.4 }, 0.3)
      .addLabel("crack", "+=0.35")
      .to(brown, { x: () => gap() - gap() * 1.15, rotation: -14, duration: 1, ease: "power3.out" }, "crack")
      .to(white, { x: () => -gap() + gap() * 1.15, rotation: 14, duration: 1, ease: "power3.out" }, "crack")
      .to("[data-yolk]", { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.6)" }, "crack+=0.1")
      .fromTo("[data-words] .w", { opacity: 0.14 }, { opacity: 1, duration: 0.3, stagger: 0.06 }, "crack+=0.3");
    burstShards(eggsTl, "crack");

    /* --- Hens: horizontal pan, legs walk with scroll velocity --- */
    let henStride = 0;
    let henPhase = 0;
    let skew = 0;
    const skewTo = gsap.quickTo(".hen-card", "skewX", { duration: 0.5, ease: "power3.out" });
    if (desktop) {
      gsap.set(cardHens, { scaleX: -1 });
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
        gsap.fromTo($(".hen-card-art", card), { xPercent: 14 }, {
          xPercent: -14, ease: "none",
          scrollTrigger: { trigger: card, containerAnimation: pan, start: "left right", end: "right left", scrub: true },
        });
      });
    }
    const henTick = () => {
      if (Math.abs(skew) > 0.02) { skew *= 0.88; skewTo(skew); }
      if (henStride < 0.01) return;
      henStride *= 0.92;
      cardHens.forEach((h, i) => walkPose(h, henPhase + i, henStride));
    };
    gsap.ticker.add(henTick);

    /* --- Pasture tint while the hens are on screen --- */
    const tint = (on: boolean) => gsap.to("body", { backgroundColor: on ? "#EDF0DE" : "#FBF6EA", duration: 0.9, ease: "power2.out", overwrite: true });
    ScrollTrigger.create({
      trigger: "[data-hens]", start: "top 55%", end: "bottom 45%",
      onEnter: () => tint(true), onEnterBack: () => tint(true), onLeave: () => tint(false), onLeaveBack: () => tint(false),
    });

    /* --- Order: cartons fill as they arrive --- */
    $$("[data-cartons]").forEach((art) => {
      gsap.set($$(".cup .egg", art), { rotationX: -58, z: 240, opacity: 0 });
      ScrollTrigger.create({ trigger: art, start: "top 72%", once: true, onEnter: () => eggsIn(art) });
      gsap.fromTo(art, { y: 60 }, { y: 0, ease: "none", scrollTrigger: { trigger: art, start: "top bottom", end: "top 50%", scrub: true } });
    });
    [".hens-head h2", ".order-title", ".demo-title", ".journey-title"].forEach((sel) => {
      const el = $(sel);
      gsap.fromTo(splitChars(el), { yPercent: 115, rotation: 8 }, {
        yPercent: 0, rotation: 0, ease: "power3.out", stagger: 0.025,
        scrollTrigger: { trigger: el, start: "top 92%", end: "top 58%", scrub: 0.6 },
      });
    });

    /* --- Demo: frame grows into place --- */
    gsap.fromTo("[data-demo-frame]", { scale: 0.84, rotationX: 22, y: 40, borderRadius: 48, transformOrigin: "50% 100%" }, {
      scale: 1, rotationX: 0, y: 0, borderRadius: 22, ease: "none",
      scrollTrigger: { trigger: "[data-demo-frame]", start: "top bottom", end: "center 55%", scrub: true },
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

    /* --- Footer: hen crosses, wordmark rises --- */
    const fHen = footerHen.parentElement!;
    gsap.fromTo(fHen, { x: -160 }, {
      x: () => $(".footer-walk").clientWidth + 40, ease: "none",
      scrollTrigger: {
        trigger: "[data-footer]", start: "top bottom", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: () => {
          const x = Number(gsap.getProperty(fHen, "x"));
          walkPose(footerHen, x / 14, 1);
        },
      },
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

window.addEventListener("load", () => ScrollTrigger.refresh());
