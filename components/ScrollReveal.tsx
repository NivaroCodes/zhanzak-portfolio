'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Fades and lifts every [data-reveal] element the first time it scrolls into view.
export function ScrollReveal() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          onStart: () => {
            el.style.willChange = 'transform, opacity';
          },
          clearProps: 'opacity,transform,willChange',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
