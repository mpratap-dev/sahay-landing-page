'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import PixelPhone from './PixelPhone';
import AmbientStrands from './AmbientStrands';
import { EDITIONS, STORM_CHIPS, ANATOMY_LABELS } from '../../data/editions';
import { STEPS } from '../../data/steps';
import { SOURCES } from '../../data/sources';
import { FAQS } from '../../data/faq';
import { PLAY_STORE_URL, PRIVACY_URL, TERMS_URL } from '../../data/store';
import styles from './ZahayyScrollExperience.module.css';

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const smoothstep = (t) => t * t * (3 - 2 * t);
const wrapIdx = (i, len) => ((i % len) + len) % len;

const STORY_BEATS = [
  {
    num: '01',
    eyebrow: 'FOR YOU',
    title: 'Your morning brief awaits.',
    sub: 'Read or listen to finite Morning and Evening editions — calm, neutral, and built to finish.',
  },
  {
    num: '02',
    eyebrow: 'ANATOMY',
    title: 'Built to read, listen, or go live.',
    sub: 'Every screen separates the headline, the calm card deck, the verified source, and the mode switcher.',
  },
  {
    num: '03',
    eyebrow: 'TRACEABILITY',
    title: 'Always traceable to the source.',
    sub: 'Every brief keeps its original publisher upfront — open the full reporting whenever you want depth.',
  },
  {
    num: '04',
    eyebrow: 'TOPICS & BEATS',
    title: 'Follow only what matters to you.',
    sub: 'Curate Science, Business, Economy, Infrastructure, Cities, Health, Audio Briefs, and Live News.',
  },
];

// Desktop arc layout inspired by Stride (scaled by viewport unit)
function getArcPose(k, vw, vh) {
  const isPhone = vw < 820;
  const u = isPhone
    ? Math.min(vw / 420, vh / 860)
    : Math.min(vw / 1440, vh / 900);

  const absK = Math.abs(k);
  const sign = k >= 0 ? 1 : -1;

  const stops = isPhone
    ? [
        [0, 0, 0, 368, 0, 0],
        [1, 178, 22, 286, 5, 20],
        [2, 326, 48, 248, 9, 30],
        [3, 455, 80, 218, 12, 38],
      ]
    : [
        [0, 0, 0, 416, 0, 0],
        [1, 252, 22, 328, 4.5, 18],
        [2, 466, 48, 272, 8.5, 28],
        [3, 650, 82, 232, 12, 36],
      ];

  const capped = Math.min(absK, 3);
  let i = 0;
  while (i < stops.length - 2 && capped > stops[i + 1][0]) i += 1;
  const s0 = stops[i];
  const s1 = stops[i + 1];
  const f = (capped - s0[0]) / Math.max(0.001, s1[0] - s0[0]);

  const dx = lerp(s0[1], s1[1], f) * sign * u;
  const dy = lerp(s0[2], s1[2], f) * u;
  const h = lerp(s0[3], s1[3], f) * u;
  const rz = lerp(s0[4], s1[4], f) * sign;
  const ry = lerp(s0[5], s1[5], f) * -sign;
  const z = -absK * (isPhone ? 46 : 70) * u;
  const op = absK <= 2.15 ? 1 : clamp(1 - (absK - 2.15) / 0.65, 0, 1);

  const cx = vw / 2;
  const cy = isPhone ? vh * 0.42 : vh * 0.4;

  return { x: cx + dx, y: cy + dy, h, rz, ry, rx: 0, z, op };
}

