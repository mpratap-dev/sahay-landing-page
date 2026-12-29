'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Subtle ambient flowing light-fibres canvas inspired by the Ambrel energy-fibres design.
 * Drawn in pure Canvas 2D for effortless 60fps across desktop and mobile without WebGL overhead.
 */
export function AmbientStrands({ accentColor = '#b9e769', progressRef }) {
  const canvasRef = useRef(null);
  const accentRef = useRef(accentColor);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const strands = Array.from({ length: 18 }, (_, i) => ({
      offset: (i / 17) * 2 - 1,
      amp: 26 + (i % 5) * 18,
      freq: 0.9 + (i % 4) * 0.28,
      phase: i * 0.62,
      alpha: 0.04 + (i % 3) * 0.025,
      width: 0.8 + (i % 3) * 0.45,
      tint: i % 3 === 0 ? 'accent' : i % 3 === 1 ? 'blue' : 'violet',
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (time) => {
      const t = reduceMotion ? 0 : time * 0.00038;
      const scrollS = progressRef?.current ?? 0;

      ctx.clearRect(0, 0, width, height);

      const centerY = height * (0.48 - Math.sin(scrollS * 0.45) * 0.08);
      const spreadY = height * (0.28 + Math.min(scrollS * 0.04, 0.14));

      for (let i = 0; i < strands.length; i += 1) {
        const s = strands[i];
        const baseY = centerY + s.offset * spreadY;
        const twist = Math.sin(scrollS * 0.6 + s.phase) * 24;

        ctx.beginPath();
        const steps = 36;
        for (let j = 0; j <= steps; j += 1) {
          const u = j / steps;
          const x = u * width;
          const wave =
            Math.sin(u * Math.PI * 2 * s.freq + t + s.phase + scrollS * 0.55) *
              s.amp +
            Math.cos(u * Math.PI * 1.5 - t * 0.7 + s.phase) * twist;
          const converge = 1 - Math.exp(-Math.pow((u - 0.5) * 2.4, 2)) * 0.45;
          const y = baseY + wave * converge;
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const grad = ctx.createLinearGradient(0, baseY, width, baseY);
        const col =
          s.tint === 'accent'
            ? accentRef.current
            : s.tint === 'blue'
              ? '#6ea8ff'
              : '#b9e769';

        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.24, col);
        grad.addColorStop(0.5, '#eaf4ff');
        grad.addColorStop(0.76, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.strokeStyle = grad;
        ctx.globalAlpha = s.alpha;
        ctx.lineWidth = s.width;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        opacity: 0.9,
      }}
    />
  );
}

export default AmbientStrands;
