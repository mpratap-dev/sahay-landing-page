'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AmbientStrands from './AmbientStrands';
import { STORY_CHAPTERS, NOISE_WORDS, FEATURE_SCREENS } from '../../data/story';
import { SOURCES } from '../../data/sources';
import { FAQS } from '../../data/faq';
import { PLAY_STORE_URL, PRIVACY_URL, TERMS_URL } from '../../data/store';
import styles from './ZahayyStoryExperience.module.css';

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

const ASPECT = 810 / 1766;
const TOTAL_CHAPTERS = STORY_CHAPTERS.length; // 7 chapters (0..6)

export function ZahayyStoryExperience() {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [selectedShelfIdx, setSelectedShelfIdx] = useState(0);
  const [displayedScreenIdx, setDisplayedScreenIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const smoothYRef = useRef(0);
  const scrollSRef = useRef(0);
  const activeIdxRef = useRef(0);
  const displayedScreenRef = useRef(0);
  const selectedShelfRef = useRef(0);
  const reduceMotionRef = useRef(false);

  // Interactive 360° flip state when switching screens in Section 3 (#screens)
  const shelfFlipRef = useRef({
    active: false,
    startTime: 0,
    duration: 740,
    swapped: false,
    targetIdx: 0,
    extraSpin: 0,
    baseSpin: 0,
  });

  // Direct DOM refs for 60fps silky unified travel + 360° flips
  const progressBarRef = useRef(null);
  const heroRef = useRef(null);
  const heroCopyRef = useRef(null);
  const noiseRefs = useRef([]);
  const storyRef = useRef(null);
  const storyPhoneAnchorRef = useRef(null);
  const storyTextRef = useRef(null);
  const storyGlowRef = useRef(null);
  const storyCalloutRef = useRef(null);
  const chapterProgressFillRef = useRef(null);
  const screensRef = useRef(null);
  const shelfPhoneAnchorRef = useRef(null);
  const shelfGlowRef = useRef(null);

  // ONE single physical Google Pixel 9 Pro travelling across Sections 1 -> 2 -> 3
  const travellerRef = useRef(null);
  const travellerRigRef = useRef(null);
  const travellerShadowRef = useRef(null);

  const activeChapter = STORY_CHAPTERS[activeChapterIdx];
  const shelfScreen = FEATURE_SCREENS[selectedShelfIdx];
  const currentScreen = FEATURE_SCREENS[displayedScreenIdx] || FEATURE_SCREENS[0];

  const scrollToChapter = (idx) => {
    const story = storyRef.current;
    if (!story) return;
    const vh = window.innerHeight || 800;
    const range = Math.max(1, story.offsetHeight - vh);
    // Land squarely in the dwell window of the chosen chapter
    const slotTarget = idx === 6 ? 6.22 : idx + 0.24;
    const pTarget = clamp(slotTarget / 6.5, 0, 1);
    window.scrollTo({
      top: story.offsetTop + range * pTarget,
      behavior: reduceMotionRef.current ? 'auto' : 'smooth',
    });
  };

  // Trigger a physical 360° flip inside the SAME Pixel phone when changing screens in Section 3
  const handleSelectShelf = (nextIdx) => {
    if (nextIdx === selectedShelfRef.current && !shelfFlipRef.current.active) return;
    selectedShelfRef.current = nextIdx;
    setSelectedShelfIdx(nextIdx);

    if (reduceMotionRef.current) {
      displayedScreenRef.current = nextIdx;
      setDisplayedScreenIdx(nextIdx);
      return;
    }

    const fl = shelfFlipRef.current;
    fl.active = true;
    fl.startTime = performance.now();
    fl.swapped = false;
    fl.targetIdx = nextIdx;
    fl.baseSpin = fl.extraSpin;
  };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotionRef.current = mq.matches;
    smoothYRef.current = window.scrollY;

    const onMq = (e) => {
      reduceMotionRef.current = e.matches;
    };
    const onScrollNav = () => setNavScrolled(window.scrollY > 36);
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };

    mq.addEventListener('change', onMq);
    window.addEventListener('scroll', onScrollNav, { passive: true });
    window.addEventListener('keydown', onKey);
    onScrollNav();

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(48, Math.max(1, now - lastTime));
      lastTime = now;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const isPhone = vw < 820;
      const reduced = reduceMotionRef.current;

      // Exact craft.md exponential scroll smoothing
      const goalY = window.scrollY;
      if (reduced) {
        smoothYRef.current = goalY;
      } else {
        smoothYRef.current +=
          (goalY - smoothYRef.current) * (1 - Math.exp(-dt / 120));
      }
      const s = smoothYRef.current / Math.max(1, vh);
      scrollSRef.current = s;

      // Global top scroll progress hairline
      if (progressBarRef.current) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
        progressBarRef.current.style.transform = `scaleX(${clamp(goalY / maxScroll)})`;
      }

      const heroEl = heroRef.current;
      const storyEl = storyRef.current;
      const screensEl = screensRef.current;
      const heroRect = heroEl ? heroEl.getBoundingClientRect() : null;
      const storyRect = storyEl ? storyEl.getBoundingClientRect() : null;
      const screensRect = screensEl ? screensEl.getBoundingClientRect() : null;

      // 1. Section 1 → Section 2 travel progress (0 at hero top, 1 when #story hits top)
      const t1 = storyRect ? clamp(1 - storyRect.top / vh, 0, 1) : 0;
      const e1 = easeInOutCubic(t1);

      // Hero text fade & noise-word scatter
      if (heroCopyRef.current) {
        const fade = smoothstep(clamp(t1 * 1.35, 0, 1));
        heroCopyRef.current.style.opacity = String(1 - fade);
        heroCopyRef.current.style.transform = `translate3d(0, ${-fade * 48}px, 0)`;
      }
      noiseRefs.current.forEach((el, i) => {
        if (!el) return;
        const w = NOISE_WORDS[i];
        const drift = reduced ? 0 : Math.sin(now * 0.00055 * w.speed + i) * 10;
        const scatterX = t1 * (w.x < 50 ? -95 : 95) * w.speed;
        const scatterY = -t1 * 60 * w.speed;
        const op = (1 - smoothstep(clamp(t1 * 1.2, 0, 1))) * (isPhone ? 0.16 : 0.42);
        el.style.opacity = String(op);
        el.style.transform = `translate3d(${scatterX}px, ${scatterY + drift}px, 0)`;
      });

      // 2. Section 2 (#story) continuous flip & sync math
      const storyRange = storyEl ? Math.max(1, storyEl.offsetHeight - vh) : 1;
      const storyP = storyRect ? clamp(-storyRect.top / storyRange, 0, 1) : 0;
      const slotPos = storyP * 6.5; // 0..6.5 (0..6 flips, 6..6.5 dwell on back)

      let displayChapterIdx = 0;
      let storyRy = 0;
      let storyRx = 2;
      let storyRz = -1.6;
      let storyScale = 1;
      let textOpacity = 1;
      let textShiftY = 0;

      if (slotPos < 6) {
        const k = Math.floor(slotPos); // 0..5
        const localT = slotPos - k; // 0..1
        const curCh = STORY_CHAPTERS[k];
        const nxtCh = STORY_CHAPTERS[k + 1];

        // Dwell front-facing 0..0.52, perform smooth rotation 0.52..1.00
        const u = clamp((localT - 0.52) / 0.48, 0, 1);
        const easeU = easeInOutSine(u);

        if (k < 5) {
          // FULL 360° FLIP: midpoint u=0.5 => exact 180° backside!
          storyRy = k * 360 + easeU * 360;
          // Swap BOTH image and left text at exact 180° midpoint while front screen is hidden!
          displayChapterIdx = u < 0.5 ? k : k + 1;
        } else {
          // Chapter 06 -> 07 (Trust Back Face): HALF 180° FLIP to matte Pixel camera visor!
          storyRy = 5 * 360 + easeU * 180;
          displayChapterIdx = u < 0.5 ? 5 : 6;
        }

        // Subtle tactile breathing tilt + pull-back during spin
        const gentleWave = Math.sin(clamp(localT / 0.52, 0, 1) * Math.PI) * 5;
        storyRy += u === 0 ? gentleWave : 0;
        storyRx = lerp(curCh.rx, nxtCh.rx, easeU);
        storyRz = lerp(curCh.rz, nxtCh.rz, easeU);
        storyScale = 1 - Math.sin(easeU * Math.PI) * 0.06;

        // Text fades smoothly OUT as phone turns away, swaps at exact u=0.5, fades IN as new screen turns forward!
        if (u > 0 && u < 1) {
          if (u < 0.5) {
            const outP = smoothstep(clamp((u - 0.16) / 0.3, 0, 1));
            textOpacity = 1 - outP;
            textShiftY = -outP * 16;
          } else {
            const inP = smoothstep(clamp((u - 0.54) / 0.3, 0, 1));
            textOpacity = inP;
            textShiftY = (1 - inP) * 16;
          }
        }
      } else {
        // Chapter 07 (Trust Back Face) rests cleanly at 1980° (5*360 + 180)
        storyRy = 5 * 360 + 180;
        displayChapterIdx = 6;
        storyRx = 2;
        storyRz = 0;
      }

      // Apply synced left-column chapter state + text opacity
      if (displayChapterIdx !== activeIdxRef.current) {
        activeIdxRef.current = displayChapterIdx;
        setActiveChapterIdx(displayChapterIdx);
      }
      if (storyTextRef.current) {
        storyTextRef.current.style.opacity = String(textOpacity);
        storyTextRef.current.style.transform = `translate3d(0, ${textShiftY}px, 0)`;
      }
      if (storyCalloutRef.current) {
        const ch = STORY_CHAPTERS[displayChapterIdx];
        storyCalloutRef.current.style.opacity = ch.isBack ? '0' : String(textOpacity);
      }
      if (storyGlowRef.current) {
        storyGlowRef.current.style.background = `radial-gradient(circle, ${STORY_CHAPTERS[displayChapterIdx].glow} 0%, transparent 66%)`;
      }
      if (chapterProgressFillRef.current) {
        chapterProgressFillRef.current.style.transform = `scaleX(${clamp(storyP, 0, 1)})`;
      }

      // 3. Section 2 → Section 3 travel progress (0 while pinned in #story, 1 when #screens arrives)
      const t3 = screensRect ? clamp((vh - screensRect.top) / (vh * 0.88), 0, 1) : 0;
      const e3 = easeInOutCubic(t3);

      // Update interactive 360° spin in Section 3
      const fl = shelfFlipRef.current;
      let shelfSpinDelta = fl.extraSpin;
      if (fl.active) {
        const u = clamp((now - fl.startTime) / fl.duration, 0, 1);
        const eased = easeInOutSine(u);
        shelfSpinDelta = fl.baseSpin + eased * 360;
        fl.extraSpin = shelfSpinDelta;

        // Swap the screen right at the exact 180° backside midpoint!
        if (!fl.swapped && u >= 0.5) {
          fl.swapped = true;
          displayedScreenRef.current = fl.targetIdx;
          setDisplayedScreenIdx(fl.targetIdx);
        }
        if (u >= 1) {
          fl.active = false;
        }
      }

      // - While in Hero / Story (including back face entering Section 3): exact synced story screen!
      // - Right as Section 3 begins turning the phone back around (t3 > 0.1, still facing away!): swap to selected shelf screen!
      let targetScreenIdx =
        displayChapterIdx < 6 ? displayChapterIdx : 5;
      if (t3 > 0.1) {
        targetScreenIdx = fl.active && !fl.swapped ? displayedScreenRef.current : selectedShelfRef.current;
      }
      if (targetScreenIdx !== displayedScreenRef.current && !(t3 > 0.1 && fl.active)) {
        displayedScreenRef.current = targetScreenIdx;
        setDisplayedScreenIdx(targetScreenIdx);
      }

      // 4. Compute the 3 physical anchors (measured live!)
      const bRect = storyPhoneAnchorRef.current?.getBoundingClientRect();
      const cRect = shelfPhoneAnchorRef.current?.getBoundingClientRect();

      // Anchor A: Peeping top edge of the actual SAME Pixel phone at the bottom of Section 1!
      const hA = isPhone ? Math.min(vh * 0.58, 460) : Math.min(vh * 0.74, 620);
      const heroBottom = heroRect ? heroRect.bottom : vh;
      const anchorA = {
        x: vw / 2,
        y: heroBottom + hA * (isPhone ? 0.34 : 0.36),
        h: hA,
        rx: 14,
        ry: 0,
        rz: 0,
        scale: 1,
      };

      // Anchor B: Story section right column (or centered below copy on mobile)
      const anchorB = bRect && bRect.height > 20
        ? {
            x: bRect.left + bRect.width / 2,
            y: bRect.top + bRect.height / 2,
            h: bRect.height,
            rx: storyRx,
            ry: storyRy,
            rz: storyRz,
            scale: storyScale,
          }
        : anchorA;

      // Anchor C: Section 3 (#screens) preview anchor (phone turns remaining 180° to face front cleanly!)
      const anchorC = cRect && cRect.height > 20
        ? {
            x: cRect.left + cRect.width / 2,
            y: cRect.top + cRect.height / 2,
            h: cRect.height,
            rx: 0,
            ry: 6 * 360 + shelfSpinDelta, // 2160° = clean front face + interactive tab spin!
            rz: 0,
            scale: 1,
          }
        : anchorB;

      // Blend A -> B -> C seamlessly!
      let pose = anchorA;
      if (t1 > 0) {
        pose = {
          x: lerp(anchorA.x, anchorB.x, e1),
          y: lerp(anchorA.y, anchorB.y, e1),
          h: lerp(anchorA.h, anchorB.h, e1),
          rx: lerp(anchorA.rx, anchorB.rx, e1),
          ry: lerp(anchorA.ry, anchorB.ry, e1),
          rz: lerp(anchorA.rz, anchorB.rz, e1),
          scale: lerp(anchorA.scale, anchorB.scale, e1),
        };
      }
      if (t3 > 0) {
        pose = {
          x: lerp(pose.x, anchorC.x, e3),
          y: lerp(pose.y, anchorC.y, e3),
          h: lerp(pose.h, anchorC.h, e3),
          rx: lerp(pose.rx, anchorC.rx, e3),
          ry: lerp(pose.ry, anchorC.ry, e3),
          rz: lerp(pose.rz, anchorC.rz, e3),
          scale: lerp(pose.scale, anchorC.scale, e3),
        };
      }

      const bob =
        reduced || t1 < 0.08
          ? 0
          : Math.sin((now / 3600) * Math.PI * 2) * (isPhone ? 3 : 6);

      // Update the ONE fixed traveller Pixel phone
      const trEl = travellerRef.current;
      const trRig = travellerRigRef.current;
      const trShadow = travellerShadowRef.current;

      if (trEl && trRig) {
        const w = pose.h * ASPECT;
        // Let the phone scroll naturally off the top once Section 3 leaves the viewport
        const offTop = cRect && cRect.bottom < -120;
        const opacity = offTop ? 0 : 1;

        trEl.style.width = `${w}px`;
        trEl.style.height = `${pose.h}px`;
        trEl.style.opacity = String(opacity);
        trEl.style.visibility = opacity === 0 ? 'hidden' : 'visible';
        trEl.style.transform = `translate3d(${pose.x - w / 2}px, ${pose.y - pose.h / 2 + bob}px, 0)`;

        const thickness = clamp(w * 0.052, 8, 16);
        trRig.style.setProperty('--d', `${thickness}px`);
        trRig.style.transform = `scale(${pose.scale}) rotateX(${pose.rx}deg) rotateY(${pose.ry}deg) rotateZ(${pose.rz}deg)`;

        if (trShadow) {
          const edgeNarrow = Math.max(
            0.22,
            Math.abs(Math.cos((pose.ry * Math.PI) / 180))
          );
          trShadow.style.opacity = String(clamp(t1 * 1.2, 0.25, 0.8));
          trShadow.style.transform = `translateX(-50%) scaleX(${edgeNarrow})`;
        }
      }

      // Sync Section 3 shelf ambient glow
      if (shelfGlowRef.current) {
        const sh = FEATURE_SCREENS[selectedShelfRef.current] || FEATURE_SCREENS[0];
        shelfGlowRef.current.style.background = `radial-gradient(circle, ${sh.glow} 0%, transparent 66%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      mq.removeEventListener('change', onMq);
      window.removeEventListener('scroll', onScrollNav);
      window.removeEventListener('keydown', onKey);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={styles.pageRoot}
      style={{ '--active-accent': activeChapter.accent }}
    >
      <AmbientStrands accentColor={activeChapter.accent} progressRef={scrollSRef} />

      <div ref={progressBarRef} className={styles.scrollProgress} aria-hidden="true" />

      {/* Fixed Frosted Glass Navbar */}
      <header className={`${styles.nav} ${navScrolled ? styles.navScrolled : ''}`}>
        <div className={styles.navInner}>
          <a href="#top" className={styles.brand} aria-label="ZAHAYY home">
            <img src="/zahayy-logo.png" alt="ZAHAYY" className={styles.brandImg} />
          </a>

          <nav className={styles.navLinks} aria-label="Primary">
            <a href="#story">The Story</a>
            <a href="#screens">Screens</a>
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
            <a href="#story" onClick={() => setMobileMenuOpen(false)}>The Story</a>
            <a href="#screens" onClick={() => setMobileMenuOpen(false)}>Screens</a>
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

      {/* THE ONE REAL TRAVELLING GOOGLE PIXEL 9 PRO (Section 1 Peep → Section 2 360° Flip Story → Section 3 Interactive Shelf) */}
      <div ref={travellerRef} className={styles.traveller} aria-hidden="true">
        <div ref={travellerRigRef} className={styles.travellerRig}>
          {/* Front Face with seamless app-theme-matched inner padding */}
          <div className={styles.frontFace}>
            <div className={styles.frameRim} />
            <div className={styles.bezel}>
              <div className={styles.earpiece} />
              <div
                className={styles.screen}
                style={{
                  background: currentScreen.screenBg,
                  padding: currentScreen.screenPad,
                }}
              >
                <div
                  className={styles.screenInnerFrame}
                  style={{ borderRadius: currentScreen.screenRadius }}
                >
                  {FEATURE_SCREENS.map((scr, sIdx) => (
                    <img
                      key={scr.id}
                      src={scr.src}
                      alt={sIdx === displayedScreenIdx ? scr.alt : ''}
                      aria-hidden={sIdx !== displayedScreenIdx}
                      className={styles.screenImg}
                      style={{
                        opacity: sIdx === displayedScreenIdx ? 1 : 0,
                        zIndex: sIdx === displayedScreenIdx ? 2 : 1,
                      }}
                      draggable={false}
                      loading="eager"
                      decoding="sync"
                    />
                  ))}
                </div>
                <div className={styles.screenInnerShadow} />
                <div className={styles.glassSheen} />
                <div className={styles.punchHole}>
                  <span className={styles.punchLens} />
                </div>
              </div>
            </div>
          </div>

          {/* Extruded Titanium Side Rails */}
          <div className={styles.railRight}>
            <span className={styles.powerBtn} />
            <span className={styles.volumeRocker} />
          </div>
          <div className={styles.railLeft} />

          {/* Back Face — Iconic Google Pixel 9 Pro Horizontal Camera Visor + Real ZAHAYY Logo */}
          <div className={styles.backFace}>
            <div className={styles.visorPill}>
              <div className={styles.visorWindow}>
                <div className={styles.lensCluster}>
                  <span className={styles.lensOuter}><span className={styles.lensGlass} /></span>
                  <span className={styles.lensOuter}><span className={styles.lensGlass} /></span>
                  <span className={styles.lensPeriscope}><span className={styles.lensPeriscopeInner} /></span>
                </div>
                <div className={styles.sensorCol}>
                  <span className={styles.ledFlash} />
                  <span className={styles.tempSensor} />
                </div>
              </div>
            </div>

            <div className={styles.backCenter}>
              <img src="/zahayy-logo.png" alt="" className={styles.backLogoImg} />
              <span className={styles.backTagline}>Morning &amp; Evening Briefs</span>
            </div>

            <div className={styles.backSpecCard}>
              <div className={styles.backSpecRow}>
                <span>Format</span>
                <strong>Read · Listen · Live</strong>
              </div>
              <div className={styles.backSpecRow}>
                <span>Edition</span>
                <strong>Up to 10 stories</strong>
              </div>
              <div className={styles.backSpecRow}>
                <span>Sources</span>
                <strong>Always linked</strong>
              </div>
              <div className={styles.backSpecFoot}>
                ZERO ALGORITHMIC FILLER
              </div>
            </div>
          </div>
        </div>
        <div ref={travellerShadowRef} className={styles.phoneShadow} />
      </div>

      {/* SECTION 1 — ACT 01: THE PROBLEM (Same real Pixel phone peeps up from the bottom!) */}
      <section id="top" ref={heroRef} className={styles.hero}>
        <div className={styles.noiseField} aria-hidden="true">
          {NOISE_WORDS.map((word, i) => (
            <span
              key={word.text}
              ref={(el) => {
                noiseRefs.current[i] = el;
              }}
              className={styles.noiseWord}
              style={{
                left: `${word.x}%`,
                top: `${word.y}%`,
                fontSize: `${word.size}px`,
              }}
            >
              {word.text}
            </span>
          ))}
        </div>

        <div ref={heroCopyRef} className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            WHY WE BUILT ZAHAYY
          </span>
          <h1 className={styles.heroTitle}>
            News shouldn’t
            <br />
            <em>exhaust</em> you.
          </h1>
          <p className={styles.heroSub}>
            Endless scrolls, loud alerts, and clickbait keep you tapping without leaving you informed.
            So we built a calmer way to read, listen, and finish.
          </p>
          <div className={styles.heroActions}>
            <a href="#story" className={styles.btnPrimary}>
              Scroll to unwrap the app
            </a>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnGhost}
            >
              Get it on Google Play
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 2 — ACTS 02–08: PINNED 360° FLIP STORY */}
      <section id="story" ref={storyRef} className={styles.storyTrack}>
        <div className={styles.storyStage}>
          <div ref={storyGlowRef} className={styles.stageGlow} aria-hidden="true" />

          {/* Left Narrative Column — stays in exact 180° midpoint sync with the phone flip */}
          <div className={styles.storyTextCol}>
            <div ref={storyTextRef} className={styles.storyTextInner}>
              <div className={styles.chapterMeta}>
                <span className={styles.eyebrow}>
                  <span className={styles.eyebrowDot} />
                  {activeChapter.index} / 07 — {activeChapter.chapter}
                </span>
              </div>

              <h2 className={styles.chapterTitle}>{activeChapter.title}</h2>
              <p className={styles.chapterLine}>{activeChapter.line}</p>
              <p className={styles.chapterMicro}>{activeChapter.micro}</p>
            </div>

            {/* Prominent Chapter Progress Bar + Clickable Steps */}
            <div className={styles.progressPanel}>
              <div className={styles.progressHeader}>
                <span>{activeChapter.label}</span>
                <strong>{activeChapter.index} / 07</strong>
              </div>
              <div className={styles.progressTrackBig}>
                <span ref={chapterProgressFillRef} className={styles.progressFillBig} />
              </div>
              <div className={styles.chapterDots} aria-label="Story chapters">
                {STORY_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`${styles.chapterDotBtn} ${idx === activeChapterIdx ? styles.chapterDotBtnActive : ''} ${idx < activeChapterIdx ? styles.chapterDotBtnDone : ''}`}
                    onClick={() => scrollToChapter(idx)}
                  >
                    <span className={styles.dotMarker} />
                    <span className={styles.dotText}>{ch.shortLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Anchor where the SAME travelling Pixel Phone parks and flips 360° */}
          <div className={styles.storyPhoneCol}>
            <div ref={storyPhoneAnchorRef} className={styles.storyPhoneAnchor}>
              {activeChapter.callout && (
                <div
                  ref={storyCalloutRef}
                  className={`${styles.floatingCallout} ${
                    activeChapter.callout.side === 'top'
                      ? styles.calloutTop
                      : activeChapter.callout.side === 'bot'
                        ? styles.calloutBot
                        : styles.calloutMid
                  }`}
                >
                  <span className={styles.calloutDot} />
                  {activeChapter.callout.text}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — PICK ANY MOMENT INSIDE ZAHAYY (Same Pixel Phone lands right here!) */}
      <section id="screens" ref={screensRef} className={styles.shelfSection}>
        <div className={styles.container}>
          <div className={styles.shelfLayout}>
            <div className={styles.shelfCopy}>
              <span className={styles.eyebrow}>
                <span className={styles.eyebrowDot} />
                EVERY SCREEN, UNWRAPPED
              </span>
              <h2 className={styles.sectionTitle}>
                Pick any moment inside Zahayy.
              </h2>
              <p className={styles.shelfLead}>
                Tap a feature below — the phone flips right here to show it.
              </p>

              {/* Compact Mobile Pill Tabs */}
              <div className={styles.mobileShelfTabs} role="tablist" aria-label="App screens">
                {FEATURE_SCREENS.map((scr, idx) => {
                  const active = idx === selectedShelfIdx;
                  return (
                    <button
                      key={scr.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`${styles.mobileShelfTab} ${active ? styles.mobileShelfTabActive : ''}`}
                      onClick={() => handleSelectShelf(idx)}
                    >
                      {scr.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Desktop Interactive Stacked Cards */}
              <div className={styles.shelfList} role="tablist" aria-label="App screens">
                {FEATURE_SCREENS.map((scr, idx) => {
                  const active = idx === selectedShelfIdx;
                  return (
                    <button
                      key={scr.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`${styles.shelfBtn} ${active ? styles.shelfBtnActive : ''}`}
                      onClick={() => handleSelectShelf(idx)}
                    >
                      <span className={styles.shelfBtnIdx}>{scr.index}</span>
                      <span className={styles.shelfBtnBody}>
                        <strong>{scr.label}</strong>
                        <small>{scr.line}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Anchor where the SAME travelling Pixel lands & flips on tab click */}
            <div className={styles.shelfPreview}>
              <div ref={shelfGlowRef} className={styles.shelfGlow} aria-hidden="true" />
              <div ref={shelfPhoneAnchorRef} className={styles.shelfPhoneAnchor} />
              <p className={styles.mobileShelfCaption}>{shelfScreen.line}</p>
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED SOURCES */}
      <section id="sources" className={styles.sourcesSection}>
        <div className={styles.container}>
          <div className={styles.sourcesSplit}>
            <div className={styles.sourcesIntro}>
              <span className={styles.eyebrow}>
                <span className={styles.eyebrowDot} />
                TRUSTED SOURCES
              </span>
              <h2 className={styles.sourcesTitle}>
                Information backed
                <br />
                by credible sources.
              </h2>
              <p className={styles.sourcesLead}>
                Every story is summarised objectively, with a direct link to its original reporting.
              </p>
            </div>

            <div className={styles.sourcesGrid}>
              {SOURCES.map((source) => (
                <div key={source.name} className={styles.sourceItem}>
                  <div className={styles.sourceLogoWrap}>
                    {source.logoStyle === 'stacked' ? (
                      <div className={styles.sourceLogoStacked}>
                        <img
                          src={source.logo}
                          alt=""
                          width={source.logoWidth}
                          height={source.logoHeight}
                          className={styles.sourceCrest}
                        />
                        <img
                          src={source.wordmark}
                          alt={source.name}
                          className={styles.sourceWordmark}
                        />
                      </div>
                    ) : source.logoStyle === 'wide' ? (
                      <span className={styles.sourceBsWordmark} aria-hidden="true">
                        Business
                        <br />
                        Standard
                      </span>
                    ) : (
                      <img
                        src={source.logo}
                        alt={source.name}
                        width={source.logoWidth}
                        height={source.logoHeight}
                        className={
                          source.logoStyle === 'tall'
                            ? styles.sourceLogoTall
                            : styles.sourceLogoCircle
                        }
                      />
                    )}
                  </div>
                  <div className={styles.sourceMeta}>
                    <h3 className={source.singleLine ? styles.sourceNameSingle : styles.sourceName}>
                      {source.displayName || source.name}
                    </h3>
                    <p>{source.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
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

      {/* FINAL CTA */}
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
                Take your
                <br />
                mornings <em>back.</em>
              </h2>
              <p className={styles.ctaSub}>
                Download Zahayy on Google Play for calm Morning and Evening briefs shaped around what actually matters to you.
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
                <a className={styles.btnGhost} href="#top">
                  Replay the story
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <img src="/zahayy-logo.png" alt="ZAHAYY" className={styles.footerLogo} />
              <p>Calm, personalized news briefs from trusted sources.</p>
            </div>
            <div className={styles.footerLinks}>
              <a href="#story">The Story</a>
              <a href="#screens">Screens</a>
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

export default ZahayyStoryExperience;
