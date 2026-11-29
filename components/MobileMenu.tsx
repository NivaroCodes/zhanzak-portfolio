'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { TransitionLink as Link } from './PageTransition';
import { navItems } from '../lib/content';
import { isActive } from '../lib/nav';

// The navigation of phones and tablets: a button that opens a full-width panel under the header.
// CSS shows it where the header links are hidden.
export function MobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Also covers the back button and the command palette.
  useEffect(() => setOpen(false), [pathname]);

  // While open: close on Escape, on a press outside, or when the header links come back (a rotated tablet).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (rootRef.current?.contains(document.activeElement)) buttonRef.current?.focus();
      setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onResize = () => {
      if (!buttonRef.current?.getClientRects().length) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="nav-menu"
      // Tabbing out of the menu closes it. A tap does not always move the focus, so null is ignored.
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="nav-menu-button"
        aria-expanded={open}
        aria-controls="nav-menu-panel"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="nav-menu-icon" aria-hidden="true" />
      </button>
      <nav id="nav-menu-panel" className="nav-menu-panel" aria-label="Menu" hidden={!open}>
        <ul className="container">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                // Closes at once, also for a link to the current page.
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
