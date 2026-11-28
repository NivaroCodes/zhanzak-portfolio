'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { whenBooted } from '../lib/boot';
import type { EventEntry } from '../lib/content';
import { formatEventDate } from '../lib/eventDate';
import { EventEmblem } from './EventEmblem';
import { TiltCard } from './TiltCard';

const COLUMNS = 12; // pixel columns of the cover of one poster
// The build, with a small margin (see the intro rules in app/globals.css).
const INTRO_MS = 1200;

// The poster wall of /events. Its intro builds the wall in pixel columns from left to right, as on /uses.
export function EventWall({ events }: { events: EventEntry[] }) {
  const wallRef = useRef<HTMLDivElement>(null);

  // The intro runs once, when the wall is in view.
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    let timer: number | undefined;
    let observer: IntersectionObserver | undefined;

    // Reduced motion has no intro: the CSS rules that cover the posters do not apply.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      wall.dataset.intro = 'done';
      return;
    }

    const stopWaiting = whenBooted(() => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer?.disconnect();
          // Each poster starts when the scan line reaches it. The grid depends on the screen width.
          const { left, width } = wall.getBoundingClientRect();
          wall.querySelectorAll<HTMLElement>('.event-item').forEach((item) => {
            const box = item.getBoundingClientRect();
            item.style.setProperty('--origin', String((box.left - left) / width));
            item.style.setProperty('--span', String(box.width / width));
          });
          wall.dataset.intro = 'run';
          timer = window.setTimeout(() => {
            wall.dataset.intro = 'done';
          }, INTRO_MS);
        },
        { threshold: 0.15 },
      );
      observer.observe(wall);
    });

    return () => {
      stopWaiting();
      observer?.disconnect();
      window.clearTimeout(timer);
      delete wall.dataset.intro;
    };
  }, []);

  return (
    <div className="event-wall" ref={wallRef}>
      <ul className="event-grid">
        {events.map((event) => (
          <li className="event-item" key={event.slug}>
            <TiltCard className="event-poster" maxTilt={4} lift={8}>
              <div className="event-poster-art" style={{ borderColor: event.colour }}>
                <EventEmblem event={event} size={96} />
              </div>
              <h2 className="event-poster-title">
                <Link className="event-poster-link" href={`/events/${event.slug}`}>
                  {event.title}
                </Link>
              </h2>
              <ul className="event-chips">
                <li className="tag">
                  <time dateTime={event.date}>{formatEventDate(event.date)}</time>
                </li>
                {event.time ? <li className="tag">{event.time}</li> : null}
                <li className="tag">{event.location}</li>
              </ul>
            </TiltCard>
            <span className="event-cover" aria-hidden="true">
              {Array.from({ length: COLUMNS }, (_, col) => (
                <span style={{ '--col': col / COLUMNS } as CSSProperties} key={col} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <span className="event-wall-scan" aria-hidden="true" />
    </div>
  );
}
