'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { NAV_LINKS, toHomeHash } from '../../../data/navigation';
import styles from './Navbar.module.css';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeMenu]);

  return (
    <header className={styles.nav}>
      <div className={`wrap ${styles.navInner}`}>
        <Link className={styles.logo} href="/" aria-label="ZAHAYY home" onClick={closeMenu}>
          <Image src="/logo.png" alt="ZAHAYY" width={104} height={22} priority />
        </Link>

        <nav className={styles.links} aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={toHomeHash(link.href)}>
              {link.label}
            </a>
          ))}
        </nav>

        <a className={styles.cta} href={toHomeHash('#get')}>
          Get the app
        </a>

        <button
          type="button"
          className={styles.burger}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={toggleMenu}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <nav
        id="mobile-menu"
        className={`${styles.menu} ${isOpen ? styles.open : ''}`}
        aria-label="Mobile"
        hidden={!isOpen}
      >
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={toHomeHash(link.href)} onClick={closeMenu}>
            {link.label}
          </a>
        ))}
        <a className={styles.menuBtn} href={toHomeHash('#get')} onClick={closeMenu}>
          Get the app
        </a>
      </nav>
    </header>
  );
}

export default Navbar;
