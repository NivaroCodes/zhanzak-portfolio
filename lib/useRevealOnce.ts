import { useEffect, type RefObject } from 'react';
import { whenBooted } from './boot';

// The pattern of CertificateCard: each [data-reveal-item] gets data-reveal="run" once, when it comes into view.
// CSS does the motion. Items that come into view together get a growing --stagger, so they start one by one.
export function useRevealOnce(ref: RefObject<HTMLElement | null>, threshold: number) {
  useEffect(() => {
    const root = ref.current;
    // Reduced motion needs no script: the CSS rules that hide the items do not apply.
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-item]'));

    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => {
        item.dataset.reveal = 'run';
      });
      return;
    }

    let observer: IntersectionObserver | undefined;
    const stopWaiting = whenBooted(() => {
      observer = new IntersectionObserver(
        (entries) => {
          entries
            .filter((entry) => entry.isIntersecting)
            .forEach((entry, i) => {
              const item = entry.target as HTMLElement;
              item.style.setProperty('--stagger', String(i));
              item.dataset.reveal = 'run';
              observer?.unobserve(item);
            });
        },
        { threshold },
      );
      items.forEach((item) => observer?.observe(item));
    });

    return () => {
      stopWaiting();
      observer?.disconnect();
      items.forEach((item) => delete item.dataset.reveal);
    };
  }, [ref, threshold]);
}
