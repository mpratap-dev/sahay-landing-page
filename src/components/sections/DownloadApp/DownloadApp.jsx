import React from 'react';
import Button from '../../ui/Button/Button';
import PhoneFrame from '../../ui/PhoneFrame/PhoneFrame';
import Reveal from '../../ui/Reveal/Reveal';
import { PLAY_STORE_URL } from '../../../data/store';
import styles from './DownloadApp.module.css';

export function DownloadApp() {
  return (
    <section className={`sec ${styles.end}`} id="get">
      <div className="wrap">
        <Reveal>
          <h2 className={styles.title}>
            Stay informed.
            <br />
            Stay <span className={styles.lime}>ahead.</span>
          </h2>
          <p className={styles.sub}>Make room for what matters.</p>
          <Button
            variant="primary"
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get it on Google Play
          </Button>
        </Reveal>

        <Reveal className={styles.ph}>
          <PhoneFrame
            src="/posters/feed-screen.webp"
            alt="ZAHAYY Daily Brief screen"
            cropBottom
            className={styles.phone}
          />
        </Reveal>
      </div>
    </section>
  );
}

export default DownloadApp;
