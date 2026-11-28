'use client';

import { useEffect } from 'react';
import gsap from 'gsap';

const POOL_SIZE = 20;
const SPACING = 14; // px between two trail squares
const MAX_PULL = 8; // px

// Pixel cursor trail and magnetic buttons. Mouse only, off with reduced motion.
export function CursorEffects() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      // The same 20 nodes are reused for the whole trail.
      const dots = Array.from({ length: POOL_SIZE }, () => {
        const dot = document.createElement('span');
        dot.className = 'trail-dot';
        dot.setAttribute('aria-hidden', 'true');
        document.body.appendChild(dot);
        return dot;
      });
      let next = 0;
      let lastX = 0;
      let lastY = 0;
      let magnet: HTMLElement | null = null;
      let origin = { x: 0, y: 0, w: 1, h: 1 };

      const release = () => {
        if (magnet) magnet.style.translate = '';
        magnet = null;
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;

        if (Math.hypot(e.clientX - lastX, e.clientY - lastY) >= SPACING) {
          lastX = e.clientX;
          lastY = e.clientY;
          const dot = dots[next];
          next = (next + 1) % POOL_SIZE;
          // Snap to a small grid for a pixel look.
          const x = Math.round(e.clientX / 4) * 4 + 6;
          const y = Math.round(e.clientY / 4) * 4 + 8;
          dot.getAnimations().forEach((a) => a.cancel());
          dot.animate(
            [
              { opacity: 0.85, transform: `translate(${x}px, ${y}px) scale(1)` },
              { opacity: 0, transform: `translate(${x}px, ${y}px) scale(0.4)` },
            ],
            { duration: 420, easing: 'ease-out' },
          );
        }

        const button = (e.target as Element).closest?.<HTMLElement>('.btn') ?? null;
        if (button !== magnet) {
          release();
          magnet = button;
          if (magnet) {
            // Measured once on entry, so the moving button does not feed back into the math.
            const box = magnet.getBoundingClientRect();
            origin = { x: box.left + box.width / 2, y: box.top + box.height / 2, w: box.width, h: box.height };
          }
        }
        if (magnet) {
          let x = ((e.clientX - origin.x) / (origin.w / 2)) * MAX_PULL;
          let y = ((e.clientY - origin.y) / (origin.h / 2)) * MAX_PULL;
          const length = Math.hypot(x, y);
          if (length > MAX_PULL) {
            x *= MAX_PULL / length;
            y *= MAX_PULL / length;
          }
          magnet.style.translate = `${x}px ${y}px`;
        }
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', release, { passive: true });
      document.documentElement.addEventListener('pointerleave', release);

      return () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('scroll', release);
        document.documentElement.removeEventListener('pointerleave', release);
        release();
        dots.forEach((dot) => dot.remove());
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
