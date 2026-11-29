"use client";

import { OPEN_PALETTE_EVENT } from "@/lib/theme";

/**
 * Header button that opens the command palette.
 * All three labels are rendered; the pre-paint script in app/layout.tsx sets
 * <html data-kbd="mac|other|touch"> and CSS shows the matching one, so the
 * right label is there from the first frame.
 */
export default function PaletteButton() {
  return (
    <button
      type="button"
      className="palette-btn"
      onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
      aria-label="Open command palette"
      aria-keyshortcuts="Control+K Meta+K"
    >
      <span className="kbd-mac" aria-hidden="true"><kbd>⌘</kbd><kbd>K</kbd></span>
      <span className="kbd-other" aria-hidden="true"><kbd>Ctrl</kbd><kbd>K</kbd></span>
      <svg className="kbd-touch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  );
}
