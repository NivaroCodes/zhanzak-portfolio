'use client';

import { PALETTE_EVENT } from '../lib/commands';

// Opens the command palette on touch devices, which have no Ctrl+K. CSS hides it elsewhere.
export function TerminalButton() {
  return (
    <button
      type="button"
      className="nav-terminal"
      onClick={(e) => {
        // Not every mobile browser focuses a tapped button, and the palette returns the focus here.
        e.currentTarget.focus({ preventScroll: true });
        window.dispatchEvent(new Event(PALETTE_EVENT));
      }}
    >
      Terminal
    </button>
  );
}
