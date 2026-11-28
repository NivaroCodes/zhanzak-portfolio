'use client';

import { useEffect, useState } from 'react';
import { whenBooted } from '../lib/boot';

const CHAR_MS = 70;
const PAUSE_TICKS = 6; // short pause between two roles

// Types the roles one after another, once. Without motion the full text is shown at once.
export function RoleTypewriter({ roles }: { roles: string[] }) {
  // null means "show everything, no cursor" (server render and reduced motion)
  const [tick, setTick] = useState<number | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const end = roles.reduce((sum, role) => sum + role.length + PAUSE_TICKS, 0);
    let timer: number | undefined;
    let stopWaiting = () => {};

    const start = () => {
      window.clearInterval(timer);
      stopWaiting();
      if (query.matches) {
        setTick(null);
        return;
      }
      setTick(0);
      stopWaiting = whenBooted(() => {
        let current = 0;
        timer = window.setInterval(() => {
          current += 1;
          setTick(current);
          if (current >= end) window.clearInterval(timer);
        }, CHAR_MS);
      });
    };

    start();
    query.addEventListener('change', start);
    return () => {
      window.clearInterval(timer);
      stopWaiting();
      query.removeEventListener('change', start);
    };
  }, [roles]);

  let offset = 0;

  return (
    <ul className="hero-roles" data-hero-item>
      {roles.map((role, i) => {
        const begin = offset;
        offset += role.length + PAUSE_TICKS;
        const typed = tick === null ? role.length : Math.max(0, Math.min(role.length, tick - begin));
        const isLast = i === roles.length - 1;
        const active = tick !== null && tick >= begin && (isLast || tick < offset);

        return (
          <li key={role}>
            <span className="sr-only">{role}</span>
            <span aria-hidden="true">
              {role.slice(0, typed)}
              {active ? <span className="type-cursor" /> : null}
              <span className="type-rest">{role.slice(typed)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
