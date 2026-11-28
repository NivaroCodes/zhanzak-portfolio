'use client';

import { useEffect, useState } from 'react';

// Keys are matched by physical position (e.code), so a non-Latin keyboard layout also works.
const SEQUENCE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'KeyB', 'KeyA',
];

// Konami code: gives the avatar pixel glasses and flashes an overlay in the theme colour.
export function Konami() {
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    let recent: string[] = [];
    const onKeyDown = (e: KeyboardEvent) => {
      // Events with no key and no code cannot be part of the sequence.
      if (!e.key && !e.code) return;
      if (e.repeat) return;
      recent = [...recent, e.code].slice(-SEQUENCE.length);
      if (SEQUENCE.every((code, i) => recent[i] === code)) {
        recent = [];
        document.documentElement.classList.add('has-glasses');
        setFlash((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return flash ? (
    <div key={flash} className="konami-flash" aria-hidden="true" onAnimationEnd={() => setFlash(0)} />
  ) : null;
}
