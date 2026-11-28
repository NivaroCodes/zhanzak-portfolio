'use client';

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { profile, socials, terminal } from '../lib/content';

const CHAR_MS = 35;
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

type Line = { text: string; isLabel?: boolean; href?: string };

const LINES: Line[] = [
  { text: '> whoami', isLabel: true },
  { text: profile.name },
  { text: '> role', isLabel: true },
  { text: profile.roles.join(' / ') },
  { text: '> stack', isLabel: true },
  { text: terminal.stack },
  { text: '> status', isLabel: true },
  { text: terminal.status },
  { text: '> contact', isLabel: true },
  ...socials.map((s) => ({ text: `${s.key}: ${s.handle}`, href: s.href })),
];

const TOTAL = LINES.reduce((sum, line) => sum + line.text.length, 0);

const isMouseHover = (e: ReactPointerEvent) =>
  e.pointerType === 'mouse' && window.matchMedia(FINE_POINTER).matches;

// Text that is not typed yet stays invisible but keeps its space, so the panel never resizes.
function TerminalText({ typed }: { typed: number }) {
  let offset = 0;

  return (
    <>
      {LINES.map((line) => {
        const count = Math.max(0, Math.min(line.text.length, typed - offset));
        offset += line.text.length;
        const content = (
          <>
            {line.text.slice(0, count)}
            <span className="type-rest">{line.text.slice(count)}</span>
          </>
        );

        return (
          <p className={line.isLabel ? 'term-line term-label' : 'term-line'} key={line.text}>
            {line.href ? (
              <a href={line.href} target="_blank" rel="noreferrer" aria-label={line.text}>
                {content}
              </a>
            ) : (
              content
            )}
          </p>
        );
      })}
    </>
  );
}

// Wraps the avatar. Mouse: opens on hover. Touch: toggles on tap. Keyboard: Enter or Space, Escape.
export function AvatarTerminal({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(0);
  const zoneRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const pointerType = useRef('');
  const pressingInside = useRef(false);

  // Type the text each time the panel opens.
  useEffect(() => {
    if (!open) {
      setTyped(0);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(TOTAL);
      return;
    }
    const timer = window.setInterval(() => {
      setTyped((n) => {
        if (n >= TOTAL) window.clearInterval(timer);
        return Math.min(TOTAL, n + 1);
      });
    }, CHAR_MS);
    return () => window.clearInterval(timer);
  }, [open]);

  // While open: close on a press outside or on Escape.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!zoneRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Return focus to the avatar if it was on a link inside the panel.
      if (zoneRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const release = () => {
      window.setTimeout(() => {
        pressingInside.current = false;
      }, 0);
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, []);

  function onTriggerClick(e: MouseEvent) {
    // A real mouse click does nothing on desktop: hover already controls the panel.
    // detail === 0 means the click came from assistive technology.
    const byMouse = e.detail !== 0 && pointerType.current === 'mouse' && window.matchMedia(FINE_POINTER).matches;
    if (!byMouse) setOpen((value) => !value);
  }

  function onTriggerKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) setOpen((value) => !value);
  }

  function onBlur(e: FocusEvent) {
    // Some mobile browsers do not focus a tapped link, so a press inside must not close the panel.
    if (pressingInside.current) return;
    if (!zoneRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
  }

  return (
    <div
      ref={zoneRef}
      className="avatar-zone"
      onPointerEnter={(e) => {
        if (isMouseHover(e)) setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (isMouseHover(e)) setOpen(false);
      }}
      onPointerDownCapture={(e) => {
        pointerType.current = e.pointerType;
        pressingInside.current = true;
      }}
      onBlur={onBlur}
    >
      <div
        ref={triggerRef}
        className="avatar-trigger"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-controls="avatar-terminal"
        aria-label="Show developer info"
        onClick={onTriggerClick}
        onKeyDown={onTriggerKeyDown}
      >
        {children}
      </div>

      {/* A keyboard user who tabs to a link sees the whole text at once. */}
      <div id="avatar-terminal" className="term" hidden={!open} onFocus={() => setTyped(TOTAL)}>
        <span className="term-title">SYSTEM // ZHANZAK</span>
        <TerminalText typed={typed} />
        <span className="term-scan" aria-hidden="true" />
        {['tl', 'tr', 'bl', 'br'].map((corner) => (
          <span className={`term-corner term-corner-${corner}`} key={corner} aria-hidden="true" />
        ))}
      </div>
    </div>
  );
}
