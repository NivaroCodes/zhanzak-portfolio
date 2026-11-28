'use client';

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';

// A layout effect hides the new page before it is painted, so it cannot flash first.
// The server has no layout, so it gets a plain effect to avoid a React warning.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function PageFade({ children, animate }: { children: ReactNode; animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // Read once: the key below mounts a new PageFade on every route change.
  const shouldAnimate = useRef(animate);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || !shouldAnimate.current) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', clearProps: 'opacity,transform' },
      );
    });
    return () => mm.revert();
  }, []);

  return <div ref={ref}>{children}</div>;
}

// Fades and lifts the page content on route changes. The first page load is not animated.
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  const hasNavigated = useRef(false);
  if (pathname !== firstPath.current) hasNavigated.current = true;

  return (
    <PageFade key={pathname} animate={hasNavigated.current}>
      {children}
    </PageFade>
  );
}
