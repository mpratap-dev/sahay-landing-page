import React from 'react';
import Reveal from '../../ui/Reveal/Reveal';
import { FEATURES } from '../../../data/features';
import styles from './WhyZahayy.module.css';

export function WhyZahayy() {
  return (
    <section className={`sec ${styles.why}`} id="why-zahayy">
      <div className="wrap">
        <Reveal className={styles.head}>
          <h2 className={styles.title}>Why ZAHAYY?</h2>
          <p className={styles.sub}>A smarter way to stay informed.</p>
        </Reveal>

        <Reveal className={styles.grid}>
          {FEATURES.map((item) => (
            <div key={item.label} className={styles.cell}>
              <h4 className={styles.label}>{item.label}</h4>
              <h3 className={styles.cellTitle}>{item.title}</h3>
              <p className={styles.cellDesc}>{item.description}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export default WhyZahayy;
