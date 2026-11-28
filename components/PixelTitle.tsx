'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { whenBooted } from '../lib/boot';

type Part = { text: string; accent?: boolean };

// Stable pseudo-random scatter, so server and client render the same markup.
const scatter = (i: number, spread: number) => ((i * 47 + 13) % (spread * 2 + 1)) - spread;

// A section title whose letters drop into place the first time it enters the viewport.
// "after" is drawn at the end of the title, for example a cursor.
export function PixelTitle({ parts, className = '', after }: { parts: Part[]; className?: string; after?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    el.classList.add('is-armed');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.classList.add('is-in');
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    const stopWaiting = whenBooted(() => observer.observe(el));

    return () => {
      stopWaiting();
      observer.disconnect();
      el.classList.remove('is-armed', 'is-in');
    };
  }, []);

  let index = 0;

  return (
    // The class list is static here, so React never overwrites the classes added above.
    <h2 ref={ref} className={`block-title ${className}`}>
      <span className="sr-only">{parts.map((p) => p.text).join('')}</span>
      <span aria-hidden="true">
        {parts.map((part) => (
          <span className={part.accent ? 'accent' : undefined} key={part.text}>
            {part.text.split(/(\s+)/).map((word, w) =>
              word.trim() === '' ? (
                word
              ) : (
                <span className="title-word" key={w}>
                  {Array.from(word).map((letter, l) => {
                    const i = index++;
                    const style = {
                      '--dx': `${scatter(i, 10)}px`,
                      '--dy': `${-28 + scatter(i + 5, 12)}px`,
                      '--delay': `${i * 35 + Math.abs(scatter(i, 40))}ms`,
                    } as CSSProperties;
                    return (
                      <span className="title-letter" style={style} key={l}>
                        {letter}
                      </span>
                    );
                  })}
                </span>
              ),
            )}
          </span>
        ))}
      </span>
      {after}
    </h2>
  );
}
