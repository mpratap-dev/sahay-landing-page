import React from 'react';
import Reveal from '../../ui/Reveal/Reveal';
import { FAQS } from '../../../data/faq';
import styles from './FAQ.module.css';

export function FAQ() {
  return (
    <section className={`sec ${styles.faq}`} id="faq">
      <div className={`wrap ${styles.wrap}`}>
        <Reveal>
          <h2 className={styles.title}>Frequently asked questions</h2>
        </Reveal>

        <Reveal className={styles.list}>
          {FAQS.map((item) => (
            <details key={item.question} className={styles.item}>
              <summary className={styles.summary}>{item.question}</summary>
              <p className={styles.answer}>{item.answer}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export default FAQ;
