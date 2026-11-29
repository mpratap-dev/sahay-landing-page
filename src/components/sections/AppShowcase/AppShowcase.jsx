'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import PhoneFrame from '../../ui/PhoneFrame/PhoneFrame';
import Reveal from '../../ui/Reveal/Reveal';
import { SCREENSHOTS } from '../../../data/screenshots';
import styles from './AppShowcase.module.css';

export function AppShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef([]);
  const total = SCREENSHOTS.length;
  const current = SCREENSHOTS[activeIndex];

  const handleKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % total;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section className={`sec ${styles.show}`} id="features">
      <div className={`wrap ${styles.wrap}`}>
        <Reveal className={styles.controls}>
          <h2 className={styles.title}>Designed for the way you read.</h2>

          <div
            className={styles.tabs}
            role="tablist"
            aria-label="App features"
            aria-orientation="vertical"
          >
            {SCREENSHOTS.map((item, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={isSelected}
                  aria-controls={`pane-${item.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  className={styles.tab}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  {item.tab}
                </button>
              );
            })}
          </div>

          <div className={styles.cap} aria-live="polite">
            <h3 className={styles.capTitle}>{current.title}</h3>
            <p className={styles.capSub}>{current.subtitle}</p>
          </div>
        </Reveal>

        <Reveal className={styles.stage}>
          {SCREENSHOTS.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={item.id}
                id={`pane-${item.id}`}
                role="tabpanel"
                aria-labelledby={`tab-${item.id}`}
                aria-hidden={!isActive}
                className={`${styles.pane} ${isActive ? styles.on : ''}`}
              >
                {item.type === 'video' && (
                  <PhoneFrame
                    videoSrc={item.videoSrc}
                    poster={item.poster}
                    alt={item.alt}
                    active={isActive}
                    className={styles.stagePhone}
                  />
                )}
                {item.type === 'phone' && (
                  <PhoneFrame
                    src={item.image}
                    alt={item.alt}
                    className={styles.stagePhone}
                  />
                )}
                {item.type === 'collage' && (
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 860px) 86vw, 360px"
                    className={styles.collage}
                  />
                )}
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}

export default AppShowcase;
