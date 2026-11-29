'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './PhoneFrame.module.css';

export function PhoneFrame({
  src,
  alt,
  videoSrc,
  poster,
  active = true,
  className = '',
  cropBottom = false,
  priority = false,
}) {
  const videoRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!videoSrc) return undefined;
    const video = videoRef.current;
    const container = frameRef.current;
    if (!video || !container) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isInView = false;

    const syncPlayback = () => {
      if (!video) return;
      if (motionQuery.matches || !active || !isInView) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.25 }
    );

    observer.observe(container);
    motionQuery.addEventListener('change', syncPlayback);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', syncPlayback);
    };
  }, [videoSrc, active]);

  return (
    <div
      ref={frameRef}
      className={`${styles.phone} ${cropBottom ? styles.cropBottom : ''} ${className}`.trim()}
    >
      {videoSrc ? (
        <video
          ref={videoRef}
          className={styles.media}
          src={videoSrc}
          poster={poster}
          autoPlay={active}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={alt}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 860px) 86vw, 360px"
          className={styles.media}
          priority={priority}
        />
      )}
    </div>
  );
}

export default PhoneFrame;
