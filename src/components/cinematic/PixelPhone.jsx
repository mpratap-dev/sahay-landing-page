'use client';

import React from 'react';
import styles from './PixelPhone.module.css';

/**
 * Photorealistic 3D Google Pixel 9 Pro hardware mockup with smooth stacked-screen unwrapping.
 * Supports passing an array of `screens` with per-screen `opacity` so each app screen
 * dissolves seamlessly *inside* the glass bezel as the user scrolls.
 */
export function PixelPhone({
  src,
  alt,
  screens,
  editionLabel = 'For You',
  editionSource = 'The Hindu',
  editionAccent = '#b9e769',
  showBack = true,
  showSides = true,
  glareX = 50,
  glareY = 30,
  priority = false,
  className = '',
  style,
}) {
  const layers = screens && screens.length > 0 ? screens : [{ id: 'single', src, alt, opacity: 1 }];

  return (
    <div
      className={`${styles.chassis} ${className}`.trim()}
      style={{
        '--accent': editionAccent,
        '--glare-x': `${glareX}%`,
        '--glare-y': `${glareY}%`,
        ...style,
      }}
    >
      {/* Front Face */}
      <div className={styles.frontFace}>
        <div className={styles.frameRim} aria-hidden="true" />

        <div className={styles.bezel}>
          <div className={styles.earpiece} aria-hidden="true" />

          <div className={styles.screen}>
            {layers.map((layer, idx) => (
              <img
                key={layer.id || layer.src}
                src={layer.src}
                alt={layer.opacity > 0.4 ? layer.alt : ''}
                aria-hidden={layer.opacity <= 0.4}
                className={styles.screenImg}
                style={{
                  opacity: layer.opacity,
                  zIndex: idx + 1,
                }}
                draggable={false}
                loading={priority || idx < 2 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ))}

            <div className={styles.screenInnerShadow} aria-hidden="true" />
            <div className={styles.glassSheen} aria-hidden="true" />

            <div className={styles.punchHole} aria-hidden="true">
              <span className={styles.punchLens} />
            </div>
          </div>
        </div>
      </div>

      {/* Extruded Metallic Side Rails */}
      {showSides && (
        <>
          <div className={styles.railRight} aria-hidden="true">
            <span className={styles.antennaTop} />
            <span className={styles.powerBtn} />
            <span className={styles.volumeRocker} />
            <span className={styles.antennaBottom} />
          </div>
          <div className={styles.railLeft} aria-hidden="true">
            <span className={styles.antennaTop} />
            <span className={styles.antennaMid} />
            <span className={styles.antennaBottom} />
          </div>
          <div className={styles.railTop} aria-hidden="true">
            <span className={styles.micDot} />
            <span className={styles.mmWave} />
          </div>
          <div className={styles.railBottom} aria-hidden="true">
            <span className={styles.usbPort} />
            <span className={styles.speakerGrille} />
            <span className={styles.simTray} />
          </div>
        </>
      )}

      {/* Back Face — Iconic Google Pixel 9 Pro Horizontal Camera Visor */}
      {showBack && (
        <div className={styles.backFace} aria-hidden="true">
          <div className={styles.backGlassSheen} />

          <div className={styles.visorWrap}>
            <div className={styles.visorPill}>
              <div className={styles.visorWindow}>
                <div className={styles.lensCluster}>
                  <span className={styles.lensOuter}>
                    <span className={styles.lensGlass} />
                  </span>
                  <span className={styles.lensOuter}>
                    <span className={styles.lensGlass} />
                  </span>
                  <span className={styles.lensPeriscope}>
                    <span className={styles.lensPeriscopeInner} />
                  </span>
                </div>

                <div className={styles.sensorCol}>
                  <span className={styles.ledFlash} />
                  <span className={styles.tempSensor} />
                </div>
              </div>
            </div>
          </div>

          <div className={styles.backCenter}>
            <img
              src="/zahayy-logo.png"
              alt=""
              className={styles.backLogoImg}
              draggable={false}
            />
            <div className={styles.backTagline}>Morning &amp; Evening Briefs</div>
          </div>

          <div className={styles.backSpecCard}>
            <div className={styles.backSpecRow}>
              <span>View</span>
              <strong>{editionLabel}</strong>
            </div>
            <div className={styles.backSpecRow}>
              <span>Format</span>
              <strong>Read · Listen · Live</strong>
            </div>
            <div className={styles.backSpecRow}>
              <span>Source</span>
              <strong>{editionSource}</strong>
            </div>
            <div className={styles.backSpecFoot}>
              EVERY BRIEF LINKS TO THE ORIGINAL STORY
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PixelPhone;
