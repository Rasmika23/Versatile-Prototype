/**
 * Versatile.lk motion runtime. No React, no Framer Motion, no GSAP.
 *
 * Everything moves on ONE requestAnimationFrame loop (`engine`), which also steps Lenis, so
 * smooth scroll, springs, parallax and carousels all read the same frame time.
 *
 * Core primitives
 *  - createSpring()    per-property spring physics, react-spring { tension, friction } maths
 *  - inView()          shared IntersectionObserver trigger (once or continuous)
 *  - createParallax()  scroll-linked x / y / scale offsets
 *  - playReveal()      clip-mask word reveals, in-view block rises and image clip-ins, all spring-driven
 *
 * Built on top
 *  - initSmoothScroll(), lockScroll() / unlockScroll()
 *  - createCarousel()  drag / throw / snap track with rubber-banded edges
 *  - hover springs (lift, zoom, nudge), magnetic buttons, count-up numbers
 *  - adaptive rem scale-up above 1920px
 *
 * Reduced motion: when <html> has .reduced-motion, springs jump straight to their targets,
 * Lenis is not started and the intro loader is skipped. The policy that sets the class lives in
 * one place, the inline head script in BaseLayout.astro (RESPECT_OS_REDUCED_MOTION). For the
 * stakeholder demo it is off, so the OS "animation effects" setting does not hide the motion;
 * ?motion=reduced previews the reduced version. Turn it on for production (WCAG 2.3.3).
 */
import Lenis from 'lenis';

export const prefersReducedMotion = () => document.documentElement.classList.contains('reduced-motion');
/** Hover effects run only for a real hovering pointer on a viewport wider than 768px.
 *  Read live (not cached), so rotating a tablet or resizing a window switches them on and off. */
const desktopPointerMq = window.matchMedia('(min-width: 769px) and (hover: hover)');
export const isDesktopPointer = () => desktopPointerMq.matches;

/* ═════════════════════════ Frame engine ═════════════════════════ */

export type FrameFn = (dt: number, now: number) => void;
const frameFns = new Set<FrameFn>();
let lastTime = 0;
let rafId = 0;

function frame(now: number) {
  // clamp dt so tab switches never explode springs
  const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
  lastTime = now;
  lenis?.raf(now);
  frameFns.forEach((fn) => fn(dt, now));
  rafId = requestAnimationFrame(frame);
}
export const engine = {
  add(fn: FrameFn) { frameFns.add(fn); engine.start(); },
  remove(fn: FrameFn) { frameFns.delete(fn); },
  start() { if (!rafId) { lastTime = performance.now(); rafId = requestAnimationFrame(frame); } },
};

/* ═════════════════════════ 1. Spring ═════════════════════════ */

export interface SpringConfig { tension: number; friction: number; precision?: number }

/** react-spring presets, plus a few tuned for this site. */
export const SPRING = {
  default: { tension: 170, friction: 26 },
  gentle: { tension: 120, friction: 14 },
  wobbly: { tension: 180, friction: 12 },
  stiff: { tension: 210, friction: 20 },
  slow: { tension: 280, friction: 60 },
  molasses: { tension: 280, friction: 120 },
  text: { tension: 120, friction: 20 },   // word reveals: soft, tiny settle
  rise: { tension: 90, friction: 19 },    // in-view blocks
  clip: { tension: 55, friction: 17 },    // image clip-ins
  overlay: { tension: 190, friction: 28 },// menu / modal / lightbox
  hover: { tension: 300, friction: 22 },
  snap: { tension: 230, friction: 32 },   // carousels
} satisfies Record<string, SpringConfig>;

type Values = Record<string, number>;
export interface SpringToOptions<V extends Values> {
  delay?: number;
  config?: SpringConfig;
  /** starting velocity per property, e.g. from a drag throw */
  velocity?: Partial<V>;
  immediate?: boolean;
}
export interface Spring<V extends Values> {
  readonly value: Readonly<V>;
  readonly target: Readonly<V>;
  readonly idle: boolean;
  /** animate towards target; resolves once settled */
  to(target: Partial<V>, opts?: SpringToOptions<V>): Promise<void>;
  /** jump without animating */
  set(values: Partial<V>): void;
  stop(): void;
}

