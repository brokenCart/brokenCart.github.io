"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  OPEN_PALETTE_EVENT,
  OPEN_THEME_PICKER_EVENT,
  THEMES,
  applyTheme,
  currentTheme,
  getTheme,
  toggleTheme,
} from "@/lib/theme";

type PostItem = { slug: string; title: string };
type Links = { github: string; linkedin: string; dotfiles: string };

type Command = {
  id: string;
  group: "Go To" | "Writing" | "Actions" | "Links" | "Light Themes" | "Dark Themes";
  label: string;
  /** Items with the same cluster are related and sit together without a divider. */
  cluster?: string;
  hint?: string;
  keywords?: string;
  /** Theme picker rows: [background, text, accent] dots, and a tick on the saved theme. */
  swatch?: [string, string, string];
  checked?: boolean;
  run: () => void | "keep-open";
};

/** "commands" is the normal palette; "themes" is the colour theme picker. */
type Mode = "commands" | "themes";

/** Show a picker row's theme on the page without saving it. */
function previewTheme(c: Command | undefined) {
  if (!c?.id.startsWith("theme-")) return;
  const id = c.id.slice("theme-".length);
  if (currentTheme().id !== id) applyTheme(id, { persist: false });
}

const SECTIONS = [
  { id: "top", label: "Home" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "writing", label: "Writing" },
  { id: "volunteering", label: "Volunteering" },
  { id: "contact", label: "Contact" },
];

