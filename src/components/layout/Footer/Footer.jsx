import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FOOTER_LINKS, toHomeHash } from '../../../data/navigation';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.footerInner}`}>
        <Link className={styles.logo} href="/" aria-label="ZAHAYY home">
          <Image src="/logo.png" alt="ZAHAYY" width={85} height={18} />
        </Link>

        <nav className={styles.links} aria-label="Footer">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.label} href={toHomeHash(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
