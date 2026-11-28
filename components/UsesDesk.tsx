'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { whenBooted } from '../lib/boot';
import { uses, type UsesSectionId } from '../lib/content';
import { PixelIcon } from '../lib/pixelIcon';
import { USES_MASKS } from '../lib/pixelMasks';
import { DeskObjects } from './DeskScene';

const ORDER: UsesSectionId[] = ['hardware', 'software', 'services', 'settings'];
const number = (id: UsesSectionId) => String(ORDER.indexOf(id) + 1).padStart(2, '0');
const CAPTIONS = Object.fromEntries(ORDER.map((id) => [id, `${number(id)} ${uses[id].title}`])) as Record<
  UsesSectionId,
  string
>;

// The build and the hops, with a small margin (see the intro rules in app/globals.css).
const INTRO_MS = 2000;

export function UsesDesk() {
  const rootRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<UsesSectionId>('hardware');

  // The intro runs once, when the desk is in view. This is the pattern of CertificateCard.
  useEffect(() => {
    const desk = deskRef.current;
    if (!desk) return;
    let timer: number | undefined;
    let observer: IntersectionObserver | undefined;

    // Reduced motion has no intro: the CSS rules that hide the art do not apply.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      desk.dataset.intro = 'done';
      return;
    }

    const stopWaiting = whenBooted(() => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer?.disconnect();
          desk.dataset.intro = 'run';
          timer = window.setTimeout(() => {
            desk.dataset.intro = 'done';
          }, INTRO_MS);
        },
        { threshold: 0.3 },
      );
      observer.observe(desk);
    });

    return () => {
      stopWaiting();
      observer?.disconnect();
      window.clearTimeout(timer);
      delete desk.dataset.intro;
    };
  }, []);

  // The active section is the last one whose top has passed the line at 45% of the screen.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const triggers = ORDER.map((id, i) =>
      ScrollTrigger.create({
        trigger: `#uses-${id}`,
        start: 'top 45%',
        onEnter: () => setActive(id),
        onLeaveBack: () => setActive(ORDER[Math.max(0, i - 1)] ?? 'hardware'),
      }),
    );
    // The last section can be too short to reach that line, so the end of the page also selects it.
    triggers.push(
      ScrollTrigger.create({
        start: () => ScrollTrigger.maxScroll(window) - 2,
        end: 'max',
        onEnter: () => setActive('settings'),
        onLeaveBack: () => setActive('services'),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(rootRef);

    // From 640px, each leader line draws from its label.
    mm.add('(min-width: 640px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.uses-item').forEach((item) => {
        gsap.from(item.querySelector('.uses-leader'), {
          scaleX: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: item, start: 'top 90%', once: true },
        });
      });
    });

    // Below 640px, each section only fades up.
    mm.add('(max-width: 639.98px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.uses-section').forEach((section) => {
        gsap.from(section, {
          y: 28,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: { trigger: section, start: 'top 90%', once: true },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="uses-layout" ref={rootRef}>
      <div className="uses-stage">
        <nav className="desk" ref={deskRef} aria-label="Desk objects">
          <DeskObjects captions={CAPTIONS} active={active} />
          <span className="desk-scan" aria-hidden="true" />
        </nav>
      </div>

      {/* On a tablet, the tabs sit between the desk and the list. */}
      <nav className="uses-tabs" aria-label="Sections">
        <ul>
          {ORDER.map((id) => (
            <li key={id}>
              <a href={`#uses-${id}`} aria-current={id === active ? 'location' : undefined}>
                {uses[id].title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="uses-text">
        {ORDER.map((id) => (
          <section className="uses-section" id={`uses-${id}`} aria-labelledby={`uses-${id}-title`} key={id}>
            <h2 className="uses-heading" id={`uses-${id}-title`}>
              <span className="uses-number">{number(id)}</span>
              {uses[id].title}
            </h2>
            {uses[id].items.length ? (
              <ul className="uses-items">
                {uses[id].items.map((item) => (
                  <li className="uses-item" key={item.id}>
                    <span className="uses-mark" aria-hidden="true">
                      <PixelIcon mask={USES_MASKS[item.icon]} colors={{ '#': item.colour, w: '#ffffff' }} size={16} />
                    </span>
                    <span className="uses-line">
                      <span className="uses-label">{item.label}</span>
                      <span className="uses-leader" aria-hidden="true" />
                    </span>
                    {item.detail ? <span className="uses-detail">{item.detail}</span> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="uses-empty">Nothing listed yet.</p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
