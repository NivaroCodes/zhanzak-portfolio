'use client';

import { useEffect, useState } from 'react';
import { THEME_EVENT, applyTheme, readTheme, type Theme } from '../lib/theme';

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

// Switches between light and dark. In browsers that support the View Transitions API,
// the new theme fades in over the old one.
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');

  // The command palette changes the theme too, so the switch follows every change.
  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';

    const apply = () => applyTheme(next);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as ViewTransitionDocument;

    if (!doc.startViewTransition || reduced) {
      apply();
      return;
    }

    const transition = doc.startViewTransition(apply);
    transition.ready.then(() => {
      document.documentElement.animate(
        { opacity: [0, 1] },
        { duration: 500, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' },
      );
    });
  }

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
      title={isDark ? 'Light theme' : 'Dark theme'}
    >
      <span className={`theme-toggle-knob ${isDark ? 'is-dark' : ''}`} aria-hidden="true" />
    </button>
  );
}
