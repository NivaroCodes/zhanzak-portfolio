'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// A terminal cursor. It blinks only when motion is allowed, and stays solid otherwise.
export function BlinkingCursor() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      el.style.willChange = 'opacity';
      // Hard on and off steps, like a real terminal.
      gsap.timeline({ repeat: -1 }).set(el, { opacity: 0 }, 0.5).set(el, { opacity: 1 }, 1);
      return () => {
        el.style.willChange = '';
      };
    });

    return () => mm.revert();
  }, []);

  return <span ref={ref} className="status-cursor" aria-hidden="true" />;
}
