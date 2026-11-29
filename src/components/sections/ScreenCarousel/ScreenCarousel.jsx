'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Reveal from '../../ui/Reveal/Reveal';
import styles from './ScreenCarousel.module.css';

const SCREENS = [
  { src: '/posters/feed-screen.webp', alt: 'ZAHAYY swipeable feed screen' },
  { src: '/posters/brief-view.webp', alt: 'ZAHAYY daily brief screen' },
  { src: '/posters/detail-view.webp', alt: 'ZAHAYY article detail screen' },
  { src: '/posters/interests.webp', alt: 'ZAHAYY interests selection screen' },
];

const LOOP_SCREENS = [...SCREENS, ...SCREENS];
const SPEED_PX_PER_SEC = 38;

export function ScreenCarousel() {
  const railRef = useRef(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const getHalfWidth = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return 0;
    return rail.scrollWidth / 2;
  }, []);

  const applyTransform = useCallback(
    (nextOffset) => {
      const rail = railRef.current;
      const half = getHalfWidth();
      if (!rail || half <= 0) return;

      let wrapped = nextOffset % half;
      if (wrapped < 0) wrapped += half;
      offsetRef.current = wrapped;
      rail.style.transform = `translate3d(-${wrapped.toFixed(2)}px, 0, 0)`;
    },
    [getHalfWidth]
  );

  /* Continuous smooth marquee that respects prefers-reduced-motion */
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!motionQuery.matches && !pausedRef.current && !draggingRef.current) {
        applyTransform(offsetRef.current + SPEED_PX_PER_SEC * dt);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applyTransform]);

  const stepBy = useCallback(
    (direction) => {
      const rail = railRef.current;
      if (!rail) return;
      const firstCard = rail.querySelector(`.${styles.card}`);
      const cardStep = firstCard ? firstCard.getBoundingClientRect().width + 24 : 324;
      applyTransform(offsetRef.current + direction * cardStep);
    },
    [applyTransform]
  );

  const onPointerDown = useCallback((e) => {
    draggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - dragStartXRef.current;
      applyTransform(dragStartOffsetRef.current - dx);
    },
    [applyTransform]
  );

  const onPointerUp = useCallback(() => {
    draggingRef.current = false;
    setIsDragging(false);
  }, []);

  return (
    <section className={`sec ${styles.section}`} aria-label="Inside ZAHAYY">
      <div className="wrap">
        <Reveal className={styles.head}>
          <div>
            <h2 className={styles.title}>Every screen, built for calm.</h2>
            <p className={styles.sub}>
              No clutter, no endless scroll — just the story in front of you.
            </p>
          </div>
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => stepBy(-1)}
              aria-label="Previous screen"
            >
              ‹
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => stepBy(1)}
              aria-label="Next screen"
            >
              ›
            </button>
          </div>
        </Reveal>
      </div>

      <Reveal>
        <div
          className={`${styles.viewport} ${isDragging ? styles.grabbing : ''}`}
          onPointerEnter={() => {
            pausedRef.current = true;
          }}
          onPointerLeave={() => {
            pausedRef.current = false;
            onPointerUp();
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="region"
          aria-roledescription="carousel"
          aria-label="ZAHAYY app screens"
        >
          <div ref={railRef} className={styles.rail}>
            {LOOP_SCREENS.map((screen, idx) => (
              <div
                key={`${screen.src}-${idx}`}
                className={styles.card}
                aria-hidden={idx >= SCREENS.length}
              >
                <Image
                  src={screen.src}
                  alt={idx < SCREENS.length ? screen.alt : ''}
                  width={470}
                  height={836}
                  className={styles.poster}
                  sizes="(max-width: 860px) 70vw, 300px"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default ScreenCarousel;