export function createSpring<V extends Values>(
  initial: V,
  onUpdate: (v: Readonly<V>) => void,
  config: SpringConfig = SPRING.default,
): Spring<V> {
  const keys = Object.keys(initial);
  const value: Values = { ...initial };
  const target: Values = { ...initial };
  const vel: Values = Object.fromEntries(keys.map((k) => [k, 0]));
  let cfg = config;
  let running = false;
  let timer = 0;
  let waiting: (() => void)[] = [];

  const settle = () => {
    running = false;
    engine.remove(step);
    const w = waiting; waiting = [];
    w.forEach((r) => r());
  };

  const step: FrameFn = (dt) => {
    const { tension, friction, precision = 0.001 } = cfg;
    const restVelocity = precision * 10; // velocity is units/s, so it rests at a looser threshold than position
    let done = true;
    for (const k of keys) {
      let x = value[k];
      let v = vel[k];
      const t = target[k];
      v += (-tension * (x - t) - friction * v) * dt;
      x += v * dt;
      if (Math.abs(v) < restVelocity && Math.abs(x - t) < precision) { x = t; v = 0; } else done = false;
      value[k] = x;
      vel[k] = v;
    }
    onUpdate(value as V);
    if (done) settle();
  };

  const api: Spring<V> = {
    get value() { return value as V; },
    get target() { return target as V; },
    get idle() { return !running; },
    to(next, opts = {}) {
      clearTimeout(timer);
      if (opts.config) cfg = opts.config;
      return new Promise<void>((resolve) => {
        waiting.push(resolve);
        const go = () => {
          Object.assign(target, next);
          if (opts.velocity) Object.assign(vel, opts.velocity);
          if (opts.immediate || prefersReducedMotion()) {
            Object.assign(value, target);
            keys.forEach((k) => (vel[k] = 0));
            onUpdate(value as V);
            settle();
            return;
          }
          if (!running) { running = true; engine.add(step); }
        };
        if (opts.delay && opts.delay > 0) timer = window.setTimeout(go, opts.delay);
        else go();
      });
    },
    set(values) {
      clearTimeout(timer);
      Object.assign(value, values);
      Object.assign(target, values);
      keys.forEach((k) => (vel[k] = 0));
      onUpdate(value as V);
      settle();
    },
    stop() { clearTimeout(timer); settle(); },
  };
  return api;
}

/* ═════════════════════════ 2. In-view trigger ═════════════════════════ */

type ViewCb = (visible: boolean, entry: IntersectionObserverEntry) => void;
interface InViewOptions { threshold?: number; rootMargin?: string; once?: boolean }
const observers = new Map<string, { io: IntersectionObserver; cbs: Map<Element, { cb: ViewCb; once: boolean }[]> }>();

export function inView(el: Element, cb: ViewCb, { threshold = 0.12, rootMargin = '0px 0px -6% 0px', once = true }: InViewOptions = {}) {
  const key = `${threshold}|${rootMargin}`;
  let o = observers.get(key);
  if (!o) {
    const cbs = new Map<Element, { cb: ViewCb; once: boolean }[]>();
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        const list = cbs.get(en.target);
        if (!list) continue;
        for (const item of [...list]) {
          if (item.once && !en.isIntersecting) continue;
          item.cb(en.isIntersecting, en);
          if (item.once) list.splice(list.indexOf(item), 1);
        }
        if (!list.length) { cbs.delete(en.target); io.unobserve(en.target); }
      }
    }, { threshold, rootMargin });
    o = { io, cbs };
    observers.set(key, o);
  }
  const list = o.cbs.get(el) ?? [];
  list.push({ cb, once });
  o.cbs.set(el, list);
  o.io.observe(el);
  return () => { o!.cbs.delete(el); o!.io.unobserve(el); };
}

/* ═════════════════════════ 3. Scroll parallax ═════════════════════════ */

export interface ParallaxOptions {
  /** px offset per 100px of scroll progress, i.e. 0.9 → up to ±90px */
  x?: number;
  y?: number;
  /** extra scale at the extremes, e.g. 0.08 → 1.08 when off-centre */
  scale?: number;
  /** element whose position drives progress (defaults to the parent) */
  host?: Element;
}
export function createParallax(el: HTMLElement, { x = 0, y = 0, scale = 0, host = el.parentElement ?? el }: ParallaxOptions) {
  if (prefersReducedMotion()) return () => {};
  let visible = false;
  const stopView = inView(host, (v) => { visible = v; }, { once: false, threshold: 0, rootMargin: '25% 0px 25% 0px' });
  const fn: FrameFn = () => {
    if (!visible) return;
    const r = host.getBoundingClientRect();
    const vh = window.innerHeight;
    // -1 while the host enters from below, 0 centred, +1 as it leaves at the top
    const p = (vh / 2 - (r.top + r.height / 2)) / vh;
    const s = 1 + scale * Math.abs(p);
    // Horizontal drift is tuned for desktop: on narrower screens it shrinks in proportion
    // (±90px at ≥1280px → ±27px on a 390px phone), so ghost words never drift off-screen.
    const kx = Math.min(1, window.innerWidth / 1280);
    el.style.transform = `translate3d(${(p * x * 100 * kx).toFixed(2)}px, ${(p * y * 100).toFixed(2)}px, 0)${scale ? ` scale(${s.toFixed(4)})` : ''}`;
  };
  engine.add(fn);
  return () => { engine.remove(fn); stopView(); };
}

