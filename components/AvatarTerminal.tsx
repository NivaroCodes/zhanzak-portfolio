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
import { toggleGlasses } from '../lib/glasses';
import { SetIcon } from '../lib/pixelIcon';
import type { IconName } from '../lib/pixelMasks';

const CHAR_MS = 35;
const CHARS_PER_TICK = 5; // the whole text takes a few seconds
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

// Touch only: this many taps on the avatar within the time window toggle the glasses.
const GLASSES_TAPS = 5;
const GLASSES_WINDOW_MS = 2000;
// The open terminal covers the avatar, so a tap this close to the last one still counts.
const SAME_SPOT_PX = 60;
// A repeat this fast is part of the tapping, not a wish to use a link or button under the finger.
const RAPID_MS = 600;

type Tap = { at: number; x: number; y: number };

type Line = { text: string; isLabel?: boolean; icon?: IconName; isNew?: boolean; href?: string };

const LINES: Line[] = [
  { text: '> whoami', isLabel: true },
  { text: profile.name },
  { text: '> role', isLabel: true },
  { text: profile.roles.join(' / ') },
  { text: '> stack', isLabel: true },
  ...terminal.stack.map(({ group, icon, items }) => ({
    text: `${group}: ${items.join(', ')}`,
    icon,
    isNew: true,
  })),
  { text: '> status', isLabel: true },
  { text: terminal.status, isNew: true },
  { text: '> contact', isLabel: true },
  ...socials.map((s) => ({ text: `${s.key}: ${s.handle}`, href: s.href })),
];

const TOTAL = LINES.reduce((sum, line) => sum + line.text.length, 0);

const lineClass = (line: Line) =>
  ['term-line', line.isLabel && 'term-label', line.icon && 'term-stack', line.isNew && 'term-new']
    .filter(Boolean)
    .join(' ');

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
          <p className={lineClass(line)} key={line.text}>
            {/* Like the text, the icon keeps its space and shows when its line starts. */}
            {line.icon ? (
              <SetIcon name={line.icon} size={10} className={count ? 'term-icon' : 'term-icon type-rest'} />
            ) : null}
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
  const taps = useRef<Tap[]>([]);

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
        return Math.min(TOTAL, n + CHARS_PER_TICK);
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

  // Counts touch taps for the glasses. It does not change what a tap on the avatar does.
  function countTap(e: MouseEvent) {
    // detail === 0 is a click from a keyboard or assistive technology.
    if (e.detail === 0 || (pointerType.current !== 'touch' && pointerType.current !== 'pen')) return;

    const tap: Tap = { at: e.timeStamp, x: e.clientX, y: e.clientY };
    const recent = taps.current.filter((t) => tap.at - t.at <= GLASSES_WINDOW_MS);
    const last = recent[recent.length - 1];
    const target = e.target as Element;
    const onAvatar = Boolean(triggerRef.current?.contains(target));

    if (!onAvatar) {
      // On the terminal, a tap counts only if it continues a run at the same spot.
      if (!last || Math.hypot(tap.x - last.x, tap.y - last.y) > SAME_SPOT_PX) {
        taps.current = [];
        return;
      }
      if (target.closest('a, button')) {
        if (tap.at - last.at > RAPID_MS) {
          taps.current = [];
          return;
        }
        e.preventDefault();
        e.stopPropagation();
      }
    }

    recent.push(tap);
    if (recent.length < GLASSES_TAPS) {
      taps.current = recent;
      return;
    }
    taps.current = [];
    toggleGlasses();
    // Closes a terminal that hides the avatar, so the change can be seen.
    if (!onAvatar) {
      triggerRef.current?.focus({ preventScroll: true });
      setOpen(false);
    }
  }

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
      onClickCapture={countTap}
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
        {/* Small and touch screens only (see the CSS): there is no hover to leave. */}
        <button
          type="button"
          className="term-close"
          aria-label="Close developer info"
          onClick={() => {
            triggerRef.current?.focus({ preventScroll: true });
            setOpen(false);
          }}
        >
          ✕
        </button>
        {/* Only this part scrolls, so the title, the scan line and the corners stay on the frame. */}
        <div className="term-body" tabIndex={0} role="group" aria-label="Developer info">
          <TerminalText typed={typed} />
        </div>
        <span className="term-scan" aria-hidden="true" />
        {['tl', 'tr', 'bl', 'br'].map((corner) => (
          <span className={`term-corner term-corner-${corner}`} key={corner} aria-hidden="true" />
        ))}
      </div>
    </div>
  );
}
