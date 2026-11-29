'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useTransitionNavigate } from './PageTransition';
import { PALETTE_EVENT, availableCommands, complete, findCommand } from '../lib/commands';
import { profile } from '../lib/content';
import { toggleGlasses } from '../lib/glasses';
import { applyTheme } from '../lib/theme';

const PROMPT = 'visitor@zm:~$ ';
const FOCUSABLE = 'button, input, a[href]';

type Result = { input: string; output: ReactNode };

const isTyping = (el: Element | null) =>
  el instanceof HTMLElement && (el.isContentEditable || el.matches('input, textarea, select'));

// A terminal-style command palette. Ctrl+K, Cmd+K or "/" opens it.
export function CommandPalette() {
  const navigate = useTransitionNavigate();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const pressedOutside = useRef(false);
  const history = useRef<string[]>([]);
  const historyAt = useRef(0); // history.length means the new line
  const draft = useRef('');
  const [value, setValue] = useState('');
  const [caret, setCaret] = useState({ position: 0, scroll: 0 });
  const [result, setResult] = useState<Result | null>(null);

  // The input's own caret is hidden, so the blinking block has to follow it.
  const syncCaret = () => {
    const input = inputRef.current;
    if (!input) return;
    setCaret({ position: input.selectionStart ?? input.value.length, scroll: input.scrollLeft });
  };

  useEffect(syncCaret, [value]);

  // Runs directly in the key or click handler: iOS opens the keyboard only for a focus inside a gesture.
  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open || document.documentElement.dataset.boot) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    historyAt.current = history.current.length;
    setValue('');
    setResult(null);
    dialog.showModal();
    inputRef.current?.focus();
  }, []);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    dialog.close();
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      // Some events, from autofill or extensions, carry no key and no code. They do nothing here.
      if (!e.key && !e.code) return;
      const key = (e.key ?? '').toLowerCase();
      // e.code covers a non-Latin keyboard layout, where the K key types another letter.
      const isK = key === 'k' || (e.code === 'KeyK' && !/^[a-z]$/.test(key));
      if (isK && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        open();
        return;
      }
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (dialogRef.current?.open || isTyping(document.activeElement)) return;
      e.preventDefault();
      open();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(PALETTE_EVENT, open);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(PALETTE_EVENT, open);
    };
  }, [open]);

  // The back button of the browser also closes the palette.
  useEffect(() => close(), [pathname, close]);

  const run = (input: string) => {
    const text = input.trim();
    if (!text) return;
    if (history.current[history.current.length - 1] !== text) history.current.push(text);
    historyAt.current = history.current.length;
    setValue('');

    const command = findCommand(text);
    if (!command) {
      setResult({ input: text, output: <p>command not found: {text}. Type help.</p> });
      return;
    }

    switch (command.kind) {
      case 'route':
        close();
        navigate(command.href);
        break;
      case 'theme':
        applyTheme(command.theme);
        setResult({ input: text, output: <p>Theme set to {command.theme}.</p> });
        break;
      case 'glasses':
        setResult({ input: text, output: <p>Glasses {toggleGlasses() ? 'on' : 'off'}.</p> });
        break;
      case 'hire':
        setResult({
          input: text,
          output: (
            <>
              <p>Permission denied. Try LinkedIn first.</p>
              <p>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  {profile.linkedin}
                </a>
              </p>
            </>
          ),
        });
        break;
      case 'help':
        setResult({
          input: text,
          output: (
            <ul className="palette-help">
              {availableCommands().map((c) => (
                <li key={c.name}>
                  <span className="palette-name">{c.name}</span>
                  <span>{c.help}</span>
                </li>
              ))}
            </ul>
          ),
        });
        break;
    }
  };

  // Up and Down walk through the commands that were run. The unfinished line is kept.
  const recall = (step: number) => {
    const next = Math.max(0, Math.min(history.current.length, historyAt.current + step));
    if (next === historyAt.current) return;
    if (historyAt.current === history.current.length) draft.current = value;
    historyAt.current = next;
    setValue(next === history.current.length ? draft.current : history.current[next]);
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      run(value);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      recall(e.key === 'ArrowUp' ? -1 : 1);
    } else if (e.key === 'Tab' && !e.shiftKey) {
      const { value: completed, matches } = complete(value);
      // With nothing to complete, Tab moves the focus as usual.
      if (!matches.length || (matches.length === 1 && completed === value)) return;
      e.preventDefault();
      e.stopPropagation();
      setValue(completed);
      if (matches.length > 1) setResult({ input: value, output: <p>{matches.join(', ')}</p> });
    }
  };

  const onDialogKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    // Keeps the focus inside the palette.
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!items.length) return;
    e.preventDefault();
    const at = items.indexOf(document.activeElement as HTMLElement);
    const step = e.shiftKey ? -1 : 1;
    items[at < 0 ? 0 : (at + step + items.length) % items.length].focus();
  };

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Command palette"
      onKeyDown={onDialogKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // The panel fills the dialog box, so a press on the dialog itself is a press on the backdrop.
      onPointerDown={(e) => {
        pressedOutside.current = e.target === e.currentTarget && isOutside(e.currentTarget, e.clientX, e.clientY);
      }}
      onClick={(e) => {
        if (pressedOutside.current && e.target === e.currentTarget) close();
        pressedOutside.current = false;
      }}
    >
      <div className="palette-bar">
        <span>SYSTEM // TERMINAL</span>
        <button type="button" className="palette-close" onClick={close} aria-label="Close terminal">
          ✕
        </button>
      </div>
      <label className="palette-line">
        <span className="palette-prompt" aria-hidden="true">
          {PROMPT}
        </span>
        <span className="sr-only">Command</span>
        <span className="palette-field">
          <input
            ref={inputRef}
            className="palette-input"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onInputKeyDown}
            onSelect={syncCaret}
            onKeyUp={syncCaret}
            onScroll={syncCaret}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          <span
            className="palette-cursor"
            style={{ transform: `translateX(calc(${caret.position}ch - ${caret.scroll}px))` }}
            aria-hidden="true"
          />
        </span>
      </label>
      <div className="palette-results" role="log">
        {result ? (
          <>
            <p className="palette-echo">
              {PROMPT}
              {result.input}
            </p>
            {result.output}
          </>
        ) : (
          <p>Type help to see all commands.</p>
        )}
      </div>
    </dialog>
  );
}

// The border and the scrollbar of the dialog also report the dialog as the target.
function isOutside(el: Element, x: number, y: number) {
  const box = el.getBoundingClientRect();
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
}
