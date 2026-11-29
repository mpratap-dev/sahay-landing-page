import React from 'react';
import Button from '../../ui/Button/Button';
import PhoneFrame from '../../ui/PhoneFrame/PhoneFrame';
import Reveal from '../../ui/Reveal/Reveal';
import { PLAY_STORE_URL } from '../../../data/store';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.wrap}`}>
        <Reveal>
          <h1 className={styles.title}>
            News, distilled
            <br />
            to what <span className={styles.lime}>matters.</span>
          </h1>
          <p className={styles.sub}>
            Concise AI briefs from trusted sources, shaped around your interests
            and city.
          </p>
          <div className={styles.cta}>
            <Button
              variant="primary"
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get it on Google Play
            </Button>
            <Button variant="secondary" href="#features">
              Explore the app
            </Button>
          </div>
        </Reveal>

        <Reveal className={styles.ph}>
          <PhoneFrame
            videoSrc="/brief-slide.mp4"
            poster="/feed.webp"
            alt="ZAHAYY app card feed preview"
          />
        </Reveal>
      </div>
    </section>
  );
}

export default Hero;
