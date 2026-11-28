'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const LINES = ['Booting portfolio...', 'Loading modules...', 'Access granted.'];
const TOTAL_CHARS = LINES.join('').length;
const TYPE_MS = 900;
const BAR_MS = 550;
const FADE_MS = 300; // matches the CSS transition; the whole screen lasts about 1.75 s

// Loading screen for the first visit of a session. layout.tsx decides whether it is visible.
export function BootScreen() {
  const [elapsed, setElapsed] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);

  const leave = useCallback(() => setLeaving(true), []);

  useEffect(() => {
    if (!document.documentElement.dataset.boot) {
      setGone(true);
      return;
    }
    skipRef.current?.focus({ preventScroll: true });
    const start = performance.now();
    const timer = window.setInterval(() => {
      const time = performance.now() - start;
      setElapsed(time);
      if (time >= TYPE_MS + BAR_MS) {
        window.clearInterval(timer);
        leave();
      }
    }, 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') leave();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [leave]);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem('booted', '1');
      } catch {
        // storage can be blocked
      }
      delete document.documentElement.dataset.boot;
      window.dispatchEvent(new Event('boot:done'));
      setGone(true);
    }, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  if (gone) return null;

  const typed = Math.floor((Math.min(elapsed, TYPE_MS) / TYPE_MS) * TOTAL_CHARS);
  const bar = Math.max(0, Math.min(1, (elapsed - TYPE_MS) / BAR_MS));
  let offset = 0;

  return (
    <div className={leaving ? 'boot is-leaving' : 'boot'} onClick={leave}>
      <div className="boot-log" aria-hidden="true">
        {LINES.map((line) => {
          const text = line.slice(0, Math.max(0, typed - offset));
          offset += line.length;
          return (
            <p className="boot-line" key={line}>
              {text}
            </p>
          );
        })}
        <div className="boot-bar">
          <div className="boot-bar-fill" style={{ transform: `scaleX(${bar})` }} />
        </div>
      </div>
      <button ref={skipRef} type="button" className="boot-skip" onClick={leave}>
        Skip (Esc)
      </button>
    </div>
  );
}
