import React from 'react';
import Reveal from '../../ui/Reveal/Reveal';
import { STEPS } from '../../../data/steps';
import styles from './HowItWorks.module.css';

export function HowItWorks() {
  return (
    <section className={`sec ${styles.how}`} id="how-it-works">
      <div className="wrap">
        <Reveal>
          <h2 className={styles.title}>Three steps. That&apos;s it.</h2>
        </Reveal>

        <Reveal as="ol" className={styles.steps}>
          {STEPS.map((step) => (
            <li key={step.num} className={styles.step}>
              <i className={styles.num}>{step.num}</i>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepDesc}>{step.description}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export default HowItWorks;
