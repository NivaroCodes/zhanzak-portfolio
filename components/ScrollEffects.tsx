'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePathname } from 'next/navigation';

const MAX_BOOST = 4; // the marquee runs at most 5x its base speed

// Top progress bar, plus a marquee that speeds up while the page scrolls fast.
export function ScrollEffects() {
  const barRef = useRef<HTMLDivElement>(null);
  // Each route has its own height, and only some have a marquee, so set up again after navigation.
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // The speed boost does work on every frame of a scroll, so only devices with a mouse get it.
      const boost = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const tracks = document.querySelectorAll<HTMLElement>('.marquee-track');
      let lastY = window.scrollY;
      let lastTime = performance.now();
      let target = 1;
      let rate = 1;
      let frame = 0;

      const setRate = (value: number) => {
        // updatePlaybackRate changes speed without making the track jump.
        tracks.forEach((track) => track.getAnimations().forEach((a) => a.updatePlaybackRate(value)));
      };

      const tick = () => {
        target += (1 - target) * 0.05;
        rate += (target - rate) * 0.1;
        if (Math.abs(rate - 1) < 0.01 && Math.abs(target - 1) < 0.01) {
          rate = target = 1;
          frame = 0;
        } else {
          frame = requestAnimationFrame(tick);
        }
        setRate(rate);
      };

      const drawProgress = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      };

      const onScroll = () => {
        const now = performance.now();
        const speed = Math.abs(window.scrollY - lastY) / Math.max(16, now - lastTime); // px per ms
        lastY = window.scrollY;
        lastTime = now;
        if (boost) {
          target = Math.max(target, 1 + Math.min(MAX_BOOST, speed * 1.5));
          if (!frame) frame = requestAnimationFrame(tick);
        }
        drawProgress();
      };

      drawProgress();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', drawProgress);
      // The page height can also change without a scroll or resize (filters, fonts).
      const heightWatcher = new ResizeObserver(drawProgress);
      heightWatcher.observe(document.body);

      return () => {
        heightWatcher.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', drawProgress);
        cancelAnimationFrame(frame);
        setRate(1);
      };
    });

    return () => mm.revert();
  }, [pathname]);

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />;
}
