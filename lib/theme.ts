/** Flip between light and dark and remember the choice. Client-side only. */
export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* storage unavailable: theme still changes for this visit */
  }
}

/** Custom event the header button fires to open the command palette. */
export const OPEN_PALETTE_EVENT = "open-command-palette";