/* ═════════════════════════ 4. Reveals ═════════════════════════
   [data-reveal]  SplitText clip-mask words: each word rides up from translateY(115%) in its mask
   [data-inview]  block rises from --y (default 2.5rem) and fades, optional --s start scale
   [data-clip]    image unclips from an inset rounded window while its content settles from 1.15x
   Delays: --d on the element (ms); words also stagger by --i * 55ms.
   CSS holds the hidden state under html.js; springs write inline styles, then hand back to .is-in. */

const rootPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
function readVar(el: HTMLElement, name: string) { return el.style.getPropertyValue(name) || getComputedStyle(el).getPropertyValue(name); }
function readLength(el: HTMLElement, name: string, fallbackPx: number) {
  const raw = readVar(el, name).trim();
  if (!raw) return fallbackPx;
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallbackPx;
  return raw.endsWith('rem') ? n * rootPx() : n;
}
const readMs = (el: HTMLElement, name: string) => { const n = parseFloat(readVar(el, name)); return Number.isFinite(n) ? n : 0; };
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

interface RevealHandle { play(extraDelay?: number): Promise<void>; hide(): void; out?(): Promise<void> }
const handles = new WeakMap<HTMLElement, RevealHandle>();

function textHandle(el: HTMLElement): RevealHandle {
  const words = [...el.querySelectorAll<HTMLElement>('.mask > span')];
  const springs = words.map((w) => createSpring({ y: 115 }, ({ y }) => { w.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`; }, { ...SPRING.text, precision: 0.05 }));
  return {
    async play(extra = 0) {
      el.classList.add('is-in');
      const base = readMs(el, '--d') + extra;
      await Promise.all(springs.map((s, i) => {
        const idx = Number(words[i].style.getPropertyValue('--i')) || i;
        if (s.value.y === 115) words[i].style.transform = 'translate3d(0, 115%, 0)';
        return s.to({ y: 0 }, { delay: base + idx * 55, config: SPRING.text });
      }));
      words.forEach((w) => (w.style.transform = ''));
    },
    hide() {
      el.classList.remove('is-in');
      springs.forEach((s, i) => { s.set({ y: 115 }); words[i].style.transform = ''; });
    },
    async out() {
      await Promise.all(springs.map((s, i) => s.to({ y: -115 }, { delay: i * 35, config: SPRING.stiff })));
    },
  };
}

function blockHandle(el: HTMLElement): RevealHandle {
  const y0 = readLength(el, '--y', 2.5 * rootPx());
  const s0 = parseFloat(readVar(el, '--s')) || 1;
  const spring = createSpring({ p: 0 }, ({ p }) => {
    el.style.opacity = clamp01(p * 1.25).toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - p) * y0).toFixed(2)}px, 0) scale(${(s0 + (1 - s0) * p).toFixed(4)})`;
  }, { ...SPRING.rise, precision: 0.002 });
  return {
    async play(extra = 0) {
      el.classList.add('is-in');
      if (spring.value.p === 0) { el.style.opacity = '0'; el.style.transform = `translate3d(0, ${y0}px, 0) scale(${s0})`; }
      await spring.to({ p: 1 }, { delay: readMs(el, '--d') + extra });
      el.style.opacity = ''; el.style.transform = '';
    },
    hide() { el.classList.remove('is-in'); spring.set({ p: 0 }); el.style.opacity = ''; el.style.transform = ''; },
  };
}

function clipHandle(el: HTMLElement): RevealHandle {
  const inner = el.firstElementChild as HTMLElement | null;
  const spring = createSpring({ p: 0 }, ({ p }) => {
    const q = 1 - p;
    el.style.clipPath = `inset(${(12 * q).toFixed(2)}% ${(6 * q).toFixed(2)}% ${(12 * q).toFixed(2)}% ${(6 * q).toFixed(2)}% round ${(1.25 * q + 0.001).toFixed(3)}rem)`;
    if (inner) inner.style.transform = `scale(${(1 + 0.15 * q).toFixed(4)})`;
  }, { ...SPRING.clip, precision: 0.002 });
  return {
    async play(extra = 0) {
      el.classList.add('is-in');
      await spring.to({ p: 1 }, { delay: readMs(el, '--d') + extra });
      el.style.clipPath = '';
      if (inner) inner.style.transform = '';
    },
    hide() { el.classList.remove('is-in'); spring.set({ p: 0 }); el.style.clipPath = ''; if (inner) inner.style.transform = ''; },
  };
}

function handleFor(el: HTMLElement): RevealHandle {
  let h = handles.get(el);
  if (!h) {
    h = el.hasAttribute('data-reveal') ? textHandle(el) : el.hasAttribute('data-clip') ? clipHandle(el) : blockHandle(el);
    handles.set(el, h);
  }
  return h;
}
export const playReveal = (el: HTMLElement, extraDelay = 0) => handleFor(el).play(extraDelay);
export const hideReveal = (el: HTMLElement) => handleFor(el).hide();
/** Text only: words leave upwards through their masks. */
export const revealOut = (el: HTMLElement) => handleFor(el).out?.() ?? Promise.resolve();

export function initReveals(root: ParentNode = document) {
  // "manual" elements (the home hero, carousel slides) are played by their owner.
  const els = root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal="manual"]), [data-inview]:not([data-inview="manual"]), [data-clip]:not([data-clip="manual"])');
  els.forEach((el) => inView(el, () => playReveal(el)));
}
/** Plays every manual reveal inside root (used by the intro loader for the hero). */
export function playManualReveals(root: ParentNode = document, extraDelay = 0) {
  root.querySelectorAll<HTMLElement>('[data-reveal="manual"], [data-inview="manual"], [data-clip="manual"]').forEach((el) => {
    if (!el.closest('[data-reveal-owner]')) playReveal(el, extraDelay);
  });
}

