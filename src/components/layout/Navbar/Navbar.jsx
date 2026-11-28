'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Button from '../../ui/Button/Button';
import { NAV_LINKS, toHomeHash } from '../../../data/navigation';
import { PLAY_STORE_URL } from '../../../data/store';
import logoImg from '../../../assets/images/sahay-logo.png';
import styles from './Navbar.module.css';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <header className={styles.navShell}>
      <div className="wrap">
        <nav className={styles.nav} aria-label="Main navigation">
          <Link className={styles.brand} href="/" aria-label="ZAHAYY home" onClick={closeMenu}>
            <img src={logoImg?.src || logoImg} alt="ZAHAYY logo" width="155" height="42" />
          </Link>

          <div
            className={`${styles.navLinks} ${isOpen ? styles.open : ''}`}
            id="navLinks"
          >
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={toHomeHash(link.href)} onClick={closeMenu}>
                {link.label}
              </a>
            ))}
          </div>

          <div className={styles.navActions}>
            <Link href={PLAY_STORE_URL} target="_blank" aria-label="ZAHAYY play store">
              <Button
                variant="secondary"
                className={styles.desktopBtn}
              >
                Get the app ↗
              </Button>
            </Link>
            <button
              className={styles.menuToggle}
              id="menuToggle"
              aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={isOpen}
              onClick={toggleMenu}
            >
              {isOpen ? '×' : '☰'}
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