export function ZahayyScrollExperience() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevAura, setPrevAura] = useState(EDITIONS[0].aura);
  const [auraKey, setAuraKey] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [activeBeat, setActiveBeat] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cardTilt, setCardTilt] = useState({});
  const [mounted, setMounted] = useState(false);

  const activeIdxRef = useRef(0);
  const posRef = useRef(0);
  const targetPosRef = useRef(0);
  const lastInteractRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const dragMovedRef = useRef(false);
  const dragVelRef = useRef(0);
  const dragLastTimeRef = useRef(0);
  const dragLastPosRef = useRef(0);
  const smoothScrollRef = useRef(0);
  const scrollSRef = useRef(0);
  const activeBeatRef = useRef(0);
  const reduceMotionRef = useRef(false);
  const cardTiltRef = useRef({});
  const introDoneRef = useRef(false);

  // DOM refs for direct 60fps transforms (zero React re-render jank)
  const heroRef = useRef(null);
  const insideRef = useRef(null);
  const inBarRef = useRef(null);
  const beatsRef = useRef(null);
  const cardSlotRefs = useRef([]);
  const heroPhoneRefs = useRef([]);
  const heroUiRef = useRef(null);
  const travellerRef = useRef(null);
  const travellerInnerRef = useRef(null);
  const travellerShadowRef = useRef(null);
  const insideDarkRef = useRef(null);
  const insideNumRef = useRef(null);
  const insideCopyRef = useRef(null);
  const labelRefs = useRef([]);
  const chipRefs = useRef([]);
  const progressBarRef = useRef(null);
  const beatDotsRef = useRef([]);

  const activeEdition = EDITIONS[activeIdx];

  useEffect(() => {
    cardTiltRef.current = cardTilt;
  }, [cardTilt]);

  const goTo = useCallback((nextRawPos) => {
    targetPosRef.current = nextRawPos;
    const nextIdx = wrapIdx(Math.round(nextRawPos), EDITIONS.length);
    if (nextIdx !== activeIdxRef.current) {
      setPrevAura(EDITIONS[activeIdxRef.current].aura);
      activeIdxRef.current = nextIdx;
      setActiveIdx(nextIdx);
      setAuraKey((k) => k + 1);
    }
    lastInteractRef.current = performance.now();
  }, []);

  const stepEdition = useCallback(
    (delta) => {
      goTo(Math.round(targetPosRef.current) + delta);
    },
    [goTo]
  );

  const selectEdition = useCallback(
    (idx) => {
      const curr = Math.round(targetPosRef.current);
      const currWrapped = wrapIdx(curr, EDITIONS.length);
      let diff = idx - currWrapped;
      if (diff > EDITIONS.length / 2) diff -= EDITIONS.length;
      if (diff < -EDITIONS.length / 2) diff += EDITIONS.length;
      goTo(curr + diff);
    },
    [goTo]
  );

  const scrollToBeat = useCallback((beatIdx) => {
    const inside = insideRef.current;
    if (!inside) return;
    const vh = window.innerHeight || 800;
    const range = Math.max(1, inside.offsetHeight - vh);
    const targets = [0.09, 0.36, 0.64, 0.9];
    const top = inside.offsetTop + range * targets[beatIdx];
    window.scrollTo({
      top,
      behavior: reduceMotionRef.current ? 'auto' : 'smooth',
    });
  }, []);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotionRef.current = mq.matches;
    if (mq.matches) {
      setAutoplay(false);
      posRef.current = 0;
      targetPosRef.current = 0;
      introDoneRef.current = true;
    } else {
      // Stride-style hero arc sweep-in on load
      posRef.current = -1.6;
      targetPosRef.current = 0;
      introDoneRef.current = true;
    }
    smoothScrollRef.current = window.scrollY;
    lastInteractRef.current = performance.now();

    const onMqChange = (e) => {
      reduceMotionRef.current = e.matches;
      if (e.matches) setAutoplay(false);
    };
    mq.addEventListener('change', onMqChange);
    return () => mq.removeEventListener('change', onMqChange);
  }, []);

  // Keyboard navigation while hero is in view
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      if (window.scrollY > window.innerHeight * 0.6) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepEdition(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEdition(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepEdition, mobileMenuOpen]);

  // Autoplay loop while hero is visible
  useEffect(() => {
    if (!autoplay) return undefined;
    const id = window.setInterval(() => {
      if (draggingRef.current) return;
      if (document.hidden) return;
      if (window.scrollY > window.innerHeight * 0.45) return;
      if (performance.now() - lastInteractRef.current < 3600) return;
      stepEdition(1);
    }, 900);
    return () => window.clearInterval(id);
  }, [autoplay, stepEdition]);

  // Main 60fps cinematic scroll & 3D animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(48, Math.max(1, now - lastTime));
      lastTime = now;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const isPhone = vw < 820;
      const reduced = reduceMotionRef.current;

      // 1. Exact craft.md exponential scroll smoothing
      const goalY = window.scrollY;
      if (reduced) {
        smoothScrollRef.current = goalY;
      } else {
        smoothScrollRef.current +=
          (goalY - smoothScrollRef.current) * (1 - Math.exp(-dt / 120));
      }
      const s = smoothScrollRef.current / Math.max(1, vh);
      scrollSRef.current = s;

      // Direct, instant navbar scrolled backdrop toggle
      const scrolledNow = goalY > 28;
      if (scrolledNow !== (progressBarRef.current?.dataset.scrolled === '1')) {
        if (progressBarRef.current) {
          progressBarRef.current.dataset.scrolled = scrolledNow ? '1' : '0';
        }
        setNavScrolled(scrolledNow);
      }

      // Page scroll progress hairline
      if (progressBarRef.current) {
        const docH = Math.max(1, document.documentElement.scrollHeight - vh);
        progressBarRef.current.style.transform = `scaleX(${clamp(goalY / docH)})`;
      }

      // 2. Smooth arc position tween (when not actively dragging)
      if (!draggingRef.current) {
        if (reduced) {
          posRef.current = targetPosRef.current;
        } else {
          const easeArc = 1 - Math.exp(-dt / 170);
          posRef.current += (targetPosRef.current - posRef.current) * easeArc;
        }
      }

      // Section metrics relative to viewport
      const inside = insideRef.current;
      const beats = beatsRef.current;
      const inBar = inBarRef.current;
      const insideRect = inside ? inside.getBoundingClientRect() : null;
      const beatsRect = beats ? beats.getBoundingClientRect() : null;

      // p1: hero → pinned inside stage (0..1)
      const p1 = insideRect ? clamp(1 - insideRect.top / vh, 0, 1) : 0;

      // p: progress inside pinned #inside section (0..1)
      const p =
        insideRect && inside
          ? clamp(-insideRect.top / Math.max(1, inside.offsetHeight - vh), 0, 1)
          : 0;

      // p3: pinned #inside → #beats card slot landing (0..1)
      const p3 = beatsRect ? clamp((vh - beatsRect.top) / (vh * 0.82), 0, 1) : 0;

      // Determine active story beat (0..3)
      const beatIdx = p < 0.25 ? 0 : p < 0.51 ? 1 : p < 0.76 ? 2 : 3;
      if (beatIdx !== activeBeatRef.current) {
        activeBeatRef.current = beatIdx;
        setActiveBeat(beatIdx);
      }

      // Hero UI fade & drift up as we leave hero
      if (heroUiRef.current) {
        const out = smoothstep(seg(p1, 0.08, 0.55));
        heroUiRef.current.style.opacity = String(1 - out);
        heroUiRef.current.style.transform = `translate3d(0, ${-out * 48}px, 0)`;
        heroUiRef.current.style.visibility = out >= 0.99 ? 'hidden' : 'visible';
      }

      // 3. Position sibling Hero Arc Pixel phones
      const activeIndex = activeIdxRef.current;
      const siblingFade = 1 - clamp(p1 * 1.85, 0, 1);

      for (let idx = 0; idx < EDITIONS.length; idx += 1) {
        const el = heroPhoneRefs.current[idx];
        if (!el) continue;

        // Shortest wrapped offset from live posRef
        let k = idx - wrapIdx(posRef.current, EDITIONS.length);
        while (k > EDITIONS.length / 2) k -= EDITIONS.length;
        while (k < -EDITIONS.length / 2) k += EDITIONS.length;

        const pose = getArcPose(k, vw, vh);
        const bob = reduced
          ? 0
          : Math.sin((now / 4200) * Math.PI * 2 + idx * 1.15) * (isPhone ? 5 : 8);
        const rzFloat = reduced
          ? 0
          : Math.sin((now / 5200) * Math.PI * 2 + idx * 0.9) * 0.5;

        const isTraveller = idx === activeIndex && !draggingRef.current;
        const opacity = isTraveller ? 0 : pose.op * siblingFade;
        const w = pose.h * (810 / 1766);

        el.style.width = `${w}px`;
        el.style.opacity = String(opacity);
        el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
        el.style.zIndex = String(Math.round(20 - Math.abs(k) * 4));
        el.style.transform = `translate3d(${pose.x - w / 2}px, ${pose.y - pose.h / 2 + bob}px, ${pose.z}px) rotateZ(${pose.rz + rzFloat}deg) rotateY(${pose.ry}deg)`;
      }

      // 4. Position & transform the ONE Travelling 3D Pixel Phone
      const trEl = travellerRef.current;
      const trInner = travellerInnerRef.current;
      const trShadow = travellerShadowRef.current;

      if (trEl && trInner) {
        // Anchor A: Hero center slot (follows active phone offset smoothly)
        let kActive = activeIndex - wrapIdx(posRef.current, EDITIONS.length);
        while (kActive > EDITIONS.length / 2) kActive -= EDITIONS.length;
        while (kActive < -EDITIONS.length / 2) kActive += EDITIONS.length;
        const aBase = getArcPose(kActive, vw, vh);
        const heroBob = reduced
          ? 0
          : Math.sin((now / 4200) * Math.PI * 2 + activeIndex * 1.15) * (isPhone ? 5 : 8);

        const stateA = {
          x: aBase.x,
          y: aBase.y + heroBob,
          h: aBase.h,
          rz: aBase.rz,
          ry: aBase.ry,
          rx: 0,
          z: aBase.z,
          op: draggingRef.current ? 0 : aBase.op,
          shadow: 0.45,
        };

        // Anchor B: Inside pinned stage (#inBar)
        const bRect = inBar ? inBar.getBoundingClientRect() : null;
        const bCx = bRect ? bRect.left + bRect.width / 2 : vw / 2;
        const bCy = bRect ? bRect.top + bRect.height / 2 : vh / 2;
        const bH = bRect && bRect.height > 20 ? bRect.height : isPhone ? vh * 0.48 : vh * 0.68;

        // Beat-driven 3D choreography inside #inside
        // Beat 01 (0..0.25): heroic front view settling straight
        const leanIn = smoothstep(seg(p, 0.0, 0.22));
        // Beat 02 (0.25..0.50): slight display tilt for anatomy leader callouts
        const calloutTilt = smoothstep(seg(p, 0.24, 0.34)) * (1 - smoothstep(seg(p, 0.46, 0.54)));
        // Beat 03 (0.50..0.72): true 180° hardware flip revealing Pixel camera visor back!
        const flipToBack = easeInOutSine(seg(p, 0.48, 0.63));
        // Beat 04 (0.74..0.88): flip smoothly back around to 360° front for topic wave!
        const flipToFront = easeInOutSine(seg(p, 0.72, 0.86));

        const ryInside =
          lerp(-9, 0, leanIn) +
          calloutTilt * (isPhone ? 4 : 9) +
          flipToBack * 180 +
          flipToFront * 180;
        const rzInside = lerp(-5, 0, leanIn) + calloutTilt * -2.2 + Math.sin(flipToBack * Math.PI) * 3.5;
        const rxInside = calloutTilt * 3;
        const insideBob = reduced ? 0 : Math.sin((now / 3200) * Math.PI * 2) * 5;

        const stateB = {
          x: bCx,
          y: bCy + insideBob,
          h: bH,
          rz: rzInside,
          ry: ryInside,
          rx: rxInside,
          z: 0,
          op: 1,
          shadow: 0.65,
        };

        // Anchor C: Active Edition Card slot in #beats
        const cardSlot = cardSlotRefs.current[activeIndex];
        const cRect = cardSlot ? cardSlot.getBoundingClientRect() : null;
        const tilt = cardTiltRef.current[activeIndex] || { rx: 0, ry: 0 };
        const stateC =
          cRect && cRect.height > 20
            ? {
                x: cRect.left + cRect.width / 2,
                y: cRect.top + cRect.height / 2,
                h: cRect.height,
                rz: 0,
                ry: 360 + (tilt.ry || 0),
                rx: tilt.rx || 0,
                z: 24,
                op: 1,
                shadow: 0.55,
              }
            : stateB;

        // Blend A -> B -> C
        const e1 = easeInOutCubic(p1);
        const e3 = easeInOutCubic(p3);

        let cur = stateA;
        if (p1 > 0) {
          cur = {
            x: lerp(stateA.x, stateB.x, e1),
            y: lerp(stateA.y, stateB.y, e1),
            h: lerp(stateA.h, stateB.h, e1),
            rz: lerp(stateA.rz, stateB.rz, e1),
            ry: lerp(stateA.ry, stateB.ry, e1),
            rx: lerp(stateA.rx, stateB.rx, e1),
            z: lerp(stateA.z, stateB.z, e1),
            op: lerp(stateA.op, stateB.op, e1),
            shadow: lerp(stateA.shadow, stateB.shadow, e1),
          };
        }
        if (p3 > 0) {
          cur = {
            x: lerp(cur.x, stateC.x, e3),
            y: lerp(cur.y, stateC.y, e3),
            h: lerp(cur.h, stateC.h, e3),
            rz: lerp(cur.rz, stateC.rz, e3),
            ry: lerp(cur.ry, stateC.ry, e3),
            rx: lerp(cur.rx, stateC.rx, e3),
            z: lerp(cur.z, stateC.z, e3),
            op: lerp(cur.op, stateC.op, e3),
            shadow: lerp(cur.shadow, stateC.shadow, e3),
          };
        }

        // Hide fixed traveller once #beats has fully scrolled above the viewport
        const hideAfterBeats = beatsRect && beatsRect.bottom < -120;
        const w = cur.h * (810 / 1766);
        const finalOp = hideAfterBeats ? 0 : cur.op;

        trEl.style.width = `${w}px`;
        trEl.style.opacity = String(finalOp);
        trEl.style.visibility = finalOp <= 0.01 ? 'hidden' : 'visible';
        trEl.style.transform = `translate3d(${cur.x - w / 2}px, ${cur.y - cur.h / 2}px, ${cur.z}px)`;

        // Scale chassis thickness proportionally so small cards stay crisp
        const thickness = clamp(w * 0.052, 6, 16);
        trInner.style.setProperty('--d', `${thickness}px`);
        trInner.style.transform = `rotateZ(${cur.rz}deg) rotateY(${cur.ry}deg) rotateX(${cur.rx}deg)`;

        if (trShadow) {
          const edgeNarrow = Math.max(0.28, Math.abs(Math.cos((cur.ry * Math.PI) / 180)));
          trShadow.style.opacity = String(cur.shadow * (1 - e3 * 0.25));
          trShadow.style.transform = `translate3d(-50%, 0, -40px) scaleX(${edgeNarrow})`;
        }
      }

      // 5. Anatomy leader-line callouts (Beat 02: p 0.25 .. 0.49)
      const callIn = smoothstep(seg(p, 0.25, 0.34));
      const callOut = 1 - smoothstep(seg(p, 0.45, 0.52));
      const callVis = callIn * callOut;
      labelRefs.current.forEach((el, i) => {
        if (!el) return;
        const staggerIn = easeOutCubic(seg(p, 0.26 + i * 0.025, 0.34 + i * 0.025));
        const op = staggerIn * callOut;
        el.style.opacity = String(op);
        el.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
        const lineScale = 0.2 + 0.8 * staggerIn;
        el.style.setProperty('--line-scale', String(lineScale));
      });

      // Keep subtle reference fade for inside copy & outline beat number
      if (insideNumRef.current) {
        const numOp = (1 - smoothstep(seg(p, 0.88, 0.99))) * 0.95;
        insideNumRef.current.style.opacity = String(numOp * (callVis > 0.4 ? 0.45 : 1));
      }

      // 6. Storm wave of topic/city chips during Beat 04 (p: 0.78 .. 0.98)
      const q = seg(p, 0.76, 0.98);
      if (insideDarkRef.current) {
        insideDarkRef.current.style.opacity = String(Math.sin(q * Math.PI) * 0.45);
      }

      chipRefs.current.forEach((el, i) => {
        if (!el) return;
        if (reduced || q <= 0 || q >= 1) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          return;
        }
        const chip = STORM_CHIPS[i];
        const phase = (i / STORM_CHIPS.length) * 0.38;
        const sChip = clamp((q - phase) / 0.62, 0, 1);
        if (sChip <= 0 || sChip >= 1) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          return;
        }
        const radBase = Math.min(vw, vh) * (isPhone ? 0.34 : 0.36);
        const r = lerp(radBase * 0.28, radBase * chip.dist * 1.02, Math.pow(sChip, 0.88));
        const ang = (chip.angle * Math.PI) / 180;
        const tx = Math.cos(ang) * r * (isPhone ? 0.78 : 1.08);
        const ty = Math.sin(ang) * r * 0.78;
        const sc = lerp(0.58, 0.98, sChip) * chip.size;
        const op = Math.sin(sChip * Math.PI) * clamp(q * 5) * clamp((1 - q) * 5) * 0.78;

        el.style.opacity = String(op);
        el.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${tx}px, ${ty}px, 0) scale(${sc}) rotate(${chip.spin * sChip}deg)`;
      });

      // Beat progress bars
      beatDotsRef.current.forEach((el, i) => {
        if (!el) return;
        const start = i * 0.25;
        const fill = clamp((p - start) / 0.25, 0, 1);
        el.style.transform = `scaleX(${fill})`;
      });

      rafId = window.requestAnimationFrame(tick);
    };

      // Also update navScrolled reliably on scroll event
      const onScrollCheck = () => setNavScrolled(window.scrollY > 28);
      window.addEventListener('scroll', onScrollCheck, { passive: true });
      onScrollCheck();

      rafId = window.requestAnimationFrame(tick);
      return () => {
        window.removeEventListener('scroll', onScrollCheck);
        window.cancelAnimationFrame(rafId);
      };
  }, []);

  // Pointer drag handlers for the Hero Pixel Arc
  const onArcPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posRef.current;
    dragLastPosRef.current = posRef.current;
    dragLastTimeRef.current = performance.now();
    dragVelRef.current = 0;
    lastInteractRef.current = performance.now();
  };

  const onArcPointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      dragMovedRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore capture issues
      }
    }
    if (!dragMovedRef.current) return;
    const slotPx = window.innerWidth < 820 ? 190 : 280;
    const nextPos = dragStartPosRef.current - dx / slotPx;
    const now = performance.now();
    const dt = Math.max(8, now - dragLastTimeRef.current);
    const vel = (nextPos - dragLastPosRef.current) / dt;
    dragVelRef.current = lerp(dragVelRef.current, vel, 0.4);
    dragLastPosRef.current = nextPos;
    dragLastTimeRef.current = now;
    posRef.current = nextPos;
    targetPosRef.current = nextPos;
    lastInteractRef.current = now;
  };

  const onArcPointerEnd = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (dragMovedRef.current) {
      const carry = clamp(dragVelRef.current * 210, -1.6, 1.6);
      goTo(Math.round(posRef.current + carry));
    }
  };

  const handleCardMove = (idx, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt((prev) => ({
      ...prev,
      [idx]: { rx: -ny * 10, ry: nx * 12 },
    }));
  };

  const handleCardLeave = (idx) => {
    setCardTilt((prev) => ({
      ...prev,
      [idx]: { rx: 0, ry: 0 },
    }));
  };

  const currentBeatData = STORY_BEATS[activeBeat];
  const progressStyle = useMemo(
    () => ({ '--active-aura': activeEdition.aura, '--active-accent': activeEdition.accent }),
    [activeEdition]
  );

  return (
    <div className={styles.pageRoot} style={progressStyle}>
      {/* Subtle Ambient Light Fibres Background */}
      <AmbientStrands accentColor={activeEdition.accent} progressRef={scrollSRef} />

      {/* Top Scroll Progress Hairline */}
      <div
        ref={progressBarRef}
        className={styles.scrollProgress}
        data-scrolled="0"
        aria-hidden="true"
      />

      {/* Fixed Minimal Glass Navigation */}
      <header className={`${styles.nav} ${navScrolled ? styles.navScrolled : ''}`}>
        <div className={styles.navInner}>
          <a href="#editions" className={styles.brand} aria-label="ZAHAYY home">
            <img
              src="/zahayy-logo.png"
              alt="Zahayy"
              className={styles.brandImg}
            />
          </a>

          <nav className={styles.navLinks} aria-label="Primary">
            <a href="#editions">Editions</a>
            <a href="#inside">Inside</a>
            <a href="#beats">Features</a>
            <a href="#sources">Sources</a>
            <a href="#faq">FAQ</a>
          </nav>

          <a
            className={styles.navCta}
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get the app
          </a>

          <button
            type="button"
            className={styles.burger}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className={styles.mobileDrawer}>
            <a href="#editions" onClick={() => setMobileMenuOpen(false)}>Editions</a>
            <a href="#inside" onClick={() => setMobileMenuOpen(false)}>Inside</a>
            <a href="#beats" onClick={() => setMobileMenuOpen(false)}>Beats</a>
            <a href="#sources" onClick={() => setMobileMenuOpen(false)}>Sources</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mobileCta}
              onClick={() => setMobileMenuOpen(false)}
            >
              Get it on Google Play
            </a>
          </div>
        )}
      </header>

      {/* ONE Fixed Traveller 3D Pixel Phone (Hero Center -> Pinned Story -> Active Card Slot) */}
      <div
        ref={travellerRef}
        className={styles.traveller}
        aria-hidden="true"
        style={{ opacity: mounted ? 1 : 0 }}
      >
        <div ref={travellerInnerRef} className={styles.travellerInner}>
          <PixelPhone
            src={activeEdition.src}
            alt={activeEdition.alt}
            editionLabel={activeEdition.label}
            editionSource={activeEdition.source}
            editionAccent={activeEdition.accent}
            showBack
            showSides
            priority
          />
        </div>
        <div ref={travellerShadowRef} className={styles.travellerShadow} />
      </div>

      {/* SECTION 1: HERO INTERACTIVE PIXEL ARC */}
      <section
        id="editions"
        ref={heroRef}
        className={styles.hero}
        style={{ '--aura': prevAura }}
      >
        {/* Expanding feathered edition-colored radial aura */}
        <div
          key={auraKey}
          className={styles.heroAuraReveal}
          style={{
            background: `radial-gradient(62% 58% at 50% 48%, ${activeEdition.glow} 0%, ${activeEdition.aura}44 38%, transparent 74%)`,
          }}
          aria-hidden="true"
        />

        {/* Soft concentric signal rings */}
        <div className={styles.heroRings} aria-hidden="true" />

        {/* Sibling Pixel Phones along the 3D arc (interactive click to focus) */}
        <div
          className={styles.arcStage}
          onPointerDown={onArcPointerDown}
          onPointerMove={onArcPointerMove}
          onPointerUp={onArcPointerEnd}
          onPointerCancel={onArcPointerEnd}
        >
          {EDITIONS.map((ed, idx) => (
            <button
              key={ed.id}
              type="button"
              ref={(el) => {
                heroPhoneRefs.current[idx] = el;
              }}
              className={styles.heroPhoneSlot}
              onClick={() => {
                if (!dragMovedRef.current) selectEdition(idx);
              }}
              aria-label={`View ${ed.label} brief edition`}
            >
              <PixelPhone
                src={ed.src}
                alt={ed.alt}
                editionLabel={ed.label}
                editionSource={ed.source}
                editionAccent={ed.accent}
                showBack={false}
                showSides
                priority={idx < 3}
              />
            </button>
          ))}
        </div>

        {/* Hero Typography & Controls (positioned in open frame space) */}
        <div ref={heroUiRef} className={styles.heroUi}>
          <div className={styles.heroTopMeta}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              {activeEdition.kicker}
            </span>
          </div>

          <div className={styles.heroLeftBlock}>
            <h1 className={styles.heroTitle}>
              News, distilled
              <br />
              to what <em>matters.</em>
            </h1>
            <p className={styles.heroSub}>
              Concise AI briefs from trusted sources, shaped around your interests and city.
            </p>
            <div className={styles.heroActions}>
              <a
                className={styles.btnPrimary}
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get it on Google Play
              </a>
              <a className={styles.btnGhost} href="#inside">
                Take the scroll tour
              </a>
            </div>
          </div>

          {/* Right Edition Counter & Controls */}
          <div className={styles.heroRightBlock}>
            <div className={styles.heroCounter} aria-hidden="true">
              {activeEdition.index}
            </div>
            <div className={styles.heroEditionName}>{activeEdition.title}</div>
            <div className={styles.heroEditionSource}>{activeEdition.source}</div>

            <div className={styles.arcControls}>
              <button
                type="button"
                className={styles.arcBtn}
                onClick={() => stepEdition(-1)}
                aria-label="Previous edition"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.arcBtn}
                onClick={() => stepEdition(1)}
                aria-label="Next edition"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.autoBtn}
                aria-pressed={autoplay}
                onClick={() => {
                  lastInteractRef.current = performance.now();
                  setAutoplay((v) => !v);
                }}
              >
                <span className={styles.autoDot} />
                {autoplay ? 'AUTO' : 'PAUSED'}
              </button>
            </div>
          </div>

          {/* Minimal Edition Dot Bar */}
          <div className={styles.heroDots} role="tablist" aria-label="Select brief edition">
            {EDITIONS.map((ed, idx) => (
              <button
                key={ed.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`${styles.heroDot} ${idx === activeIdx ? styles.heroDotActive : ''}`}
                onClick={() => selectEdition(idx)}
              >
                <span>{ed.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: PINNED SCROLL STORY ("INSIDE THE BRIEF") */}
      <section id="inside" ref={insideRef} className={styles.insideSection}>
        <div className={styles.insideSticky}>
          <div ref={insideDarkRef} className={styles.insideDark} aria-hidden="true" />
          <div
            className={styles.insideGlow}
            style={{
              background: `radial-gradient(circle, ${activeEdition.glow} 0%, transparent 66%)`,
            }}
            aria-hidden="true"
          />

          {/* Giant outlined step number sitting behind the Pixel */}
          <div ref={insideNumRef} className={styles.insideOutlineNum} aria-hidden="true">
            {currentBeatData.num}
          </div>

          {/* Center Anchor Box where the Travelling 3D Pixel Lands */}
          <div ref={inBarRef} className={styles.inBarAnchor} aria-hidden="true">
            {/* Desktop Anatomy Leader Callouts (Beat 02) */}
            <div className={styles.calloutLayer}>
              {ANATOMY_LABELS.map((item, i) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    labelRefs.current[i] = el;
                  }}
                  className={`${styles.callout} ${item.side === 'left' ? styles.calloutLeft : styles.calloutRight}`}
                  style={{ top: `${item.topPct}%` }}
                >
                  <div className={styles.calloutText}>
                    <span className={styles.calloutLabel}>{item.label}</span>
                    <span className={styles.calloutNote}>{item.note}</span>
                  </div>
                  <span className={styles.calloutLine} />
                  <span className={styles.calloutNode} />
                </div>
              ))}
            </div>
          </div>

          {/* Floating Radial Wave of Topic Pills (Beat 04) */}
          <div className={styles.stormLayer} aria-hidden="true">
            {STORM_CHIPS.map((chip, i) => (
              <span
                key={chip.label}
                ref={(el) => {
                  chipRefs.current[i] = el;
                }}
                className={styles.stormChip}
              >
                {chip.label}
              </span>
            ))}
          </div>

          {/* Mobile Beat 02 compact anatomy chips (keeps phone screen 100% clear) */}
          {activeBeat === 1 && (
            <div className={styles.mobileCalloutRow} aria-hidden="true">
              {ANATOMY_LABELS.map((item) => (
                <span key={item.id} className={styles.mobileCalloutPill}>
                  {item.label}
                </span>
              ))}
            </div>
          )}

          {/* Narrative Copy Positioned in Clean Open Space */}
          <div ref={insideCopyRef} className={styles.insideCopy}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              {currentBeatData.num} — {currentBeatData.eyebrow}
            </span>
            <h2 className={styles.insideTitle}>{currentBeatData.title}</h2>
            <p className={styles.insideSub}>{currentBeatData.sub}</p>
          </div>

          {/* Step Navigation Rail (Right Edge) */}
          <div className={styles.beatRail} aria-label="Story chapters">
            {STORY_BEATS.map((beat, i) => (
              <button
                key={beat.num}
                type="button"
                className={`${styles.beatBtn} ${activeBeat === i ? styles.beatBtnActive : ''}`}
                onClick={() => scrollToBeat(i)}
              >
                <span className={styles.beatBtnNum}>{beat.num}</span>
                <span className={styles.beatBtnTrack}>
                  <span
                    ref={(el) => {
                      beatDotsRef.current[i] = el;
                    }}
                    className={styles.beatBtnFill}
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: EDITIONS GALLERY (TRAVELLING PIXEL LANDS ON ITS MATCHING CARD) */}
      <section id="beats" ref={beatsRef} className={styles.beatsSection}>
        <div className={styles.container}>
          <div className={styles.beatsHead}>
            <div>
              <span className={styles.eyebrow}>
                <span className={styles.eyebrowDot} />
                CORE FEATURES
              </span>
              <h2 className={styles.sectionTitle}>
                Every way to stay informed.
                <br />
                Built to finish.
              </h2>
            </div>
            <p className={styles.beatsCaption}>
              Feed card stack, detail view, daily brief, brief narration, live channels, and custom topics — each inside a real Google Pixel frame.
            </p>
          </div>

          <div className={styles.beatsGrid}>
            {EDITIONS.map((ed, idx) => {
              const isLive = idx === activeIdx;
              const tilt = cardTilt[idx] || { rx: 0, ry: 0 };
              return (
                <article
                  key={ed.id}
                  className={`${styles.beatCard} ${isLive ? styles.beatCardLive : ''}`}
                  style={{
                    '--card-aura': ed.aura,
                    '--card-accent': ed.accent,
                    transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
                  }}
                  onMouseMove={(e) => handleCardMove(idx, e)}
                  onMouseLeave={() => handleCardLeave(idx)}
                  onClick={() => selectEdition(idx)}
                >
                  <div className={styles.beatCardTop}>
                    <span className={styles.beatCardIndex}>{ed.index}</span>
                    <span className={styles.beatCardBadge}>
                      {isLive ? 'ACTIVE' : ed.kicker}
                    </span>
                  </div>

                  {/* Exact landing anchor for the Travelling 3D Pixel Phone */}
                  <div
                    ref={(el) => {
                      cardSlotRefs.current[idx] = el;
                    }}
                    className={styles.cardSlot}
                  >
                    {!isLive && (
                      <div className={styles.cardStaticPhone}>
                        <PixelPhone
                          src={ed.src}
                          alt={ed.alt}
                          editionLabel={ed.label}
                          editionSource={ed.source}
                          editionAccent={ed.accent}
                          showBack={false}
                          showSides={false}
                        />
                      </div>
                    )}
                  </div>

                  <div className={styles.beatCardBody}>
                    <h3>{ed.title}</h3>
                    <p>{ed.summary}</p>
                    <div className={styles.beatCardFoot}>
                      <span>{ed.source}</span>
                      <span className={styles.beatCardAction}>
                        {isLive ? 'In focus' : 'Select →'}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: HOW IT WORKS */}
      <section id="how" className={styles.howSection}>
        <div className={styles.container}>
          <div className={styles.centerHead}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              HOW IT WORKS
            </span>
            <h2 className={styles.sectionTitle}>Three quiet steps.</h2>
          </div>

          <div className={styles.stepsGrid}>
            {STEPS.map((step) => (
              <div key={step.num} className={styles.stepCard}>
                <span className={styles.stepNum}>{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: TRUSTED SOURCES */}
      <section id="sources" className={styles.sourcesSection}>
        <div className={styles.container}>
          <div className={styles.centerHead}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              TRUSTED SOURCES
            </span>
            <h2 className={styles.sectionTitle}>Every brief links home.</h2>
            <p className={styles.sectionLead}>
              Summaries stay neutral and concise, with a direct link to the original reporting from publishers you already know.
            </p>
          </div>

          <div className={styles.sourcesGrid}>
            {SOURCES.map((source) => (
              <div key={source.name} className={styles.sourceCard}>
                <div className={styles.sourceLogoPlate}>
                  <img
                    src={source.logo}
                    alt={source.name}
                    width={source.logoWidth}
                    height={source.logoHeight}
                    className={
                      source.logoWidth / source.logoHeight > 3
                        ? styles.sourceLogoWide
                        : styles.sourceLogoSquare
                    }
                  />
                </div>
                <h3>{source.name}</h3>
                <p>{source.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: FAQ */}
      <section id="faq" className={styles.faqSection}>
        <div className={styles.containerNarrow}>
          <div className={styles.centerHead}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              QUESTIONS
            </span>
            <h2 className={styles.sectionTitle}>Good to know.</h2>
          </div>

          <div className={styles.faqList}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.question}
                  className={`${styles.faqItem} ${isOpen ? styles.faqOpen : ''}`}
                >
                  <button
                    type="button"
                    className={styles.faqTrigger}
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.question}</span>
                    <span className={styles.faqIcon}>{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <p className={styles.faqAnswer}>{item.answer}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7: FINAL DOWNLOAD CTA */}
      <section id="get" className={styles.ctaSection}>
        <div className={styles.container}>
          <div className={styles.ctaPanel}>
            <div className={styles.ctaGlow} aria-hidden="true" />
            <div className={styles.ctaContent}>
              <span className={styles.eyebrow}>
                <span className={styles.eyebrowDot} />
                AVAILABLE ON ANDROID
              </span>
              <h2 className={styles.ctaTitle}>
                Read less noise.
                <br />
                Know what <em>matters.</em>
              </h2>
              <p className={styles.ctaSub}>
                Start your Morning and Evening Briefs on Zahayy — concise summaries shaped around your interests and city.
              </p>
              <div className={styles.ctaBtns}>
                <a
                  className={styles.btnPrimary}
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download on Google Play
                </a>
                <a className={styles.btnGhost} href="#editions">
                  Back to top
                </a>
              </div>
            </div>

            <div className={styles.ctaPhoneWrap} aria-hidden="true">
              <div className={styles.ctaPhoneTilt}>
                <PixelPhone
                  src={activeEdition.src}
                  alt=""
                  editionLabel={activeEdition.label}
                  editionSource={activeEdition.source}
                  editionAccent={activeEdition.accent}
                  showBack={false}
                  showSides
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DARK EDITORIAL FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <img src="/zahayy-logo.png" alt="Zahayy" className={styles.footerLogo} />
              <p>Calm, personalized news briefs from trusted sources.</p>
            </div>
            <div className={styles.footerLinks}>
              <a href="#editions">Editions</a>
              <a href="#inside">Inside</a>
              <a href="#beats">Features</a>
              <a href="#sources">Sources</a>
              <a href="#faq">FAQ</a>
              <Link href={PRIVACY_URL} prefetch={false}>Privacy Policy</Link>
              <Link href={TERMS_URL} prefetch={false}>Terms</Link>
              <Link href="/delete-account" prefetch={false}>Delete Account</Link>
              <Link href="/contact" prefetch={false}>Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ZahayyScrollExperience;