/* ═════════════════════════ Smooth scroll (Lenis) ═════════════════════════ */

let lenis: Lenis | null = null;
export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ smoothWheel: true });
  engine.start();
  // In-page anchors scroll through Lenis, offset by the fixed header.
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const target = document.querySelector(a.getAttribute('href')!);
    if (!target) return;
    e.preventDefault();
    lenis?.scrollTo(target as HTMLElement, { offset: -90 });
  });
  return lenis;
}
export const getLenis = () => lenis;

let locks = 0;
/** Freeze page scroll (intro loader, menu overlay, modal, lightbox). Calls nest. */
export function lockScroll() {
  locks++;
  lenis?.stop();
  document.documentElement.classList.add('scroll-locked');
}
export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks) return;
  lenis?.start();
  document.documentElement.classList.remove('scroll-locked');
}

/* ═════════════════════════ Hover springs + magnetic ═════════════════════════
   data-spring="nudge"  → [data-spring-target] slides right (arrows)
   data-spring="lift"   → element lifts, shadow deepens (cards)
   data-spring="zoom"   → [data-spring-target] scales up (images in cards)
   data-magnetic[="0.3"] → element is pulled towards the pointer
   Desktop pointers wider than 768px only: every handler checks isDesktopPointer() when it
   fires, and leaving desktop mode springs everything back to rest. */

const hoverResets = new Set<() => void>();
desktopPointerMq.addEventListener('change', (m) => { if (!m.matches) hoverResets.forEach((r) => r()); });

