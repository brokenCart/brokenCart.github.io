"use client";

import { toggleTheme } from "@/lib/theme";

/**
 * Light/dark switch: flips to the current theme's counterpart (Gruvbox Light
 * <-> Gruvbox Dark, and so on) and remembers it. The initial theme is set
 * before paint by the inline script in app/layout.tsx. Both icons are always
 * rendered; CSS shows the right one for the theme's mode.
 */
export default function ThemeToggle() {
  return (
    <button type="button" className="icon-btn theme-toggle" onClick={toggleTheme} aria-label="Switch between light and dark">
      {/* moon: shown in light mode */}
      <svg className="icon-moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      {/* sun: shown in dark mode */}
      <svg className="icon-sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  );
}
