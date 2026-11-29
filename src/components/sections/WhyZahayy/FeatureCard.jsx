import React from 'react';
import styles from './WhyZahayy.module.css';

export function FeatureCard({ size = 'standard', eyebrow, title, description }) {
  const sizeClass = size === 'wide' ? styles.cardWide : styles.cardStandard;

  return (
    <article className={`${styles.card} ${sizeClass}`}>
      <span className={styles.cardEyebrow}>{eyebrow}</span>
      <h3 className={styles.cardTitle}>{title}</h3>
      <p className={styles.cardDesc}>{description}</p>
    </article>
  );
}

export default FeatureCard;