export default function CommandPalette({
  posts,
  email,
  links,
}: {
  posts: PostItem[];
  email: string;
  links: Links;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("commands");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const [themeId, setThemeId] = useState("parchment");
  /** The theme that was on when the picker opened: what Esc goes back to. */
  const [savedTheme, setSavedTheme] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const openRef = useRef(false);
  const savedThemeRef = useRef<string | null>(null);
  const listId = useId();

  /** Close the palette. In the picker, a theme that was only being previewed is undone. */
  const close = useCallback(() => {
    if (savedThemeRef.current) applyTheme(savedThemeRef.current, { persist: false });
    savedThemeRef.current = null;
    openRef.current = false;
    setOpen(false);
    setMode("commands");
    setSavedTheme(null);
    setQuery("");
    setActive(0);
    setStatus("");
    lastFocus.current?.focus?.();
  }, []);

  /** Switch to the theme picker with the current theme highlighted, as VS Code does. */
  const showThemePicker = useCallback(() => {
    const id = currentTheme().id;
    savedThemeRef.current = id;
    setSavedTheme(id);
    setMode("themes");
    setQuery("");
    setStatus("");
    setActive(Math.max(0, THEMES.findIndex((t) => t.id === id)));
  }, []);

  const openPalette = useCallback(
    (start: Mode) => {
      if (!openRef.current) lastFocus.current = document.activeElement as HTMLElement;
      openRef.current = true;
      setOpen(true);
      if (start === "themes") showThemePicker();
    },
    [showThemePicker],
  );

  const goToSection = useCallback(
    (id: string) => {
      if (pathname === "/") {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
          return;
        }
      }
      router.push(id === "top" ? "/" : `/#${id}`);
    },
    [pathname, router],
  );

  const commands = useMemo<Command[]>(
    () => [
      ...SECTIONS.flatMap((s): Command[] => {
        const section: Command = {
          id: `go-${s.id}`,
          group: "Go To",
          label: s.label,
          cluster: s.id,
          run: () => goToSection(s.id),
        };
        // full-page versions sit right under their section
        if (s.id === "experience")
          return [section, {
            id: "go-history",
            group: "Go To",
            label: "Full Experience History",
            cluster: "experience",
            keywords: "experience volunteering past roles timeline cv resume",
            run: () => router.push("/experience/"),
          }];
        if (s.id === "projects")
          return [section, {
            id: "go-all-projects",
            group: "Go To",
            label: "All Projects",
            cluster: "projects",
            keywords: "repos github work builds",
            run: () => router.push("/projects/"),
          }];
        return [section];
      }),
      ...posts.map((p) => ({
        id: `post-${p.slug}`,
        group: "Writing" as const,
        label: p.title,
        keywords: "post blog note",
        run: () => router.push(`/writing/${p.slug}/`),
      })),
      {
        id: "color-theme",
        group: "Actions",
        label: "Preferences: Color Theme",
        cluster: "theme",
        hint: getTheme(themeId)?.label,
        keywords: "theme colour color scheme picker appearance",
        run: () => {
          showThemePicker();
          return "keep-open";
        },
      },
      {
        id: "theme",
        group: "Actions",
        label: getTheme(themeId)?.mode === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
        cluster: "theme",
        // the exact theme it goes to, e.g. "Gruvbox Light"
        hint: getTheme(getTheme(themeId)?.counterpart)?.label,
        keywords: "theme light dark mode toggle",
        run: () => toggleTheme(),
      },
      {
        id: "snake",
        group: "Actions",
        label: "Play Snake",
        keywords: "game fun easter egg",
        run: () => router.push("/snake/"),
      },
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy Email Address",
        hint: email,
        keywords: "mail contact",
        run: () => {
          navigator.clipboard?.writeText(email).then(
            () => setStatus("Copied " + email),
            () => setStatus("Couldn't Copy. It's " + email),
          );
          setTimeout(close, 900);
          return "keep-open";
        },
      },
      {
        id: "github",
        group: "Links",
        label: "GitHub",
        hint: links.github.replace("https://", ""),
        keywords: "code repos",
        run: () => { window.open(links.github, "_blank", "noopener"); },
      },
      {
        id: "linkedin",
        group: "Links",
        label: "LinkedIn",
        hint: links.linkedin.replace("https://www.", ""),
        run: () => { window.open(links.linkedin, "_blank", "noopener"); },
      },
      {
        id: "dotfiles",
        group: "Links",
        label: "Dotfiles",
        hint: "i use arch btw",
        keywords: "arch hyprland linux rice config",
        run: () => { window.open(links.dotfiles, "_blank", "noopener"); },
      },
    ],
    [posts, email, links, goToSection, router, close, themeId, showThemePicker],
  );

  const themeItems = useMemo<Command[]>(
    () =>
      THEMES.map((t) => ({
        id: `theme-${t.id}`,
        group: t.mode === "light" ? "Light Themes" : "Dark Themes",
        label: t.label,
        keywords: t.mode,
        swatch: t.swatch,
        checked: t.id === savedTheme,
        run: () => {
          savedThemeRef.current = null; // keep it: close() won't undo it
          applyTheme(t.id);
        },
      })),
    [savedTheme],
  );

  const items = mode === "themes" ? themeItems : commands;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) =>
      `${c.group} ${c.label} ${c.hint ?? ""} ${c.keywords ?? ""}`.toLowerCase().includes(q),
    );
  }, [items, query]);

  // Typing in the picker previews the top match, like VS Code
  useEffect(() => {
    if (mode === "themes" && query.trim()) previewTheme(filtered[0]);
  }, [mode, query, filtered]);

  // Global shortcut + header button
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (openRef.current) close();
        else openPalette("commands");
      }
    };
    const onOpen = () => openPalette("commands");
    const onOpenThemes = () => openPalette("themes");
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    window.addEventListener(OPEN_THEME_PICKER_EVENT, onOpenThemes);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
      window.removeEventListener(OPEN_THEME_PICKER_EVENT, onOpenThemes);
    };
  }, [close, openPalette]);

  // Track the current theme so the labels name it and its counterpart
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setThemeId(currentTheme().id);
    read();
    const obs = new MutationObserver(read);
    obs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  // Focus the input and lock page scroll while open
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Keep the active option in view (also when the picker opens on the current theme)
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, mode]);

  const runCommand = (c: Command | undefined) => {
    if (!c) return;
    const result = c.run();
    if (result !== "keep-open") close();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!filtered.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      const next = (active + step + filtered.length) % filtered.length;
      setActive(next);
      previewTheme(filtered[next]);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runCommand(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      e.preventDefault(); // keep focus inside the dialog
    }
  };

  if (!open) return null;

  let lastGroup = "";
  let lastCluster = "";

  return (
    <div className="palette-backdrop" onMouseDown={close}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label={mode === "themes" ? "Color theme picker" : "Command palette"}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="palette-input-row">
          <span className="palette-prompt" aria-hidden="true">&gt;</span>
          <input
            ref={inputRef}
            className="palette-input"
            type="text"
            placeholder={
              mode === "themes"
                ? document.documentElement.dataset.kbd === "touch"
                  ? "Select Color Theme"
                  : "Select Color Theme (Up/Down Keys to Preview)"
                : "Type a Command or Search…"
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={filtered[active] ? `${listId}-${filtered[active].id}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        {/* mousedown default would take focus from the input, e.g. when "Color Theme" opens the picker */}
        <ul className="palette-list" id={listId} role="listbox" ref={listRef} onMouseDown={(e) => e.preventDefault()}>
          {filtered.length === 0 && <li className="palette-empty">No Matches</li>}
          {filtered.map((c, i) => {
            const cluster = c.cluster ?? c.group;
            const showGroup = c.group !== lastGroup;
            const separate = i > 0 && (showGroup || cluster !== lastCluster);
            lastGroup = c.group;
            lastCluster = cluster;
            return (
              <li key={c.id} role="presentation" className={separate ? "palette-sep" : undefined}>
                {showGroup && <p className="palette-group">{c.group}</p>}
                <div
                  id={`${listId}-${c.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  className={`palette-option${i === active ? " is-active" : ""}`}
                  onMouseMove={() => setActive(i)}
                  onClick={() => runCommand(c)}
                >
                  <span className="palette-label">
                    {c.swatch && (
                      <span className="theme-swatch" aria-hidden="true">
                        {c.swatch.map((color, k) => (
                          <span key={k} style={{ background: color }} />
                        ))}
                      </span>
                    )}
                    {c.label}
                  </span>
                  {c.hint && <span className="palette-hint">{c.hint}</span>}
                  {c.checked && (
                    <svg className="palette-check" viewBox="0 0 24 24" width="16" height="16" aria-label="Current theme">
                      <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <p className="palette-footer" aria-live="polite">
          {status || (
            <span className="palette-keys">
              <span><kbd>↑</kbd><kbd>↓</kbd> {mode === "themes" ? "Preview" : "Move"}</span>
              <span><kbd>↵</kbd> {mode === "themes" ? "Apply" : "Open"}</span>
              <span><kbd>Esc</kbd> {mode === "themes" ? "Cancel" : "Close"}</span>
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
