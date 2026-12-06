/**
 * Colour themes. Each one has a light or dark counterpart, so the sun/moon
 * button can flip between them; the theme picker (in the command palette)
 * chooses the family. The colours themselves live in app/globals.css under
 * :root[data-theme="<id>"]. `swatch` is [background, text, accent], shown in
 * the picker.
 */
export type ThemeMode = "light" | "dark";
export type Theme = {
  id: string;
  label: string;
  mode: ThemeMode;
  counterpart: string;
  swatch: [string, string, string];
};

export const THEMES: Theme[] = [
  { id: "parchment", label: "Parchment", mode: "light", counterpart: "espresso", swatch: ["#F6EFE4", "#2A1F1A", "#A4461F"] },
  { id: "solarized-light", label: "Solarized Light", mode: "light", counterpart: "solarized-dark", swatch: ["#FDF6E3", "#073642", "#1B6CA8"] },
  { id: "gruvbox-light", label: "Gruvbox Light", mode: "light", counterpart: "gruvbox-dark", swatch: ["#FBF1C7", "#3C3836", "#AF3A03"] },
  { id: "catppuccin-latte", label: "Catppuccin Latte", mode: "light", counterpart: "catppuccin-mocha", swatch: ["#EFF1F5", "#4C4F69", "#7C2FE0"] },
  { id: "rose-pine-dawn", label: "Rosé Pine Dawn", mode: "light", counterpart: "rose-pine", swatch: ["#FAF4ED", "#575279", "#286983"] },
  { id: "tokyo-night-day", label: "Tokyo Night Day", mode: "light", counterpart: "tokyo-night", swatch: ["#E1E2E7", "#343B58", "#2550B8"] },

  { id: "espresso", label: "Espresso", mode: "dark", counterpart: "parchment", swatch: ["#1C1512", "#F3E6D6", "#E8A27C"] },
  { id: "solarized-dark", label: "Solarized Dark", mode: "dark", counterpart: "solarized-light", swatch: ["#002B36", "#EEE8D5", "#4AA3E0"] },
  { id: "gruvbox-dark", label: "Gruvbox Dark", mode: "dark", counterpart: "gruvbox-light", swatch: ["#282828", "#EBDBB2", "#FE8019"] },
  { id: "catppuccin-mocha", label: "Catppuccin Mocha", mode: "dark", counterpart: "catppuccin-latte", swatch: ["#1E1E2E", "#CDD6F4", "#CBA6F7"] },
  { id: "rose-pine", label: "Rosé Pine", mode: "dark", counterpart: "rose-pine-dawn", swatch: ["#191724", "#E0DEF4", "#EBBCBA"] },
  { id: "tokyo-night", label: "Tokyo Night", mode: "dark", counterpart: "tokyo-night-day", swatch: ["#1A1B26", "#C0CAF5", "#7AA2F7"] },
];

export const DEFAULT_THEME: Record<ThemeMode, string> = { light: "parchment", dark: "espresso" };

/** Themes saved before there was a picker. */
const LEGACY: Record<string, string> = { light: "parchment", dark: "espresso" };

export function getTheme(id: string | undefined): Theme | undefined {
  return THEMES.find((t) => t.id === id);
}

/** The theme on the page right now. Client-side only. */
export function currentTheme(): Theme {
  return getTheme(document.documentElement.dataset.theme) ?? getTheme(DEFAULT_THEME.light)!;
}

/**
 * Put a theme on the page. `persist: false` is for previewing in the picker:
 * the page changes but the saved choice doesn't.
 */
export function applyTheme(id: string, { persist = true } = {}) {
  const theme = getTheme(id);
  if (!theme) return;
  const root = document.documentElement;
  root.dataset.mode = theme.mode;
  root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.swatch[0]);
  if (!persist) return;
  try {
    localStorage.setItem("theme", theme.id);
  } catch {
    /* storage unavailable: theme still changes for this visit */
  }
}

/** Flip to the current theme's light/dark counterpart and remember it. */
export function toggleTheme() {
  applyTheme(currentTheme().counterpart);
}

/**
 * Runs in <head> before first paint (see app/layout.tsx): puts the saved
 * theme on <html>, or the default one for the OS light/dark preference.
 */
export function themeBootScript() {
  const known = Object.fromEntries(THEMES.map((t) => [t.id, [t.mode, t.swatch[0]]]));
  return `var K=${JSON.stringify(known)},L=${JSON.stringify(LEGACY)},D=${JSON.stringify(DEFAULT_THEME)},t;try{t=localStorage.getItem("theme")}catch(e){}t=L[t]||t;if(!K[t]){try{t=D[window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"]}catch(e){t=D.light}}d.dataset.theme=t;d.dataset.mode=K[t][0];var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",K[t][1]);`;
}

/** Custom event the header button fires to open the command palette. */
export const OPEN_PALETTE_EVENT = "open-command-palette";
/** Custom event that opens the command palette straight on the theme picker. */
export const OPEN_THEME_PICKER_EVENT = "open-theme-picker";
