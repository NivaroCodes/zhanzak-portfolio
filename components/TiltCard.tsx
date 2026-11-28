'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';

// Wraps content in a card that tilts toward the pointer in 3D and shows a soft light spot.
// Disabled for touch devices and when the user prefers reduced motion.
// "maxTilt" limits the angle of both axes, in degrees. "lift" also raises the content by that many pixels.
// "media" is one more condition for the effect, for example a minimum width.
type Props = { children: ReactNode; className?: string; maxTilt?: number; lift?: number; media?: string };

export function TiltCard({ children, className = '', maxTilt, lift, media }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    const query = '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)';

    mm.add(media ? `${query} and ${media}` : query, () => {
      gsap.set(el, { transformPerspective: 900 });
      const rotX = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      const rotY = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      const rise = lift ? gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' }) : undefined;

      // will-change is set only while the card moves.
      let settle: gsap.core.Tween | undefined;

      const onMove = (e: PointerEvent) => {
        settle?.kill();
        el.style.willChange = 'transform';
        const box = el.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width - 0.5;
        const y = (e.clientY - box.top) / box.height - 0.5;
        // x and y run from -0.5 to 0.5.
        rotX(-y * (maxTilt === undefined ? 12 : maxTilt * 2));
        rotY(x * (maxTilt === undefined ? 14 : maxTilt * 2));
        if (lift) rise?.(-lift);
        el.style.setProperty('--shine-x', `${(x + 0.5) * 100}%`);
        el.style.setProperty('--shine-y', `${(y + 0.5) * 100}%`);
      };
      const onLeave = () => {
        rotX(0);
        rotY(0);
        rise?.(0);
        settle?.kill();
        settle = gsap.delayedCall(0.5, () => {
          el.style.willChange = '';
        });
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);

      return () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        settle?.kill();
        gsap.set(el, { clearProps: 'transform,willChange' });
      };
    });

    return () => mm.revert();
  }, [maxTilt, lift, media]);

  return (
    <div ref={ref} className={`tilt ${className}`}>
      {children}
    </div>
  );
}