export function initHoverSprings(root: ParentNode = document) {
  if (prefersReducedMotion()) return;
  root.querySelectorAll<HTMLElement>('[data-spring]').forEach((el) => {
    if (el.dataset.springBound) return;
    el.dataset.springBound = '1';
    const modes = el.dataset.spring!.split(' ');
    const targets = [...el.querySelectorAll<HTMLElement>('[data-spring-target]')];
    const s = createSpring({ v: 0 }, ({ v }) => {
      if (modes.includes('lift')) {
        el.style.transform = v ? `translate3d(0, ${(-8 * v).toFixed(2)}px, 0)` : '';
        el.style.boxShadow = v ? `0 ${(4 + 22 * v).toFixed(1)}px ${(12 + 40 * v).toFixed(1)}px -18px rgba(31,36,33,${(0.12 + 0.28 * v).toFixed(3)})` : '';
      }
      targets.forEach((t) => {
        if (modes.includes('nudge')) t.style.transform = `translate3d(${(10 * v).toFixed(2)}px, 0, 0)`;
        if (modes.includes('zoom')) t.style.transform = `scale(${(1 + 0.06 * v).toFixed(4)})`;
      });
    }, modes.includes('nudge') ? SPRING.wobbly : { tension: 170, friction: 20 });
    const on = () => { if (isDesktopPointer()) s.to({ v: 1 }); };
    el.addEventListener('pointerenter', on);
    el.addEventListener('pointerleave', () => s.to({ v: 0 }));
    el.addEventListener('focusin', on);
    el.addEventListener('focusout', () => s.to({ v: 0 }));
    hoverResets.add(() => s.set({ v: 0 }));
  });

  root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = '1';
    const pull = Number(el.dataset.magnetic) || 0.3;
    const s = createSpring({ x: 0, y: 0 }, ({ x, y }) => { el.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : ''; }, SPRING.hover);
    hoverResets.add(() => s.set({ x: 0, y: 0 }));
    el.addEventListener('pointermove', (e) => {
      if (!isDesktopPointer() || e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      s.to({ x: (e.clientX - (r.left + r.width / 2)) * pull, y: (e.clientY - (r.top + r.height / 2)) * pull });
    });
    el.addEventListener('pointerleave', () => s.to({ x: 0, y: 0 }, { config: SPRING.wobbly }));
  });
}

/* ═════════════════════════ Parallax wiring ═════════════════════════ */

export function initParallax(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-parallax-y], [data-parallax-x], [data-parallax-scale]').forEach((el) => {
    createParallax(el, {
      y: Number(el.dataset.parallaxY ?? 0),
      x: Number(el.dataset.parallaxX ?? 0),
      scale: Number(el.dataset.parallaxScale ?? 0),
    });
  });
}

/* ═════════════════════════ Counters ═════════════════════════ */

export function initCounters(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-count-to]').forEach((el) => {
    const to = Number(el.dataset.countTo);
    el.textContent = prefersReducedMotion() ? String(to) : '0';
    inView(el, () => {
      createSpring({ n: 0 }, ({ n }) => { el.textContent = String(Math.round(n)); }, { tension: 38, friction: 14, precision: 0.05 })
        .to({ n: to })
        .then(() => { el.textContent = String(to); });
    }, { threshold: 0.6, rootMargin: '0px' });
  });
}

/* ═════════════════════════ Carousel ═════════════════════════
   <div data-carousel>                      root (buttons, counter and progress can live anywhere inside)
     <div data-carousel-viewport>           clips (or not) the track
       <div data-carousel-track>            flex row of slides, translated by a spring
     <button data-carousel-step="-1|1">
     <span data-carousel-index> / <span data-carousel-count>
     <span data-carousel-progress>          scaleX 0→1 as the track travels
   Drag with mouse or touch (vertical page scroll still works), throw with momentum, rubber-banded
   edges, snap to the nearest slide. Arrow keys when focus is inside. Never auto-plays. */

export interface Carousel { go(i: number, opts?: { immediate?: boolean; velocity?: number }): void; readonly index: number; readonly count: number; refresh(): void }

