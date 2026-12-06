"use client";

import { OPEN_THEME_PICKER_EVENT } from "@/lib/theme";

/** Header button that opens the colour theme picker (the command palette's "Color Theme" list). */
export default function ThemePickerButton() {
  return (
    <button
      type="button"
      className="icon-btn theme-picker-btn"
      onClick={() => window.dispatchEvent(new Event(OPEN_THEME_PICKER_EVENT))}
      aria-label="Choose colour theme"
      title="Colour theme"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.9-.8 1.9-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8h2.1a3.7 3.7 0 0 0 3.7-3.7C20.5 6.9 16.7 3.5 12 3.5Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="7.6" cy="11.6" r="1.3" fill="currentColor" />
        <circle cx="10.2" cy="7.6" r="1.3" fill="currentColor" />
        <circle cx="14.8" cy="7.8" r="1.3" fill="currentColor" />
      </svg>
    </button>
  );
}
