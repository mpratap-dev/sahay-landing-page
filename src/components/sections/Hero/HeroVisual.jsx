import React from 'react';
import feedScreenImg from '../../../assets/images/screens/feed-screen.png';
import styles from './Hero.module.css';

export function HeroVisual() {
  return (
    <div className={styles.heroVisual}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.screenFrame}>
        <img
          src={feedScreenImg?.src || feedScreenImg}
          alt="ZAHAYY app feed showing concise news briefs and topic filters"
          width="320"
          height="693"
        />
      </div>
    </div>
  );
}

export default HeroVisual;
