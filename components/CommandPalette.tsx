"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { OPEN_PALETTE_EVENT, toggleTheme } from "@/lib/theme";

type PostItem = { slug: string; title: string };
type Links = { github: string; linkedin: string; dotfiles: string };

type Command = {
  id: string;
  group: "Go To" | "Writing" | "Actions" | "Links";
  label: string;
  /** Items with the same cluster are related and sit together without a divider. */
  cluster?: string;
  hint?: string;
  keywords?: string;
  run: () => void | "keep-open";
};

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
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const listId = useId();

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    setStatus("");
    lastFocus.current?.focus?.();
  }, []);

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
        id: "theme",
        group: "Actions",
        label: theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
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
    [posts, email, links, goToSection, router, close, theme],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.group} ${c.label} ${c.hint ?? ""} ${c.keywords ?? ""}`.toLowerCase().includes(q),
    );
  }, [commands, query]);

  // Global shortcut + header button
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => {
          if (!o) lastFocus.current = document.activeElement as HTMLElement;
          return !o;
        });
      }
    };
    const onOpen = () => {
      lastFocus.current = document.activeElement as HTMLElement;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, []);

  // Track the current theme so the label always offers the opposite one
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.dataset.theme === "dark" ? "dark" : "light");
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

  // Keep the active option in view
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const runCommand = (c: Command | undefined) => {
    if (!c) return;
    const result = c.run();
    if (result !== "keep-open") close();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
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
        aria-label="Command palette"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="palette-input-row">
          <span className="palette-prompt" aria-hidden="true">&gt;</span>
          <input
            ref={inputRef}
            className="palette-input"
            type="text"
            placeholder="Type a Command or Search…"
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

        <ul className="palette-list" id={listId} role="listbox" ref={listRef}>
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
                  <span>{c.label}</span>
                  {c.hint && <span className="palette-hint">{c.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>

        <p className="palette-footer" aria-live="polite">
          {status || (
            <span className="palette-keys">
              <span><kbd>↑</kbd><kbd>↓</kbd> Move</span>
              <span><kbd>↵</kbd> Open</span>
              <span><kbd>Esc</kbd> Close</span>
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