export function createCarousel(root: HTMLElement, { onChange, align = 'start' }: { onChange?: (i: number, count: number) => void; align?: 'start' | 'center' } = {}): Carousel {
  const viewport = root.querySelector<HTMLElement>('[data-carousel-viewport]') ?? root;
  const track = root.querySelector<HTMLElement>('[data-carousel-track]')!;
  const slides = [...track.children] as HTMLElement[];
  const progress = root.querySelector<HTMLElement>('[data-carousel-progress]');
  const idxEl = root.querySelector<HTMLElement>('[data-carousel-index]');
  const steps = [...root.querySelectorAll<HTMLButtonElement>('[data-carousel-step]')];
  let snaps: number[] = [0];
  let min = 0;
  let index = 0;
  let visibleRatio = 1;

  // Progress starts at the share of content already visible and fills to 1 at the end.
  const spring = createSpring({ x: 0 }, ({ x }) => {
    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    if (progress) progress.style.transform = `scaleX(${(visibleRatio + (1 - visibleRatio) * (min ? clamp01(x / min) : 1)).toFixed(4)})`;
  }, { ...SPRING.snap, precision: 0.05 });

  function measure() {
    const vw = track.clientWidth;
    const last = slides[slides.length - 1];
    const contentW = last ? last.offsetLeft + last.offsetWidth : vw;
    min = Math.min(0, vw - contentW);
    visibleRatio = contentW ? Math.min(1, vw / contentW) : 1;
    const raw = slides.map((s) => {
      const off = align === 'center' ? s.offsetLeft - (vw - s.offsetWidth) / 2 : s.offsetLeft;
      return Math.min(0, Math.max(min, -off));
    });
    // drop duplicate end positions so the last snap is reachable in one step
    snaps = raw.filter((v, i) => i === 0 || Math.abs(v - raw[i - 1]) > 1);
  }

  function update() {
    if (idxEl) idxEl.textContent = String(index + 1).padStart(2, '0');
    steps.forEach((b) => {
      const d = Number(b.dataset.carouselStep);
      b.disabled = (d < 0 && index === 0) || (d > 0 && index === snaps.length - 1);
    });
    slides.forEach((s, i) => s.toggleAttribute('data-current', i === index));
    onChange?.(index, snaps.length);
  }

  const api: Carousel = {
    get index() { return index; },
    get count() { return snaps.length; },
    go(i, { immediate = false, velocity = 0 } = {}) {
      index = Math.max(0, Math.min(snaps.length - 1, i));
      spring.to({ x: snaps[index] }, { immediate, velocity: { x: velocity } });
      update();
    },
    refresh() { measure(); api.go(index, { immediate: true }); },
  };
  // paint the progress bar for the starting position
  queueMicrotask(() => spring.set({ x: spring.value.x }));

  // ── drag / throw ──
  let dragging = false, moved = false, startX = 0, startY = 0, startVal = 0, lastX = 0, lastT = 0, v = 0, pid = -1;
  viewport.style.touchAction = 'pan-y';
  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true; moved = false; pid = e.pointerId;
    startX = lastX = e.clientX; startY = e.clientY; lastT = e.timeStamp; v = 0;
    startVal = spring.value.x;
    spring.stop();
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    const dx = e.clientX - startX;
    if (!moved) {
      if (Math.abs(e.clientY - startY) > Math.abs(dx) && Math.abs(e.clientY - startY) > 8) { dragging = false; return; }
      if (Math.abs(dx) < 6) return;
      moved = true;
      viewport.setPointerCapture(pid);
      root.classList.add('is-dragging');
    }
    let x = startVal + dx;
    if (x > 0) x *= 0.35;                      // rubber band at the start
    if (x < min) x = min + (x - min) * 0.35;   // and at the end
    spring.set({ x });
    const dt = Math.max(1, e.timeStamp - lastT) / 1000;
    v = v * 0.6 + ((e.clientX - lastX) / dt) * 0.4;
    lastX = e.clientX; lastT = e.timeStamp;
  });
  const release = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pid) return;
    dragging = false;
    root.classList.remove('is-dragging');
    if (!moved) return;
    const projected = spring.value.x + v * 0.22;
    let best = 0;
    snaps.forEach((s, i) => { if (Math.abs(s - projected) < Math.abs(snaps[best] - projected)) best = i; });
    // a decisive flick always moves at least one slide
    if (best === index && Math.abs(v) > 400) best = index + (v < 0 ? 1 : -1);
    api.go(best, { velocity: v });
  };
  viewport.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', release);
  // swallow the click that ends a drag, so links inside slides don't fire
  viewport.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  viewport.addEventListener('dragstart', (e) => e.preventDefault());

  steps.forEach((b) => b.addEventListener('click', () => api.go(index + Number(b.dataset.carouselStep))));
  root.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); api.go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); api.go(index - 1); }
  });
  new ResizeObserver(() => api.refresh()).observe(viewport);

  measure();
  update();
  return api;
}

export function initCarousels(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-carousel]:not([data-carousel="manual"])').forEach((el) => {
    if (el.dataset.carouselBound) return;
    el.dataset.carouselBound = '1';
    createCarousel(el);
  });
}

/* ═════════════════════════ Boot ═════════════════════════ */

export function initMotion() {
  // The home page always opens at the top (the intro loader plays over the hero).
  if (location.pathname === '/' && !location.hash) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }
  engine.start();
  initSmoothScroll();
  initReveals();
  initHoverSprings();
  initParallax();
  initCounters();
  initCarousels();
}
