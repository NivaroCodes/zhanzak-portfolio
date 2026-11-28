'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { achievements, certificates } from '../lib/content';
import { Badge } from './Badge';
import { CertificateCard } from './CertificateCard';

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Awards', value: 'awards' },
  { label: 'Certificates', value: 'certificates' },
] as const;

type Filter = (typeof FILTERS)[number]['value'];

export function HallOfFame() {
  const [filter, setFilter] = useState<Filter>('all');
  const ref = useRef<HTMLDivElement>(null);
  // "All" skips an empty Awards section. The Awards filter still shows it, with a short note.
  const showAwards = filter === 'awards' || (filter === 'all' && achievements.length > 0);

  // Rows appear with a short stagger when they scroll into view. Runs again after a filter change.
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const rows = Array.from(ref.current?.querySelectorAll<HTMLElement>('[data-row]') ?? []);
      gsap.set(rows, { opacity: 0, y: 24 });

      ScrollTrigger.batch(rows, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.set(batch, { willChange: 'transform, opacity' });
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: 'power2.out',
            overwrite: true,
            clearProps: 'opacity,transform,willChange',
          });
        },
      });

      // The tweens start later, in a callback, so they are not reverted automatically.
      return () => {
        gsap.killTweensOf(rows);
        gsap.set(rows, { clearProps: 'opacity,transform,willChange' });
      };
    });

    return () => mm.revert();
  }, [filter]);

  return (
    <div ref={ref}>
      <div className="chips" role="group" aria-label="Filter entries">
        {FILTERS.map(({ label, value }) => (
          <button
            type="button"
            className={value === filter ? 'btn btn-primary chip' : 'btn chip'}
            aria-pressed={value === filter}
            onClick={() => setFilter(value)}
            key={value}
          >
            {label}
          </button>
        ))}
      </div>

      {showAwards ? (
        <section aria-labelledby="awards-title">
          <h2 className="sub-title" id="awards-title">
            Awards
          </h2>
          {achievements.length ? (
            <ol className="ach-list">
              {achievements.map((a) => (
                <li className="ach-row" data-row key={a.title}>
                  <span className="ach-place pixel">{a.place}</span>
                  <div className="ach-main">
                    <div>
                      <h3 className="ach-title">{a.title}</h3>
                      <p className="ach-detail">{a.detail}</p>
                    </div>
                    <Badge kind="medal" image={a.logoImage} />
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p>No awards listed.</p>
          )}
        </section>
      ) : null}

      {filter !== 'awards' ? (
        <section
          className={filter === 'all' && showAwards ? 'page-section' : undefined}
          aria-labelledby="certificates-title"
        >
          <h2 className="sub-title" id="certificates-title">
            Certificates
          </h2>
          <ul className="cert-list">
            {certificates.map((c) => (
              <li data-row key={c.title}>
                <CertificateCard certificate={c} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
