import React from 'react';
import Image from 'next/image';
import Reveal from '../../ui/Reveal/Reveal';
import { SOURCES } from '../../../data/sources';
import styles from './TrustedSources.module.css';

export function TrustedSources() {
  return (
    <section className={`sec ${styles.src}`} id="sources">
      <div className="wrap">
        <Reveal>
          <h2 className={styles.title}>Trusted sources. Clear perspective.</h2>
        </Reveal>

        <Reveal as="ul" className={styles.list}>
          {SOURCES.map((source) => (
            <li key={source.name} className={styles.item}>
              <div className={styles.logoWrap}>
                <Image
                  src={source.logo}
                  alt={`${source.name} official logo`}
                  width={source.logoWidth}
                  height={source.logoHeight}
                  className={styles.logo}
                />
              </div>
              {/* <b className={styles.name}>{source.name}</b> */}
              <span className={styles.desc}>{source.description}</span>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export default TrustedSources;
