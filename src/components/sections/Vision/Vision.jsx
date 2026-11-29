import React from 'react';
import Reveal from '../../ui/Reveal/Reveal';
import styles from './Vision.module.css';

const PLANNED_ITEMS = [
  'Local Intelligence',
  'Proactive Area Alerts',
  'Civic Assistant',
];

export function Vision() {
  return (
    <section className={`sec ${styles.next}`} id="whats-next">
      <div className="wrap">
        <Reveal>
          <span className={styles.tag}>Not available yet</span>
          <h2 className={styles.title}>What&apos;s next.</h2>
          <p className={styles.lead}>
            Beyond the news. Closer to your neighbourhood.
          </p>
        </Reveal>

        <Reveal as="ul" className={styles.list}>
          {PLANNED_ITEMS.map((item) => (
            <li key={item} className={styles.row}>
              <span>{item}</span>
              <small className={styles.status}>Planned</small>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export default Vision;
